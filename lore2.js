'use strict';
/* =========================================================
   VETERINARIO MÍTICO · lore 2
   Sótano perturbante, casas de dos pisos, voces que murmuran,
   faroles nocturnos, puestos del mercado, cueva del ángel.
   Se carga después de lore.js.
   ========================================================= */

/* ---------------- SÓTANO PERTURBANTE (bajo la recepción) ---------------- */
const SOTANO = { cx: 40, cz: -300 };
function cleanupLabRooms() {
  if (!S || !S.rooms) return;
  let had = false;
  for (const k in S.rooms) if (S.rooms[k] === 'lab') { delete S.rooms[k]; had = true; }
  if (Array.isArray(S.obras)) S.obras = S.obras.filter(o => { if (o.kind === 'room' && o.type === 'lab') { had = true; return false; } return true; });
  if (had && !S.up.sotano) S.up.sotano = 1;
  if (S.lab) S.lab.mode = 'local';
}
labAccess = function () { return !!(S && S.up && S.up.sotano > 0); };
const _buildClinic = buildClinic;
buildClinic = function () { cleanupLabRooms(); _buildClinic(); };
buildLab = function () {
  if (labSt) { scene.remove(labSt); labSt = null; }
  if (labDyn) { removeInteract(labDyn); scene.remove(labDyn); labDyn = null; }
  doors = doors.filter(d => d.kind !== 'lab');
  fx = fx.filter(f => !f.lab);
  COL.lab.length = 0; delete ROOMS.pueblo; delete ROOMS.sotano; labDoor = null;
  const cx = SOTANO.cx, cz = SOTANO.cz;
  LABP = { cx, cz, fz: cz - 4 };
  if (labAccess()) {
    const st = new THREE.Group(); labDyn = new THREE.Group(); scene.add(labDyn);
    const L = COL.lab, s = 8, hs = 4, H = 3.2, wm = tmat('ashlarDark', .5);
    bx(st, s + .4, .12, s + .4, tmat('labFloor', .5), cx, -.06, cz);
    bx(st, s + .4, .2, s + .4, 0x241c2c, cx, H + .1, cz);
    [-2.4, 0, 2.4].forEach(dx => bx(st, .25, .3, s, 0x3a2a1c, cx + dx, H - .1, cz));
    wall(st, L, s + .4, H, .3, wm, cx, H / 2, cz - hs - .15); wall(st, L, s + .4, H, .3, wm, cx, H / 2, cz + hs + .15);
    wall(st, L, .3, H, s, wm, cx - hs - .15, H / 2, cz); wall(st, L, .3, H, s, wm, cx + hs + .15, H / 2, cz);
    for (let k = 0; k < 8; k++) bx(st, 1.6, .4 * (k + 1), .26, 0x4a4250, cx, .2 * (k + 1), cz + 2.3 + k * .22);
    colBox(L, cx, cz + 3.1, 1.7, 1.9);
    bx(st, 1.1, .08, 1.1, 0x5a3820, cx, H - .02, cz + 3.7);
    hitbox(labDyn, 1.8, 2.4, 2, cx, 1.2, cz + 2.9, { label: () => 'Escalera · subir a la clínica', action: () => goUpBasement() });
    for (let k = 0; k < 4; k++) { bx(st, .05, 1.2, .05, 0x3a3a3a, cx - 3 + k * 2, H - .6, cz - 3.7); bx(st, .12, .25, .12, 0xf4ecd8, cx - 2.6 + k * 1.7, 1.15, cz + 3.8); bx(st, .06, .08, .06, 0xffc040, cx - 2.6 + k * 1.7, 1.33, cz + 3.8, 1); }
    const R = ROOMS.sotano = { slot: 'sotano', type: 'lab', c: new THREE.Vector3(cx, 0, cz) };
    const before = fx.length;
    buildLabInterior(st, labDyn, L, R);
    fx.slice(before).forEach(f => f.lab = 1);
    const amb = new THREE.PointLight(0xc89aff, .6, 12); amb.position.set(cx, H - .6, cz + 1.5); labDyn.add(amb);
    labSt = mergeGroup(st); scene.add(labSt);
  }
  if (typeof afterClinicBuilt === 'function') afterClinicBuilt();
};
refreshLabLock = function () { };
let trapdoor = null;
const _afterClinicBuilt = afterClinicBuilt;
afterClinicBuilt = function () {
  _afterClinicBuilt();
  if (trapdoor && trapdoor.parent) { removeInteract(trapdoor); trapdoor.parent.remove(trapdoor); }
  trapdoor = null;
  const R = ROOMS[GRID.entrance];
  if (!R || !labAccess() || !clinicDyn) return;
  const x = R.c.x - 1.2, z = R.c.z + 1.8;
  trapdoor = grp(clinicDyn, x, 0, z);
  bx(trapdoor, .95, .03, .95, 0x7e5029, 0, .015, 0);
  for (let k = 0; k < 4; k++) bx(trapdoor, .95, .035, .02, 0x4a2e18, 0, .02, -.36 + k * .24);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.07, .015, 4, 8), mat(0x3a3a3a)); ring.rotation.x = Math.PI / 2; ring.position.set(.3, .04, .3); trapdoor.add(ring);
  hitbox(trapdoor, 1, .5, 1, 0, .2, 0, { label: () => 'Tablas sueltas con una argolla · bajar al sótano', action: () => goDownBasement() });
};
function goDownBasement() { SFX.door(); fade(() => { teleport(SOTANO.cx, SOTANO.cz + 1.2, 0); player.pitch = -.1; say('Sótano', pick(['Huele a humedad y a azufre.', 'Las velas se agitan aunque no corre el aire.', 'Algo burbujea en la oscuridad.']), 3); }); }
function goUpBasement() { SFX.door(); fade(() => { const R = ROOMS[GRID.entrance]; if (R) teleport(R.c.x - 1.2, R.c.z + .6, Math.PI); }); }
const _currentEnv2 = currentEnv;
currentEnv = function () { if (mode === 'play' && player.z < -200 && player.x > 25) return 'lab'; return _currentEnv2(); };
const _openSettings = openSettings;
openSettings = function (back) {
  _openSettings(back);
  const sel = $('#sLab'); if (sel) { const lab = sel.closest('label'); if (lab) lab.remove(); }
  $('#mbox').querySelectorAll('p.small').forEach(p => { if (p.textContent.includes('Sala perturbante')) p.remove(); });
};
const _openAdmin2 = openAdmin;
openAdmin = function (back) {
  _openAdmin2(back);
  ['aLabMode', 'aOwned', 'aDebt'].forEach(id => { const e = $('#' + id); if (e) { const row = e.closest('.arow'); if (row) row.remove(); } });
  const b = $('#mbox [data-tp="lab"]'); if (b) b.textContent = 'Sótano';
};

