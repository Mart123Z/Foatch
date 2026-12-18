import { useRef, useState } from 'react';
import PepinSays from '../pepin/PepinSays.jsx';
import { suggestGoals } from '../ai/tasks.js';
import { hasAiKey } from '../ai/keys.js';
import { speechSupported, startDictation } from '../speech.js';
import { fmt, goalsOf } from '../util.js';
import { IconBack, IconMic, IconSpark } from '../icons.jsx';
import AiKeys from './AiKeys.jsx';

const SEXES = [{ key: 'male', label: 'Homme' }, { key: 'female', label: 'Femme' }];
const ACTIVITIES = [
  { key: 'low', label: 'Faible', hint: 'Faible : peu ou pas de sport.' },
  { key: 'moderate', label: 'Modérée', hint: 'Modérée : 1 à 2 séances de sport par semaine.' },
  { key: 'active', label: 'Active', hint: 'Active : 3 à 5 séances de sport par semaine.' },
  { key: 'very', label: 'Très active', hint: 'Très active : sport presque tous les jours ou travail physique.' }
];
const GOAL_CHIPS = ['Perdre du gras', 'Prendre du muscle', 'Garder mon poids'];
const MACROS = [
  { key: 'protein', label: 'Protéines', color: 'var(--c-protein)' },
  { key: 'carbs', label: 'Glucides', color: 'var(--c-carbs)' },
  { key: 'fat', label: 'Lipides', color: 'var(--c-fat)' }
];

