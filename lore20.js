/* lore20.js · pedido 11-12 noche: la ermita del desterrado.
   - Fuera las dos casas sueltas del valle al otro lado del río (world.js, valleyHouseHook).
   - En lo alto del barranco, la cabaña de Teodoro, el viejo guarda desterrado por el alcalde: valla, huerto, leñera,
     sendero escondido de tierra y piedras en zigzag que sube desde la orilla, e interior propio.
   - Teodoro sabe lo que vive en la cueva, pero no dice su nombre. Cada día suelta un poco más (y apunta pistas).
   Depuración: ?ermita20[=dentro|sendero|entrada|casa|valla|noche|charla] ?vh20 */
const Q20 = new URLSearchParams(location.search);
// 12-12: las partidas con mejoras por encima de su nivel máximo (p. ej. subidas con el admin) rompían el arranque
const _loadSave20 = loadSave;
loadSave = function () {
  const r = _loadSave20.apply(this, arguments);
  try { if (S && S.up) MEJORAS.forEach(m => { const mx = (m.c || []).length; if (mx && S.up[m.id] > mx) S.up[m.id] = mx; }); } catch (e) { console.warn('lore20 tope de mejoras', e); }
  return r;
};
const L20 = { in: null, grp: null, hm: null, hmIn: null, smoke: [], ret: null, Hh: null };

/* =====================================================================
   1. sitio: patio en lo alto del barranco y sendero en zigzag tallado en la ladera
   ===================================================================== */
const ERM = { x: -46, z: 155, W: 7, D: 6, H: 2.7, yard: { x1: -59, x2: -33, z1: 148.5, z2: 161.5 }, cx: -150, cz: -300, iW: 8, iD: 6.5, iH: 2.8 };
const PATH20 = [[-101, 141.2], [-78, 157], [-60.5, 152.8]];   // orilla → recodo escondido → portilla del patio
let PH20 = null;                                                // alturas de cada punto del sendero
function valleyHouseHook() { return true; }                     // world.js: ya no se ponen las casas sueltas del valle
const _terrainH20 = terrainH;
function initH20() {
  if (PH20) return;
  L20.Hh = _terrainH20(ERM.x, ERM.z);
  const lens = [0]; for (let i = 1; i < PATH20.length; i++) lens.push(lens[i - 1] + Math.hypot(PATH20[i][0] - PATH20[i - 1][0], PATH20[i][1] - PATH20[i - 1][1]));
  const h0 = _terrainH20(PATH20[0][0], PATH20[0][1]), tot = lens[lens.length - 1];
  PH20 = lens.map(l => lerp(h0, L20.Hh, l / tot));
}
function pathInfo20(x, z) {   // punto más cercano del sendero: distancia, altura objetivo y avance
  let best = null;
  for (let i = 0; i < PATH20.length - 1; i++) {
    const [ax, az] = PATH20[i], [bx2, bz2] = PATH20[i + 1], dx = bx2 - ax, dz = bz2 - az, L2 = dx * dx + dz * dz;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), d = Math.hypot(x - (ax + dx * t), z - (az + dz * t));
    if (!best || d < best.d) best = { d, h: lerp(PH20[i], PH20[i + 1], t), seg: i, t };
  }
  return best;
}
terrainH = function (x, z) {
  let h = _terrainH20(x, z);
  if (z < 128 || z > 172 || x < -112 || x > -24) return h;
  initH20();
  const Y = ERM.yard, ox = Math.max(Y.x1 - x, 0, x - Y.x2), oz = Math.max(Y.z1 - z, 0, z - Y.z2), dr = Math.hypot(ox, oz);
  if (dr < 3.5) h = lerp(h, L20.Hh, 1 - ease(clamp(dr / 3.5, 0, 1)));
  const p = pathInfo20(x, z);
  if (p.d < 12) h = lerp(h, p.h, 1 - ease(clamp((p.d - 7) / 5, 0, 1)));   // J15: repisa ancha y exacta (la malla es de 4 m)
  return h;
};
function nearErmita20(x, z, m) { initH20(); const Y = ERM.yard; return (x > Y.x1 - m && x < Y.x2 + m && z > Y.z1 - m && z < Y.z2 + m) || pathInfo20(x, z).d < 6 + m; }

/* =====================================================================
   2. obra: sin pinos ni rocas encima del sendero; luego la ermita
   ===================================================================== */
