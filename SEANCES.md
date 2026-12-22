# Historique des séances

Ce fichier conserve le détail pédagogique des séances 1 à 19.
La documentation d'installation et d'exécution est dans [README.md](README.md).

## Séances 1 à 8 — Données en mémoire

Les premières séances construisent un gestionnaire d'enseignants en mémoire.

- Séance 1 : classe `Teacher` et affichage.
- Séances 2 à 5 : CRUD synchrone, recherches, statistiques, import et export JSON.
- Séance 6 : asynchronisme avec `setTimeout`.
- Séance 7 : Promises, `then`, `catch` et `finally`.
- Séance 8 : `async` / `await`.

`npm run demo` rejoue ces démonstrations. `TeacherManager` et
`AsyncTeacherManager` restent utilisés par cette commande.

## Séances 9 à 11 — Express et API REST

Un serveur Express expose les premières routes. La séance 11 ajoute un
petit CRUD REST en mémoire : liste, lecture, création, modification et
suppression. Les codes HTTP 200, 201, 204, 400 et 404 sont introduits.

## Séance 12 — Préparation de Prisma et MySQL

Cette séance prépare la base de données. Prisma n'est pas encore branché
sur les routes Express. Les 20 enseignants restent en mémoire.

Prérequis : un serveur MySQL local sur le port 3306. Le projet ne fournit
pas d'identifiant. Chacun utilise son propre utilisateur et son propre
mot de passe dans `.env`.

Modèles préparés :

- `Teacher` : id, nom, prenom, email, bureau, createdAt, updatedAt.
- `Message` : id, title, content, createdAt.
- `Subject` : id, code, title, hours, teacherId.

Un enseignant a plusieurs matières. Une matière pointe vers son enseignant
avec `teacherId`.

Commandes de cette séance :

```bash
npx prisma validate
npx prisma migrate dev
npx prisma generate
```

## Séance 13 — Modélisation avancée avec Prisma

Cette séance complète les modèles. Le branchement de l'API sur MySQL
est fait à la séance 14.

- `Teacher.email` est unique.
- `Subject.code` est unique.
- `Subject.description` est facultative.
- `Subject` et `Message` ont `createdAt` et `updatedAt`.
- Un message peut pointer vers une matière avec `subjectId`, ou rester
  indépendant si `subjectId` est vide.

`createdAt DateTime @default(now())` enregistre la date de création.
`updatedAt DateTime @updatedAt` change à chaque modification faite avec
Prisma Client.

La migration de cette séance s'appelle `add_constraints_and_relations`.
Elle s'ajoute aux deux migrations de la séance 12, sans les modifier.

## Séance 14 — CRUD Prisma et Repository Pattern

L'API ne lit plus le tableau en mémoire. Une création reste dans MySQL
après le redémarrage du serveur.

```text
Routes -> TeacherService -> TeacherRepository -> PrismaClient -> MySQL
```

Le repository parle uniquement à Prisma. Le service valide les données
et appelle le repository. Les routes lisent la requête et renvoient le JSON.

Le seed peut être relancé : un email déjà présent n'est pas recréé. Il ne
s'exécute pas tout seul au démarrage. Les matières ne sont pas importées,
car une matière doit être liée à un enseignant et le catalogue précédent
ne contenait pas cette association.

`GET /subjects` et `GET /messages` lisent maintenant MySQL.

La quatrième migration, `add_teacher_telephone`, ajoute le téléphone.

## Séance 15 — Développement avec des IA agentiques

Cette séance sépare les responsabilités HTTP. Les routes ne traitent plus
la requête. Les controllers lisent `req` et `res`. Les services gardent
les règles métier. Les repositories restent le seul accès à Prisma.

```text
Routes -> Controllers -> Services -> Repositories -> Prisma
```

Teacher, Subject et Message suivent cette séparation. Seul Teacher expose
le CRUD complet. Subject et Message gardent `GET /subjects` et
`GET /messages`.

### Instructions personnalisées

Le fichier `.github/copilot-instructions.md` fixe la stack, l'architecture
en couches, le singleton Prisma et les codes d'erreur.

### Agent Skills

