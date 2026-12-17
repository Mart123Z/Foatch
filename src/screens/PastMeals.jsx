import { useEffect, useMemo, useState } from 'react';
import { listRecentMeals } from '../data.js';
import { isDrink } from '../drinks.js';
import { fmt, mealTotals } from '../util.js';
import { IconBack, IconNext } from '../icons.jsx';

// Un encas est un repas de type « Collation ».
export const isSnack = (m) => m.mealType === 'Collation';

const norm = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Regroupe les repas portant le même nom : on garde la version la plus récente et on compte les prises.
export function groupPastMeals(meals) {
  const byName = new Map();
  for (const m of meals) {
    if (isDrink(m)) continue; // les boissons se rajoutent depuis la carte Hydratation
    const key = norm(m.name) || m.id;
    const g = byName.get(key);
    if (g) g.count += 1;
    else byName.set(key, { ...m, count: 1 });
  }
  return [...byName.values()];
}

export function usePastMeals(uid) {
  const [state, setState] = useState({ meals: null, error: '' });
  useEffect(() => {
    if (!uid) return;
    let alive = true;
    listRecentMeals(uid)
      .then((list) => alive && setState({ meals: groupPastMeals(list), error: '' }))
      .catch((e) => alive && setState({ meals: [], error: e.message }));
    return () => { alive = false; };
  }, [uid]);
  return state;
}

