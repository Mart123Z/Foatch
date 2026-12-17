import { useEffect, useState } from 'react';

// Petit message temporaire en bas de l'écran (ex. bascule vers une autre clé IA).
export function notify(text) {
  window.dispatchEvent(new CustomEvent('foatch-notify', { detail: text }));
}

export function Toast() {
  const [text, setText] = useState('');
  useEffect(() => {
    let t;
    const on = (e) => { setText(e.detail); clearTimeout(t); t = setTimeout(() => setText(''), 5000); };
    window.addEventListener('foatch-notify', on);
    return () => { window.removeEventListener('foatch-notify', on); clearTimeout(t); };
  }, []);
  if (!text) return null;
  return <div className="toast notify" role="status" onClick={() => setText('')}>{text}</div>;
}
