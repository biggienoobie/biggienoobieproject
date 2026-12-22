import { Entity } from "./Entity.js";
export class Player extends Entity {
  constructor({ id = "local-player", name = "Aventurier", x = 2, y = 2 } = {}) {
    super({ id, x, y });
    this.name = name;
    this.level = 1;
    this.path = [];
  }
  setPath(path) { this.path = [...path]; }
  update() {
    if (!this.path.length) return false;
    const next = this.path.shift();
    this.setPosition(next.x, next.y);
    return true;
  }
}