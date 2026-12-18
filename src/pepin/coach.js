import { fmt } from '../util.js';

// Ce que Pépin dit dans le Journal : calculé sur place à partir des repas du jour, sans appel à l'IA.
export function dayTip({ totals, goals, sodium = 0, count = 0, today = true, hour = new Date().getHours() }) {
  const left = goals.kcal - totals.kcal;
  const protLeft = goals.protein - totals.protein;
  if (!today) {
    if (!count) return { anim: 'repos', text: "Rien de noté ce jour-là. Tu peux encore ajouter un repas avec le +." };
    const ok = Math.abs(left) <= goals.kcal * 0.1;
    return ok
      ? { anim: 'oui', text: `Journée équilibrée : ${fmt(totals.kcal)} kcal pour un objectif de ${fmt(goals.kcal)}. Bien joué !` }
      : { anim: 'regarde', text: `Ce jour-là : ${fmt(totals.kcal)} kcal sur ${fmt(goals.kcal)}. Chaque jour est différent, on garde le cap.` };
  }
  if (!count) {
    return hour < 11
      ? { anim: 'coucou', text: "Bonjour ! Prends ton petit-déj en photo avec le +, je m'occupe des calculs." }
      : { anim: 'coucou', text: "Coucou ! Rien de noté pour l'instant. Montre-moi ton prochain repas avec le +." };
  }
  if (left < 0) return { anim: 'attention', action: 'recipes', text: `Tu as dépassé ton objectif de ${fmt(-left)} kcal. Pas de souci : demain je te propose des repas un peu plus légers.` };
  if (sodium > 2000) return { anim: 'attention', action: 'recipes', text: `Attention au sel : déjà ${(sodium / 1000).toFixed(1).replace('.', ',')} g de sodium sur 2,4 g conseillés. Ce soir, je te trouve un plat peu salé ?` };
  if (left < goals.kcal * 0.1) return { anim: 'attention', text: `Il ne te reste que ${fmt(left)} kcal aujourd'hui. Si tu as faim, un encas léger comme un yaourt ou un fruit.` };
  if (protLeft <= 0) return { anim: 'saut', text: 'Objectif protéines atteint, bravo ! Tes muscles te disent merci.' };
  if (protLeft > 25 && hour >= 11) return { anim: 'oui', action: 'recipes', text: `Il te manque ${fmt(protLeft)} g de protéines. Un repas avec des œufs, du poisson ou des lentilles et c'est bouclé. Je te trouve une idée ?` };
  return { anim: 'oui', text: `Tu es dans le bon rythme : il te reste ${fmt(left)} kcal pour la journée.` };
}

// Ce que Pépin dit sur un repas qu'il vient d'analyser.
export function mealTip({ totals, items = [], sodium = 0, goals, notes = '' }) {
  const n = items.length;
  const share = goals.kcal ? totals.kcal / goals.kcal : 0;
  let text = `J'ai trouvé ${n} aliment${n > 1 ? 's' : ''}. Vérifie les quantités, je recalcule tout de suite si tu en changes une.`;
  let anim = 'oui';
  if (totals.protein >= 30) { text = `Très bon repas : ${fmt(totals.protein)} g de protéines ! J'ai trouvé ${n} aliment${n > 1 ? 's' : ''}, vérifie juste les quantités.`; anim = 'saut'; }
  if (share > 0.5) { text = `Repas copieux : ${fmt(totals.kcal)} kcal, plus de la moitié de ta journée. Je te proposerai quelque chose de léger ce soir.`; anim = 'attention'; }
  if (sodium > 1500) { text = `Ce repas est assez salé (${(sodium / 1000).toFixed(1).replace('.', ',')} g de sodium). Pense à boire de l'eau, et on vise peu salé pour la suite.`; anim = 'attention'; }
  return { anim, text: notes ? `${text} ${notes}` : text };
}
