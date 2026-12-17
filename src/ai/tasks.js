import { EXTRA_NUTRIENTS } from '../nutrients.js';
import { askAi } from './keys.js';

// Demandes faites à l'IA (analyse de repas, objectifs, recettes). La clé utilisée et la bascule
// d'une clé à l'autre sont gérées par askAi.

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

export async function analyzeMeal({ profile, mainImage, extraImages = [], text = '' }) {
  const images = [mainImage, ...extraImages].filter(Boolean);
  if (!images.length && !text.trim()) throw new Error('Ajoute une photo ou une description du repas.');
  const prompt = [PROMPT, text.trim() && `Précisions de l'utilisateur : ${text.trim()}`, !images.length && "Il n'y a pas de photo : base-toi uniquement sur le texte."].filter(Boolean).join('\n\n');
  const out = await askAi(profile, { prompt, images, schema: SCHEMA, temperature: 0.2 });
  return normalize(out);
}

const GOALS_SCHEMA = {
  type: 'OBJECT',
  properties: {
    maintenance_kcal: { type: 'NUMBER', description: 'Dépense énergétique quotidienne estimée' },
    kcal: num, protein: num, carbs: num, fat: num,
    summary: { type: 'STRING', description: 'Étiquette très courte du but, ex. "Prise de muscle"' },
    reasons: { type: 'ARRAY', items: { type: 'STRING' }, description: '3 phrases courtes et simples qui expliquent les chiffres' },
    tip: { type: 'STRING', description: 'Un conseil court de suivi (pesée, ajustement)' }
  },
  required: ['maintenance_kcal', 'kcal', 'protein', 'carbs', 'fat', 'summary', 'reasons', 'tip']
};

const ACTIVITY_LABELS = {
  low: 'faible (peu ou pas de sport)',
  moderate: 'modérée (1 à 2 séances de sport par semaine)',
  active: 'active (3 à 5 séances de sport par semaine)',
  very: 'très active (sport presque tous les jours ou travail physique)'
};

// Propose des objectifs quotidiens (calories et macros) à partir du profil et du but décrit.
export async function suggestGoals({ profile, body }) {
  const prompt = `Tu es un diététicien du sport. Fixe des objectifs nutritionnels QUOTIDIENS pour cette personne.
Profil :
- Genre : ${body.sex === 'female' ? 'femme' : 'homme'}
- Âge : ${body.age} ans
- Poids : ${body.weight} kg
- Taille : ${body.height} cm
- Activité physique : ${ACTIVITY_LABELS[body.activity] || ACTIVITY_LABELS.moderate}
- Activité au quotidien (marche, trajets, travail debout…) : ${body.daily?.trim() || 'non précisé'}
- Ce que la personne veut faire : ${body.goalText?.trim() || 'garder son poids et manger équilibré'}

Méthode :
- Estime le métabolisme de base (Mifflin-St Jeor), puis la dépense totale en tenant compte du sport ET de l'activité de tous les jours décrite (marche, trajets à pied, escaliers, pas par jour…).
- Ajuste selon le but : perte de gras environ -15 à -20 %, prise de muscle environ +200 à +300 kcal, maintien = dépense. Jamais en dessous de 1 500 kcal pour un homme ni 1 200 kcal pour une femme.
- Protéines 1,6 à 2,2 g/kg selon le but, lipides 0,8 à 1 g/kg (au moins 20 % des calories), le reste en glucides.
- Vérifie que protéines×4 + glucides×4 + lipides×9 ≈ calories. Arrondis les calories à 50 près et les grammes à 5 près.
- Dans "reasons", explique en 3 phrases simples, en tutoyant, d'où viennent les chiffres, en citant ce que la personne a écrit.
- Réponds en français.`;
  const r = await askAi(profile, { prompt, schema: GOALS_SCHEMA, temperature: 0.3 });
  const round = (v, step) => Math.round(n(v) / step) * step;
  return {
    maintenance: round(r.maintenance_kcal, 50),
    kcal: round(r.kcal, 50), protein: round(r.protein, 5), carbs: round(r.carbs, 5), fat: round(r.fat, 5),
    summary: r.summary || '',
    reasons: (r.reasons || []).filter(Boolean).slice(0, 4),
    tip: r.tip || ''
  };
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

const RECIPE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    advice: { type: 'STRING', description: 'Une ou deux phrases qui résument ce qu\'il reste à manger aujourd\'hui et la logique des choix, en tutoyant' },
    recipes: {
      type: 'ARRAY',
      description: '3 propositions différentes',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING', description: 'Nom court du plat en français' },
          emoji: { type: 'STRING', description: 'Un seul emoji qui représente le plat' },
          cat: { type: 'STRING', enum: ['Petit-déjeuner', 'Plat', 'Encas', 'Dessert'] },
          time: { type: 'NUMBER', description: 'Temps total en minutes' },
          level: { type: 'NUMBER', description: '1 très facile, 2 facile, 3 plus technique' },
          cost: { type: 'NUMBER', description: 'Coût estimé d\'une portion en euros, prix de supermarché en France' },
          kcal: num, protein: num, carbs: num, fat: num,
          ingredients: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Ingrédients pour une portion, avec quantités en grammes ou unités' },
          steps: { type: 'ARRAY', items: { type: 'STRING' }, description: '2 à 5 étapes courtes' },
          why: { type: 'STRING', description: 'Une phrase : pourquoi ce plat convient maintenant' }
        },
        required: ['name', 'emoji', 'cat', 'time', 'level', 'cost', 'kcal', 'protein', 'carbs', 'fat', 'ingredients', 'steps', 'why']
      }
    }
  },
  required: ['advice', 'recipes']
};

