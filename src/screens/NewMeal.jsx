import { useEffect, useRef, useState } from 'react';
import { analyzeMeal } from '../ai/tasks.js';
import { resizeImage, thumbFromDataUrl } from '../images.js';
import { speechSupported, startDictation } from '../speech.js';
import { getMeal, saveMeal, deleteMeal } from '../data.js';
import { EXTRA_NUTRIENTS } from '../nutrients.js';
import { mealTypeFor, MEAL_TYPES, sumItems, fmt, toLocalInput, isToday, goalsOf } from '../util.js';
import PepinSays from '../pepin/PepinSays.jsx';
import { mealTip } from '../pepin/coach.js';
import AnalyzeLoader from '../AnalyzeLoader.jsx';
import { usePastMeals, PastMealsShortcut, PastMealsPicker, PortionPicker, scaledCopy, isSnack } from './PastMeals.jsx';
import { IconBack, IconCamera, IconImage, IconMic, IconPlus, IconSpark, IconX } from '../icons.jsx';

function defaultDate(day) {
  if (isToday(day)) return new Date();
  const d = new Date(day); d.setHours(12, 30, 0, 0); return d;
}

export default function NewMeal({ user, profile, mealId, day, draft, analysisRunning, onStartAnalysis, onDone, onCancel }) {
  // draft : analyse lancée depuis cet écran et terminée dans le journal (résultat ou erreur)
  const [step, setStep] = useState(mealId ? 'loading' : draft?.result ? 'review' : 'capture');
  const [mainImage, setMainImage] = useState(draft?.inputs.mainImage || '');
  const [extras, setExtras] = useState(draft?.inputs.extras || []);
  const [text, setText] = useState(draft?.inputs.text || '');
  const [meal, setMeal] = useState(draft?.result || null);
  const [error, setError] = useState(draft?.error || '');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [analysis, setAnalysis] = useState(null); // null, { done: false } ou { done: true, result }
  const stopRef = useRef(null);
  const past = usePastMeals(mealId ? null : user.uid);
  const [pickerKind, setPickerKind] = useState('all');
  const [reuse, setReuse] = useState(null); // { src, portion } quand on reprend un ancien repas

  useEffect(() => {
    if (!mealId) return;
    getMeal(user.uid, mealId).then((m) => {
      if (!m) { onCancel(); return; }
      setMeal({ ...m, eatenAt: m.eatenAt.toDate(), fiber: m.totals?.fiber || 0, sugar: m.totals?.sugar || 0, sodium_mg: m.totals?.sodium_mg || 0 });
      setText(m.description || '');
      setStep('review');
    });
  }, [mealId]);

  useEffect(() => () => stopRef.current?.(), []);

  const pickMain = async (e) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (f) setMainImage(await resizeImage(f));
  };
  const pickExtra = async (e) => {
    const files = Array.from(e.target.files || []); e.target.value = '';
    const imgs = await Promise.all(files.map((f) => resizeImage(f, 1600, 0.85)));
    setExtras((x) => [...x, ...imgs].slice(0, 6));
  };

  const toggleMic = () => {
    if (listening) { stopRef.current?.(); return; }
    setError('');
    try {
      stopRef.current = startDictation({
        onText: (t) => setText((old) => (old ? `${old} ${t}` : t)),
        onEnd: () => setListening(false),
        onError: (m) => { setError(m); setListening(false); }
      });
      setListening(true);
    } catch {
      setError('Dictée indisponible ici. Utilise le micro du clavier.');
    }
  };

  const analyze = async () => {
    stopRef.current?.();
    // Nouveau repas : l'analyse continue dans le journal (on peut naviguer dans l'app pendant ce temps)
    if (!mealId && onStartAnalysis) {
      const eatenAt = meal?.eatenAt || defaultDate(day);
      onStartAnalysis({ mainImage, extras, text, eatenAt, mealType: meal?.mealType || mealTypeFor(eatenAt) });
      return;
    }
    setError(''); setBusy(true); setAnalysis({ done: false });
    try {
      const r = await analyzeMeal({ profile, mainImage, extraImages: extras, text });
      const thumb = mainImage ? await thumbFromDataUrl(mainImage) : '';
      const eatenAt = meal?.eatenAt || defaultDate(day);
      // L'écran d'attente termine son animation, puis affiche le résultat (voir showResult)
      setAnalysis({ done: true, result: { ...r, thumb, eatenAt, mealType: meal?.mealType || mealTypeFor(eatenAt), photoCount: (mainImage ? 1 : 0) + extras.length } });
    } catch (e) {
      setError(e.message); setAnalysis(null); setBusy(false);
    }
  };

  // Reprend un ancien repas tel quel : pas d'appel à l'IA, on passe directement à la vérification.
  const pickPast = (src) => {
    stopRef.current?.();
    const eatenAt = defaultDate(day);
    setReuse({ src, portion: 1 });
    setText(src.description || '');
    setMeal({
      name: src.name || 'Repas',
      mealType: isSnack(src) ? 'Collation' : mealTypeFor(eatenAt),
      eatenAt,
      thumb: src.thumb || '',
      confidence: src.confidence || '',
      notes: src.notes || '',
      ...scaledCopy(src, 1)
    });
    setError(''); setStep('review');
  };
  const setPortion = (portion) => {
    setReuse((r) => ({ ...r, portion }));
    setMeal((m) => ({ ...m, ...scaledCopy(reuse.src, portion) }));
  };
  const leaveReview = () => {
    if (reuse) { setReuse(null); setMeal(null); setText(''); }
    setStep('capture');
  };

  const showResult = () => {
    setMeal(analysis.result); setStep('review'); setAnalysis(null); setBusy(false);
  };

  const save = async () => {
    setBusy(true); setError('');
    try {
      const s = sumItems(meal.items);
      await saveMeal(user.uid, {
        id: mealId,
        name: meal.name || 'Repas',
        mealType: meal.mealType,
        eatenAt: meal.eatenAt,
        description: text,
        items: meal.items,
        thumb: meal.thumb || '',
        confidence: meal.confidence || '',
        notes: meal.notes || '',
        extra: Object.fromEntries(EXTRA_NUTRIENTS.map((x) => [x.key, Number(meal.extra?.[x.key]) || 0])),
        totals: { ...s, fiber: Number(meal.fiber) || 0, sugar: Number(meal.sugar) || 0, sodium_mg: Number(meal.sodium_mg) || 0 }
      });
      onDone();
    } catch (e) {
      setError(e.message); setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('Supprimer ce repas ?')) return;
    setBusy(true);
    await deleteMeal(user.uid, mealId);
    onDone();
  };

  if (step === 'loading') return <div className="page"><p className="muted">Chargement…</p></div>;

  if (step === 'review' && meal) {
    return (
      <Review goals={goalsOf(profile)} meal={meal} setMeal={setMeal} busy={busy} error={error} isEdit={Boolean(mealId)}
        reuse={reuse} setPortion={setPortion}
        onBack={mealId ? onCancel : leaveReview}
        onRetry={leaveReview} onSave={save} onDelete={remove} />
    );
  }

  if (analysis) return <AnalyzeLoader done={analysis.done} onFinished={showResult} />;

  if (step === 'history') {
    return <PastMealsPicker past={past} initialKind={pickerKind} onPick={pickPast} onBack={() => setStep('capture')} />;
  }

  return (
    <div className="page with-footer">
      <header className="bar-head">
        <button className="icon-btn" aria-label="Retour" onClick={onCancel}><IconBack /></button>
        <h1>Nouveau repas</h1>
      </header>

      <PepinSays className="capture-pepin" size={80} anim="regarde"
        text="Montre-moi ton assiette ! Ajoute les emballages si tu les as, et dis-moi ce que je ne peux pas voir (huile, sauce…)." />

      <PastMealsShortcut past={past} defaultKind={mealTypeFor(defaultDate(day)) === 'Collation' ? 'snack' : 'meal'}
        onPick={pickPast} onSeeAll={(k) => { setPickerKind(k); setStep('history'); }} />

      <section className="block">
        <span className="label">Photo du plat</span>
        <div className="main-photo">
          {mainImage ? <img src={mainImage} alt="Photo du plat" /> : <span className="muted">Prends ton plat en photo</span>}
          {mainImage && <button className="remove" aria-label="Retirer la photo" onClick={() => setMainImage('')}><IconX /></button>}
        </div>
        <div className="row2">
          <label className="btn ghost">
            <IconCamera />{mainImage ? 'Reprendre' : 'Appareil photo'}
            <input type="file" accept="image/*" capture="environment" onChange={pickMain} hidden />
          </label>
          <label className="btn ghost">
            <IconImage />Galerie
            <input type="file" accept="image/*" onChange={pickMain} hidden />
          </label>
        </div>
      </section>

      <section className="block">
        <div className="label-row"><span className="label">Emballages et ingrédients</span><span className="muted small">Optionnel</span></div>
        <div className="extras">
          {extras.map((src, i) => (
            <div key={i} className="extra">
              <img src={src} alt={`Emballage ${i + 1}`} />
              <button className="remove" aria-label="Retirer" onClick={() => setExtras((x) => x.filter((_, j) => j !== i))}><IconX /></button>
            </div>
          ))}
          {extras.length < 6 && (
            <label className="extra add" aria-label="Ajouter une photo d'emballage">
              <IconPlus />
              <input type="file" accept="image/*" multiple onChange={pickExtra} hidden />
            </label>
          )}
        </div>
      </section>

      <section className="block">
        <label className="label" htmlFor="details">Précisions</label>
        <div className="textbox">
          <textarea id="details" rows={4} value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Ex. 150 g de riz, un filet de poulet, une cuillère d'huile d'olive…" />
          <div className="textbox-foot">
            <span className="muted small">{listening ? 'Je t’écoute… touche pour arrêter' : speechSupported ? 'Écris ou dicte ce que tu as mis' : 'Écris, ou utilise le micro du clavier'}</span>
            {speechSupported && (
              <button className={listening ? 'mic on' : 'mic'} aria-label={listening ? 'Arrêter la dictée' : 'Dicter'} onClick={toggleMic}><IconMic /></button>
            )}
          </div>
        </div>
      </section>

      {error && <p className="error">{error}</p>}
      {analysisRunning && !mealId && <p className="muted small">Un autre repas est en cours d'analyse. Attends qu'il soit prêt dans le journal.</p>}

      <div className="footer">
        <button className="btn accent" onClick={analyze} disabled={busy || (analysisRunning && !mealId) || (!mainImage && !text.trim())}>
          <IconSpark />{busy ? 'Pépin regarde…' : 'Analyser avec Pépin'}
        </button>
      </div>
    </div>
  );
}

