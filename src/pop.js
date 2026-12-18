// Animation « Pop gourmand » du bouton + : le bouton s'écrase puis rebondit, des grains de couleur
// jaillissent, et l'écran Nouveau repas éclot depuis le bouton (voir App.jsx).

const COLORS = ['#F2A65A', '#7CC4FF', '#F5D76E', '#F28CB1', '#6FD39C'];

export const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Rebond du bouton et éclat de grains. Renvoie le centre du bouton, d'où l'écran va éclore.
export function burstFrom(btn) {
  const r = btn.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(.78)', offset: 0.3 }, { transform: 'scale(1.18)', offset: 0.65 }, { transform: 'scale(1)' }],
    { duration: 380, easing: 'ease-in-out' });
  btn.querySelector('svg')?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(135deg)' }],
    { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });

  const layer = document.createElement('div');
  layer.className = 'pop-dots';
  document.body.appendChild(layer);
  const n = 14;
  for (let i = 0; i < n; i++) {
    const d = document.createElement('i');
    d.style.left = `${x}px`; d.style.top = `${y}px`; d.style.background = COLORS[i % COLORS.length];
    layer.appendChild(d);
    const a = (i / n) * Math.PI * 2 - Math.PI / 2 + (Math.random() - 0.5) * 0.4;
    const dist = 60 + Math.random() * 60;
    const dx = Math.cos(a) * dist, dy = Math.sin(a) * dist;
    d.animate([
      { transform: 'translate(0,0) scale(.4)', opacity: 1 },
      { transform: `translate(${dx}px,${dy * 0.8 - 20}px) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx * 1.2}px,${dy - 10}px) scale(0)`, opacity: 0 },
    ], { duration: 620, delay: 120, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' });
  }
  setTimeout(() => layer.remove(), 900);
  return { x, y };
}

// Éclosion de l'écran (posé en plein écran pendant l'animation) depuis le point { x, y }.
export function popIn(el, { x, y }) {
  el.style.transformOrigin = `${x}px ${y}px`;
  return el.animate([
    { opacity: 0, transform: 'scale(.4)', borderRadius: '60px' },
    { opacity: 1, transform: 'scale(1)', borderRadius: '0px' },
  ], { duration: 460, delay: 200, easing: 'cubic-bezier(.34,1.45,.64,1)', fill: 'backwards' });
}
