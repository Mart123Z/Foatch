# Envoyer ses repas Foatch dans l'app Santé (raccourci iPhone)

Une PWA ne peut pas écrire directement dans l'app Santé. Foatch publie donc tes repas
des 2 derniers jours dans un fichier JSON privé, et un raccourci iPhone le lit puis
enregistre chaque repas dans Santé. Une automatisation lance ce raccourci 1 à 3 fois par jour.

## Le plus simple : l'installer depuis Foatch

Dans **Réglages › App Santé iPhone**, suis les 4 étapes : copier ton lien privé, ajouter le
raccourci tout prêt (`public/Foatch Santé.shortcut`, signé, sans lien dedans : il le demande
à l'installation), le lancer une fois pour autoriser Santé, puis l'automatiser.

La suite de ce guide explique comment il fonctionne, et comment le recréer à la main.

## 1. Copier ton lien privé

Dans Foatch : **Réglages › App Santé iPhone › Lien privé du JSON › Copier**.
Garde ce lien pour toi : il donne accès à tes repas récents.

Le lien renvoie ceci (Firestore emballe le JSON dans `fields.json.stringValue`) :

```json
{
  "fields": {
    "json": { "stringValue": "{\"app\":\"Foatch\",\"version\":1,\"generatedAt\":\"…\",\"meals\":[…]}" }
  }
}
```

Et chaque repas de `meals` ressemble à :

```json
{
  "id": "a1B2c3",
  "name": "Poulet, riz et brocolis",
  "mealType": "Déjeuner",
  "date": "2026-12-16T11:40:00.000Z",
  "localDate": "2026-12-16 12:40",
  "kcal": 680, "protein_g": 48, "carbs_g": 74, "fat_g": 19,
  "fiber_g": 6, "sugar_g": 4, "sodium_mg": 1100
}
```

## 2. Créer le raccourci « Foatch → Santé »

Dans l'app **Raccourcis**, touche **+**, puis ajoute ces actions dans l'ordre :

1. **Texte** : colle ton lien privé.
2. **Obtenir le contenu de l'URL** (Get Contents of URL) : URL = le texte ci-dessus.
3. **Obtenir la valeur du dictionnaire** : clé `fields`.
4. **Obtenir la valeur du dictionnaire** : clé `json`.
5. **Obtenir la valeur du dictionnaire** : clé `stringValue`.
6. **Obtenir le dictionnaire à partir de l'entrée** (Get Dictionary from Input).
7. **Obtenir la valeur du dictionnaire** : clé `meals`. Renomme la variable en *Repas*.
8. **Obtenir le fichier** (Get File) dans iCloud Drive : chemin `Shortcuts/foatch-envoyes.txt`,
   avec **« Afficher une erreur si introuvable » désactivé**. Renomme la variable en *Envoyés*.
9. **Répéter avec chaque élément** de *Repas*. À l'intérieur :
   1. **Obtenir la valeur du dictionnaire** : clé `id` de *Élément répété* → variable *Id*.
   2. **Si** *Envoyés* **ne contient pas** *Id* :
      1. **Obtenir la valeur du dictionnaire** : clé `localDate` → **Obtenir les dates à partir de l'entrée** → variable *Date repas*.
      2. **Enregistrer un échantillon de santé** (Log Health Sample), une action par nutriment,
         chacune avec la date *Date repas* :

         | Type dans Santé | Clé JSON | Unité |
         |---|---|---|
         | Énergie alimentaire | `kcal` | kcal |
         | Protéines | `protein_g` | g |
         | Glucides | `carbs_g` | g |
         | Lipides totaux | `fat_g` | g |
         | Fibres | `fiber_g` | g |
         | Sucre alimentaire | `sugar_g` | g |
         | Sodium | `sodium_mg` | mg |

         Pour chaque valeur : **Obtenir la valeur du dictionnaire** (clé du tableau) sur *Élément répété*, puis l'action Santé.
      3. **Ajouter au fichier texte** (Append to Text File) : texte *Id*, fichier `Shortcuts/foatch-envoyes.txt`.
   3. **Fin Si**.
10. **Fin de la répétition**.

Le fichier `foatch-envoyes.txt` garde la liste des repas déjà envoyés : relancer le raccourci
plusieurs fois par jour n'ajoute jamais deux fois le même repas.

La première fois, iOS te demande d'autoriser Raccourcis à écrire dans Santé : accepte.

## 3. L'automatiser 1 à 3 fois par jour

Raccourcis › **Automatisation** › **+** › **Heure de la journée** (par ex. 14:00), **Quotidien**,
choisis **Exécuter immédiatement**, puis l'action **Exécuter le raccourci** « Foatch → Santé ».
Refais-le pour d'autres heures (par ex. 20:00 et 23:30).

## Bon à savoir

- Le JSON contient les repas des 48 dernières heures : un repas saisi tard est quand même envoyé au passage suivant.
- Si tu modifies un repas déjà envoyé, Santé garde l'ancienne valeur : corrige-la à la main dans Santé, ou supprime l'id de `foatch-envoyes.txt` avant de relancer.
- **Créer un nouveau lien privé** (Réglages) invalide l'ancien : réinstalle le raccourci depuis les Réglages, ou remplace le lien dans l'action *Texte*.
