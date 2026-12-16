import { useEffect, useState } from 'react';
import {
  isStandalone, getPlatform, getIosBrowser, hasInstallPrompt, promptInstall, onInstallChange
} from './install.js';
import { IconLogo, IconX } from './icons.jsx';

// Pop-up proposé au lancement quand Foatch est ouvert dans le navigateur
// (et pas depuis l'écran d'accueil). Instructions différentes sur iPhone et Android.

const NEVER_KEY = 'foatch-install-never';
const LATER_KEY = 'foatch-install-later'; // valable jusqu'à la fermeture de l'onglet

function shouldShow() {
  if (isStandalone() || !getPlatform()) return false;
  try {
    if (localStorage.getItem(NEVER_KEY) || sessionStorage.getItem(LATER_KEY)) return false;
  } catch { /* stockage bloqué : on affiche quand même */ }
  return true;
}

export default function InstallPrompt() {
  const [open, setOpen] = useState(shouldShow);
  const [canPrompt, setCanPrompt] = useState(hasInstallPrompt);
  const platform = getPlatform();

  useEffect(() => onInstallChange(() => {
    setCanPrompt(hasInstallPrompt());
    if (isStandalone()) setOpen(false);
  }), []);

  if (!open) return null;

  const later = () => {
    try { sessionStorage.setItem(LATER_KEY, '1'); } catch { /* rien */ }
    setOpen(false);
  };
  const never = () => {
    try { localStorage.setItem(NEVER_KEY, '1'); } catch { /* rien */ }
    setOpen(false);
  };
  const install = async () => {
    const outcome = await promptInstall();
    if (outcome === 'accepted') setOpen(false);
  };

  return (
    <div className="install-backdrop" onClick={later}>
      <div className="install-sheet" role="dialog" aria-modal="true" aria-labelledby="install-title"
        onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn install-close" aria-label="Fermer" onClick={later}><IconX /></button>
        <div className="install-head">
          <div className="install-logo"><IconLogo /></div>
          <div className="stack">
            <h2 id="install-title">Installe Foatch</h2>
            <p className="muted small">
              Ajoute l'app à ton écran d'accueil : elle s'ouvre en plein écran, comme une vraie app, et reste connectée.
            </p>
          </div>
        </div>

        {platform === 'ios' ? <IosSteps /> : <AndroidSteps canPrompt={canPrompt} />}

        <div className="stack install-actions">
          {platform === 'android' && canPrompt && (
            <button className="btn dark" onClick={install}>Installer l'app</button>
          )}
          <button className="btn ghost" onClick={later}>Plus tard</button>
          <button className="link center" onClick={never}>Ne plus me le proposer</button>
        </div>
      </div>
    </div>
  );
}

function IosSteps() {
  const browser = getIosBrowser();
  if (browser === 'inapp') {
    return (
      <ol className="install-steps">
        <li>Ouvre ce lien dans <b>Safari</b> : touche le menu <b>•••</b> ou <ShareIcon /> de cette app, puis <b>Ouvrir dans Safari</b>.</li>
        <li>Dans Safari, suis les étapes qui s'afficheront pour l'ajouter à l'écran d'accueil.</li>
      </ol>
    );
  }
  return (
    <ol className="install-steps">
      {browser === 'safari' ? (
        <li>Touche le bouton <b>•••</b> en bas de l'écran, puis <b>Partager</b> <ShareIcon /> (sur les anciens iPhone, touche directement <ShareIcon /> dans la barre du bas).</li>
      ) : (
        <li>Touche le bouton <b>Partager</b> <ShareIcon /> dans la barre d'adresse.</li>
      )}
      <li>Fais défiler et choisis <b>Sur l'écran d'accueil</b> <AddIcon />.</li>
      <li>Laisse <b>Ouvrir comme app web</b> activé, puis touche <b>Ajouter</b>.</li>
      <li>Ouvre ensuite Foatch depuis son icône sur l'écran d'accueil.</li>
    </ol>
  );
}

function AndroidSteps({ canPrompt }) {
  if (canPrompt) {
    return (
      <p className="install-note">
        Touche <b>Installer l'app</b> ci-dessous, puis confirme. L'icône Foatch apparaîtra sur ton écran d'accueil.
      </p>
    );
  }
  return (
    <ol className="install-steps">
      <li>Touche le menu <b>⋮</b> du navigateur (en haut à droite dans Chrome, en bas dans Samsung Internet : <b>≡</b>).</li>
      <li>Choisis <b>Installer l'application</b> ou <b>Ajouter à l'écran d'accueil</b>.</li>
      <li>Confirme avec <b>Installer</b>, puis ouvre Foatch depuis son icône.</li>
    </ol>
  );
}

const ShareIcon = () => (
  <svg className="inline-ico" width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-label="Partager">
    <path d="M12 3v12M7.5 7.5L12 3l4.5 4.5" /><path d="M8 10H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2" />
  </svg>
);
const AddIcon = () => (
  <svg className="inline-ico" width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="4" /><path d="M12 8v8M8 12h8" />
  </svg>
);
