/* lore19.js · pedido 11-12: G11 parque, G12 pozo, I1 casa propia (sin el gato bugueado), I2 cama para dormir,
   I3 sótano secreto (día 10, a medianoche), I4 criaturas low poly HD, I5 barrio noble en la montaña con alcalde.
   Depuración: ?casa19 ?cama19 ?nota19 ?sotano19 ?parque19 ?pozo19 ?noble19[=mirador|alcalde|rampa] ?lp19=0 (modelos viejos) */
const Q19 = new URLSearchParams(location.search);
const L19 = { built: false, in: null, ret: null, grp: null, cellarPets: [], swing: null, nobles: [], mayor: null, zz: [] };

/* =====================================================================
   1. I5 · terreno: explanada del barrio alto, rampa excavada y tajo delantero
   ===================================================================== */
const NB19 = { x1: -64, x2: -8, z1: -84, z2: -46, y: 16, A: { x: 46, z: -31.2 }, B: { x: -14, z: -52 }, gw: 3.2 };
const RT19 = (NB19.x2 - NB19.A.x) / (NB19.B.x - NB19.A.x);   // fracción de la rampa en la que se entra a la explanada
function rampInfo19(x, z) {
  const ax = NB19.A.x, az = NB19.A.z, dx = NB19.B.x - ax, dz = NB19.B.z - az, L2 = dx * dx + dz * dz;
  const raw = ((x - ax) * dx + (z - az) * dz) / L2, t = clamp(raw, 0, 1);
  return { raw, t, d: Math.hypot(x - (ax + dx * t), z - (az + dz * t)) };
}
const _terrainH19 = terrainH;
terrainH = function (x, z) {
  let h = _terrainH19(x, z);
  if (z >= SHELF_N || z < -100 || x < -95 || x > 75) return h;
  const ox = Math.max(NB19.x1 - x, 0, x - NB19.x2), oz = Math.max(NB19.z1 - z, 0, z - NB19.z2), dr = Math.hypot(ox, oz);
  if (dr < 7) h = lerp(h, NB19.y, 1 - ease(clamp(dr / 7, 0, 1)));
  if (z > NB19.z2) { const cap = NB19.y * (SHELF_N - z) / (SHELF_N - NB19.z2) + ox * 1.4; if (h > cap) h = cap; }   // tajo: el barrio se ve desde la plaza
  const r = rampInfo19(x, z);
  // J1-J4: franja de 9,5 m exactamente en el plano de la rampa (así ninguna celda de la malla de 4 m asoma ni deja huecos bajo el empedrado)
  if (r.raw > -.2 && r.raw < 1.2 && r.d < 16) h = lerp(h, NB19.y * clamp(r.raw / RT19, 0, 1), 1 - ease(clamp((r.d - 9.5) / 6.5, 0, 1)));
  return h;
};
function inNoble19(x, z) {
  if (x > NB19.x1 + 1.2 && x < NB19.x2 - 1.2 && z > NB19.z1 + 1.2 && z < NB19.z2 - .9) return true;
  const r = rampInfo19(x, z); return r.raw >= -.06 && r.raw <= 1.02 && r.d < 4.4;
}
function nobleClear19(x, z, m = 4) {
  if (x > NB19.x1 - m && x < NB19.x2 + m && z > NB19.z1 - m && z < SHELF_N) return true;
  const r = rampInfo19(x, z); return r.raw > -.15 && r.raw < 1.15 && r.d < 7 + m;
}
const _walkBlocked19 = walkBlocked;
walkBlocked = function (nx, nz, ox, oz) {
  if (oz < -200) return _walkBlocked19(nx, nz, ox, oz);
  const shelf = (x, z) => Math.abs(x) <= 82 && z >= -31 && z <= SHELF_S;
  const nIn = inNoble19(nx, nz), oIn = inNoble19(ox, oz);
  if (nIn && (oIn || shelf(ox, oz))) return false;
  if (oIn && !nIn) return !shelf(nx, nz);
  return _walkBlocked19(nx, nz, ox, oz);
};

/* =====================================================================
   2. ganchos de buildTown: hueco en la valla, sin rocas ni pinos en el camino, sin árbol dentro de tu casa
   ===================================================================== */
const _buildTown19 = buildTown;
buildTown = function () {
  const _bx = bx, _cb = colBox, _rock = rock, _pine = pine, _tree = tree, G = NB19.A.x, gw = NB19.gw;
  bx = function (p, w, h, d, col, x, y, z, e) {
    if (z === -30.6 && w === .14 && Math.abs(x - G) < gw) return new THREE.Mesh();
    if (z === -30.6 && w === 166) { const l = (G - gw) + 83, r = 83 - (G + gw); _bx(p, l, h, d, col, -83 + l / 2, y, z, e); return _bx(p, r, h, d, col, G + gw + r / 2, y, z, e); }
    return _bx(p, w, h, d, col, x, y, z, e);
  };
  colBox = function (list, x, z, w, d, tag) {
    if (z === -30.8 && w === 170) { _cb(list, (-85 + G - gw) / 2, z, G - gw + 85, d, tag); _cb(list, (G + gw + 85) / 2, z, 85 - G - gw, d, tag); return; }
    return _cb(list, x, z, w, d, tag);
  };
  rock = function (st, x, z, s, y) { if (y == null && nobleClear19(x, z, 2)) return; return _rock(st, x, z, s, y); };
  pine = function (st, x, z, s) { if (nobleClear19(x, z, 8)) return; return _pine(st, x, z, s); };
  tree = function (st, L, x, z, s, y) { if (x === -70 && z === 13) return; return _tree(st, L, x, z, s, y); };
  try { _buildTown19(); } finally { bx = _bx; colBox = _cb; rock = _rock; pine = _pine; tree = _tree; }
  safe17('lore19-obra', build19);
};

/* =====================================================================
   3. piezas
   ===================================================================== */
const STONE19 = 0x9a948a;
function woodBench19(st, L, x, z, ry) {
  const g = grp(st, x, 0, z); g.rotation.y = ry;
  bx(g, 1.9, .1, .5, 0x7a4e2e, 0, .48, 0); bx(g, 1.9, .42, .08, 0x6b4428, 0, .82, -.22);
  [-.8, .8].forEach(s => { bx(g, .14, .48, .14, 0x5a3820, s, .24, .15); bx(g, .14, .9, .14, 0x5a3820, s, .45, -.2); bx(g, .1, .08, .5, 0x5a3820, s, .7, 0); });
  const c = Math.abs(Math.sin(ry)) > .5; colBox(L, x, z, c ? .6 : 2, c ? 2 : .6);
}
function oldLantern19(st, dyn, L, x, z, y = 0) {
  bx(st, .16, 2.6, .16, 0x5a3820, x, y + 1.3, z); bx(st, .5, .1, .1, 0x5a3820, x + .2, y + 2.55, z);
  bx(st, .04, .3, .04, 0x2a2a2a, x + .4, y + 2.4, z);
  const l = new THREE.Mesh(BOX, lampMat); l.scale.set(.26, .34, .26); l.position.set(x + .4, y + 2.1, z); dyn.add(l);
  bx(st, .34, .06, .34, 0x2a2a2a, x + .4, y + 2.3, z); bx(st, .3, .05, .3, 0x2a2a2a, x + .4, y + 1.91, z);
  colBox(L, x, z, .3, .3);
}
function fenceRun19(st, L, x1, z1, x2, z2) {   // valla de madera baja entre dos puntos (eje x o z)
  const len = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(len / 2)), alongX = Math.abs(x2 - x1) > Math.abs(z2 - z1);
  for (let i = 0; i <= n; i++) { const x = lerp(x1, x2, i / n), z = lerp(z1, z2, i / n); bx(st, .16, 1.0, .16, 0x5a3820, x, .5, z); bx(st, .2, .08, .2, 0x4a2e18, x, 1.02, z); }
  const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
  [.75, .4].forEach(y => bx(st, alongX ? len : .07, .09, alongX ? .07 : len, 0x7a4e2e, mx, y, mz));
  colBox(L, mx, mz, alongX ? len : .4, alongX ? .4 : len);
}
function flowerBed19(st, L, x, z, w, d) {
  bx(st, w + .3, .3, d + .3, tmat('stone', .5), x, .15, z); bx(st, w, .1, d, tmat('dirt', .5), x, .32, z);
  const cols = [0xe0507a, 0xffd23a, 0xf4f0e6, 0xd0302a, 0x9a5ad0, 0xff8a3a];
  for (let i = 0; i < w * d * 2.2; i++) { const fx = x + srnd(-w / 2 + .2, w / 2 - .2), fz = z + srnd(-d / 2 + .2, d / 2 - .2); bx(st, .07, .3, .07, 0x4a8a3a, fx, .48, fz); bx(st, .2, .16, .2, pick(cols), fx, .66, fz); }
  colBox(L, x, z, w + .3, d + .3);
}
function stoneStatue19(st, L, x, z, sp, y = 0, s = 1.5, ry = 0) {
  bx(st, 2.2, .5, 2.2, tmat('ashlar', .5), x, y + .25, z); bx(st, 1.6, 1.3, 1.6, tmat('ashlar', .5), x, y + 1.15, z); bx(st, 1.9, .2, 1.9, tmat('ashlar', .5), x, y + 1.9, z);
  const m = makePetMesh({ sp, color: STONE19 }); m.scale.setScalar(s); m.position.set(x, y + 2.0, z); m.rotation.y = ry;
  const sm = mat(STONE19); m.traverse(o => { if (o.isMesh) o.material = sm; }); st.add(m);
  colBox(L, x, z, 2.3, 2.3);
}

