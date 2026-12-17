import {
  collection, doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, getDocs,
  query, where, orderBy, limit, onSnapshot, serverTimestamp, Timestamp, deleteField
} from 'firebase/firestore';
import { db, projectId } from './firebase.js';
import { EXTRA_NUTRIENTS } from './nutrients.js';

export const DEFAULT_MODEL = 'gemini-flash-latest';

const userRef = (uid) => doc(db, 'users', uid);
const mealsCol = (uid) => collection(db, 'users', uid, 'meals');

function randomToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

// Profil : clés IA (aiKeys), objectifs (calories et macros) et jeton d'export.
export async function loadProfile(uid) {
  const snap = await getDoc(userRef(uid));
  let data = snap.exists() ? snap.data() : {};
  if (!data.exportToken) {
    data = { goalKcal: 2200, goalProtein: 130, goalCarbs: 250, goalFat: 70, model: DEFAULT_MODEL, geminiKey: '',
      // Compte tout neuf : l'assistant de démarrage s'affiche une fois pour fixer les objectifs.
      ...(snap.exists() ? {} : { onboarded: false }),
      ...data, exportToken: randomToken() };
    await setDoc(userRef(uid), data, { merge: true });
  }
  return data;
}

export async function saveProfile(uid, patch) {
  await setDoc(userRef(uid), patch, { merge: true });
}

// Planning d'une semaine (profile.weekPlans[clé]) : la semaine est remplacée en entier ; drop = vieilles semaines à effacer.
export async function saveWeekPlan(uid, key, plan, drop = []) {
  await updateDoc(userRef(uid), {
    [`weekPlans.${key}`]: plan,
    ...Object.fromEntries(drop.map((k) => [`weekPlans.${k}`, deleteField()]))
  });
}

export async function rotateExportToken(uid, oldToken) {
  const token = randomToken();
  await setDoc(userRef(uid), { exportToken: token }, { merge: true });
  if (oldToken) await deleteDoc(doc(db, 'exports', oldToken)).catch(() => {});
  return token;
}

export function dayBounds(date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return [start, end];
}

export function watchMealsOfDay(uid, date, cb) {
  const [start, end] = dayBounds(date);
  const q = query(
    mealsCol(uid),
    where('eatenAt', '>=', Timestamp.fromDate(start)),
    where('eatenAt', '<', Timestamp.fromDate(end)),
    orderBy('eatenAt', 'asc')
  );
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}

// Repas entre deux dates (pour le graphique de la page d'accueil).
export function watchMealsBetween(uid, start, end, cb) {
  const q = query(
    mealsCol(uid),
    where('eatenAt', '>=', Timestamp.fromDate(start)),
    where('eatenAt', '<', Timestamp.fromDate(end)),
    orderBy('eatenAt', 'asc')
  );
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}

export async function getMeal(uid, id) {
  const snap = await getDoc(doc(db, 'users', uid, 'meals', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// Derniers repas enregistrés, du plus récent au plus ancien (pour les reprendre sans IA).
export async function listRecentMeals(uid, max = 300) {
  const snap = await getDocs(query(mealsCol(uid), orderBy('eatenAt', 'desc'), limit(max)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function saveMeal(uid, meal) {
  const { id, ...data } = meal;
  const payload = { ...data, eatenAt: Timestamp.fromDate(meal.eatenAt instanceof Date ? meal.eatenAt : meal.eatenAt.toDate()), updatedAt: serverTimestamp() };
  if (id) await updateDoc(doc(db, 'users', uid, 'meals', id), payload);
  else await addDoc(mealsCol(uid), { ...payload, createdAt: serverTimestamp() });
}

// Ajout d'une boisson (enregistrée avec les repas, kind: 'drink') ; renvoie son id pour pouvoir l'annuler.
export async function addDrink(uid, entry) {
  const ref = await addDoc(mealsCol(uid), {
    ...entry, eatenAt: Timestamp.fromDate(entry.eatenAt), createdAt: serverTimestamp(), updatedAt: serverTimestamp()
  });
  return ref.id;
}

export async function deleteMeal(uid, id) {
  await deleteDoc(doc(db, 'users', uid, 'meals', id));
}

const p2 = (n) => String(n).padStart(2, '0');
const localStamp = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`;

const r1 = (n) => Math.round((Number(n) || 0) * 10) / 10;

// Publie les repas des 2 derniers jours dans exports/{jeton}, lisible par le raccourci iPhone.
export async function publishExport(uid, token) {
  if (!token) return;
  const since = new Date(Date.now() - 2 * 24 * 3600 * 1000);
  const q = query(mealsCol(uid), where('eatenAt', '>=', Timestamp.fromDate(since)), orderBy('eatenAt', 'asc'));
  const snap = await getDocs(q);
  // Les nutriments à 0 sont omis : le raccourci n'envoie à Santé que les clés présentes.
  const dropZeros = (o) => Object.fromEntries(Object.entries(o).filter(([k, v]) => typeof v !== 'number' || v > 0));
  const meals = snap.docs.map((d) => {
    const m = d.data();
    const t = m.totals || {};
    return dropZeros({
      id: d.id,
      name: m.name || 'Repas',
      mealType: m.mealType || '',
      date: m.eatenAt.toDate().toISOString(),
      localDate: localStamp(m.eatenAt.toDate()),
      kcal: Math.round(Number(t.kcal) || 0),
      protein_g: r1(t.protein),
      carbs_g: r1(t.carbs),
      fat_g: r1(t.fat),
      fiber_g: r1(t.fiber),
      sugar_g: r1(t.sugar),
      sodium_mg: Math.round(Number(t.sodium_mg) || 0),
      ...Object.fromEntries(EXTRA_NUTRIENTS.map((x) => [x.key, Math.round((Number(m.extra?.[x.key]) || 0) * 100) / 100]))
    });
  });
  const json = JSON.stringify({ app: 'Foatch', version: 1, generatedAt: new Date().toISOString(), meals });
  await setDoc(doc(db, 'exports', token), { uid, json, updatedAt: serverTimestamp() });
}

export function exportUrl(token) {
  return `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/exports/${token}`;
}
