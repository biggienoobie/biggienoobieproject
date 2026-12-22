import { Container, Graphics, Text } from "pixi.js";
import { IsoCoordinates } from "../world/IsoCoordinates.js";

export class NpcRenderer {
  constructor(npc, options = {}) {
    this.npc = npc;
    this.iso = new IsoCoordinates(options.tileWidth ?? 64, options.tileHeight ?? 32);
    this.container = new Container();
    this.shadow = new Graphics().ellipse(0, 0, 15, 6).fill({ color: 0x17221b, alpha: 0.4 });
    this.body = new Graphics();
    this.body.circle(0, -34, 10).fill(0xe8c59a).stroke({ color: 0x563e31, width: 2 });
    this.body.roundRect(-11, -27, 22, 25, 5).fill(0x9b713c).stroke({ color: 0x563e31, width: 2 });
    this.body.moveTo(-10, -22).lineTo(-18, -11).stroke({ color: 0xe8c59a, width: 5 });
    this.body.moveTo(10, -22).lineTo(18, -11).stroke({ color: 0xe8c59a, width: 5 });
    this.body.rect(-9, -3, 7, 8).fill(0x684d3b);
    this.body.rect(3, -3, 7, 8).fill(0x684d3b);
    this.name = new Text({ text: npc.name, style: { fontFamily: "Arial", fontSize: 11, fontWeight: "bold", fill: "#fff2c9", stroke: { color: "#354232", width: 3 } } });
    this.name.anchor.set(0.5, 1);
    this.name.y = -49;
    this.marker = new Graphics().poly([0, -64, 6, -58, 0, -52, -6, -58]).fill(0xf4d56e);
    this.container.addChild(this.shadow, this.body, this.name, this.marker);
    this.container.eventMode = "static";
    this.container.cursor = "pointer";
    this.container.hitArea = { contains: (x, y) => x >= -24 && x <= 24 && y >= -70 && y <= 8 };
    this.update();
  }

  update() {
    const point = this.iso.toScreen(this.npc.x, this.npc.y);
    this.container.position.set(point.x, point.y - 2);
  }
}
