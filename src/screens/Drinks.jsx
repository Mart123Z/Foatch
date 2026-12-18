import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DRINKS, drinkValues, drinkEntry, dayDrinkTotals, sizeMl, volumeLabel
} from '../drinks.js';
import { fmt, timeLabel, isToday } from '../util.js';
import { IconPlus, IconX } from '../icons.jsx';

// Un verre qui se remplit (0 → 1).
function Glass({ level }) {
  const h = 22 * Math.max(0, Math.min(1, level));
  return (
    <svg className="glass" viewBox="0 0 20 28" aria-hidden="true">
      <defs><clipPath id="glass-in"><path d="M3 3h14l-1.8 21.5a2 2 0 0 1-2 1.5H6.8a2 2 0 0 1-2-1.5z" /></clipPath></defs>
      <rect x="0" y={26 - h} width="20" height={h} clipPath="url(#glass-in)" className="glass-water" />
      <path d="M3 3h14l-1.8 21.5a2 2 0 0 1-2 1.5H6.8a2 2 0 0 1-2-1.5z" className="glass-line" />
    </svg>
  );
}

// Carte « Hydratation » du journal : eau bue, caféine, boissons du jour.
export function HydrationCard({ entries, grow = 1, drinks, prefs, onQuickGlass, onOpen, onDelete }) {
  const real = dayDrinkTotals(entries);
  // `grow` (0 → 1) fait monter les quantités au lancement de l'app ; l'alerte caféine suit la vraie valeur.
  const t = { ...real, water: real.water * grow, caffeine: real.caffeine * grow };
  const glasses = Math.min(12, Math.max(1, Math.round(prefs.goalWaterMl / prefs.glassMl)));
  const filled = t.water / prefs.glassMl;
  const waterPct = Math.min(100, (t.water / prefs.goalWaterMl) * 100);
  const cafPct = Math.min(100, (t.caffeine / prefs.caffeineMaxMg) * 100);
  const over = real.caffeine > prefs.caffeineMaxMg;

  return (
    <section className={grow < 1 ? 'card hydra counting' : 'card hydra'}>
      <div className="between">
        <div className="stack tight">
          <span className="label">Hydratation</span>
          <span className="hydra-amount">{volumeLabel(t.water)} <small>/ {volumeLabel(prefs.goalWaterMl)}</small></span>
        </div>
        <button className="btn small-btn water-btn" onClick={onQuickGlass}>
          <IconPlus width={18} height={18} />Verre <small>{prefs.glassMl} mL</small>
        </button>
      </div>
      <div className="glasses" role="img" aria-label={`${fmt(filled)} verres sur ${glasses}`}>
        {Array.from({ length: glasses }, (_, i) => <Glass key={i} level={filled - i} />)}
      </div>
      <div className="bar thin water"><div style={{ width: `${waterPct}%` }} /></div>

      <div className="caf-line">
        <span>Caféine</span>
        <b className={over ? 'over' : ''}>{fmt(t.caffeine)} <small>/ {fmt(prefs.caffeineMaxMg)} mg</small></b>
      </div>
      <div className={over ? 'bar thin caf over' : 'bar thin caf'}><div style={{ width: `${cafPct}%` }} /></div>
      {over && <p className="small warn-text">Au-delà de {fmt(prefs.caffeineMaxMg)} mg par jour, la caféine peut gêner le sommeil et le cœur.</p>}

      {drinks.length > 0 && (
        <ul className="drink-list">
          {drinks.map((d) => (
            <li key={d.id}>
              <span className="drink-emoji" aria-hidden="true">{d.emoji || '🥤'}</span>
              <div className="grow">
                <b>{d.name}</b>
                <span className="muted small">
                  {[d.volumeMl ? volumeLabel(d.volumeMl) : null, d.extra?.caffeine_mg ? `${fmt(d.extra.caffeine_mg)} mg caféine` : null,
                    d.totals?.kcal >= 1 ? `${fmt(d.totals.kcal)} kcal` : null, timeLabel(d.eatenAt.toDate())].filter(Boolean).join(' · ')}
                </span>
              </div>
              <button className="icon-btn" aria-label={`Supprimer ${d.name}`} onClick={() => onDelete(d)}><IconX /></button>
            </li>
          ))}
        </ul>
      )}
      <button className="btn ghost small-btn" onClick={onOpen}>Ajouter une boisson ou de la caféine</button>
    </section>
  );
}

