import { BattleUnit, unitCost } from "./unit.js";
import { AutoBattler } from "./auto-battler.js";
import { mountFigurines, unmountFigurines } from "./figurines.js";
import { calculateSynergies, applySynergyEffects } from "./synergies.js";
import { ECONOMY, roundIncome, streakIncome, xpNeededForLevel, sellPrice } from "./economy.js";
import { selectWaveCharacters } from "./waves.js";

const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const letters = name => String(name || "?").split(/[\s—/-]+/).filter(Boolean).slice(0, 2).map(x => x[0]).join("").toUpperCase();
const pick = list => list[Math.floor(Math.random() * list.length)];

export class SoloMode {
  constructor(app, db, goHome) {
    this.app = app;
    this.db = db;
    this.goHome = goHome;
    this.pool = db.characters.filter(c => c.status !== "archived");
    this.stage = 1;
    this.round = 1;
    this.gold = 10;
    this.level = 3;
    this.xp = 0;
    this.health = 100;
    this.wins = 0;
    this.losses = 0;
    this.streak = 0;
    this.streakType = null;
    this.bench = [];
    this.board = new Array(28).fill(null);
    this.shop = [];
    this.shopLocked = false;
    this.selected = null;
    this.phase = "planning";
    this.battle = null;
    this.battleTimer = null;
    this.message = "Place tes combattants sur les hexagones de ton camp.";
    this.enemyPreview = [];
    this.makeStartingUnit();
    this.refreshShop(true);
    this.prepareEnemies();
    this.render();
  }
  makeStartingUnit() {
    if (this.pool.length) this.bench.push(new BattleUnit(pick(this.pool)));
  }
  get boardUnits() { return this.board.filter(Boolean); }
  get allUnits() { return this.bench.concat(this.boardUnits); }
  get freeBench() { return 9 - this.bench.length; }
  get xpNeeded() { return xpNeededForLevel(this.level); }
  makeOffers() {
    const offers = [];
    if (!this.pool.length) return offers;
    for (let i = 0; i < 5; i++) {
      const available = this.pool.filter(c => this.level < 5 ? unitCost(c) <= 2 : true);
      offers.push(pick(available.length ? available : this.pool));
    }
    return offers;
  }
  refreshShop(free = false) {
    if (!free && this.gold < ECONOMY.rerollCost) { this.message = "Il te faut " + ECONOMY.rerollCost + " or pour actualiser la boutique."; return; }
    if (!free) this.gold -= ECONOMY.rerollCost;
    this.shop = this.makeOffers();
    this.message = free ? "Nouvelle manche : la boutique a été renouvelée." : "La boutique a été actualisée.";
  }
  buy(index) {
    if (this.phase !== "planning") return;
    const character = this.shop[index];
    if (!character) return;
    const cost = unitCost(character);
    if (this.gold < cost) { this.message = "Pas assez d'or pour recruter " + character.name + "."; this.render(); return; }
    if (this.freeBench <= 0 && !this.canMerge(character.id)) { this.message = "Ton banc est plein. Place ou vends un personnage."; this.render(); return; }
    this.gold -= cost;
    this.shop[index] = null;
    this.addUnit(new BattleUnit(character, this.stage));
    this.message = this.displayName(character) + " rejoint ton équipe.";
    this.render();
  }
  canMerge(characterId) {
    return this.allUnits.filter(u => u.characterId === characterId && u.stars === 1).length >= 2;
  }
  addUnit(unit) {
    this.bench.push(unit);
    let current = unit;
    while (current && current.stars < 3) {
      const copies = this.allUnits.filter(u => u.characterId === current.characterId && u.stars === current.stars);
      if (copies.length < 3) break;
      const trio = copies.slice(0, 3);
      const boardSlots = trio.map(u => this.board.indexOf(u)).filter(i => i >= 0);
      const benchSlots = trio.filter(u => this.bench.includes(u));
      const destination = boardSlots.length ? Math.min(...boardSlots) : -1;
      for (const old of trio) {
        const boardIndex = this.board.indexOf(old);
        if (boardIndex >= 0) this.board[boardIndex] = null;
        const benchIndex = this.bench.indexOf(old);
        if (benchIndex >= 0) this.bench.splice(benchIndex, 1);
      }
      const character = this.pool.find(c => c.id === current.characterId);
      const upgraded = new BattleUnit(character, this.stage, current.stars + 1);
      if (destination >= 0) this.board[destination] = upgraded;
      else this.bench.push(upgraded);
      current = upgraded;
      this.message = "Fusion ! " + this.displayName(upgraded) + " passe " + upgraded.stars + " étoiles.";
    }
  }
  displayName(character) {
    return String(character?.name || "Personnage").split(" — ")[0].trim();
  }
  portraitSymbol(character) {
    const symbols = {
      dofus: "⚔", mushroom: "🍄", yugioh: "✦", pokemon: "⚡", valorant: "◎",
      "resident-evil": "♜", "final-fantasy": "✧", zelda: "🛡", sonic: "💨", "dragon-ball": "龍"
    };
    return symbols[character?.license] || "✦";
  }
  select(source, index) {
    if (this.phase !== "planning") return;
    this.selected = {source, index};
    this.message = source === "bench" ? "Personnage sélectionné : choisis un hexagone de ton camp." : "Combattant sélectionné. Choisis un autre emplacement pour le déplacer.";
    this.render();
  }
  placeAt(cellIndex) {
    if (this.phase !== "planning" || !this.selected) return;
    if (cellIndex < 0 || cellIndex >= 28) return;
    const currentCount = this.boardUnits.length;
    const occupant = this.board[cellIndex];
    const source = this.selected;
    let unit = null;
    if (source.source === "bench") {
      unit = this.bench[source.index];
      if (!unit) return;
      if (!occupant && currentCount >= this.level) { this.message = "Ton niveau ne permet que " + this.level + " combattants sur le terrain."; this.render(); return; }
      this.bench.splice(source.index, 1);
      if (occupant) this.bench.push(occupant);
      this.board[cellIndex] = unit;
    } else {
      const fromIndex = source.index;
      unit = this.board[fromIndex];
      if (!unit) return;
      this.board[fromIndex] = occupant || null;
      this.board[cellIndex] = unit;
    }
    this.selected = null;
    this.message = unit.name + " est en position.";
    this.render();
  }
  sellSelected() {
    if (this.phase !== "planning" || !this.selected) return;
    const source = this.selected;
    const unit = source.source === "bench" ? this.bench[source.index] : this.board[source.index];
    if (!unit) return;
    const refund = sellPrice(unit);
    if (source.source === "bench") this.bench.splice(source.index, 1);
    else this.board[source.index] = null;
    this.gold += refund;
    this.selected = null;
    this.message = unit.name + " vendu : +" + refund + " or.";
    this.render();
  }
  lockShop() { if (this.phase !== "planning") return; this.shopLocked = !this.shopLocked; this.message = this.shopLocked ? "Boutique verrouillée pour la prochaine manche." : "Boutique déverrouillée."; this.render(); }
  gainXp(amount) {
    this.xp += amount;
    while (this.level < 9 && this.xp >= this.xpNeeded) {
      this.xp -= this.xpNeeded;
      this.level++;
      this.message = "Niveau " + this.level + " atteint : une place supplémentaire est disponible.";
    }
  }
  buyXp() {
    if (this.phase !== "planning" || this.gold < ECONOMY.xpPurchaseCost || this.level >= ECONOMY.maxLevel) return;
    this.gold -= ECONOMY.xpPurchaseCost;
    this.gainXp(ECONOMY.xpPerPurchase);
    this.render();
  }
  traits() {
    const counts = {};
    for (const unit of this.boardUnits) counts[unit.license] = (counts[unit.license] || 0) + 1;
    const universeTraits = Object.entries(counts).map(([id, count]) => {
      const license = this.db.licenses.find(l => l.id === id);
      return {id, name: license ? license.name : id, count, threshold: count >= 6 ? 6 : count >= 4 ? 4 : count >= 2 ? 2 : 0, bonus: count >= 6 ? "+10% ATQ, +15% PV, +10 armure" : count >= 4 ? "+10% ATQ, +15% PV" : count >= 2 ? "+10% ATQ" : "", kind:"universe"};
    }).filter(t => t.count >= 2);
    return universeTraits.concat(calculateSynergies(this.boardUnits,this.db.synergies)).sort((a,b) => b.count-a.count);
  }
  prepareEnemies() {
    this.enemyPreview = selectWaveCharacters(this.pool,this.stage).map((character,index) => {
      const unit = new BattleUnit(character,this.stage);
      unit.side = "enemy";
      unit.cell = {x:index%7,y:Math.floor(index/7)};
      return unit;
    });
  }
  startBattle() {
    if (!this.boardUnits.length || this.phase !== "planning") return;
    this.phase = "battle";
    const players = this.boardUnits.map(u => {
      const boardIndex = this.board.indexOf(u);
      return u.cloneForBattle("player", {x: boardIndex % 7, y: 4 + Math.floor(boardIndex / 7)});
    });
    const traitCounts = {};
    players.forEach(u => traitCounts[u.license] = (traitCounts[u.license] || 0) + 1);
    players.forEach(u => {
      const count = traitCounts[u.license] || 0;
      if (count >= 2) u.attack = Math.round(u.attack * 1.10);
      if (count >= 4) { u.maxHp = Math.round(u.maxHp * 1.15); u.hp = u.maxHp; }
      if (count >= 6) u.armor += 10;
    });
    applySynergyEffects(players,calculateSynergies(this.boardUnits,this.db.synergies));
    const enemies = this.enemyPreview.map(u => u.cloneForBattle("enemy", u.cell, 1 + this.stage * 0.06));
    this.battle = new AutoBattler(players, enemies);
    this.message = "Le combat est lancé. Les unités agissent automatiquement selon leur portée et leur vitesse.";
    this.render();
    this.battleTimer = window.setInterval(() => {
      if (!this.battle || this.phase !== "battle") return;
      this.battle.step();
      this.renderBattleFrame();
      if (this.battle.done) {
        window.clearInterval(this.battleTimer);
        this.battleTimer = null;
        this.finishBattle();
      }
    }, 420);
  }
  streakBonus() { return streakIncome(this.streak); }
  finishBattle() {
    const won = this.battle.winner === "player";
    if (won) {
      this.wins++;
      this.streak = this.streakType === "win" ? this.streak + 1 : 1;
      this.streakType = "win";
      this.gold += 5;
      this.message = "Victoire ! +5 or. Série de " + this.streak + " victoire(s).";
    } else {
      this.losses++;
      this.streak = this.streakType === "loss" ? this.streak + 1 : 1;
      this.streakType = "loss";
      const damage = Math.min(22, 6 + this.stage * 2);
      this.health = Math.max(0, this.health - damage);
      this.message = "Défaite : -" + damage + " PV. Série de " + this.streak + " défaite(s).";
    }
    this.phase = this.health <= 0 ? "defeat" : "result";
    this.render();
  }
  nextRound() {
    if (this.phase !== "result") return;
    this.stage++;
    this.round++;
    const incomeBreakdown = roundIncome(this.gold,this.streak);
    const {interest,streakBonus,total:income} = incomeBreakdown;
    this.gold += income;
    this.gainXp(2);
    if (!this.shopLocked) this.refreshShop(true);
    this.prepareEnemies();
    this.phase = "planning";
    this.message = "Manche " + this.stage + " : +" + income + " or (5 de base, " + interest + " d'intérêt, " + streakBonus + " de série), +2 XP.";
    this.render();
  }
  reset() {
    if (this.battleTimer) window.clearInterval(this.battleTimer);
    this.stage = 1; this.round = 1; this.gold = 10; this.level = 3; this.xp = 0;
    this.health = 100; this.wins = 0; this.losses = 0; this.streak = 0; this.streakType = null; this.bench = []; this.board = new Array(28).fill(null);
    this.shopLocked = false; this.selected = null; this.phase = "planning"; this.battle = null;
    this.makeStartingUnit(); this.refreshShop(true); this.prepareEnemies(); this.message = "Nouvelle épreuve : à toi de jouer."; this.render();
  }
  unitCard(unit, source, index) {
    const selected = this.selected && this.selected.source === source && this.selected.index === index;
    const license = this.db.licenses.find(l => l.id === unit.license);
    return '<button class="asb-unit ' + (selected ? "is-selected " : "") + (unit.stars > 1 ? "star-" + unit.stars : "") + '" data-unit-source="' + source + '" data-unit-index="' + index + '">' +
      '<span class="asb-unit-cost cost-' + unit.cost + '">' + unit.cost + '</span><span class="asb-avatar">' + esc(this.portraitSymbol(unit)) + '</span>' +
      '<b>' + esc(this.displayName(unit)) + '</b><span class="asb-unit-meta">' + "★".repeat(unit.stars) + " · " + unit.maxHp + " PV" + '</span></button>';
  }
  renderBoard() {
    const enemy = this.phase === "battle" && this.battle ? this.battle.enemy : this.enemyPreview;
    const player = this.phase === "battle" && this.battle ? this.battle.player : this.boardUnits;
    const getAt = (units, x, y) => {
      if (this.phase !== "battle" && y >= 4) return this.board[(y - 4) * 7 + x];
      return units.find(u => u.cell && u.cell.x === x && u.cell.y === y);
    };
    let html = '<div class="asb-board">';
    for (let y = 0; y < 8; y++) {
      html += '<div class="asb-board-row ' + (y % 2 ? "offset" : "") + '">';
      for (let x = 0; x < 7; x++) {
        const unit = this.phase === "battle" ? getAt(enemy.concat(player), x, y) : y < 4 ? getAt(enemy, x, y) : getAt(player, x, y);
        const idx = y < 4 ? y * 7 + x : (y - 4) * 7 + x;
        const isPlayerCell = y >= 4;
        html += '<button class="asb-hex ' + (isPlayerCell ? "player-hex " : "enemy-hex ") + (unit ? "occupied " : "") + '" data-x="' + x + '" data-y="' + y + '"' + (isPlayerCell ? ' data-cell="' + idx + '"' : ' data-enemy-cell="true"') + '>' +
          (unit ? '<canvas class="asb-mini-avatar asb-figurine" data-figurine-id="' + esc(unit.characterId) + '" data-unit-uid="' + esc(unit.uid) + '"></canvas><b>' + esc(unit.name) + '</b><small>' + Math.max(0, Math.ceil(unit.hp)) + ' PV</small><i style="width:' + Math.max(0, unit.hp / unit.maxHp * 100) + '%"></i>' : '<span class="hex-mark">·</span>') +
          '</button>';
      }
      html += '</div>';
    }
    html += '</div>';
    return html;
  }
  renderBattleFrame() {
    if (!this.battle) return;
    const active = this.battle.enemy.concat(this.battle.player).filter(unit => unit.hp > 0);
    const byCell = new Map(active.map(unit => [unit.cell.x + "," + unit.cell.y, unit]));
    const canvases = new Map(Array.from(this.app.querySelectorAll("canvas[data-unit-uid]")).map(canvas => [canvas.dataset.unitUid, canvas]));
    for (const unit of active) {
      const cell = this.app.querySelector('.asb-hex[data-x="' + unit.cell.x + '"][data-y="' + unit.cell.y + '"]');
      const canvas = canvases.get(unit.uid);
      if (cell && canvas && canvas.parentElement !== cell) cell.prepend(canvas);
      if (canvas) canvas.style.display = "";
    }
    this.app.querySelectorAll(".asb-hex").forEach(cell => {
      const unit = byCell.get(cell.dataset.x + "," + cell.dataset.y);
      const canvas = cell.querySelector("canvas[data-unit-uid]");
      let name = cell.querySelector("b"), hp = cell.querySelector("small"), bar = cell.querySelector("i");
      if (unit) {
        cell.classList.add("occupied"); cell.querySelector(".hex-mark")?.remove();
        if (!name) { name = document.createElement("b"); cell.append(name); }
        if (!hp) { hp = document.createElement("small"); cell.append(hp); }
        if (!bar) { bar = document.createElement("i"); cell.append(bar); }
        name.textContent = unit.name; hp.textContent = Math.max(0, Math.ceil(unit.hp)) + " PV";
        bar.style.width = Math.max(0, unit.hp / unit.maxHp * 100) + "%";
        if (canvas) canvas.style.display = "";
      } else {
        cell.classList.remove("occupied"); if (canvas) canvas.style.display = "none";
        name?.remove(); hp?.remove(); bar?.remove();
        if (!cell.querySelector(".hex-mark")) { const mark = document.createElement("span"); mark.className = "hex-mark"; mark.textContent = "·"; cell.append(mark); }
      }
    });
  }
  renderShop() {
    return '<div class="asb-shop-grid">' + this.shop.map((c, i) => {
      if (!c) return '<article class="asb-shop-card asb-shop-empty"><div class="asb-empty-slot">RECRUTÉ</div></article>';
      const cost = unitCost(c);
      const owned = this.allUnits.filter(u => u.characterId === c.id).length;
      const portrait = '<canvas class="asb-figurine" data-figurine-id="' + esc(c.id) + '" data-character-name="' + esc(this.displayName(c)) + '" aria-label="Figurine de ' + esc(this.displayName(c)) + '"></canvas>';
      return '<article class="asb-shop-card"><div class="asb-shop-portrait license-' + esc(c.license) + '">' + portrait + '</div><h3>' + esc(this.displayName(c)) + '</h3>' +
        '<small class="asb-owned">' + (owned ? owned + " possédé(s)" : "") + '</small>' +
        '<button class="asb-buy" data-buy="' + i + '" ' + (this.gold < cost || this.freeBench <= 0 && !this.canMerge(c.id) ? "disabled" : "") + '>RECRUTER · ' + cost + ' ◈</button></article>';
    }).join("") + '</div>';
  }
  render() {
    unmountFigurines(this.app);
    const planning = this.phase === "planning";
    const playerTeam = this.boardUnits;
    const traits = this.traits();
    const status = this.phase === "battle" ? "COMBAT EN COURS" : this.phase === "result" ? "MANCHE TERMINÉE" : this.phase === "defeat" ? "ÉPREUVE TERMINÉE" : "PHASE DE PRÉPARATION";
    this.app.innerHTML = '<div class="asb-game"><header class="asb-header"><div class="asb-brand"><span>ASB</span><div><b>ALL STAR BATTLEFIELD</b><small>ÉPREUVES DE CONVERGENCE</small></div></div><div class="asb-header-actions"><span class="asb-phase">' + status + '</span><button id="asb-home" class="asb-secondary">QUITTER</button></div></header>' +
      '<section class="asb-hud"><div><small>MANCHE</small><b>' + this.stage + '</b></div><div><small>PV</small><b class="health">' + this.health + '</b></div><div><small>OR</small><b class="gold-text">◈ ' + this.gold + '</b></div><div><small>NIVEAU</small><b>' + this.level + '</b></div><div><small>XP</small><b>' + this.xp + ' / ' + this.xpNeeded + '</b></div><div><small>SÉRIE</small><b>' + (this.streak ? this.streak + (this.streakType === "win" ? "V" : "D") : "—") + '</b></div><div><small>VICTOIRES</small><b>' + this.wins + '</b></div></section>' +
      '<main class="asb-layout"><section class="asb-main"><div class="asb-board-heading"><div><small>ARÈNE DE CONVERGENCE</small><h1>TON CHAMP DE BATAILLE</h1></div><span>' + playerTeam.length + ' / ' + this.level + ' unités déployées</span></div>' +
      this.renderBoard() +
      '<div class="asb-bench-head"><b>BANC DE RÉSERVE</b><small>' + this.bench.length + ' / 9</small></div><div class="asb-bench">' + Array.from({length:9}, (_, i) => this.bench[i] ? this.unitCard(this.bench[i], "bench", i) : '<div class="asb-bench-empty">+' + (i + 1) + '</div>').join("") + '</div>' +
      '<div class="asb-traits"><b>SYNERGIES ACTIVES</b>' + (traits.length ? traits.map(t => '<span class="asb-trait" title="' + esc(t.bonus) + '">' + esc(t.name) + ' <b>' + t.count + '</b><small> ' + esc(t.bonus) + '</small></span>').join("") : '<small>Déploie au moins deux personnages du même univers.</small>') + '</div></section>' +
      '<aside class="asb-side"><section class="asb-panel"><div class="asb-panel-heading"><div><small>ADVERSAIRES</small><h2>VAGUE ' + this.stage + '</h2></div><span>' + this.enemyPreview.length + ' unités</span></div><p class="asb-message">' + esc(this.message) + '</p><div class="asb-enemy-list">' + this.enemyPreview.map(u => '<span>' + esc(u.name) + '</span>').join("") + '</div></section>' +
      '<section class="asb-panel asb-shop-panel"><div class="asb-panel-heading"><div><small>RECRUTEMENT</small><h2>LA BOUTIQUE</h2></div><button id="asb-lock" class="asb-secondary">' + (this.shopLocked ? "🔒" : "🔓") + '</button></div>' +
      (planning ? this.renderShop() : '<p class="asb-message">La boutique sera disponible à la prochaine phase de préparation.</p>') +
      '<div class="asb-shop-actions"><button id="asb-reroll" class="asb-secondary" ' + (!planning || this.gold < 2 ? "disabled" : "") + '>↻ Actualiser · 2 or</button><button id="asb-xp" class="asb-secondary" ' + (!planning || this.gold < 4 || this.level >= 9 ? "disabled" : "") + '>Acheter 4 XP · 4 or</button></div></section>' +
      '<section class="asb-panel asb-selected-panel"><small>GESTION DES UNITÉS</small><p>' + (this.selected ? "Un personnage est sélectionné. Choisis une case de ton camp ou vends-le." : "Sélectionne un personnage sur le banc ou le plateau.") + '</p><button id="asb-sell" class="asb-secondary" ' + (!planning || !this.selected ? "disabled" : "") + '>VENDRE LE PERSONNAGE SÉLECTIONNÉ</button></section>' +
      '<section class="asb-panel asb-actions-panel">' +
      (planning ? '<button id="asb-fight" class="asb-primary" ' + (!playerTeam.length ? "disabled" : "") + '>LANCER LE COMBAT AUTOMATIQUE ↗</button>' :
       this.phase === "result" ? '<button id="asb-next" class="asb-primary">MANCHE SUIVANTE ↗</button>' :
       this.phase === "defeat" ? '<button id="asb-restart" class="asb-primary">RECOMMENCER L’ÉPREUVE</button>' :
       '<p>Le combat se déroule automatiquement…</p>') +
      '</section></aside></main></div>';
    this.bind();
    mountFigurines(this.app, this.db.characters);
  }
  bind() {
    this.app.querySelector("#asb-home").onclick = () => { if (this.battleTimer) clearInterval(this.battleTimer); this.battleTimer = null; unmountFigurines(this.app); this.goHome(); };
    this.app.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => this.buy(Number(b.dataset.buy)));
    this.app.querySelectorAll("[data-unit-source]").forEach(b => {
      b.onclick = () => this.select(b.dataset.unitSource, Number(b.dataset.unitIndex));
      b.draggable = true;
      b.addEventListener("dragstart", event => {
        this.selected = {source: b.dataset.unitSource, index: Number(b.dataset.unitIndex)};
        if (event.dataTransfer) event.dataTransfer.setData("text/plain", "asb-unit");
      });
    });
    this.app.querySelectorAll("[data-cell]").forEach(b => {
      b.onclick = () => {
        const index = Number(b.dataset.cell);
        if (this.phase !== "planning") return;
        if (this.selected && this.selected.source === "board" && this.selected.index === index) {
          this.selected = null; this.message = "Sélection annulée."; this.render(); return;
        }
        if (!this.selected && this.board[index]) this.select("board", index);
        else this.placeAt(index);
      };
      b.addEventListener("dragover", event => event.preventDefault());
      b.addEventListener("drop", event => {
        event.preventDefault();
        if (this.phase !== "planning") return;
        const index = Number(b.dataset.cell);
        if (this.selected) this.placeAt(index);
      });
    });
    this.app.querySelector("#asb-lock").onclick = () => this.lockShop();
    this.app.querySelector("#asb-reroll").onclick = () => { if (this.phase === "planning" && this.gold >= 2) { this.refreshShop(); this.render(); } };
    this.app.querySelector("#asb-xp").onclick = () => this.buyXp();
    this.app.querySelector("#asb-sell").onclick = () => this.sellSelected();
    this.app.querySelector("#asb-fight")?.addEventListener("click", () => this.startBattle());
    this.app.querySelector("#asb-next")?.addEventListener("click", () => this.nextRound());
    this.app.querySelector("#asb-restart")?.addEventListener("click", () => this.reset());
  }
  destroy() { if (this.battleTimer) clearInterval(this.battleTimer); this.battleTimer = null; unmountFigurines(this.app); }
}

export function mountSolo(app, db, goHome) {
  const game = new SoloMode(app, db, goHome);
  return () => game.destroy();
}
