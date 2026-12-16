import { useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase.js';
import { testKey } from '../gemini.js';
import { exportUrl, rotateExportToken, DEFAULT_MODEL } from '../data.js';
import { timeLabel, DEFAULT_GOALS } from '../util.js';
import { IconSpark } from '../icons.jsx';

const MACRO_FIELDS = [
  { key: 'goalProtein', label: 'Protéines', color: 'var(--c-protein)', fallback: DEFAULT_GOALS.protein },
  { key: 'goalCarbs', label: 'Glucides', color: 'var(--c-carbs)', fallback: DEFAULT_GOALS.carbs },
  { key: 'goalFat', label: 'Lipides', color: 'var(--c-fat)', fallback: DEFAULT_GOALS.fat }
];

const GUIDE_URL = 'https://github.com/Mart123Z/Foatch/blob/main/docs/raccourci-sante.md';

export default function Settings({ user, profile, updateProfile, refreshExport, onAiGoals }) {
  const [key, setKey] = useState(profile.geminiKey || '');
  const [model, setModel] = useState(profile.model || DEFAULT_MODEL);
  const [goal, setGoal] = useState(profile.goalKcal || DEFAULT_GOALS.kcal);
  const [macroGoals, setMacroGoals] = useState({
    goalProtein: profile.goalProtein || DEFAULT_GOALS.protein,
    goalCarbs: profile.goalCarbs || DEFAULT_GOALS.carbs,
    goalFat: profile.goalFat || DEFAULT_GOALS.fat
  });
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
      <div className="ai-card">
        <div className="row">
          <div className="ai-icon"><IconSpark /></div>
          <div className="stack">
            <b>Fixer mes objectifs avec l'IA</b>
            <span className="small">Quelques infos et ton but, l'IA calcule le reste.</span>
          </div>
        </div>
        <button className="btn accent" onClick={onAiGoals}>Commencer</button>
      </div>
      <div className="card goals">
        <div className="between">
          <label htmlFor="goal">Calories par jour</label>
          <div className="row">
            <input id="goal" type="number" inputMode="numeric" className="num" value={goal} onChange={(e) => setGoal(e.target.value)}
              onBlur={() => updateProfile({ goalKcal: Number(goal) || DEFAULT_GOALS.kcal })} />
            <span className="unit-col">kcal</span>
          </div>
        </div>
        {MACRO_FIELDS.map((f) => (
          <div className="between" key={f.key}>
            <label htmlFor={f.key} className="row"><i className="dot" style={{ background: f.color }} />{f.label}</label>
            <div className="row">
              <input id={f.key} type="number" inputMode="numeric" className="num" value={macroGoals[f.key]}
                onChange={(e) => setMacroGoals((g) => ({ ...g, [f.key]: e.target.value }))}
                onBlur={() => updateProfile({ [f.key]: Number(macroGoals[f.key]) || f.fallback })} />
              <span className="unit-col">g</span>
            </div>
          </div>
        ))}
        <p className="small muted">
          Tu peux toujours modifier les valeurs à la main. Tes macros font environ {Math.round((Number(macroGoals.goalProtein) || 0) * 4 + (Number(macroGoals.goalCarbs) || 0) * 4 + (Number(macroGoals.goalFat) || 0) * 9).toLocaleString('fr-FR')} kcal
          (4 kcal par gramme de protéines ou de glucides, 9 par gramme de lipides).
        </p>
      </div>
    </div>
  );
}