// Objectifs calculés par l'IA : formulaire (taille, poids, but…) puis proposition à appliquer.
export default function AiGoals({ profile, updateProfile, onClose, onApplied = onClose, title = "Mes objectifs avec l'IA", applyPatch = {} }) {
  const saved = profile.body || {};
  const [body, setBody] = useState({
    weight: saved.weight ?? '', height: saved.height ?? '', age: saved.age ?? '',
    sex: saved.sex || 'male', activity: saved.activity || 'moderate',
    daily: saved.daily || '', goalText: saved.goalText || ''
  });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(null);
  const stopRef = useRef(null);

  const set = (k) => (v) => setBody((b) => ({ ...b, [k]: v }));
  const missing = !Number(body.weight) || !Number(body.height) || !Number(body.age);

  const toggleMic = (field) => {
    if (listening) { stopRef.current?.(); if (listening === field) return; }
    setError('');
    try {
      stopRef.current = startDictation({
        onText: (t) => setBody((b) => ({ ...b, [field]: b[field] ? `${b[field]} ${t}` : t })),
        onEnd: () => setListening(null),
        onError: (m) => { setError(m); setListening(null); }
      });
      setListening(field);
    } catch {
      setError('Dictée indisponible ici. Utilise le micro du clavier.');
    }
  };

  const addChip = (c) => setBody((b) => ({ ...b, goalText: b.goalText.includes(c) ? b.goalText : (b.goalText ? `${c}. ${b.goalText}` : c) }));

  const compute = async () => {
    stopRef.current?.();
    setError(''); setBusy(true);
    const clean = { ...body, weight: Number(body.weight), height: Number(body.height), age: Number(body.age) };
    try {
      updateProfile({ body: clean }).catch(() => {});
      setResult(await suggestGoals({ profile, body: clean }));
      window.scrollTo(0, 0);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const apply = async () => {
    setBusy(true);
    try {
      await updateProfile({
        goalKcal: result.kcal, goalProtein: result.protein, goalCarbs: result.carbs, goalFat: result.fat,
        goalsSource: 'ai', goalsUpdatedAt: new Date().toISOString(), goalsSummary: result.summary || '', ...applyPatch
      });
      onApplied();
    } catch (e) {
      setError(e.message); setBusy(false);
    }
  };

  if (result) {
    const before = goalsOf(profile);
    const act = ACTIVITIES.find((a) => a.key === body.activity);
    return (
      <div className="page with-footer">
        <header className="bar-head">
          <button className="icon-btn" aria-label="Retour au formulaire" onClick={() => setResult(null)}><IconBack /></button>
          <h1>Tes objectifs proposés</h1>
        </header>
        <span className="chip warm left-chip">{[result.summary, `${fmt(body.weight)} kg`, act?.label.toLowerCase()].filter(Boolean).join(' · ')}</span>

        <section className="summary goal-result">
          <span className="summary-label">Calories par jour</span>
          <div className="goal-kcal">
            <span className="summary-kcal" style={{ color: 'var(--c-kcal)' }}>{fmt(result.kcal)} <small>kcal</small></span>
            <span className="was">avant <s>{fmt(before.kcal)}</s></span>
          </div>
          {MACROS.map((m) => (
            <div className="goal-row" key={m.key}>
              <i className="dot" style={{ background: m.color }} />
              <span className="grow">{m.label}</span>
              <s className="was">{fmt(before[m.key])} g</s>
              <b>{fmt(result[m.key])} g</b>
            </div>
          ))}
        </section>

        <PepinSays className="goals-pepin" size={92} anim="saut" text={result.reasons.join(' ')} />
        <div className="card stack">
          {result.maintenance > 0 && <span className="small muted">Dépense estimée : {fmt(result.maintenance)} kcal par jour.</span>}
          <span className="small muted">{result.tip ? `${result.tip} ` : ''}Estimation de l'IA, pas un avis médical.</span>
        </div>
        {error && <p className="error">{error}</p>}

        <div className="footer stack">
          <button className="btn accent" onClick={apply} disabled={busy}>{busy ? 'Enregistrement…' : 'Appliquer ces objectifs'}</button>
          <button className="btn ghost" onClick={() => setResult(null)} disabled={busy}>Modifier ma demande</button>
        </div>
      </div>
    );
  }

  const act = ACTIVITIES.find((a) => a.key === body.activity);
  const hasKey = hasAiKey(profile);
  return (
    <div className="page with-footer">
      <header className="bar-head">
        <button className="icon-btn" aria-label="Retour" onClick={onClose}><IconBack /></button>
        <h1>{title}</h1>
      </header>
      <PepinSays className="goals-pepin" size={88} anim={busy ? 'reflechit' : 'oui'} talk={!busy}
        text={busy ? 'Je calcule tes besoins…' : "Dis-moi qui tu es et ce que tu veux faire : je calcule tes objectifs et je t'explique pourquoi."} />
      <p className="small" style={{ margin: 0, color: 'var(--ink2)' }}>Ces infos servent seulement à calculer tes besoins. Elles restent sur ton compte.</p>
      {!hasKey && (
        <div className="card stack">
          <b className="row"><IconSpark />D'abord, connecte l'IA</b>
          <p className="small">Foatch utilise ta propre clé IA (Google Gemini est gratuite). Elle sert aussi à analyser tes repas.</p>
          <AiKeys profile={profile} updateProfile={updateProfile} compact />
        </div>
      )}

      <div className="card body-grid">
        <NumField id="w" label="Poids" unit="kg" value={body.weight} onChange={set('weight')} mode="decimal" />
        <NumField id="h" label="Taille" unit="cm" value={body.height} onChange={set('height')} />
        <NumField id="a" label="Âge" unit="ans" value={body.age} onChange={set('age')} />
        <div className="field">
          <span className="label">Genre</span>
          <Seg options={SEXES} value={body.sex} onChange={set('sex')} label="Genre" />
        </div>
        <div className="field span2">
          <span className="label">Activité physique</span>
          <Seg options={ACTIVITIES} value={body.activity} onChange={set('activity')} label="Activité physique" small />
          <span className="small muted">{act?.hint}</span>
        </div>
        <div className="field span2">
          <label className="label" htmlFor="daily">Ton activité au quotidien</label>
          <DictBox id="daily" rows={3} value={body.daily} onChange={set('daily')}
            placeholder="Ex. je vais en cours à pied (25 min), je monte souvent les escaliers, environ 9 000 pas par jour…"
            hint="Trajets, marche, travail debout, escaliers…"
            listening={listening === 'daily'} onMic={() => toggleMic('daily')} />
        </div>
      </div>

      <section className="block">
        <label className="label" htmlFor="goalText">Ce que tu veux faire</label>
        <DictBox id="goalText" rows={4} value={body.goalText} onChange={set('goalText')}
          placeholder="Ex. je veux prendre du muscle sans trop prendre de gras, je fais de la muscu 4 fois par semaine…"
          hint="Écris ou appuie sur le micro pour parler."
          listening={listening === 'goalText'} onMic={() => toggleMic('goalText')} />
        <div className="chips">
          {GOAL_CHIPS.map((c) => (
            <button key={c} className={body.goalText.includes(c) ? 'chip warm' : 'chip'} onClick={() => addChip(c)}>{c}</button>
          ))}
        </div>
      </section>
      {error && <p className="error">{error}</p>}

      <div className="footer">
        <button className="btn accent" onClick={compute} disabled={busy || missing || !hasKey}>
          <IconSpark />{busy ? 'Pépin calcule…' : !hasKey ? 'Ajoute une clé IA plus haut' : missing ? 'Remplis poids, taille et âge' : 'Calculer mes objectifs'}
        </button>
      </div>
    </div>
  );
}

function NumField({ id, label, unit, value, onChange, mode = 'numeric' }) {
  return (
    <div className="field">
      <label className="label" htmlFor={id}>{label}</label>
      <div className="row">
        <input id={id} type="number" inputMode={mode} className="grow" value={value} onChange={(e) => onChange(e.target.value)} />
        <span className="muted unit-col">{unit}</span>
      </div>
    </div>
  );
}

function Seg({ options, value, onChange, label, small }) {
  return (
    <div className={small ? 'seg-light small-seg' : 'seg-light'} role="group" aria-label={label}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button key={o.key} aria-pressed={o.key === value} className={o.key === value ? 'on' : ''} onClick={() => onChange(o.key)}>{o.label}</button>
      ))}
    </div>
  );
}

function DictBox({ id, rows, value, onChange, placeholder, hint, listening, onMic }) {
  return (
    <div className="textbox">
      <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      <div className="textbox-foot">
        <span className="muted small">{listening ? 'Je t’écoute… touche pour arrêter' : speechSupported ? hint : 'Écris, ou utilise le micro du clavier'}</span>
        {speechSupported && (
          <button className={listening ? 'mic on' : 'mic'} aria-label={listening ? 'Arrêter la dictée' : 'Dicter'} onClick={onMic}><IconMic /></button>
        )}
      </div>
    </div>
  );
}
