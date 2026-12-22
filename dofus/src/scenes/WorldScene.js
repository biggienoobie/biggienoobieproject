import { Container, Graphics, Text, TextStyle } from "pixi.js";
import { GameConfig } from "../core/GameConfig.js";
import { Scene } from "./Scene.js";

export class WorldScene extends Scene {
  async enter({ app }) {
    this.container = new Container();

    const title = new Text({
      text: "DOFUS — fondations isométriques",
      style: new TextStyle({
        fill: "#f3f5f7",
        fontFamily: "Arial",
        fontSize: 22,
        fontWeight: "bold"
      })
    });
    title.anchor.set(0.5, 0);
    title.position.set(app.screen.width / 2, 28);
    this.container.addChild(title);

    const grid = new Graphics();
    const columns = 12;
    const rows = 9;
    const tileWidth = GameConfig.logicalTileWidth;
    const tileHeight = GameConfig.logicalTileHeight;
    const originX = app.screen.width / 2;
    const originY = Math.max(130, app.screen.height * 0.28);

    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < columns; x += 1) {
        const centerX = originX + (x - y) * tileWidth / 2;
        const centerY = originY + (x + y) * tileHeight / 2;
        grid
          .moveTo(centerX, centerY - tileHeight / 2)
          .lineTo(centerX + tileWidth / 2, centerY)
          .lineTo(centerX, centerY + tileHeight / 2)
          .lineTo(centerX - tileWidth / 2, centerY)
          .closePath()
          .stroke({ color: 0x6f8796, alpha: 0.45, width: 1 });
      }
    }

    this.container.addChild(grid);

    const hint = new Text({
      text: "Prototype technique — grille de test, aucune ressource Dofus propriétaire.",
      style: new TextStyle({
        fill: "#a9bac6",
        fontFamily: "Arial",
        fontSize: 13,
        align: "center"
      })
    });
    hint.anchor.set(0.5);
    hint.position.set(app.screen.width / 2, app.screen.height - 34);
    this.container.addChild(hint);
  }
}