/* =====================================================================
   4. G11 · parque · G12 · pozo
   ===================================================================== */
const PARK19 = { x1: 27, x2: 51, z1: 17.5, z2: 28.8 };
function buildPark19(st, dyn, L) {
  const { x1, x2, z1, z2 } = PARK19, cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
  // vallas con dos entradas: al oeste (hacia la plaza) y al norte (entre las casas)
  fenceRun19(st, L, x1, z1, x1, cz - 1.4); fenceRun19(st, L, x1, cz + 1.4, x1, z2);
  fenceRun19(st, L, x1, z2, x2, z2); fenceRun19(st, L, x2, z1, x2, z2);
  fenceRun19(st, L, x1, z1, 32.6, z1); fenceRun19(st, L, 35.4, z1, x2, z1);
  [[x1, cz - 1.4], [x1, cz + 1.4], [32.6, z1], [35.4, z1]].forEach(([x, z]) => { bx(st, .3, 1.5, .3, 0x4a2e18, x, .75, z); bx(st, .42, .14, .42, 0x3a2414, x, 1.55, z); });
  signMesh(st, 'PARQUE DEL ROBLE', 2.6, .45, x1 - .3, 1.95, cz, -Math.PI / 2, { size: 40, bg: '#cfe0a0' });
  bx(st, .12, 1.6, .12, 0x4a2e18, x1 - .3, 1.0, cz - 1.25); bx(st, .12, 1.6, .12, 0x4a2e18, x1 - .3, 1.0, cz + 1.25);
  // caminos de grava en cruz
  bx(st, x2 - x1, .03, 1.8, tmat('dirt', .5, 0xe8dcc0), cx, .02, cz); bx(st, 1.8, .03, z2 - z1, tmat('dirt', .5, 0xe8dcc0), 34, .02, cz);
  // estatua del grifo en el centro del cruce
  stoneStatue19(st, L, 34, cz, SP_IDS.includes('grifo') ? 'grifo' : SP_IDS[0], 0, 1.4, -Math.PI / 2);
  // macizos de flores
  flowerBed19(st, L, 30, 19.9, 3.4, 2.2); flowerBed19(st, L, 30, 26.6, 3.4, 2.2); flowerBed19(st, L, 39, 26.6, 4.5, 2.2); flowerBed19(st, L, 39, 19.9, 4.5, 2.2);
  // roble grande con columpio de cuerda
  const ox = 46.5, oz = 22.5;
  tree(st, L, ox, oz, 1.9);
  bx(st, 3.4, .3, .3, tmat('bark', 1), ox - 1.6, 4.0, oz + .1);
  const sw = grp(dyn, ox - 2.6, 3.9, oz + .1); L19.swing = sw;
  [-.4, .4].forEach(s => bx(sw, .04, 3.25, .04, 0xc8b080, s, -1.65, 0));
  bx(sw, 1.0, .08, .38, 0x7a4e2e, 0, -3.3, 0);
  // bancos de madera, faroles de aceite y setos
  woodBench19(st, L, 42.5, 18.6, 0); woodBench19(st, L, 30, 23.3 - 1.4, Math.PI / 2 * 0); woodBench19(st, L, 39, 23.6 + 1.6, Math.PI);
  oldLantern19(st, dyn, L, 32.4, cz - 1.4); oldLantern19(st, dyn, L, 35.6, cz + 1.4); oldLantern19(st, dyn, L, 49.6, z2 - 1.2);
  for (let x = x1 + 1; x < x2 - 1; x += 1.6) if (Math.abs(x - 34) > 2) bx(st, 1.4, .8, .8, 0x3f7a3a, x, .4, z2 - .7);
}
const WELL19 = { x: -36, z: 22.5 };
function buildWell19(st, dyn, L) {
  const { x, z } = WELL19;
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 1.0, 10, 1, true), tmat('ashlar', .5)); ring.material.side = THREE.DoubleSide; ring.position.set(x, .5, z); st.add(ring);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.3, .16, 5, 12), mat(0x8a8378)); lip.rotation.x = Math.PI / 2; lip.position.set(x, 1.02, z); st.add(lip);
  const wat = new THREE.Mesh(new THREE.CircleGeometry(1.15, 12), mat(0x14262e)); wat.rotation.x = -Math.PI / 2; wat.position.set(x, .35, z); st.add(wat);
  [-1, 1].forEach(s => { bx(st, .2, 2.6, .2, 0x5a3820, x + s * 1.25, 1.3, z); });
  gableRoof(st, x, z, 3.2, 2.4, 2.55, .9, tmat('shingle', 1), tmat('timber', .5));
  bx(st, 2.7, .12, .12, 0x4a2e18, x, 2.0, z);                          // eje del torno
  bx(st, .08, .4, .08, 0x3a2414, x + 1.45, 1.8, z); bx(st, .3, .08, .08, 0x3a2414, x + 1.58, 1.62, z);   // manivela
  bx(st, .03, .9, .03, 0xc8b080, x, 1.5, z);
  const bk = new THREE.Mesh(new THREE.CylinderGeometry(.2, .16, .3, 8), mat(0x6b4428)); bk.position.set(x, .95, z); dyn.add(bk);
  bx(st, 1.4, .05, .9, tmat('stone', .5), x, .02, z + 1.9);
  colBox(L, x, z, 2.8, 2.8);
  signMesh(st, 'POZO DE LOS DESEOS', 2.2, .4, x, 2.75, z + 1.25, 0, { size: 36, bg: '#e9d8b0' });
  hitbox(dyn, 2.8, 2.0, 2.8, x, 1, z, { label: () => S.l19 && S.l19.wellDay === S.day ? 'Pozo de los deseos · ya has pedido hoy' : 'Pozo de los deseos · echar una moneda (1 💰)', action: wishWell19 });
}
function wishWell19() {
  ensure19();
  if (S.l19.wellDay === S.day) { say('El pozo', 'El agua sigue quieta. Un deseo al día, dicen las viejas.', 3); return; }
  if (S.money < 1) { toast('No tienes ni una moneda para el pozo.'); return; }
  S.money -= 1; S.l19.wellDay = S.day; SFX.coin && SFX.coin();
  const r = Math.random();
  if (r < .1) { S.money += 12; say('El pozo', 'Sube el cubo... y dentro hay unas monedas viejas. ¿Un regalo o un despiste? +12 💰', 4); }
  else if (r < .35) { S.pop = clamp(S.pop + 1, 0, 100); say('Una vecina que pasaba', '«Si echas monedas al pozo, es que crees en el pueblo». +1 ⭐', 4); }
  else if (r < .6) { addStress(-3); say('El pozo', 'Se oye la moneda tocar el agua muy, muy abajo. Te quedas más tranquilo. El pueblo también.', 4); }
  else say('El pozo', pick(['Plof. Nada. Bueno, a lo mejor mañana.', 'Del fondo sube un eco que parece una risa. Será el viento.', 'Tu moneda brilla un segundo antes de hundirse.']), 4);
  if (typeof updHud === 'function') updHud();
}

/* =====================================================================
   5. I5 · barrio alto: camino, mansiones, alcaldía, jardín y nobles
   ===================================================================== */
