'use strict';
/* =========================================================
   VETERINARIO MÍTICO · lore15 · arreglos 7-12 (final y desafío)
   1) Final «El telar vacío»: los vecinos corren aterrados por el pueblo
   2) «Volver al día anterior»: foto de la partida al empezar cada día; tras un final se puede seguir
      desde ahí, sin estar en el desafío (las criaturas entregadas vuelven contigo)
   3) Nueva partida y «volver»: se recarga la página para que el mundo salga limpio (sin volcán, con criaturas)
   4) Cueva: sin el cartel del fénix; la boca está tapada con roca hasta que se abre el sello
   ========================================================= */
const Q15 = new URLSearchParams(location.search);

/* ---------------- 1) pánico en el pueblo tras el final ---------------- */
const PANIC_PTS = [[-76, -1.6], [76, -1.6], [-60, 1.6], [40, 1.6], [-14, 8], [8, 8], [8, 27], [-14, 27], [-70, 30.5], [48, 30.5], [30, -1.6], [-50, -1.6], [-30, 15], [20, 15]];
const PANIC_LINES = [
  '¡LA MONTAÑA! ¡LA MONTAÑA ESTÁ ARDIENDO!', '¡Corred! ¡Corred hacia el río!', '¿Dónde están mis criaturas? ¡Se han deshecho en el aire!',
  '¡Ha sido el de la clínica! ¡Lo ha despertado!', '¡Mi casa! ¡Que no llegue la lava a mi casa!', '¡No hay sitio adonde ir! ¡No hay sitio!',
  '¡Mamá! ¡¿Dónde estás?!', '¡El cielo se ha vuelto rojo! ¡Es el fin!', '¡Que alguien me diga qué está pasando!', '¡Ceniza! ¡Me arde la garganta!',
];
const panicOn = () => S && S.ended && mode === 'play';
let panicSay = 2, panicBub = null;
function panicBubble() {
  if (panicBub) return panicBub;
  panicBub = document.createElement('div');
  panicBub.style.cssText = 'position:fixed;z-index:6;transform:translate(-50%,-100%);pointer-events:none;background:rgba(30,8,4,.88);color:#ffd0b0;border:2px solid #ff6a2a;border-radius:8px;padding:6px 10px;font:700 15px Nunito,sans-serif;max-width:260px;text-align:center;display:none';
  document.body.appendChild(panicBub); return panicBub;
}
function updPanic(dt) {
  if (!panicOn() || inHouse != null) { if (panicBub) panicBub.style.display = 'none'; return; }
  const pp = new THREE.Vector3(player.x, 0, player.z);
  for (const w of walkers) {
    w.flee = 0; w.approach = null; w.chatGo = null; w.wait = 1;   // nada de rutas ni charlas: ahora mandamos nosotros
    if (!w.p.visible) w.p.visible = true;
    const pz = w.pz || (w.pz = { path: [], stop: 0, speed: rnd(4.2, 5.6) });
    const pos = w.p.position, u = w.p.userData;
    if (pz.stop > 0) {   // se para, mira a la montaña y tiembla
      pz.stop -= dt;
      faceTo(w.p, VOL.x, VOL.z);
      pos.x += Math.sin(T * 53 + w.id) * .01;
      animPerson(w.p, T, false, dt);
      u.armL.rotation.x = -2.7 + Math.sin(T * 20) * .15; u.armR.rotation.x = -2.7 + Math.cos(T * 22) * .15;
      continue;
    }
    if (!pz.path.length) {
      const [x, z] = pick(PANIC_PTS);
      const to = new THREE.Vector3(x + rnd(-3, 3), 0, z + rnd(-1, 1));
      pz.path = typeof navPath === 'function' ? navPath(pos, to).slice() : [to];
      if (Math.random() < .3) { pz.stop = rnd(1, 2.2); continue; }
    }
    const tgt = pz.path[0], d = new THREE.Vector3(tgt.x - pos.x, 0, tgt.z - pos.z), L = d.length();
    if (L < .35) { pz.path.shift(); continue; }
    d.multiplyScalar(1 / L);
    pos.addScaledVector(d, Math.min(L, pz.speed * dt));
    w.p.rotation.y = Math.atan2(d.x, d.z);
    animPerson(w.p, T, true, dt * 1.7);
    u.armL.rotation.x = -2.5 + Math.sin(u.walk) * .5; u.armR.rotation.x = -2.5 - Math.sin(u.walk) * .5;   // brazos arriba
  }
  // gritos: el vecino más cercano grita de vez en cuando
  panicSay -= dt;
  const bub = panicBubble();
  if (panicSay <= 0) {
    panicSay = rnd(2.5, 5);
    let best = null, bd = 26;
    for (const w of walkers) { const dd = w.p.position.distanceTo(pp); if (dd < bd) { bd = dd; best = w; } }
    if (best) { bub._w = best; bub._t = 2.4; bub.textContent = pick(PANIC_LINES); murmur(best.name, bub.textContent, clamp(1.3 - bd / 26, .2, 1)); }
  }
  if (bub._w && bub._t > 0 && !ui) {
    bub._t -= dt;
    const v = bub._w.p.position.clone().add(new THREE.Vector3(0, 2.5, 0)).project(camera);
    bub.style.display = v.z < 1 ? '' : 'none';
    bub.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; bub.style.top = ((1 - v.y) / 2 * innerHeight) + 'px';
  } else bub.style.display = 'none';
}
const _talkVillager15 = talkVillager;
talkVillager = function (w) {
  if (panicOn()) { say(`${w.name} · ${w.job}`, pick(PANIC_LINES) + ' ¡Apártate!'); w.pz && (w.pz.stop = 0); return; }
  return _talkVillager15(w);
};

