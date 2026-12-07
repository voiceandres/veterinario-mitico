/* lore18.js · Fase H (7-12 noche): pueblo campesino en el oeste del valle (FARM_ZONE en world.js)
   H1 zona: 3 casas campesinas y molino a los que se entra, 3 huertos, espantapájaros, caminos de tierra
   H2 campesinos con tareas (cavar, regar, recoger, echar pienso, ordeñar, cargar sacos) que no salen de la zona;
      de noche se meten en su casa
   H3 mercadillo de 3 puestos junto al camino: Huerta, Huevos de basilisco y Lechería del qilin
   H4 corrales decorativos: basiliscos galliformes que ponen huevos y qilins que dan leche (solo decoración)
   Depuración: ?granja18 (te pone delante del mercadillo) · ?granja18=casa|molino|corral|qilin|huerto · ?puesto18=huerta|huevos|leche */
const Q18 = new URLSearchParams(location.search);

/* ---------------- datos de la zona ---------------- */
const FARM_HOUSES = [
  { x: -100, z: 77, w: 7, d: 6, owner: 'Fermín y Rosario' },
  { x: -86, z: 77, w: 7, d: 6, owner: 'Petra' },
  { x: -72, z: 77, w: 7, d: 6, owner: 'Remedios' },
];
const MILL = { x: -36, z: 79, w: 6, d: 6, H: 9 };
const PLOTS = [{ x: -94, z: 90.5, crop: 'col' }, { x: -83, z: 90.5, crop: 'zanahoria' }, { x: -72, z: 90.5, crop: 'trigo' }];
const PLOT_W = 7, PLOT_D = 6;
const HEN_PEN = { x: -50, z: 91, w: 9, d: 6 };
// 8-12: sitio del ordeño, DENTRO del corral (se entra por la portilla del este): Remedios en el taburete y el qilin al lado, de costado
const MILK18 = { fx: -111.7, qx: -113.1, z: 90.2 };
let milkPail18 = null;
const QILIN_PEN = { x: -114, z: 89, w: 10, d: 8 };
const STALLS18 = [
  { id: 'huerta', x: -90, z: 97.6, n: 'HUERTA DE FERMÍN', bg: '#cfe0a0', vendor: 'Rosario', awn: 0x5a8a3a },
  { id: 'huevos', x: -78, z: 97.6, n: 'HUEVOS DE BASILISCO', bg: '#f0e0b0', vendor: 'Petra', awn: 0xc0502a },
  { id: 'leche', x: -66, z: 97.6, n: 'LECHERÍA DEL QILIN', bg: '#d8eef0', vendor: 'Remedios', awn: 0x3a7a8a },
];
// edificios a los que se entra: suelo plano y «a cubierto» para la lluvia
const FARM_BLD = [];   // { x1, x2, z1, z2, fy }

// 8-12: el terreno del pueblo campesino tenía baches de ±2 m y casi todo flotaba o se hundía.
// Se aplana (explanada a la altura del valle) con una transición suave de 9 m alrededor.
const FARM_FLAT_Y = VALLEY_Y, FARM_FLAT_M = 9;
const _terrainH18 = terrainH;
terrainH = function (x, z) {
  const h = _terrainH18(x, z);
  if (z < SHELF_S + 20) return h;
  const Z = FARM_ZONE, dx = Math.max(Z.x1 - x, 0, x - Z.x2), dz = Math.max(Z.z1 - z, 0, z - Z.z2), dd = Math.hypot(dx, dz);
  if (dd >= FARM_FLAT_M) return h;
  return lerp(h, FARM_FLAT_Y, 1 - ease(dd / FARM_FLAT_M));
};

function ensure18() {
  if (!S) return;
  if (!S.farm18) S.farm18 = { eggs: 3, milk: 2, day: S.day };
  if (S.farm18.day !== S.day) { S.farm18.day = S.day; S.farm18.eggs = Math.min(6, S.farm18.eggs + 2); }
}

