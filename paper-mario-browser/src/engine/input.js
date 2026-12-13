const down=new Set();let jumpQueued=false;
const watched=new Set(['KeyW','KeyA','KeyS','KeyD','KeyZ','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space']);
window.addEventListener('keydown',e=>{if(watched.has(e.code))e.preventDefault();if(e.code==='Space'&&!down.has('Space'))jumpQueued=true;down.add(e.code);});
window.addEventListener('keyup',e=>down.delete(e.code));window.addEventListener('blur',()=>down.clear());
export function createInput(){return{
getMove(){const x=Number(down.has('KeyD')||down.has('ArrowRight'))-Number(down.has('KeyA')||down.has('KeyQ')||down.has('ArrowLeft'));
const z=Number(down.has('KeyS')||down.has('ArrowDown'))-Number(down.has('KeyW')||down.has('KeyZ')||down.has('ArrowUp'));
const l=Math.hypot(x,z)||1;return{x:x/l,z:z/l};},
consumeJump(){const v=jumpQueued;jumpQueued=false;return v;}
};}