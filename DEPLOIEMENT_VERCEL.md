# Mettre SmileCare en ligne sur Vercel (site + serveur + base de données)

Vercel héberge le site **et** le serveur (dossier `api/`, tout est dedans). Il manque seulement une base de données :
les fichiers de Vercel sont effacés à chaque déploiement, on utilise donc **Turso** (gratuit, compatible SQLite).

## 1. Créer la base de données (5 minutes)
1. Créez un compte sur https://turso.tech puis une base (région Europe, ex. Paris ou Francfort).
2. Dans la base, copiez :
   - l'**URL** : `libsql://nom-de-la-base-votre-compte.turso.io`
   - un **jeton** (Create token / Generate token) : une longue chaîne
3. Les tables sont créées automatiquement au premier démarrage. Rien d'autre à faire.

## 2. Renseigner les variables dans Vercel
Projet Vercel > **Settings > Environment Variables** (cocher Production, Preview, Development) :

| Nom | Valeur |
|---|---|
| `DATABASE_URL` | l'URL libsql:// de Turso |
| `DATABASE_AUTH_TOKEN` | le jeton Turso |
| `ADMIN_PASSWORD` | le mot de passe admin voulu (pas 1234) |
| `JWT_SECRET` | une longue chaîne aléatoire (40+ caractères) |
| `SEED_DEMO` | `false` (cabinet vierge) ou `true` (démonstration) |

## 3. Redéployer
Les variables ne s'appliquent qu'aux **nouveaux** déploiements : Vercel > Deployments > les trois points du dernier > **Redeploy**
(ou poussez un nouveau commit).

## 4. Vérifier
- `https://VOTRE-SITE.vercel.app/api/health` doit afficher `{"ok":true,...}`
- Puis `https://VOTRE-SITE.vercel.app/admin/login` : identifiant `admin`, mot de passe = votre `ADMIN_PASSWORD`.
- Dans **Paramétrage**, renseignez le nom du docteur et les coordonnées du cabinet.

## Si ça ne marche pas
- La page d'accueil affiche **« Cannot GET / »** : Vercel a pris le projet pour un serveur Express au lieu d'un site Vite. Dans Settings > General > **Framework Preset**, choisissez **Vite** (Build Command `npm run build`, Output Directory `dist`), enregistrez, puis Redeploy. Le fichier `vercel.json` du projet force déjà ces réglages.
- `/api/health` renvoie 404 : Vercel n'a pas vu le dossier `api/`. Dans Settings > General, "Root Directory" doit être le dossier qui contient `package.json`, `api/` et `vercel.json`.
- `/api/health` renvoie une erreur 500 : ouvrez Vercel > Deployments > Functions/Logs. Cause la plus fréquente : `DATABASE_URL` ou `DATABASE_AUTH_TOKEN` absent ou mal copié (pensez à Redeploy).
- Changement de mot de passe admin après le premier démarrage : `ADMIN_PASSWORD` ne sert qu'à la **création** du compte. Ensuite, changez-le dans l'application (ou videz la table `staff` dans Turso).

## Un client = un projet Vercel + une base Turso
Pour vendre à plusieurs cabinets, créez pour chacun son projet Vercel et sa base Turso : leurs données restent séparées.
