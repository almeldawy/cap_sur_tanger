# Cap sur Tanger

Site du voyage Clichy-sous-Bois – Tanger. Aucun compte, aucun serveur : tout reste sur le téléphone.

## Mise en ligne
1. Créer un dépôt public sur GitHub, par exemple `voyage-tanger`.
2. Y déposer tous les fichiers de ce dossier, à la racine.
3. Settings > Pages > Deploy from a branch > main > Save.
4. Ouvrir l'adresse affichée dans Chrome, puis « Ajouter à l'écran d'accueil ».
5. Dans l'appli : Réglages > Activer les notifications.

Pour l'adhân : ajouter un fichier `adhan.mp3` à la racine, puis choisir « Adhân » dans les réglages.

## Modifier
- `donnees.js` : lieux, programme, listes, phrases, prix.
- `app.js` : fonctionnement.
- À chaque mise à jour, augmenter le numéro dans `sw.js` (`tanger-10`) et les `?v=10` à la fin d'`index.html`.
- `carte.js` : carte des lieux (données OpenStreetMap).

Les prénoms se saisissent dans l'appli (Préparer > Famille) et restent sur le téléphone.
Ne pas écrire de prénom, de numéro de passeport ou de réservation dans ces fichiers : le site est public.
