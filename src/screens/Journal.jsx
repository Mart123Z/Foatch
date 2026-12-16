import { useEffect, useState } from 'react';
import { watchMealsOfDay } from '../data.js';
import { fmt, timeLabel, dayLabel, isToday, goalsOf, mealTotals } from '../util.js';
import { IconBack, IconNext, IconHeart, IconChevronDown } from '../icons.jsx';
import TrendChart from './TrendChart.jsx';

export default function Journal({ user, profile, day, setDay, onOpenMeal }) {
  const [meals, setMeals] = useState(null);
  const [showChart, setShowChart] = useState(() => localStorage.getItem('foatch.chartOpen') === '1');
  const toggleChart = () => setShowChart((v) => { localStorage.setItem('foatch.chartOpen', v ? '0' : '1'); return !v; });

  useEffect(() => {
    setMeals(null);
    return watchMealsOfDay(user.uid, day, setMeals);
  }, [user.uid, day]);

  const totals = (meals || []).reduce(
    (t, m) => {
      const s = mealTotals(m);
      return { kcal: t.kcal + (s.kcal || 0), protein: t.protein + (s.protein || 0), carbs: t.carbs + (s.carbs || 0), fat: t.fat + (s.fat || 0) };
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );
  const goals = goalsOf(profile);
  const goal = goals.kcal;
  const pct = Math.min(100, (totals.kcal / goal) * 100);
  const macroRows = [
    { key: 'protein', label: 'Protéines', color: 'var(--c-protein)' },
    { key: 'carbs', label: 'Glucides', color: 'var(--c-carbs)' },
    { key: 'fat', label: 'Lipides', color: 'var(--c-fat)' }
  ];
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
          {macroRows.map((r) => (
            <div key={r.key}>
              <span><i className="dot" style={{ background: r.color }} />{r.label}</span>
              <b>{fmt(totals[r.key])} <small>/ {fmt(goals[r.key])} g</small></b>
              <div className="bar thin"><div style={{ width: `${Math.min(100, (totals[r.key] / goals[r.key]) * 100)}%`, background: r.color }} /></div>
            </div>
          ))}
        </div>
        <div className={showChart ? 'expand open' : 'expand'}>
          <div>{showChart && <TrendChart uid={user.uid} endDay={day} goals={goals} />}</div>
        </div>
        <button className={showChart ? 'chevron open' : 'chevron'} onClick={toggleChart}
          aria-expanded={showChart} aria-label={showChart ? 'Masquer le graphique' : 'Afficher le graphique des derniers jours'}>
          <IconChevronDown />
        </button>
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
