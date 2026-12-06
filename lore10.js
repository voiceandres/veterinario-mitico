/* =========================================================================
   lore10.js · fase E (6-12)
   E4 sonidos: camas de ambiente (dentro/fuera, día/noche), pasos con eco
   dentro, sonidos de interacción (libro, tablón, puertas, compras, muebles)
   y murmullo de gente que sube con la gente que tienes cerca.
   ========================================================================= */

/* ---------------- E4 · 1) sonidos de interacción ---------------- */
// ruido suelto con filtro y envolvente propia (para papel, madera y roces)
function sndNoise(d, v, freq, q = 1.2, delay = 0, type = 'bandpass', f2 = null) {
  if (MASTER_VOL <= 0) return;
  const ac = ensureAC(); if (!ac) return;
  try {
    const len = Math.max(1, Math.floor(ac.sampleRate * d)), buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0); for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(); src.buffer = buf;
    const flt = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + delay;
    flt.type = type; flt.frequency.setValueAtTime(freq, t); flt.Q.value = q;
    if (f2) flt.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(Math.max(.0001, v * MASTER_VOL), t + Math.min(.02, d * .3));
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    src.connect(flt).connect(g).connect(ac.destination); src.start(t); src.stop(t + d + .02);
  } catch (e) {}
}
let _pageT = 0;
Object.assign(SFX, {
  // pasar página: un barrido de papel que sube y un golpecito al caer
  page() {
    const now = performance.now(); if (now - _pageT < 120) return; _pageT = now;
    sndNoise(.16, .05, 1800, .8, 0, 'bandpass', 4200);
    sndNoise(.06, .03, 900, 1.5, .14);
  },
  // tablón: papel que se despega y chincheta
  paper() {
    sndNoise(.12, .045, 2600, .7, 0, 'highpass', 5200);
    sndNoise(.1, .035, 1600, .9, .1, 'bandpass', 3000);
    beep(2400, .03, 'triangle', .02, 1800, .2);
  },
  // puerta de madera: crujido de bisagra y golpe del picaporte (k = volumen por distancia)
  door(k = 1) {
    if (k <= .03) return;
    const ac = ensureAC(); if (!ac || MASTER_VOL <= 0) return;
    try {
      const t = ac.currentTime, o = ac.createOscillator(), flt = ac.createBiquadFilter(), g = ac.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(rnd(52, 64), t);
      for (let i = 1; i <= 6; i++) o.frequency.linearRampToValueAtTime(rnd(48, 90), t + i * .07);
      flt.type = 'bandpass'; flt.frequency.value = rnd(700, 1000); flt.Q.value = 6;
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.06 * k * MASTER_VOL, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + .45);
      o.connect(flt).connect(g).connect(ac.destination); o.start(t); o.stop(t + .5);
    } catch (e) {}
    beep(rnd(1500, 1800), .03, 'square', .025 * k, 900);
    sndNoise(.05, .03 * k, 700, 1.4, .02);
  },
  // comprar: monedas que caen y saco que se cierra
  buy() {
    [0, .06, .11].forEach((d, i) => beep(rnd(2200, 2900), .05, 'triangle', .03, null, d + i * .01));
    beep(1319, .16, 'square', .045, null, .16);
    sndNoise(.09, .03, 500, 1, .2);
  },
  // colocar mueble: golpe sordo de madera en el suelo
  place() {
    beep(rnd(85, 105), .16, 'sine', .09, 55);
    sndNoise(.08, .05, 420, 1.2);
    beep(rnd(260, 320), .06, 'triangle', .03, 180, .05);
    sndNoise(.05, .02, 1500, 1, .09);
  },
  // levantar mueble: roce y crujido
  pickup() {
    sndNoise(.14, .035, 800, 1, 0, 'bandpass', 1400);
    beep(rnd(180, 220), .05, 'triangle', .025, 260, .04);
  },
});

// libro (y bestiario): pasa página al abrir y al cambiar de pestaña o de página
const _openBook10 = openBook;
openBook = function (...a) { SFX.page(); return _openBook10.apply(this, a); };
// tablón de mejoras y agenda: papel solo al abrirlos, no al repintar
const _openUpgrades10 = openUpgrades;
openUpgrades = function (...a) { if (ui !== 'modal') SFX.paper(); return _openUpgrades10.apply(this, a); };
const _openAgenda10 = openAgenda;
openAgenda = function (...a) { if (ui !== 'modal') SFX.paper(); return _openAgenda10.apply(this, a); };

