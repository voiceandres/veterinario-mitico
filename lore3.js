'use strict';
/* =========================================================
   VETERINARIO MÍTICO · lore 3 (fase A)
   Cámara a la altura de los ojos, salto, bocadillos de diálogo,
   forrajería, faroles siempre encendidos, camino del valle empedrado.
   ========================================================= */
const EYE = 1.9;   // altura de los ojos de los aldeanos

/* ---------------- cámara a la altura de los ojos y salto ---------------- */
const jump = { y: 0, v: 0 };
addEventListener('keydown', e => {
  if (e.code !== 'Space' || mode !== 'play' || ui || driving) return;
  e.preventDefault();
  if (jump.y <= .001) { jump.v = 4.6; beep(220, .06, 'triangle', .02); }
});
const _movePlayer3 = movePlayer;
movePlayer = function (dt) {
  _movePlayer3(dt);
  if (driving) { camera.position.y += .2; return; }
  jump.v -= 13 * dt; jump.y = Math.max(0, jump.y + jump.v * dt); if (jump.y === 0) jump.v = 0;
  camera.position.y += (EYE - 1.65) + jump.y;
};

/* ---------------- bocadillos de diálogo sobre la cabeza ---------------- */
let dlg = null;   // { w, lines, i, el, shown, t }
function bubbleEl() {
  let el = $('#bubble');
  if (!el) { el = document.createElement('div'); el.id = 'bubble'; document.body.appendChild(el); }
  return el;
}
function startDialog(w, lines) {
  endDialog();
  w.wait = 9999; w.chatGo = null; w.approach = null; w.flee = 0;
  faceTo(w.p, player.x, player.z);
  dlg = { w, lines, i: 0, shown: 0, el: bubbleEl(), t: 0 };
  showLine();
}
function showLine() {
  if (!dlg) return;
  const l = dlg.lines[dlg.i];
  dlg.shown = 0; dlg.t = 0;
  dlg.el.classList.add('on');
  murmur(dlg.w.name, l, 1);
}
function advanceDialog() {
  if (!dlg) return false;
  const l = dlg.lines[dlg.i];
  if (dlg.shown < l.length) { dlg.shown = l.length; return true; }   // primer toque: termina de escribir
  dlg.i++;
  if (dlg.i >= dlg.lines.length) endDialog(); else showLine();
  return true;
}
function endDialog() {
  if (!dlg) return;
  dlg.w.wait = 1.5; dlg.el.classList.remove('on'); dlg = null;
}
function updDialog(dt) {
  if (!dlg) return;
  const w = dlg.w, pos = w.p.position;
  if (pos.distanceTo(new THREE.Vector3(player.x, 0, player.z)) > 6 || ui) { endDialog(); return; }
  faceTo(w.p, player.x, player.z); w.wait = 9999;
  const l = dlg.lines[dlg.i];
  dlg.t += dt; dlg.shown = Math.min(l.length, Math.floor(dlg.t * 38));
  const more = dlg.i < dlg.lines.length - 1;
  dlg.el.innerHTML = `<b>${w.name}${w.job ? ' · ' + w.job : ''}</b><span>${l.slice(0, dlg.shown)}</span><i>${dlg.shown < l.length ? '' : more ? 'E ▸' : 'E ✕'}</i>`;
  _v.copy(pos).add(new THREE.Vector3(0, 2.55, 0)).project(camera);
  const vis = _v.z < 1;
  dlg.el.style.display = vis ? '' : 'none';
  dlg.el.style.left = ((_v.x + 1) / 2 * innerWidth) + 'px'; dlg.el.style.top = ((1 - _v.y) / 2 * innerHeight) + 'px';
}
const _interact3 = interact;
interact = function () { if (dlg) { advanceDialog(); return; } _interact3(); };
canvas.addEventListener('mousedown', e => { if (dlg && locked() && e.button === 0) { /* el clic ya avanza vía interact */ } });

