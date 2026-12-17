// Catalogue des boissons. Valeurs moyennes pour 100 mL (tables Ciqual / emballages courants).
// water = part d'eau qui compte dans l'hydratation (1 = 100 %).
// sizes = contenants proposés, en mL ; 'glass' = la taille du verre choisie par l'utilisateur.
export const DRINKS = [
  { id: 'water', name: 'Eau', emoji: '💧', water: 1, per100: {}, sizes: [['Verre', 'glass'], ['Bouteille', 500], ['Gourde', 750], ['1 litre', 1000]] },
  { id: 'sparkling', name: 'Eau gazeuse', emoji: '🫧', water: 1, per100: { sodium_mg: 2 }, sizes: [['Verre', 'glass'], ['Bouteille', 500], ['1 litre', 1000]] },
  { id: 'coffee', name: 'Café', emoji: '☕', water: 0.99, per100: { kcal: 2, caffeine_mg: 40 }, sizes: [['Tasse', 150], ['Mug', 250]] },
  { id: 'espresso', name: 'Expresso', emoji: '☕', water: 0.98, per100: { kcal: 5, caffeine_mg: 190 }, sizes: [['Simple', 40], ['Double', 80]] },
  { id: 'latte', name: 'Café au lait', emoji: '🥛', water: 0.9, per100: { kcal: 40, protein: 2.2, carbs: 3.4, sugar: 3.4, fat: 1.6, caffeine_mg: 28, calcium_mg: 80 }, sizes: [['Tasse', 250], ['Grand', 350]] },
  { id: 'tea', name: 'Thé', emoji: '🍵', water: 1, per100: { kcal: 1, caffeine_mg: 20 }, sizes: [['Tasse', 250], ['Mug', 350]] },
  { id: 'herbal', name: 'Tisane', emoji: '🌿', water: 1, per100: { kcal: 1 }, sizes: [['Tasse', 250], ['Mug', 350]] },
  { id: 'orange', name: "Jus d'orange", emoji: '🍊', water: 0.88, per100: { kcal: 45, protein: 0.7, carbs: 10.4, sugar: 8.4, fat: 0.2, vitamin_c_mg: 40, potassium_mg: 190 }, sizes: [['Petit verre', 150], ['Verre', 250]] },
  { id: 'apple', name: 'Jus de pomme', emoji: '🍎', water: 0.88, per100: { kcal: 46, carbs: 11, sugar: 10, potassium_mg: 100 }, sizes: [['Petit verre', 150], ['Verre', 250]] },
  { id: 'soda', name: 'Soda', emoji: '🥤', water: 0.9, per100: { kcal: 42, carbs: 10.6, sugar: 10.6, sodium_mg: 4, caffeine_mg: 10 }, sizes: [['Canette', 330], ['Verre', 250], ['Bouteille', 500]] },
  { id: 'soda-zero', name: 'Soda zéro', emoji: '🥤', water: 1, per100: { kcal: 0.3, sodium_mg: 4, caffeine_mg: 10 }, sizes: [['Canette', 330], ['Verre', 250], ['Bouteille', 500]] },
  { id: 'energy', name: 'Boisson énergisante', emoji: '⚡', water: 0.88, per100: { kcal: 45, carbs: 11, sugar: 11, sodium_mg: 40, caffeine_mg: 32 }, sizes: [['Canette', 250], ['Grande canette', 500]] },
  { id: 'milk', name: 'Lait demi-écrémé', emoji: '🥛', water: 0.89, per100: { kcal: 46, protein: 3.3, carbs: 4.8, sugar: 4.8, fat: 1.6, calcium_mg: 120 }, sizes: [['Verre', 250], ['Bol', 300]] },
  { id: 'oat', name: "Boisson d'avoine", emoji: '🌾', water: 0.9, per100: { kcal: 45, protein: 0.3, carbs: 7, sugar: 4, fat: 1.5, fiber: 0.8 }, sizes: [['Verre', 250], ['Bol', 300]] },
  { id: 'cocoa', name: 'Chocolat chaud', emoji: '🍫', water: 0.82, per100: { kcal: 80, protein: 3.4, carbs: 11, sugar: 10, fat: 2.5, caffeine_mg: 2, calcium_mg: 110 }, sizes: [['Tasse', 250], ['Bol', 350]] },
  { id: 'beer', name: 'Bière', emoji: '🍺', water: 0.92, per100: { kcal: 43, protein: 0.4, carbs: 3.6 }, sizes: [['Demi', 250], ['Bouteille', 330], ['Pinte', 500]] },
  { id: 'wine', name: 'Vin', emoji: '🍷', water: 0.86, per100: { kcal: 83, carbs: 2.6, sugar: 0.6 }, sizes: [['Verre', 125], ['Grand verre', 175]] }
];

export const DEFAULT_DRINK_PREFS = { goalWaterMl: 2000, glassMl: 250, caffeineMaxMg: 400, caffeinePillMg: 200 };

export function drinkPrefs(profile) {
  const p = profile?.drinks || {};
  return Object.fromEntries(Object.entries(DEFAULT_DRINK_PREFS).map(([k, v]) => [k, Number(p[k]) || v]));
}

export const sizeMl = (size, prefs) => (size === 'glass' ? prefs.glassMl : size);

const MACRO_KEYS = ['kcal', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodium_mg'];
const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

// Une boisson du catalogue (ou une boisson perso) pour un volume donné → valeurs nutritionnelles.
export function drinkValues(drink, ml) {
  const k = ml / 100;
  const v = Object.fromEntries(Object.entries(drink.per100 || {}).map(([key, x]) => [key, round(x * k)]));
  v.water_ml = Math.round(ml * (drink.water ?? 1));
  return v;
}

// Entrée prête à enregistrer dans la collection des repas : la boisson part ainsi
// dans le même export JSON que les repas, et le raccourci l'envoie dans Santé (eau, caféine…).
export function drinkEntry({ name, emoji, drinkId, ml, values, eatenAt, pills }) {
  const totals = Object.fromEntries(MACRO_KEYS.map((key) => [key, Number(values[key]) || 0]));
  const extra = Object.fromEntries(Object.entries(values).filter(([key]) => !MACRO_KEYS.includes(key)));
  return {
    kind: 'drink',
    drinkId,
    emoji: emoji || '',
    name,
    mealType: 'Boisson',
    volumeMl: ml || 0,
    ...(pills ? { pills } : {}),
    eatenAt,
    items: [],
    totals,
    extra
  };
}

export const isDrink = (m) => m?.kind === 'drink';

// Totaux eau et caféine de la journée : boissons + eau et caféine estimées dans les repas.
export function dayDrinkTotals(entries) {
  return (entries || []).reduce(
    (t, m) => ({ water: t.water + (Number(m.extra?.water_ml) || 0), caffeine: t.caffeine + (Number(m.extra?.caffeine_mg) || 0) }),
    { water: 0, caffeine: 0 }
  );
}

export function volumeLabel(ml) {
  if (ml >= 1000) return `${round(ml / 1000, 2).toLocaleString('fr-FR')} L`;
  return `${Math.round(ml)} mL`;
}
