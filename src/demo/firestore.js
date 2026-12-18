// Démo : une petite base « Firestore » en mémoire, gardée dans le navigateur (localStorage).
// Seules les fonctions utilisées par l'app sont imitées.
import { seedDb } from './seed.js';

const KEY = 'foatch.demo.db.v1';

export class Timestamp {
  constructor(ms) { this.ms = ms; }
  static fromDate(d) { return new Timestamp(d.getTime()); }
  static now() { return new Timestamp(Date.now()); }
  toDate() { return new Date(this.ms); }
  toMillis() { return this.ms; }
  valueOf() { return this.ms; }
}
const DELETE = { __delete: true };
export const deleteField = () => DELETE;
export const serverTimestamp = () => Timestamp.now();

const enc = (v) => JSON.stringify(v, (k, x) => (x instanceof Timestamp ? { __ts: x.ms } : x));
const dec = (s) => JSON.parse(s, (k, x) => (x && typeof x === 'object' && '__ts' in x ? new Timestamp(x.__ts) : x));
// Avant JSON.stringify, toJSON de Date s'applique : on garde les Date telles quelles en Timestamp.
const norm = (v) => {
  if (v instanceof Date) return Timestamp.fromDate(v);
  if (v instanceof Timestamp || v === DELETE) return v;
  if (Array.isArray(v)) return v.map(norm);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, norm(x)]));
  return v;
};

let store = null;
function load() {
  if (store) return store;
  try { const raw = localStorage.getItem(KEY); store = raw ? dec(raw) : null; } catch { store = null; }
  if (!store) { store = norm(seedDb()); save(); }
  return store;
}
function save() { try { localStorage.setItem(KEY, enc(store)); } catch (e) { console.warn('Démo : stockage plein', e); } }
export function resetDemo() { localStorage.removeItem(KEY); store = null; }

const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export const initializeFirestore = () => ({ demo: true });
export const persistentLocalCache = () => ({});
export const persistentMultipleTabManager = () => ({});
export const getFirestore = () => ({ demo: true });

export const collection = (db, ...path) => ({ kind: 'col', path: path.join('/') });
export const doc = (db, ...path) => ({ kind: 'doc', path: path.join('/'), id: path[path.length - 1] });
export const where = (field, op, value) => ({ t: 'where', field, op, value });
export const orderBy = (field, dir = 'asc') => ({ t: 'order', field, dir });
export const limit = (n) => ({ t: 'limit', n });
export const query = (col, ...parts) => ({ ...col, parts });

const val = (x) => (x instanceof Timestamp ? x.ms : x instanceof Date ? x.getTime() : x);
const snapDoc = (path, data) => ({ id: path.split('/').pop(), exists: () => data !== undefined, data: () => (data === undefined ? undefined : structuredCloneTs(data)) });
const structuredCloneTs = (o) => dec(enc(o));

function run(q) {
  const db = load();
  const prefix = q.path + '/';
  let rows = Object.entries(db).filter(([p]) => p.startsWith(prefix) && !p.slice(prefix.length).includes('/'))
    .map(([p, d]) => ({ p, d }));
  for (const part of q.parts || []) {
    if (part.t === 'where') {
      const v = val(part.value);
      rows = rows.filter(({ d }) => { const x = val(d[part.field]);
        return part.op === '>=' ? x >= v : part.op === '<' ? x < v : part.op === '<=' ? x <= v : part.op === '>' ? x > v : part.op === '==' ? x === v : true; });
    }
  }
  const ord = (q.parts || []).find((x) => x.t === 'order');
  if (ord) rows.sort((a, b) => (val(a.d[ord.field]) - val(b.d[ord.field])) * (ord.dir === 'desc' ? -1 : 1));
  const lim = (q.parts || []).find((x) => x.t === 'limit');
  if (lim) rows = rows.slice(0, lim.n);
  const docs = rows.map(({ p, d }) => snapDoc(p, d));
  return { docs, empty: !docs.length, size: docs.length };
}

const later = (v) => new Promise((r) => setTimeout(() => r(v), 30));

export async function getDoc(ref) { return later(snapDoc(ref.path, load()[ref.path])); }
export async function getDocs(q) { return later(run(q)); }

function applyPatch(target, patch) {
  for (const [k, v] of Object.entries(norm(patch))) {
    const keys = k.split('.');
    let o = target;
    keys.slice(0, -1).forEach((kk) => { if (!o[kk] || typeof o[kk] !== 'object') o[kk] = {}; o = o[kk]; });
    const last = keys[keys.length - 1];
    if (v === DELETE) delete o[last]; else o[last] = v;
  }
}

export async function setDoc(ref, data, opts = {}) {
  const db = load();
  if (opts.merge && db[ref.path]) {
    const cur = db[ref.path];
    for (const [k, v] of Object.entries(norm(data))) { if (v === DELETE) delete cur[k]; else cur[k] = v; }
  } else db[ref.path] = Object.fromEntries(Object.entries(norm(data)).filter(([, v]) => v !== DELETE));
  save(); emit();
}
export async function updateDoc(ref, patch) {
  const db = load();
  if (!db[ref.path]) db[ref.path] = {};
  applyPatch(db[ref.path], patch);
  save(); emit();
}
export async function addDoc(col, data) {
  const id = `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  const db = load(); db[`${col.path}/${id}`] = norm(data); save(); emit();
  return { id, path: `${col.path}/${id}` };
}
export async function deleteDoc(ref) { const db = load(); delete db[ref.path]; save(); emit(); }

export function onSnapshot(q, cb) {
  const fire = () => cb(q.kind === 'doc' ? snapDoc(q.path, load()[q.path]) : run(q));
  const l = () => setTimeout(fire, 0);
  listeners.add(l);
  setTimeout(fire, 60);
  return () => listeners.delete(l);
}
