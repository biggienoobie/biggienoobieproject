import { Container, Graphics } from "pixi.js";
import { IsoCoordinates } from "../world/IsoCoordinates.js";

export class MapRenderer {
  constructor(map, { tileWidth = 64, tileHeight = 32 } = {}) {
    this.map = map;
    this.iso = new IsoCoordinates(tileWidth, tileHeight);
    this.container = new Container();
    this.tiles = new Graphics();
    this.container.addChild(this.tiles);
    this.gridVisible = true;
    this.draw();
  }

  setGridVisible(visible) {
    this.gridVisible = Boolean(visible);
    this.draw();
  }

  draw() {
    this.tiles.clear();
    const w = this.iso.tileWidth;
    const h = this.iso.tileHeight;
    for (let y = 0; y < this.map.height; y += 1) {
      for (let x = 0; x < this.map.width; x += 1) {
        const p = this.iso.toScreen(x, y);
        const tile = this.map.getTile(x, y);
        const fill = tile.walkable
          ? ((x + y) % 2 ? 0x668d62 : 0x729a6c)
          : 0x53616a;
        this.tiles.poly([
          p.x, p.y - h / 2,
          p.x + w / 2, p.y,
          p.x, p.y + h / 2,
          p.x - w / 2, p.y
        ]).fill({ color: fill });
        if (this.gridVisible) {
          this.tiles.poly([
            p.x, p.y - h / 2,
            p.x + w / 2, p.y,
            p.x, p.y + h / 2,
            p.x - w / 2, p.y
          ]).stroke({ color: 0x304b38, width: 1, alpha: 0.55 });
        }
      }
    }
  }
}
