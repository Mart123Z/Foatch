import { useState } from 'react';
import { PROVIDERS, byId, canSee, detect, explain, identify, listModels, shortModel } from '../ai/providers.js';
import { keysOf, keysPatch, newKeyId } from '../ai/keys.js';

// Modèles déjà chargés pour chaque clé (le temps de la session, pour ne pas les redemander).
const modelCache = new Map();

/* Gestion des clés IA : plusieurs clés, de services différents, dans l'ordre de priorité.
   compact : seulement le formulaire d'ajout et le guide (écran des objectifs IA). */
export default function AiKeys({ profile, updateProfile, compact = false }) {
  const keys = keysOf(profile);
  const [value, setValue] = useState('');
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [showGuide, setShowGuide] = useState(!keys.length);

  const save = (next) => updateProfile(keysPatch(next));

  const cands = detect(value);
  const detectLine = !value.trim() ? '' : cands.length
    ? `Service détecté : ${cands.map((p) => p.name).join(' ou ')}`
    : value.trim().length < 20 ? '…' : 'Service non reconnu. Vérifie que tu as copié toute la clé.';

  const add = async (e) => {
    e.preventDefault();
    const key = value.trim();
    if (!key) return;
    if (keys.some((k) => k.key === key)) { setStatus({ kind: 'error', text: 'Cette clé est déjà enregistrée.' }); return; }
    setBusy(true); setStatus({ kind: '', text: 'Vérification de la clé…' });
    try {
      const { provider, models } = await identify(key);
      const k = { id: newKeyId(), p: provider.id, key, model: models[0].id };
      modelCache.set(k.id, models);
      await save([...keys, k]);
      setValue('');
      setShowGuide(false);
      setStatus({ kind: 'ok', text: `✓ Clé ${provider.name} ajoutée${keys.length ? ' en relais' : ''}.` });
    } catch (err) {
      setStatus({ kind: 'error', text: `${explain(err, detect(key)[0])}.` });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack key-box">
      {!compact && keys.length > 0 && (
        <>
          <p className="small muted">Foatch utilise la première clé. Si elle n'a plus de crédit ou atteint sa limite, la suivante prend le relais toute seule.</p>
          <div className="stack tight">
            {keys.map((k, i) => (
              <KeyCard key={k.id} k={k} index={i}
                onFirst={() => save([k, ...keys.filter((x) => x.id !== k.id)])}
                onModel={(model) => save(keys.map((x) => (x.id === k.id ? { ...x, model } : x)))}
                onDelete={() => save(keys.filter((x) => x.id !== k.id))} />
            ))}
          </div>
        </>
      )}

      <form className="stack tight" onSubmit={add}>
        <label htmlFor="ai-key" className="label">{keys.length ? 'Ajouter une autre clé' : "Clé d'API"}</label>
        <div className="row">
          <input id="ai-key" type="password" className="grow" value={value} autoComplete="off" spellCheck={false}
            onChange={(e) => { setValue(e.target.value); setStatus({ kind: '', text: '' }); }} placeholder="Colle ta clé ici" />
          <button type="submit" className="btn dark small-btn" disabled={!value.trim() || busy}>{busy ? '…' : 'Ajouter'}</button>
        </div>
        {status.text
          ? <span className={status.kind || 'small muted'}>{status.text}</span>
          : detectLine && <span className="small muted">{detectLine}</span>}
      </form>

      <button className="link" onClick={() => setShowGuide(!showGuide)}>{showGuide ? 'Masquer le guide' : 'Où trouver une clé ?'}</button>
      {showGuide && <Guide />}
    </div>
  );
}

function KeyCard({ k, index, onFirst, onModel, onDelete }) {
  const p = byId(k.p);
  const [models, setModels] = useState(modelCache.get(k.id) || null);
  const [picking, setPicking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [sure, setSure] = useState(false);
  const sees = canSee(p, k.model);

  const pick = async () => {
    setPicking(true); setErr('');
    if (models) return;
    setLoading(true);
    try {
      const list = await listModels(p, k.key);
      modelCache.set(k.id, list); setModels(list);
    } catch (e) {
      setErr(`${explain(e, p)}.`); setPicking(false);
    } finally {
      setLoading(false);
    }
  };

  const del = () => {
    if (!sure) { setSure(true); setTimeout(() => setSure(false), 3000); return; }
    onDelete();
  };

  const list = models && (models.some((m) => m.id === k.model) ? models : [{ id: k.model }, ...models]);

  return (
    <div className={index === 0 ? 'kcard first' : 'kcard'}>
      <div className="row">
        <span className="klogo" style={{ background: p.color }} aria-hidden="true">{p.short}</span>
        <div className="stack tight grow">
          <b>{p.name}</b>
          <span className="small muted">{k.key.slice(0, 6)}…{k.key.slice(-4)} · {p.free ? 'Gratuit' : 'Payant'}</span>
        </div>
        <span className={index === 0 ? 'pill ok-pill' : 'pill'}>{index === 0 ? 'Principale' : `Relais ${index}`}</span>
      </div>
      <div className="small">
        Modèle : <b>{shortModel(k.model)}</b>
        <span className="muted">{sees === false ? ' · texte seulement, pas les photos' : sees ? ' · lit les photos' : ''}</span>
      </div>
      {picking && list && (
        <select aria-label={`Modèle ${p.name}`} value={k.model} onChange={(e) => { onModel(e.target.value); setPicking(false); }}>
          {list.slice(0, 200).map((m, i) => (
            <option key={m.id} value={m.id}>
              {shortModel(m.id)}{canSee(p, m.id, m) === true ? ' 📷' : ''}{i === 0 && m.id === models[0]?.id ? ' (conseillé)' : ''}
            </option>
          ))}
        </select>
      )}
      {err && <span className="error">{err}</span>}
      <div className="row links-row">
        {!picking && <button className="link" onClick={pick} disabled={loading}>{loading ? 'Chargement…' : 'Changer de modèle'}</button>}
        {index > 0 && <button className="link" onClick={onFirst}>En premier</button>}
        <button className="link danger" onClick={del}>{sure ? 'Confirmer ?' : 'Supprimer'}</button>
      </div>
    </div>
  );
}

function Guide() {
  const group = (free) => PROVIDERS.filter((p) => p.free === free).map((p) => (
    <details key={p.id} className="guide-p">
      <summary>
        <span className="klogo" style={{ background: p.color }} aria-hidden="true">{p.short}</span>
        <span className="stack tight grow">
          <b>{p.name}</b>
          <span className="small muted">{p.best || (p.free ? 'Gratuit' : 'Payant')}</span>
        </span>
      </summary>
      <ol className="key-steps">{p.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <a className="link" href={p.url} target="_blank" rel="noreferrer">Ouvrir {p.where} ↗</a>
      <p className="small muted">{p.limits}</p>
    </details>
  ));
  return (
    <div className="stack tight">
      <span className="label">Gratuits</span>
      {group(true)}
      <span className="label">Payants</span>
      {group(false)}
    </div>
  );
}