/* ---------------- 2) foto de cada día y «volver al día anterior» ---------------- */
const SNAP_KEY = SAVE_KEY + '_dia';
function takeSnap() { if (!S || S.ended) return; try { localStorage.setItem(SNAP_KEY, JSON.stringify(S)); } catch (e) {} }
function readSnap() { try { return JSON.parse(localStorage.getItem(SNAP_KEY)); } catch (e) { return null; } }
const _newDay15 = newDay;
newDay = function () { _newDay15(); if (mode === 'play') takeSnap(); };
// prepara la foto para seguir: fuera del desafío, con lo entregado devuelto y sin final
function snapForResume(d) {
  if (!d) return null;
  d.ended = undefined;
  if (d.rit) {
    const a = d.rit.act;
    if (a && a.given) d.creations = (d.creations || []).concat(a.given);
    d.rit.act = null; d.rit.next = 0;
  }
  d.hour = HORA_INICIO;
  return d;
}
function reloadInto(how) { mode = 'menu'; sessionStorage.setItem('vm_go', how); location.reload(); }
function resumeFromSnap() {
  const d = snapForResume(readSnap()); if (!d) return;
  mode = 'menu';
  localStorage.setItem(SAVE_KEY, JSON.stringify(d));
  reloadInto('seguir');
}
function freshGame() { mode = 'menu'; localStorage.removeItem(SAVE_KEY); localStorage.removeItem(SNAP_KEY); reloadInto('nueva'); }
function savedGame() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }

/* ---------------- 3) nueva partida: menú con «seguir desde el día anterior» ---------------- */
$('#mNew').onclick = () => {
  const d = savedGame(), sn = readSnap();
  if (!d) { freshGame(); return; }
  const canBack = d.ended && sn;
  openModal(canBack
    ? `<h2>🌋 Tu historia terminó el día ${d.day}</h2>
       <p>Puedes seguir desde el principio del día ${sn.day}, antes del final y fuera del desafío de Vaelion (las criaturas que le entregaste vuelven contigo), o empezar una partida desde cero.</p>
       <div class="row"><button id="bBack">⏪ Seguir desde el día ${sn.day}</button><button id="bOk" class="sec">🌱 Empezar de cero</button><button id="bNo" class="sec">Cancelar</button></div>`
    : `<h2>¿Empezar de cero?</h2><p>Se borrará la partida guardada.</p><div class="row"><button id="bOk">Sí, nueva partida</button><button id="bNo" class="sec">Cancelar</button></div>`);
  if (canBack) $('#bBack').onclick = resumeFromSnap;
  $('#bOk').onclick = freshGame;
  $('#bNo').onclick = () => closeModal(false);
};
// en la pantalla de fin, también se puede volver
const _endScreen15 = endScreen;
endScreen = function () {
  _endScreen15();
  const sn = readSnap(), row = $('#mbox .row');
  if (!sn || !row) return;
  const b = document.createElement('button'); b.className = 'sec'; b.textContent = `⏪ Volver al día ${sn.day} (antes del final)`;
  b.onclick = resumeFromSnap; row.appendChild(b);
};
const _startGame15 = startGame;
startGame = function (fresh) {
  _startGame15(fresh);
  if (fresh || !readSnap()) takeSnap();
};

