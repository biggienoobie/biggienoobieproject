import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const dragonBall = {
  "dragon-ball-001": {hair:0x171717,gi:0xe87922,trim:0x2353a2,style:"spiky",spikes:9},
  "dragon-ball-002": {hair:0x171717,gi:0x254d91,trim:0xe7e9ef,style:"widow",spikes:5,armor:true},
  "dragon-ball-003": {hair:0x171717,gi:0x6a438e,trim:0xe9a33b,style:"spiky",spikes:7},
  "dragon-ball-004": {hair:0x171717,gi:0x6a438e,trim:0x3e9b55,style:"antenna",spikes:4,green:true},
  "dragon-ball-005": {hair:0x171717,gi:0x254d91,trim:0xe7e9ef,style:"widow",spikes:5,armor:true},
  "dragon-ball-006": {hair:0x211c19,gi:0x8a5b35,trim:0x2d3d58,style:"long",spikes:8},
  "dragon-ball-007": {hair:0x171717,gi:0xe87922,trim:0x2353a2,style:"spiky",spikes:9},
  "dragon-ball-008": {hair:0x171717,gi:0x254d91,trim:0xe7e9ef,style:"widow",spikes:5,armor:true},
  "dragon-ball-009": {hair:0x171717,gi:0x6a438e,trim:0xe9a33b,style:"spiky",spikes:7},
  "dragon-ball-010": {hair:0x171717,gi:0xe7d5b8,trim:0x3159a0,style:"short",spikes:4},
  "dragon-ball-011": {hair:0xeee9e2,gi:0xeee9e2,trim:0x7d57a6,style:"smooth",spikes:0,alien:true},
  "dragon-ball-012": {hair:0x42a58a,gi:0x42a58a,trim:0x1e4a43,style:"long",spikes:5},
  "dragon-ball-013": {hair:0xd9a5a0,gi:0xb96d68,trim:0x633f3d,style:"smooth",spikes:0,alien:true},
  "dragon-ball-014": {hair:0x5c2c86,gi:0x6a438e,trim:0xd8d6e5,style:"smooth",spikes:0},
  "dragon-ball-015": {hair:0xb5a2d4,gi:0x315b9b,trim:0xd8e2ed,style:"fringe",spikes:5},
  "dragon-ball-016": {hair:0x171717,gi:0x2b4056,trim:0xe3a45b,style:"bob",spikes:3},
  "dragon-ball-017": {hair:0xe4c56a,gi:0x344c72,trim:0xe8e5d7,style:"bob",spikes:5},
  "dragon-ball-018": {hair:0x397d43,gi:0x367b48,trim:0x233d32,style:"bio",spikes:8,armor:true},
  "dragon-ball-019": {hair:0x171717,gi:0xe87922,trim:0x2353a2,style:"spiky",spikes:7},
  "dragon-ball-020": {hair:0x171717,gi:0x254d91,trim:0xe7e9ef,style:"widow",spikes:5,armor:true},
  "dragon-ball-021": {hair:0x171717,gi:0x6a438e,trim:0xe9a33b,style:"spiky",spikes:10},
  "dragon-ball-022": {hair:0xe9a1bd,gi:0xd98aaa,trim:0x70435b,style:"smooth",spikes:0,pink:true},
  "dragon-ball-023": {hair:0x473b5e,gi:0x5a4c73,trim:0x9b86b5,style:"smooth",spikes:0},
  "dragon-ball-024": {hair:0x8d66a9,gi:0x6c4a8d,trim:0xd5c4e6,style:"cat",spikes:2},
  "dragon-ball-025": {hair:0x79c6dc,gi:0x6d83ae,trim:0xf0d8a1,style:"tall",spikes:5,halo:true},
  "dragon-ball-026": {hair:0x6d3eaa,gi:0x563d88,trim:0x9a83c5,style:"smooth",spikes:0},
  "dragon-ball-027": {hair:0x83a96b,gi:0x4f8d69,trim:0xe8eee0,style:"smooth",spikes:0,green:true},
  "dragon-ball-028": {hair:0x777b83,gi:0x5b5e67,trim:0xd9dce2,style:"bald",spikes:0},
  "dragon-ball-029": {hair:0x164c31,gi:0x236b45,trim:0xe4d9a5,style:"wild",spikes:12}
};

