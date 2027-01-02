const tagsOf=unit=>(Array.isArray(unit.tags)?unit.tags:[]).map(tag=>String(tag).trim().toLowerCase()).filter(Boolean);
export function calculateSynergies(units,definitions=[]) {
 return definitions.filter(def=>def.status==="ready"&&String(def.tag||"").trim()).map(def=>{
  const tag=String(def.tag).trim().toLowerCase();
  const count=units.filter(unit=>tagsOf(unit).includes(tag)).length;
  const threshold=Math.min(10,Math.max(2,Math.round(Number(def.threshold)||2)));
  if(count<threshold)return null;
  const attackPct=Math.min(100,Math.max(0,Number(def.attackPct)||0));
  const hpPct=Math.min(100,Math.max(0,Number(def.hpPct)||0));
  const armor=Math.min(200,Math.max(0,Number(def.armor)||0));
  return {id:def.id,name:def.name,count,threshold,tag,attackPct,hpPct,armor,bonus:[attackPct?"+ "+attackPct+"% ATQ":"",hpPct?"+ "+hpPct+"% PV":"",armor?"+ "+armor+" armure":""].filter(Boolean).join(", ")||"Bonus personnalisé"};
 }).filter(Boolean);
}
export function applySynergyEffects(units,synergies) {
 for(const unit of units) {
  const tags=tagsOf(unit);
  for(const synergy of synergies) {
   if(!tags.includes(synergy.tag))continue;
   if(synergy.attackPct)unit.attack=Math.round(unit.attack*(1+synergy.attackPct/100));
   if(synergy.hpPct){unit.maxHp=Math.round(unit.maxHp*(1+synergy.hpPct/100));unit.hp=Math.round(unit.hp*(1+synergy.hpPct/100));}
   if(synergy.armor)unit.armor+=synergy.armor;
  }
 }
}
