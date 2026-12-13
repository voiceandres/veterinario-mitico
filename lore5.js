/* lore5.js · Fase C3: catálogo de combinaciones en el libro.
   Todas las mezclas posibles de dos especies aparecen como sombras negras
   y se desvelan al crearlas en la Sala perturbante o en el criadero. */

/* ---------------- catálogo: datos ---------------- */
// Cada combinación es ordenada: A aporta el cuerpo y B la cabeza (Dragón×Grifo ≠ Grifo×Dragón).
const CATALOGO = [];
for (const a of SP_IDS) for (const b of SP_IDS) if (a !== b) CATALOGO.push(a + '>' + b);
const CAT_HITOS = [...new Set([5, 10, 20, 30, 40, 50].filter(n => n < CATALOGO.length).concat(CATALOGO.length))];

function comboName(a, b) {
  const A = ESPECIES[a].n, B = ESPECIES[b].n;
  return A.slice(0, Math.ceil(A.length / 2)) + B.slice(Math.floor(B.length / 2)).toLowerCase();
}
function comboShape(a, b) {
  const A = ESPECIES[a].f, B = ESPECIES[b].f;
  return { kind: 'hibrida', sp: a, f: { body: A.body, head: B.head !== 'none' ? B.head : A.head, ex: [...new Set([...A.ex, ...B.ex])] }, color: mix(ESPECIES[a].base, ESPECIES[b].base, .5) };
}
function ensureCatalog() {
  S.combos = S.combos || {};
  // Recupera las criaturas híbridas que ya tenías antes de existir el catálogo.
  for (const c of S.creations) if (c.species && c.species[0] !== c.species[1]) {
    const k = c.species[0] + '>' + c.species[1];
    if (!S.combos[k]) S.combos[k] = { d: S.day || 1, color: c.color, f: c.f };
  }
}
function catCount() { ensureCatalog(); return CATALOGO.filter(k => S.combos[k]).length; }

function registerCombo(c) {
  if (!c || !c.species || c.species[0] === c.species[1]) return;
  ensureCatalog();
  const k = c.species[0] + '>' + c.species[1];
  if (S.combos[k]) return;
  S.combos[k] = { d: S.day || 1, color: c.color, f: c.f };
  const n = catCount();
  later(() => {
    toast(`📖 ¡Nueva entrada en el catálogo: ${comboName(c.species[0], c.species[1])}! (${n}/${CATALOGO.length})`, 'good');
    if (CAT_HITOS.includes(n)) {
      const full = n === CATALOGO.length, g = full ? 10 : 3;
      S.pop = clamp(S.pop + g, 0, 100);
      later(() => toast(full ? `🏆 ¡Catálogo completo! Nadie había llegado tan lejos. +${g} ⭐` : `📜 ${n} combinaciones descubiertas. Se habla de ti en el gremio. +${g} ⭐`, 'good'), 2500);
    }
  }, 1800);
}

/* ---------------- catálogo: enganche al nacer ---------------- */
const _hatchC3 = hatch;
hatch = function (slot, auto) {
  const n0 = S.creations.length;
  _hatchC3(slot, auto);
  if (S.creations.length > n0) registerCombo(S.creations[S.creations.length - 1]);
};

/* ---------------- catálogo: pestaña del libro ---------------- */
function silhouette(src) { return `<span style="float:left;margin-right:8px;width:84px;height:84px;background:#e4d3ad;border-radius:3px"><img src="${src}" style="filter:brightness(0);opacity:.8;background:none;margin:0"></span>`; }
function catalogBody() {
  ensureCatalog();
  const got = catCount(), next = CAT_HITOS.find(h => h > got);
  let html = `<p>Combinaciones descubiertas: <b>${got}/${CATALOGO.length}</b>${next ? ` · próxima recompensa a las ${next}` : ' · ¡completo!'}. El primer ingrediente pone el cuerpo; el segundo, la cabeza.</p><div class="bgrid">`;
  for (const k of CATALOGO) {
    const [a, b] = k.split('>'), e = S.combos[k], shape = comboShape(a, b);
    if (e) {
      const c = { sp: a, f: e.f || shape.f, color: e.color ?? shape.color };
      html += `<div class="bent"><img src="${thumb(c, 'cat' + k + '|' + c.color)}"><h4>${comboName(a, b)}</h4><div>${ESPECIES[a].n} × ${ESPECIES[b].n}</div><small>Descubierta el día ${e.d}.</small></div>`;
    } else {
      const known = (S.seen[a] && Object.keys(S.seen[a]).length) || ESPECIES[a].pop <= S.pop;
      html += `<div class="bent">${silhouette(thumb(shape, 'catS' + k))}<h4>???</h4><div>${known ? `Cuerpo de ${ESPECIES[a].n} y algo más…` : 'Una forma que aún no reconoces.'}</div></div>`;
    }
  }
  return html + '</div>';
}

