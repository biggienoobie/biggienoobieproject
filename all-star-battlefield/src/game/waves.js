import {unitCost} from "./unit.js";
export function waveSize(stage){return Math.min(7,1+Math.floor(Math.max(1,stage)*.8));}
export function selectWaveCharacters(pool,stage,random=Math.random){
 if(!pool.length)return [];
 const factions=[...new Set(pool.map(character=>character.license))].sort();
 const faction=factions[(Math.max(1,stage)-1)%factions.length];
 const themed=pool.filter(character=>character.license===faction);
 const costLimit=Math.min(5,1+Math.floor((Math.max(1,stage)-1)/3));
 const affordable=themed.filter(character=>unitCost(character)<=costLimit);
 const roster=(affordable.length?affordable:themed.length?themed:pool).slice();
 const count=Math.min(waveSize(stage),roster.length),chosen=[];
 while(chosen.length<count){
  const index=Math.min(roster.length-1,Math.max(0,Math.floor(random()*roster.length)));
  chosen.push(roster.splice(index,1)[0]);
 }
 return chosen;
}
