# Recherches MongoDB — séance 16

Ces exemples se collent dans MongoDB Compass, base `tmp`.
Les résultats ci-dessous ont été obtenus avec `mongosh` sur
`127.0.0.1:27017` après l'import des fichiers JSON.
Les mêmes filtres n'ont pas été rejoués dans l'interface Compass.

Dans Compass :

- **Filter** : critère de sélection
- **Project** : champs à afficher
- **Sort** : ordre des documents

Un champ vide signifie « aucun critère supplémentaire ».

## 1. Tous les enseignants

- Objectif : lister toute la collection.
- Collection : `teachers`
- Filter : `{}`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 20 documents.

## 2. Enseignant par nom exact

- Objectif : retrouver un nom exact.
- Collection : `teachers`
- Filter : `{ nom: "Dupont" }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 1 document, Jean Dupont, `jean.dupont@tmp.fr`.

## 3. Recherche par email

- Objectif : retrouver un enseignant par email.
- Collection : `teachers`
- Filter : `{ email: "jean.dupont@tmp.fr" }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 1 document, Jean Dupont.

## 4. Recherche par bureau

- Objectif : lister les enseignants d'un bureau.
- Collection : `teachers`
- Filter : `{ bureau: "B105" }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 4 documents, Dupont, Petit, Durand et Bertrand.

## 5. Recherche partielle par nom

- Objectif : trouver un nom qui contient un fragment.
- Collection : `teachers`
- Filter : `{ nom: { $regex: "Mar" } }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 1 document, Martin.

## 6. Recherche insensible à la casse

- Objectif : ignorer majuscules et minuscules.
- Collection : `teachers`
- Filter : `{ nom: { $regex: "dupont", $options: "i" } }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 1 document, Dupont.

## 7. Recherche avec plusieurs critères

- Objectif : combiner deux égalités.
- Collection : `teachers`
- Filter : `{ bureau: "B105", nom: "Dupont" }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 1 document, Dupont au bureau B105.

## 8. Recherche avec `$or`

- Objectif : accepter l'un ou l'autre critère.
- Collection : `teachers`
- Filter : `{ $or: [ { nom: "Dupont" }, { nom: "Martin" } ] }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 2 documents, Dupont et Martin.

## 9. Recherche avec `$in`

- Objectif : chercher plusieurs valeurs possibles.
- Collection : `teachers`
- Filter : `{ bureau: { $in: ["A204", "D102"] } }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 5 documents, Martin, Dubois, Moreau, Roux et David.

## 10. Recherche avec `$exists`

- Objectif : garder seulement les documents qui ont un champ.
- Collection : `teachers`
- Filter : `{ telephone: { $exists: true } }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 2 documents, Dupont et Martin.

## 11. Recherche dans le tableau `competences`

- Objectif : trouver un enseignant qui possède une compétence.
- Collection : `teachers`
- Filter : `{ competences: "React" }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 1 document, Dupont, avec JavaScript, React et Node.js.

## 12. Recherche dans `certifications.nom`

- Objectif : chercher dans un tableau d'objets.
- Collection : `teachers`
- Filter : `{ "certifications.nom": "AWS" }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 1 document, Martin, certification AWS.

## 13. Matières avec `hours` supérieur à 20

- Objectif : filtrer un nombre.
- Collection : `subjects`
- Filter : `{ hours: { $gt: 20 } }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 3 documents, JS101 (30), NODE201 (24) et BDD301 (28).

## 14. Matières avec `hours` compris entre 15 et 25

- Objectif : combiner une borne basse et une borne haute.
- Collection : `subjects`
- Filter : `{ hours: { $gte: 15, $lte: 25 } }`
- Project : *(vide)*
- Sort : *(vide)*
- Résultat obtenu : 2 documents, NODE201 (24) et WEB401 (18).

## 15. Tri alphabétique par nom

- Objectif : afficher les enseignants dans l'ordre des noms.
- Collection : `teachers`
- Filter : `{}`
- Project : *(vide)*
- Sort : `{ nom: 1 }`
- Résultat obtenu : 20 documents, de Bernard à Simon.

## 16. Projection de certains champs

- Objectif : n'afficher que le nom et l'email.
- Collection : `teachers`
- Filter : `{}`
- Project : `{ nom: 1, email: 1, _id: 0 }`
- Sort : *(vide)*
- Résultat obtenu : 20 documents, chacun avec seulement `nom` et `email`.
