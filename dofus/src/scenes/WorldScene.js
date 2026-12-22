import { Container, Rectangle, Text } from "pixi.js";
import { GameConfig } from "../core/GameConfig.js";
import { GameMap } from "../world/Map.js";
import { IsoCoordinates } from "../world/IsoCoordinates.js";
import { Pathfinder } from "../world/Pathfinder.js";
import { Player } from "../entities/Player.js";
import { Npc } from "../entities/Npc.js";
import { MapRenderer } from "../rendering/MapRenderer.js";
import { PlayerRenderer } from "../rendering/PlayerRenderer.js";
import { DecorRenderer } from "../rendering/DecorRenderer.js";
import { NpcRenderer } from "../rendering/NpcRenderer.js";
import { DialogueRepository } from "../dialogues/DialogueRepository.js";
import { DialoguePanel } from "../dialogues/DialoguePanel.js";
import { DialogueManager } from "../dialogues/DialogueManager.js";
import { Scene } from "./Scene.js";

export class WorldScene extends Scene {
  constructor({ dataRepository }) {
    super();
    this.dataRepository = dataRepository;
  }

  async enter({ app }) {
    this.app = app;
    this.map = new GameMap({
      id: "incarnam-meadow",
      name: "Prairie d'Incarnam",
      width: 12,
      height: 9,
      blocked: [
        { x: 4, y: 2 }, { x: 4, y: 3 }, { x: 4, y: 4 },
        { x: 8, y: 5 }, { x: 8, y: 6 }, { x: 2, y: 7 },
        { x: 3, y: 7 }, { x: 9, y: 1 }, { x: 10, y: 1 },
        { x: 8, y: 1 }, { x: 9, y: 1 }
      ]
    });
    this.player = new Player({ name: "Aventurier", x: 2, y: 3 });
    this.pathfinder = new Pathfinder();
    this.iso = new IsoCoordinates(GameConfig.logicalTileWidth, GameConfig.logicalTileHeight);
    this.mode = "move";
    this.showGrid = false;
    this.selectedTile = null;
    this.moveClock = 0;
    this.lastViewport = { width: 0, height: 0 };

    this.container = new Container();
    this.worldContainer = new Container();
    this.worldContainer.sortableChildren = true;
    this.mapRenderer = new MapRenderer(this.map);
    this.mapRenderer.container.zIndex = 0;
    this.decorRenderer = new DecorRenderer();
    this.decorRenderer.container.zIndex = 1;
    this.playerRenderer = new PlayerRenderer(this.player);
    this.playerRenderer.container.zIndex = this.player.x + this.player.y;
    this.npcs = this.dataRepository.list("npcs").filter((npc) => npc.mapId === "incarnam-meadow")
      .map((data) => new Npc(data));
    this.npcRenderers = this.npcs.map((npc) => {
      const renderer = new NpcRenderer(npc);
      renderer.container.zIndex = npc.x + npc.y + 0.1;
      renderer.container.on("pointertap", (event) => {
        event.stopPropagation();
        this.dialogueManager.start(npc);
      });
      return renderer;
    });
    this.worldContainer.addChild(
      this.mapRenderer.container,
      this.decorRenderer.container,
      this.playerRenderer.container,
      ...this.npcRenderers.map((renderer) => renderer.container)
    );
    this.container.addChild(this.worldContainer);

    this.header = new Text({
      text: "INCARNAM · PRAIRIE DES VOYAGEURS",
      style: { fontFamily: "Arial", fontSize: 17, fontWeight: "bold", fill: "#fff0ce", letterSpacing: 1.5, stroke: { color: "#354232", width: 4 } }
    });
    this.header.anchor.set(0.5, 0);
    this.container.addChild(this.header);
    this.hint = new Text({
      text: "Explore la prairie et parle au Maître des voyageurs.",
      style: { fontFamily: "Arial", fontSize: 12, fill: "#fff4d8", stroke: { color: "#354232", width: 3 } }
    });
    this.hint.anchor.set(0.5, 1);
    this.container.addChild(this.hint);

    this.worldContainer.eventMode = "static";
    this.worldContainer.cursor = "pointer";
    this.worldContainer.hitArea = new Rectangle(0, 0, 900, 650);
    this.worldContainer.on("pointertap", this.handleWorldTap);

    const root = app.canvas.parentElement;
    this.dialoguePanel = new DialoguePanel({ root });
    this.dialogueManager = new DialogueManager({
      repository: new DialogueRepository(),
      panel: this.dialoguePanel
    });
    this.layout();
  }