function coneRoof19(st, x, y, z, r, h, col) {
  const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), tmat('roofSlate', 1, col || 0xffffff)); c.position.set(x, y + h / 2, z); c.castShadow = true; st.add(c);
  bx(st, .06, .8, .06, 0xd8b040, x, y + h + .3, z);
}
function manor19(st, dyn, L, x, z, w, d, o = {}) {
  const y = NB19.y, f = 1, floors = o.floors || 2, fh = 3.6, H = floors * fh, tint = o.tint || 0xfff2e0;
  const stoneM = tmat('ashlar', .5, tint), trim = 0xe8e0d0;
  wall(st, L, w, H, d, stoneM, x, y + H / 2, z);
  for (let k = 1; k <= floors; k++) bx(st, w + .3, .22, d + .3, trim, x, y + k * fh, z);   // cornisas
  bx(st, w + .5, .5, d + .5, tmat('ashlar', 1, 0xc8c0b0), x, y + .25, z);                   // zócalo
  gableRoof(st, x, z, w + .8, d + .8, y + H + .1, 3.0, tmat('roofSlate', 1), stoneM);
  // torres en las esquinas delanteras
  if (o.towers) [-1, 1].forEach(s => {
    const tx = x + s * (w / 2), tz = z + f * d / 2;
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, H + 2, 8), stoneM); tw.position.set(tx, y + (H + 2) / 2, tz); tw.castShadow = true; st.add(tw);
    coneRoof19(st, tx, y + H + 2, tz, 1.6, 3.4, 0xd8d0ff); colBox(L, tx, tz, 2.6, 2.6);
    windowAt(st, tx, y + H - 1, tz + 1.22, 1, { w: .6, h: 1.0, frame: trim });
  });
  const fz = z + f * d / 2;
  // ventanales con dintel y balcón de hierro en el piso alto
  const nW = Math.max(2, Math.floor((w - 2) / 2.6));
  for (let k = 0; k < floors; k++) for (let i = 0; i < nW; i++) {
    const wx = x - (w - 2.6) / 2 + i * (w - 2.6) / (nW - 1);
    if (k === 0 && Math.abs(wx - x) < 1.6) continue;
    windowAt(st, wx, y + k * fh + 1.9, fz, f, { w: 1.1, h: 1.8, frame: trim, shutter: k ? null : o.shutter, flowers: k === 1 });
    bx(st, 1.5, .25, .3, trim, wx, y + k * fh + 3.0, fz + .12);
  }
  [-w / 4, w / 4].forEach(dz => windowSide(st, x - w / 2, y + fh + 1.9, z + dz * .5, -1, { w: 1.1, h: 1.8, frame: trim }));
  [-w / 4, w / 4].forEach(dz => windowSide(st, x + w / 2, y + fh + 1.9, z + dz * .5, 1, { w: 1.1, h: 1.8, frame: trim }));
  const bw = Math.min(5, w - 3), bz = fz + .7;
  bx(st, bw, .14, 1.3, trim, x, y + fh + .1, bz);
  bx(st, bw, .06, .06, 0x2a2a2a, x, y + fh + 1.1, bz + .6);
  for (let i = 0; i <= 12; i++) bx(st, .04, 1.0, .04, 0x2a2a2a, x - bw / 2 + i * bw / 12, y + fh + .62, bz + .6);
  // J5: barandilla también en los lados del balcón
  [-1, 1].forEach(sd => { const sx = x + sd * bw / 2; bx(st, .06, .06, 1.2, 0x2a2a2a, sx, y + fh + 1.1, bz); for (let i = 0; i < 5; i++) bx(st, .04, 1.0, .04, 0x2a2a2a, sx, y + fh + .62, bz - .55 + i * .23); });
  // portón doble con escalinata y escudo
  bx(st, 2.6, 3.4, .3, tmat('ashlar', 1, 0xe0d8c8), x, y + 1.7, fz + .1);
  bx(st, .95, 2.7, .12, o.door || 0x5a2a1a, x - .5, y + 1.45, fz + .28); bx(st, .95, 2.7, .12, o.door || 0x5a2a1a, x + .5, y + 1.45, fz + .28);
  bx(st, .1, .1, .06, ACC.gold, x - .12, y + 1.45, fz + .37); bx(st, .1, .1, .06, ACC.gold, x + .12, y + 1.45, fz + .37);
  for (let s = 0; s < 3; s++) bx(st, 3.4 - s * .3, .18, .5, tmat('ashlar', .5, 0xd8d0c0), x, y + .09 + s * .18, fz + 1.4 - s * .4);
  const sh = grp(st, x, y + fh + .62, fz + .7 + .68);   // J7: el escudo cuelga de la barandilla del balcón y ya no tapa el nombre
  bx(sh, .9, 1.0, .08, o.arms || 0x8a1a2a, 0, 0, 0); bx(sh, .9, .25, .1, ACC.gold, 0, .35, 0); bx(sh, .25, .25, .1, ACC.gold, 0, -.1, 0);
  // estandarte
  if (o.banner) [-1, 1].forEach(s => { bx(st, .08, 2.6, .08, 0x2a2a2a, x + s * 2.2, y + fh + 1.4, fz + .3); bx(dyn, .9, 1.9, .04, o.banner, x + s * 2.2, y + fh + .9, fz + .36); });
  // chimeneas
  [-1, 1].forEach(s => bx(st, .8, 2.6, .8, stoneM, x + s * w / 3, y + H + 2.2, z - d / 5));
  if (o.label) signMesh(st, o.label, 3.4, .55, x, y + 3.15, fz + .3, 0, { size: 40, bg: '#f4ecd8', border: '#5a3a14' });
  return { door: new THREE.Vector3(x, y, fz + 1.9) };
}
function buildNoble19(st, dyn, L) {
  const y = NB19.y, G = NB19.A.x;
  // portal de piedra en la valla de la montaña
  [-1, 1].forEach(s => { bx(st, .9, 4.0, .9, tmat('ashlar', .5), G + s * (NB19.gw + .3), 2.0, -30.6); colBox(L, G + s * (NB19.gw + .3), -30.6, 1.0, 1.0); });
  bx(st, NB19.gw * 2 + 1.8, .7, 1.0, tmat('ashlar', .5), G, 4.3, -30.6);
  signMesh(st, 'BARRIO ALTO · ALCALDÍA', 4.4, .6, G, 4.3, -30.05, 0, { size: 40, bg: '#d8c8f0', border: '#3a2a54' });
  // camino empedrado por la rampa con bordillos y faroles
  const ax = NB19.A.x, az = NB19.A.z, dx = NB19.B.x - ax, dz = NB19.B.z - az, len = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz), seg = 2.4;
  const nx = dz / len, nz = -dx / len;
  const sEnd = len * RT19, paveM = tmat('stone', .5, 0xf0e8dc);
  // J1-J4: la rampa es un plano inclinado; una sola losa continua y bordillos continuos (antes eran losas sueltas con meshH)
  { const rise = NB19.y, pitch = Math.atan2(rise, sEnd), sl = Math.hypot(sEnd, rise), cx = ax + dx / len * sEnd / 2, cz = az + dz / len * sEnd / 2;
    const slab = (w, h, off, lift, L, sh = 0) => { const k = bx(st, w, h, L, paveM, cx + nx * off + dx / len * sh, rise / 2 + lift - h / 2 / Math.cos(pitch) + sh * Math.tan(pitch), cz + nz * off + dz / len * sh); k.material = off ? tmat('ashlar', 1) : paveM; k.rotation.order = 'YXZ'; k.rotation.y = yaw; k.rotation.x = -pitch; return k; };
    slab(5.2, .3, 0, .05, sl + 1.2, -.45);   // un poco más larga por abajo: se mete en el suelo
    bx(st, 5.2, .1, 2.2, paveM, ax + dx / len * (sEnd + .9), rise + .01, az + dz / len * (sEnd + .9)).rotation.y = yaw;
    [-1, 1].forEach(sd => slab(.3, .6, sd * 2.75, .27, sl - 1.6));
    // faldón bajo los bordillos: tapa cualquier rendija entre la rampa y la ladera
    // (el lado del pueblo, sd=+1, va pegado a la valla y queda en alto al principio: muro de contención hasta el suelo)
    slab(.22, 1.6, -2.9, -.3, sl - 1.6); slab(.4, 3, 2.85, -.1, sl - 1.6);
  }
  for (let s = 0; s < sEnd + .6; s += seg) {
    const t = Math.min(1, s / len), px = ax + dx * t, pz = az + dz * t;
    if (Math.round(s / seg) % 5 === 2) { const sd = Math.round(s / seg) % 10 === 2 ? 1 : -1; const lx = px + nx * sd * 3.3, lz = pz + nz * sd * 3.3; oldLantern19(st, dyn, L, lx, lz, meshH(lx, lz)); }
  }
  { const ex = ax + dx * RT19, ez = az + dz * RT19;   // pilares donde la rampa se une a la plaza
    [-1, 1].forEach(sd => { const px = ex + nx * sd * 2.9, pz = ez + nz * sd * 2.9; bx(st, .7, 1.3, .7, tmat('ashlar', .5, 0xf0e8dc), px, y + .65, pz); bx(st, .85, .14, .85, 0xe8e0d0, px, y + 1.37, pz); colBox(L, px, pz, .7, .7); }); }
  // suelo empedrado del barrio, de borde a borde, y paseo hasta la plaza
  bx(st, NB19.x2 - NB19.x1 + 1, .1, NB19.z2 - NB19.z1 - 2, paveM, (NB19.x1 + NB19.x2) / 2 + .5, y + .01, (NB19.z1 + NB19.z2) / 2);
  // balaustrada del mirador (borde sur) y muretes laterales
  for (let x = NB19.x1 + 1.5; x <= NB19.x2 - 1.5; x += 1.1) bx(st, .22, .8, .22, 0xe8e0d0, x, y + .4, NB19.z2 - 1);
  bx(st, NB19.x2 - NB19.x1 - 3, .16, .4, 0xe8e0d0, (NB19.x1 + NB19.x2) / 2, y + .88, NB19.z2 - 1);
  colBox(L, (NB19.x1 + NB19.x2) / 2, NB19.z2 - 1, NB19.x2 - NB19.x1 - 3, .5);
  bx(st, .5, 1.1, NB19.z2 - NB19.z1 - 3, tmat('ashlar', .5), NB19.x1 + 1.4, y + .55, (NB19.z1 + NB19.z2) / 2 - .5);
  // edificios
  manor19(st, dyn, L, -56, -76, 10, 9, { door: 0x2a3a5a, arms: 0x1a3a6a, shutter: 0x2a4a6a, banner: 0x1a3a6a, label: 'CASA DE LOS OSORIO' });
  manor19(st, dyn, L, -16, -76, 10, 9, { door: 0x3a4a2a, arms: 0x2a5a2a, shutter: 0x2a5a3a, banner: 0x2a5a2a, label: 'CASA DE LOS MENDOZA' });
  manor19(st, dyn, L, -56, -58, 9, 8, { door: 0x5a2a3a, arms: 0x6a1a3a, tint: 0xffe8d8, label: 'CASA DE LOS AYALA' });
  const pal = manor19(st, dyn, L, -36, -77, 15, 10, { floors: 3, towers: true, door: 0x4a1a1a, arms: 0x8a1a2a, banner: 0x8a1a2a, tint: 0xfff6e8, label: 'ALCALDÍA' });
  // torre del reloj de la alcaldía
  bx(st, 3, 4, 3, tmat('ashlar', .5, 0xfff6e8), -36, y + 3 * 3.6 + 3.6, -79); coneRoof19(st, -36, y + 3 * 3.6 + 5.6, -79, 2.4, 3.6, 0xd8d0ff);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(.9, 16), mat(0xf4ecd8)); clk.position.set(-36, y + 3 * 3.6 + 3.8, -77.48); st.add(clk);
  bx(st, .08, .7, .04, 0x1a1a1a, -36, y + 3 * 3.6 + 4.05, -77.44); bx(st, .5, .08, .04, 0x1a1a1a, -35.8, y + 3 * 3.6 + 3.8, -77.44);
  // jardín: fuente con estatua del fundador, setos y parterres
  const gx = -34, gz = -60;
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, .7, 12), tmat('ashlar', .5, 0xf0e8dc)); basin.position.set(gx, y + .35, gz); st.add(basin);
  const w2 = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, .1, 12), waterMat); w2.position.set(gx, y + .66, gz); w2.userData.keep = true; dyn.add(w2);
  bx(st, .7, 1.6, .7, tmat('ashlar', .5, 0xf0e8dc), gx, y + 1.1, gz);
  const fnd = makePerson({ coat: STONE19, skin: STONE19, hair: STONE19, shirt: STONE19, pants: STONE19, cloak: STONE19, hatStyle: 1, beard: true, glasses: false, hasCloak: true });
  fnd.traverse(o => { if (o.isMesh) o.material = mat(0xb0aaa0); }); fnd.scale.setScalar(1.2); fnd.position.set(gx, y + 1.9, gz); fnd.rotation.y = 0; st.add(fnd);
  colBox(L, gx, gz, 6.8, 6.8);
  [[-41, -60], [-27, -60]].forEach(([x, z]) => flowerBed19Y(st, L, x, z, 4, 6, y));
  for (let x = -50; x <= -20; x += 1.5) if (Math.abs(x - gx) > 3) { bx(st, 1.3, .9, .9, 0x2f6a32, x, y + .45, -68); }
  colBox(L, -42.5, -68, 15.5, .9); colBox(L, -24.5, -68, 9.5, .9);
  [[-49, -52], [-20, -52], [-49, -66], [-20, -66]].forEach(([x, z]) => { const t = bx(st, .9, 3.2, .9, 0x2a5a2e, x, y + 1.6, z); colBox(L, x, z, 1, 1); bx(st, .5, .6, .5, 0x2a5a2e, x, y + 3.5, z); });
  [[-30, -53.5, Math.PI], [-38, -53.5, Math.PI], [-46, -60, Math.PI / 2]].forEach(([x, z, r]) => woodBench19Y(st, L, x, z, r, y));
  [[-46, -50], [-24, -50], [-46, -70], [-26, -70], [-12, -56]].forEach(([x, z]) => oldLantern19(st, dyn, L, x, z, y));
  // J8: sin cartel en el mirador
  // el alcalde y tres nobles que pasean
  const may = makePerson({ coat: 0x5a1a2a, shirt: 0x2a1a3a, pants: 0x1a1a1a, hair: 0xd8d8d8, beard: true, glasses: true, hatStyle: 1, cloak: 0x1a1a1a });
  const ch = may.userData.body; bx(ch, .5, .06, .05, ACC.gold, 0, 1.45, .24); bx(ch, .16, .16, .05, ACC.gold, 0, 1.3, .25);
  may.position.set(-36, y, -70.4); dyn.add(may); L19.mayor = may;
  hitbox(dyn, 1.2, 2.2, 1.2, -36, y + 1.1, -70.4, { label: () => mayorHome19() ? 'Alcaldía · llamar a la puerta' : 'Don Álvaro de Villaseca, alcalde · hablar', action: talkMayor19 });
  const route = [[-44, -55], [-24, -55], [-24, -64.5], [-44, -64.5]];
  [[0x3a2a5a, 0], [0x6a4a1a, 1.3], [0x2a5a4a, 2.6]].forEach(([coat, off], i) => {
    const p = makePerson({ coat, hatStyle: i === 1 ? 2 : 1, hasCloak: false });
    p.position.set(route[i][0], y, route[i][1]); dyn.add(p);
    L19.nobles.push({ p, k: (i + 1) % 4, wait: off, route });
  });
}
function flowerBed19Y(st, L, x, z, w, d, y) { const g = grp(st, 0, y, 0); flowerBed19(g, L, x, z, w, d); }
function woodBench19Y(st, L, x, z, r, y) { const g = grp(st, 0, y, 0); woodBench19(g, L, x, z, r); }
function mayorHome19() { return S.hour < 8 || S.hour >= 21; }
const MAYOR_LINES = {
  calm: ['El pueblo está tranquilo y los impuestos entran. Así me gusta, doctor.', 'Mi abuelo fundó este barrio. Las criaturas eran cosa de cuentos. Hasta que llegó usted.', 'Le veo trabajar desde el mirador. Su clínica se ve muy bien desde aquí arriba.'],
  nervous: ['Los vecinos están nerviosos y vienen a quejarse a MI puerta. Haga algo, doctor.', 'Otro susto así y tendré que cerrar la plaza. No me obligue.', 'Le pido discreción. Lo que pasa en su sótano... que se quede en su sótano.'],
};
function talkMayor19() {
  ensure19();
  if (mayorHome19()) { say('Alcaldía', 'Nadie abre. A estas horas, Don Álvaro no recibe.', 3); return; }
  const m = S.l19.mayor, calm = (S.stress || 0) < 45, l = S.l19;
  let first = '';
  if (!m.met) { m.met = 1; S.money += 100; first = `<p class="lorep">«Así que usted es el famoso veterinario. Bienvenido al Barrio Alto. Tome: cien monedas del consistorio para su clínica. No me haga arrepentirme.»</p><p><b>+100 💰</b></p>`; }
  const line = pick(calm ? MAYOR_LINES.calm : MAYOR_LINES.nervous);
  const subOk = !m.angry && S.day - (m.sub || -99) >= 7, calmOk = m.calmDay !== S.day;
  openModal(`<h2>🎩 Don Álvaro de Villaseca, alcalde</h2>${first}<p class="lorep">«${line}»</p>
    <p>Pueblo: <b>${calm ? 'tranquilo' : 'inquieto'}</b> · Día ${S.day}</p>
    <div class="row">
      <button id="b19Sub" ${subOk ? '' : 'disabled'}>📜 Pedir una subvención${m.angry ? ' (no te recibe para eso)' : subOk ? '' : ' (cada 7 días)'}</button>
      <button id="b19Calm" ${calmOk ? '' : 'disabled'}>📢 Que hable al pueblo (60 💰)</button>
      ${l.ledger && !m.ledgerDone ? '<button id="b19Led">🗝️ Preguntarle por el sótano</button>' : ''}
    </div>`);
  const b1 = $('#b19Sub'); if (b1) b1.onclick = () => {
    if (!calm) { openModal(`<h2>🎩 El alcalde</h2><p class="lorep">«¿Dinero? ¿Con el pueblo así de nervioso? Tranquilíceme a los vecinos y hablamos.»</p>`); return; }
    m.sub = S.day; const v = 60 + Math.round((S.pop || 0) * 1.2); S.money += v; SFX.coin && SFX.coin();
    openModal(`<h2>🎩 El alcalde</h2><p class="lorep">«Por los servicios prestados al pueblo.» Firma con una pluma de oro y te da una bolsa.</p><p><b>+${v} 💰</b></p>`);
  };
  const b2 = $('#b19Calm'); if (b2) b2.onclick = () => {
    if (S.money < 60) { toast('No tienes 60 💰 para el pregón del alcalde.'); return; }
    S.money -= 60; m.calmDay = S.day; addStress(-12);
    openModal(`<h2>📢 Pregón del alcalde</h2><p class="lorep">Don Álvaro baja a la plaza, se sube a un banco y suelta un discurso larguísimo sobre la paz, el orden y las criaturas «bajo control». Los vecinos se aburren tanto que se les pasa el miedo.</p><p><b>El pueblo se calma (−12 de inquietud).</b></p>`);
  };
  const b3 = $('#b19Led'); if (b3) b3.onclick = () => {
    openModal(`<h2>🗝️ El libro de cuentas</h2><p class="lorep">Le enseñas el libro con el sello de la alcaldía. Se pone blanco. «Baje la voz. Eso... eso es un asunto de Estado. Le propongo un trato: usted no ha visto nada, y su clínica tendrá un amigo en el Barrio Alto.»</p>
      <div class="row"><button id="b19Hush">🤐 Callar (+200 💰)</button><button id="b19Tell" class="sec">📣 Contárselo al pueblo (+6 ⭐)</button></div>`);
    $('#b19Hush').onclick = () => { m.ledgerDone = 'hush'; S.money += 200; closeModal(true); toast('🤐 Te guardas el secreto. +200 💰. El alcalde te sonríe demasiado.', 'good'); };
    $('#b19Tell').onclick = () => { m.ledgerDone = 'tell'; m.angry = true; S.pop = clamp(S.pop + 6, 0, 100); addStress(6); closeModal(true); toast('📣 El pueblo se entera de lo del sótano. +6 ⭐, pero el alcalde ya no te dará subvenciones.', 'good'); };
  };
}

