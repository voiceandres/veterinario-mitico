'use strict';
/* =========================================================
   VETERINARIO MÍTICO · lore12 · G6 cansancio, G7 pathfinding,
   G9b partículas solo fuera, G14 citas que ya esperan,
   G15 carro de pago y establo, G16 tope y reposición de remedios
   ========================================================= */
const Q12 = new URLSearchParams(location.search);
function ensure12() {
  if (!S) return;
  if (S.carOwned === undefined) S.carOwned = false;
  if (S.tired === undefined) S.tired = 0;
  if (!S.stock12 && S.stock) { S.stock12 = true; Object.keys(REMEDIOS).forEach(k => { if (!S.stock[k]) S.stock[k] = 2; }); }   // G16: 2 de cada para empezar
}

/* ---------------- G6: seguir pasada la hora, con cansancio ---------------- */
const HORA_DESMAYO = 30;   // 6:00 del día siguiente: te quedas dormido donde estés
function fatigue() {
  if (!S || mode !== 'play') return 0;
  const late = clamp((S.hour - 21) / 6, 0, 1);                       // 21:00 nada, 24:00 50 %, 3:00 100 %
  const rest = (S.tired || 0) * clamp((12.5 - S.hour) / 4, 0, 1);    // resaca de sueño hasta mediodía
  return clamp(late + rest, 0, 1);
}
const cureChance = () => 1 - .6 * fatigue();
const tiredWarn = { 22: '🥱 Las 22:00. Empiezas a notar el sueño: con cansancio fallas más los tratamientos.', 24: '😪 Medianoche. Te pesan los párpados; si trasnochas, mañana te levantarás más tarde.', 27: '😵 Las 3:00. Vas sonámbulo. A las 6:00 te quedarás dormido donde estés.' };
updDay = function (dt) {
  if (clockPaused()) return;
  ensure12();
  const h0 = S.hour;
  S.hour += dt * DAYLEN[CFG.dayLen] / 60 * S.admin.speed;
  // G14: el de la cita sale de casa con tiempo para estar sentado a su hora
  if (S.hour >= HORA_INICIO && S.hour < HORA_CIERRA - .4 && SEATS.length && seatsFree().length) {
    const lead = apptLead();
    const nextAppt = S.appts.find(a => a.state === 'pendiente' && S.hour >= a.time - lead);
    if (nextAppt) { nextAppt.state = 'en_curso'; spawnPatient(false, nextAppt); }
    else if (S.admin.noLimit && S.hour >= HORA_ABRE && S.hour >= S.nextArr) { spawnPatient(false, null); S.nextArr = S.hour + .12; }
  }
  if (S.hour >= HORA_CIERRA && !S.today.closedMsg) {
    S.today.closedMsg = true; SFX.bell();
    toast('🌙 Son las 20:00 y la clínica cierra. Puedes seguir despierto, pero el cansancio irá subiendo. Para dormir, ve a la agenda de recepción.');
  }
  for (const k in tiredWarn) if (h0 < +k && S.hour >= +k) toast(tiredWarn[k], 'bad');
  if (S.hour >= HORA_DESMAYO && !activePatient && !ui) {
    toast('💤 Te has quedado dormido de pie. Mañana te va a costar arrancar.', 'bad');
    endDay(true);
  }
  if (openSign) { openSign.visible = isOpen(); closedSign.visible = !isOpen(); }
};
const _endDay12 = endDay;
endDay = function (forced) { ensure12(); S.sleptAt = S.hour; return _endDay12(forced); };
const _newDay12 = newDay;
newDay = function () {
  const late = Math.max(0, (S.sleptAt || 0) - 23);   // dormir después de las 23:00 pasa factura
  _newDay12();
  S.tired = clamp(late / 5, 0, .7);
  if (late > 0) {
    S.hour = HORA_INICIO + Math.min(2.5, late * .6);
    toast(`😴 Te acostaste tarde: te levantas a las ${hourStr(S.hour)} y sigues algo cansado hasta mediodía.`, 'bad');
    save();
  }
  S.sleptAt = 0;
};
// horas pasadas las 24:00 → 00:xx, 01:xx…
const fixHour = s => String(s).replace(/\b(2[4-9]|3[0-3]):([0-5]\d)\b/g, (m, h, mm) => String(h - 24).padStart(2, '0') + ':' + mm);
const _openModal12 = openModal;
openModal = function (html, o) { return _openModal12(fixHour(html), o); };
const _updHud12 = updHud;
updHud = function () {
  _updHud12();
  if (!S) return;
  $('#hClock').textContent = fixHour(hourStr(S.hour));
  const f = fatigue();
  if (f > .02) { const o = $('#hOpen'); o.textContent = (isOpen() ? 'Abierto' : 'Cerrado') + ` · 😴 ${Math.round(f * 100)}%`; o.title = `Cansancio: aciertas un ${Math.round(cureChance() * 100)}% de los tratamientos`; }
  const g = $('#hGoal');
  if (S.hour >= HORA_CIERRA && g.textContent.startsWith('🌙')) g.textContent = S.hour >= 24 ? '😪 Es muy tarde: duerme en la agenda de recepción' : '🌙 Puedes seguir despierto o dormir en la agenda de recepción';
};
// el cansancio se nota: viñeta oscura, parpadeos y la cámara se balancea
let tiredDiv = null, yawnT = 40, blink = 0;
function updTiredFx(dt) {
  if (!tiredDiv) { tiredDiv = document.createElement('div'); tiredDiv.id = 'tiredFx'; tiredDiv.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;background:radial-gradient(ellipse at center,transparent 35%,rgba(8,4,20,.95) 100%);opacity:0;transition:opacity .4s'; document.body.appendChild(tiredDiv); }
  const f = mode === 'play' ? fatigue() : 0;
  if (f > .35 && !ui) { yawnT -= dt; if (yawnT <= 0) { yawnT = rnd(35, 70) / f; blink = 1; floatText(camera.position.clone().add(new THREE.Vector3(-Math.sin(player.yaw) * 2, .2, -Math.cos(player.yaw) * 2)), pick(['🥱 *bostezo*', '😪 Uf…', '💤 Se me cierran los ojos']), '#cfc6ff', 2); } }
  blink = Math.max(0, blink - dt * 1.3);
  tiredDiv.style.opacity = Math.min(1, f * .7 + Math.sin(Math.min(1, blink) * Math.PI) * .9).toFixed(3);
  if (f > 0 && mode === 'play' && !ui && !driving) { camera.rotation.z += Math.sin(T * .55) * .03 * f; camera.rotation.x += Math.sin(T * .37) * .012 * f; }
}
// tratamientos: con sueño el remedio correcto puede no hacer efecto (G6) y sin existencias no se puede usar (G16)
const _applyRemedy12 = applyRemedy;
applyRemedy = function (id) {
  const p = activePatient, R = activeRoom;
  if (!p || p.state !== 'treat') return;
  const r = REMEDIOS[id];
  if (!S.stock[id]) { SFX.bad(); toast(`Se te ha acabado ${r.i} <b>${r.n}</b>. Repón en la estantería de remedios o en la herbolaria.`, 'bad'); return; }
  if (MALES[p.pet.mal].cure === id && Math.random() > cureChance()) {
    S.stock[id]--;
    const pos = R.table.clone().add(new THREE.Vector3(0, .4, 0));
    burst(pos, r.c, 10, { e: .3 });
    p.pet.hp -= 10; SFX.bad(); SFX.creature(p.pet.sp, 'sick');
    floatText(pos.clone().add(new THREE.Vector3(0, .6, 0)), '😪 Te tiembla el pulso… no ha hecho efecto (−10 ❤)', '#cfc6ff', 2.4);
    if (p.pet.hp <= 0) { closeTreat(false); die(p, R); } else renderTreat();
    return;
  }
  return _applyRemedy12(id);
};
const _renderTreat12 = renderTreat;
renderTreat = function () {
  _renderTreat12();
  const el = $('#treat');
  el.querySelectorAll('.rem button[data-r]').forEach(b => {
    if (S.stock[b.dataset.r]) return;
    b.classList.add('agotado'); b.style.opacity = '.45';
    const n = b.querySelector('.n'); if (n) n.textContent = 'Agotado';
  });
  const tr = el.querySelector('.trow span');
  if (tr) tr.textContent = 'Sin existencias no puedes usar un remedio: repón en la estantería. La salud baja mientras está en la camilla.';
  const f = fatigue();
  if (f > .02 && !el.querySelector('.tiredNote')) {
    const d = document.createElement('div'); d.className = 'tiredNote';
    d.style.cssText = 'margin:6px 0;padding:4px 8px;border-radius:6px;background:#2a2340;color:#cfc6ff;font-size:13px';
    d.textContent = `😴 Cansancio ${Math.round(f * 100)}%: aunque aciertes el remedio, solo funciona un ${Math.round(cureChance() * 100)}% de las veces.`;
    const rem = el.querySelector('.rem'); if (rem) rem.before(d);
  }
};

/* ---------------- G16: tope de existencias por remedio ---------------- */
function stockMax() { return 6 + (roomsOf('almacen').length ? 6 : 0) + 2 * (S.up.proveedores || 0); }
openShop = function () {
  const disc = Math.round((1 - remedyDiscount()) * 100), max = stockMax();
  openModal(`<h2>🧪 Estantería de remedios</h2>
    <p>Tienes <b>${Math.floor(S.money)} 💰</b>. Caben <b>${max}</b> de cada remedio${roomsOf('almacen').length ? '' : ' (con un almacén caben 6 más)'}. Pack de 5: 10% extra de descuento.${disc ? ` <b>Descuento de almacén activo: −${disc}%</b>.` : ''}</p>
    <div class="grid">${Object.entries(REMEDIOS).map(([id, r]) => {
      const pr = remedyPrice(id), n = S.stock[id] || 0, room = max - n;
      const st = n ? `Tienes <b>${n}/${max}</b>` : '<b style="color:#ff7a6a">Agotado</b>';
      return `<div class="item"><div class="ic">${r.i}</div><div class="t"><b>${r.n}</b><br>${r.h}<br>${st} · ${pr} 💰/u</div>
        <div class="col"><button data-b="${id}" data-q="1" ${room < 1 ? 'disabled' : ''}>+1</button><button data-b="${id}" data-q="${Math.min(5, Math.max(1, room))}" ${room < 2 ? 'disabled' : ''}>+${Math.min(5, Math.max(2, room))}</button></div></div>`;
    }).join('')}</div>`, { cls: 'panel wide' });
  $('#mbox').querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
    const id = b.dataset.b, q = Math.min(+b.dataset.q, stockMax() - (S.stock[id] || 0));
    if (q < 1) { SFX.bad(); toast('Ya no cabe más en la estantería.', 'bad'); return; }
    const cost = Math.round(remedyPrice(id) * q * (q === 5 ? .9 : 1));
    if (S.money < cost) { SFX.bad(); toast('No llega el dinero.', 'bad'); return; }
    S.money -= cost; S.today.spent += cost; S.stock[id] = (S.stock[id] || 0) + q; SFX.buy(); openShop();
  });
};
let stockT = 0;
function clampStock(dt) {
  stockT -= dt; if (stockT > 0 || !S || !S.stock) return; stockT = .5;
  const max = stockMax();
  for (const k in S.stock) if (S.stock[k] > max) S.stock[k] = max;
}

