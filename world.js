'use strict';
/* =========================================================
   VETERINARIO MÍTICO · mundo (pueblo, clínica, local perturbante)
   ========================================================= */
const winMat = new THREE.MeshLambertMaterial({ color: 0x9fd6ff, emissive: 0xffc870, emissiveIntensity: 0 });
const lampMat = new THREE.MeshLambertMaterial({ color: 0xffe0a0, emissive: 0xffc860, emissiveIntensity: .3 });
const waterMat = new THREE.MeshLambertMaterial({ color: 0x4aa8e0, emissive: 0x1a4a6a, transparent: true, opacity: .8 });
const glassMat = new THREE.MeshLambertMaterial({ color: 0xbfe0ff, transparent: true, opacity: .28 });

/* ---------- piezas reutilizables ---------- */
function windowAt(st, x, y, zf, face, o = {}) {  // ventana en pared perpendicular a z
  const w = o.w || 1, h = o.h || 1.2;
  bx(st, w + .2, h + .2, .1, o.frame || 0xf4ecd8, x, y, zf + face * .04);
  const g = new THREE.Mesh(BOX, winMat); g.scale.set(w, h, .04); g.position.set(x, y, zf + face * .09); g.castShadow = false; st.add(g);
  bx(st, .06, h, .06, o.frame || 0xf4ecd8, x, y, zf + face * .11); bx(st, w, .06, .06, o.frame || 0xf4ecd8, x, y + h * .1, zf + face * .11);
  bx(st, w + .35, .1, .25, o.frame || 0xf4ecd8, x, y - h / 2 - .1, zf + face * .14);
  if (o.shutter) { bx(st, .3, h + .1, .06, o.shutter, x - w / 2 - .28, y, zf + face * .08); bx(st, .3, h + .1, .06, o.shutter, x + w / 2 + .28, y, zf + face * .08); }
  if (o.flowers) { bx(st, w + .1, .25, .3, 0x8a5a32, x, y - h / 2 - .3, zf + face * .22); for (let i = 0; i < 5; i++) bx(st, .14, .16, .14, pick([0xe0507a, 0xffd23a, 0xf4f0e6, 0xd0302a]), x - w / 2 + .1 + i * w / 4.4, y - h / 2 - .12, zf + face * .22); }
}
function windowSide(st, x, y, z, face, o = {}) {  // ventana en pared perpendicular a x
  const w = o.w || 1, h = o.h || 1.2;
  bx(st, .1, h + .2, w + .2, o.frame || 0xf4ecd8, x + face * .04, y, z);
  const g = new THREE.Mesh(BOX, winMat); g.scale.set(.04, h, w); g.position.set(x + face * .09, y, z); st.add(g);
  bx(st, .06, h, .06, o.frame || 0xf4ecd8, x + face * .11, y, z);
  bx(st, .25, .1, w + .35, o.frame || 0xf4ecd8, x + face * .14, y - h / 2 - .1, z);
}
function gableRoof(st, x, z, w, d, baseY, rise, roofM, fillM) {
  const th = Math.atan(rise / (d / 2)), L = (d / 2) / Math.cos(th) + .5;
  const a = bx(st, w, .22, L, roofM, x, baseY + rise / 2 + .1, z + d / 4); a.rotation.x = th;
  const b = bx(st, w, .22, L, roofM, x, baseY + rise / 2 + .1, z - d / 4); b.rotation.x = -th;
  bx(st, w + .05, .18, .3, 0x5a2a1e, x, baseY + rise + .12, z);
  const steps = 5;
  for (let i = 0; i < steps; i++) bx(st, w - .5, rise / steps, (d - .6) * (1 - (i + .5) / steps), fillM, x, baseY + rise / steps * (i + .5), z);
}
function lampPost(st, dyn, list, x, z) {
  bx(st, .14, 3.4, .14, 0x2a2a30, x, 1.7, z); bx(st, .3, .2, .3, 0x2a2a30, x, .1, z);
  bx(st, .5, .08, .5, 0x2a2a30, x, 3.45, z);
  const l = new THREE.Mesh(BOX, lampMat); l.scale.set(.34, .4, .34); l.position.set(x, 3.2, z); dyn.add(l);
  colBox(list, x, z, .35, .35);
}
function bench(st, list, x, z, ry = 0) {
  const g = grp(st, x, 0, z); g.rotation.y = ry;
  bx(g, 1.8, .08, .5, 0x8a5a32, 0, .5, 0); bx(g, 1.8, .5, .08, 0x8a5a32, 0, .82, -.23);
  [-1, 1].forEach(s => { bx(g, .08, .5, .5, 0x2a2a30, s * .8, .25, 0); });
  const c = Math.abs(Math.sin(ry)) > .5; colBox(list, x, z, c ? .6 : 1.9, c ? 1.9 : .6);
}
function tree(st, list, x, z, s = 1, y = 0) {
  bx(st, .35 * s, 1.8 * s, .35 * s, tmat('bark', 1), x, y + .9 * s, z);
  const c1 = pick([0x4f9a4a, 0x5aa850, 0x468a42]), c2 = shade(c1, 1.15);
  bx(st, 2 * s, 1.3 * s, 2 * s, c1, x, y + 2.2 * s, z); bx(st, 1.5 * s, 1 * s, 1.5 * s, c2, x + .1, y + 3.1 * s, z - .1); bx(st, .8 * s, .6 * s, .8 * s, c2, x - .1, y + 3.8 * s, z + .1);
  bx(st, 1.4 * s, .4 * s, 1.4 * s, c1, x + .5 * s, y + 1.6 * s, z + .4 * s);
  if (list) colBox(list, x, z, .5 * s, .5 * s);
}
function pine(st, x, z, s = 1) {
  const y = terrainH(x, z) - .2;
  bx(st, .3 * s, 1.2 * s, .3 * s, 0x5a3a22, x, y + .6 * s, z);
  const c = pick([0x2f6a3a, 0x3a7a42, 0x2a5e34]);
  for (let i = 0; i < 3; i++) { const m = bx(st, (2.2 - i * .6) * s, .9 * s, (2.2 - i * .6) * s, i % 2 ? shade(c, 1.12) : c, x, y + (1.4 + i * .8) * s, z); m.rotation.y = i * .7; }
  bx(st, .3 * s, .5 * s, .3 * s, c, x, y + 3.6 * s, z);
}
function rock(st, x, z, s, y) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), mat(pick([0x8a8378, 0x7a7368, 0x9a9488])));
  m.position.set(x, (y ?? terrainH(x, z)) + s * .3, z); m.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3)); m.scale.y = .7; m.castShadow = m.receiveShadow = true; st.add(m);
}

/* ---------- casas ---------- */
const HOUSES = [];   // { idx, ownerName, door: Vector3, lane: z, hasCage, cageSp, secret }
function house(st, dyn, list, x, z, w, d, h, wallT, roofT, face, o = {}) {
  // planta baja de sillería, piso alto con entramado de madera que vuela un poco, tejado de tablillas o pizarra
  const h1 = 3.4, h2 = 3.0, ov = .3;
  const stoneM = tmat('ashlar', .5), timberM = tmat('timber', .5, o.tint || 0xffffff);
  wall(st, list, w, h1, d, stoneM, x, h1 / 2, z);
  bx(st, w + .5, .16, d + .5, 0x4a2e18, x, h1 + .08, z);
  bx(st, w + ov * 2, h2, d + ov * 2, timberM, x, h1 + .16 + h2 / 2, z);
  const top = h1 + .16 + h2;
  gableRoof(st, x, z, w + ov * 2 + .7, d + ov * 2 + .7, top, 2.4, tmat(roofT === 'roofSlate' ? 'roofSlate' : 'shingle', 1), timberM);
  // esquinas reforzadas con piedra grande
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => bx(st, .5, h1, .5, tmat('ashlar', 1), x + sx * (w / 2 - .1), h1 / 2, z + sz * (d / 2 - .1))));
  const fz = z + face * d / 2, fzu = z + face * (d / 2 + ov), dx = x + (o.doorOff || 0);
  // puerta con arco de piedra
  bx(st, 1.8, 2.9, .2, tmat('ashlar', 1), dx, 1.45, fz + face * .06);
  bx(st, 1.2, 2.4, .12, o.doorCol || pick([0x6b4428, 0x5a3a22, 0x7a4a2a]), dx, 1.2, fz + face * .14);
  for (let k = 0; k < 4; k++) bx(st, .05, 2.3, .03, 0x3a2414, dx - .45 + k * .3, 1.2, fz + face * .21);
  bx(st, .1, .1, .06, 0x3a3a3a, dx + .4, 1.2, fz + face * .22);
  bx(st, 2.2, .18, 1.1, tmat('ashlar', .5), dx, .09, fz + face * .55);
  // farolillo junto a la puerta
  const lt = new THREE.Mesh(BOX, lampMat); lt.scale.set(.22, .3, .22); lt.position.set(dx + 1.1, 2.3, fz + face * .3); dyn.add(lt);
  bx(st, .06, .06, .35, 0x2a2a2a, dx + 1.1, 2.5, fz + face * .17);
  // ventanas de los dos pisos
  [-w / 2 + 1.5, w / 2 - 1.5].filter(v => Math.abs(v - (o.doorOff || 0)) > 1.6).forEach(wx => windowAt(st, x + wx, 1.7, fz, face, { w: 1.1, h: 1.2, shutter: o.shutter, flowers: true }));
  [-w / 3, w / 3].forEach(wx => windowAt(st, x + wx, h1 + 1.7, fzu, face, { w: 1.1, h: 1.2, shutter: o.shutter }));
  windowSide(st, x - w / 2 - ov, h1 + 1.7, z, -1, { w: 1.1 }); windowSide(st, x + w / 2 + ov, h1 + 1.7, z, 1, { w: 1.1 });
  windowSide(st, x - w / 2, 1.7, z, -1, { w: 1.1 }); windowSide(st, x + w / 2, 1.7, z, 1, { w: 1.1 });
  // balcón de madera en el piso alto
  const bw = Math.min(4.2, w - 2.5), bzz = fzu + face * .55;
  bx(st, bw, .12, 1.1, 0x6b4428, x, h1 + .3, bzz);
  bx(st, bw, .08, .08, 0x5a3820, x, h1 + 1.2, bzz + face * .5);
  for (let k = 0; k <= 8; k++) bx(st, .06, .9, .06, 0x5a3820, x - bw / 2 + k * bw / 8, h1 + .78, bzz + face * .5);
  [-1, 1].forEach(sx => { const br = bx(st, .12, .9, .12, 0x4a2e18, x + sx * (bw / 2 - .2), h1 - .3, fz + face * .4); br.rotation.x = face * .6; });
  // chimenea de piedra
  bx(st, .9, 2.6, .9, tmat('ashlar', 1), x + w / 3, top + 1.4, z - face * d / 5);
  bx(st, 1.1, .2, 1.1, 0x4a4238, x + w / 3, top + 2.75, z - face * d / 5);
  const idx = HOUSES.length;
  const ownerName = DUENOS[idx % DUENOS.length];
  const hasCage = idx % 3 === 1;
  const cageSp = SP_IDS[(idx * 2 + 1) % SP_IDS.length];
  const secret = HOUSE_SECRETS[idx % HOUSE_SECRETS.length];
  HOUSES.push({ idx, ownerName, door: new THREE.Vector3(dx, 0, fz + face * 1.1), lane: face > 0 ? -1.6 : 1.6, hasCage, cageSp, secret, face });
  hitbox(dyn, 1.6, 2.6, .8, dx, 1.3, fz + face * .4, { label: () => `Casa de ${ownerName} · entrar`, action: () => enterHouse(idx) });
}

