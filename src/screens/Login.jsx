import { useState } from 'react';
import {
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, updateProfile
} from 'firebase/auth';
import { auth } from '../firebase.js';
import { IconLogo } from '../icons.jsx';

const MESSAGES = {
  'auth/invalid-credential': 'E-mail ou mot de passe incorrect.',
  'auth/invalid-email': 'Adresse e-mail invalide.',
  'auth/email-already-in-use': 'Un compte existe déjà avec cet e-mail.',
  'auth/weak-password': 'Mot de passe trop court (6 caractères minimum).',
  'auth/too-many-requests': 'Trop de tentatives. Réessaie dans quelques minutes.',
  'auth/network-request-failed': 'Pas de connexion internet.'
};

export default function Login() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setInfo(''); setBusy(true);
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (name.trim()) await updateProfile(cred.user, { displayName: name.trim() });
      }
    } catch (err) {
      setError(MESSAGES[err.code] || err.message);
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setError(''); setInfo('');
    if (!email.trim()) { setError("Entre ton e-mail d'abord."); return; }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfo('E-mail de réinitialisation envoyé.');
    } catch (err) {
      setError(MESSAGES[err.code] || err.message);
    }
  };

  return (
    <div className="login">
      <div className="login-hero">
        <div className="logo"><IconLogo /></div>
        <h1>Foatch</h1>
        <p>Photographie ton plat, l'IA compte pour toi. Tes repas arrivent dans l'app Santé.</p>
      </div>
      <form className="login-sheet" onSubmit={submit}>
        <h2>{mode === 'login' ? 'Connexion' : 'Créer un compte'}</h2>
        {mode === 'signup' && (
          <div className="field">
            <label htmlFor="name">Prénom</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">E-mail</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required placeholder="toi@exemple.fr" />
        </div>
        <div className="field">
          <label htmlFor="pwd">Mot de passe</label>
          <input id="pwd" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={6} />
        </div>
        {error && <p className="error">{error}</p>}
        {info && <p className="ok">{info}</p>}
        <button className="btn dark" disabled={busy}>{busy ? '…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}</button>
        {mode === 'login' && <button type="button" className="link" onClick={reset}>Mot de passe oublié ?</button>}
        <p className="switch">
          {mode === 'login' ? 'Pas encore de compte ? ' : 'Déjà un compte ? '}
          <button type="button" className="link strong" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Créer un compte' : 'Se connecter'}
          </button>
        </p>
      </form>
    </div>
  );
}
