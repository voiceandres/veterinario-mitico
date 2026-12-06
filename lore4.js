'use strict';
/* =========================================================
   VETERINARIO MÍTICO · lore 4 (fase B: aspecto y sonido)
   Hierba y flores, agua de verdad con sonido, pasos según el suelo,
   texturas con relieve, sol cálido, voces nuevas, fuente de los deseos.
   ========================================================= */

/* ---------------- texturas con relieve (bump) y luz más cálida ---------------- */
tmat = function (texName, scale = .5, tint = 0xffffff) {
  const k = 'tp|' + texName + '|' + scale + '|' + tint;
  if (!matCache[k]) {
    const t = TEX[texName];
    const m = new THREE.MeshPhongMaterial({ map: t, bumpMap: t, bumpScale: texName === 'wood' || texName === 'plasterLime' ? .025 : .055, color: tint, shininess: texName === 'stone' || texName === 'ashlar' ? 10 : 4, specular: 0x1a1a1a });
    m.userData.wuv = scale; matCache[k] = m;
  }
  return matCache[k];
};
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

// cúpula de cielo con degradado y halo del sol
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 12), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(0x4a8ad8) }, hor: { value: new THREE.Color(0xbfe4ff) }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color(0xfff0c0) } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vP; void main(){ float h = clamp(vP.y,0.0,1.0); vec3 c = mix(hor, top, pow(h,0.55)); float s = max(dot(vP, normalize(sunDir)),0.0); c += sunCol * (pow(s,180.0)*1.4 + pow(s,8.0)*0.25); gl_FragColor = vec4(c,1.0); }',
}));
skyDome.renderOrder = -10; scene.add(skyDome);
function updSkyDome() {
  skyDome.position.copy(camera.position);
  const bg = scene.background;
  const u = skyDome.material.uniforms;
  const lum = clamp((bg.r + bg.g + bg.b) * .5, 0, 1);
  u.hor.value.copy(bg).lerp(new THREE.Color(0xffffff), .25 * lum);
  u.top.value.copy(bg).multiplyScalar(.72);
  if (sky.sun) u.sunDir.value.copy(sky.sun.position).sub(camera.position).normalize();
  u.sunCol.value.copy(sun.color).multiplyScalar(Math.max(0, sun.intensity));
}

