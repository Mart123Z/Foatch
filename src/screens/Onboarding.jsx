import { useState } from 'react';
import { fmt, DEFAULT_GOALS } from '../util.js';
import { IconBack, IconNext, IconSpark } from '../icons.jsx';
import AiGoals from './AiGoals.jsx';
import PepinSays from '../pepin/PepinSays.jsx';
import GoalsEditor from './GoalsEditor.jsx';

// Assistant du premier lancement : l'utilisateur fixe ses objectifs avec l'IA ou à la main.
export default function Onboarding({ user, profile, updateProfile }) {
  const [step, setStep] = useState('choose');
  const done = (patch = {}) => updateProfile({ ...patch, onboarded: true });
  const firstName = (user.displayName || '').trim().split(/\s+/)[0];

  if (step === 'ai') {
    return (
      <AiGoals profile={profile} updateProfile={updateProfile} title="Tes objectifs avec Pépin"
        onClose={() => setStep('choose')} onApplied={() => {}} applyPatch={{ onboarded: true }} />
    );
  }

  if (step === 'manual') {
    return (
      <div className="page">
        <header className="bar-head">
          <button className="icon-btn" aria-label="Retour" onClick={() => setStep('choose')}><IconBack /></button>
          <h1>Tes objectifs</h1>
        </header>
        <p className="small" style={{ margin: 0, color: 'var(--ink2)' }}>Entre les valeurs que tu vises chaque jour. Tu pourras les changer à tout moment dans Réglages.</p>
        <GoalsEditor profile={profile} saveLabel="C'est parti"
          onSave={(patch) => done({ ...patch, goalsSource: 'manual', goalsUpdatedAt: new Date().toISOString() })} />
        <button className="link center" onClick={() => setStep('ai')}>Finalement, laisser Pépin calculer</button>
      </div>
    );
  }

  return (
    <div className="page onboarding">
      <PepinSays className="pepin-hello" layout="column" size={190} anim="coucou"
        text={`Salut${firstName ? ` ${firstName}` : ''} ! Moi c'est Pépin, l'IA de Foatch. Je regarde tes assiettes, je veille sur tes limites et je cuisine avec toi. On commence par tes objectifs du jour ?`} />
      <h1 className="sr-only">{firstName ? `Bienvenue, ${firstName} !` : 'Bienvenue sur Foatch !'}</h1>

      <button className="choice recommended" onClick={() => setStep('ai')}>
        <span className="choice-icon"><IconSpark /></span>
        <span className="choice-text">
          <span className="choice-tag">Recommandé</span>
          <b>Pépin calcule pour moi</b>
          <span>Ton poids, ta taille, ton activité et ton but, à l'écrit ou à la voix. Pépin propose tes objectifs et t'explique pourquoi.</span>
        </span>
        <IconNext />
      </button>

      <button className="choice" onClick={() => setStep('manual')}>
        <span className="choice-icon plain">123</span>
        <span className="choice-text">
          <b>Je les entre moi-même</b>
          <span>Tu connais déjà tes chiffres.</span>
        </span>
        <IconNext />
      </button>

      <button className="link center" onClick={() => done()}>
        Plus tard (objectif par défaut : {fmt(DEFAULT_GOALS.kcal)} kcal)
      </button>
    </div>
  );
}
