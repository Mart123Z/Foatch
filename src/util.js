export function mealTypeFor(date) {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h < 10.5) return 'Petit-déjeuner';
  if (h < 15) return 'Déjeuner';
  if (h < 18.5) return 'Collation';
  return 'Dîner';
}

export const MEAL_TYPES = ['Petit-déjeuner', 'Déjeuner', 'Collation', 'Dîner'];

export function sumItems(items) {
  return items.reduce(
    (t, i) => ({
      kcal: t.kcal + (Number(i.kcal) || 0),
      protein: t.protein + (Number(i.protein) || 0),
      carbs: t.carbs + (Number(i.carbs) || 0),
      fat: t.fat + (Number(i.fat) || 0)
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('fr-FR');

export function timeLabel(date) {
  return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export function dayLabel(date) {
  const s = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function isToday(date) {
  return new Date().toDateString() === date.toDateString();
}

export function toLocalInput(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}T${p(date.getHours())}:${p(date.getMinutes())}`;
}

// Objectifs du profil, avec des valeurs par défaut pour les anciens comptes.
export const DEFAULT_GOALS = { kcal: 2200, protein: 130, carbs: 250, fat: 70 };
export function goalsOf(profile) {
  return {
    kcal: Number(profile.goalKcal) || DEFAULT_GOALS.kcal,
    protein: Number(profile.goalProtein) || DEFAULT_GOALS.protein,
    carbs: Number(profile.goalCarbs) || DEFAULT_GOALS.carbs,
    fat: Number(profile.goalFat) || DEFAULT_GOALS.fat
  };
}

export function mealTotals(m) {
  return m.totals || sumItems(m.items || []);
}
