'use strict';
/* =========================================================
   VETERINARIO MÍTICO · lore y pueblo vivo
   Inquietud del pueblo, charlas, casas visitables, carro al valle,
   sello del camino sur, el Ángel Creador ("ÉL"), ambiente sonoro.
   Se carga después de game.js y se engancha a sus funciones.
   ========================================================= */
let driving = false, carEnterAt = 0;
let inHouse = null, houseReturn = null;
let carBeast = null, lastCreation = null, chatterQueue = [], ambientChatT = 40, expelCd = 0, fadeEl = null;
const car = { x: 56, z: 27, yaw: 0, speed: 0 };

/* ---------------- datos de lore (charlas) ---------------- */
const CREA_LINES = [
  '¿Has visto lo que salió de tu clínica? Un {c}. Eso no es natural.',
  'Mi primo dice que el {c} tiene ojos donde no debería tenerlos.',
  'Cuando nació tu {c}, el resplandor de la cueva del sur se puso más fuerte. Lo vi desde el mirador.',
  'A mí el {c} me pareció hasta mono. No se lo digas a nadie.',
  'Las campanas sonaron solas cuando nació el {c}. Lo juro por mi abuela.',
  '¿Un {c}? En mis tiempos las bestias nacían del valle, no de un sótano.',
];
const PAIR_CREA = [
  ['¿Te has enterado? Otra criatura nueva en la clínica.', 'Sí... y anoche la cueva del valle brillaba como una vela gigante.'],
  ['El veterinario hace cosas raras allí abajo.', 'Mientras me cure al grifo, que haga lo que quiera.'],
  ['Mi abuela decía que en la cueva vive algo con muchos ojos.', '¿Muchos cuántos?', 'Muchos. Y todos miran hacia aquí.'],
  ['Dicen que lo de la cueva cuenta cada bestia nueva que nace.', '¿Y qué hace cuando pierde la cuenta?', 'Nadie que lo haya visto lo cuenta.'],
  ['He visto al {c} por la ventana de la clínica.', '¿Y cómo era?', 'Como si dos animales discutieran dentro de uno.'],
];
const PAIR_NORMAL = [
  ['¿Has probado las manzanas del puesto?', 'Saben a miel. Este año ha llovido bien.'],
  ['Mi kraken se ha vuelto a escapar a la fuente.', 'Déjalo, la fuente es suya desde hace años.'],
  ['Mañana sopla viento de la cumbre.', 'Entonces cerraré los postigos y haré sopa de castañas.'],
  ['El herrero dice que el grifo del tejado le roba los clavos.', 'Para el nido, seguro. Son muy apañados.'],
  ['¿Vas a la feria del valle?', 'Si el molino no se para, allí estaré.'],
];
const FLEE_LINES = ['¡Aléjate, brujo!', 'No me mires, que me conviertes en algo.', '¡Ni un paso más!', 'Mi madre me dijo que no hablara contigo.'];
const STARE_LINES = ['...', '¿Qué traerás hoy de ese sótano?', 'Hmm.', 'Huele a azufre.'];
const ANGEL_LORE = [
  'DEL CÍRCULO NACEN TODAS. CADA VEZ QUE UNA MUERE EN TU MESA, VUELVE A MÍ.',
  'CADA BESTIA QUE INVENTAS ME ROBA UNA LETRA DEL NOMBRE DEL MUNDO.',
  'ANTES DE TU PUEBLO, ANTES DE LA MONTAÑA, YA GIRABAN MIS RUEDAS.',
  'NO SOY TU ENEMIGO. SOY EL QUE COSE. TÚ ERES EL QUE DESCOSE.',
];

/* ---------------- estado de lore en la partida ---------------- */
function ensureLore() {
  if (S.stress == null) S.stress = 0;
  if (!Array.isArray(S.clues)) S.clues = [];
  S.houseSecrets = S.houseSecrets || {}; S.freedCages = S.freedCages || {};
  if (S.created == null) S.created = 0;
  if (S.angelGateOpen == null) S.angelGateOpen = false;
  S.angel = S.angel || { met: 0, forgivenDay: 0, gifts: 0 };
  if (!Array.isArray(S.released)) S.released = [];
  S.car = S.car || { x: 56, z: 27, yaw: 0 };
}
function stressTier() { const s = S.stress || 0; return s < 25 ? 0 : s < 50 ? 1 : s < 75 ? 2 : 3; }
const TIER_INFO = [['😌', 'Tranquilo'], ['🤨', 'Inquieto'], ['😰', 'Asustado'], ['😱', 'Pánico']];
function addStress(v) { S.stress = clamp((S.stress || 0) + v, 0, 100); updStressHud(); }
function updStressHud() {
  const el = $('#hStress'); if (!el) return;
  const [e, n] = TIER_INFO[stressTier()];
  el.textContent = `${e} ${n}`;
  const box = $('#hStressBox'); if (box) box.title = `Inquietud del pueblo: ${Math.round(S.stress)}/100. Sube al crear criaturas y baja con los días, liberando bestias enjauladas o con algunos encargos del pregonero.`;
}
function addClue(text) { ensureLore(); if (!S.clues.includes(text)) { S.clues.push(text); toast('📜 Nueva pista apuntada en el Libro.', 'good'); } }

/* ---------------- bocadillo de diálogo ---------------- */
let talkT = 0;
function say(who, text, life) {
  let el = $('#talk');
  if (!el) { el = document.createElement('div'); el.id = 'talk'; document.body.appendChild(el); }
  el.innerHTML = `<b>${who}</b><span>${text}</span>`; el.classList.add('on');
  talkT = life || Math.max(3.5, text.length * .065);
}
function updTalk(dt) { if (talkT > 0) { talkT -= dt; if (talkT <= 0) { const el = $('#talk'); if (el) el.classList.remove('on'); } } }
function fade(cb) {
  if (!fadeEl) { fadeEl = document.createElement('div'); fadeEl.id = 'fade'; document.body.appendChild(fadeEl); }
  fadeEl.classList.add('on');
  setTimeout(() => { cb && cb(); setTimeout(() => fadeEl.classList.remove('on'), 120); }, 380);
}
function flashWhite() {
  const f = document.createElement('div'); f.className = 'flash'; document.body.appendChild(f);
  setTimeout(() => f.remove(), 1300);
}

