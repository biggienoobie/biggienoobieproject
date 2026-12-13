import * as THREE from 'three';
import './styles/game.css';

const root=document.querySelector('#game');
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
function drawHero(ctx,pose='idle',frame=0){
  // Profil latéral : le héros regarde vers la droite, comme dans un RPG papier.
  ctx.save();
  const walking=pose==='walk',swing=walking?Math.sin(frame*Math.PI/2):0;
  if(pose==='idle')ctx.translate(0,frame===0?0:1.5);
  const ink='#604737',skin='#f1c99b',coat='#327b83';
  ctx.fillStyle='#00000022';ctx.beginPath();ctx.ellipse(128,292,49,10,0,0,Math.PI*2);ctx.fill();
  function stroke(p,c,w){ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=ink;ctx.lineWidth=w+4;ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
  // Jambes décalées en profondeur, avec alternance pendant la marche.
  stroke([[112,218],[108-swing*9,245],[101-swing*14,269]],'#6b5140',13);
  stroke([[139,218],[143+swing*9,245],[151+swing*14,269]],'#80614a',12);
  ctx.fillStyle='#49372e';ctx.beginPath();ctx.ellipse(96-swing*14,272,18,8,-.08,0,Math.PI*2);ctx.ellipse(157+swing*14,272,17,8,.08,0,Math.PI*2);ctx.fill();
  // Bras visibles en silhouette latérale.
  stroke([[105,171],[91+swing*10,198],[99+swing*10,219]],'#e8b65f',11);
  stroke([[145,174],[161-swing*10,198],[155-swing*10,218]],'#dca653',10);
  // Veste de trois-quarts, plus étroite que la vue de face.
  ctx.fillStyle=coat;ctx.strokeStyle='#244e56';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(103,158);ctx.quadraticCurveTo(132,146,153,163);ctx.lineTo(158,225);ctx.quadraticCurveTo(129,241,99,226);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#e7c77d';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(130,168);ctx.lineTo(130,225);ctx.stroke();
  ctx.fillStyle='#e8b65f';ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(96,164);ctx.quadraticCurveTo(128,151,157,166);ctx.lineTo(147,187);ctx.lineTo(125,179);ctx.lineTo(104,190);ctx.closePath();ctx.fill();ctx.stroke();
  // Écharpe qui retombe derrière le personnage.
  ctx.fillStyle='#e8b65f';ctx.beginPath();ctx.moveTo(105,177);ctx.lineTo(82,211);ctx.lineTo(96,229);ctx.lineTo(119,188);ctx.closePath();ctx.fill();ctx.stroke();
  // Cheveux à l'arrière du crâne.
  ctx.fillStyle='#5a4438';ctx.strokeStyle=ink;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(91,119);ctx.quadraticCurveTo(76,67,119,57);ctx.quadraticCurveTo(164,45,177,91);ctx.lineTo(158,105);ctx.lineTo(130,91);ctx.lineTo(109,111);ctx.closePath();ctx.fill();ctx.stroke();
  // Visage de profil : front, nez proéminent et menton tournés vers la droite.
  ctx.fillStyle=skin;ctx.strokeStyle=ink;ctx.lineWidth=7;ctx.beginPath();
  ctx.moveTo(111,82);ctx.quadraticCurveTo(151,65,166,96);ctx.quadraticCurveTo(173,107,174,124);
  ctx.quadraticCurveTo(190,135,181,143);ctx.quadraticCurveTo(176,148,166,146);
  ctx.quadraticCurveTo(163,169,143,174);ctx.quadraticCurveTo(117,174,105,151);
  ctx.quadraticCurveTo(93,125,111,82);ctx.closePath();ctx.fill();ctx.stroke();
  // Une seule pupille visible, orientée vers l'avant.
  ctx.fillStyle='#3c342f';ctx.beginPath();ctx.ellipse(155,119,5,8,.12,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#a96854';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(158,155);ctx.quadraticCurveTo(168,160,174,153);ctx.stroke();
  // Petite mèche caractéristique sur le front.
  ctx.fillStyle='#5a4438';ctx.beginPath();ctx.moveTo(127,75);ctx.quadraticCurveTo(151,67,168,91);ctx.lineTo(150,88);ctx.lineTo(137,101);ctx.lineTo(124,91);ctx.closePath();ctx.fill();
  if(pose==='jump'){stroke([[108,174],[87,143]],'#e8b65f',9);stroke([[148,174],[173,143]],'#dca653',9);}
  ctx.restore();
}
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
function heroTexture(pose,frame){const c=document.createElement('canvas');c.width=256;c.height=320;drawHero(c.getContext('2d'),pose,frame);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const heroAnimations={idle:[heroTexture('idle',0),heroTexture('idle',1)],walk:[0,1,2,3].map(i=>heroTexture('walk',i)),jump:[heroTexture('jump',0)]};
const hero=new THREE.Sprite(new THREE.SpriteMaterial({map:heroAnimations.idle[0],transparent:true,depthWrite:false}));hero.scale.set(2.15,2.7,1);hero.position.set(0,1.36,5);scene.add(hero);
const villager=paperSprite(drawVillager,2.05,2.6);villager.position.set(-4,1.3,-4);scene.add(villager);
const heroShadow=new THREE.Mesh(new THREE.CircleGeometry(.72,24),new THREE.MeshBasicMaterial({color:'#4c493b',transparent:true,opacity:.18}));heroShadow.rotation.x=-Math.PI/2;heroShadow.position.set(0,.14,5);scene.add(heroShadow);
const sign=new THREE.Group();box(.16,1.3,.16,'#80583e',0,.65,-2,sign);box(1.5,.65,.16,'#f0d9a8',0,1.25,-2,sign);scene.add(sign);
const signCanvas=document.createElement('canvas');signCanvas.width=256;signCanvas.height=128;const sc=signCanvas.getContext('2d');sc.fillStyle='#6b4c37';sc.font='bold 27px sans-serif';sc.textAlign='center';sc.fillText('VILLAGE',128,55);sc.fillText('DES PAGES',128,88);const signTex=new THREE.CanvasTexture(signCanvas);const signFace=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.58),new THREE.MeshBasicMaterial({map:signTex,transparent:true}));signFace.position.set(0,1.26,-1.9);scene.add(signFace);

const ui={dialogue:document.querySelector('#dialogue'),speaker:document.querySelector('#speaker'),text:document.querySelector('#dialogue-text'),battle:document.querySelector('#battle'),toast:document.querySelector('#toast')};
const keys=new Set();let mode='explore',dialogueIndex=0,enemyHp=3,heroHp=5,toastTimer=0,attackReady=false,guarding=false;
const lines=[['Lila, relieuse','Oh ! Un nouveau visage au village. Bienvenue dans le Village des Pages !'],['Lila, relieuse','Les chemins changent parfois quand les histoires sont oubliées. Garde les yeux ouverts…'],['Lila, relieuse','Au nord, près de la vieille arche, quelque chose gribouille les pages. Tu devrais regarder.']];
function showDialogue(){mode='dialogue';dialogueIndex=0;ui.dialogue.classList.remove('hidden');ui.battle.classList.add('hidden');setLine();}
function setLine(){ui.speaker.textContent=lines[dialogueIndex][0];ui.text.textContent=lines[dialogueIndex][1];}
function closeDialogue(){ui.dialogue.classList.add('hidden');mode='explore';}
function toast(t){ui.toast.textContent=t;ui.toast.classList.remove('hidden');toastTimer=2.2;}
function startBattle(){mode='battle';enemyHp=3;ui.battle.classList.remove('hidden');ui.dialogue.classList.add('hidden');updateBattle('Un Gribouilleur bloque le chemin !');}
function updateBattle(t){document.querySelector('#battle-message').textContent=t;document.querySelector('#enemy-hp').textContent='ÉNERGIE　'+'♥ '.repeat(enemyHp).trim();}
function endBattle(win){mode='explore';ui.battle.classList.add('hidden');if(win)toast('Victoire ! Le chemin est de nouveau libre.');else{hero.position.set(0,1.36,5);heroHp=5;toast('Tu reprends ton souffle au village.');}}
function attack(){if(mode!=='battle')return;enemyHp--;updateBattle(enemyHp>0?'Belle attaque ! Le Gribouilleur vacille.':'Le Gribouilleur s’efface dans un nuage de papier !');if(enemyHp<=0)setTimeout(()=>endBattle(true),850);else setTimeout(()=>{if(!guarding){heroHp--;toast('Le Gribouilleur contre-attaque !');if(heroHp<=0){setTimeout(()=>endBattle(false),600);return;}}else toast('Bonne défense !');guarding=false;},500);}
document.querySelector('#attack').addEventListener('click',attack);document.querySelector('#guard').addEventListener('click',()=>{if(mode==='battle'){guarding=true;updateBattle('Tu te mets en garde. Espace pour riposter !');}});
window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!keys.has(e.code)){if(mode==='dialogue'&&e.code==='Space'){dialogueIndex++;if(dialogueIndex>=lines.length)closeDialogue();else setLine();}else if(mode==='battle'&&e.code==='Space'){attack();}else if(mode==='explore'&&e.code==='Space'){if(hero.position.distanceTo(villager.position)<3.1){showDialogue();}else if(!jumping){jumping=true;jumpVelocity=6.2;}}}keys.add(e.code);});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
function resize(){const w=root.clientWidth,h=root.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}
window.addEventListener('resize',resize);resize();
const clock=new THREE.Clock();let walk=0,encountered=false,jumpVelocity=0,jumping=false,animClock=0,lastAnim='idle',lastFrame=-1;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(mode==='explore'){let x=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('KeyQ')||keys.has('ArrowLeft'));let z=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('KeyZ')||keys.has('ArrowUp'));const l=Math.hypot(x,z)||1;x/=l;z/=l;const moving=Math.hypot(x,z)>.01;hero.position.x=THREE.MathUtils.clamp(hero.position.x+x*4.2*dt,-10,10);hero.position.z=THREE.MathUtils.clamp(hero.position.z+z*4.2*dt,-12,12);if(jumping){jumpVelocity-=16*dt;hero.position.y+=jumpVelocity*dt;if(hero.position.y<=1.36){hero.position.y=1.36;jumping=false;jumpVelocity=0;}}
 const anim=jumping?'jump':(moving?'walk':'idle');animClock+=dt;if(anim!==lastAnim){lastAnim=anim;lastFrame=-1;animClock=0;}
 const frames=heroAnimations[anim];const frame=anim==='walk'?Math.floor(animClock/.13)%frames.length:(anim==='idle'?Math.floor(animClock/1.1)%frames.length:0);
 if(frame!==lastFrame){hero.material.map=frames[frame];hero.material.needsUpdate=true;lastFrame=frame;}
 if(moving){walk+=dt*12;hero.material.rotation=-x*.035;hero.scale.x=x<-.05?-2.15:2.15;}else{hero.material.rotation=0;}
 heroShadow.position.x=hero.position.x;heroShadow.position.z=hero.position.z;heroShadow.scale.setScalar(THREE.MathUtils.clamp(1-(hero.position.y-1.36)*.12,.68,1));
 if(!encountered&&hero.position.z<-7.3&&Math.abs(hero.position.x)<2.5){encountered=true;startBattle();}
 }
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)ui.toast.classList.add('hidden');}
 const target=new THREE.Vector3(hero.position.x*.34,.75,hero.position.z*.34);camera.position.x=THREE.MathUtils.lerp(camera.position.x,hero.position.x*.38,.055);camera.position.y=THREE.MathUtils.lerp(camera.position.y,8.5,.04);camera.position.z=THREE.MathUtils.lerp(camera.position.z,15+hero.position.z*.38,.055);camera.lookAt(target.x,target.y,target.z);
 renderer.render(scene,camera);
}
animate();