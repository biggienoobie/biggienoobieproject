export class AutoBattler {
 constructor(playerUnits,enemyUnits){this.player=playerUnits;this.enemy=enemyUnits;this.tick=0;this.log=[];this.done=false;this.winner=null;this.cooldowns=new Map();this.playerDamage=0;this.enemyDamage=0;}
 toAxial(cell){return {q:cell.x-Math.floor(cell.y/2),r:cell.y};}
 fromAxial(cell){return {x:cell.q+Math.floor(cell.r/2),y:cell.r};}
 distance(a,b){const ac=this.toAxial(a.cell),bc=this.toAxial(b.cell),dq=ac.q-bc.q,dr=ac.r-bc.r;return Math.max(Math.abs(dq),Math.abs(dr),Math.abs(dq+dr));}
 nearest(unit,targets){return targets.filter(x=>x.hp>0).sort((a,b)=>this.distance(unit,a)-this.distance(unit,b)||String(a.uid).localeCompare(String(b.uid)))[0]||null;}
 occupied(x,y){return this.player.concat(this.enemy).some(u=>u.hp>0&&u.cell.x===x&&u.cell.y===y);}
 moveToward(unit,target){
  const c=this.toAxial(unit.cell),dirs=[{q:1,r:0},{q:-1,r:0},{q:0,r:1},{q:0,r:-1},{q:1,r:-1},{q:-1,r:1}],before=this.distance(unit,target);
  const choices=dirs.map(d=>this.fromAxial({q:c.q+d.q,r:c.r+d.r})).filter(p=>p.x>=0&&p.x<7&&p.y>=0&&p.y<8&&!this.occupied(p.x,p.y))
   .map(p=>({...p,distance:this.distance({cell:p},target)})).filter(p=>p.distance<before).sort((a,b)=>a.distance-b.distance||a.y-b.y||a.x-b.x);
  if(choices.length)unit.cell={x:choices[0].x,y:choices[0].y};
 }
 step(){
  if(this.done)return;this.tick++;
  const active=this.player.concat(this.enemy).filter(u=>u.hp>0).sort((a,b)=>b.attackSpeed-a.attackSpeed||String(a.uid).localeCompare(String(b.uid)));
  for(const unit of active){
   if(unit.hp<=0)continue;const foes=unit.side==="player"?this.enemy:this.player,target=this.nearest(unit,foes);if(!target)continue;
   const cooldown=this.cooldowns.get(unit.uid)||0;if(cooldown>0){this.cooldowns.set(unit.uid,cooldown-1);continue;}
   if(this.distance(unit,target)<=unit.range){
    const damage=Math.max(8,unit.attack-target.armor*.35);target.hp=Math.max(0,target.hp-damage);
    if(unit.side==="player")this.playerDamage+=damage;else this.enemyDamage+=damage;
    this.cooldowns.set(unit.uid,Math.max(1,Math.round(3/unit.attackSpeed)));if(target.hp===0)this.log.push(target.name+" est éliminé.");
   }else this.moveToward(unit,target);
  }
  const p=this.player.some(u=>u.hp>0),e=this.enemy.some(u=>u.hp>0);
  if(!p||!e||this.tick>=60){
   this.done=true;const ph=this.player.reduce((n,u)=>n+Math.max(0,u.hp),0),eh=this.enemy.reduce((n,u)=>n+Math.max(0,u.hp),0);
   this.winner=p&&!e?"player":e&&!p?"enemy":ph===eh?"draw":ph>eh?"player":"enemy";
   if(this.winner==="draw")this.log.push("Combat nul : les deux équipes terminent à égalité.");
   else if(this.tick>=60&&p&&e)this.log.push("Temps écoulé : victoire déterminée aux PV restants.");
  }
 }
}