const palettes = {
  dofus:[0x7955a8,0x356a9d,0x9b633e,0x397d66,0x9c4560,0xc18a3d],
  mushroom:[0xd74d43,0x477ac2,0xe6c85e,0x4c9a69,0x8b5aa8,0xe58b4b],
  yugioh:[0x49346f,0x376b91,0x9b4e56,0xc4a04a,0x4e887c,0x555c78],
  pokemon:[0xe6a43b,0x4a8fc2,0x5d9c63,0xc96a50,0x9775bc,0xe6c85d],
  valorant:[0x476c93,0x526c78,0x8d5867,0x5d806a,0x9a7a4c,0x625e96],
  "resident-evil":[0x526578,0x76504a,0x526a54,0x9a7d54,0x3f536b,0x77727b],
  "final-fantasy":[0x47759a,0x765c9c,0x9a664d,0x4d877d,0x9a5571,0x9a8b55],
  zelda:[0x477d58,0x9c7542,0x526b9a,0x93604e,0x8d6ba6,0x6b8b8b],
  sonic:[0x3679bd,0xd18c45,0x4c4e5e,0xc75a78,0x6d9dce,0x6c9a69],
  "dragon-ball":[0xe87922,0x254d91,0x6a438e,0x397d43,0x8a5b35,0x777b83]
};
const hash = text => { let h=2166136261; for(const c of String(text)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);} return h>>>0; };
const color = (value,shift=0) => new THREE.Color(value).offsetHSL(shift,0,0);
const material = (value,roughness=.7,metalness=0) => new THREE.MeshStandardMaterial({color:value,roughness,metalness});
function sphere(scene,mat,x,y,z,sx,sy,sz){const m=new THREE.Mesh(new THREE.SphereGeometry(1,20,16),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);scene.add(m);return m;}
function cone(scene,mat,x,y,z,r,h,rx=0,rz=0){const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,8),mat);m.position.set(x,y,z);m.rotation.x=rx;m.rotation.z=rz;scene.add(m);return m;}
function addAccessory(scene,kind,mat,seed){
  if(kind==="wings"){for(const side of [-1,1]){const wing=sphere(scene,mat,side*.62,1.42,-.02,.34,.54,.12);wing.rotation.z=side*-.5;}}
  if(kind==="tail"){const tail=sphere(scene,mat,.48,.68,-.08,.42,.12,.13);tail.rotation.z=.55; sphere(scene,mat,.79,.86,-.08,.16,.17,.15);}
  if(kind==="ears"){for(const side of [-1,1])cone(scene,mat,side*.36,2.38,0,.14,.42,0,side*.3);}
  if(kind==="horns"){for(const side of [-1,1])cone(scene,mat,side*.28,2.42,0,.12,.42,0,side*-.35);}
  if(kind==="antenna")cone(scene,mat,0,2.55,0,.055,.55);
  if(kind==="halo"){const ring=new THREE.Mesh(new THREE.TorusGeometry(.36,.04,8,32),mat);ring.position.y=2.78;scene.add(ring);}
  if(kind==="shoulders"){for(const side of [-1,1])sphere(scene,mat,side*.43,1.55,0,.24,.25,.25);}
  if(kind==="crown"){for(let i=0;i<5;i++)cone(scene,mat,(i-2)*.13,2.4,0,.09,.28);}
}
function makeConfig(character){
  const id=character.id||character.name||"unknown", name=String(character.name||"Personnage").split(" — ")[0];
  const seed=hash(id+"|"+name), license=character.license||"";
  if(license==="dragon-ball" && dragonBall[id]) return {...dragonBall[id],skin:0xf0c69e};
  const palette=palettes[license]||palettes.dofus;
  const outfit=palette[seed%palette.length], hairPalette=[0x211c19,0x352c28,0x70503a,0x171717,0xb7a06e,0x8c8d96,0x5a426e];
  const lower=name.toLowerCase();
  const aquatic=/tortank|magicarpe|lokhlass|squirtle|blastoise|water|harbor/i.test(lower);
  const plant=/florizarre|bulbizarre|skye|sage|flora|grass|sadida/i.test(lower);
  const fire=/dracaufeu|charizard|phoenix|brimstone|fire|bowser/i.test(lower);
  const electric=/pikachu|raichu|jett|neon|electric|lightning/i.test(lower);
  const ghost=/ectoplasma|gengar|boo|spectre|omen|reyna|ghost/i.test(lower);
  const robot=/metal sonic|mecha|c-17|c-18|killjoy|cypher|kayo|machine|robot/i.test(lower);
  const beast=/yoshi|donkey|knuckles|tails|sonic|pokemon|dracaufeu|mewtwo|ronflex|big|vector|espio|charmy|cream|rouge|shadow/i.test(lower);
  const villain=/bowser|ganondorf|wesker|freezer|fr[eé]ezer|cell|sephiroth|ganon|eggman|zavok|zamasu|buu|nemesis|mr\. x|dimitrescu|dark|evil|boss/i.test(lower);
  const female=/peach|zelda|jill|claire|ada|tifa|aerith|rinoa|yuna|lulu|lightning|amy|rouge|blaze|sage|viper|killjoy|reyna|jett|rikk|midona|urbosa|mipha|paine|vanille|fang/i.test(lower);
  const hairStyles=["spiky","fringe","short","bob","long","crest","smooth"];
  const style=beast ? "beast" : robot ? "robot" : villain ? "villain" : hairStyles[(seed>>>4)%hairStyles.length];
  const skin=plant?0x69a77a:aquatic?0x75b9cf:ghost?0x9c91bd:beast?0xb58a63:0xf0c69e;
  const hair=beast?outfit:hairPalette[(seed>>>8)%hairPalette.length];
  const accessory=fire||beast?"tail":aquatic?"shoulders":plant?"crown":ghost?"halo":robot?"shoulders":villain?"horns":electric?"antenna":female?"crown":(seed%4===0?"ears":"none");
  return {hair,gi:outfit,trim:palette[(seed>>>12)%palette.length],style,spikes:2+(seed%8),skin,accessory,armor:robot||villain,beast,robot,ghost,fire,electric,plant,female};
}

