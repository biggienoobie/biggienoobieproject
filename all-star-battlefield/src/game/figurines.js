import * as THREE from "three";

const designs = {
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

const mat = (color, roughness=.72, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
function sphere(scene, material, x,y,z,sx,sy,sz) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1,18,14),material);
  mesh.position.set(x,y,z); mesh.scale.set(sx,sy,sz); scene.add(mesh); return mesh;
}
function makeFigurine(canvas,id) {
  const d=designs[id]||designs["dragon-ball-001"];
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.setSize(150,150,false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.35;
  const scene=new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xe4f2ff,0x443044,2.1));
  const key=new THREE.DirectionalLight(0xffe0b0,3.2);key.position.set(3,5,5);scene.add(key);
  const fill=new THREE.DirectionalLight(0x7eb9ff,1.3);fill.position.set(-4,2,-3);scene.add(fill);
  const camera=new THREE.PerspectiveCamera(32,1,.1,100);camera.position.set(0,1.55,7.1);camera.lookAt(0,1.35,0);
  const skin=mat(d.green?0x65b68a:d.alien?0xe9e5d9:d.pink?0xe99ab5:0xf0c69e);
  const hair=mat(d.hair,.48), cloth=mat(d.gi), trim=mat(d.trim), dark=mat(0x252b35), white=mat(0xf4eee2);
  // Collector's circular plinth and compact toy body.
  const base=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.08,.18,40),mat(0x263b4b,.38,.35));base.position.y=.12;scene.add(base);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.91,.035,8,48),mat(0xe4c477,.32,.55));ring.rotation.x=Math.PI/2;ring.position.y=.22;scene.add(ring);
  sphere(scene,cloth,0,.92,0,.49,.61,.34);
  sphere(scene,skin,0,1.78,.02,.48,.53,.42);
  // Boots and gloves.
  for(const x of [-.25,.25]) {sphere(scene,dark,x,.38,.02,.19,.28,.22);sphere(scene,trim,x*2,.99,.02,.17,.22,.18);}
  // Belt and chest insignia.
  const belt=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.09,24),trim);belt.position.y=.67;scene.add(belt);
  sphere(scene,trim,0,1.02,.34,.11,.13,.035);
  // Face: large readable eyes, eyebrows and a tiny nose.
  for(const x of [-.17,.17]) {sphere(scene,white,x,1.82,.385,.105,.115,.045);sphere(scene,dark,x,1.82,.424,.045,.07,.025);sphere(scene,dark,x,1.99,.39,.11,.035,.025);}
  sphere(scene,skin,0,1.69,.43,.055,.07,.04);
  // Distinct hair silhouettes and sculpted spikes.
  if(d.style!=="bald") {
    const cap=sphere(scene,hair,0,2.15,0,.5,.31,.44);
    const count=d.spikes||5;
    for(let i=0;i<count;i++){
      const a=(i/count)*Math.PI*2;
      const spike=new THREE.Mesh(new THREE.ConeGeometry(d.style==="wild"?.19:.14,d.style==="long"?.82:.55,7),hair);
      spike.position.set(Math.cos(a)*.32,2.35+(i%3)*.035,Math.sin(a)*.28);
      spike.rotation.z=-Math.cos(a)*.52;spike.rotation.x=Math.sin(a)*.42;scene.add(spike);
    }
    if(d.style==="long") for(const x of [-.4,.4]) {const lock=new THREE.Mesh(new THREE.ConeGeometry(.12,.9,7),hair);lock.position.set(x,1.78,-.05);lock.rotation.z=x*.6;scene.add(lock);}
    if(d.style==="cat") for(const x of [-.34,.34]) {const ear=new THREE.Mesh(new THREE.ConeGeometry(.15,.55,8),hair);ear.position.set(x,2.55,0);ear.rotation.z=x*.5;scene.add(ear);}
    if(d.style==="antenna") {const a=new THREE.Mesh(new THREE.ConeGeometry(.055,.65,8),hair);a.position.set(.03,2.68,.02);scene.add(a);}
  }
  if(d.armor){sphere(scene,white,-.34,1.18,.02,.19,.24,.31);sphere(scene,white,.34,1.18,.02,.19,.24,.31);}
  if(d.halo){const halo=new THREE.Mesh(new THREE.TorusGeometry(.37,.045,8,32),mat(0xf2d27b,.3,.3));halo.position.y=2.76;halo.rotation.x=Math.PI/2;scene.add(halo);}
  if(d.style==="bio"){for(let i=0;i<9;i++){const dot=sphere(scene,mat(0x173b29),Math.sin(i*2.4)*.43,1.1+(i%4)*.18,.28,.045,.055,.025);}}
  if(d.style==="wild"){sphere(scene,mat(0xe9d5a5),0,1.22,.32,.34,.1,.05);}
  renderer.render(scene,camera);
  return renderer;
}
const active=new WeakMap();
export function mountFigurines(root) {
  if(!root) return;
  root.querySelectorAll("canvas[data-figurine-id]").forEach(canvas=>{
    if(active.has(canvas)) return;
    try{active.set(canvas,makeFigurine(canvas,canvas.dataset.figurineId));}
    catch(error){canvas.classList.add("figurine-fallback");}
  });
}