/* ---------------- G14: citas que ya esperan en la clínica ---------------- */
// Cuánto antes sale de casa (en horas de juego) el de la cita para estar sentado a su hora.
function apptLead() {
  const gate = new THREE.Vector3(EX, 0, GRID.zf + 1.5);
  let far = 30;
  HOUSES.forEach(h => { far = Math.max(far, Math.abs(h.door.x - gate.x) + Math.abs(h.door.z - gate.z)); });
  const secs = (far * 1.15 + 16) / 2.5;
  return secs * DAYLEN[CFG.dayLen] / 60 * (S.admin.speed || 1) + .1;
}
// mientras espera antes de su hora no pierde paciencia
function apptPatience(dt) {
  if (ui === 'modal' || ui === 'pause') return;
  patients.forEach(p => { if (p.state === 'sit' && p.appt && S.hour < p.appt.time + .2) p.patience = Math.min(p.maxPat, p.patience + dt); });
}

/* ---------------- G7: pathfinding (rejilla de 1 m con A*) ---------------- */
const NAV = { x0: -134, z0: -31, w: 268, h: 248, g: null, dirty: true };
function navBuild() {
  const g = new Uint8Array(NAV.w * NAV.h), inf = .45;
  for (const L of [COL.town, COL.clinic]) for (const b of L) {
    if (b.off || b.z1 < -200) continue;
    const i1 = Math.max(0, Math.floor(b.x1 - inf - NAV.x0)), i2 = Math.min(NAV.w - 1, Math.floor(b.x2 + inf - NAV.x0));
    const j1 = Math.max(0, Math.floor(b.z1 - inf - NAV.z0)), j2 = Math.min(NAV.h - 1, Math.floor(b.z2 + inf - NAV.z0));
    for (let j = j1; j <= j2; j++) for (let i = i1; i <= i2; i++) g[j * NAV.w + i] = 1;
  }
  NAV.g = g; NAV.dirty = false;
}
const navCX = i => NAV.x0 + i + .5, navCZ = j => NAV.z0 + j + .5;
function navFree(i, j) { return i >= 0 && j >= 0 && i < NAV.w && j < NAV.h && !NAV.g[j * NAV.w + i]; }
function navCell(x, z) {
  let i = Math.floor(x - NAV.x0), j = Math.floor(z - NAV.z0);
  if (navFree(i, j)) return [i, j];
  for (let r = 1; r <= 5; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
    if (navFree(i + di, j + dj)) return [i + di, j + dj];
  }
  return null;
}
// ¿se puede ir en línea recta? (rejilla + pendientes/barranco)
function navLine(ax, az, bx2, bz) {
  const d = Math.hypot(bx2 - ax, bz - az), n = Math.max(1, Math.ceil(d / .4));
  let px = ax, pz = az;
  for (let k = 1; k <= n; k++) {
    const x = ax + (bx2 - ax) * k / n, z = az + (bz - az) * k / n;
    if (!navFree(Math.floor(x - NAV.x0), Math.floor(z - NAV.z0))) return false;
    if (walkBlocked(x, z, px, pz)) return false;
    px = x; pz = z;
  }
  return true;
}
const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
let navStats = { calls: 0, fails: 0 };
// Devuelve los puntos a seguir (sin el de salida, con el destino exacto al final).
function navPath(from, to, maxExp = 30000) {
  if (NAV.dirty || !NAV.g) navBuild();
  navStats.calls++;
  const dest = new THREE.Vector3(to.x, 0, to.z);
  if (from.z < -200 || to.z < -200) return [dest];
  if (navLine(from.x, from.z, to.x, to.z)) return [dest];
  const s = navCell(from.x, from.z), e = navCell(to.x, to.z);
  if (!s || !e) { navStats.fails++; return [dest]; }
  const W = NAV.w, si = s[1] * W + s[0], ei = e[1] * W + e[0];
  const gS = new Map([[si, 0]]), came = new Map(), closed = new Set();
  const heap = [[0, si]];
  const hpush = n => { heap.push(n); let k = heap.length - 1; while (k) { const pk = (k - 1) >> 1; if (heap[pk][0] <= heap[k][0]) break; [heap[pk], heap[k]] = [heap[k], heap[pk]]; k = pk; } };
  const hpop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  const hh = (i, j) => { const dx = Math.abs(i - e[0]), dz = Math.abs(j - e[1]); return Math.max(dx, dz) + .414 * Math.min(dx, dz); };
  let found = false, exp = 0;
  while (heap.length && exp < maxExp) {
    const [, cur] = hpop(); if (closed.has(cur)) continue;
    if (cur === ei) { found = true; break; }
    closed.add(cur); exp++;
    const ci = cur % W, cj = (cur - ci) / W, cg = gS.get(cur);
    for (const [di, dj, c] of NB) {
      const ni = ci + di, nj = cj + dj;
      if (!navFree(ni, nj)) continue;
      if (di && dj && (!navFree(ci + di, cj) || !navFree(ci, cj + dj))) continue;   // sin cortar esquinas
      const nIdx = nj * W + ni; if (closed.has(nIdx)) continue;
      if (walkBlocked(navCX(ni), navCZ(nj), navCX(ci), navCZ(cj))) continue;
      const ng = cg + c;
      if (ng < (gS.has(nIdx) ? gS.get(nIdx) : 1e9)) { gS.set(nIdx, ng); came.set(nIdx, cur); hpush([ng + hh(ni, nj), nIdx]); }
    }
  }
  if (!found) { navStats.fails++; return [dest]; }
  const cells = []; for (let c = ei; c !== undefined; c = came.get(c)) cells.push(c); cells.reverse();
  const raw = cells.map(c => { const i = c % W; return [navCX(i), navCZ((c - i) / W)]; });
  raw[raw.length - 1] = [to.x, to.z];
  // tensado: salta puntos si hay línea recta
  const out = []; let ax = from.x, az = from.z, k = 0;
  while (k < raw.length - 1) {
    let far = k + 1;
    for (let t = raw.length - 1; t > k + 1; t--) if (navLine(ax, az, raw[t][0], raw[t][1])) { far = t; break; }
    const v = new THREE.Vector3(raw[far][0], 0, raw[far][1]); v.mid = far < raw.length - 1; out.push(v);
    ax = raw[far][0]; az = raw[far][1]; k = far;
  }
  if (!out.length) out.push(dest);
  out[out.length - 1].copy(dest); out[out.length - 1].mid = false;
  return out;
}
const _buildClinic12 = buildClinic;
buildClinic = function (...a) { NAV.dirty = true; return _buildClinic12.apply(this, a); };

