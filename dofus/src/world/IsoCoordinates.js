export class IsoCoordinates {
  constructor(tileWidth = 64, tileHeight = 32) {
    this.tileWidth = tileWidth;
    this.tileHeight = tileHeight;
  }
  toScreen(x, y, originX = 0, originY = 0) {
    return { x: originX + (x - y) * this.tileWidth / 2, y: originY + (x + y) * this.tileHeight / 2 };
  }
  toGrid(screenX, screenY, originX = 0, originY = 0) {
    const dx = (screenX - originX) / (this.tileWidth / 2);
    const dy = (screenY - originY) / (this.tileHeight / 2);
    return { x: Math.round((dx + dy) / 2), y: Math.round((dy - dx) / 2) };
  }
}