# Teacher Manager — TMP API v1

**Étudiante :** Aya QUARINE  
**Groupe :** i3fe-g4

Projet de gestion d'enseignants du module Développement Full-Stack JavaScript
Moderne. Les séances 1 à 8 travaillent les données en mémoire. Les séances 9
et 10 ajoutent un serveur Express. La séance 11 expose un petit CRUD REST.
La séance 12 prépare Prisma et MySQL. La séance 13 complète le schéma :
unicité, dates et relations. La séance 14 branche l'API Express sur MySQL
avec des repositories. La séance 15 sépare les controllers. La séance 16 introduit MongoDB
et le stockage documentaire, sans brancher Express. La séance 17 ajoute le CRUD MongoDB avec Mongoose, sur le port 3001.
La séance 18 ajoute CORS et une authentification simulée, commune aux deux API.
La séance 19 remplace les sessions en mémoire par des JWT.
`npm run demo` continue de travailler en mémoire.

## Prérequis

- Node.js
- npm
- Postman, pour importer la collection de tests
- MongoDB Community Server et MongoDB Compass, à partir de la séance 16

```bash
node --version
npm --version
```

## Commandes

Depuis le dossier du projet, sur une nouvelle installation :

```bash
npm ci
npx prisma generate
npx prisma migrate dev
npm run seed
npm start
npm run mongo
npm run demo
```

- `npm ci` installe exactement les versions de `package-lock.json`.
- `npx prisma generate` régénère Prisma Client.
- `npx prisma migrate dev` applique les migrations sur une base vide.
- `npm run seed` importe les 20 enseignants s'ils ne sont pas déjà en base.
- `npm start` lance l'API SQL sur http://localhost:3000. Les données viennent de MySQL.
- `npm run mongo` lance l'API MongoDB sur http://localhost:3001. Les données viennent de MongoDB.
- `npm run demo` rejoue les séances 1 à 8 en mémoire. Compter un peu plus d'une minute.

Copier `.env.example` vers `.env`, puis remplacer les valeurs fictives
par l'utilisateur, le mot de passe et le nom de la base MySQL.
Ajouter aussi un `JWT_SECRET` local. Ne pas committer `.env`.

Exemple fictif :

```text
DATABASE_URL="mysql://UTILISATEUR:MOT_DE_PASSE@localhost:3306/tmp"
MONGODB_URI="mongodb://127.0.0.1:27017/tmp"
JWT_SECRET=
JWT_EXPIRES_IN=15m
```

Sous Windows, MySQL enregistre souvent les tables en minuscules :
`teacher`, `subject`, `message`. Sous Linux, les noms peuvent rester
`Teacher`, `Subject`, `Message`. Prisma utilise les noms du schéma,
donc l'API ne change pas. Une requête SQL manuelle doit utiliser les
noms affichés par `SHOW TABLES`.

Pour rejouer la collection :

```bash
npx newman run postman/TMP-API-v1.postman_collection.json
```

## Arborescence

```text
teacher-manager/
├── .agents/
│   └── skills/
├── .env.example
├── .github/
│   ├── copilot-instructions.md
│   └── skills/
│       └── prisma-repository-pattern/
│           └── SKILL.md
├── .gitignore
├── package.json
├── postman/
│   ├── TMP-API-v1.postman_collection.json
│   └── TMP-MongoDB.postman_collection.json
├── prisma/
│   ├── schema.prisma
│   ├── seed.js
│   └── migrations/
├── README.md
├── skills-lock.json
└── src/
    ├── app.js
    ├── demo.js
    ├── auth/
    │   ├── users.js
    │   ├── roles.js
    │   ├── authService.js
    │   ├── authController.js
    │   ├── authRoutes.js
    │   ├── authenticate.js
    │   └── authorize.js
    ├── config.js
    ├── config/
    │   ├── prisma.js
    │   └── loadEnv.js
    ├── controllers/
    │   ├── teacherController.js
    │   ├── subjectController.js
    │   └── messageController.js
    ├── data/
    ├── models/
    │   └── Teacher.js
    ├── repositories/
    │   ├── TeacherRepository.js
    │   ├── SubjectRepository.js
    │   └── MessageRepository.js
    ├── services/
    │   ├── TeacherManager.js
    │   ├── AsyncTeacherManager.js
    │   ├── TeacherService.js
    │   ├── SubjectService.js
    │   └── MessageService.js
    ├── routes/
    │   ├── teacherRoutes.js
    │   ├── subjectRoutes.js
    │   └── messageRoutes.js
    ├── modules/
    └── utils/
```

`TeacherManager` reste utilisé par `npm run demo`. L'API Express passe par
les routes, les controllers, les services, les repositories, puis Prisma.

## Routes

