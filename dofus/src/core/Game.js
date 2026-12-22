import { Application } from "pixi.js";
import { GameConfig } from "./GameConfig.js";
import { EventBus } from "./EventBus.js";
import { SceneManager } from "./SceneManager.js";
import { WorldScene } from "../scenes/WorldScene.js";

export class Game {
  #root;
  #app;
  #sceneManager;
  #events;

  constructor({ root }) {
    this.#root = root;
    this.#events = new EventBus();
  }

  async start() {
    this.#app = new Application();
    await this.#app.init({
      background: GameConfig.background,
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, GameConfig.maxResolution),
      preference: "webgl",
      resizeTo: this.#root
    });

    this.#root.appendChild(this.#app.canvas);
    this.#sceneManager = new SceneManager(this.#app, this.#events);
    await this.#sceneManager.changeScene(new WorldScene());
    this.#app.ticker.add((ticker) => this.#sceneManager.update(ticker.deltaTime));
    window.addEventListener("resize", this.#handleResize);
    this.#events.emit("game:ready");
  }

  #handleResize = () => this.#events.emit("viewport:resize", {
    width: this.#root.clientWidth,
    height: this.#root.clientHeight
  });

  destroy() {
    window.removeEventListener("resize", this.#handleResize);
    this.#sceneManager?.destroy();
    this.#app?.destroy(true, { children: true });
  }
}