/* ---------- interiores visitables de casas ---------- */
let houseGrp = null, houseCagePet = null;
function clearHouseInterior() {
  if (houseGrp) { removeInteract(houseGrp); scene.remove(houseGrp); houseGrp = null; }
  houseCagePet = null;
  COL.house.length = 0;
}
function buildHouseInterior(idx) {
  clearHouseInterior();
  const h = HOUSES[idx]; if (!h) return;
  const g = houseGrp = new THREE.Group();
  const L = COL.house;
  const cx = 0, cz = -300, W = 8, D = 7, H = 3.4;
  // suelo, techo y luz cálida
  bx(g, W, .12, D, tmat('wood', .6), cx, -.06, cz);
  bx(g, W, .12, D, 0xdecda8, cx, H + .06, cz);
  const pl = new THREE.PointLight(0xffd898, 1.0, 12); pl.position.set(cx, H - .5, cz); g.add(pl);
  const rug = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ map: TEX.fabric })); rug.scale.set(2.8, .02, 2.2); rug.position.set(cx, .01, cz + .2); g.add(rug);
  // paredes
  wall(g, L, W, H, .24, tmat('plaster', .5), cx, H / 2, cz - D / 2);
  wall(g, L, .24, H, D, tmat('plaster', .5), cx - W / 2, H / 2, cz);
  wall(g, L, .24, H, D, tmat('plaster', .5), cx + W / 2, H / 2, cz);
  wall(g, L, W, H, .24, tmat('plaster', .5), cx, H / 2, cz + D / 2);
  // puerta de salida (sur)
  bx(g, 1.2, 2.3, .1, 0x6b4428, cx, 1.15, cz + D / 2 - .14);
  bx(g, .1, .1, .1, ACC.gold, cx + .4, 1.15, cz + D / 2 - .2);
  hitbox(g, 1.4, 2.4, .6, cx, 1.2, cz + D / 2 - .3, { label: () => 'Salir al pueblo', action: () => exitHouse() });
  // chimenea, cama, mesa y estantería
  bx(g, 1.6, 2.2, .7, tmat('stone', .6), cx, 1.1, cz - D / 2 + .4);
  bx(g, .8, .6, .3, 0xff6a1a, cx, .35, cz - D / 2 + .6, .9);
  colBox(L, cx, cz - D / 2 + .4, 1.6, .8);
  bx(g, 1.9, .45, 1.1, 0x6b4428, cx - 2.6, .22, cz - 2.2); bx(g, 1.7, .2, .95, 0xc86a4a, cx - 2.6, .5, cz - 2.2);
  colBox(L, cx - 2.6, cz - 2.2, 2.0, 1.2);
  bx(g, 1.4, .75, .9, 0x8a5a32, cx + 2.2, .38, cz + .6); colBox(L, cx + 2.2, cz + .6, 1.5, 1.0);
  bx(g, .16, .24, .16, 0xf4ecd8, cx + 2.2, .88, cz + .6); bx(g, .06, .08, .06, 0xffb020, cx + 2.2, 1.04, cz + .6, 1);
  // secreto / easter egg oculto
  const sx = cx + 2.8, sz = cz - 2.4;
  bx(g, .9, .55, .6, 0x5a3820, sx, .28, sz); bx(g, .94, .12, .64, ACC.gold, sx, .56, sz);
  colBox(L, sx, sz, 1.0, .7);
  hitbox(g, 1.1, 1.0, .8, sx, .5, sz, {
    label: () => S.houseSecrets[idx] ? `${h.secret.title} (ya revisado)` : `Examinar ${h.secret.title}`,
    action: () => inspectHouseSecret(idx),
  });
  // criatura enjaulada (si corresponde y aún no fue liberada)
  if (h.hasCage && !S.freedCages[idx]) {
    const jx = cx - 2.6, jz = cz + 1.6;
    bx(g, 1.1, .06, 1.0, tmat('straw', 1), jx, .03, jz);
    for (let b = 0; b < 5; b++) {
      bx(g, .04, .95, .04, 0x6a7478, jx - .48 + b * .24, .48, jz + .46);
      bx(g, .04, .95, .04, 0x6a7478, jx - .48 + b * .24, .48, jz - .46);
    }
    bx(g, 1.1, .05, 1.0, 0x6a7478, jx, .96, jz);
    houseCagePet = makePetMesh({ sp: h.cageSp, color: colorOf(h.cageSp, 'comun') });
    houseCagePet.scale.setScalar(.42); houseCagePet.position.set(jx, .08, jz); g.add(houseCagePet);
    colBox(L, jx, jz, 1.1, 1.0);
    hitbox(g, 1.2, 1.2, 1.2, jx, .5, jz, {
      label: () => `Liberar a ${ESPECIES[h.cageSp].n} enjaulado`,
      action: () => freeHouseCreature(idx),
    });
  }
  scene.add(g);
}

/* ---------- puestos del mercado y talleres ---------- */
const STALL_DEFS = [
  { id: 'forrajeria', n: 'FORRAJERÍA', x: -15.5, z: 13.5, ry: Math.PI / 2, col: 0xb8983a, vendor: 'Mencía', sp: 0x6a9a5a },
  { id: 'panaderia', n: 'HORNO DE PAN', x: -15.5, z: 21.5, ry: Math.PI / 2, col: 0xc8883a, vendor: 'Aldara', sp: 0xd8a860 },
  { id: 'herreria', n: 'HERRERÍA', x: 9.5, z: 19.5, ry: -Math.PI / 2, col: 0x5a5a62, vendor: 'Guzmán', sp: 0x3a3a3a },
  { id: 'rarezas', n: 'RAREZAS', x: 9.5, z: 25.5, ry: -Math.PI / 2, col: 0x6a3f90, vendor: 'Tadeo', sp: 0x8a5aa0 },
  { id: 'pregonero', n: 'PREGONERO', x: -9, z: 6.6, ry: Math.PI, col: 0x8a3a2a, vendor: 'Fray Berto', sp: 0x8a3a2a, board: true },
];
const STALL_NPCS = [];
function stallBooth(st, dyn, L, d) {
  const g = grp(st, d.x, 0, d.z); g.rotation.y = d.ry;
  if (d.board) {
    bx(g, .2, 2.4, .2, 0x5a3820, -1, 1.2, 0); bx(g, .2, 2.4, .2, 0x5a3820, 1, 1.2, 0);
    bx(g, 2.4, 1.5, .1, 0x8a5a32, 0, 1.7, 0); bx(g, 2.6, .2, .4, 0x4a2e18, 0, 2.55, 0);
    for (let k = 0; k < 4; k++) bx(g, .45, .55, .02, 0xf4ecd8, -.8 + k * .53, 1.7, .07);
  } else {
    bx(g, 2.8, .95, 1.1, 0x7a4e2a, 0, .47, 0); bx(g, 3, .1, 1.3, 0x5a3820, 0, 1.0, 0);
    [-1.35, 1.35].forEach(x => { bx(g, .14, 2.7, .14, 0x5a3820, x, 1.35, -.55); bx(g, .14, 2.3, .14, 0x5a3820, x, 1.15, .55); });
    for (let i = 0; i < 6; i++) { const a = bx(g, .5, .07, 1.7, i % 2 ? 0xf4ecd8 : d.col, -1.25 + i * .5, 2.6, .05); a.rotation.x = -.25; }
    for (let i = 0; i < 7; i++) bx(g, .24, .24, .24, d.id === 'herreria' ? pick([0x8a8a92, 0x6a6a72, 0xb0b0b8]) : d.id === 'panaderia' ? pick([0xc8883a, 0xd8a860, 0xb87830]) : d.id === 'rarezas' ? pick([0xc07aff, 0x6aff9a, 0xffd23a]) : pick([0x6a9a5a, 0x8aba5a, 0xc8d870]), -1.1 + (i % 4) * .7, 1.17, -.2 + Math.floor(i / 4) * .4);
    bx(g, 2.8, .05, .04, 0x3a2414, 0, 2.15, .6);
  }
  const odd = Math.abs(Math.sin(d.ry)) > .5;
  const sgn = signMesh(dyn, d.n, 1.8, .35, 0, 0, 0, 0, { size: 44, w: 384, h: 72, bg: '#f4ecd8', border: '#3a2614' });
  const so = d.board ? .23 : .7;   // J18: en el tablón, el cartel va apoyado sobre el tejadillo (antes flotaba delante)
  sgn.position.set(d.x + Math.sin(d.ry) * so, d.board ? 2.83 : 2.35, d.z + Math.cos(d.ry) * so); sgn.rotation.y = d.ry;
  if (d.board) [-.7, .7].forEach(k => { const p = bx(dyn, .08, .22, .08, 0x4a2e18, d.x + Math.sin(d.ry) * .18 + Math.cos(d.ry) * k, 2.76, d.z + Math.cos(d.ry) * .18 - Math.sin(d.ry) * k); p.rotation.y = d.ry; });
  const bw = odd ? 1.4 : 3.1, bd = odd ? 3.1 : 1.4;
  colBox(L, d.x, d.z, bw, bd);
  // vendedor detrás del puesto
  if (!d.board) {
    const v = makePerson({ shirt: d.sp, hatStyle: d.id === 'herreria' ? -1 : undefined });
    v.position.set(d.x - Math.sin(d.ry) * 1.1, 0, d.z - Math.cos(d.ry) * 1.1); v.rotation.y = d.ry; dyn.add(v);
    STALL_NPCS.push({ p: v, d });
  }
  hitbox(dyn, bw, 2.6, bd, d.x, 1.3, d.z, { label: () => `${d.n.charAt(0) + d.n.slice(1).toLowerCase()} · ${d.vendor}`, action: () => openStall(d.id) });
}
function lampPostAt(st, dyn, L, x, z, y) {
  bx(st, .16, 3.6, .16, 0x3a2a1c, x, y + 1.6, z); bx(st, .5, .4, .5, tmat('ashlar', 1), x, y, z);
  bx(st, .6, .08, .08, 0x2a2a2a, x, y + 3.35, z);
  const l = new THREE.Mesh(BOX, lampMat); l.scale.set(.34, .42, .34); l.position.set(x, y + 3.1, z); dyn.add(l);
  colBox(L, x, z, .35, .35);
}
function buildStalls(st, dyn, L) {
  STALL_NPCS.length = 0;
  STALL_DEFS.forEach(d => stallBooth(st, dyn, L, d));
  // carpintería y cantería: taller para ampliar la clínica
  const cx = 38, cz = -13;
  wall(st, L, 9, 3.4, 6, tmat('ashlar', .5), cx, 1.7, cz - 1);
  gableRoof(st, cx, cz - 1, 9.8, 6.8, 3.4, 2, tmat('shingle', 1), tmat('timber', .5));
  bx(st, 9.6, .14, 3.2, 0x5a3820, cx, 3.0, cz + 3.4);
  [-4.5, 0, 4.5].forEach(x => bx(st, .2, 3, .2, 0x5a3820, cx + x, 1.5, cz + 4.9));
  bx(st, 3, .9, 1, 0x8a5a32, cx - 1.8, .45, cz + 3.2); colBox(L, cx - 1.8, cz + 3.2, 3, 1);
  for (let k = 0; k < 5; k++) bx(st, 3.2, .12, .4, 0xb88a5a, cx + 2.6, .1 + k * .13, cz + 3.4 + (k % 2) * .1);
  bx(st, 1.1, .8, 1.1, tmat('ashlar', 1), cx + 2.4, .4, cz + 2.0); colBox(L, cx + 2.6, cz + 3.4, 3.3, 1.2);
  const sg = signMesh(st, 'CARPINTERÍA Y CANTERÍA', 4.2, .55, cx, 3.65, cz + 2.04, 0, { size: 40, w: 512, h: 72, bg: '#e9a23b' });
  const v = makePerson({ shirt: 0x6b4428, hatStyle: 1 }); v.position.set(cx - 1.8, 0, cz + 2.2); dyn.add(v); STALL_NPCS.push({ p: v, d: { id: 'carpinteria' } });
  hitbox(dyn, 3.1, 2.6, 1.1, cx - 1.8, 1.3, cz + 3.2, { label: () => 'Carpintería · Lope · ampliar la clínica', action: () => openStall('carpinteria') });
}