| Méthode | URL | Succès | Erreurs |
|---|---|---|---|
| GET | `/` | 200, message JSON | |
| GET | `/teachers` | 200, liste | 400 si un filtre est répété, 401 JWT absent |
| GET | `/teachers/:id` | 200, un enseignant | 400 id invalide, 401 JWT absent, 404 absent |
| POST | `/teachers` | 201, enseignant créé | 400 données invalides, 401 JWT absent, 403 rôle USER, 409 email déjà utilisé |
| PUT | `/teachers/:id` | 200, enseignant modifié | 400 données ou id, 401 JWT absent, 403 rôle USER, 404 absent, 409 email déjà utilisé |
| DELETE | `/teachers/:id` | 204, sans corps | 400 id invalide, 401 JWT absent, 403 rôle USER, 404 absent, 409 relation |
| POST | `/auth/login` | 200, JWT | 400 données invalides, 401 identifiants invalides |
| GET | `/auth/status` | 200, état de l'authentification | |
| GET | `/auth/profile` | 200, profil public | 401 JWT absent ou invalide |
| GET | `/auth/admin` | 200, rôle ADMIN | 401, 403 |
| GET | `/auth/user` | 200, rôle USER | 401, 403 |
| POST | `/auth/logout` | 200, déconnexion réussie | 401 JWT absent ou invalide |
| GET | `/subjects` | 200, matières | 401 JWT absent |
| GET | `/messages` | 200, messages | 401 JWT absent |
| GET | `/status` | 200, `{"status":"UP"}` | |
| GET | `/about` | 200, nom et version | |
| GET | `/api` | 200, liste des routes | |

Filtres : `?nom=more`, `?bureau=B105`, `?nom=du&bureau=B105`, `?sort=nom`,
`?bureau=B105&sort=nom`. Le nom est partiel. Le bureau est exact. MySQL
ignore la casse avec la collation `utf8mb4_unicode_ci`.

Pour un POST, les champs obligatoires sont `nom`, `prenom`, `email` et
`bureau`. Le téléphone est optionnel. MySQL génère l'identifiant.
Un id envoyé par le client est ignoré. Les identifiants ne recommencent
pas forcément à 1.

## Exemples

Création :

Depuis la séance 19, la lecture et l'écriture demandent un JWT.
Se connecter d'abord avec `POST /auth/login`, puis envoyer
`Authorization: Bearer <token>`. Seul un ADMIN peut créer ou modifier.

```bash
curl -X POST http://localhost:3000/teachers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d "{\"nom\":\"Martin\",\"prenom\":\"Paul\",\"email\":\"paul@tmp.fr\",\"bureau\":\"B204\"}"
```

Modification du bureau seulement :

```bash
curl -X PUT http://localhost:3000/teachers/ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d "{\"bureau\":\"C310\"}"
```

## Codes HTTP

| Code | Usage |
|---|---|
| 200 | Lecture ou modification réussie |
| 201 | Création réussie |
| 204 | Suppression réussie, réponse vide |
| 400 | Id ou données invalides |
| 401 | JWT absent, invalide, expiré, ou identifiants invalides |
| 403 | Utilisateur authentifié, mais rôle insuffisant |
| 404 | Enseignant introuvable, ou route inconnue |
| 409 | Email déjà utilisé, ou relation qui bloque l'opération |
| 500 | Erreur interne inattendue |

`req.params` lit l'identifiant dans l'URL. `req.query` lit les filtres après
le `?`. `req.body` lit le JSON envoyé, grâce à `express.json()`.

## Postman

1. Démarrer le serveur avec `npm start`.
2. Dans Postman : Import, puis choisir
   `postman/TMP-API-v1.postman_collection.json`.
3. La variable `baseUrl` vaut `http://localhost:3000`.
4. La collection se connecte avec les comptes fictifs, puis enregistre
   `adminToken` et `userToken`.
5. Les écritures utilisent un enseignant temporaire. L'id retourné est
   enregistré dans `teacherId`. Cet id n'est pas forcément 21.
6. Chaque requête vérifie le statut HTTP. Après la suppression, une
   relecture doit répondre 404.

## Séances précédentes

`npm run demo` conserve les classes, le CRUD synchrone, les recherches, les
statistiques, l'import JSON, les Promises et `async` / `await`.

## Séance 12

Cette séance prépare la base de données. Prisma n'est pas encore branché
sur les routes Express. Les 20 enseignants restent en mémoire.

### Prérequis MySQL

Il faut un serveur MySQL démarré, en local, sur le port 3306. Le projet ne
fournit pas d'identifiant : chacun utilise son propre utilisateur et son
propre mot de passe.

1. Installer MySQL Community Server, ou XAMPP / Wamp si MySQL est déjà
   livré avec.