/* ---------------- CASAS DE DOS PISOS ---------------- */
COL.houseDown = []; COL.houseUp = [];
const HS = { cx: 0, cz: -300, hw: 5, hd: 4, Y2: 3.3, H2: 3.0, st: { x1: 3.35, x2: 4.85, zTop: -303.05, zBot: -298.8 } };
buildHouseInterior = function (idx) {
  clearHouseInterior();
  COL.houseDown.length = 0; COL.houseUp.length = 0;
  const h = HOUSES[idx]; if (!h) return;
  const g = houseGrp = new THREE.Group();
  const LD = COL.houseDown, LU = COL.houseUp, both = (x, z, w, d) => { colBox(LD, x, z, w, d); colBox(LU, x, z, w, d); };
  const { cx, cz, hw, hd, Y2, H2 } = HS, W = hw * 2, D = hd * 2;
  _seed = 500 + idx * 31;
  const wood = pick([0x6b4428, 0x7a4e2e, 0x5a3820]), cloth = pick([0x8a3a2a, 0x3a6a8a, 0x5a7a3a, 0x7a4a8a]);
  const floorM = tmat('wood', .6), lime = tmat('plasterLime', .5), timberM = tmat('timber', .5);
  bx(g, W, .12, D, floorM, cx, -.06, cz);
  bx(g, 8.2, .22, D, floorM, cx - .9, Y2 - .11, cz);
  bx(g, 1.8, .22, 1.0, floorM, cx + 4.1, Y2 - .11, cz - 3.5); bx(g, 1.8, .22, 2.8, floorM, cx + 4.1, Y2 - .11, cz + 2.6);
  bx(g, W, .14, D, 0xdecda8, cx, Y2 + H2 + .07, cz);
  [-3, -1, 1, 3].forEach(dx => { bx(g, .22, .26, D, 0x4a2e18, cx + dx, Y2 - .34, cz); bx(g, .22, .26, D, 0x4a2e18, cx + dx, Y2 + H2 - .1, cz); });
  const wallP = (w, d, x, z) => { bx(g, w, Y2, d, lime, x, Y2 / 2, z); bx(g, w, H2, d, timberM, x, Y2 + H2 / 2, z); both(x, z, w, d); };
  wallP(W + .3, .3, cx, cz - hd - .15); wallP(W + .3, .3, cx, cz + hd + .15);
  wallP(.3, D, cx - hw - .15, cz); wallP(.3, D, cx + hw + .15, cz);
  bx(g, W, 1, .05, wood, cx, .5, cz - hd + .03); bx(g, .05, 1, D, wood, cx - hw + .03, .5, cz);
  bx(g, 1.3, 2.4, .1, wood, cx, 1.2, cz + hd - .06); bx(g, .1, .1, .1, ACC.gold, cx + .45, 1.2, cz + hd - .14);
  hitbox(g, 1.5, 2.5, .6, cx, 1.25, cz + hd - .3, { label: () => 'Salir al pueblo', action: () => exitHouse() });
  [[-3, 1.7], [-3, Y2 + 1.6], [1.5, Y2 + 1.6]].forEach(([x, y]) => { const w2 = new THREE.Mesh(BOX, winMat); w2.scale.set(1.1, 1.1, .05); w2.position.set(cx + x, y, cz + hd - .02); g.add(w2); bx(g, 1.25, .08, .1, wood, cx + x, y - .6, cz + hd - .06); });
  // escalera al piso de arriba
  for (let k = 0; k < 11; k++) bx(g, 1.5, (k + 1) * .3, .39, wood, cx + 4.1, (k + 1) * .15, cz + 1.0 - k * .385);
  colBox(LD, cx + 3.27, cz - 1.0, .14, 4.0);
  colBox(LU, cx + 3.2, cz - .9, .15, 4.2); colBox(LU, cx + 4.1, cz + 1.28, 1.8, .15);
  for (let k = 0; k <= 7; k++) bx(g, .06, .9, .06, wood, cx + 3.2, Y2 + .45, cz - 3 + k * .6);
  bx(g, .08, .08, 4.3, wood, cx + 3.2, Y2 + .9, cz - .9); bx(g, 1.8, .08, .08, wood, cx + 4.1, Y2 + .9, cz + 1.28);
  // planta baja: cocina
  bx(g, 1.8, 1.0, 1.0, tmat('ashlar', 1), cx - 4.0, .5, cz - 3.4); bx(g, 1.8, 1.6, .5, tmat('ashlar', 1), cx - 4.0, 1.8, cz - 3.75);
  bx(g, .7, .3, .5, 0xff6a1a, cx - 4.0, 1.1, cz - 3.4, .9); bx(g, .55, .45, .55, 0x2a2a2a, cx - 4.0, 1.25, cz - 3.4); bx(g, .45, .05, .45, 0xc8a050, cx - 4.0, 1.5, cz - 3.4, .3);
  both(cx - 4.0, cz - 3.4, 1.9, 1.1);
  bx(g, 2.4, .9, .7, wood, cx - 1.7, .45, cz - 3.55); bx(g, 2.5, .08, .8, 0xc8a878, cx - 1.7, .93, cz - 3.55); colBox(LD, cx - 1.7, cz - 3.55, 2.5, .8);
  for (let k = 0; k < 5; k++) bx(g, .22, .18, .22, pick([0xd8c8a0, 0x8a5a32, 0xc06a3a, 0x6a9a5a]), cx - 2.6 + k * .45, 1.06, cz - 3.6);
  bx(g, 2.4, .06, .35, wood, cx - 1.7, 1.9, cz - 3.8); for (let k = 0; k < 6; k++) bx(g, .2, .26, .2, pick([0xb87830, 0x6a8a3a, 0xe8e0c8, 0x8a5aa0]), cx - 2.7 + k * .4, 2.06, cz - 3.8);
  for (let k = 0; k < 4; k++) bx(g, .3, .22, .3, 0x3a3a3a, cx - 2.6 + k * .6, 2.6, cz - 3.85);
  const br = new THREE.Mesh(new THREE.CylinderGeometry(.38, .38, .9, 8), mat(0x8a5a32)); br.position.set(cx - .2, .45, cz - 3.5); g.add(br); colBox(LD, cx - .2, cz - 3.5, .8, .8);
  bx(g, 1.8, .08, 1.1, wood, cx - 1.6, .8, cz - 1.4); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(g, .08, .78, .08, wood, cx - 1.6 + a * .8, .39, cz - 1.4 + b * .45));
  colBox(LD, cx - 1.6, cz - 1.4, 1.9, 1.2);
  [[-2.3, -2.25], [-.9, -2.25], [-2.3, -.55], [-.9, -.55]].forEach(([x, z]) => { bx(g, .4, .45, .4, wood, cx + x, .22, cz + z); colBox(LD, cx + x, cz + z, .4, .4); });
  bx(g, .5, .1, .3, 0xd8a860, cx - 1.6, .89, cz - 1.4); bx(g, .06, .2, .06, 0xf4ecd8, cx - 1.1, .94, cz - 1.2); bx(g, .04, .06, .04, 0xffc040, cx - 1.1, 1.07, cz - 1.2, 1);
  // planta baja: salón con chimenea
  bx(g, .7, 2.6, 1.8, tmat('ashlar', 1), cx - 4.6, 1.3, cz + 1.8); bx(g, .3, .6, .9, 0xff6a1a, cx - 4.25, .4, cz + 1.8, .9); both(cx - 4.6, cz + 1.8, .8, 1.9);
  const fl = new THREE.PointLight(0xff9a40, .9, 9); fl.position.set(cx - 3.6, 1, cz + 1.8); g.add(fl);
  bx(g, .9, .45, 2, cloth, cx - 2.2, .3, cz + 1.8); bx(g, .25, .55, 2, shade(cloth, .8), cx - 1.8, .7, cz + 1.8); colBox(LD, cx - 2.1, cz + 1.8, 1.1, 2.1);
  const rug = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ map: TEX.fabric })); rug.scale.set(2.2, .02, 2.4); rug.position.set(cx - 3.2, .01, cz + 1.8); g.add(rug);
  bx(g, 1.6, 2.2, .45, wood, cx - 2.6, 1.1, cz + 3.7); for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) bx(g, .1, .32, .26, pick([0x7a2d14, 0x2a4a6a, 0x3a5a2a, 0x8a6a2a]), cx - 3.2 + k * .25, .45 + r * .5, cz + 3.62); colBox(LD, cx - 2.6, cz + 3.7, 1.6, .5);
  picMesh(g, paintTex[idx % 3], 1.0, .75, cx - hw + .02, 2.1, cz - 1.2, Math.PI / 2);
  bx(g, .08, 1.8, .08, wood, cx + 1.4, .9, cz + 3.6); bx(g, .4, .5, .12, cloth, cx + 1.45, 1.4, cz + 3.55);
  houseCagePet = null;
  if (h.hasCage && !S.freedCages[idx]) {
    const jx = cx + 2.0, jz = cz + 2.4;
    bx(g, 1.1, .06, 1.0, tmat('straw', 1), jx, .03, jz);
    for (let b = 0; b < 5; b++) { bx(g, .04, .95, .04, 0x6a7478, jx - .48 + b * .24, .48, jz + .46); bx(g, .04, .95, .04, 0x6a7478, jx - .48 + b * .24, .48, jz - .46); }
    bx(g, 1.1, .05, 1.0, 0x6a7478, jx, .96, jz);
    houseCagePet = makePetMesh({ sp: h.cageSp, color: colorOf(h.cageSp, 'comun') }); houseCagePet.scale.setScalar(.42); houseCagePet.position.set(jx, .08, jz); g.add(houseCagePet);
    colBox(LD, jx, jz, 1.1, 1.0);
    hitbox(g, 1.2, 1.2, 1.2, jx, .5, jz, { label: () => `Liberar al ${ESPECIES[h.cageSp].n.toLowerCase()} enjaulado`, action: () => freeHouseCreature(idx) });
  }
  // piso de arriba: dormitorio
  const Y = Y2;
  bx(g, 2.0, .45, 1.2, wood, cx - 3.5, Y + .22, cz - 2.8); bx(g, 1.9, .2, 1.1, cloth, cx - 3.5, Y + .5, cz - 2.8); bx(g, .5, .15, .9, 0xf4ecd8, cx - 4.3, Y + .65, cz - 2.8); bx(g, .1, 1.1, 1.2, wood, cx - 4.5, Y + .55, cz - 2.8); colBox(LU, cx - 3.5, cz - 2.8, 2.1, 1.3);
  bx(g, 1.4, .4, .9, wood, cx - .9, Y + .2, cz - 3.3); bx(g, 1.3, .15, .8, shade(cloth, 1.2), cx - .9, Y + .45, cz - 3.3); colBox(LU, cx - .9, cz - 3.3, 1.5, 1);
  bx(g, 1.2, 2.2, .6, shade(wood, .85), cx + 1.4, Y + 1.1, cz - 3.6); bx(g, .04, 1.8, .02, 0x2a1a10, cx + 1.4, Y + 1.1, cz - 3.29); colBox(LU, cx + 1.4, cz - 3.6, 1.2, .6);
  // piso de arriba: estudio con el secreto
  const sx = cx - 3.4, sz = cz + 2.6;
  bx(g, 1.6, .08, .8, wood, sx, Y + .82, sz); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(g, .07, .8, .07, wood, sx + a * .7, Y + .4, sz + b * .33));
  bx(g, .5, .06, .36, 0xf4ecd8, sx - .2, Y + .89, sz); bx(g, .06, .2, .06, 0xf4ecd8, sx + .5, Y + .96, sz - .1); bx(g, .04, .06, .04, 0xffc040, sx + .5, Y + 1.09, sz - .1, 1);
  colBox(LU, sx, sz, 1.7, .9);
  const kx = cx - .6, kz = cz + 3.4;
  bx(g, .9, .55, .6, 0x5a3820, kx, Y + .28, kz); bx(g, .94, .12, .64, ACC.gold, kx, Y + .56, kz); colBox(LU, kx, kz, 1.0, .7);
  hitbox(g, 1.1, 1.0, .8, kx, Y + .5, kz, { label: () => S.houseSecrets[idx] ? `${h.secret.title} (ya revisado)` : `Examinar ${h.secret.title}`, action: () => inspectHouseSecret(idx) });
  const ul = new THREE.PointLight(0xffd898, .8, 10); ul.position.set(cx - 1, Y + H2 - .6, cz); g.add(ul);
  const cat = grp(g, cx - 1, Y2 - .2, cz + .2); const cc = pick([0x2a2a2a, 0xd08a3a, 0xe8e0d0, 0x8a8a8a]);
  bx(cat, .2, .16, .34, cc, 0, .08, 0); bx(cat, .16, .16, .14, cc, 0, .2, .17); bx(cat, .04, .06, .03, cc, -.05, .3, .18); bx(cat, .04, .06, .03, cc, .05, .3, .18); bx(cat, .04, .04, .3, cc, 0, .1, -.25);
  bx(cat, .03, .03, .02, 0x9adf5a, -.04, .22, .245, .8); bx(cat, .03, .03, .02, 0x9adf5a, .04, .22, .245, .8);
  g.userData.cat = cat;
  scene.add(g);
};
function houseLevelY(x, z, prevY) {
  const s = HS.st;
  if (x > s.x1 && x < s.x2 && z > s.zTop && z < s.zBot) return clamp((s.zBot - z) / (s.zBot - s.zTop), 0, 1) * HS.Y2;
  return prevY > HS.Y2 * .5 ? HS.Y2 : 0;
}
function syncHouseColliders() {
  if (inHouse == null) return;
  const up = (player.y || 0) > HS.Y2 * .5;
  const src = up ? COL.houseUp : COL.houseDown;
  if (COL.house._src === src && COL.house.length) return;
  COL.house.length = 0; src.forEach(c => COL.house.push(c)); COL.house._src = src;
}
const _groundY = groundY;
groundY = function (x, z) { if (inHouse != null && z < -200 && Math.abs(x) < 8) return houseLevelY(x, z, player.y || 0); return _groundY(x, z); };
const _clearHouse = clearHouseInterior;
clearHouseInterior = function () { _clearHouse(); COL.house._src = null; };

