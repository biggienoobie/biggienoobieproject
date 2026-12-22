import { Game } from "./core/Game.js";
import "./styles/main.css";

async function bootstrap() {
  const root = document.querySelector("#game-root");

  if (!root) {
    throw new Error("Élément #game-root introuvable.");
  }

  const game = new Game({ root });
  await game.start();

  if (import.meta.hot) {
    import.meta.hot.dispose(() => game.destroy());
  }
}

bootstrap().catch((error) => {
  console.error("Impossible de démarrer le jeu :", error);
  const root = document.querySelector("#game-root");
  if (root) {
    root.textContent = "Le jeu n'a pas pu démarrer. Consulte la console pour plus de détails.";
  }
});