// diálogos con varias frases: saludo + tema + remate
const SALUDOS = ['¡Buenas, doctor!', '¡Ah, el de las bestias!', 'Buenos días nos dé el cielo.', '¿Qué se le ofrece?', 'Hombre, el veterinario.', '¡Cuánto tiempo!'];
const REMATES = ['En fin, cosas del pueblo.', 'No le digas a nadie que te lo he contado.', 'Bueno, que se me enfría el caldo.', 'Ve con cuidado por el barranco.', '¡Que tengas buen día!'];
talkVillager = function (w) {
  ensureLore();
  const tier = stressTier();
  if (tier >= 3 && Math.random() < .6) { startDialog(w, [pick(FLEE_LINES)]); later(() => { endDialog(); w.flee = 3; }, 1800); SFX.angry(); return; }
  const r = Math.random();
  const nextClue = ANGEL_PISTAS.find(c => !S.clues.includes(c));
  let main;
  if (lastCreation && T - lastCreation.t < 240 && r < .4) main = [pick(CREA_LINES).replace('{c}', lastCreation.name)];
  else if (nextClue && r < .62) { main = [nextClue]; addClue(nextClue); }
  else if (tier >= 1 && r < .78) main = [pick(STRESS_LINES[tier === 1 ? 'low' : tier === 2 ? 'mid' : 'high'])];
  else if (w.petSp && r < .92) { main = [petChisme(w.petSp)]; SFX.creature(w.petSp, 'happy'); }
  else main = [pick(CHARLA_NORMAL)];
  const lines = [pick(SALUDOS), ...main];
  if (Math.random() < .55) lines.push(pick(REMATES));
  startDialog(w, lines);
};
// las charlas que te dan los que se acercan también van en bocadillo
const _updVillagers3 = updVillagers;
updVillagers = function (dt) {
  for (const w of walkers) if (w.approach && w.p.position.distanceTo(new THREE.Vector3(player.x, 0, player.z)) <= 2.2 && !dlg) {
    const tier = stressTier();
    const line = w.approach.crea && lastCreation ? pick(CREA_LINES).replace('{c}', lastCreation.name) : (tier >= 1 ? pick(STRESS_LINES[tier === 1 ? 'low' : tier === 2 ? 'mid' : 'high']) : pick(CHARLA_NORMAL));
    w.approach = null; startDialog(w, ['¡Eh, espera un momento!', line]);
  }
  if (dlg) { const w = dlg.w; const keep = w.wait; _updVillagers3(dt); w.wait = keep; } else _updVillagers3(dt);
};
// el cuadro de texto de abajo solo para avisos sin aldeano (casas, carro, sótano, Vaelion)
const _say3 = say;
say = function (who, text, life) { _say3(who, text, life); const el = $('#talk'); if (el) el.style.bottom = '150px'; };

/* ---------------- forrajería (sustituye a la herbolaria) ---------------- */
STALL_TEXT.forrajeria = ['🌾 Forrajería de Mencía', '«Pienso, grano y heno para bestias de todos los tamaños. Y lavanda, que calma a cualquiera.»'];
const _stallItems3 = stallItems;
stallItems = function (id) {
  if (id !== 'forrajeria') return _stallItems3(id);
  ensureItems();
  const it = [], buy = (n, d, c, f, dis) => it.push({ n, d, c, f, dis });
  buy('🥕 Pienso de calidad', 'Hoy los pacientes llegan con +15 de salud.', 35, () => { S.today.pienso = true; }, S.today.pienso && 'Ya repartido hoy');
  buy('🌾 Grano dorado', 'La próxima cría en el corral tiene más probabilidad de mutar.', 60, () => { S.items.grano = (S.items.grano || 0) + 1; });
  buy('🪻 Saquito de lavanda', 'Para la sala de espera: hoy los clientes aguantan un 25% más.', 30, () => { S.today.lavanda = true; }, S.today.lavanda && 'Ya puesta hoy');
  buy('🧺 Heno limpio para las jaulas', 'Las criaturas ingresadas descansan mejor: +2 de fama al recogerlas hoy.', 25, () => { S.today.heno = true; S.pop = clamp(S.pop + 1, 0, 100); }, S.today.heno && 'Ya cambiado hoy');
  return it;
};
const _spawnPatient3 = spawnPatient;
spawnPatient = function (...a) { const n = patients.length; const r = _spawnPatient3(...a); if (S.today && S.today.pienso && patients.length > n) { const p = patients[patients.length - 1]; p.pet.hp = Math.min(100, p.pet.hp + 15); } return r; };
const _breed3 = breed;
breed = function () {
  if (!(S.items && S.items.grano > 0)) return _breed3();
  const n0 = S.eggs.length; S.up.estabilizador += 2;
  try { _breed3(); } finally { S.up.estabilizador -= 2; }
  if (S.eggs.length > n0) S.items.grano--;
};