/* ---------------- hablar con aldeanos ---------------- */
function faceTo(obj, x, z) { obj.rotation.y = Math.atan2(x - obj.position.x, z - obj.position.z); }
function petChisme(sp) {
  const n = sp ? ESPECIES[sp].n.toLowerCase() : '';
  const match = PET_CHISMES.filter(l => n && l.toLowerCase().includes(n.slice(0, 5)));
  return pick(match.length ? match : PET_CHISMES);
}
function talkVillager(w) {
  ensureLore();
  const tier = stressTier();
  faceTo(w.p, player.x, player.z); w.wait = 4.5;
  if (tier >= 3 && Math.random() < .65) { say(`${w.name} · ${w.job}`, pick(FLEE_LINES)); w.flee = 3; SFX.angry(); return; }
  const r = Math.random();
  const nextClue = ANGEL_PISTAS.find(c => !S.clues.includes(c));
  let line;
  if (lastCreation && T - lastCreation.t < 240 && r < .4) line = pick(CREA_LINES).replace('{c}', lastCreation.name);
  else if (nextClue && r < .62) { line = nextClue; addClue(nextClue); }
  else if (tier >= 1 && r < .78) line = pick(STRESS_LINES[tier === 1 ? 'low' : tier === 2 ? 'mid' : 'high']);
  else if (w.petSp && r < .92) { line = petChisme(w.petSp); SFX.creature(w.petSp, 'happy'); }
  else line = pick(CHARLA_NORMAL);
  say(`${w.name} · ${w.job}`, line);
}

/* ---------------- charlas entre aldeanos y reacciones ---------------- */
function scheduleChatter(n, aboutCreation) {
  for (let i = 0; i < n; i++) chatterQueue.push({ t: T + rnd(6, 70) + i * 8, crea: aboutCreation && Math.random() < .7 });
}
function townActive() { return mode === 'play' && inHouse == null && player.z > -31 && player.z < 40; }
function runChatter(ev) {
  if (!walkers.length) return;
  if (townActive() && Math.random() < .45) {
    // un aldeano se acerca a hablar contigo
    const near = walkers.filter(w => !w.flee && w.p.position.distanceTo(new THREE.Vector3(player.x, 0, player.z)) < 30);
    if (near.length) { const w = pick(near); w.approach = { crea: ev.crea, t: 18 }; return; }
  }
  // dos aldeanos cercanos conversan entre ellos
  let best = null, bd = 1e9;
  for (let i = 0; i < walkers.length; i++) for (let j = i + 1; j < walkers.length; j++) {
    const d = walkers[i].p.position.distanceTo(walkers[j].p.position);
    if (d < bd && !walkers[i].flee && !walkers[j].flee) { bd = d; best = [walkers[i], walkers[j]]; }
  }
  if (!best || bd > 40) return;
  const [a, b] = best;
  const pool = ev.crea ? PAIR_CREA : PAIR_NORMAL;
  const lines = pick(pool).map(l => l.replace('{c}', lastCreation ? lastCreation.name : 'bicho'));
  const mid = a.p.position.clone().add(b.p.position).multiplyScalar(.5);
  a.chatGo = { to: mid.clone().add(new THREE.Vector3(-.8, 0, 0)), other: b, lines, start: true };
  b.chatGo = { to: mid.clone().add(new THREE.Vector3(.8, 0, 0)), other: a, lines, start: false };
}
function updVillagers(dt) {
  const pp = new THREE.Vector3(player.x, 0, player.z), tier = stressTier();
  for (const w of walkers) {
    const pos = w.p.position, dP = pos.distanceTo(pp);
    if (w.flee > 0) {
      w.flee -= dt; w.wait = .15;
      const away = pos.clone().sub(pp); away.y = 0; away.normalize();
      const nx = pos.x + away.x * 3.2 * dt, nz = pos.z + away.z * 3.2 * dt;
      if (Math.abs(nx) < 79 && nz > -2.8 && nz < 31) { pos.x = nx; pos.z = nz; }
      w.p.rotation.y = Math.atan2(away.x, away.z); animPerson(w.p, T, true, dt);
      continue;
    }
    if (w.approach) {
      w.approach.t -= dt; w.wait = .15;
      if (!townActive() || w.approach.t <= 0) { w.approach = null; continue; }
      if (dP > 2.2) { const d = pp.clone().sub(pos); d.y = 0; d.normalize(); pos.addScaledVector(d, 1.9 * dt); w.p.rotation.y = Math.atan2(d.x, d.z); animPerson(w.p, T, true, dt); }
      else {
        faceTo(w.p, player.x, player.z);
        const line = w.approach.crea && lastCreation ? pick(CREA_LINES).replace('{c}', lastCreation.name) : (tier >= 1 ? pick(STRESS_LINES[tier === 1 ? 'low' : tier === 2 ? 'mid' : 'high']) : pick(CHARLA_NORMAL));
        say(`${w.name} · ${w.job}`, line); w.approach = null; w.wait = 3;
      }
      continue;
    }
    if (w.chatGo) {
      const cg = w.chatGo; w.wait = .2;
      const d = cg.to.clone().sub(pos); d.y = 0;
      if (d.length() > .25) { pos.addScaledVector(d.normalize(), 1.6 * dt); w.p.rotation.y = Math.atan2(d.x, d.z); animPerson(w.p, T, true, dt); continue; }
      faceTo(w.p, cg.other.p.position.x, cg.other.p.position.z);
      if (cg.start && !cg.other.chatGo) { w.chatGo = null; continue; }
      if (cg.start && cg.other.chatGo && cg.other.p.position.distanceTo(cg.other.chatGo.to) < .4 && !cg.talking) {
        cg.talking = true; w.wait = cg.lines.length * 2.6 + 1; cg.other.wait = w.wait;
        cg.lines.forEach((l, k) => later(() => {
          const sp = k % 2 === 0 ? w : cg.other;
          floatText(sp.p.position.clone().add(new THREE.Vector3(0, 2.6, 0)), l, '#fff', 2.8);
          if (sp.p.position.distanceTo(new THREE.Vector3(player.x, 0, player.z)) < 12) say(sp.name, l, 2.6);
        }, k * 2600));
        later(() => { w.chatGo = null; if (cg.other) cg.other.chatGo = null; }, cg.lines.length * 2600 + 800);
      }
      continue;
    }
    // reacciones a la inquietud: miran fijamente o huyen
    if (!townActive()) continue;
    if (tier >= 3 && dP < 4 && Math.random() < dt * 2) { w.flee = 2.5; floatText(pos.clone().add(new THREE.Vector3(0, 2.5, 0)), pick(FLEE_LINES), '#ffb0a0'); }
    else if (tier >= 1 && dP < 6) {
      if (!w.stared) { w.stared = true; w.wait = Math.max(w.wait, 2); faceTo(w.p, player.x, player.z); if (Math.random() < .5) floatText(pos.clone().add(new THREE.Vector3(0, 2.5, 0)), pick(STARE_LINES), '#ddd'); }
      else if (w.wait > 0) faceTo(w.p, player.x, player.z);
    } else if (dP > 10) w.stared = false;
  }
  // cola de charlas programadas
  for (let i = chatterQueue.length - 1; i >= 0; i--) if (T >= chatterQueue[i].t) { runChatter(chatterQueue[i]); chatterQueue.splice(i, 1); }
  ambientChatT -= dt;
  if (ambientChatT <= 0) { ambientChatT = rnd(45, 90); runChatter({ crea: stressTier() >= 2 && Math.random() < .5 }); }
}

