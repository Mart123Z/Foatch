// Données d'exemple de la démo : un profil et une semaine de repas.
const plate = (emoji, bg) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${bg}"/><circle cx="60" cy="60" r="44" fill="#fff"/><circle cx="60" cy="60" r="34" fill="#F4F6F4"/><text x="60" y="74" font-size="40" text-anchor="middle">${emoji}</text></svg>`);

export const PLATES = { porridge: plate('🥣', '#F7E3C8'), bowl: plate('🥗', '#DCE5DF'), pates: plate('🍝', '#F6D9C2'), saumon: plate('🐟', '#D9E8F2'),
  omelette: plate('🍳', '#F5EBC4'), curry: plate('🍛', '#F2D7B8'), skyr: plate('🫐', '#E4DDF2'), pizza: plate('🍕', '#F4D2C4'), soupe: plate('🍲', '#E9E0C8'), wrap: plate('🌯', '#E8DCCB') };

const M = {
  porridge: { name: 'Porridge banane', type: 'Petit-déjeuner', h: 8.2, items: [['Flocons d’avoine', '60 g', 225, 8, 36, 4], ['Lait demi-écrémé', '250 mL', 115, 8, 12, 4], ['Banane', '1', 105, 1, 24, 0]], sodium: 120 },
  skyr: { name: 'Skyr, fruits rouges et granola', type: 'Petit-déjeuner', h: 7.9, items: [['Skyr nature', '200 g', 125, 22, 8, 0], ['Fruits rouges', '100 g', 45, 1, 9, 0], ['Granola', '30 g', 135, 3, 19, 5]], sodium: 90 },
  bowl: { name: 'Bowl poulet, riz, avocat', type: 'Déjeuner', h: 12.75, items: [['Blanc de poulet', '130 g', 215, 40, 0, 5], ['Riz basmati cuit', '150 g', 195, 4, 42, 1], ['Avocat', '1/2', 160, 2, 2, 15], ['Sauce soja', '1 c. à soupe', 10, 1, 1, 0]], sodium: 1100 },
  pates: { name: 'Pâtes bolognaise', type: 'Déjeuner', h: 12.5, items: [['Pâtes cuites', '220 g', 345, 12, 68, 2], ['Sauce bolognaise', '150 g', 210, 14, 9, 13], ['Parmesan', '10 g', 40, 4, 0, 3]], sodium: 950 },
  saumon: { name: 'Saumon, riz et brocolis', type: 'Dîner', h: 19.75, items: [['Saumon grillé', '140 g', 290, 31, 0, 18], ['Riz basmati cuit', '150 g', 195, 4, 42, 1], ['Brocolis', '120 g', 40, 3, 4, 0]], sodium: 380 },
  omelette: { name: 'Omelette épinards et feta', type: 'Dîner', h: 20, items: [['Œufs', '3', 215, 19, 1, 15], ['Épinards', '80 g', 20, 2, 1, 0], ['Feta', '30 g', 80, 4, 1, 7], ['Pain complet', '1 tranche', 85, 4, 14, 1]], sodium: 820 },
  curry: { name: 'Curry de pois chiches', type: 'Dîner', h: 19.5, items: [['Pois chiches', '150 g', 210, 11, 27, 4], ['Lait de coco léger', '100 mL', 75, 1, 3, 7], ['Riz cuit', '120 g', 155, 3, 34, 0], ['Épinards', '50 g', 12, 1, 1, 0]], sodium: 640 },
  pizza: { name: 'Pizza margherita', type: 'Dîner', h: 20.5, items: [['Pizza margherita', '1/2 (200 g)', 520, 22, 66, 18]], sodium: 1300 },
  soupe: { name: 'Soupe de légumes et tartine', type: 'Dîner', h: 19.6, items: [['Soupe de légumes', '350 mL', 140, 4, 22, 3], ['Pain complet et chèvre', '1 tartine', 210, 10, 22, 9]], sodium: 900 },
  wrap: { name: 'Wrap poulet crudités', type: 'Déjeuner', h: 12.6, items: [['Galette de blé', '1', 190, 5, 32, 4], ['Poulet', '100 g', 165, 31, 0, 4], ['Crudités et sauce yaourt', '', 70, 3, 7, 3]], sodium: 780 },
};
const DAYS = [
  ['porridge', 'pates', 'curry'], ['skyr', 'wrap', 'saumon'], ['porridge', 'bowl', 'pizza'],
  ['skyr', 'pates', 'soupe'], ['porridge', 'wrap', 'omelette'], ['skyr', 'bowl', 'curry']
];
const emoji = { porridge: 'porridge', skyr: 'skyr', bowl: 'bowl', pates: 'pates', saumon: 'saumon', omelette: 'omelette', curry: 'curry', pizza: 'pizza', soupe: 'soupe', wrap: 'wrap' };

function meal(key, date) {
  const m = M[key];
  const at = new Date(date); at.setHours(Math.floor(m.h), Math.round((m.h % 1) * 60), 0, 0);
  const items = m.items.map(([name, quantity, kcal, protein, carbs, fat]) => ({ name, quantity, source: 'photo', kcal, protein, carbs, fat }));
  const t = items.reduce((s, i) => ({ kcal: s.kcal + i.kcal, protein: s.protein + i.protein, carbs: s.carbs + i.carbs, fat: s.fat + i.fat }), { kcal: 0, protein: 0, carbs: 0, fat: 0 });
  return { name: m.name, mealType: m.type, eatenAt: at, description: '', items, thumb: PLATES[emoji[key]], confidence: 'bonne', notes: '',
    extra: {}, totals: { ...t, fiber: 6, sugar: 12, sodium_mg: m.sodium }, createdAt: at, updatedAt: at };
}

export function seedDb() {
  const db = {};
  db['users/demo'] = {
    goalKcal: 2200, goalProtein: 130, goalCarbs: 250, goalFat: 70, model: 'gemini-flash-latest', geminiKey: 'demo',
    aiKeys: [{ id: 'demo', p: 'gemini', key: 'demo', model: 'gemini-flash-latest' }],
    exportToken: 'demo', onboarded: false
  };
  let n = 0;
  const add = (m) => { db[`users/demo/meals/s${n++}`] = m; };
  const now = new Date();
  DAYS.forEach((keys, i) => {
    const d = new Date(now); d.setDate(d.getDate() - (DAYS.length - i));
    keys.forEach((k) => add(meal(k, d)));
  });
  // Aujourd'hui : les repas déjà passés
  const h = now.getHours() + now.getMinutes() / 60;
  if (h > 8.5) add(meal('porridge', now));
  if (h > 13) add(meal('bowl', now));
  return db;
}
