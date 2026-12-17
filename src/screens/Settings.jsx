import { useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase.js';
import { fmt, goalsOf } from '../util.js';
import { IconBack, IconSpark } from '../icons.jsx';
import AiKeys from './AiKeys.jsx';
import { keysOf } from '../ai/keys.js';
import GoalsEditor, { MACROS } from './GoalsEditor.jsx';
import HealthShortcut from './HealthShortcut.jsx';

// D'où viennent les objectifs affichés : IA, saisie manuelle ou valeurs par défaut.
function goalsOrigin(profile) {
  const when = profile.goalsUpdatedAt ? new Date(profile.goalsUpdatedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '';
  if (profile.goalsSource === 'ai') return ['Calculés par l\'IA', when && `le ${when}`, profile.goalsSummary].filter(Boolean).join(' · ');
  if (profile.goalsSource === 'manual') return ['Entrés à la main', when && `le ${when}`].filter(Boolean).join(' · ');
  return 'Valeurs par défaut, pas encore personnalisées';
}

export default function Settings({ user, profile, updateProfile, refreshExport, onAiGoals, onBack }) {
  const [editGoals, setEditGoals] = useState(false);

  const goals = goalsOf(profile);
  const usedAi = profile.goalsSource === 'ai';
  const keyCount = keysOf(profile).length;

  const saveManual = async (patch) => {
    await updateProfile({ ...patch, goalsSource: 'manual', goalsUpdatedAt: new Date().toISOString() });
    setEditGoals(false);
  };

  const initial = (user.displayName || user.email || '?').charAt(0).toUpperCase();

  return (
    <div className="page">
      <header className="bar-head">
        <button className="icon-btn" aria-label="Retour" onClick={onBack}><IconBack /></button>
        <h1>Réglages</h1>
      </header>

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
            <b>Clés IA</b>
            <span className="small muted">Analysent tes repas, calculent tes objectifs et proposent des recettes</span>
          </div>
          <span className={keyCount ? 'pill ok-pill' : 'pill warn-pill'}>{keyCount ? `✓ ${keyCount} clé${keyCount > 1 ? 's' : ''}` : 'À configurer'}</span>
        </div>
        {!keyCount && <p className="small">Sans clé, Foatch ne peut pas analyser tes photos de repas ni calculer tes objectifs. Google Gemini est gratuit. Tu peux ajouter des clés de plusieurs services : si l'une n'a plus de crédit, la suivante prend le relais.</p>}
        <AiKeys profile={profile} updateProfile={updateProfile} />
      </div>

      <h3 className="section">App Santé iPhone</h3>
      <HealthShortcut user={user} profile={profile} updateProfile={updateProfile} refreshExport={refreshExport} />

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