/* ---------- PUEBLO, VALLE, COCHE Y ÁNGEL ---------- */
let townDyn = null;
const flyers = [], walkers = [], critters = [], angelCritters = [];
let caveGlow = null; // F2: luz de la boca de la cueva (parpadea de noche)
let windmill = null, fountainKraken = null, carMesh = null, angelGateMesh = null, angelObj = null, angelSpawnT = 6;
// H1: zona del pueblo campesino en el oeste del valle (se construye en lore18.js)
const VALLEY_HOUSES = [];
const FARM_ZONE = { x1: -124, x2: -24, z1: 70, z2: 100 };
function inFarmZone(x, z, m = 0) { return x > FARM_ZONE.x1 - m && x < FARM_ZONE.x2 + m && z > FARM_ZONE.z1 - m && z < FARM_ZONE.z2 + m; }
function buildTown() {
  _seed = 777;
  HOUSES.length = 0; flyers.length = 0; walkers.length = 0; critters.length = 0; angelCritters.length = 0;
  const st = new THREE.Group();
  townDyn = new THREE.Group(); scene.add(townDyn);
  const L = COL.town;
  // calle principal y aceras
  bx(st, 168, .04, 6, tmat('stone', .5), 0, .0, 0);
  bx(st, 168, .14, .4, 0xb0a898, 0, .05, -3.2); bx(st, 168, .14, .4, 0xb0a898, 0, .05, 3.2);
  bx(st, 168, .03, 3, tmat('dirt', .5), 0, -.01, -4.8); bx(st, 168, .03, 3, tmat('dirt', .5), 0, -.01, 4.8);
  // camino a la clínica
  bx(st, 3, .04, 6, tmat('stone', .5), EX, .01, -6.2);
  // plaza
  bx(st, 34, .04, 22, tmat('stone', .5), -3, .0, 17.5);
  // fuente
  const fx = -3, fzz = 17.5;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.2, .7, 8), tmat('stone', .5)); base.position.set(fx, .35, fzz); st.add(base);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, .1, 8), waterMat); water.position.set(fx, .73, fzz); water.userData.keep = true; townDyn.add(water);
  bx(st, .6, 2.2, .6, tmat('stone', 1), fx, 1.1, fzz); bx(st, 1.4, .25, 1.4, tmat('stone', 1), fx, 2.2, fzz);
  colBox(L, fx, fzz, 6, 6);
  // kraken de la fuente
  fountainKraken = makePetMesh({ sp: 'kraken', color: 0x7a3fa0 }); fountainKraken.scale.setScalar(1.1); fountainKraken.position.set(fx + 1.4, .45, fzz + .4); townDyn.add(fountainKraken); critters.push({ m: fountainKraken, kind: 'fixed' });
  // puesto de mercado
  const mk = grp(st, 10, 0, 11);
  bx(mk, 3, .9, 1.2, 0x8a5a32, 0, .45, 0);
  [-1.4, 1.4].forEach(x => { bx(mk, .12, 2.6, .12, 0x6b4428, x, 1.3, -.5); bx(mk, .12, 2.6, .12, 0x6b4428, x, 1.3, .5); });
  for (let i = 0; i < 6; i++) bx(mk, .5, .08, 1.6, i % 2 ? 0xf4ecd8 : 0xd0302a, -1.25 + i * .5, 2.65, 0);
  for (let i = 0; i < 9; i++) bx(mk, .22, .22, .22, pick([0xd0302a, 0xffb020, 0x6bbf4a, 0xffd23a]), -1.1 + (i % 5) * .5, 1.0, -.2 + Math.floor(i / 5) * .35);
  colBox(L, 10, 11, 3.2, 1.4);
  signMesh(st, 'FRUTAS DEL VALLE', 2.6, .45, 10, 2.25, 11.62, 0, { size: 40, bg: '#f4ecd8' });
  // árboles y bancos en la plaza
  [[-17, 9], [-17, 26], [13, 30], [-10, 27], [4, 27]].forEach(([x, z]) => tree(st, L, x, z, 1.1));
  bench(st, L, -3, 12.2, 0); bench(st, L, -3, 22.8, Math.PI); bench(st, L, -9, 17.5, Math.PI / 2); bench(st, L, 3, 17.5, -Math.PI / 2);
  buildStalls(st, townDyn, L);
  // farolas
  for (let x = -76; x <= 76; x += 13) { lampPost(st, townDyn, L, x, -3.7); lampPost(st, townDyn, L, x + 6.5, 3.7); }
  // casas (norte: puerta hacia +z; sur: puerta hacia -z)
  const north = [[-20, 10, 8, 0, 0, 'shingle'], [-33.5, 9, 8, 0, 0, 'roofSlate'], [-48, 10, 8, 0, 0, 'shingle'], [-63, 10, 8, 0, 0, 'shingle'], [21, 9, 8, 0, 0, 'roofSlate'], [56, 10, 8, 0, 0, 'shingle'], [70, 8, 8, 0, 0, 'roofSlate']];
  north.forEach(([x, w, d, h, wt, rt]) => house(st, townDyn, L, x, -7 - d / 2, w, d, h, wt, rt, 1, { shutter: pick([0x3a6a8a, 0x2a5a3a, 0x8a3a2a]) }));
  const south = [[-60, 10, 8, 0, 0, 'shingle'], [-44, 10, 8, 0, 0, 'roofSlate'], [-30, 9, 8, 0, 0, 'shingle'], [26, 10, 8, 0, 0, 'shingle'], [42, 9, 8, 0, 0, 'roofSlate'], [60, 10, 8, 0, 0, 'shingle']];
  south.forEach(([x, w, d, h, wt, rt]) => house(st, townDyn, L, x, 7 + d / 2, w, d, h, wt, rt, -1, { shutter: pick([0x3a6a8a, 0x2a5a3a, 0x8a3a2a]) }));
  // árboles del pueblo
  [[-26, -10], [-40, -11], [-56, -9.5], [30, -9], [48, -10], [64, -9.5], [-52, 10], [-37, 13], [34, 12], [51, 12], [70, 12], [-70, 13], [-22, 30], [18, 30]].forEach(([x, z]) => tree(st, L, x, z, srnd(.9, 1.2)));
  // mirador del barranco con paso abierto al valle en x = PASS_X (52..64)
  for (let x = -82; x <= 82; x += 2) { if (x > 52 && x < 64) continue; bx(st, .14, 1.1, .14, 0x6b4428, x, .55, 33.6); }
  bx(st, 134, .1, .1, 0x8a5a32, -15, 1.05, 33.6); bx(st, 134, .1, .1, 0x8a5a32, -15, .6, 33.6);
  bx(st, 18, .1, .1, 0x8a5a32, 73, 1.05, 33.6); bx(st, 18, .1, .1, 0x8a5a32, 73, .6, 33.6);
  colBox(L, -15, 33.8, 134, .6); colBox(L, 73, 33.8, 18, .6);
  // arco de piedra del paso al valle + cartel
  bx(st, .8, 3.6, .8, tmat('stone', .5), 52, 1.8, 33.6); bx(st, .8, 3.6, .8, tmat('stone', .5), 64, 1.8, 33.6);
  bx(st, 12.8, .7, .9, tmat('stone', .5), PASS_X, 3.8, 33.6);
  signMesh(st, 'PASO AL VALLE', 4.2, .65, PASS_X, 3.8, 33.1, Math.PI, { size: 42, bg: '#e9a23b' });
  bx(st, 168, .04, 4, tmat('dirt', .5), 0, -.01, 31.2);
  [-50, -25, 20, 45].forEach(x => bench(st, L, x, 31.6, 0));
  // coche antiguo/extraño aparcado junto al paso
  carMesh = grp(townDyn, 56, 0, 27);
  bx(carMesh, 2.0, .5, 3.8, 0x5c3620, 0, .65, 0);
  bx(carMesh, 1.7, .7, 1.9, 0x7a4828, 0, 1.2, -.2);
  bx(carMesh, 1.8, .12, 2.1, 0x3a2414, 0, 1.6, -.2);
  bx(carMesh, 1.6, .35, 1.2, 0x9a6b3a, 0, .95, 1.15);
  [[-1.05, 1.25], [1.05, 1.25], [-1.05, -1.25], [1.05, -1.25]].forEach(([wx, wz]) => bx(carMesh, .24, .78, .78, 0x1e1a16, wx, .39, wz));
  bx(carMesh, .22, .22, .12, 0xffe490, -.6, .75, 1.92, .9); bx(carMesh, .22, .22, .12, 0xffe490, .6, .75, 1.92, .9);
  hitbox(carMesh, 2.4, 1.8, 4.0, 0, .9, 0, { label: () => driving ? '' : 'Coche antiguo · subir y bajar al valle', action: () => enterCar(), enabled: () => !driving });
  // valla de la montaña
  for (let x = -82; x <= 82; x += 2.5) bx(st, .14, 1.2, .14, 0x6b4428, x, .6, -30.6);
  bx(st, 166, .1, .1, 0x8a5a32, 0, 1.1, -30.6); bx(st, 166, .1, .1, 0x8a5a32, 0, .65, -30.6);
  colBox(L, 0, -30.8, 170, .6);
  // límites este/oeste con muros de piedra
  [-1, 1].forEach(s => { bx(st, 1.2, 1.4, 66, tmat('stone', .5), s * 81.5, .7, 1.5); colBox(L, s * 81.5, 1.5, 1.6, 68); });
  // rocas al pie de la montaña
  for (let i = 0; i < 40; i++) rock(st, srnd(-90, 90), srnd(-34, -31), srnd(.8, 2.2));
  // pinos en la montaña
  for (let i = 0; i < 240; i++) { const x = srnd(-260, 260), z = srnd(-200, -33); const h = terrainH(x, z); if (h < 65) pine(st, x, z, srnd(1.2, 2.4)); }
  // valle: pinos (fuera de caminos), granjas, molino, encrucijada, ruinas y santuario del ángel
  for (let i = 0; i < 150; i++) {
    const x = srnd(-150, 150), z = srnd(76, 210);
    if (isValleyPath(x, z) || Math.abs(z - 132 - Math.sin(x * .025) * 14) < 10) continue;
    const ps = srnd(1.3, 2.4);
    if (inFarmZone(x, z, 3)) { pine(new THREE.Group(), x, z, ps); continue; }   // H1: sitio para el pueblo campesino (lore18)
    pine(st, x, z, ps); colBox(L, x, z, .6 * ps, .6 * ps);
  }
  VALLEY_HOUSES.length = 0;
  for (let i = 0; i < 8; i++) {
    const x = srnd(-115, -28), z = srnd(82, 170);
    if (isValleyPath(x, z) || Math.abs(z - 132 - Math.sin(x * .025) * 14) < 14 || inFarmZone(x, z, 5)) continue;
    VALLEY_HOUSES.push({ x, z });
    if (typeof valleyHouseHook === 'function' && valleyHouseHook(st, L, x, z)) continue;   // lore20: casa del ermitaño
    const y = terrainH(x, z); bx(st, 6, 4, 5, tmat('ashlar', .5), x, y + 2, z); gableRoof(st, x, z, 6.6, 5.6, y + 4, 2, tmat('shingle', 1), tmat('timber', .5)); colBox(L, x, z, 6.2, 5.2);
  }
  // molino: ahora es el del pueblo campesino (lore18.js, buildFarm18)
  // encrucijada de los 4 caminos del valle (0, VALLEY_Y, 105)
  { const vy = VALLEY_Y;
    bx(st, .22, 3.0, .22, 0x5a3820, 4.5, vy + 1.5, 100.5);
    signMesh(st, '↑ Pueblo · ← Pradera y Molino\n→ Ruinas · ↓ Camino Sellado', 3.4, 1.1, 4.5, vy + 2.5, 100.5, -.4, { size: 28, w: 460, h: 160, bg: '#e9a23b' });
    colBox(L, 4.5, 100.5, .5, .5);
    // ruinas del este (Camino 3: x=86, z=105)
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * Math.PI * 2, rx = 86 + Math.cos(a) * 7, rz = 105 + Math.sin(a) * 7, ry = terrainH(rx, rz);
      bx(st, 1.1, 3.5 + (k % 2), 1.1, tmat('stone', .5), rx, ry + 1.7, rz);
      colBox(L, rx, rz, 1.2, 1.2);
    }
    const ey = terrainH(86, 105);
    bx(st, 1.6, 2.2, .5, tmat('stone', .5), 86, ey + 1.1, 105);
    bx(st, 1.1, 1.4, .1, 0x7ae0ff, 86, ey + 1.2, 105.28, .6);
    colBox(L, 86, 105, 1.8, .8);
    hitbox(townDyn, 2.0, 2.4, 1.2, 86, ey + 1.2, 105.2, { label: () => 'Estela rúnica antigua · leer', action: () => readValleyStele() });
    // puente sobre el río (x=0, z=132)
    bx(st, 7.6, .6, 16, tmat('stone', .5), 0, vy + .1, 132);
    [-3.6, 3.6].forEach(sx => { bx(st, .5, 1.1, 16, tmat('stone', .5), sx, vy + .85, 132); colBox(L, sx, 132, .7, 16); });
    // arco viejo del Camino 4 (x=0, z=156), sin barrera
    bx(st, 2.0, 5.2, 2.0, tmat('ashlar', .5), -5.5, vy + 2.6, 156); bx(st, 2.0, 5.2, 2.0, tmat('ashlar', .5), 5.5, vy + 2.6, 156);
    bx(st, 13, 1.1, 1.8, tmat('ashlar', .5), 0, vy + 5.5, 156);
    colBox(L, -5.5, 156, 2.2, 2.2); colBox(L, 5.5, 156, 2.2, 2.2);
    // sello de luz en la boca de la cueva
    angelGateMesh = grp(townDyn, 0, vy, CAVE.mouth);
    const gateWall = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0xffd23a, emissive: 0xffa020, emissiveIntensity: .6, transparent: true, opacity: .65 }));
    gateWall.material.opacity = .92; gateWall.scale.set(CAVE.door + .6, 5.2, .5); gateWall.position.set(0, 2.6, 0); angelGateMesh.add(gateWall);
    signMesh(angelGateMesh, 'SELLO ANTIGUO\nSolo se abre ante un fénix\ndorado nacido del criadero', 4.4, 1.6, 0, 2.6, -.3, Math.PI, { size: 28, w: 460, h: 170, bg: '#22152c', fg: '#ffd66b', border: '#ffd23a' });
    colBox(L, 0, CAVE.mouth, CAVE.door + 1, 1.4, 'angelgate');
    hitbox(angelGateMesh, 6, 4, 2, 0, 2, 0, { label: () => S.angelGateOpen ? '' : 'Sello de luz de la cueva · examinar', action: () => openGateModal(), enabled: () => !S.angelGateOpen });
    // santuario del Ángel dentro de una cueva (x=0, z=202): desde fuera solo se ve el resplandor
    const sy = VALLEY_Y, sz = 202;
    buildCave(st, L, sy, sz);
    const r1 = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.7, 32), new THREE.MeshBasicMaterial({ color: 0xffd66b, side: THREE.DoubleSide }));
    r1.rotation.x = -Math.PI / 2; r1.position.set(0, sy + .06, sz); townDyn.add(r1);
    const r2 = new THREE.Mesh(new THREE.RingGeometry(7.2, 7.6, 32), new THREE.MeshBasicMaterial({ color: 0x9ef0ff, side: THREE.DoubleSide }));
    r2.rotation.x = -Math.PI / 2; r2.position.set(0, sy + .06, sz); townDyn.add(r2);
    const glow = new THREE.PointLight(0xffd040, 2.2, 22); glow.position.set(0, sy + 2.5, CAVE.mouth + 1.5); townDyn.add(glow); caveGlow = glow;
    // Ángel "lore accurate" (Ophanim de ruedas con ojos + 6 alas)
    angelObj = buildLoreAccurateAngel();
    angelObj.position.set(0, sy + 4.4, sz);
    townDyn.add(angelObj);
    const al = new THREE.PointLight(0xffe8a0, 1.4, 28); al.position.set(0, sy + 6, sz); townDyn.add(al);
    hitbox(townDyn, 4.5, 6, 4.5, 0, sy + 2.5, sz, { label: () => S.angelGateOpen ? (S.angel && S.angel.met ? 'Vaelion · hablar' : 'Lo que habita la cueva · acercarte') : '', action: () => talkAngel(), enabled: () => !!S.angelGateOpen });
  }
  for (let zz = 40; zz <= 88; zz += 8) lampPostAt(st, townDyn, L, roadX(zz) + 6.2, zz, meshH(roadX(zz) + 6.2, zz));
  [[6, 98], [-6, 112]].forEach(([x, z]) => lampPostAt(st, townDyn, L, x, z, meshH(x, z)));
  scene.add(mergeGroup(st));
  // vida: paseantes, criaturas voladoras y por el suelo
  spawnTownLife();
  refreshAngelGate();
}
/* ---------- cueva del santuario ---------- */
const CAVE = { R: 15.5, mouth: 202 - 15.2, door: 6.4 };
// Caverna abovedada cerrada (pared vertical 0..6.2m + cúpula 6.2..12.5m) con hueco exacto de puerta (2*hw × hh).
function caveDomeGeo(r, sy = 1, hw = 3.2, hh = 5.6) {
  const wallH = 6.2 / sy, domeH = 6.3 / sy, doorH = hh / sy;
  const aDoor = Math.asin(Math.min(.95, hw / r));
  const angs = [-Math.PI];
  for (let i = 1; i < 72; i++) {
    const a = -Math.PI + i / 72 * Math.PI * 2;
    if (Math.abs(Math.abs(a) - aDoor) > .02) angs.push(a);
  }
  angs.push(-aDoor, aDoor, Math.PI);
  angs.sort((a, b) => a - b);
  const pos = [], uv = [];
  const pushTri = (a, b, c) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    uv.push(a[0] * .08, a[1] * .08, b[0] * .08, b[1] * .08, c[0] * .08, c[1] * .08);
  };
  const yWall = [0, 1.5 / sy, 3.0 / sy, 4.4 / sy, doorH, wallH];
  for (let i = 0; i < angs.length - 1; i++) {
    const a0 = angs[i], a1 = angs[i + 1], am = (a0 + a1) * .5;
    const inDoor = Math.abs(am) < aDoor - 1e-4;
    const s0 = Math.sin(a0), c0 = Math.cos(a0), s1 = Math.sin(a1), c1 = Math.cos(a1);
    for (let j = 0; j < yWall.length - 1; j++) {
      const y0 = yWall[j], y1 = yWall[j + 1];
      if (inDoor && y1 <= doorH + 1e-4) continue;
      const p00 = [r * s0, y0, -r * c0], p01 = [r * s0, y1, -r * c0];
      const p11 = [r * s1, y1, -r * c1], p10 = [r * s1, y0, -r * c1];
      pushTri(p00, p01, p11); pushTri(p00, p11, p10);
    }
    const rings = 12;
    for (let j = 0; j < rings; j++) {
      const ph0 = j / rings * (Math.PI / 2), ph1 = (j + 1) / rings * (Math.PI / 2);
      const r0 = r * Math.cos(ph0), y0 = wallH + domeH * Math.sin(ph0);
      const r1 = j + 1 === rings ? 0 : r * Math.cos(ph1), y1 = wallH + domeH * Math.sin(ph1);
      const p00 = [r0 * s0, y0, -r0 * c0], p10 = [r0 * s1, y0, -r0 * c1];
      if (r1 === 0) {
        pushTri(p00, [0, y1, 0], p10);
      } else {
        const p01 = [r1 * s0, y1, -r1 * c0], p11 = [r1 * s1, y1, -r1 * c1];
        pushTri(p00, p01, p11); pushTri(p00, p11, p10);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
function buildCave(st, L, sy, sz) {
  // cúpula exterior de roca (FrontSide para no tapar el cosmos interior y cerrar todo hueco)
  const geo = caveDomeGeo(CAVE.R + .8, 1, CAVE.door / 2, 5.6);
  const dome = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0x6e665c, flatShading: true, side: THREE.FrontSide }));
  dome.position.set(0, sy - .2, sz); dome.castShadow = false; dome.receiveShadow = false; dome.userData.keep = true; townDyn.add(dome);
  // dintel de rocas sobre la entrada (justo encima del portal)
  for (let k = 0; k < 5; k++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2 + k * .25, 0), mat(pick([0x6e665c, 0x7a7368, 0x5e574e]))); r.position.set(-3 + k * 1.5, sy + 7.1 + (k % 2) * .6, CAVE.mouth - 2.6); /* por fuera: no cruzan la pared interior */ r.scale.y = .8; r.castShadow = true; st.add(r); }
  // rocas por fuera para que parezca una colina (lejos del interior para no atravesar la pared)
  for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2))) < .38) continue; rock(st, Math.cos(a) * (CAVE.R + 4.0), sz + Math.sin(a) * (CAVE.R + 4.0), srnd(1.8, 3.0), sy - .3); }
  // marco profundo de la boca: sella por completo los bordes entre pared exterior e interior
  bx(st, 1.8, 6.6, 2.6, tmat('ashlar', .5), -CAVE.door / 2 - .9, sy + 3.2, CAVE.mouth); bx(st, 1.8, 6.6, 2.6, tmat('ashlar', .5), CAVE.door / 2 + .9, sy + 3.2, CAVE.mouth);
  bx(st, CAVE.door + 3.6, 1.4, 2.6, tmat('ashlar', .5), 0, sy + 6.1, CAVE.mouth);
  colBox(L, -CAVE.door / 2 - .9, CAVE.mouth, 1.8, 2.6); colBox(L, CAVE.door / 2 + .9, CAVE.mouth, 1.8, 2.6);
  // paredes de colisión alrededor (menos la entrada)
  for (let k = 0; k < 36; k++) {
    const a = k / 36 * Math.PI * 2, px = Math.cos(a) * CAVE.R, pz = sz + Math.sin(a) * CAVE.R;
    if (pz < sz && Math.abs(px) < CAVE.door / 2 + 1.6) continue;
    colBox(L, px, pz, 2.9, 2.9);
  }
  // columnas y piedras con brasas dentro
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + .5, px = Math.cos(a) * 11, pz = sz + Math.sin(a) * 11; if (pz < sz - 6 && Math.abs(px) < 5) continue; bx(st, 1.1, 4.5, 1.1, tmat('ashlar', .5), px, sy + 2.25, pz); bx(st, .5, .5, .5, 0xffe490, px, sy + 4.7, pz, 1); colBox(L, px, pz, 1.3, 1.3); }
}

