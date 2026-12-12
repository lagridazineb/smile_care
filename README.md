# SmileCare — Logiciel de gestion de cabinet dentaire

Un système complet de gestion de cabinet dentaire avec trois volets :

1. **Site public** — présentation, soins, dentistes, prise de rendez-vous **sans compte**.
2. **Espace Administrateur** (`/admin`) — accès complet à tous les modules du cabinet.
3. **Espace Assistante** (`/assistant`) — interface de réception simplifiée.

Toutes les données et devises sont en **Dirham marocain (MAD / DH)**.

## Démarrage

```bash
npm install
npm run dev
```

Ouvrez l'URL locale affichée (généralement http://localhost:5173).

```bash
npm run build
npm run preview
```

## Comptes de démonstration

| Espace | URL | Identifiant | Mot de passe |
|---|---|---|---|
| Administrateur | `/admin/login` | `admin` | `1234` |
| Assistante | `/assistant/login` | `assistante` | `1234` |

## Comment fonctionne cette démo

Il n'y a **pas de serveur ni de base de données réelle** dans ce projet : c'est une
application React côté client où toutes les données (`src/lib/seed.js`) sont chargées
dans un store React (`src/lib/store.jsx`) et **persistées dans le `localStorage` du
navigateur**. C'est ce qui permet à l'Administrateur et à l'Assistante de voir les
mêmes patients, rendez-vous et paiements se mettre à jour en direct dans le même
navigateur, et à une demande de rendez-vous du site public d'apparaître immédiatement
dans les deux tableaux de bord.

Ce que ça veut dire concrètement :
- Les données ne sont **pas partagées entre plusieurs ordinateurs/navigateurs** — chacun
  a sa propre copie locale. Pour une utilisation multi-poste réelle (ce que demande un
  vrai cabinet), il faut un **backend** (API + base de données relationnelle) reprenant
  le schéma de `src/lib/seed.js` (patients, rendez-vous, actes, paiements, factures, etc.).
- Les mots de passe sont stockés en clair dans le store de démonstration. En
  production, l'authentification doit être gérée **côté serveur**, avec des mots de
  passe hashés (bcrypt/argon2), des sessions/JWT sécurisés, et idéalement une 2FA pour
  les administrateurs.
- Le module **Imagerie** et **Documents** n'enregistrent que des métadonnées (nom,
  type, date) dans cette démo — l'upload de vrais fichiers nécessite un stockage
  serveur (S3, etc.).
- Le module **SMS** simule l'envoi (les messages sont journalisés) — brancher un vrai
  fournisseur marocain (ex. via une API HTTP) en remplaçant la fonction d'envoi dans
  `src/pages/shared/Sms.jsx`.
- Le **Chat** interne est local à l'appareil (pas de temps réel entre plusieurs postes)
  — un vrai chat multi-poste demande un serveur (WebSocket).

## Ce qui est entièrement fonctionnel et connecté

- Un rendez-vous pris sur le site public apparaît instantanément comme
  **"Demande en ligne"** dans `/admin/online-appointments` et `/assistant/online-appointments`.