/* ---------------- criaturas creadas: reacciones ---------------- */
function onCreatureCreated(c) {
  ensureLore();
  S.created++;
  addStress(c.bred ? 8 : 10);
  lastCreation = { name: c.name, t: T };
  scheduleChatter(rint(2, 3), true);
  later(() => toast(`🗣️ En el pueblo ya se habla de tu ${c.name}...`), 4000);
  if (S.created === 1) later(() => toast('Notas un escalofrío. Algo, en algún lugar del valle, ha abierto un ojo.', 'bad'), 9000);
  if (stressTier() >= 2) later(() => toast(`😰 El pueblo está ${TIER_INFO[stressTier()][1].toLowerCase()}: vendrán menos citas y esperarán menos.`, 'bad'), 6000);
}
const _hatch = hatch;
hatch = function (slot, auto) {
  const e = S.eggs.find(x => x.slot === slot);
  const res = e && e.res, n0 = S.creations.length;
  _hatch(slot, auto);
  if (S.creations.length > n0 && res) {
    const c = S.creations[S.creations.length - 1];
    c.bred = !!res.bred; c.lin = res.kind === 'pura' ? [res.sp] : [res.sp, res.sp2];
    onCreatureCreated(c);
  }
};
const _release = releaseCreation;
releaseCreation = function (id, after) {
  ensureLore();
  const c = S.creations.find(x => x.id == id);
  if (c) { S.released.push(c); if (S.released.length > 16) S.released.shift(); spawnReleased(c, true); addStress(3); }
  _release(id, after);
};
const _sell = sellCreation;
sellCreation = function (id, after) { ensureLore(); if (S.creations.some(x => x.id == id)) addStress(-2); _sell(id, after); };
const _newDay = newDay;
newDay = function () { ensureLore(); addStress(-4); _newDay(); };
const _todayTarget = todayTarget;
todayTarget = function () { const t = _todayTarget(); if (t >= 999) return t; const k = stressTier(); return Math.max(2, t - (k >= 2 ? 1 : 0) - (k >= 3 ? 1 : 0)); };
const _patienceMax = patienceMax;
patienceMax = function () { return _patienceMax() * (stressTier() >= 2 ? .85 : 1); };

// criaturas soltadas o liberadas que pasean por el valle o el pueblo
const releasedCritters = [];
function spawnReleased(c, announce, near) {
  if (!townDyn) return;
  const m = makePetMesh(c); m.scale.setScalar(1.2);
  const cx = near ? near.x : rnd(-90, -40), cz = near ? near.z : rnd(92, 120);
  m.position.set(cx, groundY(cx, cz), cz); townDyn.add(m);
  const cr = { m, kind: 'wander', cx, cz, r: near ? 4 : 9, t: 0, tgt: m.position.clone() };
  critters.push(cr); releasedCritters.push(cr);
  if (announce) burst(m.position.clone().add(new THREE.Vector3(0, 1, 0)), [0x8fe07a, 0xffffff], 12);
}

/* ---------------- casas visitables ---------------- */
function enterHouse(idx) {
  ensureLore();
  const h = HOUSES[idx]; if (!h) return;
  SFX.door();
  fade(() => {
    houseReturn = { x: h.door.x, z: h.door.z + h.face * .4, yaw: h.face > 0 ? Math.PI : 0 };
    buildHouseInterior(idx); inHouse = idx;
    teleport(0, -300 + 3.5 - 1.3, 0); player.y = 0;
    say(`Casa de ${h.ownerName}`, pick(['Huele a pan y a leña.', 'No hay nadie. Mejor no tocar mucho... o sí.', 'Las tablas crujen bajo tus botas.', 'Hay un gato que te mira desde una viga.']), 3);
  });
}
function exitHouse() {
  SFX.door();
  fade(() => {
    clearHouseInterior(); inHouse = null;
    if (houseReturn) teleport(houseReturn.x, houseReturn.z, houseReturn.yaw);
  });
}
function inspectHouseSecret(idx) {
  ensureLore();
  const h = HOUSES[idx], s = h.secret;
  if (S.houseSecrets[idx]) { say(s.title, s.text); return; }
  S.houseSecrets[idx] = true;
  let extra = '';
  if (s.reward === 'clue') { addClue(s.text.replace(/[«»]/g, '')); extra = 'Lo apuntas en el Libro, pestaña Pistas.'; }
  if (s.reward === 'money') { S.money += s.amount; extra = `+${s.amount} 💰`; SFX.coin(); }
  if (s.reward === 'sample') { const sp = pick(SP_IDS), v = pick(['dorado', 'onix', 'albino']); const k = sp + '|' + v; S.samples[k] = (S.samples[k] || 0) + 1; extra = `🧬 Muestra de ADN: ${ESPECIES[sp].n} ${VAR[v].n}.`; }
  openModal(`<h2>🔎 ${s.title}</h2><p class="lorep">${s.text}</p><p><b>${extra}</b></p>`);
}
function freeHouseCreature(idx) {
  ensureLore();
  const h = HOUSES[idx]; if (!h || S.freedCages[idx]) return;
  S.freedCages[idx] = true;
  SFX.creature(h.cageSp, 'happy'); SFX.heal();
  buildHouseInterior(idx);
  addStress(-6); S.pop = clamp(S.pop + 2, 0, 100);
  spawnReleased({ sp: h.cageSp, color: colorOf(h.cageSp, 'comun') }, true, { x: h.door.x, z: h.door.z + h.face * 2 });
  toast(`🔓 Has liberado al ${ESPECIES[h.cageSp].n.toLowerCase()} de ${h.ownerName}. Ahora corretea junto a su puerta (+2 ⭐, el pueblo se calma un poco).`, 'good');
}

