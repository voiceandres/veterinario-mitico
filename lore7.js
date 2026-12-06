'use strict';
/* =========================================================
   lore7.js · fase E1/E2: los muebles dan fama y se desbloquean con un PASE DE MUEBLES.
   - Cada mueble tiene encanto (✨). Al cerrar el día, el encanto de la clínica da fama.
     Las copias repetidas de un mueble en la misma sala cuentan la mitad. Tope: +5 ⭐ al día.
   - Pase: cada 20 ⭐ de fama (récord, no la actual) se desbloquea un nivel de muebles nuevos.
     Si luego bajas de fama no pierdes lo desbloqueado. Récord en S.famaMax.
   ========================================================= */
const PASE_NIVELES = [0, 20, 40, 60, 80, 100];
const ENC_DIA_MAX = 5, ENC_FACTOR = .08;

/* ---------- encanto de los muebles de siempre ---------- */
Object.entries({ silla: 1, banco: 2, planta: 1, ficus: 2, setas: 3, alfombra: 2, mesita: 1, lampara: 2, barril: 1, cofre: 2, libreria: 3, pecera: 4, estatua: 6 })
  .forEach(([k, v]) => { if (MUEBLES[k]) { MUEBLES[k].enc = v; MUEBLES[k].p = 0; } });
delete MUEBLES.estatua.fama; MUEBLES.estatua.p = 20;