const _openBookC3 = openBook;
openBook = function () {
  ensureCatalog();
  const label = `Catálogo (${catCount()}/${CATALOGO.length})`;
  if (bookTab === 'cat') {
    ensureLore();
    const tabs = [['best', 'Bestiario'], ['mal', 'Dolencias'], ['hist', 'Historial'], ['crea', `Creaciones (${S.creations.length})`], ['cat', label], ['pistas', `Pistas (${S.clues.length})`]];
    openModal(`<h2>📖 Libro de criaturas</h2><div class="tabs">${tabs.map(([k, n]) => `<button data-t="${k}" class="${bookTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${catalogBody()}`, { cls: 'book' });
    $('#mbox').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { bookTab = b.dataset.t; SFX.click(); openBook(); });
    return;
  }
  _openBookC3();
  const tabs = $('#mbox .tabs');
  if (tabs && !tabs.querySelector('[data-t="cat"]')) {
    const b = document.createElement('button'); b.dataset.t = 'cat'; b.textContent = label;
    b.onclick = () => { bookTab = 'cat'; SFX.click(); openBook(); };
    const pist = tabs.querySelector('[data-t="pistas"]');
    pist ? tabs.insertBefore(b, pist) : tabs.appendChild(b);
  }
};

/* ---------------- depuración: ?sim=N&catalogo[=N] ---------------- */
const _debugHooksC3 = debugHooks;
debugHooks = function () {
  _debugHooksC3();
  const q = new URLSearchParams(location.search); if (!q.has('sim') || !q.has('catalogo')) return;
  ensureCatalog();
  const n = +q.get('catalogo') || 0;
  CATALOGO.slice(0, n).forEach(k => { const [a, b] = k.split('>'), s = comboShape(a, b); S.combos[k] = { d: 1, color: s.color, f: s.f }; });
  bookTab = 'cat'; openBook();
};

/* =====================================================================
   Fase C2: jaulas y corral.
   Las criaturas creadas viven en jaulas (ya no en pilares) y la cría se
   hace en el corral, con su propio nido: no usa el fusionador ni las incubadoras.
   ===================================================================== */

/* ---------------- C2: sótano rehecho ---------------- */
const CAGE_N = 8, NEST = 'nido';
function nestEgg() { return S.eggs.find(e => e.slot === NEST); }
function penParents() { const e = nestEgg(); return e && e.par ? e.par : []; }
function caged() { return S.creations.slice(-CAGE_N).reverse(); }