2. Démarrer le service MySQL.
3. Créer une base, par exemple `tmp`.
4. Copier `.env.example` vers `.env`.
5. Remplacer `UTILISATEUR` et `MOT_DE_PASSE` par les vrais identifiants.

Exemple fictif, à ne pas utiliser tel quel :

```text
DATABASE_URL="mysql://UTILISATEUR:MOT_DE_PASSE@localhost:3306/tmp"
```

`.env` est ignoré par Git. Ne pas y mettre un mot de passe dans un commit.

### Installation

```bash
npm install
```

Les paquets de cette séance sont `prisma` et `@prisma/client`, en version
6.19.3. Le projet reste en JavaScript, avec les modules ES.

### Migrations et client

Deux migrations sont déjà écrites dans `prisma/migrations`. Elles ne sont
pas encore appliquées tant que MySQL n'est pas joignable.

Quand la base répond, appliquer les migrations puis régénérer le client :

```bash
npx prisma validate
npx prisma migrate dev
npx prisma generate
```

`npx prisma migrate status` indique si les migrations sont appliquées.

### Modèles

- `Teacher` : id, nom, prenom, email, bureau, createdAt, updatedAt.
- `Message` : id, title, content, createdAt.
- `Subject` : id, code, title, hours, teacherId.

### Relation

Un enseignant a plusieurs matières : `subjects Subject[]` dans `Teacher`.
Une matière pointe vers son enseignant avec `teacherId` et
`@relation(fields: [teacherId], references: [id])`.

La clé étrangère est `Subject.teacherId` vers `Teacher.id`.

## Séance 13 — Modélisation avancée avec Prisma

Cette séance complète les modèles. Le branchement de l'API sur MySQL
est fait à la séance 14.

### Modifications du schéma

- `Teacher.email` est unique.
- `Subject.code` est unique.
- `Subject.description` est facultative.
- `Subject` et `Message` ont `createdAt` et `updatedAt`.
- Un message peut pointer vers une matière avec `subjectId`, ou rester
  indépendant si `subjectId` est vide.

### Dates automatiques

`createdAt DateTime @default(now())` enregistre la date de création.
`updatedAt DateTime @updatedAt` change à chaque modification faite avec
Prisma Client.

### Relations

Un enseignant enseigne plusieurs matières. Une matière appartient à un
enseignant : `teacherId` vers `Teacher.id`.

Une matière peut avoir plusieurs messages. Un message concerne au plus une
matière : `subjectId` est facultatif.

### Modèle relationnel

```mermaid
erDiagram
  Teacher ||--o{ Subject : enseigne
  Subject |o--o{ Message : concerne

  Teacher {
    Int id PK
    String nom
    String prenom
    String email UK
    String bureau
    DateTime createdAt
    DateTime updatedAt
  }

  Subject {
    Int id PK
    String code UK
    String title
    Int hours
    String description
    Int teacherId FK
    DateTime createdAt
    DateTime updatedAt
  }

  Message {
    Int id PK
    String title
    String content
    Int subjectId FK
    DateTime createdAt
    DateTime updatedAt
  }
```

`PK` est la clé primaire, `FK` la clé étrangère, `UK` une contrainte
d'unicité. `subjectId` peut être vide.

### Commandes

```bash
npx prisma validate
npx prisma migrate dev --name add_constraints_and_relations
npx prisma generate
npx prisma studio
```

La migration de cette séance s'appelle `add_constraints_and_relations`.
Elle s'ajoute aux deux migrations de la séance 12, sans les modifier.

## Séance 14 — CRUD Prisma et Repository Pattern

L'API ne lit plus le tableau en mémoire. Une création reste dans MySQL
après le redémarrage du serveur.

### Architecture

```mermaid
flowchart LR
  Postman --> Express
  Express --> TeacherRoutes
  TeacherRoutes --> TeacherService
  TeacherService --> TeacherRepository
  TeacherRepository --> PrismaClient
  PrismaClient --> MySQL
```

Le repository parle uniquement à Prisma. Le service valide les données et
appelle le repository. Les routes lisent la requête et renvoient le JSON.

### Commandes

```bash
npx prisma migrate dev --name add_teacher_telephone
npx prisma generate
npm run seed
npx prisma studio
```

Le seed peut être relancé : un email déjà présent n'est pas recréé. Il ne
s'exécute pas tout seul au démarrage. Les matières ne sont pas importées,
car une matière doit être liée à un enseignant et le catalogue précédent
ne contenait pas cette association.

### Routes

Les routes de la séance 11 restent les mêmes. `GET /subjects` et
`GET /messages` lisent maintenant MySQL.

### Persistance

Créer un enseignant avec `POST /teachers`, arrêter le serveur, le relancer,
puis relire le même identifiant. L'enseignant doit encore être présent.

## Séance 15 — Développement avec des IA agentiques

