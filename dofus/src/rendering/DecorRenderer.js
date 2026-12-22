import { Container, Graphics } from "pixi.js";
import { IsoCoordinates } from "../world/IsoCoordinates.js";

export class DecorRenderer {
  constructor({ tileWidth = 64, tileHeight = 32 } = {}) {
    this.iso = new IsoCoordinates(tileWidth, tileHeight);
    this.container = new Container();
    this.items = [];
    this.draw();
  }

  draw() {
    this.container.removeChildren();
    this.items = [
      { type: "tree", x: 1, y: 1, variant: 0 },
      { type: "tree", x: 2, y: 6, variant: 1 },
      { type: "tree", x: 5, y: 1, variant: 2 },
      { type: "tree", x: 10, y: 2, variant: 1 },
      { type: "tree", x: 11, y: 7, variant: 0 },
      { type: "tree", x: 4, y: 8, variant: 2 },
      { type: "rock", x: 1, y: 4 },
      { type: "rock", x: 9, y: 7 },
      { type: "rock", x: 6, y: 2 },
      { type: "bush", x: 3, y: 1 },
      { type: "bush", x: 10, y: 5 },
      { type: "flowers", x: 2, y: 3 },
      { type: "flowers", x: 6, y: 7 },
      { type: "flowers", x: 9, y: 3 },
      { type: "house", x: 8, y: 1 },
      { type: "sign", x: 5, y: 5 }
    ].sort((a, b) => a.x + a.y - (b.x + b.y));

    for (const item of this.items) {
      const point = this.iso.toScreen(item.x, item.y);
      const graphic = new Graphics();
      graphic.position.set(point.x, point.y);
      if (item.type === "tree") this.drawTree(graphic, item.variant);
      if (item.type === "rock") this.drawRock(graphic);
      if (item.type === "bush") this.drawBush(graphic);
      if (item.type === "flowers") this.drawFlowers(graphic);
      if (item.type === "house") this.drawHouse(graphic);
      if (item.type === "sign") this.drawSign(graphic);
      this.container.addChild(graphic);
    }
  }

  drawTree(g, variant) {
    const greens = [0x39734b, 0x477f4d, 0x326b50];
    g.ellipse(0, 1, 23, 10).fill({ color: 0x263b2b, alpha: 0.3 });
    g.rect(-4, -26, 8, 29).fill(0x765034);
    g.ellipse(-10, -31, 16, 18).fill(greens[variant]);
    g.ellipse(9, -35, 17, 20).fill({ color: greens[(variant + 1) % 3] });
    g.ellipse(0, -49, 16, 19).fill({ color: greens[variant], alpha: 0.95 });
    g.ellipse(-6, -53, 6, 8).fill({ color: 0x83a96b, alpha: 0.45 });
  }

  drawRock(g) {
    g.ellipse(0, 1, 17, 7).fill({ color: 0x29372e, alpha: 0.25 });
    g.poly([-17, -2, -12, -16, -2, -23, 12, -18, 18, -4, 9, 2, -10, 3]).fill(0x858d83).stroke({ color: 0x535f59, width: 2 });
    g.poly([-12, -15, -2, -23, 2, -9, -8, -6]).fill({ color: 0xb4b9a8, alpha: 0.65 });
  }

  drawBush(g) {
    g.ellipse(0, 1, 18, 7).fill({ color: 0x263b2b, alpha: 0.25 });
    g.circle(-8, -8, 11).fill(0x39704b);
    g.circle(5, -12, 13).fill(0x4c8551);
    g.circle(14, -5, 9).fill(0x326444);
    g.circle(-4, -17, 4).fill({ color: 0x9ab56b, alpha: 0.65 });
  }

  drawFlowers(g) {
    g.ellipse(0, 0, 13, 5).fill({ color: 0x304a30, alpha: 0.2 });
    for (const [x, y, color] of [[-8, -5, 0xf1d77d], [2, -9, 0xf3e9c8], [9, -2, 0xd9a5c5], [-1, -1, 0xe7d5a0]]) {
      g.moveTo(x, 0).lineTo(x, y + 4).stroke({ color: 0x47744a, width: 2 });
      g.circle(x, y, 3).fill(color);
      g.circle(x + 2, y - 2, 1.5).fill(0xfff4d6);
    }
  }

  drawHouse(g) {
    g.ellipse(0, 5, 34, 12).fill({ color: 0x263b2b, alpha: 0.28 });
    g.poly([-25, -5, 0, -23, 25, -5, 25, 16, -25, 16]).fill(0xd2bd8c).stroke({ color: 0x6d5940, width: 2 });
    g.poly([-31, -7, 0, -34, 31, -7, 25, -1, 0, -25, -25, -1]).fill(0x8c5140).stroke({ color: 0x58372e, width: 2 });
    g.rect(-5, 2, 11, 14).fill(0x674832);
    g.rect(-20, 0, 9, 8).fill(0x9ec2c2).stroke({ color: 0x6d5940, width: 2 });
    g.rect(12, 0, 9, 8).fill(0x9ec2c2).stroke({ color: 0x6d5940, width: 2 });
  }

  drawSign(g) {
    g.ellipse(0, 1, 11, 5).fill({ color: 0x263b2b, alpha: 0.25 });
    g.rect(-2, -22, 4, 24).fill(0x765034);
    g.roundRect(-14, -30, 28, 12, 3).fill(0xc9a66c).stroke({ color: 0x654a30, width: 2 });
    g.moveTo(-8, -24).lineTo(8, -24).stroke({ color: 0x654a30, width: 1 });
  }
}