// puertas automáticas: ahora suenan según lo lejos que estén de ti
updDoors = function (dt, actors) {
  const cp = camera.position;
  doors.forEach(d => {
    let near = false;
    if (!d.locked) for (const a of actors) { const dx = a.x - d.x, dz = a.z - d.z; if (dx * dx + dz * dz < 6.5) { near = true; break; } }
    const tgt = near ? 1.45 * d.swing : 0;
    if (near && Math.abs(d.ang) < .05) SFX.door(clamp(1 - Math.hypot(cp.x - d.x, cp.z - d.z) / 16, 0, 1));
    d.ang = lerp(d.ang, tgt, Math.min(1, dt * 6));
    d.pv.rotation.y = d.ang;
  });
};

/* ---------------- E4 · 2) pasos: dentro de la clínica suenan con eco de sala ---------------- */
function sndIndoor() {
  const env = currentEnv();
  return env === 'clinic' || env === 'lab' || env === 'house' || inHouse != null || player.z < -200;
}
let stepSide = 0;
const _stepSnd10 = SFX.step;
SFX.step = function () {
  const s = surfaceAt(player.x, player.z), side = (stepSide ^= 1) ? 1.06 : .94;
  if (!sndIndoor()) { _stepSnd10(); return; }
  // dentro: madera o piedra con talón + punta y una reflexión corta de la sala
  const echo = (d, k) => {
    if (s === 'stone') { noiseBurst(.04, .045 * k, 2400 * side, d); beep(rnd(120, 140) * side, .05, 'triangle', .035 * k, null, d); }
    else { beep(rnd(140, 175) * side, .07, 'triangle', .055 * k, rnd(95, 115), d); noiseBurst(.03, .02 * k, 800, d); }
  };
  echo(0, 1); echo(.075, .28); echo(.15, .1);
  if (s === 'wood' && Math.random() < .12) beep(rnd(320, 420), .18, 'sawtooth', .006, rnd(260, 300), .05); // tabla que cruje
};

/* ---------------- E4 · 3) camas de ambiente continuas ---------------- */
// cuatro capas en bucle que se mezclan solas: viento, hojas, tono de sala y murmullo de gente
let BED = null;
function bedBuf(sec, brown) {
  const len = Math.floor(AC.sampleRate * sec), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; }
  return buf;
}
function bedInit() {
  if (BED || !AC || AC.state !== 'running') return;
  try {
    const white = bedBuf(4, false), brown = bedBuf(6, true);
    const loop = (buf, rate = 1) => { const s = AC.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; s.start(); return s; };
    const out = (node, v = 0) => { const g = AC.createGain(); g.gain.value = v; node.connect(g).connect(AC.destination); return g; };
    const lfo = (freq, depth, param) => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = freq; g.gain.value = depth; o.connect(g).connect(param); o.start(); return o; };
    // viento: marrón con paso bajo que respira
    const wf = AC.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 380; wf.Q.value = .7;
    loop(brown).connect(wf); lfo(.07, 160, wf.frequency);
    const wind = out(wf);
    // hojas: blanco con paso banda alto y ráfagas lentas
    const lf = AC.createBiquadFilter(); lf.type = 'bandpass'; lf.frequency.value = 3200; lf.Q.value = .6;
    const lam = AC.createGain(); lam.gain.value = .6; loop(white, .9).connect(lf).connect(lam); lfo(.18, .4, lam.gain);
    const leaves = out(lam);
    // tono de sala: marrón muy grave + zumbido suave (dentro de la clínica y las casas)
    const rf = AC.createBiquadFilter(); rf.type = 'lowpass'; rf.frequency.value = 160;
    loop(brown, .7).connect(rf);
    const room = out(rf);
    // murmullo: blanco por dos formantes con modulación silábica (4 Hz) que cambia sola
    const cam = AC.createGain(); cam.gain.value = .5;
    const f1 = AC.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 520; f1.Q.value = 4;
    const f2 = AC.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1500; f2.Q.value = 5;
    const src = loop(white, 1.1); src.connect(f1); src.connect(f2);
    const g2 = AC.createGain(); g2.gain.value = .5; f2.connect(g2);
    f1.connect(cam); g2.connect(cam);
    const syl1 = lfo(3.7, .35, cam.gain), syl2 = lfo(5.3, .2, cam.gain);
    const crowd = out(cam);
    BED = { wind, leaves, room, crowd, f1, f2, syl1, syl2, babT: 0, talkT: 3, tick: 1 };
  } catch (e) { BED = null; }
}
function bedSet(g, v) { g.gain.setTargetAtTime(Math.max(0, v), AC.currentTime, .6); }

