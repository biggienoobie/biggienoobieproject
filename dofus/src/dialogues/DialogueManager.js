export class DialogueManager {
  constructor({ repository, panel }) {
    this.repository = repository;
    this.panel = panel;
    this.currentDialogue = null;
    this.currentNpc = null;
    this.panel.setChoiceHandler((nodeId) => this.showNode(nodeId));
  }

  start(npc) {
    const dialogue = this.repository.get(npc.dialogueId);
    if (!dialogue) return false;
    this.currentDialogue = dialogue;
    this.currentNpc = npc;
    this.showNode(dialogue.start);
    return true;
  }

  showNode(id) {
    const node = this.currentDialogue?.nodes[id];
    if (!node) return this.close();
    this.panel.show(this.currentNpc, node);
  }

  close() {
    this.panel.element.hidden = true;
    this.currentDialogue = null;
    this.currentNpc = null;
  }
}