/* ---------------- carro al valle ---------------- */
function setupCar() {
  ensureLore();
  if (!carMesh) return;
  carMesh.rotation.order = 'YXZ';
  car.x = S.car.x; car.z = S.car.z; car.yaw = S.car.yaw; car.speed = 0;
  if (!carBeast) {
    carBeast = makePetMesh({ sp: 'unicornio', color: 0xf4efe6 }); carBeast.scale.setScalar(1.5); carBeast.position.set(0, 0, 3.4); carMesh.add(carBeast);
    bx(carMesh, .08, .08, 2.4, 0x6b4428, -.55, .75, 2.6); bx(carMesh, .08, .08, 2.4, 0x6b4428, .55, .75, 2.6);
  }
  placeCar();
}
function placeCar() {
  if (!carMesh) return;
  const gy = groundY(car.x, car.z);
  carMesh.position.set(car.x, gy, car.z); carMesh.rotation.y = car.yaw;
  const fx = Math.sin(car.yaw) * 1.8, fz = Math.cos(car.yaw) * 1.8;
  carMesh.rotation.x = -Math.atan2(groundY(car.x + fx, car.z + fz) - groundY(car.x - fx, car.z - fz), 3.6);
}
function enterCar() {
  if (driving) return;
  driving = true; car.speed = 0; carEnterAt = performance.now();
  player.yaw = car.yaw + Math.PI; player.pitch = -.08;
  SFX.creature('unicornio', 'happy');
  say('Carro', 'W/S para avanzar o frenar, A/D para girar, Shift para galopar. E para bajarte.', 5);
}
function exitCar() {
  driving = false; car.speed = 0;
  const rx = Math.cos(car.yaw) * 2.2, rz = -Math.sin(car.yaw) * 2.2;
  player.x = car.x + rx; player.z = car.z + rz; player.yaw = car.yaw + Math.PI;
  S.car = { x: car.x, z: car.z, yaw: car.yaw };
}
let hoofT = 0;
function driveCar(dt) {
  const acc = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const steer = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
  const maxV = keys.ShiftLeft || keys.ShiftRight ? 15 : 10;
  if (!ui) car.speed += acc * 8 * dt;
  car.speed *= 1 - dt * (acc ? .4 : 1.6);
  car.speed = clamp(car.speed, -4, maxV);
  const turn = (ui ? 0 : steer) * dt * 1.5 * clamp(Math.abs(car.speed) / 3, 0, 1) * (car.speed >= 0 ? 1 : -1);
  car.yaw += turn; player.yaw += turn;
  const nx = car.x + Math.sin(car.yaw) * car.speed * dt, nz = car.z + Math.cos(car.yaw) * car.speed * dt;
  if (!walkBlocked(nx, nz, car.x, car.z)) { car.x = nx; car.z = nz; } else car.speed *= -.25;
  const p = { x: car.x, z: car.z }; collide(p, 1.3);
  if (!walkBlocked(p.x, p.z, car.x, car.z)) { car.x = p.x; car.z = p.z; }
  placeCar();
  if (carBeast) { carBeast.userData.flying = false; carBeast.position.y = Math.abs(Math.sin(T * 9)) * .12 * clamp(Math.abs(car.speed) / 6, 0, 1); }
  hoofT -= dt * Math.abs(car.speed);
  if (hoofT <= 0 && Math.abs(car.speed) > .5) { hoofT = 2.4; beep(rnd(180, 230), .05, 'triangle', .03); beep(rnd(150, 190), .05, 'triangle', .025, null, .09); }
  player.x = car.x; player.z = car.z;
  const gy = groundY(car.x, car.z); player.y = gy;
  camera.position.set(car.x - Math.sin(car.yaw) * .4, gy + 2.3, car.z - Math.cos(car.yaw) * .4);
  camera.rotation.set(player.pitch, player.yaw, 0);
  S.car = { x: car.x, z: car.z, yaw: car.yaw };
}

/* ---------------- movimiento con terreno y pendientes ---------------- */
function groundY(x, z) {
  if (z < -200) return 0;
  if (Math.abs(x) <= 82 && z >= -31 && z <= SHELF_S) return 0;
  return meshH(x, z); // F3: pisar la malla que se ve, no la función suave
}
function walkBlocked(nx, nz, ox, oz) {
  if (oz < -200) return false;                                   // interiores aislados (casas, sótano)
  if (Math.abs(nx) > 134 || nz < -30.5 || nz > 216) return true;    // límites del mundo
  const crossing = (oz <= SHELF_S) !== (nz <= SHELF_S);
  if (crossing && Math.abs(nx - PASS_X) > 5.5) return true;       // al valle solo por el paso
  const shelf = (x, z) => Math.abs(x) <= 82 && z >= -31 && z <= SHELF_S;
  if (shelf(nx, nz) && shelf(ox, oz)) return false;
  const d = Math.hypot(nx - ox, nz - oz); if (d < 1e-4) return false;
  const up = (groundY(nx, nz) - groundY(ox, oz)) / d;
  return up > .85;                                                 // colinas: bajar siempre, subir solo si no es muy empinado
}
movePlayer = function (dt) {
  ensureLore();
  if (driving) { driveCar(dt); return; }
  const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  const moving = (f || r) && !ui && (locked() || DEBUG);
  const ox = player.x, oz = player.z;
  if (moving) {
    const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
    let dx = -sy * f + cy * r, dz = -cy * f - sy * r; const l = Math.hypot(dx, dz); dx /= l; dz /= l;
    const sp = (keys.ShiftLeft || keys.ShiftRight ? 5.6 : 3.3) * (player.boost > 0 ? 1.35 : 1);
    const nx = ox + dx * sp * dt, nz = oz + dz * sp * dt;
    if (!walkBlocked(nx, nz, ox, oz)) { player.x = nx; player.z = nz; }
    else if (!walkBlocked(nx, oz, ox, oz)) player.x = nx;
    else if (!walkBlocked(ox, nz, ox, oz)) player.z = nz;
    player.bob += dt * sp * 2.2;
    player.stepT -= dt * sp; if (player.stepT <= 0) { player.stepT = 2.1; SFX.step(); }
  }
  updateCircleColliders();
  const bx0 = player.x, bz0 = player.z;
  collide(player, .35);
  if (walkBlocked(player.x, player.z, bx0, bz0)) { player.x = bx0; player.z = bz0; }
  player.boost = Math.max(0, player.boost - dt);
  const gy = groundY(player.x, player.z);
  player.y = player.y == null ? gy : lerp(player.y, gy, Math.min(1, dt * 14));
  const bob = CFG.bob && moving ? Math.sin(player.bob) * .045 : 0;
  camera.position.set(player.x, player.y + 1.65 + bob, player.z);
  camera.rotation.set(player.pitch, player.yaw, 0);
};
const _teleport = teleport;
teleport = function (x, z, yaw = 0) { _teleport(x, z, yaw); player.y = groundY(x, z); if (driving) driving = false; };
addEventListener('keydown', e => {
  if (mode !== 'play' || ui) return;
  if (e.code === 'KeyE' && driving && performance.now() - carEnterAt > 450) { setTimeout(exitCar, 0); }
});

