# Règles d'architecture Backend TMP

## Technologies

- Node.js
- JavaScript moderne avec modules ES
- Express
- Prisma ORM 6 et MySQL pour l'API SQL
- Mongoose et MongoDB pour l'API NoSQL

## Deux versions indépendantes

- L'API SQL reste dans `src/app.js`, `src/controllers`, `src/services` et `src/repositories`.
- L'API MongoDB se prépare dans `src/mongodb/`.
- Ne pas écraser `src/models/Teacher.js`, modèle JavaScript historique.
- Le dossier `mongodb/` conserve les données et exercices de la séance 16.

## Architecture SQL

Respecter la séparation suivante :

Routes -> Controllers -> Services -> Repositories -> Prisma

Les règles Prisma s'appliquent uniquement à l'implémentation SQL.

## Architecture MongoDB

Respecter la même séparation, avec Mongoose à la place de Prisma :

Routes -> Controllers -> Services -> Repositories -> Mongoose

Les modèles Mongoose sont dans `src/mongodb/models/`.
La connexion unique est dans `src/mongodb/config/database.js`.

## Routes

- Déclarer les chemins et les méthodes HTTP.
- Appeler les fonctions des controllers.
- Ne pas écrire de logique métier.
- Ne pas appeler Prisma ni Mongoose directement.

## Controllers

- Gérer req, res et next.
- Lire les paramètres HTTP.
- Retourner les réponses JSON.
- Utiliser les codes HTTP adaptés.
- Appeler les services.
- Transmettre les erreurs avec next(error).
- Ne jamais appeler Prisma ni Mongoose directement.

## Services

- Gérer les règles métier.
- Vérifier les données obligatoires.
- Sélectionner les champs autorisés.
- Appeler les repositories.

## Repositories

- Encapsuler les accès aux données.
- Utiliser Prisma Client côté SQL.
- Utiliser les modèles Mongoose côté MongoDB.
- Ne pas manipuler req ou res.
- Utiliser des méthodes asynchrones.

## Prisma

- Importer le singleton depuis src/config/prisma.js.
- Ne pas créer plusieurs instances de PrismaClient.
- Conserver les migrations existantes.
- Ne jamais réinitialiser une base sans autorisation.
- Ne pas utiliser Prisma pour les collections MongoDB.

## Mongoose

- Utiliser une seule connexion, via connectDB().
- Laisser MongoDB générer les ObjectId.
- Ne pas ajouter d'identifiant numérique.
- Conserver les champs facultatifs competences et certifications.
- Ne pas rendre teacherId ou subjectId obligatoires tant que les documents historiques ne les ont pas.
- Ne jamais exécuter dropDatabase ni vider une collection du projet.
- Ne jamais afficher les secrets du fichier .env.

## Gestion des erreurs

- 400 : données invalides.
- 404 : ressource introuvable.
- 409 : conflit de données.
- 500 : erreur interne.

Côté SQL, gérer les erreurs Prisma P2002, P2003 et P2025.
Côté MongoDB, gérer les erreurs de validation et les doublons d'index unique.

## Style de code

- Utiliser une syntaxe JavaScript simple.
- Utiliser async et await.
- Choisir des noms explicites.
- Écrire des commentaires courts en français.
- Respecter les conventions du projet existant.
- Éviter les abstractions inutiles.
- Ne pas ajouter de dépendances sans nécessité.

## Tests

- Vérifier le démarrage du serveur.
- Tester les routes concernées.
- Vérifier les cas d'erreur.
- Conserver les démonstrations des séances précédentes.
- Conserver l'API SQL pendant l'ajout de MongoDB.
- Exécuter la collection Newman après modification.
