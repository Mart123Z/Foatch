import { DEFAULT_MODEL } from '../data.js';
import { ApiError, byId, callJson, canSee, explain, listModels, shortModel } from './providers.js';
import { notify } from '../notify.jsx';

/* Les clés IA de l'utilisateur, dans l'ordre de priorité : la première est utilisée,
   les suivantes prennent le relais si elle échoue (plus de crédit, limite atteinte, clé refusée…).
   Stockage : profile.aiKeys = [{ id, p, key, model }]. Les anciens comptes n'ont que profile.geminiKey. */
export function keysOf(profile) {
  if (Array.isArray(profile?.aiKeys)) return profile.aiKeys.filter((k) => k && k.key && byId(k.p));
  if (profile?.geminiKey) return [{ id: 'gemini-1', p: 'gemini', key: profile.geminiKey, model: profile.model || DEFAULT_MODEL }];
  return [];
}

export const hasAiKey = (profile) => keysOf(profile).length > 0;

// Patch du profil pour enregistrer une nouvelle liste (geminiKey reste rempli pour les anciennes versions de l'app).
export function keysPatch(keys) {
  const g = keys.find((k) => k.p === 'gemini');
  return { aiKeys: keys, geminiKey: g ? g.key : '', model: g ? g.model || DEFAULT_MODEL : DEFAULT_MODEL };
}

export const newKeyId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/* ---------------- Modèles de chaque clé (mis en cache 3 jours) ---------------- */
const MODELS_TTL = 3 * 864e5;
const memModels = new Map();
const lsGet = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage plein ou privé */ } };

export function cachedModels(k) {
  const m = memModels.get(k.id);
  if (m) return m;
  const ls = lsGet(`foatch-models-${k.id}`);
  if (ls && Date.now() - ls.at < MODELS_TTL && Array.isArray(ls.list)) { memModels.set(k.id, ls.list); return ls.list; }
  return null;
}
export async function getModels(k, { fresh = false } = {}) {
  if (!fresh) { const c = cachedModels(k); if (c) return c; }
  const list = await listModels(byId(k.p), k.key);
  memModels.set(k.id, list);
  lsSet(`foatch-models-${k.id}`, { at: Date.now(), list: list.slice(0, 300) });
  return list;
}
export function rememberModels(k, list) {
  memModels.set(k.id, list);
  lsSet(`foatch-models-${k.id}`, { at: Date.now(), list: list.slice(0, 300) });
}

/* ---------------- Clés « au repos » ----------------
   Une clé sans crédit ou à sa limite passe en fin de liste pendant un moment, pour ne pas faire
   attendre à chaque demande. Elle reste essayée en dernier recours. */
const REST_KEY = 'foatch-ai-rest';
const REST_MS = { quota: 30 * 6e4, credit: 6 * 36e5, auth: 24 * 36e5 };
function restOf(id) { const r = (lsGet(REST_KEY) || {})[id]; return r && r.until > Date.now() ? r : null; }
function setRest(id, kind) {
  const all = Object.fromEntries(Object.entries(lsGet(REST_KEY) || {}).filter(([, r]) => r.until > Date.now()));
  if (kind) all[id] = { until: Date.now() + REST_MS[kind], kind }; else delete all[id];
  lsSet(REST_KEY, all);
}

// Pareil pour un modèle précis d'une clé (limite par modèle chez Gemini, surcharge, modèle retiré).
const MODEL_REST_MS = { quota: 30 * 6e4, server: 5 * 6e4, timeout: 5 * 6e4, model: 24 * 36e5 };
const modelResting = (k, m) => Boolean(restOf(`${k.id}|${m}`));
const setModelRest = (k, m, kind) => {
  if (!MODEL_REST_MS[kind]) return;
  const all = lsGet(REST_KEY) || {};
  all[`${k.id}|${m}`] = { until: Date.now() + MODEL_REST_MS[kind], kind };
  lsSet(REST_KEY, all);
};

/* ---------------- Un essai : un modèle d'une clé ---------------- */
const TIMEOUT_MS = 75000;
const MAX_MODELS_PER_KEY = 3;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function attempt(p, k, model, req) {
  for (let round = 0; round < 2; round++) {
    const ctrl = new AbortController();
    let timedOut = false;
    const t = setTimeout(() => { timedOut = true; ctrl.abort(); }, TIMEOUT_MS);
    try {
      return await callJson({ provider: p, key: k.key, model, ...req, signal: ctrl.signal });
    } catch (e) {
      const err = timedOut ? new ApiError(0, 'délai dépassé', 'timeout') : e;
      // Serveur surchargé (fréquent chez Gemini) : un seul nouvel essai après une courte pause.
      if (err.kind === 'server' && round === 0) { await wait(1500); continue; }
      throw err;
    } finally {
      clearTimeout(t);
    }
  }
}

/* Essaie une clé : son modèle choisi, puis jusqu'à 2 autres modèles du même service si l'erreur vient
   du modèle (limite par modèle chez Gemini, modèle retiré, photo refusée, réponse illisible…).
   Une erreur qui touche toute la clé (refusée, plus de crédit, réseau) fait passer directement à la clé suivante. */