/* ---------- muebles nuevos del pase ---------- */
const sph = (g, r, col, x, y, z, e = 0, sy = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat(col, e)); m.position.set(x, y, z); m.scale.y = sy; g.add(m); return m; };
Object.assign(MUEBLES, {
  // ⭐ 20
  reloj: { n: 'Reloj de pie', i: '🕰️', c: 140, w: .7, d: .5, p: 20, enc: 4, t: 'Tic, tac. Da mucha seriedad', b(g) {
    bx(g, .6, 2.05, .4, 0x5a3820, 0, 1.02, 0); bx(g, .68, .16, .48, 0x4a2e18, 0, 2.12, 0); bx(g, .68, .1, .48, 0x4a2e18, 0, .05, 0);
    bx(g, .42, .42, .04, 0xf4ecd8, 0, 1.72, .21); bx(g, .03, .16, .02, 0x2a1a10, 0, 1.76, .235); bx(g, .12, .03, .02, 0x2a1a10, .04, 1.72, .235);
    bx(g, .4, .8, .03, 0x3a2414, 0, 1, .2); bx(g, .04, .55, .02, ACC.gold, 0, 1.05, .225); bx(g, .14, .14, .03, ACC.gold, 0, .8, .23); } },
  caballete: { n: 'Cuadro del valle', i: '🖼️', c: 90, w: .9, d: .6, p: 20, enc: 3, t: 'Un paisaje del valle en su caballete', b(g) {
    [-1, 1].forEach(s => { const l = bx(g, .06, 1.6, .06, 0x6b4428, s * .32, .78, .08); l.rotation.z = -s * .12; });
    const t = bx(g, .06, 1.5, .06, 0x6b4428, 0, .72, -.2); t.rotation.x = -.25;
    bx(g, .9, .05, .1, 0x6b4428, 0, .82, .1);
    bx(g, .84, .64, .04, 0xf4ecd8, 0, 1.18, .1); bx(g, .74, .26, .045, 0x8ac8ff, 0, 1.32, .1); bx(g, .74, .28, .045, 0x5fa05a, 0, 1.05, .1);
    bx(g, .28, .22, .05, 0x8a8a92, .14, 1.24, .1); bx(g, .12, .08, .055, 0xf4f4f8, .14, 1.32, .1); bx(g, .1, .1, .05, 0xffd23a, -.25, 1.38, .1, .6); } },
  // ⭐ 40
  chimenea: { n: 'Chimenea de piedra', i: '🔥', c: 260, w: 1.7, d: .8, p: 40, enc: 7, t: 'Calienta la sala y la llena de luz', light: [0xff8a3a, .7, 5, .6], b(g) {
    bx(g, 1.6, 1.3, .7, 0x8a8478, 0, .65, -.05); bx(g, .9, .7, .06, 0x1a1210, 0, .45, .31);
    bx(g, .6, .1, .2, 0x5a3820, 0, .14, .22); bx(g, .45, .28, .06, 0xff7a1a, 0, .32, .26, .9); bx(g, .25, .2, .06, 0xffd23a, .05, .3, .28, 1);
    bx(g, 1.75, .12, .85, 0x6b4428, 0, 1.36, 0); bx(g, .9, 1.4, .5, 0x7a7468, 0, 2.1, -.15);
    for (let k = 0; k < 5; k++) bx(g, .28, .18, .04, k % 2 ? 0x9a9488 : 0x7e786c, -.6 + k * .3, .95 + (k % 2) * .2, .31); } },
  armadura: { n: 'Armadura antigua', i: '🛡️', c: 200, w: .8, d: .6, p: 40, enc: 6, t: 'Vacía. Casi seguro', b(g) {
    const st = 0xc8ccd4, dk = 0xa8acb4;
    bx(g, .6, .12, .5, 0x5a3820, 0, .06, 0); [-1, 1].forEach(s => { bx(g, .15, .8, .17, dk, s * .12, .52, 0); bx(g, .13, .58, .15, st, s * .34, 1.18, 0); });
    bx(g, .5, .62, .32, st, 0, 1.24, 0); bx(g, .56, .14, .36, dk, 0, .98, 0); bx(g, .3, .34, .3, dk, 0, 1.73, 0);
    bx(g, .22, .05, .02, 0x1a1a1e, 0, 1.75, .16); bx(g, .05, .28, .22, 0xc0302a, 0, 1.98, -.02);
    bx(g, .05, .55, .42, 0x2a4a8a, .45, 1.05, .08); bx(g, .06, .18, .16, ACC.gold, .47, 1.08, .08); } },
  biombo: { n: 'Biombo pintado', i: '🪭', c: 130, w: 1.8, d: .5, p: 40, enc: 4, t: 'Tres hojas con grullas y nubes', b(g) {
    [[-.58, .3, 0xd8c08a], [0, -.3, 0xe8d4a0], [.58, .3, 0xd8c08a]].forEach(([x, r, col]) => {
      const h = grp(g, x, 0, 0); h.rotation.y = r; bx(h, .56, 1.6, .05, 0x5a3820, 0, .85, 0); bx(h, .48, 1.4, .06, col, 0, .87, 0);
      bx(h, .22, .1, .065, 0xf4f4f8, -.05, 1.25, 0); bx(h, .12, .06, .066, 0xc0302a, .06, 1.3, 0); bx(h, .3, .08, .065, 0x9a3a2a, .02, .5, 0); }); } },
  // ⭐ 60
  fuente: { n: 'Fuente de interior', i: '⛲', c: 320, w: 1.4, d: 1.4, p: 60, enc: 9, t: 'El agua corriendo relaja a cualquiera', b(g) {
    bx(g, 1.3, .4, 1.3, 0x9a9aa2, 0, .2, 0); const w = new THREE.Mesh(BOX, fishMat); w.scale.set(1.1, .06, 1.1); w.position.y = .38; g.add(w);
    bx(g, .25, .9, .25, 0xa8a8b0, 0, .8, 0); bx(g, .62, .12, .62, 0xa8a8b0, 0, 1.26, 0);
    const w2 = new THREE.Mesh(BOX, fishMat); w2.scale.set(.5, .06, .5); w2.position.y = 1.33; g.add(w2); bx(g, .1, .3, .1, 0x9ad8ff, 0, 1.5, 0, .5); } },
  hada: { n: 'Farolillo con hada', i: '🧚', c: 240, w: .6, d: .6, p: 60, enc: 8, t: 'Brilla en rosa. Está ahí por voluntad propia', light: [0xff9af0, .5, 4, 1.75], b(g) {
    bx(g, .4, .06, .4, 0x3a3a40, 0, .03, 0); bx(g, .07, 1.5, .07, 0x3a3a40, 0, .75, 0);
    bx(g, .5, .04, .5, ACC.gold, 0, 1.5, 0); bx(g, .5, .04, .5, ACC.gold, 0, 2, 0); bx(g, .2, .1, .2, ACC.gold, 0, 2.06, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(g, .03, .5, .03, ACC.gold, a * .23, 1.75, b * .23));
    bx(g, .08, .12, .08, 0xffd0f4, 0, 1.75, 0, 1); [-1, 1].forEach(s => { const a = bx(g, .12, .14, .02, 0xffffff, s * .08, 1.79, 0, .8); a.rotation.z = s * .4; }); } },
  vitrina: { n: 'Vitrina de huevos', i: '🥚', c: 280, w: 1.2, d: .5, p: 60, enc: 8, t: 'Huevos de criaturas, todos vacíos (eso dicen)', b(g) {
    bx(g, 1.2, 1.8, .06, 0x5a3820, 0, .9, -.22); [-1, 1].forEach(s => bx(g, .06, 1.8, .5, 0x5a3820, s * .57, .9, 0)); bx(g, 1.2, .08, .5, 0x4a2e18, 0, 1.82, 0);
    const cols = [0xff8a1a, 0x7ae0ff, 0xd23b2a, 0xf6d5ec, 0x4f8a3a, 0xc9a04a];
    [.12, .65, 1.2].forEach((y, r) => { bx(g, 1.1, .04, .44, 0x7a4e2a, 0, y, 0); for (let k = 0; k < 3; k++) sph(g, .1, cols[(k + r * 2) % 6], -.32 + k * .32, y + .16, 0, .15, 1.3); });
    const gl = new THREE.Mesh(BOX, fishMat); gl.scale.set(1.1, 1.7, .02); gl.position.set(0, .92, .24); g.add(gl); } },
  // ⭐ 80
  cristal: { n: 'Árbol de cristal', i: '💎', c: 380, w: 1, d: 1, p: 80, enc: 11, t: 'Crece en la cueva del valle. Nadie sabe cómo se arrancó', light: [0x7ae0ff, .6, 4.5, 1.6], b(g) {
    bx(g, .6, .4, .6, 0x3a3a40, 0, .2, 0); bx(g, .7, .06, .7, 0x2a2a30, 0, .42, 0); bx(g, .1, 1, .1, 0xbfe6ff, 0, .9, 0, .4);
    [[0, 1.6, 0, .32, .7, 0], [.28, 1.3, .1, .2, .5, .5], [-.25, 1.35, -.1, .2, .45, -.5], [.05, 1.15, -.28, .16, .4, .3], [-.1, 1.2, .26, .16, .38, -.3]]
      .forEach(([x, y, z, w, h, r]) => { const c = bx(g, w, h, w, 0x7ae0ff, x, y, z, .7); c.rotation.z = r; c.rotation.y = .7; }); } },
  sillon: { n: 'Sillón de escamas', i: '🐉', c: 300, w: 1, d: .9, p: 80, enc: 9, seats: [[0, 0]], t: 'En la sala de espera es una plaza de lujo', b(g) {
    bx(g, .9, .2, .75, 0x8a2a2a, 0, .45, 0); bx(g, .9, 1.2, .15, 0x6a1a1a, 0, 1.05, -.33);
    [-1, 1].forEach(s => bx(g, .12, .35, .75, 0x5a1a1a, s * .45, .66, 0)); legs4(g, .38, .3, .36, 0x3a1a10);
    [-.3, 0, .3].forEach((x, k) => bx(g, .1, k === 1 ? .35 : .25, .1, ACC.gold, x, 1.75 + (k === 1 ? .05 : 0), -.33));
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) bx(g, .16, .12, .02, 0x9a3a3a, -.3 + k * .2 + (r % 2) * .1, .7 + r * .25, -.25); } },
  globo: { n: 'Mapamundi mítico', i: '🌍', c: 220, w: .8, d: .8, p: 80, enc: 7, t: 'Con sitios marcados que no salen en ningún mapa', b(g) {
    [0, 2.09, 4.19].forEach(a => { const l = bx(g, .06, .85, .06, 0x6b4428, Math.sin(a) * .22, .42, Math.cos(a) * .22); l.rotation.x = Math.cos(a) * .2; l.rotation.z = -Math.sin(a) * .2; });
    sph(g, .34, 0x3f7fbf, 0, 1.2, 0); const ring = new THREE.Mesh(new THREE.TorusGeometry(.4, .025, 6, 24), mat(ACC.gold)); ring.position.y = 1.2; ring.rotation.y = .4; g.add(ring);
    bx(g, .22, .2, .1, 0x5fa05a, .16, 1.28, .24); bx(g, .18, .14, .1, 0x5fa05a, -.22, 1.1, .22); bx(g, .14, .12, .1, 0xd8c08a, .05, 1.42, -.28); bx(g, .05, .05, .05, 0xe2463b, .2, 1.3, .3, .8); } },
  // ⭐ 100
  huevofenix: { n: 'Huevo de fénix', i: '🌟', c: 500, w: .9, d: .9, p: 100, enc: 15, t: 'Late con calor propio. Todo el pueblo viene a verlo', light: [0xffa040, .8, 5.5, 1.4], b(g) {
    bx(g, .8, .9, .8, 0xa8a8b0, 0, .45, 0); bx(g, .9, .1, .9, 0xb8b8c0, 0, .95, 0); bx(g, .9, .1, .9, 0x98989f, 0, .05, 0);
    bx(g, .6, .12, .6, 0x8a5a32, 0, 1.06, 0); sph(g, .24, 0xff8a1a, 0, 1.38, 0, .9, 1.35);
    [[.12, .1], [-.1, .14], [0, -.15]].forEach(([x, z]) => bx(g, .06, .2, .06, 0xffd23a, x, 1.2, z, 1)); } },
  bonsai: { n: 'Bonsái sagrado', i: '🌸', c: 420, w: .9, d: .7, p: 100, enc: 12, t: 'Dicen que viene de un árbol que cura', light: [0xffd0e8, .35, 3.5, 1.2], b(g) {
    bx(g, .8, .28, .6, 0x2a6a5a, 0, .14, 0); bx(g, .84, .05, .64, 0x1f5246, 0, .3, 0); bx(g, .7, .04, .5, 0x5a4a3a, 0, .33, 0);
    const t1 = bx(g, .1, .5, .1, 0x6b4428, -.05, .55, 0); t1.rotation.z = .35; const t2 = bx(g, .08, .4, .08, 0x6b4428, .08, .9, 0); t2.rotation.z = -.5;
    [[-.2, .95, 0, .4], [.22, 1.1, .05, .45], [0, 1.28, -.05, .35]].forEach(([x, y, z, s]) => { bx(g, s, s * .45, s * .8, 0xffc0dc, x, y, z, .25); bx(g, s * .6, s * .3, s * .5, 0xffe0ee, x + .05, y + .1, z, .3); }); } },
  vitral: { n: 'Vitral de alas', i: '🪽', c: 450, w: 1.4, d: .45, p: 100, enc: 13, t: 'Unas alas enormes hechas de luz. Ojo, pinta solemne', light: [0xfff2c0, .5, 4.5, 1.4], b(g) {
    bx(g, 1.4, .12, .45, 0x3a2a20, 0, .06, 0); bx(g, 1.4, 2.1, .1, 0x3a2a20, 0, 1.17, 0);
    const cols = [0xfff2c0, 0x7ae0ff, 0xffd23a, 0xb48cf0];
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) bx(g, .28, .4, .11, cols[(r + k) % 4], -.45 + k * .3, .5 + r * .45, 0, .55);
    [-1, 1].forEach(s => { for (let k = 0; k < 4; k++) { const f = bx(g, .1, .5 - k * .08, .12, 0xffffff, s * (.15 + k * .12), 1.6 - k * .12, 0, .9); f.rotation.z = s * (.5 + k * .15); } }); } },
});