function buildLoreAccurateAngel() {
  const g = new THREE.Group();
  // núcleo sagrado con ojo central
  bx(g, 1.1, 1.1, 1.1, 0xfff4c2, 0, 0, 0, 1);
  bx(g, .55, .55, 1.18, 0xffffff, 0, 0, 0, 1);
  bx(g, .26, .34, 1.24, 0x2244aa, 0, 0, 0, .8);
  const rings = [], wings = [];
  [2.1, 2.9, 3.7].forEach((rad, ri) => {
    const rg = grp(g);
    const nSeg = 12;
    for (let i = 0; i < nSeg; i++) {
      const a = i / nSeg * Math.PI * 2, ex = Math.cos(a) * rad, ey = Math.sin(a) * rad;
      const seg = bx(rg, .28, .28, .28, 0xffd23a, ex, ey, 0, .8); seg.lookAt(0, 0, 0);
      if (i % 2 === 0) {
        const eye = bx(rg, .22, .18, .34, 0xffffff, ex, ey, 0, .9); eye.lookAt(0, 0, 0);
        const iris = bx(rg, .1, .12, .38, 0x2244aa, ex, ey, 0, .7); iris.lookAt(0, 0, 0);
      }
    }
    rg.rotation.set(ri * .6, ri * .9, ri * .4);
    rings.push(rg);
  });
  // 6 alas blancas y doradas
  [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]].forEach(([sx, sy], idx) => {
    const w = grp(g, sx * .9, sy * .7, -.2);
    w.userData.s = sx; w.userData.baseZ = sy * .35;
    bx(w, 2.8, .36, .16, 0xfff8e4, sx * 1.4, 0, 0, .7);
    bx(w, 2.4, .9, .08, 0xffebb0, sx * 1.3, -.45, -.05, .45);
    bx(w, .8, .25, .2, 0xffd23a, sx * 2.7, .05, 0, .8);
    wings.push(w);
  });
  g.userData = { rings, wings };
  return g;
}
function refreshAngelGate() {
  if (!angelGateMesh) return;
  const open = !!S.angelGateOpen;
  angelGateMesh.visible = !open;
  COL.town.forEach(c => { if (c.tag === 'angelgate') c.off = open; });
}

/* ---------- vida del pueblo ---------- */
function randomCreatureData(fly) {
  const pool = SP_IDS.filter(s => !fly || ESPECIES[s].fly);
  const sp = pick(pool), v = Math.random() < .8 ? 'comun' : pick(VARIANTES).id;
  return { sp, v, color: colorOf(sp, v) };
}
function spawnTownLife() {
  // voladores
  const flyDefs = [[0, 26, -10, 34, .25], [-40, 34, 60, 50, .18], [60, 22, -40, 24, -.3], [20, 45, 120, 80, .12], [-90, 30, 20, 40, -.2], [10, 60, -120, 70, .1]];
  flyDefs.forEach(([cx, cy, cz, r, w]) => {
    const d = randomCreatureData(true); const m = makePetMesh(d); m.userData.flying = true; m.scale.setScalar(rnd(2, 3.5));
    townDyn.add(m); flyers.push({ m, cx, cy, cz, r, w, a: rnd(0, 6.28) });
  });
  // unicornio pastando en la plaza, basilisco junto a las rocas, grifo en un tejado
  const uni = makePetMesh({ sp: 'unicornio', color: ESPECIES.unicornio.base }); uni.scale.setScalar(1.6); uni.position.set(-12, 0, 24); townDyn.add(uni);
  critters.push({ m: uni, kind: 'wander', cx: -8, cz: 22, r: 6, t: 0, tgt: new THREE.Vector3(-12, 0, 24) });
  const bas = makePetMesh({ sp: 'basilisco', color: ESPECIES.basilisco.base }); bas.scale.setScalar(1.3); bas.position.set(-30, 0, -28); townDyn.add(bas);
  critters.push({ m: bas, kind: 'wander', cx: -20, cz: -28, r: 10, t: 0, tgt: new THREE.Vector3(-20, 0, -28) });
  const dra = makePetMesh({ sp: 'dragon', color: 0x2f6fdf }); dra.scale.setScalar(1.2); dra.position.set(-33, 8.72, -10.5); dra.rotation.y = .4; townDyn.add(dra); critters.push({ m: dra, kind: 'fixed' });
  const gri = makePetMesh({ sp: 'grifo', color: ESPECIES.grifo.base }); gri.scale.setScalar(1.3); gri.position.set(56, 8.72, -10.5); gri.rotation.y = -.5; townDyn.add(gri); critters.push({ m: gri, kind: 'fixed' });
  // paseantes interactuables del pueblo
  const routes = [
    [[-76, -1.6], [76, -1.6]], [[76, 1.6], [-76, 1.6]], [[-60, 1.6], [40, 1.6]], [[-14, 8], [8, 8], [8, 27], [-14, 27]],
    [[-70, 30.5], [48, 30.5]], [[30, -1.6], [-50, -1.6]], [[-14, 27], [8, 27], [8, 8], [-14, 8]], [[45, 30.5], [-30, 30.5]],
  ];
  routes.forEach((r, i) => {
    const p = makePerson(); const pts = r.map(([x, z]) => new THREE.Vector3(x, 0, z));
    p.position.copy(pts[0]).lerp(pts[1], Math.random()); townDyn.add(p);
    let petSp = null;
    if (Math.random() < .65) { const d = randomCreatureData(false); petSp = d.sp; const c = makePetMesh(d); c.scale.setScalar(.3); p.userData.anchor.add(c); p.userData.pet = c; }
    const vName = ALDEANOS_NOMBRES[i % ALDEANOS_NOMBRES.length], vJob = ALDEANOS_OFICIOS[i % ALDEANOS_OFICIOS.length];
    const w = { id: i, name: vName, job: vJob, petSp, p, pts, i: 1, speed: rnd(1.15, 1.7), wait: 0, chatCd: rnd(3, 12) };
    hitbox(p, .9, 2.0, .9, 0, 1, 0, { label: () => `Hablar con ${vName} (${vJob})`, action: () => talkVillager(w) });
    walkers.push(w);
  });
  // criaturas silvestres en la pradera del valle
  [[-42, 114, 'unicornio'], [-138, 112, 'grifo'], [-140, 86, 'dragon']].forEach(([cx, cz, sp]) => {
    const m = makePetMesh({ sp, color: ESPECIES[sp].base }); m.scale.setScalar(1.4); m.position.set(cx, terrainH(cx, cz), cz); townDyn.add(m);
    critters.push({ m, kind: 'wander', cx, cz, r: 8, t: 0, tgt: new THREE.Vector3(cx, terrainH(cx, cz), cz) });
  });
}
function updTown(dt, t) {
  flyers.forEach(f => {
    f.a += f.w * dt;
    const x = f.cx + Math.cos(f.a) * f.r, z = f.cz + Math.sin(f.a) * f.r, y = f.cy + Math.sin(f.a * 3) * 2;
    f.m.position.set(x, y, z);
    const sg = Math.sign(f.w); f.m.rotation.y = Math.atan2(-Math.sin(f.a) * sg, Math.cos(f.a) * sg); f.m.rotation.z = -.2 * sg;
    animCreature(f.m, t);
  });
  critters.forEach(c => {
    animCreature(c.m, t);
    if (c.kind === 'wander') {
      const d = c.tgt.clone().sub(c.m.position); d.y = 0;
      if (d.length() < .3) { c.t -= dt; if (c.t <= 0) { const nx = c.cx + rnd(-c.r, c.r), nz = c.cz + rnd(-c.r * .4, c.r * .4); c.tgt.set(nx, terrainH(nx, nz), nz); c.t = rnd(2, 6); } }
      else { c.m.position.addScaledVector(d.normalize(), dt * .8); c.m.position.y = Math.max(VALLEY_Y, terrainH(c.m.position.x, c.m.position.z)); c.m.rotation.y = Math.atan2(d.x, d.z); }
    }
  });
  walkers.forEach(w => {
    const tgt = w.pts[w.i], d = tgt.clone().sub(w.p.position); d.y = 0;
    let moving = true;
    if (w.wait > 0) { w.wait -= dt; moving = false; }
    else if (d.length() < .2) { w.i = (w.i + 1) % w.pts.length; if (Math.random() < .3) w.wait = rnd(1, 4); }
    else { w.p.position.addScaledVector(d.normalize(), w.speed * dt); w.p.rotation.y = Math.atan2(d.x, d.z); }
    animPerson(w.p, t, moving, dt);
    if (w.p.userData.pet) animCreature(w.p.userData.pet, t);
  });
  if (windmill) windmill.rotation.z += dt * .5;
  if (angelObj) {
    angelObj.position.y = VALLEY_Y + 4.4 + Math.sin(t * 1.4) * .35;
    angelObj.userData.rings.forEach((rg, i) => { rg.rotation.x += dt * (.5 + i * .2); rg.rotation.y += dt * (.4 - i * .15); });
    angelObj.userData.wings.forEach((w, i) => w.rotation.z = w.userData.baseZ + w.userData.s * Math.sin(t * 2.2 + i * .4) * .28);
    angelSpawnT -= dt;
    if (angelSpawnT <= 0 && angelCritters.length < 4) {
      angelSpawnT = 13;
      const d = randomCreatureData(false);
      const m = makePetMesh(d); m.scale.setScalar(1.1);
      const a = rnd(0, 6.28), r = rnd(3, 6), sx = Math.cos(a) * r, sz = 202 + Math.sin(a) * r;
      m.position.set(sx, VALLEY_Y, sz); townDyn.add(m);
      burst(new THREE.Vector3(sx, VALLEY_Y + .8, sz), [0xffd66b, 0x9ef0ff, 0xffffff], 18, { e: .9 });
      angelCritters.push({ m, kind: 'wander', cx: 0, cz: 202, r: 10, t: 0, tgt: new THREE.Vector3(sx, VALLEY_Y, sz) });
    }
  }
  angelCritters.forEach(c => {
    animCreature(c.m, t);
    const d = c.tgt.clone().sub(c.m.position); d.y = 0;
    if (d.length() < .35) { c.t -= dt; if (c.t <= 0) { const a = rnd(0, 6.28), r = rnd(2, c.r); c.tgt.set(Math.cos(a) * r, VALLEY_Y, 202 + Math.sin(a) * r); c.t = rnd(2, 5); } }
    else { c.m.position.addScaledVector(d.normalize(), dt * .9); c.m.rotation.y = Math.atan2(d.x, d.z); }
  });
  if (houseCagePet) animCreature(houseCagePet, t);
}