/* ---------------- piezas ---------------- */
function plinthY(x, z, w, d) { let m = -1e9; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) m = Math.max(m, meshH(x + a * w / 2, z + b * d / 2)); return m; }
// valla de postes y dos travesaños (con colisión); gap = hueco centrado en el lado sur (+z)
function fence18(g, cx, cz, w, d, y, gap = 0, gapE = 0, gapEz = cz) {
  const post = 0x6b4428, rail = 0x8a5a32;
  const side = (x1, z1, x2, z2) => {
    const L = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(L / 1.6));
    for (let i = 0; i <= n; i++) bx(g, .14, 1.1, .14, post, x1 + (x2 - x1) * i / n, y + .55, z1 + (z2 - z1) * i / n);
    const r1 = bx(g, x1 === x2 ? .08 : L, .08, x1 === x2 ? L : .08, rail, (x1 + x2) / 2, y + .95, (z1 + z2) / 2);
    bx(g, x1 === x2 ? .08 : L, .08, x1 === x2 ? L : .08, rail, (x1 + x2) / 2, y + .5, (z1 + z2) / 2);
    colBox(COL.town, (x1 + x2) / 2, (z1 + z2) / 2, x1 === x2 ? .3 : L, x1 === x2 ? L : .3);
    return r1;
  };
  const x1 = cx - w / 2, x2 = cx + w / 2, z1 = cz - d / 2, z2 = cz + d / 2;
  side(x1, z1, x2, z1); side(x1, z1, x1, z2);
  if (gapE) {
    side(x2, z1, x2, gapEz - gapE / 2); side(x2, gapEz + gapE / 2, x2, z2);
    // portilla abierta hacia dentro y sus dos postes gordos
    [-1, 1].forEach(s => bx(g, .2, 1.4, .2, post, x2, y + .7, gapEz + s * gapE / 2));
    const gt = grp(g, x2, y, gapEz - gapE / 2); gt.rotation.y = -1.25;
    [.5, .95].forEach(h => bx(gt, .08, .1, gapE - .1, rail, 0, h, (gapE - .1) / 2));
    [.1, gapE / 2, gapE - .2].forEach(t => bx(gt, .1, 1, .1, rail, 0, .5, t));
  } else side(x2, z1, x2, z2);
  if (gap) { side(x1, z2, cx - gap / 2, z2); side(cx + gap / 2, z2, x2, z2); }
  else side(x1, z2, x2, z2);
}
// 8-12: cartel de corral en dos postes, delante de la valla (antes flotaba encima de ella)
function penSign18(g, text, x, y, z) {
  [-1, 1].forEach(s => { bx(g, .14, 2.05, .14, 0x5a3820, x + s * 1.05, y + 1.02, z); colBox(COL.town, x + s * 1.05, z, .3, .3); });
  bx(g, 2.3, .66, .1, 0x6b4428, x, y + 1.6, z - .02);                    // tabla de fondo con marco
  bx(g, 2.5, .1, .3, 0x5a3820, x, y + 2.02, z);                           // tejadillo
  signMesh(g, text, 2.05, .46, x, y + 1.6, z + .045, 0, { size: 30, bg: '#e8d3a0' });
}
// casa o molino hueco: paredes con colisión y puerta en el lado sur (+z)
function hollow18(ext, int, b, wallM, H, door = 1.5) {
  const { x, z, w, d } = b, y = b.fy, t = .3;
  bx(int, w - .1, .14, d - .1, tmat('wood', .5), x, y + .07, z);                                   // suelo de tablas
  const wl = (W, D, px, pz) => { bx(ext, W, H, D, wallM, px, y + H / 2, pz); colBox(COL.town, px, pz, W, D); };
  wl(w, t, x, z - d / 2 + t / 2);                                                                     // fondo
  wl(t, d, x - w / 2 + t / 2, z); wl(t, d, x + w / 2 - t / 2, z);                                    // lados
  const sw = (w - door) / 2;
  wl(sw, t, x - w / 2 + sw / 2, z + d / 2 - t / 2); wl(sw, t, x + w / 2 - sw / 2, z + d / 2 - t / 2);
  bx(ext, door + .1, H - 2.3, t, wallM, x, y + 2.3 + (H - 2.3) / 2, z + d / 2 - t / 2);            // dintel
  bx(ext, door + .3, .2, .4, 0x5a3820, x, y + 2.35, z + d / 2 - t / 2);
  bx(ext, w + .4, .5, d + .4, tmat('stone', .5), x, y - .2, z);                                      // zócalo que tapa la pendiente
  FARM_BLD.push({ x1: x - w / 2 + .2, x2: x + w / 2 - .2, z1: z - d / 2 + .2, z2: z + d / 2 - .05, fy: y + .14 });
  b.doorW = door; b.doorZ = z + d / 2 - t / 2;
}
// 8-12: puerta de choza (tablones con travesaños y riostra en Z, bisagras de hierro y tirador de cuerda).
// Bisagra en el lado oeste; se abre hacia dentro sola cuando te acercas tú o un campesino.
const DOORS18 = [];
function hutDoor18(b) {
  const W = b.doorW - .08, Hh = 2.22, y = b.fy + .14, hx = b.x - b.doorW / 2 + .04;
  const piv = grp(farmDyn, hx, y, b.doorZ);
  const n = 5;
  for (let i = 0; i < n; i++) bx(piv, W / n - .015, Hh - (i % 2) * .06, .08, [0x7a5232, 0x6b4428, 0x845a36][i % 3], W / n * (i + .5), Hh / 2, 0);
  [.35, Hh - .35].forEach(h => bx(piv, W - .1, .14, .06, 0x5a3820, W / 2, h, -.07));                        // travesaños por dentro
  const br = bx(piv, .12, Math.hypot(W - .3, Hh - .7), .05, 0x5a3820, W / 2, Hh / 2, -.08); br.rotation.z = Math.atan2(W - .3, Hh - .7);
  [.35, Hh - .35].forEach(h => bx(piv, .5, .07, .1, 0x2a2a2e, .25, h, .02));                                // bisagras
  bx(piv, .06, .06, .14, 0x2a2a2e, W - .2, 1.05, .08); const rp = bx(piv, .05, .3, .05, 0xc8a860, W - .2, .88, .12); rp.rotation.z = .2;   // tirador de cuerda
  // tejadillo de paja sobre la puerta y umbral de piedra
  const th = bx(farmDyn, b.doorW + .9, .16, .9, 0xc8a850, b.x, b.fy + 2.7, b.doorZ + .45); th.rotation.x = .35;
  for (let k = 0; k < 7; k++) bx(farmDyn, .14, .12, .14, 0xb8963e, b.x - b.doorW / 2 - .3 + k * (b.doorW + .6) / 6, b.fy + 2.52, b.doorZ + .86);
  bx(farmDyn, b.doorW + .2, .1, .5, tmat('stone', .5), b.x, b.fy + .05, b.doorZ + .3);
  DOORS18.push({ piv, x: b.x, z: b.doorZ, a: 0 });
}
function updDoors18(dt) {
  for (const d of DOORS18) {
    let near = Math.hypot(player.x - d.x, player.z - d.z) < 2.6;
    const pn = near;
    if (!near) for (const f of farmers18) if (f.p.visible && Math.hypot(f.p.position.x - d.x, f.p.position.z - d.z) < 2) { near = true; break; }
    const tgt = near ? 1.45 : 0, was = d.a;
    d.a += clamp(tgt - d.a, -dt * 2.6, dt * 2.6);
    d.piv.rotation.y = d.a;
    if (pn && was === 0 && d.a > 0 && SFX.door) SFX.door();
  }
}
function lantern18(g, x, y, z) { bx(g, .22, .3, .22, 0xffe490, x, y, z, 1.1); bx(g, .28, .06, .28, 0x3a2414, x, y + .18, z); }