const _buildTown20 = buildTown;
buildTown = function () {
  const _pine = pine, _rock = rock;
  pine = function (st, x, z, s) { if (nearErmita20(x, z, 2)) return; return _pine(st, x, z, s); };
  rock = function (st, x, z, s, y) { if (nearErmita20(x, z, 1)) return; return _rock(st, x, z, s, y); };
  try { _buildTown20(); } finally { pine = _pine; rock = _rock; }
  safe17('lore20-obra', build20);
};

const DIRT20 = 0x7a5a3a;
function build20() {
  if (L20.built || !townDyn) return;
  L20.built = true; initH20();
  const st = new THREE.Group(), dyn = new THREE.Group(), L = COL.town, Y = L20.Hh;
  townDyn.add(dyn); _seed = 5120;
  const g = grp(st, 0, Y, 0), gd = grp(dyn, 0, Y, 0);
  const { x, z, W, D, H } = ERM;
  // ---- cabaña de piedra basta con tejado de tablillas viejas
  wall(g, L, W, H, D, tmat('stone', .5, 0xd8d0c0), x, H / 2, z);
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => bx(g, .45, H, .45, tmat('ashlar', 1, 0xc8c0b0), x + sx * (W / 2 - .1), H / 2, z + sz * (D / 2 - .1))));
  gableRoof(g, x, z, W + .8, D + .8, H, 2.0, tmat('shingle', 1, 0x9a8a7a), tmat('timber', .5, 0xc8b8a0));
  // musgo y tablillas sueltas en el tejado
  for (let i = 0; i < 7; i++) bx(g, srnd(.4, 1), .06, srnd(.3, .7), pick([0x4a6a2a, 0x5a7a3a, 0x6a5a48]), x + srnd(-3, 3), H + srnd(.4, 1.4), z + pick([-1, 1]) * srnd(.8, 1.8));
  // chimenea con humo
  bx(g, .8, 2.4, .8, tmat('stone', .5), x + 2.2, H + 1.6, z + 1.2); bx(g, 1, .16, 1, 0x3a342c, x + 2.2, H + 2.85, z + 1.2);
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0xb8b4ac, transparent: true, opacity: .5 })); s.userData.ph = i / 5; s.userData.keep = true; gd.add(s); L20.smoke.push(s); }
  L20.chim = { x: x + 2.2, y: H + 3, z: z + 1.2 };
  // puerta en la fachada oeste (la que da al sendero)
  const fx = x - W / 2;
  bx(g, .2, 2.5, 1.6, tmat('ashlar', 1, 0xc8c0b0), fx - .05, 1.25, z);
  bx(g, .12, 2.1, 1.05, 0x4a3018, fx - .12, 1.05, z); for (let k = 0; k < 3; k++) bx(g, .03, 2.0, .05, 0x2a1a0e, fx - .19, 1.05, z - .35 + k * .35);
  bx(g, .05, .08, .6, 0x2a2a2a, fx - .2, 1.6, z); bx(g, .05, .08, .6, 0x2a2a2a, fx - .2, .5, z);
  bx(g, 1.1, .16, 2, tmat('stone', .5), fx - .6, .08, z);
  hitbox(gd, .9, 2.4, 1.6, fx - .45, 1.2, z, { label: () => 'Cabaña de Teodoro · llamar y entrar', action: () => enterErmita20() });
  // ventanucos con contraventanas (de noche brillan)
  [[x - 1.4, z - D / 2 - .03, 0], [x + 1.4, z - D / 2 - .03, 0]].forEach(([wx, wz]) => { const w2 = new THREE.Mesh(BOX, winMat); w2.scale.set(.8, .7, .05); w2.position.set(wx, 1.6, wz); g.add(w2); bx(g, .12, .8, .08, 0x3a4a2a, wx - .5, 1.6, wz - .03); bx(g, .12, .8, .08, 0x3a4a2a, wx + .5, 1.6, wz - .03); bx(g, .95, .1, .14, 0x5a3820, wx, 1.2, wz - .05); });
  { const w3 = new THREE.Mesh(BOX, winMat); w3.scale.set(.05, .7, .8); w3.position.set(x + W / 2 + .03, 1.6, z - 1); g.add(w3); }
  // farol y banco junto a la puerta
  const lt = new THREE.Mesh(BOX, lampMat); lt.scale.set(.22, .3, .22); lt.position.set(fx - .4, 2.25, z - 1.2); gd.add(lt);
  bx(g, .35, .06, .06, 0x2a2a2a, fx - .2, 2.45, z - 1.2);
  woodBench19(g, L, fx - .7, z + 1.9, Math.PI / 2);
  // leñera, tajo con hacha y ristras de hierbas secándose
  const wx0 = x - 1, wz0 = z + D / 2 + .7;
  bx(g, 4, .12, 1.2, 0x5a3820, wx0, 2.0, wz0); [-1.9, 1.9].forEach(s => bx(g, .12, 2, .12, 0x4a2e18, wx0 + s, 1, wz0 + .5));
  for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .9, 6), mat(pick([0x8a6038, 0x7a5030, 0x9a7048]))); c.rotation.x = Math.PI / 2; c.position.set(wx0 - 1.6 + k * .38 + (r % 2) * .19, .17 + r * .3, wz0); g.add(c); }
  colBox(L, wx0, wz0, 4.1, 1.3);
  const cb = new THREE.Mesh(new THREE.CylinderGeometry(.4, .45, .6, 8), mat(0x7a5030)); cb.position.set(x - 5.5, .3, z + 4.2); g.add(cb); colBox(L, x - 5.5, z + 4.2, .9, .9);
  { // J16: hacha con el filo clavado en el tocón y el mango inclinado hacia arriba
    const ax = grp(g, x - 5.45, .6, z + 4.2); ax.rotation.y = .5;
    bx(ax, .24, .26, .05, 0x8a8a90, 0, .03, 0); bx(ax, .1, .1, .07, 0x6a6a70, -.12, .12, 0);   // hoja medio hundida y talón
    const hd = bx(ax, .85, .06, .06, 0x5a3820, -.12 - .38 * Math.cos(.55), .12 + .38 * Math.sin(.55), 0); hd.rotation.z = -.55;
    bx(g, .5, .02, .03, 0x3a2414, x - 5.45, .605, z + 4.2).rotation.y = .5;                     // la raja del tajo
  }
  for (let i = 0; i < 6; i++) { bx(g, .02, .35, .02, 0x6a5a40, x - 2 + i * .55, H - .25, z - D / 2 - .35); bx(g, .16, .3, .16, pick([0x5a7a3a, 0x7a8a4a, 0x8a6a3a]), x - 2 + i * .55, H - .55, z - D / 2 - .35); }
  bx(g, 3.6, .05, .05, 0x5a3820, x - .6, H - .08, z - D / 2 - .35);
  // huertecito y pozo de piedra seco
  bx(g, 4.5, .12, 3, tmat('dirt', .5), x + 8, .06, z + 3.5);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) bx(g, .35, .35, .35, pick([0x4a8a3a, 0x5a9a3a, 0x3a7a2a]), x + 6.1 + k * .75, .3, z + 2.5 + r * 1);
  colBox(L, x + 8, z + 3.5, 4.5, 3);
  const pw = new THREE.Mesh(new THREE.CylinderGeometry(.9, 1, .9, 10), tmat('stone', .5)); pw.position.set(x + 8, .45, z - 4); g.add(pw); colBox(L, x + 8, z - 4, 2, 2);
  bx(g, .1, 1.8, .1, 0x5a3820, x + 7.2, 1.3, z - 4); bx(g, .1, 1.8, .1, 0x5a3820, x + 8.8, 1.3, z - 4); bx(g, 1.8, .1, .1, 0x5a3820, x + 8, 2.15, z - 4);
  // amuletos colgados de un palo: huesecillos y piedras con un ojo pintado
  bx(g, .14, 2.6, .14, 0x4a2e18, -57.5, 1.3, 151); bx(g, 1.4, .08, .08, 0x4a2e18, -57.5, 2.5, 151);
  for (let i = 0; i < 5; i++) { bx(g, .015, .5, .015, 0x8a7a60, -58.1 + i * .3, 2.2, 151); bx(g, .1, .18, .06, i % 2 ? 0xe8e0d0 : 0x6a6a70, -58.1 + i * .3, 1.92, 151); }
  { const e = signMesh(g, '◉', .5, .5, -57.5, 1.4, 150.92, Math.PI, { size: 70, w: 96, h: 96, bg: '#6a6a70', fg: '#e8e0d0' }); }
  // ---- valla alrededor del patio con portilla al oeste
  const Yd = ERM.yard;
  fenceRun19(g, L, Yd.x1, Yd.z1, Yd.x2, Yd.z1); fenceRun19(g, L, Yd.x1, Yd.z2, Yd.x2, Yd.z2);
  fenceRun19(g, L, Yd.x2, Yd.z1, Yd.x2, Yd.z2);
  fenceRun19(g, L, Yd.x1, Yd.z1, Yd.x1, 151.4); fenceRun19(g, L, Yd.x1, 154.2, Yd.x1, Yd.z2);
  bx(g, .2, 1.4, .2, 0x4a2e18, Yd.x1, .7, 151.4); bx(g, .2, 1.4, .2, 0x4a2e18, Yd.x1, .7, 154.2);
  const gate = grp(g, Yd.x1, 0, 151.5); gate.rotation.y = -1.2;   // portilla entornada
  [.3, .75].forEach(yy => bx(gate, .06, .09, 2.5, 0x7a4e2e, 0, yy, 1.3)); bx(gate, .06, .9, .1, 0x5a3820, 0, .5, 2.5);
  // J17: tabla sobre dos postes por detrás (antes un poste la partía por la mitad) y letra más grande y con más contraste
  [-1, 1].forEach(s => bx(g, .12, 1.7, .12, 0x5a3820, Yd.x1 - .3, .85, 155.6 + s * .85));
  bx(g, .06, .86, 1.96, 0x4a2e18, Yd.x1 - .38, 1.25, 155.6);
  signMesh(g, 'NO SE ADMITEN\nVISITAS DEL PUEBLO', 1.8, .74, Yd.x1 - .42, 1.25, 155.6, -Math.PI / 2, { size: 46, w: 512, h: 210, bg: '#efe2c4', fg: '#2a1205', border: '#5a3a14' });
  // ---- sendero de tierra con piedras pisaderas (absoluto, sobre la malla)
  for (let i = 0; i < PATH20.length - 1; i++) {
    const [ax, az] = PATH20[i], [bx2, bz2] = PATH20[i + 1], len = Math.hypot(bx2 - ax, bz2 - az), yaw = Math.atan2(bx2 - ax, bz2 - az), seg = .8, ux = (bx2 - ax) / len, uz = (bz2 - az) / len;
    for (let s = 0; s <= len; s += seg) {
      const px = ax + ux * s, pz = az + uz * s, hS = lerp(PH20[i], PH20[i + 1], clamp((s - seg / 2) / len, 0, 1)), hE = lerp(PH20[i], PH20[i + 1], clamp((s + seg / 2) / len, 0, 1));   // J15: altura exacta del sendero
      const d = bx(st, 2.2, .1, seg + .12, tmat('dirt', .5, 0xd8c0a0), px, (hS + hE) / 2 + .05, pz); d.rotation.order = 'YXZ'; d.rotation.y = yaw; d.rotation.x = -Math.atan2(hE - hS, seg);
      if ((s / seg | 0) % 3 === 0) { const sx = px + srnd(-.5, .5), sz = pz + srnd(-.5, .5), r = bx(st, srnd(.5, .8), .12, srnd(.45, .7), pick([0x8a8478, 0x9a948a, 0x7a746a]), sx, lerp(PH20[i], PH20[i + 1], clamp(s / len, 0, 1)) + .1, sz); r.rotation.y = srnd(0, 3); }
    }
  }
  // la entrada queda tapada desde el pueblo campesino: arbustos y pinos delante, roca grande y un hueco para pasar
  const [ex, ez] = PATH20[0];
  [[-7, -5], [-4.5, -6.2], [4.5, -6], [7, -4.4], [9, -2], [-9, -1.5]].forEach(([a, b]) => { pine(st, ex + a, ez + b, srnd(1.6, 2.2)); colBox(L, ex + a, ez + b, 1, 1); });
  for (let i = 0; i < 14; i++) { const a = srnd(-6, 6), b = srnd(-4.5, -2.8); if (Math.abs(a) < 1.7) continue; const sx = ex + a, sz = ez + b, s = srnd(.7, 1.3); bx(st, s * 1.3, s, s * 1.1, pick([0x3a6a2a, 0x4a7a32, 0x2f5a26]), sx, meshH(sx, sz) + s / 2, sz); }
  rock(st, ex + 3.2, ez - 1.5, 2.2, meshH(ex + 3.2, ez - 1.5)); colBox(L, ex + 3.2, ez - 1.5, 2.4, 2.4);
  // mojón con una marca rascada, lo único que avisa del sendero
  bx(st, .5, .8, .4, 0x8a8478, ex - 2.2, meshH(ex - 2.2, ez + .5) + .4, ez + .5);
  signMesh(st, '↗', .35, .35, ex - 2.2, meshH(ex - 2.2, ez + .5) + .55, ez + .29, Math.PI, { size: 60, w: 96, h: 96, bg: '#8a8478', fg: '#3a2a1a' });
  // ---- Teodoro
  const hm = L20.hm = hermitMesh20();
  dyn.add(hm);
  hitbox(hm, 1.1, 2.1, 1.1, 0, 1.05, 0, { label: () => 'Teodoro, el viejo guarda · hablar', action: () => talkHermit20(), enabled: () => hm.visible });
  scene.add(mergeGroup(st));
  if (typeof NAV !== 'undefined') NAV.dirty = true;
}
function hermitMesh20() {
  const p = makePerson({ skin: 0xd8b090, hair: 0xe8e4dc, beard: true, glasses: false, shirt: 0x5a4a3a, pants: 0x3a3020, cloak: 0x3a3a2a, hasCloak: true, hatStyle: 0 });
  const b = p.userData.body || p;
  bx(b, .07, 1.7, .07, 0x5a3820, .42, .85, .2);   // cayado
  bx(b, .22, .06, .04, 0x5a2a1a, -.12, 1.78, .27); // venda sobre un ojo
  p.scale.setScalar(.95);
  return p;
}
function hermitHome20() { return S.hour < 7 || S.hour >= 20.5 || (S.g17 && S.g17.on); }