/* ---------------- faroles: todos encendidos de noche, con charco de luz ---------------- */
const glowTex = picTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,200,120,1)'); g.addColorStop(.5, 'rgba(255,170,80,.35)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
const glowMatGround = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4 });
const glowMatHalo = new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
const lampGlows = new THREE.Group(); scene.add(lampGlows);
let glowScanT = 0;
function rebuildLampGlows() {
  while (lampGlows.children.length) lampGlows.remove(lampGlows.children[0]);
  const wp = new THREE.Vector3();
  scene.traverse(o => {
    if (!o.isMesh || o.material !== lampMat || !o.visible) return;
    o.getWorldPosition(wp);
    if (wp.z < -200) return;
    const gy = wp.z > SHELF_S ? meshH(wp.x, wp.z) : 0;
    const d = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), glowMatGround); d.rotation.x = -Math.PI / 2; d.position.set(wp.x, gy + .06, wp.z); lampGlows.add(d);
    const h = new THREE.Sprite(glowMatHalo); h.scale.set(2.2, 2.2, 1); h.position.copy(wp); lampGlows.add(h);
  });
}
updNightLights = function (dt) {
  glowScanT -= dt; if (glowScanT <= 0) { glowScanT = 6; rebuildLampGlows(); }
  const hour = mode === 'play' ? S.hour : 11;
  const el = Math.sin((hour - 6) / 14 * Math.PI), t = clamp((el + .22) / .72, 0, 1), day = t * t * (3 - 2 * t), night = 1 - day;
  glowMatGround.opacity = night * .55; glowMatHalo.opacity = night * .8;
  lampLights.forEach(l => l.intensity = 0);
  hemi.groundColor.setHex(night > .5 ? 0x2a2a3a : 0x4a3a2a);
};

/* ---------------- camino de bajada al valle: empedrado, con bordillos y valla ---------------- */
function buildValleyRoad() {
  // F3: todo se asienta sobre meshH (la malla que se ve), no sobre roadY
  const pts = []; for (let z = SHELF_S - 1; z <= 94; z += 1) pts.push(new THREE.Vector3(roadX(z), 0, z));
  const W = 3.4, K = 6, pos = [], uv = [], idx = [];
  const nrm = i => { const q = pts[Math.min(i + 1, pts.length - 1)], r0 = pts[Math.max(i - 1, 0)]; const dir = q.clone().sub(r0); dir.y = 0; dir.normalize(); return new THREE.Vector3(dir.z, 0, -dir.x); };
  pts.forEach((p, i) => {
    const n = nrm(i);
    for (let k = 0; k <= K; k++) {
      const v = p.clone().addScaledVector(n, (k / K * 2 - 1) * W);
      const gy = v.z <= SHELF_S && Math.abs(v.x) <= 82 ? 0 : meshH(v.x, v.z);
      pos.push(v.x, gy + .08, v.z); uv.push(v.x * .5, v.z * .5);
    }
    if (i < pts.length - 1) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: TEX.stone, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide })); m.receiveShadow = true; townDyn.add(m);
  // valla de madera a los dos lados, con cada poste sobre el suelo real
  const st = new THREE.Group();
  const at = (i, s) => { const v = pts[i].clone().addScaledVector(nrm(i), s * (W + .4)); v.y = v.z <= SHELF_S && Math.abs(v.x) <= 82 ? 0 : meshH(v.x, v.z); return v; };
  pts.forEach((p, i) => {
    if (i % 3 || i === 0) return;
    [-1, 1].forEach(s => {
      const v = at(i, s), prev = at(i - 3, s);
      bx(st, .14, 1.4, .14, 0x5a3820, v.x, v.y + .45, v.z);
      const len = v.distanceTo(prev);
      [.95, .5].forEach(hy => {
        const a = prev.clone(), b = v.clone(); a.y += hy; b.y += hy;
        const mid = a.clone().add(b).multiplyScalar(.5);
        const rail = bx(st, .08, .08, len, 0x7a4e2a, mid.x, mid.y, mid.z); rail.lookAt(b);
      });
    });
  });
  townDyn.add(mergeGroup(st));
}