// pacientes: de casa a la puerta de la clínica y vuelta, esquivando lo que haya
const _spawnPatient12 = spawnPatient;
spawnPatient = function (...a) {
  const n = patients.length, r = _spawnPatient12(...a);
  if (patients.length > n) {
    const p = patients[patients.length - 1];
    const gate = new THREE.Vector3(EX, 0, GRID.zf + 1.5);
    if (p.path.length > 3) p.path = navPath(p.home.door, gate).concat(p.path.slice(3));
  }
  return r;
};
const _leave12 = leave;
leave = function (p, mood) {
  _leave12(p, mood);
  const gz = GRID.zf + 1.5, k = p.path.findIndex(v => Math.abs(v.x - EX) < .01 && Math.abs(v.z - gz) < .01);
  if (k >= 0 && p.home) p.path = p.path.slice(0, k + 1).concat(navPath(p.path[k], p.home.door));
};
// aldeanos: su ruta de siempre, pero rodeando puestos, bancos y fuentes
let walkersNav = false;
function navWalkers() {
  walkersNav = true;
  walkers.forEach(w => {
    const n = w.pts.length, out = [], map = [];
    for (let i = 0; i < n; i++) {
      const seg = navPath(w.pts[i], w.pts[(i + 1) % n]);
      seg.forEach(v => out.push(v)); map[(i + 1) % n] = out.length - 1;
    }
    w.pts = out; w.i = map[w.i] != null ? map[w.i] : 0;
  });
}
function navWalkersStep() {
  walkers.forEach(w => {   // los puntos intermedios no cuentan como parada
    const t = w.pts[w.i]; if (!t || !t.mid || w.wait > 0) return;
    const dx = t.x - w.p.position.x, dz = t.z - w.p.position.z;
    if (dx * dx + dz * dz < .36) w.i = (w.i + 1) % w.pts.length;
  });
}
// criaturas que pasean: van a su destino por un camino, no en línea recta
function navCrittersPre(list) {
  list.forEach(c => {
    if (c.kind !== 'wander' || !c.route || c.route.length < 2) return;
    const d = c.tgt.clone().sub(c.m.position); d.y = 0;
    if (d.length() < .35) c.t = 0;   // en un punto intermedio no se para
  });
}
function navCrittersPost(list) {
  list.forEach(c => {
    if (c.kind !== 'wander') return;
    const same = c.wp && Math.abs(c.tgt.x - c.wp.x) < 1e-6 && Math.abs(c.tgt.z - c.wp.z) < 1e-6;
    if (same) return;
    if (c.route && c.route.length > 1) c.route.shift();          // llegó a un punto intermedio
    else c.route = navPath(c.m.position, c.tgt, 6000);          // destino nuevo: busca camino
    const nx = c.route[0];
    c.tgt.set(nx.x, groundY(nx.x, nx.z), nx.z); c.wp = { x: c.tgt.x, z: c.tgt.z };
  });
}
const _updTown12 = updTown;
updTown = function (dt, t) {
  if (!walkersNav && walkers.length && mode === 'play') navWalkers();
  navWalkersStep();
  navCrittersPre(critters); navCrittersPre(angelCritters);
  _updTown12(dt, t);
  navCrittersPost(critters); navCrittersPost(angelCritters);
};

