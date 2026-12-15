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
const blankCanvas=document.createElement('canvas');blankCanvas.width=2;blankCanvas.height=2;
const blankTexture=new THREE.CanvasTexture(blankCanvas);
const heroAnimations={idle:[blankTexture],walk:[blankTexture],jump:[blankTexture]};
async function loadMarioAtlas(){
  try{
    const response=await fetch(import.meta.env.BASE_URL+'assets/mario-walk.png.b64');
    if(!response.ok)throw new Error('Sprites assemblés introuvables');
    const encoded=(await response.text()).trim();
    const binary=atob(encoded),bytes=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
    const image=new Image();
    image.onload=()=>{
      const makeFrame=(index)=>{
        const canvas=document.createElement('canvas');canvas.width=96;canvas.height=122;
        const ctx=canvas.getContext('2d');
        ctx.drawImage(image,index*96,0,96,122,0,0,96,122);
        const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;
        return texture;
      };
      const frames=[0,1,2,3].map(makeFrame);
      heroAnimations.idle=[frames[0]];
      heroAnimations.walk=frames;
      heroAnimations.jump=[frames[2]];
      hero.material.map=frames[0];hero.material.needsUpdate=true;
      URL.revokeObjectURL(url);
      console.info('Mario assemblé : 4 poses chargées.');
    };
    image.onerror=()=>{URL.revokeObjectURL(url);console.error('Image de sprites Mario illisible.');};
    image.src=url;
  }catch(error){console.error('Chargement des sprites Mario impossible :',error);}
}
const hero=new THREE.Sprite(new THREE.SpriteMaterial({map:heroAnimations.idle[0],transparent:true,depthWrite:false}));hero.scale.set(2.0,2.67,1);hero.position.set(0,1.36,5);scene.add(hero);loadMarioAtlas();
const villager=paperSprite(drawVillager,2.05,2.6);villager.position.set(-4,1.3,-4);scene.add(villager);
const heroShadow=new THREE.Mesh(new THREE.CircleGeometry(.72,24),new THREE.MeshBasicMaterial({color:'#4c493b',transparent:true,opacity:.18}));heroShadow.rotation.x=-Math.PI/2;heroShadow.position.set(0,.14,5);scene.add(heroShadow);
const sign=new THREE.Group();box(.16,1.3,.16,'#80583e',0,.65,-2,sign);box(1.5,.65,.16,'#f0d9a8',0,1.25,-2,sign);scene.add(sign);
const signCanvas=document.createElement('canvas');signCanvas.width=256;signCanvas.height=128;const sc=signCanvas.getContext('2d');sc.fillStyle='#6b4c37';sc.font='bold 27px sans-serif';sc.textAlign='center';sc.fillText('VILLAGE',128,55);sc.fillText('DES PAGES',128,88);const signTex=new THREE.CanvasTexture(signCanvas);const signFace=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.58),new THREE.MeshBasicMaterial({map:signTex,transparent:true}));signFace.position.set(0,1.26,-1.9);scene.add(signFace);

const ui={dialogue:document.querySelector('#dialogue'),speaker:document.querySelector('#speaker'),text:document.querySelector('#dialogue-text'),battle:document.querySelector('#battle'),toast:document.querySelector('#toast')};
const keys=new Set();let touchX=0,touchZ=0;let mode='explore',dialogueIndex=0,enemyHp=3,heroHp=5,toastTimer=0,attackReady=false,guarding=false;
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
function actionA(){if(mode==='dialogue'){dialogueIndex++;if(dialogueIndex>=lines.length)closeDialogue();else setLine();}else if(mode==='explore'&&hero.position.distanceTo(villager.position)<3.1){showDialogue();}}
function actionB(){if(mode==='battle'){attack();}else if(mode==='explore'&& !jumping){jumping=true;jumpVelocity=6.2;}}
window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!keys.has(e.code)){if((mode==='dialogue'&&(e.code==='Space'||e.code==='KeyE'||e.code==='Enter'))){actionA();}else if(mode==='battle'&&e.code==='Space'){actionB();}else if(mode==='explore'&&(e.code==='Space'||e.code==='KeyE')){if(hero.position.distanceTo(villager.position)<3.1)actionA();else actionB();}}keys.add(e.code);});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
const stick=document.querySelector('#mobile-stick'),knob=document.querySelector('#stick-knob');
let stickPointer=null,stickRect=null;
function resetStick(){stickPointer=null;touchX=touchZ=0;knob.style.left='50%';knob.style.top='50%';}
stick.addEventListener('pointerdown',e=>{e.preventDefault();stickPointer=e.pointerId;stickRect=stick.getBoundingClientRect();stick.setPointerCapture(e.pointerId);moveStick(e);});
function moveStick(e){if(stickPointer!==e.pointerId)return;const cx=stickRect.left+stickRect.width/2,cy=stickRect.top+stickRect.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=stickRect.width*.34,len=Math.hypot(dx,dy);if(len>max){dx*=max/len;dy*=max/len;}touchX=dx/max;touchZ=dy/max;knob.style.left='calc(50% + '+dx+'px)';knob.style.top='calc(50% + '+dy+'px)';}
stick.addEventListener('pointermove',moveStick);stick.addEventListener('pointerup',e=>{if(stickPointer===e.pointerId)resetStick();});stick.addEventListener('pointercancel',resetStick);
const btnA=document.querySelector('#mobile-a'),btnB=document.querySelector('#mobile-b');
btnA.addEventListener('pointerdown',e=>{e.preventDefault();actionA();});btnB.addEventListener('pointerdown',e=>{e.preventDefault();actionB();});

function resize(){const w=root.clientWidth,h=root.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}
window.addEventListener('resize',resize);resize();
const clock=new THREE.Clock();let walk=0,encountered=false,jumpVelocity=0,jumping=false,animClock=0,lastAnim='idle',lastFrame=-1;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(mode==='explore'){let x=THREE.MathUtils.clamp(Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('KeyQ')||keys.has('ArrowLeft'))+touchX,-1,1);let z=THREE.MathUtils.clamp(Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('KeyZ')||keys.has('ArrowUp'))+touchZ,-1,1);const l=Math.hypot(x,z)||1;x/=l;z/=l;const moving=Math.hypot(x,z)>.01;hero.position.x=THREE.MathUtils.clamp(hero.position.x+x*4.2*dt,-10,10);hero.position.z=THREE.MathUtils.clamp(hero.position.z+z*4.2*dt,-12,12);if(jumping){jumpVelocity-=16*dt;hero.position.y+=jumpVelocity*dt;if(hero.position.y<=1.36){hero.position.y=1.36;jumping=false;jumpVelocity=0;}}
 const anim=jumping?'jump':(moving?'walk':'idle');animClock+=dt;if(anim!==lastAnim){lastAnim=anim;lastFrame=-1;animClock=0;}
 const frames=heroAnimations[anim];const frame=anim==='walk'?Math.floor(animClock/.105)%frames.length:(anim==='idle'?Math.floor(animClock/1.1)%frames.length:0);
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