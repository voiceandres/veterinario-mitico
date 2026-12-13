/* lore22.js · Fase J (12-12): arreglos de los reportes de Andrés (J1-J22) */
/* --- depuración: ?j22dbg escribe valores en la página (para --dump-dom) --- */
if (/[?&]j22dbg/.test(location.search)) window.addEventListener('load', () => setTimeout(() => {
  const out = [];
  const ax = NB19.A.x, az = NB19.A.z, dx = NB19.B.x - ax, dz = NB19.B.z - az, len = Math.hypot(dx, dz), nx = dz / len, nz = -dx / len;
  [0, .1, .3, .5, .7, .85].forEach(t => [-6, -2.9, 0, 2.9, 6].forEach(o => { const x = ax + dx * t + nx * o, z = az + dz * t + nz * o; out.push(`t${t} o${o}: th=${terrainH(x, z).toFixed(2)} mh=${meshH(x, z).toFixed(2)} line=${(NB19.y * clamp(t / RT19, 0, 1)).toFixed(2)}`); }));
  const d = document.createElement('pre'); d.id = 'j22out'; d.textContent = out.join('\n'); document.body.appendChild(d);
}, 500));

/* =====================================================================
   J6 + J7 (interior) · se entra en las casas del barrio alto: salones grandes y lujosos
   Interiores aislados en z = -360 (L19.in = 'manor'), mismo sistema que la casa del veterinario (clear19/exit19)
   ===================================================================== */