/* =====================================================================
   3. lo que cuenta Teodoro (una revelación nueva al día; nunca dice el nombre)
   ===================================================================== */
const HERMIT20 = [
  { t: `«¡Quieto ahí! ¿Te manda Don Álvaro?» Te apunta con el cayado y te mira de arriba abajo con el único ojo que le queda. «Ah... el de las criaturas. Pasa, pero que no te siga nadie. Me llamo Teodoro. Treinta años fui guarda del camino del valle. Ahora soy "el viejo loco del barranco".»` },
  { t: `«Vi algo bajar del sur una noche sin luna. Muy alto. Con demasiados ojos, y todos mirándome a mí. Se lo conté al alcalde. Al día siguiente me quitaron el puesto, la casa y el nombre. Me dijeron: o el barranco o la cárcel.»`, clue: 'Teodoro, el viejo guarda, fue desterrado por el alcalde tras ver «algo muy alto, con demasiados ojos» bajar del sur.' },
  { t: `«No me preguntes cómo se llama. Los nombres llaman, muchacho. Basta con que sepas que vive en la cueva del sur, detrás de la luz, y que es más viejo que el pueblo... más viejo que la montaña.»`, clue: 'Lo que vive en la cueva del sur es más viejo que el pueblo. Teodoro no se atreve a decir su nombre: «los nombres llaman».' },
  { t: `«¿Por qué crees que el barrio alto mira hacia el valle? El abuelo de Don Álvaro hizo un trato con lo de la cueva. Por eso hay sótanos con jaulas. Por eso a mí me quieren callado. Los Villaseca no lo adoran: le temen... y les sale rentable.»`, clue: 'Según Teodoro, el abuelo del alcalde hizo un trato con lo que vive en la cueva. Los Villaseca le temen y les sale rentable.' },
  { t: `«Cada criatura que haces en tu laboratorio, él la nota. Como quien oye a alguien tocar sus cosas. Cuando sean muchas, vendrá a mirar. Por las noches el río sabe a metal: está despierto.»`, clue: 'Teodoro cree que lo de la cueva nota cada criatura creada en el laboratorio, y que cuando sean muchas «vendrá a mirar».' },
  { t: `Se levanta la venda. Debajo no hay ojo, solo una cicatriz dorada que brilla un poco. «Le miré a los ojos demasiado rato. Si alguna vez te habla: no le mientas, y no le mires mucho. Y si te pide algo... dáselo bien hecho.»`, clue: 'Consejo de Teodoro: si te habla, no le mientas ni le mires mucho a los ojos; si te pide algo, dáselo bien hecho.' },
];
const HERMIT20_IDLE = [
  '«Hoy ya he hablado demasiado. Vuelve mañana, si sigues vivo.»',
  '«¿Oyes eso? No. Nadie lo oye nunca. Por eso sigo aquí.»',
  '«Las hierbas del tejado ahuyentan a los curiosos. A los del pueblo, por lo menos.»',
  '«Si el alcalde pregunta, no me has visto. Ni yo a ti.»',
  '«Antes bajaba a la plaza a por pan. Ahora el pan me lo traen los campesinos, a escondidas.»',
];
function talkHermit20() {
  const h = S.l20 = S.l20 || { st: 0, day: -1 };
  let txt, extra = '';
  if (S.ended) txt = '«Te lo dije. Te lo dije y nadie escucha a un viejo loco.» Mira al sur, hacia el humo, sin pestañear.';
  else if (h.st < HERMIT20.length && h.day !== S.day) {
    const e = HERMIT20[h.st]; txt = e.t; h.st++; h.day = S.day;
    if (e.clue) { addClue(e.clue); extra = '<p><b>📜 Pista apuntada en el Libro.</b></p>'; }
    if (h.st === 1 && S.l19 && S.l19.mayor && S.l19.mayor.met) extra += '<p class="lorep">«Así que ya conoces a Don Álvaro. Sonríe mucho, ¿verdad? Cuenta los dientes cuando te dé la mano.»</p>';
  } else txt = h.st >= HERMIT20.length ? pick(HERMIT20_IDLE.slice(1).concat(['«Ya te lo he contado todo. Lo demás, tendrás que verlo tú.»'])) : HERMIT20_IDLE[0];
  openModal(`<h2>🧓 Teodoro, el viejo guarda</h2><p class="lorep">${txt}</p>${extra}<p class="muted">Lo que te ha contado: ${Math.min(h.st, HERMIT20.length)}/${HERMIT20.length}</p>`);
}