Cette séance sépare les responsabilités HTTP. Les routes ne traitent plus
la requête. Les controllers lisent `req` et `res`. Les services gardent
les règles métier. Les repositories restent le seul accès à Prisma.

### Instructions personnalisées

Le fichier `.github/copilot-instructions.md` fixe la stack, l'architecture
en couches, le singleton Prisma et les codes d'erreur. Un agent qui lit
ce fichier doit respecter Routes -> Controllers -> Services ->
Repositories -> Prisma.

### Agent Skills

Un skill décrit une procédure réutilisable. Le skill personnalisé
`.github/skills/prisma-repository-pattern/SKILL.md` indique comment
analyser, développer et tester un CRUD TMP.

Les skills officiels installés localement sont :

- `prisma-cli`
- `prisma-client-api`
- `prisma-database-setup`
- `prisma-orm-setup`

Ils se trouvent dans `.agents/skills/`. `prisma-cli` et
`prisma-client-api` décrivent Prisma 7. Le projet reste en Prisma 6.19.3.
`prisma-database-setup` est un ancien nom conservé pour le support.
`prisma-orm-setup` est le nom actuel. Pour une application Prisma 6 SQL,
il demande de conserver le générateur, l'URL du schéma et l'initialisation
du client déjà en place.

### Architecture

```mermaid
flowchart LR
  Postman --> Express
  Express --> Routes
  Routes --> Controllers
  Controllers --> Services
  Services --> Repositories
  Repositories --> PrismaClient
  PrismaClient --> MySQL
```

Teacher, Subject et Message suivent cette séparation. Seul Teacher expose
le CRUD complet. Subject et Message gardent `GET /subjects` et
`GET /messages`.

### Délégation et outils

Dans le terminal : sauvegarde Git locale, installation des skills avec
`npx skills add`, `npx prisma validate`, `npx prisma generate`,
`npx prisma migrate status`, `npm start`, `npm run demo` et Newman.

Dans Cursor : audit du projet, création des instructions, du skill
personnalisé, des controllers et des services, puis revue du découpage.

Dans VS Code : la détection Copilot des skills, le mode Agent et
`Chat: Configure Skills` restent des vérifications manuelles. Elles n'ont
pas été réalisées dans cette séance depuis Cursor.

### Vérifications

- Une seule instance de `PrismaClient`.
- Aucun appel Prisma dans les routes et les controllers.
- Aucun `req` ni `res` dans les services et les repositories.
- `GET /subjects` et `GET /messages` répondent toujours 200.
- Newman : 32 requêtes et 64 assertions.
- Les quatre migrations SQL précédentes sont inchangées.

## Séance 16 — Introduction à MongoDB et NoSQL

Cette séance découvre MongoDB. L'API Express reste branchée sur Prisma
et MySQL. Mongoose n'est pas installé.

### MongoDB et bases documentaires

MongoDB est un système de gestion de base de données NoSQL. Les données
sont stockées sous forme de documents, regroupés dans des collections.

Une base SQL range les données dans des tables au schéma fixe. Une base
NoSQL documentaire accepte des documents de structures différentes dans
la même collection. Un enseignant peut avoir un tableau `competences`.
Un autre peut avoir un tableau `certifications`. Un troisième peut
n'avoir aucun de ces champs.

### JSON et BSON

JSON est le format texte utilisé pour écrire et échanger les documents,
par exemple dans `mongodb/data/teachers.json`. BSON est le format
binaire utilisé par MongoDB pour stocker ces documents. Il reprend les
types JSON et ajoute notamment `ObjectId`, les dates et les nombres.
Dans Compass, un document BSON se lit comme du JSON.

### Table, collection, ligne, document

| SQL / MySQL | NoSQL / MongoDB |
|---|---|
| Base de données | Base de données |
| Table | Collection |
| Ligne | Document |
| Colonne | Champ |
| Clé primaire numérique | `_id` de type `ObjectId` |
| Schéma fixe | Structure souple |

### Documents imbriqués

Un document peut contenir un tableau ou un objet. `competences` est un
tableau de textes. `certifications` est un tableau d'objets, chacun
avec un champ `nom`. Ces champs imbriqués n'existent que sur certains
enseignants. C'est cette souplesse qui distingue le stockage
documentaire d'une table SQL.

### MongoDB Compass

Compass est l'interface graphique de MongoDB. Elle permet de parcourir
les bases, d'importer des fichiers JSON, de filtrer, trier, projeter
et modifier des documents.

Connexion locale :

```text
mongodb://127.0.0.1:27017
```

### Collections du projet TMP

La base MongoDB de cette séance s'appelle `tmp`. Elle contient :

- `teachers` : 20 enseignants, emails distincts ;
- `subjects` : 5 matières, codes distincts, `hours` numérique ;
- `messages` : 3 messages, avec `title` et `content`.