Le skill personnalisé `.github/skills/prisma-repository-pattern/SKILL.md`
indique comment analyser, développer et tester un CRUD TMP.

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

### Délégation et outils

Dans le terminal : sauvegarde Git locale, installation des skills avec
`npx skills add`, `npx prisma validate`, `npx prisma generate`,
`npx prisma migrate status`, `npm start`, `npm run demo` et Newman.

Dans Cursor : audit du projet, création des instructions, du skill
personnalisé, des controllers et des services, puis revue du découpage.

Dans VS Code : la détection Copilot des skills, le mode Agent et
`Chat: Configure Skills` restent des vérifications manuelles. Elles n'ont
pas été réalisées dans cette séance depuis Cursor.

## Séance 16 — Introduction à MongoDB et NoSQL

Cette séance découvre MongoDB. L'API Express reste branchée sur Prisma
et MySQL. Mongoose n'est pas encore installé.

MongoDB stocke des documents dans des collections. Un enseignant peut
avoir un tableau `competences`. Un autre peut avoir un tableau
`certifications`. Un troisième peut n'avoir aucun de ces champs.

JSON est le format texte des fichiers `mongodb/data/`. BSON est le format
binaire utilisé par MongoDB. Dans Compass, un document BSON se lit comme
du JSON.

| SQL / MySQL | NoSQL / MongoDB |
|---|---|
| Table | Collection |
| Ligne | Document |
| Colonne | Champ |
| Clé primaire numérique | `_id` de type `ObjectId` |
| Schéma fixe | Structure souple |

La base MongoDB de cette séance s'appelle `tmp`. Elle contient :

- `teachers` : 20 enseignants, emails distincts ;
- `subjects` : 5 matières, codes distincts, `hours` numérique ;
- `messages` : 3 messages, avec `title` et `content`.

Jean Dupont a le champ `competences`. Sophie Martin a le champ
`certifications`. Les autres enseignants n'ont pas ces champs.

Connexion locale :

```text
mongodb://127.0.0.1:27017
```

Import :

```bash
mongosh --host 127.0.0.1 --port 27017 --file mongodb/importer.js
```

Le script crée les collections si elles manquent. Il n'insère un
enseignant que si l'email est absent, une matière que si le code est
absent, un message que si le titre et le contenu sont absents. Une
deuxième exécution n'ajoute pas de doublon. Aucune collection n'est
vidée.

Les 16 exemples de recherches sont dans `mongodb/recherches.md`.
Les tests de cette séance ont été exécutés avec `mongosh`. Le parcours
graphique Compass reste à faire dans l'interface.

## Séance 17 — Mongoose et CRUD NoSQL

Un ODM relie les objets JavaScript aux documents MongoDB. Mongoose est
l'ODM utilisé ici.

`src/models/Teacher.js` reste le modèle JavaScript historique.
Les modèles Mongoose sont dans `src/mongodb/models/`.

`src/mongodb/config/database.js` ouvre une seule connexion vers
`mongodb://127.0.0.1:27017/tmp`, ou vers `MONGODB_URI` si cette
variable est définie. `DATABASE_URL` reste réservée à Prisma.

```text
Routes -> Controllers -> Services -> Repositories -> Mongoose -> MongoDB
```

Les services refusent les chaînes vides, les champs interdits
(`_id`, `id`, `__v`, `createdAt`, `updatedAt`) et les opérateurs
MongoDB envoyés par le client. Mongoose contrôle ensuite le
format de l'email, les champs obligatoires et `hours`.

Un identifiant MongoDB invalide renvoie 400. Un `ObjectId` valide mais
absent renvoie 404.

`timestamps: true` ajoute `createdAt` et `updatedAt` aux nouveaux
documents. Les documents historiques de la séance 16 n'ont pas
été réécrits pour leur ajouter ces dates.

```bash
npm start
npm run mongo
```

- `npm start` lance l'API SQL sur http://localhost:3000
- `npm run mongo` lance l'API MongoDB sur http://localhost:3001

Les deux serveurs peuvent tourner en même temps.

| Critère | Prisma / MySQL | Mongoose / MongoDB |
|---|---|---|
| Rôle | ORM SQL | ODM documentaire |
| Schéma | `prisma/schema.prisma` | Schema Mongoose |
| Identifiant | entier auto-incrémenté | `ObjectId` |
| Accès | Prisma Client | Model Mongoose |
| Port API | 3000 | 3001 |

