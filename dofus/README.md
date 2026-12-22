# Dofus-inspired browser game

A modular isometric browser-game prototype built with PixiJS, Vite, Fastify and PostgreSQL/Prisma.

## Current demo

The current prototype displays a generated isometric meadow. Click or tap a walkable tile to route the local adventurer around blocked cells. The renderer uses original placeholder geometry; no proprietary game assets are included.

## Requirements

- Node.js 20.6+
- npm
- Docker (recommended) or PostgreSQL 15+

## Start locally

1. From this directory, copy `.env.example` to `.env`.
2. Start PostgreSQL: `docker compose up -d db`.
3. Install dependencies: `npm install`.
4. Generate Prisma client: `npm run db:generate`.
5. Apply schema: `npm run db:migrate`.
6. Start the client and API: `npm run dev`.

Client: http://localhost:5173  
API health: http://localhost:3000/health

## Architecture rules

- `src/entities` contains game state, not PixiJS display objects.
- `src/world` contains grid, coordinate conversion and pathfinding.
- `src/rendering` translates logical state into PixiJS objects.
- `server` is the planned authority for persistent and competitive state.
- The DevMode will be a separate in-game module and will call validated server APIs.
- PostgreSQL stores persistent data. Versioned game definitions will be kept separate from player state.

## Important

This is an early playable movement demo, not a recreation of the full 1.29 client/server protocol. Multiplayer, accounts, combat and the in-game DevMode are not implemented yet.
