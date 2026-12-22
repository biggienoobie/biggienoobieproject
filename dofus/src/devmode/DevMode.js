export class DevMode {
  constructor({ root, onModeChange, onGridChange, onReset }) {
    this.onModeChange = onModeChange;
    this.onGridChange = onGridChange;
    this.onReset = onReset;
    this.mode = "move";
    this.visible = false;

    this.element = document.createElement("section");
    this.element.className = "devmode";
    this.element.setAttribute("aria-label", "Outils DevMode");

    this.toggle = document.createElement("button");
    this.toggle.className = "devmode__toggle";
    this.toggle.type = "button";
    this.toggle.textContent = "DEV";
    this.toggle.setAttribute("aria-expanded", "false");
    this.toggle.addEventListener("click", () => this.setVisible(!this.visible));

    this.panel = document.createElement("div");
    this.panel.className = "devmode__panel";
    this.panel.hidden = true;

    const heading = document.createElement("div");
    heading.className = "devmode__heading";
    heading.textContent = "DEVMODE · OUTILS DE TEST";

    this.status = document.createElement("p");
    this.status.className = "devmode__status";
    this.status.textContent = "Initialisation…";

    const actions = document.createElement("div");
    actions.className = "devmode__actions";
    this.moveButton = this.makeButton("Déplacement", () => this.setMode("move"));
    this.editButton = this.makeButton("Éditer les cases", () => this.setMode("edit"));
    this.gridButton = this.makeButton("Masquer la grille", () => {
      this.gridVisible = !this.gridVisible;
      this.onGridChange(this.gridVisible);
      this.gridButton.textContent = this.gridVisible ? "Masquer la grille" : "Afficher la grille";
    });
    this.resetButton = this.makeButton("Réinitialiser la carte", () => this.onReset());

    actions.append(this.moveButton, this.editButton, this.gridButton, this.resetButton);
    this.panel.append(heading, this.status, actions);
    this.element.append(this.toggle, this.panel);
    root.appendChild(this.element);

    this.handleKey = (event) => {
      if (event.key === "F2") {
        event.preventDefault();
        this.setVisible(!this.visible);
      }
    };
    window.addEventListener("keydown", this.handleKey);
    this.gridVisible = true;
    this.refreshModeButtons();
  }

  makeButton(label, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", action);
    return button;
  }

  setMode(mode) {
    this.mode = mode;
    this.onModeChange(mode);
    this.refreshModeButtons();
  }

  refreshModeButtons() {
    this.moveButton?.classList.toggle("is-active", this.mode === "move");
    this.editButton?.classList.toggle("is-active", this.mode === "edit");
  }

  setVisible(visible) {
    this.visible = Boolean(visible);
    this.panel.hidden = !this.visible;
    this.toggle.setAttribute("aria-expanded", String(this.visible));
    this.toggle.classList.toggle("is-open", this.visible);
  }

  update(state) {
    const selected = state.selectedTile
      ? `Case sélectionnée : ${state.selectedTile.x}, ${state.selectedTile.y}`
      : "Aucune case sélectionnée";
    this.status.textContent =
      `Carte : ${state.mapName} · Joueur : ${state.player.x}, ${state.player.y} · ${selected} · Cases praticables : ${state.walkable}/${state.total}`;
  }

  destroy() {
    window.removeEventListener("keydown", this.handleKey);
    this.element.remove();
  }
}