| Opération | Prisma | Mongoose |
|---|---|---|
| Lire la liste | `findMany()` | `find()` |
| Lire un document | `findUnique()` | `findById()` |
| Créer | `create()` | `create()` |
| Modifier | `update()` | `findByIdAndUpdate()` |
| Supprimer | `delete()` | `findByIdAndDelete()` |

## Séance 18 — CORS et authentification simulée

Cette séance protège les ressources de l'API. Elle introduit
l'authentification, l'autorisation, CORS et les rôles.
L'implémentation reste une simulation locale. JWT appartient
à la séance 19.

Les deux API utilisent :

```js
import cors from "cors";
app.use(cors());
```

Cette configuration ouverte correspond au TP local. Elle autorise
toutes les origines. Ce n'est pas une configuration de production.

CORS est appliqué par le navigateur. Il ne remplace pas le contrôle
d'accès côté serveur.

Les utilisateurs restent en mémoire. Aucune table `User` n'a été
créée, et `schema.prisma` n'a pas été modifié.

| Email | Mot de passe | Rôle |
|---|---|---|
| `admin@tmp.fr` | `secret` | `ADMIN` |
| `user@tmp.fr` | `user123` | `USER` |

Ces comptes servent uniquement au TP. Les mots de passe ne sont
jamais renvoyés dans une réponse HTTP, ni écrits dans les logs.

Après une connexion réussie, le serveur créait un identifiant de
session avec `randomUUID()` et le conservait dans une `Map` en
mémoire. Ce n'était pas un JWT. La séance 19 remplace ces sessions
par des JWT.

La matrice de la séance 18 autorisait encore un `USER` à créer et
modifier un enseignant. Seul un `ADMIN` pouvait supprimer.

## Séance 19 — Authentification JWT

Un JWT, JSON Web Token, est un jeton signé. Le serveur le crée
après une connexion réussie. Le client le renvoie ensuite dans
le header `Authorization`.

Le jeton a trois parties : le header, le payload et la signature.
La signature ne chiffre pas le payload. Le mot de passe n'y figure
jamais.

`jwt.sign()` crée le token avec `JWT_SECRET`, l'algorithme `HS256`,
l'émetteur `tmp-api`, le destinataire `tmp-client` et une durée
de 15 minutes.

`jwt.verify()` contrôle la signature, l'algorithme, l'expiration,
l'issuer et l'audience. `jwt.decode()` ne sert pas à autoriser
une requête, car il lit le contenu sans vérifier la signature.

`JWT_SECRET` reste uniquement dans `.env`. Si cette variable est
absente, le serveur refuse de démarrer.

`authenticate` lit le header, extrait le Bearer token, appelle
`verifyToken()`, vérifie que l'utilisateur existe encore, que le
rôle correspond et que le `jti` n'est pas révoqué. Puis il place
les informations publiques dans `req.user`. Sinon, la réponse est 401.

`authorize(role)` vérifie `req.user`. Si l'utilisateur n'est pas
identifié, la réponse est 401. Si le rôle est insuffisant, la
réponse est 403.

401 signifie que l'identité n'est pas prouvée.
403 signifie que l'utilisateur est connu, mais n'a pas le droit.

Un JWT autonome reste valide jusqu'à son expiration, même si le
client l'oublie. Pour conserver une déconnexion immédiate, le
serveur enregistre le `jti` dans une petite `Map` de révocation,
avec la date d'expiration. Les tokens complets ne sont pas stockés.

Cette liste est locale à chaque processus et disparaît au
redémarrage. Une déconnexion n'est mémorisée que par l'API qui
a reçu le logout.

Un access token de 15 minutes limite la durée d'un vol de jeton.
Un refresh token, plus long, permettrait d'obtenir un nouvel
access token sans redemander le mot de passe. Cette séance explique
seulement ce principe. Aucune route `/auth/refresh` n'est implémentée.

Par rapport à la séance 18, `USER` peut désormais uniquement
consulter les ressources métier.

Les collections Postman sont organisées ainsi :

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