- Créer un patient, lui associer des actes (via l'**odontogramme interactif**), puis
  enregistrer un paiement : le **solde restant se recalcule automatiquement**
  (Total = Actes − Remises ; Reste = Total − Paiements), partout où ce patient apparaît
  (fiche patient, paiements, statistiques).
- La **salle d'attente** calcule le temps d'attente en direct à partir de l'heure
  d'arrivée.
- Le **tableau de bord** et les **statistiques** sont calculés à partir des rendez-vous
  et paiements réels du store — jamais de chiffres codés en dur.
- La double réservation d'un même dentiste, même date, même heure est bloquée aussi
  bien côté site public que côté réception.
- Le **rôle Assistante** ne voit ni Staff, ni Paramétrage, ni Comptabilité/Statistiques,
  ni Journal d'activité dans son menu, et ne peut pas modifier le catalogue d'actes.

## Profondeur fonctionnelle par module

Pour rester réaliste sur la portée d'une seule livraison, les modules **cœur** du
métier (Patients, Odontogramme, Rendez-vous, Agenda, Rendez-vous en ligne, Salle
d'attente, Actes, Plan de traitement, Paiements, Factures, Statistiques,
Comptabilité) ont une interface et une logique complètes. Les modules
**périphériques** (Devis, Feuilles de soins, Ordonnances, Imagerie, Prothèses,
Charges, Stock, Fournisseurs, SMS, Tâches, Remarques, Documents) utilisent un même
composant générique de liste/formulaire (`SimpleCrudPage`) — ils sont réellement
fonctionnels (créer/modifier/supprimer, liés au même store) mais avec des champs
plus simples. Dites-moi lequel approfondir en premier (ex. devis avec lignes d'actes
détaillées, upload réel de fichiers, un vrai backend) et je peux le construire.

## Structure du projet

```
src/
  lib/
    store.jsx        — "base de données" (localStorage) + calculs automatiques
    auth.jsx          — session admin/assistante
    seed.js            — données de démonstration
    format.js           — formatage DH / dates
  components/
    layout/               — Sidebar, TopBar, DashboardLayout (admin + assistante)
    public/                — Navbar, Footer, PublicLayout du site vitrine
    patient/                 — PatientDetail (dossier patient) + Odontogram
    appointments/              — Appointments, CalendarPage, OnlineAppointments, WaitingRoom
    finance/                    — Payments, Invoices, Acts
    ui/                          — Modal, DataTable, Badge, StatCard, SimpleCrudPage, Field...
  pages/
    public/         — Accueil, À propos, Soins, Dentistes, Contact, Rendez-vous
    auth/            — Connexions admin / assistante
    admin/            — Modules réservés à l'administrateur
    assistant/         — Tableau de bord + Profil assistante
    shared/             — Patients, SMS, Tâches, Documents, Chat (utilisés par les 2 rôles)
```

---

## Mise en ligne

Voir **DEPLOIEMENT_VERCEL.md** (Vercel + base Turso gratuite).

## Backend (nouveau)

Un backend **Express + SQLite** est fourni dans `/server` : données persistantes, mots de passe hashés (bcrypt),
sessions JWT, rôles admin / assistante appliqués côté serveur, et blocage des doubles réservations.

```bash
npm run setup      # installe le front ET le backend
npm run dev:all    # front (http://localhost:5173) + API (http://localhost:4000)
```

Production : `npm start` compile le front puis le serveur le sert avec l'API sur http://localhost:4000.

- Configuration : copier `server/.env.example` vers `server/.env` (port, `ADMIN_PASSWORD`, `JWT_SECRET`, ...).
- Comptes créés au premier démarrage : `admin` / `1234` et `assistante` / `1234`. **Changez ces mots de passe avant livraison** (`ADMIN_PASSWORD` dans `server/.env`).
- Base : fichier SQLite local `server/data/smilecare.db` par défaut, ou une base Turso en ligne via `DATABASE_URL` (réinitialiser : `npm run reset-db --prefix server`).
- Sans backend lancé, le site fonctionne en **mode local** (données dans le navigateur) ; la barre du haut indique « Serveur connecté » ou « Mode local ».
- Un seul docteur par cabinet : son nom se règle dans **Paramétrage > Nom du docteur** et s'affiche partout (site, agenda, dossiers...).

## Livrer SmileCare à un client

1. `cd server`, copier `.env.example` en `.env`, mettre un `ADMIN_PASSWORD` et un `JWT_SECRET` propres au client. `SEED_DEMO=false` donne un cabinet **vierge** (aucun patient fictif).
2. `npm run setup`, puis `npm start` : le site et l'API tournent sur http://localhost:4000 (en version web, hébergez-le sur un serveur ; en version locale, laissez-le sur l'ordinateur du cabinet).
3. Le client se connecte en admin, ouvre **Paramétrage** et saisit le nom du docteur, le nom du cabinet, l'adresse, le téléphone, l'e-mail et les horaires.
4. Pour une démonstration commerciale avec de fausses données : `SEED_DEMO=true` côté serveur et `VITE_DEMO_DATA=true` au build du front.
