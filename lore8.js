'use strict';
/* =========================================================
   VETERINARIO MÍTICO · lore 8 (ajustes 6-12)
   1) Agua: cada tipo suena distinto y más bajo (río > charco de la cueva > fuente de los deseos).
   2) Cueva de Vaelion por dentro: cielo de estrellas, luz dorada, motas, haces de luz y agua que refleja.
   3) Ojos del ángel: giran con sus anillos pero siempre miran fijamente al jugador.
   4) Música ancestral dentro de la cueva.
   ========================================================= */

/* ---------------- 1) sonido del agua por tipo ---------------- */
let water8 = null;
function noiseLoop(seconds, smooth) {
  const len = AC.sampleRate * seconds, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
  let last = 0; for (let i = 0; i < len; i++) { last = last * smooth + (Math.random() * 2 - 1) * (1 - smooth); d[i] = last * 6; }
  const src = AC.createBufferSource(); src.buffer = buf; src.loop = true; return src;
}
function ensureWater8() {
  if (water8 || !AC || AC.state !== 'running') return;
  const chan = (smooth, type, freq, q) => {
    const src = noiseLoop(2, smooth), f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = AC.createGain(); g.gain.value = 0; src.connect(f).connect(g).connect(AC.destination); src.start(); return { g, f };
  };
  water8 = {
    river: chan(.96, 'bandpass', 750, .7),   // corriente: rumor continuo
    fount: chan(.9, 'bandpass', 1900, 1.4),  // fuente de los deseos: agua casi quieta, un goteo suave
    cave: chan(.985, 'lowpass', 320, .8),    // charco de la cueva: chapoteo grave y lento, con eco
    drip: 0,
  };
}
// sustituye al sonido único de lore4 (que sonaba demasiado fuerte)
updStream = function () {
  ensureWater8(); if (!water8) return;
  const px = camera.position.x, pz = camera.position.z;
  const dRiver = Math.abs(pz - (132 + Math.sin(px * .025) * 14)) + (Math.abs(px) > 134 ? 50 : 0);
  const dFount = Math.hypot(px + 3, pz - 17.5);
  const dCave = Math.hypot(px, pz - 202);
  const on = mode === 'play' && inHouse == null && camera.position.z > -200 ? MASTER_VOL * .5 : 0;
  const lap = .7 + Math.sin(T * .9) * .2 + Math.sin(T * 2.3) * .1; // el charco se mueve: sube y baja despacio
  const tgt = {
    river: clamp(1 - dRiver / 28, 0, 1) ** 1.5 * .22 * on,
    fount: clamp(1 - dFount / 9, 0, 1) ** 2 * .035 * on,
    cave: clamp(1 - dCave / (CAVE.R + 2), 0, 1) * .07 * lap * on,
  };
  ['river', 'fount', 'cave'].forEach(k => { const g = water8[k].g.gain; g.value += (tgt[k] - g.value) * .05; });
  // gotas sueltas: en la fuente y, más espaciadas y con eco, en la cueva
  water8.drip -= 1 / 60;
  if (water8.drip <= 0 && on) {
    water8.drip = rnd(1.2, 3.5);
    if (dFount < 7) beep(rnd(900, 1400), .08, 'sine', .006, rnd(500, 700));
    else if (dCave < CAVE.R) { const f = rnd(700, 1100); beep(f, .12, 'sine', .008, f * .6); beep(f, .2, 'sine', .003, f * .6, .18); }
  }
};

