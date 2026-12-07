/* lore17.js · pedido 7-12 (noche, 2.ª tanda)
   1) Establo más separado de las casas: ahora está en (76, 23,5); antes estaba casi pegado a la casa del sur de x = 60.
   2) Tres criaturas de tiro en el establo: Unicornio, Nessie y Dragón. Cada una lleva su carruaje:
      Unicornio → carroza real (blanca y dorada, con corona) · Nessie → carroza de las mareas (concha, perlas, coral)
      Dragón → carromato de guerra medieval (madera, hierro, escudos, estandartes y antorchas).
      Se compran por separado (S.carKinds); la que va enganchada es S.carKind y se cambia gratis en el establo.
   3) Niños pequeños jugando al pilla-pilla en la plaza (de día, sin lluvia y sin miedo en el pueblo).
   4) Tiempo aleatorio por día (S.wx): despejado, nublado, lluvia, tormenta (rayos y truenos), nieve y niebla.
   Depuración: ?carro17=unicornio|nessie|dragon · ?establo17 · ?ninos17 · ?tiempo=lluvia|tormenta|nieve|niebla|nublado|despejado */
const Q17 = new URLSearchParams(location.search);

/* =========================================================
   1+2) ESTABLO Y CARRUAJES
   ========================================================= */
STABLE.x = 76; STABLE.z = 23.5;
CAR_PARK.x = STABLE.x - 7.6; CAR_PARK.z = STABLE.z;
const CARRO = {
  unicornio: { n: 'Carroza real', price: 500, beast: () => ({ sp: 'unicornio', color: 0xf4efe6 }), sc: 1.5, bz: 3.5, stallSc: 1.35,
    desc: 'Blanca y dorada, con corona en el techo y terciopelo rojo. Como las de los reyes de antes.' },
  nessie: { n: 'Carroza de las mareas', price: 650, beast: () => ({ sp: 'nessie', color: ESPECIES.nessie.base }), sc: 1.05, bz: 3.9, stallSc: .95,
    desc: 'Una concha de nácar sobre ruedas de caracola, con perlas y coral. Huele un poco a mar.' },
  dragon: { n: 'Carromato de guerra', price: 800, beast: () => ({ sp: 'dragon', color: ESPECIES.dragon.base }), sc: 1.1, bz: 3.9, stallSc: .9,
    desc: 'Roble, hierro y escudos, con estandartes y antorchas. Medieval de verdad: retumba al pasar.' },
};
const CARRO_ORD = ['unicornio', 'nessie', 'dragon'], STALL_Z = { unicornio: -3.3, nessie: 0, dragon: 3.3 };
function ensure17() {
  if (!S) return;
  if (!Array.isArray(S.carKinds)) S.carKinds = S.carOwned ? ['unicornio'] : [];
  if (!S.carKind || !CARRO[S.carKind]) S.carKind = S.carKinds[0] || 'unicornio';
  if (S.carKinds.length && !S.carOwned) S.carOwned = true;
}

