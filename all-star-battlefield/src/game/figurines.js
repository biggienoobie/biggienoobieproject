import * as THREE from "three";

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
 const skin=gokuMaterial(0xf0bd91), skinShadow=gokuMaterial(0xc98565), hair=gokuMaterial(0x171719,.48), hairLight=gokuMaterial(0x343238,.42);
 const orange=gokuMaterial(0xe87516,.78), orangeLight=gokuMaterial(0xff9828), orangeShadow=gokuMaterial(0xb94f0d), blue=gokuMaterial(0x174b9b,.62), blueLight=gokuMaterial(0x2868c5);
 const beltMat=gokuMaterial(0x173f87), boot=gokuMaterial(0x16478e,.5), bootLight=gokuMaterial(0x2866b5), gold=gokuMaterial(0xe7bd58,.4,.18), dark=gokuMaterial(0x211d20), eyeWhite=gokuMaterial(0xfff0d9);
 // Collector plinth, layered with a warm metallic rim.
 gokuMesh(scene,new THREE.CylinderGeometry(1.02,1.12,.2,64),gokuMaterial(0x26394c,.34,.45),0,.12,0);
 const rim=gokuMesh(scene,new THREE.TorusGeometry(.96,.035,12,64),gold,0,.225,0);rim.rotation.x=Math.PI/2;
 gokuMesh(scene,new THREE.CylinderGeometry(.83,.88,.045,64),gokuMaterial(0x40566a,.45,.2),0,.245,0);
 // Boots and legs, with the characteristic loose orange gi trousers.
 for(const side of [-1,1]){
  const x=side*.235;
  gokuSphere(scene,orange,x,.55,0,.205,.48,.235);\n  gokuCurve(scene,[[x-.12,.78,.205],[x-.08,.58,.238],[x-.12,.37,.22]],orangeShadow,.012);
  gokuSphere(scene,orangeLight,x,.48,.16,.12,.27,.055);
  gokuSphere(scene,boot,x,.31,.045,.205,.17,.27);
  gokuSphere(scene,bootLight,x,.25,.19,.19,.075,.16);\n  gokuCurve(scene,[[x-.15,.32,.29],[x,.29,.35],[x+.15,.32,.29]],gold,.012);
  gokuSphere(scene,gold,x,.42,.045,.218,.055,.235);
  gokuMesh(scene,new THREE.BoxGeometry(.035,.22,.025),orangeLight,x-side*.045,.55,.215,[1,1,1],[0,0,side*.12]);
 }
 // Compact torso with blue undershirt visible at neck and sleeves.
 gokuSphere(scene,blue,0,1.43,0,.39,.49,.285);
 gokuSphere(scene,orange,0,1.43,.045,.43,.48,.29);
 gokuSphere(scene,blue,0,1.79,.025,.19,.16,.21);\n // Blue inner gi forms a visible V at the collar instead of a flat color patch.\n gokuMesh(scene,new THREE.ConeGeometry(.19,.34,3),blueLight,0,1.68,.275,[1,1,1],[Math.PI,0,0]);\n gokuCurve(scene,[[-.2,1.78,.23],[-.12,1.66,.31],[0,1.56,.34],[.12,1.66,.31],[.2,1.78,.23]],blueLight,.025);
 // Gi lapels: two sculpted blue-edged folds crossing the chest.
 gokuMesh(scene,new THREE.BoxGeometry(.13,.47,.055),blueLight,-.105,1.53,.292,[1,1,1],[0,0,-.42]);
 gokuMesh(scene,new THREE.BoxGeometry(.13,.47,.055),blueLight,.105,1.53,.292,[1,1,1],[0,0,.42]);
 // Belt and knot, with two visible hanging tails.
 gokuMesh(scene,new THREE.CylinderGeometry(.405,.405,.105,32),beltMat,0,1.08,0);
 gokuSphere(scene,blueLight,0,1.08,.31,.105,.09,.045);\n gokuCurve(scene,[[-.39,1.13,.12],[-.2,1.1,.28],[0,1.12,.34],[.2,1.1,.28],[.39,1.13,.12]],blueLight,.018);
 gokuMesh(scene,new THREE.BoxGeometry(.12,.34,.045),blueLight,-.17,.88,.3,[1,1,1],[0,0,-.22]);
 gokuMesh(scene,new THREE.BoxGeometry(.12,.28,.045),blueLight,.16,.91,.3,[1,1,1],[0,0,.28]);
 // Shoulders, arms, blue wristbands and oversized fists.
 for(const side of [-1,1]){
  const shoulder=gokuSphere(scene,orange,side*.39,1.67,0,.22,.23,.23);shoulder.rotation.z=side*-.22;
  const upper=gokuMesh(scene,new THREE.CapsuleGeometry(.125,.34,6,12),skin,side*.49,1.42,.04,[1,1,1],[0,0,side*-.26]);
  gokuMesh(scene,new THREE.CapsuleGeometry(.13,.25,6,12),skin,side*.56,1.17,.12,[1,1,1],[0,0,side*.18]);
  gokuMesh(scene,new THREE.CylinderGeometry(.145,.145,.12,24),blueLight,side*.56,1.02,.12,[1,1,1],[0,0,side*.18]);
  gokuTaperedLimb(scene,skin,[side*.56,1.24,.12],[side*.57,.99,.15],.125,.105);\n  gokuSphere(scene,skin,side*.57,.88,.16,.17,.16,.16);
  for(let i=0;i<3;i++)gokuSphere(scene,skin,side*(.51+i*.055),.88,.285,.045,.07,.045);
 }
 // Neck and oversized expressive face.
 gokuSphere(scene,skin,0,1.91,.015,.19,.2,.18);
 gokuSphere(scene,skin,0,2.22,.035,.43,.48,.365);\n // Jawline and cheek planes soften the oversized head silhouette.\n gokuSphere(scene,skinShadow,0,1.99,.17,.28,.11,.22);
 // Ears and ear folds.
 for(const side of [-1,1]){
  gokuSphere(scene,skin,side*.405,2.2,.015,.105,.15,.095);
  gokuSphere(scene,skinShadow,side*.435,2.2,.075,.035,.07,.025);
 }
 // Hair cap and signature fan of long, sharply swept spikes.
 gokuSphere(scene,hair,0,2.56,-.015,.46,.25,.39);
 const spikes=[
  [[-.31,2.65,.12],[-.62,3.04,.02],.19],
  [[-.18,2.72,.12],[-.31,3.23,.02],.2],
  [[-.04,2.76,.08],[-.03,3.34,-.01],.205],
  [[.11,2.72,.09],[.27,3.25,.01],.2],
  [[.27,2.66,.08],[.57,3.08,.01],.19],
  [[-.36,2.53,-.12],[-.65,2.75,-.18],.17],
  [[.35,2.53,-.12],[.66,2.78,-.18],.17],
  [[-.22,2.48,-.29],[-.4,2.78,-.46],.16],
  [[.2,2.48,-.29],[.39,2.8,-.46],.16],
  [[-.2,2.58,.27],[-.33,2.79,.52],.15],
  [[.2,2.58,.27],[.34,2.81,.52],.15]
 ];
 for(const [a,b,r] of spikes)gokuSpike(scene,hair,a,b,r);
 // Face: strong brows, focused eyes, nose, smile line and cheek shading.
 for(const side of [-1,1]){
  gokuMesh(scene,new THREE.BoxGeometry(.19,.045,.055),hair,side*.17,2.31,.353,[1,1,1],[0,0,side*-.16]);
  gokuSphere(scene,eyeWhite,side*.16,2.22,.361,.09,.105,.035);
  gokuSphere(scene,dark,side*.16,2.22,.394,.038,.075,.02);
  gokuSphere(scene,eyeWhite,side*.147,2.245,.412,.012,.02,.008);
  gokuSphere(scene,skinShadow,side*.29,2.08,.315,.07,.025,.02);\n  gokuCurve(scene,[[side*.27,2.13,.337],[side*.31,2.1,.338],[side*.34,2.07,.32]],skinShadow,.009);
 }
 gokuSphere(scene,skinShadow,0,2.14,.39,.045,.06,.035);\n gokuCurve(scene,[[-.045,2.105,.4],[0,2.095,.415],[.045,2.105,.4]],skinShadow,.009);
 gokuMesh(scene,new THREE.TorusGeometry(.105,.012,8,24,Math.PI),dark,0,2.035,.358,[1,.48,1],[0,0,Math.PI]);
 // A subtle orange gi emblem on the back-facing chest panel.
 gokuSphere(scene,gold,0,1.45,.342,.085,.085,.018);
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
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.setSize(512,512,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
  const scene=new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xe4f2ff,0x443044,2.1));
  const key=new THREE.DirectionalLight(0xffe0b0,3.2);key.position.set(3,5,5);scene.add(key);
  const fill=new THREE.DirectionalLight(0x7eb9ff,1.3);fill.position.set(-4,2,-3);scene.add(fill);
  buildFigure(scene,character);
  const camera=new THREE.PerspectiveCamera(30,1,.1,100);camera.position.set(0,1.72,7.6);camera.lookAt(0,1.67,0);
  renderer.render(scene,camera);
  renderers.set(canvas,renderer);
}
export function unmountFigurines(root){
  if(!root)return;
  root.querySelectorAll("canvas[data-figurine-id]").forEach(canvas=>{
    const renderer=renderers.get(canvas);
    if(renderer){renderer.dispose();renderer.forceContextLoss();renderers.delete(canvas);}
  });
}
export function mountFigurines(root,characters=[]){
  if(!root)return;
  const byId=new Map(characters.map(character=>[character.id,character]));
  root.querySelectorAll("canvas[data-figurine-id]").forEach(canvas=>{
    if(renderers.has(canvas))return;
    const id=canvas.dataset.figurineId;
    const character=byId.get(id)||{id,name:canvas.dataset.characterName||id,license:id.split("-").slice(0,-1).join("-")};
    try{makeFigurine(canvas,character);}catch(error){canvas.classList.add("figurine-fallback");canvas.title="Aperçu 3D indisponible : "+error.message;}
  });
}
