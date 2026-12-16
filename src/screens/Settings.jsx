import { useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase.js';
import { exportUrl, rotateExportToken, DEFAULT_MODEL } from '../data.js';
import { fmt, goalsOf, timeLabel } from '../util.js';
import { IconSpark } from '../icons.jsx';
import GeminiKey from './GeminiKey.jsx';
import GoalsEditor, { MACROS } from './GoalsEditor.jsx';

const GUIDE_URL = 'https://github.com/Mart123Z/Foatch/blob/main/docs/raccourci-sante.md';

// D'où viennent les objectifs affichés : IA, saisie manuelle ou valeurs par défaut.
function goalsOrigin(profile) {
  const when = profile.goalsUpdatedAt ? new Date(profile.goalsUpdatedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '';
  if (profile.goalsSource === 'ai') return ['Calculés par l\'IA', when && `le ${when}`, profile.goalsSummary].filter(Boolean).join(' · ');
  if (profile.goalsSource === 'manual') return ['Entrés à la main', when && `le ${when}`].filter(Boolean).join(' · ');
  return 'Valeurs par défaut, pas encore personnalisées';
}

export default function Settings({ user, profile, updateProfile, refreshExport, onAiGoals }) {
  const [editGoals, setEditGoals] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [model, setModel] = useState(profile.model || DEFAULT_MODEL);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [copied, setCopied] = useState(false);

  const goals = goalsOf(profile);
  const usedAi = profile.goalsSource === 'ai';
  const hasKey = Boolean(profile.geminiKey);

  const saveManual = async (patch) => {
    await updateProfile({ ...patch, goalsSource: 'manual', goalsUpdatedAt: new Date().toISOString() });
    setEditGoals(false);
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

      <h3 className="section">Mes objectifs</h3>
      <section className="summary goals-card">
        <div className="between">
          <span className="summary-label">Objectif par jour</span>
          <span className={usedAi ? 'origin ai' : 'origin'}>{usedAi && <IconSpark />}{usedAi ? 'IA' : profile.goalsSource === 'manual' ? 'Manuel' : 'Par défaut'}</span>
        </div>
        <span className="summary-kcal">{fmt(goals.kcal)} <small>kcal</small></span>
        <div className="macros">
          {MACROS.map((m) => (
            <div key={m.key}>
              <span><i className="dot" style={{ background: m.color }} />{m.label}</span>
              <b>{fmt(goals[m.key])} <small>g</small></b>
            </div>
          ))}
        </div>
        <span className="summary-label small">{goalsOrigin(profile)}</span>
        {!usedAi && (
          <p className="goals-pitch">Pas sûr de tes chiffres ? Donne ton poids, ta taille, ton activité et ton but : l'IA calcule tes calories et tes macros, et t'explique pourquoi.</p>
        )}
        <button className="btn accent" onClick={onAiGoals}><IconSpark />{usedAi ? 'Recalculer avec l\'IA' : 'Fixer mes objectifs avec l\'IA'}</button>
        {!editGoals && <button className="link on-dark" onClick={() => setEditGoals(true)}>Modifier à la main</button>}
      </section>
      {editGoals && <GoalsEditor profile={profile} onSave={saveManual} onCancel={() => setEditGoals(false)} />}

      <h3 className="section">Intelligence artificielle</h3>
      <div className="card stack">
        <div className="between">
          <div className="stack tight">
            <b>Google Gemini</b>
            <span className="small muted">Analyse tes repas et calcule tes objectifs</span>
          </div>
          <span className={hasKey ? 'pill ok-pill' : 'pill warn-pill'}>{hasKey ? '✓ Connectée' : 'À configurer'}</span>
        </div>
        {!hasKey && <p className="small">Sans clé, Foatch ne peut pas analyser tes photos de repas ni calculer tes objectifs. La clé est gratuite.</p>}
        {(!hasKey || showKey) && <GeminiKey profile={profile} updateProfile={updateProfile} intro={!hasKey} />}
        {hasKey && (
          <div className="row links-row">
            {!showKey && <button className="link" onClick={() => setShowKey(true)}>Changer de clé</button>}
            <button className="link" onClick={() => setShowAdvanced(!showAdvanced)}>{showAdvanced ? 'Masquer les options' : 'Options avancées'}</button>
          </div>
        )}
        {hasKey && showAdvanced && (
          <div className="row">
            <input aria-label="Modèle Gemini" className="grow" value={model} onChange={(e) => setModel(e.target.value)} />
            <button className="btn ghost small-btn" onClick={() => updateProfile({ model: model.trim() || DEFAULT_MODEL })}>OK</button>
          </div>
        )}
      </div>

      <h3 className="section">App Santé iPhone</h3>
      <div className="card stack">
        <p className="small">Le raccourci lit tes repas des 2 derniers jours (fichier JSON) et les ajoute dans Santé. Programme-le 1 à 3 fois par jour.</p>
        <a className="btn ghost" href={GUIDE_URL} target="_blank" rel="noreferrer">Guide pour créer le raccourci</a>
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

      <h3 className="section">Compte</h3>
      <div className="card account">
        <div className="avatar" aria-hidden="true">{initial}</div>
        <div className="grow">
          <b>{user.displayName || 'Mon compte'}</b>
          <span className="muted small">{user.email}</span>
        </div>
        <button className="link danger" onClick={() => signOut(auth)}>Déconnexion</button>
      </div>
    </div>
  );
}