// el establo, con tres cuadras: unicornio, Nessie (con su poza) y dragón (sobre piedra y brasas)
let stallBeasts = {};
function buildStable() {
  if (stableG || !townDyn) return;
  const y = meshH(STABLE.x, STABLE.z);
  const g = stableG = grp(townDyn, STABLE.x, y, STABLE.z);
  const wood = 0x7a4f2e, dark = 0x5a3820, plank = 0x9a6b3a;
  bx(g, 7.2, .18, 10.2, 0x8a6a42, 0, .09, 0);
  bx(g, 6.6, .06, 2.9, 0xc8a85a, .2, .2, -3.3);                          // paja (cuadra del unicornio)
  bx(g, 6.6, .06, 2.9, 0x6a6a70, .2, .2, 3.3);                           // losas (cuadra del dragón)
  bx(g, .3, 3, 10.2, wood, 3.45, 1.5, 0);
  [-4.95, 4.95].forEach(z => bx(g, 7.2, 3, .3, wood, 0, 1.5, z));
  [-4.95, -1.65, 1.65, 4.95].forEach(z => bx(g, .3, 3.1, .3, dark, -3.45, 1.55, z));
  bx(g, .3, .3, 10.2, dark, -3.45, 3.05, 0);
  [-1.65, 1.65].forEach(z => { bx(g, 4.6, 1.3, .16, plank, 1.1, .85, z); bx(g, .2, 1.6, .2, dark, -1.2, .95, z); });
  const roof = bx(g, 8.4, .22, 11.2, 0x6b3a22, -.2, 3.55, 0); roof.rotation.z = .2;
  for (let z = -5; z <= 5; z += 1.25) { const r2 = bx(g, 8.4, .08, .5, 0x5a2e1a, -.2, 3.7, z); r2.rotation.z = .2; }
  bx(g, .12, .8, 2.6, dark, -3.62, 3.6, 0); bx(g, .1, .62, 2.4, 0xd8b878, -3.7, 3.6, 0);
  bx(g, .06, .3, .08, 0xffd66b, -3.76, 3.6, -.12, .5); bx(g, .06, .3, .08, 0xffd66b, -3.76, 3.6, .12, .5); bx(g, .06, .08, .32, 0xffd66b, -3.76, 3.46, 0, .5);
  // cuadra del unicornio: pesebre con heno
  bx(g, .8, .5, 1.6, dark, 2.9, .55, -3.3); bx(g, .6, .12, 1.4, 0xd8b85a, 2.9, .82, -3.3);
  // cuadra de Nessie: poza de agua con borde de piedra y nenúfares
  bx(g, 5.4, .14, 2.7, 0x8a8a90, .9, .22, 0); bx(g, 5, .1, 2.3, 0x3a86b8, .9, .3, 0, .15);
  [[-.6, -.6], [1.8, .7], [2.6, -.5]].forEach(([x, z]) => bx(g, .4, .03, .4, 0x4f9a4a, x, .36, z));
  bx(g, .7, .4, .5, 0x8a8a90, 2.9, .5, .7); bx(g, .4, .15, .4, 0xc0d8e8, 2.9, .74, .7);   // cubo de peces
  // cuadra del dragón: brasero con brasas y cadena
  bx(g, .9, .5, .9, 0x3a3a40, 2.9, .5, 3.3); bx(g, .7, .12, .7, 0xff6a20, 2.9, .8, 3.3, .9);
  [-.25, .25].forEach(k => bx(g, .08, .08, 1.2, 0x55555c, 3.2, 1.6, 3.3 + k));
  bx(g, .9, .5, 2.2, 0x6b6b70, -.4, .45, -3.3 + 1.2, 0); bx(g, .7, .06, 2, 0x4a90c8, -.4, .68, -3.3 + 1.2, .2);
  [[-2.6, -4.2], [-1.6, -4.3]].forEach(([x, z]) => bx(g, 1.1, .7, .8, 0xd8b85a, x, .55, z));
  bx(g, .2, .3, .2, 0xffe490, -3.3, 2.6, -1.65, 1.2); bx(g, .2, .3, .2, 0xffe490, -3.3, 2.6, 1.65, 1.2);
  // carteles de cada cuadra
  CARRO_ORD.forEach(k => signMesh(g, ESPECIES[k].n.toUpperCase(), 1.3, .26, -1.15, 1.75, STALL_Z[k], -Math.PI / 2, { size: 30, bg: '#e8d3a0' }));
  // las tres criaturas
  stallBeasts = {}; stableUnis = [];
  CARRO_ORD.forEach(k => {
    const c = CARRO[k], m = makePetMesh(c.beast()); m.scale.setScalar(c.stallSc);
    m.position.set(k === 'nessie' ? 1.2 : 1.2, k === 'nessie' ? .25 : .2, STALL_Z[k]); m.rotation.y = -Math.PI / 2; m.userData.flying = false;
    g.add(m); stallBeasts[k] = m; stableUnis.push(m);
  });
  const X = STABLE.x, Z = STABLE.z;
  colBox(COL.town, X + 3.45, Z, .3, 10.2); colBox(COL.town, X, Z - 4.95, 7.2, .3); colBox(COL.town, X, Z + 4.95, 7.2, .3);
  [-1.65, 1.65].forEach(z => colBox(COL.town, X + 1.1, Z + z, 4.6, .2));
  CARRO_ORD.forEach(k => colBox(COL.town, X + 1.6, Z + STALL_Z[k], 2.8, 1.2));
  [-4.95, -1.65, 1.65, 4.95].forEach(z => colBox(COL.town, X - 3.45, Z + z, .3, .3));
  NAV.dirty = true;
  hitbox(g, 2.4, 2.4, 9.4, -2.4, 1.2, 0, { label: () => 'Establo · elegir criatura y carruaje', action: () => openStable() });
  CARRO_ORD.forEach(k => hitbox(g, 1.6, 2, 2.6, 1.2, 1, STALL_Z[k], {
    label: () => `Acariciar ${k === 'nessie' ? 'a Nessie' : 'al ' + ESPECIES[k].n.toLowerCase()}`,
    enabled: () => stallBeasts[k] && stallBeasts[k].visible,
    action: () => { const m = stallBeasts[k]; SFX.creature(k, 'happy'); burst(m.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 1.6, 0)), k === 'dragon' ? [0xff8a30, 0xffd23a] : k === 'nessie' ? [0x8fd8ff, 0xffffff] : [0xff9fd8, 0xffe98a, 0xa8d0ff], 14, { e: 1 }); },
  }));
}
// en la cuadra solo falta la criatura que está enganchada al carruaje
function syncCar() {
  if (!carMesh) return;
  ensure17();
  if (!carHitWrapped) {
    carHitWrapped = true;
    carMesh.traverse(o => { const it = o.userData && o.userData.it; if (it) { const en = it.enabled; it.enabled = () => !!S.carOwned && (!en || en()); it.label = () => driving ? '' : `${CARRO[S.carKind].n} · subir y bajar al valle`; } });
  }
  carMesh.visible = !!S.carOwned;
  for (const k of CARRO_ORD) if (stallBeasts[k]) stallBeasts[k].visible = !(S.carOwned && S.carKind === k);
  if (S.carOwned && carBuiltKind !== S.carKind) applyCarKind();
}
function openStable() {
  ensure12(); ensure17();
  const cards = CARRO_ORD.map(k => {
    const c = CARRO[k], own = S.carKinds.includes(k), cur = S.carOwned && S.carKind === k;
    const btn = cur ? `<button disabled>✔ Enganchada</button>`
      : own ? `<button data-hitch="${k}">Enganchar al carruaje</button>`
        : `<button data-buy="${k}" ${S.money < c.price ? 'disabled' : ''}>Comprar · ${c.price} 💰</button>`;
    return `<div style="display:flex;gap:12px;align-items:center;margin:8px 0;padding:8px;border:2px solid ${cur ? '#ffd66b' : '#5a4630'};border-radius:8px">
      <img src="${thumb(c.beast())}" width="64" height="64" style="image-rendering:pixelated">
      <div style="flex:1"><b>${ESPECIES[k].n}</b> · <i>${c.n}</i><br><small>${c.desc}</small></div>${btn}</div>`;
  }).join('');
  openModal(`<h2>🐴 Establo de criaturas de tiro</h2>
    <p>La cuadrera se apoya en la horca: «Tres bichos y tres carruajes. Elige quién te lleva».</p>
    ${cards}
    <p>Tienes <b>${Math.floor(S.money)} 💰</b>.</p>
    ${S.carOwned ? `<div class="row"><button id="bCallCar">🛞 Traer el carruaje al establo</button></div>` : ''}`);
  document.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
    const k = b.dataset.buy, c = CARRO[k];
    if (S.money < c.price) { SFX.bad(); toast('No te llega.', 'bad'); return; }
    S.money -= c.price; S.today.spent += c.price; S.carKinds.push(k); S.carOwned = true; SFX.buy();
    hitch17(k); closeModal(true);
    toast(`🎉 ¡${c.n} comprada! Te espera delante del establo. Súbete con <kbd>E</kbd>.`, 'good'); save();
  });
  document.querySelectorAll('[data-hitch]').forEach(b => b.onclick = () => { hitch17(b.dataset.hitch); closeModal(true); toast(`🔁 Ahora tira ${b.dataset.hitch === 'nessie' ? 'Nessie' : 'el ' + ESPECIES[b.dataset.hitch].n.toLowerCase()}: ${CARRO[b.dataset.hitch].n.toLowerCase()} en la puerta.`); save(); });
  const b2 = $('#bCallCar'); if (b2) b2.onclick = () => { if (driving) return; S.car = { ...CAR_PARK }; setupCar(); closeModal(true); toast('🛞 El carruaje ya está en la puerta del establo.'); };
}
function hitch17(k) {
  if (driving) { toast('Bájate primero del carruaje.'); return; }
  S.carKind = k; S.car = { ...CAR_PARK }; setupCar(); applyCarKind(); syncCar();
}

