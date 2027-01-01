const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hash = s => [...String(s)].reduce((a,c)=>((a*31+c.charCodeAt(0))>>>0),7);
const costOf = c => 2 + hash(c.id)%3;
const statOf = c => ({hp:82+hash(c.id)%44, attack:10+hash(c.id+"a")%9, speed:1+hash(c.id+"s")%3});
export function mountSolo(app, db, goHome) {
  let team=[], wave=1, gold=8, offers=[], log=[], phase="shop", wins=0;
  const pool=()=>db.characters.filter(c=>c.status!=="archived");
  const pickOffers=()=>{const p=[...pool()];offers=[];while(p.length&&offers.length<5){const i=Math.floor(Math.random()*p.length);offers.push(p.splice(i,1)[0]);}};
  const unit=(c)=>({...c,...statOf(c),cost:costOf(c)});
  pickOffers();
  function render(){
    app.innerHTML=`<div class="solo-shell">
      <header class="solo-top"><div><small>ALL STAR BATTLEFIELD · ÉPREUVES SOLO</small><h1>ÉPREUVES DE CONVERGENCE</h1></div><button id="solo-home" class="outline">← ACCUEIL</button></header>
      <section class="solo-summary"><div><small>ÉPREUVE</small><b>${wave} / 3</b></div><div><small>VICTOIRES</small><b>${wins}</b></div><div><small>OR</small><b>◈ ${gold}</b></div><div><small>ÉQUIPE</small><b>${team.length} / 3</b></div></section>
      ${phase==="shop"?shop():phase==="battle"?battle():result()}
    </div>`;
    document.querySelector("#solo-home").onclick=goHome;
    if(phase==="shop"){
      document.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>buy(b.dataset.buy));
      document.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{team.splice(Number(b.dataset.remove),1);render()});
      document.querySelector("#refresh").onclick=()=>{if(gold<1)return;gold--;pickOffers();render()};
      document.querySelector("#fight").onclick=()=>{phase="battle";resolveBattle();render()};
    } else if(phase==="result") {
      document.querySelector("#continue").onclick=()=>{if(wave>=3){phase="complete"}else{wave++;gold+=3;phase="shop";pickOffers()}render()};
      document.querySelector("#restart").onclick=()=>{team=[];wave=1;gold=8;wins=0;phase="shop";pickOffers();render()};
    } else if(phase==="battle") document.querySelector("#battle-next").onclick=()=>{phase="result";render()};
    if(phase==="complete"){
      document.querySelector("#restart").onclick=()=>{team=[];wave=1;gold=8;wins=0;phase="shop";pickOffers();render()};
    }
  }
  function shop(){return `<main class="solo-content"><section class="solo-panel"><div class="solo-heading"><div><small>PHASE 1 · RECRUTEMENT</small><h2>Compose ton équipe</h2><p>Recrute jusqu'à trois personnages issus des univers disponibles.</p></div><button id="refresh" class="outline">↻ Relancer · 1 or</button></div><div class="offer-grid">${offers.map(c=>{const cost=costOf(c);return `<article class="unit-card"><small>${esc(db.licenses.find(l=>l.id===c.license)?.name||"Univers")}</small><h3>${esc(c.name)}</h3><p>${esc(c.group||"Combattant")}</p><div class="unit-stats">PV ${statOf(c).hp} · ATQ ${statOf(c).attack}</div><button data-buy="${esc(c.id)}" class="gold" ${team.length>=3||gold<cost||team.some(t=>t.id===c.id)?"disabled":""}>Recruter · ${cost} ◈</button></article>`}).join("")}</div></section><section class="solo-panel"><div class="solo-heading"><div><small>TON ÉQUIPE</small><h2>Les combattants</h2></div><span class="solo-note">3 places maximum</span></div><div class="team-grid">${[0,1,2].map(i=>team[i]?`<article class="team-slot filled"><b>${esc(team[i].name)}</b><small>${esc(db.licenses.find(l=>l.id===team[i].license)?.name||"")}</small><button data-remove="${i}" class="remove-unit">Retirer</button></article>`:`<div class="team-slot"><span>＋</span><small>Emplacement libre</small></div>`).join("")}</div><button id="fight" class="gold fight-button" ${team.length===0?"disabled":""}>LANCER LE COMBAT ↗</button></section></main>`;}
  function resolveBattle(){
    const enemyPower=68+wave*26;
    let friendly=team.reduce((s,c)=>s+c.hp+c.attack*5,0);
    let enemy=enemyPower*3.1;
    log=[];
    let round=1;
    while(friendly>0&&enemy>0&&round<=12){
      const dmg=team.reduce((s,c)=>s+c.attack*c.speed,0);
      enemy-=dmg;log.push("Tour "+round+" : ton équipe inflige "+dmg+" dégâts.");
      if(enemy<=0)break;
      friendly-=enemyPower;log.push("Les adversaires ripostent : "+enemyPower+" dégâts.");
      round++;
    }
    const won=enemy<=0;
    if(won){wins++;gold+=3;log.push("Victoire ! +3 or.");}
    else log.push("Défaite : l'équipe adverse prend le dessus.");
    battleWon=won;
  }
  let battleWon=false;
  function battle(){return `<main class="solo-content"><section class="solo-panel"><small>PHASE 2 · COMBAT AUTOMATIQUE</small><h2>${battleWon?"Victoire de ton équipe":"Combat en cours"}</h2><p>Les deux équipes s'affrontent automatiquement. Voici le déroulement simulé.</p><div class="battle-sides"><div><small>TON ÉQUIPE</small>${team.map(c=>`<b>${esc(c.name)}</b>`).join("")}</div><div><small>ÉQUIPE ADVERSE</small><b>Escouade de convergence</b><span>Menace niveau ${wave}</span></div></div><div class="combat-log">${log.map(x=>`<p>${esc(x)}</p>`).join("")}</div><button id="battle-next" class="gold fight-button">Voir le résultat</button></section></main>`;}
  function result(){if(phase==="complete")return `<main class="solo-content"><section class="solo-panel result-panel"><small>ÉPREUVE TERMINÉE</small><h2>Trois vagues traversées !</h2><p>Tu as remporté ${wins} victoire(s) avec ton équipe.</p><button id="restart" class="gold">Recommencer</button></section></main>`;return `<main class="solo-content"><section class="solo-panel result-panel"><small>RÉSULTAT · VAGUE ${wave}</small><h2>${battleWon?"Victoire !":"Défaite…"}</h2><p>${battleWon?"Ton équipe a remporté le combat. Tu gagnes 3 or.":"Cette équipe n'a pas réussi à vaincre la vague."}</p><button id="${battleWon?"continue":"restart"}" class="gold">${battleWon?(wave===3?"Terminer l'épreuve":"Vague suivante ↗"):"Recommencer l'épreuve"}</button></section></main>`;}
  render();
  return ()=>{};
}
