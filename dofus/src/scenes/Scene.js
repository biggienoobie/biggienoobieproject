export class Scene {
  container = null;

  async enter() {}
  update() {}
  async exit() {}
  destroy() {
    this.container?.destroy({ children: true });
    this.container = null;
  }
}