/* =========================================================
   CLÍNICA MODULAR · cuadrícula de 4×3 salas de 7×7 m
   fila 0 da a la calle; la sala 1 es la entrada
   ========================================================= */
const GRID = { cols: 4, rows: 3, size: 7, x0: -14, zf: -8.5, H: 3.6, entrance: 1 };
const EX = -3.5;   // x de la puerta principal
let clinicSt = null, clinicDyn = null, ROOMS = {}, SEATS = [], doors = [], openSign = null, closedSign = null;
let BUILD_CUTAWAY = false;   // modo construcción (lore6.js): clínica sin tejado
let fx = [];   // anillos, luces que laten...
const ROOM_STYLE = {
  espera:    { wall: 'timber', floor: 'wood', wains: true },
  consulta:  { wall: 'plasterLime', floor: 'wood', wains: true },
  quirofano: { wall: 'ashlar', floor: 'stone', fs: .5, ws: .5 },
  hosp:      { wall: 'plasterLime', floor: 'wood', wains: true },
  lab:       { wall: 'ashlarDark', floor: 'labFloor' },
  almacen:   { wall: 'brick', floor: 'stone', ws: 1 },
  descanso:  { wall: 'timber', floor: 'wood', wains: true },
};
const slotRC = i => ({ c: i % GRID.cols, r: Math.floor(i / GRID.cols) });
const slotIdx = (c, r) => (c < 0 || r < 0 || c >= GRID.cols || r >= GRID.rows) ? -1 : r * GRID.cols + c;
function slotCenter(i) { const { c, r } = slotRC(i); return new THREE.Vector3(GRID.x0 + GRID.size * (c + .5), 0, GRID.zf - GRID.size * (r + .5)); }
function obraAt(i) { return S.obras.find(o => o.kind === 'room' && o.slot === i); }
function roomBuilt(i) { return i >= 0 && i < 12 && !!ROOMS[i]; }
const roomMat = t => tmat(ROOM_STYLE[t].wall, ROOM_STYLE[t].ws || .5);
const wainsMat = t => ROOM_STYLE[t].wains ? tmat('wainscot', 1) : null;
const doorBetween = (i, j) => slotCenter(i).add(slotCenter(j)).multiplyScalar(.5);
function roomRoute(from, to) {
  if (from === to) return [from];
  const prev = { [from]: -1 }, q = [from];
  while (q.length) {
    const i = q.shift(), { c, r } = slotRC(i);
    for (const j of [slotIdx(c + 1, r), slotIdx(c - 1, r), slotIdx(c, r + 1), slotIdx(c, r - 1)]) {
      if (!roomBuilt(j) || prev[j] !== undefined) continue;
      prev[j] = i;
      if (j === to) { const path = [to]; let k = to; while (prev[k] !== -1) { k = prev[k]; path.unshift(k); } return path; }
      q.push(j);
    }
  }
  return null;
}
// puntos de paso desde el centro de una sala al centro de otra
function routePoints(from, to) {
  const r = roomRoute(from, to); if (!r) return null;
  const pts = [slotCenter(r[0])];
  for (let k = 1; k < r.length; k++) pts.push(doorBetween(r[k - 1], r[k]), slotCenter(r[k]));
  return pts;
}
function roomsOf(type) { return Object.values(ROOMS).filter(R => R.type === type); }

// tramo de pared con capa exterior, interior y zócalo (opcionalmente zócalo por los dos lados)
function wallSeg(st, list, axis, a, b, fixed, inside, y1, y2, o) {
  const len = b - a, mid = (a + b) / 2, H = o.H;
  const innerTop = Math.min(y2, H), ih = innerTop - y1;
  const W = (w, ins) => { if (!w) return; if (axis === 'x') { bx(st, len, 1.05, .05, w, mid, .525, fixed + ins * .14); bx(st, len, .07, .09, 0x4a2e18, mid, 1.07, fixed + ins * .15); } else { bx(st, .05, 1.05, len, w, fixed + ins * .14, .525, mid); bx(st, .09, .07, len, 0x4a2e18, fixed + ins * .15, 1.07, mid); } };
  if (axis === 'x') {
    bx(st, len, y2 - y1, .16, o.outer, mid, (y1 + y2) / 2, fixed - inside * .08);
    if (ih > 0) bx(st, len, ih, .12, o.inner, mid, (y1 + innerTop) / 2, fixed + inside * .06);
    if (y1 < .1) colBox(list, mid, fixed, len, .5);
  } else {
    bx(st, .16, y2 - y1, len, o.outer, fixed - inside * .08, (y1 + y2) / 2, mid);
    if (ih > 0) bx(st, .12, ih, len, o.inner, fixed + inside * .06, (y1 + innerTop) / 2, mid);
    if (y1 < .1) colBox(list, fixed, mid, .5, len);
  }
  if (y1 < .1) { W(o.wains, inside); W(o.wains2, -inside); }
}
function doorFrame(st, axis, fixed, at, w) {
  const col = 0x5a3820;
  if (axis === 'x') { [-1, 1].forEach(s => [-1, 1].forEach(f => bx(st, .14, 2.7, .14, col, at + s * (w / 2 + .02), 1.35, fixed + f * .2))); [-1, 1].forEach(f => bx(st, w + .4, .16, .14, col, at, 2.66, fixed + f * .2)); }
  else { [-1, 1].forEach(s => [-1, 1].forEach(f => bx(st, .14, 2.7, .14, col, fixed + f * .2, 1.35, at + s * (w / 2 + .02)))); [-1, 1].forEach(f => bx(st, .14, .16, w + .4, col, fixed + f * .2, 2.66, at)); }
}
function wallDoor(st, L, axis, a1, a2, fixed, inside, at, w, o) {
  if (at == null) { wallSeg(st, L, axis, a1, a2, fixed, inside, 0, o.top, o); return; }
  wallSeg(st, L, axis, a1, at - w / 2, fixed, inside, 0, o.top, o);
  wallSeg(st, L, axis, at + w / 2, a2, fixed, inside, 0, o.top, o);
  wallSeg(st, L, axis, at - w / 2, at + w / 2, fixed, inside, 2.6, o.top, Object.assign({}, o, { wains: null, wains2: null }));
  doorFrame(st, axis, fixed, at, w);
}
function makeDoor(dyn, x, z, w, swing, opts = {}) {   // swing +1: abre hacia -z
  const pv = grp(dyn, x - w / 2, 0, z);
  const col = opts.col || 0x7a4a2a;
  bx(pv, w, 2.5, .08, col, w / 2, 1.25, 0);
  bx(pv, w * .6, .7, .1, opts.glass ? 0x9fd6ff : shade(col, .8), w / 2, 1.75, 0, opts.glass ? .3 : 0);
  bx(pv, .1, .1, .16, ACC.gold, w - .15, 1.1, 0);
  const d = { pv, x, z, w, ang: 0, swing, locked: !!opts.locked, kind: opts.kind };
  doors.push(d); return d;
}
function updDoors(dt, actors) {
  doors.forEach(d => {
    let near = false;
    if (!d.locked) for (const a of actors) { const dx = a.x - d.x, dz = a.z - d.z; if (dx * dx + dz * dz < 6.5) { near = true; break; } }
    const tgt = near ? 1.45 * d.swing : 0;
    if (near && Math.abs(d.ang) < .05) SFX.door();
    d.ang = lerp(d.ang, tgt, Math.min(1, dt * 6));
    d.pv.rotation.y = d.ang;
  });
}

/* ---------- texturas de cuadros y carteles ---------- */
const crossTex = picTex(32, 40, (x) => { x.fillStyle = '#eef0e8'; x.fillRect(0, 0, 32, 40); x.fillStyle = '#2f9a4a'; x.fillRect(12, 8, 8, 24); x.fillRect(4, 16, 24, 8); x.fillStyle = '#cfd3c8'; x.fillRect(0, 38, 32, 2); });
const posterTex = picTex(40, 52, (x) => {
  x.fillStyle = '#e8e2d0'; x.fillRect(0, 0, 40, 52); x.fillStyle = '#7ac6ff'; x.fillRect(3, 3, 34, 28); x.fillStyle = '#6bbf4a'; x.fillRect(3, 22, 34, 9);
  x.fillStyle = '#ffd23a'; x.fillRect(26, 6, 8, 8); x.fillStyle = '#2f9a4a'; x.fillRect(9, 8, 4, 12); x.fillRect(5, 12, 12, 4);
  x.fillStyle = '#d0302a'; x.fillRect(3, 35, 34, 13); x.fillStyle = '#fff'; x.font = 'bold 8px sans-serif'; x.textAlign = 'center'; x.fillText('VACUNAS', 20, 44);
});
const paintTex = [0, 1, 2].map(k => picTex(40, 30, (x) => {
  x.fillStyle = '#6b4428'; x.fillRect(0, 0, 40, 30); x.fillStyle = '#c9a04a'; x.fillRect(2, 2, 36, 26);
  x.fillStyle = ['#7ac6ff', '#ffb36b', '#9a7ad0'][k]; x.fillRect(4, 4, 32, 22);
  x.fillStyle = '#4f9a4a'; x.fillRect(4, 20, 32, 6);
  x.fillStyle = ['#d23b2a', '#f2c230', '#f6d5ec'][k]; x.fillRect(13, 9, 12, 8); x.fillRect(22, 6, 6, 5); x.fillRect(8, 11, 6, 3);
}));
const corkTex = picTex(64, 48, (x) => {
  noiseFill(x, 64, 48, '#b88a5a', ['#a87a4a', '#c89a6a'], 300);
  x.fillStyle = '#5a3820'; x.fillRect(0, 0, 64, 2); x.fillRect(0, 46, 64, 2); x.fillRect(0, 0, 2, 48); x.fillRect(62, 0, 2, 48);
  [[6, 6, '#e8f0ff'], [26, 8, '#fff6c8'], [44, 5, '#e8f0ff'], [10, 26, '#ffd8d8'], [32, 27, '#e8f0ff']].forEach(([a, b, c]) => { x.fillStyle = c; x.fillRect(a, b, 16, 14); x.fillStyle = '#3a6aa8'; for (let i = 0; i < 4; i++) x.fillRect(a + 2, b + 3 + i * 3, 10 - i * 2, 1); x.fillStyle = '#d0302a'; x.fillRect(a + 7, b, 2, 2); });
});
const staffBoardTex = picTex(64, 48, (x) => {
  noiseFill(x, 64, 48, '#b88a5a', ['#a87a4a', '#c89a6a'], 300);
  x.fillStyle = '#5a3820'; x.fillRect(0, 0, 64, 2); x.fillRect(0, 46, 64, 2); x.fillRect(0, 0, 2, 48); x.fillRect(62, 0, 2, 48);
  for (let k = 0; k < 4; k++) { const a = 5 + k * 14, b = 8 + (k % 2) * 16; x.fillStyle = '#f4f0e6'; x.fillRect(a, b, 12, 16); x.fillStyle = '#e0ac85'; x.fillRect(a + 3, b + 2, 6, 6); x.fillStyle = '#3a2614'; x.fillRect(a + 3, b + 2, 6, 2); x.fillStyle = '#7a8a9a'; x.fillRect(a + 2, b + 10, 8, 1); x.fillRect(a + 2, b + 12, 6, 1); }
});
const blueprintTex = picTex(48, 32, (x) => {
  x.fillStyle = '#2a5aa8'; x.fillRect(0, 0, 48, 32); x.fillStyle = '#8ab8f0';
  for (let i = 4; i < 48; i += 11) x.fillRect(i, 3, 1, 26); for (let j = 3; j < 32; j += 9) x.fillRect(4, j, 37, 1);
  x.fillStyle = '#ffffff'; x.fillRect(6, 5, 8, 6); x.fillRect(28, 14, 10, 7);
});
const clockTex = picTex(32, 32, (x) => {
  x.fillStyle = '#3a2614'; x.beginPath(); x.arc(16, 16, 16, 0, 7); x.fill(); x.fillStyle = '#f4ecd8'; x.beginPath(); x.arc(16, 16, 13, 0, 7); x.fill();
  x.fillStyle = '#3a2614'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillRect(16 + Math.sin(a) * 11 - 1, 16 - Math.cos(a) * 11 - 1, 2, 2); }
});

function labIsLocal() { return S.lab.mode === 'local'; }

