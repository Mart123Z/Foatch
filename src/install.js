// Détection de l'installation PWA et capture de l'invite d'installation d'Android.
// Ce module est importé tout au début (main.jsx) : Chrome peut envoyer
// « beforeinstallprompt » avant même que React ait affiché quoi que ce soit.

let deferredPrompt = null;
let installedNow = false;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // on garde l'invite pour l'afficher depuis notre pop-up
    deferredPrompt = e;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installedNow = true;
    notify();
  });
}

export function isStandalone() {
  return (
    installedNow ||
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    window.navigator.standalone === true // Safari sur iPhone et iPad
  );
}

// 'ios', 'android' ou null (ordinateur : pas de pop-up)
export function getPlatform() {
  const ua = navigator.userAgent || '';
  const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/i.test(ua) || iPadOS) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return null;
}

// Navigateur de l'iPhone : Safari, un autre navigateur (Chrome, Firefox, Edge…)
// ou une vue intégrée d'app (Instagram, Messenger…) qui ne sait pas installer.
export function getIosBrowser() {
  const ua = navigator.userAgent || '';
  if (/FBAN|FBAV|Instagram|Line\/|Snapchat|TikTok|LinkedInApp|GSA\//i.test(ua)) return 'inapp';
  if (/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua)) return 'other';
  return 'safari';
}

export const hasInstallPrompt = () => deferredPrompt !== null;

export async function promptInstall() {
  if (!deferredPrompt) return 'unavailable';
  const e = deferredPrompt;
  deferredPrompt = null;
  e.prompt();
  const { outcome } = await e.userChoice;
  notify();
  return outcome; // 'accepted' ou 'dismissed'
}

export function onInstallChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