buildLabInterior = function (st, dyn, L, R) {
  const c = R.c;
  R.tubes = []; R.incs = []; R.peds = []; R.pen = null; R.cages5 = []; R.pen5 = null;
  // fusionador de ADN (pared del fondo, a la izquierda)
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
  // incubadoras (solo para la fusión)
  const ipos = [[1.5, -2.7], [2.6, -2.7], [1.5, -1.6], [2.6, -1.6]];
  for (let k = 0; k < Math.min(1 + S.up.incubadoras, ipos.length); k++) {   // 12-12: tope por si la partida trae más niveles de la cuenta
    const ix = c.x + ipos[k][0], iz = c.z + ipos[k][1];
    bx(st, .85, .55, .85, 0x5a4a3a, ix, .27, iz); bx(st, .75, .06, .75, 0xd0a060, ix, .57, iz);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.38, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xffe0b0, transparent: true, opacity: .3 })); dome.position.set(ix, .6, iz); dyn.add(dome);
    const egg = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), new THREE.MeshLambertMaterial({ color: 0xffffff })); egg.scale.y = 1.3; egg.position.set(ix, .8, iz); egg.visible = false; egg.castShadow = true; dyn.add(egg);
    R.incs.push({ egg, pos: new THREE.Vector3(ix, .9, iz) });
    hitbox(dyn, .85, 1.1, .85, ix, .55, iz, { label: () => incubatorLabel(k), action: () => incubatorAction(k) });
  }
  colBox(L, c.x + 2.05, c.z - 2.15, 2, 2);
  const il = new THREE.PointLight(0xffa040, .6, 3); il.position.set(c.x + 2.05, 1.5, c.z - 2.1); dyn.add(il);

  // jaulas: estantería contra la pared este, 4 de ancho y 2 de alto, mirando al oeste
  const rx = c.x + 3.45, cw = 1.0, ch = .95, iron = 0x5a5f66, bar = 0x8a9096;
  for (let k = 0; k < CAGE_N; k++) {
    const col = k % 4, row = (k / 4) | 0, cz = c.z - .45 + col * cw, y = .12 + row * (ch + .1);
    bx(st, .9, .05, cw - .06, tmat('straw', 1), rx, y + .03, cz);
    bx(st, .9, .05, cw, iron, rx, y, cz); bx(st, .9, .05, cw, iron, rx, y + ch, cz);
    bx(st, .05, ch, cw, iron, rx + .45, y + ch / 2, cz);
    bx(st, .9, ch, .05, iron, rx, y + ch / 2, cz - cw / 2); bx(st, .9, ch, .05, iron, rx, y + ch / 2, cz + cw / 2);
    for (let b = 1; b < 6; b++) bx(st, .03, ch - .05, .03, bar, rx - .45, y + ch / 2, cz - cw / 2 + b * cw / 6);
    bx(st, .2, .03, .02, 0xd8c8a0, rx - .47, y + ch - .1, cz); // plaquita con el nombre
    const g = grp(dyn, rx - .05, y + .06, cz);
    R.cages5.push({ g, mesh: null, id: null, k });
    hitbox(dyn, .95, ch, cw, rx, y + ch / 2, cz, {
      label: () => { const cr = caged()[k]; if (!cr) return 'Jaula vacía'; return penParents().includes(cr.id) ? `Jaula de ${cr.pet} · ahora está en el corral` : `${cr.pet} · ${cr.name}`; },
      action: () => { const cr = caged()[k]; if (cr) creatureInfo(cr); else toast('Jaula vacía. Crea criaturas en el fusionador o crialas en el corral.'); },
    });
  }
  colBox(L, rx, c.z - .45 + 1.5 * cw, 1, 4 * cw + .1);
  signMesh(st, 'JAULAS', 1.1, .26, c.x + 3.86, 2.45, c.z + 1.05, -Math.PI / 2, { size: 40, w: 256, h: 60, bg: '#2a2018', fg: '#f4ecd8' });

  // corral: lado oeste, con heno, valla, nido y portillo
  const px = c.x - 2.55, pz = c.z + 1.4, pw = 2.6, pd = 3.4;
  bx(st, pw, .03, pd, tmat('straw', 1), px, .02, pz);
  const post = (x, z) => bx(st, .1, .75, .1, 0x7a4e2c, x, .37, z);
  for (let i = 0; i <= 5; i++) { post(px - pw / 2 + i * pw / 5, pz - pd / 2); post(px - pw / 2 + i * pw / 5, pz + pd / 2); }
  for (let i = 1; i < 7; i++) { post(px - pw / 2, pz - pd / 2 + i * pd / 7); if (i < 3 || i > 4) post(px + pw / 2, pz - pd / 2 + i * pd / 7); }
  [.3, .6].forEach(h => {
    bx(st, pw, .07, .05, 0xa87a4a, px, h, pz - pd / 2); bx(st, pw, .07, .05, 0xa87a4a, px, h, pz + pd / 2);
    bx(st, .05, .07, pd, 0xa87a4a, px - pw / 2, h, pz);
    bx(st, .05, .07, pd * 2 / 7 + .1, 0xa87a4a, px + pw / 2, h, pz - pd / 2 + pd / 7);
    bx(st, .05, .07, pd * 2 / 7 + .1, 0xa87a4a, px + pw / 2, h, pz + pd / 2 - pd / 7);
  });
  // nido, comedero y bebedero
  const nx = px - .7, nz = pz - 1.05;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bx(st, .16, .12, .1, 0xc8a050, nx + Math.cos(a) * .28, .08, nz + Math.sin(a) * .28).rotation.y = -a; }
  bx(st, .45, .04, .45, 0xb08a40, nx, .05, nz);
  bx(st, .7, .22, .3, 0x6a4a2a, px + .6, .11, pz + 1.45); bx(st, .6, .05, .22, 0xd8b85a, px + .6, .23, pz + 1.45);
  bx(st, .35, .18, .35, 0x5a6066, px - .85, .09, pz + 1.4); bx(st, .29, .02, .29, 0x4a8ac0, px - .85, .18, pz + 1.4, .3);
  const nestEggM = new THREE.Mesh(new THREE.SphereGeometry(.17, 8, 6), new THREE.MeshLambertMaterial({ color: 0xffffff })); nestEggM.scale.y = 1.3; nestEggM.position.set(nx, .26, nz); nestEggM.visible = false; nestEggM.castShadow = true; dyn.add(nestEggM);
  R.pen5 = { x: px, z: pz, w: pw, d: pd, egg: nestEggM, eggPos: new THREE.Vector3(nx, .4, nz), kids: [] };
  signMesh(st, S.up.criadero ? 'CORRAL' : 'CORRAL (sin criadero)', 1.4, .26, px, 1.05, pz + pd / 2 + .06, Math.PI, { size: 36, w: 320, h: 60, bg: '#3a2a18', fg: '#f4e0b0' });
  // colisiones de la valla (dejando el portillo abierto en el lado este)
  colBox(L, px, pz - pd / 2, pw + .1, .15); colBox(L, px, pz + pd / 2, pw + .1, .15);
  colBox(L, px - pw / 2, pz, .15, pd);
  colBox(L, px + pw / 2, pz - pd / 2 + pd / 7, .15, pd * 2 / 7 + .1); colBox(L, px + pw / 2, pz + pd / 2 - pd / 7, .15, pd * 2 / 7 + .1);
  hitbox(dyn, pw, 1, pd, px, .5, pz, { label: () => penLabel(), action: () => openPen() });

  [[0x9a4aff, -1.5, -1], [0x4aff9a, 1.5, 1]].forEach(([col, x, z]) => { const l = new THREE.PointLight(col, .7, 7); l.position.set(c.x + x, GRID.H - .5, c.z + z); dyn.add(l); fx.push({ t: 'flicker', o: l }); });
  const hl = new THREE.PointLight(0xffc070, .5, 4); hl.position.set(px, 2, pz); dyn.add(hl);
  R.staffPos = new THREE.Vector3(c.x - 2.0, 0, c.z - 1.7); R.staffRy = Math.PI;
};