function Review({ goals, meal, setMeal, busy, error, isEdit, reuse, setPortion, onBack, onRetry, onSave, onDelete }) {
  const [open, setOpen] = useState(null);
  const s = sumItems(meal.items);
  const set = (patch) => setMeal((m) => ({ ...m, ...patch }));
  const setItem = (i, patch) => set({ items: meal.items.map((it, j) => (j === i ? { ...it, ...patch } : it)) });
  const addItem = () => { set({ items: [...meal.items, { name: 'Nouvel aliment', quantity: '', source: 'texte', kcal: 0, protein: 0, carbs: 0, fat: 0 }] }); setOpen(meal.items.length); };
  const removeItem = (i) => { set({ items: meal.items.filter((_, j) => j !== i) }); setOpen(null); };
  const sourceLabel = { photo: 'estimé sur la photo', emballage: "lu sur l'emballage", texte: "d'après ton texte" };

  return (
    <div className="page with-footer">
      <header className="bar-head">
        <button className="icon-btn" aria-label="Retour" onClick={onBack}><IconBack /></button>
        <h1>{isEdit ? 'Modifier le repas' : reuse ? 'Repas repris' : 'Analyse du repas'}</h1>
      </header>

      <div className="meal-head">
        {meal.thumb ? <img src={meal.thumb} alt="" /> : <div className="thumb-empty" />}
        <div className="meal-head-text">
          <input className="title-input" aria-label="Nom du repas" value={meal.name} onChange={(e) => set({ name: e.target.value })} />
          <div className="inline-fields">
            <select aria-label="Type de repas" value={meal.mealType} onChange={(e) => set({ mealType: e.target.value })}>
              {MEAL_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            <input type="datetime-local" aria-label="Date et heure" value={toLocalInput(meal.eatenAt)}
              onChange={(e) => e.target.value && set({ eatenAt: new Date(e.target.value) })} />
          </div>
        </div>
      </div>

      {reuse && <PortionPicker portion={reuse.portion} setPortion={setPortion} />}

      <section className="totals">
        <div><b>{fmt(s.kcal)}</b><span>kcal</span></div>
        <div><b>{fmt(s.protein)} g</b><span>Protéines</span></div>
        <div><b>{fmt(s.carbs)} g</b><span>Glucides</span></div>
        <div><b>{fmt(s.fat)} g</b><span>Lipides</span></div>
      </section>

      <div className="chips">
        <label className="chip">Fibres <input type="number" inputMode="decimal" value={meal.fiber} onChange={(e) => set({ fiber: e.target.value })} /> g</label>
        <label className="chip">Sucres <input type="number" inputMode="decimal" value={meal.sugar} onChange={(e) => set({ sugar: e.target.value })} /> g</label>
        <label className="chip">Sodium <input type="number" inputMode="numeric" value={meal.sodium_mg} onChange={(e) => set({ sodium_mg: e.target.value })} /> mg</label>
        {meal.confidence && <span className="chip warm">Confiance : {meal.confidence}</span>}
      </div>
      {!isEdit && !reuse ? (
        <PepinTip meal={meal} totals={s} goals={goals} />
      ) : meal.notes && <p className="muted small">{meal.notes}</p>}

      <details className="extra-box">
        <summary>Autres nutriments <span className="muted small">({EXTRA_NUTRIENTS.filter((x) => Number(meal.extra?.[x.key]) > 0).length} renseignés)</span></summary>
        {['Boissons', 'Graisses', 'Minéraux', 'Vitamines'].map((g) => (
          <div key={g} className="extra-group">
            <span className="label">{g}</span>
            {EXTRA_NUTRIENTS.filter((x) => x.group === g).map((x) => (
              <label key={x.key} className="extra-row">
                <span>{x.label}</span>
                <span className="row">
                  <input type="number" inputMode="decimal" value={meal.extra?.[x.key] ?? 0}
                    onChange={(e) => set({ extra: { ...(meal.extra || {}), [x.key]: e.target.value } })} />
                  <span className="unit">{x.unit}</span>
                </span>
              </label>
            ))}
          </div>
        ))}
      </details>

      <div className="label-row"><h2>Aliments</h2><span className="muted small">Touche pour corriger</span></div>
      <div className="items">
        {meal.items.map((it, i) => (
          <div key={i} className="item">
            <button className="item-row" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
              <div><b>{it.name}</b><span className="muted small">{it.quantity}{it.quantity ? ' · ' : ''}{sourceLabel[it.source] || ''}</span></div>
              <b>{fmt(it.kcal)} kcal</b>
            </button>
            {open === i && (
              <div className="item-edit">
                <label>Aliment<input value={it.name} onChange={(e) => setItem(i, { name: e.target.value })} /></label>
                <label>Quantité<input value={it.quantity} onChange={(e) => setItem(i, { quantity: e.target.value })} /></label>
                <div className="grid4">
                  <label>kcal<input type="number" inputMode="decimal" value={it.kcal} onChange={(e) => setItem(i, { kcal: e.target.value })} /></label>
                  <label>Prot. g<input type="number" inputMode="decimal" value={it.protein} onChange={(e) => setItem(i, { protein: e.target.value })} /></label>
                  <label>Gluc. g<input type="number" inputMode="decimal" value={it.carbs} onChange={(e) => setItem(i, { carbs: e.target.value })} /></label>
                  <label>Lip. g<input type="number" inputMode="decimal" value={it.fat} onChange={(e) => setItem(i, { fat: e.target.value })} /></label>
                </div>
                <button className="link danger" onClick={() => removeItem(i)}>Retirer cet aliment</button>
              </div>
            )}
          </div>
        ))}
        <button className="item-add" onClick={addItem}><IconPlus width={18} height={18} />Ajouter un aliment</button>
      </div>

      {isEdit && <button className="link danger center" onClick={onDelete} disabled={busy}>Supprimer ce repas</button>}
      {error && <p className="error">{error}</p>}

      <div className="footer row">
        {!isEdit && <button className="btn ghost grow1" onClick={onRetry} disabled={busy}>{reuse ? 'Changer' : 'Relancer'}</button>}
        <button className="btn accent grow2" onClick={onSave} disabled={busy}>{busy ? '…' : 'Enregistrer'}</button>
      </div>
    </div>
  );
}

// Le commentaire de Pépin sur le repas qu'il vient d'analyser (calculé une fois, à l'ouverture du résultat).
function PepinTip({ meal, totals, goals }) {
  const [tip] = useState(() => mealTip({ totals, items: meal.items, sodium: Number(meal.sodium_mg) || 0, goals, notes: meal.notes || '' }));
  return <PepinSays className="meal-pepin" size={92} anim={tip.anim} text={tip.text} />;
}
