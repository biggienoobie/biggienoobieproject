import { Game } from "./core/Game.js";
import "./styles/main.css";

const root = document.querySelector("#game-root");

if (!root) {
  throw new Error("Élément #game-root introuvable.");
}

const game = new Game({ root });
await game.start();

if (import.meta.hot) {
  import.meta.hot.dispose(() => game.destroy());
}