Les fichiers sources sont dans `mongodb/data/`. Ils n'imposent pas
d'identifiant numérique. MongoDB génère `_id`.

Jean Dupont a le champ `competences`. Sophie Martin a le champ
`certifications`. Les autres enseignants n'ont pas ces champs.

### Démarrage

Sur cette machine, MongoDB Community 8.2.1 tourne comme service Windows
`MongoDB`, uniquement sur `127.0.0.1:27017`.

```powershell
Get-Service MongoDB
Start-Service MongoDB
& "C:\Program Files\MongoDB\Server\8.2\bin\mongosh.exe" --host 127.0.0.1 --port 27017
```

Les fichiers physiques de la base restent hors du projet Git, dans
`C:\Program Files\MongoDB\Server\8.2\data`.

### Import des fichiers JSON

Depuis le dossier du projet :

```powershell
& "C:\Program Files\MongoDB\Server\8.2\bin\mongosh.exe" --host 127.0.0.1 --port 27017 --file mongodb/importer.js
```

Le script crée les collections si elles manquent. Il n'insère un
enseignant que si l'email est absent, une matière que si le code est
absent, un message que si le titre et le contenu sont absents. Une
deuxième exécution n'ajoute pas de doublon. Aucune collection n'est
vidée.

Dans Compass, l'import se fait aussi collection par collection, avec
**Add Data** puis **Import JSON or CSV file**.

### Recherches

Les 16 exemples, avec Filter, Project, Sort et le résultat obtenu,
sont dans `mongodb/recherches.md`.

Les tests de cette séance ont été exécutés avec `mongosh`. Compass
sert à coller les mêmes filtres dans l'interface. Les manipulations
Compass n'ont pas été réalisées ici : connexion, parcours des
collections, saisie des filtres et CRUD graphique restent à faire
dans Compass.

Exemples de filtres à coller dans Compass, collection `teachers` :

```javascript
{ nom: "Dupont" }
{ bureau: "B105" }
{ competences: "React" }
{ "certifications.nom": "AWS" }
```

Collection `subjects` :

```javascript
{ hours: { $gt: 20 } }
{ hours: { $gte: 15, $lte: 25 } }
```

### Comparaison MySQL et MongoDB

| Critère | MySQL dans TMP | MongoDB dans cette séance |
|---|---|---|
| Modèle | Tables liées | Documents indépendants |
| Schéma | Colonnes obligatoires | Champs variables selon le document |
| Identifiant | Entier auto-incrémenté | `ObjectId` |
| Accès actuel | Prisma, Express | Compass, `mongosh`, `mongoimport` |
| Rôle | API REST déjà en service | Découverte du stockage documentaire |

MySQL reste la base de l'API. MongoDB sert ici à observer une autre
façon de ranger les mêmes notions : enseignants, matières et messages.

## Séance 17 — Mongoose et CRUD NoSQL

### ODM, Schema et Model

Un ODM, Object Document Mapper, relie les objets JavaScript aux
documents MongoDB. Mongoose est l'ODM utilisé ici.

Le Schema décrit les champs, les types et les validations.
Le Model permet de lire et d'écrire les documents d'une collection.

`src/models/Teacher.js` reste le modèle JavaScript historique.
Les modèles Mongoose sont dans `src/mongodb/models/`.

### Connexion MongoDB

`src/mongodb/config/database.js` ouvre une seule connexion vers
`mongodb://127.0.0.1:27017/tmp`, ou vers `MONGODB_URI` si cette
variable est définie. `DATABASE_URL` reste réservée à Prisma.

L'API MongoDB attend cette connexion avant `app.listen()`.

### Repository Pattern

Les repositories isolent les accès Mongoose. Les controllers
n'appellent jamais les modèles directement.

```text
Routes -> Controllers -> Services -> Repositories -> Mongoose -> MongoDB
```

### Validations

Les services refusent les chaînes vides, les champs interdits
(`_id`, `id`, `__v`, `createdAt`, `updatedAt`) et les opérateurs
MongoDB envoyés par le client. Mongoose contrôle ensuite le
format de l'email, les champs obligatoires et `hours`.

### ObjectId

MongoDB identifie un document avec un `ObjectId`, par exemple
`6b2a8ed5e2be4605e3cebea4`. Ce n'est pas un entier SQL.
Un identifiant invalide renvoie 400. Un `ObjectId` valide mais
absent renvoie 404.

### Timestamps

`timestamps: true` ajoute `createdAt` et `updatedAt` aux nouveaux
documents. Les documents historiques de la séance 16 n'ont pas
été réécrits pour leur ajouter ces dates.

### Installation et démarrage

```bash
npm install
npm start
npm run mongo
```

