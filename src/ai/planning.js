import { askAi } from './keys.js';
import { AISLES, DAY_NAMES, SLOTS, slotOf, portionsByRecipe, batchSize } from '../plan.js';

// Demandes à l'IA pour la semaine : menu varié (avec ou sans batch cooking) et liste de courses.

const num = { type: 'NUMBER' };
const SLOT_KEYS = SLOTS.map((s) => s.key);

const PLAN_SCHEMA = {
  type: 'OBJECT',
  properties: {
    advice: { type: 'STRING', description: 'Deux phrases maximum, en tutoyant : la logique de la semaine (variété, temps, batch cooking)' },
    recipes: {
      type: 'ARRAY',
      description: 'Toutes les recettes utilisées dans la semaine, chacune une seule fois',
      items: {
        type: 'OBJECT',
        properties: {
          key: { type: 'STRING', description: 'Identifiant court unique, ex. "r1"' },
          name: { type: 'STRING', description: 'Nom court du plat en français' },
          emoji: { type: 'STRING', description: 'Un seul emoji' },
          cat: { type: 'STRING', enum: ['Petit-déjeuner', 'Plat', 'Encas', 'Dessert'] },
          time: { type: 'NUMBER', description: 'Temps total de préparation et cuisson en minutes' },
          level: { type: 'NUMBER', description: '1 très facile, 2 facile, 3 plus technique' },
          cost: { type: 'NUMBER', description: 'Coût d\'UNE portion en euros, prix de supermarché en France' },
          kcal: num, protein: num, carbs: num, fat: num,
          ingredients: { type: 'ARRAY', items: { type: 'STRING' }, description: 'Ingrédients pour UNE portion, avec quantités, ex. "150 g de blanc de poulet"' },
          steps: { type: 'ARRAY', items: { type: 'STRING' }, description: '2 à 5 étapes courtes' },
          keeps: { type: 'STRING', description: 'Pour un plat de batch cooking : conservation et réchauffage en une phrase, sinon chaîne vide' }
        },
        required: ['key', 'name', 'emoji', 'cat', 'time', 'level', 'cost', 'kcal', 'protein', 'carbs', 'fat', 'ingredients', 'steps', 'keeps']
      }
    },
    meals: {
      type: 'ARRAY',
      description: 'Un élément par repas à remplir',
      items: {
        type: 'OBJECT',
        properties: {
          day: { type: 'NUMBER', description: '0 = lundi … 6 = dimanche' },
          slot: { type: 'STRING', enum: SLOT_KEYS },
          recipe: { type: 'STRING', description: 'key de la recette' },
          from_batch: { type: 'BOOLEAN', description: 'true si le plat a été préparé pendant une séance de batch cooking' }
        },
        required: ['day', 'slot', 'recipe', 'from_batch']
      }
    },
    batch: {
      type: 'ARRAY',
      description: 'Séances de batch cooking (tableau vide si la personne n\'en veut pas)',
      items: {
        type: 'OBJECT',
        properties: {
          day: { type: 'NUMBER', description: '-1 = dimanche qui précède la semaine, 0 = lundi … 6 = dimanche' },
          minutes: { type: 'NUMBER', description: 'Durée totale de la séance' },
          title: { type: 'STRING', description: 'Titre court, ex. "Séance du dimanche"' },
          recipes: { type: 'ARRAY', items: { type: 'STRING' }, description: 'keys des recettes préparées pendant la séance' },
          steps: { type: 'ARRAY', items: { type: 'STRING' }, description: '4 à 10 étapes dans l\'ordre, qui font travailler plusieurs recettes en même temps (four, plaques, découpe)' },
          storage: { type: 'STRING', description: 'Une phrase : quoi mettre au frigo, quoi congeler' }
        },
        required: ['day', 'minutes', 'title', 'recipes', 'steps', 'storage']
      }
    }
  },
  required: ['advice', 'recipes', 'meals', 'batch']
};

export const TIME_OPTIONS = [
  { key: 'short', label: 'Peu', hint: '20 min max', max: 20 },
  { key: 'normal', label: 'Normal', hint: '40 min max', max: 40 },
  { key: 'long', label: 'J’ai le temps', hint: 'jusqu’à 1 h 30', max: 90 }
];
export const PLAN_FILTERS = ['Végétarien', 'Riche en protéines', 'Petit budget', 'Poisson 2 fois', 'Sans porc', 'Sans lactose', 'Sans gluten'];

const timeOf = (k) => TIME_OPTIONS.find((t) => t.key === k) || TIME_OPTIONS[1];

/* Propose une semaine de repas.
   prefs = { days: [0..6], slots: ['lunch', …], weekday, weekend: 'short'|'normal'|'long',
             batch: 0|1|2, batchDay: 0..6, batchMinutes, people, filters: [], request } */
