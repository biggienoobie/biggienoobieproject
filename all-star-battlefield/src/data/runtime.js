const STORAGE_KEY="all-star-battlefield-devmode-v1";
const SCHEMA_VERSION=2;
const clone=value=>JSON.parse(JSON.stringify(value));
const hash=value=>Array.from(String(value)).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,17);
export function provisionalCombatStats(id) {
 const seed=hash(id),roll=seed%100,range=seed%4===0?3:seed%3===0?2:1;
 return {cost:roll<58?1:roll<87?2:3,maxHp:500+seed%180,attack:35+(seed>>>4)%28,attackSpeed:Number((.75+((seed>>>9)%60)/100).toFixed(2)),armor:18+((seed>>>13)%24)+(range===1?8:0),range,role:range>1?"distance":"frontline",provisional:true};
}
export function normalizeCombatStats(stats,id) {
 const fallback=provisionalCombatStats(id),value={...fallback,...(stats||{})};
 value.cost=Math.min(5,Math.max(1,Math.round(Number(value.cost)||fallback.cost)));
 const hp=Number(value.maxHp);value.maxHp=Number.isFinite(hp)&&hp>0?Math.min(10000,Math.round(hp)):fallback.maxHp;
 value.attack=Math.min(2000,Math.max(1,Math.round(Number(value.attack)||fallback.attack)));
 value.attackSpeed=Math.min(3,Math.max(.1,Number(value.attackSpeed)||fallback.attackSpeed));
 value.armor=Math.min(1000,Math.max(0,Math.round(Number(value.armor)||0)));
 value.range=Math.min(6,Math.max(1,Math.round(Number(value.range)||fallback.range)));
 value.role=["frontline","distance","support","control"].includes(value.role)?value.role:fallback.role;
 value.provisional=value.provisional!==false;
 return value;
}
export function loadDatabase(seed) {
 const fresh=()=>({schemaVersion:SCHEMA_VERSION,licenses:clone(seed.licenses),characters:clone(seed.characters),synergies:clone(seed.synergies),abilities:clone(seed.abilities || []),pending:[]});
 try {
  const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));
  if(!saved||!Array.isArray(saved.characters))return fresh();
  const db={...fresh(),...saved};
  db.licenses=Array.isArray(db.licenses)?db.licenses:clone(seed.licenses);
  db.characters=db.characters.filter(item=>item&&item.id&&item.name);
  db.synergies=Array.isArray(db.synergies)?db.synergies:clone(seed.synergies);
  db.abilities=Array.isArray(db.abilities)?db.abilities:clone(seed.abilities || []);
  db.pending=Array.isArray(db.pending)?db.pending:[];
  if((Number(saved.schemaVersion)||1)<SCHEMA_VERSION) {
   const seeded=new Map(seed.characters.map(character=>[character.id,character]));
   db.characters=db.characters.map(character=>{
    const defaults=seeded.get(character.id);
    const tags=Array.isArray(character.tags)&&character.tags.length?character.tags:(defaults?.tags?.length?clone(defaults.tags):(Array.isArray(character.tags)?character.tags:[]));
    return {...character,tags,combat:character.combat||clone(defaults?.combat||provisionalCombatStats(character.id))};
   });
  }
  db.schemaVersion=SCHEMA_VERSION;
  if((Number(saved.schemaVersion)||1)<SCHEMA_VERSION)persistDatabase(db);
  return db;
 } catch { return fresh(); }
}
export function persistDatabase(db) {
 try { localStorage.setItem(STORAGE_KEY,JSON.stringify(db)); return true; }
 catch(error) { console.error("Impossible de sauvegarder les données du DevMode",error); return false; }
}