/* ---------- los tres carruajes (coordenadas locales: +z hacia la criatura) ---------- */
let carBuiltKind = null, carWheels = [];
function cyl17(parent, rt, rb, h, col, x, y, z, rx = 0, rz = 0, seg = 14, e = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(col, e));
  m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; parent.add(m); return m;
}
function ball17(parent, r, col, x, y, z, e = 0) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat(col, e)); m.position.set(x, y, z); parent.add(m); return m; }
// rueda con radios: gira sobre su eje x
function wheel17(parent, r, w, x, y, z, rim, spoke, hub, n = 8, o = {}) {
  const wg = grp(parent, x, y, z);
  cyl17(wg, r, r, w, rim, 0, 0, 0, 0, Math.PI / 2, 18);
  cyl17(wg, r * .82, r * .82, w + .02, o.inner ?? 0x2a1e14, 0, 0, 0, 0, Math.PI / 2, 18);
  for (let i = 0; i < n; i++) { const s = bx(wg, w * .6, r * 1.64, .06, spoke, 0, 0, 0); s.rotation.x = i / n * Math.PI; }
  cyl17(wg, r * .2, r * .2, w + .14, hub, 0, 0, 0, 0, Math.PI / 2, 10, o.hubE || 0);
  if (o.spike) cyl17(wg, .0, .07, .3, 0x9a9aa0, x > 0 ? .25 : -.25, 0, 0, 0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 6);
  wg.userData.r = r; carWheels.push(wg); return wg;
}
function buildRoyal(g) {
  const W = 0xf6f1e6, GOLD = 0xe8b830, RED = 0x9a1f2c, GL = 0xbfe4ff;
  bx(g, .5, .14, 4.2, GOLD, 0, .72, 0);                                   // larguero
  // caja de la carroza, detrás del cochero
  bx(g, 1.2, .3, 1.5, W, 0, .95, -.95);                                   // panza curvada
  bx(g, 1.7, .85, 1.7, W, 0, 1.45, -.95);
  bx(g, 1.74, .1, 1.74, GOLD, 0, 1.06, -.95); bx(g, 1.74, .1, 1.74, GOLD, 0, 1.9, -.95);
  [-1, 1].forEach(s => {
    bx(g, .06, .62, .7, GL, s * .86, 2.25, -.95, .25);                    // ventanas
    bx(g, .08, .5, .5, GOLD, s * .87, 1.45, -.95);                        // escudo de la puerta
    bx(g, .1, .26, .26, RED, s * .9, 1.45, -.95);
    bx(g, .09, .09, .09, GOLD, s * .93, 1.48, -.95, .4);
  });
  bx(g, 1.5, .62, .06, GL, 0, 2.25, -1.8, .25);
  [[-.86, -.1], [.86, -.1], [-.86, -1.8], [.86, -1.8]].forEach(([x, z]) => bx(g, .1, .72, .1, GOLD, x, 2.25, z));
  bx(g, 1.95, .14, 1.95, W, 0, 2.66, -.95); bx(g, 1.98, .08, 1.98, GOLD, 0, 2.6, -.95);
  bx(g, 1.4, .14, 1.4, W, 0, 2.8, -.95);
  // corona
  bx(g, .6, .22, .6, GOLD, 0, 2.98, -.95, .2);
  [[-.27, -.27], [.27, -.27], [-.27, .27], [.27, .27], [0, -.3], [0, .3], [-.3, 0], [.3, 0]].forEach(([x, z]) => bx(g, .07, .16, .07, GOLD, x, 3.15, -.95 + z, .3));
  ball17(g, .1, RED, 0, 3.18, -.95, .4); ball17(g, .06, GOLD, 0, 3.32, -.95, .5);
  // pescante del cochero con terciopelo
  bx(g, 1.5, .5, .9, W, 0, 1.0, .95); bx(g, 1.56, .08, .96, GOLD, 0, 1.26, .95);
  bx(g, 1.3, .14, .7, RED, 0, 1.38, .85); bx(g, 1.3, .5, .12, RED, 0, 1.6, .45);
  bx(g, 1.2, .08, .5, GOLD, 0, .82, 1.55);                                // reposapiés
  // faroles dorados
  [-1, 1].forEach(s => { bx(g, .06, .4, .06, GOLD, s * .82, 1.55, .45); bx(g, .2, .26, .2, 0xffe9a0, s * .82, 1.85, .45, 1); bx(g, .24, .06, .24, GOLD, s * .82, 2.0, .45); });
  bx(g, 1.2, .08, .5, GOLD, 0, 1.0, -2.0);                                // estribo de lacayos
  // ruedas: grandes detrás, pequeñas delante, doradas con radios blancos
  [-1, 1].forEach(s => { wheel17(g, .78, .14, s * 1.0, .78, -1.2, GOLD, W, GOLD, 10, { inner: 0xf6f1e6 }); wheel17(g, .55, .12, s * .9, .55, 1.15, GOLD, W, GOLD, 8, { inner: 0xf6f1e6 }); });
  // las varas y el arnés los pone harness17 según el tamaño del animal
}
function buildTide(g) {
  const T1 = 0x2bb3b8, T2 = 0x157a8a, PEARL = 0xf7eef2, NAC = 0xf4c6d6, COR = 0xff7a6a, GOLD = 0xe8c860;
  // casco como una barca
  bx(g, 1.8, .55, 3.4, T2, 0, .95, -.2);
  bx(g, 1.9, .14, 3.5, T1, 0, 1.28, -.2);
  bx(g, 1.2, .3, 2.6, T2, 0, .62, -.2);
  // proa rizada como una ola
  [[0, 1.4, 1.6, 0], [0, 1.65, 1.75, -.5], [0, 1.85, 1.65, -1.1], [0, 1.88, 1.45, -1.8]].forEach(([x, y, z, r]) => { const m = bx(g, .5, .16, .36, T1, x, y, z); m.rotation.x = r; });
  ball17(g, .16, 0x7fe0ff, 0, 1.95, 1.3, .9);                              // farol: perla que brilla
  // concha gigante abierta detrás del asiento (abanico de costillas)
  const sh = grp(g, 0, 1.3, -1.35);
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) / 4 * 1.2, rib = grp(sh); rib.rotation.z = a;
    bx(rib, .32, 1.7, .12, i % 2 ? NAC : PEARL, 0, .85, 0);
    bx(rib, .1, 1.5, .16, shade(NAC, .9), 0, .8, .05);
  }
  bx(sh, .7, .3, .2, NAC, 0, 0, 0);
  ball17(g, .15, 0xffffff, 0, 1.45, -1.25, .3);
  // asiento de terciopelo turquesa en media concha
  bx(g, 1.4, .18, .9, 0x1fa0a8, 0, 1.45, -.5); bx(g, 1.4, .55, .12, 0x1fa0a8, 0, 1.7, -.98);
  bx(g, 1.3, .18, .6, 0x1fa0a8, 0, 1.45, .7);                              // banco del cochero
  // perlas por el borde y coral a los lados
  for (let z = -1.8; z <= 1.4; z += .4) [-1, 1].forEach(s => ball17(g, .07, PEARL, s * .95, 1.39, z, .15));
  [-1, 1].forEach(s => {
    const c = grp(g, s * .96, 1.0, -.2);
    bx(c, .08, .5, .08, COR, 0, 0, 0); const b1 = bx(c, .07, .35, .07, COR, 0, .2, .15); b1.rotation.x = .6; const b2 = bx(c, .07, .3, .07, COR, 0, .15, -.15); b2.rotation.x = -.6;
    // estrella de mar
    for (let k = 0; k < 5; k++) { const a = bx(g, .04, .22, .06, 0xf0a040, s * .99, 1.0, .9); a.rotation.x = k / 5 * Math.PI; }
  });
  // ruedas de caracola
  [-1, 1].forEach(s => { wheel17(g, .7, .16, s * 1.05, .7, -1.1, PEARL, NAC, GOLD, 12, { inner: 0x8adbe0 }); wheel17(g, .55, .14, s * 1.0, .55, 1.1, PEARL, NAC, GOLD, 10, { inner: 0x8adbe0 }); });
}
function buildWar(g) {
  const OAK = 0x5a3a20, OAK2 = 0x6e4a28, IRON = 0x45454c, RED = 0x8a1a1a, GOLD = 0xd8a830;
  bx(g, 2.0, .45, 3.9, OAK, 0, .95, -.2);
  [-1.6, -.6, .4, 1.4].forEach(z => bx(g, 2.06, .5, .1, IRON, 0, .95, z)); // flejes
  // laterales altos de tablones con postes
  [-1, 1].forEach(s => {
    bx(g, .12, .7, 3.6, OAK2, s * .96, 1.5, -.3);
    [-1.9, -.9, .1, 1.1].forEach(z => bx(g, .16, 1.0, .16, OAK, s * .98, 1.55, z));
    // escudos redondos rojos con cruz dorada
    [-1.3, -.2].forEach(z => {
      cyl17(g, .36, .36, .08, RED, s * 1.05, 1.5, z, 0, Math.PI / 2, 12);
      bx(g, .1, .6, .1, GOLD, s * 1.1, 1.5, z); bx(g, .1, .1, .6, GOLD, s * 1.1, 1.5, z);
      cyl17(g, .09, .09, .12, IRON, s * 1.1, 1.5, z, 0, Math.PI / 2, 8);
    });
  });
  bx(g, 2.0, .7, .12, OAK2, 0, 1.5, -2.1);                                // trasera
  // cofre de botín
  bx(g, 1.0, .5, .6, OAK, 0, 1.43, -1.5); bx(g, 1.04, .08, .64, IRON, 0, 1.6, -1.5); bx(g, .14, .14, .06, GOLD, 0, 1.45, -1.18, .3);
  // estandartes con el dragón
  [-1, 1].forEach(s => {
    bx(g, .08, 2.2, .08, OAK, s * .85, 2.2, -2.0); bx(g, .12, .12, .12, GOLD, s * .85, 3.33, -2.0, .3);
    const f = bx(g, .04, .9, .6, RED, s * .85, 2.75, -1.68); f.userData.flag17 = 1;
    bx(g, .05, .3, .3, GOLD, s * .85 + s * .01, 2.8, -1.68, .2);
  });
  // antorchas delante
  [-1, 1].forEach(s => { bx(g, .08, .7, .08, OAK, s * .95, 2.0, 1.0); bx(g, .14, .18, .14, IRON, s * .95, 2.4, 1.0); bx(g, .12, .22, .12, 0xff8a20, s * .95, 2.58, 1.0, 1); bx(g, .06, .14, .06, 0xffe070, s * .95, 2.72, 1.0, 1); });
  // banco del cochero con piel
  bx(g, 1.4, .16, .7, OAK2, 0, 1.4, .8); bx(g, 1.3, .06, .6, 0x8a6a4a, 0, 1.5, .8); bx(g, 1.4, .5, .12, OAK2, 0, 1.65, .4);
  // ruedas gruesas de madera con llanta de hierro y pinchos
  [-1, 1].forEach(s => { wheel17(g, .75, .2, s * 1.12, .75, -1.2, IRON, OAK, IRON, 6, { inner: OAK, spike: 1 }); wheel17(g, .65, .2, s * 1.12, .65, 1.1, IRON, OAK, IRON, 6, { inner: OAK, spike: 1 }); });
}
/* arnés (8-12): el animal va atado al carruaje. Se mide su cuerpo y se le ponen pechera, cincha y sillín,
   varas a los lados, tirantes hasta el balancín del carruaje y riendas hasta el pescante */