/* =====================================================================
   4. interior de la cabaña
   ===================================================================== */
function clear20() {
  if (L20.grp) { removeInteract(L20.grp); scene.remove(L20.grp); L20.grp = null; }
  L20.hmIn = null; L20.in = null; COL.house.length = 0; COL.house._src = null;
}
function enterErmita20(instant) {
  const go = () => {
    if (inHouse != null) { clearHouseInterior(); inHouse = null; }
    if (typeof clear19 === 'function' && L19.in) clear19();
    clear20(); buildErmita20(); L20.in = 'ermita';
    L20.ret = { x: ERM.x - ERM.W / 2 - 1.6, z: ERM.z, yaw: Math.PI / 2 };
    teleport(ERM.cx, ERM.cz + ERM.iD / 2 - 1.2, 0); player.y = 0;
    if (!instant) say('Cabaña de Teodoro', hermitHome20() ? 'Teodoro te abre sin decir nada y vuelve junto al fuego.' : 'No hay nadie dentro. Huele a humo, a hierbas y a miedo viejo.', 3);
  };
  if (instant) go(); else { SFX.door(); fade(go); }
}
function exitErmita20() {
  SFX.door();
  fade(() => { const r = L20.ret; clear20(); if (r) { teleport(r.x, r.z, r.yaw); player.y = groundY(r.x, r.z); } });
}
function buildErmita20() {
  const g = L20.grp = new THREE.Group(), L = COL.house, cx = ERM.cx, cz = ERM.cz, W = ERM.iW, D = ERM.iD, H = ERM.iH;
  bx(g, W, .12, D, tmat('wood', .6, 0xb89870), cx, -.06, cz); bx(g, W, .12, D, 0x6a5038, cx, H + .06, cz);
  [-2.5, 0, 2.5].forEach(dx => bx(g, .22, .24, D, 0x3a2414, cx + dx, H - .1, cz));
  const wm = tmat('stone', .5, 0xc8c0b0);
  wall(g, L, W + .3, H, .3, wm, cx, H / 2, cz - D / 2 - .15); wall(g, L, W + .3, H, .3, wm, cx, H / 2, cz + D / 2 + .15);
  wall(g, L, .3, H, D, wm, cx - W / 2 - .15, H / 2, cz); wall(g, L, .3, H, D, wm, cx + W / 2 + .15, H / 2, cz);
  const amb = new THREE.PointLight(0xffc890, .5, 12); amb.position.set(cx, H - .4, cz); g.add(amb);
  // puerta
  bx(g, 1.1, 2.1, .1, 0x4a3018, cx, 1.05, cz + D / 2 - .05);
  hitbox(g, 1.4, 2.3, .6, cx, 1.15, cz + D / 2 - .3, { label: () => 'Salir al barranco', action: () => exitErmita20() });
  // hogar de piedra con fuego
  bx(g, 2.2, 1.0, .9, tmat('stone', .5), cx + 2.4, .5, cz - D / 2 + .45); bx(g, 1.2, .4, .3, 0xff6a1a, cx + 2.4, .35, cz - D / 2 + .95, .9);
  bx(g, 1.4, 1.8, .7, tmat('stone', .5), cx + 2.4, 1.9, cz - D / 2 + .35);
  const fl = new THREE.PointLight(0xff9a40, 1.1, 8); fl.position.set(cx + 2.4, .9, cz - D / 2 + 1.5); g.add(fl); L20.fire = fl;
  colBox(L, cx + 2.4, cz - D / 2 + .45, 2.3, 1.0);
  // camastro de paja con manta remendada
  bx(g, 1.4, .35, 2.4, 0x5a3820, cx - W / 2 + .9, .18, cz - 1.6); bx(g, 1.3, .2, 2.3, tmat('straw', .5), cx - W / 2 + .9, .45, cz - 1.6);
  bx(g, 1.32, .06, 1.5, 0x6a4a3a, cx - W / 2 + .9, .58, cz - 1.2); bx(g, .5, .14, .4, 0xd8ccb0, cx - W / 2 + .9, .6, cz - 2.5);
  colBox(L, cx - W / 2 + .9, cz - 1.6, 1.5, 2.5);
  // mesa con vela y notas
  const tx = cx - .6, tz = cz - .2;
  bx(g, 1.6, .08, .9, 0x5a3820, tx, .78, tz); [[-.7, -.35], [.7, -.35], [-.7, .35], [.7, .35]].forEach(([a, b]) => bx(g, .08, .76, .08, 0x4a2e18, tx + a, .38, tz + b));
  bx(g, .45, .5, .45, 0x4a2e18, tx + 1.1, .25, tz); colBox(L, tx, tz, 1.7, 1.0);
  for (let i = 0; i < 4; i++) { const p = bx(g, .3, .01, .4, 0xe8dcc0, tx - .4 + i * .2, .83 + i * .005, tz + srnd(-.1, .1)); p.rotation.y = srnd(-.4, .4); }
  bx(g, .06, .2, .06, 0xf4ecd8, tx + .55, .92, tz - .2); bx(g, .04, .06, .04, 0xffc040, tx + .55, 1.05, tz - .2, 1);
  hitbox(g, 1.7, 1.1, 1.0, tx, .9, tz, { label: () => '📜 Notas de Teodoro · leer', action: () => notesHermit20() });
  // pared de los dibujos: el valle, la cueva tachada y ojos, muchos ojos
  signMesh(g, '~ RÍO ~\n\n  CUEVA ✕\n\nNO DIGAS SU NOMBRE', 2.2, 1.4, cx - 1.2, 1.7, cz - D / 2 + .03, 0, { size: 30, w: 360, h: 230, bg: '#d8c8a0', fg: '#3a1a0a' });
  signMesh(g, '◉ ◉ ◉\n◉ ◉ ◉ ◉\n◉ ◉ ◉', 1.2, .9, cx + .4, 1.9, cz - D / 2 + .03, 0, { size: 34, w: 220, h: 160, bg: '#c8b890', fg: '#5a2a1a' });
  // hierbas colgadas, baúl, cántaro y cayado de repuesto
  for (let i = 0; i < 7; i++) { bx(g, .02, .4, .02, 0x6a5a40, cx - 3 + i * .5, H - .4, cz + 1.5); bx(g, .18, .3, .18, pick([0x5a7a3a, 0x7a8a4a, 0x8a6a3a, 0x6a4a6a]), cx - 3 + i * .5, H - .72, cz + 1.5); }
  bx(g, 1.0, .55, .6, 0x5a3820, cx + W / 2 - .6, .28, cz + 1.6); bx(g, 1.04, .08, .64, 0x3a3a3a, cx + W / 2 - .6, .58, cz + 1.6); colBox(L, cx + W / 2 - .6, cz + 1.6, 1.1, .7);
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(.22, .28, .6, 8), mat(0xa0603a)); jar.position.set(cx + W / 2 - .5, .3, cz + .4); g.add(jar);
  const rug = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ map: TEX.fabric, color: 0xa08060 })); rug.scale.set(2.4, .02, 1.6); rug.position.set(cx + 1.2, .01, cz + .4); g.add(rug);
  // Teodoro junto al fuego (solo cuando está en casa)
  const hm = L20.hmIn = hermitMesh20();
  hm.position.set(cx + 1.2, 0, cz - .9); hm.rotation.y = Math.PI * .85; hm.visible = hermitHome20(); g.add(hm);
  hitbox(hm, 1.1, 2.1, 1.1, 0, 1.05, 0, { label: () => 'Teodoro · hablar', action: () => talkHermit20(), enabled: () => hm.visible });
  scene.add(g);
}
function notesHermit20() {
  const h = S.l20 || { st: 0 };
  openModal(`<h2>📜 Notas de Teodoro</h2><p class="lorep">Papeles amarillos con letra temblorosa. Casi todo son fechas y la misma frase: <i>«esta noche tampoco ha bajado»</i>.</p>
    <p class="lorep">En el último, un dibujo de la boca de la cueva con una figura muy alta dentro, y encima, tachado con tanta fuerza que ha rasgado el papel, un nombre que no se puede leer.</p>
    ${h.st ? '' : '<p class="muted">Quizá el viejo te cuente más si le encuentras.</p>'}`);
}

