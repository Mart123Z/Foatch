# Foatch

PWA de suivi nutritionnel : tu prends ton plat en photo (et, si tu veux, les emballages
des ingrédients), tu ajoutes des précisions au clavier ou à la voix, et l'IA (Google Gemini ou un autre service au choix)
calcule calories, protéines, glucides, lipides, fibres, sucres et sodium. Un raccourci iPhone
envoie ensuite les repas dans l'app Santé.

- **App** : https://mart123z.github.io/Foatch/ (après la mise en place ci-dessous)
- **Comptes et données** : Firebase (Authentication + Firestore, offre gratuite Spark)
- **IA** : la ou les clés de chaque utilisateur, saisies dans Réglages (Gemini, Groq, OpenRouter, Mistral, Cerebras, Cohere, Hugging Face, OpenAI, Anthropic, xAI, DeepSeek, Together). Si une clé n'a plus de crédit, la suivante prend le relais
- **Hébergement** : GitHub Pages, déployé automatiquement à chaque push sur `main`
- **Santé iPhone** : voir [docs/raccourci-sante.md](docs/raccourci-sante.md)

## Mise en place de Firebase (une fois, ~10 min)

1. Va sur https://console.firebase.google.com et crée un projet (par ex. `foatch`). Google Analytics n'est pas nécessaire.
2. **Authentication › Commencer › Méthode de connexion** : active **Adresse e-mail/Mot de passe**.
3. **Authentication › Paramètres › Domaines autorisés** : ajoute `mart123z.github.io`.
4. **Firestore Database › Créer une base de données** : mode production, région Europe (par ex. `europe-west9`, Paris).
5. **Firestore › Règles** : remplace le contenu par celui de [`firestore.rules`](firestore.rules), puis **Publier**.
6. **Paramètres du projet (roue dentée) › Vos applications › Web (`</>`)** : enregistre une app « Foatch » (sans Hosting),
   puis copie l'objet `firebaseConfig` dans [`src/firebase-config.js`](src/firebase-config.js).
   Ces valeurs ne sont pas secrètes : ce sont les règles Firestore qui protègent les données.

## Mise en place de GitHub Pages

Dans le dépôt : **Settings › Pages › Build and deployment › Source : GitHub Actions**.
Chaque push sur `main` lance le workflow `.github/workflows/deploy.yml`.

## Installer l'app sur iPhone

Ouvre l'adresse de l'app dans **Safari**, touche **Partager › Sur l'écran d'accueil**.

## Clés IA

Sur https://aistudio.google.com/apikey, connecte-toi avec un compte Google et crée une clé.
Colle-la dans Foatch › Réglages › **Ajouter**. L'offre gratuite a des limites
de requêtes par minute et par jour, largement suffisantes pour quelques repas.

Tu peux ajouter d'autres clés, de services différents : le service est reconnu à la forme de la clé,
et « Où trouver une clé ? » explique où créer chacune. Foatch utilise la première clé de la liste ;
si elle échoue (plus de crédit, limite atteinte, clé refusée), il essaie les suivantes dans l'ordre
et affiche un message qui dit laquelle a répondu. « En premier » change l’ordre.
Pour chaque clé, Foatch essaie jusqu'à 3 modèles du service (les limites gratuites de Gemini sont par modèle),
attend au plus 75 s par essai et réessaie une fois quand le serveur est surchargé. Pour une photo, il ne prend
que des modèles qui lisent les images. Une clé sans crédit ou à sa limite passe en fin de liste pendant un moment
(elle reste essayée en dernier recours). « Tester toutes les clés avec une photo » dit, pour chaque clé, si elle
répond et avec quel modèle.

## Développement

```bash
npm install
npm run dev      # http://localhost:5173/Foatch/
npm run build
```

## Données dans Firestore

| Chemin | Contenu | Accès |
|---|---|---|
| `users/{uid}` | clés IA (`aiKeys`), objectifs, jeton d'export, planning des 8 dernières semaines et listes de courses (`weekPlans`) | propriétaire |
| `users/{uid}/meals/{id}` | repas : nom, type, date, aliments, totaux, miniature | propriétaire |
| `exports/{jeton}` | JSON des repas des 48 dernières heures pour le raccourci | lecture par lien secret, écriture propriétaire |
