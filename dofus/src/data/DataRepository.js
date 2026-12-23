const STORAGE_KEY = "dofus-devmode-database-v1";
export const DATA_CATEGORIES = [
  {id:"characters",label:"Personnages",singular:"Personnage"},{id:"items",label:"Objets",singular:"Objet"},
  {id:"monsters",label:"Monstres",singular:"Monstre"},{id:"npcs",label:"PNJ",singular:"PNJ"},
  {id:"quests",label:"Quêtes",singular:"Quête"},{id:"maps",label:"Monde & cartes",singular:"Carte"},
  {id:"spells",label:"Sorts",singular:"Sort"}
];
const initialData={
  characters:[{id:1,name:"Aventurier",class:"Cra",level:1,experience:0,kamas:0,spells:[],inventory:[]}],
  items:[],monsters:[],
  npcs:[{id:"incarnam-guide",name:"Maître des voyageurs",role:"Guide",mapId:"incarnam-meadow",x:7,y:4,dialogueId:"incarnam-guide"}],
  quests:[],maps:[{id:"incarnam-meadow",name:"Prairie d'Incarnam",width:12,height:9,theme:"prairie"}],spells:[]
};
const CLASSES=["Cra","Ecaflip","Eniripsa","Enutrof","Feca","Iop","Osamodas","Pandawa","Sacrieur","Sadida","Sram","Xélor"];
export class DataRepository{
  constructor(){this.data=this.load();}
  load(){try{const saved=localStorage.getItem(STORAGE_KEY);if(!saved)return structuredClone(initialData);const parsed=JSON.parse(saved);const merged={...structuredClone(initialData),...parsed};
    merged.characters=(merged.characters??[]).map((character,index)=>{const oldId=Number(character.id);return {...character,id:Number.isSafeInteger(oldId)&&oldId>0?oldId:index+1,
      class:CLASSES.includes(character.class)?character.class:"Cra",level:Math.min(200,Math.max(1,Number(character.level)||1)),
      experience:Math.max(0,Number(character.experience)||0),kamas:Math.max(0,Number(character.kamas)||0),
      spells:Array.isArray(character.spells)?character.spells:[],inventory:Array.isArray(character.inventory)?character.inventory:[],_devStatus:character._devStatus??"pending"};});
    this.data=merged;this.save();return merged;}catch{return structuredClone(initialData);}}
  save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(this.data));}
  list(category){return [...(this.data[category]??[])];}
  create(category,record){if(!DATA_CATEGORIES.some((item)=>item.id===category))throw new Error("Catégorie inconnue.");
    const id=category==="characters"?Math.max(0,...(this.data.characters??[]).map((entry)=>Number(entry.id)||0))+1:(record.id||`${category}-${Date.now()}`);
    const normalized={...record,id,_devStatus:"pending"};if(!normalized.name||!String(normalized.name).trim())throw new Error("Le nom est obligatoire.");
    this.data[category]??=[];this.data[category].push(normalized);this.save();return normalized;}
  update(category,id,patch){const list=this.data[category]??[];const index=list.findIndex((entry)=>String(entry.id)===String(id));if(index<0)throw new Error("Fiche introuvable.");
    list[index]={...list[index],...patch,id:list[index].id,_devStatus:"pending"};this.save();return list[index];}
  remove(category,id){this.data[category]=(this.data[category]??[]).filter((entry)=>String(entry.id)!==String(id));this.save();}
  pending(){return DATA_CATEGORIES.flatMap((category)=>(this.data[category.id]??[]).filter((entry)=>entry._devStatus==="pending").map((entry)=>({category:category.id,...entry})));}
  markExported(ids){for(const category of DATA_CATEGORIES)for(const entry of this.data[category.id]??[])if(ids.includes(entry.id))entry._devStatus="sent";this.save();}
  exportAll(){return JSON.stringify(this.data,null,2);}
}