const HARN17 = {
  unicornio: { leather: 0x6a3a1c, metal: 0xe8b830, shaft: 0xe8b830, chain: false, rein: [0, 1.62, .85] },
  nessie: { leather: 0x1f6f78, metal: 0xe8c860, shaft: 0xe8c860, chain: false, rein: [0, 1.75, .7] },
  dragon: { leather: 0x3a2414, metal: 0x45454c, shaft: 0x5a3a20, chain: true, rein: [0, 1.75, .8] },
};
function strap17(g, a, b, w, h, col, chain) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dy, dz);
  const o = grp(g, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  o.rotation.order = 'YXZ'; o.rotation.y = Math.atan2(dx, dz); o.rotation.x = -Math.atan2(dy, Math.hypot(dx, dz));
  if (!chain) bx(o, w, h, L, col, 0, 0, 0);
  else for (let t = -L / 2 + .08; t < L / 2; t += .16) { const l = bx(o, .05, .1, .15, col, 0, 0, t); l.rotation.z = Math.round(t / .16) % 2 ? Math.PI / 2 : 0; }
  return o;
}
function harness17(k) {
  const H = HARN17[k] || HARN17.unicornio, P = carBeast.userData.parts;
  const body = P && P.root && P.root.children[0]; if (!body) return;
  carMesh.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(carMesh.matrixWorld).invert();
  const bb = new THREE.Box3().setFromObject(body), lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = new THREE.Vector3(-1e9, -1e9, -1e9);
  for (let i = 0; i < 8; i++) { const v = new THREE.Vector3(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(inv); lo.min(v); hi.max(v); }
  const hw = (hi.x - lo.x) / 2 + .03, y0 = lo.y - .03, y1 = hi.y + .03, ym = (y0 + y1) / 2, len = hi.z - lo.z;
  const cz = hi.z - len * .18, gz = lo.z + len * .5;                     // pechera y cincha
  // pechera y cincha van con el animal (botan con él al galope): se pasan a coordenadas del animal
  const sc = carBeast.scale.x, bp = carBeast.position, onB = grp(carBeast);
  const L2B = (x, y, z) => [(x - bp.x) / sc, (y - bp.y) / sc, (z - bp.z) / sc];
  const ring = (z, d) => {
    const [x0, yA, zz] = L2B(0, y1 + .04, z), [, yB] = L2B(0, y0 - .04, z), W = (hw * 2 + .1) / sc, T = .07 / sc, Dd = d / sc;
    bx(onB, W, T, Dd, H.leather, x0, yA, zz); bx(onB, W, T, Dd, H.leather, x0, yB, zz);
    [-1, 1].forEach(s => { bx(onB, T, yA - yB + T, Dd, H.leather, s * (hw + .03) / sc, (yA + yB) / 2, zz); bx(onB, T * 1.4, T * 1.6, T * 1.6, H.metal, s * (hw + .06) / sc, (yA + yB) / 2, zz, .25); });
  };
  ring(cz, .16); ring(gz, .2);
  { const [x0, yA, zz] = L2B(0, y1 + .07, gz); bx(onB, (hw * 1.6) / sc, .06 / sc, .5 / sc, H.leather, x0, yA, zz); bx(onB, .14 / sc, .14 / sc, .14 / sc, H.metal, x0, yA + .08 / sc, zz, .3); }
  // balancín delante del carruaje, varas a los lados y tirantes de la pechera al balancín
  const FZ = 1.55, FY = .82;
  bx(carMesh, hw * 2 + .5, .1, .1, H.shaft, 0, FY, FZ);
  [-1, 1].forEach(s => {
    const sx = s * (hw + .14);
    strap17(carMesh, new THREE.Vector3(s * .55, FY, FZ - .25), new THREE.Vector3(sx, ym, gz - .3), .08, .08, H.shaft);   // vara hasta el costado
    strap17(carMesh, new THREE.Vector3(sx, ym, gz - .3), new THREE.Vector3(sx, ym, cz + .2), .08, .08, H.shaft);         // vara a lo largo del cuerpo
    bx(carMesh, .1, .22, .1, H.metal, sx, ym, gz, .2);                                                                    // anilla de la cincha
    strap17(carMesh, new THREE.Vector3(s * (hw + .06), ym - .05, cz), new THREE.Vector3(s * (hw + .25), FY, FZ + .05), .05, .1, H.chain ? H.metal : H.leather, H.chain);   // tirante
  });
  // riendas: de la cabeza al pescante
  const head = P.heads && P.heads[0];
  if (head) {
    const hp = carMesh.worldToLocal(head.getWorldPosition(new THREE.Vector3()));
    [-1, 1].forEach(s => strap17(carMesh, new THREE.Vector3(hp.x + s * .14, hp.y - .05, hp.z), new THREE.Vector3(s * .2, H.rein[1], H.rein[2]), .03, .03, H.leather));
  }
}
const CAR_BUILD = { unicornio: buildRoyal, nessie: buildTide, dragon: buildWar };
function applyCarKind() {
  if (!carMesh || !S) return;
  ensure17();
  const k = S.carKind;
  [...carMesh.children].forEach(o => { if (!(o.userData && o.userData.it)) carMesh.remove(o); });
  carWheels = [];
  const body = grp(carMesh); CAR_BUILD[k](body);
  const c = CARRO[k];
  carBeast = makePetMesh(c.beast()); carBeast.scale.setScalar(c.sc); carBeast.position.set(0, 0, c.bz); carBeast.userData.flying = false; carMesh.add(carBeast);
  try { harness17(k); } catch (e) { console.warn('arnés', e); }
  carBuiltKind = k;
}
const _setupCar17 = setupCar;
setupCar = function () { _setupCar17(); if (S && S.carOwned) { ensure17(); if (carBuiltKind !== S.carKind) applyCarKind(); } };
// cochero sentado delante, viendo a la criatura; las ruedas giran y los estandartes ondean
const _driveCar17 = driveCar;
driveCar = function (dt) {
  _driveCar17(dt);
  const gy = groundY(car.x, car.z);
  camera.position.set(car.x + Math.sin(car.yaw) * .85, gy + 2.3, car.z + Math.cos(car.yaw) * .85);
  carWheels.forEach(w => { w.rotation.x += car.speed * dt / w.userData.r; });
  if (carMesh) carMesh.traverse(o => { if (o.userData.flag17) o.rotation.y = Math.sin(T * 6 + o.position.x) * .25 * clamp(Math.abs(car.speed) / 5, .2, 1); });
  if (S.carKind === 'dragon' && Math.abs(car.speed) > 8 && Math.random() < dt * 1.5 && carBeast) burst(carBeast.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(Math.sin(car.yaw) * 2, 1.6, Math.cos(car.yaw) * 2)), [0xff8a30, 0xffd23a, 0xff4020], 10, { e: 1 });
};
// el carruaje de Nessie salpica y el del dragón retumba (además de los cascos de lore.js)
let carSnd17 = 0;
function carSounds17(dt) {
  if (!driving || Math.abs(car.speed) < .5) return;
  carSnd17 -= dt * Math.abs(car.speed);
  if (carSnd17 > 0) return; carSnd17 = 4;
  if (S.carKind === 'nessie') noiseBurst(.25, .02, rnd(900, 1400));
  else if (S.carKind === 'dragon') { beep(rnd(60, 80), .18, 'sine', .05); if (Math.random() < .2) SFX.creature('dragon', 'happy'); }
}