function ago(date) {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const d1 = new Date(date); d1.setHours(0, 0, 0, 0);
  const days = Math.round((d0 - d1) / 86400000);
  if (days <= 0) return "aujourd'hui";
  if (days === 1) return 'hier';
  if (days < 7) return `il y a ${days} j`;
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

function PastRow({ m, onPick }) {
  const t = mealTotals(m);
  return (
    <button className="meal-row past-row" onClick={() => onPick(m)}>
      {m.thumb ? <img src={m.thumb} alt="" /> : <div className="thumb-empty" />}
      <div className="meal-text">
        <b>{m.name || 'Repas'}</b>
        <span className="muted small">
          {m.mealType}{m.count > 1 ? ` · ${m.count} fois` : ''} · {ago(m.eatenAt.toDate())}
        </span>
      </div>
      <div className="past-kcal"><b>{fmt(t.kcal)}</b><span className="muted small">kcal</span></div>
    </button>
  );
}

function KindSwitch({ kind, setKind, withAll }) {
  const opts = [...(withAll ? [['all', 'Tout']] : []), ['meal', 'Repas'], ['snack', 'Encas']];
  return (
    <div className="seg-light" style={{ gridTemplateColumns: `repeat(${opts.length}, minmax(0, 1fr))` }} role="tablist">
      {opts.map(([k, label]) => (
        <button key={k} role="tab" aria-selected={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{label}</button>
      ))}
    </div>
  );
}

const matchKind = (kind) => (m) => kind === 'all' || (kind === 'snack') === isSnack(m);

// Encadré de l'écran « Nouveau repas » : les 3 derniers repas ou encas, à reprendre en un geste.
export function PastMealsShortcut({ past, defaultKind, onPick, onSeeAll }) {
  const [kind, setKind] = useState(defaultKind);
  if (past.meals === null) return null;
  if (past.meals.length === 0) return null;
  const list = past.meals.filter(matchKind(kind)).slice(0, 3);
  return (
    <section className="block past-block">
      <div className="label-row">
        <span className="label">Déjà mangé ?</span>
        <span className="muted small">Sans nouvelle analyse IA</span>
      </div>
      <KindSwitch kind={kind} setKind={setKind} />
      {list.length === 0
        ? <p className="muted small past-empty">{kind === 'snack' ? 'Aucun encas enregistré pour l’instant.' : 'Aucun repas enregistré pour l’instant.'}</p>
        : <div className="meal-list">{list.map((m) => <PastRow key={m.id} m={m} onPick={onPick} />)}</div>}
      <button className="link past-all" onClick={() => onSeeAll(kind)}>Voir tout l'historique<IconNext /></button>
    </section>
  );
}

const SORTS = [['recent', 'Récents'], ['frequent', 'Fréquents'], ['kcal', 'Calories']];

// Écran complet : recherche, filtre repas / encas et tri.
export function PastMealsPicker({ past, initialKind, onPick, onBack }) {
  const [kind, setKind] = useState(initialKind || 'all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('recent');

  const list = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    const hay = (m) => norm(`${m.name} ${m.description || ''} ${(m.items || []).map((i) => i.name).join(' ')}`);
    const out = (past.meals || []).filter(matchKind(kind)).filter((m) => words.every((w) => hay(m).includes(w)));
    if (sort === 'frequent') out.sort((a, b) => b.count - a.count);
    if (sort === 'kcal') out.sort((a, b) => (mealTotals(a).kcal || 0) - (mealTotals(b).kcal || 0));
    return out;
  }, [past.meals, kind, q, sort]);

  return (
    <div className="page">
      <header className="bar-head">
        <button className="icon-btn" aria-label="Retour" onClick={onBack}><IconBack /></button>
        <h1>Reprendre un repas</h1>
      </header>
      <p className="muted small past-intro">Choisis un repas ou un encas déjà enregistré : ses valeurs sont reprises telles quelles, sans nouvelle analyse. Tu pourras ajuster la portion avant d'enregistrer.</p>

      <input type="search" className="past-search" placeholder="Rechercher (ex. yaourt, pâtes…)" aria-label="Rechercher un repas"
        value={q} onChange={(e) => setQ(e.target.value)} />
      <KindSwitch kind={kind} setKind={setKind} withAll />
      <div className="row past-sort">
        <span className="muted small">Trier :</span>
        {SORTS.map(([k, label]) => (
          <button key={k} className={sort === k ? 'sort-chip on' : 'sort-chip'} onClick={() => setSort(k)}>{label}</button>
        ))}
      </div>

      {past.error && <p className="error">{past.error}</p>}
      {past.meals === null && <p className="muted">Chargement…</p>}
      {past.meals && list.length === 0 && (
        <p className="muted">{q ? 'Aucun résultat.' : 'Rien d’enregistré dans cette catégorie pour l’instant.'}</p>
      )}
      <div className="meal-list">{list.map((m) => <PastRow key={m.id} m={m} onPick={onPick} />)}</div>
    </div>
  );
}

// Portions proposées quand on reprend un repas.
export const PORTIONS = [0.5, 1, 1.5, 2];
const r1 = (n) => Math.round((Number(n) || 0) * 10) / 10;
const portionLabel = (p) => `×${String(p).replace('.', ',')}`;

// Copie d'un ancien repas, mise à l'échelle de la portion choisie.
export function scaledCopy(src, portion) {
  const k = (n) => r1((Number(n) || 0) * portion);
  return {
    items: (src.items || []).map((it) => ({
      ...it,
      quantity: portion === 1 ? it.quantity : `${it.quantity ? `${it.quantity} ` : ''}${portionLabel(portion)}`.trim(),
      kcal: k(it.kcal), protein: k(it.protein), carbs: k(it.carbs), fat: k(it.fat)
    })),
    fiber: k(src.totals?.fiber), sugar: k(src.totals?.sugar), sodium_mg: Math.round((Number(src.totals?.sodium_mg) || 0) * portion),
    extra: Object.fromEntries(Object.entries(src.extra || {}).map(([key, v]) => [key, Math.round((Number(v) || 0) * portion * 100) / 100]))
  };
}

export function PortionPicker({ portion, setPortion }) {
  return (
    <div className="portion">
      <span className="label">Portion</span>
      <div className="seg-light" style={{ gridTemplateColumns: `repeat(${PORTIONS.length}, minmax(0, 1fr))` }}>
        {PORTIONS.map((p) => (
          <button key={p} className={portion === p ? 'on' : ''} aria-pressed={portion === p} onClick={() => setPortion(p)}>{portionLabel(p)}</button>
        ))}
      </div>
    </div>
  );
}