/* =====================================================================
   6. I1 · casa del veterinario (fachada en la calle e interior propio)
   ===================================================================== */
const VH = { x: -72, z: 11, w: 9, d: 8, cx: -50, cz: -300, W: 10, D: 8, H: 3.4 };
function buildVetHouseExterior19(st, L) {
  const dynV = new THREE.Group(); townDyn.add(dynV);
  const n = HOUSES.length;
  house(st, dynV, L, VH.x, VH.z, VH.w, VH.d, 0, 0, 'roofSlate', -1, { shutter: 0xd06a1a, doorCol: 0x2a4a7a, tint: 0xffe8c8 });
  if (HOUSES.length > n) HOUSES.length = n;
  removeInteract(dynV);
  const fz = VH.z - VH.d / 2;
  signMesh(st, 'CASA DEL VETERINARIO', 3.0, .5, VH.x, 3.05, fz - .27, Math.PI, { size: 38, bg: '#e9a23b', border: '#5a2a0a' });
  bx(st, .5, .35, .05, ACC.gold, VH.x - 1.05, 1.6, fz - .2);
  // buzón y macetas de la entrada
  bx(st, .12, 1.1, .12, 0x2a2a2a, VH.x + 2.4, .55, fz - 1.4); bx(st, .4, .3, .5, 0xd06a1a, VH.x + 2.4, 1.2, fz - 1.4);
  [-1.6, 1.6].forEach(s => { bx(st, .5, .45, .5, 0xa0502a, VH.x + s, .22, fz - .6); bx(st, .45, .4, .45, 0x4a8a3a, VH.x + s, .6, fz - .6); });
  hitbox(dynV, 1.6, 2.6, .8, VH.x, 1.3, fz - .4, { label: () => 'Tu casa · entrar', action: () => enterVet19() });
}
function clear19() {
  if (L19.grp) { removeInteract(L19.grp); scene.remove(L19.grp); L19.grp = null; }
  L19.cellarPets = []; L19.zz = []; COL.house.length = 0; COL.house._src = null; L19.in = null;
}
function enterVet19(instant) {
  ensure19();
  const go = () => {
    if (inHouse != null) { clearHouseInterior(); inHouse = null; }
    clear19(); buildVetInterior19(); L19.in = 'vet';
    L19.ret = { x: VH.x, z: VH.z - VH.d / 2 - 1.5, yaw: 0 };
    if (instant) { teleport(VH.cx - 1.6, VH.cz - 1.2, Math.PI * .75); }
    else teleport(VH.cx, VH.cz + VH.D / 2 - 1.3, 0);
    player.y = 0;
    if (!instant) say('Tu casa', pick(['Huele a leña y a pomada de escamas.', 'Hogar, dulce hogar. Con olor a dragón, pero hogar.', 'Tus botas dejan barro en la alfombra. Como siempre.']), 3);
  };
  if (instant) go(); else { SFX.door(); fade(go); }
}
function exit19() {
  SFX.door();
  fade(() => {
    const r = L19.ret, was = L19.in, hIdx = S.l19 && S.l19.cellar;
    clear19();
    if (was === 'cellar') { buildHouseInterior(hIdx); inHouse = hIdx; teleport(TRAP19.x, TRAP19.z + 1.3, 0); player.y = 0; return; }
    if (r) teleport(r.x, r.z, r.yaw);
  });
}
function buildVetInterior19() {
  const g = L19.grp = new THREE.Group(), L = COL.house, { cx, cz, W, D, H } = VH;
  bx(g, W, .12, D, tmat('wood', .6), cx, -.06, cz); bx(g, W, .12, D, 0xdecda8, cx, H + .06, cz);
  [-3, 0, 3].forEach(dx => bx(g, .22, .26, D, 0x4a2e18, cx + dx, H - .1, cz));
  const pl = new THREE.PointLight(0xffd898, .9, 14); pl.position.set(cx, H - .5, cz); g.add(pl);
  const wm = tmat('plasterLime', .5);
  wall(g, L, W + .3, H, .3, wm, cx, H / 2, cz - D / 2 - .15); wall(g, L, W + .3, H, .3, wm, cx, H / 2, cz + D / 2 + .15);
  wall(g, L, .3, H, D, wm, cx - W / 2 - .15, H / 2, cz); wall(g, L, .3, H, D, wm, cx + W / 2 + .15, H / 2, cz);
  bx(g, W, 1, .05, tmat('wainscot', .5), cx, .5, cz - D / 2 + .03); bx(g, .05, 1, D, tmat('wainscot', .5), cx - W / 2 + .03, .5, cz); bx(g, .05, 1, D, tmat('wainscot', .5), cx + W / 2 - .03, .5, cz);
  [[-3, 1.8], [2.6, 1.8]].forEach(([x, y]) => { const w2 = new THREE.Mesh(BOX, winMat); w2.scale.set(1.2, 1.2, .05); w2.position.set(cx + x, y, cz + D / 2 - .02); g.add(w2); });
  // puerta de salida
  bx(g, 1.3, 2.4, .1, 0x2a4a7a, cx, 1.2, cz + D / 2 - .06); bx(g, .1, .1, .1, ACC.gold, cx + .45, 1.2, cz + D / 2 - .14);
  hitbox(g, 1.5, 2.5, .6, cx, 1.25, cz + D / 2 - .3, { label: () => 'Salir al pueblo', action: () => exit19() });
  // I2 · TU CAMA: con dosel, colcha naranja de la casa, luz cálida y zetas flotando
  const bxp = cx - 3.2, bzp = cz - 2.3;
  bx(g, 2.3, .5, 2.6, 0x4a2a14, bxp, .25, bzp); bx(g, 2.2, .28, 2.4, 0xf4ecd8, bxp, .62, bzp + .05);
  bx(g, 2.24, .14, 1.8, mat(0xe9a23b, .12), bxp, .8, bzp + .35); for (let i = 0; i < 3; i++) bx(g, 2.26, .02, .12, 0xb05a10, bxp, .88, bzp - .2 + i * .5);
  bx(g, .8, .22, .5, 0xffffff, bxp - .5, .86, bzp - .9); bx(g, .8, .22, .5, 0xffffff, bxp + .5, .86, bzp - .9);
  bx(g, 2.4, 1.4, .14, 0x4a2a14, bxp, 1.1, bzp - 1.3); bx(g, 1.2, .4, .06, ACC.gold, bxp, 1.5, bzp - 1.22);
  [[-1.1, -1.25], [1.1, -1.25], [-1.1, 1.25], [1.1, 1.25]].forEach(([a, b]) => bx(g, .14, 2.7, .14, 0x4a2a14, bxp + a, 1.35, bzp + b));
  bx(g, 2.4, .1, 2.7, 0x8a1a2a, bxp, 2.72, bzp);
  [[-1.15, 0], [1.15, 0]].forEach(([a]) => bx(g, .04, 1.4, 2.5, 0xa02a3a, bxp + a, 2.0, bzp));
  const bl = new THREE.PointLight(0xffa040, .8, 5); bl.position.set(bxp, 2.2, bzp); g.add(bl);
  for (let i = 0; i < 3; i++) { const z = signMesh(g, 'Z', .35, .35, bxp + .3 + i * .15, 1.6 + i * .3, bzp, 0, { size: 60, w: 96, h: 96, bg: '#ffe0a0', fg: '#8a4a00', glow: .6 }); z.userData.ph = i * 2.1; L19.zz.push(z); }
  colBox(L, bxp, bzp, 2.5, 2.8);
  hitbox(g, 2.6, 1.6, 2.9, bxp, .8, bzp, { label: () => `😴 Tu cama · dormir y terminar el día (${hourStr(S.hour % 24)})`, action: sleepHome19 });
  // chimenea con fuego
  bx(g, .8, 2.6, 2.0, tmat('ashlar', 1), cx + W / 2 - .4, 1.3, cz - 1.2); bx(g, .3, .6, 1.0, 0xff6a1a, cx + W / 2 - .78, .4, cz - 1.2, .9);
  const fl = new THREE.PointLight(0xff9a40, 1.0, 9); fl.position.set(cx + W / 2 - 1.5, 1, cz - 1.2); g.add(fl); L19.fire = fl;
  colBox(L, cx + W / 2 - .4, cz - 1.2, .9, 2.1);
  bx(g, 1.0, .6, 1.0, 0x8a1a2a, cx + 2.6, .3, cz - 1.2); bx(g, 1.0, .7, .2, 0x8a1a2a, cx + 2.6, .8, cz - 1.6); colBox(L, cx + 2.6, cz - 1.2, 1.1, 1.1);
  const rug = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ map: TEX.fabric, color: 0xffc080 })); rug.scale.set(3, .02, 2.4); rug.position.set(cx + 1.2, .01, cz - .4); g.add(rug);
  // escritorio con el diario del veterinario
  const dxp = cx + 3.0, dzp = cz + 3.4;   // junto a la ventana derecha, lejos de la puerta
  bx(g, 2.2, .08, .9, 0x6b4428, dxp, .82, dzp); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(g, .08, .8, .08, 0x5a3820, dxp + a, .4, dzp + b * .38));
  bx(g, .6, .06, .45, 0x7a2d14, dxp - .3, .89, dzp); bx(g, .55, .02, .4, 0xf4ecd8, dxp - .3, .93, dzp); bx(g, .06, .22, .06, 0xf4ecd8, dxp + .7, .97, dzp - .1); bx(g, .04, .06, .04, 0xffc040, dxp + .7, 1.11, dzp - .1, 1);
  bx(g, .45, .5, .45, 0x5a3820, dxp, .25, dzp - .7); colBox(L, dxp, dzp, 2.3, 1.0);
  hitbox(g, 2.3, 1.2, 1.0, dxp, .9, dzp, { label: () => '📔 Diario del veterinario · leer', action: diary19 });
  // estantería de frascos, armario y baúl
  bx(g, 1.8, 2.2, .45, 0x5a3820, cx - .6, 1.1, cz - D / 2 + .3); for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) bx(g, .2, .28, .2, pick([0x6a9a5a, 0xc06a3a, 0x8a5aa0, 0x3a7aa0, 0xe8c860]), cx - 1.3 + k * .35, .55 + r * .65, cz - D / 2 + .38);
  colBox(L, cx - .6, cz - D / 2 + .3, 1.8, .5);
  bx(g, .6, 2.3, 1.5, 0x6b4428, cx - W / 2 + .35, 1.15, cz + 1.6); colBox(L, cx - W / 2 + .35, cz + 1.6, .7, 1.5);
  bx(g, 1.1, .6, .6, 0x5a3820, cx - 2.9, .3, cz + .3); bx(g, 1.14, .1, .64, ACC.gold, cx - 2.9, .6, cz + .3); colBox(L, cx - 2.9, cz + .3, 1.2, .7);
  picMesh(g, paintTex[1], 1.2, .9, cx + 1.4, 2.2, cz - D / 2 + .05, 0);
  scene.add(g);
}
function sleepHome19() {
  if ((typeof activePatient !== 'undefined' && activePatient) || patients.some(p => p.state === 'treat' || p.state === 'toTable')) { toast('Termina primero con el paciente que está en camilla o yendo a consulta.'); return; }
  const go = () => { S.l19.wake = true; endDay(false); };
  if (S.hour < HORA_CIERRA) {
    openModal(`<h2>😴 ¿Irte ya a la cama?</h2><p>Son las ${hourStr(S.hour)}. La clínica cerrará: quien esté esperando se irá (−1 ⭐ cada uno) y se perderán las citas pendientes.</p>
      <div class="row"><button id="b19Y">😴 Dormir hasta mañana</button><button id="b19N" class="sec">Todavía no</button></div>`);
    $('#b19Y').onclick = go; $('#b19N').onclick = () => closeModal(true);
  } else go();
}
function diary19() {
  ensure19();
  const freed = Object.keys(S.l19.freed || {}).length;
  openModal(`<h2>📔 Diario del veterinario</h2>
    <p class="lorep">Día ${S.day}. Lo apunto todo, por si algún día alguien se lo cree.</p>
    <ul class="sum">
      <li>Criaturas creadas en el laboratorio: <b>${S.created || 0}</b></li>
      <li>Fama en el pueblo: <b>${Math.round(S.pop || 0)} ⭐</b></li>
      <li>Dinero ahorrado: <b>${Math.round(S.money)} 💰</b></li>
      <li>Pistas apuntadas: <b>${(S.clues || []).length}</b></li>
      ${S.l19.cellarSeen ? `<li>Criaturas liberadas del sótano: <b>${freed}/${CELLAR_N}</b></li>` : ''}
      ${S.l19.mayor.met ? '<li>Conozco al alcalde. Sonríe demasiado.</li>' : '<li>Dicen que en el Barrio Alto vive el alcalde. Se sube por el portón de la valla de la montaña.</li>'}
    </ul>`);
}

