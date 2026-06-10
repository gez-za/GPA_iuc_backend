# GPA IUC Backend

Backend pour l'application de Gestion de Parc Automobile (GPA) de l'IUC.

## Architecture

Le projet suit une architecture en couches :
- **Routes** : Définition des points d'entrée de l'API.
- **Controllers** : Gestion de la logique de requête/réponse.
- **Services** : Logique métier.
- **Repositories** : Accès aux données (SQL).
- **Middleware** : Authentification, validation, gestion des erreurs.

## Installation

1. Cloner le dépôt.
2. Installer les dépendances : `npm install`.
3. Configurer le fichier `.env` à partir de l'exemple.
4. Lancer les migrations SQL (voir `sql/schema.sql`).
5. Lancer le serveur : `npm run dev`.

## Sécurité

- Authentification via JWT.
- Contrôle d'accès basé sur les rôles (RBAC).
- Validation des données avec Joi.
- Protection des en-têtes avec Helmet.
- Prévention des injections SQL via des requêtes paramétrées.

## Scripts

- `npm start` : Lance le serveur en production.
- `npm run dev` : Lance le serveur avec nodemon.
- `npm test` : Lance les tests (à implémenter).