/* ---------------- VOCES QUE MURMURAN ---------------- */
function strSeed(t) { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 9973; return h; }
function murmur(who, text, vol = 1) {
  const ac = ensureAC(); if (!ac || MASTER_VOL <= 0 || vol <= .02) return;
  const seed = strSeed(who || 'x');
  const base = 120 + (seed % 170), now = ac.currentTime;
  const n = clamp(Math.round(text.length / 6), 3, 16);
  for (let i = 0; i < n; i++) {
    const t = now + i * .09 + Math.random() * .025, f = base * (.85 + Math.random() * .55);
    try {
      const o = ac.createOscillator(), g = ac.createGain(), flt = ac.createBiquadFilter();
      o.type = i % 3 ? 'triangle' : 'square';
      o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (.85 + Math.random() * .35), t + .07);
      flt.type = 'bandpass'; flt.frequency.value = 600 + Math.random() * 1100; flt.Q.value = 1.4;
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.045 * vol * MASTER_VOL, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .08);
      o.connect(flt).connect(g).connect(ac.destination); o.start(t); o.stop(t + .1);
    } catch (e) { }
  }
}
function angelVoice() { [65.4, 98, 130.8, 196].forEach((f, i) => musicNote(f, 3.2, 'sine', .03 - i * .004)); noiseBurst(1.2, .02, 300); }
const _say = say;
say = function (who, text, life) {
  _say(who, text, life);
  if (who === 'Vaelion') angelVoice(); else if (who && !/Casa de|Sótano|Carro/.test(who)) murmur(who, text, 1);
};
const _floatText = floatText;
floatText = function (pos, text, color, life) {
  _floatText(pos, text, color, life);
  if (mode === 'play' && text && text.length > 6 && /[a-záéíóú]/i.test(text) && !/[💰⭐❤]/.test(text)) {
    const d = pos.distanceTo(camera.position); if (d < 18) murmur(text.slice(0, 4), text, (1 - d / 18) * .7);
  }
};
const _talkAngel = talkAngel;
talkAngel = function () { _talkAngel(); angelVoice(); };