const nowOn = (day) => {
  const n = new Date();
  const d = new Date(day);
  d.setHours(isToday(day) ? n.getHours() : 12, isToday(day) ? n.getMinutes() : 0, 0, 0);
  return d;
};
const hhmm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

function Stepper({ value, onChange, step, min = 0, unit, label }) {
  return (
    <div className="stepper">
      <button type="button" aria-label={`Moins ${step} ${unit}`} onClick={() => onChange(Math.max(min, (Number(value) || 0) - step))}>−</button>
      <label>
        <input type="number" inputMode="numeric" aria-label={label} value={value}
          onChange={(e) => onChange(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))} />
        <span>{unit}</span>
      </label>
      <button type="button" aria-label={`Plus ${step} ${unit}`} onClick={() => onChange((Number(value) || 0) + step)}>+</button>
    </div>
  );
}

function previewParts(v) {
  return [
    v.water_ml ? `💧 ${fmt(v.water_ml)} mL d'eau` : null,
    v.kcal >= 1 ? `${fmt(v.kcal)} kcal` : null,
    v.sugar >= 1 ? `${fmt(v.sugar)} g de sucres` : null,
    v.caffeine_mg ? `${fmt(v.caffeine_mg)} mg de caféine` : null
  ].filter(Boolean);
}