/* ---------------- C2: visuales de jaulas y corral ---------------- */
const _refreshLabC2 = refreshLabVisuals;
refreshLabVisuals = function () {
  _refreshLabC2();
  const sh = caged(), par = penParents(), e = nestEgg();
  for (const R of labRooms()) {
    if (R.cages5) R.cages5.forEach((p, k) => {
      const cr = sh[k], want = cr && !par.includes(cr.id) ? cr.id : null;
      if (p.id === want) return;
      if (p.mesh) p.g.remove(p.mesh); p.mesh = null; p.id = want;
      if (want) { const m = makePetMesh(cr); m.scale.setScalar(.42); m.rotation.y = -Math.PI / 2; p.g.add(m); p.mesh = m; }
    });
    const P = R.pen5; if (!P) continue;
    P.egg.visible = !!e; if (e) P.egg.material.color.setHex(e.color);
    const ids = par.join(',');
    if (P.ids !== ids) {
      P.kids.forEach(k => k.m.parent && k.m.parent.remove(k.m)); P.kids = []; P.ids = ids;
      par.forEach((id, i) => {
        const cr = S.creations.find(x => x.id === id); if (!cr) return;
        const m = makePetMesh(cr); m.scale.setScalar(.5); m.position.set(P.x + (i ? .5 : -.2), 0, P.z + (i ? .7 : .1)); labDyn.add(m);
        P.kids.push({ m, tx: m.position.x, tz: m.position.z, wait: Math.random() * 2 });
      });
    }
  }
};
function penLabel() {
  if (!S.up.criadero) return 'Corral · necesita la mejora «Criadero» (tablón)';
  const e = nestEgg();
  if (!e) return 'Corral · cruzar dos criaturas';
  const left = e.end - Date.now();
  return left > 0 ? `Corral · huevo en el nido, quedan ${Math.ceil(left / 1000)} s` : 'Corral · ¡el huevo del nido se mueve!';
}