// Propose 3 plats adaptés à ce qui reste à manger aujourd'hui, au profil et aux envies de la personne.
export async function suggestRecipes({ profile, goals, eaten, todayMeals = [], recentMeals = [], body = {}, request = '', filters = [], now = new Date() }) {
  const left = Object.fromEntries(['kcal', 'protein', 'carbs', 'fat'].map((k) => [k, Math.round((goals[k] || 0) - (eaten[k] || 0))]));
  const hour = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const line = (m) => `- ${m.name} (${Math.round(m.kcal)} kcal, P ${Math.round(m.protein)} g, G ${Math.round(m.carbs)} g, L ${Math.round(m.fat)} g)`;
  const prompt = `Tu es un diététicien et cuisinier. Propose 3 plats à manger MAINTENANT à cette personne.
Il est ${hour}.

Objectifs du jour : ${goals.kcal} kcal, protéines ${goals.protein} g, glucides ${goals.carbs} g, lipides ${goals.fat} g.
Déjà mangé aujourd'hui : ${Math.round(eaten.kcal)} kcal, P ${Math.round(eaten.protein)} g, G ${Math.round(eaten.carbs)} g, L ${Math.round(eaten.fat)} g.
Reste pour la journée : ${left.kcal} kcal, P ${left.protein} g, G ${left.carbs} g, L ${left.fat} g.
${todayMeals.length ? `Repas d'aujourd'hui :\n${todayMeals.map(line).join('\n')}` : "Aucun repas noté aujourd'hui."}
${recentMeals.length ? `Repas des jours précédents (évite de les répéter) : ${recentMeals.join(', ')}.` : ''}
${body.goalText ? `But de la personne : ${body.goalText}.` : ''}
${filters.length ? `Contraintes : ${filters.join(', ')}.` : ''}
${request.trim() ? `Ce que la personne demande (prioritaire, par ex. ingrédients qu'elle a, temps dispo, envie) : ${request.trim()}` : ''}

Règles :
- Choisis le type de repas selon l'heure et ce qui a déjà été mangé (pas un dîner complet à 16 h si elle demande un encas).
- Les calories d'un plat ne doivent pas dépasser ce qui reste, sauf s'il reste moins de 150 kcal : propose alors des encas très légers. S'il reste beaucoup, un repas peut couvrir une bonne part du reste, mais pense aux repas encore à venir dans la journée.
- Comble en priorité les macros qui manquent le plus (souvent les protéines).
- Plats simples, avec des ingrédients de supermarché français. Valeurs nutritionnelles pour UNE portion, réalistes et cohérentes (P×4 + G×4 + L×9 ≈ kcal).
- 3 propositions variées (par ex. une rapide, une plus gourmande, une plus légère).
- Réponds en français, en tutoyant.`;
  const r = await askAi(profile, { prompt, schema: RECIPE_SCHEMA, temperature: 0.7 });
  const stamp = Date.now();
  return {
    advice: r.advice || '',
    recipes: (r.recipes || []).slice(0, 3).map((x, i) => ({
      id: `ai-${stamp}-${i}`,
      name: x.name || 'Plat', emoji: x.emoji || '🍽️', cat: x.cat || 'Plat',
      time: Math.round(n(x.time)) || 15, level: Math.min(3, Math.max(1, Math.round(n(x.level)) || 1)),
      cost: Math.round(n(x.cost) * 10) / 10,
      kcal: Math.round(n(x.kcal)), protein: Math.round(n(x.protein)), carbs: Math.round(n(x.carbs)), fat: Math.round(n(x.fat)),
      ingredients: (x.ingredients || []).filter(Boolean), steps: (x.steps || []).filter(Boolean),
      why: x.why || '', tags: [], ai: true
    }))
  };
}