/* ---------------- FAROLES QUE ILUMINAN DE NOCHE ---------------- */
const lampLights = []; let lampList = [], lampScanT = 0, lampAssignT = 0;
function dayFactor(hour) { const el = Math.sin((hour - 6) / 14 * Math.PI); return clamp(el * 3, 0, 1); }
function updNightLights(dt) {
  if (!lampLights.length) for (let i = 0; i < 8; i++) { const l = new THREE.PointLight(0xffb860, 0, 15, 1.6); scene.add(l); lampLights.push(l); }
  lampScanT -= dt;
  if (lampScanT <= 0) { lampScanT = 4; lampList = []; scene.traverse(o => { if (o.isMesh && o.material === lampMat && o.visible) lampList.push(o); }); }
  const hour = mode === 'play' ? S.hour : 11, night = 1 - dayFactor(hour);
  lampAssignT -= dt;
  if (lampAssignT <= 0) {
    lampAssignT = .4;
    const cp = camera.position, wp = new THREE.Vector3();
    const near = lampList.map(m => { m.getWorldPosition(wp); return { p: wp.clone(), d: wp.distanceToSquared(cp) }; }).sort((a, b) => a.d - b.d).slice(0, lampLights.length);
    lampLights.forEach((l, i) => { if (near[i]) { l.position.copy(near[i].p).add(new THREE.Vector3(0, -.3, 0)); l.userData.on = true; } else l.userData.on = false; });
  }
  lampLights.forEach(l => l.intensity = l.userData.on ? 1.8 * night : 0);
  if (night > .3) { hemi.intensity = Math.max(hemi.intensity, .32 + night * .22); hemi.color.setHex(0x9fb0e8); hemi.groundColor.setHex(0x2a2a3a); }
  else hemi.groundColor.setHex(0x4a3a2a);
}