/* ---------------- H1: construir la zona ---------------- */
let farmBuilt = false, farmDyn = null, eggMeshes = [], churnMeshes = [], hens18 = [], qilins18 = [];
function buildFarm18() {
  if (farmBuilt || !townDyn) return;
  farmBuilt = true;
  const ext = new THREE.Group(), int = new THREE.Group();
  farmDyn = grp(townDyn);
  const dirt = tmat('dirt', .5);
  // caminos de tierra: calle entre casas y huertos, y bajadas al camino del valle
  const lane = (x, z, w, d) => { const y = plinthY(x, z, w, d); bx(ext, w, .06, d, dirt, x, y + .01, z); };
  lane(-74, 84.5, 84, 2.6); lane(-88.5, 91, 3, 11); lane(-77.5, 91, 3, 11); lane(-60, 91, 3, 13); lane(-36, 90, 3, 18);
  // casas campesinas (se entra)
  FARM_HOUSES.forEach((h, i) => {
    h.fy = plinthY(h.x, h.z, h.w + .4, h.d + .4);
    const wallM = tmat(i === 1 ? 'plaster' : 'ashlar', .5);
    hollow18(ext, int, h, wallM, 3); hutDoor18(h);
    gableRoof(ext, h.x, h.z, h.w + .7, h.d + .7, h.fy + 3, 2, tmat('shingle', 1), tmat('timber', .5));
    // ventanas, tejadillo de la puerta, chimenea, leña y macetas
    [-1, 1].forEach(s => { bx(ext, 1, .8, .08, 0xbfe4ff, h.x + s * 2.2, h.fy + 1.8, h.z + h.d / 2 + .02, .3); bx(ext, 1.2, .1, .14, 0x5a3820, h.x + s * 2.2, h.fy + 1.35, h.z + h.d / 2 + .06); });
    bx(ext, .8, 2.2, .8, tmat('stone', .5), h.x - h.w / 2 + 1, h.fy + 4.4, h.z - 1.4);
    [0, 1, 2].forEach(k => bx(ext, 1.6, .3, .3, 0x7a4f2e, h.x + h.w / 2 + .5, h.fy + .2 + k * .3, h.z + 1.5));
    colBox(COL.town, h.x + h.w / 2 + .5, h.z + 1.5, 1.8, .5);
    bx(ext, .5, .4, .4, 0x8a4a2a, h.x - 1.2, h.fy + .2, h.z + h.d / 2 + .5); bx(ext, .4, .3, .3, 0x4f9a4a, h.x - 1.2, h.fy + .5, h.z + h.d / 2 + .5);
    // dentro: cama, mesa con taburetes, chimenea con fuego, estantería con tarros, barril y alfombra
    const y = h.fy + .14, X = h.x, Z = h.z;
    bx(int, 1.4, .45, 2.2, 0x6b4428, X + 2.2, y + .22, Z - 1.4); bx(int, 1.3, .14, 2.0, i === 2 ? 0x8a3a3a : 0x3a5a8a, X + 2.2, y + .5, Z - 1.4); bx(int, 1.1, .14, .4, 0xf4ecd8, X + 2.2, y + .55, Z - 2.3);
    colBox(COL.town, X + 2.2, Z - 1.4, 1.4, 2.2);
    bx(int, 1.4, .08, .9, 0x7a4f2e, X - .3, y + .78, Z + .2); [-.6, .6].forEach(dx => [-.35, .35].forEach(dz => bx(int, .08, .76, .08, 0x5a3820, X - .3 + dx, y + .38, Z + .2 + dz)));
    colBox(COL.town, X - .3, Z + .2, 1.4, .9);
    [[-1.3, .2], [.7, .2]].forEach(([dx, dz]) => bx(int, .4, .45, .4, 0x6b4428, X + dx, y + .22, Z + dz));
    bx(int, .3, .2, .3, 0xf0e0b0, X - .5, y + .9, Z + .2); bx(int, .2, .25, .2, 0xc06040, X, y + .92, Z + .1);   // pan y jarra
    bx(int, 1.6, 1.4, .5, tmat('stone', .5), X - h.w / 2 + 1, y + .7, Z - h.d / 2 + .55); bx(int, .9, .6, .3, 0x1a1210, X - h.w / 2 + 1, y + .45, Z - h.d / 2 + .7);
    bx(int, .5, .3, .2, 0xff7a20, X - h.w / 2 + 1, y + .3, Z - h.d / 2 + .78, 1.2); bx(int, .25, .2, .15, 0xffd060, X - h.w / 2 + 1, y + .5, Z - h.d / 2 + .8, 1.2);
    colBox(COL.town, X - h.w / 2 + 1, Z - h.d / 2 + .55, 1.6, .6);
    bx(int, .4, 1.8, 1.6, 0x6b4428, X - h.w / 2 + .5, y + .9, Z + 1.3); for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) bx(int, .2, .25, .2, [0xc8a050, 0x8a3a3a, 0x4f8a3a][(k + j) % 3], X - h.w / 2 + .55, y + .5 + k * .55, Z + .8 + j * .45);
    colBox(COL.town, X - h.w / 2 + .5, Z + 1.3, .4, 1.6);
    bx(int, .6, .8, .6, 0x7a4f2e, X + 2.8, y + .4, Z + 1.9); colBox(COL.town, X + 2.8, Z + 1.9, .6, .6);
    bx(int, 2.2, .03, 1.4, i === 1 ? 0x7a3a5a : 0x8a6a3a, X + .2, y + .02, Z + 1.3);
    lantern18(int, X, y + 2.6, Z - .5);
    // ristras de ajos y jamón colgando
    bx(int, .12, .7, .12, 0xe8e0c8, X + 1.2, y + 2.4, Z + .9); bx(int, .35, .55, .25, 0x8a3a2a, X + 1.7, y + 2.35, Z + .9);
  });
  // molino (se entra; por dentro, de momento, paja, sacos y la muela. H6 lo convertirá en desván)
  {
    const m = MILL; m.fy = plinthY(m.x, m.z, m.w + .4, m.d + .4);
    hollow18(ext, int, m, tmat('plaster', .5), m.H, 1.6); hutDoor18(m);
    const y = m.fy;
    bx(ext, m.w + .6, .3, m.d + .6, 0x5a3820, m.x, y + m.H + .1, m.z);
    bx(ext, m.w - .6, 1.4, m.d - .6, tmat('roof', 1), m.x, y + m.H + .9, m.z); bx(ext, m.w - 2, 1.2, m.d - 2, tmat('roof', 1), m.x, y + m.H + 2.1, m.z);
    bx(ext, .9, .9, .9, 0x6b4428, m.x, y + m.H - 1, m.z - m.d / 2 - .4);                                        // eje de las aspas
    bx(ext, 1.1, .8, .1, 0xbfe4ff, m.x, y + 5, m.z + m.d / 2 + .02, .3);                                         // ventanuco
    signMesh(ext, 'MOLINO', 2.2, .45, m.x, y + 2.9, m.z + m.d / 2 + .05, 0, { size: 36, bg: '#e9d6a0' });
    windmill = grp(townDyn, m.x, y + m.H - 1, m.z - m.d / 2 - .95);
    for (let i = 0; i < 4; i++) { const b = grp(windmill); b.rotation.z = i * Math.PI / 2; bx(b, .3, 6.4, .12, 0x6b4428, 0, 3.2, 0); bx(b, 1.5, 4.8, .05, 0xf4ecd8, .85, 3.6, 0); }
    // dentro
    const Y = y + .14, X = m.x, Z = m.z;
    bx(int, 1.8, .5, 1.8, tmat('stone', .5), X, Y + .25, Z - .6); bx(int, 1.6, .2, 1.6, 0x9a948a, X, Y + .6, Z - .6); bx(int, .25, 1.6, .25, 0x5a3820, X, Y + 1.3, Z - .6);
    colBox(COL.town, X, Z - .6, 1.8, 1.8);
    for (let k = 0; k < 5; k++) { const s = bx(int, .55, .7, .45, 0xd8c8a0, X + 1.9 - (k % 2) * .5, Y + .35 + Math.floor(k / 2) * .02, Z + 1.6 - k * .35); s.rotation.y = k * .4; }
    colBox(COL.town, X + 1.7, Z + 1, 1, 1.8);
    [[-2, -2.1], [-1.9, 1.7], [-1, -2.2]].forEach(([dx, dz]) => { bx(int, 1.1, .7, .8, 0xd8b85a, X + dx, Y + .35, Z + dz); colBox(COL.town, X + dx, Z + dz, 1.1, .8); });
    bx(int, 1.5, .5, 1.5, 0xd8b85a, X - 2, Y + .25, Z + .1);                                                    // montón de paja suelta
    for (let k = 0; k < 6; k++) { const r = bx(int, .12, .12, .8, 0xc8a850, X - 2 + rnd(-.5, .5), Y + .52, Z + rnd(-.5, .6)); r.rotation.y = rnd(0, 3); }
    // escalera de mano y vigas
    [-.25, .25].forEach(d => bx(int, .08, 4, .08, 0x6b4428, X + 2.6 + d, Y + 2, Z - 2.4)); for (let k = 0; k < 7; k++) bx(int, .5, .06, .06, 0x6b4428, X + 2.6, Y + .4 + k * .55, Z - 2.4);
    [-1.5, 0, 1.5].forEach(dz => bx(int, m.w - .4, .25, .25, 0x5a3820, X, Y + 4.2, Z + dz));
    lantern18(int, X + 1, Y + 2.5, Z + 1.8);
  }
  // huertos con sus cultivos y vallita
  PLOTS.forEach(p => {
    const y = plinthY(p.x, p.z, PLOT_W, PLOT_D);
    bx(ext, PLOT_W, 1.2, PLOT_D, 0x5a3a22, p.x, y - .5, p.z);   // tierra con faldón para que no flote en la pendiente
    for (let r = 0; r < 4; r++) {
      const rz = p.z - PLOT_D / 2 + .9 + r * 1.4;
      bx(ext, PLOT_W - .8, .12, .5, 0x4a2e1a, p.x, y + .14, rz);
      for (let c = 0; c < 9; c++) {
        const cx = p.x - PLOT_W / 2 + .7 + c * .7;
        if (p.crop === 'col') { bx(int, .42, .32, .42, c % 2 ? 0x6aa84a : 0x7cb85a, cx, y + .35, rz); bx(int, .28, .12, .28, 0xa8d880, cx, y + .55, rz); }
        else if (p.crop === 'zanahoria') { bx(int, .1, .32, .1, 0x5aa040, cx, y + .36, rz); bx(int, .22, .06, .06, 0x6ab04a, cx, y + .48, rz); bx(int, .12, .08, .12, 0xf08a2a, cx, y + .22, rz); }
        else { for (const d of [-.15, .15]) bx(int, .06, .9, .06, 0xd8c060, cx + d, y + .6, rz); bx(int, .12, .22, .12, 0xe8c860, cx, y + 1.08, rz); }
      }
    }
    // bordillo bajo con colisión (se puede mirar, no pisar)
    bx(ext, PLOT_W + .2, .3, .12, 0x7a4f2e, p.x, y + .15, p.z - PLOT_D / 2); bx(ext, PLOT_W + .2, .3, .12, 0x7a4f2e, p.x, y + .15, p.z + PLOT_D / 2);
    bx(ext, .12, .3, PLOT_D, 0x7a4f2e, p.x - PLOT_W / 2, y + .15, p.z); bx(ext, .12, .3, PLOT_D, 0x7a4f2e, p.x + PLOT_W / 2, y + .15, p.z);
    colBox(COL.town, p.x, p.z, PLOT_W, PLOT_D);
  });
  // espantapájaros
  { const x = -83, z = 86.6, y = meshH(x, z) + .1; bx(ext, .12, 2.2, .12, 0x6b4428, x, y + 1.1, z); bx(ext, 1.6, .1, .1, 0x6b4428, x, y + 1.6, z); bx(ext, .7, .8, .35, 0x8a4a3a, x, y + 1.5, z); bx(ext, .4, .4, .4, 0xd8c890, x, y + 2.15, z); bx(ext, .8, .06, .8, 0xd8b860, x, y + 2.38, z); bx(ext, .4, .2, .4, 0xc8a850, x, y + 2.5, z); colBox(COL.town, x, z, .4, .4); }
  // pozo pequeño de la granja y abrevadero
  { const x = -60, z = 86.2, y = meshH(x, z); bx(ext, 1.6, .8, 1.6, tmat('stone', .5), x, y + .4, z); bx(ext, 1.2, .05, 1.2, 0x2a5a7a, x, y + .78, z, .2); [-.7, .7].forEach(d => bx(ext, .12, 1.6, .12, 0x5a3820, x + d, y + 1.4, z)); bx(ext, 1.6, .12, .12, 0x5a3820, x, y + 2.2, z); colBox(COL.town, x, z, 1.7, 1.7); }

  // H4: gallinero de los basiliscos galliformes
  {
    const P = HEN_PEN, y = plinthY(P.x, P.z, P.w, P.d);
    bx(ext, P.w - .2, .04, P.d - .2, 0x8a7a4a, P.x, y + .02, P.z);
    fence18(ext, P.x, P.z, P.w, P.d, y);
    const cx = P.x + 2.6, cz = P.z - 1.6;
    [[-1, -.7], [1, -.7], [-1, .7], [1, .7]].forEach(([a, b]) => bx(ext, .12, 1, .12, 0x5a3820, cx + a, y + .5, cz + b));
    bx(ext, 2.4, 1.2, 1.6, 0xa0603a, cx, y + 1.6, cz); const r1 = bx(ext, 2.8, .12, 1.2, 0x6b3a22, cx, y + 2.45, cz - .4); r1.rotation.x = -.5; const r2 = bx(ext, 2.8, .12, 1.2, 0x6b3a22, cx, y + 2.45, cz + .4); r2.rotation.x = .5;
    const ramp = bx(ext, .6, .06, 1.6, 0x7a4f2e, cx - 1.6, y + .55, cz + .5); ramp.rotation.z = .6;
    bx(ext, .5, .6, .08, 0x1a1210, cx, y + 1.5, cz + .81);
    // nidales con paja donde aparecen los huevos
    eggMeshes = [];
    for (let k = 0; k < 3; k++) {
      const nx = P.x - 3 + k * 1.3, nz = P.z - 2.2;
      bx(ext, 1, .4, .8, 0x6b4428, nx, y + .2, nz); bx(ext, .8, .1, .6, 0xd8b85a, nx, y + .42, nz);
      for (let e = 0; e < 2; e++) { const egg = bx(farmDyn, .16, .2, .16, 0xe8e4c8, nx + (e ? .18 : -.18), y + .55, nz, .05); egg.visible = false; eggMeshes.push(egg); }
    }
    penSign18(ext, 'GALLINERO', P.x - P.w / 2 + 1.6, y, P.z + P.d / 2 + .55);
    // los basiliscos galliformes: gallo con cola de serpiente y cresta roja
    hens18 = [];
    for (let k = 0; k < 4; k++) {
      const c = buildCreature({ body: 'bird', head: 'bird', ex: ['crown', 'snakeTail'] }, k === 0 ? 0xc87a3a : pick([0xf0e6d0, 0xe8dcc0, 0xd8c8a8]), { accent: 0xd03a2a });
      c.scale.setScalar(k === 0 ? .85 : .7); const x = P.x + rnd(-3, 1), z = P.z + rnd(-1.5, 2);
      c.position.set(x, y, z); farmDyn.add(c);
      hens18.push({ m: c, pen: P, y, tgt: null, t: rnd(0, 3), peck: 0 });
    }
  }
  // H4: corral del qilin con cobertizo, abrevadero y cántaras
  {
    const P = QILIN_PEN, y = plinthY(P.x, P.z, P.w, P.d);
    bx(ext, P.w - .2, .04, P.d - .2, 0x7a8a4a, P.x, y + .02, P.z);
    fence18(ext, P.x, P.z, P.w, P.d, y, 0, 1.8, MILK18.z);
    // taburete de ordeñar
    bx(ext, .42, .06, .42, 0x7a4f2e, MILK18.fx, y + .44, MILK18.z); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(ext, .06, .44, .06, 0x5a3820, MILK18.fx + a * .15, y + .22, MILK18.z + b * .15));
    milkPail18 = grp(farmDyn, (MILK18.fx + MILK18.qx) / 2 + .1, y, MILK18.z + .35); bx(milkPail18, .32, .34, .32, 0x9aa0a8, 0, .17, 0); bx(milkPail18, .26, .03, .26, 0xf6f4ee, 0, .33, 0); milkPail18.visible = false;
    const sx = P.x - 2.5, sz = P.z - 2.6;
    [[-2, -1], [2, -1], [-2, 1], [2, 1]].forEach(([a, b]) => bx(ext, .18, 2.6, .18, 0x5a3820, sx + a, y + 1.3, sz + b));
    const rf = bx(ext, 4.8, .14, 2.8, 0x6b3a22, sx, y + 2.7, sz); rf.rotation.x = -.15;
    [[-1.2, -.4], [.4, -.6], [1.4, .2]].forEach(([a, b]) => bx(ext, 1, .6, .7, 0xd8b85a, sx + a, y + .3, sz + b));
    bx(ext, 2.4, .5, .7, 0x6b6b70, P.x + 2.5, y + .25, P.z - 3.1); bx(ext, 2.2, .05, .5, 0x4a90c8, P.x + 2.5, y + .48, P.z - 3.1, .2);
    churnMeshes = [];
    for (let k = 0; k < 4; k++) { const ch = grp(farmDyn, P.x + P.w / 2 + .8, y, P.z - 2 + k * .8); bx(ch, .4, .7, .4, 0xb8bcc4, 0, .35, 0); bx(ch, .26, .14, .26, 0xd8dce4, 0, .76, 0); bx(ch, .5, .05, .05, 0x8a8e96, 0, .6, 0); ch.visible = false; churnMeshes.push(ch); }
    colBox(COL.town, P.x + P.w / 2 + .8, P.z - .8, .5, 3.4);
    penSign18(ext, 'QILINES', P.x - P.w / 2 + 1.8, y, P.z + P.d / 2 + .55);
    // qilin: cuerpo de caballo, cabeza de dragón, cuerno, crin dorada y escamas de jade
    qilins18 = [];
    [[0x5fb08a, 1.25], [0x8ac8a0, 1.05]].forEach(([col, sc]) => {
      const c = buildCreature({ body: 'horse', head: 'dragon', ex: ['horn', 'mane', 'tailHair'] }, col, { accent: 0xffd23a });
      c.scale.setScalar(sc); c.position.set(P.x + rnd(-2, 3), y, P.z + rnd(-1, 2)); farmDyn.add(c);
      qilins18.push({ m: c, pen: P, y, tgt: null, t: rnd(0, 4), glowT: rnd(1, 4) });
    });
  }
  // H3: mercadillo junto al camino del valle
  STALLS18.forEach(s => {
    const y = plinthY(s.x, s.z, 3.8, 2.2);
    bx(ext, 3.6, .9, .8, 0x7a4f2e, s.x, y + .45, s.z + .3); bx(ext, 3.7, .08, .9, 0x9a6b3a, s.x, y + .92, s.z + .3);
    [[-1.75, -.6], [1.75, -.6], [-1.75, .7], [1.75, .7]].forEach(([a, b]) => bx(ext, .12, 2.6, .12, 0x5a3820, s.x + a, y + 1.3, s.z + b));
    for (let k = 0; k < 6; k++) { const st = bx(ext, .62, .08, 1.7, k % 2 ? 0xf4ecd8 : s.awn, s.x - 1.55 + k * .62, y + 2.65, s.z + .05); st.rotation.x = -.18; }
    signMesh(ext, s.n, 3, .42, s.x, y + 2.25, s.z + .78, 0, { size: 30, bg: s.bg });
    // género en el mostrador
    if (s.id === 'huerta') { [-1.2, -.6, 0, .6, 1.2].forEach((d, i) => bx(ext, .45, .3, .45, [0x6aa84a, 0xf08a2a, 0xe8c860, 0xc03a2a, 0x8a5a9a][i], s.x + d, y + 1.1, s.z + .3)); bx(ext, .5, .25, .3, 0xd8b878, s.x + 1.5, y + 1.1, s.z + .45); }
    if (s.id === 'huevos') for (let k = 0; k < 8; k++) bx(ext, .16, .2, .16, 0xe8e4c8, s.x - 1 + (k % 4) * .3, y + 1.06, s.z + .1 + Math.floor(k / 4) * .3);
    if (s.id === 'leche') [-1, 0, 1].forEach(d => { bx(ext, .35, .55, .35, 0xb8bcc4, s.x + d, y + 1.22, s.z + .3); bx(ext, .5, .2, .5, 0xf4e8b0, s.x + d + .45, y + 1.06, s.z + .3); });
    colBox(COL.town, s.x, s.z + .1, 3.9, 1.6);
    hitbox(farmDyn, 3.6, 2.2, 1.4, s.x, y + 1.1, s.z + 1, { label: () => `${s.n.charAt(0) + s.n.slice(1).toLowerCase()} · comprar`, action: () => openFarmStall(s.id) });
    // vendedor detrás del mostrador
    const v = makePerson({ hasCloak: false, beard: false }); strawHat(v); v.position.set(s.x, y, s.z - .55); v.rotation.y = 0; farmDyn.add(v);
    s.vend = v;
  });
  // fusiona: lo de fuera con nieve (mergeGroup de lore17), lo de dentro sin nieve
  scene.add(mergeGroup(ext));
  scene.add(_mergeGroup17(int));
  if (typeof NAV !== 'undefined') NAV.dirty = true;
  spawnFarmers();
}
function strawHat(p) {
  const h = p.userData.head; if (!h) return;
  bx(h, .78, .05, .78, 0xd8b860, 0, .66, 0); bx(h, .46, .2, .46, 0xc8a850, 0, .78, 0); bx(h, .48, .05, .48, 0x8a3a2a, 0, .7, 0);
}

