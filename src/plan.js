// Planning de la semaine et liste de courses : formes des données et calculs sans IA.
//
// profile.weekPlans[clé] = {
//   start: 'AAAA-MM-JJ' (lundi), slots: ['lunch', 'dinner'], people: 1,
//   days: [7 × { breakfast?, lunch?, snack?, dinner? : { rid, batch } | null }],
//   recipes: { [rid]: recette (ingrédients pour UNE portion, sauf si `makes`) },
//   batch: [{ day, minutes, title, steps, recipes: [rid], storage }], advice: '',
//   shopping: { items: [{ id, name, qty, aisle, done, custom }], sig, at } | null
// }

export const SLOTS = [
  { key: 'breakfast', label: 'Petit-déj', long: 'Petit-déjeuner', share: 0.25 },
  { key: 'lunch', label: 'Déjeuner', long: 'Déjeuner', share: 0.35 },
  { key: 'snack', label: 'Encas', long: 'Encas', share: 0.1 },
  { key: 'dinner', label: 'Dîner', long: 'Dîner', share: 0.3 }
];
export const slotOf = (k) => SLOTS.find((s) => s.key === k);
export const DEFAULT_SLOTS = ['lunch', 'dinner'];

export const DAY_NAMES = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const DAY_SHORT = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

const p2 = (n) => String(n).padStart(2, '0');
export const isoDay = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const fromIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

// Lundi de la semaine d'une date.
export function mondayOf(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}
export const addDays = (date, n) => { const d = new Date(date); d.setDate(d.getDate() + n); return d; };
// Clé Firestore d'une semaine (lettres et chiffres seulement, pour les chemins de champ).
export const weekKey = (monday) => `w${isoDay(monday).replace(/-/g, '')}`;

export function weekLabel(monday) {
  const end = addDays(monday, 6);
  const sameMonth = monday.getMonth() === end.getMonth();
  const a = monday.toLocaleDateString('fr-FR', sameMonth ? { day: 'numeric' } : { day: 'numeric', month: 'short' });
  const b = end.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  return `${a} – ${b}`;
}

export function emptyPlan(monday, prev) {
  return {
    start: isoDay(monday),
    slots: prev?.slots?.length ? prev.slots : DEFAULT_SLOTS,
    people: prev?.people || 1,
    days: Array.from({ length: 7 }, () => ({})),
    recipes: {}, batch: [], advice: '', shopping: null
  };
}

// Repas prévus : [{ day, slot, entry, recipe }].
export function plannedMeals(plan) {
  if (!plan) return [];
  const out = [];
  plan.days.forEach((d, day) => SLOTS.forEach(({ key }) => {
    const entry = d?.[key];
    if (entry?.rid && plan.recipes[entry.rid]) out.push({ day, slot: key, entry, recipe: plan.recipes[entry.rid] });
  }));
  return out;
}

// Retire du dictionnaire les recettes qui ne servent plus.
export function pruneRecipes(plan) {
  const used = new Set(plannedMeals(plan).map((m) => m.entry.rid));
  plan.batch.forEach((b) => b.recipes.forEach((r) => used.add(r)));
  return { ...plan, recipes: Object.fromEntries(Object.entries(plan.recipes).filter(([k]) => used.has(k))) };
}

// Nombre de portions à préparer de chaque recette (repas prévus × personnes).
export function portionsByRecipe(plan) {
  const count = {};
  plannedMeals(plan).forEach((m) => { count[m.entry.rid] = (count[m.entry.rid] || 0) + 1; });
  const people = plan.people || 1;
  return Object.entries(count).map(([rid, n]) => ({ rid, recipe: plan.recipes[rid], portions: n * people }));
}

// Empreinte de ce qui compte pour la liste : si elle change, la liste est à refaire.
export function shoppingSig(plan) {
  return portionsByRecipe(plan).filter((x) => x.recipe.ingredients?.length)
    .map((x) => `${x.rid}:${x.portions}`).sort().join('|');
}

export function weekCost(plan) {
  return portionsByRecipe(plan).reduce((t, x) => t + (Number(x.recipe.cost) || 0) * x.portions, 0);
}