/* ---------------- G9b: partículas solo en las criaturas de fuera, y que se vean ---------------- */
function fxOutdoor(m, p) {
  if (p.z < -200) return false;                                         // interiores de casas
  for (let o = m; o; o = o.parent) if (o === clinicDyn || o === clinicSt || o === labDyn || o === labSt) return false;
  const z2 = GRID.zf + .6, z1 = GRID.zf - GRID.size * GRID.rows - .6, x1 = GRID.x0 - .6, x2 = GRID.x0 + GRID.size * GRID.cols + .6;
  if (p.x > x1 && p.x < x2 && p.z > z1 && p.z < z2 && p.y < 9) return false;   // dentro de la clínica
  return true;
}
updCreatureFx = function (dt) {
  if (mode !== 'play') return;
  fxPrune -= dt;
  if (fxPrune <= 0) { fxPrune = 2; for (let i = FX_CRIT.length - 1; i >= 0; i--) if (!FX_CRIT[i].parent) FX_CRIT.splice(i, 1); }
  if (parts.length > 420) return;
  const cam = camera.position;
  for (const m of FX_CRIT) {
    if (m.userData.dead || !m.parent) continue;
    m.getWorldPosition(_fxP);
    const fly = m.userData.flying, d = _fxP.distanceTo(cam);
    if (d > (fly ? 80 : 50)) continue;
    if (!fxLive(m) || !fxOutdoor(m, _fxP)) continue;
    m.getWorldScale(_fxS); const sc = _fxS.x;
    m.userData.fxT -= dt; if (m.userData.fxT > 0) continue;
    const fx = m.userData.fx, near = d < 15 ? 1 : d < 30 ? .7 : .45;
    const kinds = fx.ks.slice(); if (fx.gem != null) kinds.push('gem');
    const kind = pick(kinds);
    const K = kind === 'gem' ? { col: [fx.gem, lighten(fx.gem, .5), 0xffffff], rate: 3, o: { g: 0, life: 1.2, e: 1 }, spd: .25 } : FX_KIND[kind];
    const big = clamp(sc, .4, 3.5);
    m.userData.fxT = 1 / (K.rate * near * clamp(big, .6, 2.2));
    const n = big > 1.2 ? 2 : 1;
    for (let q = 0; q < n; q++) {
      const p = _fxP.clone().add(new THREE.Vector3(rnd(-.4, .4) * sc, rnd(.3, 1) * sc, rnd(-.4, .4) * sc));
      const dir = new THREE.Vector3(rnd(-1, 1) * K.spd, K.up || K.spd, rnd(-1, 1) * K.spd).multiplyScalar(clamp(big * .7, .5, 2));
      FX_N++; burst(p, K.col, 1, Object.assign({ dir, size: rnd(.07, .13) * clamp(big, .5, 3) }, K.o, { life: K.o.life * 1.25 }));
    }
  }
};