/* ---------------- H2: campesinos con sus tareas ---------------- */
// cada tarea: punto (x,z), acción y duración; entre tareas caminan por la calle (z = 84,5) y los pasillos
const LANE_Z = 84.5;
const FARMERS18 = [
  { name: 'Fermín', job: 'hortelano', home: 0, tool: 'azada', tasks: [['cavar', -94, 86.9, 9], ['cavar', -83, 86.9, 9], ['recoger', -72, 86.9, 7], ['cavar', -91, 86.9, 8]] },
  { name: 'Rosario', job: 'hortelana', home: 0, tool: 'regadera', tasks: [['regar', -88.5, 89, 7], ['regar', -88.5, 92.5, 7], ['regar', -77.5, 89, 7], ['regar', -77.5, 92.5, 7], ['recoger', -77.5, 94.6, 6]] },
  { name: 'Petra', job: 'gallinera', home: 1, tool: 'cesta', tasks: [['pienso', -50, 87.4, 9], ['pienso', -55.2, 91, 7], ['huevos', -53, 87.4, 6], ['pozo', -60, 84.9, 5]] },
  { name: 'Remedios', job: 'lechera', home: 2, tool: 'cubo', tasks: [['ordenar', -111.7, 90.2, 14], ['pienso', -114, 84.4, 8], ['pozo', -60, 84.9, 5]] },
  { name: 'Anselmo', job: 'molinero', home: -1, tool: 'saco', tasks: [['saco_coge', -36, 83.6, 3], ['saco_deja', -88.5, 95.4, 3], ['descanso', -36, 83.6, 6]] },
];
const FARM_LINES = {
  hortelano: ['Las coles de este año salen como cabezas de trol. Gordas y verdes.', 'Si ves un gnomo en el huerto, no le hables. Te roba las zanahorias.', 'Aquí abajo no llega el ruido del pueblo. Ni tus bichos raros, gracias a la tierra.', 'Riego con agua del río. Dicen que Nessie la deja más dulce.'],
  hortelana: ['¡Cuidado con las acelgas! Que me ha costado lo mío.', 'Lo que no vendemos en el mercadillo lo comen los qilines. Son unos golosos.', 'Mi Fermín cava y yo riego. Así llevamos treinta años.', 'Con lluvia no riego, y con nieve tampoco. Hasta el huerto descansa.'],
  gallinera: ['Mis basiliscos no miran mal a nadie. Bueno, al zorro sí.', 'Los huevos de basilisco tienen la yema verde. Están riquísimos en tortilla.', 'El gallo se cree el rey. Tiene cola de serpiente, ¡pero se cree el rey!', 'Si no recojo los huevos a tiempo, los esconden. Son muy listos.'],
  lechera: ['La leche de qilin da energía para todo el día. Yo con un vaso subo al pueblo corriendo.', 'Los qilines no pisan ni la hierba: andan de puntillas para no hacerle daño.', 'Ordeñar a un qilin es fácil. Lo difícil es que se esté quieto cuando hay tormenta.', 'Si le brilla la crin, está contento. Y entonces la leche sale más dulce.'],
  molinero: ['Harina para el pan de todo el valle. Las aspas no paran.', 'Ahí arriba en el molino hay más paja que en un nido de grifo.', '¿Has oído ruidos en el molino por la noche? Yo tampoco. Ejem.', 'Saco va, saco viene. Así se me han puesto los brazos.'],
};
const farmers18 = [];
function makeTool(p, tool) {
  const a = p.userData.armR; if (!a) return;
  if (tool === 'azada') { bx(a, .06, 1.4, .06, 0x6b4428, 0, -.7, .25); bx(a, .3, .06, .2, 0x8a8e96, 0, -1.38, .35); }
  if (tool === 'regadera') { bx(a, .34, .3, .24, 0x6a8a9a, 0, -.86, .15); const sp = bx(a, .06, .06, .35, 0x6a8a9a, 0, -.82, .42); sp.rotation.x = -.5; }
  if (tool === 'cesta') bx(a, .4, .26, .3, 0xb8905a, 0, -.86, .1);
  if (tool === 'cubo') bx(a, .3, .32, .3, 0x9aa0a8, 0, -.88, .05);
}
function spawnFarmers() {
  FARMERS18.forEach((d, i) => {
    const p = makePerson({ hasCloak: false, beard: d.name === 'Fermín' || d.name === 'Anselmo', shirt: [0x8a6428, 0x6e3a2c, 0x7d3240, 0x3b5239, 0x9b8662][i] });
    strawHat(p); makeTool(p, d.tool);
    const t0 = d.tasks[0]; p.position.set(t0[1], meshH(t0[1], t0[2]), t0[2]); farmDyn.add(p);
    let sack = null;
    if (d.tool === 'saco') { sack = bx(p.userData.body || p, .55, .45, .4, 0xd8c8a0, .25, 1.75, -.05); sack.visible = false; }
    const f = { d, p, i: 0, phase: 'walk', path: [], t: 0, sack, talk: 0, home: false, fx: 0 };
    hitbox(p, .9, 2, .9, 0, 1, 0, { label: () => `Hablar con ${d.name} (${d.job})`, enabled: () => p.visible, action: () => talkFarmer(f) });
    planTo(f, t0[1], t0[2]);
    farmers18.push(f);
  });
}
function talkFarmer(f) {
  faceTo(f.p, player.x, player.z); f.talk = 4.5;
  say(`${f.d.name} · ${f.d.job}`, pick(FARM_LINES[f.d.job.replace(/a$/, 'a')] || FARM_LINES.hortelano));
}
// camino: sale a la calle, va por ella y entra por el pasillo más cercano (sin atravesar huertos ni corrales)
function planTo(f, x, z) {
  const P = f.p.position, pts = [];
  const needLane = Math.abs(P.z - LANE_Z) > 1.2 || Math.abs(z - LANE_Z) > 1.2;
  if (needLane && Math.abs(P.x - x) > 1.5) {
    const exitX = laneAccess(P.x, P.z), entX = laneAccess(x, z);
    if (Math.abs(P.z - LANE_Z) > 1.2) { pts.push({ x: exitX, z: P.z }); pts.push({ x: exitX, z: LANE_Z }); }
    pts.push({ x: entX, z: LANE_Z });
    if (Math.abs(z - LANE_Z) > 1.2) pts.push({ x: entX, z });
  }
  pts.push({ x, z });
  f.path = pts; f.phase = 'walk';
}
// columna por la que se baja de la calle a cada sitio (pasillos entre huertos, o el propio punto si está libre)
function laneAccess(x, z) {
  if (z < LANE_Z + 1) return x;
  if (x < -104) return -106.5;                 // corral del qilin: por su lado este (y entra por la portilla)
  if (x > -98.5 && x < -67) return x < -86 ? -88.5 : -77.5;
  if (x > -56 && x < -44) return x < -50 ? -56 : -44;
  return x;
}
function farmAct(f, dt) {
  const u = f.p.userData, a = f.d.tasks[f.i][0];
  u.body.rotation.x = 0;
  if (a === 'cavar') { u.armR.rotation.x = u.armL.rotation.x = -1.4 + Math.sin(T * 4 + f.d.name.length) * .9; u.body.rotation.x = .18; if (Math.sin(T * 4 + f.d.name.length) < -.95 && Math.random() < .3) burst(f.p.position.clone().add(new THREE.Vector3(Math.sin(f.p.rotation.y) * 1, .1, Math.cos(f.p.rotation.y) * 1)), [0x5a3a22, 0x4a2e1a], 3, { e: 0 }); }
  else if (a === 'regar') { u.armR.rotation.x = -1.1; f.fx -= dt; if (f.fx <= 0 && wxNow().k !== 'lluvia') { f.fx = .12; burst(f.p.position.clone().add(new THREE.Vector3(Math.sin(f.p.rotation.y) * .9, .8, Math.cos(f.p.rotation.y) * .9)), [0x7ac8ff, 0xa8e0ff], 2, { e: .3, size: .04, dir: new THREE.Vector3(0, -1, 0) }); } }
  else if (a === 'recoger' || a === 'huevos') { u.body.rotation.x = .55; u.armR.rotation.x = -1 + Math.sin(T * 3) * .4; u.armL.rotation.x = -1 - Math.sin(T * 3) * .4; }
  else if (a === 'pienso') { u.armR.rotation.x = -.9 + Math.sin(T * 5) * .7; f.fx -= dt; if (f.fx <= 0) { f.fx = .7; burst(f.p.position.clone().add(new THREE.Vector3(Math.sin(f.p.rotation.y) * .8, 1, Math.cos(f.p.rotation.y) * .8)), [0xe8c860, 0xd8a840], 6, { e: .2, size: .04 }); } }
  else if (a === 'ordenar') {
    u.sit = true; animPerson(f.p, T, false, dt);
    const on = milkReady18();
    u.armR.rotation.x = -1.1 + (on ? Math.sin(T * 8) * .25 : 0); u.armL.rotation.x = -1.1 - (on ? Math.sin(T * 8) * .25 : 0);
    f.fx -= dt; if (on && f.fx <= 0 && milkPail18) { f.fx = .25; burst(milkPail18.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .55, 0)), [0xffffff, 0xf4f0e6], 2, { e: .2, size: .035, dir: new THREE.Vector3(0, -1, 0) }); }
  }
  else if (a === 'pozo') { u.armR.rotation.x = u.armL.rotation.x = -1.2 + Math.sin(T * 2.5) * .5; }
  else { u.armR.rotation.x *= .9; u.armL.rotation.x *= .9; }
}
function farmTaskDone(f) {
  const a = f.d.tasks[f.i][0];
  if (a === 'ordenar') { S.farm18.milk = Math.min(4, S.farm18.milk + 1); }
  if (a === 'saco_coge' && f.sack) f.sack.visible = true;
  if (a === 'saco_deja' && f.sack) f.sack.visible = false;
  f.p.userData.sit = false; f.p.userData.body.rotation.x = 0;
  if (milkPail18) milkPail18.visible = false;
}
function farmNight() { return !S || S.hour >= 20.5 || S.hour < 7; }
function updFarmers(dt) {
  const night = farmNight() || (typeof terrorOn === 'function' && terrorOn());
  for (const f of farmers18) {
    const P = f.p.position, d = f.d;
    if (f.talk > 0) { f.talk -= dt; faceTo(f.p, player.x, player.z); animPerson(f.p, T, false, dt); continue; }
    // de noche, a casa (el molinero duerme en el molino)
    if (night && !f.home) {
      if (f.phase !== 'gohome') { const h = d.home >= 0 ? FARM_HOUSES[d.home] : MILL; f.p.userData.sit = false; planTo(f, h.x, h.z + h.d / 2 + .8); f.phase = 'gohome'; }
    }
    if (!night && f.home) { f.home = false; f.p.visible = true; f.i = 0; planTo(f, d.tasks[0][1], d.tasks[0][2]); }
    if (f.home) continue;
    if (f.phase === 'walk' || f.phase === 'gohome') {
      const tg = f.path[0];
      if (!tg) { if (f.phase === 'gohome') { f.home = true; f.p.visible = false; } else { f.phase = 'work'; f.t = d.tasks[f.i][3]; } continue; }
      const dx = tg.x - P.x, dz = tg.z - P.z, L = Math.hypot(dx, dz);
      if (L < .25) { f.path.shift(); continue; }
      const sp = (f.phase === 'gohome' ? 1.6 : 1.25) * (typeof wxWalkK === 'function' ? wxWalkK() : 1);
      if (playerAhead16 && playerAhead16(P, { x: dx, z: dz }, 1.1)) { animPerson(f.p, T, false, dt); continue; }
      const q = { x: P.x + dx / L * sp * dt, z: P.z + dz / L * sp * dt };
      P.set(q.x, groundY(q.x, q.z), q.z); f.p.rotation.y = Math.atan2(dx, dz);
      animPerson(f.p, T, true, dt);
      // si se aleja de la zona por un fallo, vuelve
      if (!inFarmZone(P.x, P.z, 2)) { P.set(d.tasks[0][1], meshH(d.tasks[0][1], d.tasks[0][2]), d.tasks[0][2]); f.path = []; }
    } else if (f.phase === 'work') {
      const milking = d.tasks[f.i][0] === 'ordenar';
      if (!milking || milkReady18()) f.t -= dt;
      const look = { cavar: [0, 1], regar: [0, 1], recoger: [0, 1], huevos: [0, 1], pienso: [0, 1], ordenar: [-1, 0], pozo: [0, 1] }[d.tasks[f.i][0]];
      if (look) f.p.rotation.y = Math.atan2(look[0], look[1]);
      if (d.tasks[f.i][0] !== 'ordenar') animPerson(f.p, T, false, dt);
      farmAct(f, dt);
      if (f.t <= 0) { farmTaskDone(f); f.i = (f.i + 1) % d.tasks.length; const nt = d.tasks[f.i]; planTo(f, nt[1], nt[2]); }
    }
  }
  // vendedores: de día en su puesto, de noche se van
  for (const s of STALLS18) if (s.vend) { const on = !farmNight(); if (s.vend.visible !== on) s.vend.visible = on; if (on) { animPerson(s.vend, T, false, dt); s.vend.userData.head.rotation.y = Math.sin(T * .5 + s.x) * .4; } }
}