/* ---------------- 4) cueva: roca en la boca, sin cartel ---------------- */
let caveRock = false;
function rockTheGate() {
  if (caveRock || !angelGateMesh) return;
  caveRock = true;
  angelGateMesh.children.slice().forEach(o => { if (!(o.userData && o.userData.it)) angelGateMesh.remove(o); });   // fuera el muro de luz y el cartel
  const stone = tmat('stone', .5);
  const wall = new THREE.Mesh(BOX, stone); wall.scale.set(CAVE.door + 1, 6.4, 1.6); wall.position.set(0, 3.1, 0); angelGateMesh.add(wall);
  const cols = [0x6e665c, 0x7a7368, 0x5e574e];
  [[-2.2, .9, -1.1, 1.5], [.4, .8, -1.2, 1.7], [2.5, 1, -1, 1.4], [-1, 2.6, -1, 1.3], [1.6, 2.8, -.9, 1.2], [-2.6, 4.3, -.9, 1.1], [.2, 4.6, -.9, 1.3], [2.4, 4.5, -.9, 1.1]]
    .forEach(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat(pick(cols))); m.position.set(x, y, z); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); m.castShadow = true; angelGateMesh.add(m); });
  angelGateMesh.traverse(o => { const it = o.userData && o.userData.it; if (it) it.label = () => S.angelGateOpen ? '' : 'Rocas que tapan una cueva · examinar'; });
}
const _openGateModal15 = openGateModal;
openGateModal = function () {
  _openGateModal15();
  const p = $('#mbox .lorep');
  if (p) p.textContent = 'Un montón de rocas tapa la boca de una cueva. Entre las piedras se cuela un hilo de luz dorada y un aire tibio, como si algo respirase al otro lado. Al apoyar la mano, oyes una voz que no viene de ningún sitio:';
};

/* ---------------- bucle ---------------- */
const _step15 = step;
step = function (dt) {
  _step15(dt);
  if (mode !== 'play' || !S) return;
  rockTheGate();
  updPanic(dt);
};

/* ---------------- arranque tras recargar + depuración ?panico ?roca ?volver15 ---------------- */
(function () {
  const _dh = debugHooks;
  debugHooks = function () {
    if (Q15.has('gotest')) sessionStorage.setItem('vm_go', Q15.get('gotest') || 'nueva');   // prueba: arranque tras recargar
    const go = sessionStorage.getItem('vm_go');
    if (go) {
      sessionStorage.removeItem('vm_go');
      startGame(go === 'nueva');
      console.log('FLUJO15 go=' + go + ' day=' + S.day + ' money=' + S.money + ' ended=' + S.ended + ' rit=' + JSON.stringify(S.rit && S.rit.act) + ' crea=' + S.creations.map(c => c.pet).join(','));
      if (go === 'seguir') later(() => toast(`⏪ Has vuelto al principio del día ${S.day}. Vaelion te espera... cuando estés listo.`), 600);
      return;
    }
    _dh();
    if (!Q15.has('sim')) return;
    if (Q15.has('panico')) { S.ended = 'telar'; for (let i = 0; i < 120; i++) step(1 / 20); }
    if (Q15.has('flujo15')) {   // día 3 con ritual a medias → final → «seguir desde el día anterior»
      S.day = 3; S.money = 777; S.rit.act = { list: [0, 1, 2], stage: 1, deadline: 20, miss: 0, given: [{ id: 99, sp: 'fenix', lin: ['fenix'], species: ['fenix', 'fenix'], f: ESPECIES.fenix.f, color: 0xf2c230, pet: 'Devuelto', name: 'Fénix', price: 1 }] };
      takeSnap(); S.ended = 'telar'; save(); $('#mNew').click(); later(() => $('#bBack') ? $('#bBack').click() : console.log('FLUJO sin boton'), 300);
    }
    if (Q15.has('volver15')) { console.log('SNAP ' + JSON.stringify((readSnap() || {}).day) + ' ended=' + S.ended); }
  };
})();
