/* Fournisseurs d'IA (repris de SAiM) : reconnaissance de la clé, liste des modèles, appel avec réponse JSON.
   Tout se passe dans le navigateur : la clé ne part que chez le fournisseur.
   Seuls les fournisseurs qui acceptent les appels depuis un site web sont listés. */

const NOT_CHAT = /(embed|whisper|tts|transcri|speech|audio|moderation|guard|imagen|image-|-image|dall-e|veo|lyria|rerank|ocr|aqa|native-audio|live|realtime|computer-use|robotics|learnlm|search-preview|babbage|davinci|instruct-0|codex|sora|safeguard|distil|prompt-guard|tool-use-preview|deep-research|nano-banana)/i;

export const PROVIDERS = [
  /* ---------------- Gratuits ---------------- */
  { id: 'gemini', name: 'Google Gemini', short: 'G', color: '#1A73E8', free: true, kind: 'gemini',
    base: 'https://generativelanguage.googleapis.com/v1beta',
    match: (k) => /^AIza[0-9A-Za-z_-]{30,}$/.test(k) || /^AQ\.[0-9A-Za-z_.-]{20,}$/.test(k),
    prefer: [/^gemini-flash-latest$/, /^gemini-[\d.]+-flash$/, /^gemini-[\d.]+-flash(?!-lite)/, /flash-lite/, /pro/, /^gemma/],
    url: 'https://aistudio.google.com/apikey', where: 'Google AI Studio',
    steps: ['Ouvre Google AI Studio et connecte-toi avec un compte Google.', 'Touche « Create API key », choisis un projet ou crée-le.', 'Copie la clé (elle commence par AQ. ou AIza) et colle-la ici.'],
    limits: 'Gratuit, sans carte bancaire. Limites par minute et par jour, largement suffisantes pour quelques repas.',
    best: 'Le meilleur choix : lit très bien les photos et les étiquettes.' },
  { id: 'groq', name: 'Groq', short: 'Gq', color: '#F55036', free: true, kind: 'openai',
    base: 'https://api.groq.com/openai/v1',
    match: (k) => /^gsk_[0-9A-Za-z]{20,}$/.test(k),
    prefer: [/llama-4-maverick/, /llama-4-scout/, /llama-4/, /gpt-oss-120b/, /llama-3\.3-70b/, /qwen3?-32b/, /kimi/, /gpt-oss-20b/],
    url: 'https://console.groq.com/keys', where: 'la console Groq',
    steps: ['Crée un compte gratuit sur la console Groq.', 'Menu « API Keys » puis « Create API Key ».', 'Copie la clé (gsk_…) : elle ne s’affiche qu’une fois.'],
    limits: 'Gratuit, sans carte bancaire. Très rapide. Limites par minute et par jour selon le modèle.',
    best: 'Très rapide, lit les photos avec Llama 4.' },
  { id: 'openrouter', name: 'OpenRouter', short: 'OR', color: '#6467F2', free: true, kind: 'openai',
    base: 'https://openrouter.ai/api/v1', check: 'https://openrouter.ai/api/v1/key',
    match: (k) => /^sk-or-(v1-)?[0-9a-f]{32,}$/i.test(k),
    prefer: [/gemini.*:free$/, /llama-4.*:free$/, /qwen.*vl.*:free$/, /mistral-small.*:free$/, /gemma-3.*:free$/, /deepseek.*:free$/, /gpt-oss-120b:free$/, /:free$/],
    headers: { 'HTTP-Referer': 'https://mart123z.github.io/Foatch/', 'X-Title': 'Foatch' },
    url: 'https://openrouter.ai/settings/keys', where: 'OpenRouter',
    steps: ['Crée un compte sur OpenRouter.', 'Va dans « Keys » puis « Create Key ».', 'Copie la clé (sk-or-v1-…). Choisis ensuite un modèle qui finit par « (gratuit) ».'],
    limits: 'Des dizaines de modèles gratuits : environ 50 requêtes par jour, 1 000 si tu as crédité 10 $ une fois.',
    best: 'Beaucoup de modèles au même endroit.' },
  { id: 'mistral', name: 'Mistral AI', short: 'M', color: '#FA520F', free: true, kind: 'openai',
    base: 'https://api.mistral.ai/v1',
    match: (k) => /^[0-9A-Za-z]{32}$/.test(k),
    prefer: [/^mistral-medium-latest$/, /^mistral-small-latest$/, /^mistral-large-latest$/, /^pixtral-large-latest$/, /^mistral-(medium|small|large)/],
    url: 'https://console.mistral.ai/api-keys', where: 'la console Mistral',
    steps: ['Crée un compte sur la console Mistral (vérification par téléphone possible).', 'Choisis l’offre gratuite « Experiment » si elle est proposée.', '« API Keys » puis « Create new key », copie la clé (32 caractères).'],
    limits: 'Offre gratuite pour tester, limites affichées dans la console. Européen, très bon en français.',
    best: 'Européen, lit les photos.' },
  { id: 'cerebras', name: 'Cerebras', short: 'C', color: '#F05A28', free: true, kind: 'openai',
    base: 'https://api.cerebras.ai/v1',
    match: (k) => /^csk-[0-9a-z]{20,}$/i.test(k),
    prefer: [/gpt-oss-120b/, /qwen-3-235b/, /llama-4/, /llama-3\.3-70b/, /qwen/],
    url: 'https://cloud.cerebras.ai/', where: 'Cerebras Cloud',
    steps: ['Crée un compte sur Cerebras Cloud.', 'Ouvre « API Keys » et génère une clé.', 'Copie la clé (csk-…).'],
    limits: 'Gratuit avec des limites par minute et par jour. Ne lit pas les photos : sert pour le texte, les objectifs et les recettes.',
    best: 'Texte seulement, très rapide.' },
  { id: 'cohere', noSchema: true, name: 'Cohere', short: 'Co', color: '#39594D', free: true, kind: 'openai',
    base: 'https://api.cohere.ai/compatibility/v1',
    match: (k) => /^[0-9A-Za-z]{40}$/.test(k),
    prefer: [/^command-a-vision/, /^command-a-03/, /^command-a(?!-reasoning|-translate)/, /^command-r-plus/, /^command-r/],
    url: 'https://dashboard.cohere.com/api-keys', where: 'le tableau de bord Cohere',
    steps: ['Crée un compte Cohere.', 'Dans « API Keys », copie la clé d’essai (Trial key), gratuite.', 'Colle-la ici (40 caractères).'],
    limits: 'Clé d’essai gratuite, limitée (environ 1 000 appels par mois), pour un usage personnel.',
    best: 'Bonne roue de secours.' },
  { id: 'huggingface', noSchema: true, name: 'Hugging Face', short: 'HF', color: '#FFB000', free: true, kind: 'openai',
    base: 'https://router.huggingface.co/v1',
    match: (k) => /^hf_[0-9A-Za-z]{20,}$/.test(k),
    prefer: [/Llama-4-Maverick/, /Llama-4-Scout/, /Qwen2\.5-VL/, /gemma-3/, /gpt-oss-120b/, /Llama-3\.3-70B-Instruct/, /Qwen/],
    url: 'https://huggingface.co/settings/tokens', where: 'Hugging Face',
    steps: ['Crée un compte Hugging Face.', 'Settings > Access Tokens > « Create new token », type « Fine-grained ».', 'Coche « Make calls to Inference Providers », crée le jeton et copie-le (hf_…).'],
    limits: 'Petit crédit gratuit chaque mois, vite consommé : plutôt en secours.',
    best: 'Accès à beaucoup de modèles ouverts.' },

  /* ---------------- Payants ---------------- */
  { id: 'openai', name: 'OpenAI', short: 'AI', color: '#10A37F', free: false, kind: 'openai',
    base: 'https://api.openai.com/v1', noTemp: true,
    match: (k) => /^sk-(proj|svcacct|admin)-[0-9A-Za-z_-]{20,}$/.test(k) || (/^sk-[0-9A-Za-z_-]{40,}$/.test(k) && !/^sk-(or|ant)-/.test(k)),
    prefer: [/^gpt-5(\.\d+)?-mini$/, /^gpt-5(\.\d+)?$/, /^gpt-4\.1-mini$/, /^gpt-4o-mini$/, /^gpt-/],
    url: 'https://platform.openai.com/api-keys', where: 'la plateforme OpenAI',
    steps: ['Connecte-toi sur la plateforme OpenAI et ajoute du crédit (Billing).', '« API keys » puis « Create new secret key ».', 'Copie la clé (sk-proj-…).'],
    limits: 'Payant à l’usage (moins d’un centime par repas avec un modèle « mini »).' },
  { id: 'anthropic', name: 'Anthropic (Claude)', short: 'A', color: '#D97757', free: false, kind: 'anthropic',
    base: 'https://api.anthropic.com/v1',
    match: (k) => /^sk-ant-[0-9A-Za-z_-]{20,}$/.test(k),
    prefer: [/haiku/, /sonnet/, /opus/],
    url: 'https://console.anthropic.com/settings/keys', where: 'la console Anthropic',
    steps: ['Connecte-toi sur la console Anthropic et ajoute du crédit.', '« API Keys » puis « Create Key ».', 'Copie la clé (sk-ant-…).'],
    limits: 'Payant à l’usage. Lit très bien les photos.' },
  { id: 'xai', name: 'xAI (Grok)', short: 'X', color: '#111111', free: false, kind: 'openai',
    base: 'https://api.x.ai/v1',
    match: (k) => /^xai-[0-9A-Za-z]{20,}$/.test(k),
    prefer: [/grok-4.*fast(?!.*non)/, /grok-4/, /grok-3-mini/, /grok/],
    url: 'https://console.x.ai/', where: 'la console xAI',
    steps: ['Crée un compte sur la console xAI et ajoute du crédit.', '« API Keys » puis « Create API Key ».', 'Copie la clé (xai-…).'],
    limits: 'Payant à l’usage.' },
  { id: 'deepseek', noSchema: true, name: 'DeepSeek', short: 'DS', color: '#4D6BFE', free: false, kind: 'openai',
    base: 'https://api.deepseek.com',
    match: (k) => /^sk-[0-9a-f]{32}$/.test(k),
    prefer: [/deepseek-chat/, /deepseek-reasoner/],
    url: 'https://platform.deepseek.com/api_keys', where: 'la plateforme DeepSeek',
    steps: ['Crée un compte sur la plateforme DeepSeek et ajoute quelques euros.', '« API keys » puis « Create new API key ».', 'Copie la clé (sk-…).'],
    limits: 'Payant mais très bon marché. Ne lit pas les photos.' },
  { id: 'together', name: 'Together AI', short: 'T', color: '#0F6FFF', free: false, kind: 'openai',
    base: 'https://api.together.xyz/v1',
    match: (k) => /^tgp_v1_[0-9A-Za-z_-]{20,}$/.test(k) || /^[0-9a-f]{64}$/.test(k),
    prefer: [/Llama-4-Maverick/, /Llama-4-Scout/, /Qwen2\.5-VL/, /gpt-oss-120b/, /Llama-3\.3-70B-Instruct-Turbo/, /Qwen3/],
    url: 'https://api.together.ai/settings/api-keys', where: 'Together AI',
    steps: ['Crée un compte Together AI et ajoute du crédit.', 'Settings > API Keys.', 'Copie la clé.'],
    limits: 'Payant à l’usage.' }
];
export const byId = (id) => PROVIDERS.find((p) => p.id === id);

