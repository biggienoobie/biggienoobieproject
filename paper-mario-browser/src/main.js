import * as THREE from 'three';
import './styles/game.css';
import { createBattleSystem } from './battle.js';

const app=document.querySelector('#game');
const root=document.querySelector('#play-screen');
const scene=new THREE.Scene();
scene.background=new THREE.Color('#b9dce0');
scene.fog=new THREE.Fog('#b9dce0',22,42);
const camera=new THREE.PerspectiveCamera(39,root.clientWidth/root.clientHeight,.1,100);
camera.position.set(0,8.5,15);camera.lookAt(0,.8,0);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(root.clientWidth,root.clientHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;root.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xfff4d8,0x829c83,2.1));
const sun=new THREE.DirectionalLight(0xfff2d5,2.2);sun.position.set(-5,12,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const paper=(color)=>new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide});
function box(w,h,d,color,x,y,z,group=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;}
function paperSprite(draw,w,h){const c=document.createElement('canvas');c.width=256;c.height=320;const ctx=c.getContext('2d');draw(ctx);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));sprite.scale.set(w,h,1);sprite.castShadow=true;return sprite;}
function drawVillager(ctx){
  ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(128,292,60,11,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#8c6954';ctx.beginPath();ctx.ellipse(128,252,55,34,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#d9a1a0';ctx.beginPath();ctx.arc(128,132,62,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#745044';ctx.lineWidth=7;ctx.stroke();
  ctx.fillStyle='#f1c9a4';ctx.beginPath();ctx.arc(128,145,42,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#45362e';ctx.beginPath();ctx.arc(113,145,5,0,Math.PI*2);ctx.arc(143,145,5,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#9b5b54';ctx.lineWidth=4;ctx.beginPath();ctx.arc(128,158,10,.2,Math.PI-.2);ctx.stroke();
  ctx.fillStyle='#e9d6ad';ctx.fillRect(92,205,72,76);ctx.strokeStyle='#745044';ctx.lineWidth=6;ctx.strokeRect(92,205,72,76);
  ctx.fillStyle='#c45d4d';ctx.beginPath();ctx.moveTo(93,211);ctx.lineTo(164,211);ctx.lineTo(153,234);ctx.lineTo(128,224);ctx.lineTo(103,234);ctx.closePath();ctx.fill();
}
function tree(x,z,s=1){
 const g=new THREE.Group();box(.35,1.5,.35,'#9b6946',0,.75,0,g);
 for(let i=0;i<3;i++){const leaf=new THREE.Mesh(new THREE.CircleGeometry(1.05-i*.13,7),paper(i===1?'#79a86c':'#91bd79'));leaf.position.set((i-1)*.34,1.85+i*.35,.05+i*.02);leaf.scale.set(1.05,.86,1);leaf.rotation.z=(i-1)*-.18;g.add(leaf);const edge=new THREE.Mesh(new THREE.CircleGeometry(1.05-i*.13,7),paper('#547e58'));edge.position.set((i-1)*.34,1.82+i*.35,-.02);edge.scale.set(1.05,.86,1);g.add(edge);}
 g.position.set(x,0,z);g.scale.setScalar(s);scene.add(g);
}
function flower(x,z,color){const g=new THREE.Group();box(.07,.55,.07,'#4e8d5b',0,.27,0,g);const bloom=new THREE.Mesh(new THREE.CircleGeometry(.23,8),paper(color));bloom.position.y=.62;g.add(bloom);g.position.set(x,0,z);scene.add(g);}
const ground=box(30,.45,30,'#d7c18e',0,-.28,0);ground.receiveShadow=true;
box(30,.18,30,'#8e684d',0,-.57,0);
const meadow=box(28,.08,27,'#91b978',0,-.01,-.1);
const path=box(4,.12,22,'#d9bd8d',0,.055,-1.7);path.rotation.y=.03;
for(let i=0;i<8;i++){const peb=box(.34,.035,.28,'#b99b70',(i%2?1:-1)*1.5,.13,-10+i*2.7);peb.rotation.y=.4;}
for(const p of [[-8,-8,1.1],[8,-7,1.2],[-8,1,1],[8,3,1.15],[-7,9,1.3],[7,10,1.1],[-4,-11,.8],[5,-12,.8]])tree(...p);
for(const p of [[-5,-5,'#f1d27b'],[5,-3,'#e7a2a0'],[-6,5,'#f1d27b'],[6,7,'#e7a2a0'],[-3,10,'#fff0c1'],[3,-10,'#fff0c1']])flower(...p);
const arch=new THREE.Group();box(.28,3,.4,'#a96e50',-1.6,1.5,-9,arch);box(.28,3,.4,'#a96e50',1.6,1.5,-9,arch);box(3.5,.35,.4,'#a96e50',0,3,-9,arch);box(2.8,.12,.48,'#e8c77d',0,3.23,-9,arch);scene.add(arch);
// Mario de profil : surfaces papier articulées, avec profondeur réservée au tri avant/arrière.
const HERO_GROUND_Y=.05;
const hero=new THREE.Group();
const marioBody=new THREE.Group();hero.add(marioBody);
// L'orientation reprend la légère vue trois-quarts du modèle GameCube :
// le personnage reste tourné vers la droite, mais son plan s'ouvre un peu vers la caméra.
marioBody.rotation.y=-0.16;
const darkLine=new THREE.LineBasicMaterial({color:'#3b2925',linewidth:1});
function marioPiece(parent,points,color,z=.08){
 const shape=new THREE.Shape();shape.moveTo(points[0][0],points[0][1]);
 for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],points[i][1]);
 shape.closePath();
 const geo=new THREE.ShapeGeometry(shape);
 const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));
 mesh.position.z=z;mesh.renderOrder=Math.round(z*100)+20;parent.add(mesh);
 const outline=new THREE.LineSegments(new THREE.EdgesGeometry(geo,1),darkLine);
 outline.position.z=z+.002;outline.renderOrder=Math.round(z*100)+21;parent.add(outline);
 return mesh;
}
function marioOval(parent,x,y,rx,ry,color,z=.15){
 const shape=new THREE.Shape();shape.absellipse(0,0,rx,ry,0,Math.PI*2,false,0);
 const geo=new THREE.ShapeGeometry(shape);
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));
 g.add(mesh);
 const outline=new THREE.LineSegments(new THREE.EdgesGeometry(geo,1),darkLine);outline.position.z=.002;g.add(outline);
 return g;
}
const legs=[],arms=[];
// Les membres éloignés sont placés derrière le torse (z négatif), les membres proches devant.
const farLeg=new THREE.Group();farLeg.position.set(-.035,.52,-.055);marioBody.add(farLeg);
marioPiece(farLeg,[[-.075,.02],[.075,.02],[.085,-.2],[.045,-.34],[-.07,-.34],[-.09,-.2]],'#15539f',0);
const farAnkle=new THREE.Group();farAnkle.position.set(.025,-.31,.005);farLeg.add(farAnkle);
marioPiece(farAnkle,[[-.12,-.07],[.13,-.07],[.17,-.15],[.1,-.2],[-.15,-.18]],'#68402d',.01);
legs.push({hip:farLeg,ankle:farAnkle,side:-1});
const nearLeg=new THREE.Group();nearLeg.position.set(.085,.52,.19);marioBody.add(nearLeg);
marioPiece(nearLeg,[[-.085,.02],[.09,.02],[.105,-.2],[.065,-.34],[-.065,-.34],[-.1,-.2]],'#1762b9',0);
const nearAnkle=new THREE.Group();nearAnkle.position.set(.025,-.31,.015);nearLeg.add(nearAnkle);
marioPiece(nearAnkle,[[-.12,-.07],[.16,-.07],[.2,-.14],[.12,-.2],[-.15,-.18]],'#68402d',.02);
marioPiece(nearAnkle,[[-.08,-.075],[.13,-.075],[.16,-.12],[.08,-.15],[-.1,-.14]],'#95603d',.03);
legs.push({hip:nearLeg,ankle:nearAnkle,side:1});
// Torse étroit vu de profil, rigide et sans articulation.
marioPiece(marioBody,[[-.18,.48],[-.22,.84],[-.19,1.18],[-.12,1.3],[.13,1.3],[.2,1.15],[.22,.82],[.16,.48],[0,.4]],'#df3034',.08);
marioPiece(marioBody,[[-.17,.98],[-.12,1.13],[.13,1.13],[.18,.96],[.14,.57],[.08,.49],[-.1,.49],[-.15,.58]],'#1762b9',.12);
marioPiece(marioBody,[[-.12,1.27],[-.08,1.34],[.02,1.34],[.09,1.08],[-.04,1.06]],'#1762b9',.15);
marioOval(marioBody,-.015,1.07,.04,.04,'#f4c84c',.17);
// Bras : bras arrière complet derrière le corps, bras avant devant ; chacun garde épaule et coude.
const backShoulder=new THREE.Group();backShoulder.position.set(-.12,1.12,-.07);marioBody.add(backShoulder);
marioPiece(backShoulder,[[-.06,.04],[.06,.04],[.12,-.13],[.08,-.23],[-.055,-.19]],'#b9252b',0);
const backElbow=new THREE.Group();backElbow.position.set(.06,-.19,0);backShoulder.add(backElbow);
marioPiece(backElbow,[[-.055,.06],[.055,.06],[.07,-.13],[-.04,-.2],[-.09,-.12]],'#b9252b',.005);
marioOval(backElbow,.015,-.22,.075,.08,'#e8e1d7',.015);
arms.push({shoulder:backShoulder,elbow:backElbow,side:-1});
const frontShoulder=new THREE.Group();frontShoulder.position.set(.16,1.12,.2);marioBody.add(frontShoulder);
marioPiece(frontShoulder,[[-.065,.04],[.07,.04],[.15,-.12],[.12,-.23],[-.015,-.24],[-.09,-.13]],'#df3034',0);
const frontElbow=new THREE.Group();frontElbow.position.set(.11,-.2,.015);frontShoulder.add(frontElbow);
marioPiece(frontElbow,[[-.065,.07],[.065,.07],[.085,-.1],[.035,-.2],[-.075,-.17]],'#df3034',.005);
marioOval(frontElbow,.035,-.23,.09,.09,'#fff8ed',.025);
marioOval(frontElbow,.085,-.245,.04,.045,'#fff8ed',.04);
arms.push({shoulder:frontShoulder,elbow:frontElbow,side:1});
// Tête de profil, solidaire d'un seul pivot à sa base. Mario regarde vers la droite par défaut.
const head=new THREE.Group();head.position.set(.015,1.43,.16);head.rotation.y=-0.055;marioBody.add(head);
marioOval(head,-.015,.22,.275,.34,'#efbd91',.01);
marioOval(head,-.24,.2,.055,.085,'#efbd91',.015);
// L'œil proche reste dominant ; une fine portion du second apparaît dans l'angle trois-quarts.
marioOval(head,.075,.30,.034,.105,'#fff8e9',.064);
marioOval(head,.083,.29,.014,.061,'#252321',.078);
marioOval(head,.085,.33,.008,.019,'#ffffff',.088);
marioOval(head,.16,.29,.075,.14,'#fff8e9',.07);
marioOval(head,.19,.28,.032,.085,'#252321',.085);
marioOval(head,.18,.33,.014,.025,'#ffffff',.095);
// Nez pointant franchement vers l'avant ; moustache latérale sous le nez.
marioPiece(head,[[.13,.19],[.27,.17],[.37,.1],[.31,.035],[.17,.055]],'#e9a77d',.11);
marioPiece(head,[[-.12,.055],[-.02,.105],[.1,.09],[.19,.035],[.31,.055],[.27,-.015],[.16,-.04],[.08,-.085],[-.03,-.045],[-.14,-.035]],'#49302b',.13);
// Casquette en silhouette latérale avec visière dirigée vers la droite.
marioPiece(head,[[-.29,.43],[-.27,.59],[-.16,.72],[.08,.76],[.25,.67],[.29,.54],[.43,.48],[.35,.43],[.12,.4],[-.15,.39]],'#df3034',.15);
marioPiece(head,[[.04,.47],[.24,.48],[.43,.46],[.37,.41],[.12,.4]],'#ed3b3d',.17);
marioOval(head,-.015,.65,.065,.045,'#f3d9bd',.18);
hero.position.set(0,HERO_GROUND_Y,5);scene.add(hero);
const marioPaperMode={active:true,set(active){this.active=active;marioBody.scale.x=1;marioBody.scale.y=1;marioBody.rotation.y=0;}};
function animateMario(t,moving,jump){
 const swing=moving?Math.sin(t*12)*.48:0;
 legs.forEach(({hip,ankle,side})=>{hip.rotation.z=side===-1?swing*.72:-swing*.72;ankle.rotation.z=(moving?-swing*.18:0)+(jump?-.12:0);});
 arms.forEach(({shoulder,elbow,side})=>{
  shoulder.rotation.z=(side===-1?-.22:.28)+(-swing*.58)+(jump?-.42:0);
  elbow.rotation.z=(side===-1?-.12:.12)+(moving?Math.max(0,Math.sin(t*12+side)*.16):0);
 });
 head.rotation.z=moving?Math.sin(t*6)*.025:0;
 marioBody.position.y=moving?Math.abs(Math.sin(t*12))*.018:0;
}
const villager=paperSprite(drawVillager,2.05,2.6);villager.position.set(-4,1.3,-4);scene.add(villager);
const heroShadow=new THREE.Mesh(new THREE.CircleGeometry(.72,24),new THREE.MeshBasicMaterial({color:'#4c493b',transparent:true,opacity:.18}));heroShadow.rotation.x=-Math.PI/2;heroShadow.position.set(0,.14,5);scene.add(heroShadow);
const sign=new THREE.Group();box(.16,1.3,.16,'#80583e',0,.65,-2,sign);box(1.5,.65,.16,'#f0d9a8',0,1.25,-2,sign);scene.add(sign);
const signCanvas=document.createElement('canvas');signCanvas.width=256;signCanvas.height=128;const sc=signCanvas.getContext('2d');sc.fillStyle='#6b4c37';sc.font='bold 27px sans-serif';sc.textAlign='center';sc.fillText('VILLAGE',128,55);sc.fillText('DES PAGES',128,88);const signTex=new THREE.CanvasTexture(signCanvas);const signFace=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.58),new THREE.MeshBasicMaterial({map:signTex,transparent:true}));signFace.position.set(0,1.26,-1.9);scene.add(signFace);

