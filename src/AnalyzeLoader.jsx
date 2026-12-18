import { useEffect, useRef, useState } from 'react';
import { estimate, stageAt } from './progress.js';
import Pepin3D from './pepin/Pepin3D.jsx';

// Écran d'attente pendant l'analyse : une assiette qui se remplit.
// La progression est estimée (voir progress.js)
// et ne passe à 100 % qu'à l'arrivée de la vraie réponse (done = true).

const FOOD = {
  tomato: <><circle r="13" fill="#E0483C" /><path d="M0-12l3 4 5-1-3 4 2 4-4-2-3 3-1-4-5-1 4-2z" fill="#3F8F4E" /></>,
  broc: <><rect x="-3" y="2" width="6" height="12" rx="2" fill="#7DB36A" /><circle cx="-6" cy="-2" r="7" fill="#3F8F4E" /><circle cx="6" cy="-2" r="7" fill="#3F8F4E" /><circle cy="-8" r="8" fill="#4FA05C" /></>,
  egg: <><ellipse rx="16" ry="13" fill="#FFF8EC" stroke="#E9DCC4" /><circle cx="2" cy="1" r="7" fill="#F6B93B" /></>,
  avo: <><ellipse rx="12" ry="15" fill="#5E8C3A" /><ellipse rx="9" ry="12" fill="#C9DE8A" /><circle cy="3" r="5" fill="#8A5A3B" /></>,
  carrot: <><circle r="11" fill="#F28C28" /><circle r="6" fill="none" stroke="#F7B267" strokeWidth="2" /></>
};

const ITEMS = [
  ['tomato', -42, -42, 3],
  ['broc', 42, -44, 18],
  ['egg', 44, 42, 42],
  ['avo', 0, 56, 66],
  ['carrot', -44, 42, 86]
];

const R = 96;
const C = 2 * Math.PI * R;

export default function AnalyzeLoader({ done, onFinished }) {
  const [p, setP] = useState(0);
  const pRef = useRef(0);
  const finishRef = useRef(onFinished);
  finishRef.current = onFinished;

  useEffect(() => {
    let raf;
    let timer;
    const t0 = performance.now();
    if (!done) {
      const tick = (now) => {
        const v = estimate((now - t0) / 1000);
        pRef.current = Math.max(pRef.current, v);
        setP(pRef.current);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    } else {
      const from = pRef.current;
      const tick = (now) => {
        const u = Math.min(1, (now - t0) / 450);
        pRef.current = from + (100 - from) * u;
        setP(pRef.current);
        if (u < 1) raf = requestAnimationFrame(tick);
        else timer = setTimeout(() => finishRef.current?.(), 700);
      };
      raf = requestAnimationFrame(tick);
    }
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [done]);

  const finished = done && p >= 100;
  const stage = stageAt(p);

  return (
    <div className={finished ? 'loader pepin-mode done' : 'loader pepin-mode'} role="status" aria-live="polite">
      <h1>Analyse du repas</h1>
      <div className="loader-body">
        <Pepin3D anim={finished ? 'saut' : 'reflechit'} size={150} />
        <svg viewBox="-110 -110 220 220" aria-hidden="true">
          <circle r={R} className="loader-track" />
          <circle r={R} className="loader-ring" strokeDasharray={C} strokeDashoffset={C * (1 - p / 100)} transform="rotate(-90)" />
          <circle r="84" className="loader-plate" />
          <circle r="62" className="loader-plate-in" />
          {ITEMS.map(([f, x, y, at]) => (
            <g key={f} transform={`translate(${x} ${y}) scale(1.4)`}>
              <g className={p >= at ? 'loader-food in' : 'loader-food'}>{FOOD[f]}</g>
            </g>
          ))}
          <text className="loader-pct" textAnchor="middle" dominantBaseline="central">{Math.round(p)}%</text>
        </svg>
        {finished ? (
          <>
            <p className="loader-stage ok">✓ Analyse terminée</p>
            <p className="loader-sub">Pépin a fini : voici ce qu'il y a dans ton assiette</p>
          </>
        ) : (
          <>
            <p className="loader-stage">{stage}…</p>
            <p className="loader-sub">{p < 18 ? 'Pépin regarde ton assiette, ça prend quelques secondes' : ' '}</p>
          </>
        )}
      </div>
    </div>
  );
}