/* Fournisseurs possibles pour une clé (plusieurs si le format est ambigu : on teste ensuite). */
export function detect(raw) {
  const k = String(raw || '').trim();
  if (k.length < 20) return [];
  return PROVIDERS.filter((p) => p.match(k));
}

export const shortModel = (m) => String(m || '').replace(/^models\//, '').replace(/^[\w.-]+\//, '')
  .replace(/-(latest|preview|instruct|versatile)$/i, '').replace(/:free$/, ' (gratuit)');

/* ---------------- Photos ----------------
   Le modèle lit-il les images ? true / false / null (on ne sait pas : on essaie). */
export function canSee(p, model, info) {
  if (info && typeof info.img === 'boolean') return info.img;
  const m = String(model || '').toLowerCase();
  const VISION = /vision|[-_.]vl\b|vl-|llava|llama-4|scout|maverick|gemma-3|pixtral|qwen[\d.]*-?vl|gpt-4o|gpt-4\.1|gpt-5|claude|gemini|grok-4|internvl|molmo|minicpm-v|phi-4-multimodal|kimi-vl|glm-4\.\dv/;
  switch (p && p.id) {
    case 'gemini': return true;
    case 'anthropic': return true;
    case 'openai': return /gpt-3\.5|o1-mini|o3-mini|davinci|babbage/.test(m) ? false : true;
    case 'groq': return /llama-4|scout|maverick|vision/.test(m);
    case 'cerebras': case 'deepseek': return false;
    case 'cohere': return /vision/.test(m);
    case 'mistral': return /codestral|devstral|nemo|mathstral|saba|ministral-(3|8)b-24/.test(m) ? false : /pixtral|medium|small|large|magistral|ministral/.test(m) ? true : null;
    case 'xai': return /grok-3|grok-code/.test(m) ? false : /grok-4|vision|image/.test(m) ? true : null;
    default: return VISION.test(m) ? true : null;
  }
}

/* ---------------- Modèles ---------------- */
const nums = (s) => (String(s).match(/\d+(\.\d+)?/g) || []).map(Number);
function cmpVersion(a, b) {
  const x = nums(a), y = nums(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (y[i] || 0) - (x[i] || 0); if (d) return d; }
  return 0;
}
// Le meilleur choix d'abord : gratuit, puis capable de lire les photos (Foatch analyse surtout des photos), puis l'ordre conseillé.
export function rankModels(p, models) {
  const tier = (m) => { const i = p.prefer.findIndex((r) => r.test(m.id)); return i < 0 ? 99 : i; };
  const sees = (m) => (canSee(p, m.id, m) === true ? 1 : 0);
  return models.slice().sort((a, b) =>
    (b.free ? 1 : 0) - (a.free ? 1 : 0) || sees(b) - sees(a) || tier(a) - tier(b)
    || (/preview|exp|beta/i.test(a.id) - /preview|exp|beta/i.test(b.id)) || cmpVersion(a.id, b.id));
}

export class ApiError extends Error {
  constructor(status, msg, kind) { super(msg); this.status = status; this.kind = kind; }
}
async function jfetch(url, opt) {
  let r;
  try { r = await fetch(url, opt); } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ApiError(0, 'Impossible de joindre le fournisseur (connexion ou bloqueur de publicités).', 'network');
  }
  if (!r.ok) throw await toError(r);
  return r;
}
async function toError(r) {
  let msg = '';
  try {
    const j = await r.json();
    msg = (j.error && (j.error.message || j.error)) || j.message || j.detail || '';
    if (typeof msg !== 'string') msg = JSON.stringify(msg);
  } catch { try { msg = await r.text(); } catch { /* rien */ } }
  const s = r.status;
  let kind = s === 401 || s === 403 ? 'auth' : s === 429 ? 'quota' : s === 402 ? 'credit' : s === 404 ? 'model' : s >= 500 ? 'server' : 'bad';
  if (s === 400 && /api key|api_key/i.test(msg)) kind = 'auth';
  if (/credit|balance|billing|insufficient_quota|exceeded your current quota/i.test(msg) && (s === 400 || s === 403 || s === 429)) kind = 'credit';
  return new ApiError(s, String(msg).slice(0, 300), kind);
}
const bearer = (p, key) => ({ Authorization: `Bearer ${key}`, ...(p.headers || {}) });
function anthropicHeaders(key) {
  return { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true', 'content-type': 'application/json' };
}

/* Vérifie la clé et renvoie ses modèles (triés, le meilleur choix d'abord). */
export async function listModels(p, key, signal) {
  let models = [];
  if (p.kind === 'gemini') {
    const r = await jfetch(`${p.base}/models?pageSize=1000`, { signal, headers: { 'x-goog-api-key': key } });
    const j = await r.json();
    models = (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map((m) => ({ id: m.name.replace(/^models\//, ''), name: m.displayName || m.name }));
    // Alias toujours à jour, conseillé par défaut
    if (!models.some((m) => m.id === 'gemini-flash-latest')) models.unshift({ id: 'gemini-flash-latest', name: 'Gemini Flash (dernier)' });
  } else if (p.kind === 'anthropic') {
    const r = await jfetch(`${p.base}/models?limit=100`, { signal, headers: anthropicHeaders(key) });
    models = ((await r.json()).data || []).map((m) => ({ id: m.id, name: m.display_name || m.id }));
  } else if (p.id === 'cohere') {
    const r = await jfetch('https://api.cohere.com/v1/models?endpoint=chat&page_size=100', { signal, headers: bearer(p, key) });
    models = ((await r.json()).models || []).map((m) => ({ id: m.name, name: m.name }));
  } else {
    if (p.check) await jfetch(p.check, { signal, headers: bearer(p, key) });
    const r = await jfetch(`${p.base}/models`, { signal, headers: bearer(p, key) });
    const j = await r.json();
    models = (j.data || j.models || []).map((m) => {
      const free = p.id === 'openrouter' ? (/:free$/.test(m.id) || (m.pricing && +m.pricing.prompt === 0 && +m.pricing.completion === 0)) : undefined;
      const outText = !(m.architecture && m.architecture.output_modalities) || m.architecture.output_modalities.includes('text');
      const ins = m.architecture && m.architecture.input_modalities;
      return outText ? { id: m.id, name: m.name || m.id, free, img: Array.isArray(ins) ? ins.includes('image') : undefined } : null;
    }).filter(Boolean);
    if (p.id === 'huggingface') models = models.slice(0, 400);
  }
  models = models.filter((m) => !NOT_CHAT.test(m.id));
  if (!models.length) throw new ApiError(200, 'Aucun modèle utilisable avec cette clé.', 'model');
  return rankModels(p, models).map((m) => ({ id: m.id, free: m.free || undefined, img: m.img }));
}

/* Teste les fournisseurs possibles pour une clé et garde le premier qui l'accepte. */
export async function identify(key) {
  const cands = detect(key);
  if (!cands.length) throw new ApiError(0, 'Format de clé inconnu. Vérifie que tu as copié toute la clé.', 'format');
  let last = null;
  for (const p of cands) {
    try { const models = await listModels(p, key); return { provider: p, models }; }
    catch (e) { last = e; if (e.kind === 'network' && cands.length === 1) throw e; }
  }
  throw last;
}

/* ---------------- Réponse JSON ---------------- */
// Schéma au format Gemini (types en majuscules) → JSON Schema standard.
export function toJsonSchema(s) {
  if (!s || typeof s !== 'object') return s;
  const out = {};
  for (const [k, v] of Object.entries(s)) {
    if (k === 'type') out.type = String(v).toLowerCase();
    else if (k === 'properties') out.properties = Object.fromEntries(Object.entries(v).map(([pk, pv]) => [pk, toJsonSchema(pv)]));
    else if (k === 'items') out.items = toJsonSchema(v);
    else out[k] = v;
  }
  return out;
}

// Retrouve l'objet JSON dans une réponse texte (avec ou sans ```json … ```).
export function parseJson(text) {
  const t = String(text || '').trim();
  try { return JSON.parse(t); } catch { /* on cherche plus loin */ }
  const fenced = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) { try { return JSON.parse(fenced[1]); } catch { /* idem */ } }
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch { /* idem */ } }
  throw new ApiError(200, "L'IA n'a pas renvoyé de résultat lisible.", 'unreadable');
}

/* Un appel : consigne + images (data URL JPEG) → objet JSON conforme au schéma (format Gemini).
   Un seul modèle par appel : le choix d'un autre modèle ou d'une autre clé en cas d'échec se fait dans keys.js. */
export async function callJson({ provider: p, key, model, prompt, images = [], schema, temperature = 0.3, maxTokens = 4096, signal }) {
  const b64 = (img) => img.split(',')[1];

  if (p.kind === 'gemini') {
    const parts = [{ text: prompt }, ...images.map((img) => ({ inline_data: { mime_type: 'image/jpeg', data: b64(img) } }))];
    const body = { contents: [{ role: 'user', parts }], generationConfig: { temperature, responseMimeType: 'application/json', responseSchema: schema } };
    const r = await jfetch(`${p.base}/models/${encodeURIComponent(model || 'gemini-flash-latest')}:generateContent`, {
      method: 'POST', signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body)
    });
    const data = await r.json();
    const cand = data?.candidates?.[0];
    if (!cand && data?.promptFeedback?.blockReason) throw new ApiError(200, 'Photo bloquée par le filtre du fournisseur.', 'bad');
    return parseJson(cand?.content?.parts?.filter((x) => !x.thought).map((x) => x.text || '').join('') || '');
  }

  const json = toJsonSchema(schema);

  if (p.kind === 'anthropic') {
    // Outil imposé : Claude remplit directement l'objet au bon format.
    const content = [...images.map((img) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: b64(img) } })), { type: 'text', text: prompt }];
    const r = await jfetch(`${p.base}/messages`, {
      method: 'POST', signal, headers: anthropicHeaders(key),
      body: JSON.stringify({
        model, max_tokens: maxTokens, temperature, messages: [{ role: 'user', content }],
        tools: [{ name: 'reponse', description: 'Donne la réponse au format demandé.', input_schema: json }],
        tool_choice: { type: 'tool', name: 'reponse' }
      })
    });
    const data = await r.json();
    const tool = (data.content || []).find((c) => c.type === 'tool_use');
    if (tool && tool.input) return tool.input;
    return parseJson((data.content || []).map((c) => c.text || '').join(''));
  }

  // Fournisseurs compatibles OpenAI : schéma imposé (json_schema) si le modèle l'accepte, sinon mode JSON,
  // sinon texte libre. Le schéma est aussi rappelé dans la consigne.
  const text = `${prompt}\n\nRéponds uniquement avec un objet JSON valide (sans texte autour) qui respecte ce schéma JSON :\n${JSON.stringify(json)}`;
  const content = images.length
    ? [{ type: 'text', text }, ...images.map((img) => ({ type: 'image_url', image_url: { url: img } }))]
    : text;
  const formats = [
    ...(p.noSchema ? [] : [{ type: 'json_schema', json_schema: { name: 'reponse', schema: json, strict: false } }]),
    { type: 'json_object' },
    null
  ];
  const body = { model, messages: [{ role: 'user', content }] };
  if (!p.noTemp) body.temperature = temperature;
  let r;
  for (let i = 0; i < formats.length; i++) {
    if (formats[i]) body.response_format = formats[i]; else delete body.response_format;
    try {
      r = await jfetch(`${p.base}/chat/completions`, {
        method: 'POST', signal, headers: { 'content-type': 'application/json', ...bearer(p, key) }, body: JSON.stringify(body)
      });
      break;
    } catch (e) {
      // Format de réponse refusé par ce modèle : on essaie le suivant.
      const formatRefused = (e.kind === 'bad' || e.status === 422) && /response_format|json|schema|structured/i.test(e.message);
      if (!formatRefused || i === formats.length - 1) throw e;
    }
  }
  const data = await r.json();
  const msg = data?.choices?.[0]?.message?.content;
  return parseJson(Array.isArray(msg) ? msg.map((x) => x.text || '').join('') : msg);
}

/* Raison courte d'un échec, pour l'utilisateur. */
export function explain(e, p) {
  const n = p ? p.name : 'Le fournisseur';
  if (!e) return 'erreur inconnue';
  switch (e.kind) {
    case 'auth': return `${n} refuse la clé (invalide ou supprimée)`;
    case 'quota': return `${n} : limite atteinte pour le moment`;
    case 'credit': return `${n} : plus de crédit`;
    case 'model': return `${n} : modèle indisponible`;
    case 'network': return `${n} injoignable`;
    case 'server': return `${n} a un problème (${e.status || '?'})`;
    case 'unreadable': return `${n} : réponse illisible`;
    case 'timeout': return `${n} : trop long à répondre`;
    case 'format': return e.message;
    default: return `${n} : ${e.message || `erreur ${e.status}`}`;
  }
}
