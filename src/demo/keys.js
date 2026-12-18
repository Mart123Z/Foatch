// Démo : l'IA est simulée. Les réponses ont la forme de celles du vrai service, après un petit délai.
export * from '../ai/keys.js';
import { EXTRA_NUTRIENTS } from '../nutrients.js';
import { RECIPES } from '../recipes.js';
import { AISLES, guessAisle } from '../plan.js';

export const hasAiKey = () => true;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (arr, n) => [...arr].sort(() => Math.random() - 0.5).slice(0, n);

const MEALS = [
  { re: /saumon|poisson|cabillaud/i, name: 'Saumon, riz et brocolis', items: [['Saumon grillé', '140 g', 290, 31, 0, 18], ['Riz basmati cuit', '150 g', 195, 4, 42, 1], ['Brocolis', '120 g', 40, 3, 4, 0]], sodium: 380, notes: '' },
  { re: /p[âa]tes|spaghetti|carbo|bolo/i, name: 'Pâtes à la carbonara', items: [['Spaghetti cuits', '220 g', 345, 12, 68, 2], ['Lardons', '60 g', 180, 9, 0, 16], ['Œuf', '1', 72, 6, 0, 5], ['Parmesan', '15 g', 60, 5, 0, 4]], sodium: 1650, notes: '' },
  { re: /salade|crudit/i, name: 'Salade composée', items: [['Salade verte', '60 g', 10, 1, 1, 0], ['Poulet grillé', '100 g', 165, 31, 0, 4], ['Tomates cerises', '100 g', 18, 1, 3, 0], ['Vinaigrette', '1 c. à soupe', 75, 0, 1, 8]], sodium: 520, notes: '' },
  { re: /burger|frite/i, name: 'Burger et frites', items: [['Burger', '1', 520, 28, 40, 26], ['Frites', '150 g', 470, 5, 60, 23]], sodium: 1700, notes: '' },
  { re: /pizza/i, name: 'Pizza margherita', items: [['Pizza margherita', '1/2 (200 g)', 520, 22, 66, 18]], sodium: 1300, notes: '' },
  { re: /yaourt|skyr|fruit|pomme|banane/i, name: 'Yaourt et fruit', items: [['Yaourt nature', '125 g', 70, 5, 6, 2], ['Pomme', '1', 80, 0, 19, 0]], sodium: 60, notes: '' },
];
const DEFAULT_MEAL = { name: 'Poulet, riz et légumes', items: [['Blanc de poulet', '130 g', 215, 40, 0, 5], ['Riz cuit', '150 g', 195, 4, 42, 1], ['Légumes sautés', '150 g', 90, 3, 10, 4], ['Huile d’olive', '1 c. à café', 45, 0, 0, 5]], sodium: 450, notes: '' };

