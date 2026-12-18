import { useState } from 'react';
import { hasAiKey } from '../ai/keys.js';
import { buildShoppingList } from '../ai/planning.js';
import { notify } from '../notify.jsx';
import PepinSays from '../pepin/PepinSays.jsx';
import {
  emptyPlan, plannedMeals, shoppingSig, localShoppingList, mergeShopping, groupByAisle, guessAisle, shoppingText, weekCost
} from '../plan.js';
import { WeekNav } from './Week.jsx';
import { euros } from './Recipes.jsx';
import { IconCheck, IconShare, IconSpark, IconX } from '../icons.jsx';

/* Liste de courses du planning : rangée par l'IA quand une clé existe (quantités additionnées et arrondies),
   sinon additionnée sur l'appareil. Les cases cochées et les ajouts à la main sont gardés quand elle est refaite. */
export async function makeShopping(profile, plan) {
  let items;
  if (hasAiKey(profile)) {
    try {
      items = await buildShoppingList({ profile, plan });
    } catch (e) {
      notify(`Liste faite sans l'IA (${e.message.replace(/^L'IA n'a pas pu répondre\. /, '')})`);
    }
  }
  if (!items) items = localShoppingList(plan);
  return { items: mergeShopping(plan.shopping?.items, items), sig: shoppingSig(plan), at: new Date().toISOString() };
}

export default function Shopping({ profile, monday, setMonday, plan, savePlan, onWeek }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [add, setAdd] = useState('');
  const [hideDone, setHideDone] = useState(false);

  const cur = plan || emptyPlan(monday);
  const meals = plannedMeals(cur);
  const items = cur.shopping?.items || [];
  const sig = shoppingSig(cur);
  const stale = cur.shopping && cur.shopping.sig !== sig && sig;
  const done = items.filter((i) => i.done).length;
  const cost = weekCost(cur);

  const update = (fn) => savePlan((p) => fn(p || emptyPlan(monday))).catch((e) => setError(`Enregistrement impossible : ${e.message}`));
  const setItems = (fn) => update((p) => ({ ...p, shopping: { ...(p.shopping || { sig: '', at: new Date().toISOString() }), items: fn(p.shopping?.items || []) } }));

  const make = async () => {
    setBusy(true); setError('');
    try {
      const shopping = await makeShopping(profile, cur);
      await update((p) => ({ ...p, shopping: { ...shopping, items: mergeShopping(p.shopping?.items, shopping.items.filter((i) => !i.custom)) } }));
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };
  const setPeople = (n) => update((p) => ({ ...p, people: Math.min(8, Math.max(1, n)) }));
  const toggle = (id) => setItems((list) => list.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  const remove = (id) => setItems((list) => list.filter((i) => i.id !== id));
  const addItem = (e) => {
    e.preventDefault();
    const name = add.trim();
    if (!name) return;
    setItems((list) => [...list, { id: `c${Date.now().toString(36)}`, name: name.charAt(0).toUpperCase() + name.slice(1), qty: '', aisle: guessAisle(name), done: false, custom: true }]);
    setAdd('');
  };
  const share = async () => {
    const text = shoppingText(cur, items);
    try {
      if (navigator.share) await navigator.share({ title: 'Liste de courses', text });
      else { await navigator.clipboard.writeText(text); notify('Liste copiée : colle-la dans Notes ou Rappels.'); }
    } catch (e) {
      if (e.name !== 'AbortError') notify('Partage impossible ici.');
    }
  };

  const groups = groupByAisle(hideDone ? items.filter((i) => !i.done) : items);
  const people = cur.people || 1;

  return (
    <div className="page">
      <WeekNav monday={monday} setMonday={setMonday} sub="Liste de courses" />

      {meals.length === 0 && items.length === 0 ? (
        <section className="card stack">
          <b>Rien de prévu cette semaine</b>
          <p className="muted small">Planifie tes repas (toi-même ou avec l’IA) : la liste de courses se crée à partir des recettes choisies.</p>
          <button className="btn dark" onClick={onWeek}>Planifier la semaine</button>
        </section>
      ) : (
        <>
          <section className="card stack">
            <div className="field-row">
              <span>Pour {people} personne{people > 1 ? 's' : ''}</span>
              <div className="stepper">
                <button aria-label="Une personne de moins" onClick={() => setPeople(people - 1)} disabled={people <= 1}>−</button>
                <b className="people-n">{people}</b>
                <button aria-label="Une personne de plus" onClick={() => setPeople(people + 1)}>+</button>
              </div>
            </div>
            <span className="muted small">
              {meals.length} repas prévu{meals.length > 1 ? 's' : ''}{cost > 0 && ` · budget estimé ≈ ${euros(cost)}`}
            </span>
            {!cur.shopping && sig && (
              <button className="btn accent" onClick={make} disabled={busy}>
                {hasAiKey(profile) && <IconSpark />}{busy ? 'Liste en préparation…' : 'Créer la liste de courses'}
              </button>
            )}
            {stale && (
              <div className="stale">
                <span className="small">Ton menu a changé depuis la dernière liste.</span>
                <button className="btn accent small-btn" onClick={make} disabled={busy}>{busy ? '…' : 'Mettre à jour'}</button>
              </div>
            )}
            {!sig && meals.length > 0 && <span className="muted small">Les repas prévus n’ont pas d’ingrédients (plats écrits à la main).</span>}
          </section>
          {error && <p className="error">{error}</p>}
          {busy && <PepinSays className="shop-pepin" size={72} anim="reflechit" talk={false} text="J'additionne les ingrédients de la semaine et je range tout par rayon…" />}

          {(items.length > 0 || cur.shopping) && (
            <>
              <form className="row" onSubmit={addItem}>
                <input className="grow" value={add} onChange={(e) => setAdd(e.target.value)} placeholder="Ajouter un article (lessive, café…)" aria-label="Ajouter un article" />
                <button className="btn ghost small-btn" type="submit" disabled={!add.trim()}>Ajouter</button>
              </form>

              {items.length > 0 && (
                <div className="between">
                  <span className="muted small"><b>{done}</b> / {items.length} dans le panier</span>
                  <div className="row">
                    <label className="fit-toggle"><input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} />Masquer les cochés</label>
                    <button className="icon-btn" aria-label="Partager la liste" onClick={share}><IconShare /></button>
                  </div>
                </div>
              )}
              {items.length > 0 && <div className="bar shop-bar"><div style={{ width: `${(done / items.length) * 100}%` }} /></div>}

              {groups.map(([aisle, list]) => (
                <section key={aisle} className="shop-group">
                  <h2 className="section">{aisle}</h2>
                  <ul className="shop-list">
                    {list.map((i) => (
                      <li key={i.id} className={i.done ? 'done' : ''}>
                        <button className="shop-item" role="checkbox" aria-checked={i.done} onClick={() => toggle(i.id)}>
                          <span className="box" aria-hidden="true">{i.done && <IconCheck />}</span>
                          <span className="grow">{i.name}</span>
                          {i.qty && <span className="qty">{i.qty}</span>}
                        </button>
                        {i.custom && <button className="icon-btn" aria-label={`Retirer ${i.name}`} onClick={() => remove(i.id)}><IconX /></button>}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              {hideDone && done === items.length && items.length > 0 && <p className="muted center-text">Tout est dans le panier 🎉</p>}

              {cur.shopping && sig && !stale && (
                <button className="link center" onClick={make} disabled={busy}>{busy ? 'Liste en préparation…' : 'Refaire la liste'}</button>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