// gente cerca de la cámara (pesa más cuanto más cerca); devuelve la suma y la más cercana
const _v10 = new THREE.Vector3();
function peopleNear(R = 14) {
  const cp = camera.position; let sum = 0, list = [];
  const add = (pos, who) => { const d = Math.hypot(pos.x - cp.x, pos.z - cp.z); if (d < R && Math.abs(pos.y - (cp.y - 1.6)) < 4) { sum += 1 - d / R; list.push({ who, d }); } };
  if (inHouse == null) {
    walkers.forEach(w => add(w.p.getWorldPosition(_v10), w.name));
    STALL_NPCS.forEach(n => add(n.p.getWorldPosition(_v10), n.d && n.d.id));
  }
  patients.forEach(p => { if (p.owner && p.owner.parent) add(p.owner.position, p.ownerName); });
  staffActors.forEach(a => add(a.mesh.position, a.s ? a.s.name : 'staff'));
  return { sum, list };
}
const CHARLA = ['¿Has visto lo del dragón?', 'Pues mi grifo no come nada.', 'Ay, qué frío hace hoy.', '¿Y tú qué traes?', 'Dicen que el veterinario es nuevo.', 'Mira, mira, ¡qué bonito!', 'Mañana llueve, ya verás.', 'No sé yo...', '¡Qué me dices!', 'Hay que ver.', 'Eso le dije yo.', '¿Cuánto cobra?'];

function updBeds(dt) {
  if (!AC || AC.state !== 'running') return;
  bedInit(); if (!BED) return;
  const playing = mode === 'play' && !document.hidden && MASTER_VOL > 0;
  const env = currentEnv(), indoor = sndIndoor(), h = S.hour, night = h < 6.5 || h >= 20.5, dusk = h >= 18.5 && h < 20.5;
  const cave = typeof CAVE !== 'undefined' && Math.hypot(player.x, player.z - 202) < CAVE.R + 3;
  const mv = playing ? MASTER_VOL : 0;
  // fuera: viento más fuerte de noche y en el valle; dentro se oye apagado
  let wind = indoor ? .012 : night ? .07 : env === 'valley' || env === 'angel' ? .055 : .035;
  if (cave) wind = .01;
  bedSet(BED.wind, wind * mv);
  bedSet(BED.leaves, (indoor || cave ? 0 : night ? .006 : dusk ? .012 : .018) * mv);
  bedSet(BED.room, (indoor ? (night ? .05 : .08) : 0) * mv);
  // murmullo según la gente que haya cerca (dentro rebota más)
  const pn = peopleNear(indoor ? 11 : 14), n = pn.sum;
  bedSet(BED.crowd, (n > .6 ? Math.min(.05, .009 * n * (indoor ? 1.3 : 1)) : 0) * mv);
  // las vocales del murmullo cambian solas para que no suene a ruido fijo
  BED.babT -= dt;
  if (BED.babT <= 0) {
    BED.babT = rnd(.12, .28); const [F1, F2] = pick(VOWELS), t = AC.currentTime;
    BED.f1.frequency.setTargetAtTime(F1 * rnd(.85, 1.1), t, .05); BED.f2.frequency.setTargetAtTime(F2 * rnd(.85, 1.1), t, .05);
    BED.syl1.frequency.setTargetAtTime(rnd(3, 5), t, .3);
  }
  // de vez en cuando se entiende a alguien suelto (más a menudo cuanta más gente)
  BED.talkT -= dt;
  if (playing && BED.talkT <= 0) {
    BED.talkT = n > .6 ? rnd(2.5, 6) / Math.min(3, n) : 3;
    if (n > .6 && pn.list.length && ui == null) { const p = pick(pn.list); murmur(String(p.who), pick(CHARLA), clamp(.35 * (1 - p.d / 14), .05, .3)); }
  }
  // reloj de pared de la recepción: tic-tac flojito cuando estás cerca
  BED.tick -= dt;
  if (playing && BED.tick <= 0) {
    BED.tick += 1;
    const R = ROOMS[GRID.entrance], dc = R ? Math.hypot(player.x - R.c.x, player.z - R.c.z) : 99;
    if (env === 'clinic' && dc < 6) { const k = 1 - dc / 6, tic = (BED.tock = !BED.tock); beep(tic ? 2100 : 1800, .02, 'square', .012 * k); noiseBurst(.015, .012 * k, 4000); }
  }
}

