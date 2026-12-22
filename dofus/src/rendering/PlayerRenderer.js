import { Container, Graphics, Text } from "pixi.js";
import { IsoCoordinates } from "../world/IsoCoordinates.js";
export class PlayerRenderer {
  constructor(player, options = {}) {
    this.player = player; this.iso = new IsoCoordinates(options.tileWidth ?? 64, options.tileHeight ?? 32);
    this.container = new Container();
    this.shadow = new Graphics().ellipse(0, 0, 13, 6).fill({color:0x17221b,alpha:0.45});
    this.body = new Graphics().circle(0, -17, 11).fill({color:0xe9c18a}).stroke({color:0x553b2d,width:2});
    this.body.roundRect(-9,-12,18,24,5).fill(0x3978bd).stroke({color:0x203b5b,width:2});
    this.label = new Text({text:player.name,style:{fontFamily:"Arial",fontSize:11,fill:"#ffffff",stroke:{color:"#17212b",width:3}}});
    this.label.anchor.set(0.5,1); this.label.y=-31;
    this.container.addChild(this.shadow,this.body,this.label); this.update();
  }
  update() {
    const p=this.iso.toScreen(this.player.x,this.player.y);
    this.container.position.set(p.x,p.y-4);
  }
}