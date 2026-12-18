import { useEffect, useState } from 'react';
import Pepin3D from './Pepin3D.jsx';
import { PepinBubble } from './PepinSays.jsx';
import { IconX } from '../icons.jsx';

// Ce que Pépin dit à chaque étape (des repères simples, pas un appel à l'IA).
function tipFor(i, n, step) {
  if (i === 0) return "C'est parti ! Sors tous les ingrédients avant de commencer, c'est plus facile.";
  if (i === n - 1) return "Dernière étape ! Quand c'est prêt, appuie sur « J'ai mangé ça » et je le note dans ton journal.";
  if (/four|enfourne/i.test(step)) return 'Pendant que ça cuit, tu peux déjà ranger un peu. Je surveille avec toi.';
  if (/sel|sal/i.test(step)) return "Vas-y doucement sur le sel : on peut toujours en rajouter à table.";
  if (/coupe|émince|hache|découpe/i.test(step)) return 'Attention aux doigts ! Replie-les bien en coupant.';
  if (/poêle|feu|chauffe|saisi/i.test(step)) return 'Attends que la poêle soit bien chaude, ça cuit mieux.';
  return 'Tu te débrouilles très bien. Passe à la suite quand c’est fait.';
}

export default function CookMode({ recipe, onClose }) {
  const steps = recipe.steps || [];
  const [i, setI] = useState(0);
  const last = i === steps.length - 1;
  const [cheer, setCheer] = useState(false);
  useEffect(() => { setCheer(true); const t = setTimeout(() => setCheer(false), 1400); return () => clearTimeout(t); }, [i]);
  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);
  return (
    <div className="cook-mode" role="dialog" aria-modal="true" aria-label={`Cuisiner ${recipe.name} avec Pépin`}>
      <div className="cook-top">
        <button className="cook-close" aria-label="Quitter le mode cuisine" onClick={onClose}><IconX /></button>
        <div className="stack tight"><span className="small">Cuisiner avec Pépin</span><b>{recipe.name}</b></div>
      </div>
      <div className="cook-segs">{steps.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
      <span className="cook-n">Étape {i + 1} sur {steps.length}</span>
      <h2 className="cook-step">{steps[i]}</h2>
      <div className="grow" />
      <div className="cook-pepin">
        <Pepin3D anim={cheer && i > 0 ? 'oui' : 'chef'} size={150} />
        <PepinBubble text={tipFor(i, steps.length, steps[i] || '')} />
      </div>
      <div className="cook-nav">
        <button className="btn cook-prev" onClick={() => setI(i - 1)} disabled={i === 0}>Retour</button>
        <button className="btn accent grow" onClick={() => (last ? onClose() : setI(i + 1))}>{last ? 'Terminé' : 'Étape suivante'}</button>
      </div>
    </div>
  );
}
