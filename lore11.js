'use strict';
/* =========================================================
   VETERINARIO MÍTICO · lore11 · G9 partículas, G10 Nessie en el río
   (G10/G13/G18: especies Nessie y Kitsune y variantes Cuarzo Rosa,
   Rubí y Amatista están en data.js, engine.js y lore9.js)
   ========================================================= */

/* ---------------- G9: partículas por criatura ---------------- */
// Cada criatura que entra en la escena con makePetMesh se apunta aquí con su efecto.
const FX_CRIT = []; let FX_N = 0, FX_F = 0;
const FX_KIND = {
  fire:    { col: [0xff4a1a, 0xffb020, 0xffe14a], rate: 5, o: { g: 1.6, life: .9, e: .9 }, spd: .5 },
  sparkle: { col: [0xff9fd8, 0xffe98a, 0xa8ffcf, 0xa8d0ff, 0xe0b0ff], rate: 4, o: { g: -.4, life: 1.4, e: 1 }, spd: .35 },
  water:   { col: [0x9fd8ff, 0xd8f2ff, 0x5aa0d8], rate: 3, o: { g: -5, life: .7, e: .4 }, spd: 1.2, up: 1.6 },
  ink:     { col: [0x2a2440, 0x4a3a6a], rate: 2, o: { g: -1, life: 1, e: 0 }, spd: .3 },
  foxfire: { col: [0x5fd0ff, 0x9fe8ff, 0x3f8cff], rate: 3.5, o: { g: .5, life: 1.8, e: 1 }, spd: .25 },
};
function fxKindsOf(c) {
  const ks = new Set();
  [c.sp, c.sp2].forEach(id => {
    const e = ESPECIES[id]; if (!e) return;
    if (e.fire) ks.add('fire');
    if (e.sparkle) ks.add('sparkle');
    if (e.water || id === 'hidra') ks.add('water');
    if (e.ink) ks.add('ink');
    if (e.foxfire) ks.add('foxfire');
  });
  const gem = VARIANTES.find(v => v.gem && (v.id === c.v || v.hex === c.color));
  return { ks: [...ks], gem: gem ? gem.hex : null };
}
const _makePetMesh11 = makePetMesh;
makePetMesh = function (c) {
  const m = _makePetMesh11(c);
  const k = fxKindsOf(c);
  if (k.ks.length || k.gem != null) { m.userData.fx = k; m.userData.fxT = Math.random(); FX_CRIT.push(m); }
  return m;
};
function fxLive(m) { // en la escena y visible (no dentro de un grupo oculto)
  for (let o = m; o; o = o.parent) { if (!o.visible) return false; if (o === scene) return true; }
  return false;
}
const _fxP = new THREE.Vector3(), _fxS = new THREE.Vector3();
let fxPrune = 0;
function updCreatureFx(dt) {
  if (mode !== 'play' && mode !== 'build') return;
  fxPrune -= dt;
  if (fxPrune <= 0) { fxPrune = 2; for (let i = FX_CRIT.length - 1; i >= 0; i--) if (!fxLive(FX_CRIT[i]) && !FX_CRIT[i].parent) FX_CRIT.splice(i, 1); }
  if (parts.length > 260) return;
  const cam = camera.position;
  for (const m of FX_CRIT) {
    if (m.userData.dead || !m.parent) continue;
    m.getWorldPosition(_fxP);
    const d = _fxP.distanceTo(cam); if (d > 22) continue;
    if (!fxLive(m)) continue;
    m.getWorldScale(_fxS); const sc = _fxS.x;
    m.userData.fxT -= dt; if (m.userData.fxT > 0) continue;
    const fx = m.userData.fx, near = d < 8 ? 1 : .5;
    const kinds = fx.ks.slice(); if (fx.gem != null) kinds.push('gem');
    const kind = pick(kinds);
    const K = kind === 'gem' ? { col: [fx.gem, lighten(fx.gem, .5), 0xffffff], rate: 3, o: { g: 0, life: 1, e: 1 }, spd: .2 } : FX_KIND[kind];
    m.userData.fxT = 1 / (K.rate * near);
    const p = _fxP.clone().add(new THREE.Vector3(rnd(-.35, .35) * sc, rnd(.3, .9) * sc, rnd(-.35, .35) * sc));
    const dir = new THREE.Vector3(rnd(-1, 1) * K.spd, K.up || K.spd, rnd(-1, 1) * K.spd);
    FX_N = (FX_N || 0) + 1; burst(p, K.col, 1, Object.assign({ dir, size: rnd(.05, .1) * Math.max(.6, Math.min(sc, 2.2)) }, K.o));
  }
}