/* ---------- pase ---------- */
const famaRec = () => { if (!S) return 0; S.famaMax = Math.max(S.famaMax || 0, S.pop || 0); return S.famaMax; };
const bmLocked = M => (M.p || 0) > famaRec();
function bmPassList() {
  const out = [];
  PASE_NIVELES.forEach(lv => {
    const items = Object.entries(MUEBLES).filter(([, M]) => (M.p || 0) === lv); if (!items.length) return;
    if (lv) out.push(['#' + lv, `<div class="btier ${lv > famaRec() ? 'lk' : ''}">${lv > famaRec() ? '🔒' : '🎁'}<br><b>${lv}</b><br>⭐</div>`]);
    out.push(...items);
  });
  return out;
}
// encanto de cada sala; las copias repetidas del mismo mueble en una sala valen la mitad
function encantoClinica() {
  let tot = 0;
  for (const [slot, list] of Object.entries(S.decor || {})) {
    if (!S.rooms[slot]) continue;
    const seen = {};
    list.forEach(e => { const M = MUEBLES[e.id]; if (!M) return; tot += (M.enc || 0) * (seen[e.id] ? .5 : 1); seen[e.id] = 1; });
  }
  return tot;
}
const famaPorEncanto = () => Math.min(ENC_DIA_MAX, Math.round(encantoClinica() * ENC_FACTOR * 10) / 10);
function bmPassBar() {
  const rec = famaRec(), next = PASE_NIVELES.find(l => l > rec), prev = [...PASE_NIVELES].reverse().find(l => l <= rec);
  const pct = next ? Math.round((rec - prev) / (next - prev) * 100) : 100, nNext = next ? Object.values(MUEBLES).filter(M => M.p === next).length : 0;
  return `<div class="bpass"><span>🎁 <b>Pase de muebles</b></span>
    <span class="bar"><i style="width:${pct}%"></i></span>
    <span>${next ? `Récord ${Math.floor(rec)} ⭐ · nivel ${next} ⭐: ${nNext} muebles nuevos` : '¡Pase completo!'}</span>
    <span title="Cada mueble tiene encanto. Al cerrar el día da fama (máx. ${ENC_DIA_MAX}). Las copias en la misma sala cuentan la mitad.">✨ Encanto <b>${Math.round(encantoClinica() * 10) / 10}</b> → <b>+${famaPorEncanto()} ⭐</b>/día</span></div>`;
}
(function () {
  const css = document.createElement('style');
  css.textContent = `
#build .btier{flex:0 0 38px;display:flex;flex-direction:column;justify-content:center;text-align:center;font-size:.8em;line-height:1.1;background:#3a2c18;border:3px solid var(--gold);border-radius:3px;color:var(--gold)}
#build .btier.lk{border-color:var(--line);color:var(--mut);background:var(--bg2)}
#build .bpass{display:flex;gap:.7em;align-items:center;justify-content:center;font-size:.82em;margin-bottom:.35em;flex-wrap:wrap}
#build .bpass .bar{width:120px;height:9px;background:#0006;border:2px solid var(--line);border-radius:3px;overflow:hidden}
#build .bpass .bar i{display:block;height:100%;background:var(--gold)}`;
  document.head.appendChild(css);
})();