/* ---------------- C2: la cría pasa al corral ---------------- */
let penMode = false;
const _nextFreeC2 = nextFreeEggSlot;
nextFreeEggSlot = function () { return penMode ? (nestEgg() ? -1 : NEST) : _nextFreeC2(); };
const _placeEggC2 = placeEgg;
placeEgg = function (res) {
  if (!penMode) return _placeEggC2(res);
  if (nestEgg()) return false;
  const dur = Math.round(eggDurationMs() * 1.3);
  S.eggs.push({ slot: NEST, end: Date.now() + dur, total: dur, res, color: res.color === 'rainbow' ? 0xffffff : res.color, par: [breedSel.a, breedSel.b] });
  SFX.hatch();
  for (const R of labRooms()) if (R.pen5) burst(R.pen5.eggPos, [0xffb0d0, 0xffd23a, 0xffffff], 25);
  refreshLabVisuals();
  return true;
};
const _breedC2 = breed;   // incluye el grano dorado de la forrajería (lore3)
breed = function () {
  penMode = true;
  const _t = toast; toast = (m, k) => _t(m.includes('criadero') ? '💞 ¡Huevo puesto en el nido del corral!' : m, k);
  const _o = openLab; openLab = () => openPen();
  try { _breedC2(); } finally { penMode = false; toast = _t; openLab = _o; }
};
const _hatchC2 = hatch;
hatch = function (slot, auto) {
  if (slot !== NEST) return _hatchC2(slot, auto);
  const _t = toast; toast = (m, k) => _t(m.replace(/en la incubadora \S+!/, 'en el corral!'), k);
  try { _hatchC2(slot, auto); } finally { toast = _t; }
  for (const R of labRooms()) if (R.pen5) burst(R.pen5.eggPos, [0xfff2c0, 0xffd23a, 0xffffff], 35);
  refreshLabVisuals();
};