/* =====================================================================
   5. bucle y enganches
   ===================================================================== */
function upd20(dt) {
  const t = performance.now() / 1000, home = hermitHome20();
  if (L20.hm) {
    const hm = L20.hm; hm.visible = !home;
    if (!home && Math.hypot(player.x - ERM.x, player.z - ERM.z) < 120) {
      // de día pasea entre la leñera, el huerto y el borde del barranco mirando al valle
      const spots = [[ERM.x - 5, ERM.z + 3.2], [ERM.x + 5.5, ERM.z + 1.5], [ERM.x - 2, ERM.z - 5.2], [ERM.x - 8, ERM.z - 1]];
      const k = Math.floor(t / 14) % spots.length, [tx, tz] = spots[k], pos = hm.position;
      if (pos.y === 0 && pos.x === 0) pos.set(tx, L20.Hh, tz);
      const dx = tx - pos.x, dz = tz - pos.z, d = Math.hypot(dx, dz), near = Math.hypot(player.x - pos.x, player.z - pos.z) < 4.5;
      if (d > .15 && !near) { const v = Math.min(d, .8 * dt); pos.x += dx / d * v; pos.z += dz / d * v; hm.rotation.y = Math.atan2(dx, dz); animPerson(hm, t, true, dt); }
      else { if (near) hm.rotation.y = Math.atan2(player.x - pos.x, player.z - pos.z); animPerson(hm, t, false, dt); }
      pos.y = L20.Hh;
    }
  }
  if (L20.hmIn) { L20.hmIn.visible = home; animPerson(L20.hmIn, t, false, dt); }
  if (L20.fire) L20.fire.intensity = 1 + Math.sin(t * 10) * .15 + Math.random() * .1;
  if (L20.chim) L20.smoke.forEach(s => { const k = (t * .12 + s.userData.ph) % 1, c = L20.chim; s.position.set(c.x + Math.sin(k * 6 + s.userData.ph * 9) * .3 + k * .8, c.y + k * 4, c.z); s.scale.setScalar(.3 + k * .9); s.material.opacity = .45 * (1 - k); });
}
const _step20 = step;
step = function (dt) { _step20(dt); if (mode === 'play' && S) safe17('lore20', () => upd20(dt)); };
const _newDay20 = newDay;
newDay = function () { if (L20.in) clear20(); _newDay20(); };