/* =====================================================================
   7. I3 · sótano secreto: nota el día 10 y trampilla que solo cede a medianoche
   ===================================================================== */
const TRAP19 = { x: 1.3, z: -301.6 };
const CEL = { cx: -100, cz: -300, W: 12, D: 9, H: 2.7 };
const CELLAR_N = 6;
function cellarHouseName19() { const h = HOUSES[S.l19.cellar]; return h ? h.ownerName : '?'; }
function cellarWhere19() {
  const h = HOUSES[S.l19.cellar]; if (!h) return '';
  const same = HOUSES.filter(o => o.face === h.face).sort((a, b) => a.door.x - b.door.x), n = same.indexOf(h) + 1;
  return `la ${n}.ª casa de la acera ${h.face > 0 ? 'norte' : 'sur'}, contando desde el oeste`;
}
function noteDay10() {
  S.l19.told = true;
  addClue(`Nota anónima: en casa de ${cellarHouseName19()} (${cellarWhere19()}) hay algo bajo el suelo. Ir a medianoche.`);
  openModal(`<h2>📜 Una nota bajo la puerta</h2>
    <p class="lorep">«Doctor: en casa de <b>${cellarHouseName19()}</b> guardan algo bajo el suelo que no debería estar ahí. Oigo llorar a las criaturas por las noches.<br><br>
    De día la trampilla no cede. Vaya esta noche, <b>sobre las 00:00</b>. Es ${cellarWhere19()}.<br><br>— Alguien que no puede hablar.»</p>
    <p><i>Lo apuntas en el Libro, pestaña Pistas.</i></p>`);
}
const _bhi19 = buildHouseInterior;
buildHouseInterior = function (idx) {
  _bhi19(idx);
  const g = houseGrp; if (!g) return;
  // I1: fuera el gato que se quedaba metido en el suelo del piso de arriba
  if (g.userData.cat) { g.userData.cat.parent && g.userData.cat.parent.remove(g.userData.cat); g.userData.cat = null; }
  if (!S || !S.l19 || idx !== S.l19.cellar || S.day < 10) return;
  const { x, z } = TRAP19;
  bx(g, 1.3, .04, 1.3, 0x3a2414, x, .02, z);
  for (let k = 0; k < 5; k++) bx(g, .22, .05, 1.2, 0x5a3820, x - .48 + k * .24, .04, z);
  bx(g, .3, .04, .06, 0x2a2a2a, x, .08, z + .3); bx(g, .06, .04, .3, 0x2a2a2a, x + .15, .08, z + .45);
  hitbox(g, 1.4, .6, 1.4, x, .3, z, {
    label: () => night19() ? '🕳️ Trampilla · bajar al sótano' : '🔒 Trampilla con candado (de día no cede)',
    action: () => {
      if (!night19()) { say('Trampilla', 'El candado no se mueve. La nota decía medianoche...', 3); return; }
      SFX.door(); fade(enterCellar19);
    },
  });
};
const _say19 = say;
say = function (who, text, life) { if (text === 'Hay un gato que te mira desde una viga.') text = 'Una vela casi gastada tiembla en la mesa.'; return _say19(who, text, life); };
function night19() { return S.hour >= 23.75; }
function enterCellar19() {
  ensure19();
  clearHouseInterior(); inHouse = null; clear19();
  buildCellar19(); L19.in = 'cellar';
  teleport(CEL.cx + CEL.W / 2 - 1.4, CEL.cz + CEL.D / 2 - 1.2, Math.PI * .25); player.y = 0;
  if (!S.l19.cellarSeen) { S.l19.cellarSeen = true; say('Sótano', 'Huele a paja húmeda y a miedo. Hay jaulas. Muchas jaulas.', 5); }
}
function buildCellar19() {
  const g = L19.grp = new THREE.Group(), L = COL.house, { cx, cz, W, D, H } = CEL;
  bx(g, W, .12, D, tmat('dirt', .5), cx, -.06, cz); bx(g, W, .2, D, 0x2a2018, cx, H + .1, cz);
  for (let x = -5; x <= 5; x += 2.5) bx(g, .3, .3, D, 0x3a2414, cx + x, H - .15, cz);
  const wm = tmat('ashlarDark', .5);
  wall(g, L, W + .4, H, .4, wm, cx, H / 2, cz - D / 2 - .2); wall(g, L, W + .4, H, .4, wm, cx, H / 2, cz + D / 2 + .2);
  wall(g, L, .4, H, D, wm, cx - W / 2 - .2, H / 2, cz); wall(g, L, .4, H, D, wm, cx + W / 2 + .2, H / 2, cz);
  for (let i = 0; i < 14; i++) bx(g, srnd(.6, 1.4), .04, srnd(.6, 1.4), tmat('straw', 1), cx + srnd(-5, 5), .02, cz + srnd(-3.8, 3.8));
  // escalera de mano de vuelta a la casa
  const lx = cx + W / 2 - .5, lz = cz + D / 2 - .6;
  [-.3, .3].forEach(s => bx(g, .08, H + .3, .08, 0x5a3820, lx + s, H / 2, lz));
  for (let k = 0; k < 7; k++) bx(g, .6, .06, .06, 0x5a3820, lx, .3 + k * .38, lz);
  bx(g, 1.2, .1, 1.2, 0x1a1008, lx, H + .02, lz);
  hitbox(g, 1.0, 2.4, .8, lx, 1.2, lz, { label: () => 'Subir a la casa', action: () => exit19() });
  // antorchas
  [[-5.6, -2], [-5.6, 2], [5.6, -2], [0, -4.3]].forEach(([x, z], i) => {
    const sx = x > 5 ? -1 : x < -5 ? 1 : 0;
    bx(g, .1, .5, .1, 0x3a2414, cx + x + sx * .1, 1.6, cz + z + (sx ? 0 : .1));
    bx(g, .16, .2, .16, 0xff7a1a, cx + x + sx * .1, 1.95, cz + z + (sx ? 0 : .1), 1);
    const tl = new THREE.PointLight(0xff8a30, 1.5, 11); tl.position.set(cx + x + sx * .5, 2, cz + z + (sx ? 0 : .5)); tl.userData.ph = i; g.add(tl); L19.zz.push(tl);
  });
  const fill = new THREE.PointLight(0xffb070, .7, 16); fill.position.set(cx, H - .4, cz); g.add(fill);
  // jaulas con criaturas encerradas
  const spots = [[-4.2, -3], [-1.6, -3], [1.0, -3], [3.6, -3], [-4.3, .4], [-4.3, 3]];
  _seed = 9100 + (S.l19.cellar || 0) * 7;
  spots.forEach(([x, z], i) => {
    const jx = cx + x, jz = cz + z, sp = SP_IDS[(i * 3 + (S.l19.cellar || 0)) % SP_IDS.length];
    bx(g, 1.8, .08, 1.6, tmat('straw', 1), jx, .04, jz);
    if (S.l19.freed[i]) {   // jaula abierta y vacía
      for (let b = 0; b < 3; b++) bx(g, .05, 1.4, .05, 0x5a6468, jx - .85 + b * .2, .7, jz + .78);
      const door = bx(g, .9, 1.4, .05, 0x4a5458, jx + .5, .7, jz + 1.1); door.rotation.y = -1.1;
    } else for (let b = 0; b < 9; b++) bx(g, .05, 1.4, .05, 0x5a6468, jx - .85 + b * .21, .7, jz + .78);
    for (let b = 0; b < 9; b++) bx(g, .05, 1.4, .05, 0x5a6468, jx - .85 + b * .21, .7, jz - .78);
    [-1, 1].forEach(s => { for (let b = 0; b < 7; b++) bx(g, .05, 1.4, .05, 0x5a6468, jx + s * .88, .7, jz - .7 + b * .23); });
    bx(g, 1.85, .06, 1.65, 0x5a6468, jx, 1.42, jz);
    bx(g, .4, .1, .3, 0x6a6a6a, jx + .4, .1, jz - .4);   // cuenco vacío
    colBox(L, jx, jz, 1.9, 1.7);
    if (S.l19.freed[i]) return;
    const pet = makePetMesh({ sp, color: colorOf(sp, 'comun') }); pet.scale.setScalar(.5); pet.position.set(jx, .1, jz); pet.rotation.y = rnd(-.6, .6); pet.userData.sick = true; g.add(pet);
    L19.cellarPets.push(pet);
    hitbox(g, 1.9, 1.5, 1.8, jx, .75, jz, { label: () => `🔓 Liberar al ${ESPECIES[sp].n.toLowerCase()} enjaulado`, action: () => freeCellar19(i, sp) });
  });
  // mesa con el libro de cuentas y cadenas en la pared
  const tx = cx + 2.6, tz = cz + 1.6;
  bx(g, 1.8, .08, 1.0, 0x5a3820, tx, .8, tz); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(g, .08, .8, .08, 0x4a2e18, tx + a * .8, .4, tz + b * .4));
  bx(g, .6, .08, .45, 0x6a1a1a, tx - .2, .88, tz); bx(g, .25, .02, .2, 0xc02020, tx - .05, .93, tz + .05);
  bx(g, .06, .22, .06, 0xf4ecd8, tx + .6, .95, tz); bx(g, .04, .06, .04, 0xffc040, tx + .6, 1.09, tz, 1);
  colBox(L, tx, tz, 1.9, 1.1);
  hitbox(g, 1.9, 1.2, 1.1, tx, .9, tz, { label: () => '📕 Libro de cuentas · leer', action: ledger19 });
  for (let k = 0; k < 6; k++) bx(g, .08, .08, .14, 0x4a4a4a, cx + 5.75, 2.1 - k * .14, cz - 3.4);
  scene.add(g);
}
function ledger19() {
  ensure19();
  if (!S.l19.ledger) { S.l19.ledger = true; addClue('El libro del sótano lleva el sello de la alcaldía: las criaturas se venden en el Barrio Alto.'); }
  openModal(`<h2>📕 Libro de cuentas</h2><p class="lorep">Columnas de nombres de criaturas, fechas y precios. «Grifo joven: 300. Unicornio sin cuerno: 120. Kitsune (dos colas): 450.»<br><br>
    Al pie de cada página, el mismo lacre rojo: <b>el sello de la alcaldía</b>. Y una nota: «Entregar en el Barrio Alto, de noche. Discreción. — Á. de V.»</p>
    <p><i>Quizá deberías hacerle una visita al alcalde.</i></p>`);
}
function freeCellar19(i, sp) {
  ensure19();
  if (S.l19.freed[i]) return;
  S.l19.freed[i] = true;
  SFX.creature && SFX.creature(sp, 'happy'); SFX.heal && SFX.heal();
  addStress(-3); S.pop = clamp(S.pop + 2, 0, 100);
  const h = HOUSES[S.l19.cellar];
  if (h) spawnReleased({ sp, color: colorOf(sp, 'comun') }, false, { x: h.door.x + rnd(-2, 2), z: h.door.z + h.face * 2.5 });
  const n = Object.keys(S.l19.freed).length;
  const p = player, pos = new THREE.Vector3(p.x, 1, p.z);
  clear19(); buildCellar19(); L19.in = 'cellar'; teleport(p.x, p.z, p.yaw);
  burst && burst(pos, [0x8fe07a, 0xffffff], 14);
  if (n >= CELLAR_N) { S.pop = clamp(S.pop + 5, 0, 100); toast(`🔓 ¡Has liberado a las ${CELLAR_N} criaturas del sótano! +5 ⭐ extra. Ahora corretean por el pueblo.`, 'good'); }
  else toast(`🔓 Liberas al ${ESPECIES[sp].n.toLowerCase()}. Sale corriendo escaleras arriba (+2 ⭐). Quedan ${CELLAR_N - n}.`, 'good');
}

