import * as THREE from 'three';
import { createInput } from './engine/input.js';
import { createMario } from './characters/mario.js';
import { createWorld } from './world/map.js';
import './styles/game.css';

const root=document.querySelector('#game'), scene=new THREE.Scene();
scene.background=new THREE.Color('#8fd3ff'); scene.fog=new THREE.Fog('#8fd3ff',24,58);
const camera=new THREE.PerspectiveCamera(42,1,.1,100); camera.position.set(0,7.5,12);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x63805b,2));
const sun=new THREE.DirectionalLight(0xffffff,2.2); sun.position.set(-5,12,8); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);
const world=createWorld(scene), player=createMario(); scene.add(player.group);
const input=createInput(), clock=new THREE.Clock(), message=document.querySelector('#message'); let timer=0;
function resize(){const w=root.clientWidth,h=root.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}
window.addEventListener('resize',resize); resize();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),move=input.getMove();player.update(dt,move,input.consumeJump());
const target=new THREE.Vector3(player.group.position.x,1.1,player.group.position.z),desired=new THREE.Vector3(target.x,target.y+6.4,target.z+10.5);
camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(target);
if(world.checkpoint&&player.group.position.distanceTo(world.checkpoint)<1.2){message.textContent='Point de repère découvert !';timer=2;}
if(timer>0)timer-=dt;else message.textContent='Explore le petit monde !';renderer.render(scene,camera);}
animate();