const TEX22 = {
  marble: canvasTex(128, 128, (x) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      x.fillStyle = (i + j) % 2 ? '#2a2630' : '#ece6dc'; x.fillRect(i * 32, j * 32, 32, 32);
      for (let k = 0; k < 14; k++) { x.fillStyle = (i + j) % 2 ? '#ffffff12' : '#7a6a5a22'; x.fillRect(i * 32 + Math.floor(Math.random() * 30), j * 32 + Math.floor(Math.random() * 30), rint(2, 8), 1); }
      x.fillStyle = '#00000030'; x.fillRect(i * 32, j * 32 + 31, 32, 1); x.fillRect(i * 32 + 31, j * 32, 1, 32);
    }
  }),
  damask: canvasTex(64, 64, (x) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 64);
    x.fillStyle = '#00000018';
    [[16, 16], [48, 48]].forEach(([cx, cy]) => { x.fillRect(cx - 2, cy - 10, 4, 20); x.fillRect(cx - 10, cy - 2, 20, 4); x.fillRect(cx - 6, cy - 6, 12, 12); });
    x.fillStyle = '#ffffff40'; x.fillRect(0, 0, 64, 1);
  }),
};
const _m22 = {};
function m22(name, scale, tint) { const k = name + scale + tint; if (!_m22[k]) { const m = new THREE.MeshLambertMaterial({ map: TEX22[name], color: tint }); m.userData.wuv = scale; _m22[k] = m; } return _m22[k]; }
const MANOR22 = {
  'CASA DE LOS OSORIO': { k: 0, name: 'Casa de los Osorio', paper: 0x9ab4e0, acc: 0x1a3a6a, theme: 'biblioteca',
    who: 'Doña Inés de Osorio', look: { coat: 0x1a3a6a, hair: 0x6a4a2a, hasCloak: false, hatStyle: 0 },
    lines: ['Los Osorio coleccionamos libros. Y secretos, pero eso no se lo diga a nadie.', 'Mi bisabuelo dibujó un dragón en el margen de un atlas. Decían que estaba loco.', 'Por las noches miro el valle con el catalejo. A veces algo me devuelve la mirada.'] },
  'CASA DE LOS MENDOZA': { k: 1, name: 'Casa de los Mendoza', paper: 0xa8d0a0, acc: 0x2a5a2a, theme: 'invernadero',
    who: 'Don Rodrigo de Mendoza', look: { coat: 0x2a5a2a, hair: 0x2a1a0a, beard: true, hasCloak: false, hatStyle: 1 },
    lines: ['¿Le gustan mis plantas? Las riego con agua del pozo de los deseos. Crecen... raras.', 'Esa jaula dorada era de mi abuela. Tenía un pájaro de fuego, dicen. Yo solo encontré una pluma.', 'Un veterinario en el Barrio Alto. Lo que faltaba. Límpiese las botas.'] },
  'CASA DE LOS AYALA': { k: 2, name: 'Casa de los Ayala', paper: 0xe8b0b8, acc: 0x6a1a3a, theme: 'musica',
    who: 'Doña Leonor de Ayala', look: { coat: 0x6a1a3a, hair: 0xd8b060, hasCloak: true, cloak: 0x3a0a1a, hatStyle: 0 },
    lines: ['Toco el piano cada noche. Los perros del pueblo aúllan. Yo lo tomo como un aplauso.', 'Cenamos a las nueve. Si un día quiere venir, traiga algo que no muerda.', 'El alcalde dice que el valle está en calma. El alcalde dice muchas cosas.'] },
  'ALCALDÍA': { k: 3, name: 'Alcaldía', paper: 0xe8d8a8, acc: 0x8a1a2a, theme: 'consistorio',
    who: 'Fermín, el secretario', look: { coat: 0x3a3a3a, hair: 0x8a8a8a, glasses: true, hasCloak: false, hatStyle: 0 },
    lines: ['El señor alcalde atiende fuera, en la escalinata. Dice que así le ve el pueblo.', 'Aquí se firman las licencias, los impuestos y las multas por criaturas sueltas. Sobre todo eso último.', 'Ese libro de actas tiene doscientos años. La última página está arrancada. Nadie sabe por qué.'] },
};
const MI22 = { cx0: 40, step: 40, cz: -360, W: 18, D: 14, H: 6 };
const _manor19_22 = manor19;
manor19 = function (st, dyn, L, x, z, w, d, o = {}) {
  const r = _manor19_22.apply(this, arguments);
  const M = MANOR22[o.label];
  if (M) {
    const y = NB19.y, fz = z + d / 2;
    M.ret = { x, z: fz + 2.6, yaw: Math.PI };
    hitbox(dyn, 2.4, 2.8, 1.0, x, y + 1.4, fz + .6, { label: () => manorOpen22(M) ? `${M.name} · entrar` : `${M.name} · llamar a la puerta`, action: () => enterManor22(M) });
  }
  return r;
};
function manorOpen22(M) { return M.theme === 'consistorio' ? !mayorHome19() : S.hour >= 8 && S.hour < 22; }
function enterManor22(M) {
  if (!manorOpen22(M)) { say(M.name, M.theme === 'consistorio' ? 'La alcaldía está cerrada. Vuelva mañana a partir de las ocho.' : 'Nadie abre. A estas horas los señores ya no reciben visitas.', 3); return; }
  ensure19(); SFX.door();
  fade(() => {
    if (inHouse != null) { clearHouseInterior(); inHouse = null; }
    clear19(); buildManor22(M); L19.in = 'manor'; L19.ret = M.ret;
    const cx = MI22.cx0 + M.k * MI22.step;
    teleport(cx, MI22.cz + MI22.D / 2 - 1.5, 0); player.y = 0;
    say(M.name, pick(['Un mayordomo le abre sin decir nada y le mira las botas.', 'Huele a cera, a flores y a dinero viejo.', 'Sus pasos resuenan en el mármol.']), 3);
  });
}
function buildManor22(M) {
  const g = L19.grp = new THREE.Group(), st = new THREE.Group(), L = COL.house;
  const { W, D, H } = MI22, cx = MI22.cx0 + M.k * MI22.step, cz = MI22.cz, N = cz - D / 2, Sz = cz + D / 2, Wx = cx - W / 2, Ex = cx + W / 2;
  const gold = ACC.gold, dark = 0x3a2414;
  // suelo de mármol, techo artesonado y paredes empapeladas
  bx(st, W, .12, D, m22('marble', .5, 0xffffff), cx, -.06, cz);
  bx(st, W, .12, D, 0xf4ecd8, cx, H + .06, cz);
  for (let i = -3; i <= 3; i++) bx(st, .25, .3, D, 0xe8dcc0, cx + i * W / 7, H - .15, cz);
  for (let j = -2; j <= 2; j++) bx(st, W, .3, .25, 0xe8dcc0, cx, H - .15, cz + j * D / 5);
  const pm = m22('damask', .5, M.paper);
  wall(st, L, W + .3, H, .3, pm, cx, H / 2, N - .15); wall(st, L, W + .3, H, .3, pm, cx, H / 2, Sz + .15);
  wall(st, L, .3, H, D, pm, Wx - .15, H / 2, cz); wall(st, L, .3, H, D, pm, Ex + .15, H / 2, cz);
  const wain = tmat('wainscot', .5, 0xd8b890);
  bx(st, W, 1.2, .06, wain, cx, .6, N + .03); bx(st, W, 1.2, .06, wain, cx, .6, Sz - .03); bx(st, .06, 1.2, D, wain, Wx + .03, .6, cz); bx(st, .06, 1.2, D, wain, Ex - .03, .6, cz);
  bx(st, W, .08, .1, gold, cx, 1.24, N + .06); bx(st, W, .08, .1, gold, cx, 1.24, Sz - .06); bx(st, .1, .08, D, gold, Wx + .06, 1.24, cz); bx(st, .1, .08, D, gold, Ex - .06, 1.24, cz);
  bx(st, W, .25, .2, 0xf0e8d8, cx, H - .12, N + .1); bx(st, W, .25, .2, 0xf0e8d8, cx, H - .12, Sz - .1); bx(st, .2, .25, D, 0xf0e8d8, Wx + .1, H - .12, cz); bx(st, .2, .25, D, 0xf0e8d8, Ex - .1, H - .12, cz);
  // ventanales con cortinas en los lados
  [-3.5, 1.5].forEach(dz => [[Wx + .04, 1], [Ex - .04, -1]].forEach(([wx, s]) => {
    const w2 = new THREE.Mesh(BOX, winMat); w2.scale.set(.05, 2.6, 1.4); w2.position.set(wx, 2.6, cz + dz); w2.userData.keep = true; g.add(w2);
    bx(st, .12, .12, 1.7, gold, wx + s * .05, 4.0, cz + dz);
    [-1, 1].forEach(e => bx(st, .1, 3.2, .45, M.acc, wx + s * .1, 2.4, cz + dz + e * .9));
  }));
  // puerta de salida
  bx(st, 2.2, 3.4, .14, 0xe0d8c8, cx, 1.7, Sz - .08); bx(st, .95, 3.0, .1, dark, cx - .5, 1.5, Sz - .16); bx(st, .95, 3.0, .1, dark, cx + .5, 1.5, Sz - .16);
  hitbox(g, 2.2, 3, .6, cx, 1.5, Sz - .4, { label: () => 'Salir al Barrio Alto', action: () => exit19() });
  // alfombra roja de la puerta a la escalinata
  const rug = (w, d, col, x, z) => { const r = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ map: TEX.fabric, color: col })); r.scale.set(w, .02, d); r.position.set(x, .012, z); r.userData.keep = true; g.add(r); };
  rug(2.4, D - 2.6, 0xb0202a, cx, cz + .9); bx(st, .08, .03, D - 2.6, gold, cx - 1.22, .02, cz + .9); bx(st, .08, .03, D - 2.6, gold, cx + 1.22, .02, cz + .9);
  // escalinata a la galería del fondo, con balaustrada
  const gy = 3.0, gd = 2.4;
  for (let s = 0; s < 10; s++) bx(st, 3.6, gy / 10 * (s + 1), .36, m22('marble', .5, 0xffffff), cx, gy / 20 * (s + 1), N + gd + 3.42 - s * .36);
  bx(st, W, .3, gd, 0xe8dcc0, cx, gy - .15, N + gd / 2);
  colBox(L, cx, N + gd + 1.8, 3.8, 3.8); colBox(L, cx, N + gd / 2, W, gd);
  for (let x2 = Wx + .4; x2 <= Ex - .4; x2 += .5) if (Math.abs(x2 - cx) > 1.9) bx(st, .1, .9, .1, 0xf0e8d8, x2, gy + .45, N + gd - .1);
  bx(st, W, .12, .2, 0xf0e8d8, cx, gy + .95, N + gd - .1);
  [-1, 1].forEach(s => { for (let k = 0; k < 10; k++) bx(st, .1, .9, .1, 0xf0e8d8, cx + s * 1.9, k * .3 + .45, N + gd + 3.5 - k * .36); bx(st, .3, 1.4, .3, 0xf0e8d8, cx + s * 1.9, .7, N + gd + 3.75); bx(st, .4, .3, .4, gold, cx + s * 1.9, 1.5, N + gd + 3.75); });
  // armaduras a los lados de la escalinata
  [-1, 1].forEach(s => { const ax = cx + s * 2.8, az = N + gd + 3.2; bx(st, .7, .2, .7, 0x5a5a60, ax, .1, az); bx(st, .5, .9, .3, 0xb8bcc4, ax, .75, az); bx(st, .6, .8, .35, 0xc8ccd4, ax, 1.6, az); bx(st, .35, .4, .35, 0xc8ccd4, ax, 2.2, az); bx(st, .05, 2.2, .05, 0x6a4a2a, ax + s * .45, 1.4, az); bx(st, .2, .3, .03, 0xc8ccd4, ax + s * .45, 2.5, az); colBox(L, ax, az, .8, .8); });
  // gran retrato del fundador de la casa en la galería
  bx(st, 3.0, 2.2, .1, gold, cx, gy + 1.9, N + .08); picMesh(st, paintTex[M.k % 3], 2.6, 1.8, cx, gy + 1.9, N + .15, 0);
  // chimenea de mármol en la pared oeste, con fuego y cuadro encima
  const fxp = Wx + .45, fzp = cz + .2;
  bx(st, .9, 2.0, 2.8, m22('marble', 1, 0xffffff), fxp, 1.0, fzp); bx(st, .4, 1.0, 1.6, 0x1a1210, fxp + .3, .6, fzp); bx(st, .3, .5, 1.1, 0xff6a1a, fxp + .4, .35, fzp, .9);
  bx(st, 1.1, .15, 3.1, 0xf0e8d8, fxp + .1, 2.05, fzp);
  bx(st, .1, 1.6, 2.2, gold, Wx + .08, 3.3, fzp); picMesh(st, paintTex[(M.k + 1) % 3], 1.9, 1.3, Wx + .15, 3.3, fzp, Math.PI / 2);
  const fl = new THREE.PointLight(0xff9a40, 1.0, 10); fl.position.set(fxp + 1.4, 1, fzp); g.add(fl); L19.fire = fl;
  colBox(L, fxp, fzp, 1.0, 3.0);
  // sofás frente a la chimenea y mesita
  [[-1.6, 0], [1.6, Math.PI]].forEach(([dz]) => { const sx = fxp + 2.6, sz = fzp + dz; bx(st, 2.2, .45, .9, M.acc, sx, .35, sz); bx(st, 2.2, .7, .2, M.acc, sx, .85, sz + Math.sign(dz) * .4); bx(st, .2, .6, .9, M.acc, sx - 1.05, .6, sz); bx(st, .2, .6, .9, M.acc, sx + 1.05, .6, sz); colBox(L, sx, sz, 2.3, 1.0); });
  bx(st, 1.2, .08, .8, dark, fxp + 2.6, .5, fzp); bx(st, 1.0, .45, .6, dark, fxp + 2.6, .23, fzp); bx(st, .2, .25, .2, 0xe8e0d0, fxp + 2.6, .66, fzp); bx(st, .3, .3, .3, 0xd04a6a, fxp + 2.6, .9, fzp); colBox(L, fxp + 2.6, fzp, 1.3, .9);
  rug(4.2, 4.4, M.acc, fxp + 2.6, fzp);
  // lámparas de araña
  [cz - 1.5, cz + 3.5].forEach(lz => {
    bx(st, .05, 1.2, .05, gold, cx, H - .6, lz);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.8, .05, 6, 16), mat(gold)); ring.rotation.x = Math.PI / 2; ring.position.set(cx, H - 1.25, lz); st.add(ring);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bx(st, .06, .2, .06, 0xf8f0e0, cx + Math.cos(a) * .8, H - 1.1, lz + Math.sin(a) * .8); bx(st, .05, .08, .05, 0xffd060, cx + Math.cos(a) * .8, H - .96, lz + Math.sin(a) * .8, 1); }
    const pl = new THREE.PointLight(0xffe0a8, .85, 16); pl.position.set(cx, H - 1.4, lz); g.add(pl);
  });
  // macetas grandes en las esquinas
  [[Wx + .8, Sz - .8], [Ex - .8, Sz - .8]].forEach(([px, pz]) => { bx(st, .7, .7, .7, 0xe8e0d0, px, .35, pz); bx(st, .9, 1.4, .9, 0x2f6a32, px, 1.4, pz); bx(st, .6, .6, .6, 0x3a7a3a, px, 2.3, pz); colBox(L, px, pz, .8, .8); });
  // la zona de cada casa, en el lado este
  const tx = Ex - 3.2;
  if (M.theme === 'biblioteca') {
    for (let k = 0; k < 3; k++) { const bz = cz - 3.5 + k * 3.0; bx(st, .5, 4.2, 2.6, dark, Ex - .3, 2.1, bz); for (let r = 0; r < 6; r++) for (let b = 0; b < 9; b++) bx(st, .3, .5, .22, pick([0x8a1a2a, 0x1a3a6a, 0x2a5a2a, 0x6a4a1a, 0x4a2a5a, 0xc8a040]), Ex - .5, .45 + r * .65, bz - 1.1 + b * .27); colBox(L, Ex - .3, bz, .6, 2.7); }
    const gb = new THREE.Mesh(new THREE.SphereGeometry(.45, 12, 8), mat(0x3a7ab0)); gb.position.set(tx, 1.35, cz - 1); st.add(gb); bx(st, .1, .8, .1, gold, tx, .5, cz - 1); bx(st, .6, .06, .6, dark, tx, .1, cz - 1); colBox(L, tx, cz - 1, .8, .8);
    bx(st, .06, 1.4, .06, dark, tx + 1.2, .7, cz + 3.5); const tel = bx(st, .16, .16, 1.3, gold, tx + 1.2, 1.5, cz + 3.4); tel.rotation.x = -.5; tel.rotation.order = 'YXZ'; tel.rotation.y = .9;
    bx(st, 1.0, .5, .9, M.acc, tx - .6, .3, cz + 1.6); bx(st, 1.0, .7, .2, M.acc, tx - .6, .8, cz + 2.0); colBox(L, tx - .6, cz + 1.6, 1.1, 1.0);
  } else if (M.theme === 'invernadero') {
    for (let k = 0; k < 3; k++) { const bz = cz - 3.6 + k * 3.0; bx(st, 1.0, .6, 2.4, 0x7a4a2a, Ex - .7, .3, bz); for (let p = 0; p < 4; p++) { const c = pick([0x3a8a3a, 0x2f6a32, 0x5aa04a]); bx(st, .4, .5 + Math.random() * .8, .4, c, Ex - .7, .9, bz - .9 + p * .6); if (Math.random() < .6) bx(st, .18, .18, .18, pick([0xd04a6a, 0xe8c040, 0xa060d0, 0xf08030]), Ex - .7, 1.5, bz - .9 + p * .6); } colBox(L, Ex - .7, bz, 1.1, 2.5); }
    const cg = grp(st, tx, 0, cz + 2.4); bx(cg, .6, .8, .6, 0xe8e0d0, 0, .4, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; bx(cg, .04, 1.4, .04, gold, Math.cos(a) * .45, 1.5, Math.sin(a) * .45); }
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.47, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(gold)); dome.position.set(0, 2.2, 0); cg.add(dome); bx(cg, .9, .06, .9, gold, 0, .82, 0);
    bx(cg, .08, .4, .04, 0xff7a20, 0, 1.2, 0, .9); colBox(L, tx, cz + 2.4, .9, .9);
    const fe = new THREE.PointLight(0xff8a30, .5, 3); fe.position.set(tx, 1.3, cz + 2.4); g.add(fe);
    bx(st, 2.0, .08, 1.0, 0xf0e8d8, tx - .6, .78, cz - 1.8); bx(st, .1, .78, .1, 0xf0e8d8, tx - .6, .39, cz - 1.8); for (let i = 0; i < 3; i++) bx(st, .2, .25, .2, 0x6a9a5a, tx - 1.2 + i * .6, .95, cz - 1.8); colBox(L, tx - .6, cz - 1.8, 2.1, 1.1);
  } else if (M.theme === 'musica') {
    const px = tx - .2, pz = cz - 2.2;
    bx(st, 1.6, .5, 2.4, 0x111111, px, 1.0, pz); bx(st, 1.6, .06, 2.4, 0x1a1a1a, px - .1, 1.6, pz - .3).rotation.z = -.6;
    [[-.6, -1], [.6, -1], [0, 1]].forEach(([a, b]) => bx(st, .12, .8, .12, 0x111111, px + a, .4, pz + b));
    bx(st, 1.4, .08, .3, 0xf8f8f8, px, 1.12, pz + 1.3); for (let i = 0; i < 9; i++) bx(st, .06, .04, .16, 0x111111, px - .6 + i * .15, 1.17, pz + 1.25);
    bx(st, .7, .5, .45, M.acc, px, .25, pz + 2.0); colBox(L, px, pz, 1.8, 2.8);
    const hp = grp(st, tx + 1.6, 0, cz - 4.2); bx(hp, .4, .3, .6, gold, 0, .15, 0); bx(hp, .12, 1.9, .12, gold, 0, 1.2, -.25); bx(hp, .12, .12, .9, gold, 0, 2.1, .1); for (let i = 0; i < 6; i++) bx(hp, .02, 1.6 - i * .2, .02, 0xf8f0e0, 0, 1.0 + i * .08, -.15 + i * .1); colBox(L, tx + 1.6, cz - 4.2, .7, .8);
    const dz0 = cz + 2.6; bx(st, 2.0, .1, 4.2, dark, tx - .3, .82, dz0); [[-.8, -1.8], [.8, -1.8], [-.8, 1.8], [.8, 1.8]].forEach(([a, b]) => bx(st, .12, .8, .12, dark, tx - .3 + a, .4, dz0 + b));
    bx(st, 1.6, .02, 3.8, 0xf8f4ec, tx - .3, .88, dz0); [-1.2, 0, 1.2].forEach(b => { bx(st, .14, .5, .14, gold, tx - .3, 1.15, dz0 + b); bx(st, .05, .14, .05, 0xffd060, tx - .3, 1.47, dz0 + b, 1); });
    for (let i = 0; i < 3; i++) [-1, 1].forEach(s => { bx(st, .5, .1, .5, M.acc, tx - .3 + s * 1.35, .5, dz0 - 1.3 + i * 1.3); bx(st, .1, .9, .5, dark, tx - .3 + s * 1.6, .9, dz0 - 1.3 + i * 1.3); });
    colBox(L, tx - .3, dz0, 3.4, 4.4);
  } else {
    // consistorio: mesa del pleno, estrado con el escritorio del alcalde, banderas y mapa del valle
    const tz = cz + 1.8; bx(st, 1.8, .1, 5.0, dark, tx - .6, .82, tz); [[-.7, -2.2], [.7, -2.2], [-.7, 2.2], [.7, 2.2]].forEach(([a, b]) => bx(st, .14, .8, .14, dark, tx - .6 + a, .4, tz + b));
    bx(st, 1.4, .02, 4.6, 0x2a5a3a, tx - .6, .88, tz);
    for (let i = 0; i < 4; i++) [-1, 1].forEach(s => { bx(st, .55, .1, .55, 0x8a1a2a, tx - .6 + s * 1.3, .52, tz - 1.8 + i * 1.2); bx(st, .1, 1.2, .55, dark, tx - .6 + s * 1.6, 1.05, tz - 1.8 + i * 1.2); });
    for (let i = 0; i < 4; i++) { bx(st, .5, .04, .35, 0xf4ecd8, tx - .6, .9, tz - 1.8 + i * 1.2); bx(st, .03, .2, .03, 0x1a1a1a, tx - .4, 1.0, tz - 1.7 + i * 1.2); }
    colBox(L, tx - .6, tz, 3.4, 5.2);
    bx(st, 4.0, .3, 2.6, 0x6a3a1a, tx + .6, .15, cz - 3.8); bx(st, 2.6, .9, 1.1, dark, tx + .6, .75, cz - 3.6); bx(st, 2.7, .08, 1.2, 0x2a1a0a, tx + .6, 1.24, cz - 3.6);
    bx(st, .9, .9, .5, 0x8a1a2a, tx + .6, .9, cz - 4.5); bx(st, 1.0, 1.9, .15, 0x8a1a2a, tx + .6, 1.6, cz - 4.8); bx(st, .4, .4, .05, gold, tx + .6, 2.4, cz - 4.7);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .1, 10), mat(gold)); seal.position.set(tx + .2, 1.33, cz - 3.5); st.add(seal);
    bx(st, .7, .1, .5, 0x7a2d14, tx + 1.0, 1.33, cz - 3.5); colBox(L, tx + .6, cz - 3.8, 4.0, 2.6);
    hitbox(g, 2.8, 1.4, 1.4, tx + .6, 1.0, cz - 3.6, { label: () => '📜 Libro de actas del pueblo · leer', action: actas22 });
    [-1, 1].forEach(s => { const fx = tx + .6 + s * 2.4; bx(st, .08, 3.6, .08, gold, fx, 1.8, cz - 5.0); bx(st, .04, 1.6, 1.0, s < 0 ? 0x8a1a2a : 0xd8c860, fx, 2.7, cz - 4.5); bx(st, .05, .4, .4, s < 0 ? 0xd8c860 : 0x8a1a2a, fx + .01, 2.8, cz - 4.5); });
    bx(st, .08, 2.2, 3.4, 0x6a4a2a, Ex - .06, 3.0, cz + 1.8);
    const mapT = canvasTex(128, 96, (x) => { x.fillStyle = '#e8d8a8'; x.fillRect(0, 0, 128, 96); x.fillStyle = '#8a8378'; x.beginPath(); x.moveTo(0, 0); x.lineTo(128, 0); x.lineTo(128, 22); x.lineTo(60, 30); x.lineTo(0, 18); x.fill(); x.fillStyle = '#7cb85a'; x.fillRect(0, 34, 128, 26); x.fillStyle = '#4a90c8'; for (let i = 0; i < 128; i++) x.fillRect(i, 72 + Math.sin(i / 12) * 5, 1, 4); x.fillStyle = '#8a3a1a'; for (let i = 0; i < 8; i++) x.fillRect(40 + i * 7, 40 + (i % 2) * 6, 5, 4); x.fillStyle = '#c03030'; x.fillRect(62, 44, 4, 4); x.strokeStyle = '#5a3a14'; x.lineWidth = 3; x.strokeRect(1, 1, 126, 94); }, false);
    picMesh(st, mapT, 3.1, 1.9, Ex - .13, 3.0, cz + 1.8, -Math.PI / 2);
  }
  // el señor o la señora de la casa, junto a la chimenea
  const npc = makePerson(M.look); npc.position.set(fxp + 2.6, 0, fzp + 3.2); npc.rotation.y = Math.PI * .85; g.add(npc);
  hitbox(g, 1.2, 2.2, 1.2, fxp + 2.6, 1.1, fzp + 3.2, { label: () => `${M.who} · hablar`, action: () => say(M.who, M.lines[(M.n = ((M.n || 0) + 1) % M.lines.length)], 5) });
  colBox(L, fxp + 2.6, fzp + 3.2, .8, .8);
  g.add(_mergeGroup17(st)); scene.add(g);
}
function actas22() {
  openModal(`<h2>📜 Libro de actas del pueblo</h2>
    <p class="lorep">«Año del Fundador. Se acuerda levantar la valla de la montaña "para que nada baje ni nada suba".»</p>
    <p class="lorep">«Se prohíbe por bando hablar en la plaza de lo que hay en el valle. Multa: diez monedas.»</p>
    <p class="lorep">«Se nombra guarda del valle a Teodoro. ...» (el resto de la línea está tachado con tinta)</p>
    <p class="lorep">La última página está arrancada. En el borde aún se ve media palabra: «…lion».</p>
    <p>Día ${S.day} · licencias de clínica en regla: <b>1</b> (la suya).</p>`);
}
if (/[?&]manor22=(\d)/.test(location.search)) window.addEventListener('load', () => setTimeout(() => {
  const k = +location.search.match(/manor22=(\d)/)[1], M = Object.values(MANOR22).find(m => m.k === k);
  S.hour = 12; ensure19(); clear19(); buildManor22(M); L19.in = 'manor'; L19.ret = M.ret;
  const v = location.search.match(/v22=([-\d.]+),([-\d.]+),([-\d.]+),([-\d.]+)/), cx = MI22.cx0 + k * MI22.step;
  if (v) { teleport(cx + +v[1], MI22.cz + +v[2], +v[3]); player.pitch = +v[4]; } else teleport(cx, MI22.cz + MI22.D / 2 - 1.5, 0);
  player.y = 0;
}, 600));
function out22(s) { let d = document.getElementById('j22out'); if (!d) { d = document.createElement('pre'); d.id = 'j22out'; document.body.appendChild(d); } d.textContent += s + '\n'; }
if (/[?&]j22test=manor/.test(location.search)) window.addEventListener('load', () => setTimeout(() => {
  S.hour = 12; const M = MANOR22['CASA DE LOS AYALA'];
  const hb = INTERACT.filter(m => m.userData.it && /Ayala/.test(m.userData.it.label())); out22('hitbox fuera: ' + hb.length + ' ' + (hb[0] && hb[0].userData.it.label()));
  hb[0].userData.it.action();
  setTimeout(() => { out22('dentro: ' + L19.in + ' ' + player.x.toFixed(1) + ',' + player.z.toFixed(1)); exit19();
    setTimeout(() => out22('fuera: ' + L19.in + ' ' + player.x.toFixed(1) + ',' + player.z.toFixed(1) + ' y=' + player.y.toFixed(1)), 1500); }, 1500);
}, 800));

