import { useState } from 'react';
import { exportUrl, rotateExportToken } from '../data.js';
import { timeLabel } from '../util.js';
import { getPlatform } from '../install.js';

// Raccourci signé (sans lien privé : il le demande à l'installation), servi avec l'app.
// Pour passer à un lien iCloud, il suffit de le mettre ici.
const SHORTCUT_ICLOUD_URL = '';
const SHORTCUT_FILE = 'Foatch Santé.shortcut';
const BASE = import.meta.env.BASE_URL;
const SHORTCUT_URL = SHORTCUT_ICLOUD_URL || `${import.meta.env.BASE_URL}${encodeURI(SHORTCUT_FILE)}`;

// Étapes déjà faites sur cet appareil (lien copié, raccourci téléchargé)
const STORE = 'foatch.healthSetup';
const readDone = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };

const Heart = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" /></svg>
);
const Download = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
);
const Chevron = ({ open }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: open ? 'rotate(90deg)' : 'none', transition: 'transform .2s' }}><path d="M9 18l6-6-6-6" /></svg>
);

export default function HealthShortcut({ user, profile, updateProfile, refreshExport }) {
  const [done, setDone] = useState(readDone);
  const [copied, setCopied] = useState(false);
  const [showAuto, setShowAuto] = useState(false);

  const mark = (key) => setDone((d) => {
    const next = { ...d, [key]: true };
    try { localStorage.setItem(STORE, JSON.stringify(next)); } catch { /* navigation privée */ }
    return next;
  });

  const copyUrl = async () => {
    await refreshExport();
    try {
      await navigator.clipboard.writeText(exportUrl(profile.exportToken));
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copie ce lien :', exportUrl(profile.exportToken));
    }
    mark('copied');
  };

  // Le lien est remis dans le presse-papiers au moment du téléchargement, prêt à être collé.
  const addShortcut = () => {
    navigator.clipboard?.writeText(exportUrl(profile.exportToken)).catch(() => {});
    mark('added');
  };

  const rotate = async () => {
    if (!window.confirm("Créer un nouveau lien ? L'ancien ne marchera plus : il faudra réinstaller le raccourci, ou coller le nouveau lien dans sa première action.")) return;
    const token = await rotateExportToken(user.uid, profile.exportToken);
    await updateProfile({ exportToken: token });
    setDone({});
    try { localStorage.removeItem(STORE); } catch { /* rien */ }
  };

  // Étape en cours : la première pas encore faite (les étapes 3 et 4 ne se détectent pas).
  const current = !done.copied ? 0 : !done.added ? 1 : 2;
  const state = (i) => (i < current ? 'step done' : i === current ? 'step current' : 'step');
  const num = (i) => (i < current ? '✓' : i + 1);

  return (
    <div className="card stack health-card">
      <div className="health-head">
        <div className="health-ico"><Heart /></div>
        <div className="stack">
          <b>Tes repas dans Santé, tout seuls</b>
          <span className="small muted">Calories, macros et nutriments. Jamais de doublon.</span>
        </div>
      </div>
      {getPlatform() === 'android' && <p className="small warn-note">Le raccourci et l'app Santé n'existent que sur iPhone.</p>}

      <ol className="steps">
        <li className={state(0)}>
          <span className="num">{num(0)}</span>
          <div className="step-body">
            <div className="between">
              <b>Copie ton lien privé</b>
              <button className={copied ? 'btn ghost mini-btn ok-btn' : 'btn ghost mini-btn'} onClick={copyUrl}>{copied ? 'Copié ✓' : 'Copier'}</button>
            </div>
            <p>Le raccourci te le demandera à l'installation.</p>
          </div>
        </li>
        <li className={state(1)}>
          <span className="num">{num(1)}</span>
          <div className="step-body">
            <b>Ajoute le raccourci</b>
            <p>L'app Raccourcis s'ouvre. Colle ton lien quand elle le demande, puis touche <span className="kbd">Ajouter le raccourci</span>.</p>
            <a className={current === 1 ? 'btn accent' : 'btn ghost'} href={SHORTCUT_URL} onClick={addShortcut}
              {...(SHORTCUT_ICLOUD_URL ? { target: '_blank', rel: 'noreferrer' } : { download: SHORTCUT_FILE })}>
              <Download />Ajouter le raccourci
            </a>
          </div>
        </li>
        <li className={state(2)}>
          <span className="num">{num(2)}</span>
          <div className="step-body">
            <b>Lance-le une fois</b>
            <p>Touche <span className="kbd">Foatch Santé</span> dans Raccourcis et autorise l'accès à Santé. Ça ne se fait qu'une fois.</p>
          </div>
        </li>
        <li className={state(3)}>
          <span className="num">{num(3)}</span>
          <div className="step-body">
            <b>Automatise-le</b>
            <p>Pour qu'il tourne tout seul, 2 ou 3 fois par jour.</p>
            <button className="link" aria-expanded={showAuto} onClick={() => setShowAuto(!showAuto)}>
              {showAuto ? 'Masquer' : 'Voir comment, en 1 minute'} <Chevron open={showAuto} />
            </button>
            {showAuto && (
              <>
                <video className="tuto-video" src={`${BASE}tuto-automatisation.mp4`} poster={`${BASE}tuto-automatisation.jpg`}
                  controls playsInline preload="none" aria-label="Vidéo : automatiser le raccourci Foatch Santé" />
                <ol className="key-steps auto-steps">
                  <li>Ouvre l'app <b>Raccourcis</b>, onglet <b>Automatisation</b>.</li>
                  <li>Touche <b>+</b>, puis <b>Heure de la journée</b>.</li>
                  <li>Choisis une heure (14:00 par exemple) et <b>Quotidien</b>.</li>
                  <li>Coche <b>Exécuter immédiatement</b>, puis <b>Suivant</b>.</li>
                  <li>Choisis <b>Foatch Santé</b>. C'est prêt.</li>
                </ol>
                <p className="tip">Refais-le pour une 2ᵉ heure, le soir par exemple. Un repas déjà envoyé n'est jamais ajouté deux fois.</p>
              </>
            )}
          </div>
        </li>
      </ol>

      <div className="health-foot">
        <div className="between">
          <span className="small">Dernière mise à jour du JSON</span>
          <span className="small muted">{profile.lastExport ? timeLabel(new Date(profile.lastExport)) : 'à chaque repas'}</span>
        </div>
        <button className="link left" onClick={rotate}>Créer un nouveau lien privé</button>
      </div>
    </div>
  );
}