export function dayTotals(plan, day) {
  return plannedMeals(plan).filter((m) => m.day === day)
    .reduce((t, m) => ({ kcal: t.kcal + (m.recipe.kcal || 0), protein: t.protein + (m.recipe.protein || 0) }), { kcal: 0, protein: 0 });
}

// Nombre de portions d'une fournée (recettes « meal prep » du catalogue : makes = « 9 carrés », « 20 bouchées (4 portions) »).
export function batchSize(recipe) {
  if (!recipe.makes) return 1;
  const m = recipe.makes.match(/\((\d+)\s*portions?\)/) || recipe.makes.match(/(\d+)/);
  return m ? Number(m[1]) : 1;
}

/* ---------- Liste de courses sans IA ---------- */

export const AISLES = ['Fruits et légumes', 'Viandes et poissons', 'Crèmerie et œufs', 'Boulangerie', 'Épicerie salée', 'Épicerie sucrée', 'Surgelés', 'Boissons', 'Placard (à vérifier)', 'Autres'];

const AISLE_WORDS = [
  ['Placard (à vérifier)', /(?<!\p{L})(sel|poivre|huile|vinaigre|épices?|cumin|paprika|curry|cannelle|curcuma|herbes de provence|origan|thym|levure|bicarbonate|sauce soja|moutarde|ail en poudre|piment)(?:s|x)?(?!\p{L})/iu],
  ['Viandes et poissons', /(?<!\p{L})(poulet|dinde|bœuf|boeuf|porc|jambon|lardons|saumon|thon|cabillaud|crevettes?|poisson|steak|veau|agneau|canard|sardines?|maquereau|merlu|colin|chorizo|saucisses?)(?:s|x)?(?!\p{L})/iu],
  ['Crèmerie et œufs', /(?<!\p{L})(œufs?|oeufs?|lait|yaourts?|skyr|fromage|feta|mozzarella|emmental|parmesan|beurre|crème|cottage|ricotta|blanc d'œuf|chèvre)(?:s|x)?(?!\p{L})/iu],
  ['Fruits et légumes', /(?<!\p{L})(banane|pomme|poire|citron|orange|fruits?|baies|framboises|myrtilles|tomates? cerises?|avocat|brocoli|courgette|carotte|oignon|ail|échalote|poivron|épinards|salade|concombre|champignons?|haricots verts|patate douce|pommes? de terre|chou|poireau|aubergine|courge|potiron|herbes|persil|coriandre|basilic|ciboulette|menthe|gingembre|légumes)(?:s|x)?(?!\p{L})/iu],
  ['Boulangerie', /(?<!\p{L})(pain|baguette|tortillas?|wraps?|pita|brioche)(?:s|x)?(?!\p{L})/iu],
  ['Surgelés', /surgel/i],
  ['Épicerie sucrée', /(?<!\p{L})(chocolat|cacao|miel|sucre|confiture|granola|compote|biscuits?|pépites|sirop|whey)(?:s|x)?(?!\p{L})/iu],
  ['Épicerie salée', /(?<!\p{L})(riz|pâtes|quinoa|semoule|boulgour|lentilles|pois chiches|haricots rouges|farine|flocons|avoine|coulis|tomates concassées|lait de coco|bouillon|thon en boîte|noix|amandes|graines|cacahuète|tofu|tempeh)(?:s|x)?(?!\p{L})/iu]
];
export const guessAisle = (name) => (AISLE_WORDS.find(([, re]) => re.test(name)) || ['Autres'])[0];

const FRACTIONS = { '1/2': 0.5, '1/3': 1 / 3, '2/3': 2 / 3, '1/4': 0.25, '3/4': 0.75, '½': 0.5, '¼': 0.25, '¾': 0.75 };
const UNITS = ['kg', 'g', 'mL', 'ml', 'cL', 'cl', 'L', 'l', 'c. à soupe', 'c. à café', 'boîtes?', 'sachets?', 'tranches?', 'gousses?', 'pots?', 'pincées?', 'brins?', 'bottes?', 'verres?', 'poignées?'];
const QTY_RE = new RegExp(`^(\\d+(?:[.,]\\d+)?|\\d+/\\d+|[½¼¾])\\s*(${UNITS.join('|')})?\\.?\\s+(?:de |d'|d’)?(.+)$`, 'i');

// « 150 g de blanc de poulet » → { qty: 150, unit: 'g', name: 'blanc de poulet' }
export function parseIngredient(line) {
  const text = line.replace(/\s*\(.*?\)\s*/g, ' ').trim();
  const m = text.match(QTY_RE);
  if (!m) return { qty: null, unit: '', name: text };
  const raw = m[1].replace(',', '.');
  const qty = FRACTIONS[raw] ?? (raw.includes('/') ? Number(raw.split('/')[0]) / Number(raw.split('/')[1]) : Number(raw));
  let unit = (m[2] || '').replace(/^ml$/i, 'mL').replace(/^cl$/i, 'cL').replace(/^l$/, 'L');
  if (/^(boîte|sachet|tranche|gousse|pot|pincée|brin|botte|verre|poignée)s?$/i.test(unit)) unit = unit.replace(/s$/, '');
  return { qty, unit, name: m[3].trim() };
}

const fmtQty = (q) => {
  const r = q >= 100 ? Math.round(q / 5) * 5 : q >= 10 ? Math.round(q) : Math.round(q * 4) / 4;
  return r.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
};
const plural = (unit, q) => (unit && q > 1 && !/^(g|kg|mL|cL|L|c\. à)/.test(unit) ? `${unit}s` : unit);

// Additionne les ingrédients de toutes les recettes, à la bonne échelle.
export function localShoppingList(plan) {
  const acc = new Map();
  for (const { recipe, portions } of portionsByRecipe(plan)) {
    const factor = portions / batchSize(recipe);
    for (const line of recipe.ingredients || []) {
      // « Brownie : 1 banane, 2 œufs » ou « 1/2 oignon, 1/2 poivron » : un article par morceau chiffré.
      const body = /^[A-ZÀ-Ü][\w ]+ : /.test(line) ? line.replace(/^[^:]+:\s*/, '') : line;
      const parts = body.split(/,\s*(?=\d|[½¼¾])/);
      for (const part of parts) {
        const p = parseIngredient(part);
        const key = `${p.name.toLowerCase().replace(/(?<=\p{L}{3})[sx]$/u, '')}|${p.unit}`;
        const cur = acc.get(key) || { name: p.name.charAt(0).toUpperCase() + p.name.slice(1), unit: p.unit, qty: 0, counted: p.qty != null, times: 0 };
        if (p.qty != null) cur.qty += p.qty * factor; else cur.times += 1;
        acc.set(key, cur);
      }
    }
  }
  return [...acc.values()].map((x, i) => {
    const aisle = guessAisle(x.name);
    const q = x.unit ? x.qty : Math.ceil(x.qty - 0.01);
    return {
      id: `l${i}`, name: x.name, aisle, done: false,
      qty: x.counted && q && !aisle.startsWith('Placard') ? `${fmtQty(q)}${x.unit ? ` ${plural(x.unit, q)}` : ''}` : ''
    };
  });
}

// Garde les cases cochées et les ajouts à la main quand la liste est refaite.
export function mergeShopping(oldItems = [], fresh = []) {
  const done = new Set(oldItems.filter((i) => i.done).map((i) => i.name.toLowerCase()));
  return [
    ...fresh.map((i) => ({ ...i, done: done.has(i.name.toLowerCase()) })),
    ...oldItems.filter((i) => i.custom)
  ];
}

export function shoppingText(plan, items) {
  const by = groupByAisle(items.filter((i) => !i.done));
  const lines = [`Courses Foatch · semaine du ${weekLabel(fromIso(plan.start))}`];
  by.forEach(([aisle, list]) => {
    lines.push('', aisle);
    list.forEach((i) => lines.push(`- ${i.name}${i.qty ? ` : ${i.qty}` : ''}`));
  });
  return lines.join('\n');
}

export function groupByAisle(items) {
  const groups = new Map();
  items.forEach((i) => {
    const a = AISLES.includes(i.aisle) ? i.aisle : 'Autres';
    groups.set(a, [...(groups.get(a) || []), i]);
  });
  return AISLES.filter((a) => groups.has(a)).map((a) => [a, groups.get(a)]);
}
