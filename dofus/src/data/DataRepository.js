const STORAGE_KEY = "dofus-devmode-database-v1";

export const DATA_CATEGORIES = [
  { id: "characters", label: "Personnages", singular: "Personnage" },
  { id: "items", label: "Objets", singular: "Objet" },
  { id: "monsters", label: "Monstres", singular: "Monstre" },
  { id: "npcs", label: "PNJ", singular: "PNJ" },
  { id: "quests", label: "Quêtes", singular: "Quête" },
  { id: "maps", label: "Monde & cartes", singular: "Carte" },
  { id: "spells", label: "Sorts", singular: "Sort" }
];

const initialData = {
  characters: [{ id: "adventurer", name: "Aventurier", level: 1, class: "À définir" }],
  items: [],
  monsters: [],
  npcs: [{ id: "incarnam-guide", name: "Maître des voyageurs", role: "Guide", mapId: "incarnam-meadow", x: 7, y: 4, dialogueId: "incarnam-guide" }],
  quests: [],
  maps: [{ id: "incarnam-meadow", name: "Prairie d'Incarnam", width: 12, height: 9, theme: "prairie" }],
  spells: []
};

export class DataRepository {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...structuredClone(initialData), ...JSON.parse(saved) } : structuredClone(initialData);
    } catch {
      return structuredClone(initialData);
    }
  }

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }

  list(category) {
    return [...(this.data[category] ?? [])];
  }

  create(category, record) {
    if (!DATA_CATEGORIES.some((item) => item.id === category)) throw new Error("Catégorie inconnue.");
    const normalized = { ...record, id: record.id || `${category}-${Date.now()}`, _devStatus: "pending" };
    if (!normalized.name || !String(normalized.name).trim()) throw new Error("Le champ name est obligatoire.");
    this.data[category] ??= [];
    this.data[category].push(normalized);
    this.save();
    return normalized;
  }

  update(category, id, patch) {
    const list = this.data[category] ?? [];
    const index = list.findIndex((entry) => entry.id === id);
    if (index < 0) throw new Error("Fiche introuvable.");
    list[index] = { ...list[index], ...patch, id };
    this.save();
    return list[index];
  }

  remove(category, id) {
    this.data[category] = (this.data[category] ?? []).filter((entry) => entry.id !== id);
    this.save();
  }

  pending() {
    return DATA_CATEGORIES.flatMap((category) =>
      (this.data[category.id] ?? [])
        .filter((entry) => entry._devStatus === "pending")
        .map((entry) => ({ category: category.id, ...entry }))
    );
  }

  markExported(ids) {
    for (const category of DATA_CATEGORIES) {
      for (const entry of this.data[category.id] ?? []) {
        if (ids.includes(entry.id)) entry._devStatus = "sent";
      }
    }
    this.save();
  }

  exportAll() {
    return JSON.stringify(this.data, null, 2);
  }
}