/* ---------------- entorno para música ---------------- */
const _currentEnv = currentEnv;
currentEnv = function () {
  if (mode !== 'play') return 'menu';
  if (inHouse != null) return 'house';
  if (player.z > SHELF_S + 2) return Math.hypot(player.x, player.z - 202) < 32 ? 'angel' : 'valley';
  return _currentEnv();
};
// música cozy de día; de noche y en la sala perturbante, solo ambiente (nada de melodía cálida)
const _updMusic = updMusic;
const AMB = { t: 0, cr: 0, wind: 0, owl: 9, bell: 5, beat: 0, drone: 0, eerie: 3, bird: 4, crit: 6, fire: 0 };
updMusic = function (dt, env, hour) {
  if (!AC || AC.state !== 'running' || MASTER_VOL <= 0) return;
  const night = hour < 6.5 || hour >= 20.5;
  if (env === 'lab') { ambLab(dt); return; }
  if (night && env !== 'menu' && env !== 'angel') { ambNight(dt, env); return; }
  _updMusic(dt, env, hour);
  if (env === 'town' || env === 'valley') ambBirds(dt);
};
function ambNight(dt, env) {
  const mv = MUSIC_VOL;
  AMB.cr -= dt; AMB.wind -= dt; AMB.owl -= dt; AMB.bell -= dt; AMB.fire -= dt;
  if (env === 'house') { if (AMB.fire <= 0) { AMB.fire = rnd(.08, .35); noiseBurst(rnd(.03, .08), .02 * mv, rnd(1200, 3000)); } return; }
  if (AMB.cr <= 0) { AMB.cr = rnd(.25, .7); const f = rnd(4200, 4900); for (let i = 0; i < 3; i++) beep(f, .025, 'sine', .009 * mv * 2, null, i * .06); }
  if (AMB.wind <= 0) { AMB.wind = rnd(1.2, 2.2); noiseBurst(2.2, .006 * mv * 2, rnd(300, 520)); }
  if (AMB.owl <= 0) { AMB.owl = rnd(10, 22); beep(410, .35, 'sine', .02 * mv * 2, 380); beep(400, .5, 'sine', .018 * mv * 2, 360, .5); }
  if (AMB.bell <= 0) { AMB.bell = rnd(6, 11); musicNote(pick([392, 440, 523.3, 587.3, 659.3]) * .5, 3.5, 'sine', .016); }
}
function ambLab(dt) {
  AMB.drone -= dt; AMB.beat -= dt; AMB.eerie -= dt; AMB.cr -= dt;
  if (AMB.drone <= 0) { AMB.drone = 2.2; musicNote(55, 2.6, 'sawtooth', .022); musicNote(58.27, 2.6, 'sawtooth', .016); musicNote(82.4, 2.6, 'sine', .012); }
  if (AMB.beat <= 0) { AMB.beat = 1.15; beep(62, .12, 'sine', .05 * MUSIC_VOL * 2); beep(55, .1, 'sine', .04 * MUSIC_VOL * 2, null, .2); }
  if (AMB.eerie <= 0) { AMB.eerie = rnd(3.5, 7); const b = pick([311.1, 370, 415.3, 466.2]); musicNote(b, 2.2, 'sine', .014); musicNote(b * 1.414, 2.2, 'sine', .009); }
  if (AMB.cr <= 0) { AMB.cr = rnd(.6, 1.6); beep(rnd(300, 600), .06, 'sine', .012, rnd(700, 1000)); }
}
function ambBirds(dt) {
  AMB.bird -= dt;
  if (AMB.bird <= 0) { AMB.bird = rnd(3, 9); const f = rnd(2400, 3400); const n = rint(2, 4); for (let i = 0; i < n; i++) beep(f * rnd(.9, 1.15), .07, 'sine', .012 * MUSIC_VOL * 2, f * 1.3, i * .11); }
}
// sonidos de criaturas cercanas
const _makePetMesh = makePetMesh;
makePetMesh = function (c) { const m = _makePetMesh(c); m.userData.sp = c.sp; return m; };
function ambCreatures(dt) {
  AMB.crit -= dt; if (AMB.crit > 0) return; AMB.crit = rnd(4, 9);
  const pos = camera.position; let best = null, bd = 22;
  const consider = m => { if (!m || !m.userData.sp) return; const p = m.getWorldPosition(new THREE.Vector3()); const d = p.distanceTo(pos); if (d < bd) { bd = d; best = m; } };
  critters.forEach(c => consider(c.m)); flyers.forEach(f => consider(f.m)); angelCritters.forEach(c => consider(c.m));
  patients.forEach(p => consider(p.mesh)); walkers.forEach(w => consider(w.p.userData.pet));
  if (inHouse != null && houseCagePet) consider(houseCagePet);
  if (best) { const k = 1 - bd / 22; if (k > .1) SFX.creature(best.userData.sp, best.userData.sick ? 'sick' : 'ambient'); }
}