/* ---------------- PUESTOS DEL PUEBLO ---------------- */
function ensureItems() { S.items = S.items || {}; }
const STALL_TEXT = {
  herbolaria: ['🌿 Herbolaria de Mencía', '«Hierbas del valle, cogidas con luna menguante. Más baratas que en tu estantería.»'],
  panaderia: ['🥖 Horno de Aldara', '«Pan de centeno, bollos de miel y pastas para los que esperan.»'],
  herreria: ['⚒️ Herrería de Guzmán', '«Hierro bueno, forjado a martillo. Lo que se rompe aquí, se rompe mal en otra parte.»'],
  rarezas: ['🔮 Rarezas de Tadeo', '«Cosas que no deberían venderse. Pero se venden.»'],
  pregonero: ['📜 Tablón del pregonero', 'Fray Berto lee en voz alta lo que le pagues. También bendice cosas, a su manera.'],
  carpinteria: ['🪚 Carpintería y cantería de Lope', '«Piedra del monte y roble viejo. Si quieres más clínica, aquí se encarga.»'],
};
function stallItems(id) {
  ensureItems();
  const it = [];
  const buy = (n, d, c, f, dis) => it.push({ n, d, c, f, dis });
  if (id === 'herbolaria') {
    Object.entries(REMEDIOS).forEach(([k, r]) => buy(`${r.i} ${r.n} ×3`, r.h, Math.round(r.p * 3 * .75), () => { S.stock[k] = (S.stock[k] || 0) + 3; }, typeof stockMax === 'function' && (S.stock[k] || 0) + 3 > stockMax() && 'No cabe en la estantería'));
    buy('🪻 Saquito de lavanda', 'Para la sala de espera: hoy los clientes aguantan un 25% más.', 30, () => { S.today.lavanda = true; }, S.today.lavanda && 'Ya puesta hoy');
  } else if (id === 'panaderia') {
    buy('🍯 Bollo de miel', 'Corres un 35% más durante 60 s.', 3, () => { player.boost = 60; });
    buy('🥨 Cesta de pastas', 'Para los que esperan: hoy la paciencia sube un 30%.', 25, () => { S.today.pastas = true; }, S.today.pastas && 'Ya hay pastas hoy');
    buy('🥧 Empanada de pastor', 'Te la comes en la plaza y la gente lo agradece: +2 de fama (una al día).', 12, () => { S.pop = clamp(S.pop + 2, 0, 100); S.today.empanadaHoy = true; }, S.today.empanadaHoy && 'Ya comiste hoy');
  } else if (id === 'herreria') {
    buy('🔪 Bisturí de plata', 'Para siempre: +10% de éxito en cada operación.', 450, () => { S.items.bisturi = true; }, S.items.bisturi && 'Ya lo tienes');
    buy('🐴 Herraduras de unicornio', 'Para siempre: el carro corre más.', 180, () => { S.items.herraduras = true; }, S.items.herraduras && 'Ya las tienes');
    const hasHosp = roomsOf('hosp').length > 0;
    buy('⛓️ Rejas forjadas', 'Amplía la hospitalización: +1 jaula al momento, sin esperar a mañana.', 320 + S.up.jaulas * 200, () => { S.up.jaulas++; rebuildBuildings(); }, (!hasHosp && 'Necesitas una sala de hospitalización') || (S.up.jaulas >= 3 && 'Jaulas al máximo'));
    buy('🔩 Instrumental forjado', 'Sube un nivel el instrumental del quirófano al momento.', 700 + S.up.instrumental * 500, () => { S.up.instrumental++; rebuildBuildings(); }, (!roomsOf('quirofano').length && 'Necesitas un quirófano') || (S.up.instrumental >= 3 && 'Al máximo'));
  } else if (id === 'rarezas') {
    buy('🧬 Muestra de ADN rara', 'Una muestra al azar: dorado, ónix, albino o, con suerte, una gema (cuarzo rosa, rubí o amatista).', 90, () => { const sp = pick(SP_IDS), v = Math.random() < .2 ? pick(['cuarzo', 'rubi', 'amatista']) : pick(['dorado', 'onix', 'albino']); const k = sp + '|' + v; S.samples[k] = (S.samples[k] || 0) + 1; toast(`🧬 ${ESPECIES[sp].n} ${VAR[v].n}`); });
    buy('🔥 Muestra de fénix', 'Muestra de fénix común. Dicen que hay quien busca uno dorado...', 140, () => { const k = 'fenix|comun'; S.samples[k] = (S.samples[k] || 0) + 1; });
    buy('🕯️ Incienso de eclosión', 'Los huevos que estén incubando tardan la mitad.', 120, () => { const now = Date.now(); S.eggs.forEach(e => { e.end = now + Math.max(0, e.end - now) / 2; }); }, !S.eggs.length && 'No hay huevos incubando');
    buy('🗺️ Mapa del valle', 'Un mapa viejo con anotaciones a mano.', 40, () => { ANGEL_PISTAS.slice(0, 3).forEach(addClue); }, ANGEL_PISTAS.slice(0, 3).every(c => S.clues.includes(c)) && 'Ya lo tienes');
  } else if (id === 'pregonero') {
    buy('📣 Pregonar la clínica', 'Mañana viene una cita más y ganas +3 de fama.', 120, () => { S.pregonDay = S.day + 1; S.pop = clamp(S.pop + 3, 0, 100); }, S.pregonDay === S.day + 1 && 'Ya pregonado para mañana');
    buy('🙏 Sermón de Fray Berto', 'Calma al pueblo: la inquietud baja 15 puntos (una vez al día).', 150, () => { S.sermonDay = S.day; addStress(-15); }, S.sermonDay === S.day && 'Ya predicó hoy');
  } else if (id === 'carpinteria') {
    buy('🏗️ Modo construcción', 'Ve la clínica desde arriba y coloca, mueve o derriba salas.', 0, () => { later(() => openPlanos(), 50); });
    buy('🔨 Encargar mejoras', 'Las mismas mejoras del tablón de la clínica, sótano incluido.', 0, () => { later(() => openUpgrades(), 50); });
    const n = S.obras.length;
    buy('⚡ Cuadrilla de noche', 'Termina hoy mismo todas las obras en curso.', 200 + n * 150, () => finishObrasNow(), !n && 'No hay obras en curso');
  }
  return it;
}
function finishObrasNow() {
  S.obras.forEach(o => { if (o.kind === 'room') S.rooms[o.slot] = o.type; else if (o.kind === 'up') S.up[o.id] = (S.up[o.id] || 0) + 1; });
  S.obras = []; rebuildBuildings(); toast('🏗️ La cuadrilla ha trabajado toda la noche: obras terminadas.', 'good');
}
function openStall(id) {
  ensureItems();
  const [title, intro] = STALL_TEXT[id];
  const items = stallItems(id);
  openModal(`<h2>${title}</h2><p class="lorep">${intro}</p><p>Tienes <b>${Math.floor(S.money)} 💰</b>.</p>
    <div class="grid">${items.map((it, i) => `<div class="item"><div class="t"><b>${it.n}</b><br>${it.d}</div>${it.dis ? `<small>${it.dis}</small>` : `<button data-st="${i}" ${S.money < it.c ? 'disabled' : ''}>${it.c ? it.c + ' 💰' : 'Abrir'}</button>`}</div>`).join('')}</div>`);
  murmur(id, intro, .8);
  $('#mbox').querySelectorAll('[data-st]').forEach(b => b.onclick = () => {
    const it = items[+b.dataset.st]; if (S.money < it.c) return;
    S.money -= it.c; if (it.c) { S.today.spent += it.c; SFX.buy(); }
    it.f(); if (it.c) { toast(`Comprado: ${it.n}`, 'good'); openStall(id); }
  });
}
const _patienceMax2 = patienceMax;
patienceMax = function () { return _patienceMax2() * (S.today && S.today.pastas ? 1.3 : 1) * (S.today && S.today.lavanda ? 1.25 : 1); };
const _dailyLimit = dailyLimit;
dailyLimit = function () { return _dailyLimit() + (S.pregonDay === S.day ? 1 : 0); };
const _todayTarget2 = todayTarget;
todayTarget = function () { const t = _todayTarget2(); return t >= 999 ? t : t + (S.pregonDay === S.day ? 1 : 0); };
const _performSurgery = performSurgery;
performSurgery = function (p, R, sel) {
  if (!(S.items && S.items.bisturi)) return _performSurgery(p, R, sel);
  S.up.instrumental += 1; try { return _performSurgery(p, R, sel); } finally { S.up.instrumental -= 1; }
};