/* ---------- piezas de mobiliario ---------- */
// C1b (lore6.js): muebles con función que se pueden mover y girar en el modo construcción.
// Devuelve la posición en el mundo (o la guardada en S.layout) y apunta la pieza en R.movable.
function layOf(R, key, lx, lz, w, d) {
  const o = (S.layout && S.layout[R.slot] && S.layout[R.slot][key]) || {};
  const x = o.x != null ? o.x : lx, z = o.z != null ? o.z : lz, ry = o.ry || 0;
  (R.movable || (R.movable = [])).push({ key, lx: x, lz: z, ry, w, d });
  return { x: R.c.x + x, z: R.c.z + z, ry };
}
const quarterOdd = ry => Math.round(ry / (Math.PI / 2)) % 2 !== 0;
// punto (a,b) en coordenadas de una pieza girada ry, colocada en (x,z)
const rotOff = (x, z, ry, a, b) => new THREE.Vector3(x + a * Math.cos(ry) + b * Math.sin(ry), 0, z - a * Math.sin(ry) + b * Math.cos(ry));
function chair(st, L, p, ry, col) {
  const g = grp(st, p.x, 0, p.z); g.rotation.y = ry;
  bx(g, .62, .1, .6, col, 0, .45, 0); bx(g, .62, .65, .1, col, 0, .78, -.27);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(g, .06, .42, .06, 0x333333, a * .26, .21, b * .25));
  colBox(L, p.x, p.z, .6, .6);
}
function plant(st, L, x, z, s = 1) { const p = grp(st, x, 0, z); bx(p, .45 * s, .45 * s, .45 * s, 0xb5562a, 0, .22 * s, 0); bx(p, .6 * s, .5 * s, .6 * s, 0x3f8a3a, 0, .7 * s, 0); bx(p, .4 * s, .4 * s, .4 * s, 0x4f9a4a, .05, 1.05 * s, .05); colBox(L, x, z, .5 * s, .5 * s); }
function remedyShelf(st, dyn, L, x, z, ry = 0) {
  const sh = grp(st, x, 0, z); sh.rotation.y = ry; const odd = quarterOdd(ry);
  bx(sh, 1.8, 2.4, .1, 0x5a3820, 0, 1.2, -.2); bx(sh, .08, 2.4, .5, 0x5a3820, -.86, 1.2, 0); bx(sh, .08, 2.4, .5, 0x5a3820, .86, 1.2, 0); bx(sh, 1.8, .08, .5, 0x5a3820, 0, 2.42, 0);
  const rv = Object.values(REMEDIOS);
  for (let r = 0; r < 4; r++) { bx(sh, 1.7, .05, .45, 0x7a4e2a, 0, .4 + r * .55, .02); for (let k = 0; k < 6; k++) { const rc = rv[(r * 6 + k) % 12].c; bx(sh, .14, .26, .14, rc, -.65 + k * .26, .57 + r * .55, .06, .25); bx(sh, .08, .06, .08, 0x5a3820, -.65 + k * .26, .73 + r * .55, .06); } }
  colBox(L, x, z, odd ? .8 : 1.8, odd ? 1.8 : .8);
  hitbox(dyn, odd ? .9 : 1.8, 2.4, odd ? 1.8 : .9, x, 1.2, z, { label: () => 'Estantería de remedios · comprar', action: () => openShop() });
}
function lectern(st, dyn, L, x, z, ry = 0) {
  const at = grp(st, x, 0, z); at.rotation.y = ry;
  bx(at, .4, 1.0, .4, 0x5a3820, 0, .5, 0); bx(at, .7, .08, .6, 0x6b4428, 0, 1.08, 0).rotation.z = .35;
  bx(at, .5, .1, .44, 0x7a2d14, -.02, 1.17, 0).rotation.z = .35; bx(at, .46, .02, .4, 0xf4ecd8, -.03, 1.23, 0).rotation.z = .35;
  colBox(L, x, z, .7, .7);
  hitbox(dyn, .8, 1.4, .8, x, .8, z, { label: () => 'Libro de criaturas · leer', action: () => openBook() });
}
function examTable(st, L, x, z, metal, ry = 0) {
  const T = grp(st, x, 0, z); T.rotation.y = ry;
  if (metal) { bx(T, 1.7, .1, .85, 0xb8c4c8, 0, .9, 0); bx(T, .3, .85, .3, 0x6a7478, 0, .45, 0); bx(T, .9, .08, .6, 0x6a7478, 0, .04, 0); }
  else { bx(T, 1.6, .1, 1.0, 0xd8dcd6, 0, .86, 0); bx(T, 1.5, .06, .9, 0x9fb7b3, 0, .93, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(T, .08, .82, .08, 0x8a8f8c, a * .7, .41, b * .4)); bx(T, 1.4, .05, .8, 0x8a8f8c, 0, .25, 0); }
  if (quarterOdd(ry)) colBox(L, x, z, 1.1, 1.7); else colBox(L, x, z, 1.7, 1.1);
}

/* ---------- interiores por tipo de sala ---------- */
const BUILDERS = {
  espera(st, dyn, L, R) {
    const c = R.c, ent = R.slot === GRID.entrance;
    const pos = ent ? [[-2.9, -2.6, 1], [-2.9, -1.6, 1], [-2.9, 1.5, 1], [-2.6, -2.9, 0], [-1.6, -2.9, 0]]
      : [[-2.9, -2.6, 1], [-2.9, -1.6, 1], [-2.9, 1.6, 1], [-2.9, 2.6, 1], [2.9, -2.6, -1], [2.9, -1.6, -1], [2.9, 1.6, -1], [2.9, 2.6, -1]];
    const n = Math.min(pos.length, 3 + S.up.asientos), col = S.up.confort >= 2 ? 0x2f9a6a : 0x3f7fbf;
    R.seats = [];
    for (let k = 0; k < n; k++) { const [x, z, d] = pos[k]; const ry = d === 1 ? Math.PI / 2 : d === -1 ? -Math.PI / 2 : 0; const p = new THREE.Vector3(c.x + x, 0, c.z + z); R.seats.push({ p, ry, room: R.slot }); chair(st, L, p, ry, col); }
    if (S.up.confort >= 1 && !ent) { plant(st, L, c.x - 1.4, c.z - 3, .8); plant(st, L, c.x + 1.4, c.z - 3, .8); }
    if (S.up.confort >= 2) {
      const rug = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ map: TEX.fabric })); rug.scale.set(2.2, .02, 2.2); rug.position.set(c.x, .01, c.z); rug.receiveShadow = true; st.add(rug);
      picMesh(st, paintTex[R.slot % 3], 1.1, .85, c.x - 3.36, 2.3, c.z - 2.1, Math.PI / 2);
    }
    if (S.up.confort >= 3) { const ch = grp(st, c.x, GRID.H - .3, c.z); bx(ch, .8, .06, .8, ACC.gold); for (let i = 0; i < 4; i++) bx(ch, .1, .16, .1, 0xfff2c0, Math.cos(i * 1.57) * .35, .1, Math.sin(i * 1.57) * .35, 1); }
    if (!ent) return;
    // recepción: agenda, reloj, tablones y mesa de planos
    const dx = c.x + 2.2, dz = c.z + 2.2;
    bx(st, 1.8, 1.05, .7, 0x8a5a32, dx, .52, dz); bx(st, 1.9, .08, .8, 0xe9a23b, dx, 1.07, dz);
    bx(st, .4, .3, .3, 0x2a2a33, dx - .5, 1.26, dz); bx(st, .2, .1, .2, ACC.gold, dx + .5, 1.15, dz, .2);
    bx(st, .5, .06, .36, 0x2a4a8a, dx, 1.12, dz - .1); bx(st, .46, .02, .32, 0xf4ecd8, dx, 1.16, dz - .1);
    colBox(L, dx, dz, 1.9, .8);
    R.staffPos = new THREE.Vector3(dx, 0, c.z + 2.95); R.staffRy = Math.PI;
    hitbox(dyn, 2, 1.4, .9, dx, .8, dz, { label: () => 'Recepción · agenda de citas', action: () => openAgenda() });
    picMesh(st, clockTex, .7, .7, dx, 2.6, c.z + 3.36, Math.PI);
    hitbox(dyn, .8, .8, .3, dx, 2.6, c.z + 3.3, { label: () => 'Reloj · agenda y fin del día', action: () => openAgenda() });
    // J20: sin tablón de mejoras en la recepción (las obras se encargan en la carpintería del pueblo)
    picMesh(st, staffBoardTex, 1.3, 1.0, c.x + 3.36, 2.0, c.z - 1.9, -Math.PI / 2);
    signMesh(st, 'PERSONAL', 1.0, .26, c.x + 3.35, 2.65, c.z - 1.9, -Math.PI / 2, { size: 44, w: 256, h: 64 });
    hitbox(dyn, .4, 1.3, 1.4, c.x + 3.2, 2.0, c.z - 1.9, { label: () => 'Tablón de personal · contratar', action: () => openStaff() });
    bx(st, 1.2, .9, .7, 0x6b4428, c.x + 2.3, .45, c.z - 2.6); bx(st, .3, .3, .3, 0xd8b85a, c.x + 2.1, 1.05, c.z - 2.6); colBox(L, c.x + 2.3, c.z - 2.6, 1.2, .7);
    signMesh(st, 'Por favor, no mire\nal basilisco', 1.3, .5, c.x - 1.9, 2.4, c.z + 3.35, Math.PI, { size: 26, w: 256, h: 96, bg: '#f4ecd8' });
    if (S.up.confort >= 1) {
      const cx = c.x - 2.85, cz = c.z + 2.85;
      bx(st, .7, .9, .6, 0x5a5a62, cx, .45, cz); bx(st, .6, .7, .5, 0x2a2a33, cx, 1.25, cz); bx(st, .05, .3, .3, 0xd0302a, cx + .31, 1.35, cz, .6);
      bx(st, .14, .14, .14, 0xf4f0e6, cx + .2, 1.0, cz - .1);
      colBox(L, cx, cz, .8, .7);
      hitbox(dyn, .9, 1.8, .8, cx, .9, cz, { label: () => 'Máquina de café · tomarte uno (2 💰)', action: () => drinkCoffee() });
    }
  },
  consulta(st, dyn, L, R) {
    const c = R.c, Tb = layOf(R, 'mesa', 1.9, -1.7, 1.7, 1.1), tx = Tb.x, tz = Tb.z, ry = Tb.ry, odd = quarterOdd(ry);
    examTable(st, L, tx, tz, false, ry);
    R.table = new THREE.Vector3(tx, .96, tz); R.cust = rotOff(tx, tz, ry, 0, 1.25); R.custRy = Math.PI + ry;
    R.staffPos = rotOff(tx, tz, ry, 0, -1.25); R.staffRy = ry;
    bx(st, .05, .9, .05, 0x222222, tx, GRID.H - .45, tz); bx(st, .7, .16, .7, 0x2f9a4a, tx, GRID.H - .95, tz);
    // J22: sin el anillo flotante del escáner sobre la camilla
    if (S.up.camilla) bx(st, odd ? .9 : 1.5, .03, odd ? 1.5 : .9, 0xff8a5a, tx, .975, tz, .25);
    const Sh = layOf(R, 'estanteria', -2.0, -3.05, 1.8, .8); remedyShelf(st, dyn, L, Sh.x, Sh.z, Sh.ry);
    const Le = layOf(R, 'atril', 2.7, 2.4, .7, .7); lectern(st, dyn, L, Le.x, Le.z, Le.ry);
    picMesh(st, crossTex, .8, 1.0, c.x - 3.36, 2.1, c.z - 2.0, Math.PI / 2);
    picMesh(st, posterTex, .8, 1.05, c.x - 3.36, 2.1, c.z + 2.0, Math.PI / 2);
    plant(st, L, c.x - 2.9, c.z + 2.9, .9);
    hitbox(dyn, odd ? 1.2 : 1.7, 1.4, odd ? 1.7 : 1.2, tx, .9, tz, { label: () => tableLabel(R), action: () => tableAction(R), enabled: () => !!tableLabel(R) });
  },
  quirofano(st, dyn, L, R) {
    const c = R.c, Tb = layOf(R, 'mesa', 1.9, -1.7, 1.7, 1.1), tx = Tb.x, tz = Tb.z, ry = Tb.ry, odd = quarterOdd(ry);
    examTable(st, L, tx, tz, true, ry);
    R.table = new THREE.Vector3(tx, 1.0, tz); R.cust = rotOff(tx, tz, ry, 0, 1.25); R.custRy = Math.PI + ry;
    R.staffPos = rotOff(tx, tz, ry, 0, -1.25); R.staffRy = ry;
    bx(st, .08, 1.0, .08, 0x888888, tx, GRID.H - .5, tz); bx(st, 1.0, .14, 1.0, 0xd8dcd6, tx, GRID.H - 1.05, tz); bx(st, .8, .04, .8, 0xffffff, tx, GRID.H - 1.13, tz, 1);
    const tray = grp(st, c.x + .7, 0, c.z - 2.7); bx(tray, .7, .06, .45, 0xb8c4c8, 0, .95, 0); bx(tray, .06, .95, .06, 0x6a7478, 0, .47, 0);
    [0xc0c0c8, 0xd0d0d8, 0xb0b0b8].forEach((col, k) => bx(tray, .05, .02, .3, col, -.2 + k * .2, .99, 0, .3));
    colBox(L, c.x + .7, c.z - 2.7, .7, .5);
    bx(st, .5, 1.4, .4, 0x3a3a44, c.x + 3.0, .7, c.z - 2.9); bx(st, .4, .3, .05, 0x6aff9a, c.x + 3.0, 1.2, c.z - 2.68, .9); colBox(L, c.x + 3.0, c.z - 2.9, .5, .4);
    bx(st, 1.2, .9, .6, 0xd8dcd6, c.x - 2.4, .45, c.z - 3.0); bx(st, .8, .1, .4, 0x9fd6ff, c.x - 2.4, .92, c.z - 3.0, .2); colBox(L, c.x - 2.4, c.z - 3.0, 1.2, .6);
    signMesh(st, 'QUIRÓFANO', 1.4, .32, c.x - .9, 2.9, c.z - 3.35, 0, { size: 44, w: 256, h: 64, bg: '#d0302a', fg: '#fff', border: '#5a1010' });
    if (S.up.altar) {
      const ax = c.x - 2.4, az = c.z + 2.3;
      bx(st, .9, .5, .7, 0x4a4a55, ax, .25, az); bx(st, .7, .5, .5, 0x5a5a66, ax, .75, az); bx(st, .9, .1, .7, 0x6a6a77, ax, 1.03, az);
      for (let i = 0; i < S.up.altar; i++) { bx(st, .07, .22, .07, 0xf4efe6, ax - .3 + i * .3, 1.2, az + .2); bx(st, .05, .08, .05, 0xffc040, ax - .3 + i * .3, 1.36, az + .2, 1); }
      bx(st, .3, .3, .05, 0xb070ff, ax, .8, az + .26, .9);
      const g = new THREE.PointLight(0xb070ff, .5, 3.5); g.position.set(ax, 1.6, az); dyn.add(g); fx.push({ t: 'altar', o: g });
      colBox(L, ax, az, .9, .7);
    }
    hitbox(dyn, odd ? 1.2 : 1.7, 1.4, odd ? 1.7 : 1.2, tx, .9, tz, { label: () => surgeryLabel(R), action: () => surgeryAction(R), enabled: () => !!surgeryLabel(R) });
  },
  hosp(st, dyn, L, R) {
    const c = R.c;
    const pos = [[-2.5, 0], [-1.5, 0], [1.5, 0], [2.5, 0], [-2.5, .95], [-1.5, .95]];
    const n = Math.min(pos.length, 3 + S.up.jaulas);
    R.cages = [];
    for (let k = 0; k < n; k++) {
      const [x, y] = pos[k], cx = c.x + x, cz = c.z - 2.9;
      bx(st, .92, .05, .8, tmat('straw', 1), cx, y + .03, cz);
      bx(st, .92, .9, .04, 0x7a8a8a, cx, y + .45, cz - .38); bx(st, .04, .9, .8, 0x7a8a8a, cx - .44, y + .45, cz); bx(st, .04, .9, .8, 0x7a8a8a, cx + .44, y + .45, cz); bx(st, .92, .04, .8, 0x7a8a8a, cx, y + .9, cz);
      for (let b = 0; b < 6; b++) bx(st, .03, .86, .03, 0x9aaaaa, cx - .38 + b * .152, y + .45, cz + .38);
      if (S.up.cuidados) { bx(st, .7, .05, .5, 0xd07aa8, cx, y + .07, cz - .05); bx(st, .14, .05, .14, 0x6a7478, cx + .3, y + .08, cz + .25); }
      R.cages.push({ pos: new THREE.Vector3(cx, y + .08, cz), k });
      hitbox(dyn, .9, .9, .85, cx, y + .45, cz, { label: () => cageLabel(R, k), action: () => cageAction(R, k) });
    }
    colBox(L, c.x - 2, c.z - 2.9, 2, .9); colBox(L, c.x + 2, c.z - 2.9, 2, .9);
    const rx = c.x - 2.4, rz = c.z + 2.3;
    bx(st, 1, .7, 1, 0x8a5a32, rx, .35, rz); const r1 = bx(st, .62, .06, 1.1, 0xb4442e, rx - .25, .88, rz); r1.rotation.z = .6; const r2 = bx(st, .62, .06, 1.1, 0xb4442e, rx + .25, .88, rz); r2.rotation.z = -.6;
    bx(st, .4, .4, .02, 0x2a1a10, rx, .25, rz + .5);
    colBox(L, rx, rz, 1, 1);
    signMesh(st, 'HOSPITALIZACIÓN', 1.8, .32, c.x, 2.95, c.z - 3.35, 0, { size: 40, w: 384, h: 64, bg: '#ffd23a' });
    R.staffPos = new THREE.Vector3(c.x + .9, 0, c.z - 1.6); R.staffRy = Math.PI;
  },
  lab(st, dyn, L, R) { buildLabInterior(st, dyn, L, R); },
  almacen(st, dyn, L, R) {
    const c = R.c;
    [-2.0, 2.0].forEach(x => {
      const sx = c.x + x, sz = c.z - 3.0;
      [0, 1].forEach(s => bx(st, .06, 2.4, .6, 0x6a7478, sx + (s ? .9 : -.9), 1.2, sz));
      for (let r = 0; r < 4; r++) { bx(st, 1.8, .05, .6, 0x8a9498, sx, .3 + r * .6, sz); for (let k = 0; k < 3; k++) bx(st, .45, .35, .45, pick([0xb88a5a, 0xc89a6a, 0xa87a4a]), sx - .55 + k * .55, .5 + r * .6, sz); }
      colBox(L, sx, sz, 1.9, .7);
      hitbox(dyn, 1.9, 2.4, .8, sx, 1.2, sz, { label: () => 'Almacén · remedios con descuento', action: () => openShop() });
    });
    [[-2.6, 2.6], [2.6, 2.6]].forEach(([x, z]) => { bx(st, .8, .6, .8, 0xb88a5a, c.x + x, .3, c.z + z); bx(st, .6, .5, .6, 0xc89a6a, c.x + x, .85, c.z + z); colBox(L, c.x + x, c.z + z, .8, .8); });
    signMesh(st, 'ALMACÉN', 1.2, .3, c.x, 2.95, c.z - 3.35, 0, { size: 44, w: 256, h: 64 });
    R.staffPos = new THREE.Vector3(c.x + 1.6, 0, c.z - 1.8); R.staffRy = Math.PI;
  },
  descanso(st, dyn, L, R) {
    const c = R.c;
    const sx = c.x - 2.0, sz = c.z - 2.8;
    bx(st, 2.0, .45, .8, 0x7a4fa0, sx, .3, sz); bx(st, 2.0, .6, .2, 0x6a3f90, sx, .75, sz - .35); bx(st, .2, .4, .8, 0x6a3f90, sx - 1, .55, sz); bx(st, .2, .4, .8, 0x6a3f90, sx + 1, .55, sz);
    colBox(L, sx, sz, 2.2, .9);
    for (let k = 0; k < 4; k++) { bx(st, .45, 1.9, .5, [0x3f7fbf, 0xc94f3d, 0x4f9a5a, 0xe0b33a][k], c.x + 1.3 + k * .5, .95, c.z - 3.05); bx(st, .04, .1, .02, 0xdddddd, c.x + 1.42 + k * .5, 1.1, c.z - 2.8); }
    colBox(L, c.x + 2.05, c.z - 3.05, 2, .55);
    hitbox(dyn, 2, 1.9, .6, c.x + 2.05, .95, c.z - 3.0, { label: () => 'Taquillas del personal · gestionar', action: () => openStaff() });
    bx(st, 1, .08, 1, 0x8a5a32, c.x - 2.2, .75, c.z + 2.2); bx(st, .1, .7, .1, 0x5a3820, c.x - 2.2, .37, c.z + 2.2); colBox(L, c.x - 2.2, c.z + 2.2, 1, 1);
    bx(st, .2, .2, .2, 0xf4f0e6, c.x - 2.0, .9, c.z + 2.1);
    signMesh(st, 'SALA DE PERSONAL', 1.8, .32, c.x, 2.95, c.z - 3.35, 0, { size: 40, w: 384, h: 64, bg: '#f4ecd8' });
    R.staffPos = new THREE.Vector3(c.x - 2, 0, c.z - 2.0); R.staffRy = 0;
  },
};

