import { DEFAULT_MODEL } from './data.js';
import { EXTRA_NUTRIENTS } from './nutrients.js';

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';
const FALLBACK_MODELS = ['gemini-flash-latest', 'gemini-2.5-flash'];

const num = { type: 'NUMBER' };
const SCHEMA = {
  type: 'OBJECT',
  properties: {
    name: { type: 'STRING', description: 'Nom court du repas en français' },
    items: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          quantity: { type: 'STRING', description: 'Quantité, ex. "150 g" ou "1 c. à soupe"' },
          source: { type: 'STRING', enum: ['photo', 'emballage', 'texte'] },
          kcal: num, protein: num, carbs: num, fat: num
        },
        required: ['name', 'quantity', 'source', 'kcal', 'protein', 'carbs', 'fat']
      }
    },
    fiber: num,
    sugar: num,
    sodium_mg: num,
    extra: {
      type: 'OBJECT',
      description: 'Autres nutriments du repas entier. 0 si absent ou négligeable.',
      properties: Object.fromEntries(EXTRA_NUTRIENTS.map((x) => [x.key, { type: 'NUMBER', description: `${x.label} en ${x.unit}` }])),
      required: EXTRA_NUTRIENTS.map((x) => x.key)
    },
    confidence: { type: 'STRING', enum: ['faible', 'moyenne', 'bonne'] },
    notes: { type: 'STRING', description: 'Remarque courte, ou chaîne vide' }
  },
  required: ['name', 'items', 'fiber', 'sugar', 'sodium_mg', 'extra', 'confidence', 'notes']
};

const PROMPT = `Tu es un nutritionniste. Analyse ce repas et estime ses apports nutritionnels.
- La première image est la photo du plat. Les images suivantes, s'il y en a, montrent des emballages ou des ingrédients utilisés dans ce plat : lis leurs étiquettes nutritionnelles quand elles sont visibles et utilise-les en priorité.
- Le texte de l'utilisateur, s'il y en a, donne des précisions (quantités, ingrédients cachés, huile, sauce…). Il a priorité sur ce que tu devines sur la photo.
- Décompose le repas en aliments avec une quantité réaliste en grammes ou en unités, et pour chacun : kcal, protéines, glucides, lipides (en grammes).
- Donne aussi pour le repas entier : fibres (g), sucres (g) et sodium (mg).
- Dans "extra", estime pour le repas entier la caféine, l'eau bue, le détail des graisses, le cholestérol, les minéraux et les vitamines, dans les unités indiquées. Mets 0 quand le nutriment est absent ou négligeable (par ex. pas de caféine dans un steak). Une valeur donnée par l'utilisateur (ex. "200 mg de caféine") ou lue sur un emballage est prioritaire sur ton estimation. "water_ml" ne compte que l'eau bue comme boisson (verre d'eau, bouteille), pas l'eau contenue dans les aliments.
- source = "emballage" si la valeur vient d'une étiquette, "texte" si elle vient surtout du texte, sinon "photo".
- Réponds en français.`;

export async function analyzeMeal({ apiKey, model, mainImage, extraImages = [], text = '' }) {
  if (!apiKey) throw new Error('Ajoute ta clé Gemini dans Réglages.');
  const parts = [{ text: PROMPT }];
  if (text.trim()) parts.push({ text: `Précisions de l'utilisateur : ${text.trim()}` });
  for (const img of [mainImage, ...extraImages].filter(Boolean)) {
    parts.push({ inline_data: { mime_type: 'image/jpeg', data: img.split(',')[1] } });
  }
  if (parts.length === 1) throw new Error('Ajoute une photo ou une description du repas.');
  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig: { temperature: 0.2, responseMimeType: 'application/json', responseSchema: SCHEMA }
  };
  const models = [model || DEFAULT_MODEL, ...FALLBACK_MODELS.filter((m) => m !== (model || DEFAULT_MODEL))];
  let lastError;
  for (const m of models) {
    const res = await fetch(`${ENDPOINT}/${encodeURIComponent(m)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(body)
    });
    if (res.status === 404) { lastError = new Error(`Modèle ${m} introuvable.`); continue; }
    if (!res.ok) throw new Error(await explainError(res));
    const data = await res.json();
    const out = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    try {
      return normalize(JSON.parse(out));
    } catch {
      throw new Error("L'IA n'a pas renvoyé de résultat lisible. Réessaie.");
    }
  }
  throw lastError;
}

export async function testKey(apiKey) {
  const res = await fetch(`${ENDPOINT}?pageSize=1`, { headers: { 'x-goog-api-key': apiKey } });
  if (!res.ok) throw new Error(await explainError(res));
  return true;
}

async function explainError(res) {
  let msg = '';
  try { msg = (await res.json())?.error?.message || ''; } catch { /* rien */ }
  if (res.status === 400 && /API key/i.test(msg)) return 'Clé Gemini invalide. Vérifie-la dans Réglages.';
  if (res.status === 403) return 'Clé Gemini refusée. Vérifie-la dans Réglages.';
  if (res.status === 429) return "Limite gratuite de Gemini atteinte pour l'instant. Réessaie dans quelques minutes.";
  return `Erreur Gemini (${res.status}) ${msg}`.trim();
}

const n = (v) => Math.max(0, Number(v) || 0);

function normalize(r) {
  return {
    name: r.name || 'Repas',
    items: (r.items || []).map((i) => ({
      name: i.name || '', quantity: i.quantity || '', source: i.source || 'photo',
      kcal: n(i.kcal), protein: n(i.protein), carbs: n(i.carbs), fat: n(i.fat)
    })),
    fiber: n(r.fiber), sugar: n(r.sugar), sodium_mg: n(r.sodium_mg),
    extra: Object.fromEntries(EXTRA_NUTRIENTS.map((x) => [x.key, Math.round(n(r.extra?.[x.key]) * 100) / 100])),
    confidence: r.confidence || 'moyenne',
    notes: r.notes || ''
  };
}