/* ---------------- CUEVA DEL ÁNGEL: solo resplandor hasta abrir el sello ---------------- */
const _refreshAngelGate = refreshAngelGate;
refreshAngelGate = function () {
  _refreshAngelGate();
  const open = !!(S && S.angelGateOpen);
  if (angelObj) angelObj.visible = open;
  angelCritters.forEach(c => c.m.visible = open);
};

/* ---------------- ENGANCHE AL BUCLE ---------------- */
const _updateCircleColliders = updateCircleColliders;
updateCircleColliders = function () {
  _updateCircleColliders();
  angelCritters.forEach(c => COL.circles.push({ x: c.m.position.x, z: c.m.position.z, r: .6 }));
  STALL_NPCS.forEach(n => COL.circles.push({ x: n.p.position.x, z: n.p.position.z, r: .34 }));
  if (!driving && carMesh) { const fx2 = Math.sin(car.yaw), fz2 = Math.cos(car.yaw); for (const k of [-1.2, 0, 1.2, 3.2]) COL.circles.push({ x: car.x + fx2 * k, z: car.z + fz2 * k, r: k === 3.2 ? .8 : 1.15 }); }
};
const _driveCar = driveCar;
driveCar = function (dt) {
  if (S.items && S.items.herraduras && (keys.KeyW || keys.ArrowUp) && car.speed > 0) car.speed += 3 * dt;
  _driveCar(dt);
};
const _stepL = step;
step = function (dt) {
  _stepL(dt);
  updNightLights(dt);
  syncHouseColliders();
  if (mode === 'play' && S && !S.angelGateOpen) { angelSpawnT = Math.max(angelSpawnT, 3); if (angelObj && angelObj.visible) refreshAngelGate(); }
  if (inHouse != null && houseGrp && houseGrp.userData.cat) houseGrp.userData.cat.children[1].rotation.y = Math.sin(T * .8) * .5;
  STALL_NPCS.forEach(n => { if (!n.lookT || T > n.lookT) { n.lookT = T + rnd(2, 5); n.p.userData.head.rotation.y = rnd(-.5, .5); } });
};
const _startGame2 = startGame;
startGame = function (fresh) { _startGame2(fresh); ensureItems(); cleanupLabRooms(); rebuildBuildings(); refreshAngelGate(); };

