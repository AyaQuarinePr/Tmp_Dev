# Règles d'architecture Backend TMP

## Technologies

- Node.js
- JavaScript moderne avec modules ES
- Express
- Prisma ORM 6
- MySQL

## Architecture

Respecter la séparation suivante :

Routes -> Controllers -> Services -> Repositories -> Prisma

## Routes

- Déclarer les chemins et les méthodes HTTP.
- Appeler les fonctions des controllers.
- Ne pas écrire de logique métier.
- Ne pas appeler Prisma directement.

## Controllers

- Gérer req, res et next.
- Lire les paramètres HTTP.
- Retourner les réponses JSON.
- Utiliser les codes HTTP adaptés.
- Appeler les services.
- Transmettre les erreurs avec next(error).
- Ne jamais appeler Prisma directement.

## Services

- Gérer les règles métier.
- Vérifier les données obligatoires.
- Sélectionner les champs autorisés.
- Appeler les repositories.

## Repositories

- Encapsuler les accès aux données.
- Utiliser Prisma Client.
- Ne pas manipuler req ou res.
- Utiliser des méthodes asynchrones.

## Prisma

- Importer le singleton depuis src/config/prisma.js.
- Ne pas créer plusieurs instances de PrismaClient.
- Conserver les migrations existantes.
- Ne jamais réinitialiser une base sans autorisation.

## Gestion des erreurs

- 400 : données invalides.
- 404 : ressource introuvable.
- 409 : conflit de données.
- 500 : erreur interne.

Gérer les erreurs Prisma P2002, P2003 et P2025.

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
- Exécuter la collection Newman après modification.
