# Dofus-inspired browser game

A modular isometric browser-game prototype built with PixiJS, Vite, Fastify and PostgreSQL/Prisma.

## Current demo

The current scene is an original Incarnam-inspired starter meadow with varied grass, a winding dirt path, trees, bushes, rocks, flowers, a small house and a sign. Walk by clicking or tapping a walkable tile. Talk to the Maître des voyageurs by selecting the NPC; the first dialogue has branching response choices.

The in-game DevMode is a separate full-screen workspace. Open it with the DEV button or F2. It contains databases for characters, items, monsters, NPCs, quests, maps and spells. Records can be inspected, created, edited and deleted as JSON; data is saved in browser localStorage for this prototype. Export the whole database as JSON or use "Envoyer les fiches à GitHub" to prepare an issue containing pending records. Submit the issue on GitHub, then ask the assistant to process the pending fiches.

## Requirements

- Node.js 20.6+
- npm
- Docker (recommended) or PostgreSQL 15+

## Start locally

1. From this directory, copy .env.example to .env.
2. Start PostgreSQL: docker compose up -d db.
3. Install dependencies: npm install.
4. Generate Prisma client: npm run db:generate.
5. Apply schema: npm run db:migrate.
6. Start the client and API: npm run dev.

Client: http://localhost:5173  
API health: http://localhost:3000/health

## Architecture rules

- src/entities contains game state, not PixiJS display objects.
- src/world contains grid, coordinate conversion and pathfinding.
- src/rendering translates logical state into PixiJS objects.
- src/dialogues contains dialogue definitions, presentation and flow.
- src/data contains the game-data repository used by the game and DevMode.
- src/devmode contains development UI, separate from gameplay.
- server is the planned authority for persistent and competitive state.
- PostgreSQL is planned for persistent player data; browser localStorage is only the current DevMode prototype store.

## Important

This is an early playable prototype, not a recreation of the full 1.29 client/server protocol. Combat, multiplayer, accounts and the complete production database are still to come. The visual assets in this prototype are original vector placeholders and do not reuse proprietary Dofus assets.
