import { useEffect, useState } from 'react';
import { resetDemo, updateDoc, doc } from './firestore.js';

// Petit bouton « Démo » en haut de l'écran : revoir l'accueil ou repartir des données d'exemple.
export default function DemoBar() {
  const [open, setOpen] = useState(false);
  useEffect(() => { window.foatchDemoMenu = () => setOpen(true); return () => { delete window.foatchDemoMenu; }; }, []);
  const reload = () => window.location.reload();
  return (
    <>
      <button className="demo-pill" onClick={() => setOpen((o) => !o)} aria-expanded={open}>Démo</button>
      {open && (
        <div className="demo-menu" role="menu">
          <p>Données d'exemple et IA simulée : rien n'est envoyé.</p>
          <button role="menuitem" onClick={async () => { await updateDoc(doc(null, 'users', 'demo'), { onboarded: false }); reload(); }}>Revoir l'accueil de Pépin</button>
          <button role="menuitem" onClick={() => { resetDemo(); reload(); }}>Repartir des données d'exemple</button>
          <button role="menuitem" onClick={() => setOpen(false)}>Fermer</button>
        </div>
      )}
    </>
  );
}
