import { normalizeCombatStats } from "../data/runtime.js";
export class BattleUnit {
  constructor(character, stage = 1, stars = 1) {
    const stats = normalizeCombatStats(character.combat, character.id);
    this.uid = "u-" + Math.random().toString(36).slice(2, 10);
    this.characterId = character.id;
    this.name = character.name;
    this.license = character.license;
    this.group = character.group || "Combattant";
    this.tags = Array.isArray(character.tags) ? character.tags : [];
    this.cost = stats.cost;
    this.stars = stars;
    this.range = stats.range;
    this.role = stats.role;
    this.maxHp = Math.round((stats.maxHp + stage * 14) * Math.pow(1.8, stars - 1));
    this.hp = this.maxHp;
    this.attack = Math.round((stats.attack + stage * 2) * Math.pow(1.65, stars - 1));
    this.attackSpeed = stats.attackSpeed;
    this.armor = stats.armor;
    this.cell = null;
    this.side = "player";
  }
  cloneForBattle(side, cell, stageScale = 1) {
    const copy = Object.assign(Object.create(BattleUnit.prototype), this);
    copy.uid = this.uid + "-battle";
    copy.side = side;
    copy.cell = cell;
    copy.maxHp = Math.round(this.maxHp * stageScale);
    copy.hp = copy.maxHp;
    copy.attack = Math.round(this.attack * stageScale);
    return copy;
  }
}

export function unitCost(character) {
  return normalizeCombatStats(character.combat, character.id).cost;
}