- `npm start` lance l'API SQL sur http://localhost:3000
- `npm run mongo` lance l'API MongoDB sur http://localhost:3001

Les deux serveurs peuvent tourner en même temps. L'API SQL
n'a pas besoin de MongoDB. L'API MongoDB n'a pas besoin de MySQL.

### Routes disponibles

| Méthode | Chemin | Résultat |
|---|---|---|
| GET | `/teachers` | Liste, JWT requis, filtres `nom`, `bureau`, `sort=nom` |
| GET | `/teachers/:id` | Un enseignant par `ObjectId`, JWT requis |
| POST | `/teachers` | Création, 201, rôle ADMIN |
| PUT | `/teachers/:id` | Modification partielle, rôle ADMIN |
| DELETE | `/teachers/:id` | Suppression, 204 sans corps, rôle ADMIN |
| GET | `/subjects` | Les 5 matières, JWT requis |
| GET | `/messages` | Les 3 messages, JWT requis |
| GET | `/status` | `{ "status": "UP" }` |

### Tests Postman

Importer `postman/TMP-MongoDB.postman_collection.json`.
`baseUrl` vaut `http://localhost:3001`. La création enregistre
l'`ObjectId` dans `teacherId` et utilise un email unique.

```bash
npx newman run postman/TMP-MongoDB.postman_collection.json
npx newman run postman/TMP-API-v1.postman_collection.json
```

### Vérification Compass

Dans Compass, connexion `mongodb://127.0.0.1:27017`, base `tmp` :

- `teachers` : 20 documents, emails distincts
- `subjects` : 5 documents
- `messages` : 3 documents
- Dupont conserve `competences`
- Martin conserve `certifications`

Les tests de cette séance ont été exécutés avec Newman, `mongosh`
et les repositories. Le parcours graphique Compass reste à faire
dans l'interface.

### Comparaison Prisma et Mongoose

| Critère | Prisma / MySQL | Mongoose / MongoDB |
|---|---|---|
| Rôle | ORM SQL | ODM documentaire |
| Schéma | `prisma/schema.prisma` | Schema Mongoose |
| Identifiant | entier auto-incrémenté | `ObjectId` |
| Accès | Prisma Client | Model Mongoose |
| Port API | 3000 | 3001 |

### Tableau CRUD

| Opération | Prisma | Mongoose |
|---|---|---|
| Lire la liste | `findMany()` | `find()` |
| Lire un document | `findUnique()` | `findById()` |
| Créer | `create()` | `create()` |
| Modifier | `update()` | `findByIdAndUpdate()` |
| Supprimer | `delete()` | `findByIdAndDelete()` |

### Deux architectures

```mermaid
flowchart LR
  subgraph sql [API SQL port 3000]
    SqlExpress[Express] --> SqlControllers[Controllers]
    SqlControllers --> SqlServices[Services]
    SqlServices --> SqlRepos[Repositories Prisma]
    SqlRepos --> PrismaClient[Prisma Client]
    PrismaClient --> MySQL[(MySQL)]
  end

  subgraph nosql [API MongoDB port 3001]
    MongoExpress[Express] --> MongoControllers[Controllers]
    MongoControllers --> MongoServices[Services]
    MongoServices --> MongoRepos[Repositories Mongoose]
    MongoRepos --> Models[Models]
    Models --> MongoDB[(MongoDB)]
  end
```

## Séance 18 — Sécurisation des API, CORS et introduction à l'authentification

### Objectif

Cette séance protège les ressources de l'API. Elle introduit
l'authentification, l'autorisation, CORS et les rôles.
L'implémentation reste une simulation locale. JWT appartient
à la séance 19.

### Authentification et autorisation

L'authentification identifie l'utilisateur. Ici, le client envoie
un email et un mot de passe à `POST /auth/login`.

L'autorisation décide ensuite ce que cet utilisateur peut faire.
Un visiteur peut lire. Un utilisateur `USER` peut créer et modifier.
Seul un `ADMIN` peut supprimer un enseignant.

### CORS et Same-Origin Policy

La Same-Origin Policy est une règle du navigateur. Une page servie
depuis une origine, par exemple `http://localhost:5173`, ne peut pas
lire librement la réponse d'une autre origine, par exemple
`http://localhost:3000`.

CORS, Cross-Origin Resource Sharing, permet au serveur d'indiquer
au navigateur quelles origines peuvent lire la réponse. Les deux
API utilisent :

```js
import cors from "cors";
app.use(cors());
```

Cette configuration ouverte correspond au TP local. Elle autorise
toutes les origines. Ce n'est pas une configuration de production.

CORS est appliqué par le navigateur. Il ne remplace pas le contrôle
d'accès côté serveur. Postman peut inspecter les headers, mais il
n'applique pas les restrictions CORS comme un navigateur.