/* =====================================================================
   J10 · la valla del camino al valle se une a las columnas del arco (x = 52 y 64) y el empedrado llega hasta ellas
   ===================================================================== */
const _buildValleyRoad22 = buildValleyRoad;
buildValleyRoad = function () {
  _buildValleyRoad22.apply(this, arguments);
  const st = new THREE.Group(), L = COL.town, z0 = SHELF_S + 2;   // primer poste de la valla del camino (i = 3)
  // empedrado entre las columnas: del arco al arranque del camino
  bx(st, 11.2, .1, 2.6, tmat('stone', .5), PASS_X, .0, 32.7);
  [-1, 1].forEach(s => {
    const px = PASS_X + s * 5.6, pz = 33.6;                  // cara interior de cada columna
    const fx = roadX(z0) + s * 3.8, fz = z0;
    const fy = fz <= SHELF_S ? 0 : meshH(fx, fz);
    bx(st, .14, 1.4, .14, 0x5a3820, fx, fy + .45, fz);
    const len = Math.hypot(fx - px, fz - pz);
    [.95, .5].forEach(hy => { const r = bx(st, .08, .08, len, 0x7a4e2a, (px + fx) / 2, hy + fy / 2, (pz + fz) / 2); r.lookAt(fx, hy + fy, fz); });
    for (let k = 0; k <= 6; k++) { const t = k / 6; colBox(L, px + (fx - px) * t, pz + (fz - pz) * t, .55, .55, 'j10'); }
    // y un trozo de colisión pegado a la columna por fuera, para no colarse rozándola
    colBox(L, PASS_X + s * 6.4, 34.4, 1.2, 1.6, 'j10');
  });
  townDyn.add(mergeGroup(st));
};
if (/[?&]j22test=hut/.test(location.search)) window.addEventListener('load', () => setTimeout(() => {
  const h = FARM_HOUSES[2]; player.x = h.x; player.z = h.z + 5; player.yaw = 0; const log = []; keys.KeyW = true;
  for (let i = 0; i < 140; i++) { movePlayer(1 / 20); if (i % 10 === 0) log.push(i + ':' + player.x.toFixed(2) + ',' + player.z.toFixed(2) + ' y' + player.y.toFixed(2)); if (log.length > 30) break; }
  out22('casa ' + h.x + ',' + h.z + ' doorZ ' + h.doorZ + ' fy ' + h.fy + ' th(out) ' + terrainH(h.x, h.z + 4).toFixed(2) + '\n' + log.join(' '));
  out22('blocks near door: ' + COL.town.filter(c => c.x1 < h.x + 1 && c.x2 > h.x - 1 && c.z1 < h.doorZ + 1.5 && c.z2 > h.doorZ - 1.5).map(c => [c.x1, c.x2, c.z1, c.z2].map(v => v.toFixed(2)).join('/') + (c.tag || '')).join(' | '));
}, 800));