/* ---------------- H4: animales del corral ---------------- */
function penWander(a, dt, sp, scale) {
  const P = a.m.position, pen = a.pen, m = 1.1;
  if (!a.tgt || Math.hypot(a.tgt.x - P.x, a.tgt.z - P.z) < .2) {
    a.t -= dt; if (a.t > 0) return false;
    a.t = rnd(1.5, 5); a.tgt = { x: pen.x + rnd(-pen.w / 2 + m, pen.w / 2 - m), z: pen.z + rnd(-pen.d / 2 + m + (scale ? 1.2 : .4), pen.d / 2 - m) };
  }
  const dx = a.tgt.x - P.x, dz = a.tgt.z - P.z, L = Math.hypot(dx, dz) || 1;
  P.x += dx / L * sp * dt; P.z += dz / L * sp * dt; P.y = a.y;
  a.m.rotation.y = Math.atan2(dx, dz);
  return true;
}
function updPens(dt) {
  if (!farmBuilt) return;
  const near = Math.hypot(player.x - -80, player.z - 88) < 90;
  if (!near) return;
  for (const h of hens18) {
    animCreature(h.m, T);
    const moving = penWander(h, dt, .9, false);
    // picotea el suelo cuando está parado
    const head = h.m.userData.parts && h.m.userData.parts.heads && h.m.userData.parts.heads[0];
    if (!moving && head) head.rotation.x = Math.max(0, Math.sin(T * 6 + h.y * 3 + h.m.position.x)) * .9;
    if (Math.random() < dt * .03 && Math.hypot(player.x - h.m.position.x, player.z - h.m.position.z) < 18) { beep(rnd(700, 820), .08, 'square', .02, rnd(500, 600)); beep(rnd(900, 1000), .14, 'square', .02, rnd(600, 700), .09); }
  }
  const milker = farmers18.find(f => f.d.job === 'lechera');
  const wantMilk = milker && !milker.home && milker.d.tasks[milker.i][0] === 'ordenar' && (milker.phase === 'work' || milker.path.length <= 3);
  for (const q of qilins18) {
    animCreature(q.m, T);
    if (q === qilins18[0] && wantMilk) {
      // el qilin va junto al taburete y se queda de costado para que lo ordeñen
      const P = q.m.position, dx = MILK18.qx - P.x, dz = MILK18.z - P.z, L = Math.hypot(dx, dz);
      if (L > .08) { P.x += dx / L * Math.min(L, .7 * dt); P.z += dz / L * Math.min(L, .7 * dt); q.m.rotation.y = Math.atan2(dx, dz); q.inPlace = false; }
      else { q.inPlace = true; q.m.rotation.y += (0 - q.m.rotation.y) * Math.min(1, dt * 3); }
      P.y = q.y; q.tgt = null;
      if (milkPail18) milkPail18.visible = milker.phase === 'work' && q.inPlace;
    } else { q.inPlace = false; penWander(q, dt, .55, true); }
    q.glowT -= dt;
    if (q.glowT <= 0) { q.glowT = rnd(3, 7); burst(q.m.position.clone().add(new THREE.Vector3(0, 1.6, 0)), [0xffd23a, 0xfff0a0, 0x8fe0b0], 10, { e: 1, size: .05 }); }
  }
  // huevos en los nidales y cántaras de leche, según lo que haya
  ensure18();
  const day = !farmNight();
  if (day && S.farm18.eggs < 6) S.farm18.eggT = (S.farm18.eggT || 0) + dt * DAYLEN[CFG.dayLen] / 60 * S.admin.speed;
  if ((S.farm18.eggT || 0) >= 1.5) { S.farm18.eggT = 0; S.farm18.eggs = Math.min(6, S.farm18.eggs + 1); }
  eggMeshes.forEach((e, i) => { const v = i < S.farm18.eggs; if (e.visible !== v) e.visible = v; });
  churnMeshes.forEach((c, i) => { const v = i < S.farm18.milk; if (c.visible !== v) c.visible = v; });
}

