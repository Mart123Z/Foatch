import { useState } from 'react';
import { testKey } from '../gemini.js';

export const KEY_URL = 'https://aistudio.google.com/apikey';

// Saisie et test de la clé Gemini, réutilisée dans Réglages, l'assistant de démarrage et les objectifs IA.
export default function GeminiKey({ profile, updateProfile, intro = true }) {
  const [key, setKey] = useState(profile.geminiKey || '');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const save = async () => {
    setError(''); setStatus('testing');
    try {
      await testKey(key.trim());
      await updateProfile({ geminiKey: key.trim() });
      setStatus('saved');
    } catch (e) {
      setStatus(''); setError(e.message);
    }
  };

  return (
    <div className="stack key-box">
      {intro && (
        <ol className="key-steps">
          <li>Ouvre <a href={KEY_URL} target="_blank" rel="noreferrer">Google AI Studio</a> et connecte-toi avec ton compte Google.</li>
          <li>Touche <b>Create API key</b>, puis copie la clé.</li>
          <li>Colle-la ici. C'est gratuit et ça prend une minute.</li>
        </ol>
      )}
      <label htmlFor="gemini-key" className="label">Clé d'API Gemini</label>
      <div className="row">
        <input id="gemini-key" type="password" className="grow" value={key} autoComplete="off"
          onChange={(e) => { setKey(e.target.value); setStatus(''); }} placeholder="AIza…" />
        <button className="btn dark small-btn" onClick={save} disabled={!key.trim() || status === 'testing'}>
          {status === 'testing' ? '…' : 'Enregistrer'}
        </button>
      </div>
      {status === 'saved' && <span className="ok">✓ Clé valide, enregistrée sur ton compte</span>}
      {error && <span className="error">{error}</span>}
    </div>
  );
}