// Feuille d'ajout : boissons (catalogue + boissons perso) et caféine (pilules ou dose libre).
export function DrinkSheet({ day, prefs, custom, onAdd, onClose, onSavePrefs, onSaveCustom }) {
  const [tab, setTab] = useState('drinks');
  const [time, setTime] = useState(() => hhmm(nowOn(day)));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Boissons
  const all = useMemo(() => [...DRINKS, ...custom.map((c) => ({ ...c, custom: true }))], [custom]);
  const [drinkId, setDrinkId] = useState(null);
  const drink = all.find((d) => d.id === drinkId);
  const [ml, setMl] = useState(250);
  const [creating, setCreating] = useState(false);

  // Caféine
  const [cafMode, setCafMode] = useState('pill');
  const [pills, setPills] = useState(1);
  const [pillMg, setPillMg] = useState(prefs.caffeinePillMg);
  const [freeMg, setFreeMg] = useState(100);
  const [freeName, setFreeName] = useState('');

  // Réglages
  const [showPrefs, setShowPrefs] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const detailRef = useRef(null);
  useEffect(() => {
    if (drinkId) detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [drinkId]);

  const pick = (d) => {
    setCreating(false);
    setDrinkId(d.id);
    setMl(d.custom ? d.defaultMl || 250 : sizeMl(d.sizes[0][1], prefs));
  };

  const at = () => {
    const [h, m] = (time || '12:00').split(':').map(Number);
    const d = new Date(day);
    d.setHours(h || 0, m || 0, 0, 0);
    return d;
  };

  const submit = async (entry, extra) => {
    setBusy(true);
    setError('');
    try {
      if (extra) await extra();
      await onAdd(entry);
      onClose();
    } catch (e) {
      setError(e.message || "L'ajout a échoué. Réessaie.");
      setBusy(false);
    }
  };

  const mlNum = Number(ml) || 0;
  const values = drink ? drinkValues(drink, mlNum) : null;
  const pillTotal = (Number(pills) || 0) * (Number(pillMg) || 0);

  const addDrink = () => submit(drinkEntry({
    name: drink.name, emoji: drink.emoji, drinkId: drink.id, ml: mlNum, values, eatenAt: at()
  }));
  const addPill = () => submit(
    drinkEntry({
      name: Number(pills) > 1 ? `${pills} pilules de caféine` : 'Pilule de caféine', emoji: '💊', drinkId: 'caffeine-pill',
      ml: 0, pills: Number(pills), values: { caffeine_mg: pillTotal, water_ml: 0 }, eatenAt: at()
    }),
    Number(pillMg) !== prefs.caffeinePillMg ? () => onSavePrefs({ caffeinePillMg: Number(pillMg) }) : null
  );
  const addFree = () => submit(drinkEntry({
    name: freeName.trim() || 'Caféine', emoji: '⚡', drinkId: 'caffeine', ml: 0,
    values: { caffeine_mg: Number(freeMg) || 0, water_ml: 0 }, eatenAt: at()
  }));

  return (
    <div className="sheet-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Ajouter une boisson">
        <div className="between">
          <h2>Ajouter</h2>
          <button className="icon-btn" aria-label="Fermer" onClick={onClose}><IconX /></button>
        </div>

        <div className="seg-light" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <button className={tab === 'drinks' ? 'on' : ''} onClick={() => setTab('drinks')}>Boisson</button>
          <button className={tab === 'caffeine' ? 'on' : ''} onClick={() => setTab('caffeine')}>Caféine</button>
        </div>

        {tab === 'drinks' && (
          <>
            <div className="drink-grid">
              {all.map((d) => (
                <button key={d.id} className={d.id === drinkId && !creating ? 'drink-tile on' : 'drink-tile'} onClick={() => pick(d)}>
                  <span aria-hidden="true">{d.emoji || '🥤'}</span>{d.name}
                </button>
              ))}
              <button className={creating ? 'drink-tile new on' : 'drink-tile new'} onClick={() => { setCreating(true); setDrinkId(null); }}>
                <IconPlus width={20} height={20} />Autre
              </button>
            </div>

            {creating && (
              <CustomDrinkForm onCancel={() => setCreating(false)}
                onSave={async (c) => { await onSaveCustom([...custom, c]); setCreating(false); setDrinkId(c.id); setMl(c.defaultMl); }} />
            )}

            {drink && !creating && (
              <div className="drink-detail" ref={detailRef}>
                <div className="chips">
                  {(drink.custom ? [['Habituel', drink.defaultMl]] : drink.sizes).map(([label, s]) => {
                    const v = sizeMl(s, prefs);
                    return (
                      <button key={label} className={v === mlNum ? 'chip size on' : 'chip size'} onClick={() => setMl(v)}>
                        {label} <small>{volumeLabel(v)}</small>
                      </button>
                    );
                  })}
                </div>
                <Stepper value={ml} onChange={setMl} step={mlNum <= 100 ? 10 : 50} unit="mL" label="Quantité en mL" />
                <p className="preview">{previewParts(values).join(' · ') || 'Rien à compter'}</p>
                {drink.custom && (
                  <button className="link danger left" onClick={async () => { await onSaveCustom(custom.filter((c) => c.id !== drink.id)); setDrinkId(null); }}>
                    Retirer « {drink.name} » de mes boissons
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {tab === 'caffeine' && (
          <div className="stack">
            <div className="seg-light small-seg" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <button className={cafMode === 'pill' ? 'on' : ''} onClick={() => setCafMode('pill')}>Pilule / comprimé</button>
              <button className={cafMode === 'free' ? 'on' : ''} onClick={() => setCafMode('free')}>Dose libre</button>
            </div>
            {cafMode === 'pill' ? (
              <>
                <div className="field-row"><span>Nombre</span><Stepper value={pills} onChange={setPills} step={1} min={1} unit="×" label="Nombre de pilules" /></div>
                <div className="field-row"><span>Caféine par pilule</span><Stepper value={pillMg} onChange={setPillMg} step={25} unit="mg" label="Caféine par pilule en mg" /></div>
                <p className="preview">💊 {fmt(pillTotal)} mg de caféine</p>
              </>
            ) : (
              <>
                <label className="field">
                  <span className="label">Source (facultatif)</span>
                  <input value={freeName} onChange={(e) => setFreeName(e.target.value)} placeholder="Gomme, pré-entraînement, gel…" />
                </label>
                <div className="field-row"><span>Caféine</span><Stepper value={freeMg} onChange={setFreeMg} step={25} unit="mg" label="Caféine en mg" /></div>
              </>
            )}
          </div>
        )}

        <label className="field-row">
          <span>Heure</span>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>

        {error && <p className="error">{error}</p>}

        <div className="sheet-foot">
        {tab === 'drinks' && (
          <button className="btn accent" disabled={busy || !drink || creating || mlNum <= 0} onClick={addDrink}>
            {drink && !creating ? `Ajouter ${drink.name.toLowerCase()} · ${volumeLabel(mlNum)}` : 'Choisis une boisson'}
          </button>
        )}
        {tab === 'caffeine' && cafMode === 'pill' && (
          <button className="btn accent" disabled={busy || pillTotal <= 0} onClick={addPill}>Ajouter {fmt(pillTotal)} mg de caféine</button>
        )}
        {tab === 'caffeine' && cafMode === 'free' && (
          <button className="btn accent" disabled={busy || !(Number(freeMg) > 0)} onClick={addFree}>Ajouter {fmt(freeMg)} mg de caféine</button>
        )}
        </div>

        <button className="link center" onClick={() => setShowPrefs((v) => !v)} aria-expanded={showPrefs}>
          {showPrefs ? 'Masquer mes réglages' : 'Objectif d\'eau, taille du verre, limite de caféine'}
        </button>
        {showPrefs && <DrinkPrefs prefs={prefs} onSave={onSavePrefs} />}
      </div>
    </div>
  );
}

function CustomDrinkForm({ onSave, onCancel }) {
  const [f, setF] = useState({ name: '', defaultMl: 250, kcal: 0, sugar: 0, caffeine_mg: 0 });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }));
  const save = async () => {
    setBusy(true);
    const n = (k) => Number(f[k]) || 0;
    try {
      await onSave({
        id: `custom-${Date.now().toString(36)}`, name: f.name.trim(), emoji: '🥤', water: 0.9, defaultMl: n('defaultMl') || 250,
        per100: { kcal: n('kcal'), carbs: n('sugar'), sugar: n('sugar'), caffeine_mg: n('caffeine_mg') }
      });
    } finally {
      setBusy(false);
    }
  };
  const num = (k, label, unit) => (
    <label className="extra-row"><span className="grow">{label}</span>
      <input type="number" inputMode="decimal" value={f[k]} onChange={set(k)} /><span className="unit">{unit}</span></label>
  );
  return (
    <div className="drink-detail stack">
      <label className="field">
        <span className="label">Nom de la boisson</span>
        <input value={f.name} onChange={set('name')} placeholder="Kombucha, thé glacé…" autoFocus />
      </label>
      <span className="muted small">Pour 100 mL (regarde l'étiquette) :</span>
      {num('kcal', 'Calories', 'kcal')}
      {num('sugar', 'Sucres', 'g')}
      {num('caffeine_mg', 'Caféine', 'mg')}
      {num('defaultMl', 'Quantité habituelle', 'mL')}
      <div className="row">
        <button className="btn ghost small-btn grow1" onClick={onCancel}>Annuler</button>
        <button className="btn dark small-btn grow1" disabled={busy || !f.name.trim()} onClick={save}>Enregistrer</button>
      </div>
    </div>
  );
}

function DrinkPrefs({ prefs, onSave }) {
  const [p, setP] = useState(prefs);
  const [saved, setSaved] = useState(false);
  const set = (k) => (v) => { setSaved(false); setP((x) => ({ ...x, [k]: v })); };
  const save = async () => {
    await onSave({ goalWaterMl: Number(p.goalWaterMl) || 2000, glassMl: Number(p.glassMl) || 250, caffeineMaxMg: Number(p.caffeineMaxMg) || 400 });
    setSaved(true);
  };
  return (
    <div className="drink-detail stack">
      <div className="field-row"><span>Objectif d'eau</span><Stepper value={p.goalWaterMl} onChange={set('goalWaterMl')} step={250} unit="mL" label="Objectif d'eau en mL" /></div>
      <div className="field-row"><span>Mon verre</span><Stepper value={p.glassMl} onChange={set('glassMl')} step={50} unit="mL" label="Taille du verre en mL" /></div>
      <div className="field-row"><span>Caféine max.</span><Stepper value={p.caffeineMaxMg} onChange={set('caffeineMaxMg')} step={50} unit="mg" label="Limite de caféine en mg" /></div>
      <p className="muted small">Repères : environ 2 L d'eau par jour (plus s'il fait chaud ou si tu fais du sport), et 400 mg de caféine au plus pour un adulte.</p>
      <button className="btn dark small-btn" onClick={save}>{saved ? 'Enregistré ✓' : 'Enregistrer'}</button>
    </div>
  );
}