/* =====================================================================
   J11 · se entra en las casas campesinas y el molino: el suelo de dentro está más alto que la tierra
   de fuera y walkBlocked lo tomaba por cuesta empinada. Delante de cada puerta: umbral transitable y rampa suave.
   ===================================================================== */
function farmDoorZone22(x, z) {
  if (typeof FARM_BLD === 'undefined') return null;
  for (const b of FARM_BLD) { const cx = (b.x1 + b.x2) / 2; if (Math.abs(x - cx) < 1.1 && z > b.z2 - 1.2 && z < b.z2 + 2.2) return b; }
  return null;
}
const _walkBlocked22 = walkBlocked;
walkBlocked = function (nx, nz, ox, oz) {
  if (oz > -200 && (farmDoorZone22(nx, nz) || farmDoorZone22(ox, oz)) && (farmDoorZone22(nx, nz) || farmBldAt(nx, nz))) return false;
  return _walkBlocked22(nx, nz, ox, oz);
};
// altura suave en la rampa: de la tierra al suelo de tablas en 2 m
const _groundY22 = groundY;
groundY = function (x, z) {
  const b = farmDoorZone22(x, z);
  if (b && z > b.z2) { const t = clamp((z - b.z2) / 2.2, 0, 1), out = _groundY22(x, b.z2 + 2.2); return lerp(b.fy, Math.min(out, b.fy), t); }
  return _groundY22(x, z);
};