function milkReady18() { const q = qilins18[0]; return !!(q && q.inPlace && Math.abs(q.m.rotation.y) < .2); }

/* ---------------- H3: el mercadillo ---------------- */
const FARM_GOODS = {
  huerta: [
    { id: 'verdura', n: 'Cesta de verduras', i: '🥬', p: 12, h: 'Comida de verdad: −25 % de cansancio hasta que duermas.', buy: () => snack18(.25) },
    { id: 'pan', n: 'Hogaza del molino', i: '🍞', p: 8, h: 'Pan de la harina de Anselmo: −10 % de cansancio hasta que duermas.', buy: () => snack18(.1) },
  ],
  huevos: [
    { id: 'huevo', n: 'Huevo de basilisco', i: '🥚', p: 25, h: 'Yema verde: con ella preparas +2 del remedio del que menos tengas.', stock: () => S.farm18.eggs, take: () => S.farm18.eggs--, buy: () => eggRemedy18() },
  ],
  leche: [
    { id: 'leche', n: 'Leche de qilin', i: '🥛', p: 30, h: 'Paso ligero durante 2 minutos (andas un 35 % más rápido).', stock: () => S.farm18.milk, take: () => S.farm18.milk--, buy: () => { player.boost = Math.max(player.boost || 0, 120); return '⚡ ¡Paso ligero durante 2 minutos!'; } },
  ],
};
function snack18(v) {
  if (!S.snack18 || S.snack18.day !== S.day) S.snack18 = { day: S.day, v: 0 };
  S.snack18.v = Math.min(.5, S.snack18.v + v);
  return `😋 Cansancio −${Math.round(S.snack18.v * 100)} % hasta que duermas (máx. 50 %).`;
}
function eggRemedy18() {
  ensure12();
  const max = stockMax();
  const ks = Object.keys(REMEDIOS).filter(k => (S.stock[k] || 0) < max).sort((a, b) => (S.stock[a] || 0) - (S.stock[b] || 0));
  if (!ks.length) return '🥚 Tienes la estantería llena: el huevo te lo comes en tortilla.';
  const k = ks[0]; S.stock[k] = Math.min(max, (S.stock[k] || 0) + 2);
  return `🥚 Con la yema preparas ${REMEDIOS[k].i} ${REMEDIOS[k].n} (+2).`;
}
// el cansancio baja con lo que comes del mercadillo
const _fatigue18 = fatigue;
fatigue = function () { const v = _fatigue18(); const s = S && S.snack18 && S.snack18.day === S.day ? S.snack18.v : 0; return clamp(v - s, 0, 1); };
function openFarmStall(id) {
  ensure18();
  const s = STALLS18.find(x => x.id === id);
  if (farmNight()) { toast('El puesto está cerrado. Vuelve de día.'); return; }
  const rows = FARM_GOODS[id].map(g => {
    const st = g.stock ? g.stock() : null, out = st !== null && st <= 0;
    return `<div style="display:flex;gap:10px;align-items:center;margin:6px 0;padding:6px;border:2px solid #5a4630;border-radius:8px">
      <div style="font-size:2em">${g.i}</div><div style="flex:1"><b>${g.n}</b>${st !== null ? ` · quedan <b>${st}</b>` : ''}<br><small>${g.h}</small></div>
      <button data-g="${g.id}" ${out || S.money < g.p ? 'disabled' : ''}>${out ? 'Agotado' : `Comprar · ${g.p} 💰`}</button></div>`;
  }).join('');
  const intro = { huerta: '«Todo de la huerta, recogido esta mañana. Y el pan, de la harina del molino.»', huevos: '«Huevos de basilisco galliforme. La yema es verde, pero no muerden.»', leche: '«Leche de qilin, recién ordeñada. Un vaso y subes la cuesta del pueblo sin resoplar.»' }[id];
  openModal(`<h2>🧺 ${s.n.charAt(0) + s.n.slice(1).toLowerCase()}</h2><p>${s.vendor}: ${intro}</p>${rows}<p>Tienes <b>${Math.floor(S.money)} 💰</b>.</p>`);
  document.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    const g = FARM_GOODS[id].find(x => x.id === b.dataset.g);
    if (S.money < g.p) { SFX.bad(); toast('No te llega.', 'bad'); return; }
    if (g.stock && g.stock() <= 0) return;
    S.money -= g.p; S.today.spent += g.p; if (g.take) g.take();
    if (SFX.buy) SFX.buy(); else SFX.coin();
    toast(g.buy(), 'good'); save(); openFarmStall(id);
  });
}