Le middleware `cors()` est placé avant les routes. Les requêtes
`OPTIONS` de préflight ne passent pas par `checkAuth`.

### Utilisateurs fictifs et rôles

Les utilisateurs restent en mémoire. Aucune table `User` n'a été
créée, et `schema.prisma` n'a pas été modifié.

| Email | Mot de passe | Rôle |
|---|---|---|
| `admin@tmp.fr` | `secret` | `ADMIN` |
| `user@tmp.fr` | `user123` | `USER` |

Ces comptes servent uniquement au TP. Les mots de passe ne sont
jamais renvoyés dans une réponse HTTP, ni écrits dans les logs.

Le rôle vient toujours de la liste côté serveur. Un rôle envoyé
dans le body, la query ou un header client est ignoré.

### Routes d'authentification

| Méthode | Chemin | Résultat |
|---|---|---|
| POST | `/auth/login` | 200 et `sessionId`, 400 si les données sont invalides, 401 si les identifiants sont incorrects |
| GET | `/auth/status` | 200, `authenticated` vrai ou faux |
| POST | `/auth/logout` | 200 si la session est valide, 401 sinon |

`GET /status` reste la route qui indique seulement l'état du serveur.

Succès de connexion :

```json
{
  "message": "Connexion autorisée",
  "sessionId": "identifiant-temporaire"
}
```

Échec d'identifiants :

```json
{
  "error": "Identifiants invalides"
}
```

### Sessions temporaires

Après une connexion réussie, le serveur crée un identifiant avec
`randomUUID()` et le conserve dans une `Map` en mémoire. La session
contient l'email, le rôle et une date d'expiration. Elle ne contient
pas le mot de passe.

Le client renvoie ensuite :

```text
Authorization: Bearer <sessionId>
```

Ce n'est pas un JWT. C'est une session opaque, locale, sans
persistance en base. Par défaut, elle expire au bout de 30 minutes.
`SESSION_TTL_MS` permet de réduire cette durée pour un test.

Les deux API tournent dans deux processus. Une session créée sur
le port 3000 n'existe pas sur le port 3001.

Il n'y a pas de variable globale `currentUser`. Deux clients peuvent
être connectés en même temps. La déconnexion d'un utilisateur ne
ferme pas la session de l'autre.

### Middlewares

`checkAuth` lit le header `Authorization`, vérifie le format
`Bearer`, retrouve la session, contrôle l'expiration, puis place
l'utilisateur dans `req.user`. Sinon, la réponse est 401.

`checkRole("ADMIN")` lit uniquement `req.user.role`. Si le rôle
est insuffisant, la réponse est 403.

```js
router.delete("/:id", checkAuth, checkRole("ADMIN"), deleteTeacher);
```

### Matrice des permissions

| Route | Visiteur | USER | ADMIN |
|---|---|---|---|
| GET `/`, `/status`, `/about`, `/api` | oui | oui | oui |
| GET `/teachers`, `/teachers/:id` | oui | oui | oui |
| GET `/subjects`, `/messages` | oui | oui | oui |
| POST `/auth/login` | oui | oui | oui |
| GET `/auth/status` | oui | oui | oui |
| POST `/auth/logout` | non | oui | oui |
| POST `/teachers` | non | oui | oui |
| PUT `/teachers/:id` | non | oui | oui |
| DELETE `/teachers/:id` | non | non | oui |

Les restrictions supplémentaires sur POST et PUT illustrent les
niveaux d'accès. Le support demandait surtout une lecture publique
et une suppression protégée.

### Tests Postman

Les deux collections sont organisées ainsi :

1. Public
2. Authentification
3. Utilisateur standard
4. Administrateur
5. CRUD
6. Erreurs
7. Déconnexion
8. CORS

```bash
npx newman run postman/TMP-API-v1.postman_collection.json
npx newman run postman/TMP-MongoDB.postman_collection.json
```

Les écritures créent un enseignant temporaire, puis le suppriment.
Les enseignants historiques ne sont pas modifiés.

### Limites

Cette simulation est destinée uniquement au TP local. Les comptes
fictifs, les mots de passe en clair dans le code et le CORS ouvert
ne doivent pas être utilisés en production.

Les sessions disparaissent au redémarrage du serveur. Elles ne sont
pas partagées entre l'API SQL et l'API MongoDB.

La séance 19 remplace ensuite ces sessions par des JWT.
Cette séance n'installait pas `jsonwebtoken`, `bcrypt`,
`passport` ni `express-session`.

## Séance 19 — Authentification JWT

### Définition

Un JWT, JSON Web Token, est un jeton signé. Le serveur le crée
après une connexion réussie. Le client le renvoie ensuite dans
le header `Authorization`.

Le jeton a trois parties, séparées par des points :