/* ---------------- hierba y flores con viento ---------------- */
const windU = { value: 0 };
function windMat(color) {
  const m = new THREE.MeshLambertMaterial({ color });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = windU;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n float wph = instanceMatrix[3][0]*0.35 + instanceMatrix[3][2]*0.27;\n transformed.x += sin(uTime*1.8 + wph) * 0.09 * position.y;\n transformed.z += cos(uTime*1.3 + wph) * 0.05 * position.y;');
  };
  return m;
}
function tuftGeo() {
  const parts = [];
  [[0, 0], [.08, .05], [-.07, .06]].forEach(([dx, dz], i) => { const g = new THREE.BoxGeometry(.05, .38 + i * .1, .05); g.translate(dx, (.38 + i * .1) / 2, dz); g.rotateZ((i - 1) * .25); parts.push(g); });
  return mergeGeos(parts);
}
function flowerGeo() {
  const st = new THREE.BoxGeometry(.03, .32, .03); st.translate(0, .16, 0);
  const hd = new THREE.BoxGeometry(.13, .08, .13); hd.translate(0, .34, 0);
  return [st, hd];
}
function mergeGeos(list) {
  let n = 0; const ps = [], ns = [];
  list.forEach(g => { g = g.toNonIndexed(); ps.push(g.attributes.position.array); ns.push(g.attributes.normal.array); n += g.attributes.position.count; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  ps.forEach((p, i) => { pos.set(p, o); nor.set(ns[i], o); o += p.length; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return g;
}
function grassSpot(x, z) {
  if (z > -31 && z < SHELF_S) {                                     // pueblo
    if (Math.abs(x) > 80) return false;
    if (Math.abs(z) < 6.4) return false;                              // calle y aceras
    if (x > -20.5 && x < 14.5 && z > 6 && z < 29) return false;       // plaza
    if (x > -14.5 && x < 14.5 && z < -8) return false;                // parcelas de la clínica
    if (z > 29 && z < 33.5) return false;                             // paseo del mirador
    for (const c of COL.town) if (x > c.x1 - .3 && x < c.x2 + .3 && z > c.z1 - .3 && z < c.z2 + .3) return false;
    return true;
  }
  if (z > SHELF_S + 1 && z < 214 && Math.abs(x) < 130) {           // valle
    if (isValleyPath(x, z)) return false;
    if (Math.abs(z - 132 - Math.sin(x * .025) * 14) < 7) return false;
    if (Math.hypot(x, z - 202) < 17) return false;
    if (terrainH(x, z) > VALLEY_Y + 6 && z > 92) return false;
    for (const c of COL.town) if (x > c.x1 - .2 && x < c.x2 + .2 && z > c.z1 - .2 && z < c.z2 + .2) return false;
    return true;
  }
  return false;
}
let grassBuilt = false;
function buildGrass() {
  if (grassBuilt) return; grassBuilt = true;
  _seed = 4242;
  const N = 9000, NF = 1600;
  const grass = new THREE.InstancedMesh(tuftGeo(), windMat(0xffffff), N);
  const [stG, hdG] = flowerGeo();
  const stem = new THREE.InstancedMesh(stG, windMat(0x4f8a3a), NF), head = new THREE.InstancedMesh(hdG, windMat(0xffffff), NF);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  let gi = 0, fi = 0, tries = 0;
  while ((gi < N || fi < NF) && tries < 90000) {
    tries++;
    const inTown = srand() < .45;
    const x = inTown ? srnd(-80, 80) : srnd(-128, 128), z = inTown ? srnd(-30, 33) : srnd(36, 212);
    if (!grassSpot(x, z)) continue;
    const y = z > SHELF_S ? meshH(x, z) : 0;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), srand() * 6.28);
    if (gi < N && srand() < .86) {
      const s = srnd(.7, 1.5); sc.set(s, s * srnd(.8, 1.3), s); p.set(x, y, z);
      m4.compose(p, q, sc); grass.setMatrixAt(gi, m4);
      col.setHSL(srnd(.22, .30), srnd(.45, .65), srnd(.28, .42)); grass.setColorAt(gi, col); gi++;
    } else if (fi < NF) {
      const s = srnd(.8, 1.3); sc.set(s, s, s); p.set(x, y, z);
      m4.compose(p, q, sc); stem.setMatrixAt(fi, m4); head.setMatrixAt(fi, m4);
      col.setHex(pick([0xf4f0e6, 0xffd23a, 0xe0507a, 0xb48cf0, 0xff8a5a, 0x7ac6ff])); head.setColorAt(fi, col); fi++;
    }
  }
  grass.count = gi; stem.count = fi; head.count = fi;
  [grass, stem, head].forEach(m => { m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
}

/* ---------------- agua animada (río, fuente, cueva) y su sonido ---------------- */
function waterTex(c1, c2) {
  const t = canvasTex(64, 64, (x) => {
    x.fillStyle = c1; x.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 70; i++) { x.fillStyle = c2; const w = rint(4, 14); x.fillRect(rint(0, 63), rint(0, 63), w, 1); }
    for (let i = 0; i < 25; i++) { x.fillStyle = '#ffffff55'; x.fillRect(rint(0, 63), rint(0, 63), rint(2, 6), 1); }
  });
  return t;
}
const riverTex = waterTex('#3a7ab8', '#5aa0d8'), caveTex = waterTex('#2a5a6a', '#6ae0d8'), fountTex = waterTex('#3a8ac8', '#7ac6ff');
const riverMat = new THREE.MeshLambertMaterial({ map: riverTex, transparent: true, opacity: .85, emissive: 0x0a2a4a });
const caveWaterMat = new THREE.MeshLambertMaterial({ map: caveTex, transparent: true, opacity: .9, emissive: 0x1a6a6a, emissiveIntensity: .8 });
let waterBuilt = false;
function buildWater() {
  if (waterBuilt) return; waterBuilt = true;
  // río del valle
  const pos = [], uv = [], idx = [], W = 6;
  for (let i = 0, x = -134; x <= 134; x += 2, i++) {
    const zc = 132 + Math.sin(x * .025) * 14, y = VALLEY_Y - .6;
    pos.push(x, y, zc - W, x, y, zc + W); uv.push(x * .12, 0, x * .12, 1.2);
    if (x < 134) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const river = new THREE.Mesh(g, riverMat); river.receiveShadow = true; scene.add(river);
  // fuente de la plaza con agua que se mueve
  scene.traverse(o => { if (o.isMesh && o.material === waterMat) { o.material = new THREE.MeshLambertMaterial({ map: fountTex, transparent: true, opacity: .85, emissive: 0x0a3a5a }); } });
  // suelo de la cueva: agua poco profunda y luminosa que llega hasta la pared sin rendijas
  const cw = new THREE.Mesh(new THREE.CircleGeometry(CAVE.R + .3, 48), caveWaterMat);
  cw.rotation.x = -Math.PI / 2; cw.position.set(0, VALLEY_Y + .1, 202); scene.add(cw);
}
function updWater(dt) {
  riverTex.offset.x -= dt * .25; caveTex.offset.x += dt * .03; caveTex.offset.y += dt * .02; fountTex.offset.y += dt * .08;
  caveWaterMat.emissiveIntensity = .6 + Math.sin(T * 1.3) * .2;
}
// sonido de corriente: ruido filtrado en bucle, volumen según la distancia al agua
let streamNode = null;
function ensureStream() {
  if (streamNode || !AC || AC.state !== 'running') return;
  const len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
  let last = 0; for (let i = 0; i < len; i++) { last = last * .96 + (Math.random() * 2 - 1) * .04; d[i] = last * 6; }
  const src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
  const f1 = AC.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 900; f1.Q.value = .6;
  const g = AC.createGain(); g.gain.value = 0;
  src.connect(f1).connect(g).connect(AC.destination); src.start();
  streamNode = { g, f1 };
}
function updStream() {
  ensureStream(); if (!streamNode) return;
  const px = camera.position.x, pz = camera.position.z;
  const dRiver = Math.abs(pz - (132 + Math.sin(px * .025) * 14)) + (Math.abs(px) > 134 ? 50 : 0);
  const dFount = Math.hypot(px + 3, pz - 17.5);
  const dCave = Math.hypot(px, pz - 202);
  const v = Math.max(clamp(1 - dRiver / 30, 0, 1) * .5, clamp(1 - dFount / 12, 0, 1) * .3, clamp(1 - dCave / 18, 0, 1) * .25);
  const target = mode === 'play' && inHouse == null && camera.position.z > -200 ? v * MASTER_VOL * .5 : 0;
  streamNode.g.gain.value += (target - streamNode.g.gain.value) * .05;
}

/* ---------------- pasos según el suelo ---------------- */
function surfaceAt(x, z) {
  if (z < -200) return x > 25 ? 'stone' : 'wood';
  if (z > SHELF_S) {
    if (Math.hypot(x, z - 202) < CAVE.R) return 'water';
    if (Math.abs(z - 132 - Math.sin(x * .025) * 14) < 5) return 'water';
    if (z < 95 && Math.abs(x - roadX(z)) < 3.5) return 'stone';
    return isValleyPath(x, z) ? 'dirt' : 'grass';
  }
  if (x > GRID.x0 && x < GRID.x0 + 28 && z < GRID.zf && z > GRID.zf - 21) {
    const R = ROOMS[slotIdx(Math.floor((x - GRID.x0) / 7), Math.floor((GRID.zf - z) / 7))];
    return R && (R.type === 'quirofano' || R.type === 'almacen') ? 'stone' : 'wood';
  }
  if (Math.abs(z) < 3.4 || (x > -20 && x < 14 && z > 6.5 && z < 28.5)) return 'stone';
  if (Math.abs(z) < 6.4 || (z > 29 && z < 33.5)) return 'dirt';
  return 'grass';
}
SFX.step = function () {
  const s = surfaceAt(player.x, player.z);
  if (s === 'stone') { noiseBurst(.05, .05, 2600); beep(rnd(110, 140), .04, 'triangle', .03); }
  else if (s === 'wood') { beep(rnd(150, 190), .06, 'triangle', .05, rnd(100, 120)); noiseBurst(.03, .02, 900); }
  else if (s === 'grass') { noiseBurst(.09, .03, rnd(1600, 2400)); }
  else if (s === 'dirt') { noiseBurst(.07, .045, rnd(500, 800)); }
  else if (s === 'water') { noiseBurst(.14, .05, rnd(900, 1400)); beep(rnd(500, 800), .08, 'sine', .015, rnd(900, 1300)); }
};
let wheelT = 0;
function updCarriageSound(dt) {
  if (!driving) return;
  wheelT -= dt * Math.abs(car.speed);
  if (wheelT <= 0 && Math.abs(car.speed) > .5) { wheelT = 1.4; const s = surfaceAt(car.x, car.z); noiseBurst(.12, s === 'stone' ? .035 : .025, s === 'stone' ? 1800 : 600); beep(rnd(70, 90), .1, 'sawtooth', .012); }
}

/* ---------------- voces nuevas: sílabas con vocales ---------------- */
const VOWELS = [[730, 1090], [530, 1840], [270, 2290], [570, 840], [300, 870]];
murmur = function (who, text, vol = 1) {
  const ac = ensureAC(); if (!ac || MASTER_VOL <= 0 || vol <= .02) return;
  const seed = strSeed(who || 'x');
  const base = 95 + (seed % 140), speed = .075 + (seed % 5) * .008, now = ac.currentTime;
  const syll = text.replace(/[^a-záéíóúñ]/gi, '').length;
  const n = clamp(Math.round(syll / 2.6), 3, 18);
  const question = /\?$/.test(text.trim()), excl = /!$/.test(text.trim());
  for (let i = 0; i < n; i++) {
    const t = now + i * speed * (1 + Math.random() * .25);
    const prog = i / n, contour = question ? 1 + prog * .35 : excl ? 1.15 - prog * .2 : 1.05 - prog * .15;
    const f0 = base * contour * (.92 + Math.random() * .16);
    const [F1, F2] = pick(VOWELS), dur = speed * .9;
    try {
      const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * (.95 + Math.random() * .1), t + dur);
      const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.06 * vol * MASTER_VOL, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      [F1, F2].forEach((F, k) => { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = F * (.9 + (seed % 7) * .03); b.Q.value = 6; const gg = ac.createGain(); gg.gain.value = k ? .5 : 1; o.connect(b).connect(gg).connect(g); });
      g.connect(ac.destination); o.start(t); o.stop(t + dur + .02);
      if (Math.random() < .35) noiseBurst(.025, .015 * vol, 3500, t - now);
    } catch (e) { }
  }
};

/* ---------------- fuente de los deseos del kraken ---------------- */
const DESEOS = [
  { n: 'Fama', t: 'El kraken escupe un chorro hacia el cielo. Toda la plaza aplaude.', f: m => { const v = m * 3; S.pop = clamp(S.pop + v, 0, 100); return `+${v} ⭐ de fama`; } },
  { n: 'Fortuna', t: 'El kraken te devuelve la moneda... y trae compañía.', f: (m, c) => { const v = c * (Math.random() < .5 ? 2 : 3); S.money += v; return `+${v} 💰`; } },
  { n: 'Despensa', t: 'Del agua salen frascos envueltos en algas.', f: m => { const ks = Object.keys(REMEDIOS); for (let i = 0; i < m * 2; i++) { const k = pick(ks); S.stock[k] = (S.stock[k] || 0) + 1; } return `+${m * 2} remedios al azar`; } },
  { n: 'Calma', t: 'El agua se queda quieta como un espejo. El pueblo respira.', f: m => { addStress(-6 * m); return `−${6 * m} de inquietud`; } },
  { n: 'Rareza', t: 'El kraken deja en el borde una gota que brilla.', f: m => { const v = m >= 3 ? 'dorado' : pick(['onix', 'albino', 'esmeralda']); const sp = pick(SP_IDS), k = sp + '|' + v; S.samples[k] = (S.samples[k] || 0) + 1; return `🧬 ${ESPECIES[sp].n} ${VAR[v].n}`; } },
  { n: 'Salud', t: 'Una niebla fresca sale de la fuente y llega hasta la clínica.', f: m => { patients.forEach(p => { if (p.pet) p.pet.hp = Math.min(100, p.pet.hp + 15 * m); }); return `+${15 * m} de salud a los pacientes`; } },
  { n: 'Nada', t: 'El kraken mira la moneda, la muerde, y se la queda. Parece contento.', f: () => '…nada. Pero el kraken está muy contento' },
];
function openWishFountain() {
  S.wishes = S.wishes || {};
  const used = S.wishes.day === S.day ? S.wishes.n : 0;
  openModal(`<h2>⛲ Fuente de los deseos</h2><p class="lorep">El kraken de la fuente te mira con un ojo enorme y estira un tentáculo, esperando.</p>
    <p>Deseos hoy: <b>${used}/3</b>. Cuanto más valiosa la moneda, más grande el deseo… o no.</p>
    <div class="row">${[[10, 1, 'Moneda de cobre'], [50, 2, 'Moneda de plata'], [200, 3, 'Moneda de oro']].map(([c, m, n]) => `<button data-w="${c}|${m}" ${S.money < c || used >= 3 ? 'disabled' : ''}>${n} · ${c} 💰</button>`).join('')}</div>`);
  $('#mbox').querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
    const [c, m] = b.dataset.w.split('|').map(Number);
    S.money -= c; S.today.spent += c;
    S.wishes = { day: S.day, n: (S.wishes.day === S.day ? S.wishes.n : 0) + 1 };
    closeModal(true);
    krakenGrab();
    later(() => {
      const w = Math.random() < .12 ? DESEOS[DESEOS.length - 1] : pick(DESEOS.slice(0, -1));
      const res = w.f(m, c);
      SFX.creature('kraken', 'happy'); SFX.heal();
      burst(new THREE.Vector3(-3, 2.4, 17.5), [0x7ac6ff, 0xffffff, 0xffd23a], 30, { e: .8 });
      openModal(`<h2>⛲ Deseo de ${w.n}</h2><p class="lorep">${w.t}</p><p><b>${res}</b></p>`);
    }, 1500);
  });
}
let krakenAnim = 0;
function krakenGrab() { krakenAnim = 1.4; SFX.creature('kraken', 'happy'); noiseBurst(.4, .05, 900); }
function updKraken(dt) {
  if (!fountainKraken) return;
  if (krakenAnim > 0) { krakenAnim -= dt; const k = Math.sin((1.4 - krakenAnim) / 1.4 * Math.PI); fountainKraken.position.y = .45 + k * 1.6; fountainKraken.rotation.y += dt * 6; if (krakenAnim < .2 && Math.random() < .5) burst(new THREE.Vector3(-1.6, .9, 17.9), [0x7ac6ff, 0xffffff], 4); }
  else fountainKraken.position.y = .45;
}
let fountainHit = null;
function setupFountain() { if (fountainHit || !townDyn) return; fountainHit = hitbox(townDyn, 6.0, 1.6, 6.0, -3, .8, 17.5, { label: () => 'Fuente de los deseos · echar una moneda al kraken', action: () => openWishFountain() }); }

/* ---------------- enganches ---------------- */
const _step4 = step;
step = function (dt) {
  _step4(dt);
  windU.value = T;
  updSkyDome(); updWater(dt); updKraken(dt); updCarriageSound(dt);
  if (AC && AC.state === 'running') updStream();
};
const _startGame4 = startGame;
startGame = function (fresh) { _startGame4(fresh); buildGrass(); buildWater(); setupFountain(); };
