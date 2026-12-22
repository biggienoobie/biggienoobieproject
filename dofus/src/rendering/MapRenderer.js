import { Container, Graphics } from "pixi.js";
import { IsoCoordinates } from "../world/IsoCoordinates.js";
export class MapRenderer {
  constructor(map, { tileWidth = 64, tileHeight = 32 } = {}) {
    this.map = map; this.iso = new IsoCoordinates(tileWidth, tileHeight);
    this.container = new Container(); this.tiles = new Graphics();
    this.container.addChild(this.tiles); this.draw();
  }
  draw() {
    const ox = 0, oy = 0, w = this.iso.tileWidth, h = this.iso.tileHeight;
    for (let y=0; y<this.map.height; y++) for (let x=0; x<this.map.width; x++) {
      const p = this.iso.toScreen(x,y,ox,oy);
      const tile = this.map.getTile(x,y);
      const fill = tile.walkable ? ((x+y)%2 ? 0x527b59 : 0x5d8963) : 0x46525b;
      this.tiles.poly([p.x,p.y-h/2,p.x+w/2,p.y,p.x,p.y+h/2,p.x-w/2,p.y]).fill({color:fill});
      this.tiles.poly([p.x,p.y-h/2,p.x+w/2,p.y,p.x,p.y+h/2,p.x-w/2,p.y]).stroke({color:0x263b32,width:1,alpha:0.6});
    }
  }
}