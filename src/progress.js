// Progression estimée d'une analyse IA : l'IA ne donne pas son avancement.
// Calée sur des analyses réelles (souvent 30 s à 1 min avec photos) :
// ~50 % à 15 s, ~75 % à 30 s, ~90 % à 45 s, puis avance très lentement jusqu'à 97 %.
const TAU = 20; // secondes

export function estimate(seconds) {
  return 97 * (1 - Math.exp(-Math.max(0, seconds) / TAU));
}

export const STAGES = [
  [0, 'Lecture des photos'],
  [15, 'Identification des aliments'],
  [40, 'Estimation des portions'],
  [65, 'Calcul des nutriments'],
  [85, 'Dernières vérifications']
];

export const stageAt = (p) => STAGES.reduce((s, [v, l]) => (p >= v ? l : s), STAGES[0][1]);
