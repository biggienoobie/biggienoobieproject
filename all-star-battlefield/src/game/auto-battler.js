export class AutoBattler {
  constructor(playerUnits, enemyUnits) {
    this.player = playerUnits;
    this.enemy = enemyUnits;
    this.tick = 0;
    this.log = [];
    this.done = false;
    this.winner = null;
    this.cooldowns = new Map();
    this.playerDamage = 0;
    this.enemyDamage = 0;
  }
  distance(a, b) {
    return Math.abs(a.cell.x - b.cell.x) + Math.abs(a.cell.y - b.cell.y);
  }
  nearest(unit, targets) {
    return targets.filter(x => x.hp > 0).sort((a, b) => this.distance(unit, a) - this.distance(unit, b))[0] || null;
  }
  occupied(x, y) {
    return this.player.concat(this.enemy).some(u => u.hp > 0 && u.cell.x === x && u.cell.y === y);
  }
  moveToward(unit, target) {
    const choices = [
      {x: unit.cell.x + Math.sign(target.cell.x - unit.cell.x), y: unit.cell.y},
      {x: unit.cell.x, y: unit.cell.y + Math.sign(target.cell.y - unit.cell.y)},
      {x: unit.cell.x + Math.sign(target.cell.x - unit.cell.x), y: unit.cell.y + Math.sign(target.cell.y - unit.cell.y)}
    ];
    const next = choices.find(p => (p.x !== unit.cell.x || p.y !== unit.cell.y) && p.x >= 0 && p.x < 7 && p.y >= 0 && p.y < 4 && !this.occupied(p.x, p.y));
    if (next) unit.cell = next;
  }
  step() {
    if (this.done) return;
    this.tick++;
    const active = this.player.concat(this.enemy).filter(u => u.hp > 0).sort((a, b) => b.attackSpeed - a.attackSpeed);
    for (const unit of active) {
      const foes = unit.side === "player" ? this.enemy : this.player;
      const target = this.nearest(unit, foes);
      if (!target) continue;
      const key = unit.uid;
      const cooldown = this.cooldowns.get(key) || 0;
      if (cooldown > 0) {
        this.cooldowns.set(key, cooldown - 1);
        continue;
      }
      if (this.distance(unit, target) <= unit.range) {
        const damage = Math.max(8, unit.attack - target.armor * 0.35);
        target.hp = Math.max(0, target.hp - damage);
        if (unit.side === "player") this.playerDamage += damage;
        else this.enemyDamage += damage;
        this.cooldowns.set(key, Math.max(1, Math.round(3 / unit.attackSpeed)));
        if (target.hp === 0) this.log.push(target.name + " est éliminé.");
      } else {
        this.moveToward(unit, target);
      }
    }
    const p = this.player.some(u => u.hp > 0);
    const e = this.enemy.some(u => u.hp > 0);
    if (!p || !e || this.tick >= 45) {
      this.done = true;
      this.winner = p && !e ? "player" : e && !p ? "enemy" :
        this.player.reduce((n, u) => n + u.hp, 0) >= this.enemy.reduce((n, u) => n + u.hp, 0) ? "player" : "enemy";
    }
  }
}