/* ---------------- enganches ---------------- */
const _step10 = step;
step = function (dt) { _step10(dt); updBeds(dt); };

/* ---------------- depuración: ?sndtest → dispara todos los sonidos nuevos y saca las capas por consola ---------------- */
(function () {
  const _dh10 = debugHooks;
  debugHooks = function () {
    _dh10();
    if (!new URLSearchParams(location.search).has('sndtest')) return;
    ensureAC();
    setTimeout(() => {
      [['page', 'paper', 'door', 'buy', 'place', 'pickup', 'step'].map(k => () => SFX[k]()), () => { openBook(); closeModal(true); }, () => { openUpgrades(); closeModal(true); }, () => { openAgenda(); closeModal(true); }].flat()
        .forEach((f, i) => { try { f(); } catch (e) { console.log('SNDTEST ERROR ' + i + ' ' + e.message + ' ' + (e.stack || '').split(String.fromCharCode(10))[1]); } });
      for (let i = 0; i < 40; i++) step(1 / 20);
      console.log('SNDTEST AC=' + (AC && AC.state) + ' BED=' + !!BED + ' env=' + currentEnv() + ' gente=' + peopleNear().sum.toFixed(2) +
        (BED ? ' viento=' + BED.wind.gain.value.toFixed(3) + ' hojas=' + BED.leaves.gain.value.toFixed(3) + ' sala=' + BED.room.gain.value.toFixed(3) + ' murmullo=' + BED.crowd.gain.value.toFixed(3) : ''));
    }, 500);
  };
})();

/* =========================================================================
   E5 · texturas de la clínica con más profundidad
   Texturas nuevas a doble resolución, cada una con su mapa de relieve
   (normal map sacado de una altura dibujada a la vez que el color): tablas
   con ranuras y clavos, yeso con manchas y grietas, piedra con juntas
   hundidas, entramado con vigas que sobresalen y zócalo con molduras.
   Solo se usan al construir la clínica (el pueblo no cambia). Además,
   rodapiés y cornisa en cada sala y techo de tablas con vigas texturizadas.
   ========================================================================= */