/* =========================================================
   3) NIÑOS JUGANDO EN LA PLAZA
   ========================================================= */
const KIDS = [], KID_BOX = { x1: -13.5, x2: 7.5, z1: 9.5, z2: 26 };
const KID_NAMES = [['Pipo', 'niño'], ['Lúa', 'niña'], ['Tomasín', 'niño'], ['Brisa', 'niña'], ['Nico', 'niño'], ['Mirta', 'niña']];
const KID_LINES = [
  '¡Estamos jugando a pilla-pilla! ¡No me pilles tú, que no vale!',
  '¿Tú eres el de los bichos? ¿Me dejas tocar un dragón? Uno pequeñito.',
  'Mi madre dice que no me acerque al valle. Pero yo un día iré.',
  '¡He visto a Nessie en el río! Bueno... creo. Era verde.',
  'Cuando sea mayor quiero ser veterinaria de criaturas, como tú.',
  'El unicornio de la plaza me ha chupado la mano. ¡Huele a fresa!',
  '¿Sabes que si pides un deseo en la fuente se cumple? Yo pedí un fénix.',
  'Pipo dice que en la cueva vive un fantasma. Pipo es un miedica.',
  '¡Tú la llevas! Es broma, es broma. ¿O no?',
  'Mi abuelo dice que antes no había bichos raros. Qué aburrido, ¿no?',
];
const KID_SNOW = ['¡Está nevando! ¡Guerra de bolas!', '¡Mira, mira, tengo la nariz helada!', 'Vamos a hacer un muñeco de nieve con cuerno de unicornio.'];
function spawnKids() {
  if (KIDS.length || !townDyn) return;
  KID_NAMES.forEach(([name, kind], i) => {
    const p = makePerson({ hasCloak: false, beard: false, hairStyle: kind === 'niña' ? pick([1, 3]) : pick([0, 2]) });
    p.scale.setScalar(.56); p.userData.head.scale.setScalar(1.28);
    const x = rnd(KID_BOX.x1, KID_BOX.x2), z = rnd(KID_BOX.z1, KID_BOX.z2);
    p.position.set(x, groundY(x, z), z); scene.add(p);
    const kid = { p, name, kind, it: i === 0, wait: 0, tgt: null, sp: rnd(2.6, 3.2), talk: 0, laugh: rnd(2, 6) };
    hitbox(p, 1.4, 2.4, 1.4, 0, 1.2, 0, { label: () => `Hablar con ${name}`, enabled: () => p.visible, action: () => talkKid(kid) });
    KIDS.push(kid);
  });
}
function talkKid(k) {
  faceTo(k.p, player.x, player.z); k.talk = 4;
  const snow = wxNow().k === 'nieve';
  say(`${k.name} · ${k.kind}`, pick(snow && Math.random() < .6 ? KID_SNOW : KID_LINES));
  beep(rnd(700, 900), .08, 'triangle', .03); beep(rnd(900, 1100), .1, 'triangle', .03, null, .1);
}
function kidsOut() {
  if (mode !== 'play' || !S || S.ended) return false;
  if (typeof terrorOn === 'function' && terrorOn()) return false;
  if (typeof stressTier === 'function' && stressTier() >= 3) return false;
  const w = wxNow().k; if (w === 'lluvia' || w === 'tormenta') return false;
  return S.hour >= 9.5 && S.hour < 19.5;
}
function kidTarget(k) { k.tgt = { x: rnd(KID_BOX.x1, KID_BOX.x2), z: rnd(KID_BOX.z1, KID_BOX.z2) }; }
function updKids(dt) {
  if (!KIDS.length) { if (mode === 'play' && townDyn) spawnKids(); return; }
  const out = kidsOut() || Q17.has('ninos17');
  for (const k of KIDS) if (k.p.visible !== out) { k.p.visible = out; if (out) { const x = rnd(KID_BOX.x1, KID_BOX.x2), z = rnd(KID_BOX.z1, KID_BOX.z2); k.p.position.set(x, 0, z); } }
  if (!out) return;
  const it = KIDS.find(k => k.it), snow = wxNow().k === 'nieve';
  for (const k of KIDS) {
    const P = k.p.position; let dx = 0, dz = 0, sp = 1.4;
    if (k.talk > 0) { k.talk -= dt; faceTo(k.p, player.x, player.z); animPerson(k.p, T, false, dt); continue; }
    if (k.wait > 0) { k.wait -= dt; animPerson(k.p, T, false, dt); continue; }
    if (k.it) {
      // la lleva: persigue al más cercano
      let best = null, bd = 1e9; for (const o of KIDS) if (o !== k) { const d = o.p.position.distanceTo(P); if (d < bd) { bd = d; best = o; } }
      if (best) {
        dx = best.p.position.x - P.x; dz = best.p.position.z - P.z; sp = k.sp;
        if (bd < .55) {   // ¡pillado!
          k.it = false; best.it = true; best.wait = 1.6; k.wait = .3;
          if (Math.hypot(player.x - P.x, player.z - P.z) < 25) { beep(rnd(1000, 1300), .09, 'triangle', .035); beep(rnd(1300, 1600), .12, 'triangle', .03, null, .1); }
          if (snow) burst(best.p.position.clone().add(new THREE.Vector3(0, .9, 0)), [0xffffff, 0xe8f4ff], 12, { e: .4 });
        }
      }
    } else if (it && it.p.position.distanceTo(P) < 4.5) {
      dx = P.x - it.p.position.x; dz = P.z - it.p.position.z; sp = k.sp * .95;   // huye
    } else {
      if (!k.tgt || Math.hypot(k.tgt.x - P.x, k.tgt.z - P.z) < .4) { kidTarget(k); if (Math.random() < .4) k.wait = rnd(.5, 2.5); }
      dx = k.tgt.x - P.x; dz = k.tgt.z - P.z;
    }
    const L = Math.hypot(dx, dz) || 1;
    const q = { x: P.x + dx / L * sp * dt, z: P.z + dz / L * sp * dt };
    collide(q, .25);
    q.x = clamp(q.x, KID_BOX.x1, KID_BOX.x2); q.z = clamp(q.z, KID_BOX.z1, KID_BOX.z2);
    // al jugador no lo atraviesan: le esquivan
    const px = q.x - player.x, pz = q.z - player.z, pd = Math.hypot(px, pz);
    if (pd < .75 && !driving) { q.x = player.x + px / (pd || 1) * .75; q.z = player.z + pz / (pd || 1) * .75; }
    const moved = Math.hypot(q.x - P.x, q.z - P.z) > .001;
    if (moved) k.p.rotation.y = Math.atan2(q.x - P.x, q.z - P.z);
    P.set(q.x, groundY(q.x, q.z), q.z);
    animPerson(k.p, T, moved, dt * (sp > 2 ? 1.5 : 1));
    // risas de vez en cuando
    k.laugh -= dt;
    if (k.laugh <= 0) { k.laugh = rnd(4, 10); if (Math.hypot(player.x - P.x, player.z - P.z) < 18 && MASTER_VOL > 0) [0, .09, .18].forEach(d => beep(rnd(900, 1250), .07, 'triangle', .02, null, d)); }
  }
}

