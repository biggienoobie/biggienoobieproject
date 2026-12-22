export class DialogueRepository {
  constructor() {
    this.dialogues = new Map([
      ["incarnam-guide", {
        id: "incarnam-guide",
        start: "welcome",
        nodes: {
          welcome: {
            text: "Bienvenue sur Incarnam, jeune aventurier ! C'est ici que commencent les premiers pas des voyageurs.",
            choices: [
              { label: "Comment me déplacer ?", next: "movement" },
              { label: "Que peux-tu m'apprendre ?", next: "learn" },
              { label: "Je vais explorer.", next: null }
            ]
          },
          movement: {
            text: "Clique sur une case libre pour t'y rendre. Ton personnage cherchera un chemin praticable jusqu'à ta destination.",
            choices: [
              { label: "D'accord, merci !", next: "welcome" },
              { label: "Je vais explorer.", next: null }
            ]
          },
          learn: {
            text: "Observe les chemins, les bâtiments et les habitants. Les points d'exclamation signalent souvent quelqu'un qui a quelque chose à te raconter.",
            choices: [
              { label: "Je vais regarder autour de moi.", next: null },
              { label: "Une autre question.", next: "welcome" }
            ]
          }
        }
      }]
    ]);
  }

  get(id) {
    return this.dialogues.get(id) ?? null;
  }
}
