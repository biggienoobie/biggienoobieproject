# Synchronisation du DevMode avec GitHub

Le jeu est un site statique GitHub Pages : le navigateur ne peut pas écrire directement dans le dépôt sans exposer un jeton GitHub. Le Worker ci-dessous sert de passerelle. Le jeton GitHub reste côté serveur.

## 1. Créer un jeton GitHub à droits minimaux

Dans GitHub, crée un **Fine-grained personal access token** limité au dépôt `biggienoobie/biggienoobieproject`, avec uniquement la permission **Contents: Read and write**. Donne-lui une expiration courte ou raisonnable. Ne partage jamais ce jeton dans le chat et ne le mets jamais dans le code du site.

## 2. Déployer le Worker Cloudflare

1. Dans le tableau de bord Cloudflare, ouvre **Workers & Pages** puis crée un Worker nommé par exemple `chroniques-devmode-sync`.
2. Remplace son code par le contenu de `cloudflare-worker.js` dans ce dossier.
3. Dans **Settings > Variables and Secrets**, ajoute deux secrets :
   - `GITHUB_TOKEN` : le jeton GitHub de l'étape 1.
   - `DEVMODE_KEY` : une longue clé privée que tu inventes (au moins 32 caractères). Elle ne doit pas être identique au jeton GitHub.
4. Déploie le Worker. Son URL ressemblera à `https://chroniques-devmode-sync.<ton-compte>.workers.dev`.

Le Worker n'accepte les requêtes que depuis `https://biggienoobie.github.io`.

## 3. Connecter le jeu

1. Ouvre le jeu, puis **DevMode > Paramètres**.
2. Colle l'URL `workers.dev` du Worker et la valeur de `DEVMODE_KEY`.
3. Clique sur **Enregistrer la connexion**.

Les fiches créées ou modifiées ensuite sont envoyées automatiquement vers `paper-mario-browser/data/devmode-pending.json` dans le dépôt. Tu peux aussi cliquer sur **Synchroniser maintenant** depuis les paramètres. Le jeton GitHub n'est jamais demandé au navigateur.

## Fonctionnement et limites actuelles

- La synchronisation distante contient uniquement les fiches en attente (créées, modifiées ou supprimées), pas toute la base du jeu.
- Les données locales restent conservées dans le navigateur.
- Le site doit avoir été redéployé après les commits du DevMode.
- Lorsqu'une fiche est supprimée, une entrée avec le statut `deleted` reste dans la file afin que le traitement en lot puisse appliquer la suppression.
- Le Worker utilise un fichier unique : évite d'utiliser simultanément le DevMode depuis plusieurs appareils pendant la même période, pour ne pas écraser une file plus récente.