/* ---------------- G15: el carro se compra en el establo de unicornios ---------------- */
const CAR_PRICE = 500, STABLE = { x: 70, z: 19 }, CAR_PARK = { x: 62.5, z: 19, yaw: 0 };
let stableG = null, stableUnis = [];
function buildStable() {
  if (stableG || !townDyn) return;
  const y = meshH(STABLE.x, STABLE.z);
  const g = stableG = grp(townDyn, STABLE.x, y, STABLE.z);
  const wood = 0x7a4f2e, dark = 0x5a3820, plank = 0x9a6b3a;
  bx(g, 7.2, .18, 10.2, 0x8a6a42, 0, .09, 0);                         // suelo de tablas
  bx(g, 6.6, .06, 9.6, 0xc8a85a, .2, .2, 0);                          // paja
  bx(g, .3, 3, 10.2, wood, 3.45, 1.5, 0);                             // pared del fondo
  [-4.95, 4.95].forEach(z => bx(g, 7.2, 3, .3, wood, 0, 1.5, z));     // laterales
  [-4.95, -1.65, 1.65, 4.95].forEach(z => bx(g, .3, 3.1, .3, dark, -3.45, 1.55, z));   // postes de la entrada
  bx(g, .3, .3, 10.2, dark, -3.45, 3.05, 0);                          // viga de la entrada
  [-1.65, 1.65].forEach(z => { bx(g, 4.6, 1.3, .16, plank, 1.1, .85, z); bx(g, .2, 1.6, .2, dark, -1.2, .95, z); });   // separaciones
  const roof = bx(g, 8.4, .22, 11.2, 0x6b3a22, -.2, 3.55, 0); roof.rotation.z = .2;
  for (let z = -5; z <= 5; z += 1.25) { const r2 = bx(g, 8.4, .08, .5, 0x5a2e1a, -.2, 3.7, z); r2.rotation.z = .2; }
  // cartel con herradura dorada
  bx(g, .12, .8, 2.6, dark, -3.62, 3.6, 0); bx(g, .1, .62, 2.4, 0xd8b878, -3.7, 3.6, 0);
  bx(g, .06, .3, .08, 0xffd66b, -3.76, 3.6, -.12, .5); bx(g, .06, .3, .08, 0xffd66b, -3.76, 3.6, .12, .5); bx(g, .06, .08, .32, 0xffd66b, -3.76, 3.46, 0, .5);
  // pesebres, abrevadero y balas de heno
  [-3.3, 0, 3.3].forEach(z => { bx(g, .8, .5, 1.6, dark, 2.9, .55, z); bx(g, .6, .12, 1.4, 0xd8b85a, 2.9, .82, z); });
  bx(g, .9, .5, 2.2, 0x6b6b70, -.4, .45, 0); bx(g, .7, .06, 2, 0x4a90c8, -.4, .68, 0, .2);
  [[-2.6, -4.2], [-2.6, 4.2], [-1.6, 4.3]].forEach(([x, z]) => bx(g, 1.1, .7, .8, 0xd8b85a, x, .55, z));
  bx(g, .2, .3, .2, 0xffe490, -3.3, 2.6, -1.65, 1.2); bx(g, .2, .3, .2, 0xffe490, -3.3, 2.6, 1.65, 1.2);   // faroles
  // unicornios en sus cuadras (el del centro es el que tira del carro)
  stableUnis = [[-3.3, ESPECIES.unicornio.base], [0, 0xf4efe6], [3.3, 0xf6d8ef]].map(([z, col]) => {
    const u = makePetMesh({ sp: 'unicornio', color: col }); u.scale.setScalar(1.35); u.position.set(1.2, .2, z); u.rotation.y = -Math.PI / 2; g.add(u); return u;
  });
  // colisiones (en coordenadas del mundo)
  const X = STABLE.x, Z = STABLE.z;
  colBox(COL.town, X + 3.45, Z, .3, 10.2); colBox(COL.town, X, Z - 4.95, 7.2, .3); colBox(COL.town, X, Z + 4.95, 7.2, .3);
  [-1.65, 1.65].forEach(z => colBox(COL.town, X + 1.1, Z + z, 4.6, .2));
  [-3.3, 0, 3.3].forEach(z => colBox(COL.town, X + 1.6, Z + z, 2.8, 1.2));
  [-4.95, -1.65, 1.65, 4.95].forEach(z => colBox(COL.town, X - 3.45, Z + z, .3, .3));
  NAV.dirty = true;
  hitbox(g, 2.4, 2.4, 9.4, -2.4, 1.2, 0, { label: () => S.carOwned ? 'Establo de unicornios · traer el carro' : `Establo de unicornios · comprar carro (${CAR_PRICE} 💰)`, action: () => openStable() });
  stableUnis.forEach((u, i) => hitbox(g, 1.6, 2, 2.6, 1.2, 1, [-3.3, 0, 3.3][i], { label: () => 'Acariciar al unicornio', action: () => { SFX.creature('unicornio', 'happy'); burst(u.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 1.6, 0)), [0xff9fd8, 0xffe98a, 0xa8d0ff], 14, { e: 1 }); } }));
}
function openStable() {
  ensure12();
  const owned = S.carOwned;
  openModal(`<h2>🦄 Establo de unicornios</h2>
    <p>Huele a heno y a purpurina. La cuadrera te saluda con la horca en la mano.</p>
    ${owned
      ? `<p>El carro es tuyo. Si lo has dejado lejos, te lo traen hasta la puerta del establo.</p>
         <div class="row"><button id="bCallCar">🐴 Traer el carro al establo</button></div>`
      : `<p>«El carro con su unicornio, <b>${CAR_PRICE} 💰</b>. Sube y baja al valle sin cansarse y lleva lo que haga falta.»</p>
         <p>Tienes <b>${Math.floor(S.money)} 💰</b>.</p>
         <div class="row"><button id="bBuyCar" ${S.money < CAR_PRICE ? 'disabled' : ''}>Comprar el carro · ${CAR_PRICE} 💰</button></div>`}`);
  const b1 = $('#bBuyCar'); if (b1) b1.onclick = () => {
    if (S.money < CAR_PRICE) { SFX.bad(); toast('No te llega.', 'bad'); return; }
    S.money -= CAR_PRICE; S.today.spent += CAR_PRICE; S.carOwned = true; SFX.buy();
    S.car = { ...CAR_PARK }; setupCar(); syncCar(); closeModal(true);
    toast('🦄 ¡Carro comprado! Te espera delante del establo. Súbete con <kbd>E</kbd>.', 'good'); save();
  };
  const b2 = $('#bCallCar'); if (b2) b2.onclick = () => {
    if (driving) return;
    S.car = { ...CAR_PARK }; setupCar(); closeModal(true); toast('🐴 El carro ya está en la puerta del establo.');
  };
}
const _grassSpot12 = grassSpot;   // sin hierba dentro del establo
grassSpot = function (x, z) { if (Math.abs(x - STABLE.x) < 3.9 && Math.abs(z - STABLE.z) < 5.4) return false; return _grassSpot12(x, z); };
let carHitWrapped = false;
function syncCar() {
  if (!carMesh) return;
  if (!carHitWrapped) {
    carHitWrapped = true;
    carMesh.traverse(o => { const it = o.userData && o.userData.it; if (it) { const en = it.enabled; it.enabled = () => !!S.carOwned && (!en || en()); } });
  }
  carMesh.visible = !!S.carOwned;
  if (stableUnis[1]) stableUnis[1].visible = !S.carOwned;   // el del centro se va con el carro
}
const _enterCar12 = enterCar;
enterCar = function () { if (!S.carOwned && !Q12.has('coche')) { toast('Ese carro no es tuyo: se compra en el establo de unicornios.'); return; } return _enterCar12(); };