- le header, qui indique le type et l'algorithme, ici `HS256`
- le payload, qui contient les informations utiles
- la signature, qui permet de vérifier l'intégrité

La signature ne chiffre pas le payload. Toute personne qui possède
le token peut lire son contenu. Le mot de passe n'y figure jamais.

### Génération et vérification

`jwt.sign()` crée le token avec `JWT_SECRET`, l'algorithme `HS256`,
l'émetteur `tmp-api`, le destinataire `tmp-client` et une durée
de 15 minutes.

`jwt.verify()` contrôle la signature, l'algorithme, l'expiration,
l'issuer et l'audience. `jwt.decode()` ne sert pas à autoriser
une requête, car il lit le contenu sans vérifier la signature.

`JWT_SECRET` reste uniquement dans `.env`. Si cette variable est
absente, le serveur refuse de démarrer.

### Login et header Authorization

`POST /auth/login` conserve la validation de la séance 18.
En cas de succès :

```json
{
  "message": "Connexion autorisée",
  "token": "jwt-signe"
}
```

Le client envoie ensuite :

```text
Authorization: Bearer <token>
```

### Middlewares

`authenticate` lit le header, extrait le Bearer token, appelle
`verifyToken()`, vérifie que l'utilisateur existe encore, que le
rôle correspond et que le `jti` n'est pas révoqué. Puis il place
les informations publiques dans `req.user`. Sinon, la réponse est 401.

`authorize(role)` vérifie `req.user`. Si l'utilisateur n'est pas
identifié, la réponse est 401. Si le rôle est insuffisant, la
réponse est 403.

```js
router.get("/", authenticate, findAll);
router.post("/", authenticate, authorize("ADMIN"), create);
```

401 signifie que l'identité n'est pas prouvée.
403 signifie que l'utilisateur est connu, mais n'a pas le droit.

### Profil et routes de rôle

`GET /auth/profile` renvoie l'utilisateur connecté :

```json
{
  "id": 1,
  "email": "admin@tmp.fr",
  "role": "ADMIN"
}
```

`GET /auth/admin` est réservée au rôle `ADMIN`.
`GET /auth/user` est réservée au rôle `USER`.
Ces deux routes montrent la vérification d'un rôle précis.

### Déconnexion

Un JWT autonome reste valide jusqu'à son expiration, même si le
client l'oublie. Pour conserver une déconnexion immédiate, le
serveur enregistre le `jti` dans une petite `Map` de révocation,
avec la date d'expiration. Les tokens complets ne sont pas stockés.
Les entrées expirées sont nettoyées.

Cette liste est locale à chaque processus et disparaît au
redémarrage. Elle ne stocke pas les sessions actives.

Les deux API utilisent le même secret et la même convention.
Un token signé peut donc être vérifié par les deux processus.
En revanche, une déconnexion n'est mémorisée que par l'API qui
a reçu le logout.

### Cycle d'une requête protégée

```mermaid
flowchart TD
  Login[Login] --> Jwt[JWT]
  Jwt --> Header[Authorization Bearer]
  Header --> Auth[authenticate]
  Auth --> Role[authorize]
  Role --> Resource[Ressource]
```

### Refresh Token

Un access token de 15 minutes limite la durée d'un vol de jeton.
Quand il expire, le client devrait se reconnecter. Un refresh
token, plus long, permettrait d'obtenir un nouvel access token
sans redemander le mot de passe.

Le refresh token doit être stocké et révocable côté serveur.
Cette séance explique seulement ce principe. Aucune route
`/auth/refresh` n'est implémentée.

### Matrice des permissions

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

Par rapport à la séance 18, `USER` peut désormais uniquement
consulter les ressources métier.

### Configuration des deux API

Les deux serveurs chargent `.env`, vérifient `JWT_SECRET`, puis
montent CORS avant les routes. Les requêtes `OPTIONS` ne passent
pas par `authenticate`.

```bash
npm start
npm run mongo
```

### Tests Postman

Les collections sont organisées ainsi :

1. Routes publiques
2. Login et génération JWT
3. Profil utilisateur
4. Validation des tokens
5. Autorisations USER
6. Autorisations ADMIN
7. CRUD
8. Erreurs
9. Logout
10. CORS

```bash
npx newman run postman/TMP-API-v1.postman_collection.json
npx newman run postman/TMP-MongoDB.postman_collection.json
```

Les variables `adminToken` et `userToken` sont remplies après
le login. Aucun token réel n'est enregistré dans les fichiers
exportés.

### Limites

Les utilisateurs fictifs et leurs mots de passe en clair sont
réservés au TP local. Ils ne conviennent pas à une production.

Cette séance n'ajoute pas d'inscription, d'OAuth, de Passport,
de Redis, ni de refresh token complet. React n'est pas commencé.
