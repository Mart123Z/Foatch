import { useEffect, useState } from 'react';
import Pepin3D from './Pepin3D.jsx';

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Texte qui s'écrit lettre par lettre ; renvoie [texte affiché, fini ?].
export function useTyping(text, speed = 24) {
  const [n, setN] = useState(() => (reduced() ? text.length : 0));
  useEffect(() => {
    if (reduced()) { setN(text.length); return; }
    setN(0);
    const id = setInterval(() => setN((k) => { if (k >= text.length) { clearInterval(id); return k; } return k + 1; }), speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return [text.slice(0, n), n >= text.length];
}

/* Bulle de Pépin : texte tapé au clavier, avec ou sans Pépin à côté.
   anim = ce qu'il fait une fois qu'il a fini de parler. tone : light (fond clair) | dark (sur carte verte) | warm (alerte douce). */
export function PepinBubble({ text, tone = 'light', tail = 'left', children, onTyped }) {
  const [shown, done] = useTyping(text || '');
  useEffect(() => { if (done) onTyped?.(); }, [done]);
  return (
    <div className={`pepin-bubble ${tone} tail-${tail}`}>
      <b className="pepin-name">Pépin</b>
      <p aria-live="polite">{shown}{!done && <span className="pepin-caret" aria-hidden="true" />}</p>
      {done && children && <div className="pepin-actions">{children}</div>}
    </div>
  );
}

export default function PepinSays({ text, anim = 'repos', talk = true, size = 96, tone = 'light', layout = 'row', className = '', children }) {
  const [typed, setTyped] = useState(false);
  useEffect(() => { setTyped(false); }, [text]);
  const now = !typed && talk && text ? 'parle' : anim;
  return (
    <div className={`pepin-says ${layout} ${className}`}>
      <Pepin3D anim={now} size={size} />
      {text ? <PepinBubble text={text} tone={tone} tail={layout === 'column' ? 'top' : 'left'} onTyped={() => setTyped(true)}>{children}</PepinBubble> : null}
    </div>
  );
}