// dibuja color y altura a la vez: draw(c, h, N) recibe dos contextos 2D (h en grises: claro = alto)
function reliefTex(N, draw, strength = 2.2) {
  const cc = document.createElement('canvas'), hc = document.createElement('canvas');
  cc.width = cc.height = hc.width = hc.height = N;
  const c = cc.getContext('2d'), h = hc.getContext('2d');
  h.fillStyle = '#808080'; h.fillRect(0, 0, N, N);
  draw(c, h, N);
  const hd = h.getImageData(0, 0, N, N).data, nc = document.createElement('canvas'); nc.width = nc.height = N;
  const nctx = nc.getContext('2d'), out = nctx.createImageData(N, N), H = (x, y) => hd[(((y + N) % N) * N + ((x + N) % N)) * 4] / 255;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let nx = (H(x - 1, y) - H(x + 1, y)) * strength, ny = (H(x, y + 1) - H(x, y - 1)) * strength, nz = 1;
    const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * N + x) * 4; out.data[i] = (nx * .5 + .5) * 255; out.data[i + 1] = (ny * .5 + .5) * 255; out.data[i + 2] = (nz * .5 + .5) * 255; out.data[i + 3] = 255;
  }
  nctx.putImageData(out, 0, 0);
  const mk = cv => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; return t; };
  return { map: mk(cc), normal: mk(nc) };
}
const gray = v => { const k = Math.round(clamp(v, 0, 1) * 255); return `rgb(${k},${k},${k})`; };
function speckle(c, h, x0, y0, w, hh, cols, n, hv = null) {
  for (let i = 0; i < n; i++) { const x = x0 + rint(0, w - 1), y = y0 + rint(0, hh - 1); c.fillStyle = pick(cols); c.fillRect(x, y, 1, 1); if (hv != null) { h.fillStyle = gray(hv + rnd(-.06, .06)); h.fillRect(x, y, 1, 1); } }
}
// tablas: filas de tablones con veta, nudos, ranuras, juntas de testa y clavos
function planks(N, rows, pal, groove = '#3a2312', o = {}) {
  return (c, h) => {
    const ph = N / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * ph, cuts = [rint(0, N - 1)]; if (Math.random() < .6) cuts.push((cuts[0] + rint(N * .35, N * .65)) % N);
      const base = pal[r % pal.length];
      c.fillStyle = base; c.fillRect(0, y, N, ph); h.fillStyle = gray(.78); h.fillRect(0, y, N, ph);
      // veta: rayas largas claras y oscuras
      for (let k = 0; k < ph * 5; k++) {
        const gy = y + 1 + rint(0, ph - 3), gx = rint(0, N - 1), gl = rint(6, 26), dark = Math.random() < .55;
        c.fillStyle = dark ? '#00000022' : '#ffffff16'; c.fillRect(gx, gy, gl, 1); if (gx + gl > N) c.fillRect(gx - N, gy, gl, 1);
        h.fillStyle = gray(dark ? .72 : .82); h.fillRect(gx, gy, gl, 1);
      }
      // nudos
      if (Math.random() < .35) { const kx = rint(4, N - 6), ky = y + ph / 2; c.fillStyle = '#00000040'; c.beginPath(); c.ellipse(kx, ky, 3, 1.6, 0, 0, 7); c.fill(); c.fillStyle = '#00000030'; c.fillRect(kx - 6, ky - 1, 12, 1); h.fillStyle = gray(.68); h.beginPath(); h.ellipse(kx, ky, 3, 1.6, 0, 0, 7); h.fill(); }
      // bisel arriba (claro) y ranura abajo (oscura y hundida)
      c.fillStyle = '#ffffff18'; c.fillRect(0, y, N, 1); h.fillStyle = gray(.86); h.fillRect(0, y, N, 1);
      c.fillStyle = '#00000026'; c.fillRect(0, y + ph - 2, N, 1); h.fillStyle = gray(.62); h.fillRect(0, y + ph - 2, N, 1);
      c.fillStyle = groove; c.fillRect(0, y + ph - 1, N, 1); h.fillStyle = gray(.1); h.fillRect(0, y + ph - 1, N, 1);
      // juntas de testa con clavos a los lados
      cuts.forEach(x => {
        c.fillStyle = groove; c.fillRect(x, y, 1, ph - 1); h.fillStyle = gray(.15); h.fillRect(x, y, 1, ph - 1);
        if (!o.noNails) [x - 2, x + 2].forEach(nx => { const ny = y + Math.floor(ph / 2) - 1; c.fillStyle = '#2a2420'; c.fillRect((nx + N) % N, ny, 1, 1); c.fillStyle = '#9a9086'; c.fillRect((nx + N) % N, ny - 1, 1, 1); h.fillStyle = gray(.9); h.fillRect((nx + N) % N, ny - 1, 1, 2); });
      });
    }
  };
}
// yeso: manchas de llana, motas, alguna grieta fina
function plasterDraw(base, vars, crack) {
  return (c, h, N, x0 = 0, y0 = 0, w = N, hh = N) => {
    c.fillStyle = base; c.fillRect(x0, y0, w, hh); h.fillStyle = gray(.5); h.fillRect(x0, y0, w, hh);
    for (let i = 0; i < w * hh / 60; i++) {
      const x = x0 + rnd(0, w), y = y0 + rnd(0, hh), r = rnd(2, 7), up = Math.random() < .5;
      c.fillStyle = up ? '#ffffff0c' : '#0000000a'; c.beginPath(); c.ellipse(x, y, r, r * rnd(.4, .8), rnd(0, 3), 0, 7); c.fill();
      h.fillStyle = up ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.12)'; h.beginPath(); h.ellipse(x, y, r, r * rnd(.4, .8), rnd(0, 3), 0, 7); h.fill();
    }
    speckle(c, h, x0, y0, w, hh, vars, w * hh / 6);
    if (crack) for (let k = 0; k < 2; k++) {
      let x = x0 + rint(4, w - 4), y = y0 + rint(4, hh - 4); const len = rint(6, 16);
      for (let i = 0; i < len; i++) { c.fillStyle = crack; c.fillRect(x, y, 1, 1); h.fillStyle = gray(.3); h.fillRect(x, y, 1, 1); x += rint(-1, 1); y += 1; if (y >= y0 + hh || x < x0 || x >= x0 + w) break; }
    }
  };
}
// sillares, losas y ladrillos: piezas que sobresalen con bisel y juntas hundidas
function blocks(rows, wBase, mortar, pal, o = {}) {
  return (c, h, N) => {
    const rh = N / rows;
    c.fillStyle = mortar; c.fillRect(0, 0, N, N); h.fillStyle = gray(.15); h.fillRect(0, 0, N, N);
    speckle(c, h, 0, 0, N, N, ['#00000022', '#ffffff10'], N * 2, .18);
    for (let r = 0; r < rows; r++) {
      let x = -((r % 2) * wBase / 2) - (o.jitter ? rint(0, wBase / 2) : 0);
      while (x < N) {
        const w = o.jitter ? rint(Math.round(wBase * .7), Math.round(wBase * 1.3)) : wBase, y = r * rh, g = o.gap || 1;
        const bx0 = x + g, by0 = y + g, bw = w - 2 * g, bh = rh - 2 * g, col = pick(pal);
        const put = (dx) => {
          c.fillStyle = col; c.fillRect(bx0 + dx, by0, bw, bh);
          h.fillStyle = gray(.82); h.fillRect(bx0 + dx, by0, bw, bh);
          // bisel: borde de arriba e izquierda más claro, abajo y derecha más oscuro
          c.fillStyle = '#ffffff1c'; c.fillRect(bx0 + dx, by0, bw, 1); c.fillRect(bx0 + dx, by0, 1, bh);
          c.fillStyle = '#0000002a'; c.fillRect(bx0 + dx, by0 + bh - 1, bw, 1); c.fillRect(bx0 + dx + bw - 1, by0, 1, bh);
          h.fillStyle = gray(.6); h.fillRect(bx0 + dx, by0, bw, 1); h.fillRect(bx0 + dx, by0 + bh - 1, bw, 1); h.fillRect(bx0 + dx, by0, 1, bh); h.fillRect(bx0 + dx + bw - 1, by0, 1, bh);
          // superficie picada
          for (let i = 0; i < bw * bh / 14; i++) { const px = bx0 + dx + rint(1, bw - 2), py = by0 + rint(1, bh - 2), d = Math.random() < .6; c.fillStyle = d ? '#00000018' : '#ffffff12'; c.fillRect(px, py, 1, 1); h.fillStyle = gray(d ? .72 : .88); h.fillRect(px, py, 1, 1); }
          if (o.chips && Math.random() < .3) { const px = bx0 + dx + (Math.random() < .5 ? 0 : bw - 3), py = by0 + rint(0, bh - 3); c.fillStyle = mortar; c.fillRect(px, py, 3, 2); h.fillStyle = gray(.35); h.fillRect(px, py, 3, 2); }
        };
        put(0); if (x + w > N) put(-N); if (x < 0) put(N);
        x += w;
      }
    }
  };
}
const CTEX = {
  cWood: reliefTex(128, planks(128, 8, ['#9a643a', '#8a5830', '#a46c40', '#7e5029', '#94603a', '#86552f'])),
  cCeil: reliefTex(64, planks(64, 4, ['#c8a274', '#bf986a', '#cfaa7c', '#b88f60'], '#6a4a2a', { noNails: true }), 1.6),
  cBeam: reliefTex(64, planks(64, 2, ['#6a4224', '#5e3a1f'], '#2a1a0c', { noNails: true }), 2.6),
  cPlaster: reliefTex(64, plasterDraw('#f0e8d6', ['#e8dfca', '#f6f0e2', '#e2d8c0', '#ece2cc'], '#cfc2a6'), 1.4),
  cAshlar: reliefTex(128, blocks(4, 44, '#6e665c', ['#b8ad9a', '#a89e8a', '#c2b8a4', '#aea390', '#9e9482'], { chips: true }), 2.6),
  cStone: reliefTex(128, blocks(6, 26, '#4e4a44', ['#9c968c', '#a8a296', '#8e887e', '#b2ab9e', '#958f84'], { jitter: true, chips: true }), 2.6),
  cBrick: reliefTex(64, blocks(4, 32, '#7a6a5e', ['#a4543e', '#b0603f', '#94483a', '#a85a44', '#9c4e3a'], { chips: true }), 2.8),
  cTimber: reliefTex(128, (c, h, N) => {
    plasterDraw('#efe4c8', ['#e6d9b8', '#f6eed8', '#eadcbc'], '#d4c4a0')(c, h, N);
    const beam = (x, y, w, hh) => {
      c.fillStyle = '#4a2e18'; c.fillRect(x, y, w, hh); h.fillStyle = gray(.92); h.fillRect(x, y, w, hh);
      for (let i = 0; i < w * hh / 10; i++) { const vx = x + rint(0, w - 1), vy = y + rint(0, hh - 1); c.fillStyle = pick(['#3c2412', '#56361e', '#42280f']); w > hh ? c.fillRect(vx, vy, rint(3, 8), 1) : c.fillRect(vx, vy, 1, rint(3, 8)); }
      h.fillStyle = gray(.7); h.fillRect(x, y, w, 1); h.fillRect(x, y + hh - 1, w, 1); h.fillRect(x, y, 1, hh); h.fillRect(x + w - 1, y, 1, hh);
    };
    // tornapuntas en diagonal (líneas lisas, no escalones)
    [[[14, 10], [58, 118]], [[114, 10], [70, 118]]].forEach(([[x1, y1], [x2, y2]]) => {
      [[c, '#4a2e18', 9], [h, gray(.7), 9], [h, gray(.92), 6]].forEach(([ctx, col, lw]) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
      c.strokeStyle = '#3c2412'; c.lineWidth = 1; c.beginPath(); c.moveTo(x1 + 2, y1); c.lineTo(x2 + 2, y2); c.stroke();
      c.strokeStyle = '#ffffff14'; c.beginPath(); c.moveTo(x1 - 3, y1); c.lineTo(x2 - 3, y2); c.stroke();
    });
    beam(0, 0, N, 10); beam(0, N - 10, N, 10); beam(0, 0, 10, N); beam(60, 0, 10, N);
    // clavijas de madera en los cruces
    [[5, 5], [65, 5], [5, 123], [65, 123]].forEach(([x, y]) => { c.fillStyle = '#2a1a0c'; c.fillRect(x - 1, y - 1, 2, 2); h.fillStyle = gray(1); h.fillRect(x - 1, y - 1, 2, 2); });
  }, 2.4),
  cWainscot: reliefTex(64, (c, h, N) => {
    c.fillStyle = '#6b4428'; c.fillRect(0, 0, N, N); h.fillStyle = gray(.6); h.fillRect(0, 0, N, N);
    for (let i = 0; i < 260; i++) { c.fillStyle = pick(['#00000016', '#ffffff0e']); c.fillRect(rint(0, N - 1), rint(0, N - 1), 1, rint(2, 7)); }
    // travesaño de arriba y de abajo
    [[0, 4], [N - 4, 4]].forEach(([y, hh]) => { c.fillStyle = '#5a3820'; c.fillRect(0, y, N, hh); h.fillStyle = gray(.85); h.fillRect(0, y, N, hh); c.fillStyle = '#ffffff1a'; c.fillRect(0, y, N, 1); });
    // dos cuarterones con moldura: marco elevado, bisel y panel hundido
    [6, 38].forEach(px => {
      const py = 10, w = 20, hh = 44;
      c.fillStyle = '#4a2e18'; c.fillRect(px, py, w, hh); h.fillStyle = gray(.3); h.fillRect(px, py, w, hh);
      c.fillStyle = '#7a4e2e'; c.fillRect(px + 2, py + 2, w - 4, hh - 4); h.fillStyle = gray(.45); h.fillRect(px + 2, py + 2, w - 4, hh - 4);
      c.fillStyle = '#84563a'; c.fillRect(px + 4, py + 4, w - 8, hh - 8); h.fillStyle = gray(.7); h.fillRect(px + 4, py + 4, w - 8, hh - 8);
      c.fillStyle = '#ffffff1e'; c.fillRect(px + 2, py + 2, w - 4, 1); c.fillRect(px + 2, py + 2, 1, hh - 4);
      c.fillStyle = '#00000030'; c.fillRect(px + 2, py + hh - 3, w - 4, 1); c.fillRect(px + w - 3, py + 2, 1, hh - 4);
    });
  }, 2.6),
};
// brillo por material: madera barnizada brilla algo, yeso casi nada
const CSHINE = { cWood: [22, 0x2a2016], cCeil: [6, 0x0c0a08], cBeam: [10, 0x141008], cPlaster: [3, 0x060606], cAshlar: [8, 0x141414], cStone: [10, 0x0e0e0e], cBrick: [4, 0x0a0806], cTimber: [5, 0x0a0806], cWainscot: [18, 0x221a10] };
function cmat(name, scale = .5, tint = 0xffffff) {
  const k = 'c10|' + name + '|' + scale + '|' + tint;
  if (!matCache[k]) {
    const T = CTEX[name], [sh, sp] = CSHINE[name] || [6, 0x0a0a0a];
    const m = new THREE.MeshPhongMaterial({ map: T.map, normalMap: T.normal, normalScale: new THREE.Vector2(1, 1), color: tint, shininess: sh, specular: sp });
    m.userData.wuv = scale; matCache[k] = m;
  }
  return matCache[k];
}
// mientras se construye la clínica, las texturas viejas se cambian por las nuevas
const CMAP = { wood: 'cWood', plasterLime: 'cPlaster', timber: 'cTimber', ashlar: 'cAshlar', stone: 'cStone', brick: 'cBrick', wainscot: 'cWainscot' };
let CLIN_TEX = false;
const _tmat10 = tmat;
tmat = function (name, scale = .5, tint = 0xffffff) { return CLIN_TEX && CMAP[name] ? cmat(CMAP[name], scale, tint) : _tmat10(name, scale, tint); };
// techo (color liso 0xe8dcc0) → tablas claras; vigas (0x5a3820) → madera oscura con veta
const _mat10 = mat;
mat = function (hex, e = 0) {
  if (CLIN_TEX && !e && hex === 0xe8dcc0) return cmat('cCeil', 1);
  if (CLIN_TEX && !e && hex === 0x5a3820) return cmat('cBeam', 1.5);
  return _mat10(hex, e);
};

// rodapiés abajo y cornisa arriba, en todas las paredes de dentro, con hueco en las puertas
function clinicTrim() {
  if (!clinicSt) return;
  const g = new THREE.Group(), s = GRID.size, hs = s / 2, in_ = hs - .16, H = GRID.H;
  const nb = j => j >= 0 && !!ROOMS[j];
  const skirtM = cmat('cBeam', 2), corniceM = cmat('cBeam', 2, 0xd8c0a0), labM = _mat10(0x2a2034);
  const seg = (M, axis, fixed, a, b, y, hh, dep) => {   // tramo pegado a la pared, de a a b
    if (b - a < .05) return;
    const m = new THREE.Mesh(BOX, M);
    if (axis === 'x') { m.scale.set(b - a, hh, dep); m.position.set((a + b) / 2, y, fixed); }
    else { m.scale.set(dep, hh, b - a); m.position.set(fixed, y, (a + b) / 2); }
    m.receiveShadow = true; g.add(m);
  };
  for (const k in ROOMS) {
    if (k === 'pueblo') continue;
    const R = ROOMS[k], c = R.c, { c: col, r } = slotRC(R.slot), lab = R.type === 'lab';
    const sides = [
      { axis: 'z', fixed: c.x + in_ - .03, mid: c.z, door: nb(slotIdx(col + 1, r)) ? 1.6 : 0, sgn: -1 },
      { axis: 'z', fixed: c.x - in_ + .03, mid: c.z, door: nb(slotIdx(col - 1, r)) ? 1.6 : 0, sgn: 1 },
      { axis: 'x', fixed: c.z - in_ + .03, mid: c.x, door: nb(slotIdx(col, r + 1)) ? 1.6 : 0, sgn: 1 },
      { axis: 'x', fixed: c.z + in_ - .03, mid: c.x, door: nb(slotIdx(col, r - 1)) ? 1.6 : R.slot === GRID.entrance ? 1.8 : 0, sgn: -1 },
    ];
    for (const sd of sides) {
      const a = sd.mid - in_, b = sd.mid + in_, d = sd.door / 2 + .02;
      const parts = sd.door ? [[a, sd.mid - d], [sd.mid + d, b]] : [[a, b]];
      parts.forEach(([p, q]) => {
        seg(lab ? labM : skirtM, sd.axis, sd.fixed + sd.sgn * .03, p, q, .09, .18, .08);          // rodapié
        seg(lab ? labM : skirtM, sd.axis, sd.fixed + sd.sgn * .045, p, q, .195, .03, .11);         // listón de remate
        if (!BUILD_CUTAWAY) seg(lab ? labM : corniceM, sd.axis, sd.fixed + sd.sgn * .05, p, q, H - .09, .16, .12); // cornisa
      });
    }
  }
  clinicSt.add(mergeGroup(g));
}
const _buildClinic10 = buildClinic;
buildClinic = function (...a) {
  CLIN_TEX = true;
  try { _buildClinic10.apply(this, a); } finally { CLIN_TEX = false; }
  clinicTrim();
};