  handleWorldTap = (event) => {
    const local = this.worldContainer.toLocal(event.global);
    const tile = this.iso.toGrid(local.x, local.y);
    if (!this.map.getTile(tile.x, tile.y)) return;
    this.selectedTile = tile;
    if (this.mode === "edit") {
      if (tile.x === this.player.x && tile.y === this.player.y) return;
      const target = this.map.getTile(tile.x, tile.y);
      target.walkable = !target.walkable;
      this.mapRenderer.draw();
      return;
    }
    const path = this.pathfinder.findPath(this.map, this.player, tile);
    if (path.length) this.player.setPath(path);
  };

  setMode(mode) {
    this.mode = mode === "edit" ? "edit" : "move";
    this.hint.text = this.mode === "edit"
      ? "ÉDITION : touche une case pour modifier son accessibilité."
      : "Explore la prairie et parle au Maître des voyageurs.";
  }

  setGridVisible(visible) {
    this.showGrid = Boolean(visible);
    this.mapRenderer.setGridVisible(this.showGrid);
  }

  resetMap() {
    for (const row of this.map.tiles) for (const tile of row) tile.walkable = true;
    for (const [x, y] of [[4, 2], [4, 3], [4, 4], [8, 5], [8, 6], [2, 7], [3, 7], [9, 1], [10, 1]]) {
      this.map.getTile(x, y).walkable = false;
    }
    this.player.setPosition(2, 3);
    this.player.setPath([]);
    this.playerRenderer.update();
    this.mapRenderer.draw();
  }

  getDebugState() {
    return {
      mapName: this.map.name,
      mode: this.mode,
      player: { x: this.player.x, y: this.player.y, name: this.player.name },
      selectedTile: this.selectedTile,
      walkable: this.map.tiles.flat().filter((tile) => tile.walkable).length,
      total: this.map.width * this.map.height
    };
  }

  layout() {
    const { width, height } = this.app.screen;
    const tileWidth = GameConfig.logicalTileWidth;
    const tileHeight = GameConfig.logicalTileHeight;
    const mapLeft = -(this.map.height - 1) * tileWidth / 2 - tileWidth / 2;
    const mapRight = (this.map.width - 1) * tileWidth / 2 + tileWidth / 2;
    const mapTop = -tileHeight / 2 - 60;
    const mapBottom = (this.map.width + this.map.height - 2) * tileHeight / 2 + tileHeight / 2;
    const mapWidth = mapRight - mapLeft;
    const mapHeight = mapBottom - mapTop;
    const scale = Math.min(1, (width - 24) / mapWidth, (height - 150) / mapHeight);
    this.worldContainer.scale.set(scale);
    this.worldContainer.position.set(
      width / 2 - ((mapLeft + mapRight) / 2) * scale,
      100 + Math.max(0, (height - 150 - mapHeight * scale) / 2) - mapTop * scale
    );
    this.worldContainer.hitArea = new Rectangle(mapLeft, mapTop, mapWidth, mapHeight);
    this.header.position.set(width / 2, 22);
    this.hint.position.set(width / 2, height - 18);
    this.lastViewport = { width, height };
  }

  update(deltaTime) {
    const { width, height } = this.app.screen;
    if (width !== this.lastViewport.width || height !== this.lastViewport.height) this.layout();
    if (this.player.path.length) {
      this.moveClock += deltaTime / 60;
      if (this.moveClock >= 0.18) {
        this.moveClock = 0;
        this.player.update();
        this.playerRenderer.update();
        this.playerRenderer.container.zIndex = this.player.x + this.player.y;
      }
    } else this.moveClock = 0;
  }

  destroy() {
    this.worldContainer?.off("pointertap", this.handleWorldTap);
    this.dialoguePanel?.destroy();
    super.destroy();
  }
}
