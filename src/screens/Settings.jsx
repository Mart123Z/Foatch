import { useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase.js';
import { testKey } from '../gemini.js';
import { exportUrl, rotateExportToken, DEFAULT_MODEL } from '../data.js';
import { timeLabel } from '../util.js';

const GUIDE_URL = 'https://github.com/Mart123Z/Foatch/blob/main/docs/raccourci-sante.md';

export default function Settings({ user, profile, updateProfile, refreshExport }) {
  const [key, setKey] = useState(profile.geminiKey || '');
  const [model, setModel] = useState(profile.model || DEFAULT_MODEL);
  const [goal, setGoal] = useState(profile.goalKcal || 2200);
  const [keyStatus, setKeyStatus] = useState(profile.geminiKey ? 'saved' : '');
  const [keyError, setKeyError] = useState('');
  const [copied, setCopied] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const saveKey = async () => {
    setKeyError(''); setKeyStatus('testing');
    try {
      await testKey(key.trim());
      await updateProfile({ geminiKey: key.trim() });
      setKeyStatus('saved');
    } catch (e) {
      setKeyStatus(''); setKeyError(e.message);
    }
  };

  const copyUrl = async () => {
    await refreshExport();
    try {
      await navigator.clipboard.writeText(exportUrl(profile.exportToken));
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copie ce lien :', exportUrl(profile.exportToken));
    }
  };

  const rotate = async () => {
    if (!window.confirm("Créer un nouveau lien ? L'ancien ne marchera plus, il faudra mettre à jour le raccourci.")) return;
    const token = await rotateExportToken(user.uid, profile.exportToken);
    await updateProfile({ exportToken: token });
  };

  const initial = (user.displayName || user.email || '?').charAt(0).toUpperCase();

  return (
    <div className="page">
      <h1>Réglages</h1>

      <div className="card account">
        <div className="avatar" aria-hidden="true">{initial}</div>
        <div className="grow">
          <b>{user.displayName || 'Mon compte'}</b>
          <span className="muted small">{user.email}</span>
        </div>
        <button className="link danger" onClick={() => signOut(auth)}>Déconnexion</button>
      </div>

      <h3 className="section">Intelligence artificielle</h3>
      <div className="card stack">
        <div className="between"><b>Fournisseur</b><span>Google Gemini (gratuit)</span></div>
        <label htmlFor="key" className="small">Ta clé d'API Gemini</label>
        <div className="row">
          <input id="key" type="password" className="grow" value={key} autoComplete="off"
            onChange={(e) => { setKey(e.target.value); setKeyStatus(''); }} placeholder="AIza…" />
          <button className="btn dark small-btn" onClick={saveKey} disabled={!key.trim() || keyStatus === 'testing'}>
            {keyStatus === 'testing' ? '…' : 'Enregistrer'}
          </button>
        </div>
        {keyStatus === 'saved' && <span className="ok">✓ Clé valide, enregistrée sur ton compte</span>}
        {keyError && <span className="error">{keyError}</span>}
        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Obtenir une clé gratuite sur Google AI Studio</a>
        <button className="link left" onClick={() => setShowAdvanced(!showAdvanced)}>{showAdvanced ? 'Masquer' : 'Options avancées'}</button>
        {showAdvanced && (
          <div className="row">
            <input aria-label="Modèle Gemini" className="grow" value={model} onChange={(e) => setModel(e.target.value)} />
            <button className="btn ghost small-btn" onClick={() => updateProfile({ model: model.trim() || DEFAULT_MODEL })}>OK</button>
          </div>
        )}
      </div>

      <h3 className="section">App Santé iPhone</h3>
      <div className="card stack">
        <p className="small">Le raccourci lit tes repas des 2 derniers jours (fichier JSON) et les ajoute dans Santé. Programme-le 1 à 3 fois par jour.</p>
        <a className="btn accent" href={GUIDE_URL} target="_blank" rel="noreferrer">Guide pour créer le raccourci</a>
        <div className="between">
          <span>Lien privé du JSON</span>
          <button className="btn ghost small-btn" onClick={copyUrl}>{copied ? 'Copié ✓' : 'Copier'}</button>
        </div>
        <div className="between">
          <span>Dernière mise à jour</span>
          <span className="muted">{profile.lastExport ? timeLabel(new Date(profile.lastExport)) : 'à chaque repas'}</span>
        </div>
        <button className="link left" onClick={rotate}>Créer un nouveau lien privé</button>
      </div>

      <h3 className="section">Objectifs</h3>
      <div className="card between">
        <label htmlFor="goal">Calories par jour</label>
        <div className="row">
          <input id="goal" type="number" inputMode="numeric" className="num" value={goal} onChange={(e) => setGoal(e.target.value)}
            onBlur={() => updateProfile({ goalKcal: Number(goal) || 2200 })} />
          <span>kcal</span>
        </div>
      </div>
    </div>
  );
}
