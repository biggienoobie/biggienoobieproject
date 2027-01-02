const STORAGE_KEY = "all-star-battlefield-devmode-v1";
const clone = value => JSON.parse(JSON.stringify(value));
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
const TITLES = { characters:"Personnages", licenses:"Licences", abilities:"Compétences", synergies:"Synergies", pending:"À traiter" };
const ICONS = { characters:"♟", licenses:"◎", abilities:"✧", synergies:"✦", pending:"◷" };
import { mountFigurines, unmountFigurines } from "./game/figurines.js";
import { persistDatabase } from "./data/runtime.js";

export function mountDevMode(app, db, onBack, initialTab = "characters") {
  let tab = initialTab;
  let search = "";
  let licenseFilter = "all";
  let statusFilter = "all";
  let selectedId = null;
  let view = "list";
  let editing = false;
  let notice = "Toutes les modifications sont sauvegardées dans ce navigateur.";
  const persist = () => { const ok = persistDatabase(db); if (!ok) notice = "Échec de sauvegarde : stockage local indisponible ou saturé. Copie tes changements avant de quitter."; return ok; };
  const licenseName = id => db.licenses.find(item => item.id === id)?.name || "Licence inconnue";
  const collection = () => tab === "pending" ? db.pending : db[tab];
  const count = key => key === "pending" ? db.pending.length : (db[key] || []).length;
  const makeId = (prefix, name) => {
    const slug = String(name || prefix).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 20) || prefix;
    let id = slug, n = 2;
    while (db[tab].some(item => item.id === id)) id = slug + "-" + n++;
    return id;
  };
  const pendingKey = item => item._type + ":" + item.id;
  const current = () => tab === "pending" ? db.pending.find(item => pendingKey(item) === selectedId) || null : collection().find(item => item.id === selectedId) || null;
  const filtered = () => collection().filter(item => {
    if (tab === "characters" && licenseFilter !== "all" && item.license !== licenseFilter) return false;
    if (["characters","synergies"].includes(tab) && statusFilter !== "all" && item.status !== statusFilter) return false;
    const haystack = [item.id,item.name,item.group,item.version,item.description,item.rotation,item.characterId,item.type,item.tag,(item.tags || []).join(" "),item.notes].join(" ").toLowerCase();
    return haystack.includes(search.toLowerCase());
  });
  const shell = () => {
    app.innerHTML = '<div class="dm-shell"><header class="dm-top"><button class="dm-brand" id="dm-home"><span class="dm-mark">ASB</span><span><b>ALL STAR BATTLEFIELD</b><small>ATELIER DE DONNÉES</small></span></button><div class="dm-top-right"><span class="dm-save"><i></i> SAUVEGARDE LOCALE</span><button class="dm-back" id="dm-back">↗ Retour au jeu</button></div></header><div class="dm-layout"><aside class="dm-sidebar"><div class="dm-side-label">BASES DE DONNÉES</div>' + ["characters","licenses","abilities","synergies","pending"].map(key => '<button class="dm-nav ' + (tab === key ? "active" : "") + '" data-tab="' + key + '"><span class="dm-nav-icon">' + ICONS[key] + '</span><span>' + TITLES[key] + '</span><b>' + count(key) + '</b></button>').join("") + '<div class="dm-side-help"><b>Conseil</b><p>Sélectionne une entrée pour consulter sa fiche. Le mode édition est séparé pour éviter les modifications accidentelles.</p></div></aside><main class="dm-main"><div class="dm-page-head"><div><div class="dm-eyebrow">GESTION DES DONNÉES / ' + TITLES[tab].toUpperCase() + '</div><h1>' + TITLES[tab] + '</h1><p>' + (tab === "characters" ? "Le catalogue central de tous les personnages jouables." : tab === "licenses" ? "Les univers et leurs règles de rotation." : tab === "abilities" ? "Les compétences actives, passives et ultimes associées aux personnages." : tab === "synergies" ? "Les familles et bonus qui relieront les personnages." : "Les changements locaux à intégrer au projet.") + '</p></div>' + (tab === "pending" ? "" : '<button id="dm-new" class="dm-primary">＋ Créer une fiche</button>') + '</div><div class="dm-workspace ' + (view === "detail" || editing ? "show-detail" : "") + '"><section class="dm-catalog"><div class="dm-catalog-head"><div><b>CATALOGUE</b><small>' + filtered().length + ' / ' + count(tab) + ' entrées</small></div><button id="dm-clear" class="dm-clear" title="Effacer la recherche">×</button></div><div class="dm-filters"><input id="dm-search" type="search" placeholder="⌕ Rechercher une fiche…" value="' + esc(search) + '">' + (tab === "characters" ? '<select id="dm-license"><option value="all">Toutes les licences</option>' + db.licenses.map(item => '<option value="' + esc(item.id) + '" ' + (licenseFilter === item.id ? "selected" : "") + '>' + esc(item.name) + '</option>').join("") + '</select>' : "") + (["characters","synergies"].includes(tab) ? '<select id="dm-status"><option value="all">Tous les statuts</option><option value="candidate" ' + (statusFilter === "candidate" ? "selected" : "") + '>Candidat</option><option value="idea" ' + (statusFilter === "idea" ? "selected" : "") + '>Idée</option><option value="ready" ' + (statusFilter === "ready" ? "selected" : "") + '>Prêt</option><option value="archived" ' + (statusFilter === "archived" ? "selected" : "") + '>Archivé</option></select>' : "") + '</div><div id="dm-records" class="dm-records"></div></section><section id="dm-detail" class="dm-detail"></section></div><footer class="dm-footer"><span id="dm-notice">' + esc(notice) + '</span><button id="dm-submit" class="dm-submit" ' + (db.pending.length ? "" : "disabled") + '>Préparer les fiches à intégrer <b>' + db.pending.length + '</b></button></footer></main></div></div>';
    app.querySelector("#dm-back").onclick = () => { unmountFigurines(app); onBack(); };
    app.querySelector("#dm-home").onclick = () => { unmountFigurines(app); onBack(); };
    app.querySelectorAll("[data-tab]").forEach(button => button.onclick = () => { tab = button.dataset.tab; selectedId = null; view = "list"; editing = false; render(); });
    app.querySelector("#dm-new")?.addEventListener("click", () => { selectedId = null; editing = true; view = "detail"; render(); });
    app.querySelector("#dm-search").oninput = event => { search = event.target.value; renderRecords(); };
    app.querySelector("#dm-license")?.addEventListener("change", event => { licenseFilter = event.target.value; renderRecords(); });
    app.querySelector("#dm-status")?.addEventListener("change", event => { statusFilter = event.target.value; renderRecords(); });
    app.querySelector("#dm-clear").onclick = () => { search = ""; const input = app.querySelector("#dm-search"); input.value = ""; renderRecords(); input.focus(); };
    app.querySelector("#dm-submit").onclick = submitPending;
    renderRecords();
    renderDetail();
  };
  function renderRecords() {
    const root = app.querySelector("#dm-records");
    if (!root) return;
    const rows = filtered();
    root.innerHTML = rows.map(item => {
      const subtitle = tab === "characters" ? licenseName(item.license) + (item.group ? " · " + item.group : "") : tab === "licenses" ? (item.rotation || "Rotation non définie") : tab === "synergies" ? (item.description || "Description à compléter") : tab === "abilities" ? ((db.characters.find(character=>character.id===item.characterId)?.name || "Personnage non défini") + " · " + (item.type || "active")) : (item._type || "Fiche") + " · " + (item._action || "Modification");
      const key = tab === "pending" ? pendingKey(item) : item.id;
      const active = selectedId === key;
      return '<button class="dm-record ' + (active ? "selected" : "") + '" data-id="' + esc(key) + '"><span class="dm-record-symbol">' + (tab === "characters" ? esc((item.name || "?").slice(0,1).toUpperCase()) : ICONS[tab]) + '</span><span class="dm-record-copy"><b>' + esc(item.name || item.id) + '</b><small>' + esc(subtitle) + '</small></span><span class="dm-record-state">' + esc(item.status || (item._pending ? "À traiter" : "")) + '</span></button>';
    }).join("") || '<div class="dm-no-results"><b>Aucune fiche trouvée</b><span>Essaie une autre recherche ou modifie les filtres.</span></div>';
    root.querySelectorAll("[data-id]").forEach(button => button.onclick = () => { selectedId = button.dataset.id; editing = false; view = "detail"; renderRecords(); renderDetail(); app.querySelector(".dm-workspace").classList.add("show-detail"); });
  }
  function field(label, name, value, options = {}) {
    const required = options.required ? " required" : "";
    const hint = options.hint ? '<small class="dm-field-hint">' + options.hint + '</small>' : "";
    if (options.select) return '<label class="dm-field"><span>' + label + '</span><select name="' + name + '"' + required + '>' + options.select.map(option => '<option value="' + esc(option.value) + '" ' + (String(value) === String(option.value) ? "selected" : "") + '>' + esc(option.label) + '</option>').join("") + '</select>' + hint + '</label>';
    if (options.textarea) return '<label class="dm-field dm-field-wide"><span>' + label + '</span><textarea name="' + name + '" rows="' + (options.rows || 4) + '"' + required + '>' + esc(value) + '</textarea>' + hint + '</label>';
    const min = options.min != null ? ' min="' + options.min + '"' : "";
    const max = options.max != null ? ' max="' + options.max + '"' : "";
    const step = options.step != null ? ' step="' + options.step + '"' : "";
    return '<label class="dm-field"><span>' + label + '</span><input name="' + name + '" type="' + (options.type || "text") + '" value="' + esc(value) + '"' + min + max + step + ' ' + (options.readonly ? "readonly" : "") + required + ' placeholder="' + esc(options.placeholder || "") + '">' + hint + '</label>';
  }
  function renderDetail() {
    const root = app.querySelector("#dm-detail");
    if (!root) return;
    unmountFigurines(root);
    const item = current();
    if (tab === "pending") {
      if (!item) { root.innerHTML = '<div class="dm-detail-empty"><div class="dm-empty-icon">◷</div><h2>Fiches en attente</h2><p>Sélectionne une entrée pour consulter son contenu, ou retire-la de la file.</p></div>'; return; }
      const details = Object.entries(item).filter(([key,value]) => !key.startsWith("_") && value !== "" && value !== null).flatMap(([key,value]) => value && typeof value === "object" ? (Array.isArray(value) ? [[key,value.join(", ")]] : Object.entries(value).map(([sub,val]) => [key + " · " + sub,val])) : [[key,value]]);
      root.innerHTML = '<div class="dm-detail-toolbar"><button class="dm-mobile-back" id="dm-list-back">← Liste</button><span class="dm-eyebrow">MODIFICATION EN ATTENTE</span><button id="dm-pending-remove" class="dm-danger">Retirer</button></div><div class="dm-form-title"><h2>' + esc(item.name || item.id) + '</h2><p>' + esc(item._type) + ' · ' + esc(item._action) + '</p></div><div class="dm-meta-grid">' + details.map(([key,value]) => '<div class="dm-meta"><small>' + esc(key) + '</small><b>' + esc(String(value)) + '</b></div>').join("") + '</div><div class="dm-detail-bottom"><span>Cette entrée sera transmise dans le brouillon GitHub.</span></div>';
      root.querySelector("#dm-pending-remove").onclick = () => { db.pending = db.pending.filter(entry => pendingKey(entry) !== selectedId); selectedId = null; notice = "Entrée retirée de la file."; persist(); render(); };
      root.querySelector("#dm-list-back").onclick = () => { view = "list"; app.querySelector(".dm-workspace").classList.remove("show-detail"); };
      return;
    }
    if (editing) { renderForm(root, item); return; }
    if (!item) {
      root.innerHTML = '<div class="dm-detail-empty"><div class="dm-empty-icon">⌖</div><h2>Consulter une fiche</h2><p>Choisis une entrée dans le catalogue pour afficher toutes ses informations, puis passe en édition si tu souhaites la modifier.</p><div class="dm-info-card"><b>Aperçus visuels</b><span>Les personnages disposent d’un aperçu 3D de travail. Goku possède désormais un modèle high-poly dédié.</span></div></div>';
      return;
    }
    const meta = tab === "characters" ? [['Identifiant',item.id],['Licence',licenseName(item.license)],['Groupe',item.group || "Non défini"],['Version / arc',item.version || "Non défini"],['Statut',item.status || "Non défini"],['Coût',item.combat?.cost ?? "—"],['PV',item.combat?.maxHp ?? "—"],['Attaque',item.combat?.attack ?? "—"],['Vitesse',item.combat?.attackSpeed ?? "—"],['Armure',item.combat?.armor ?? "—"],['Portée',item.combat?.range ?? "—"],['Rôle',item.combat?.role ?? "—"],['Équilibrage',item.combat?.provisional === false ? "Personnalisé" : "Provisoire"]] : tab === "licenses" ? [['Identifiant',item.id],['Rotation',item.rotation || "Non définie"]] : tab === "abilities" ? [['Identifiant',item.id],['Personnage',db.characters.find(character=>character.id===item.characterId)?.name || "Non défini"],['Type',item.type || "active"],['Recharge',(item.cooldown ?? 0) + " s"]] : [['Identifiant',item.id],['Statut',item.status || "Non défini"],['Tag',item.tag || "Non défini"],['Seuil',item.threshold ?? "—"],['Bonus attaque',item.attackPct ?? 0],['Bonus PV',item.hpPct ?? 0],['Bonus armure',item.armor ?? 0]];
    root.innerHTML = '<div class="dm-detail-toolbar"><button class="dm-mobile-back" id="dm-list-back">← Catalogue</button><span class="dm-eyebrow">FICHE ' + (tab === "abilities" ? "COMPÉTENCE" : tab.slice(0,-1).toUpperCase()) + '</span><div class="dm-detail-actions">' + (tab === "characters" ? '<button id="dm-prev" class="dm-secondary" title="Fiche précédente">‹</button><button id="dm-next" class="dm-secondary" title="Fiche suivante">›</button>' : '') + '<button id="dm-edit" class="dm-secondary">✎ Modifier</button><button id="dm-delete" class="dm-danger">Supprimer</button></div></div><div class="dm-profile">' + (tab === "characters" ? '<div class="dm-profile-art"><canvas class="dm-figurine-view" data-figurine-id="' + esc(item.id) + '" data-character-name="' + esc(item.name) + '" aria-label="Modèle 3D de ' + esc(item.name) + '"></canvas>' + (item.id === "dragon-ball-001" ? '<small>APERÇU 3D · GOKU HIGH-POLY</small>' : '<small>APERÇU 3D · MODÈLE DE TRAVAIL</small>') + '</div>' : '<div class="dm-profile-icon">' + ICONS[tab] + '</div>') + '<div><div class="dm-eyebrow">' + esc(tab === "characters" ? licenseName(item.license) : TITLES[tab]) + '</div><h2>' + esc(item.name) + '</h2><p>' + esc(item.description || item.group || "Aucune description renseignée.") + '</p></div></div><div class="dm-section-title">INFORMATIONS GÉNÉRALES</div><div class="dm-meta-grid">' + meta.map(pair => '<div class="dm-meta"><small>' + pair[0] + '</small><b>' + esc(pair[1]) + '</b></div>').join("") + '</div>' + (tab === "characters" ? '<div class="dm-section-title">TAGS</div><div class="dm-tags">' + ((item.tags || []).length ? item.tags.map(tag => '<span>' + esc(tag) + '</span>').join("") : '<small>Aucun tag défini.</small>') + '</div><div class="dm-section-title">NOTES</div><div class="dm-notes">' + esc(item.notes || "Aucune note pour le moment.") + '</div>' : tab === "licenses" ? '<div class="dm-section-title">DESCRIPTION</div><div class="dm-notes">' + esc(item.description || "Aucune description.") + '</div>' : '<div class="dm-section-title">DESCRIPTION</div><div class="dm-notes">' + esc(item.description || "Aucune description.") + '</div>') + '<div class="dm-detail-bottom"><span>Les changements sont conservés localement jusqu’à leur intégration.</span><button id="dm-edit-bottom" class="dm-primary">Modifier cette fiche</button></div>';
    if (tab === "characters") mountFigurines(root, db.characters);
    root.querySelector("#dm-edit").onclick = () => { editing = true; renderDetail(); };
    root.querySelector("#dm-edit-bottom").onclick = () => { editing = true; renderDetail(); };
    root.querySelector("#dm-delete").onclick = removeCurrent;
    const navigate = direction => {
      const rows = filtered(); const index = rows.findIndex(row => row.id === selectedId);
      const next = rows[index + direction]; if (!next) return;
      selectedId = next.id; editing = false; view = "detail";
      renderRecords(); renderDetail();
      app.querySelector(".dm-workspace").classList.add("show-detail");
    };
    root.querySelector("#dm-prev")?.addEventListener("click", () => navigate(-1));
    root.querySelector("#dm-next")?.addEventListener("click", () => navigate(1));
    root.querySelector("#dm-list-back").onclick = () => { view = "list"; app.querySelector(".dm-workspace").classList.remove("show-detail"); };
  }
  function renderForm(root, old) {
    const isNew = !old;
    const item = old || (tab === "characters" ? { name:"",license:db.licenses[0]?.id || "",group:"",version:"",tags:[],notes:"",status:"candidate" } : tab === "licenses" ? { name:"",rotation:"fixed",description:"" } : tab === "abilities" ? { name:"",characterId:db.characters[0]?.id || "",type:"active",cooldown:0,description:"" } : { name:"",status:"idea",tag:"",threshold:2,attackPct:0,hpPct:0,armor:0,description:"" });
    let form = '<div class="dm-detail-toolbar"><button class="dm-mobile-back" id="dm-cancel">← Annuler</button><span class="dm-eyebrow">' + (isNew ? "NOUVELLE FICHE" : "MODIFICATION") + '</span><span class="dm-edit-indicator">MODE ÉDITION</span></div><div class="dm-form-title"><h2>' + (isNew ? "Créer une entrée" : "Modifier la fiche") + '</h2><p>Les champs sont organisés pour cette catégorie de données.</p></div><form id="dm-form" class="dm-form-grid">';
    if (tab === "characters") form += field("Nom du personnage","name",item.name,{required:true,placeholder:"Ex. Goku"}) + field("Licence / univers","license",item.license,{select:db.licenses.map(license=>({value:license.id,label:license.name}))}) + field("Groupe / faction","group",item.group,{placeholder:"Ex. Saiyans"}) + field("Version / jeu / arc","version",item.version,{placeholder:"Ex. Namek, Cell, Super…"}) + field("Statut de la fiche","status",item.status || "candidate",{select:[{value:"candidate",label:"Candidat"},{value:"idea",label:"Idée"},{value:"ready",label:"Prêt à intégrer"},{value:"archived",label:"Archivé"}]}) + field("Tags","tags",(item.tags || []).join(", "),{hint:"Sépare les tags par des virgules."}) + field("Notes","notes",item.notes,{textarea:true,rows:5})
      + '<div class="dm-section-title dm-field-wide">STATISTIQUES DE COMBAT (PROVISOIRES)</div>'
      + field("Coût","combatCost",item.combat?.cost ?? 1,{type:"number",min:1,max:5})
      + field("Points de vie","combatHp",item.combat?.maxHp ?? 500,{type:"number",min:1,max:10000})
      + field("Attaque","combatAttack",item.combat?.attack ?? 40,{type:"number",min:1,max:2000})
      + field("Vitesse d’attaque","combatSpeed",item.combat?.attackSpeed ?? 1,{type:"number",min:0.1,max:3,step:0.05})
      + field("Armure","combatArmor",item.combat?.armor ?? 20,{type:"number",min:0,max:1000})
      + field("Portée","combatRange",item.combat?.range ?? 1,{type:"number",min:1,max:6})
      + field("Rôle","combatRole",item.combat?.role ?? "frontline",{select:[{value:"frontline",label:"Avant-garde"},{value:"distance",label:"Distance"},{value:"support",label:"Soutien"},{value:"control",label:"Contrôle"}]})
      + field("État des statistiques","combatStatus",item.combat?.provisional === false ? "validated" : "provisional",{select:[{value:"provisional",label:"Provisoires"},{value:"validated",label:"Validées"}]})
      + '<small class="dm-field-hint dm-field-wide">Valeurs de départ générées automatiquement. Elles restent provisoires tant que l’équilibrage n’est pas défini.</small>';
    if (tab === "licenses") form += field("Nom de la licence","name",item.name,{required:true,placeholder:"Nom de l’univers"}) + field("Identifiant","id",item.id || "",{placeholder:"Généré automatiquement",readonly:true}) + field("Organisation du roster","rotation",item.rotation,{select:[{value:"fixed",label:"Roster fixe"},{value:"classes",label:"Classes"},{value:"generation",label:"Rotation par génération"},{value:"random-10",label:"10 personnages aléatoires"},{value:"game",label:"Rotation par jeu"},{value:"arc",label:"Rotation par arc"}]}) + field("Description","description",item.description,{textarea:true,rows:5});
    if (tab === "abilities") form += field("Nom de la compétence","name",item.name,{required:true,placeholder:"Ex. Kamehameha"}) + field("Personnage associé","characterId",item.characterId,{required:true,select:db.characters.map(character=>({value:character.id,label:character.name}))}) + field("Type de compétence","type",item.type || "active",{select:[{value:"active",label:"Active"},{value:"passive",label:"Passive"},{value:"ultimate",label:"Ultime"}]}) + field("Temps de recharge (secondes)","cooldown",item.cooldown ?? 0,{type:"number",min:0,max:120}) + field("Description et effets","description",item.description,{textarea:true,rows:5});
    if (tab === "synergies") form += field("Nom de la synergie","name",item.name,{required:true,placeholder:"Ex. Invocateurs"}) + field("Statut","status",item.status || "idea",{select:[{value:"idea",label:"Idée"},{value:"design",label:"À concevoir"},{value:"ready",label:"Prête"},{value:"archived",label:"Archivée"}]}) + field("Tag technique","tag",item.tag || "",{required:true,placeholder:"Ex. summoner"}) + field("Seuil d’activation","threshold",item.threshold ?? 2,{type:"number",min:2,max:10}) + field("Bonus attaque (%)","attackPct",item.attackPct ?? 0,{type:"number",min:0,max:100}) + field("Bonus PV (%)","hpPct",item.hpPct ?? 0,{type:"number",min:0,max:100}) + field("Bonus armure","armor",item.armor ?? 0,{type:"number",min:0,max:200}) + field("Description","description",item.description,{textarea:true,rows:5});
    form += '</form><div class="dm-form-actions"><span id="dm-form-error"></span><button id="dm-save" class="dm-primary">' + (isNew ? "Créer la fiche" : "Enregistrer les modifications") + '</button></div>';
    root.innerHTML = form;
    root.querySelector("#dm-cancel").onclick = () => { editing = false; renderDetail(); };
    root.querySelector("#dm-save").onclick = () => saveForm(root, item, isNew);
  }
  function saveForm(root, old, isNew) {
    const form = root.querySelector("#dm-form");
    const value = name => form.elements[name]?.value.trim() || "";
    const name = value("name");
    const error = root.querySelector("#dm-form-error");
    if (!form.reportValidity()) return;
    if (!name) { error.textContent = "Le nom est obligatoire."; return; }
    const item = { ...(old || {}), name };
    if (isNew) item.id = makeId(tab.slice(0, -1) || tab, name);
    if (tab === "characters") {
      item.license = value("license"); item.group = value("group"); item.version = value("version");
      item.status = value("status"); item.tags = value("tags").split(",").map(tag=>tag.trim()).filter(Boolean);
      item.notes = value("notes");
      item.combat = { cost:Number(value("combatCost")), maxHp:Number(value("combatHp")), attack:Number(value("combatAttack")), attackSpeed:Number(value("combatSpeed")), armor:Number(value("combatArmor")), range:Number(value("combatRange")), role:value("combatRole"), provisional:value("combatStatus") !== "validated" };
    } else if (tab === "licenses") {
      item.rotation = value("rotation"); item.description = value("description");
    } else if (tab === "abilities") {
      item.characterId = value("characterId"); item.type = value("type"); item.cooldown = Number(value("cooldown")); item.description = value("description");
      if (!db.characters.some(character => character.id === item.characterId)) { error.textContent = "Sélectionne un personnage existant."; return; }
    } else if (tab === "synergies") {
      item.status = value("status"); item.tag = value("tag").toLowerCase().trim(); item.threshold = Number(value("threshold")); item.attackPct = Number(value("attackPct")); item.hpPct = Number(value("hpPct")); item.armor = Number(value("armor")); item.description = value("description");
    } else {
      item.status = value("status"); item.description = value("description");
    }
    const target = db[tab];
    const existingIndex = isNew ? -1 : target.findIndex(entry => entry.id === old.id);
    if (!isNew && existingIndex < 0) { error.textContent = "Cette fiche n’existe plus dans la base."; return; }
    const wasPendingCreate = !isNew && db.pending.some(entry => entry._type === tab && entry.id === item.id && entry._action === "create");
    if (isNew) target.push(item); else target[existingIndex] = item;
    db.pending = db.pending.filter(entry => !(entry._type === tab && entry.id === item.id));
    db.pending.push({ ...clone(item), _type:tab, _action:(isNew || wasPendingCreate) ? "create" : "update", _pending:true });
    selectedId = item.id; editing = false; view = "detail"; notice = "Fiche enregistrée localement et ajoutée à la file d’intégration.";
    persist(); shell();
    app.querySelector(".dm-workspace").classList.add("show-detail");
  }
  function removeCurrent() {
    const item = current();
    if (!item) return;
    if (tab === "licenses" && db.characters.some(character => character.license === item.id)) { notice = "Impossible de supprimer cette licence : des personnages y sont encore rattachés."; shell(); return; }
    if (tab === "characters" && db.abilities.some(ability => ability.characterId === item.id)) { notice = "Impossible de supprimer ce personnage : des compétences lui sont encore rattachées."; shell(); return; }
    if (!confirm('Supprimer définitivement "' + item.name + '" de cette base locale ?')) return;
    const wasNew = db.pending.some(entry => entry._type === tab && entry.id === item.id && entry._action === "create");
    db[tab] = db[tab].filter(entry=>entry.id!==item.id);
    db.pending = db.pending.filter(entry=>!(entry._type===tab && entry.id===item.id));
    if (!wasNew) db.pending.push({id:item.id,name:item.name,_type:tab,_action:"delete",_pending:true});
    selectedId = null; notice = wasNew ? "Nouvelle fiche supprimée localement." : "Suppression enregistrée dans la file d’intégration."; persist(); render();
  }
  function submitPending() {
    if (!db.pending.length) return;
    const body = "## Fiches préparées depuis le DevMode\n\nIntégrer les changements suivants dans les bases de données du jeu.\n\n" + JSON.stringify({ format:"all-star-battlefield-devmode-v2", records:db.pending }, null, 2);
    const url = new URL("https://github.com/biggienoobie/biggienoobieproject/issues/new");
    url.searchParams.set("title","[All Star Battlefield] Fiches DevMode à intégrer");
    url.searchParams.set("body",body);
    url.searchParams.set("labels","enhancement");
    window.open(url.toString(),"_blank","noopener");
    notice = "Brouillon GitHub ouvert : vérifie son contenu puis publie l’issue.";
    const label = app.querySelector("#dm-notice"); if (label) label.textContent = notice;
  }
  function render() { shell(); }
  render();
}