/* ---------------- valle: estela, sello y el Ángel ---------------- */
function readValleyStele() {
  const t = 'Grabado en la piedra, a medio borrar: «Cuatro caminos parten del corazón del valle. Tres llevan a donde van los hombres. El cuarto lleva a donde van las bestias antes de nacer. Lo guarda un sello que solo se abre ante un fénix que no nació del círculo, dorado como el primer fuego.»';
  addClue('Estela de las ruinas: la cueva del sur solo se abre ante un fénix dorado (o arcoíris) que no nació del valle, sino de un criadero.');
  openModal(`<h2>🪨 Estela rúnica</h2><p class="lorep">${t}</p>`);
}
function isGoldOrRainbow(col) {
  if (col === 'rainbow') return true;
  const a = new THREE.Color(col), b = new THREE.Color(0xf2c230);
  return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < .38;
}
function gateQualifies(c) { const lin = c.lin || c.species || [c.sp]; return !!c.bred && lin.includes('fenix') && isGoldOrRainbow(c.color); }
function openGateModal() {
  ensureLore();
  const ok = S.creations.filter(gateQualifies);
  const bred = S.creations.filter(c => c.bred);
  openModal(`<h2>🔱 Sello de luz</h2>
    <p class="lorep">Un muro de luz dorada tapa la boca de la cueva. Detrás solo se ve un resplandor amarillo, como si respirara. Las runas laten como un corazón. Al acercar la mano, oyes una voz que no viene de ningún sitio:</p>
    <p class="lorep"><b>«SOLO PASA QUIEN TRAE UN FÉNIX QUE YO NO TEJÍ. DORADO COMO EL PRIMER FUEGO. NACIDO DE DOS, NO DEL CÍRCULO.»</b></p>
    <p>Necesitas una <b>cría de Fénix nacida en el Criadero</b> de color <b>dorado o arcoíris</b>. Pista: fusiona muestras de fénix para conseguir fénix dorados y crúzalos.</p>
    ${ok.length ? `<div class="row">${ok.map(c => `<button data-gate="${c.id}">Presentar a ${c.pet} (${c.name})</button>`).join('')}</div>`
      : `<p class="small">Tus crías del Criadero: ${bred.length ? bred.map(c => c.pet + ' (' + c.name + ')').join(', ') : 'ninguna todavía'}.</p>`}`);
  $('#mbox').querySelectorAll('[data-gate]').forEach(b => b.onclick = () => {
    const c = S.creations.find(x => x.id == b.dataset.gate);
    S.angelGateOpen = true; refreshAngelGate(); closeModal(true);
    SFX.zap(); SFX.creature('fenix', 'happy'); flashWhite();
    burst(new THREE.Vector3(0, VALLEY_Y + 2, 156), [0xffd23a, 0xffffff, 0xff8a1a], 60, { e: 1 });
    toast(`🔥 ${c.pet} abre las alas y el sello se deshace en chispas. La cueva está abierta.`, 'good');
    addClue('Abriste el sello de la cueva con un fénix del criadero. Dentro hay algo que te esperaba.');
  });
}
function angelSpeechIntro() {
  const n = S.created, k = stressTier();
  const first = S.angel.met === 1;
  let t = first ? 'NO TEMAS. SOY VAELION, EL QUE TEJE.<br>YO TEJÍ AL DRAGÓN CON BRASAS DEL PRIMER AMANECER. YO DOBLÉ LAS ALAS DEL GRIFO Y ENSEÑÉ AL KRAKEN A ABRAZAR. ¿Y TÚ, CRIATURA DE BARRO, COSES BESTIAS EN UNA SALA A OSCURAS?<br>' : '';
  if (n === 0) t += 'TUS MANOS CURAN LO QUE YO HICE. ESO ME AGRADA.';
  else if (n < 4) t += `HAS HECHO ${n} ${n === 1 ? 'COSA' : 'COSAS'} QUE NO ME PERTENECEN. LAS OIGO LLORAR DENTRO DE SUS HUEVOS.`;
  else t += `${n} ABOMINACIONES. MIS RUEDAS GIRAN SIN DESCANSO Y EL CÍRCULO SE AGRIETA. NADIE TE DIO PERMISO.`;
  if (k >= 2) t += '<br>TU PUEBLO TIEMBLA. HACE BIEN.';
  return t;
}
function talkAngel() {
  ensureLore();
  S.angel.met++;
  SFX.zap();
  const show = (speech, extra = '') => {
    openModal(`<div class="angelbox"><h2>👁️ VAELION</h2><p class="angel">${speech}</p>${extra}
      <div class="row">
        <button id="aPerdon">🙏 Pedir perdón</button>
        <button id="aPreg" class="sec">❔ Preguntar por las criaturas</button>
        ${S.creations.length ? '<button id="aOfre" class="sec">🕊️ Ofrecerle una de tus creaciones</button>' : ''}
        <button id="aDesaf" class="sec">✊ Desafiarle</button>
      </div></div>`, { cls: 'panel angelp' });
    $('#aPerdon').onclick = () => {
      if (S.angel.forgivenDay === S.day) { show('YA TE ESCUCHÉ HOY. VUELVE CUANDO EL SOL HAYA DADO OTRA VUELTA.'); return; }
      S.angel.forgivenDay = S.day; addStress(-20);
      show('TU ARREPENTIMIENTO ES PEQUEÑO. PERO ES. CALMARÉ A LOS TUYOS... POR AHORA.', '<p class="small">La inquietud del pueblo baja.</p>');
    };
    $('#aPreg').onclick = () => { const l = pick(ANGEL_LORE); addClue('Vaelion dijo: «' + l.toLowerCase() + '»'); show(l); };
    const of = $('#aOfre');
    if (of) of.onclick = () => {
      const list = S.creations.map(c => `<button data-off="${c.id}" class="sec">${c.pet} · ${c.name}</button>`).join(' ');
      show('MUÉSTRAME LO QUE HAS HECHO.', `<div class="row">${list}</div>`);
      $('#mbox').querySelectorAll('[data-off]').forEach(b => b.onclick = () => {
        const c = S.creations.find(x => x.id == b.dataset.off); if (!c) return;
        S.creations.splice(S.creations.indexOf(c), 1); refreshLabVisuals();
        addStress(-15); S.angel.gifts++; S.pop = clamp(S.pop + 3, 0, 100);
        const sp = pick(SP_IDS), k2 = sp + '|dorado'; S.samples[k2] = (S.samples[k2] || 0) + 1;
        burst(new THREE.Vector3(0, VALLEY_Y + 1, 202), [0xffd66b, 0xffffff, 0x9ef0ff], 50, { e: 1 });
        show(`LA DESHAGO Y LA DEVUELVO AL CÍRCULO. ${c.pet.toUpperCase()} SERÁ ALGO MEJOR LA PRÓXIMA VEZ.<br>TOMA. UNA HEBRA DE ORO DEL TELAR.`, `<p class="small">+3 ⭐ · 🧬 Muestra de ADN de ${ESPECIES[sp].n} Dorado · el pueblo se calma.</p>`);
      });
    };
    $('#aDesaf').onclick = () => { closeModal(true); expel('INSOLENTE.'); addStress(10); };
  };
  show(angelSpeechIntro());
}
function expel(text) {
  flashWhite(); SFX.zap(); SFX.angry();
  say('Vaelion', text, 3.5);
  later(() => { teleport(3, 104, Math.PI); toast('Una fuerza te arrastra hasta la encrucijada del valle.', 'bad'); }, 500);
  expelCd = 12;
}
function updAngel(dt) {
  expelCd = Math.max(0, expelCd - dt);
  if (mode !== 'play' || ui || inHouse != null) return;
  if (stressTier() >= 3 && expelCd <= 0 && Math.hypot(player.x, player.z - 202) < 17) { if (driving) exitCar(); expel('NO ERES BIENVENIDO. VUELVE CUANDO TU PUEBLO DEJE DE TEMBLAR.'); }
}