/* =========================================================
   4) TIEMPO: un tiempo distinto cada día
   ========================================================= */
const WX = {
  despejado: { i: '☀️', n: 'Despejado', w: 4, t: { cloud: 0, rain: 0, snow: 0, fog: 0, storm: 0 } },
  nublado: { i: '☁️', n: 'Nublado', w: 2.2, t: { cloud: .6, rain: 0, snow: 0, fog: .15, storm: 0 } },
  lluvia: { i: '🌧️', n: 'Lluvia', w: 2, t: { cloud: .85, rain: 1, snow: 0, fog: .35, storm: 0 } },
  tormenta: { i: '⛈️', n: 'Tormenta', w: 1, t: { cloud: 1, rain: 1.5, snow: 0, fog: .45, storm: 1 } },
  nieve: { i: '❄️', n: 'Nieve', w: 1.1, t: { cloud: .7, rain: 0, snow: 1, fog: .5, storm: 0 } },
  niebla: { i: '🌫️', n: 'Niebla', w: 1, t: { cloud: .45, rain: 0, snow: 0, fog: 1, storm: 0 } },
};
const WX_AVISO = {
  nublado: '☁️ Hoy amanece nublado. Ni frío ni calor: día de trabajo.',
  lluvia: '🌧️ Hoy llueve sobre el pueblo. Los niños se quedan en casa.',
  tormenta: '⛈️ ¡Tormenta! Truenos sobre la montaña. Hasta los dragones se esconden.',
  nieve: '❄️ ¡Está nevando! Los niños han salido a jugar a la plaza.',
  niebla: '🌫️ Niebla espesa. Desde el pueblo no se ve ni el valle.',
};
const wx = { cloud: 0, rain: 0, snow: 0, fog: 0, storm: 0, flash: 0, nextBolt: 6, init: false };
function rollWx(day) {
  if (Q17.has('tiempo') && WX[Q17.get('tiempo')]) return Q17.get('tiempo');
  if (day <= 1) return 'despejado';
  const ks = Object.keys(WX), tot = ks.reduce((a, k) => a + WX[k].w, 0);
  let r = Math.random() * tot; for (const k of ks) { r -= WX[k].w; if (r <= 0) return k; } return 'despejado';
}
function wxNow() { return S && S.wx && WX[S.wx.k] ? S.wx : { k: 'despejado' }; }
function checkWxDay() {
  if (!S || mode !== 'play') return;
  if (Q17.has('tiempo') && WX[Q17.get('tiempo')] && S.wx && S.wx.day === S.day && S.wx.k !== Q17.get('tiempo')) S.wx = { day: S.day, k: Q17.get('tiempo') };
  if (!S.wx || S.wx.day !== S.day) {
    const fresh = !!S.wx;
    S.wx = { day: S.day, k: rollWx(S.day) };
    if (fresh) wxDayEffects(S.wx.k);
  }
  if (!wx.init) { wx.init = true; Object.assign(wx, WX[S.wx.k].t); }   // al cargar, ya con el tiempo del día
}
// ¿está la cámara a cubierto?
function wxIndoor() {
  if (inHouse != null) return true;
  const c = camera.position;
  if (c.z < -200) return true;
  if (Math.hypot(c.x, c.z - 202) < CAVE.R) return true;
  const z2 = GRID.zf + .4, z1 = GRID.zf - GRID.size * GRID.rows - .4, x1 = GRID.x0 - .4, x2 = GRID.x0 + GRID.size * GRID.cols + .4;
  return c.x > x1 && c.x < x2 && c.z > z1 && c.z < z2 && c.y < 9;
}
// lluvia (líneas) y nieve (puntos) alrededor de la cámara
const RAIN_N = 1800, SNOW_N = 1400, WB = 26, WH = 22;
let rainObj = null, snowObj = null;
function buildWxFx() {
  const rp = new Float32Array(RAIN_N * 6);
  for (let i = 0; i < RAIN_N; i++) { const x = rnd(-WB, WB), y = rnd(-4, WH), z = rnd(-WB, WB); rp.set([x, y, z, x, y - .7, z], i * 6); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  rainObj = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xb8c8dc, transparent: true, opacity: 0, depthWrite: false }));
  rainObj.frustumCulled = false; scene.add(rainObj);
  const sp = new Float32Array(SNOW_N * 3), ph = new Float32Array(SNOW_N);
  for (let i = 0; i < SNOW_N; i++) { sp.set([rnd(-WB, WB), rnd(-4, WH), rnd(-WB, WB)], i * 3); ph[i] = rnd(0, 6.28); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  snowObj = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .13, transparent: true, opacity: 0, depthWrite: false }));
  snowObj.userData.ph = ph; snowObj.frustumCulled = false; scene.add(snowObj);
}
function wrapW(v, c) { const d = v - c; return d > WB ? v - WB * 2 : d < -WB ? v + WB * 2 : v; }
function updPrecip(dt, indoor) {
  if (!rainObj) buildWxFx();
  const c = camera.position, wind = .25 + wx.storm * 1.2;
  const rOn = !indoor && wx.rain > .02, sOn = !indoor && wx.snow > .02;
  rainObj.visible = rOn; snowObj.visible = sOn;
  if (rOn) {
    const a = rainObj.geometry.attributes.position, p = a.array, n = Math.floor(RAIN_N * clamp(wx.rain / 1.5, 0, 1));
    rainObj.geometry.setDrawRange(0, n * 2);
    rainObj.material.opacity = .35 + .25 * clamp(wx.rain, 0, 1);
    const vy = 19 * dt, vx = wind * 6 * dt;
    for (let i = 0; i < n; i++) {
      const o = i * 6; let x = p[o] + vx, y = p[o + 1] - vy, z = p[o + 2];
      x = wrapW(x, c.x); z = wrapW(z, c.z);
      if (y < c.y - 4 || y > c.y + WH + 2) y = c.y + rnd(WH * .5, WH);
      p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = x - wind * .25; p[o + 4] = y - .75; p[o + 5] = z;
    }
    a.needsUpdate = true;
  }
  if (sOn) {
    const a = snowObj.geometry.attributes.position, p = a.array, ph = snowObj.userData.ph, n = Math.floor(SNOW_N * clamp(wx.snow, 0, 1));
    snowObj.geometry.setDrawRange(0, n); snowObj.material.opacity = .9 * clamp(wx.snow, 0, 1);
    for (let i = 0; i < n; i++) {
      const o = i * 3; ph[i] += dt * 1.3;
      let x = p[o] + Math.sin(ph[i]) * .6 * dt + .3 * dt, y = p[o + 1] - 1.25 * dt, z = p[o + 2] + Math.cos(ph[i] * .8) * .5 * dt;
      x = wrapW(x, c.x); z = wrapW(z, c.z);
      if (y < c.y - 4 || y > c.y + WH + 2) y = c.y + rnd(WH * .4, WH);
      p[o] = x; p[o + 1] = y; p[o + 2] = z;
    }
    a.needsUpdate = true;
  }
}
// rayos: destello en el cielo y trueno con retraso
function thunder(k) {
  if (!AC || MASTER_VOL <= 0) return;
  noiseBurst(2.6, .16 * k, 70); noiseBurst(1.6, .1 * k, 130, .15); noiseBurst(.5, .08 * k, 900); beep(36, 2, 'sine', .07 * k, 28, .2);
}
function updStorm(dt, indoor) {
  if (wx.storm < .3 || S.hour < 0) { wx.flash = Math.max(0, wx.flash - dt * 4); return; }
  wx.nextBolt -= dt;
  if (wx.nextBolt <= 0) {
    wx.nextBolt = rnd(7, 20);
    wx.flash = 1; const dist = rnd(.2, 2.2);
    setTimeout(() => thunder(indoor ? .5 : clamp(1.3 - dist * .35, .4, 1)), dist * 1000);
    setTimeout(() => { wx.flash = .8; }, 140);   // doble destello
  }
  wx.flash = Math.max(0, wx.flash - dt * 4);
}
// sonido de la lluvia y del viento (amortiguado dentro)
let wxSnd = null;
function updWxSound(indoor) {
  if (!AC || AC.state !== 'running') return;
  if (!wxSnd) {
    const mk = (secs, smooth, type, f) => { const s = noiseLoop(secs, smooth), fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = f; const g = AC.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(AC.destination); s.start(); return { g, fl }; };
    wxSnd = { rain: mk(2, .15, 'highpass', 1400), wind: mk(3, .996, 'lowpass', 500) };
  }
  const on = mode === 'play' && camera.position.z > -200;
  const rv = on ? clamp(wx.rain, 0, 1.5) * .022 * MASTER_VOL * (indoor ? .35 : 1) : 0;
  const wv = on ? (wx.storm * .6 + wx.snow * .35 + wx.fog * .1) * .05 * MASTER_VOL * (indoor ? .3 : 1) : 0;
  wxSnd.rain.g.gain.setTargetAtTime(rv, AC.currentTime, .4);
  wxSnd.rain.fl.frequency.setTargetAtTime(indoor ? 500 : 1400, AC.currentTime, .3);
  wxSnd.wind.g.gain.setTargetAtTime(wv, AC.currentTime, .6);
}
// cielo, luz y niebla (se aplica después del cielo normal de cada fotograma)
const WX_GREY = new THREE.Color(0x7c8590), WX_NIGHT = new THREE.Color(0x0c0e14), WX_FOG = new THREE.Color(0xb9c0c6), _wc = new THREE.Color();
function applyWxSky() {
  if (S && S.ended) return;                         // el cielo de ceniza manda
  const day = clamp(sun.intensity / .95, 0, 1);
  const grey = _wc.copy(WX_NIGHT).lerp(WX_GREY, day);
  const k = clamp(wx.cloud * .75 + wx.fog * .3, 0, .9);
  if (inHouse == null) {
    scene.background.lerp(grey, k);
    if (wx.fog > .01) scene.background.lerp(_wc.copy(WX_NIGHT).lerp(WX_FOG, day), wx.fog * .5);
  }
  scene.fog.color.copy(scene.background);
  scene.fog.near = lerp(140, 1, clamp(wx.fog + wx.rain * .05, 0, 1));
  scene.fog.far = lerp(650, 50, clamp(wx.fog + wx.rain * .25 + wx.snow * .2, 0, 1));
  sun.intensity *= 1 - wx.cloud * .7;
  hemi.intensity *= 1 - wx.cloud * .18;
  if (wx.snow > .01) hemi.groundColor.lerp(_wc.setHex(0xd8e2ee), wx.snow * .5);
  sky.clouds.forEach(c => c.children.forEach(m => { if (m.material && m.material.color) { m.material.color.setHex(0xffffff).lerp(_wc.setHex(0x5a6068), wx.cloud * .8); m.material.emissive.setHex(0x888888).lerp(_wc.setHex(0x222226), wx.cloud); } }));
  if (wx.flash > 0 && inHouse == null) {
    scene.background.lerp(_wc.setHex(0xe8eeff), wx.flash * .8); hemi.intensity += wx.flash * 1.4;
  } else if (wx.flash > 0) hemi.intensity += wx.flash * .3;
  if (sky.sun) sky.sun.visible = wx.cloud < .7;
  if (typeof updSkyDome === 'function') updSkyDome();
}
// icono en el HUD junto a la hora
let wxHud = null;
function updWxHud() {
  if (!wxHud) { const c = $('#hClock'); if (!c) return; wxHud = document.createElement('span'); wxHud.id = 'hWx'; c.after(wxHud); }
  const w = WX[wxNow().k]; const txt = ` · ${w.i} ${w.n}`; if (wxHud.textContent !== txt) wxHud.textContent = txt;
}
function updWeather(dt) {
  if (!S) return;
  checkWxDay();
  const tg = WX[wxNow().k].t, f = clamp(dt * .25, 0, 1);
  for (const key of ['cloud', 'rain', 'snow', 'fog', 'storm']) wx[key] = lerp(wx[key], mode === 'play' ? tg[key] : 0, f);
  const indoor = mode === 'play' && wxIndoor();
  updStorm(dt, indoor);
  updPrecip(dt, indoor || mode !== 'play');
  updWxSound(indoor);
  applyWxSky();
  updWxHud();
}

