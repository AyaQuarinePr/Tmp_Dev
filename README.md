# Teacher Management Platform

**Étudiante :** Aya QUARINE

**Groupe :** i3fe-g4

**Module :** Développement Full-Stack JavaScript Moderne

L'historique détaillé des séances 1 à 19 est dans [SEANCES.md](SEANCES.md).

## 1. Présentation du projet

Teacher Management Platform, ou TMP, est un backend de gestion d'enseignants.

Les séances 1 à 8 travaillent les données en mémoire. Les séances suivantes
ajoutent un serveur Express, une API REST, puis deux backends indépendants :
MySQL avec Prisma, et MongoDB avec Mongoose. La séance 19 protège les deux
API avec des JWT.

`npm run demo` rejoue encore les démonstrations en mémoire.

## 2. Fonctionnalités principales

- CRUD des enseignants sur l'API SQL et sur l'API MongoDB.
- Filtres `nom` et `bureau`, et tri `sort=nom`.
- Lecture des matières et des messages.
- Authentification JWT et contrôle des rôles `ADMIN` et `USER`.
- CORS ouvert pour le TP local.
- Démonstrations des séances 1 à 8.

## 3. Technologies utilisées

- Node.js et JavaScript, modules ES
- Express 5
- Prisma 6.19.3 et MySQL
- Mongoose 9.13.6 et MongoDB
- jsonwebtoken 9.0.3
- cors
- Postman et Newman

Outils de la séance 15, conservés dans le dépôt :

- `.github/copilot-instructions.md`
- `.github/skills/prisma-repository-pattern/SKILL.md`
- `.agents/skills/` : `prisma-cli`, `prisma-client-api`,
  `prisma-database-setup`, `prisma-orm-setup`
- `skills-lock.json`

Ces skills Prisma officiels décrivent surtout Prisma 7. Le projet reste
en Prisma 6.19.3.

## 4. Architecture du backend

Les deux API suivent la même séparation. Les routes déclarent les chemins.
Les controllers lisent `req` et `res`. Les services appliquent les règles
métier. Les repositories accèdent à la base.

```text
API SQL, port 3000
Routes -> Controllers -> Services -> Repositories -> Prisma -> MySQL

API MongoDB, port 3001
Routes -> Controllers -> Services -> Repositories -> Mongoose -> MongoDB
```

La couche d'authentification commune est dans `src/auth/`.
`src/models/Teacher.js` reste le modèle JavaScript historique des
démonstrations. Les modèles Mongoose sont dans `src/mongodb/models/`.

```text
teacher-manager/
├── .agents/skills/
├── .github/
├── mongodb/
├── postman/
├── prisma/
├── src/
│   ├── app.js
│   ├── auth/
│   ├── controllers/
│   ├── mongodb/
│   ├── repositories/
│   ├── routes/
│   └── services/
├── README.md
└── SEANCES.md
```

## 5. Prérequis

- Node.js et npm
- MySQL, port 3306
- MongoDB Community Server, port 27017
- Postman, pour importer les collections

```bash
node --version
npm --version
```

## 6. Installation

Depuis le dossier du projet :

```bash
npm ci
```

`npm ci` installe exactement les versions de `package-lock.json`.

Configurer `.env` avant les commandes qui se connectent aux bases.
Voir la section suivante.

## 7. Configuration de .env

Copier `.env.example` vers `.env`. Remplacer les valeurs fictives par
l'utilisateur, le mot de passe et le nom de la base MySQL. Ajouter un
`JWT_SECRET` local. Ne pas committer `.env`.

Exemple fictif :

```text
DATABASE_URL="mysql://UTILISATEUR:MOT_DE_PASSE@localhost:3306/tmp"
MONGODB_URI="mongodb://127.0.0.1:27017/tmp"
JWT_SECRET=
JWT_EXPIRES_IN=15m
```

Si `JWT_SECRET` est absent, les deux serveurs refusent de démarrer.

Sous Windows, MySQL enregistre souvent les tables en minuscules :
`teacher`, `subject`, `message`. Sous Linux, les noms peuvent rester
`Teacher`, `Subject`, `Message`. Prisma utilise les noms du schéma,
donc l'API ne change pas. Une requête SQL manuelle doit utiliser les
noms affichés par `SHOW TABLES`. Les migrations déjà appliquées ne
doivent pas être modifiées.

Après la configuration de `.env` :

```bash
npx prisma generate
npx prisma migrate deploy
npm run seed
```

- `npx prisma generate` régénère Prisma Client.
- `npx prisma migrate deploy` applique les quatre migrations existantes.
- `npm run seed` importe les 20 enseignants si leur email n'est pas déjà
  en base. Un second lancement n'ajoute pas de doublon.

Pour une base MongoDB vide, importer les fichiers JSON une fois :

```bash
mongosh --host 127.0.0.1 --port 27017 --file mongodb/importer.js
```

## 8. Démarrage de l'API SQL

Dans un premier terminal :

```bash
npm start
```

L'API SQL écoute sur http://localhost:3000. Elle lit MySQL.

## 9. Démarrage de l'API MongoDB

Dans un second terminal :

```bash
npm run mongo
```

L'API MongoDB écoute sur http://localhost:3001. Elle lit MongoDB.