const ui={dialogue:document.querySelector('#dialogue'),speaker:document.querySelector('#speaker'),text:document.querySelector('#dialogue-text'),battle:document.querySelector('#battle'),toast:document.querySelector('#toast')};
const keys=new Set();let touchX=0,touchZ=0;let mode='explore',dialogueIndex=0,toastTimer=0;
const lines=[['Lila, relieuse','Oh ! Un nouveau visage au village. Bienvenue dans le Village des Pages !'],['Lila, relieuse','Les chemins changent parfois quand les histoires sont oubliées. Garde les yeux ouverts…'],['Lila, relieuse','Au nord, près de la vieille arche, quelque chose gribouille les pages. Tu devrais regarder.']];
function showDialogue(){mode='dialogue';dialogueIndex=0;ui.dialogue.classList.remove('hidden');ui.battle.classList.add('hidden');setLine();}
function setLine(){ui.speaker.textContent=lines[dialogueIndex][0];ui.text.textContent=lines[dialogueIndex][1];}
function closeDialogue(){ui.dialogue.classList.add('hidden');mode='explore';}
function toast(t){ui.toast.textContent=t;ui.toast.classList.remove('hidden');toastTimer=2.2;}
const battleSystem=createBattleSystem(renderer,hero,root);

let currentWorkspace='title';
let suspendedMode='explore';
const workspaceScreens={
 title:document.querySelector('#title-screen'),
 play:root,
 devmode:document.querySelector('#devmode-screen')
};
function switchWorkspace(next){
 if(!workspaceScreens[next]||next===currentWorkspace)return;
 if(currentWorkspace==='play'&&next!=='play')suspendedMode=mode;
 if(next==='play'&&currentWorkspace!=='play')mode=suspendedMode||'explore';
 currentWorkspace=next;
 for(const [name,screen] of Object.entries(workspaceScreens)){
  screen.classList.toggle('active',name===next);
 }
}
document.querySelector('#launch-game').addEventListener('click',()=>switchWorkspace('play'));
document.querySelector('#launch-devmode').addEventListener('click',()=>{switchWorkspace('devmode');});
document.querySelector('#play-devmode').addEventListener('click',()=>{switchWorkspace('devmode');});
document.querySelector('#dev-play').addEventListener('click',()=>switchWorkspace('play'));
document.querySelector('#dev-home').addEventListener('click',()=>switchWorkspace('title'));
document.querySelector('#dev-refresh').addEventListener('click',()=>{const url=new URL(window.location.href);url.searchParams.set('refresh',Date.now().toString());window.location.replace(url.toString());});

