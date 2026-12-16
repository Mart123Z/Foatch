# Foatch

PWA de suivi nutritionnel : tu prends ton plat en photo (et, si tu veux, les emballages
des ingrédients), tu ajoutes des précisions au clavier ou à la voix, et l'IA (Google Gemini)
calcule calories, protéines, glucides, lipides, fibres, sucres et sodium. Un raccourci iPhone
envoie ensuite les repas dans l'app Santé.

- **App** : https://mart123z.github.io/Foatch/ (après la mise en place ci-dessous)
- **Comptes et données** : Firebase (Authentication + Firestore, offre gratuite Spark)
- **IA** : Google Gemini, avec la clé gratuite de chaque utilisateur, saisie dans Réglages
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

## Clé Gemini gratuite

Sur https://aistudio.google.com/apikey, connecte-toi avec un compte Google et crée une clé.
Colle-la dans Foatch › Réglages › **Enregistrer**. L'offre gratuite a des limites
de requêtes par minute et par jour, largement suffisantes pour quelques repas.

## Développement

```bash
npm install
npm run dev      # http://localhost:5173/Foatch/
npm run build
```

## Données dans Firestore

| Chemin | Contenu | Accès |
|---|---|---|
| `users/{uid}` | clé Gemini, modèle, objectif kcal, jeton d'export | propriétaire |
| `users/{uid}/meals/{id}` | repas : nom, type, date, aliments, totaux, miniature | propriétaire |
| `exports/{jeton}` | JSON des repas des 48 dernières heures pour le raccourci | lecture par lien secret, écriture propriétaire |