function meal(prompt) {
  const user = (prompt.match(/Précisions de l'utilisateur : ([\s\S]*?)(\n\n|$)/) || [])[1] || '';
  const m = MEALS.find((x) => x.re.test(user)) || DEFAULT_MEAL;
  return {
    name: m.name,
    items: m.items.map(([name, quantity, kcal, protein, carbs, fat]) => ({ name, quantity, source: user ? 'texte' : 'photo', kcal, protein, carbs, fat })),
    fiber: 5, sugar: 8, sodium_mg: m.sodium,
    extra: Object.fromEntries(EXTRA_NUTRIENTS.map((x) => [x.key, 0])),
    confidence: 'bonne', notes: m.notes
  };
}

function goals(prompt) {
  const g = (re, d) => Number((prompt.match(re) || [])[1]) || d;
  const w = g(/Poids : ([\d.]+)/, 70), h = g(/Taille : (\d+)/, 175), a = g(/Âge : (\d+)/, 25);
  const female = /Genre : femme/.test(prompt);
  const bmr = 10 * w + 6.25 * h - 5 * a + (female ? -161 : 5);
  const f = /très active/.test(prompt) ? 1.725 : /active \(3/.test(prompt) ? 1.55 : /faible/.test(prompt) ? 1.3 : 1.45;
  const tdee = bmr * f;
  const goal = (prompt.match(/Ce que la personne veut faire : (.*)/) || [])[1] || '';
  const muscle = /muscle|masse/i.test(goal), lose = /perdre|maigrir|sèche|gras/i.test(goal);
  const kcal = Math.round((tdee + (muscle ? 250 : lose ? -tdee * 0.17 : 0)) / 50) * 50;
  const protein = Math.round((w * (muscle ? 2 : 1.8)) / 5) * 5, fat = Math.round((w * 0.9) / 5) * 5;
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4 / 5) * 5);
  return {
    maintenance_kcal: Math.round(tdee), kcal, protein, carbs, fat,
    summary: muscle ? 'Prise de muscle' : lose ? 'Perte de gras' : 'Maintien',
    reasons: [
      `Avec ${w} kg, ${h} cm et ${a} ans, ton corps dépense environ ${Math.round(tdee / 50) * 50} kcal par jour, activité comprise.`,
      muscle ? 'Tu veux prendre du muscle : j’ajoute environ 250 kcal pour construire sans trop de gras.' : lose ? 'Tu veux perdre du gras : je retire environ 17 %, assez pour avancer sans avoir faim.' : 'Tu veux garder ton poids : on vise ta dépense, ni plus ni moins.',
      `${protein} g de protéines par jour protègent tes muscles ; le reste se partage entre glucides et lipides.`
    ],
    tip: 'Pèse-toi une fois par semaine, le matin : on ajustera dans 3 semaines.'
  };
}

const toAi = (r, why) => ({ name: r.name, emoji: r.emoji, cat: r.cat, time: r.time, level: r.level, cost: r.cost, kcal: r.kcal, protein: r.protein, carbs: r.carbs, fat: r.fat, ingredients: r.ingredients, steps: r.steps, why });

function recipes(prompt) {
  const left = Number((prompt.match(/Reste pour la journée : (-?\d+) kcal/) || [])[1]) || 800;
  const protLeft = Number((prompt.match(/Reste pour la journée : -?\d+ kcal, P (-?\d+) g/) || [])[1]) || 40;
  const ask = (prompt.match(/Ce que la personne demande[^:]*: (.*)/) || [])[1] || '';
  const words = ask.toLowerCase().split(/[^a-zà-ÿœ]+/).filter((w) => w.length > 3);
  let pool = RECIPES.filter((r) => r.kcal <= Math.max(250, left));
  const hit = pool.filter((r) => words.some((w) => (r.name + ' ' + r.ingredients.join(' ')).toLowerCase().includes(w.replace(/s$/, ''))));
  pool = [...pick(hit, 3), ...pick(pool.filter((r) => !hit.includes(r)).sort((a, b) => b.protein - a.protein).slice(0, 8), 3)].slice(0, 3);
  return {
    advice: left > 0
      ? `Il te reste ${left} kcal et ${Math.max(0, protLeft)} g de protéines à prendre${ask ? ', alors j’ai cherché avec ce que tu m’as dit' : ''}. Je t’ai choisi des plats riches en protéines qui rentrent dans ce qu’il te reste.`
      : 'Tu as atteint ton objectif du jour : je te propose des choses très légères, seulement si tu as faim.',
    recipes: pool.map((r) => toAi(r, hit.includes(r) ? 'Avec ce que tu as sous la main.' : `${r.protein} g de protéines pour ${r.kcal} kcal.`))
  };
}

function week(prompt) {
  const fill = [...prompt.matchAll(/\((\d), (\w+)\)/g)].map((m) => ({ day: Number(m[1]), slot: m[2] }));
  const bySlot = { breakfast: RECIPES.filter((r) => r.cat === 'Petit-déjeuner'), snack: RECIPES.filter((r) => r.cat === 'Encas'), lunch: RECIPES.filter((r) => r.cat === 'Plat'), dinner: RECIPES.filter((r) => r.cat === 'Plat') };
  const batch = /BATCH COOKING/.test(prompt);
  const used = new Map();
  const keyOf = (r) => { if (!used.has(r.id)) used.set(r.id, { key: `r${used.size}`, r }); return used.get(r.id).key; };
  const plats = pick(bySlot.lunch, 14);
  const batchPlats = batch ? plats.slice(0, 3) : [];
  let pi = batch ? 3 : 0;
  const meals = fill.map(({ day, slot }, i) => {
    const pool = bySlot[slot] || bySlot.lunch;
    let r, fromBatch = false;
    if ((slot === 'lunch' || slot === 'dinner') && batch && day <= 3 && i % 2 === 0) { r = batchPlats[(i / 2) % batchPlats.length]; fromBatch = true; }
    else if (slot === 'lunch' || slot === 'dinner') r = plats[pi++ % plats.length];
    else r = pool[i % pool.length];
    return { day, slot, recipe: keyOf(r), from_batch: fromBatch };
  });
  const bDay = Number((prompt.match(/\(jour (-?\d)\)/) || [])[1] ?? -1);
  return {
    advice: batch
      ? 'Une séance de batch pour les plats qui se gardent bien, puis des repas rapides le reste de la semaine. J’ai varié poisson, volaille, œufs et légumineuses.'
      : 'Des plats simples et variés : poisson, volaille, œufs et légumineuses, avec des légumes de saison.',
    recipes: [...used.values()].map(({ key, r }) => ({ ...toAi(r, ''), key, keeps: batchPlats.includes(r) ? 'Se garde 3 jours au frais.' : '' })),
    meals,
    batch: batch ? [{ day: bDay, minutes: 120, title: 'Séance de batch cooking', recipes: batchPlats.map(keyOf),
      steps: ['Lance d’abord ce qui cuit au four.', 'Pendant la cuisson, découpe les légumes des autres plats.', 'Fais cuire les féculents en une fois.', 'Laisse refroidir et répartis en boîtes.'],
      storage: 'Au frais 3 jours ; congèle les portions de jeudi et vendredi.' }] : []
  };
}

function shopping(prompt) {
  const items = new Map();
  for (const line of prompt.split('Règles')[0].split('\n').filter((l) => l.startsWith('- '))) {
    const ings = (line.split(/ : /).pop() || '').split(' ; ');
    for (const raw of ings) {
      const name = raw.replace(/^[\d/.,]+\s*(g|kg|mL|cl|l|c\. à (soupe|café)|tranches?|boîtes?)?\s*(de |d'|d’)?/i, '').trim();
      if (!name) continue;
      const nice = name.charAt(0).toUpperCase() + name.slice(1);
      if (!items.has(nice)) items.set(nice, { name: nice, qty: raw.match(/^[\d/.,]+\s*\S*/)?.[0] || '', aisle: AISLES.includes(guessAisle(nice)) ? guessAisle(nice) : 'Autres' });
    }
  }
  return { items: [...items.values()] };
}

export async function askAi(profile, { prompt, schema }) {
  const p = schema?.properties || {};
  if (p.items && p.confidence) { await wait(5500); return meal(prompt); }
  if (p.maintenance_kcal) { await wait(2500); return goals(prompt); }
  if (p.meals && p.batch) { await wait(4500); return week(prompt); }
  if (p.recipes) { await wait(2800); return recipes(prompt); }
  if (p.items) { await wait(2200); return shopping(prompt); }
  await wait(1000);
  throw new Error('Démo : cette demande à l’IA n’est pas simulée.');
}
