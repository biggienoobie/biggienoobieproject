import { Container, Graphics } from "pixi.js";
import { IsoCoordinates } from "../world/IsoCoordinates.js";

export class MapRenderer {
  constructor(map, { tileWidth = 64, tileHeight = 32 } = {}) {
    this.map = map;
    this.iso = new IsoCoordinates(tileWidth, tileHeight);
    this.container = new Container();
    this.tiles = new Graphics();
    this.container.addChild(this.tiles);
    this.gridVisible = false;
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
    const path = new Set(["2,3", "3,3", "4,3", "5,4", "6,4", "7,4", "7,3", "7,2", "8,2"]);
    for (let y = 0; y < this.map.height; y += 1) {
      for (let x = 0; x < this.map.width; x += 1) {
        const p = this.iso.toScreen(x, y);
        const tile = this.map.getTile(x, y);
        const key = `${x},${y}`;
        const isPath = path.has(key);
        const fill = !tile.walkable ? 0x65736a : isPath ? 0xbba77b : ((x * 7 + y * 3) % 4 === 0 ? 0x709a62 : 0x7da66b);
        this.tiles.poly([
          p.x, p.y - h / 2,
          p.x + w / 2, p.y,
          p.x, p.y + h / 2,
          p.x - w / 2, p.y
        ]).fill({ color: fill });
        if (isPath && tile.walkable) {
          this.tiles.poly([p.x, p.y - h / 2 + 3, p.x + w / 2 - 5, p.y, p.x, p.y + h / 2 - 3, p.x - w / 2 + 5, p.y])
            .stroke({ color: 0xd4c193, width: 1, alpha: 0.4 });
        }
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
