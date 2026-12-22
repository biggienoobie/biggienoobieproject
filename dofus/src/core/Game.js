import { Application } from "pixi.js";
import { GameConfig } from "./GameConfig.js";
import { EventBus } from "./EventBus.js";
import { SceneManager } from "./SceneManager.js";
import { WorldScene } from "../scenes/WorldScene.js";
import { DevMode } from "../devmode/DevMode.js";

export class Game {
  #root;
  #app;
  #sceneManager;
  #events;
  #devMode;
  #worldScene;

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
    this.#worldScene = new WorldScene();
    await this.#sceneManager.changeScene(this.#worldScene);
    this.#devMode = new DevMode({
      root: this.#root,
      onModeChange: (mode) => this.#worldScene.setMode(mode),
      onGridChange: (visible) => this.#worldScene.setGridVisible(visible),
      onReset: () => this.#worldScene.resetMap()
    });
    this.#app.ticker.add((ticker) => {
      this.#sceneManager.update(ticker.deltaTime);
      this.#devMode.update(this.#worldScene.getDebugState());
    });
    window.addEventListener("resize", this.#handleResize);
    this.#events.emit("game:ready");
  }

  #handleResize = () => this.#events.emit("viewport:resize", {
    width: this.#root.clientWidth,
    height: this.#root.clientHeight
  });

  destroy() {
    window.removeEventListener("resize", this.#handleResize);
    this.#devMode?.destroy();
    this.#sceneManager?.destroy();
    this.#app?.destroy(true, { children: true });
  }
}