/* ---------------- suelo plano y techo en los edificios ---------------- */
function farmBldAt(x, z) { if (!inFarmZone(x, z, 1)) return null; for (const b of FARM_BLD) if (x > b.x1 && x < b.x2 && z > b.z1 && z < b.z2) return b; return null; }
const _groundY18 = groundY;
groundY = function (x, z) { const b = farmBldAt(x, z); return b ? b.fy : _groundY18(x, z); };
const _wxIndoor18 = wxIndoor;
wxIndoor = function () { const c = camera.position; return _wxIndoor18() || !!farmBldAt(c.x, c.z); };

/* ---------------- enganche y depuración ---------------- */
const _step18 = step;
step = function (dt) {
  if (S) safe17('granja', ensure18);
  if (!farmBuilt && townDyn) safe17('granja-obra', buildFarm18);
  _step18(dt);
  if (mode === 'play' && farmBuilt) { safe17('campesinos', () => updFarmers(dt)); safe17('corrales', () => updPens(dt)); safe17('puertas', () => updDoors18(dt)); }
};
(function () {
  if (!Q18.has('granja18') && !Q18.has('puesto18')) return;
  const spots = { '': [-78, 103, 0, -.08], casa: [-86, 82.5, 0, -.1], molino: [-36, 81.2, 0, -.05], corral: [-50, 86, 3.14, -.25], qilin: [-104, 89, -1.57, -.15], huerto: [-80, 84.5, 3.14, -.2], ordeno: [-108, 93.5, -.85, -.3], carteles: [-114, 98.5, 0, -.1] };
  setTimeout(() => {
    const k = Q18.get('granja18') || '', s = spots[k] || spots[''];
    if (!Q18.has('look')) { teleport(s[0], s[1], s[2]); player.pitch = s[3]; }
    if (Q18.has('puesto18')) openFarmStall(Q18.get('puesto18') || 'huerta');
    // ?ordeno18: adelanta hasta que Remedios está ordeñando y el qilin a su lado
    if (Q18.has('ordeno18')) { const f = farmers18.find(f => f.d.job === 'lechera'); let n = 0;
      while (n++ < 6000 && !(f.phase === 'work' && f.d.tasks[f.i][0] === 'ordenar' && milkReady18())) step(1 / 20);
      for (let i = 0; i < 20; i++) step(1 / 20);
      teleport(-108.2, 93.6, 0); player.yaw = .75; player.pitch = -.32;
      console.log('ORDENO18 pasos=' + n + ' listo=' + milkReady18() + ' rem=' + f.p.position.x.toFixed(1) + ',' + f.p.position.z.toFixed(1) + ' qilin=' + qilins18[0].m.position.x.toFixed(1) + ',' + qilins18[0].m.position.z.toFixed(1)); }
    // ?puerta18: entra andando en la casa de Petra y dice dónde acaba (prueba de que se puede pasar)
    if (Q18.has('puerta18')) { const h = FARM_HOUSES[1]; teleport(h.x, h.z + 6, 0); player.pitch = -.1; keys.KeyW = true; for (let i = 0; i < 90; i++) step(1 / 20); keys.KeyW = false; step(1 / 20);
      console.log('PUERTA18 jugador z=' + player.z.toFixed(2) + ' dentro=' + !!farmBldAt(player.x, player.z) + ' puerta=' + DOORS18[1].a.toFixed(2)); }
  }, 1500);
})();