// laboratorio (sirve para la sala de la clínica y para el local del pueblo)
function buildLabInterior(st, dyn, L, R) {
  const c = R.c;
  R.tubes = []; R.incs = []; R.peds = []; R.pen = null;
  const mx = c.x - 2.0, mz = c.z - 2.7;
  bx(st, 2.6, .6, 1.0, 0x3a3a44, mx, .3, mz); bx(st, 2.6, .1, 1.0, 0x55555f, mx, .62, mz);
  [-.95, .95].forEach(dx => {
    const b = grp(dyn, mx + dx, .65, mz);
    bx(b, .55, .2, .55, 0x2a2a33, 0, .1, 0); bx(b, .55, .2, .55, 0x2a2a33, 0, 1.8, 0);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, 1.5, 8), glassMat); glass.position.y = .95; b.add(glass);
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 1, 8), new THREE.MeshLambertMaterial({ color: 0x444455 })); liq.position.y = .2; liq.scale.y = .05; b.add(liq);
    R.tubes.push({ liq, target: .05 });
  });
  bx(st, .8, 1.3, .8, 0x4a3a5a, mx, 1.3, mz); bx(st, .5, .5, .1, 0x6aff9a, mx, 1.5, mz + .41, .8);
  bx(st, .18, .18, .18, 0xff4a4a, mx - .22, 2.05, mz + .3, .8); bx(st, .18, .18, .18, 0xffd23a, mx + .22, 2.05, mz + .3, .8);
  const jar = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x6aff9a, transparent: true, opacity: .5, emissive: 0x1a5a3a })); jar.scale.set(.35, .45, .35); jar.position.set(mx, 2.2, mz); dyn.add(jar);
  bx(st, .2, .16, .16, 0xe8a0b0, mx, 2.15, mz);
  signMesh(st, 'FUSIONADOR DE ADN', 1.7, .3, mx, 2.95, c.z - 3.35, 0, { size: 36, w: 384, h: 64, bg: '#1a0f22', fg: '#6aff9a', border: '#2a4a3a' });
  colBox(L, mx, mz, 2.7, 1.1);
  hitbox(dyn, 2.6, 2.4, 1.2, mx, 1.2, mz + .1, { label: () => 'Fusionador de ADN · experimentar', action: () => openLab('fusion') });
  const ipos = [[1.5, -2.7], [2.6, -2.7], [1.5, -1.6], [2.6, -1.6]];
  const ninc = 1 + S.up.incubadoras;
  for (let k = 0; k < ninc; k++) {
    const ix = c.x + ipos[k][0], iz = c.z + ipos[k][1];
    bx(st, .85, .55, .85, 0x5a4a3a, ix, .27, iz); bx(st, .75, .06, .75, 0xd0a060, ix, .57, iz);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.38, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xffe0b0, transparent: true, opacity: .3 })); dome.position.set(ix, .6, iz); dyn.add(dome);
    const egg = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), new THREE.MeshLambertMaterial({ color: 0xffffff })); egg.scale.y = 1.3; egg.position.set(ix, .8, iz); egg.visible = false; egg.castShadow = true; dyn.add(egg);
    R.incs.push({ egg, pos: new THREE.Vector3(ix, .9, iz) });
    hitbox(dyn, .85, 1.1, .85, ix, .55, iz, { label: () => incubatorLabel(k), action: () => incubatorAction(k) });
  }
  colBox(L, c.x + 2.05, c.z - 2.15, 2, 2);
  const il = new THREE.PointLight(0xffa040, .6, 3); il.position.set(c.x + 2.05, 1.5, c.z - 2.1); dyn.add(il);
  if (S.up.criadero) {
    const px = c.x - 2.2, pz = c.z + 2.2;
    bx(st, 1.9, .03, 1.9, tmat('straw', 1), px, .02, pz);
    for (let k = 0; k < 5; k++) { bx(st, .08, .7, .08, 0x8a5a32, px - .95 + k * .475, .35, pz - .95); bx(st, .08, .7, .08, 0x8a5a32, px - .95 + k * .475, .35, pz + .95); bx(st, .08, .7, .08, 0x8a5a32, px - .95, .35, pz - .95 + k * .475); bx(st, .08, .7, .08, 0x8a5a32, px + .95, .35, pz - .95 + k * .475); }
    [-.95, .95].forEach(o => { bx(st, 1.9, .07, .06, 0xa87a4a, px, .55, pz + o); bx(st, .06, .07, 1.9, 0xa87a4a, px + o, .55, pz); });
    R.pen = { x: px, z: pz };
    colBox(L, px, pz, 2, 2);
    hitbox(dyn, 2, 1, 2, px, .5, pz, { label: () => 'Criadero · cruzar criaturas', action: () => openLab('criar') });
  }
  [[1.6, 2.5], [2.7, 2.5]].forEach(([x, z], k) => {
    const px = c.x + x, pz = c.z + z;
    bx(st, .7, .8, .7, 0x3a3044, px, .4, pz); bx(st, .8, .08, .8, 0x6a5a7a, px, .82, pz);
    const g = grp(dyn, px, .86, pz); R.peds.push({ g, mesh: null, id: null });
    colBox(L, px, pz, .8, .8);
    hitbox(dyn, .8, 1.6, .8, px, .8, pz, { label: () => { const cr = labShowcase()[k]; return cr ? `${cr.pet} · ${cr.name}` : ''; }, action: () => { const cr = labShowcase()[k]; if (cr) creatureInfo(cr); }, enabled: () => !!labShowcase()[k] });
  });
  [[0x9a4aff, -1.5, -1], [0x4aff9a, 1.5, 1]].forEach(([col, x, z]) => { const l = new THREE.PointLight(col, .7, 7); l.position.set(c.x + x, GRID.H - .5, c.z + z); dyn.add(l); fx.push({ t: 'flicker', o: l }); });
  R.staffPos = new THREE.Vector3(c.x - 2.0, 0, c.z - 1.7); R.staffRy = Math.PI;
}