/* =====================================================================
   8. I4 · criaturas low poly HD: cada bloque pasa a ser un sólido facetado y biselado
   ===================================================================== */
const LP19 = (() => {
  const src = new THREE.IcosahedronGeometry(1, 1), p = src.attributes.position, e = .55;
  for (let i = 0; i < p.count; i++) {
    const f = v => Math.sign(v) * Math.pow(Math.abs(v), e) * .5;
    p.setXYZ(i, f(p.getX(i)), f(p.getY(i)), f(p.getZ(i)));
  }
  src.computeVertexNormals();
  const uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) + .5; uv[i * 2 + 1] = p.getY(i) + .5; }
  src.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); src.computeBoundingSphere();
  return src;
})();
function lowPoly19(root) {
  if (Q19.get('lp19') === '0') return root;
  root.traverse(o => {
    if (!o.isMesh || o.geometry !== BOX || o.material === hitMat) return;
    const s = o.scale; if (Math.min(s.x, s.y, s.z) < .035 && Math.max(s.x, s.y, s.z) < .1) return;   // brillos de los ojos: siguen igual
    o.geometry = LP19;
  });
  return root;
}
const _buildCreature19 = buildCreature;
buildCreature = function (f, color, opts) { return lowPoly19(_buildCreature19(f, color, opts)); };
for (const k in thumbCache) delete thumbCache[k];

