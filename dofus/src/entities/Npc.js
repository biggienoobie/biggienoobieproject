import { Entity } from "./Entity.js";

export class Npc extends Entity {
  constructor({ id, name, x, y, dialogueId, role = "Guide" }) {
    super({ id, x, y });
    this.name = name;
    this.role = role;
    this.dialogueId = dialogueId;
  }
}
