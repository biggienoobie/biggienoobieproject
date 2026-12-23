import { getExperienceRange, getLevelFromExperience } from "../data/ExperienceTable.js";

const CLASSES = ["Cra","Ecaflip","Eniripsa","Enutrof","Feca","Iop","Osamodas","Pandawa","Sacrieur","Sadida","Sram","Xélor"];

const numberFormat = (value) => new Intl.NumberFormat("fr-FR").format(value ?? 0);

export class CharacterEditor {
  constructor(repository) {
    this.repository = repository;
    this.activeTab = "identity";
  }

  render(record, { onSave, onDelete }) {
    this.record = record;
    this.onSave = onSave;
    this.onDelete = onDelete;
    const value = record ?? { name: "", class: "Cra", level: 1, experience: 0, kamas: 0, spells: [], inventory: [] };
    const root = document.createElement("div");
    root.className = "character-editor";
    root.innerHTML = `
      <div class="devmode-editor__heading">
        <div><span>ÉDITEUR DE PERSONNAGE</span><h2>${record ? "Modifier le personnage" : "Créer un personnage"}</h2></div>
        ${record ? '<button type="button" class="danger" data-character-action="delete">Supprimer</button>' : ""}
      </div>
      <div class="character-editor__tabs" role="tablist">
        <button type="button" data-tab="identity" class="is-active">Identité & progression</button>
        <button type="button" data-tab="spells">Sorts <small>${(value.spells ?? []).length}</small></button>
        <button type="button" data-tab="inventory">Inventaire <small>${(value.inventory ?? []).length}</small></button>
      </div>
      <section class="character-editor__panel" data-panel="identity">
        <div class="character-editor__id">ID interne : <strong>${record?.id ?? "Attribué automatiquement à l'enregistrement"}</strong></div>
        <div class="character-editor__grid">
          <label>Pseudo<input name="name" type="text" maxlength="24" placeholder="Ex. Payou" value=""></label>
          <label>Classe<select name="class">${CLASSES.map((name) => `<option value="${name}" ${value.class === name ? "selected" : ""}>${name}</option>`).join("")}</select></label>
          <label>Niveau<input name="level" type="number" min="1" max="200" step="1" value="${value.level ?? 1}"></label>
          <label>Expérience cumulée<input name="experience" type="number" min="0" max="7407232000" step="1" value="${value.experience ?? 0}"></label>
          <label>Kamas<input name="kamas" type="number" min="0" step="1" value="${value.kamas ?? 0}"></label>
        </div>
        <div class="character-editor__xp-info" aria-live="polite"></div>
        <p class="character-editor__hint">L'expérience est enregistrée comme un total cumulé depuis le niveau 1. Le niveau choisi doit correspondre à ce total.</p>
      </section>
      <section class="character-editor__panel" data-panel="spells" hidden>
        <div class="character-editor__list" data-list="spells"></div>
        <div class="character-editor__add-row"><label>Ajouter un sort<select data-reference="spells"></select></label><label>Niveau du sort<select data-spell-level><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label><button type="button" data-character-action="add-spell">Ajouter</button></div>
      </section>
      <section class="character-editor__panel" data-panel="inventory" hidden>
        <div class="character-editor__list" data-list="inventory"></div>
        <div class="character-editor__add-row"><label>Ajouter un objet<select data-reference="items"></select></label><label>Quantité<input data-item-quantity type="number" min="1" step="1" value="1"></label><button type="button" data-character-action="add-item">Ajouter</button></div>
      </section>
      <div class="devmode-editor__actions"><span class="devmode-editor__error" role="status"></span><button type="button" class="primary" data-character-action="save">Enregistrer le personnage</button></div>`;
    root.querySelector('[name="name"]').value = value.name ?? "";
    this.root = root;
    this.draft = {
      spells: structuredClone(value.spells ?? []),
      inventory: structuredClone(value.inventory ?? [])
    };
    this.renderReferences();
    this.renderAssociations();
    this.updateExperienceInfo();
    root.addEventListener("click", (event) => this.handleClick(event));
    root.addEventListener("input", (event) => {
      if (event.target.name === "level" || event.target.name === "experience") this.updateExperienceInfo();
    });
    root.addEventListener("change", (event) => {
      if (event.target.name === "level" || event.target.name === "experience") this.updateExperienceInfo();
    });
    return root;
  }

  renderReferences() {
    for (const category of ["spells", "items"]) {
      const select = this.root.querySelector(`[data-reference="${category}"]`);
      const records = this.repository.list(category);
      select.replaceChildren();
      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = records.length ? "Choisir…" : category === "spells" ? "Aucun sort créé pour le moment" : "Aucun objet créé pour le moment";
      select.appendChild(placeholder);
      for (const record of records) {
        const option = document.createElement("option");
        option.value = String(record.id);
        option.textContent = record.name;
        select.appendChild(option);
      }
    }
  }

  renderAssociations() {
    this.renderAssociationList("spells");
    this.renderAssociationList("inventory");
    this.root.querySelector('[data-tab="spells"] small').textContent = this.draft.spells.length;
    this.root.querySelector('[data-tab="inventory"] small').textContent = this.draft.inventory.length;
  }