const DB_KEY='chroniques-devmode-db-v2';
const defaults={characters:[{id:'mario',name:'Mario',type:'hero',model:'mario',status:'ready',pc:10,pf:5,pb:3,level:1,exp:0,soleils:0,attack:1,defense:0,coins:0},{id:'entry-1797823268395',name:'Goomélie',type:'partner',model:'goomelie',status:'ready',pc:10,pf:5,pb:0,level:1,exp:0,soleils:0,attack:1,defense:0,coins:0}],enemies:[{id:'goomba',name:'Goomba',model:'goomba',status:'ready',pc:2,attack:1,defense:0,rewardExp:1,coinsMin:0,coinsMax:3,carriedItem:'',carriedItemDrop:33,loot:'',special:''},{id:'bandit',name:'Bandit',model:'bandit',status:'ready',pc:6,attack:2,defense:0,rewardExp:2,coinsMin:2,coinsMax:6,carriedItem:'',carriedItemDrop:33,loot:'',special:'Rend 50 % des pièces volées pendant le combat si Mario le vainc avant sa fuite.'},{id:'scribbler',name:'Gribouilleur',model:'scribbler',status:'ready',pc:4,attack:1,defense:0,rewardExp:0,coinsMin:0,coinsMax:0,carriedItem:'',carriedItemDrop:33,loot:'',special:''}],npcs:[],quests:[],rules:{inventory:{stackable:false,maxConsumables:10}},items:[{id:'entry-1797822959725',name:'Champignon',model:'empty',category:'consumable',description:'Une spécialité du Royaume Champignon. Rend 5 PC à la cible.',effect:'cible.PC += 5',price:10,status:'ready'}],badges:[]};
let gameDatabase;try{const saved=JSON.parse(localStorage.getItem(DB_KEY)||'null');gameDatabase=saved&&saved.characters&&saved.enemies?{...defaults,...saved,items:saved.items||defaults.items,badges:saved.badges||[],rules:{...defaults.rules,...(saved.rules||{}),inventory:{...defaults.rules.inventory,...(saved.rules?.inventory||{})}}}:structuredClone(defaults);}catch{gameDatabase=structuredClone(defaults);}
// Migrate legacy placeholders and remove obsolete item stacking fields.
gameDatabase.characters.forEach(e=>{if(e.type==='partner'&&e.model==='mario')e.model='empty';if(e.id==='entry-1797823268395'||e.name==='Goomélie')e.model='goomelie';});
gameDatabase.items.forEach(e=>{if(!e.model||e.model==='villager')e.model='empty';delete e.stackable;delete e.maxStack;});
gameDatabase.rules={...defaults.rules,...(gameDatabase.rules||{}),inventory:{...defaults.rules.inventory,...(gameDatabase.rules?.inventory||{})}};
// Ensure newly shipped built-in records appear even in browsers with an older local database.
for(const key of ['characters','items']){const existing=new Set(gameDatabase[key].map(e=>e.id));gameDatabase[key]=[...defaults[key].filter(e=>!existing.has(e.id)),...gameDatabase[key]];}
saveDatabase();
function saveDatabase(){localStorage.setItem(DB_KEY,JSON.stringify(gameDatabase));}
const devSections={overview:{label:"VUE D'ENSEMBLE",html:document.querySelector('#dev-content').innerHTML},characters:{label:'PERSONNAGES',description:'Mario et ses partenaires : statistiques de base et modèles 3D.',icon:'♟'},items:{label:'OBJETS',description:'Catalogue des objets, équipements et badges.',icon:'✦'},enemies:{label:'ADVERSAIRES',description:'Statistiques, butin, comportements et modèles 3D.',icon:'⚔'},npcs:{label:'PNJ',description:'Habitants du monde, dialogues, interactions et modèles 3D.',icon:'☻'},badges:{label:'BADGES',description:'Badges, coût en PB et effets appliqués aux statistiques.',icon:'◇'},quests:{label:'QUÊTES',description:'Objectifs, étapes, conditions et récompenses.',icon:'▤'},world:{label:'MONDE & ZONES',description:'Scènes, cartes et lieux.',icon:'▧'},settings:{label:'PARAMÈTRES',description:'Réglages globaux du DevMode.',icon:'⚙'}};
const fields={characters:[['name','Nom','text'],['type','Type','select:hero,partner'],['pc','PC','number'],['pf','PF','number'],['pb','PB','number'],['level','Niveau','number'],['exp','EXP','number'],['soleils','Soleils','number'],['attack','Attaque','number'],['defense','Défense','number'],['coins','Pièces','number']],enemies:[['name','Nom','text'],['pc','PC','number'],['attack','Attaque','number'],['defense','Défense','number'],['rewardExp','EXP obtenue','number'],['coinsMin','Pièces minimum','number'],['coinsMax','Pièces maximum','number'],['carriedItem','Objet porté','text'],['carriedItemDrop','Chance de drop si non utilisé (%)','number'],['loot','Table de loot (une ligne par entrée)','textarea'],['special','Règle spéciale','textarea']],npcs:[['name','Nom','text'],['role','Fonction / rôle','text'],['description','Description','textarea'],['dialogue','Dialogue / notes','textarea']],items:[['name','Nom','text'],['category','Catégorie','select:consumable,equipment,key'],['description','Description','textarea'],['effect','Effet / utilisation','textarea'],['price','Prix en pièces','number']],badges:[['name','Nom','text'],['description','Description','textarea'],['effect','Effet','textarea'],['pbCost','Coût en PB','number'],['price','Prix en pièces','number'],['rarity','Rareté','select:common,uncommon,rare,unique']]};
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function makeModel(kind){
 const g=new THREE.Group(),mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.88});
 const ball=(x,y,z,sx,sy,sz,c)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,20,16),mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;g.add(m);return m;};
 const foot=x=>ball(x,.12,.08,.28,.13,.34,'#51352c');
 if(kind==='mario'){ball(0,.66,0,.37,.38,.25,'#efbd91');ball(-.02,.99,0,.39,.14,.27,'#e63735');ball(-.12,1.08,0,.24,.1,.25,'#e63735');ball(-.02,.38,0,.28,.3,.2,'#1762b9');ball(-.19,.25,.02,.1,.23,.12,'#1762b9');ball(.19,.25,.02,.1,.23,.12,'#1762b9');foot(-.2);foot(.2);ball(.16,.68,.22,.055,.11,.04,'#fff5df');ball(.18,.68,.26,.022,.07,.02,'#282321');ball(.29,.57,.18,.13,.07,.09,'#f2bd8c');ball(.12,.49,.23,.18,.045,.04,'#49302b');}
 else if(kind==='goomba'){ball(0,.52,0,.48,.48,.34,'#a96a3d');ball(-.02,.24,.03,.38,.22,.3,'#c98a50');foot(-.27);foot(.27);ball(-.17,.57,.29,.12,.16,.065,'#fff8e8');ball(.16,.57,.29,.12,.16,.065,'#fff8e8');ball(-.145,.55,.35,.045,.09,.025,'#302723');ball(.18,.55,.35,.045,.09,.025,'#302723');const b1=ball(-.18,.77,.3,.16,.045,.04,'#4c3025');b1.rotation.z=-.22;const b2=ball(.17,.77,.3,.16,.045,.04,'#4c3025');b2.rotation.z=.22;}
 else if(kind==='goomelie'){
  // Goomélie: petite Goomba aventurière, casquette rose, yeux bleus et mèche arrière.
  ball(0,.53,0,.43,.43,.32,'#a96a3d');
  ball(0,.29,.12,.35,.2,.29,'#e7c39a');
  ball(-.22,.13,.12,.22,.12,.29,'#684333');ball(.22,.13,.12,.22,.12,.29,'#684333');
  ball(-.17,.63,.285,.13,.17,.07,'#fff8e8');ball(.17,.63,.285,.13,.17,.07,'#fff8e8');
  ball(-.15,.62,.345,.052,.09,.025,'#3476bb');ball(.19,.62,.345,.052,.09,.025,'#3476bb');
  ball(-.17,.82,.29,.17,.045,.04,'#56352a').rotation.z=-.12;ball(.17,.82,.29,.17,.045,.04,'#56352a').rotation.z=.12;
  ball(0,.91,-.01,.48,.2,.36,'#d94f83');
  const brim=ball(0,.83,.25,.43,.075,.22,'#ed75a1');brim.rotation.x=-.08;
  ball(-.27,.91,-.12,.13,.12,.15,'#ed75a1');
  const pony=ball(.29,.83,-.2,.12,.3,.13,'#d94f83');pony.rotation.z=-.48;
  ball(.34,.61,-.23,.1,.13,.11,'#ed75a1');
  ball(0,.45,.34,.11,.07,.05,'#e6ad82');
  ball(-.25,.36,-.02,.12,.2,.13,'#a96a3d');ball(.25,.36,-.02,.12,.2,.13,'#a96a3d');
 }
 else if(kind==='empty'){/* Modèle volontairement vide : aucun placeholder visuel. */}
 else if(kind==='bandit'){ball(0,.55,0,.46,.53,.34,'#493a35');ball(0,.94,0,.5,.38,.36,'#6d5144');ball(0,.72,.24,.32,.23,.14,'#e7d5b9');ball(-.14,.76,.36,.065,.09,.035,'#272321');ball(.14,.76,.36,.065,.09,.035,'#272321');ball(0,.54,.35,.18,.035,.025,'#49302b');ball(-.23,.3,.03,.16,.24,.18,'#493a35');ball(.23,.3,.03,.16,.24,.18,'#493a35');foot(-.22);foot(.22);ball(0,1.16,-.02,.38,.12,.34,'#493a35');}
 else{ball(0,.48,0,.38,.45,.25,'#8e9ca4');ball(0,.88,0,.34,.34,.26,'#d7c6a9');ball(.13,.9,.23,.06,.12,.04,'#333');}
 return g;
}
function attachPreviews(){document.querySelectorAll('canvas[data-model]').forEach(c=>{if(c.dataset.ready)return;c.dataset.ready='1';const w=Math.max(120,c.clientWidth||150),h=c.clientHeight||142,s=new THREE.Scene();s.background=new THREE.Color('#eee4d2');s.add(new THREE.HemisphereLight(0xfff4df,0x776451,2.1));const l=new THREE.DirectionalLight(0xffffff,2.3);l.position.set(-3,5,5);s.add(l);const avatar=c.dataset.model==='mario'?hero.clone(true):makeModel(c.dataset.model);avatar.position.set(0,0,0);s.add(avatar);const cam=new THREE.PerspectiveCamera(32,w/h,.1,30);cam.position.set(0,1.2,5.1);cam.lookAt(0,1,0);try{const r=new THREE.WebGLRenderer({canvas:c,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(w,h,false);r.render(s,cam);}catch{c.parentElement.classList.add('preview-fallback');}});}
function entityCard(key,e){
 const isItem=key==='items'||key==='badges';
 const model=e.model||(key==='characters'?'empty':key==='npcs'?'villager':key==='items'?'empty':'goomba');let stats='';
 if(key==='characters'){const characterStats=[['PC',e.pc],['PF',e.pf],...(e.type==='partner'?[]:[['PB',e.pb],['EXP',e.exp+'/100'],['Soleils',e.soleils],['Pièces',e.coins+'/999']]),['Niveau',e.level],['Attaque',e.attack],['Défense',e.defense]];stats=characterStats.map(x=>'<div class="dev-stat"><small>'+x[0]+'</small><strong>'+esc(x[1])+'</strong></div>').join('');}
 if(key==='enemies')stats=[['PC',e.pc],['Attaque',e.attack],['Défense',e.defense],['EXP obtenue',e.rewardExp],['Pièces',e.coinsMin+' à '+e.coinsMax]].map(x=>'<div class="dev-stat"><small>'+x[0]+'</small><strong>'+esc(x[1])+'</strong></div>').join('');
 if(key==='npcs')stats='<p class="dev-entity-description">'+esc(e.role||'Rôle à définir')+'</p><p class="dev-entity-description">'+esc(e.description||'Aucune description.')+'</p>';
 if(key==='items')stats='<p class="dev-entity-description"><b>'+esc(({consumable:'Consommable',equipment:'Équipement',key:'Objet-clé'})[e.category]||'Objet')+'</b></p><p class="dev-entity-description">'+esc(e.description||'Description à définir')+'</p><p class="dev-rule-line">'+esc(e.effect||'Effet à définir')+' · Prix : '+esc(e.price??0)+' pièces · '+(e.category==='consumable'?'Non empilable · maximum de 10 objets consommables au total dans l’inventaire':'Non empilable')+'</p>';
 if(key==='badges')stats='<p class="dev-entity-description">'+esc(e.description||'Description à définir')+'</p><p class="dev-rule-line">'+esc(e.effect||'Effet à définir')+' · Coût : '+esc(e.pbCost??0)+' PB · Prix : '+esc(e.price??0)+' pièces · Rareté : '+esc(e.rarity||'commune')+'</p>';
 const preview=isItem?'':'<div class="dev-preview-wrap"><canvas class="dev-model-preview" data-model="'+esc(model)+'" aria-label="Aperçu 3D de '+esc(e.name)+'"></canvas><small>APERÇU 3D</small></div>';
 return '<article class="dev-entity-card"><div class="dev-entity-title"><div><h3>'+esc(e.name||'Nouvelle fiche')+'</h3><span>'+(key==='characters'?(e.type==='partner'?'Partenaire':'Héros'):key==='enemies'?'Ennemi':key==='npcs'?'PNJ':key==='badges'?'Badge':'Objet')+'</span>'+(e.status==='pending'||e.status==='modified'||e.status==='deleted'?'<em class="pending-tag">'+(e.status==='modified'?'Modifiée':e.status==='deleted'?'Suppression en attente':'À traiter')+'</em>':'')+'</div><div class="dev-card-actions"><button data-edit="'+esc(e.id)+'" data-kind="'+key+'">✎ Modifier</button><button data-delete="'+esc(e.id)+'" data-kind="'+key+'">⌫</button></div></div><div class="dev-entity-layout '+(isItem?'no-preview':'')+'">'+preview+'<div class="dev-entity-details"><div class="dev-stat-grid">'+stats+'</div>'+(key==='enemies'?'<div class="dev-loot-block"><b>Objet porté</b><p>'+esc(e.carriedItem||'Aucun')+' · '+(e.carriedItem?esc(e.carriedItemDrop)+' %':'—')+'</p><b>Table de loot classique</b><p>'+esc(e.loot||'Aucune entrée')+'</p><p class="dev-rule-line">Sources indépendantes : doublons autorisés. Objet porté non utilisé : '+esc(e.carriedItemDrop??33)+' % de chance de drop.</p>'+(e.special?'<p class="dev-special-rule">'+esc(e.special)+'</p>':'')+'</div>':'')+(key==='characters'&&e.type==='hero'?'<p class="dev-rule-line">Valeurs de base : équipements et badges modifieront les statistiques calculées, sans modifier cette fiche.</p>':'')+(key==='npcs'&&e.dialogue?'<p class="dev-rule-line">'+esc(e.dialogue)+'</p>':'')+'</div></div></article>';
}
function renderDatabase(key,section){const data=gameDatabase[key];if(data){if(key==='characters')return '<div class="dev-info-note"><b>Progression</b><p>100 EXP par niveau, niveau maximum 99. Les Soleils améliorent les partenaires. Les badges équipés consomment des PB ; leur coût cumulé ne peut pas dépasser les PB disponibles.</p></div>'+data.map(e=>entityCard(key,e)).join('');if(key==='enemies')return data.map(e=>entityCard(key,e)).join('')+'<div class="dev-info-note"><b>Règles de butin</b><p>La table de loot classique et l’objet porté sont indépendants. Les doublons sont autorisés. Si l’ennemi est vaincu avant d’utiliser son objet porté, celui-ci a la chance indiquée sur sa fiche de tomber en fin de combat.</p><p>Les pièces sont une récompense séparée. Mario ne peut en conserver que 999 au maximum.</p></div>';return data.length?data.map(e=>entityCard(key,e)).join(''):'<div class="dev-empty-state"><h3>Base encore vide</h3><p>'+section.description+'</p></div>';}return '<div class="dev-empty-state"><h3>Espace prêt à être construit</h3><p>'+section.description+'</p></div>';}
function visibleFields(key,e){return key==='characters'&&e.type==='partner'?fields[key].filter(f=>!['pb','exp','soleils','coins'].includes(f[0])):fields[key] ;}
function formField(f,v){const n=f[0],label=f[1],type=f[2],safe=esc(v??(type==='number'?0:''));if(type==='textarea')return '<label class="dev-form-field full"><span>'+label+'</span><textarea name="'+n+'" rows="3">'+safe+'</textarea></label>';if(type.startsWith('select:'))return '<label class="dev-form-field"><span>'+label+'</span><select name="'+n+'">'+type.slice(7).split(',').map(x=>'<option value="'+x+'" '+(v===x?'selected':'')+'>'+esc(({hero:'Héros',partner:'Partenaire',consumable:'Consommable',equipment:'Équipement',key:'Objet-clé',common:'Commune',uncommon:'Peu commune',rare:'Rare',unique:'Unique'})[x]||x)+'</option>').join('')+'</select></label>';return '<label class="dev-form-field"><span>'+label+'</span><input name="'+n+'" type="'+type+'" '+(type==='number'?'step="1"':'')+' value="'+safe+'" '+(n==='name'?'required':'')+'></label>';}
function openEntityEditor(key,id){const old=id?gameDatabase[key].find(e=>e.id===id):null;const e=old?{...old}:{id:'entry-'+Date.now(),name:'',status:'pending',model:key==='characters'||key==='items'?'empty':key==='enemies'?'goomba':'villager',...(key==='characters'?{type:'partner',pc:10,pf:5,pb:0,level:1,exp:0,soleils:0,attack:1,defense:0,coins:0}:key==='enemies'?{pc:1,attack:1,defense:0,rewardExp:0,coinsMin:0,coinsMax:0,carriedItem:'',carriedItemDrop:33,loot:'',special:''}:key==='npcs'?{role:'',description:'',dialogue:''}:key==='items'?{category:'consumable',description:'',effect:'',price:0}:{description:'',effect:'',pbCost:1,price:0,rarity:'common'})};const overlay=document.createElement('div');overlay.className='dev-editor-overlay';overlay.innerHTML='<form class="dev-editor"><div class="dev-editor-head"><div><p class="eyebrow">'+(old?'MODIFIER UNE FICHE':'NOUVELLE FICHE')+'</p><h3>'+(old?esc(e.name):'Créer une donnée')+'</h3></div><button type="button" class="editor-close">×</button></div><p class="dev-editor-hint">'+(old?'Les changements seront enregistrés sur cet appareil.':'Cette fiche sera enregistrée sur cet appareil. Pour la transmettre au dépôt, utilise l’envoi GitHub dans les paramètres du DevMode.')+'</p><div class="dev-form-grid">'+visibleFields(key,e).map(f=>formField(f,e[f[0]])).join('')+'</div><div class="dev-editor-actions"><button type="button" class="editor-cancel">Annuler</button><button type="submit" class="editor-save">Enregistrer</button></div></form>';document.body.append(overlay);const close=()=>overlay.remove();const fieldGrid=overlay.querySelector('.dev-form-grid');const refreshCharacterFields=()=>{if(key==='characters')fieldGrid.innerHTML=visibleFields(key,e).map(f=>formField(f,e[f[0]])).join('');};fieldGrid.addEventListener('change',ev=>{if(key==='characters'&&ev.target.name==='type'){e.type=ev.target.value;refreshCharacterFields();}});overlay.querySelector('.editor-close').addEventListener('click',close);overlay.querySelector('.editor-cancel').addEventListener('click',close);overlay.querySelector('form').addEventListener('submit',ev=>{ev.preventDefault();const fd=new FormData(ev.currentTarget);visibleFields(key,e).forEach(f=>{const n=f[0];e[n]=f[2]==='number'?Math.max(0,Number(fd.get(n))||0):String(fd.get(n)||'').trim();});if(key==='characters'){e.level=Math.min(99,e.level);e.coins=Math.min(999,e.coins);if(e.type==='partner')e.model='empty';}if(key==='enemies'){e.carriedItemDrop=Math.min(100,e.carriedItemDrop);e.coinsMax=Math.max(e.coinsMin,e.coinsMax);}if(key==='items'){delete e.stackable;delete e.maxStack;e.model='empty';}if(key==='badges'){e.pbCost=Math.max(0,e.pbCost);}if(key==='characters'&&e.type==='partner')e.model='empty';e.status=old?'modified':'pending';if(old){const i=gameDatabase[key].findIndex(x=>x.id===id);gameDatabase[key][i]=e;}else gameDatabase[key].push(e);saveDatabase();close();showDevSection(key);});}
function toastDev(msg){let n=document.querySelector('#dev-toast');if(!n){n=document.createElement('div');n.id='dev-toast';document.body.append(n);}n.textContent=msg;n.classList.add('visible');setTimeout(()=>n.classList.remove('visible'),2800);}
function pendingPayload(){
 const pending={};['characters','enemies','npcs','items','badges'].forEach(k=>pending[k]=(gameDatabase[k]||[]).filter(e=>['pending','modified','deleted'].includes(e.status)));
 return {format:'chroniques-devmode-pending-v1',createdAt:new Date().toISOString(),pending};
}
function sendPendingToGitHub(){
 const payload=pendingPayload();
 const count=Object.values(payload.pending).reduce((n,a)=>n+a.length,0);
 if(!count){toastDev('Aucune fiche en attente.');return;}
 const body=['## Fiches DevMode à traiter','','Merci de traiter les fiches ci-dessous et de mettre à jour les données du jeu. Après traitement, indique les identifiants traités dans une réponse à cette issue.','','\`\`\`json',JSON.stringify(payload,null,2),'\`\`\`'].join('\n');
 const title='[DevMode] '+count+' fiche(s) à traiter';
 const url='https://github.com/biggienoobie/biggienoobieproject/issues/new?title='+encodeURIComponent(title)+'&body='+encodeURIComponent(body);
 if(url.length>7500){toastDev('La file est trop volumineuse pour un lien GitHub. Envoie les fiches en plusieurs lots plus petits.');return;}
 window.open(url,'_blank','noopener,noreferrer');
 toastDev('GitHub va ouvrir une issue préremplie. Vérifie-la puis clique sur « Submit new issue ».');
}
function renderSyncSettings(){
 const count=Object.values(pendingPayload().pending).reduce((n,a)=>n+a.length,0);
 document.querySelector('#dev-content').innerHTML='<div class="dev-page-heading"><div><p class="eyebrow">TRANSMISSION DES DONNÉES</p><h2>Envoyer les fiches à GitHub</h2><p>Le DevMode prépare une issue GitHub contenant automatiquement toutes les fiches créées, modifiées ou supprimées. Tu n’as pas de fichier à exporter ni de clé à configurer.</p></div><div class="dev-page-icon">⇧</div></div><div class="dev-info-note" style="margin-top:18px"><b>'+count+' fiche(s) en attente</b><p>En cliquant ci-dessous, GitHub s’ouvrira avec une issue déjà remplie. Il restera simplement à cliquer sur « Submit new issue » pour me transmettre les données dans ton dépôt.</p><button class="dev-create-button" id="dev-send-github" style="margin-top:12px">⇧ Envoyer les fiches à GitHub</button></div><div class="dev-info-note" style="margin-top:16px"><b>Après l’envoi</b><p>Tu pourras revenir ici et continuer à préparer tes fiches. Quand tu me diras « Traite les fiches en attente », je consulterai les issues DevMode de ton dépôt et je traiterai les demandes.</p></div>';
 document.querySelector('#dev-send-github').addEventListener('click',sendPendingToGitHub);
}
function showDevSection(key){const s=devSections[key]||devSections.overview;document.querySelector('#dev-current-section').textContent=s.label;document.querySelectorAll('.dev-nav').forEach(b=>b.classList.toggle('active',b.dataset.section===key));if(key==='overview'){document.querySelector('#dev-content').innerHTML=s.html;bindDevCards();return;}if(key==='settings'){renderSyncSettings();return;}if(['characters','enemies','npcs','items','badges'].includes(key)){const count=gameDatabase[key].filter(e=>e.status==='pending'||e.status==='modified').length;document.querySelector('#dev-content').innerHTML='<div class="dev-page-heading"><div><p class="eyebrow">BASE DE DONNÉES / OUTILS</p><h2>'+s.label+'</h2><p>'+s.description+'</p></div><div class="dev-page-icon">'+s.icon+'</div></div><div class="dev-toolbar"><button class="dev-create-button" id="dev-create">＋ Créer une fiche</button><button class="dev-export-button" id="dev-open-sync">⇄ Paramétrer la synchronisation'+(count?' · '+count+' en attente':'')+'</button></div><div class="dev-database-list">'+renderDatabase(key,s)+'</div>';document.querySelector('#dev-create').addEventListener('click',()=>openEntityEditor(key));document.querySelector('#dev-open-sync').addEventListener('click',()=>showDevSection('settings'));document.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>openEntityEditor(key,b.dataset.edit)));document.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>deleteEntity(key,b.dataset.delete)));attachPreviews();return;}document.querySelector('#dev-content').innerHTML='<div class="dev-page-heading"><div><p class="eyebrow">BASE DE DONNÉES / OUTILS</p><h2>'+s.label+'</h2><p>'+s.description+'</p></div><div class="dev-page-icon">'+s.icon+'</div></div><div class="dev-empty-state"><h3>Espace prêt à être construit</h3><p>'+s.description+'</p></div>';} 
function deleteEntity(key,id){
 const e=(gameDatabase[key]||[]).find(x=>x.id===id);if(!e)return;
 if(!confirm('Supprimer « '+(e.name||'cette fiche')+' » ?'))return;
 if(e.status==='pending')gameDatabase[key]=gameDatabase[key].filter(x=>x.id!==id);
 else e.status='deleted';
 saveDatabase();showDevSection(key);
}
function bindDevCards(){document.querySelectorAll('[data-section]').forEach(b=>b.addEventListener('click',()=>showDevSection(b.dataset.section)));}
document.querySelectorAll('.dev-nav').forEach(b=>b.addEventListener('click',()=>showDevSection(b.dataset.section)));bindDevCards();
function startBattle(){
 mode='battle';
 ui.battle.classList.remove('hidden');
 ui.dialogue.classList.add('hidden');
 battleSystem.start({
  heroHp:5,
  onFinish:(win)=>endBattle(win)
 });
}
function endBattle(win){
 mode='explore';
 ui.battle.classList.add('hidden');
 hero.position.set(0,HERO_GROUND_Y,5);
 if(win)toast('Victoire ! Le chemin est de nouveau libre.');
 else toast('Tu reprends ton souffle au village.');
}

