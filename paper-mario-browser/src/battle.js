import * as THREE from 'three';

export function createBattleSystem(renderer, hero, root) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d9c5a5');
  scene.fog = new THREE.Fog('#d9c5a5', 18, 34);

  const camera = new THREE.PerspectiveCamera(36, root.clientWidth / root.clientHeight, .1, 100);
  camera.position.set(0, 5.2, 13.5);
  camera.lookAt(0, 1.1, 0);

  scene.add(new THREE.HemisphereLight(0xfff2d8, 0x80634f, 2.2));
  const keyLight = new THREE.DirectionalLight(0xfff0d2, 2.5);
  keyLight.position.set(-4, 9, 7);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const standard = (color, roughness = 1) => new THREE.MeshStandardMaterial({ color, roughness });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(12, 48), standard('#c7a77e'));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.12;
  floor.receiveShadow = true;
  scene.add(floor);

  // A simple paper theatre stage, framed separately from the village.
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, .38, 48), standard('#d8b27e'));
  platform.position.y = .08;
  platform.receiveShadow = true;
  platform.castShadow = true;
  scene.add(platform);
  const stageFront = new THREE.Mesh(new THREE.BoxGeometry(10.8, .45, .35), standard('#a85e4a'));
  stageFront.position.set(0, -.18, 4.65);
  scene.add(stageFront);
  for (let i = 0; i < 7; i++) {
    const light = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe6a1' }));
    light.position.set(-4.2 + i * 1.4, .18, 4.84);
    scene.add(light);
  }

  const player = hero.clone(true);
  player.position.set(-2.2, .28, 1.5);
  player.scale.setScalar(1.08);
  player.rotation.y = -.12;
  scene.add(player);

  const enemies = [];
  function makeScribbler(x = 2.1) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(.58, 18, 14), standard('#e8a65e'));
    body.scale.set(1.05, .8, .65);
    body.position.y = .82;
    body.castShadow = true;
    group.add(body);
    const petalMaterial = standard('#fff0cf');
    for (let i = 0; i < 5; i++) {
      const petal = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 10), petalMaterial);
      const a = i * Math.PI * 2 / 5;
      petal.position.set(Math.cos(a) * .43, 1.02 + Math.sin(a) * .28, .04);
      petal.scale.set(.85, 1.15, .55);
      group.add(petal);
    }
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#49302b' });
    for (const ex of [-.18, .18]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 8), eyeMat);
      eye.position.set(ex, .91, .54);
      group.add(eye);
    }
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(.09, .018, 6, 12, Math.PI), eyeMat);
    mouth.position.set(0, .69, .56);
    mouth.rotation.z = Math.PI;
    group.add(mouth);
    group.position.set(x, .35, -.7);
    group.userData.hp = 4;
    group.userData.maxHp = 4;
    scene.add(group);
    enemies.push(group);
  }
  makeScribbler();

  const state = {
    active: false,
    busy: false,
    turn: 1,
    heroHp: 5,
    maxHeroHp: 5,
    partner: null,
    onFinish: null,
    timers: [],
  };

  const status = document.querySelector('#battle-status');
  const message = document.querySelector('#battle-message');
  const heroHealth = document.querySelector('#hero-hp');
  const enemyHealth = document.querySelector('#enemy-hp');
  const attackButton = document.querySelector('#attack');

  function updateHud() {
    heroHealth.textContent = `MARIO  ♥ ${state.heroHp}/${state.maxHeroHp}`;
    enemyHealth.textContent = enemies.map((enemy, i) =>
      enemy.userData.hp > 0 ? `GRIBOUILLEUR ${i + 1}  ♥ ${enemy.userData.hp}/${enemy.userData.maxHp}` : `ENNEMI ${i + 1}  · VAINCU`
    ).join('   ');
    attackButton.disabled = state.busy || !state.active;
    attackButton.textContent = state.busy ? 'En cours…' : '✦ Attaquer';
  }

  function say(text) {
    message.textContent = text;
  }

  function aliveEnemies() {
    return enemies.filter(enemy => enemy.userData.hp > 0);
  }

  function finish(victory) {
    state.active = false;
    state.busy = false;
    state.timers.forEach(clearTimeout);
    state.timers.length = 0;
    status.textContent = victory ? 'VICTOIRE' : 'DÉFAITE';
    updateHud();
    const callback = state.onFinish;
    state.onFinish = null;
    if (callback) {
      const timer = setTimeout(() => callback(victory, state.heroHp), 850);
      state.timers.push(timer);
    }
  }

  function schedule(fn, delay) {
    const timer = setTimeout(() => {
      state.timers = state.timers.filter(item => item !== timer);
      if (state.active) fn();
    }, delay);
    state.timers.push(timer);
  }

  function enemyPhase() {
    if (!state.active) return;
    if (aliveEnemies().length === 0) {
      say('Tous les ennemis sont vaincus !');
      finish(true);
      return;
    }
    status.textContent = 'TOUR DES ENNEMIS';
    state.busy = true;
    updateHud();
    const attackers = aliveEnemies();
    let index = 0;
    const nextAttack = () => {
      if (!state.active) return;
      if (index >= attackers.length) {
        state.turn++;
        state.busy = false;
        status.textContent = `À TON TOUR · TOUR ${state.turn}`;
        say('À toi de jouer ! Choisis ton attaque.');
        updateHud();
        return;
      }
      const attacker = attackers[index++];
      if (attacker.userData.hp <= 0) { nextAttack(); return; }
      say('Le Gribouilleur prépare son attaque…');
      attacker.position.x += .35;
      schedule(() => {
        attacker.position.x -= .35;
        state.heroHp = Math.max(0, state.heroHp - 1);
        say('Le Gribouilleur attaque ! Mario perd 1 PV.');
        updateHud();
        if (state.heroHp <= 0) {
          schedule(() => finish(false), 500);
        } else {
          schedule(nextAttack, 450);
        }
      }, 420);
    };
    nextAttack();
  }

  function playerAction() {
    if (!state.active || state.busy) return;
    const target = aliveEnemies()[0];
    if (!target) { finish(true); return; }
    state.busy = true;
    status.textContent = 'TOUR DE MARIO';
    updateHud();
    say('Mario attaque le Gribouilleur !');
    target.position.x += .25;
    schedule(() => {
      target.position.x -= .25;
      target.userData.hp = Math.max(0, target.userData.hp - 2);
      if (target.userData.hp <= 0) target.visible = false;
      updateHud();
      if (target.userData.hp <= 0) {
        say('Le Gribouilleur s’efface dans un nuage de papier !');
      } else {
        say('Belle attaque ! Le Gribouilleur vacille.');
      }
      schedule(() => {
        if (aliveEnemies().length === 0) {
          say('Tous les ennemis sont vaincus !');
          finish(true);
          return;
        }
        // Partner action slot: it is skipped cleanly until a companion is recruited.
        if (state.partner && state.partner.hp > 0) {
          say(`${state.partner.name} passe à l’attaque !`);
          const nextTarget = aliveEnemies()[0];
          if (nextTarget) {
            nextTarget.userData.hp = Math.max(0, nextTarget.userData.hp - (state.partner.damage || 1));
            if (nextTarget.userData.hp <= 0) nextTarget.visible = false;
            updateHud();
          }
          schedule(enemyPhase, 550);
        } else {
          enemyPhase();
        }
      }, 550);
    }, 420);
  }

  function start({ onFinish, heroHp = 5, partner = null } = {}) {
    state.timers.forEach(clearTimeout);
    state.timers.length = 0;
    state.active = true;
    state.busy = true;
    state.turn = 1;
    state.heroHp = heroHp;
    state.maxHeroHp = 5;
    state.partner = partner;
    state.onFinish = onFinish;
    for (const enemy of enemies) {
      enemy.userData.hp = enemy.userData.maxHp;
      enemy.visible = true;
      enemy.position.x = 2.1;
    }
    status.textContent = 'DÉBUT DU COMBAT';
    say('Un Gribouilleur bloque le chemin !');
    updateHud();
    schedule(() => {
      state.busy = false;
      status.textContent = 'À TON TOUR · TOUR 1';
      say('Mario et son partenaire commencent !');
      updateHud();
    }, 700);
  }

  function resize(width, height) {
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function render() {
    renderer.render(scene, camera);
  }

  return { start, playerAction, resize, render, get active() { return state.active; } };
}
