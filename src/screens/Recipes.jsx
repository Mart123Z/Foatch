import { useEffect, useMemo, useRef, useState } from 'react';
import Pepin3D from '../pepin/Pepin3D.jsx';
import { PepinBubble } from '../pepin/PepinSays.jsx';
import CookMode from '../pepin/CookMode.jsx';
import { watchMealsBetween, saveMeal } from '../data.js';
import { suggestRecipes } from '../ai/tasks.js';
import { hasAiKey } from '../ai/keys.js';
import { EXTRA_NUTRIENTS } from '../nutrients.js';
import { RECIPES, CATEGORIES, LEVELS } from '../recipes.js';
import { isDrink } from '../drinks.js';
import { speechSupported, startDictation } from '../speech.js';
import { fmt, goalsOf, mealTotals, mealTypeFor } from '../util.js';
import { IconBack, IconBookmark, IconClock, IconMic, IconSearch, IconSpark } from '../icons.jsx';

const SORTS = [
  { key: 'time', label: 'Rapide', fn: (a, b) => a.time - b.time },
  { key: 'level', label: 'Facile', fn: (a, b) => a.level - b.level || a.time - b.time },
  { key: 'kcal', label: 'Calories', fn: (a, b) => a.kcal - b.kcal },
  { key: 'protein', label: 'Protéines', fn: (a, b) => b.protein - a.protein },
  { key: 'cost', label: 'Prix', fn: (a, b) => (a.cost ?? 99) - (b.cost ?? 99) }
];
// Coût estimé d'une portion, ex. « 2,40 € ».
export const euros = (v) => `${(Number(v) || 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const AI_FILTERS = ['Rapide (20 min max)', 'Végétarien', 'Riche en protéines', 'Sans cuisson', 'Léger'];
const SAVED = 'Gardées';

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

// Onglet Recettes : catalogue triable, idées de l'IA selon ce qu'il reste à manger, et ajout au journal en un geste.
export default function Recipes({ user, profile, updateProfile, onAte, onOpenSettings }) {
  const [meals, setMeals] = useState([]);
  const [cat, setCat] = useState('Tout');
  const [sort, setSort] = useState(() => localStorage.getItem('foatch.recipeSort') || 'time');
  const [fits, setFits] = useState(false);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(null);

  const [request, setRequest] = useState('');
  const [filters, setFilters] = useState([]);
  const [ai, setAi] = useState(null); // { advice, recipes }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);
  const stopRef = useRef(null);

  // Repas d'aujourd'hui (pour le reste de calories) et des 3 jours d'avant (pour varier).
  useEffect(() => {
    const today = startOfDay(new Date());
    const from = new Date(today); from.setDate(from.getDate() - 3);
    const to = new Date(today); to.setDate(to.getDate() + 1);
    return watchMealsBetween(user.uid, from, to, setMeals);
  }, [user.uid]);
  useEffect(() => () => stopRef.current?.(), []);

  const goals = goalsOf(profile);
  const today = startOfDay(new Date());
  const todayMeals = meals.filter((m) => m.eatenAt.toDate() >= today);
  const eaten = todayMeals.reduce((t, m) => {
    const s = mealTotals(m);
    return { kcal: t.kcal + (s.kcal || 0), protein: t.protein + (s.protein || 0), carbs: t.carbs + (s.carbs || 0), fat: t.fat + (s.fat || 0) };
  }, { kcal: 0, protein: 0, carbs: 0, fat: 0 });
  const left = Math.max(0, Math.round(goals.kcal - eaten.kcal));

  const saved = profile.savedRecipes || [];
  const isSaved = (r) => saved.some((s) => s.id === r.id);
  const toggleSave = async (r) => {
    const next = isSaved(r) ? saved.filter((s) => s.id !== r.id) : [{ ...r, savedAt: new Date().toISOString() }, ...saved].slice(0, 60);
    await updateProfile({ savedRecipes: next });
  };

  const list = useMemo(() => {
    const pool = cat === SAVED ? saved : [...saved, ...RECIPES].filter((r) => cat === 'Tout' || r.cat === cat);
    const q = search.trim().toLowerCase();
    return pool
      .filter((r) => !fits || r.kcal <= left)
      .filter((r) => !q || r.name.toLowerCase().includes(q) || r.ingredients.some((i) => i.toLowerCase().includes(q)))
      .sort(SORTS.find((s) => s.key === sort)?.fn || SORTS[0].fn);
  }, [cat, sort, fits, search, saved, left]);

  const pickSort = (k) => { setSort(k); localStorage.setItem('foatch.recipeSort', k); };
  const toggleFilter = (f) => setFilters((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f]));

  const toggleMic = () => {
    if (listening) { stopRef.current?.(); return; }
    setError('');
    try {
      stopRef.current = startDictation({
        onText: (t) => setRequest((old) => (old ? `${old} ${t}` : t)),
        onEnd: () => setListening(false),
        onError: (m) => { setError(m); setListening(false); }
      });
      setListening(true);
    } catch {
      setError('Dictée indisponible ici. Utilise le micro du clavier.');
    }
  };

  const ask = async () => {
    stopRef.current?.();
    setBusy(true); setError('');
    try {
      const line = (m) => ({ name: m.name || 'Repas', ...mealTotals(m) });
      const recent = [...new Set(meals.filter((m) => !isDrink(m) && m.eatenAt.toDate() < today).map((m) => m.name).filter(Boolean))].slice(-15);
      const r = await suggestRecipes({
        profile, goals, eaten,
        todayMeals: todayMeals.filter((m) => !isDrink(m) || mealTotals(m).kcal >= 1).map(line), recentMeals: recent, body: profile.body || {}, request, filters
      });
      setAi(r);
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };

  if (open) {
    return (
      <RecipeDetail recipe={open} saved={isSaved(open)} onToggleSave={() => toggleSave(open)}
        onBack={() => setOpen(null)} user={user} onAte={onAte} />
    );
  }

  const hasKey = hasAiKey(profile);

  return (
    <div className="page">
      <h1>Recettes</h1>

      <section className="ai-card recipe-ai">
        <div className="row">
          <Pepin3D className="pepin-head" size={72} anim={busy ? 'reflechit' : ai ? 'oui' : 'regarde'} />
          <div className="stack">
            <b>Que manger maintenant ?</b>
            <span className="small">
              {left > 0 ? `Il te reste ${fmt(left)} kcal aujourd'hui` : 'Objectif du jour atteint'}
              {' · '}P {fmt(Math.max(0, goals.protein - eaten.protein))} g à prendre
            </span>
          </div>
        </div>
        {hasKey ? (
          <>
            <div className="ai-input">
              <textarea rows={2} value={request} onChange={(e) => setRequest(e.target.value)} aria-label="Ta demande"
                placeholder="Ex. j'ai des œufs, des épinards et du riz, 15 min max" />
              {speechSupported && (
                <button className={listening ? 'mic on' : 'mic'} aria-label={listening ? 'Arrêter la dictée' : 'Dicter'} onClick={toggleMic}><IconMic /></button>
              )}
            </div>
            <div className="chips">
              {AI_FILTERS.map((f) => (
                <button key={f} className={filters.includes(f) ? 'chip on-chip' : 'chip dark-chip'} aria-pressed={filters.includes(f)} onClick={() => toggleFilter(f)}>{f}</button>
              ))}
            </div>
            <button className="btn accent" onClick={ask} disabled={busy}>
              <IconSpark />{busy ? 'Pépin cherche des idées…' : ai ? 'Autres idées' : 'Demander à Pépin'}
            </button>
          </>
        ) : (
          <>
            <p className="small">Ajoute une clé IA (Gemini est gratuite) pour que l'IA te propose des plats selon ce que tu as déjà mangé.</p>
            <button className="btn accent" onClick={onOpenSettings}>Ajouter ma clé</button>
          </>
        )}
        {error && <p className="error on-dark-error">{error}</p>}
      </section>

      {ai && (
        <section className="stack">
          <div className="label-row"><h2>Idées pour toi</h2><button className="link" onClick={() => setAi(null)}>Masquer</button></div>
          {ai.advice && <PepinBubble text={ai.advice} tail="none" />}
          <div className="recipe-list">
            {ai.recipes.map((r) => (
              <RecipeRow key={r.id} r={r} left={left} saved={isSaved(r)} onOpen={() => setOpen(r)} onToggleSave={() => toggleSave(r)} />
            ))}
          </div>
        </section>
      )}

      <section className="stack">
        <h2>Plats et recettes</h2>
        <label className="search">
          <IconSearch />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Chercher un plat ou un ingrédient" aria-label="Chercher" />
        </label>
        <div className="cat-row" role="tablist" aria-label="Catégorie">
          {['Tout', ...CATEGORIES, SAVED].map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'chip on-chip' : 'chip'} onClick={() => setCat(c)}>
              {c === SAVED ? `${SAVED} (${saved.length})` : c}
            </button>
          ))}
        </div>
        <div className="between">
          <span className="muted small">Trier par</span>
          <label className="fit-toggle">
            <input type="checkbox" checked={fits} onChange={(e) => setFits(e.target.checked)} />
            Tient dans mes {fmt(left)} kcal
          </label>
        </div>
        <div className="seg-light small-seg" style={{ gridTemplateColumns: `repeat(${SORTS.length}, minmax(0, 1fr))` }}>
          {SORTS.map((s) => (
            <button key={s.key} className={sort === s.key ? 'on' : ''} aria-pressed={sort === s.key} onClick={() => pickSort(s.key)}>{s.label}</button>
          ))}
        </div>
        {list.length === 0 && (
          <p className="muted">{cat === SAVED ? 'Aucune recette gardée. Touche le signet d’une idée de l’IA pour la garder ici.' : 'Aucun plat ne correspond.'}</p>
        )}
        <div className="recipe-list">
          {list.map((r) => (
            <RecipeRow key={r.id} r={r} left={left} saved={isSaved(r)} onOpen={() => setOpen(r)} onToggleSave={() => toggleSave(r)} />
          ))}
        </div>
      </section>
    </div>
  );
}