/* ---------------- depuración: ?sotano&nuevo  ?casa=1&arriba  ?noche ---------------- */
const _dh3 = debugHooks;
debugHooks = function () {
  _dh3();
  const q = new URLSearchParams(location.search); if (!q.has('sim')) return;
  if (q.has('sotano')) { S.up.sotano = 1; rebuildBuildings(); goDownBasement(); }
  if (q.has('arriba')) setTimeout(() => { teleport(4.1, -303.4, Math.PI / 2); player.y = HS.Y2; for (let i = 0; i < 6; i++) step(1 / 20); }, 700);
  if (q.has('puesto')) openStall(q.get('puesto'));
};
// depuración: ?bajar → anda del pueblo al valle por la carretera y vuelve
(function () {
  const _dh4 = debugHooks;
  debugHooks = function () {
    _dh4();
    const q = new URLSearchParams(location.search); if (!q.has('bajar')) return;
    const walk = (dir, n) => { keys.KeyW = true; let st = 0, lx = 0, lz = 0; for (let i = 0; i < n; i++) { const tz = player.z + 4 * dir; const tx = tz > SHELF_S ? roadX(tz) : PASS_X; player.yaw = Math.atan2(-(tx - player.x), -(tz - player.z)); step(1 / 20); if (Math.abs(player.x - lx) + Math.abs(player.z - lz) < .002) st++; lx = player.x; lz = player.z; if (dir > 0 && player.z > 100) break; if (dir < 0 && player.z < 25) break; } keys.KeyW = false; return st; };
    teleport(PASS_X, 28, Math.PI);
    const s1 = walk(1, 1500), p1 = `${player.x.toFixed(1)},${player.z.toFixed(1)}`;
    const s2 = walk(-1, 1500), p2 = `${player.x.toFixed(1)},${player.z.toFixed(1)}`;
    document.title = `BAJAR ${p1} atascos ${s1} · SUBIR ${p2} atascos ${s2}`; toast(document.title);
  };
})();