/* ---------- aviso al subir de nivel del pase (se mira en cada fotograma, es barato) ---------- */
const _step7 = step;
step = function (dt) {
  _step7(dt);
  if (!S || mode !== 'play') return;
  const before = S.famaMax == null ? S.pop : S.famaMax, now = famaRec();
  const lv = PASE_NIVELES.find(l => l > before && l <= now);
  if (lv) {
    const ns = Object.values(MUEBLES).filter(M => M.p === lv).map(M => M.i + ' ' + M.n).join(', ');
    toast(`🎁 <b>¡Pase de muebles: nivel ${lv} ⭐!</b><br>Nuevos en la carpintería: ${ns}.`, 'good'); SFX.good && SFX.good();
    if (ui === 'build') bmRefresh();
  }
};

/* ---------- fama del encanto al cerrar el día ---------- */
const _endDay7 = endDay;
endDay = function (forced) {
  const enc = encantoClinica(), g = famaPorEncanto();
  if (g > 0) S.pop = clamp(S.pop + g, 0, 100);
  _endDay7(forced);
  const ul = document.querySelector('.sum');
  if (ul && enc > 0) ul.lastElementChild.insertAdjacentHTML('beforebegin', `<li>✨ Encanto de los muebles (${Math.round(enc * 10) / 10}): <b>+${g} ⭐</b></li>`);
};

