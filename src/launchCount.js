import { useEffect, useState } from 'react';

/* Au lancement de l'app, les chiffres du journal partent de 0 et montent jusqu'à leur valeur.
   useLaunchProgress renvoie un facteur de 0 à 1 (avec un ralenti à la fin) : on multiplie les valeurs
   qui bougent par ce facteur, les objectifs restent fixes. L'animation ne joue qu'une fois par lancement,
   quand les données sont là et que l'écran de lancement s'ouvre (classe `launched`, posée par index.html). */
const DURATION = 1300; // ms
const DELAY = 150; // ms après l'ouverture du cercle de l'écran de lancement
const ease = (t) => 1 - Math.pow(1 - t, 3);
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const launched = () => document.documentElement.classList.contains('launched');

let played = false;

export function useLaunchProgress(ready) {
  const [p, setP] = useState(() => (played || still() ? 1 : 0));

  useEffect(() => {
    if (p === 1 || !ready) return;
    let raf, timer, obs;
    const run = () => {
      played = true;
      timer = setTimeout(() => {
        const t0 = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - t0) / DURATION);
          setP(ease(t));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }, DELAY);
    };
    if (launched()) run();
    else {
      obs = new MutationObserver(() => { if (launched()) { obs.disconnect(); run(); } });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); obs?.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return p;
}