/* =====================================================================
   9. estado, obra y bucle
   ===================================================================== */
function ensure19() {
  if (!S) return;
  const l = S.l19 = S.l19 || {};
  l.freed = l.freed || {}; l.mayor = l.mayor || {};
  if (l.cellar == null && HOUSES.length) { const c = HOUSES.map((h, i) => i).filter(i => !HOUSES[i].hasCage); l.cellar = c.length ? c[Math.floor(Math.random() * c.length)] : 0; }
}
function build19() {
  if (L19.built || !townDyn) return;
  L19.built = true;
  const st = new THREE.Group(), dyn = new THREE.Group(), L = COL.town;
  townDyn.add(dyn);
  _seed = 4219;
  buildVetHouseExterior19(st, L);
  buildPark19(st, dyn, L);
  buildWell19(st, dyn, L);
  buildNoble19(st, dyn, L);
  scene.add(mergeGroup(st));
  if (typeof NAV !== 'undefined') NAV.dirty = true;
}
function upd19(dt) {
  ensure19();
  const t = performance.now() / 1000;
  if (S.day >= 10 && !S.l19.told && !ui && inHouse == null && !L19.in && S.hour < 23 && !S.ended) noteDay10();
  if (L19.swing) L19.swing.rotation.x = Math.sin(t * 1.4) * .32;   // J9: adelante y atrás (las cuerdas están en x)
  L19.zz.forEach(z => { if (z.isLight) { z.intensity = 1.3 + Math.sin(t * 9 + z.userData.ph * 3) * .12 + Math.random() * .08; return; } const k = (t * .4 + z.userData.ph / 6.3) % 1; z.position.y = 1.5 + k * 1.1; z.material.opacity = 1 - k; z.material.transparent = true; });
  if (L19.fire) L19.fire.intensity = .9 + Math.sin(t * 11) * .15 + Math.random() * .1;
  L19.cellarPets.forEach(p => animCreature(p, t));
  // barrio alto: alcalde y nobles (de noche, a casa)
  const away = mayorHome19(), near = Math.hypot(player.x + 30, player.z + 62) < 140;
  if (L19.mayor) { L19.mayor.visible = !away; if (near && !away) { L19.mayor.rotation.y = Math.atan2(player.x - L19.mayor.position.x, player.z - L19.mayor.position.z) * .6; animPerson(L19.mayor, t, false, dt); } }
  L19.nobles.forEach(n => {
    n.p.visible = !away; if (away || !near) return;
    if (n.wait > 0) { n.wait -= dt; animPerson(n.p, t, false, dt); return; }
    const [tx, tz] = n.route[n.k], pos = n.p.position, dx = tx - pos.x, dz = tz - pos.z, d = Math.hypot(dx, dz);
    if (d < .2) { n.k = (n.k + 1) % n.route.length; n.wait = rnd(1, 4); return; }
    const v = Math.min(d, 1.1 * dt); pos.x += dx / d * v; pos.z += dz / d * v; n.p.rotation.y = Math.atan2(dx, dz);
    animPerson(n.p, t, true, dt);
  });
}
const _step19 = step;
step = function (dt) {
  _step19(dt);
  if (mode === 'play' && S) safe17('lore19', () => upd19(dt));
};
const _newDay19 = newDay;
newDay = function () {
  const wake = S && S.l19 && S.l19.wake;
  if (L19.in) clear19();
  _newDay19();
  if (wake) { S.l19.wake = false; safe17('lore19-despertar', () => { enterVet19(true); say('Tu casa', 'Te despiertas en tu cama. Fuera ya cantan los basiliscos.', 4); }); }
};