/* depuración: ?sim=N&famarec=60 → récord de fama para ver el pase */
(function () {
  const q = new URLSearchParams(location.search); if (!q.has('sim') || !q.has('famarec')) return;
  setTimeout(() => { S.famaMax = +q.get('famarec'); S.pop = Math.max(S.pop, S.famaMax - 1); if (ui === 'build') bmRefresh(); }, 400);
})();
/* depuración: ?sim=N&nuevo&build&rico&tool=decor&pasetest[=a,b,c] → pone muebles en la entrada y lleva la barra al final */
(function () {
  const q = new URLSearchParams(location.search); if (!q.has('sim') || !q.has('pasetest')) return;
  setTimeout(() => {
    const ids = (q.get('pasetest') || 'chimenea,hada,cristal,huevofenix').split(','), pos = [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.2], [1.9, 1.2]];
    const slot = GRID.entrance; S.decor = S.decor || {}; S.decor[slot] = ids.map((id, k) => ({ id, x: pos[k % 4][0], z: pos[k % 4][1], ry: 0 }));
    rebuildBuildings(); if (ui === 'build') bmRefresh();
    const c = slotCenter(slot); BM.cam.x = c.x; BM.cam.z = c.z; BM.cam.dist = 9;
    setTimeout(() => { const bc = document.querySelector('#build .bcards'); if (bc) bc.scrollLeft = 9999; }, 300);
    console.log('encanto', encantoClinica(), famaPorEncanto());
  }, 2500);
})();

