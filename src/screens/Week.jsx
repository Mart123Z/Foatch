import { useEffect, useMemo, useRef, useState } from 'react';
import Pepin3D from '../pepin/Pepin3D.jsx';
import PepinSays, { PepinBubble } from '../pepin/PepinSays.jsx';
import { listRecentMeals } from '../data.js';
import { hasAiKey } from '../ai/keys.js';
import { planWeek, TIME_OPTIONS, PLAN_FILTERS } from '../ai/planning.js';
import { RECIPES, CATEGORIES } from '../recipes.js';
import { isDrink } from '../drinks.js';
import { speechSupported, startDictation } from '../speech.js';
import { fmt, goalsOf } from '../util.js';
import {
  SLOTS, slotOf, DAY_NAMES, DAY_SHORT, addDays, mondayOf, weekLabel, emptyPlan, plannedMeals, pruneRecipes,
  dayTotals, weekCost
} from '../plan.js';
import { makeShopping } from './Shopping.jsx';
import { RecipeDetail, euros } from './Recipes.jsx';
import { IconBack, IconClock, IconMic, IconNext, IconSearch, IconSpark, IconX, IconCart } from '../icons.jsx';

const KEEP = ['id', 'name', 'emoji', 'cat', 'time', 'level', 'cost', 'kcal', 'protein', 'carbs', 'fat', 'ingredients', 'steps', 'why', 'tags', 'ai', 'makes', 'free'];
const slim = (r) => Object.fromEntries(KEEP.filter((k) => r[k] !== undefined).map((k) => [k, r[k]]));

export function weekTitle(monday) {
  const diff = Math.round((monday - mondayOf(new Date())) / (7 * 864e5));
  return diff === 0 ? 'Cette semaine' : diff === 1 ? 'Semaine prochaine' : diff === -1 ? 'Semaine dernière' : `Semaine du ${monday.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}`;
}

export function WeekNav({ monday, setMonday, sub }) {
  return (
    <header className="journal-head">
      <div>
        <span className="muted small">{sub || weekLabel(monday)}</span>
        <h1>{weekTitle(monday)}</h1>
      </div>
      <div className="day-nav">
        <button className="icon-btn" aria-label="Semaine précédente" onClick={() => setMonday(addDays(monday, -7))}><IconBack /></button>
        <button className="icon-btn" aria-label="Semaine suivante" onClick={() => setMonday(addDays(monday, 7))}><IconNext /></button>
      </div>
    </header>
  );
}