/* ---------------- C2: modal del corral (y fuera la pestaña del fusionador) ---------------- */
const _openLabC2 = openLab;
openLab = function (tab) {
  if (tab === 'criar') return openPen();
  _openLabC2(tab === undefined ? undefined : tab);
  const b = document.querySelector('#mbox [data-lt="criar"]'); if (b) b.remove();
};
function openPen() {
  if (!S.up.criadero) { toast('🔒 El corral está vacío. Compra la mejora «Criadero» en el tablón para cruzar criaturas.'); return; }
  const e = nestEgg();
  const cLbl = id => { const c = S.creations.find(x => x.id === id); return c ? `<img src="${thumb(c, 'c' + c.id)}" style="width:42px;height:42px;image-rendering:pixelated"><br><b>${c.pet}</b><br><small>${c.name}</small>` : '<small>elige criatura</small>'; };
  let nest;
  if (e) {
    const left = Math.max(0, e.end - Date.now());
    const names = (e.par || []).map(id => (S.creations.find(x => x.id === id) || {}).pet).filter(Boolean).join(' y ');
    nest = `<div class="egg">🪺 <b>Nido:</b> <span data-nest-t>${left > 0 ? Math.ceil(left / 1000) + ' s' : '¡listo!'}</span>${names ? ` · ${names} lo vigilan` : ''}
      ${left <= 0 ? `<button class="sm" id="bNest">🐣 Eclosionar</button>` : ''}</div>`;
  } else nest = '<div class="egg"><small>Nido vacío.</small></div>';
  const grano = S.items && S.items.grano > 0 ? `<div class="small">🌾 Tienes ${S.items.grano} de grano dorado: la próxima cría muta más.</div>` : '';
  const ok = breedSel.a && breedSel.b && breedSel.a !== breedSel.b && !e && S.money >= breedCost();
  const left = `<p>Junta a dos de tus criaturas en el corral. Pondrán un huevo en el nido que hereda rasgos y colores de los dos.</p>
    <div class="slots"><div class="slot" data-bs="a">${cLbl(breedSel.a)}</div><div class="fuse">💞</div><div class="slot" data-bs="b">${cLbl(breedSel.b)}</div></div>
    <button id="bBreed" ${ok ? '' : 'disabled'}>🥚 Llevarlas al corral (${breedCost()} 💰)</button>
    ${e ? '<div class="small">El nido está ocupado: espera a que eclosione.</div>' : ''}${grano}${nest}`;
  const list = `<h3>En las jaulas (pulsa para elegir pareja)</h3>
    ${S.creations.length ? S.creations.slice().reverse().map(c => `<div class="samp" data-pick="${c.id}"><img src="${thumb(c, 'c' + c.id)}"> <span><b>${c.pet}</b><br><small>${c.name}</small></span></div>`).join('') : '<div class="small">Crea primero al menos dos criaturas en el fusionador.</div>'}`;
  openModal(`<h2>💞 Corral</h2><div class="labwrap"><div>${left}</div><div>${list}</div></div>`, { cls: 'panel wide labp' });
  penOpen = true;
  const box = $('#mbox');
  box.querySelectorAll('.samp[data-pick]').forEach(d => d.onclick = () => {
    const id = +d.dataset.pick; SFX.click();
    if (breedSel.a === id || breedSel.b === id) return;
    if (!breedSel.a) breedSel.a = id; else if (!breedSel.b) breedSel.b = id; else { breedSel.a = breedSel.b; breedSel.b = id; }
    openPen();
  });
  box.querySelectorAll('.slot[data-bs]').forEach(d => d.onclick = () => { breedSel[d.dataset.bs] = null; openPen(); });
  const bb = $('#bBreed'); if (bb) bb.onclick = () => breed();
  const bn = $('#bNest'); if (bn) bn.onclick = () => hatch(NEST);
}
let penOpen = false;

/* ---------------- C2: animación (criaturas en jaulas y en el corral) ---------------- */
const _stepC2 = step;
step = function (dt) {
  _stepC2(dt);
  const T = performance.now() / 1000;
  for (const R of labRooms()) {
    if (R.cages5) R.cages5.forEach(p => { if (p.mesh) { animCreature(p.mesh, T); p.mesh.rotation.y = -Math.PI / 2 + Math.sin(T * .7 + p.k) * .5; } });
    const P = R.pen5; if (!P) continue;
    const e = nestEgg();
    if (e && P.egg.visible) {
      const left = e.end - Date.now();
      P.egg.rotation.z = Math.sin(T * (left < 5000 ? 20 : 3)) * (left < 5000 ? .15 : .04);
      if (left <= 0 && Math.random() < .08) burst(P.eggPos, [0xffd23a], 2);
    }
    P.kids.forEach(k => {
      const m = k.m, dx = k.tx - m.position.x, dz = k.tz - m.position.z, d = Math.hypot(dx, dz);
      if (d > .05) { m.position.x += dx / d * dt * .5; m.position.z += dz / d * dt * .5; m.rotation.y = Math.atan2(dx, dz); }
      else if ((k.wait -= dt) <= 0) { k.tx = P.x + rnd(-P.w / 2 + .35, P.w / 2 - .35); k.tz = P.z + rnd(-P.d / 2 + .35, P.d / 2 - .35); k.wait = rnd(1, 4); }
      animCreature(m, T);
    });
  }
  if (penOpen && ui === 'modal') {
    const el = document.querySelector('#mbox [data-nest-t]'), e = nestEgg();
    if (el && e) { const left = Math.max(0, e.end - Date.now()); const txt = left > 0 ? Math.ceil(left / 1000) + ' s' : '¡listo!'; if (el.textContent !== txt) { el.textContent = txt; if (left <= 0) openPen(); } }
  } else penOpen = false;
};

