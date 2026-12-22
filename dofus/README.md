# Projet Dofus — fondations

Prototype navigateur PC/mobile en PixiJS, avec client et serveur séparés.

## Prérequis

- Node.js 20+
- PostgreSQL 15+
- npm

## Installation

1. Copier `.env.example` vers `.env` et renseigner l'accès PostgreSQL.
2. Depuis ce dossier : `npm install`
3. Générer le client Prisma : `npm run db:generate`
4. Créer la base et appliquer la première migration : `npm run db:migrate`
5. Lancer client et serveur : `npm run dev`

Client Vite : http://localhost:5173  
API : http://localhost:3000/health

## Principes

- Le client gère l'affichage et les entrées, jamais l'autorité des règles.
- Le serveur sera l'autorité pour les déplacements validés, combats, inventaires et sauvegardes.
- Les règles métier sont indépendantes de PixiJS.
- PostgreSQL stocke les données persistantes ; les définitions de contenu seront versionnées et chargées par des repositories.
- Le DevMode sera accessible en jeu, mais isolé et protégé côté serveur.

Les ressources graphiques originales et les données de contenu seront ajoutées progressivement.