/* ---------------- G10: Nessie en el río ---------------- */
// Sube a la superficie cada cierto tiempo, nada un rato río abajo y se vuelve a sumergir.
const riverZ = x => 132 + Math.sin(x * .025) * 14;
let nessieRiver = null;
const NES = { x: -40, dir: 1, t: 0, phase: 'under', dur: 12 };
function buildNessieRiver() {
  if (nessieRiver) return;
  nessieRiver = makePetMesh({ sp: 'nessie', color: ESPECIES.nessie.base });
  nessieRiver.scale.setScalar(2.6); nessieRiver.visible = false; scene.add(nessieRiver);
}
function updNessieRiver(dt) {
  buildNessieRiver();
  const N = NES; N.t += dt;
  const wy = VALLEY_Y - .6;
  if (N.phase === 'under' && N.t > N.dur) { // reaparece en otro tramo
    N.phase = 'rise'; N.t = 0; N.dir = Math.random() < .5 ? 1 : -1; N.x = rnd(-100, 100);
    nessieRiver.visible = true; nessieSplash();
  } else if (N.phase === 'rise' && N.t > 2.5) { N.phase = 'swim'; N.t = 0; N.dur = rnd(14, 24); }
  else if (N.phase === 'swim' && N.t > N.dur) { N.phase = 'dive'; N.t = 0; }
  else if (N.phase === 'dive' && N.t > 2.5) { N.phase = 'under'; N.t = 0; N.dur = rnd(10, 25); nessieRiver.visible = false; nessieSplash(); }
  if (!nessieRiver.visible) return;
  if (N.phase === 'swim' && !N.freeze) N.x += N.dir * dt * 1.6;
  if (Math.abs(N.x) > 125) N.dir = -Math.sign(N.x);
  const sink = N.phase === 'rise' ? 1 - N.t / 2.5 : N.phase === 'dive' ? N.t / 2.5 : 0; // 0 = fuera, 1 = hundida
  const z = riverZ(N.x), dz = Math.cos(N.x * .025) * 14 * .025;
  nessieRiver.position.set(N.x, wy - .9 - sink * 4.5 + Math.sin(T * 1.3) * .12, z);
  nessieRiver.rotation.y = Math.atan2(N.dir, N.dir * dz);
  nessieRiver.rotation.z = Math.sin(T * .9) * .05;
  if (N.phase === 'swim' && Math.random() < dt * 3) burst(new THREE.Vector3(N.x - N.dir * 1.2, wy + .05, z + rnd(-1, 1)), [0xd8f2ff, 0x9fd8ff], 2, { g: -5, life: .6, e: .4, size: .12 });
}
function nessieSplash() {
  const p = nessieRiver.position.clone(); p.y = VALLEY_Y - .5;
  if (p.distanceTo(camera.position) < 60) {
    burst(p, [0xd8f2ff, 0x9fd8ff, 0xffffff], 26, { g: -6, life: 1, e: .4, size: .18 });
    if (typeof noiseBurst === 'function') noiseBurst(.5, .05 * clamp(1 - p.distanceTo(camera.position) / 60, 0, 1), 700);
  }
}

/* ---------------- enganche ---------------- */
const _step11 = step;
const FX_DBG = new URLSearchParams(location.search).has('fxdbg');
step = function (dt) {
  _step11(dt); updCreatureFx(dt); updNessieRiver(dt); FX_F++;
  if (FX_DBG) { let d = document.getElementById('fxdbg'); if (!d) { d = document.createElement('div'); d.id = 'fxdbg'; d.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:99;background:#000;color:#0f0;font:16px monospace;padding:4px'; document.body.appendChild(d); }
    d.textContent = `mode=${mode} crit=${FX_CRIT.length} live=${FX_CRIT.filter(fxLive).length} parts=${parts.length} emit=${FX_N} frames=${FX_F} dt=${dt.toFixed(3)}`; }
};

/* ---------------- depuración ---------------- */
// ?nessie → aparece ya nadando delante de la cámara (combinar con look=)
// ?fxzoo  → pone una criatura de cada especie y gema junto a la plaza
(function () {
  const q = new URLSearchParams(location.search);
  if (q.has('nessie')) { NES.phase = 'swim'; NES.t = 0; NES.dur = 999; NES.x = +(q.get('nessie') || 0); NES.freeze = true; setTimeout(() => { buildNessieRiver(); nessieRiver.visible = true; }, 1500); }
  if (q.has('fxzoo')) setTimeout(() => {
    const list = SP_IDS.map(sp => ({ sp, color: ESPECIES[sp].base })).concat(['cuarzo', 'rubi', 'amatista'].map(v => ({ sp: 'kitsune', v, color: VAR[v].hex })));
    const L = (q.get('look') || '0,0,0').split(',').map(Number), yaw = L[2] || 0;
    const base = new THREE.Vector3(L[0], 0, L[1]), fw = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), rt = new THREE.Vector3(-fw.z, 0, fw.x);
    list.forEach((c, i) => { const m = makePetMesh(c); m.scale.setScalar(1.1); const p = base.clone().addScaledVector(fw, 5 + (i % 2) * 2.2).addScaledVector(rt, (i - list.length / 2) * .85); m.position.set(p.x, meshH(p.x, p.z), p.z); m.rotation.y = Math.atan2(-fw.x, -fw.z); scene.add(m); });
  }, 1500);
})();
