import { useState } from 'react';
import { fmt, goalsOf } from '../util.js';

export const MACROS = [
  { key: 'protein', label: 'Protéines', color: 'var(--c-protein)' },
  { key: 'carbs', label: 'Glucides', color: 'var(--c-carbs)' },
  { key: 'fat', label: 'Lipides', color: 'var(--c-fat)' }
];

// Saisie manuelle des objectifs (calories + macros), avec un bouton pour valider.
export default function GoalsEditor({ profile, onSave, onCancel, saveLabel = 'Enregistrer' }) {
  const [g, setG] = useState(goalsOf(profile));
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setG((v) => ({ ...v, [k]: e.target.value }));
  const fromMacros = Math.round((Number(g.protein) || 0) * 4 + (Number(g.carbs) || 0) * 4 + (Number(g.fat) || 0) * 9);
  const gap = Math.abs(fromMacros - (Number(g.kcal) || 0));

  const save = async () => {
    setBusy(true);
    try {
      await onSave({
        goalKcal: Number(g.kcal) || 0, goalProtein: Number(g.protein) || 0,
        goalCarbs: Number(g.carbs) || 0, goalFat: Number(g.fat) || 0
      });
    } finally {
      setBusy(false);
    }
  };

  const invalid = !Number(g.kcal) || MACROS.some((m) => !Number(g[m.key]));

  return (
    <div className="card goals">
      <div className="between">
        <label htmlFor="goal-kcal"><b>Calories par jour</b></label>
        <div className="row">
          <input id="goal-kcal" type="number" inputMode="numeric" className="num" value={g.kcal} onChange={set('kcal')} />
          <span className="unit-col">kcal</span>
        </div>
      </div>
      {MACROS.map((m) => (
        <div className="between" key={m.key}>
          <label htmlFor={`goal-${m.key}`} className="row"><i className="dot" style={{ background: m.color }} />{m.label}</label>
          <div className="row">
            <input id={`goal-${m.key}`} type="number" inputMode="numeric" className="num" value={g[m.key]} onChange={set(m.key)} />
            <span className="unit-col">g</span>
          </div>
        </div>
      ))}
      <p className="small muted">
        Tes macros font environ {fmt(fromMacros)} kcal (4 kcal par gramme de protéines ou de glucides, 9 par gramme de lipides).
        {gap > 150 && Number(g.kcal) > 0 && (
          <> <button className="link strong" onClick={() => setG((v) => ({ ...v, kcal: Math.round(fromMacros / 50) * 50 }))}>Utiliser {fmt(Math.round(fromMacros / 50) * 50)} kcal</button></>
        )}
      </p>
      <div className="row">
        {onCancel && <button className="btn ghost small-btn grow1" onClick={onCancel} disabled={busy}>Annuler</button>}
        <button className="btn dark small-btn grow1" onClick={save} disabled={busy || invalid}>{busy ? '…' : saveLabel}</button>
      </div>
    </div>
  );
}
