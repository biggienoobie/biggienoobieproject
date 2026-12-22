export class SceneManager {
  #app;
  #events;
  #currentScene = null;

  constructor(app, events) {
    this.#app = app;
    this.#events = events;
  }

  async changeScene(scene) {
    if (this.#currentScene) {
      await this.#currentScene.exit?.();
      this.#app.stage.removeChildren();
      this.#currentScene.destroy?.();
    }

    this.#currentScene = scene;
    await scene.enter?.({ app: this.#app, events: this.#events });
    if (scene.container) this.#app.stage.addChild(scene.container);
  }

  update(deltaTime) {
    this.#currentScene?.update?.(deltaTime);
  }

  destroy() {
    this.#currentScene?.destroy?.();
    this.#app.stage.removeChildren();
    this.#currentScene = null;
  }
}