export async function planWeek({ profile, goals, prefs, monday, kept = [], recentMeals = [], body = {} }) {
  const days = [...prefs.days].sort();
  const slots = SLOTS.filter((s) => prefs.slots.includes(s.key));
  const share = slots.reduce((t, s) => t + s.share, 0) || 1;
  const kcalFor = (s) => Math.round((goals.kcal * s.share) / share / 10) * 10;
  const wd = timeOf(prefs.weekday);
  const we = timeOf(prefs.weekend);
  const dayLine = (d) => {
    const date = new Date(monday); date.setDate(date.getDate() + d);
    return `${d} = ${DAY_NAMES[d]} ${date.getDate()}`;
  };
  const toFill = days.flatMap((d) => slots.map((s) => ({ d, s })))
    .filter(({ d, s }) => !kept.some((k) => k.day === d && k.slot === s.key));
  const month = monday.toLocaleDateString('fr-FR', { month: 'long' });

  const bName = (d) => (d < 0 ? 'dimanche qui précède la semaine (jour -1)' : `${DAY_NAMES[d].toLowerCase()} (jour ${d})`);
  const batchText = prefs.batch > 0
    ? `La personne veut faire du BATCH COOKING : ${prefs.batch === 1
        ? `une séance le ${bName(prefs.batchDay)}`
        : `deux séances, le ${bName(prefs.batchDay)} et le mercredi (jour 2)`}, de ${prefs.batchMinutes} minutes maximum chacune.
- Prépare pendant chaque séance 2 à 4 plats en grande quantité qui se gardent bien (plats mijotés, currys, gratins, salades de céréales, boulettes, légumes rôtis…). Chaque plat de batch sert 2 ou 3 repas, jamais deux repas de suite.
- Un plat de batch ne se mange qu'après sa séance (le jour même au plus tôt), et dans les 3 jours après la séance (4 au plus). Au-delà, dis dans "storage" de congeler les portions.
- Les repas qui viennent d'une séance ont from_batch = true : en semaine il ne reste qu'à réchauffer ou assembler (5 à 10 minutes).
- Les autres repas (en dehors du batch) restent rapides et simples.
- Dans "batch.steps", organise la séance pour faire avancer plusieurs plats en même temps : commence par ce qui cuit longtemps (four, mijoté), découpe pendant la cuisson, finis par les assemblages et la mise en boîtes.`
    : `La personne NE fait PAS de batch cooking : "batch" est un tableau vide et from_batch = false partout. Chaque repas se cuisine le jour même. Tu peux prévoir de cuisiner une double portion le soir pour le déjeuner du lendemain (au plus 2 fois dans la semaine).`;

  const prompt = `Tu es un diététicien et un cuisinier. Planifie les repas de la semaine du ${monday.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} pour cette personne.

Jours : ${days.map(dayLine).join(', ')}.
Repas à remplir (jour, repas) : ${toFill.map(({ d, s }) => `(${d}, ${s.key})`).join(' ')}.
${kept.length ? `Déjà prévus par la personne (garde-les, ne les remplace pas, mais tiens-en compte pour varier) : ${kept.map((k) => `${DAY_NAMES[k.day]} ${slotOf(k.slot).long} : ${k.name}`).join(' ; ')}.` : ''}
Repas : ${slots.map((s) => `${s.key} = ${s.long} (environ ${kcalFor(s)} kcal)`).join(', ')}.
Objectifs quotidiens : ${goals.kcal} kcal, protéines ${goals.protein} g, glucides ${goals.carbs} g, lipides ${goals.fat} g. Les repas prévus d'une journée s'approchent de ces calories réparties comme indiqué.
${body.goalText ? `But de la personne : ${body.goalText}.` : ''}
Temps pour cuisiner : du lundi au vendredi ${wd.label.toLowerCase()} (${wd.hint}) par repas ; le samedi et le dimanche ${we.label.toLowerCase()} (${we.hint}). Respecte "time" en conséquence.
${batchText}
${prefs.filters?.length ? `Contraintes : ${prefs.filters.join(', ')}.` : ''}
${recentMeals.length ? `Mangé récemment (évite de les reprendre) : ${recentMeals.join(', ')}.` : ''}
${prefs.request?.trim() ? `Ce que la personne demande (prioritaire) : ${prefs.request.trim()}` : ''}

Variété (très important) :
- Hors batch cooking, ne sers jamais deux fois le même plat dans la semaine. Les petits-déjeuners peuvent se répéter au plus 2 fois.
- Alterne les sources de protéines sur la semaine (volaille, poisson, œufs, légumineuses, viande rouge au plus 2 fois, tofu…), les féculents (riz, pâtes, pommes de terre, quinoa, semoule, pain, lentilles) et les cuisines (française, italienne, asiatique, mexicaine, orientale…).
- Utilise des légumes et fruits de saison en ${month}, et des ingrédients de supermarché français.
- Réutilise intelligemment certains ingrédients d'un plat à l'autre (un chou, une botte d'herbes, un pot de crème) pour éviter le gaspillage et raccourcir la liste de courses.

Règles :
- "meals" contient exactement les repas à remplir listés plus haut.
- Valeurs nutritionnelles et coût pour UNE portion, réalistes et cohérents (P×4 + G×4 + L×9 ≈ kcal). Ingrédients pour UNE portion.
- Réponds en français, en tutoyant.`;

  const r = await askAi(profile, { prompt, schema: PLAN_SCHEMA, temperature: 0.8, maxTokens: 8192 });
  return normalizePlan(r, { toFill, batchWanted: prefs.batch > 0 });
}

