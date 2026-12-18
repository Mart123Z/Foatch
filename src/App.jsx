import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isConfigured } from './firebase.js';
import { loadProfile, saveProfile, publishExport, saveWeekPlan } from './data.js';
import Login from './screens/Login.jsx';
import Journal from './screens/Journal.jsx';
import NewMeal from './screens/NewMeal.jsx';
import Settings from './screens/Settings.jsx';
import AiGoals from './screens/AiGoals.jsx';
import Onboarding from './screens/Onboarding.jsx';
import Recipes from './screens/Recipes.jsx';
import Week from './screens/Week.jsx';
import Shopping from './screens/Shopping.jsx';
import { mondayOf, weekKey } from './plan.js';
import { IconCalendar, IconCart, IconJournal, IconPlus, IconRecipes } from './icons.jsx';
import { Toast, notify } from './notify.jsx';
import { analyzeMeal } from './ai/tasks.js';
import { thumbFromDataUrl } from './images.js';
import { burstFrom, popIn, reducedMotion } from './pop.js';

export default function App() {
  const [user, setUser] = useState(undefined);
  const [profile, setProfile] = useState(null);
  const [route, setRoute] = useState({ name: 'journal' });
  const [day, setDay] = useState(new Date());
  const [monday, setMonday] = useState(() => mondayOf(new Date()));
  // Analyse en cours d'un nouveau repas : elle tourne ici pour que l'on puisse revenir au journal
  // (et changer d'onglet) pendant qu'elle avance. { id, inputs, started, status, result?, error? }
  const [pending, setPending] = useState(null);
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const routeRef = useRef(route);
  routeRef.current = route;
  // Ouverture animée de « Nouveau repas » par le bouton + : pendant l'animation, l'écran est posé en plein écran
  // par-dessus le journal (qui reste affiché derrière), puis il reprend sa place normale.
  const [pop, setPop] = useState(null); // null ou { x, y } : le centre du bouton +
  const popRef = useRef(null);
  useLayoutEffect(() => {
    if (!pop || !popRef.current) return;
    const a = popIn(popRef.current, pop);
    a.finished.catch(() => {}).then(() => setPop(null));
    return () => a.cancel();
  }, [pop]);
  const popped = useRef(false);
  useLayoutEffect(() => {
    if (pop) popped.current = true;
    else if (popped.current) { popped.current = false; window.scrollTo(0, 0); }
  }, [pop]);

  useEffect(() => {
    if (!isConfigured) return;
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setProfile(u ? await loadProfile(u.uid) : null);
    });
  }, []);

  // L'animation de lancement (dans index.html) se termine dès que l'app a quelque chose à montrer.
  const loading = isConfigured && (user === undefined || (user && !profile));
  useEffect(() => { if (!loading) window.foatchReady?.(); }, [loading]);

  if (!isConfigured) return <NotConfigured />;
  if (loading) return <div className="splash" />;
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
  const addMeal = (e) => {
    if (pop) return;
    if (reducedMotion()) { go('new'); return; }
    setPop({ ...burstFrom(e.currentTarget), from: route.name });
    go('new');
  };
  const behind = pop ? pop.from : route.name; // l'écran affiché derrière pendant l'animation

  const startAnalysis = (inputs) => {
    const id = Date.now();
    setPending({ id, inputs, started: Date.now(), status: 'running' });
    go('journal');
    const { mainImage, extras, text, eatenAt, mealType } = inputs;
    (async () => {
      try {
        const r = await analyzeMeal({ profile: profileRef.current, mainImage, extraImages: extras, text });
        const thumb = mainImage ? await thumbFromDataUrl(mainImage) : '';
        const result = { ...r, thumb, eatenAt, mealType, photoCount: (mainImage ? 1 : 0) + extras.length };
        setPending((p) => (p?.id === id ? { ...p, status: 'done', result } : p));
        if (routeRef.current.name !== 'journal') notify('Ton repas est analysé : ouvre le journal pour le vérifier');
      } catch (e) {
        setPending((p) => (p?.id === id ? { ...p, status: 'error', error: e.message } : p));
      }
    })();
  };
  const openPending = () => { const draft = pending; setPending(null); go('new', { draft }); };

  /* Planning d'une semaine : `next` est le nouveau planning, ou une fonction (dernier planning connu → nouveau),
     pour ne pas écraser une modification faite pendant une demande à l'IA. Mis à jour tout de suite à l'écran,
     puis enregistré ; on garde les 8 dernières semaines. */
  const saveWeek = (key, next) => {
    const cur = profileRef.current;
    const plan = typeof next === 'function' ? next(cur.weekPlans?.[key] || null) : next;
    const clean = JSON.parse(JSON.stringify(plan));
    const all = { ...(cur.weekPlans || {}), [key]: clean };
    const drop = Object.keys(all).sort().slice(0, Math.max(0, Object.keys(all).length - 8));
    drop.forEach((k) => delete all[k]);
    profileRef.current = { ...cur, weekPlans: all };
    setProfile((p) => ({ ...p, weekPlans: all }));
    return saveWeekPlan(user.uid, key, clean, drop);
  };
  const weekProps = { user, profile, monday, setMonday, plan: profile.weekPlans?.[weekKey(monday)] || null,
    savePlan: (next) => saveWeek(weekKey(monday), next), updateProfile, onOpenSettings: () => go('settings') };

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
        {behind === 'journal' && (
          <Journal user={user} profile={profile} day={day} setDay={setDay}
            updateProfile={updateProfile} refreshExport={refreshExport}
            pending={pending} onOpenPending={openPending} onDismissPending={() => setPending(null)}
            onOpenMeal={(id) => go('meal', { mealId: id })} onOpenSettings={() => go('settings')} onGoRecipes={() => go('recipes')} />
        )}
        {(route.name === 'new' || route.name === 'meal') && (
          <div ref={popRef} className={pop ? 'pop-screen' : undefined}>
            <NewMeal key={route.draft?.id || route.mealId || 'new'} user={user} profile={profile} mealId={route.mealId} day={day}
              draft={route.draft} analysisRunning={pending?.status === 'running'} onStartAnalysis={startAnalysis}
              onDone={() => { refreshExport(); go('journal'); }} onCancel={() => go('journal')} />
          </div>
        )}
        {behind === 'recipes' && (
          <Recipes user={user} profile={profile} updateProfile={updateProfile}
            onAte={() => { setDay(new Date()); refreshExport(); go('journal'); }} onOpenSettings={() => go('settings')} />
        )}
        {behind === 'week' && (
          <Week {...weekProps} onShopping={() => go('shopping')}
            onAte={() => { setDay(new Date()); refreshExport(); go('journal'); }} />
        )}
        {behind === 'shopping' && <Shopping {...weekProps} onWeek={() => go('week')} />}
        {route.name === 'settings' && (
          <Settings user={user} profile={profile} updateProfile={updateProfile} refreshExport={refreshExport}
            onAiGoals={() => go('ai-goals')} onBack={() => go('journal')} />
        )}
        {route.name === 'ai-goals' && (
          <AiGoals profile={profile} updateProfile={updateProfile} onClose={() => go('settings')} />
        )}
      </main>
      <Toast />
      {['journal', 'recipes', 'week', 'shopping'].includes(behind) && (
        <nav className="tabbar">
          <Tab name="journal" route={{ name: behind }} go={go} icon={<IconJournal />} label="Journal" />
          <Tab name="recipes" route={{ name: behind }} go={go} icon={<IconRecipes />} label="Recettes" />
          <button className="fab" aria-label="Ajouter un repas" onClick={addMeal}><IconPlus width={26} height={26} /></button>
          <Tab name="week" route={{ name: behind }} go={go} icon={<IconCalendar />} label="Semaine" />
          <Tab name="shopping" route={{ name: behind }} go={go} icon={<IconCart />} label="Courses" />
        </nav>
      )}
    </div>
  );
}

function Tab({ name, route, go, icon, label }) {
  const on = route.name === name;
  return (
    <button className={on ? 'tab active' : 'tab'} aria-current={on ? 'page' : undefined} onClick={() => go(name)}>
      {icon}{label}
    </button>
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