/* ---------------- 2) interior de la cueva estilo cosmos dorado ---------------- */
let cave8 = null;
function buildCaveInterior() {
  const sy = VALLEY_Y, sz = 202, R = CAVE.R;
  const grpC = new THREE.Group(); scene.add(grpC);
  // Bóveda y paredes de la cueva con efecto parallax multicapa real:
  // varias capas concéntricas de estrellas, runas y nebulosas detrás de las paredes (1.07R a 3.4R).
  // Al moverte o girar, las capas cercanas se desplazan mucho más rápido que las lejanas.
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, fog: false,
    uniforms: { uT: { value: 0 }, uC: { value: new THREE.Vector3(0, sy + 2.2, sz) }, uR: { value: R }, uSy: { value: sy } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uT; uniform vec3 uC; uniform float uR; uniform float uSy; varying vec3 vW;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
      vec3 hit(vec3 o, vec3 d, float r){            // intersección rayo-esfera desde el interior
        float b = dot(o, d), c = dot(o, o) - r * r;
        return o + d * (-b + sqrt(max(b * b - c, 0.0)));
      }
      vec3 stars(vec3 dir, float seed, float dens, float sz, float thresh, vec3 tint){
        vec3 g = floor(dir * dens); float s = h(g + seed);
        vec3 cell = (dir * dens - g) - .5;
        float tw = .6 + .4 * sin(uT * (1.2 + s * 3.0) + s * 40.0);
        float d = length(cell);
        return tint * step(thresh, s) * smoothstep(sz, 0.0, d) * tw;
      }
      void main(){
        vec3 o = cameraPosition - uC, w = vW - uC, rd = normalize(w - o);
        vec3 wn = normalize(w);
        float y = clamp((vW.y - uSy) / 12.0, 0.0, 1.0);
        // capa más profunda (3.4R): cielo abisal y nebulosa dorada/índigo
        vec3 pf = normalize(hit(o, rd, uR * 3.4));
        vec3 c = mix(vec3(0.03,0.04,0.11), vec3(0.01,0.01,0.04), y);
        float neb = sin(pf.x*5.0+uT*.05)*sin(pf.z*4.0-uT*.04)*sin(pf.y*6.0);
        c += vec3(0.42,0.26,0.06) * smoothstep(.28,.92,neb) * .6;
        c += vec3(0.14,0.12,0.42) * smoothstep(.18,.88,-neb) * .55;
        // anillos rúnicos lejanos en capa media (1.95R)
        vec3 pm = normalize(hit(o, rd, uR * 1.95));
        float arc = smoothstep(.045, .0, abs(pm.y - .18 * sin(atan(pm.z, pm.x) * 4.0 + uT * .12)));
        c += vec3(0.55,0.42,0.16) * arc * .35;
        // 5 capas de estrellas con parallax pronunciado (de muy cerca 1.07R hasta lejos 3.15R detrás de la pared)
        for (int i = 0; i < 5; i++) {
          float fi = float(i);
          float k = 1.07 + .12 * fi + .10 * fi * fi;
          vec3 pd = normalize(hit(o, rd, uR * k));
          float dens = 30.0 + fi * 11.0;
          float starSz = .38 - fi * .04;
          float thr = .86 + fi * .012;
          vec3 tint = (i == 0 || i == 2) ? vec3(0.75,0.9,1.0) : vec3(1.0,0.9,0.65);
          c += stars(pd, fi * 19.7, dens, starSz, thr, tint) * (1.1 - fi * .16);
        }
        // ligero reflejo oscuro justo al ras del agua
        float rim = smoothstep(.35, .0, vW.y - uSy);
        c = mix(c, vec3(0.04,0.05,0.09), rim * .55);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(caveDomeGeo(R, 1, CAVE.door / 2, 5.6), skyMat);
  sky.position.set(0, sy - .2, sz); grpC.add(sky);
  // Pared interior de cosmos junto a la boca: tapa todo lo de fuera que se cuela (rocas del dintel, copas de pinos)
  // y solo deja ver el exterior por el hueco de la puerta. Usa el mismo shader, así el parallax sigue igual.
  {
    const wz = 13, wr = Math.sqrt((R + .5) * (R + .5) - wz * wz), hw = CAVE.door / 2 - .25, hh = 5.3;
    const sh = new THREE.Shape(); sh.moveTo(-wr, 0); sh.absarc(0, 0, wr, Math.PI, 0, true); sh.lineTo(-wr, 0);
    const hole = new THREE.Path(); hole.moveTo(-hw, 0); hole.lineTo(-hw, hh); hole.lineTo(hw, hh); hole.lineTo(hw, 0); hole.lineTo(-hw, 0);
    sh.holes.push(hole);
    const wallMat = skyMat.clone(); wallMat.side = THREE.FrontSide; wallMat.uniforms = skyMat.uniforms;
    const wall = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), wallMat);
    wall.position.set(0, sy - .2, sz - wz); grpC.add(wall);   // mira hacia dentro (+z); desde fuera no se ve
  }
  // agua del suelo: oscura, con brillo dorado (refleja la luz)
  caveWaterMat.map = waterTex('#0b1430', '#c9a24a'); caveWaterMat.map.wrapS = caveWaterMat.map.wrapT = THREE.RepeatWrapping; caveWaterMat.map.repeat.set(4, 4);
  caveWaterMat.color.setHex(0x4a5888); caveWaterMat.emissive.setHex(0x101838); caveWaterMat.opacity = .95; caveWaterMat.needsUpdate = true;
  // ondas doradas que se abren en el agua
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const ripples = [];
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 48), ringMat.clone()); m.rotation.x = -Math.PI / 2; m.position.set(0, sy + .16, sz); m.userData.t = i / 5; grpC.add(m); ripples.push(m); }
  // haces de luz que bajan del techo
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffe3a0, transparent: true, opacity: .09, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  [[0, 0, 3.2], [-6, 4, 1.4], [5.5, 6, 1.2], [3, -5, 1]].forEach(([x, z, r]) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(r * .5, r, 8, 16, 1, true), beamMat); b.position.set(x, sy + 4, sz + z); grpC.add(b);
  });
  // motas de luz que suben despacio
  const N = 260, pos = new Float32Array(N * 3), spd = [];
  for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (R - 1.5); pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = sy + Math.random() * 8; pos[i * 3 + 2] = sz + Math.sin(a) * r; spd.push(rnd(.15, .5)); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const motes = new THREE.Points(pg, new THREE.PointsMaterial({ map: glowTex, color: 0xffd36a, size: .45, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  grpC.add(motes);
  // luces: dorada en el centro y azul fría a los lados
  const gold = new THREE.PointLight(0xffcf70, 2.2, 30, 1.4); gold.position.set(0, sy + 7, sz); grpC.add(gold);
  const blue = new THREE.PointLight(0x6a8cff, 1.2, 26, 1.6); blue.position.set(0, sy + 2, sz + 9); grpC.add(blue);
  cave8 = { skyMat, ripples, motes, spd, gold, sy };
}
function updCaveInterior(dt) {
  if (!cave8) return;
  const near = Math.hypot(camera.position.x, camera.position.z - 202) < 60;
  cave8.motes.parent.visible = near; if (!near) return;
  cave8.skyMat.uniforms.uT.value += dt;
  cave8.ripples.forEach(m => { m.userData.t = (m.userData.t + dt * .09) % 1; const t = m.userData.t; m.scale.setScalar(1 + t * (CAVE.R - 2)); m.material.opacity = Math.sin(t * Math.PI) * .35; });
  const p = cave8.motes.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { let y = p.getY(i) + cave8.spd[i] * dt; if (y > cave8.sy + 8) y = cave8.sy; p.setY(i, y); }
  p.needsUpdate = true;
  cave8.gold.intensity = 2 + Math.sin(T * .7) * .35;
}

/* ---------------- 3) los ojos del ángel siempre te miran ---------------- */
let angelEyes = null;
function collectAngelEyes() {
  angelEyes = [];
  if (!angelObj) return;
  const eyeCols = [0xffffff, 0x2244aa];
  angelObj.traverse(o => { if (o.isMesh && o.material && o.material.color && eyeCols.includes(o.material.color.getHex()) && !angelObj.userData.wings.some(w => w === o.parent)) angelEyes.push(o); });
  // los cubos dorados que hacen de cuenca giran con su ojo, y el cubo del núcleo con el ojo central
  const socks = [];
  angelEyes.forEach(e => e.parent.children.forEach(o => {
    if (o !== e && o.isMesh && !socks.includes(o) && !angelEyes.includes(o) && o.position.distanceTo(e.position) < .01 &&
      [0xffd23a, 0xfff4c2].includes(o.material.color.getHex())) socks.push(o);
  }));
  angelEyes.push(...socks);
}
function updAngelEyes() {
  if (!angelObj || !angelObj.visible) return;
  if (!angelEyes) collectAngelEyes();
  angelObj.updateMatrixWorld(true);
  const cp = camera.position;
  angelEyes.forEach(e => e.lookAt(cp)); // conserva su sitio en el anillo; solo gira hacia ti
}

/* ---------------- 4) música ancestral dentro de la cueva ---------------- */
const ANC = { drone: 0, chant: 2, harp: 1, step: 0 };
function choirNote(freq, dur, vol) {
  if (!AC || AC.state !== 'running' || MASTER_VOL <= 0 || MUSIC_VOL <= 0) return;
  try {
    const t = AC.currentTime, g = AC.createGain(), f1 = AC.createBiquadFilter(), f2 = AC.createBiquadFilter();
    f1.type = 'bandpass'; f1.frequency.value = 700; f1.Q.value = 3; f2.type = 'bandpass'; f2.frequency.value = 1150; f2.Q.value = 4; // vocal «aa»
    const peak = Math.max(.0001, vol * MASTER_VOL * MUSIC_VOL);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + dur * .35); g.gain.linearRampToValueAtTime(.0001, t + dur);
    [-6, 0, 7].forEach(det => { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq; o.detune.value = det; o.connect(f1); o.connect(f2); o.start(t); o.stop(t + dur + .05); });
    f1.connect(g); f2.connect(g); g.connect(AC.destination);
  } catch (e) {}
}
function ambAncient(dt) {
  ANC.drone -= dt; ANC.chant -= dt; ANC.harp -= dt;
  if (ANC.drone <= 0) { ANC.drone = 7; choirNote(73.4, 8, .05); choirNote(110, 8, .03); musicNote(36.7, 8, 'sine', .05); }
  if (ANC.chant <= 0) { ANC.chant = rnd(5, 9); const b = pick([220, 246.9, 293.7, 329.6]); choirNote(b, 5.5, .022); choirNote(b * 1.5, 5.5, .014); }
  if (ANC.harp <= 0) { ANC.harp = .55; const sc = [293.7, 329.6, 440, 493.9, 587.3, 659.3, 880]; if (Math.random() < .55) { const f = sc[(ANC.step++ * 3 + rint(0, 2)) % sc.length]; musicNote(f, 3, 'triangle', .016); musicNote(f * 2, 2, 'sine', .005); } }
}
const _updMusic8 = updMusic;
updMusic = function (dt, env, hour) {
  if (env === 'angel' && Math.hypot(player.x, player.z - 202) < CAVE.R + 3) { if (AC && AC.state === 'running' && MASTER_VOL > 0) ambAncient(dt); return; }
  _updMusic8(dt, env, hour);
};

/* ---------------- enganches y depuración ---------------- */
const _step8 = step;
step = function (dt) { _step8(dt); if (!cave8 && angelObj) buildCaveInterior(); updCaveInterior(dt); updAngelEyes(); };
(function () {
  const _dh8 = debugHooks;
  debugHooks = function () {
    _dh8();
    const q = new URLSearchParams(location.search);
    // ?cueva8 → dentro de la cueva mirando al ángel; ?ojos=yaw → girar para comprobar que los ojos siguen mirando
    if (q.has('cueva8')) { S.angelGateOpen = true; refreshAngelGate(); teleport(q.has('ojos') ? 6 : 0, q.has('ojos') ? 195 : 191, Math.PI); player.pitch = .18; if (q.has('ojos')) player.yaw = Math.atan2(6, -7); for (let i = 0; i < 30; i++) step(1 / 20); if (q.has('look')) { const [x, z, yaw, pitch] = q.get('look').split(',').map(Number); teleport(x, z, yaw); player.pitch = pitch || 0; step(1 / 60); } }
  };
})();