/* ---------- obras y solares ---------- */
function buildObra(st, L, i, o) {
  const c = slotCenter(i);
  bx(st, 7, .06, 7, tmat('dirt', .5), c.x, .0, c.z);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(st, .15, 4.2, .15, 0x8a6a4a, c.x + sx * 3.3, 2.1, c.z + sz * 3.3);
  for (const y of [1.4, 2.8]) { bx(st, 6.8, .1, .4, 0x9a7a4a, c.x, y, c.z + 3.3); bx(st, 6.8, .1, .4, 0x9a7a4a, c.x, y, c.z - 3.3); bx(st, .4, .1, 6.8, 0x9a7a4a, c.x - 3.3, y, c.z); bx(st, .4, .1, 6.8, 0x9a7a4a, c.x + 3.3, y, c.z); }
  bx(st, 6.4, 1.2, .3, tmat('brick', 1), c.x, .6, c.z - 3.1); bx(st, .3, .9, 6.4, tmat('brick', 1), c.x - 3.1, .45, c.z);
  bx(st, 1, .6, .8, tmat('brick', 1), c.x + 1.5, .3, c.z + 1); bx(st, .8, .4, .5, 0xd0302a, c.x - 1, .2, c.z + 1.5);
  signMesh(st, `EN OBRAS\n${SALAS[o.type].n}\nlisto el día ${o.day}`, 1.9, 1.15, c.x, 1.5, c.z + 3.62, 0, { size: 30, w: 320, h: 196, bg: '#ffd23a', border: '#2a1a10' });
  colBox(L, c.x, c.z, 7, 7);
}

/* ---------- construcción de la clínica completa ---------- */
function buildClinic() {
  if (clinicSt) scene.remove(clinicSt);
  if (clinicDyn) { removeInteract(clinicDyn); scene.remove(clinicDyn); }
  doors = doors.filter(d => d.kind !== 'clinic');
  fx = fx.filter(f => f.lab);
  COL.clinic.length = 0;
  const pueblo = ROOMS.pueblo; ROOMS = {}; if (pueblo) ROOMS.pueblo = pueblo;
  const st = new THREE.Group(); clinicDyn = new THREE.Group(); scene.add(clinicDyn);
  const L = COL.clinic, dyn = clinicDyn, s = GRID.size, hs = s / 2, H = GRID.H;
  for (let i = 0; i < 12; i++) {
    const o = obraAt(i);
    if (o) { buildObra(st, L, i, o); continue; }
    const t = S.rooms[i]; if (!t || (t === 'lab' && !labIsLocal())) continue;
    const c = slotCenter(i), sty = ROOM_STYLE[t];
    const R = ROOMS[i] = { slot: i, type: t, c };
    bx(st, s + .02, .12, s + .02, tmat(sty.floor, sty.fs || .5), c.x, -.06, c.z);
    if (!BUILD_CUTAWAY) {   // en el modo construcción se quita el tejado para ver dentro
      bx(st, s, .12, s, t === 'lab' ? 0x241c2c : 0xe8dcc0, c.x, H + .06, c.z);
      for (const dx of [-1.75, 1.75]) bx(st, .2, .22, s, t === 'lab' ? 0x3a2a4a : 0x5a3820, c.x + dx, H - .1, c.z);
      gableRoof(st, c.x, c.z, s + .7, s + .7, H + .12, 1.8, tmat('shingle', 1), tmat('timber', .5));
    }
    const lc = t === 'lab' ? 0xc08aff : t === 'quirofano' ? 0xeaf6ff : 0xfff0d0;
    const l = new THREE.PointLight(lc, t === 'quirofano' ? .95 : .7, 11); l.position.set(c.x - .5, H - .5, c.z + .5); dyn.add(l);
    BUILDERS[t](st, dyn, L, R);
  }
  // paredes
  const plasterM = tmat('ashlar', .5);
  const nb = j => j >= 0 && !!ROOMS[j];
  for (const k in ROOMS) {
    if (k === 'pueblo') continue;
    const R = ROOMS[k], i = R.slot, t = R.type, c = R.c, { c: col, r } = slotRC(i);
    const me = { H, top: H + .14, inner: roomMat(t), wains: wainsMat(t) };
    const ext = () => Object.assign({}, me, { outer: plasterM });
    const Rt = slotIdx(col + 1, r), Lf = slotIdx(col - 1, r), Bk = slotIdx(col, r + 1), Fr = slotIdx(col, r - 1);
    if (nb(Rt)) wallDoor(st, L, 'z', c.z - hs - .16, c.z + hs + .16, c.x + hs, -1, c.z, 1.6, Object.assign({}, me, { outer: roomMat(ROOMS[Rt].type), wains2: wainsMat(ROOMS[Rt].type) }));
    else { wallDoor(st, L, 'z', c.z - hs - .16, c.z + hs + .16, c.x + hs, -1, null, 0, ext()); if (t !== 'espera') { windowSide(st, c.x + hs + .16, 1.8, c.z + .3, 1, { w: 1.2 }); windowSide(st, c.x + hs - .12, 1.8, c.z + .3, -1, { w: 1.2 }); } }
    if (!nb(Lf)) { wallDoor(st, L, 'z', c.z - hs - .16, c.z + hs + .16, c.x - hs, 1, null, 0, ext()); if (t !== 'consulta' && t !== 'espera') { windowSide(st, c.x - hs - .16, 1.8, c.z, -1, { w: 1.2 }); windowSide(st, c.x - hs + .12, 1.8, c.z, 1, { w: 1.2 }); } }
    if (nb(Bk)) wallDoor(st, L, 'x', c.x - hs - .16, c.x + hs + .16, c.z - hs, 1, c.x, 1.6, Object.assign({}, me, { outer: roomMat(ROOMS[Bk].type), wains2: wainsMat(ROOMS[Bk].type) }));
    else wallDoor(st, L, 'x', c.x - hs - .16, c.x + hs + .16, c.z - hs, 1, null, 0, ext());
    if (!nb(Fr)) {
      const ent = i === GRID.entrance;
      wallDoor(st, L, 'x', c.x - hs - .16, c.x + hs + .16, c.z + hs, -1, ent ? c.x : null, 1.8, ext());
      if (r === 0) [-1, 1].forEach(sx => {
        const wx = c.x + sx * (ent ? 2.5 : 1.8);
        windowAt(st, wx, 1.7, c.z + hs + .16, 1, { w: 1.2, h: 1.2, shutter: 0x2f6a5a, flowers: true });
        windowAt(st, wx, 1.7, c.z + hs - .12, -1, { w: 1.2, h: 1.2 });
      });
    }
  }
  // fachada de la entrada
  const ec = slotCenter(GRID.entrance), fz = ec.z + hs;
  // J19: el rótulo cabe entero y el horario y el ABIERTO/CERRADO van colgados en la puerta (antes los tapaban el marco y las contraventanas)
  signMesh(st, 'VETERINARIO MÍTICO', 4.8, .9, ec.x, 3.15, fz + .26, 0, { size: 92, w: 1024, h: 192, bg: '#e9a23b' });
  signMesh(st, 'Horario\n9:00 – 20:00', .62, .38, ec.x, .85, fz + .17, 0, { size: 40, w: 256, h: 160, bg: '#f4ecd8', border: '#3a2614' });
  openSign = signMesh(dyn, 'ABIERTO', .72, .28, ec.x, 1.24, fz + .17, 0, { size: 52, w: 256, h: 96, bg: '#8fe07a' });
  closedSign = signMesh(dyn, 'CERRADO', .72, .28, ec.x, 1.24, fz + .17, 0, { size: 52, w: 256, h: 96, bg: '#e07a6a' });
  [-.22, .22].forEach(k => bx(dyn, .015, .2, .015, 0x2a2a2a, ec.x + k, 1.45, fz + .16));
  [-1, 1].forEach(sx => { const l = new THREE.Mesh(BOX, lampMat); l.scale.set(.25, .35, .25); l.position.set(ec.x + sx * 1.15, 2.3, fz + .32); dyn.add(l); bx(st, .08, .3, .3, 0x2a2a30, ec.x + sx * 1.15, 2.3, fz + .2); });
  bx(st, 2.6, .15, 1.2, tmat('stone', .5), ec.x, .07, fz + .75); bx(st, 1.4, .02, .8, 0x9a3a2a, ec.x, .16, fz + .7);
  if (!BUILD_CUTAWAY) bx(st, 1, 2.4, 1, tmat('brick', 1), ec.x - 2, H + 2.2, ec.z - 1.5);
  makeDoor(dyn, EX, fz, 1.8, 1, { glass: true, kind: 'clinic' });
  for (let i = 0; i < 4; i++) if (!S.rooms[i] && !obraAt(i)) { const c = slotCenter(i); bx(st, .1, 1, .1, 0x6b4428, c.x, .5, c.z + 3); signMesh(st, 'SOLAR\nampliable', .9, .5, c.x, 1.15, c.z + 3.06, 0, { size: 34, w: 256, h: 140, bg: '#f4ecd8', border: '#6b4428' }); colBox(L, c.x, c.z + 3, .3, .3); hitbox(dyn, 1.1, 1.4, .5, c.x, 1.0, c.z + 3.06, { label: () => 'Solar ampliable · ver planos', action: () => openPlanos(i) }); }
  SEATS = [];
  Object.values(ROOMS).filter(R => R.type === 'espera').sort((a, b) => (b.slot === GRID.entrance) - (a.slot === GRID.entrance)).forEach(R => R.seats.forEach(s => SEATS.push(s)));
  clinicSt = mergeGroup(st); scene.add(clinicSt);
  if (typeof afterClinicBuilt === 'function') afterClinicBuilt();
}

/* ---------- local perturbante del pueblo ---------- */
let labSt = null, labDyn = null, labDoor = null, LABP = {};
function buildLab() {
  if (labSt) { scene.remove(labSt); labSt = null; }
  if (labDyn) { removeInteract(labDyn); scene.remove(labDyn); labDyn = null; }
  doors = doors.filter(d => d.kind !== 'lab');
  fx = fx.filter(f => !f.lab);
  COL.lab.length = 0; delete ROOMS.pueblo; labDoor = null;
  const st = new THREE.Group(); labDyn = new THREE.Group(); scene.add(labDyn);
  const L = COL.lab, cx = 38, cz = -16, s = 8, hs = 4, H = 3.4, fz = cz + hs;
  LABP = { cx, cz, fz };
  const o = { H, top: H + .14, outer: tmat('labWall', .5), inner: tmat('labWall', .5) };
  bx(st, s + .3, .12, s + .3, tmat('labFloor', .5), cx, -.06, cz);
  bx(st, s, .12, s, 0x241c2c, cx, H + .06, cz);
  gableRoof(st, cx, cz, s + 1, s + 1, H + .12, 2, tmat('roofSlate', 1), o.outer);
  wallDoor(st, L, 'x', cx - hs - .16, cx + hs + .16, fz, -1, cx, 1.6, o);
  wallDoor(st, L, 'x', cx - hs - .16, cx + hs + .16, cz - hs, 1, null, 0, o);
  wallDoor(st, L, 'z', cz - hs, fz, cx - hs, 1, null, 0, o);
  wallDoor(st, L, 'z', cz - hs, fz, cx + hs, -1, null, 0, o);
  signMesh(st, 'LOCAL PERTURBANTE', 4.6, .85, cx, 3.0, fz + .2, 0, { size: 50, bg: '#1a0f22', fg: '#c07aff', border: '#3a1f4a' });
  [-1, 1].forEach(sx => {
    windowAt(st, cx + sx * 2.5, 1.7, fz + .16, 1, { w: 1.1, h: 1.1, frame: 0x3a2a3a });
    for (let k = 0; k < 2; k++) { const b = bx(st, 1.4, .16, .06, 0x6b4428, cx + sx * 2.5, 1.5 + k * .45, fz + .3); b.rotation.z = k ? .25 : -.2; }
  });
  const gl = new THREE.PointLight(0xb070ff, .9, 9); gl.position.set(cx, 3, fz + 1.5); labDyn.add(gl); fx.push({ t: 'flicker', o: gl, lab: 1 });
  bx(st, 2.6, .15, 1.2, tmat('stone', .5), cx, .07, fz + .75);
  bx(st, 3, .04, 4.6, tmat('dirt', .5), cx, .0, fz + 3.2);
  bx(st, .12, 1.8, .12, 0x5a3820, cx + 2.6, .9, fz + 2.2);
  LABP.saleSign = signMesh(labDyn, 'SE VENDE\nO SE ALQUILA', 1.3, .75, cx + 2.6, 1.9, fz + 2.28, 0, { size: 34, w: 256, h: 140, bg: '#f4ecd8', border: '#d0302a' });
  hitbox(labDyn, 1.5, 2.4, .6, cx + 2.6, 1.2, fz + 2.2, { label: () => 'Cartel del local perturbante · ' + labSignLabel(), action: () => openLabRealEstate() });
  colBox(L, cx + 2.6, fz + 2.2, .3, .3);
  labDoor = makeDoor(labDyn, cx, fz, 1.6, 1, { col: 0x3a1f4a, kind: 'lab' });
  colBox(L, cx, fz, 1.6, .4, 'labdoor');
  hitbox(labDyn, 1.6, 2.5, .5, cx, 1.25, fz + .25, { label: () => labAccess() ? '' : labLockedLabel(), action: () => labLockedAction(), enabled: () => !labAccess() });
  const R = ROOMS.pueblo = { slot: 'pueblo', type: 'lab', c: new THREE.Vector3(cx, 0, cz), pueblo: true };
  const before = fx.length;
  buildLabInterior(st, labDyn, L, R);
  fx.slice(before).forEach(f => f.lab = 1);
  labSt = mergeGroup(st); scene.add(labSt);
  refreshLabLock();
  if (typeof afterClinicBuilt === 'function') afterClinicBuilt();
}
function refreshLabLock() {
  if (!labDoor) return;
  const acc = labAccess();
  labDoor.locked = !acc;
  COL.lab.forEach(c => { if (c.tag === 'labdoor') c.off = acc; });
  if (LABP.saleSign) LABP.saleSign.visible = !(S.lab.owned || S.lab.rent);
}