Les deux serveurs doivent tourner en même temps, dans deux terminaux
différents. L'API SQL n'a pas besoin de MongoDB. L'API MongoDB n'a
pas besoin de MySQL.

## 10. Authentification JWT

`POST /auth/login` reçoit un email et un mot de passe. En cas de succès,
la réponse contient un JWT signé en `HS256`, valable 15 minutes.

Le client renvoie ensuite :

```text
Authorization: Bearer <token>
```

`authenticate` vérifie le token. `authorize("ADMIN")` ou
`authorize("USER")` vérifie le rôle. Un JWT absent, invalide, expiré
ou révoqué répond 401. Un rôle insuffisant répond 403.

`GET /auth/profile` renvoie l'utilisateur connecté, sans mot de passe.
`POST /auth/logout` révoque le `jti` du token courant.

Comptes de démonstration locale, uniquement pour le TP :

| Email | Mot de passe | Rôle |
|---|---|---|
| `admin@tmp.fr` | `secret` | `ADMIN` |
| `user@tmp.fr` | `user123` | `USER` |

Ces comptes fictifs sont dans `src/auth/users.js`. Ils ne conviennent
pas à une production. Les mots de passe ne sont jamais renvoyés dans
une réponse HTTP.

## 11. Routes principales

Les mêmes chemins existent sur les ports 3000 et 3001.

| Méthode | URL | Accès | Succès |
|---|---|---|---|
| GET | `/` | public | 200 |
| GET | `/status` | public | 200, `{"status":"UP"}` |
| GET | `/about` | public | 200 |
| GET | `/api` | public | 200 |
| POST | `/auth/login` | public | 200, JWT |
| GET | `/auth/status` | public | 200 |
| GET | `/auth/profile` | JWT | 200 |
| POST | `/auth/logout` | JWT | 200 |
| GET | `/auth/admin` | ADMIN | 200 |
| GET | `/auth/user` | USER | 200 |
| GET | `/teachers` | JWT | 200 |
| GET | `/teachers/:id` | JWT | 200 |
| POST | `/teachers` | ADMIN | 201 |
| PUT | `/teachers/:id` | ADMIN | 200 |
| DELETE | `/teachers/:id` | ADMIN | 204 |
| GET | `/subjects` | JWT | 200 |
| GET | `/messages` | JWT | 200 |

Filtres SQL et MongoDB : `?nom=more`, `?bureau=B105`, `?sort=nom`.
Le nom est partiel. Le bureau est exact.

Côté SQL, l'identifiant est un entier. Côté MongoDB, c'est un `ObjectId`.
Un identifiant invalide répond 400. Un identifiant absent répond 404.

## 12. Rôles et autorisations

| Route | Visiteur | USER | ADMIN |
|---|---|---|---|
| GET `/`, `/status`, `/about`, `/api` | oui | oui | oui |
| POST `/auth/login` | oui | oui | oui |
| GET `/auth/status` | oui | oui | oui |
| GET `/auth/profile` | non | oui | oui |
| POST `/auth/logout` | non | oui | oui |
| GET `/auth/admin` | non | non | oui |
| GET `/auth/user` | non | oui | non |
| GET `/teachers`, `/teachers/:id` | non | oui | oui |
| GET `/subjects`, `/messages` | non | oui | oui |
| POST `/teachers` | non | non | oui |
| PUT `/teachers/:id` | non | non | oui |
| DELETE `/teachers/:id` | non | non | oui |

Le rôle vient de l'utilisateur identifié côté serveur. Un rôle envoyé
par le client est ignoré.

## 13. Tests Postman et Newman

Démarrer les deux API, puis importer :

- `postman/TMP-API-v1.postman_collection.json`, `baseUrl` = `http://localhost:3000`
- `postman/TMP-MongoDB.postman_collection.json`, `baseUrl` = `http://localhost:3001`

Les collections se connectent avec les comptes de démonstration, puis
enregistrent `adminToken` et `userToken`. Les écritures utilisent un
enseignant temporaire, ensuite supprimé. Les données historiques ne
sont pas modifiées.

```bash
npx newman run postman/TMP-API-v1.postman_collection.json
npx newman run postman/TMP-MongoDB.postman_collection.json
```

Chaque collection contient 54 requêtes et 92 assertions.

## 14. Démonstrations des premières séances

```bash
npm run demo
```

Cette commande rejoue les séances 1 à 8 en mémoire : classes, CRUD
synchrone, recherches, statistiques, import JSON, Promises et
`async` / `await`. Compter un peu plus d'une minute.

## 15. Limites pédagogiques

Les comptes fictifs, les mots de passe en clair dans le code et le CORS
ouvert sont réservés au TP local. Ils ne doivent pas être utilisés en
production.

La liste de révocation des JWT est locale à chaque processus et disparaît
au redémarrage. Une déconnexion sur le port 3000 n'est pas mémorisée par
le port 3001.

Cette version n'ajoute pas d'inscription, d'OAuth, de Passport, de Redis,
ni de refresh token. React n'est pas commencé.

Les manipulations graphiques dans MongoDB Compass n'ont pas été réalisées
depuis ce dépôt. Les recherches de la séance 16 sont dans
`mongodb/recherches.md`.
