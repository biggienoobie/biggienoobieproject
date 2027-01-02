import test from "node:test";
import assert from "node:assert/strict";
import {BattleUnit,unitCost} from "../src/game/unit.js";
import {AutoBattler} from "../src/game/auto-battler.js";
import {calculateSynergies,applySynergyEffects} from "../src/game/synergies.js";
import {interestIncome,streakIncome,roundIncome,xpNeededForLevel,sellPrice} from "../src/game/economy.js";
import {selectWaveCharacters,waveSize} from "../src/game/waves.js";
import {provisionalCombatStats,normalizeCombatStats,loadDatabase} from "../src/data/runtime.js";
const character=(id,combat={})=>({id,name:id,license:"test",combat:{...provisionalCombatStats(id),...combat}});
const fighter=(id,side,cell,combat={})=>{const u=new BattleUnit(character(id,combat));u.side=side;u.cell=cell;return u;};
test("combat profiles clamp invalid values",()=>{const s=normalizeCombatStats({cost:99,maxHp:-1,attack:0,attackSpeed:8,armor:-4,range:99,role:"invalid"},"test");assert.equal(s.cost,5);assert.equal(s.maxHp,provisionalCombatStats("test").maxHp);assert.equal(s.attack,provisionalCombatStats("test").attack);assert.equal(s.attackSpeed,3);assert.equal(s.armor,0);assert.equal(s.range,6);});
test("unit cost reads editable combat data",()=>{const c=character("test",{cost:4});assert.equal(unitCost(c),4);assert.equal(new BattleUnit(c).cost,4);});
test("hex distance treats six adjacent cells as one step",()=>{const a=fighter("a","player",{x:3,y:3}),battle=new AutoBattler([a],[fighter("b","enemy",{x:3,y:3})]);for(const cell of [{x:4,y:3},{x:2,y:3},{x:4,y:4},{x:3,y:2},{x:4,y:2},{x:3,y:4}])assert.equal(battle.distance(a,{cell}),1,JSON.stringify(cell));});
test("movement advances one unoccupied hex toward the target",()=>{const a=fighter("a","player",{x:0,y:0}),b=fighter("b","enemy",{x:4,y:4}),battle=new AutoBattler([a],[b]),before=battle.distance(a,b);battle.moveToward(a,b);assert.equal(battle.distance(a,b),before-1);assert.equal(battle.occupied(a.cell.x,a.cell.y),true);});
test("combat terminates and selects the surviving team",()=>{const a=fighter("a","player",{x:2,y:4},{attack:200,maxHp:500,attackSpeed:3,range:6}),b=fighter("b","enemy",{x:2,y:1},{attack:1,maxHp:100,attackSpeed:.1,range:1}),battle=new AutoBattler([a],[b]);for(let i=0;i<60&&!battle.done;i++)battle.step();assert.equal(battle.done,true);assert.equal(battle.winner,"player");});

test("ready cross-universe synergies activate from shared tags and apply their effects",()=>{
 const a=fighter("a","player",{x:0,y:0},{attack:100,maxHp:500});const b=fighter("b","player",{x:1,y:0},{attack:100,maxHp:500});
 a.tags=["summoner"];b.tags=["summoner"];a.attack=100;a.maxHp=500;a.hp=500;a.armor=0;b.attack=100;b.maxHp=500;b.hp=500;b.armor=0;
 const defs=[{id:"summoners",name:"Invocateurs",tag:"summoner",threshold:2,status:"ready",attackPct:10,hpPct:20,armor:5}];
 const active=calculateSynergies([a,b],defs);assert.equal(active.length,1);applySynergyEffects([a,b],active);
 assert.equal(a.attack,110);assert.equal(a.maxHp,600);assert.equal(a.armor,5);
});
test("synergies still marked as ideas do not activate",()=>{const a=fighter("a","player",{x:0,y:0});a.tags=["summoner"];assert.equal(calculateSynergies([a,a],[{tag:"summoner",threshold:2,status:"idea"}]).length,0);});

test("economy income, interest, streaks and XP thresholds are consistent",()=>{
 assert.equal(interestIncome(59),5);assert.equal(streakIncome(1),0);assert.equal(streakIncome(3),1);assert.equal(streakIncome(5),2);assert.equal(streakIncome(8),3);
 assert.deepEqual(roundIncome(25,3),{base:5,interest:2,streakBonus:1,total:8});
 assert.equal(xpNeededForLevel(3),6);assert.equal(xpNeededForLevel(4),8);assert.equal(xpNeededForLevel(9),0);
 assert.equal(sellPrice({cost:3,stars:2}),5);
});
test("enemy waves rotate factions, respect stage cost caps and avoid duplicate units",()=>{
 const pool=["a-1","a-2","a-3","b-1","b-2"].map((id,i)=>({id,name:id,license:id[0],combat:{...provisionalCombatStats(id),cost:i===4?3:1}}));
 const first=selectWaveCharacters(pool,1,()=>0),second=selectWaveCharacters(pool,2,()=>0);
 assert.ok(first.every(c=>c.license==="a"));assert.ok(second.every(c=>c.license==="b"));
 assert.equal(new Set(first.map(c=>c.id)).size,first.length);assert.equal(waveSize(1),1);assert.equal(waveSize(4),4);
});

test("legacy local databases migrate default tags and combat stats without replacing custom stats",()=>{
 const previous=globalThis.localStorage;
 const stored={characters:[{id:"hero",name:"Hero",tags:[]},{id:"custom",name:"Custom",tags:["speedster"],combat:{cost:4,maxHp:900,attack:90,attackSpeed:1,armor:20,range:2,role:"distance"}}]};
 globalThis.localStorage={getItem:()=>JSON.stringify(stored),setItem:()=>{}};
 try {
  const db=loadDatabase({licenses:[],synergies:[],abilities:[],characters:[
   {id:"hero",name:"Hero",tags:["machine"],combat:provisionalCombatStats("hero")},
   {id:"custom",name:"Custom",tags:["machine"],combat:provisionalCombatStats("custom")}
  ]});
  assert.deepEqual(db.characters[0].tags,["machine"]);
  assert.ok(db.characters[0].combat.maxHp>0);
  assert.equal(db.characters[1].combat.cost,4);
  assert.deepEqual(db.characters[1].tags,["speedster"]);
  assert.equal(db.schemaVersion,2);assert.deepEqual(db.abilities,[]);
 } finally { if(previous===undefined)delete globalThis.localStorage;else globalThis.localStorage=previous; }
});