/* =========================================================
   enganche y depuración
   ========================================================= */
// si algo de lo nuevo falla, se avisa una vez por consola y el juego sigue
const SAFE_ERR = {};
function safe17(k, f) { try { return f(); } catch (e) { if (!SAFE_ERR[k]) { SAFE_ERR[k] = 1; console.error('[' + k + ']', e); } } }
const _step17 = step;
step = function (dt) {
  if (S) safe17('carro', ensure17);
  _step17(dt);
  safe17('tiempo', () => updWeather(dt));
  if (mode === 'play') { safe17('niños', () => updKids(dt)); safe17('carruaje', () => carSounds17(dt)); }
};
(function () {
  const k = Q17.get('carro17');
  if (k && CARRO[k]) setTimeout(() => { ensure17(); if (!S.carKinds.includes(k)) S.carKinds.push(k); S.carOwned = true; S.carKind = k; S.car = { ...CAR_PARK }; setupCar(); applyCarKind(); syncCar();
    if (Q17.has('conduce17')) { teleport(car.x + 2, car.z, 0); enterCar(); keys.KeyW = true; for (let i = 0; i < 30; i++) step(1 / 20); keys.KeyW = false; for (let i = 0; i < 10; i++) step(1 / 20); }
  }, 1300);
  if (Q17.has('establo17')) setTimeout(() => openStable(), 1800);
  if (Q17.has('estado17')) setInterval(() => { try { step(1 / 20); } catch (e) { console.log('ERRSTEP ' + String(e.stack).slice(0, 400)); } }, 700);
  if (Q17.has('estado17')) setInterval(() => console.log('ESTADO mode=' + mode + ' ui=' + ui + ' hour=' + (S && S.hour.toFixed(2)) + ' money=' + (S && S.money) + ' paused=' + (typeof clockPaused === 'function' && clockPaused())), 1500);
  if (Q17.has('wxdbg')) setTimeout(() => console.log('WX ' + JSON.stringify(wx) + ' fog ' + scene.fog.near.toFixed(1) + '/' + scene.fog.far.toFixed(1) + ' S.wx ' + JSON.stringify(S.wx) + ' kids ' + KIDS.filter(k => k.p.visible).length), 4000);
})();

/* =========================================================
   5) (7-12, 3.ª tanda) la nieve cuaja y el tiempo afecta al juego
   ========================================================= */
