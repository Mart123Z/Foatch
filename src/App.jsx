import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isConfigured } from './firebase.js';
import { loadProfile, saveProfile, publishExport } from './data.js';
import Login from './screens/Login.jsx';
import Journal from './screens/Journal.jsx';
import NewMeal from './screens/NewMeal.jsx';
import Settings from './screens/Settings.jsx';
import AiGoals from './screens/AiGoals.jsx';
import Onboarding from './screens/Onboarding.jsx';
import Recipes from './screens/Recipes.jsx';
import { IconJournal, IconPlus, IconRecipes, IconSettings } from './icons.jsx';

export default function App() {
  const [user, setUser] = useState(undefined);
  const [profile, setProfile] = useState(null);
  const [route, setRoute] = useState({ name: 'journal' });
  const [day, setDay] = useState(new Date());

  useEffect(() => {
    if (!isConfigured) return;
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setProfile(u ? await loadProfile(u.uid) : null);
    });
  }, []);

  if (!isConfigured) return <NotConfigured />;
  if (user === undefined || (user && !profile)) return <div className="splash">Foatch</div>;
  if (!user) return <Login />;

  const updateProfile = async (patch) => {
    await saveProfile(user.uid, patch);
    setProfile((p) => ({ ...p, ...patch }));
  };
  const refreshExport = () =>
    publishExport(user.uid, profile.exportToken)
      .then(() => setProfile((p) => ({ ...p, lastExport: new Date() })))
      .catch((e) => console.warn('Export JSON', e));

  const go = (name, extra = {}) => setRoute({ name, ...extra });

  // Premier lancement d'un nouveau compte : on fixe d'abord les objectifs.
  if (profile.onboarded === false) {
    return (
      <div className="app">
        <main className="content"><Onboarding user={user} profile={profile} updateProfile={updateProfile} /></main>
      </div>
    );
  }

  return (
    <div className="app">
      <main className="content">
        {route.name === 'journal' && (
          <Journal user={user} profile={profile} day={day} setDay={setDay}
            updateProfile={updateProfile} refreshExport={refreshExport}
            onOpenMeal={(id) => go('meal', { mealId: id })} />
        )}
        {(route.name === 'new' || route.name === 'meal') && (
          <NewMeal user={user} profile={profile} mealId={route.mealId} day={day}
            onDone={() => { refreshExport(); go('journal'); }} onCancel={() => go('journal')} />
        )}
        {route.name === 'recipes' && (
          <Recipes user={user} profile={profile} updateProfile={updateProfile}
            onAte={() => { setDay(new Date()); refreshExport(); go('journal'); }} onOpenSettings={() => go('settings')} />
        )}
        {route.name === 'settings' && (
          <Settings user={user} profile={profile} updateProfile={updateProfile} refreshExport={refreshExport}
            onAiGoals={() => go('ai-goals')} />
        )}
        {route.name === 'ai-goals' && (
          <AiGoals profile={profile} updateProfile={updateProfile} onClose={() => go('settings')} />
        )}
      </main>
      {['journal', 'recipes', 'settings'].includes(route.name) && (
        <nav className="tabbar">
          <button className={route.name === 'journal' ? 'tab active' : 'tab'} onClick={() => go('journal')}>
            <IconJournal />Journal
          </button>
          <button className={route.name === 'recipes' ? 'tab active' : 'tab'} onClick={() => go('recipes')}>
            <IconRecipes />Recettes
          </button>
          <button className="fab" aria-label="Ajouter un repas" onClick={() => go('new')}><IconPlus width={26} height={26} /></button>
          <button className={route.name === 'settings' ? 'tab active' : 'tab'} onClick={() => go('settings')}>
            <IconSettings />Réglages
          </button>
        </nav>
      )}
    </div>
  );
}

function NotConfigured() {
  return (
    <div className="page">
      <h1>Foatch</h1>
      <div className="card">
        <p>Firebase n'est pas encore configuré. Colle la configuration Web de ton projet Firebase dans <code>src/firebase-config.js</code>, puis redéploie. Les étapes sont dans le README du dépôt.</p>
      </div>
    </div>
  );
}
