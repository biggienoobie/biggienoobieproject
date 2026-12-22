export class Entity {
  constructor({ id, x = 0, y = 0 }) { this.id = id; this.x = x; this.y = y; }
  setPosition(x, y) { this.x = x; this.y = y; }
}