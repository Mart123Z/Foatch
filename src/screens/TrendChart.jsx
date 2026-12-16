import { useEffect, useMemo, useState } from 'react';
import { watchMealsBetween, dayBounds } from '../data.js';
import { mealTotals, fmt } from '../util.js';

export const METRICS = [
  { key: 'kcal', label: 'Calories', unit: 'kcal', color: 'var(--c-kcal)' },
  { key: 'protein', label: 'Protéines', unit: 'g', color: 'var(--c-protein)' },
  { key: 'carbs', label: 'Glucides', unit: 'g', color: 'var(--c-carbs)' },
  { key: 'fat', label: 'Lipides', unit: 'g', color: 'var(--c-fat)' }
];
const RANGES = [7, 30];

const W = 320, H = 150, PL = 6, PR = 8, PT = 14, PB = 22;
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// Graphique en ligne des derniers jours, affiché dans la carte verte du journal.
export default function TrendChart({ uid, endDay, goals }) {
  const [metric, setMetric] = useState(() => localStorage.getItem('foatch.chartMetric') || 'kcal');
  const [range, setRange] = useState(() => Number(localStorage.getItem('foatch.chartRange')) || 7);
  const [meals, setMeals] = useState(null);
  const [picked, setPicked] = useState(null);

  const endKey = dayKey(endDay);
  const days = useMemo(() => {
    const [, end] = dayBounds(endDay);
    return Array.from({ length: range }, (_, i) => {
      const d = new Date(end);
      d.setDate(d.getDate() - range + i);
      return d;
    });
  }, [endKey, range]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setMeals(null);
    const [, end] = dayBounds(endDay);
    return watchMealsBetween(uid, days[0], end, setMeals);
  }, [uid, days]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => setPicked(null), [metric, range, endKey]);

  const pick = (k) => { setMetric(k); localStorage.setItem('foatch.chartMetric', k); };
  const pickRange = (r) => { setRange(r); localStorage.setItem('foatch.chartRange', String(r)); };

  const m = METRICS.find((x) => x.key === metric) || METRICS[0];
  const goal = goals[m.key];

  const values = useMemo(() => {
    const byDay = new Map(days.map((d) => [dayKey(d), 0]));
    for (const meal of meals || []) {
      const k = dayKey(meal.eatenAt.toDate());
      if (byDay.has(k)) byDay.set(k, byDay.get(k) + (Number(mealTotals(meal)[m.key]) || 0));
    }
    return days.map((d) => byDay.get(dayKey(d)));
  }, [meals, days, m.key]);

  const max = Math.max(goal, ...values) * 1.12 || 1;
  const x = (i) => PL + (range === 1 ? 0 : (i * (W - PL - PR)) / (range - 1));
  const y = (v) => PT + (1 - v / max) * (H - PT - PB);
  const line = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = `${line} L${x(range - 1)},${H - PB} L${x(0)},${H - PB} Z`;
  const avg = values.reduce((a, b) => a + b, 0) / (values.filter((v) => v > 0).length || 1);
  const shown = picked ?? range - 1;
  const labelEvery = range <= 7 ? 1 : 7;

  return (
    <div className="trend">
      <div className="seg" role="tablist" aria-label="Donnée affichée">
        {METRICS.map((x) => (
          <button key={x.key} role="tab" aria-selected={x.key === m.key} className={x.key === m.key ? 'on' : ''}
            style={{ '--c': x.color }} onClick={() => pick(x.key)}>
            <i className="dot" />{x.label}
          </button>
        ))}
      </div>

      <div className="trend-head">
        <div>
          <span className="trend-value" style={{ color: m.color }}>{fmt(values[shown])} <small>{m.unit}</small></span>
          <span className="trend-sub">
            {days[shown].toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
            {' · '}moyenne {fmt(avg)} {m.unit}
          </span>
        </div>
        <div className="range">
          {RANGES.map((r) => (
            <button key={r} className={r === range ? 'on' : ''} onClick={() => pickRange(r)}>{r} j</button>
          ))}
        </div>
      </div>

      <svg className="trend-svg" viewBox={`0 0 ${W} ${H}`} role="img"
        aria-label={`${m.label} sur ${range} jours, objectif ${fmt(goal)} ${m.unit}`}>
        <defs>
          <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={m.color} stopOpacity="0.35" />
            <stop offset="1" stopColor={m.color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <line className="goal-line" x1={PL} x2={W - PR} y1={y(goal)} y2={y(goal)} />
        <text className="goal-text" x={PL} y={y(goal) - 5} textAnchor="start">objectif {fmt(goal)}</text>
        {meals && (
          <>
            <path d={area} fill="url(#trend-fill)" />
            <path d={line} fill="none" stroke={m.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            {values.map((v, i) => (
              <circle key={i} cx={x(i)} cy={y(v)} r={i === shown ? 5 : range <= 7 ? 3 : 0}
                fill={i === shown ? m.color : 'var(--green)'} stroke={m.color} strokeWidth="2" />
            ))}
            <line className="pick-line" x1={x(shown)} x2={x(shown)} y1={PT} y2={H - PB} />
          </>
        )}
        {days.map((d, i) => ((range - 1 - i) % labelEvery === 0) && (
          <text key={i} className="day-text" x={x(i)} y={H - 6}
            textAnchor={i === 0 ? 'start' : i === range - 1 ? 'end' : 'middle'}>
            {range <= 7 ? d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '') : `${d.getDate()}/${d.getMonth() + 1}`}
          </text>
        ))}
        {/* Zones tactiles : toucher un jour affiche sa valeur */}
        {days.map((_, i) => (
          <rect key={i} x={x(i) - (W / range) / 2} y={0} width={W / range} height={H} fill="transparent"
            onClick={() => setPicked(i)} />
        ))}
      </svg>
      {!meals && <span className="trend-sub center">Chargement…</span>}
    </div>
  );
}