function actionA(){if(mode==='battle'){battleSystem.respondDefense('guard');}else if(mode==='dialogue'){dialogueIndex++;if(dialogueIndex>=lines.length)closeDialogue();else setLine();}else if(mode==='explore'&&hero.position.distanceTo(villager.position)<3.1){showDialogue();}}
function actionB(){if(mode==='battle'){battleSystem.respondDefense('counter');}else if(mode==='explore'&& !jumping){jumping=true;jumpVelocity=6.2;}}
window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!keys.has(e.code)){if((mode==='dialogue'&&(e.code==='Space'||e.code==='KeyE'||e.code==='Enter'))){actionA();}else if(mode==='battle'&&e.code==='KeyA'){actionA();}else if(mode==='battle'&&e.code==='KeyB'){actionB();}else if(mode==='explore'&&(e.code==='Space'||e.code==='KeyE')){if(hero.position.distanceTo(villager.position)<3.1)actionA();else actionB();}}keys.add(e.code);});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
const stick=document.querySelector('#mobile-stick'),knob=document.querySelector('#stick-knob');
let stickPointer=null,stickRect=null;
function resetStick(){stickPointer=null;touchX=touchZ=0;knob.style.left='50%';knob.style.top='50%';}
stick.addEventListener('pointerdown',e=>{e.preventDefault();stickPointer=e.pointerId;stickRect=stick.getBoundingClientRect();stick.setPointerCapture(e.pointerId);moveStick(e);});
function moveStick(e){if(stickPointer!==e.pointerId)return;const cx=stickRect.left+stickRect.width/2,cy=stickRect.top+stickRect.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=stickRect.width*.34,len=Math.hypot(dx,dy);if(len>max){dx*=max/len;dy*=max/len;}touchX=dx/max;touchZ=dy/max;knob.style.left='calc(50% + '+dx+'px)';knob.style.top='calc(50% + '+dy+'px)';}
stick.addEventListener('pointermove',moveStick);stick.addEventListener('pointerup',e=>{if(stickPointer===e.pointerId)resetStick();});stick.addEventListener('pointercancel',resetStick);
const btnA=document.querySelector('#mobile-a'),btnB=document.querySelector('#mobile-b');
btnA.addEventListener('pointerdown',e=>{e.preventDefault();actionA();});btnB.addEventListener('pointerdown',e=>{e.preventDefault();actionB();});