// --- efectos de juego por tiempo ---
// anula: parte de las citas del día que se anulan · pago: multiplicador de lo que cobras · pie/carro: velocidad
// estres: inquietud del pueblo al empezar el día
const WX_FX = {
  despejado: { anula: 0, pago: 1, pie: 1, carro: 1, estres: -2, txt: 'Día radiante: el pueblo está de buen humor (−2 de inquietud).' },
  nublado: { anula: 0, pago: 1, pie: 1, carro: 1, estres: 0, txt: 'Día normal, sin efectos.' },
  lluvia: { anula: .2, pago: 1.15, pie: .93, carro: .9, estres: 0, txt: 'Se anulan ~20 % de las citas, pero los que vienen pagan un 15 % más. Barro: vas un poco más lento.' },
  tormenta: { anula: .4, pago: 1.3, pie: .88, carro: .8, estres: 4, txt: 'Se anulan ~40 % de las citas; los que vienen son urgencias y pagan un 30 % más. El pueblo se inquieta (+4) y el barro frena el carruaje.' },
  nieve: { anula: .3, pago: 1.1, pie: 1, carro: 1, estres: -3, txt: 'Se anulan ~30 % de las citas y pagan un 10 % más. Los niños juegan en la nieve (−3 de inquietud). Con la nieve cuajada se anda y se conduce más lento.' },
  niebla: { anula: .1, pago: 1, pie: 1, carro: .9, estres: 1, txt: 'Se anulan ~10 % de las citas. No se ve nada: cuidado con el carruaje.' },
};
function wxFx() { return WX_FX[wxNow().k] || WX_FX.nublado; }
function wxDayEffects(k) {
  const f = WX_FX[k]; if (!f) return;
  let gone = 0;
  if (f.anula > 0 && Array.isArray(S.appts)) {
    const keep = [];
    for (const a of S.appts) { if (a.state === 'pendiente' && Math.random() < f.anula) gone++; else keep.push(a); }
    S.appts = keep;
  }
  if (f.estres && typeof addStress === 'function') addStress(f.estres);
  if (Q17.has('wxdbg')) console.log('WXDIA ' + k + ' anuladas ' + gone + ' quedan ' + S.appts.length + ' inquietud ' + S.stress);
  setTimeout(() => toast(`${WX_AVISO[k] || '☀️ Hoy hace un día despejado.'}<br><small>${f.txt}${gone ? ` Hoy: ${gone} cita${gone > 1 ? 's' : ''} anulada${gone > 1 ? 's' : ''}.` : ''}</small>`), 1800);
}
// más lento con barro o nieve cuajada
function wxWalkK() { const f = wxFx(); return f.pie * (1 - .2 * (S && S.snowCover || 0)); }
function wxCarK() { const f = wxFx(); return f.carro * (1 - .3 * (S && S.snowCover || 0)); }
const _movePlayer17 = movePlayer;
movePlayer = function (dt) { return _movePlayer17(mode === 'play' && S && !driving && camera.position.z > -200 ? dt * wxWalkK() : dt); };
const _driveCar17b = driveCar;
driveCar = function (dt) {
  const k = wxCarK();
  _driveCar17b(dt);
  if (k < 1) car.speed = Math.min(car.speed, (keys.ShiftLeft || keys.ShiftRight ? 15 : 10) * k);
};
// los pagos por curar suben con mal tiempo
const _cure17 = cure;
cure = function (p, R, isSurgery, byStaff) {
  const before = S.today.earned, m = wxFx().pago;
  const r = _cure17(p, R, isSurgery, byStaff);
  const got = S.today.earned - before;
  if (m > 1 && got > 0) {
    const extra = Math.round(got * (m - 1));
    S.money += extra; S.today.earned += extra;
    if (p && p.mesh) floatText(p.mesh.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(-.5, 1.3, 0)), `+${extra} 💰 ${WX[wxNow().k].i}`, '#a8d8ff', 2.4);
  }
  return r;
};

// --- la nieve cuaja: el suelo, los tejados y lo de fuera se van poniendo blancos ---
const SNOWU = { value: 0 };
function snowShader(sh) {
  sh.uniforms.snowAmt = SNOWU;
  sh.vertexShader = 'varying vec3 vSnowW;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vSnowW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = 'uniform float snowAmt;\nvarying vec3 vSnowW;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  {
    vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    float upF = dot(normal, upV);
    float sm = smoothstep(0.42, 0.78, upF) * snowAmt;
    sm *= 0.82 + 0.18 * fract(sin(dot(floor(vSnowW.xz * 1.5), vec2(12.9898, 78.233))) * 43758.5453);
    if (vSnowW.z < -200.0) sm = 0.0;                                       // interiores de las casas
    if (length(vSnowW.xz - vec2(0.0, 202.0)) < 16.5) sm = 0.0;            // dentro de la cueva
    vec3 dc = diffuseColor.rgb;
    if (dc.b > dc.r + 0.2 && dc.b > dc.g) sm = 0.0;                       // agua
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 1.0), clamp(sm, 0.0, 1.0));
  }`);
}
const snowMats = new Map();
function snowMat(m) {
  if (Array.isArray(m)) return m.map(snowMat);
  if (!m || !(m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return m;
  if (m.userData.snow17) return m;
  if (!snowMats.has(m)) {
    const c = m.clone(); c.userData.snow17 = 1;
    c.onBeforeCompile = snowShader; c.customProgramCacheKey = () => 'snow17';
    snowMats.set(m, c);
  }
  return snowMats.get(m);
}
// lo que se funde con mergeGroup (pueblo, valle, bosque...) se marca para la nieve; la clínica y el sótano no
const _mergeGroup17 = mergeGroup;
mergeGroup = function (src) { const out = _mergeGroup17(src); out.userData.merged17 = 1; return out; };
let snowDone = false;
function snowifyWorld() {
  if (snowDone || !terrainMesh) return;
  snowDone = true;
  const skip = new Set([clinicSt, labSt].filter(Boolean));
  terrainMesh.material = snowMat(terrainMesh.material);
  scene.traverse(o => {
    if (!o.userData || !o.userData.merged17) return;
    for (let p = o; p; p = p.parent) if (skip.has(p)) return;
    o.traverse(m => { if (m.isMesh) m.material = snowMat(m.material); });
  });
  // tejados de las casas y del establo (están en townDyn, sin fundir)
  if (stableG) stableG.traverse(m => { if (m.isMesh && m.position.y > 3.3) m.material = snowMat(m.material); });
}
// cuaja mientras nieva y se funde poco a poco (antes con sol, lluvia o tormenta)
let lastHour17 = null;
function updSnowCover() {
  if (!S) return;
  if (S.snowCover == null) S.snowCover = 0;
  if (mode === 'play') {
    let dh = lastHour17 == null ? 0 : S.hour - lastHour17;
    if (dh < 0 || dh > 3) dh = 0;                           // cambio de día o salto de hora
    lastHour17 = S.hour;
    const k = wxNow().k;
    if (wx.snow > .3) S.snowCover = clamp(S.snowCover + dh / 2.5 * wx.snow, 0, 1);   // en ~2,5 h cuaja del todo
    else {
      const melt = k === 'despejado' ? 1 / 7 : k === 'lluvia' || k === 'tormenta' ? 1 / 3.5 : k === 'nieve' ? 0 : 1 / 14;
      S.snowCover = clamp(S.snowCover - dh * melt, 0, 1);
    }
  }
  if (S.snowCover > .001) snowifyWorld();
  SNOWU.value = S.snowCover * (S.ended ? .4 : 1);
}
// al dormir, lo que nevó de noche sigue ahí por la mañana (se funde según el tiempo del día nuevo)
const _step17b = step;
step = function (dt) { _step17b(dt); safe17('nieve', updSnowCover); };
// el icono del HUD explica los efectos al pasar el ratón
const _updWxHud17 = updWxHud;
updWxHud = function () { _updWxHud17(); if (wxHud) { const t = WX_FX[wxNow().k].txt + (S && S.snowCover > .05 ? ` · Nieve cuajada: ${Math.round(S.snowCover * 100)} %` : ''); if (wxHud.title !== t) wxHud.title = t; } };
(function () {
  if (Q17.has('diawx17')) setTimeout(() => { S.wx.day = -1; }, 1300);   // fuerza un día nuevo de tiempo (con ?tiempo=k)
  if (Q17.has('nieve17')) setTimeout(() => { S.snowCover = clamp(+Q17.get('nieve17') || 1, 0, 1); }, 1200);
})();
