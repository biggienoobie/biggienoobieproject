import { LICENSES, CHARACTERS, SYNERGIES } from "./data/seed.js";
import "./styles.css";
import { mountSolo } from "./game/solo.js";
import { mountDevMode } from "./devmode.js";

const KEY = "all-star-battlefield-devmode-v1";
const clone = value => JSON.parse(JSON.stringify(value));
const fresh = () => ({ licenses: clone(LICENSES), characters: clone(CHARACTERS), synergies: clone(SYNERGIES), pending: [] });
let db;
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  db = saved && Array.isArray(saved.characters) ? { ...fresh(), ...saved, pending: saved.pending || [] } : fresh();
} catch { db = fresh(); }
const app = document.querySelector("#app");
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
function home() {
  app.innerHTML = '<header class="top"><div class="brand"><b>ASB</b><span>ALL STAR<br><strong>BATTLEFIELD</strong></span></div><button id="dev" class="outline">⚙ DEVMODE</button></header><section class="hero"><small>UNIVERS · COMBATS · STRATÉGIE</small><h1>ALL STAR<br><em>BATTLEFIELD</em></h1><p>Les univers s’affrontent. À toi de composer l’équipe qui fera la différence.</p><button id="solo" class="gold">MODE SOLO ↗</button><button id="codex" class="outline">CODEX DES PERSONNAGES</button><div class="status">● PREMIER CHANTIER · AUTO-BATTLER SOLO <small>Prototype en construction</small></div></section><section class="univers"><h2>LES 10 UNIVERS</h2><div class="cards">' + db.licenses.map((license, index) => '<article><small>0' + (index + 1) + '</small><h3>' + esc(license.name) + '</h3><p>' + esc(license.description) + '</p><b>' + db.characters.filter(character => character.license === license.id).length + ' PERSONNAGES</b></article>').join("") + '</div></section><footer>ALL STAR BATTLEFIELD <span>Prototype de développement · Gestion des données via DevMode</span></footer>';
  document.querySelector("#dev").onclick = () => mountDevMode(app, db, home);
  document.querySelector("#codex").onclick = () => mountDevMode(app, db, home, "characters");
  document.querySelector("#solo").onclick = () => mountSolo(app, db, home);
}
home();