/* =====================================================================
   6. depuración
   ===================================================================== */
(function () {
  if (Q20.has('vh20')) addEventListener('load', () => setTimeout(() => console.log('VH20', JSON.stringify(VALLEY_HOUSES.map(h => [h.x.toFixed(1), h.z.toFixed(1)]))), 900));
  if (!Q20.has('sim')) return;
  addEventListener('load', () => setTimeout(() => safe17('lore20-debug', () => {
    build20();
    const v = Q20.get('ermita20');
    if (Q20.has('noche20')) S.hour = 22;
    if (v === 'dentro') { enterErmita20(true); teleport(ERM.cx - 2.5, ERM.cz + 2.4, Math.PI * .8); player.pitch = -.2; }
    else if (v === 'sendero') { teleport(-84, 150, -2.4); player.pitch = .1; }
    else if (v === 'entrada') { teleport(PATH20[0][0] - 1, PATH20[0][1] - 16, Math.PI); player.pitch = .05; }
    else if (v === 'casa') { teleport(-64, 150, -1.95); player.pitch = 0; }
    else if (v === 'valla') { teleport(-30, 145, 2.3); player.pitch = -.15; }
    else if (v === 'charla') { for (let i = 0; i < 3; i++) { talkHermit20(); S.l20.day = -1; } }
    if (Q20.has('sube20')) {   // subir andando el sendero entero
      const pts = PATH20.concat([[ERM.x - 6, ERM.z]]); let k = 1; teleport(PATH20[0][0], PATH20[0][1] - 2, 0);
      for (let i = 0; i < 900 && k < pts.length; i++) { const [tx, tz] = pts[k]; player.yaw = Math.atan2(-(tx - player.x), -(tz - player.z)); keys.KeyW = true; step(1 / 20); if (Math.hypot(tx - player.x, tz - player.z) < 1) k++; }
      keys.KeyW = false; console.log('SUBE20', k, pts.length, player.x.toFixed(1), player.z.toFixed(1), (player.y || 0).toFixed(1), 'Hh', L20.Hh.toFixed(1));
    }
    if (Q20.has('v20')) { const a = Q20.get('v20').split(',').map(Number); teleport(a[0], a[1], a[2]); player.pitch = a[3] || 0; }
    for (let i = 0; i < 4; i++) step(1 / 20);
  }), 800));
})();