/* =====================================================================
   J12 · el río (la «laguna» del valle): cauce y orillas tallados a la altura del agua (VALLEY_Y − .6).
   Antes el cauce era relativo al ruido del terreno: en unos sitios el agua flotaba y en otros asomaba la tierra.
   ===================================================================== */
const RIV22 = { y: VALLEY_Y - .6, W: 6, bank: 5 };
const _terrainH22 = terrainH;
terrainH = function (x, z) {
  let h = _terrainH22(x, z);
  if (z < SHELF_S + 40 || z > 175 || Math.abs(x) < 6.5 || Math.abs(x) > 134) return h;
  const r = Math.abs(z - 132 - Math.sin(x * .025) * 14);
  if (r > RIV22.W + RIV22.bank) return h;
  const brd = Math.abs(x) < 9 ? clamp((Math.abs(x) - 6.5) / 2.5, 0, 1) : 1;   // junto al puente, se funde con lo de antes
  let t;
  if (r < RIV22.W - .8) t = RIV22.y - .5 - (RIV22.W - .8 - r) * .06;          // lecho poco hondo, siempre bajo el agua (se puede vadear)
  else if (r < RIV22.W + .6) t = lerp(RIV22.y - .5, RIV22.y + .25, (r - RIV22.W + .8) / 1.4);   // orilla que corta el agua justo en el borde
  else { const k = ease((r - RIV22.W - .6) / (RIV22.bank - .6)); t = lerp(RIV22.y + .25, Math.max(h, RIV22.y + .25), k); }
  return lerp(h, t, brd);
};

