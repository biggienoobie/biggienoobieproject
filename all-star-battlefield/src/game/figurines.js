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
function buildFigure(scene,character){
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
  renderer.setSize(256,256,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
  const scene=new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xe4f2ff,0x443044,2.1));
  const key=new THREE.DirectionalLight(0xffe0b0,3.2);key.position.set(3,5,5);scene.add(key);
  const fill=new THREE.DirectionalLight(0x7eb9ff,1.3);fill.position.set(-4,2,-3);scene.add(fill);
  buildFigure(scene,character);
  const camera=new THREE.PerspectiveCamera(32,1,.1,100);camera.position.set(0,1.55,7.1);camera.lookAt(0,1.35,0);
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
