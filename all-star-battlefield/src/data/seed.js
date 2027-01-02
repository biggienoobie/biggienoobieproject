import { provisionalCombatStats } from "./runtime.js";
export const LICENSES=[
{id:"dofus",name:"Dofus",description:"Classes des Douziens",rotation:"classes"},
{id:"mushroom",name:"Royaume Champignon",description:"Personnages du Royaume Champignon",rotation:"fixed"},
{id:"yugioh",name:"Yu-Gi-Oh!",description:"Monstres représentant leurs duellistes",rotation:"fixed"},
{id:"pokemon",name:"Pokémon",description:"Rotation par génération",rotation:"generation"},
{id:"valorant",name:"VALORANT",description:"10 agents tirés au sort par partie",rotation:"random-10"},
{id:"resident-evil",name:"Resident Evil",description:"Héros, antagonistes et factions",rotation:"fixed"},
{id:"final-fantasy",name:"Final Fantasy",description:"Rotation FF VII, VIII, IX, X, X-2 et XIII",rotation:"game"},
{id:"zelda",name:"The Legend of Zelda",description:"Personnages et transformations",rotation:"fixed"},
{id:"sonic",name:"Sonic",description:"Héros, antagonistes et machines",rotation:"fixed"},
{id:"dragon-ball",name:"Dragon Ball",description:"Rotation par arc narratif",rotation:"arc"}
];
const roster={
dofus:["Iop","Crâ","Ecaflip","Eniripsa","Enutrof","Féca","Osamodas","Sadida","Sram","Xélor","Sacrieur","Pandawa","Roublard","Zobal","Steamer","Eliotrope","Huppermage","Ouginak","Forgelance"],
mushroom:["Bowser","Bowser Jr.","Donkey Kong","Diddy Kong","Mario","Luigi","Yoshi","Peach","Wario","Waluigi","Toad","King K. Rool","Daisy","Rosalina","Birdo","Boo","Goomba","Koopa Troopa","Kamek","Roi Boo","Pauline","Cranky Kong"],
yugioh:["Magicien Sombre — Yugi","Dragon Blanc aux Yeux Bleus — Kaiba","Spadassin des Flammes — Joey","Sœurs de Dames Harpies — Mai","Atem — Yami Yugi","Grand Moth Ultimement Parfait — Insector Haga","Citrouille, Roi des Fantômes — Bonz","Dragon Ailé de Râ — Marik","Exodia — Yugi","Dragon Noir aux Yeux Rouges — Joey","Jinzo — Espa Roba","Relinquished — Pegasus","Cyber Dragon — Zane","Héros Élémentaire Néos — Jaden","Stardust Dragon — Yusei","Number 39: Utopia — Yuma","Decode Talker — Yusaku"],
pokemon:["Dracaufeu","Tortank","Florizarre","Pikachu","Mewtwo","Métamorph","Magicarpe","Blue","Professeur Chen","Ronflex","Évoli","Dracolosse","Ectoplasma","Mew","Lokhlass"],
valorant:["Brimstone","Viper","Omen","Killjoy","Cypher","Sova","Sage","Phoenix","Jett","Reyna","Raze","Breach","Skye","Yoru","Astra","KAY/O","Chamber","Neon","Fade","Harbor","Gekko","Deadlock","Iso","Clove","Vyse","Tejo","Waylay"],
"resident-evil":["Leon S. Kennedy","Claire Redfield","Chris Redfield","Jill Valentine","Ada Wong","Ashley Graham","Sheva Alomar","Rebecca Chambers","Carlos Oliveira","Barry Burton","Sherry Birkin","Ethan Winters","Rose Winters","Albert Wesker","William Birkin","Nemesis","Mr. X","Jack Baker","Lady Dimitrescu","Krauser","Ramón Salazar","Alexia Ashford","Mother Miranda"],
"final-fantasy":["Cloud — FF VII","Tifa — FF VII","Aerith — FF VII","Barret — FF VII","Red XIII — FF VII","Sephiroth — FF VII","Squall — FF VIII","Rinoa — FF VIII","Zell — FF VIII","Selphie — FF VIII","Irvine — FF VIII","Seifer — FF VIII","Djidane — FF IX","Bibi — FF IX","Grenat — FF IX","Steiner — FF IX","Freyja — FF IX","Kuja — FF IX","Tidus — FF X","Yuna — FF X","Auron — FF X","Wakka — FF X","Lulu — FF X","Seymour — FF X","Yuna — FF X-2","Rikku — FF X-2","Paine — FF X-2","Leblanc — FF X-2","Shuyin — FF X-2","Lightning — FF XIII","Snow — FF XIII","Sazh — FF XIII","Vanille — FF XIII","Fang — FF XIII","Hope — FF XIII"],
zelda:["Link","Zelda / Sheik","Ganondorf","Impa","Midona","Tetra","Skull Kid","Vaati","Ghirahim","Fi","Rauru","Urbosa","Revali","Daruk","Mipha","Ravio","Yuga","Zant","Twinrova"],
sonic:["Sonic","Tails","Knuckles","Amy Rose","Shadow","Rouge","Silver","Blaze","Cream","Big","Vector","Espio","Charmy","Dr. Eggman","Metal Sonic","Mecha Sonic","Infinite","Chaos","Zavok","Orbot","Cubot"],
"dragon-ball":["Goku — Saiyans","Vegeta — Saiyans","Gohan — Saiyans","Piccolo — Saiyans","Nappa — Saiyans","Raditz — Saiyans","Goku — Namek","Vegeta — Namek","Gohan — Namek","Krilin — Namek","Freezer — Namek","Zarbon — Namek","Dodoria — Namek","Ginyu — Namek","Trunks — Cyborgs/Cell","C-17 — Cyborgs/Cell","C-18 — Cyborgs/Cell","Cell — Cyborgs/Cell","Goten — Boo","Trunks — Boo","Gotenks — Boo","Buu — Boo","Babidi — Boo","Beerus — Super","Whis — Super","Hit — Super","Zamasu — Super","Jiren — Super","Broly — Super"]
};
const initialTags = {
  dofus: { "Osamodas":["summoner"], "Sadida":["summoner"], "Steamer":["machine"], "Xélor":["controller"], "Iop":["bruiser"], "Sacrieur":["bruiser"] },
  mushroom: { "Bowser":["bruiser","transformer"], "Donkey Kong":["bruiser"], "King K. Rool":["bruiser"], "Kamek":["summoner"], "Boo":["controller"], "Roi Boo":["controller"] },
  pokemon: { "Métamorph":["transformer"], "Mewtwo":["controller"] },
  valorant: { "Killjoy":["machine"], "Cypher":["controller"], "KAY/O":["machine"], "Jett":["speedster"], "Neon":["speedster"], "Yoru":["speedster"], "Omen":["controller"], "Viper":["controller"], "Sage":["controller"], "Astra":["controller"], "Fade":["controller"], "Chamber":["machine"] },
  "resident-evil": { "Nemesis":["bruiser","transformer"], "Mr. X":["bruiser"], "William Birkin":["transformer"], "Jack Baker":["transformer"], "Lady Dimitrescu":["transformer"], "Mother Miranda":["transformer"] },
  zelda: { "Link":["speedster"], "Zelda / Sheik":["transformer"], "Midona":["transformer"], "Skull Kid":["controller"], "Vaati":["controller"], "Ghirahim":["controller"] },
  sonic: { "Sonic":["speedster"], "Shadow":["speedster"], "Silver":["speedster"], "Blaze":["speedster"], "Metal Sonic":["machine"], "Mecha Sonic":["machine"], "Dr. Eggman":["machine"], "Orbot":["machine"], "Cubot":["machine"], "Chaos":["transformer"] },
  "dragon-ball": { "Goku — Saiyans":["transformer"], "Goku — Namek":["transformer"], "Vegeta — Saiyans":["transformer"], "Vegeta — Namek":["transformer"], "Gohan — Saiyans":["transformer"], "Freezer — Namek":["transformer"], "Buu — Boo":["transformer"], "Broly — Super":["transformer"], "Gotenks — Boo":["transformer"], "Nappa — Saiyans":["bruiser"], "Raditz — Saiyans":["bruiser"], "Piccolo — Saiyans":["bruiser"], "Babidi — Boo":["summoner"], "Ginyu — Namek":["controller"] }
};
export const CHARACTERS=Object.entries(roster).flatMap(([license,names])=>names.map((name,i)=>({id:license+"-"+String(i+1).padStart(3,"0"),combat:provisionalCombatStats(license+"-"+String(i+1).padStart(3,"0")),name,license,group:license==="dofus"?"Douzien":license==="valorant"?"Agent":license==="pokemon"?(name==="Blue"||name==="Professeur Chen"?"Dresseur / Professeur":"Pokémon"):license==="resident-evil"?(["Albert Wesker","William Birkin","Nemesis","Mr. X","Jack Baker","Lady Dimitrescu","Krauser","Ramón Salazar","Alexia Ashford","Mother Miranda"].includes(name)?"Antagoniste":"Héros / Alliés"):license==="sonic"?(["Dr. Eggman","Metal Sonic","Mecha Sonic","Infinite","Chaos","Zavok","Orbot","Cubot"].includes(name)?"Antagoniste / Machine":"Héros"):name.includes(" — ")?name.split(" — ")[1]:"Personnage",version:"",tags:initialTags[license]?.[name] || [],status:"candidate",notes:""})));
export const SYNERGIES=[
{id:"summoners",name:"Invocateurs",tag:"summoner",threshold:2,attackPct:10,hpPct:0,armor:0,description:"Unités capables d'appeler des alliés ou créatures.",status:"idea"},
{id:"bruisers",name:"Gros bras",tag:"bruiser",threshold:2,attackPct:10,hpPct:0,armor:0,description:"Combattants misant sur la puissance physique.",status:"idea"},
{id:"machines",name:"Machines et inventions",tag:"machine",threshold:2,attackPct:10,hpPct:0,armor:0,description:"Robots, armures et créations technologiques.",status:"idea"},
{id:"transformations",name:"Transformations",tag:"transformer",threshold:2,attackPct:10,hpPct:0,armor:0,description:"Unités dont la forme ou les capacités évoluent.",status:"idea"},
{id:"speedsters",name:"Rapidité",tag:"speedster",threshold:2,attackPct:10,hpPct:0,armor:0,description:"Unités misant sur la vitesse et l'initiative.",status:"idea"},
{id:"controllers",name:"Contrôle",tag:"controller",threshold:2,attackPct:10,hpPct:0,armor:0,description:"Unités capables de ralentir ou perturber l'adversaire.",status:"idea"}
];