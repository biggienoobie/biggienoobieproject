import { Tile } from "./Tile.js";
export class GameMap {
  constructor({ id, name, width, height, blocked = [] }) {
    this.id = id; this.name = name; this.width = width; this.height = height;
    const blockedSet = new Set(blocked.map(({x,y}) => `${x},${y}`));
    this.tiles = Array.from({ length: height }, (_, y) =>
      Array.from({ length: width }, (_, x) => new Tile({ x, y, walkable: !blockedSet.has(`${x},${y}`) }))
    );
  }
  getTile(x, y) { return this.tiles[y]?.[x] ?? null; }
  isWalkable(x, y) { return this.getTile(x, y)?.walkable === true; }
}