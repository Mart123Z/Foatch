// Dictée vocale via l'API Web Speech, quand le navigateur la propose.
const Recognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

export const speechSupported = Boolean(Recognition);

export function startDictation({ onText, onEnd, onError }) {
  const rec = new Recognition();
  rec.lang = 'fr-FR';
  rec.continuous = true;
  rec.interimResults = false;
  rec.onresult = (e) => {
    let text = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) text += e.results[i][0].transcript;
    }
    if (text) onText(text.trim());
  };
  rec.onerror = (e) => onError?.(e.error === 'not-allowed' ? 'Autorise le micro pour dicter.' : 'Dictée interrompue.');
  rec.onend = () => onEnd?.();
  rec.start();
  return () => rec.stop();
}
