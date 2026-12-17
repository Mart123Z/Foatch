import { DEFAULT_MODEL } from '../data.js';
import { byId, callJson, canSee, explain } from './providers.js';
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

/* Lance la demande avec la première clé qui fonctionne. Si une clé échoue, on passe à la suivante
   et on prévient l'utilisateur de la bascule. */
export async function askAi(profile, { prompt, images = [], schema, temperature, maxTokens }) {
  const keys = keysOf(profile);
  if (!keys.length) throw new Error('Ajoute une clé IA dans Réglages.');
  const usable = images.length ? keys.filter((k) => canSee(byId(k.p), k.model) !== false) : keys;
  if (!usable.length) {
    throw new Error('Aucune de tes clés IA ne lit les photos. Ajoute une clé Gemini (gratuite) dans Réglages, ou décris le repas sans photo.');
  }
  const failed = [];
  for (const k of usable) {
    const p = byId(k.p);
    try {
      const out = await callJson({ provider: p, key: k.key, model: k.model, prompt, images, schema, temperature, maxTokens });
      if (failed.length) notify(`${failed.join(' · ')}. Réponse obtenue avec ${p.name}.`);
      return out;
    } catch (e) {
      if (e.name === 'AbortError') throw e;
      failed.push(explain(e, p));
    }
  }
  const hint = keys.length === 1 ? ' Ajoute une autre clé dans Réglages pour prendre le relais.' : '';
  throw new Error(`L'IA n'a pas pu répondre. ${failed.join(' · ')}.${hint}`);
}