export async function tryKey(k, req, failures) {
  const p = byId(k.p);
  const needVision = (req.images || []).length > 0;
  const fits = (id, info) => !needVision || canSee(p, id, info) !== false;
  const tried = new Set();
  let model = fits(k.model) && !modelResting(k, k.model) ? k.model : null;
  let lastKind = '';
  // Pourquoi le modèle choisi n'a pas servi : 'vision' s'il ne lit pas les photos, sinon le type d'erreur.
  let chosenKind = fits(k.model) ? '' : 'vision';
  for (let n = 0; n < MAX_MODELS_PER_KEY; n++) {
    if (!model) {
      let list = [];
      try { list = await getModels(k); } catch (e) { failures.push(explain(e, p)); setRest(k.id, REST_MS[e.kind] ? e.kind : null); return null; }
      // Les modèles qui lisent sûrement les photos d'abord, puis ceux dont on ne sait pas.
      const all = list.filter((m) => !tried.has(m.id) && fits(m.id, m));
      const left = all.filter((m) => !modelResting(k, m.id)).length ? all.filter((m) => !modelResting(k, m.id)) : all;
      const pick = left.find((m) => !needVision || canSee(p, m.id, m) === true) || left[0];
      if (!pick) break;
      model = pick.id;
    }
    tried.add(model);
    try {
      const out = await attempt(p, k, model, req);
      setRest(k.id, null);
      return { out, model, chosenKind };
    } catch (e) {
      if (e.name === 'AbortError') throw e;
      lastKind = e.kind;
      setModelRest(k, model, e.kind);
      if (model === k.model) chosenKind = e.kind;
      failures.push(`${explain(e, p)} (${shortModel(model)})`);
      if (e.kind === 'auth' || e.kind === 'credit' || e.kind === 'network') { setRest(k.id, REST_MS[e.kind] ? e.kind : null); return null; }
      model = null;
    }
  }
  if (!tried.size) failures.push(`${p.name} : aucun modèle de cette clé ne lit les photos`);
  if (lastKind === 'quota') setRest(k.id, 'quota');
  return null;
}

/* Lance la demande en essayant toutes les clés, dans l'ordre (les clés « au repos » en dernier),
   avec jusqu'à 3 modèles par clé. Prévient l'utilisateur quand une autre clé que la première a répondu. */
export async function askAi(profile, { prompt, images = [], schema, temperature, maxTokens }) {
  const keys = keysOf(profile);
  if (!keys.length) throw new Error('Ajoute une clé IA dans Réglages.');
  const ordered = [...keys.filter((k) => !restOf(k.id)), ...keys.filter((k) => restOf(k.id))];
  const failures = [];
  const req = { prompt, images, schema, temperature, maxTokens };
  for (const k of ordered) {
    const r = await tryKey(k, req, failures);
    if (r) {
      if (failures.length) notify(`${failures.join(' · ')}. Réponse obtenue avec ${byId(k.p).name} (${shortModel(r.model)}).`);
      return r.out;
    }
  }
  const hint = keys.length === 1 ? ' Ajoute une autre clé dans Réglages pour prendre le relais.' : ' Le test des clés dans Réglages montre laquelle corriger.';
  throw new Error(`L'IA n'a pas pu répondre, toutes les clés ont été essayées : ${failures.join(' · ')}.${hint}`);
}

/* Test de toutes les clés avec une petite photo : dit, pour chacune, si elle répond et avec quel modèle. */
export async function testKeys(profile, onResult) {
  const img = testImage();
  const req = {
    prompt: "Quel fruit vois-tu sur cette image ? Réponds en un mot, en français.",
    images: img ? [img] : [],
    schema: { type: 'OBJECT', properties: { fruit: { type: 'STRING' } }, required: ['fruit'] },
    temperature: 0
  };
  const out = [];
  for (const k of keysOf(profile)) {
    const failures = [];
    onResult?.(k.id, { busy: true });
    const r = await tryKey(k, req, failures).catch((e) => { failures.push(e.message); return null; });
    // On ne garde un autre modèle que si le modèle choisi est vraiment inadapté (pas pour une limite passagère).
    const better = r && r.model !== k.model && ['vision', 'model', 'bad', 'unreadable'].includes(r.chosenKind);
    const res = r ? { ok: true, model: r.model, better, said: String(r.out?.fruit || ''), notes: failures } : { ok: false, notes: failures };
    out.push([k.id, res]);
    onResult?.(k.id, res);
  }
  return out;
}

// Une orange dessinée (pour tester la lecture des photos sans envoyer de vraie photo).
function testImage() {
  try {
    const c = document.createElement('canvas'); c.width = 320; c.height = 320;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 320, 320);
    g.fillStyle = '#F28C28'; g.beginPath(); g.arc(160, 175, 110, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3C8D2F'; g.beginPath(); g.ellipse(190, 60, 40, 18, -0.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#6B4226'; g.lineWidth = 8; g.beginPath(); g.moveTo(160, 70); g.lineTo(165, 40); g.stroke();
    return c.toDataURL('image/jpeg', 0.85);
  } catch { return ''; }
}