/* =====================================================================
   10. depuración
   ===================================================================== */
(function () {
  if (!Q19.has('sim')) return;
  const run = () => {
    ensure19(); build19();
    if (Q19.has('casa19')) enterVet19(true);
    if (Q19.has('v19')) { const v = Q19.get('v19').split(',').map(Number); teleport(v[0], v[1], v[2]); player.pitch = v[3] || 0; }
    if (Q19.has('cama19')) { enterVet19(true); teleport(VH.cx + .6, VH.cz + .9, .87); player.pitch = -.2; }
    if (Q19.has('nota19')) { S.day = 10; S.l19.told = false; }
    if (Q19.has('sotano19')) { S.day = Math.max(S.day, 10); S.hour = 24.2; enterCellar19(); player.pitch = -.15; if (Q19.get('sotano19') === 'vista') teleport(CEL.cx + 3, CEL.cz + 2.6, .75); }
    if (Q19.has('trampilla19')) { S.day = 10; S.hour = +(Q19.get('trampilla19') || 12); enterHouse(S.l19.cellar); setTimeout(() => { teleport(TRAP19.x - 1.6, TRAP19.z + 2.2, Math.PI * .8); player.pitch = -.5; }, 900); }
    if (Q19.has('lpzoo19')) { const ids = SP_IDS.slice(0, 6); ids.forEach((sp, i) => { const m = makePetMesh({ sp, color: colorOf(sp, 'comun') }); m.position.set(-4.5 + i * 1.8, 0, 26); m.rotation.y = .6; townDyn.add(m); }); teleport(0, 30.5, 0); player.pitch = -.18; }
    if (Q19.has('test19')) { S.hour = 21; enterVet19(true); sleepHome19(); const b = $('#bSleep'); console.log('T19 modal', !!b); if (b) b.click(); console.log('T19 despierta', L19.in, S.day, player.x.toFixed(1), player.z.toFixed(1)); S.day = 10; S.hour = 24.1; enterCellar19(); const m0 = S.money; freeCellar19(0, SP_IDS[0]); console.log('T19 liberadas', Object.keys(S.l19.freed).length, 'mascotas', L19.cellarPets.length); ledger19(); closeModal(); S.hour = 10; talkMayor19(); console.log('T19 alcalde', S.money - m0, !!$('#b19Led')); $('#b19Calm').click(); console.log('T19 calma ok', S.l19.mayor.calmDay === S.day); closeModal(); exit19(); }
    if (Q19.has('parque19')) { teleport(24, 23.2, -Math.PI / 2); player.pitch = -.08; }
    if (Q19.has('pozo19')) { teleport(WELL19.x + 4, WELL19.z + 4.5, .72); player.pitch = -.12; }
    if (Q19.has('casafuera19')) { teleport(VH.x + 3, -1, Math.PI * .85); player.pitch = .05; }
    const nb = Q19.get('noble19');
    if (Q19.has('noble19')) {
      if (nb === 'mirador') { teleport(-34, -48.5, Math.PI); player.pitch = -.2; }
      else if (nb === 'alcalde') { teleport(-36, -65.5, 0); player.pitch = .02; }
      else if (nb === 'rampa') { teleport(NB19.A.x, -24, 0); player.pitch = .05; }
      else if (nb === 'subir') { teleport(NB19.A.x, NB19.A.z + 3, 0); setTimeout(() => {}, 0); L19.dbgTurn = 1.237; }
      else if (nb === 'plaza') { teleport(-3, 14, 0); player.pitch = .22; }
      else { teleport(-14, -50, Math.PI * 1.6 + Math.PI); player.pitch = .05; }
    }
    if (Q19.has('dbg19')) { for (const k in COL) { if (!Array.isArray(COL[k])) continue; COL[k].forEach(c => { if (c.x1 !== undefined && c.x1 < 47 && c.x2 > 45 && c.z1 < -30 && c.z2 > -32) console.log('HIT19', k, c.x1, c.x2, c.z1, c.z2, c.tag); if (c.r && Math.hypot(c.x - 46, c.z + 30.5) < 2) console.log('CIRC19', k, c.x, c.z, c.r); }); }
 const p = { x: 45.5, z: -31.8 }; console.log('DBG19 wb', walkBlocked(45.5, -31.8, 45.8, -30.8), 'in', inNoble19(45.5, -31.8), 'cols', COL.town.filter(c => c.x1 < 46 && c.x2 > 45 && c.z1 < -30 && c.z2 > -33).map(c => [c.x1.toFixed(1), c.x2.toFixed(1), c.z1.toFixed(1), c.z2.toFixed(1), c.tag].join(',')).join(' / ')); collide(p, .35); console.log('DBG19 collide', p.x, p.z); }
    if (Q19.has('walk19')) { keys.KeyW = true; for (let i = 0; i < +Q19.get('walk19'); i++) { if (i === 30 && L19.dbgTurn) player.yaw = L19.dbgTurn; step(1 / 20); if (i % 40 === 0) console.log('W19', i, player.x.toFixed(1), player.z.toFixed(1), (player.y || 0).toFixed(1), walkBlocked(player.x - .1, player.z - .1, player.x, player.z), inNoble19(player.x - .1, player.z - .1), godOn && godOn()); } keys.KeyW = false; console.log('POS19', player.x.toFixed(1), player.z.toFixed(1), (player.y || 0).toFixed(1)); }
    for (let i = 0; i < 4; i++) step(1 / 20);
  };
  addEventListener('load', () => setTimeout(() => safe17('lore19-debug', run), 700));
})();
