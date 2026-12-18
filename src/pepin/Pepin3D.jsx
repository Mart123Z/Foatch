import { useEffect, useRef } from 'react';

/* Pépin, la mascotte de l'IA, en 3D (three.js chargé à la demande).
   anim : repos | coucou | regarde | parle | reflechit | oui | non | saut | attention | chef */
let threeP = null;
const loadThree = () => (threeP ||= import('three'));

export default function Pepin3D({ anim = 'repos', size = 120, className = '', label = 'Pépin, la mascotte de Foatch' }) {
  const ref = useRef(null);
  const animRef = useRef(anim);
  animRef.current = anim;
  const api = useRef(null);

  useEffect(() => {
    let alive = true;
    loadThree().then((T) => { if (alive && ref.current) api.current = build(T, ref.current, animRef); });
    return () => { alive = false; api.current?.dispose(); api.current = null; };
  }, []);
  useEffect(() => { api.current?.resize(); }, [size]);
  useEffect(() => { api.current?.poke(); }, [anim]);

  return (
    <div className={`pepin ${className}`} style={{ width: size, height: size }}>
      <canvas ref={ref} role="img" aria-label={label} style={{ width: size, height: size }} />
    </div>
  );
}

function build(T, cv, animRef) {
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  const fit = () => { const w = cv.clientWidth || 120; r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1) * 1.15); r.setSize(w, w, false); };
  fit();
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.95;
  const P = Math.PI;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 0.45, 7); cam.lookAt(0, 0.22, 0);
  scene.add(new T.HemisphereLight(0xffffff, 0xA9CFBE, 0.5 * P));
  const key = new T.DirectionalLight(0xFFF4E6, 1.0 * P); key.position.set(-2.5, 4, 5); scene.add(key);
  const rim = new T.DirectionalLight(0xE6FFF0, 0.75 * P); rim.position.set(3, 2.5, -4); scene.add(rim);
  const fillL = new T.DirectionalLight(0xffffff, 0.2 * P); fillL.position.set(3, -1, 4); scene.add(fillL);
  const std = (c, rough = 0.55) => new T.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0 });
  const S = (rad, seg) => new T.SphereGeometry(rad, seg || 64, seg ? Math.round(seg / 2) : 48);
  const add = (parent, geo, m, pos, scale) => { const o = new T.Mesh(geo, m); if (pos) o.position.set(...pos); if (scale) o.scale.set(...scale); parent.add(o); return o; };
  const surf = (x, y, k = 1) => [x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y)) * k];

  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d');
  const rg = sx.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(15,61,46,0.35)'); rg.addColorStop(1, 'rgba(15,61,46,0)'); sx.fillStyle = rg; sx.fillRect(0, 0, 128, 128);
  const shadowTex = new T.CanvasTexture(sc);
  const shadow = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadow.rotation.x = -P / 2; shadow.position.y = -1.13; scene.add(shadow);

  const base = new T.Color('#7FD09B');
  const root = new T.Group(); scene.add(root);
  const footMat = std(base.clone().multiplyScalar(0.72), 0.6);
  [-0.34, 0.34].forEach((x) => add(root, S(0.2, 32), footMat, [x, -1.0, 0.18], [1.05, 0.55, 1.35]));
  const body = new T.Group(); root.add(body);
  const head = new T.Group(); body.add(head);
  const g = S(1); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const w = 1 + (y < 0 ? -y * 0.07 : -y * 0.03); p.setX(i, p.getX(i) * w); p.setZ(i, p.getZ(i) * w); p.setY(i, y * 0.95); }
  const top = base.clone().lerp(new T.Color('#ffffff'), 0.14), bot = base.clone().multiplyScalar(0.8);
  const cols = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + 1) / 2; const m = bot.clone().lerp(top, Math.pow(k, 1.3)); cols.set([m.r, m.g, m.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(cols, 3)); g.computeVertexNormals();
  add(head, g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0 }));
  const armMat = std(base.clone().multiplyScalar(0.92), 0.5);
  const arms = [-1, 1].map((s) => { const piv = new T.Group(); piv.position.set(s * 0.93, -0.22, 0.05); body.add(piv); add(piv, S(0.16, 32), armMat, [s * 0.06, -0.16, 0], [0.85, 1.35, 0.85]); return piv; });
  const face = new T.Group(); head.add(face);
  const black = std(0x101A16, 0.25), white = new T.MeshBasicMaterial({ color: 0xffffff });
  const eyes = [-0.29, 0.29].map((x) => {
    const e = add(face, S(0.13, 40), black, surf(x, 0.14, 0.94), [0.85, 1.15, 0.45]);
    add(e, S(0.042, 16), white, [0.035, 0.05, 0.12]); add(e, S(0.018, 12), white, [-0.04, -0.045, 0.12]);
    return e;
  });
  const happy = [-0.29, 0.29].map((x) => { const h = add(face, new T.TorusGeometry(0.09, 0.03, 12, 32, P), black, surf(x, 0.11, 0.99)); h.visible = false; return h; });
  [-0.54, 0.54].forEach((x) => { const c = add(face, S(0.13, 32), new T.MeshBasicMaterial({ color: 0xFF8FB0, transparent: true, opacity: 0.55 }), surf(x, -0.06, 0.97), [1, 0.62, 0.2]); c.lookAt(c.position.clone().multiplyScalar(2)); });
  const smile = add(face, new T.TorusGeometry(0.11, 0.028, 12, 32, P), black, surf(0, -0.1, 1.0)); smile.rotation.z = P;
  const open = new T.Group(); open.position.set(...surf(0, -0.13, 0.985)); face.add(open); open.visible = false;
  add(open, S(0.12, 32), std(0x5E2320, 0.6), [0, 0, 0], [1, 0.75, 0.35]);
  add(open, S(0.07, 24), std(0xFF8C8C, 0.6), [0, -0.045, 0.02], [1, 0.55, 0.4]);
  const sprout = new T.Group(); sprout.position.y = 0.86; head.add(sprout);
  add(sprout, new T.CylinderGeometry(0.035, 0.05, 0.36, 16), std(0x2E7A4A, 0.5), [0, 0.16, 0]);
  const leafG = S(0.3, 40);
  const leaves = [[-1, 0x2E8A4E], [1, 0x45AE66]].map(([s, c]) => {
    const piv = new T.Group(); piv.position.y = 0.33; sprout.add(piv);
    const l = add(piv, leafG, std(c, 0.35), [s * 0.27, 0.07, 0], [1.05, 0.22, 0.55]); l.rotation.z = s * 0.38;
    return piv;
  });
  const hat = new T.Group(); hat.position.y = 0.8; head.add(hat); hat.visible = false;
  const hw = std(0xFFFFFF, 0.7);
  add(hat, new T.CylinderGeometry(0.4, 0.42, 0.3, 40), hw, [0, 0.12, 0]);
  [[-0.25, 0.42, 0], [0.25, 0.42, 0], [0, 0.54, 0], [0, 0.42, 0.2], [0, 0.42, -0.2]].forEach((q) => add(hat, S(0.29, 32), hw, q));

  let cur = null, t0 = 0, raf = 0, visible = true;
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const frame = (now) => {
    const a = animRef.current;
    if (a !== cur) { cur = a; t0 = now; }
    const still = mq.matches;
    const t = now / 1000, tt = still ? 0.4 : (now - t0) / 1000;
    head.rotation.set(0, 0, 0); body.rotation.set(0, 0, 0); root.position.y = 0; face.position.set(0, 0, 0);
    const [L, R] = arms; L.rotation.set(0, 0, -0.12); R.rotation.set(0, 0, 0.12);
    const br = still ? 0 : Math.sin(t * 2.2);
    body.scale.set(1 + br * 0.012, 1 - br * 0.012, 1 + br * 0.012);
    let hap = false, op = 0, wide = 1;
    const blink = !still && (t % 3.8) < 0.13;
    const decay = Math.max(0, 1 - tt / 1.8);
    if (a === 'coucou') { R.rotation.z = 2.4 + Math.sin(tt * 9) * 0.35; head.rotation.z = Math.sin(tt * 3) * 0.06; head.rotation.y = 0.12; hap = true; op = 0.6; }
    if (a === 'regarde') { head.rotation.y = Math.sin(tt * 1.2) * 0.65; head.rotation.x = -0.05; body.rotation.z = Math.sin(tt * 1.2) * -0.04; }
    if (a === 'parle') { head.rotation.y = 0.32 + Math.sin(tt * 1.4) * 0.06; head.rotation.x = Math.sin(tt * 4.5) * 0.035; op = still ? 0.6 : 0.25 + Math.abs(Math.sin(tt * 10)) * Math.abs(Math.sin(tt * 2.3)) * 0.9; R.rotation.z = 0.5 + Math.sin(tt * 2.6) * 0.25; }
    if (a === 'reflechit') { head.rotation.z = 0.16; head.rotation.y = 0.28 + Math.sin(tt * 0.8) * 0.08; head.rotation.x = -0.14; face.position.y = 0.03; R.rotation.z = 1.2; R.rotation.x = -0.6; }
    if (a === 'oui') { head.rotation.x = Math.sin(tt * 9) * 0.26 * decay + 0.04; hap = tt < 2.2; }
    if (a === 'non') { head.rotation.y = Math.sin(tt * 10) * 0.38 * decay; }
    if (a === 'attention') { body.rotation.x = -0.08; wide = 1.18; L.rotation.z = -0.9; R.rotation.z = 0.9; head.rotation.z = Math.sin(tt * 2) * 0.05; op = 0.35; }
    if (a === 'saut' || a === 'chef') {
      const sp = a === 'chef' ? 3.2 : 4.6, ph = (tt * sp) % P, pj = Math.sin(ph);
      root.position.y = still ? 0 : pj * (a === 'chef' ? 0.14 : 0.38);
      const land = Math.max(0, 1 - ph / 0.5) + Math.max(0, (ph - (P - 0.5)) / 0.5);
      body.scale.set(1 + land * 0.06, 1 - land * 0.09, 1 + land * 0.06);
      L.rotation.z = -0.6 - pj * 1.6; R.rotation.z = 0.6 + pj * 1.6; hap = true; op = a === 'saut' ? 0.8 : 0;
    }
    hat.visible = a === 'chef'; sprout.visible = a !== 'chef';
    eyes.forEach((e) => { e.visible = !hap; e.scale.set(0.85 * wide, blink ? 0.1 : 1.15 * wide, 0.45); });
    happy.forEach((x) => { x.visible = hap; });
    smile.visible = op < 0.15; open.visible = op >= 0.15; open.scale.set(1, Math.max(0.3, op), 1);
    leaves.forEach((l, i) => { l.rotation.z = Math.sin(t * 2.3 + i * 1.3) * 0.1 - (a === 'saut' ? Math.sin(tt * 9.2) * 0.22 : 0); });
    const lift = root.position.y; shadow.scale.setScalar(1 - lift * 0.6); shadow.material.opacity = 1 - lift * 0.9;
    r.render(scene, cam);
  };
  const loop = (n) => { frame(n); raf = visible && !mq.matches ? requestAnimationFrame(loop) : 0; };
  const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
  // On ne dessine que quand Pépin est à l'écran
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); });
  io.observe(cv);
  const onMq = () => start();
  mq.addEventListener('change', onMq);
  start();
  return {
    resize: () => { fit(); start(); },
    poke: () => start(),
    dispose: () => {
      cancelAnimationFrame(raf); io.disconnect(); mq.removeEventListener('change', onMq);
      scene.traverse((o) => { o.geometry?.dispose(); if (o.material) o.material.dispose(); });
      shadowTex.dispose(); r.dispose(); r.forceContextLoss();
    }
  };
}