  renderAssociationList(type) {
    const container = this.root.querySelector(`[data-list="${type}"]`);
    container.replaceChildren();
    const entries = this.draft[type];
    if (!entries.length) {
      const empty = document.createElement("p");
      empty.className = "character-editor__empty";
      empty.textContent = type === "spells" ? "Aucun sort appris. Tu pourras en ajouter ici une fois les fiches de sorts créées." : "Inventaire vide. Tu pourras ajouter des objets une fois leurs fiches créées.";
      container.appendChild(empty);
      return;
    }
    for (const entry of entries) {
      const dataId = type === "spells" ? entry.spellId : entry.itemId;
      const reference = this.repository.list(type).find((item) => String(item.id) === String(dataId));
      const row = document.createElement("div");
      row.className = "character-editor__association";
      const label = document.createElement("strong");
      label.textContent = reference?.name ?? `Fiche supprimée (#${dataId})`;
      const detail = document.createElement("span");
      detail.textContent = type === "spells" ? `Niveau ${entry.level}` : `Quantité : ${numberFormat(entry.quantity)}`;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Retirer";
      remove.dataset.characterAction = "remove-entry";
      remove.dataset.entryType = type;
      remove.dataset.entryId = String(dataId);
      row.append(label, detail, remove);
      container.appendChild(row);
    }
  }

  updateExperienceInfo() {
    const level = Number(this.root.querySelector('[name="level"]').value);
    const experience = Number(this.root.querySelector('[name="experience"]').value);
    const info = this.root.querySelector(".character-editor__xp-info");
    if (!Number.isInteger(level) || level < 1 || level > 200) {
      info.textContent = "Le niveau doit être compris entre 1 et 200.";
      return;
    }
    const range = getExperienceRange(level);
    const detected = getLevelFromExperience(experience);
    if (level === 200) {
      info.textContent = `Niveau maximum atteint · Total requis : ${numberFormat(range.current)} XP.`;
    } else {
      info.textContent = `Niveau ${level} : ${numberFormat(range.current)} XP au début du niveau · ${numberFormat(range.next)} XP pour le niveau suivant (soit ${numberFormat(range.required)} XP sur ce palier).`;
    }
    if (Number.isFinite(experience) && experience >= 0 && detected !== level) {
      info.textContent += ` Attention : ce total d'XP correspond au niveau ${detected}.`;
      info.classList.add("is-warning");
    } else info.classList.remove("is-warning");
  }

  handleClick(event) {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.tab) {
      this.activeTab = button.dataset.tab;
      this.root.querySelectorAll("[data-tab]").forEach((tab) => tab.classList.toggle("is-active", tab === button));
      this.root.querySelectorAll("[data-panel]").forEach((panel) => { panel.hidden = panel.dataset.panel !== this.activeTab; });
    }
    const action = button.dataset.characterAction;
    if (action === "save") this.save();
    if (action === "delete") this.onDelete?.();
    if (action === "add-spell") this.addAssociation("spells");
    if (action === "add-item") this.addAssociation("inventory");
    if (action === "remove-entry") {
      const key = button.dataset.entryType === "spells" ? "spellId" : "itemId";
      this.draft[button.dataset.entryType] = this.draft[button.dataset.entryType].filter((entry) => String(entry[key]) !== button.dataset.entryId);
      this.renderAssociations();
    }
  }

  addAssociation(type) {
    const select = this.root.querySelector(`[data-reference="${type}"]`);
    if (!select.value) return;
    if (type === "spells") {
      const level = Number(this.root.querySelector("[data-spell-level]").value);
      const existing = this.draft.spells.find((entry) => String(entry.spellId) === select.value);
      if (existing) existing.level = level;
      else this.draft.spells.push({ spellId: select.value, level });
    } else {
      const quantity = Number(this.root.querySelector("[data-item-quantity]").value);
      if (!Number.isInteger(quantity) || quantity < 1) return;
      const existing = this.draft.inventory.find((entry) => String(entry.itemId) === select.value);
      if (existing) existing.quantity += quantity;
      else this.draft.inventory.push({ itemId: select.value, quantity });
    }
    this.renderAssociations();
  }

  save() {
    const error = this.root.querySelector(".devmode-editor__error");
    const read = (name) => this.root.querySelector(`[name="${name}"]`).value;
    const name = read("name").trim();
    const characterClass = read("class");
    const level = Number(read("level"));
    const experience = Number(read("experience"));
    const kamas = Number(read("kamas"));
    if (!name) { error.textContent = "Indique un pseudo."; return; }
    if (!CLASSES.includes(characterClass)) { error.textContent = "Choisis une classe valide."; return; }
    if (!Number.isInteger(level) || level < 1 || level > 200) { error.textContent = "Le niveau doit être compris entre 1 et 200."; return; }
    if (!Number.isSafeInteger(experience) || experience < 0 || experience > 7407232000) { error.textContent = "L'expérience doit être un nombre entier compris entre 0 et 7 407 232 000."; return; }
    if (!Number.isSafeInteger(kamas) || kamas < 0) { error.textContent = "Les kamas doivent être un nombre entier positif ou nul."; return; }
    if (getLevelFromExperience(experience) !== level) { error.textContent = `Le total d'expérience saisi correspond au niveau ${getLevelFromExperience(experience)}. Corrige le niveau ou l'expérience.`; return; }
    this.onSave?.({ name, class: characterClass, level, experience, kamas, spells: this.draft.spells, inventory: this.draft.inventory });
  }
}
