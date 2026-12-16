import './install.js'; // en premier : capte l'invite d'installation d'Android dès le chargement
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import InstallPrompt from './InstallPrompt.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <>
    <App />
    <InstallPrompt />
  </>
);