// Onglet Semaine : un plat par repas et par jour, choisi à la main ou proposé par l'IA.
export default function Week({ user, profile, updateProfile, monday, setMonday, plan, savePlan, onShopping, onAte, onOpenSettings }) {
  const latest = useMemo(() => {
    const all = profile.weekPlans || {};
    return all[Object.keys(all).sort().pop()];
  }, [profile.weekPlans]);
  const cur = plan || emptyPlan(monday, latest);
  const [picker, setPicker] = useState(null); // { day, slot }
  const [open, setOpen] = useState(null); // { day, slot }
  const [aiOpen, setAiOpen] = useState(false);
  const [listBusy, setListBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  useEffect(() => { setPicker(null); setOpen(null); }, [monday]);

  const fresh = () => emptyPlan(monday, latest);
  const update = (fn) => savePlan((p) => pruneRecipes(fn(p || fresh()))).catch((e) => setError(`Enregistrement impossible : ${e.message}`));
  const showToast = (text, undo) => {
    clearTimeout(toastTimer.current);
    setToast({ text, undo });
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  };

  const setEntry = (day, slot, recipe, batch = false) => update((p) => ({
    ...p,
    days: p.days.map((d, i) => (i === day ? { ...d, [slot]: recipe ? { rid: recipe.id, batch } : null } : d)),
    recipes: recipe ? { ...p.recipes, [recipe.id]: slim(recipe) } : p.recipes
  }));
  const toggleSlot = (key) => update((p) => {
    const slots = p.slots.includes(key) ? p.slots.filter((s) => s !== key) : SLOTS.map((s) => s.key).filter((s) => s === key || p.slots.includes(s));
    return { ...p, slots: slots.length ? slots : p.slots };
  });
  const clearWeek = () => {
    const before = plan;
    update(() => ({ ...fresh(), slots: cur.slots, people: cur.people }));
    showToast('Semaine vidée', () => savePlan(before));
  };

  const meals = plannedMeals(cur);
  const goals = goalsOf(profile);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const saved = profile.savedRecipes || [];
  const isSaved = (r) => saved.some((s) => s.id === r.id);
  const toggleSave = (r) => updateProfile({
    savedRecipes: isSaved(r) ? saved.filter((s) => s.id !== r.id) : [{ ...r, savedAt: new Date().toISOString() }, ...saved].slice(0, 60)
  });

  const applyAi = async (res, prefs, keep) => {
    let next;
    savePlan((p0) => {
      const p = p0 || fresh();
      const days = p.days.map((d, i) => {
        if (!prefs.days.includes(i)) return d;
        const out = { ...d };
        prefs.slots.forEach((s) => { if (!keep || !out[s]?.rid) out[s] = null; });
        return out;
      });
      res.meals.forEach((m) => { days[m.day] = { ...days[m.day], [m.slot]: { rid: m.rid, batch: m.batch } }; });
      const slots = SLOTS.map((s) => s.key).filter((k) => prefs.slots.includes(k) || (p.slots.includes(k) && days.some((d) => d[k]?.rid)));
      next = pruneRecipes({ ...p, days, slots, people: prefs.people, recipes: { ...p.recipes, ...res.recipes }, batch: res.batch, advice: res.advice });
      return next;
    }).catch((e) => setError(`Enregistrement impossible : ${e.message}`));
    // La liste de courses suit le nouveau menu.
    setListBusy(true);
    try {
      const shopping = await makeShopping(profile, next);
      await savePlan((p) => ({ ...p, shopping }));
    } catch (e) {
      setError(`Menu prêt, mais la liste de courses n'a pas pu être créée : ${e.message}`);
    }
    setListBusy(false);
  };

  if (open) {
    const entry = cur.days[open.day]?.[open.slot];
    const recipe = entry && cur.recipes[entry.rid];
    if (recipe) {
      return (
        <RecipeDetail recipe={recipe} saved={isSaved(recipe)} onToggleSave={() => toggleSave(recipe)} user={user} onAte={onAte}
          onBack={() => setOpen(null)}
          planActions={{
            label: `${DAY_NAMES[open.day]} · ${slotOf(open.slot).long}${entry.batch ? ' · batch cooking' : ''}`,
            onReplace: () => { setPicker(open); setOpen(null); },
            onRemove: () => { setEntry(open.day, open.slot, null); setOpen(null); }
          }} />
      );
    }
  }

  const count = meals.length;
  const total = 7 * cur.slots.length;
  const cost = weekCost(cur);

  return (
    <div className="page">
      <WeekNav monday={monday} setMonday={setMonday} />

      <section className="ai-card">
        <div className="row">
          <Pepin3D className="pepin-head" size={72} anim="chef" />
          <div className="stack">
            <b>{count ? 'Refaire avec Pépin' : 'Planifier avec Pépin'}</b>
            <span className="small">Des plats variés selon ton temps, avec ou sans batch cooking, et la liste de courses qui va avec.</span>
          </div>
        </div>
        {hasAiKey(profile)
          ? <button className="btn accent" onClick={() => setAiOpen(true)}><IconSpark />{count ? 'Proposer une autre semaine' : 'Créer ma semaine'}</button>
          : <button className="btn accent" onClick={onOpenSettings}>Ajouter une clé IA</button>}
      </section>

      {count > 0 && (
        <section className="card stack week-sum">
          <div className="between">
            <div className="stack tight">
              <b>{count} repas prévu{count > 1 ? 's' : ''} sur {total}</b>
              <span className="muted small">
                {cost > 0 && `≈ ${euros(cost)} pour ${cur.people > 1 ? `${cur.people} personnes` : 'la semaine'}`}
                {listBusy && ' · liste de courses en préparation…'}
              </span>
            </div>
            <button className="btn dark small-btn" onClick={onShopping}><IconCart />Courses</button>
          </div>
          {cur.advice && <PepinBubble text={cur.advice} tail="none" />}
        </section>
      )}
      {error && <p className="error">{error}</p>}

      {cur.batch.map((b, i) => <BatchCard key={i} b={b} plan={cur} />)}

      <div className="stack tight">
        <span className="muted small">Repas à planifier</span>
        <div className="chips">
          {SLOTS.map((s) => (
            <button key={s.key} className={cur.slots.includes(s.key) ? 'chip size on' : 'chip size'} aria-pressed={cur.slots.includes(s.key)}
              onClick={() => toggleSlot(s.key)}>{s.label}</button>
          ))}
        </div>
      </div>

      <div className="week-days">
        {DAY_NAMES.map((name, day) => {
          const date = addDays(monday, day);
          const t = dayTotals(cur, day);
          const isToday = date.getTime() === today.getTime();
          return (
            <section key={day} className={`day-card${isToday ? ' today' : ''}${date < today ? ' past' : ''}`}>
              <div className="between day-head">
                <b>{name} {date.getDate()}{isToday && <span className="today-tag">Aujourd’hui</span>}</b>
                {t.kcal > 0 && <span className={`muted small${t.kcal > goals.kcal * 1.1 ? ' over' : ''}`}>≈ {fmt(t.kcal)} kcal · P {fmt(t.protein)} g</span>}
              </div>
              {cur.slots.map((slot) => {
                const entry = cur.days[day]?.[slot];
                const r = entry?.rid && cur.recipes[entry.rid];
                return (
                  <div key={slot} className="slot-row">
                    <span className="slot-label">{slotOf(slot).label}</span>
                    {r ? (
                      <button className="slot-main" onClick={() => (r.free ? setPicker({ day, slot }) : setOpen({ day, slot }))}>
                        <span className="slot-emoji" aria-hidden="true">{r.emoji}</span>
                        <span className="slot-text">
                          <b>{r.name}</b>
                          {!r.free && (
                            <span className="recipe-meta">
                              {entry.batch ? <span className="batch-tag">Batch</span> : <span><IconClock /> {r.time} min</span>}
                              <span>{fmt(r.kcal)} kcal</span>
                            </span>
                          )}
                        </span>
                      </button>
                    ) : (
                      <button className="slot-empty" onClick={() => setPicker({ day, slot })}>+ Ajouter</button>
                    )}
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>

      {count > 0 && <button className="link danger center" onClick={clearWeek}>Vider la semaine</button>}

      {picker && (
        <SlotPicker plan={cur} at={picker} saved={saved} onClose={() => setPicker(null)}
          onPick={(r, batch) => { setEntry(picker.day, picker.slot, r, batch); setPicker(null); }}
          onRemove={() => { setEntry(picker.day, picker.slot, null); setPicker(null); }} />
      )}
      {aiOpen && (
        <AiPlanSheet user={user} profile={profile} goals={goals} plan={cur} monday={monday} updateProfile={updateProfile}
          onClose={() => setAiOpen(false)}
          onDone={async (res, prefs, keep) => { setAiOpen(false); setError(''); await applyAi(res, prefs, keep); }} />
      )}
      {toast && (
        <div className="toast" role="status">
          <span>{toast.text}</span>
          {toast.undo && <button className="link" onClick={() => { const u = toast.undo; setToast(null); u(); }}>Annuler</button>}
        </div>
      )}
    </div>
  );
}

export const batchDayName = (d) => (d < 0 ? 'Dimanche d’avant' : DAY_NAMES[d]);

function BatchCard({ b, plan }) {
  const [open, setOpen] = useState(false);
  const h = Math.floor(b.minutes / 60);
  const m = b.minutes % 60;
  const dur = h ? `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}` : `${m} min`;
  return (
    <section className="card stack batch-card">
      <button className="batch-head" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className="slot-emoji" aria-hidden="true">🥘</span>
        <span className="slot-text">
          <b>{b.title}</b>
          <span className="muted small">{batchDayName(b.day)} · ≈ {dur} · {b.recipes.map((r) => plan.recipes[r]?.name).filter(Boolean).join(', ')}</span>
        </span>
        <span className="link">{open ? 'Masquer' : 'Voir'}</span>
      </button>
      {open && (
        <>
          <ol className="step-list">{b.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          {b.storage && <p className="muted small advice">🧊 {b.storage}</p>}
        </>
      )}
    </section>
  );
}

const SAVED = 'Gardées';

function SlotPicker({ plan, at, saved, onClose, onPick, onRemove }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState(at.slot === 'breakfast' ? 'Petit-déjeuner' : at.slot === 'snack' ? 'Encas' : 'Plat');
  const [free, setFree] = useState('');
  const current = plan.days[at.day]?.[at.slot];
  const inWeek = Object.values(plan.recipes).filter((r) => !r.free);
  const pool = useMemo(() => {
    const all = cat === SAVED ? saved : [...saved, ...RECIPES].filter((r) => cat === 'Tout' || r.cat === cat);
    const seen = new Set();
    const s = q.trim().toLowerCase();
    return all.filter((r) => !seen.has(r.id) && seen.add(r.id))
      .filter((r) => !s || r.name.toLowerCase().includes(s) || r.ingredients.some((i) => i.toLowerCase().includes(s)));
  }, [cat, q, saved]);

  const addFree = () => {
    const name = free.trim();
    if (!name) return;
    onPick({ id: `free-${Date.now().toString(36)}`, name, emoji: '📝', free: true, cat: 'Plat', ingredients: [], steps: [], kcal: 0, protein: 0, carbs: 0, fat: 0, time: 0, level: 1, cost: 0 });
  };

  return (
    <div className="sheet-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Choisir un plat">
        <div className="between">
          <div className="stack tight">
            <h2>{DAY_NAMES[at.day]} · {slotOf(at.slot).long}</h2>
            {current?.rid && <span className="muted small">Prévu : {plan.recipes[current.rid]?.name}</span>}
          </div>
          <button className="icon-btn" aria-label="Fermer" onClick={onClose}><IconX /></button>
        </div>
        {current?.rid && <button className="link danger left" onClick={onRemove}>Retirer ce repas</button>}

        {inWeek.length > 0 && (
          <div className="stack tight">
            <span className="label small muted">Déjà dans ta semaine (restes, batch)</span>
            <div className="cat-row sheet-cats">
              {inWeek.map((r) => (
                <button key={r.id} className="chip size" onClick={() => onPick(r, plannedMeals(plan).some((m) => m.entry.rid === r.id && m.entry.batch))}>
                  {r.emoji} {r.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <form className="row" onSubmit={(e) => { e.preventDefault(); addFree(); }}>
          <input className="grow" value={free} onChange={(e) => setFree(e.target.value)} placeholder="Ou écris-le : resto, pizza maison…" aria-label="Plat libre" />
          <button className="btn ghost small-btn" type="submit" disabled={!free.trim()}>Ajouter</button>
        </form>

        <label className="search">
          <IconSearch />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un plat ou un ingrédient" aria-label="Chercher" />
        </label>
        <div className="cat-row sheet-cats" role="tablist" aria-label="Catégorie">
          {['Tout', ...CATEGORIES, SAVED].map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'chip on-chip' : 'chip'} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
        <div className="recipe-list">
          {pool.length === 0 && <p className="muted">{cat === SAVED ? 'Aucune recette gardée.' : 'Aucun plat ne correspond.'}</p>}
          {pool.map((r) => (
            <button key={r.id} className="recipe-row pick-row" onClick={() => onPick(r)}>
              <span className="recipe-emoji" aria-hidden="true">{r.emoji}</span>
              <span className="recipe-text">
                <b>{r.name}</b>
                <span className="recipe-meta">
                  <span><IconClock /> {r.time} min</span>
                  <span>{fmt(r.kcal)} kcal</span>
                  <span>P {fmt(r.protein)} g</span>
                  {r.cost > 0 && <span>≈ {euros(r.cost)}</span>}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const DEFAULT_PREFS = { weekday: 'short', weekend: 'long', batch: 0, batchDay: -1, batchMinutes: 120, people: 1, filters: [] };
const BATCH_OPTIONS = [{ v: 0, label: 'Non' }, { v: 1, label: '1 séance' }, { v: 2, label: '2 séances' }];
const BATCH_MINUTES = [60, 120, 180];

function AiPlanSheet({ user, profile, goals, plan, monday, updateProfile, onClose, onDone }) {
  const saved = profile.planPrefs || {};
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const firstDay = Math.max(0, Math.min(6, Math.round((today - monday) / 864e5)));
  const [days, setDays] = useState(() => [0, 1, 2, 3, 4, 5, 6].filter((d) => d >= firstDay));
  const [slots, setSlots] = useState(plan.slots);
  const [p, setP] = useState({ ...DEFAULT_PREFS, ...saved, people: plan.people || saved.people || 1 });
  const [request, setRequest] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);
  const stopRef = useRef(null);
  const abort = useRef(false);
  useEffect(() => () => { stopRef.current?.(); abort.current = true; }, []);

  const filled = plannedMeals(plan).filter((m) => days.includes(m.day) && slots.includes(m.slot));
  const [keep, setKeep] = useState(true);
  const set = (patch) => setP((x) => ({ ...x, ...patch }));
  const toggle = (list, setList, v) => setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v].sort((a, b) => a - b));
  const toggleSlot = (k) => setSlots((s) => (s.includes(k) ? s.filter((x) => x !== k) : SLOTS.map((x) => x.key).filter((x) => x === k || s.includes(x))));

  const toggleMic = () => {
    if (listening) { stopRef.current?.(); return; }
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

  const go = async () => {
    stopRef.current?.();
    setBusy(true); setError('');
    const prefs = { ...p, days, slots, request };
    try {
      updateProfile({ planPrefs: { weekday: p.weekday, weekend: p.weekend, batch: p.batch, batchDay: p.batchDay, batchMinutes: p.batchMinutes, people: p.people, filters: p.filters } }).catch(() => {});
      const recent = await listRecentMeals(user.uid, 40).catch(() => []);
      const recentMeals = [...new Set(recent.filter((m) => !isDrink(m)).map((m) => m.name).filter(Boolean))].slice(0, 20);
      const kept = keep ? filled.map((m) => ({ day: m.day, slot: m.slot, name: m.recipe.name })) : [];
      const res = await planWeek({ profile, goals, prefs, monday, kept, recentMeals, body: profile.body || {} });
      if (!abort.current) await onDone(res, prefs, keep);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  const ok = days.length > 0 && slots.length > 0;

  return (
    <div className="sheet-backdrop" onClick={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Planifier avec l'IA">
        <div className="between">
          <h2>Planifier avec Pépin</h2>
          <button className="icon-btn" aria-label="Fermer" onClick={onClose} disabled={busy}><IconX /></button>
        </div>

        <div className="stack tight">
          <span className="label">Jours</span>
          <div className="day-pick">
            {DAY_SHORT.map((d, i) => (
              <button key={i} className={days.includes(i) ? 'on' : ''} aria-pressed={days.includes(i)} aria-label={DAY_NAMES[i]}
                onClick={() => toggle(days, setDays, i)}>{d}</button>
            ))}
          </div>
        </div>

        <div className="stack tight">
          <span className="label">Repas</span>
          <div className="chips">
            {SLOTS.map((s) => (
              <button key={s.key} className={slots.includes(s.key) ? 'chip size on' : 'chip size'} aria-pressed={slots.includes(s.key)} onClick={() => toggleSlot(s.key)}>{s.label}</button>
            ))}
          </div>
        </div>

        <TimeChoice label="Temps pour cuisiner en semaine" value={p.weekday} onChange={(v) => set({ weekday: v })} />
        <TimeChoice label="Le week-end" value={p.weekend} onChange={(v) => set({ weekend: v })} />

        <div className="stack tight">
          <span className="label">Batch cooking</span>
          <span className="muted small">Cuisiner en une fois plusieurs plats pour les jours suivants.</span>
          <div className="seg-light" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {BATCH_OPTIONS.map((o) => (
              <button key={o.v} className={p.batch === o.v ? 'on' : ''} aria-pressed={p.batch === o.v} onClick={() => set({ batch: o.v })}>{o.label}</button>
            ))}
          </div>
          {p.batch > 0 && (
            <div className="batch-opts">
              <div className="field-row">
                <span>{p.batch === 2 ? 'Première séance' : 'Jour de la séance'}</span>
                <select value={p.batchDay} onChange={(e) => set({ batchDay: Number(e.target.value) })} aria-label="Jour de la séance">
                  <option value={-1}>Dimanche {addDays(monday, -1).getDate()} (la veille)</option>
                  {DAY_NAMES.map((d, i) => <option key={i} value={i}>{d} {addDays(monday, i).getDate()}</option>)}
                </select>
              </div>
              {p.batch === 2 && <span className="muted small">La deuxième séance a lieu le mercredi.</span>}
              <div className="field-row">
                <span>Durée max</span>
                <div className="seg-light small-seg" style={{ gridTemplateColumns: 'repeat(3, 60px)' }}>
                  {BATCH_MINUTES.map((m) => (
                    <button key={m} className={p.batchMinutes === m ? 'on' : ''} aria-pressed={p.batchMinutes === m} onClick={() => set({ batchMinutes: m })}>{m / 60} h</button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="field-row">
          <span>Pour combien de personnes ?</span>
          <div className="stepper">
            <button aria-label="Moins" onClick={() => set({ people: Math.max(1, p.people - 1) })}>−</button>
            <b className="people-n">{p.people}</b>
            <button aria-label="Plus" onClick={() => set({ people: Math.min(8, p.people + 1) })}>+</button>
          </div>
        </div>

        <div className="stack tight">
          <span className="label">Envies et contraintes</span>
          <div className="chips">
            {PLAN_FILTERS.map((f) => (
              <button key={f} className={p.filters.includes(f) ? 'chip size on' : 'chip size'} aria-pressed={p.filters.includes(f)}
                onClick={() => set({ filters: p.filters.includes(f) ? p.filters.filter((x) => x !== f) : [...p.filters, f] })}>{f}</button>
            ))}
          </div>
          <div className="plan-input">
            <textarea rows={2} value={request} onChange={(e) => setRequest(e.target.value)} aria-label="Précisions"
              placeholder="Ex. il me reste des courgettes, pas de poisson, resto vendredi soir" />
            {speechSupported && (
              <button className={listening ? 'mic on' : 'mic'} aria-label={listening ? 'Arrêter la dictée' : 'Dicter'} onClick={toggleMic}><IconMic /></button>
            )}
          </div>
        </div>

        {filled.length > 0 && (
          <label className="fit-toggle">
            <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
            Garder les {filled.length} repas déjà prévus sur ces jours
          </label>
        )}

        {error && <p className="error">{error}</p>}
        <div className="sheet-foot">
          {busy && <PepinSays className="sheet-pepin" size={76} anim="chef" talk={false} text="Je te prépare une semaine variée, de saison, avec la liste de courses qui va avec…" />}
          <button className="btn accent" onClick={go} disabled={busy || !ok}>
            <IconSpark />{busy ? 'Pépin prépare ta semaine…' : 'Créer ma semaine'}
          </button>
        </div>
      </div>
    </div>
  );
}

function TimeChoice({ label, value, onChange }) {
  return (
    <div className="stack tight">
      <span className="label">{label}</span>
      <div className="seg-light time-seg" style={{ gridTemplateColumns: `repeat(${TIME_OPTIONS.length}, minmax(0, 1fr))` }}>
        {TIME_OPTIONS.map((t) => (
          <button key={t.key} className={value === t.key ? 'on' : ''} aria-pressed={value === t.key} onClick={() => onChange(t.key)}>
            {t.label}<small>{t.hint}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