export function RecipeRow({ r, left, saved, onOpen, onToggleSave }) {
  return (
    <div className="recipe-row">
      <button className="recipe-main" onClick={onOpen}>
        <span className="recipe-emoji" aria-hidden="true">{r.emoji}</span>
        <span className="recipe-text">
          <b>{r.name}</b>
          <span className="recipe-meta">
            <span><IconClock /> {r.time} min</span>
            <span>{LEVELS[r.level]}</span>
            <span className={r.kcal > left ? 'over' : ''}>{fmt(r.kcal)} kcal</span>
            <span>P {fmt(r.protein)} g</span>
            {r.cost > 0 && <span>≈ {euros(r.cost)}</span>}
          </span>
          {r.why && <span className="recipe-why">{r.why}</span>}
        </span>
      </button>
      {onToggleSave && (
        <button className={saved ? 'icon-btn save on' : 'icon-btn save'} aria-label={saved ? 'Ne plus garder' : 'Garder cette recette'}
          aria-pressed={saved} onClick={onToggleSave}><IconBookmark filled={saved} /></button>
      )}
    </div>
  );
}

const PORTIONS = [0.5, 1, 1.5, 2];

// planActions (depuis le planning) : { label, onReplace, onRemove }.
export function RecipeDetail({ recipe: r, saved, onToggleSave, onBack, user, onAte, planActions }) {
  const [portions, setPortions] = useState(1);
  const [cooking, setCooking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const k = (v) => Math.round(v * portions * 10) / 10;

  const ate = async () => {
    setBusy(true); setError('');
    try {
      const now = new Date();
      const item = {
        name: r.name, quantity: portions === 1 ? '1 portion' : `${String(portions).replace('.', ',')} portions`, source: 'texte',
        kcal: k(r.kcal), protein: k(r.protein), carbs: k(r.carbs), fat: k(r.fat)
      };
      await saveMeal(user.uid, {
        name: r.name, mealType: mealTypeFor(now), eatenAt: now,
        description: `Recette : ${r.name}`, items: [item], thumb: '', confidence: '', notes: '',
        extra: Object.fromEntries(EXTRA_NUTRIENTS.map((x) => [x.key, 0])),
        totals: { kcal: item.kcal, protein: item.protein, carbs: item.carbs, fat: item.fat, fiber: 0, sugar: 0, sodium_mg: 0 }
      });
      onAte();
    } catch (e) {
      setError(e.message); setBusy(false);
    }
  };

  return (
    <div className="recipe-sheet">
      <div className="page with-footer">
        <header className="bar-head between">
          <div className="row">
            <button className="icon-btn" aria-label="Retour" onClick={onBack}><IconBack /></button>
            <span className="muted small">{planActions?.label || (r.ai ? 'Idée de l’IA' : r.cat)}</span>
          </div>
          <button className={saved ? 'icon-btn save on' : 'icon-btn save'} aria-label={saved ? 'Ne plus garder' : 'Garder cette recette'}
            aria-pressed={saved} onClick={onToggleSave}><IconBookmark filled={saved} /></button>
        </header>

        <div className="recipe-hero">
          <span className="recipe-emoji big" aria-hidden="true">{r.emoji}</span>
          <h1>{r.name}</h1>
          <div className="chips">
            <span className="chip"><IconClock /> {r.time} min</span>
            <span className="chip">{LEVELS[r.level]}</span>
            {r.cost > 0 && <span className="chip">≈ {euros(r.cost)} / portion</span>}
            {(r.tags || []).map((t) => <span key={t} className="chip">{t}</span>)}
          </div>
          {r.why && <p className="muted small">{r.why}</p>}
        </div>

        <section className="totals">
          <div><b>{fmt(k(r.kcal))}</b><span>kcal</span></div>
          <div><b>{fmt(k(r.protein))} g</b><span>Protéines</span></div>
          <div><b>{fmt(k(r.carbs))} g</b><span>Glucides</span></div>
          <div><b>{fmt(k(r.fat))} g</b><span>Lipides</span></div>
        </section>

        <div className="between">
          <span className="label">Portions</span>
          <div className="seg-light portions" style={{ gridTemplateColumns: `repeat(${PORTIONS.length}, minmax(0, 1fr))` }}>
            {PORTIONS.map((p) => (
              <button key={p} className={portions === p ? 'on' : ''} aria-pressed={portions === p} onClick={() => setPortions(p)}>
                {String(p).replace('.', ',')}
              </button>
            ))}
          </div>
        </div>

        {planActions && (
          <div className="row">
            <button className="btn ghost small-btn grow1" onClick={planActions.onReplace}>Changer de plat</button>
            <button className="btn ghost small-btn grow1 danger-text" onClick={planActions.onRemove}>Retirer du planning</button>
          </div>
        )}

        <section className="card stack">
          <h2>Ingrédients <span className="muted small">{r.makes ? `pour ${r.makes}` : 'pour 1 portion'}</span></h2>
          {r.makes && <p className="muted small">Calories, macros et prix ci-dessus : pour 1 portion.</p>}
          <ul className="ing-list">{r.ingredients.map((i) => <li key={i}>{i}</li>)}</ul>
        </section>

        <section className="card stack">
          <h2>Préparation</h2>
          <ol className="step-list">{r.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          {r.steps.length > 1 && <button className="btn dark" onClick={() => setCooking(true)}>Cuisiner avec Pépin</button>}
        </section>
        {cooking && <CookMode recipe={r} onClose={() => setCooking(false)} />}

        {error && <p className="error">{error}</p>}
        <div className="footer">
          <button className="btn accent" onClick={ate} disabled={busy}>{busy ? '…' : 'J’ai mangé ça'}</button>
        </div>
      </div>
    </div>
  );
}
