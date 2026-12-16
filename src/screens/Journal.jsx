import { useEffect, useState } from 'react';
import { watchMealsOfDay } from '../data.js';
import { sumItems, fmt, timeLabel, dayLabel, isToday } from '../util.js';
import { IconBack, IconNext, IconHeart } from '../icons.jsx';

export default function Journal({ user, profile, day, setDay, onOpenMeal }) {
  const [meals, setMeals] = useState(null);

  useEffect(() => {
    setMeals(null);
    return watchMealsOfDay(user.uid, day, setMeals);
  }, [user.uid, day]);

  const totals = (meals || []).reduce(
    (t, m) => {
      const s = m.totals || sumItems(m.items || []);
      return { kcal: t.kcal + (s.kcal || 0), protein: t.protein + (s.protein || 0), carbs: t.carbs + (s.carbs || 0), fat: t.fat + (s.fat || 0) };
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );
  const goal = Number(profile.goalKcal) || 2200;
  const pct = Math.min(100, (totals.kcal / goal) * 100);
  const shift = (d) => { const n = new Date(day); n.setDate(n.getDate() + d); setDay(n); };
  const initial = (user.displayName || user.email || '?').charAt(0).toUpperCase();

  return (
    <div className="page">
      <header className="journal-head">
        <div>
          <span className="muted small">{dayLabel(day)}</span>
          <h1>{isToday(day) ? "Aujourd'hui" : day.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</h1>
        </div>
        <div className="day-nav">
          <button className="icon-btn" aria-label="Jour précédent" onClick={() => shift(-1)}><IconBack /></button>
          <button className="icon-btn" aria-label="Jour suivant" onClick={() => shift(1)} disabled={isToday(day)}><IconNext /></button>
          <div className="avatar" aria-hidden="true">{initial}</div>
        </div>
      </header>

      <section className="summary">
        <span className="summary-label">Calories consommées</span>
        <span className="summary-kcal">{fmt(totals.kcal)} <small>/ {fmt(goal)} kcal</small></span>
        <div className="bar"><div style={{ width: `${pct}%` }} /></div>
        <div className="macros">
          <div><span>Protéines</span><b>{fmt(totals.protein)} g</b></div>
          <div><span>Glucides</span><b>{fmt(totals.carbs)} g</b></div>
          <div><span>Lipides</span><b>{fmt(totals.fat)} g</b></div>
        </div>
      </section>

      <div className="health-line">
        <IconHeart />
        <span>{profile.lastExport ? `Export Santé mis à jour à ${timeLabel(new Date(profile.lastExport))}` : 'Export Santé prêt pour le raccourci'}</span>
      </div>

      <h2>Repas du jour</h2>
      {meals === null && <p className="muted">Chargement…</p>}
      {meals && meals.length === 0 && <p className="muted">Aucun repas. Appuie sur + pour en ajouter un.</p>}
      <div className="meal-list">
        {(meals || []).map((m) => (
          <button key={m.id} className="meal-row" onClick={() => onOpenMeal(m.id)}>
            {m.thumb ? <img src={m.thumb} alt="" /> : <div className="thumb-empty" />}
            <div className="meal-text">
              <b>{m.name}</b>
              <span className="muted small">{m.mealType} · {timeLabel(m.eatenAt.toDate())}</span>
            </div>
            <b>{fmt(m.totals?.kcal)} kcal</b>
          </button>
        ))}
      </div>
    </div>
  );
}