function resize(){const w=root.clientWidth,h=root.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();battleSystem.resize(w,h);renderer.setSize(w,h);}
window.addEventListener('resize',resize);resize();
const clock=new THREE.Clock();let walk=0,encountered=false,jumpVelocity=0,jumping=false,animClock=0,lastAnim='idle',lastFrame=-1;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(mode==='explore'){let x=THREE.MathUtils.clamp(Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('KeyQ')||keys.has('ArrowLeft'))+touchX,-1,1);let z=THREE.MathUtils.clamp(Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('KeyZ')||keys.has('ArrowUp'))+touchZ,-1,1);const l=Math.hypot(x,z)||1;x/=l;z/=l;const moving=Math.hypot(x,z)>.01;hero.position.x=THREE.MathUtils.clamp(hero.position.x+x*4.2*dt,-10,10);hero.position.z=THREE.MathUtils.clamp(hero.position.z+z*4.2*dt,-12,12);if(jumping){jumpVelocity-=16*dt;hero.position.y+=jumpVelocity*dt;if(hero.position.y<=HERO_GROUND_Y){hero.position.y=HERO_GROUND_Y;jumping=false;jumpVelocity=0;}}
 animateMario(performance.now()/1000,moving,jumping);
 if(moving){walk+=dt*12;hero.scale.x=x<-.05?-1:1;}
 heroShadow.position.x=hero.position.x;heroShadow.position.z=hero.position.z;heroShadow.scale.setScalar(THREE.MathUtils.clamp(1-(hero.position.y-HERO_GROUND_Y)*.12,.68,1));
 if(!encountered&&hero.position.z<-7.3&&Math.abs(hero.position.x)<2.5){encountered=true;startBattle();}
 }
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)ui.toast.classList.add('hidden');}
 const target=new THREE.Vector3(hero.position.x*.34,.75,hero.position.z*.34);camera.position.x=THREE.MathUtils.lerp(camera.position.x,hero.position.x*.38,.055);camera.position.y=THREE.MathUtils.lerp(camera.position.y,8.5,.04);camera.position.z=THREE.MathUtils.lerp(camera.position.z,15+hero.position.z*.38,.055);camera.lookAt(target.x,target.y,target.z);
 if(mode==='battle')battleSystem.render();else renderer.render(scene,camera);
}
animate();