function gokuMaterial(value,roughness=.72,metalness=0){return new THREE.MeshStandardMaterial({color:value,roughness,metalness});}
function gokuMesh(scene,geometry,mat,x,y,z,scale=[1,1,1],rotation=[0,0,0]){
 const mesh=new THREE.Mesh(geometry,mat);mesh.position.set(x,y,z);mesh.scale.set(...scale);mesh.rotation.set(...rotation);scene.add(mesh);return mesh;
}
function gokuSphere(scene,mat,x,y,z,sx,sy,sz){return gokuMesh(scene,new THREE.SphereGeometry(1,32,24),mat,x,y,z,[sx,sy,sz]);}
function gokuSpike(scene,mat,from,to,radius){
 const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),direction=new THREE.Vector3().subVectors(b,a);
 const mesh=new THREE.Mesh(new THREE.ConeGeometry(radius,direction.length(),12),mat);
 mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());scene.add(mesh);return mesh;
}

function gokuCurve(scene,points,mat,radius=.018){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
 const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,24,radius,8,false),mat);scene.add(mesh);return mesh;
}
function gokuTaperedLimb(scene,mat,a,b,r1,r2){
 const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=new THREE.Vector3().subVectors(end,start);
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,dir.length(),24,1),mat);
 mesh.position.copy(start).add(end).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());scene.add(mesh);return mesh;
}
function buildGoku(scene){
 const mat=(c,r=.68,m=0)=>gokuMaterial(c,r,m);
 const skin=mat(0xf4bd91), skinHi=mat(0xffd0a6), skinShade=mat(0xc77e60);
 const hair=mat(0x171719,.42), hairHi=mat(0x343238,.4), hairEdge=mat(0x55515a,.43);
 const orange=mat(0xe97816,.8), orangeHi=mat(0xff9a2c), orangeShade=mat(0xb94e0b);
 const blue=mat(0x123d82,.55), blueHi=mat(0x2868bd,.48), blueDark=mat(0x102c61);
 const gold=mat(0xe9bd58,.34,.45), red=mat(0xb52e2d), dark=mat(0x241d20), eye=mat(0xfff0dc);
 // Wide, low collector base with sculpted rock surface and a brass ring.
 gokuMesh(scene,new THREE.CylinderGeometry(1.12,1.2,.19,64),mat(0x253448,.38,.48),0,.12,0);
 const brass=gokuMesh(scene,new THREE.TorusGeometry(1.06,.035,12,64),gold,0,.215,0);brass.rotation.x=Math.PI/2;
 gokuMesh(scene,new THREE.CylinderGeometry(.98,1.02,.08,64),mat(0x554b48,.9),0,.25,0);
 for(let i=0;i<9;i++){
  const a=i/9*Math.PI*2, x=Math.cos(a)*.56,z=Math.sin(a)*.56;
  const rock=gokuSphere(scene,mat(i%2?0x71665f:0x88796d,.95),x,.31,z,.3,.11,.24);
  rock.rotation.y=a*.3;
 }
 // Crouched, wide stance: baggy orange trousers are separate sculpted volumes.
 for(const side of [-1,1]){
  const hipX=side*.19, kneeX=side*.52, footX=side*.72;
  const thigh=gokuSphere(scene,orange,side*.35,.69,.02,.34,.34,.31);thigh.rotation.z=side*-.36;
  const knee=gokuSphere(scene,orangeHi,kneeX,.53,.12,.29,.25,.28);knee.rotation.z=side*.24;
  const shin=gokuMesh(scene,new THREE.CapsuleGeometry(.145,.26,8,16),blue,footX,.43,.04,[1,1,1],[0,0,side*.12]);
  gokuSphere(scene,blue,footX,.36,.19,.19,.13,.28);
  gokuSphere(scene,gold,footX,.29,.24,.2,.045,.24);
  gokuCurve(scene,[[footX-.14,.39,.39],[footX,.37,.43],[footX+.14,.39,.39]],red,.018);
  gokuCurve(scene,[[hipX,.84,.27],[side*.39,.66,.31],[kneeX,.53,.32]],orangeShade,.014);
  gokuCurve(scene,[[kneeX-.13,.56,.34],[kneeX,.51,.39],[kneeX+.13,.55,.34]],orangeHi,.016);
 }
 // Torso is leaning into the action, with a visible blue undershirt and crossed gi panels.
 const torso=gokuSphere(scene,orange,0,1.24,.015,.43,.49,.31);torso.rotation.z=-.08;
 gokuSphere(scene,blue,0,1.55,.02,.29,.22,.28);
 gokuMesh(scene,new THREE.ConeGeometry(.19,.28,3),blueHi,0,1.43,.275,[1,1,1],[Math.PI,0,0]);
 gokuMesh(scene,new THREE.BoxGeometry(.16,.5,.055),blue,-.105,1.27,.295,[1,1,1],[0,0,-.42]);
 gokuMesh(scene,new THREE.BoxGeometry(.16,.5,.055),blue,.105,1.27,.295,[1,1,1],[0,0,.42]);
 gokuCurve(scene,[[-.2,1.48,.24],[-.1,1.34,.32],[0,1.2,.34],[.12,1.34,.32],[.2,1.48,.24]],blueHi,.022);
 // Belt, tied knot, and two tapered hanging ends.
 gokuMesh(scene,new THREE.CylinderGeometry(.42,.42,.105,40),blueDark,0,.91,0);
 gokuSphere(scene,blueHi,0,.93,.32,.11,.09,.05);
 gokuMesh(scene,new THREE.BoxGeometry(.12,.37,.045),blueHi,-.17,.69,.3,[1,1,1],[0,0,-.23]);
 gokuMesh(scene,new THREE.BoxGeometry(.12,.31,.045),blueHi,.16,.72,.3,[1,1,1],[0,0,.25]);
 // Left arm is bent into a fist; right arm reaches forward with an open palm.
 gokuSphere(scene,orange, -.39,1.43,0,.22,.22,.22);
 gokuTaperedLimb(scene,skin,[-.45,1.39,.06],[-.63,1.17,.22],.14,.12);
 gokuSphere(scene,skin,-.65,1.13,.25,.16,.15,.15);
 gokuSphere(scene,blue,-.57,1.22,.19,.16,.075,.15);
 gokuSphere(scene,skin,-.72,1.15,.34,.14,.13,.12);
 for(let i=0;i<3;i++)gokuSphere(scene,skinShade,-.79+i*.045,1.12,.43,.025,.04,.015);
 gokuSphere(scene,orange,.39,1.43,0,.22,.22,.22);
 gokuTaperedLimb(scene,skin,[.43,1.39,.05],[.7,1.22,.24],.14,.12);
 gokuSphere(scene,blue,.56,1.31,.16,.16,.075,.15);
 gokuSphere(scene,skin,.77,1.22,.31,.17,.13,.13);
 // Five individually shaped fingers fan outward from the open palm.
 for(let i=0;i<5;i++){
  const spread=(i-2)*.105, startX=.78+spread*.35, endX=.92+spread*1.65;
  gokuTaperedLimb(scene,skin,[startX,1.23+Math.abs(i-2)*.015,.34],[endX,1.24+spread*1.5,.36],.045,.032);
  gokuSphere(scene,skinHi,endX,1.24+spread*1.5,.36,.045,.045,.045);
 }
 // Neck and oversized head, turned slightly toward the viewer.
 gokuSphere(scene,skin,0,1.69,.04,.19,.2,.18);
 gokuSphere(scene,skin,0,2.02,.06,.47,.49,.39);
 gokuSphere(scene,skinShade,0,1.82,.19,.29,.12,.22);
 for(const side of [-1,1]){
  gokuSphere(scene,skin,side*.44,2.0,.04,.11,.16,.09);
  gokuCurve(scene,[[side*.42,2.05,.105],[side*.46,2.0,.12],[side*.42,1.95,.11]],skinShade,.012);
  // Fierce eyebrows and large anime eyes.
  gokuMesh(scene,new THREE.BoxGeometry(.22,.055,.05),hair,side*.18,2.12,.382,[1,1,1],[0,0,side*-.23]);
  gokuSphere(scene,eye,side*.17,2.02,.405,.105,.12,.035);
  gokuSphere(scene,dark,side*.17,2.015,.437,.048,.09,.022);
  gokuSphere(scene,eye,side*.15,2.055,.454,.018,.025,.01);
  gokuCurve(scene,[[side*.27,1.9,.37],[side*.32,1.88,.38],[side*.36,1.9,.35]],skinShade,.009);
 }
 gokuSphere(scene,skinShade,0,1.96,.435,.045,.065,.03);
 // Open shouting mouth with tongue and lower lip.
 gokuMesh(scene,new THREE.SphereGeometry(1,24,16),dark,0,1.83,.409,[.13,.105,.035]);
 gokuSphere(scene,mat(0xc94b43),0,1.79,.441,.075,.027,.012);
 gokuCurve(scene,[[-.12,1.88,.425],[0,1.86,.447],[.12,1.88,.425]],skinShade,.012);
 // Hair cap and layered, individually angled sculpted locks.
 gokuSphere(scene,hair,0,2.35,.015,.49,.29,.41);
 const locks=[
  [[-.31,2.45,.18],[-.65,2.78,.13],[-.84,3.05,.04],.19],
  [[-.18,2.51,.19],[-.35,2.88,.14],[-.42,3.32,.02],.205],
  [[-.04,2.55,.12],[-.02,2.98,.08],[.02,3.38,-.02],.21],
  [[.12,2.52,.14],[.3,2.88,.1],[.48,3.22,0],.2],
  [[.28,2.46,.13],[.61,2.75,.08],[.84,3.0,-.02],.19],
  [[-.4,2.36,-.08],[-.72,2.48,-.1],[-.94,2.65,-.13],.17],
  [[.4,2.36,-.08],[.72,2.49,-.1],[.94,2.66,-.13],.17],
  [[-.28,2.28,-.25],[-.52,2.45,-.35],[-.68,2.64,-.42],.16],
  [[.28,2.28,-.25],[.52,2.45,-.35],[.68,2.64,-.42],.16],
  [[-.2,2.44,.29],[-.34,2.65,.43],[-.43,2.84,.48],.145],
  [[.2,2.44,.29],[.34,2.65,.43],[.43,2.84,.48],.145]
 ];
 for(let i=0;i<locks.length;i++){
  const [a,mid,b,r]=locks[i];gokuSpike(scene,hair,a,mid,r);gokuSpike(scene,hair,mid,b,r*.72);
  if(i%2===0)gokuCurve(scene,[a,mid,b],hairHi,.012);
 }
 // Layered front fringe locks frame the eyes without hiding the expression.
 gokuSpike(scene,hair,[-.3,2.47,.34],[-.22,2.2,.48],.14);
 gokuSpike(scene,hair,[-.08,2.5,.38],[-.02,2.18,.5],.15);
 gokuSpike(scene,hair,[.13,2.48,.37],[.22,2.2,.47],.14);
 gokuSpike(scene,hair,[.31,2.43,.3],[.38,2.22,.39],.12);
 // Subtle sculpted highlights on the hair and cloth folds.
 gokuCurve(scene,[[-.54,2.54,.12],[-.43,2.68,.17],[-.29,2.76,.18]],hairEdge,.012);
 gokuCurve(scene,[[.28,2.61,.12],[.43,2.72,.1],[.56,2.77,.05]],hairHi,.012);
 gokuCurve(scene,[[-.3,1.32,.29],[-.18,1.15,.33],[-.1,1.02,.31]],orangeHi,.014);
 gokuCurve(scene,[[.28,1.34,.29],[.2,1.17,.33],[.12,1.02,.31]],orangeShade,.012);
}
function buildFigure(scene,character){
  const name=String(character.name||'').toLowerCase();
  if((character.id||'')==='dragon-ball-001'||name==='goku'||name.includes('son goku')){buildGoku(scene);return;}
  const d=makeConfig(character), skin=material(d.skin??0xf0c69e), hair=material(d.hair,.48), cloth=material(d.gi), trim=material(d.trim,.45,.12), dark=material(0x252b35), white=material(0xf4eee2);
  const metal=material(d.robot?0xa9bbc9:0x303b4b,.32,.55);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.08,.18,40),material(0x263b4b,.38,.35));base.position.y=.12;scene.add(base);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.91,.035,8,48),material(0xe4c477,.32,.55));ring.rotation.x=Math.PI/2;ring.position.y=.22;scene.add(ring);
  if(d.beast){
    sphere(scene,cloth,0,.95,0,.48,.54,.36);
    sphere(scene,skin,0,1.72,.05,.47,.45,.4);
    sphere(scene,skin,0,1.57,.4,.32,.2,.17);
  } else {
    sphere(scene,cloth,0,.98,0,.48,.62,.34);
    sphere(scene,skin,0,1.78,.02,.46,.52,.4);
  }
  for(const x of [-.25,.25]){
    sphere(scene,d.robot?metal:dark,x,.39,.02,.19,.28,.22);
    sphere(scene,trim,x*2,1.02,.02,.17,.22,.18);
  }
  const belt=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.09,24),trim);belt.position.y=.68;scene.add(belt);
  sphere(scene,trim,0,1.03,.34,.11,.13,.035);
  for(const x of [-.17,.17]){
    sphere(scene,white,x,1.82,.375,.105,.115,.045);
    sphere(scene,dark,x,1.82,.414,.045,.07,.025);
    sphere(scene,dark,x,1.99,.39,.11,.035,.025);
  }
  sphere(scene,skin,0,1.68,.42,.055,.07,.04);
  if(d.style==="robot"){sphere(scene,metal,0,1.78,.41,.42,.48,.08);for(const x of [-.17,.17])sphere(scene,material(0x69d8ed),x,1.82,.5,.055,.06,.025);}
  if(d.style!=="smooth"&&d.style!=="robot"){
    sphere(scene,hair,0,2.12,0,.5,.3,.43);
    const count=d.spikes||5;
    for(let i=0;i<count;i++){const a=i/count*Math.PI*2;const spike=new THREE.Mesh(new THREE.ConeGeometry(d.style==="beast"?.18:.13,d.style==="long"?.75:.5,7),hair);spike.position.set(Math.cos(a)*.3,2.35+(i%3)*.035,Math.sin(a)*.27);spike.rotation.z=-Math.cos(a)*.5;spike.rotation.x=Math.sin(a)*.4;scene.add(spike);}
    if(d.style==="long")for(const x of [-.4,.4]){const lock=new THREE.Mesh(new THREE.ConeGeometry(.12,.85,7),hair);lock.position.set(x,1.78,-.04);lock.rotation.z=x*.6;scene.add(lock);}
  } else if(d.style==="smooth" && !d.beast){sphere(scene,hair,0,2.12,0,.5,.28,.43);}
  if(d.armor){sphere(scene,metal,-.34,1.2,.02,.19,.25,.3);sphere(scene,metal,.34,1.2,.02,.19,.25,.3);}
  if(d.accessory)addAccessory(scene,d.accessory,trim,hash(character.id));
  if(d.ghost){const aura=sphere(scene,material(0x9b7de0,.35),0,.9,-.35,.58,.78,.08);aura.material.transparent=true;aura.material.opacity=.35;}
  if(d.fire){for(const x of [-.45,.45])cone(scene,material(0xe9a34b),x,1.3,-.05,.12,.35);}
  if(d.plant){for(let i=0;i<3;i++){const leaf=sphere(scene,material(0x4f9d65),Math.sin(i*2)*.45,2.32,0,.16,.42,.1);leaf.rotation.z=(i-1)*.7;}}
  if(d.electric){for(const x of [-.38,.38])cone(scene,material(0xf4d45c),x,2.32,0,.1,.38,0,x*.5);}
  if(d.style==="villain")for(const x of [-.38,.38])cone(scene,trim,x,2.22,0,.12,.45,0,x*.4);
}
const renderers=new WeakMap();
function makeFigurine(canvas,character){
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.2;
  const scene=new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xe4f2ff,0x443044,2.1));
  const key=new THREE.DirectionalLight(0xffe0b0,3.2);key.position.set(3,5,5);scene.add(key);
  const fill=new THREE.DirectionalLight(0x7eb9ff,1.3);fill.position.set(-4,2,-3);scene.add(fill);
  const camera=new THREE.PerspectiveCamera(30,1,.1,100);
  camera.position.set(0,1.82,8.4);camera.lookAt(0,1.55,0);
  const resize=()=>{
    if(!canvas.isConnected)return;
    const rect=canvas.getBoundingClientRect();
    const width=Math.max(1,Math.round(rect.width||220));
    const height=Math.max(1,Math.round(rect.height||210));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  };
  const record={renderer,scene,observer:null};
  renderers.set(canvas,record);
  if(typeof ResizeObserver!=="undefined"){
    record.observer=new ResizeObserver(resize);
    record.observer.observe(canvas);
  }
  const isGoku=character.id==="dragon-ball-001"||String(character.name||"").toLowerCase()==="goku"||String(character.name||"").toLowerCase().includes("son goku");
  if(isGoku){
    canvas.title="Chargement du modèle high-poly de Goku…";
    const loader=new GLTFLoader();
    const base=import.meta.env.BASE_URL||"/";
    loader.load(base+"assets/models/goku.glb",gltf=>{
      if(!canvas.isConnected)return;
      const model=gltf.scene;
      scene.add(model);
      const bounds=new THREE.Box3().setFromObject(model);
      const size=bounds.getSize(new THREE.Vector3());
      const center=bounds.getCenter(new THREE.Vector3());
      const scale=2.85/Math.max(size.y,.001);
      model.scale.setScalar(scale);
      model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
      camera.position.set(3.7,2.45,7.2);
      camera.lookAt(0,1.28,0);
      canvas.title="Goku — modèle 3D high-poly chargé";
      canvas.classList.add("figurine-loaded");
      resize();
    },event=>{
      if(event.total>0)canvas.title="Chargement du modèle high-poly de Goku… "+Math.round(event.loaded/event.total*100)+"%";
    },error=>{
      if(!canvas.isConnected)return;
      console.error("Impossible de charger le modèle high-poly de Goku",error);
      canvas.classList.add("figurine-fallback");
      canvas.title="Modèle high-poly indisponible : affichage de secours";
      buildGoku(scene);
      resize();
    });
  }else{
    buildFigure(scene,character);
    resize();
  }
}
export function unmountFigurines(root){
  if(!root)return;
  root.querySelectorAll("canvas[data-figurine-id]").forEach(canvas=>{
    const record=renderers.get(canvas);
    if(record){
      if(record.observer)record.observer.disconnect();
      if(record.scene)record.scene.traverse(object=>{
        if(object.geometry)object.geometry.dispose();
        const materials=object.material?(Array.isArray(object.material)?object.material:[object.material]):[];
        materials.forEach(material=>{
          Object.values(material).forEach(value=>{if(value&&value.isTexture)value.dispose();});
          material.dispose();
        });
      });
      record.renderer.dispose();
      record.renderer.forceContextLoss();
      renderers.delete(canvas);
    }
  });
}
export function mountFigurines(root,characters=[]){
  if(!root)return;
  const byId=new Map(characters.map(character=>[character.id,character]));
  root.querySelectorAll("canvas[data-figurine-id]").forEach(canvas=>{
    if(renderers.has(canvas))return;
    const id=canvas.dataset.figurineId;
    const character=byId.get(id)||{id,name:canvas.dataset.characterName||id,license:id.split("-").slice(0,-1).join("-")};
    try{makeFigurine(canvas,character);}
    catch(error){canvas.classList.add("figurine-fallback");canvas.title="Aperçu 3D indisponible : "+error.message;console.error(error);}
  });
}