/* =====================================================================
   J13 · Nessie no pasa por debajo/encima del puente (x = 0): da la vuelta antes y nunca aparece cerca
   ===================================================================== */
const _updNessieRiver22 = updNessieRiver;
updNessieRiver = function (dt) {
  const N = NES, B = 16;
  if (Math.abs(N.x) < B && N.phase !== 'swim') N.x = (N.x < 0 ? -1 : 1) * (B + rnd(2, 40));   // reaparece lejos del puente
  if (N.phase === 'swim' && !N.freeze && Math.abs(N.x) < B + 2 && N.x * N.dir < 0) N.dir = -N.dir;
  _updNessieRiver22(dt);
  if (Math.abs(N.x) < B && !N.freeze) N.x = (N.x < 0 ? -1 : 1) * B;
};

/* =====================================================================
   J14 · pinos flotando en los bordes del barranco: pine() usaba terrainH (la altura exacta), pero lo que se ve
   es la malla de 4 m (meshH). En los cortados la diferencia es de metros. Ahora: si el suelo visible bajo la copa
   es un cortado, no se planta; si no, el pino se asienta en el punto más bajo de la malla bajo el tronco.
   ===================================================================== */
const _pine22 = pine;
pine = function (st, x, z, s = 1) {
  const r = 1.1 * s, hs = [meshH(x, z), meshH(x + r, z), meshH(x - r, z), meshH(x, z + r), meshH(x, z - r)];
  const lo = Math.min(...hs), hi = Math.max(...hs);
  if (hi - lo > 1.5 * s || Math.abs(terrainH(x, z) - hs[0]) > 1.2) return;
  // en el borde de un cortado (a 4,5 m cae más de 4 m) tampoco: desde abajo parece que flota
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; if (hs[0] - meshH(x + Math.cos(a) * 4.5, z + Math.sin(a) * 4.5) > 4) return; }                       // cortado: fuera
  const tmp = new THREE.Group(); const res = _pine22(tmp, x, z, s);
  const dy = Math.min(hs[0], terrainH(x, z)) - terrainH(x, z) - Math.max(0, hs[0] - lo) * .5;
  while (tmp.children.length) { const c = tmp.children[0]; c.position.y += dy; st.add(c); }
  return res;
};
if (/[?&]j22dbg=pinos/.test(location.search)) { const _p = pine; pine = function (st, x, z, s) { if (Math.hypot(x + 49, z - 130) < 45) out22('pino ' + x.toFixed(1) + ',' + z.toFixed(1) + ' s' + (+s).toFixed(2) + ' th' + terrainH(x, z).toFixed(1) + ' mh' + meshH(x, z).toFixed(1) + ' cam-ang ' + Math.atan2(x + 49.1, z - 129.6).toFixed(2)); return _p.apply(this, arguments); }; }
if (/[?&]j22ray=([-\d.]+),([-\d.]+)/.test(location.search)) window.addEventListener('load', () => setTimeout(() => {
  const m = location.search.match(/j22ray=([-\d.]+),([-\d.]+)/), rc = new THREE.Raycaster();
  camera.updateMatrixWorld(); rc.setFromCamera(new THREE.Vector2(+m[1], +m[2]), camera);
  rc.intersectObjects(scene.children, true).slice(0, 4).forEach(h => out22('hit ' + (h.object.geometry.type) + ' ' + (h.object.parent && h.object.parent.name) + ' ' + h.point.x.toFixed(1) + ',' + h.point.y.toFixed(1) + ',' + h.point.z.toFixed(1) + ' col ' + (h.object.material.color ? h.object.material.color.getHexString() : '?') + ' th ' + terrainH(h.point.x, h.point.z).toFixed(1) + ' mh ' + meshH(h.point.x, h.point.z).toFixed(1)));
}, 3000));
if (/[?&]j22test=staff/.test(location.search)) window.addEventListener('load', () => setTimeout(() => {
  try { openStaff(); } catch (e) { out22('ERR ' + e.message + ' ' + String(e.stack).slice(0, 300)); }
  const bs = [...document.querySelectorAll('#mbox [data-hire]')]; out22('len ' + document.getElementById('mbox').innerHTML.length + ' errs ' + JSON.stringify(window.__vmErr || []).slice(0, 400));
  out22('cands ' + JSON.stringify(S.candidates).slice(0, 300) + ' html ' + document.getElementById('mbox').innerHTML.replace(/<[^>]+>/g, ' ').slice(0, 600));
  out22('rooms ' + JSON.stringify(S.rooms) + ' max ' + maxStaffSlots() + ' staff ' + S.staff.length + ' ui ' + ui);
  bs.forEach(b => out22('btn ' + b.textContent + ' dis ' + b.disabled));
  const ok = bs.find(b => !b.disabled); if (ok) { ok.click(); out22('tras click staff ' + S.staff.length); }
  // ¿qué hay encima del botón? (algo tapando los clics)
  if (bs[0]) { const r = bs[0].getBoundingClientRect(), el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); out22('encima: ' + (el && (el.id || el.className || el.tagName))); }
}, 1500));