const n = (v) => Math.max(0, Number(v) || 0);

function normalizePlan(r, { toFill, batchWanted }) {
  const stamp = Date.now().toString(36);
  const ids = {};
  const recipes = {};
  (r.recipes || []).forEach((x, i) => {
    const id = `ai-${stamp}-${i}`;
    ids[x.key] = id;
    recipes[id] = {
      id, name: x.name || 'Plat', emoji: x.emoji || '🍽️', cat: x.cat || 'Plat',
      time: Math.round(n(x.time)) || 20, level: Math.min(3, Math.max(1, Math.round(n(x.level)) || 1)),
      cost: Math.round(n(x.cost) * 10) / 10,
      kcal: Math.round(n(x.kcal)), protein: Math.round(n(x.protein)), carbs: Math.round(n(x.carbs)), fat: Math.round(n(x.fat)),
      ingredients: (x.ingredients || []).filter(Boolean), steps: (x.steps || []).filter(Boolean),
      why: x.keeps || '', tags: [], ai: true
    };
  });
  const wanted = new Set(toFill.map(({ d, s }) => `${d}|${s.key}`));
  const meals = (r.meals || [])
    .map((m) => ({ day: Math.round(Number(m.day)), slot: m.slot, rid: ids[m.recipe], batch: batchWanted && Boolean(m.from_batch) }))
    .filter((m) => m.rid && wanted.has(`${m.day}|${m.slot}`));
  const batch = batchWanted ? (r.batch || []).map((b) => ({
    day: Math.min(6, Math.max(-1, Number.isFinite(Number(b.day)) ? Math.round(Number(b.day)) : -1)),
    minutes: Math.round(n(b.minutes)) || 120,
    title: b.title || 'Séance de batch cooking',
    recipes: (b.recipes || []).map((k) => ids[k]).filter(Boolean),
    steps: (b.steps || []).filter(Boolean),
    storage: b.storage || ''
  })).filter((b) => b.recipes.length) : [];
  if (!meals.length) throw new Error("L'IA n'a pas renvoyé de menu exploitable. Réessaie.");
  return { advice: r.advice || '', recipes, meals, batch };
}

const LIST_SCHEMA = {
  type: 'OBJECT',
  properties: {
    items: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING', description: 'Produit à acheter, ex. "Blanc de poulet"' },
          qty: { type: 'STRING', description: 'Quantité totale à acheter, arrondie à ce qui se vend, ex. "600 g", "2 boîtes (800 g)", "1 botte"' },
          aisle: { type: 'STRING', enum: AISLES }
        },
        required: ['name', 'qty', 'aisle']
      }
    }
  },
  required: ['items']
};

// Additionne et range par rayon les ingrédients de toutes les recettes de la semaine.
export async function buildShoppingList({ profile, plan }) {
  const lines = portionsByRecipe(plan).filter((x) => x.recipe.ingredients?.length).map(({ recipe, portions }) => {
    const per = recipe.makes ? `ingrédients pour une fournée de ${recipe.makes} (${batchSize(recipe)} portions)` : 'ingrédients pour 1 portion';
    return `- ${recipe.name} : ${portions} portion${portions > 1 ? 's' : ''} à préparer ; ${per} : ${recipe.ingredients.join(' ; ')}`;
  });
  if (!lines.length) return [];
  const prompt = `Tu prépares une liste de courses de supermarché français pour la semaine.
Voici les recettes, le nombre de portions à préparer et les ingrédients :
${lines.join('\n')}

Règles :
- Multiplie chaque ingrédient par le bon nombre de portions, puis additionne les ingrédients identiques ou équivalents d'une recette à l'autre (ex. 1/2 oignon + 1 oignon = 2 oignons).
- Donne des quantités que l'on peut acheter (ex. "3 oignons", "500 g", "1 boîte de 400 g", "1 botte"), arrondies au-dessus.
- Sel, poivre, huile, vinaigre, épices, sauce soja, levure : un seul article chacun, sans quantité précise, au rayon "Placard (à vérifier)".
- Une ligne par produit, nom court avec une majuscule. Range chaque produit dans le bon rayon.
- Réponds en français.`;
  const r = await askAi(profile, { prompt, schema: LIST_SCHEMA, temperature: 0.1, maxTokens: 8192 });
  return (r.items || []).filter((i) => i?.name).map((i, k) => ({
    id: `a${k}`, name: String(i.name), qty: String(i.qty || ''), aisle: AISLES.includes(i.aisle) ? i.aisle : 'Autres', done: false
  }));
}
