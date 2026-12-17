import { useEffect, useState } from 'react';
import { estimate, stageAt } from './progress.js';

// Carte du journal pour le repas en cours d'analyse (version C).
// La progression est estimée à partir de l'heure de départ : elle continue
// quand on change d'onglet dans l'app. Quitter l'app arrête l'analyse.
export default function PendingMeal({ pending, onOpen, onDismiss }) {
  const running = pending.status === 'running';
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [running]);

  const p = pending.status === 'done' ? 100 : estimate((now - pending.started) / 1000);
  const img = pending.inputs.mainImage || pending.inputs.extras[0] || '';
  const cls = `pending-meal ${pending.status}`;

  return (
    <div className="pending-wrap">
      <button className={cls} onClick={running ? undefined : onOpen} aria-disabled={running}
        aria-label={running ? `Analyse en cours, ${Math.round(p)} %` : undefined}>
        <div className="pending-top">
          <div className="pending-thumb">
            {img ? <img src={img} alt="" /> : <div className="thumb-empty" />}
            {running && <span className="shimmer" />}
          </div>
          <div className="meal-text">
            {running && <><b>Analyse en cours…</b><span className="muted small">{stageAt(p)}</span></>}
            {pending.status === 'done' && <><b>{pending.result.name || 'Repas'}</b><span className="small ok-text">Prêt · touche pour vérifier</span></>}
            {pending.status === 'error' && <><b>L'analyse n'a pas abouti</b><span className="small err-text">Touche pour réessayer</span></>}
          </div>
          {pending.status !== 'error' && <b className="pending-pct">{Math.round(p)} %</b>}
        </div>
        {pending.status !== 'error' && (
          <div className="bar thin pending-bar"><div style={{ width: `${p}%` }} /></div>
        )}
      </button>
      {running && (
        <p className="pending-warn" role="status">
          Ne quitte pas Foatch pendant l'analyse : elle s'arrêterait. Tu peux changer d'onglet dans l'app.
        </p>
      )}
      {pending.status === 'error' && (
        <div className="pending-error">
          <span className="small">{pending.error}</span>
          <button className="link" onClick={onDismiss}>Abandonner</button>
        </div>
      )}
    </div>
  );
}