// al vender o soltar a un padre mientras cría, el huevo sigue en el nido pero el padre desaparece del corral
const _sellC2 = sellCreation, _relC2 = releaseCreation;
sellCreation = function (id, after) { const e = nestEgg(); if (e && e.par) e.par = e.par.filter(x => x != id); return _sellC2(id, after); };
releaseCreation = function (id, after) { const e = nestEgg(); if (e && e.par) e.par = e.par.filter(x => x != id); return _relC2(id, after); };

/* ---------------- C2: textos ---------------- */
(() => {
  const u = MEJORAS.find(m => m.id === 'criadero'); if (u) u.d = 'Abre el corral del sótano: junta a dos criaturas tuyas y pondrán un huevo en el nido.';
  const s = MEJORAS.find(m => m.id === 'sotano'); if (s) s.d = 'Excava un sótano secreto bajo la recepción: fusionador de ADN, incubadoras, jaulas y corral. Se entra por una trampilla.';
})();

/* ---------------- C2: depuración: ?sim=N&sotano&jaulas=N[&corral] ---------------- */
const _debugHooksC2 = debugHooks;
debugHooks = function () {
  _debugHooksC2();
  const q = new URLSearchParams(location.search); if (!q.has('sim') || !q.has('jaulas')) return;
  const sps = SP_IDS, n = +q.get('jaulas') || 6;
  for (let i = 0; i < n; i++) { const a = sps[i % sps.length], b = sps[(i + 3) % sps.length], s = comboShape(a, b); S.creations.push({ id: ++creaId, sp: a, species: [a, b], f: s.f, color: s.color, pet: pick(MOTES), name: comboName(a, b), desc: 'Prueba.', price: 150 }); }
  S.up.criadero = 1; S.up.sotano = 1; buildLab();
  if (q.has('corral')) { breedSel.a = S.creations[0].id; breedSel.b = S.creations[1].id; S.money += 100; breed(); closeModal(true); }
  refreshLabVisuals();
  setTimeout(() => {
    const lk = (q.get('look') || `${SOTANO.cx},${SOTANO.cz + 1.2},0,-.1`).split(',').map(Number);
    resumeGame(); teleport(lk[0], lk[1], lk[2]); player.pitch = lk[3] || 0;
    if (q.has('penmodal')) openPen();
    for (let i = 0; i < 20; i++) step(1 / 20);
  }, 700);
};
// depuración: ?sim=N&jaulas=N&corral&nidotest → escribe en consola el resultado de la cría
(() => { const _d = debugHooks; debugHooks = function () { _d(); const q = new URLSearchParams(location.search); if (!q.has('sim') || !q.has('nidotest')) return;
  setTimeout(() => {
    const n0 = S.creations.length, free = _nextFreeC2();
    openLab('criar'); const penOk = !!document.querySelector('#mbox h2') && $('#mbox h2').textContent.includes('Corral');
    openLab('fusion'); const noTab = !document.querySelector('#mbox [data-lt="criar"]'); closeModal(true);
    nestEgg().end = Date.now(); hatch(NEST, true);
    console.log('C2TEST incubadoraLibre=' + free + ' modalCorral=' + penOk + ' sinPestaña=' + noTab + ' nacidas=' + (S.creations.length - n0) + ' nidoVacio=' + !nestEgg() + ' ultima=' + S.creations[S.creations.length - 1].desc);
  }, 1500); }; })();