/* ---------------- F2: bosque que esconde la cueva y luz que tintinea de noche ---------------- */
// Sendero oculto en zigzag entre z=160 y z=184 (el desfiladero mide |x|<10); el resto, pinos altos con colisión.
const caveTrailX = z => Math.sin((z - 160) / 24 * Math.PI * 2) * 5;
let caveHalo = null, caveFlick = 0;
function buildCaveForest() {
  const st = new THREE.Group(), L = COL.town, sz = 202, R = CAVE.R;
  const plant = (x, z, s) => { pine(st, x, z, s); colBox(L, x, z, 1.9, 1.9); };
  // franja de bosque delante de la boca
  for (let z = 160; z <= 184; z += 2.3) for (let x = -10.5; x <= 10.5; x += 2.3) {
    const jx = x + (hash2(x, z) - .5) * .9, jz = z + (hash2(z, x) - .5) * .9;
    if (Math.abs(jx - caveTrailX(jz)) < 2.4) continue;
    plant(jx, jz, 3 + hash2(jx * 3, jz) * 1.2);
  }
  // corona de pinos alrededor de la cúpula para que no asome por los lados ni por detrás
  for (let k = 0; k < 30; k++) {
    const a = k / 30 * Math.PI * 2, x = Math.cos(a) * (R + 8), z = sz + Math.sin(a) * (R + 8); // lejos: las copas no deben meterse en la cueva
    if (z < sz - 8) continue; // la parte de delante ya la tapa la franja
    plant(x, z, 3.1 + hash2(k, 7) * .5);
  }
  scene.add(mergeGroup(st));
  // halo de la luz: se ve a ratos entre las ramas (los árboles lo tapan)
  // dos halos: uno entre los troncos y otro que asoma entre las copas
  caveHalo = new THREE.Group(); scene.add(caveHalo);
  const hm = new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, color: 0xffd36a });
  [[caveTrailX(171), 2.6, 171, 11], [0, 12.5, 184, 16]].forEach(([x, y, z, sc]) => { const h = new THREE.Sprite(hm); h.position.set(x, VALLEY_Y + y, z); h.userData.sc = sc; caveHalo.add(h); });
  caveHalo.userData.mat = hm;
}
function updCaveLight(dt) {
  if (!caveHalo) return;
  const hour = mode === 'play' ? S.hour : 11;
  const el = Math.sin((hour - 6) / 14 * Math.PI), t = clamp((el + .22) / .72, 0, 1), night = 1 - t * t * (3 - 2 * t);
  caveFlick += dt;
  const f = .62 + Math.sin(caveFlick * 7.3) * .14 + Math.sin(caveFlick * 13.1 + 1.7) * .1 + (Math.random() - .5) * .18;
  caveHalo.userData.mat.opacity = night * f;
  caveHalo.children.forEach(h => h.scale.setScalar(h.userData.sc * (.75 + f * .4)));
  if (angelGateMesh && angelGateMesh.children[0]) angelGateMesh.children[0].material.emissiveIntensity = .05 + night * .7 * f; // de día el sello no brilla
  if (caveGlow) caveGlow.intensity = night * f * 2.6; // de día, apagada
}

/* ---------------- enganches ---------------- */
const _step3 = step;
step = function (dt) { _step3(dt); updDialog(dt); updCaveLight(dt); };
const _startGame3 = startGame;
let valleyRoadBuilt = false;
startGame = function (fresh) { endDialog(); _startGame3(fresh); if (!valleyRoadBuilt) { valleyRoadBuilt = true; buildValleyRoad(); buildCaveForest(); } glowScanT = 0; };
const _toMenu3 = toMenu;
toMenu = function () { endDialog(); _toMenu3(); };

// depuración F2: ?sendero → cruza el bosque por el sendero escondido hasta la boca de la cueva
(function () {
  const _dhF2 = debugHooks;
  debugHooks = function () {
    _dhF2();
    const q = new URLSearchParams(location.search); if (!q.has('sendero')) return;
    teleport(caveTrailX(158), 156, Math.PI); keys.KeyW = true; let st = 0, lx = 0, lz = 0;
    for (let i = 0; i < 1500 && player.z < 185; i++) { const tz = player.z + 2.5, tx = caveTrailX(tz); player.yaw = Math.atan2(-(tx - player.x), -(tz - player.z)); step(1 / 20); if (Math.abs(player.x - lx) + Math.abs(player.z - lz) < .002) st++; lx = player.x; lz = player.z; }
    keys.KeyW = false;
    document.title = `SENDERO ${player.x.toFixed(1)},${player.z.toFixed(1)} atascos ${st}`;
  };
})();