/* ---------------- libro: pestaña de pistas ---------------- */
const _openBook = openBook;
openBook = function () {
  ensureLore();
  if (bookTab === 'pistas') {
    const tabs = [['best', 'Bestiario'], ['mal', 'Dolencias'], ['hist', 'Historial'], ['crea', `Creaciones (${S.creations.length})`], ['pistas', `Pistas (${S.clues.length})`]];
    const body = S.clues.length ? `<ol class="clues">${S.clues.map(c => `<li>${c}</li>`).join('')}</ol>` : '<p>Habla con los aldeanos, registra las casas y lee las piedras del valle.</p>';
    openModal(`<h2>📖 Libro de criaturas</h2><div class="tabs">${tabs.map(([k, n]) => `<button data-t="${k}" class="${bookTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <p>Inquietud del pueblo: <b>${TIER_INFO[stressTier()][0]} ${TIER_INFO[stressTier()][1]}</b> (${Math.round(S.stress)}/100) · Criaturas creadas: <b>${S.created}</b></p>${body}`, { cls: 'book' });
    $('#mbox').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { bookTab = b.dataset.t; SFX.click(); openBook(); });
    return;
  }
  _openBook();
  const tabs = $('#mbox .tabs');
  if (tabs && !tabs.querySelector('[data-t="pistas"]')) {
    const b = document.createElement('button'); b.dataset.t = 'pistas'; b.textContent = `Pistas (${S.clues.length})`;
    b.onclick = () => { bookTab = 'pistas'; SFX.click(); openBook(); }; tabs.appendChild(b);
  }
};

/* ---------------- admin: lore ---------------- */
const _openAdmin = openAdmin;
openAdmin = function (back) {
  ensureLore();
  _openAdmin(back);
  const box = $('#mbox .admin > div:last-child'); if (!box) return;
  const d = document.createElement('div');
  d.innerHTML = `<h3>Lore y valle</h3>
    <div class="arow"><span>Inquietud del pueblo</span><span><input type="range" id="lStress" min="0" max="100" value="${Math.round(S.stress)}"> <b id="lStressV">${Math.round(S.stress)}</b></span></div>
    <div class="arow"><span>Sello del sur</span><span><button class="sm" id="lFenix">Dar fénix dorado de criadero</button> <button class="sm" id="lGate">${S.angelGateOpen ? 'Cerrar' : 'Abrir'} sello</button></span></div>
    <div class="arow"><span>Pistas</span><button class="sm" id="lClues">Dar todas</button></div>
    <div class="arow tp"><button class="sm" id="lTpCar">Ir al carro</button> <button class="sm" id="lTpValle">Encrucijada del valle</button> <button class="sm" id="lTpAngel">Ante Vaelion</button> <button class="sm" id="lTpCasa">Entrar en una casa</button></div>`;
  box.appendChild(d);
  $('#lStress').oninput = e => { S.stress = +e.target.value; $('#lStressV').textContent = S.stress; updStressHud(); };
  $('#lFenix').onclick = () => { S.creations.push({ id: Date.now(), sp: 'fenix', species: ['fenix', 'fenix'], lin: ['fenix'], f: ESPECIES.fenix.f, color: 0xf2c230, pet: 'Ascua', name: 'Fénix Dorado', desc: 'Cría del Criadero (admin).', price: 400, bred: true }); refreshLabVisuals(); toast('🔥 Ascua, fénix dorado de criadero, añadido a tus creaciones.'); };
  $('#lGate').onclick = () => { S.angelGateOpen = !S.angelGateOpen; refreshAngelGate(); openAdmin(back); };
  $('#lClues').onclick = () => { [...ANGEL_PISTAS, ...ANGEL_LORE.map(l => 'Vaelion dijo: «' + l.toLowerCase() + '»')].forEach(addClue); };
  const go = f => { modalBack = null; closeModal(true); f(); };
  $('#lTpCar').onclick = () => go(() => teleport(car.x + 2.5, car.z, car.yaw + Math.PI));
  $('#lTpValle').onclick = () => go(() => teleport(3, 104, Math.PI));
  $('#lTpAngel').onclick = () => go(() => { S.angelGateOpen = true; refreshAngelGate(); teleport(0, 186, Math.PI); });
  $('#lTpCasa').onclick = () => go(() => enterHouse(rint(0, HOUSES.length - 1)));
};
const _openHelp = openHelp;
openHelp = function (back) {
  _openHelp(back);
  const p = document.createElement('div');
  p.innerHTML = `<h3>El pueblo y el valle</h3><p>Habla con los aldeanos (<kbd>E</kbd>) y entra en sus casas: hay secretos y criaturas enjauladas. El <b>carro</b> está junto al <b>Paso al Valle</b>, al sur del pueblo: <kbd>W</kbd>/<kbd>S</kbd> para avanzar, <kbd>A</kbd>/<kbd>D</kbd> para girar y <kbd>E</kbd> para bajar. En el valle hay cuatro caminos y uno está sellado. Cada criatura que creas inquieta al pueblo... y a algo más.</p>`;
  $('#mbox').appendChild(p);
};

