---
name: prisma-repository-pattern
description: Créer, adapter ou vérifier une fonctionnalité CRUD du backend TMP avec Express, Prisma et le Repository Pattern.
---

# Développement CRUD avec Prisma

## Objectif

Développer une fonctionnalité CRUD en respectant
l'architecture du projet Teacher Management Platform.

## Étape 1 - Analyser le projet

Lire les fichiers suivants :

- prisma/schema.prisma
- src/config/prisma.js
- package.json
- Les routes concernées
- Les services concernés
- Les repositories concernés

Vérifier les modèles et les relations existantes.

## Étape 2 - Vérifier le repository

Le repository doit utiliser le singleton Prisma.

Prévoir les méthodes nécessaires :

- findAll()
- findById(id)
- create(data)
- update(id, data)
- delete(id)

Utiliser les méthodes Prisma :

- findMany()
- findUnique()
- create()
- update()
- delete()

## Étape 3 - Vérifier le service

Le service doit :

- Vérifier les champs obligatoires.
- Appliquer les règles métier.
- Sélectionner les propriétés autorisées.
- Appeler le repository.

## Étape 4 - Vérifier le controller

Le controller doit :

- Lire req.params, req.query et req.body.
- Appeler le service avec await.
- Retourner une réponse HTTP adaptée.
- Gérer les ressources inexistantes.
- Transmettre les erreurs avec next(error).

## Étape 5 - Vérifier les routes

Les routes doivent uniquement associer une URL
et une méthode HTTP à un controller.

## Étape 6 - Tester

Vérifier les opérations demandées :

- Lecture avec GET.
- Création avec POST.
- Modification avec PUT.
- Suppression avec DELETE.

Tester les erreurs 400, 404, 409 et 500.

Exécuter les tests existants.

## Contraintes

- Conserver JavaScript et les modules ES.
- Réutiliser les fichiers existants.
- Ne pas dupliquer les responsabilités.
- Ne pas modifier le schéma sans besoin métier.
- Ne pas supprimer les données existantes.
- Ne jamais afficher les secrets du fichier .env.

## Validation finale

Présenter les fichiers modifiés, les tests réalisés
et les éventuels problèmes rencontrés.
