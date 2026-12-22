export class DialoguePanel {
  constructor({ root, onClose }) {
    this.onClose = onClose;
    this.element = document.createElement("section");
    this.element.className = "dialogue-panel";
    this.element.hidden = true;
    this.portrait = document.createElement("div");
    this.portrait.className = "dialogue-panel__portrait";
    this.portrait.textContent = "✦";
    this.content = document.createElement("div");
    this.content.className = "dialogue-panel__content";
    this.name = document.createElement("h2");
    this.text = document.createElement("p");
    this.choices = document.createElement("div");
    this.choices.className = "dialogue-panel__choices";
    this.content.append(this.name, this.text, this.choices);
    this.element.append(this.portrait, this.content);
    root.appendChild(this.element);
  }

  show(npc, node) {
    this.npc = npc;
    this.element.hidden = false;
    this.name.textContent = npc.name;
    this.renderNode(node);
  }

  renderNode(node) {
    this.text.textContent = node.text;
    this.choices.replaceChildren();
    for (const choice of node.choices) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = choice.label;
      button.addEventListener("click", () => {
        if (choice.next) this.onChoice(choice.next);
        else this.close();
      });
      this.choices.appendChild(button);
    }
  }

  onChoice(next) { this.onSelect?.(next); }
  setChoiceHandler(handler) { this.onSelect = handler; }
  close() { this.element.hidden = true; this.onClose?.(); }
  destroy() { this.element.remove(); }
}
