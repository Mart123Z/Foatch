import { useEffect, useRef, useState } from 'react';
import { watchMealsOfDay, addDrink, deleteMeal } from '../data.js';
import { DRINKS, drinkPrefs, drinkValues, drinkEntry, isDrink } from '../drinks.js';
import { HydrationCard, DrinkSheet } from './Drinks.jsx';
import { fmt, timeLabel, dayLabel, isToday, goalsOf, mealTotals } from '../util.js';
import { IconBack, IconNext, IconHeart, IconChevronDown } from '../icons.jsx';
import TrendChart from './TrendChart.jsx';
import PendingMeal from '../PendingMeal.jsx';
import { useLaunchProgress } from '../launchCount.js';
import PepinSays from '../pepin/PepinSays.jsx';
import { dayTip } from '../pepin/coach.js';

export default function Journal({ user, profile, day, setDay, pending, onOpenPending, onDismissPending, onOpenMeal, onOpenSettings, onGoRecipes, updateProfile, refreshExport }) {
  const [meals, setMeals] = useState(null);
  const [sheet, setSheet] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const [showChart, setShowChart] = useState(() => localStorage.getItem('foatch.chartOpen') === '1');
  // Au lancement, les totaux montent de 0 jusqu'à leur valeur (les objectifs, eux, ne bougent pas).
  const grow = useLaunchProgress(meals !== null);
  const counting = grow < 1;
  const toggleChart = () => setShowChart((v) => { localStorage.setItem('foatch.chartOpen', v ? '0' : '1'); return !v; });
  // Le graphique reste monté pendant la fermeture pour que la carte se replie en douceur.
  const [chartMounted, setChartMounted] = useState(showChart);
  useEffect(() => { if (showChart) setChartMounted(true); }, [showChart]);
  const onExpandEnd = (e) => { if (e.target === e.currentTarget && e.propertyName === 'grid-template-rows' && !showChart) setChartMounted(false); };

  useEffect(() => {
    setMeals(null);
    return watchMealsOfDay(user.uid, day, setMeals);
  }, [user.uid, day]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const prefs = drinkPrefs(profile);
  const customDrinks = profile.drinks?.custom || [];
  const foods = (meals || []).filter((m) => !isDrink(m));
  const drinks = (meals || []).filter(isDrink);

  const showToast = (text, undo) => {
    clearTimeout(toastTimer.current);
    setToast({ text, undo });
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  };
  const saveDrinkPrefs = (patch) => updateProfile({ drinks: { ...(profile.drinks || {}), ...patch } });
  const add = async (entry) => {
    const id = await addDrink(user.uid, entry);
    refreshExport();
    showToast(`${entry.name} ajouté`, async () => { await deleteMeal(user.uid, id); refreshExport(); });
  };
  const quickGlass = () => {
    const water = DRINKS[0];
    const at = new Date(day);
    const n = new Date();
    if (new Date().toDateString() === day.toDateString()) at.setHours(n.getHours(), n.getMinutes(), 0, 0);
    else at.setHours(12, 0, 0, 0);
    add(drinkEntry({ name: "Verre d'eau", emoji: water.emoji, drinkId: water.id, ml: prefs.glassMl, values: drinkValues(water, prefs.glassMl), eatenAt: at }))
      .catch(() => showToast("Le verre n'a pas pu être ajouté"));
  };
  const remove = async (d) => {
    const { id, ...data } = d;
    await deleteMeal(user.uid, id);
    refreshExport();
    showToast(`${d.name} supprimé`, async () => { await addDrink(user.uid, { ...data, eatenAt: data.eatenAt.toDate() }); refreshExport(); });
  };

  const totals = (meals || []).reduce(
    (t, m) => {
      const s = mealTotals(m);
      return { kcal: t.kcal + (s.kcal || 0), protein: t.protein + (s.protein || 0), carbs: t.carbs + (s.carbs || 0), fat: t.fat + (s.fat || 0) };
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );
  const goals = goalsOf(profile);
  const goal = goals.kcal;
  const shown = { kcal: totals.kcal * grow, protein: totals.protein * grow, carbs: totals.carbs * grow, fat: totals.fat * grow };
  const pct = Math.min(100, (shown.kcal / goal) * 100);
  const macroRows = [
    { key: 'protein', label: 'Protéines', color: 'var(--c-protein)' },
    { key: 'carbs', label: 'Glucides', color: 'var(--c-carbs)' },
    { key: 'fat', label: 'Lipides', color: 'var(--c-fat)' }
  ];
  const sodium = (meals || []).reduce((t, m) => t + (Number(m.totals?.sodium_mg) || 0), 0);
  const tip = pending?.status === 'running'
    ? { anim: 'reflechit', text: "Je regarde ton assiette… Tu peux continuer à utiliser l'app pendant ce temps." }
    : pending?.status === 'done'
      ? { anim: 'saut', text: `C'est prêt : ${pending.result?.name || 'ton repas'}. Touche la carte pour vérifier.` }
      : pending?.status === 'error'
        ? { anim: 'non', text: "Oups, je n'ai pas réussi à analyser ce repas. Touche la carte pour réessayer." }
        : dayTip({ totals, goals, sodium, count: foods.length, today: isToday(day) });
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
          <button className="avatar avatar-btn" aria-label="Profil et réglages" onClick={onOpenSettings}>{initial}</button>
        </div>
      </header>

      <section className={counting ? 'summary counting' : 'summary'}>
        <span className="summary-label">Calories consommées</span>
        <span className="summary-kcal">{fmt(shown.kcal)} <small>/ {fmt(goal)} kcal</small></span>
        <div className="bar"><div style={{ width: `${pct}%` }} /></div>
        <div className="macros">
          {macroRows.map((r) => (
            <div key={r.key}>
              <span><i className="dot" style={{ background: r.color }} />{r.label}</span>
              <b>{fmt(shown[r.key])} <small>/ {fmt(goals[r.key])} g</small></b>
              <div className="bar thin"><div style={{ width: `${Math.min(100, (shown[r.key] / goals[r.key]) * 100)}%`, background: r.color }} /></div>
            </div>
          ))}
        </div>
        <div className={showChart ? 'expand open' : 'expand'} onTransitionEnd={onExpandEnd}>
          <div>{(showChart || chartMounted) && <TrendChart uid={user.uid} endDay={day} goals={goals} />}</div>
        </div>
        <button className={showChart ? 'chevron open' : 'chevron'} onClick={toggleChart}
          aria-expanded={showChart} aria-label={showChart ? 'Masquer le graphique' : 'Afficher le graphique des derniers jours'}>
          <IconChevronDown />
        </button>
      </section>

      {meals && (
        <PepinSays className="journal-pepin" size={92} anim={tip.anim} text={tip.text}>
          {tip.action === 'recipes' && onGoRecipes && <button className="chip on-chip" onClick={onGoRecipes}>Trouve-moi une idée</button>}
        </PepinSays>
      )}

      <div className="health-line">
        <IconHeart />
        <span>{profile.lastExport ? `Export Santé mis à jour à ${timeLabel(new Date(profile.lastExport))}` : 'Export Santé prêt pour le raccourci'}</span>
      </div>

      {meals && (
        <HydrationCard entries={meals} grow={grow} drinks={drinks} prefs={prefs}
          onQuickGlass={quickGlass} onOpen={() => setSheet(true)} onDelete={(d) => remove(d).catch(() => showToast('Suppression impossible'))} />
      )}

      <h2>Repas du jour</h2>
      {pending && <PendingMeal pending={pending} onOpen={onOpenPending} onDismiss={onDismissPending} />}
      {meals === null && <p className="muted">Chargement…</p>}
      {meals && foods.length === 0 && !pending && <p className="muted">Aucun repas. Appuie sur + pour en ajouter un.</p>}
      <div className="meal-list">
        {foods.map((m) => (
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

      {sheet && (
        <DrinkSheet day={day} prefs={prefs} custom={customDrinks} onAdd={add} onClose={() => setSheet(false)}
          onSavePrefs={saveDrinkPrefs} onSaveCustom={(list) => saveDrinkPrefs({ custom: list })} />
      )}
      {toast && (
        <div className="toast" role="status">
          <span>{toast.text}</span>
          {toast.undo && (
            <button className="link" onClick={() => { const u = toast.undo; setToast(null); u().catch(() => {}); }}>Annuler</button>
          )}
        </div>
      )}
    </div>
  );
}