/* ---------------- enganche ---------------- */
const _step12 = step;
step = function (dt) {
  if (S) { ensure12(); if (Q12.has('coche')) S.carOwned = true; }
  if (!stableG && townDyn) buildStable();
  syncCar();
  _step12(dt);
  if (mode === 'play' && S) { clampStock(dt); apptPatience(dt); }
  updTiredFx(dt);
};

/* ---------------- depuración ---------------- */
// ?navtest → calcula caminos de todas las casas a la clínica y los pinta
// ?cansado=N → fija el cansancio de la mañana (0-1)
(function () {
  if (Q12.has('cansado')) setTimeout(() => { S.tired = +Q12.get('cansado') || .6; }, 1200);
  if (Q12.has('trata12')) setTimeout(() => { const p = patients.find(x => x.state === 'treat'); if (p) { S.stock.magma = 0; activePatient = p; activeRoom = p.targetRoom; openTreat(); } }, 2500);
  if (Q12.has('citatest')) setTimeout(() => {   // simula y apunta a qué hora se sienta cada cita
    const log = [];
    for (let i = 0; i < 20 * 400 && log.length < 3; i++) {
      step(1 / 20);
      patients.forEach(p => { if (p.state === 'sit' && p.appt && !p.logged) { p.logged = 1; log.push(`cita ${hourStr(p.appt.time)} sentado ${hourStr(S.hour)}`); } });
    }
    const crit = critters.filter(c => c.route).length;
    console.log('CITAS ' + log.join(' | ') + ` · critters con ruta ${crit} · nav ${navStats.calls}/${navStats.fails}`);
  }, 1500);
  if (Q12.has('tienda')) setTimeout(() => openShop(), 1500);
  if (Q12.has('carro')) setTimeout(() => { S.carOwned = true; S.car = { ...CAR_PARK }; setupCar(); }, 1200);
  if (Q12.has('navtest')) setTimeout(() => {
    const gate = new THREE.Vector3(EX, 0, GRID.zf + 1.5), t0 = performance.now(); let pts = 0;
    HOUSES.forEach(h => {
      const path = navPath(h.door, gate); pts += path.length;
      let a = h.door; path.forEach(b => {
        const L = Math.hypot(b.x - a.x, b.z - a.z), m = bx(scene, .25, .25, L, 0xff2050, (a.x + b.x) / 2, groundY((a.x + b.x) / 2, (a.z + b.z) / 2) + .4, (a.z + b.z) / 2, 1);
        m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); a = b;
      });
    });
    const msg = `NAV casas=${HOUSES.length} puntos=${pts} ms=${(performance.now() - t0).toFixed(0)} fallos=${navStats.fails}`;
    document.title = msg; console.log(msg);
  }, 1500);
})();