/* =====================================================================
   J21 · la ladera asomaba por el suelo de las salas del fondo: la malla del terreno (celdas de 4 m) interpolaba
   la montaña hacia dentro. Bajo la clínica y una celda más allá, el terreno no pasa de −0,06.
   ===================================================================== */
const _terrainH22b = terrainH;
terrainH = function (x, z) {
  const h = _terrainH22b(x, z), m = TER_S + .3;
  if (x > GRID.x0 - m && x < GRID.x0 + GRID.cols * GRID.size + m && z < GRID.zf + m && z > GRID.zf - GRID.rows * GRID.size - m) return Math.min(h, -.06);
  return h;
};
if (/[?&]j22test=suelo/.test(location.search)) window.addEventListener('load', () => setTimeout(() => {
  let mx = -99, at = ''; for (let x = GRID.x0; x <= GRID.x0 + GRID.cols * GRID.size; x += .5) for (let z = GRID.zf - GRID.rows * GRID.size; z <= GRID.zf; z += .5) { const h = meshH(x, z); if (h > mx) { mx = h; at = x + ',' + z; } }
  out22('max meshH bajo la clínica: ' + mx.toFixed(3) + ' en ' + at);
}, 800));
if (/[?&]j22test=errores/.test(location.search)) window.addEventListener('load', () => setTimeout(() => out22('ERRORES: ' + JSON.stringify(window.__vmErr || []).slice(0, 800) + ' modo ' + mode), 4000));
