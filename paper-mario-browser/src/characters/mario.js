import * as THREE from 'three';
export function createMario(){const group=new THREE.Group();
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.9}),red=mat(0xd93636),blue=mat(0x2455a5),skin=mat(0xf2bd91),brown=mat(0x593a2a),white=mat(0xffffff),dark=mat(0x25212a);
function cube(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;group.add(o);return o;}
const body=cube(.72,.78,.42,blue,0,.78,0);cube(.82,.72,.7,skin,0,1.52,0);cube(.92,.22,.76,red,0,1.94,0);cube(.96,.1,.45,red,0,1.83,-.18);
for(const x of [-.19,.19]){cube(.1,.18,.05,white,x,1.56,.36);cube(.045,.1,.025,dark,x,1.55,.395);}
for(const x of [-.24,.24])cube(.38,.22,.58,brown,x,.12,.08);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.52,24),new THREE.MeshBasicMaterial({color:0x27445a,transparent:true,opacity:.2}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.015;group.add(shadow);
let vy=0,grounded=true;return{group,update(dt,move,jump){group.position.x=THREE.MathUtils.clamp(group.position.x+move.x*4.2*dt,-9.5,9.5);group.position.z=THREE.MathUtils.clamp(group.position.z+move.z*4.2*dt,-9.5,9.5);
if(Math.hypot(move.x,move.z)>.05)group.rotation.y=Math.atan2(move.x,move.z);if(jump&&grounded){vy=7.2;grounded=false;}vy-=18*dt;group.position.y+=vy*dt;
if(group.position.y<=0){group.position.y=0;vy=0;grounded=true;}body.position.y=.78+(grounded?Math.sin(performance.now()*.012)*Math.min(.025,Math.hypot(move.x,move.z)*.025):0);}};}