/* ---------------- enganche al bucle y al inicio ---------------- */
const _step = step;
step = function (dt) {
  _step(dt);
  if (mode !== 'play') { updTalk(dt); return; }
  ensureLore();
  updVillagers(dt); updAngel(dt); updTalk(dt);
  if (!driving && carMesh && carBeast) carBeast.position.y = 0;
  if (inHouse != null && houseCagePet) houseCagePet.userData.sick = true;
  if (AC && AC.state === 'running') ambCreatures(dt);
  // la inquietud baja muy despacio con el tiempo
  S.stress = Math.max(0, S.stress - dt * .004);
};
const _updHud = updHud;
updHud = function () { _updHud(); updStressHud(); };
const _startGame = startGame;
startGame = function (fresh) {
  if (driving) driving = false;
  if (inHouse != null) { clearHouseInterior(); inHouse = null; }
  _startGame(fresh);
  ensureLore();
  releasedCritters.forEach(c => { townDyn.remove(c.m); const i = critters.indexOf(c); if (i >= 0) critters.splice(i, 1); });
  releasedCritters.length = 0;
  S.released.forEach(c => spawnReleased(c, false));
  HOUSES.forEach((h, i) => { if (S.freedCages[i]) spawnReleased({ sp: h.cageSp, color: colorOf(h.cageSp, 'comun') }, false, { x: h.door.x, z: h.door.z + h.face * 2 }); });
  refreshAngelGate(); setupCar(); updStressHud();
};
const _toMenu = toMenu;
toMenu = function () { if (inHouse != null) { clearHouseInterior(); inHouse = null; } driving = false; _toMenu(); };

/* ---------------- depuración: ?sim=N&coche=N&casa=i&angel&charla&estres=N ---------------- */
const _debugHooks = debugHooks;
debugHooks = function () {
  _debugHooks();
  const q = new URLSearchParams(location.search); if (!q.has('sim')) return;
  ensureLore();
  if (q.has('estres')) { S.stress = +q.get('estres'); updStressHud(); }
  if (q.has('coche')) {
    teleport(car.x + 2, car.z, 0); enterCar(); keys.KeyW = true;
    const n = +q.get('coche') || 100, turnAt = +(q.get('giro') || 0);
    for (let i = 0; i < n; i++) { if (turnAt && i > turnAt && i < turnAt + 30) keys.KeyA = true; else keys.KeyA = false; step(1 / 20); }
    keys.KeyW = false; keys.KeyA = false; for (let i = 0; i < 10; i++) step(1 / 20);
    toast(`Carro en ${car.x.toFixed(1)}, ${car.z.toFixed(1)} · y ${groundY(car.x, car.z).toFixed(1)}`);
  }
  if (q.has('casa')) { enterHouse(+q.get('casa')); setTimeout(() => { for (let i = 0; i < 5; i++) step(1 / 20); }, 600); }
  if (q.has('angel')) { S.angelGateOpen = true; refreshAngelGate(); teleport(0, 190, Math.PI); player.pitch = .15; step(1 / 20); if (q.has('habla')) talkAngel(); }
  if (q.has('charla')) { lastCreation = { name: 'Dragorpión', t: T }; const w = walkers[0]; teleport(w.p.position.x, w.p.position.z + 3, 0); talkVillager(w); for (let i = 0; i < 4; i++) step(1 / 20); }
  if (q.has('pistas')) { bookTab = 'pistas'; addClue(ANGEL_PISTAS[0]); openBook(); }
};

/* ---------------- círculo de runas del santuario ---------------- */
const runeTex = picTex(256, 256, (x) => {
  x.clearRect(0, 0, 256, 256); x.translate(128, 128);
  x.strokeStyle = '#ffd66b'; x.lineWidth = 4;
  [120, 96, 62].forEach(r => { x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.stroke(); });
  x.fillStyle = '#ffe9a0'; x.font = 'bold 18px serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const glyphs = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; x.save(); x.rotate(a); x.fillText(glyphs[i], 0, -108); x.restore(); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, b = (i + 2) / 6 * Math.PI * 2; x.beginPath(); x.moveTo(Math.cos(a) * 96, Math.sin(a) * 96); x.lineTo(Math.cos(b) * 96, Math.sin(b) * 96); x.stroke(); }
  x.font = 'bold 26px serif'; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; x.save(); x.rotate(a); x.fillText(glyphs[(i * 3) % 24], 0, -78); x.restore(); }
});
let runeCircle = null, angelLight = null;
function buildRuneCircle() {
  if (runeCircle || !townDyn) return;
  const m = new THREE.MeshBasicMaterial({ map: runeTex, transparent: true, depthWrite: false, color: 0xffffff });
  runeCircle = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), m);
  runeCircle.rotation.x = -Math.PI / 2; runeCircle.position.set(0, VALLEY_Y + .09, 202); townDyn.add(runeCircle);
  angelLight = new THREE.PointLight(0xffe0a0, 1.2, 30); angelLight.position.set(0, VALLEY_Y + 2, 202); townDyn.add(angelLight);
  if (angelObj) angelObj.scale.setScalar(1.35);
}
const _stepR = step;
step = function (dt) {
  _stepR(dt);
  buildRuneCircle();
  if (runeCircle) {
    runeCircle.rotation.z += dt * .15;
    const k = stressTier() / 3;   // con el pueblo en pánico, ÉL arde en rojo
    runeCircle.material.color.setRGB(1, 1 - k * .55, 1 - k * .8);
    angelLight.color.setRGB(1, .88 - k * .5, .62 - k * .5);
    angelLight.intensity = 1 + Math.sin(T * 2) * .3 + k * .8;
    if (Math.random() < dt * 3) burst(new THREE.Vector3(rnd(-6, 6), VALLEY_Y + .3, 202 + rnd(-6, 6)), [0xffd66b, 0xfff8e0], 1, { g: 1.5, life: 1.4, e: 1 });
  }
  if (inHouse != null && houseGrp && houseGrp.userData.cat) houseGrp.userData.cat.children[1].rotation.y = Math.sin(T * .8) * .5;
};

/* depuración: ?sim=5&volver → camina del valle al pueblo por la carretera */
(function () {
  const _dh2 = debugHooks;
  debugHooks = function () {
    _dh2();
    const q = new URLSearchParams(location.search); if (!q.has('volver')) return;
    teleport(0, 100, 0); keys.KeyW = true; let stuck = 0, last = null;
    for (let i = 0; i < 1600; i++) {
      const tz = player.z - 4, tx = tz > SHELF_S ? roadX(tz) : PASS_X;
      player.yaw = Math.atan2(-(tx - player.x), -(tz - player.z));
      step(1 / 20);
      if (player.z < 20) break;
      if (last && Math.hypot(player.x - last.x, player.z - last.z) < .001) stuck++; last = { x: player.x, z: player.z };
    }
    keys.KeyW = false;
    document.title = `VOLVER ${player.x.toFixed(1)},${player.z.toFixed(1)} y=${player.y.toFixed(1)} stuck=${stuck}`;
    toast(document.title);
  };
})();
