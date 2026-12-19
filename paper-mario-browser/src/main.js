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
// Protagoniste 2.5D : pièces extrudées, contours et articulations indépendantes.
const HERO_GROUND_Y=.05;
const hero=new THREE.Group();
const marioBody=new THREE.Group();hero.add(marioBody);
const darkLine=new THREE.LineBasicMaterial({color:'#49302b'});
function marioPiece(parent,points,color,z=.08,thickness=.055){
 const shape=new THREE.Shape();shape.moveTo(points[0][0],points[0][1]);
 for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],points[i][1]);
 shape.closePath();
 const geo=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.012,bevelThickness:.012});
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:1}));
 mesh.position.z=z;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
 const outline=new THREE.LineSegments(new THREE.EdgesGeometry(geo,35),darkLine);outline.position.copy(mesh.position);parent.add(outline);
 return mesh;
}
function marioOval(parent,x,y,rx,ry,color,z=.15){
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 const shape=new THREE.Shape();shape.absellipse(0,0,rx,ry,0,Math.PI*2,false,0);
 const geo=new THREE.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.012,bevelThickness:.012});
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:1}));mesh.castShadow=true;g.add(mesh);
 const outline=new THREE.LineSegments(new THREE.EdgesGeometry(geo,35),darkLine);g.add(outline);
 return g;
}
const legs=[],arms=[];
for(const side of [-1,1]){
 const leg=new THREE.Group();leg.position.set(side*.16,.53,.18);marioBody.add(leg);legs.push(leg);
 marioOval(leg,0,-.17,.095,.31,'#245db4',0);
 marioOval(leg,.08,-.43,.22,.115,'#75452f',.03);
 marioOval(leg,.08,-.405,.18,.075,'#a66a42',.095);
}
marioPiece(marioBody,[[-.29,.48],[-.32,1.04],[-.23,1.25],[.23,1.25],[.32,1.04],[.29,.48]],'#1762b9',.18,.12);
marioPiece(marioBody,[[-.29,1.08],[-.24,1.32],[0,1.43],[.24,1.32],[.29,1.08],[.16,.98],[0,1.05],[-.16,.98]],'#df3034',.32,.045);
marioOval(marioBody,0,1.22,.045,.045,'#f4c84c',.4);
for(const side of [-1,1]){
 const arm=new THREE.Group();
 arm.position.set(side*.29,1.08,side===1?.27:.08);
 marioBody.add(arm);arms.push(arm);
 // Upper arm angles slightly outward from the shoulder.
 marioOval(arm,side*.035,-.13,.09,.19,'#efbd91',0);
 // A separate forearm pivot gives the wrist a softer, bent silhouette.
 const forearm=new THREE.Group();forearm.position.set(side*.045,-.25,.025);arm.add(forearm);
 marioOval(forearm,0,-.085,.078,.16,'#efbd91',0);
 marioOval(forearm,0,-.22,.105,.095,'#f7f2e7',.07);
}
const head=new THREE.Group();head.position.set(-.015,1.62,.24);marioBody.add(head);
marioOval(head,0,0,.34,.36,'#efbd91',.05);
marioOval(head,-.16,-.16,.12,.12,'#49302b',.13);
marioOval(head,.16,.03,.095,.14,'#fff5df',.15);
marioOval(head,.18,.03,.03,.075,'#282321',.23);
marioOval(head,.32,-.13,.16,.09,'#f2bd8c',.2);
marioPiece(head,[[-.34,.12],[-.3,.39],[-.08,.52],[.18,.46],[.36,.25],[.3,.17],[.12,.29],[-.08,.25]],'#e63735',.27,.065);
marioOval(head,-.12,.43,.24,.105,'#e63735',.34);
marioOval(head,-.12,.47,.06,.035,'#fff0d9',.42);
marioPiece(head,[[-.1,-.17],[.03,-.25],[.22,-.23],[.34,-.16],[.27,-.1],[.08,-.12]],'#49302b',.3,.035);
hero.position.set(0,HERO_GROUND_Y,5);scene.add(hero);
const marioPaperMode={active:false,set(active){this.active=active;marioBody.scale.x=active?.07:1;marioBody.scale.y=active?.9:1;marioBody.rotation.y=active?Math.PI/2:0;}};
function animateMario(t,moving,jump){
 const swing=moving?Math.sin(t*12)*.48:0;
 legs[0].rotation.z=swing;legs[1].rotation.z=-swing;
 // Both arms swing together in the walking plane, opposite the legs.
 const armSwing=-swing*.48+(jump?-.62:0);
 arms[0].rotation.z=armSwing;
 arms[1].rotation.z=armSwing*.92;
 marioBody.position.y=moving?Math.abs(Math.sin(t*12))*.025:0;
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
document.querySelector('#launch-devmode').addEventListener('click',()=>switchWorkspace('devmode'));
document.querySelector('#play-devmode').addEventListener('click',()=>switchWorkspace('devmode'));
document.querySelector('#dev-play').addEventListener('click',()=>switchWorkspace('play'));
document.querySelector('#dev-home').addEventListener('click',()=>switchWorkspace('title'));
document.querySelector('#dev-refresh').addEventListener('click',()=>{const url=new URL(window.location.href);url.searchParams.set('refresh',Date.now().toString());window.location.replace(url.toString());});

const gameDatabase={
 characters:[
  {name:'Mario',type:'Héros',stats:[['PC','À définir'],['PF','À définir'],['PB','À définir'],['Niveau','1'],['EXP','0 / 100'],['Soleils','0'],['Attaque','À définir'],['Défense','À définir'],['Pièces','0 / 999']]}
 ],
 items:[],
 enemies:[
  {name:'Goomba',stats:[['PC','2'],['Attaque','1'],['Défense','0'],['EXP obtenue','1'],['Pièces','0 à 3']],carried:null,loot:[]},
  {name:'Bandit',stats:[['PC','?'],['Attaque','?'],['Défense','?'],['EXP obtenue','À définir'],['Pièces','2 à 6']],carried:null,loot:[],special:'Rend 50 % des pièces volées pendant le combat si Mario le vainc avant sa fuite.'},
  {name:'Gribouilleur',stats:[['PC','4 (prototype)'],['Attaque','1 (prototype)'],['Défense','0'],['EXP obtenue','À définir'],['Pièces','0 à 0 (provisoire)']],carried:null,loot:[]}
 ],
 npcs:[],quests:[]
};
const devSections={
 overview:{label:"VUE D'ENSEMBLE",html:document.querySelector('#dev-content').innerHTML},
 characters:{label:'PERSONNAGES',description:'Statistiques du héros et de ses partenaires.',icon:'♟'},
 items:{label:'OBJETS',description:'Catalogue des objets, équipements et badges.',icon:'✦'},
 enemies:{label:'ADVERSAIRES',description:'Statistiques, butin et comportements des ennemis.',icon:'⚔'},
 npcs:{label:'PNJ',description:'Habitants du monde, dialogues, conditions et interactions.',icon:'☻'},
 quests:{label:'QUÊTES',description:'Objectifs, étapes, conditions de progression et récompenses.',icon:'▤'},
 world:{label:'MONDE & ZONES',description:'Scènes, cartes, lieux, points d’intérêt et transitions.',icon:'▧'},
 settings:{label:'PARAMÈTRES',description:'Réglages globaux du projet et préférences du DevMode.',icon:'⚙'}
};
function renderStatGrid(stats){
 return '<div class="dev-stat-grid">'+stats.map(([label,value])=>'<div class="dev-stat"><small>'+label+'</small><strong>'+value+'</strong></div>').join('')+'</div>';
}
function renderEntityCard(entity){
 return '<article class="dev-entity-card"><div class="dev-entity-title"><h3>'+entity.name+'</h3><span>'+((entity.type)||'Ennemi')+'</span></div>'+renderStatGrid(entity.stats)+
 (entity.special?'<p class="dev-special-rule"><b>Règle spéciale</b>'+entity.special+'</p>':'')+
 (entity.carried?'<p class="dev-rule-line"><b>Objet porté :</b> '+entity.carried+'</p>':'')+
 (entity.loot?'<div class="dev-loot-block"><b>Table de loot classique</b><p>'+(entity.loot.length?entity.loot.join(' · '):'Aucun objet défini pour le moment.')+'</p><p class="dev-rule-line">Cette table est indépendante de l’objet porté.</p></div>':'')+
 '</article>';
}
function renderDatabase(key,section){
 const data=gameDatabase[key];
 if(data){
  if(key==='characters'){
   return '<div class="dev-info-note"><b>Progression de Mario</b><p>100 EXP sont nécessaires par niveau. Niveau maximum : 99. Les Soleils servent à améliorer les partenaires et leur quantité totale dépend du contenu du jeu.</p><p>Chaque badge équipé consomme des PB ; le coût total équipé ne peut pas dépasser les PB de Mario.</p></div>'+
   data.map(renderEntityCard).join('')+
   '<div class="dev-empty-state compact"><h3>Partenaires</h3><p>Aucun partenaire n’est encore enregistré. Leurs futures fiches utiliseront PC, PF, Niveau, Attaque et Défense.</p></div>';
  }
  if(key==='enemies'){
   return data.map(renderEntityCard).join('')+
   '<div class="dev-info-note"><b>Règles de butin</b><p>Les objets de la table de loot classique et l’objet porté sont deux sources indépendantes. Les doublons sont autorisés : un même objet peut donc tomber depuis les deux sources.</p><p>Si l’ennemi est vaincu avant d’avoir utilisé son objet porté, celui-ci a 33 % de chances d’être obtenu en fin de combat. L’objet porté n’est pas encore renseigné pour les exemples.</p><p>Les pièces sont une récompense séparée, définie par une fourchette minimale et maximale. Mario ne peut en conserver que 999 au maximum.</p></div>';
  }
  return data.length?data.map(renderEntityCard).join(''):'<div class="dev-empty-state"><div class="empty-icon">'+section.icon+'</div><h3>Base encore vide</h3><p>'+section.description+'</p><small>Les fiches pourront être ajoutées dans une prochaine étape.</small></div>';
 }
 return '<div class="dev-empty-state"><div class="empty-icon">'+section.icon+'</div><h3>Espace prêt à être construit</h3><p>'+section.description+'</p><small>Cette rubrique sera développée ensuite.</small></div>';
}
function showDevSection(key){
 const section=devSections[key]||devSections.overview;
 document.querySelector('#dev-current-section').textContent=section.label;
 document.querySelectorAll('.dev-nav').forEach(button=>button.classList.toggle('active',button.dataset.section===key));
 if(key==='overview'){document.querySelector('#dev-content').innerHTML=section.html;bindDevCards();return;}
 document.querySelector('#dev-content').innerHTML=`
  <div class="dev-page-heading"><div><p class="eyebrow">BASE DE DONNÉES / OUTILS</p><h2>${section.label.charAt(0)+section.label.slice(1).toLowerCase()}</h2><p>${section.description}</p></div><div class="dev-page-icon">${section.icon}</div></div>
  <div class="dev-database-list">${renderDatabase(key,section)}</div>`;
}
function bindDevCards(){
 document.querySelectorAll('[data-section]').forEach(button=>button.addEventListener('click',()=>showDevSection(button.dataset.section)));
}
document.querySelectorAll('.dev-nav').forEach(button=>button.addEventListener('click',()=>showDevSection(button.dataset.section)));
bindDevCards();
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