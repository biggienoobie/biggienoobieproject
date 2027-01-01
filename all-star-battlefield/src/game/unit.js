const hash = value => Array.from(String(value)).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 17);

export class BattleUnit {
  constructor(character, stage = 1, stars = 1) {
    const seed = hash(character.id);
    this.uid = "u-" + Math.random().toString(36).slice(2, 10);
    this.characterId = character.id;
    this.name = character.name;
    this.license = character.license;
    this.group = character.group || "Combattant";
    this.tags = Array.isArray(character.tags) ? character.tags : [];
    this.cost = 1 + (seed % 100 < 58 ? 0 : seed % 100 < 87 ? 1 : 2);
    this.stars = stars;
    this.range = seed % 4 === 0 ? 3 : seed % 3 === 0 ? 2 : 1;
    this.maxHp = Math.round((500 + seed % 180 + stage * 14) * Math.pow(1.8, stars - 1));
    this.hp = this.maxHp;
    this.attack = Math.round((35 + (seed >>> 4) % 28 + stage * 2) * Math.pow(1.65, stars - 1));
    this.attackSpeed = 0.75 + ((seed >>> 9) % 60) / 100;
    this.armor = 18 + ((seed >>> 13) % 24) + (this.range === 1 ? 8 : 0);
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
  const seed = hash(character.id) % 100;
  return seed < 58 ? 1 : seed < 87 ? 2 : 3;
}