/* ---------- GODMODE (admin): volar, atravesar paredes, correr x3 y dinero infinito. Tecla G o casilla en el admin ---------- */
const GOD = { y: 0 };
function godOn() { return S && S.admin && S.admin.god; }
function godToggle(v) {
  S.admin.god = v === undefined ? !S.admin.god : v; GOD.y = 0;
  toast(S.admin.god ? '😇 Godmode ON · Espacio sube, C o Z baja, Shift vuela rápido, atraviesas paredes' : 'Godmode OFF');
  updHud();
}
const _collideG = collide;
collide = function (p, r) { if (p === player && godOn()) return; return _collideG(p, r); };
const _movePlayerG = movePlayer;
movePlayer = function (dt) {
  if (GOD.pend !== null && mode === 'play') { S.admin.god = true; GOD.y = GOD.pend; GOD.pend = null; }
  if (!godOn() || driving) return _movePlayerG(dt);
  const x0 = player.x, z0 = player.z;
  _movePlayerG(dt);
  // x3 de velocidad sobre lo que ya se ha movido
  player.x = x0 + (player.x - x0) * 3; player.z = z0 + (player.z - z0) * 3;
  if (!ui) {
    const v = (keys.Space ? 1 : 0) - (keys.KeyC || keys.KeyZ ? 1 : 0);
    GOD.y = clamp(GOD.y + v * dt * (keys.ShiftLeft ? 14 : 6), -1, 80);
  }
  if (typeof jump !== 'undefined') { jump.y = 0; jump.v = 0; }
  camera.position.set(player.x, camera.position.y + GOD.y, player.z);
  if (S.money < 99999) S.money = 99999;
};
addEventListener('keydown', e => {
  if (e.code === 'KeyG' && mode === 'play' && !ui && !driving) godToggle();
});
const _openAdminG = openAdmin;
openAdmin = function (back) {
  _openAdminG(back);
  const h = document.querySelector('.admin h3'); if (!h) return;
  const row = document.createElement('div'); row.className = 'arow';
  row.innerHTML = `<span>😇 Godmode (G): volar, sin paredes, x3, dinero ∞</span><input type="checkbox" id="aGod" ${S.admin.god ? 'checked' : ''}>`;
  h.parentNode.insertBefore(row, h);
  row.querySelector('input').onchange = e => godToggle(e.target.checked);
};
GOD.pend = new URLSearchParams(location.search).has('god') ? (+new URLSearchParams(location.search).get('god') || 0) : null;
