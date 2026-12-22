export class Tile {
  constructor({ x, y, walkable = true, terrain = "grass" }) {
    this.x = x; this.y = y; this.walkable = walkable; this.terrain = terrain;
  }
}