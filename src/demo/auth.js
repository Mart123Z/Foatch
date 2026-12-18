// Démo : un compte « Martin » déjà connecté.
export const DEMO_USER = { uid: 'demo', email: 'demo@foatch.app', displayName: 'Martin' };
export const getAuth = () => ({ currentUser: DEMO_USER });
export function onAuthStateChanged(auth, cb) { const t = setTimeout(() => cb(DEMO_USER), 50); return () => clearTimeout(t); }
export async function signOut() { window.foatchDemoMenu?.(); }
export async function signInWithEmailAndPassword() { return { user: DEMO_USER }; }
export async function createUserWithEmailAndPassword() { return { user: DEMO_USER }; }
export async function sendPasswordResetEmail() {}
export async function updateProfile() {}
