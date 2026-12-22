# Teacher Manager — TMP API v1

**Étudiante :** Aya QUARINE  
**Groupe :** i3fe-g4

Projet de gestion d'enseignants du module Développement Full-Stack JavaScript
Moderne. Les séances 1 à 8 travaillent les données en mémoire. Les séances 9
et 10 ajoutent un serveur Express. La séance 11 expose un petit CRUD REST.
La séance 12 prépare Prisma et MySQL. La séance 13 complète le schéma :
unicité, dates et relations. La séance 14 branche l'API Express sur MySQL
avec des repositories. `npm run demo` continue de travailler en mémoire.

## Prérequis

- Node.js
- npm
- Postman, pour importer la collection de tests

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
npm run demo
```

- `npm ci` installe exactement les versions de `package-lock.json`.
- `npx prisma generate` régénère Prisma Client.
- `npx prisma migrate dev` applique les migrations sur une base vide.
- `npm run seed` importe les 20 enseignants s'ils ne sont pas déjà en base.
- `npm start` lance l'API sur http://localhost:3000. Les données viennent de MySQL.
- `npm run demo` rejoue les séances 1 à 8 en mémoire. Compter un peu plus d'une minute.

Copier `.env.example` vers `.env`, puis remplacer les valeurs fictives
par l'utilisateur, le mot de passe et le nom de la base MySQL.
Ne pas committer `.env`.

Exemple fictif :

```text
DATABASE_URL="mysql://UTILISATEUR:MOT_DE_PASSE@localhost:3306/tmp"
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
├── .env.example
├── .gitignore
├── package.json
├── postman/
│   └── TMP-API-v1.postman_collection.json
├── prisma/
│   ├── schema.prisma
│   ├── seed.js
│   └── migrations/
├── README.md
└── src/
    ├── app.js
    ├── demo.js
    ├── config.js
    ├── config/
    │   └── prisma.js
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
    │   └── TeacherService.js
    ├── routes/
    │   ├── teacherRoutes.js
    │   ├── subjectRoutes.js
    │   └── messageRoutes.js
    ├── modules/
    └── utils/
```

`TeacherManager` reste utilisé par `npm run demo`. L'API Express passe par
`TeacherService`, puis `TeacherRepository`, puis Prisma.

## Routes

| Méthode | URL | Succès | Erreurs |
|---|---|---|---|
| GET | `/` | 200, message JSON | |
| GET | `/teachers` | 200, liste | 400 si un filtre est répété |
| GET | `/teachers/:id` | 200, un enseignant | 400 id invalide, 404 absent |
| POST | `/teachers` | 201, enseignant créé | 400 données invalides, 409 email déjà utilisé |
| PUT | `/teachers/:id` | 200, enseignant modifié | 400 données ou id, 404 absent, 409 email déjà utilisé |
| DELETE | `/teachers/:id` | 204, sans corps | 400 id invalide, 404 absent, 409 relation |
| GET | `/subjects` | 200, matières | |
| GET | `/messages` | 200, messages | |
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

```bash
curl -X POST http://localhost:3000/teachers \
  -H "Content-Type: application/json" \
  -d "{\"nom\":\"Martin\",\"prenom\":\"Paul\",\"email\":\"paul@tmp.fr\",\"bureau\":\"B204\"}"
```

Modification du bureau seulement :

```bash
curl -X PUT http://localhost:3000/teachers/ID \
  -H "Content-Type: application/json" \
  -d "{\"bureau\":\"C310\"}"
```

## Codes HTTP

| Code | Usage |
|---|---|
| 200 | Lecture ou modification réussie |
| 201 | Création réussie |
| 204 | Suppression réussie, réponse vide |
| 400 | Id ou données invalides |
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
4. Exécuter d'abord « Créer Martin Paul ». La requête crée un email unique
   et enregistre l'id retourné dans `teacherId`. Cet id n'est pas forcément 21.
5. Les requêtes de lecture, de modification et de suppression réutilisent
   cette variable.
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
