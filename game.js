'use strict';
/* =========================================================
   VETERINARIO MÍTICO · juego v3 (clínica modular, citas,
   quirófano, hospitalización, personal, laboratorio, audio)
   ========================================================= */

/* ---------------- AJUSTES ---------------- */
const CFG_KEY = 'vetmitico_cfg';
const CFG_DEF = { sens: 1, invY: false, fov: 75, pix: 2, shadows: true, vol: .8, musicVol: .55, dayLen: 'normal', ui: 1, bob: true };
let CFG = Object.assign({}, CFG_DEF);
try { Object.assign(CFG, JSON.parse(localStorage.getItem(CFG_KEY)) || {}); } catch (e) {}
const DAYLEN = { corta: 4, normal: 2, larga: 1 };   // minutos de juego por segundo real
function saveCfg() { localStorage.setItem(CFG_KEY, JSON.stringify(CFG)); }
function resize() {
  const p = CFG.pix;
  renderer.setPixelRatio(1);
  renderer.setSize(Math.ceil(innerWidth / p), Math.ceil(innerHeight / p), false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
function applyCfg() {
  MASTER_VOL = CFG.vol; MUSIC_VOL = CFG.musicVol; camera.fov = CFG.fov; sun.castShadow = CFG.shadows;
  document.documentElement.style.setProperty('--ui', CFG.ui);
  canvas.style.imageRendering = CFG.pix > 1 ? 'pixelated' : 'auto';
  resize();
}
addEventListener('resize', resize);

/* ---------------- PARTIDA ---------------- */
const SAVE_KEY = 'vetmitico_v3';
const defUp = () => Object.fromEntries(MEJORAS.map(m => [m.id, 0]));
const newToday = () => ({ arrived: 0, cured: 0, dead: 0, left: 0, earned: 0, spent: 0, popStart: 0, closedMsg: false });
const DEF = () => ({
  money: 220, pop: 8, day: 1, hour: HORA_INICIO, nextArr: HORA_ABRE + .1,
  rooms: { 1: 'espera', 5: 'consulta' },
  obras: [],
  up: defUp(),
  stock: { magma: 2, pedernal: 2, venda: 2, pomada: 2, lima: 2, luna: 2 },
  seen: {}, known: {}, hist: [], samples: {}, creations: [],
  eggs: [], hosp: [], staff: [], candidates: [], appts: [],
  st: { cur: 0, dead: 0, rev: 0, served: 0, bred: 0, released: 0 },
  popMsg: 0, n: 0,
  lab: { mode: 'local', owned: false, rent: false, debt: 0 },
  today: newToday(),
  admin: { noLimit: false, freeze: false, speed: 1 },
});
let S = DEF();
function loadSave() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!d) return false;
    S = Object.assign(DEF(), d);
    S.up = Object.assign(defUp(), d.up);
    S.rooms = d.rooms || { 1: 'espera', 5: 'consulta' };
    S.obras = Array.isArray(d.obras) ? d.obras : [];
    S.eggs = Array.isArray(d.eggs) ? d.eggs : [];
    S.hosp = Array.isArray(d.hosp) ? d.hosp : [];
    S.staff = Array.isArray(d.staff) ? d.staff : [];
    S.candidates = Array.isArray(d.candidates) ? d.candidates : [];
    S.appts = Array.isArray(d.appts) ? d.appts : [];
    S.lab = Object.assign(DEF().lab, d.lab);
    S.admin = Object.assign(DEF().admin, d.admin);
    S.today = Object.assign(newToday(), d.today);
    return true;
  } catch (e) { return false; }
}
const hasSave = () => !!localStorage.getItem(SAVE_KEY);
function save() { if (mode === 'play') localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }
setInterval(save, 5000);
addEventListener('beforeunload', save);

/* ---------------- ESTADO ---------------- */
let mode = 'menu';      // menu | play
let ui = null;          // null | treat | modal | pause
let modalClosable = true, modalBack = null, pauseAt = 0;
const player = { x: EX, z: -10.5, yaw: 0, pitch: 0, bob: 0, stepT: 0, boost: 0 };
const keys = {};
const patients = [];
const transfers = [];
const ghosts = [];
const staffActors = [];
const hospMeshes = [];
const pendingTimers = new Set();
let activePatient = null;   // paciente en tratamiento manual actual
let activeRoom = null;      // sala actual del tratamiento/cirugía manual
const labSel = { a: null, b: null };
const breedSel = { a: null, b: null };
let labTab = 'fusion';
let labOpen = false;
let T = 0;

function later(fn, ms) {
  const id = setTimeout(() => { pendingTimers.delete(id); fn(); }, ms);
  pendingTimers.add(id);
  return id;
}
function clearTimers() { pendingTimers.forEach(id => clearTimeout(id)); pendingTimers.clear(); }

const locked = () => document.pointerLockElement === canvas;
function lock() {
  if (mode !== 'play') return;
  try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {}
}
function unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
document.addEventListener('pointerlockchange', () => {
  if (!locked() && mode === 'play' && !ui) showPause();
  updCursorUI();
});
function updCursorUI() {
  const active = mode === 'play' && !ui;
  $('#cross').style.display = active ? '' : 'none';
  $('#prompt').style.display = active ? '' : 'none';
}

/* ---------------- CONTROLES ---------------- */
addEventListener('keydown', e => {
  ensureAC();
  const k = e.key.toLowerCase();
  keys[e.code] = true;
  if (e.code === 'F2' || e.code === 'Backquote' || k === 'º') {
    e.preventDefault();
    if (mode === 'play') { if (ui === 'modal' && modalBack === 'admin') closeModal(false); else openAdmin(); }
    return;
  }
  if (e.code === 'Escape') {
    if (ui === 'modal' && modalClosable) { closeModal(false); return; }
    if (ui === 'treat') { closeTreat(false); return; }
    if (ui === 'pause' && performance.now() - pauseAt > 350) { resumeGame(); return; }
  }
  if (mode !== 'play' || ui) return;
  if (k === 'e') interact();
});
addEventListener('keyup', e => { keys[e.code] = false; });
document.addEventListener('mousemove', e => {
  if (!locked()) return;
  player.yaw -= e.movementX * .0022 * CFG.sens;
  player.pitch -= e.movementY * .0022 * CFG.sens * (CFG.invY ? -1 : 1);
  player.pitch = clamp(player.pitch, -1.45, 1.45);
});
canvas.addEventListener('mousedown', e => {
  ensureAC();
  if (mode !== 'play' || ui) return;
  if (!locked()) { lock(); return; }
  if (e.button === 0) interact();
});

/* ---------------- INTERACCIÓN ---------------- */
const ray = new THREE.Raycaster(); ray.far = 3.4;
let focus = null;
function updFocus() {
  focus = null;
  if (mode !== 'play' || ui) { $('#prompt').innerHTML = ''; return; }
  ray.setFromCamera({ x: 0, y: 0 }, camera);
  const hits = ray.intersectObjects(INTERACT, false);
  for (const h of hits) {
    const it = h.object.userData.it; if (!it) continue;
    if (it.enabled && !it.enabled()) continue;
    const lbl = it.label(); if (!lbl) continue;
    focus = it; $('#prompt').innerHTML = `<kbd>E</kbd> ${lbl}`; break;
  }
  if (!focus) $('#prompt').innerHTML = '';
  $('#cross').classList.toggle('on', !!focus);
}
function interact() { if (focus) { SFX.click(); focus.action(); } }

/* ---------------- MOVIMIENTO Y COLISIÓN ---------------- */
function movePlayer(dt) {
  const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  const moving = (f || r) && !ui && (locked() || DEBUG);
  if (moving) {
    const sy = Math.sin(player.yaw), cy = Math.cos(player.yaw);
    let dx = -sy * f + cy * r, dz = -cy * f - sy * r; const l = Math.hypot(dx, dz); dx /= l; dz /= l;
    const sp = (keys.ShiftLeft || keys.ShiftRight ? 5.6 : 3.3) * (player.boost > 0 ? 1.35 : 1);
    player.x += dx * sp * dt; player.z += dz * sp * dt;
    player.bob += dt * sp * 2.2;
    player.stepT -= dt * sp; if (player.stepT <= 0) { player.stepT = 2.1; SFX.step(); }
  }
  updateCircleColliders();
  collide(player, .35);
  player.boost = Math.max(0, player.boost - dt);
  const bob = CFG.bob && moving ? Math.sin(player.bob) * .045 : 0;
  camera.position.set(player.x, 1.65 + bob, player.z);
  camera.rotation.set(player.pitch, player.yaw, 0);
}
function updateCircleColliders() {
  COL.circles.length = 0;
  for (const w of walkers) COL.circles.push({ x: w.p.position.x, z: w.p.position.z, r: .34 });
  for (const c of critters) if (c.kind === 'wander') COL.circles.push({ x: c.m.position.x, z: c.m.position.z, r: .5 });
  for (const p of patients) if (p.state !== 'sit') COL.circles.push({ x: p.owner.position.x, z: p.owner.position.z, r: .34 });
  for (const s of staffActors) COL.circles.push({ x: s.mesh.position.x, z: s.mesh.position.z, r: .34 });
}
function teleport(x, z, yaw = 0) { player.x = x; player.z = z; player.yaw = yaw; player.pitch = 0; }
function currentEnv() {
  if (mode !== 'play') return 'menu';
  const px = player.x, pz = player.z;
  if (ROOMS.pueblo && Math.abs(px - ROOMS.pueblo.c.x) < 4.3 && Math.abs(pz - ROOMS.pueblo.c.z) < 4.3) return 'lab';
  const inClinic = px > GRID.x0 && px < GRID.x0 + GRID.cols * GRID.size && pz < GRID.zf && pz > GRID.zf - GRID.rows * GRID.size;
  if (inClinic) {
    const c = Math.floor((px - GRID.x0) / GRID.size), r = Math.floor((GRID.zf - pz) / GRID.size);
    const idx = slotIdx(c, r);
    if (ROOMS[idx] && ROOMS[idx].type === 'lab') return 'lab';
    return 'clinic';
  }
  return 'town';
}

/* ---------------- DÍA Y CITAS ---------------- */
const hourStr = h => { const hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); };
const isOpen = () => S.hour >= HORA_ABRE && S.hour < HORA_CIERRA;
const hasRole = role => S.staff.some(s => s.role === role);
const staffCount = role => S.staff.filter(s => s.role === role).length;
const staffSpeedMul = () => 1 + S.up.formacion * .25;
function dailyLimit() { return 4 + 2 * S.up.agenda; }
function todayTarget() { return S.admin.noLimit ? 999 : Math.min(dailyLimit(), 3 + Math.floor(S.pop / 7)); }
function clockPaused() { return mode !== 'play' || ui === 'modal' || ui === 'pause' || S.admin.freeze; }

function pickMalForNewPatient() {
  const sp = pick(unlockedSpecies());
  const canCir = roomsOf('quirofano').length > 0 && Math.random() < .28;
  let pool = ESPECIES[sp].mal;
  if (canCir) {
    const cirPool = CIR_MALES.filter(m => !MALES[m].fly || ESPECIES[sp].fly);
    if (cirPool.length) pool = cirPool;
  }
  const mal = pick(pool), v = rollVariant();
  return { sp, v, mal };
}
function generateAppointments() {
  const n = Math.min(dailyLimit(), todayTarget());
  const span = (HORA_CIERRA - .6) - HORA_ABRE;
  S.appts = [];
  for (let i = 0; i < n; i++) {
    const t = HORA_ABRE + (i + .15) / Math.max(1, n) * span + rnd(-.1, .1);
    const { sp, v, mal } = pickMalForNewPatient();
    S.appts.push({
      id: i + 1,
      time: clamp(t, HORA_ABRE, HORA_CIERRA - .5),
      ownerName: pick(DUENOS),
      petName: pick(MOTES),
      sp, v, mal,
      cir: !!MALES[mal].cir,
      state: 'pendiente',
    });
  }
}
function generateCandidates() {
  const used = new Set(S.staff.map(s => s.name));
  const pool = STAFF_NAMES.filter(n => !used.has(n));
  const roles = Object.keys(ROLES);
  S.candidates = [];
  for (let i = 0; i < 4 && pool.length; i++) {
    const idx = rint(0, pool.length - 1), name = pool.splice(idx, 1)[0];
    const role = pick(roles);
    S.candidates.push({
      id: Date.now() + i + Math.random(),
      name, role,
      trait: pick(STAFF_RASGOS),
      salary: ROLES[role].base + rint(-3, 6),
      skin: pick(SKIN), hair: pick(HAIR), hairStyle: rint(0, 3),
    });
  }
}
function updDay(dt) {
  if (clockPaused()) return;
  S.hour += dt * DAYLEN[CFG.dayLen] / 60 * S.admin.speed;
  if (S.hour >= HORA_ABRE && S.hour < HORA_CIERRA - .4 && SEATS.length && seatsFree().length) {
    const nextAppt = S.appts.find(a => a.state === 'pendiente' && S.hour >= a.time);
    if (nextAppt) {
      nextAppt.state = 'en_curso';
      spawnPatient(false, nextAppt);
    } else if (S.admin.noLimit && S.hour >= S.nextArr) {
      spawnPatient(false, null);
      S.nextArr = S.hour + .12;
    }
  }
  if (S.hour >= HORA_CIERRA && !S.today.closedMsg) {
    S.today.closedMsg = true; SFX.bell();
    toast('🌙 Son las 20:00. La clínica cierra: atiende a quien quede y termina el día en recepción.');
  }
  if (S.hour >= HORA_FIN && !activePatient && !ui) endDay(true);
  if (openSign) { openSign.visible = isOpen(); closedSign.visible = !isOpen(); }
}

function openAgenda() {
  const apptRows = S.appts.length
    ? `<table class="hist">${S.appts.map(a => {
      const bCls = a.state === 'atendido' ? 'ok' : a.state === 'en_curso' ? 'warn' : a.state === 'perdida' ? 'bad' : '';
      const tipo = a.cir ? '<span class="badge cir">Quirófano</span>' : '<span class="badge">Consulta</span>';
      return `<tr><td><b>${hourStr(a.time)}</b></td><td><b>${a.petName}</b> (${ESPECIES[a.sp].n})</td><td>${a.ownerName}</td><td>${tipo}</td><td><span class="badge ${bCls}">${a.state}</span></td></tr>`;
    }).join('')}</table>`
    : '<p>No hay más citas programadas hoy.</p>';
  const obrasHtml = S.obras.length
    ? `<h3>🚧 Obras en curso</h3><ul class="sum">${S.obras.map(o => o.kind === 'room'
      ? `<li>${SALAS[o.type].i} <b>${SALAS[o.type].n}</b> (solar ${o.slot + 1}) · lista el día ${o.day}</li>`
      : `<li>${MEJORAS.find(m => m.id === o.id).i} <b>${MEJORAS.find(m => m.id === o.id).n}</b> · lista el día ${o.day}</li>`).join('')}</ul>`
    : '';
  const closeLbl = S.hour < HORA_CIERRA ? '🌙 Cerrar clínica antes de hora' : '🌙 Terminar el día y dormir';
  openModal(`<h2>📋 Agenda del día ${S.day}</h2>
    <p>Hora actual: <b>${hourStr(S.hour)}</b> · Límite diario: <b>${dailyLimit()}</b> · Salas construidas: <b>${Object.keys(S.rooms).length}</b></p>
    ${apptRows}
    ${obrasHtml}
    <div class="row"><button id="bEndDay">${closeLbl}</button></div>`);
  $('#bEndDay').onclick = () => {
    if (activePatient || patients.some(p => p.state === 'treat' || p.state === 'toTable')) {
      toast('Termina primero con el paciente que está en camilla o yendo a consulta.');
      return;
    }
    if (S.hour < HORA_CIERRA) {
      openModal(`<h2>¿Cerrar antes de hora?</h2><p>Son las ${hourStr(S.hour)}. Quien esté esperando se irá (−1 ⭐ cada uno) y se perderán las citas pendientes.</p>
        <div class="row"><button id="bYes">Cerrar el día</button><button id="bNo" class="sec">Seguir trabajando</button></div>`);
      $('#bYes').onclick = () => endDay(false);
      $('#bNo').onclick = () => openAgenda();
    } else endDay(false);
  };
}

function endDay(forced) {
  clearTimers();
  const waiting = patients.filter(p => p.state === 'sit' || p.state === 'enter');
  waiting.forEach(p => {
    S.pop = clamp(S.pop - 1, 0, 100); S.today.left++;
    if (p.appt) p.appt.state = 'perdida';
    logHist(p, 'Se fue', 0); despawn(p);
  });
  S.appts.filter(a => a.state === 'pendiente').forEach(a => a.state = 'perdida');
  patients.filter(p => p.state === 'leave' || p.state === 'leaving').forEach(despawn);

  // Gastos diarios: mantenimiento de salas, salarios del personal, alquiler del local
  const nRooms = Object.keys(S.rooms).length;
  const maint = nRooms * MANTENIMIENTO;
  const wages = S.staff.reduce((sum, s) => sum + s.salary, 0);
  let extraHtml = `<li>Mantenimiento de ${nRooms} salas: <b>−${maint} 💰</b></li>`;
  S.money = Math.max(0, S.money - maint); S.today.spent += maint;

  if (wages > 0) {
    if (S.money >= wages) { S.money -= wages; S.today.spent += wages; extraHtml += `<li>Salarios del personal (${S.staff.length}): <b>−${wages} 💰</b></li>`; }
    else { S.money = 0; extraHtml += `<li>Salarios (${S.staff.length}): <b class="bad">no llegaba, se quejan pero aguantan</b></li>`; }
  }
  if (S.lab.mode === 'pueblo' && S.lab.rent && !S.lab.owned) {
    const r = LAB_PUEBLO.alquiler;
    if (S.money >= r) { S.money -= r; S.today.spent += r; extraHtml += `<li>Alquiler del local perturbante: <b>−${r} 💰</b></li>`; }
    else { S.lab.debt += r; extraHtml += `<li>Alquiler del local perturbante: <b class="bad">debes ${S.lab.debt} 💰 (precintado)</b></li>`; refreshLabLock(); }
  }

  const t = S.today, dp = S.pop - t.popStart;
  openModal(`<h2>🌙 Fin del día ${S.day}</h2>
    ${forced ? '<p>Se ha hecho tarde y cierras la clínica.</p>' : ''}
    <ul class="sum">
      <li>Pacientes: <b>${t.arrived}</b> (límite de agenda: ${dailyLimit()})</li>
      <li>Curados: <b>${t.cured}</b> · Fallecidos: <b>${t.dead}</b> · Se fueron: <b>${t.left}</b></li>
      <li>Ingresos: <b>+${t.earned} 💰</b> · Gastos totales: <b>−${t.spent} 💰</b></li>
      ${extraHtml}
      <li>Fama: <b>${dp >= 0 ? '+' : ''}${dp.toFixed(1)} ⭐</b> (ahora ${Math.floor(S.pop)}/100)</li>
    </ul>
    <div class="row"><button id="bSleep">😴 Dormir hasta mañana</button></div>`, { closable: false });
  $('#bSleep').onclick = () => { newDay(); closeModal(true); };
}

function newDay() {
  S.day++; S.hour = HORA_INICIO; S.today = newToday(); S.today.popStart = S.pop; S.nextArr = HORA_ABRE + rnd(0, .2);
  // Completar obras cuyo día ha llegado
  const doneObras = S.obras.filter(o => o.day <= S.day);
  S.obras = S.obras.filter(o => o.day > S.day);
  let builtAny = false;
  doneObras.forEach(o => {
    builtAny = true;
    if (o.kind === 'room') {
      S.rooms[o.slot] = o.type;
      toast(`🏗️ ¡Obra terminada! Se ha inaugurado <b>${SALAS[o.type].n}</b>.`, 'good');
    } else if (o.kind === 'up') {
      S.up[o.id] = (S.up[o.id] || 0) + 1;
      const m = MEJORAS.find(x => x.id === o.id);
      toast(`${m.i} ¡Mejora lista! <b>${m.n}</b> completada.`, 'good');
    }
  });
  // Hospitalizados listos para recoger
  S.hosp.forEach(h => { if (S.day > h.dayIn) h.done = true; });
  const readyHosp = S.hosp.filter(h => h.done).length;
  if (readyHosp) toast(`🛏️ Tienes <b>${readyHosp}</b> criatura(s) recuperada(s) en hospitalización listas para dar el alta.`, 'good');

  // Reponedor automático
  if (hasRole('reponedor') && roomsOf('almacen').length) {
    let bought = 0, costTot = 0;
    for (const [id, r] of Object.entries(REMEDIOS)) {
      const cur = S.stock[id] || 0;
      if (cur < 2) {
        const need = 3 - cur, unit = remedyPrice(id), c = unit * need;
        if (S.money >= c) { S.money -= c; S.today.spent += c; S.stock[id] = cur + need; bought += need; costTot += c; }
      }
    }
    if (bought) toast(`📦 Tu reponedor/a repuso ${bought} remedios por ${costTot} 💰.`);
  }

  generateAppointments();
  generateCandidates();
  if (builtAny || readyHosp) rebuildBuildings();
  const ec = slotCenter(GRID.entrance);
  teleport(ec.x, ec.z + 1.5, 0);
  toast(`☀️ Día ${S.day}. Tienes <b>${S.appts.length}</b> citas programadas hoy.`, 'good');
  save();
}

/* ---------------- NAVEGACIÓN Y PACIENTES ---------------- */
function unlockedSpecies() { return SP_IDS.filter(s => ESPECIES[s].pop <= S.pop); }
function seatsFree() { const occ = new Set(patients.filter(p => p.seat != null).map(p => p.seat)); return SEATS.map((_, i) => i).filter(i => !occ.has(i)); }
function rollVariant() {
  const boost = 1 + S.pop / 40, ws = VARIANTES.map(v => v.id === 'comun' ? v.w : v.w * boost);
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ws.length; i++) { r -= ws[i]; if (r <= 0) return VARIANTES[i].id; }
  return 'comun';
}
function patienceMax() { return (90 + S.up.confort * 18) * (hasRole('recepcion') ? 1.5 : 1); }
function seatFront(i) { const s = SEATS[i]; return s.p.clone().add(new THREE.Vector3(Math.sin(s.ry) * .75, 0, Math.cos(s.ry) * .75)); }

function clinicPath(fromSlot, toSlot) {
  const pts = routePoints(fromSlot, toSlot);
  return pts ? pts.slice(1) : [slotCenter(toSlot)];
}

function spawnPatient(force, appt) {
  const free = seatsFree();
  if (!free.length) {
    if (force) toast('No quedan asientos libres.');
    if (appt) appt.state = 'pendiente';
    return;
  }
  const gen = appt || pickMalForNewPatient();
  const sp = gen.sp, v = gen.v, mal = gen.mal;
  const pet = { sp, v, mal, color: colorOf(sp, v), name: appt ? appt.petName : pick(MOTES), hp: rint(68, 96) };
  const owner = makePerson();
  const mesh = makePetMesh(pet); mesh.scale.setScalar(.3); mesh.userData.sick = true; owner.userData.anchor.add(mesh);
  const home = pick(HOUSES);
  const seatIdx = free[0], seat = SEATS[seatIdx];
  const p = {
    id: owner.userData.seed, owner, ownerName: appt ? appt.ownerName : pick(DUENOS),
    pet, mesh, seat: seatIdx, roomSlot: GRID.entrance, targetRoom: null, appt: appt || null,
    state: 'enter', path: [], home,
    patience: patienceMax(), maxPat: patienceMax(), tried: new Set(),
    dicho: pick(MALES[mal].dicho), obs: [...MALES[mal].obs].sort(() => Math.random() - .5).slice(0, 2),
  };
  owner.position.copy(home.door); scene.add(owner);
  hitbox(owner, .9, 2, .9, 0, 1, 0, {
    label: () => p.state === 'sit' ? `Atender a ${p.ownerName} y su ${ESPECIES[p.pet.sp].n.toLowerCase()} ${p.pet.name}${MALES[p.pet.mal].cir ? ' (Quirófano)' : ''}` : '',
    action: () => attend(p),
  });
  const ec = slotCenter(GRID.entrance);
  const pts = [
    new THREE.Vector3(home.door.x, 0, home.lane),
    new THREE.Vector3(EX, 0, home.lane),
    new THREE.Vector3(EX, 0, GRID.zf + 1.5),
    new THREE.Vector3(EX, 0, ec.z + 1.5),
    ...clinicPath(GRID.entrance, seat.room),
    seatFront(seatIdx),
    seat.p.clone(),
  ];
  walkTo(p, pts, () => { p.state = 'sit'; p.roomSlot = seat.room; placeSeated(p); renderQueue(); });
  patients.push(p); S.today.arrived++;
  if (!S.st.served && S.today.arrived === 1) toast('🚪 ¡Primer paciente! Cuando se siente, mírale y pulsa <kbd>E</kbd> para atenderle.');
  renderQueue();
}

function placeSeated(p) { const s = SEATS[p.seat]; if (!s) return; p.owner.position.copy(s.p); p.owner.rotation.y = s.ry; p.owner.userData.sit = true; }
function walkTo(p, pts, cb) { p.path = pts; p.onArrive = cb; p.owner.userData.sit = false; }
function stepWalk(p, dt) {
  if (!p.path.length) return false;
  const o = p.owner, tgt = p.path[0], d = tgt.clone().sub(o.position); d.y = 0;
  const L = d.length(), sp = 2.5 * dt;
  if (L < sp) {
    o.position.copy(tgt); p.path.shift();
    if (!p.path.length) { const cb = p.onArrive; p.onArrive = null; cb && cb(); return false; }
  } else {
    o.position.addScaledVector(d.normalize(), sp); o.rotation.y = Math.atan2(d.x, d.z);
  }
  return true;
}
function despawn(p) {
  if (p.targetRoom && p.targetRoom.patient === p) p.targetRoom.patient = null;
  if (activePatient === p) { activePatient = null; activeRoom = null; }
  removeInteract(p.owner); scene.remove(p.owner);
  const i = patients.indexOf(p); if (i >= 0) patients.splice(i, 1);
  renderQueue();
}
function leave(p, mood) {
  p.state = 'leave';
  const wasSeat = p.seat; p.seat = null;
  const fromSlot = p.targetRoom ? p.targetRoom.slot : p.roomSlot;
  if (p.targetRoom && p.targetRoom.patient === p) p.targetRoom.patient = null;
  if (activePatient === p) { activePatient = null; activeRoom = null; }
  const pts = [];
  if (wasSeat != null && SEATS[wasSeat]) pts.push(seatFront(wasSeat));
  const ec = slotCenter(GRID.entrance);
  pts.push(...clinicPath(fromSlot, GRID.entrance));
  pts.push(new THREE.Vector3(EX, 0, ec.z + 1.5), new THREE.Vector3(EX, 0, GRID.zf + 1.5), new THREE.Vector3(EX, 0, p.home.lane), new THREE.Vector3(p.home.door.x, 0, p.home.lane), p.home.door.clone());
  walkTo(p, pts, () => despawn(p));
  if (mood) floatText(p.owner.position.clone().add(new THREE.Vector3(0, 2.5, 0)), mood, '#fff');
  renderQueue();
}

function freeRoomFor(p) {
  const isCir = !!MALES[p.pet.mal].cir;
  const pool = roomsOf(isCir ? 'quirofano' : 'consulta').filter(R => !R.patient);
  return pool[0] || null;
}

function attend(p, autoByStaff = false) {
  if (p.state !== 'sit') return;
  const isCir = !!MALES[p.pet.mal].cir;
  const R = freeRoomFor(p);
  if (!R) {
    if (!autoByStaff) toast(isCir ? 'El quirófano está ocupado (o aún no lo has construido).' : 'Todas las camillas de consulta están ocupadas.');
    return;
  }
  const s = p.seat, seatRoom = SEATS[s] ? SEATS[s].room : GRID.entrance;
  p.seat = null; p.targetRoom = R; R.patient = p; p.state = 'toTable'; p.autoStaff = autoByStaff;
  if (!autoByStaff) {
    SFX.creature(p.pet.sp, 'sick');
    floatText(p.owner.position.clone().add(new THREE.Vector3(0, 2.5, 0)), '¡Voy!', '#fff');
  }
  const pts = [seatFront(s), ...clinicPath(seatRoom, R.slot), R.cust.clone()];
  walkTo(p, pts, () => {
    p.roomSlot = R.slot;
    p.owner.rotation.y = R.custRy;
    transferPet(p, R.table, true, () => {
      p.state = 'treat';
      if (autoByStaff) p.autoT = 2.6 / staffSpeedMul();
      else toast(`${isCir ? '🔪' : '🩺'} ${p.pet.name} ya está en la camilla (${SALAS[R.type].n}). Acércate y pulsa <kbd>E</kbd>.`);
    });
  });
  renderQueue();
}

function transferPet(p, tableVec, toTable, cb) {
  const m = p.mesh, from = new THREE.Vector3(); m.getWorldPosition(from);
  if (m.parent) m.parent.remove(m);
  scene.add(m); m.position.copy(from); m.scale.setScalar(.3);
  transfers.push({ m, from, toTable, target: tableVec.clone(), anchor: p.owner.userData.anchor, t: 0, cb });
}
function updTransfers(dt) {
  for (let i = transfers.length - 1; i >= 0; i--) {
    const tr = transfers[i]; tr.t += dt / .65; const k = ease(clamp(tr.t, 0, 1));
    const to = tr.toTable ? tr.target : tr.anchor.getWorldPosition(new THREE.Vector3());
    tr.m.position.lerpVectors(tr.from, to, k); tr.m.position.y += Math.sin(k * Math.PI) * .9;
    tr.m.scale.setScalar(tr.toTable ? lerp(.3, .62, k) : lerp(.62, .3, k));
    tr.m.rotation.y = tr.toTable ? lerp(Math.PI / 2, Math.PI / 2 + .6, k) : 0;
    if (tr.t >= 1) {
      transfers.splice(i, 1);
      if (!tr.toTable) { scene.remove(tr.m); tr.anchor.add(tr.m); tr.m.position.set(0, 0, 0); tr.m.rotation.set(0, 0, 0); tr.m.scale.setScalar(.3); }
      tr.cb && tr.cb();
    }
  }
}

/* ---------------- CONSULTA Y TRATAMIENTO ---------------- */
function tableLabel(R) {
  const p = R.patient;
  return p && p.state === 'treat' ? `Tratar a ${p.pet.name} (${ESPECIES[p.pet.sp].n})` : '';
}
function tableAction(R) {
  const p = R.patient;
  if (p && p.state === 'treat') { activePatient = p; activeRoom = R; openTreat(); }
}
function rarityTag(v) { return `<span class="rar rar-${v}">${VAR[v].n}</span>`; }
function diagState(p) {
  const mal = MALES[p.pet.mal];
  if (S.known[p.pet.mal]) return { txt: `<b>${mal.n}</b> <small>· lo tienes en el Libro</small>`, cure: mal.cure };
  if (S.up.escaner) return { txt: `<b>${mal.n}</b> <small>· Escáner rúnico</small>`, cure: null };
  return { txt: '<b>???</b> <small>· lee los síntomas y elige un remedio</small>', cure: null };
}
function openTreat() { ui = 'treat'; unlock(); renderTreat(); updCursorUI(); SFX.creature(activePatient.pet.sp, 'sick'); }
function closeTreat(relock) { ui = null; $('#treat').classList.add('hidden'); updCursorUI(); if (relock) lock(); else if (mode === 'play') showPause(); }
function renderTreat() {
  const el = $('#treat');
  if (ui !== 'treat' || !activePatient || activePatient.state !== 'treat') { el.classList.add('hidden'); return; }
  const p = activePatient, pet = p.pet, sp = ESPECIES[pet.sp], dg = diagState(p);
  el.classList.remove('hidden');
  el.innerHTML = `
    <div class="top"><img src="${thumb(pet)}">
      <div class="who"><h2>${pet.name} <small>· ${sp.n} ${rarityTag(pet.v)}</small></h2>
      <div class="sub">Dueño/a: <b>${p.ownerName}</b></div>
      <div class="hpbar"><i id="hpi" style="width:${pet.hp}%"></i><span>Salud</span></div></div>
      <button id="bAway" class="sec">✕ Alejarme</button></div>
    <div class="quote">«${p.dicho}»</div>
    <div class="obs"><b>Observas:</b> ${p.obs.join(' · ')}</div>
    <div class="diag">Diagnóstico: ${dg.txt}</div>
    <div class="rem">${Object.entries(REMEDIOS).map(([id, r]) => {
      const n = S.stock[id] || 0, pr = remedyPrice(id);
      const cls = p.tried.has(id) ? 'tried' : (dg.cure === id ? 'good' : '');
      return `<button data-r="${id}" class="${cls}" ${p.tried.has(id) ? 'disabled' : ''}><span class="nm">${r.i} ${r.n}</span><span class="n">${n ? '×' + n : pr + ' 💰'}</span><span class="h">${r.h}</span></button>`;
    }).join('')}</div>
    <div class="trow"><span>Sin stock se compra al momento. La salud baja mientras está en la camilla.</span><button id="bSend" class="sec">Mandar a casa</button></div>`;
  el.querySelectorAll('.rem button').forEach(b => b.onclick = () => applyRemedy(b.dataset.r));
  $('#bSend').onclick = () => {
    if (!activePatient) return;
    const p2 = activePatient;
    S.pop = clamp(S.pop - 1, 0, 100);
    if (p2.appt) p2.appt.state = 'perdida';
    logHist(p2, 'Rechazado', 0); closeTreat(true); sendHome(p2, '😒');
  };
  $('#bAway').onclick = () => closeTreat(true);
}
function applyRemedy(id) {
  const p = activePatient, R = activeRoom;
  if (!p || p.state !== 'treat') return;
  const r = REMEDIOS[id], pr = remedyPrice(id);
  if (!S.stock[id]) {
    if (S.money < pr) { toast('No te llega para ' + r.n + '.', 'bad'); SFX.bad(); return; }
    S.money -= pr; S.today.spent += pr;
  } else S.stock[id]--;
  const pos = R.table.clone().add(new THREE.Vector3(0, .4, 0));
  burst(pos, r.c, 16, { e: .5 });
  if (MALES[p.pet.mal].cure === id) { closeTreat(true); cure(p, R); }
  else {
    p.tried.add(id); p.pet.hp -= 22; SFX.bad(); SFX.creature(p.pet.sp, 'angry'); S.pop = clamp(S.pop - 2, 0, 100);
    floatText(pos.clone().add(new THREE.Vector3(0, .6, 0)), '¡Eso no era! −22 ❤', '#ff7a6a');
    floatText(p.owner.position.clone().add(new THREE.Vector3(0, 2.5, 0)), pick(['¿¡Qué le has dado!?', 'Uy, uy, uy...', 'Eso no pinta bien']), '#fff');
    if (p.pet.hp <= 0) { closeTreat(false); die(p, R); } else renderTreat();
  }
}

/* ---------------- QUIRÓFANO ---------------- */
function surgeryLabel(R) {
  const p = R.patient;
  return p && p.state === 'treat' ? `Operar a ${p.pet.name} (${ESPECIES[p.pet.sp].n})` : '';
}
function surgeryAction(R) {
  const p = R.patient;
  if (p && p.state === 'treat') { activePatient = p; activeRoom = R; openSurgery(R); }
}
function openSurgery(R) {
  const p = activePatient; if (!p) return;
  const pet = p.pet, sp = ESPECIES[pet.sp], mal = MALES[pet.mal];
  const sel = { anest: 'normal', tool: null, cierre: 'puntos' };
  const known = !!S.known[pet.mal];
  const html = () => {
    const cr = CIERRES.find(c => c.id === sel.cierre);
    const estBase = 65 + S.up.instrumental * 10 + cr.b * 100 + (sel.anest === sp.anest ? 15 : -10);
    const ch = clamp(Math.round(estBase), 25, 98);
    return `<h2>🔪 Quirófano · ${pet.name} (${sp.n})</h2>
      <div class="quote">«${p.dicho}»</div>
      <p><b>Observas:</b> ${p.obs.join(' · ')} ${known || S.up.escaner ? `· <b style="color:var(--gold)">${mal.n}</b>` : ''}</p>
      <div class="surg-step"><b>1. Anestesia</b> <small>(especie ${sp.n}: dosis recomendada ${known ? ANESTESIA[sp.anest] : '???'})</small>
        <div class="surg-opts">${Object.entries(ANESTESIA).map(([k, n]) => `<button data-an="${k}" class="${sel.anest === k ? 'sel' : ''}">${n}</button>`).join('')}</div></div>
      <div class="surg-step"><b>2. Herramienta quirúrgica</b>
        <div class="surg-opts">${Object.entries(HERRAMIENTAS).map(([k, h]) => `<button data-tl="${k}" class="${sel.tool === k ? 'sel' : ''} ${known && mal.cir === k ? 'good' : ''}">${h.i} ${h.n}</button>`).join('')}</div></div>
      <div class="surg-step"><b>3. Cierre de herida</b>
        <div class="surg-opts">${CIERRES.map(c => `<button data-cl="${c.id}" class="${sel.cierre === c.id ? 'sel' : ''}">${c.n} (${c.c ? c.c + ' 💰, +' + Math.round(c.b * 100) + '%' : 'gratis'})</button>`).join('')}</div></div>
      <div class="row"><button id="bOperate" ${!sel.tool || S.money < cr.c ? 'disabled' : ''}>⚡ Operar (éxito est. ${ch}%)</button>
      <button id="bSurgSend" class="sec">Mandar a casa</button></div>`;
  };
  const bind = () => {
    openModal(html(), { cls: 'panel wide' });
    $('#mbox').querySelectorAll('[data-an]').forEach(b => b.onclick = () => { sel.anest = b.dataset.an; SFX.click(); bind(); });
    $('#mbox').querySelectorAll('[data-tl]').forEach(b => b.onclick = () => { sel.tool = b.dataset.tl; SFX.click(); bind(); });
    $('#mbox').querySelectorAll('[data-cl]').forEach(b => b.onclick = () => { sel.cierre = b.dataset.cl; SFX.click(); bind(); });
    $('#bOperate').onclick = () => performSurgery(p, R, sel);
    $('#bSurgSend').onclick = () => { S.pop = clamp(S.pop - 1, 0, 100); if (p.appt) p.appt.state = 'perdida'; logHist(p, 'Rechazado', 0); closeModal(true); sendHome(p, '😒'); };
  };
  SFX.creature(pet.sp, 'sick');
  bind();
}
function performSurgery(p, R, sel) {
  const mal = MALES[p.pet.mal], sp = ESPECIES[p.pet.sp], cr = CIERRES.find(c => c.id === sel.cierre);
  if (S.money < cr.c) return;
  if (cr.c > 0) { S.money -= cr.c; S.today.spent += cr.c; }
  SFX.snip();
  const pos = R.table.clone().add(new THREE.Vector3(0, .4, 0));
  burst(pos, [0xffffff, 0x9fd6ff], 18);
  if (sel.tool !== mal.cir) {
    p.pet.hp -= 45; SFX.bad(); SFX.creature(p.pet.sp, 'angry'); S.pop = clamp(S.pop - 3, 0, 100);
    floatText(pos.clone().add(new THREE.Vector3(0, .7, 0)), '¡Herramienta errónea! −45 ❤', '#ff7a6a');
    if (p.pet.hp <= 0) { closeModal(false); die(p, R); } else openSurgery(R);
    return;
  }
  const prob = clamp(.65 + S.up.instrumental * .1 + cr.b + (sel.anest === sp.anest ? .15 : -.12), .25, .98);
  if (Math.random() <= prob) {
    closeModal(true);
    cure(p, R, true);
  } else {
    p.pet.hp -= 50; SFX.bad();
    if (p.pet.hp <= 0) { closeModal(false); die(p, R); }
    else { toast('La cirugía se complicó un poco (−50 ❤). ¡Inténtalo de nuevo!', 'bad'); openSurgery(R); }
  }
}

/* ---------------- CURACIÓN, HOSPITALIZACIÓN Y MUERTE ---------------- */
function cure(p, R, isSurgery = false, byStaff = false) {
  p.state = 'cured';
  const pet = p.pet, sp = ESPECIES[pet.sp], mal = MALES[pet.mal];
  const first = !S.known[pet.mal];
  S.known[pet.mal] = true; S.seen[pet.sp] = S.seen[pet.sp] || {}; const newVar = !S.seen[pet.sp][pet.v]; S.seen[pet.sp][pet.v] = true;
  if (p.appt) p.appt.state = 'atendido';
  p.mesh.userData.sick = false; SFX.heal(); SFX.creature(pet.sp, 'happy');
  const pos = (R ? R.table : p.owner.position).clone().add(new THREE.Vector3(0, .5, 0));
  burst(pos, [0x6bff8a, 0xffe14a, 0xffffff], 26);
  later(() => {
    if (!p.mesh.parent && !p.mesh.userData.parts) return;
    const mouth = new THREE.Vector3(); p.mesh.userData.parts.mouth.getWorldPosition(mouth);
    const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(p.mesh.quaternion).multiplyScalar(3).add(new THREE.Vector3(0, .6, 0));
    if (sp.fire) burst(mouth, [0xff4a1a, 0xffb020, 0xffe14a], 30, { dir, g: 1, life: .7 });
    if (sp.ink) burst(mouth, [0x1a1424, 0x2a2440], 24, { dir, e: 0 });
    if (sp.sparkle) burst(mouth.clone().add(new THREE.Vector3(0, .3, 0)), [0xff6f6f, 0xffd23a, 0x6fff9a, 0x6fb0ff, 0xd07aff], 30);
    p.mesh.userData.flip = 1;
  }, 300);

  const fileBonus = 1 + S.up.archivo * .15;
  const basePay = (isSurgery ? 75 : 32) + mal.sev * 24;
  const pay = Math.round(basePay * VAR[pet.v].m * (1 + S.pop / 100) * (.6 + .4 * clamp(pet.hp, 0, 100) / 100) * fileBonus);
  const popGain = (2 + (isSurgery ? 1.5 : 0) + (pet.hp > 60 ? 1 : 0)) * (1 + S.up.publicidad * .15);
  S.money += pay; S.pop = clamp(S.pop + popGain, 0, 100); S.st.cur++; S.today.cured++; S.today.earned += pay;
  later(() => SFX.coin(), 450);
  floatText(pos.clone().add(new THREE.Vector3(0, .8, 0)), '+' + pay + ' 💰', '#ffd66b', 2.2);
  floatText(pos.clone().add(new THREE.Vector3(.5, .4, 0)), '+' + popGain.toFixed(1) + ' ⭐', '#fff2a0', 2.2);
  floatText(p.owner.position.clone().add(new THREE.Vector3(0, 2.5, 0)), pick(['¡Gracias, doc!', '¡Está como nuevo!', '¡Eres un crack!', '¡Mira qué contento!']), '#fff');
  if (first) toast(`📖 Nueva entrada en el Libro: <b>${mal.n}</b>.`, 'good');
  if (newVar) toast(`✨ Variante registrada: ${sp.n} ${rarityTag(pet.v)}`, 'good');
  const sampChance = .55 + S.up.refrigeracion * .15;
  if (Math.random() < sampChance) {
    const k = pet.sp + '|' + pet.v; S.samples[k] = (S.samples[k] || 0) + 1;
    later(() => toast(`🧬 Muestra de ADN obtenida de ${pet.name}.`), 850);
  }
  logHist(p, isSurgery ? 'Operado' : 'Curado', pay);
  checkPopUnlocks();

  // Opción de hospitalización si no fue automático y hay jaula libre
  const freeCage = findFreeCage();
  if (!byStaff && freeCage && (isSurgery || mal.sev >= 1 || Math.random() < .45)) {
    later(() => askHospitalize(p, pay, freeCage), 1200);
  } else {
    later(() => sendHome(p, null), 1900);
  }
}

function findFreeCage() {
  for (const R of roomsOf('hosp')) {
    for (let k = 0; k < R.cages.length; k++) {
      if (!S.hosp.some(h => h.roomSlot === R.slot && h.cageIdx === k)) return { R, k };
    }
  }
  return null;
}
function askHospitalize(p, pay, cage) {
  if (!patients.includes(p)) return;
  const est = Math.round(pay * .55 * (1 + S.up.cuidados * .2) * (hasRole('cuidador') ? 1.3 : 1));
  openModal(`<h2>🛏️ ¿Ingresar en hospitalización?</h2>
    <p>${p.ownerName} pregunta si <b>${p.pet.name}</b> puede pasar la noche en observación. Al recogerlo mañana cobrarás unos <b>+${est} 💰</b> extra.</p>
    <div class="row"><button id="bHospYes">Ingresar en jaula</button><button id="bHospNo" class="sec">Dar el alta ahora</button></div>`, { closable: false });
  $('#bHospYes').onclick = () => {
    closeModal(true);
    S.hosp.push({
      id: Date.now() + Math.random(),
      pet: p.pet, ownerName: p.ownerName, home: p.home,
      dayIn: S.day, payBase: Math.round(pay * .55),
      roomSlot: cage.R.slot, cageIdx: cage.k, done: false,
    });
    scene.remove(p.mesh);
    refreshHospMeshes();
    toast(`🛏️ ${p.pet.name} queda ingresado hasta mañana.`, 'good');
    p.seat = null;
    if (p.targetRoom && p.targetRoom.patient === p) p.targetRoom.patient = null;
    if (activePatient === p) { activePatient = null; activeRoom = null; }
    leave(p, '¡Hasta mañana!');
  };
  $('#bHospNo').onclick = () => { closeModal(true); sendHome(p, null); };
}

function cageLabel(R, k) {
  const h = S.hosp.find(x => x.roomSlot === R.slot && x.cageIdx === k);
  if (!h) return '';
  return h.done ? `Dar el alta a ${h.pet.name} (listo para recoger)` : `${h.pet.name} en observación (hasta mañana)`;
}
function cageAction(R, k) {
  const idx = S.hosp.findIndex(x => x.roomSlot === R.slot && x.cageIdx === k);
  if (idx < 0) return;
  const h = S.hosp[idx];
  if (!h.done) { toast(`${h.pet.name} sigue descansando. Mañana vendrá ${h.ownerName} a recogerlo.`); return; }
  const pay = Math.round(h.payBase * (1 + S.up.cuidados * .2) * (hasRole('cuidador') ? 1.3 : 1));
  S.money += pay; S.today.earned += pay; S.pop = clamp(S.pop + 2, 0, 100);
  S.hosp.splice(idx, 1);
  SFX.coin(); SFX.creature(h.pet.sp, 'happy');
  toast(`🏠 ${h.ownerName} recoge a ${h.pet.name} totalmente recuperado. +${pay} 💰 y +2 ⭐`, 'good');
  refreshHospMeshes();
}

function sendHome(p, mood) {
  if (!patients.includes(p)) return;
  p.state = 'leaving';
  transferPet(p, p.owner.userData.anchor, false, () => leave(p, mood));
}

function die(p, R) {
  p.state = 'dead';
  const m = p.mesh; m.userData.dead = true; m.userData.parts.root.rotation.z = Math.PI / 2; m.userData.parts.root.position.y = .15;
  if (p.appt) p.appt.state = 'perdida';
  SFX.dead();
  const pos = (R ? R.table : p.owner.position).clone().add(new THREE.Vector3(0, .3, 0));
  burst(pos, [0x888888, 0xaaaaaa], 18, { e: 0, g: 1 });
  floatText(p.owner.position.clone().add(new THREE.Vector3(0, 2.5, 0)), '¡¡NOOO!! 😭', '#fff', 2.5);
  later(() => deathModal(p, R), 850);
}
function reviveChance() { return Math.min(.25 + S.up.altar * .15, .85); }
function reviveCost() { return 30 + S.up.altar * 10; }
function deathModal(p, R) {
  const ch = Math.round(reviveChance() * 100), cost = reviveCost();
  openModal(`<h2>💀 ${p.pet.name} ha muerto</h2>
    <p>${p.ownerName} mira la camilla sin pestañear. Huele un poco a ${ESPECIES[p.pet.sp].fire ? 'chamusquina' : 'tristeza'}.</p>
    <p>Puedes intentar un ritual de resurrección: <b>${ch}%</b> de probabilidad, cuesta <b>${cost} 💰</b>.${S.up.altar ? '' : ' <small>El Altar de resurrección sube la probabilidad.</small>'}</p>
    <div class="row"><button id="bRev" ${S.money < cost ? 'disabled' : ''}>⚡ Intentar revivir (${ch}%)</button><button id="bRip" class="sec">🪦 Dar el pésame</button></div>`, { closable: false });
  $('#bRev').onclick = () => { closeModal(true); attemptRevive(p, R); };
  $('#bRip').onclick = () => { closeModal(true); funeral(p, -5); };
}
function attemptRevive(p, R) {
  S.money -= reviveCost(); S.today.spent += reviveCost(); SFX.zap();
  const pos = (R ? R.table : p.owner.position).clone().add(new THREE.Vector3(0, .3, 0));
  const flash = new THREE.PointLight(0xb070ff, 6, 10); flash.position.copy(pos).add(new THREE.Vector3(0, 1.5, 0)); scene.add(flash);
  let k = 0; const iv = setInterval(() => {
    burst(pos, [0xb070ff, 0xffffff, 0x7ae0ff], 8); flash.intensity = Math.random() * 6;
    if (++k > 8) { clearInterval(iv); scene.remove(flash); finish(); }
  }, 120);
  function finish() {
    if (!patients.includes(p)) return;
    if (Math.random() < reviveChance()) {
      const m = p.mesh; m.userData.dead = false; m.userData.parts.root.rotation.z = 0; m.userData.parts.root.position.y = 0;
      p.pet.hp = 50; p.state = 'treat'; S.st.rev++; S.pop = clamp(S.pop + 4, 0, 100);
      SFX.heal(); burst(pos, [0x6bff8a, 0xffffff], 30);
      floatText(pos.clone().add(new THREE.Vector3(0, .8, 0)), '¡HA VUELTO! +4 ⭐', '#c9a0ff', 2.5);
      toast(`⚡ ¡${p.pet.name} ha resucitado! Sigue enfermo: a la camilla.`, 'good');
    } else { toast('El ritual ha fallado...', 'bad'); funeral(p, -6); }
  }
}
function funeral(p, popLoss) {
  S.pop = clamp(S.pop + popLoss, 0, 100); S.st.dead++; S.today.dead++;
  logHist(p, 'Fallecido', 0);
  const m = p.mesh, pos = new THREE.Vector3(); m.getWorldPosition(pos);
  scene.remove(m); burst(pos, [0xffffff, 0xdddddd], 20, { e: .8, g: 2 });
  const gh = new THREE.Group(); bx(gh, .4, .5, .3, 0xffffff, 0, 0, 0, .6); bx(gh, .07, .09, .02, 0x111111, -.09, .06, .16); bx(gh, .07, .09, .02, 0x111111, .09, .06, .16);
  gh.position.copy(pos); scene.add(gh); ghosts.push({ g: gh, t: 0 });
  leave(p, '😭');
}
function logHist(p, res, pay) {
  S.n++; S.hist.unshift({ n: S.n, d: S.day, o: p.ownerName, pet: p.pet.name, sp: p.pet.sp, v: p.pet.v, mal: p.pet.mal, res, pay });
  S.hist = S.hist.slice(0, 80); S.st.served++;
}
function checkPopUnlocks() {
  [15, 30, 40, 50, 70].forEach(th => {
    if (S.pop >= th && S.popMsg < th) {
      S.popMsg = th;
      toast(`🌟 ¡Tu fama crece! Ahora vienen <b>${SP_IDS.filter(s => ESPECIES[s].pop === th).map(s => ESPECIES[s].n).join(' y ')}</b>.`, 'good');
      SFX.hatch();
    }
  });
}
function drinkCoffee() { if (S.money < 2) { toast('Ni para un café...'); return; } S.money -= 2; player.boost = 40; SFX.coin(); toast('☕ Café: vas un 35% más rápido durante 40 s.'); }

/* ---------------- HUD Y COLA ---------------- */
function stars() { const n = Math.min(5, 1 + Math.floor(S.pop / 20)); return '★'.repeat(n) + `<span class="off">${'★'.repeat(5 - n)}</span>`; }
function updHud() {
  $('#hDay').textContent = `Día ${S.day}`;
  $('#hClock').textContent = hourStr(S.hour);
  $('#hOpen').textContent = S.hour < HORA_ABRE ? 'Abre a las 9:00' : isOpen() ? 'Abierto' : 'Cerrado';
  $('#hOpen').className = isOpen() ? 'ok' : 'off';
  $('#hMoney').textContent = Math.floor(S.money);
  $('#hStars').innerHTML = stars(); $('#hPop').textContent = Math.floor(S.pop);
  $('#hToday').textContent = `${S.today.arrived}/${todayTarget() >= 999 ? '∞' : todayTarget()}`;
  let goal = '';
  const treating = patients.find(p => p.state === 'treat' && !p.autoStaff);
  if (treating) goal = `🩺 ${treating.pet.name} te espera en la camilla`;
  else if (patients.some(p => p.state === 'sit')) goal = '🪑 Hay gente esperando: mírales y pulsa E';
  else if (S.hosp.some(h => h.done)) goal = '🛏️ Tienes altas pendientes en hospitalización';
  else if (S.hour >= HORA_CIERRA) goal = '🌙 Termina el día en la recepción';
  else if (S.hour < HORA_ABRE) goal = '☀️ Abres a las 9:00. Explora o revisa la agenda';
  else if (S.today.arrived >= todayTarget()) goal = '📅 Agenda completa por hoy';
  $('#hGoal').textContent = goal;
  if (activePatient && activePatient.state === 'treat') { const hi = $('#hpi'); if (hi) hi.style.width = Math.max(0, activePatient.pet.hp) + '%'; }
}
function renderQueue() {
  const w = patients.filter(p => p.state === 'sit' || p.state === 'enter');
  $('#qlist').innerHTML = (w.length ? '' : '<div class="empty">Nadie esperando.</div>') + w.map(p => `
    <div class="card"><img src="${thumb(p.pet)}"><div class="t"><b>${p.pet.name}</b> · ${ESPECIES[p.pet.sp].n}${MALES[p.pet.mal].cir ? ' 🔪' : ''}<br>${rarityTag(p.pet.v)} · ${p.state === 'enter' ? 'llegando…' : p.ownerName}
    <div class="bar"><i data-pat="${p.id}" style="width:${p.patience / p.maxPat * 100}%"></i></div></div></div>`).join('') +
    `<div class="empty">Asientos ${patients.filter(p => p.seat != null).length}/${SEATS.length}</div>`;
}

/* ---------------- MODALES, TIENDA, MEJORAS, PLANOS, PERSONAL, LIBRO ---------------- */
function openModal(html, o = {}) {
  ui = 'modal'; modalClosable = o.closable !== false; modalBack = o.back || null;
  unlock(); $('#pause').classList.add('hidden'); $('#treat').classList.add('hidden');
  $('#modal').classList.remove('hidden'); $('#mbox').className = o.cls || 'panel';
  $('#mbox').innerHTML = (modalClosable ? '<button class="close" id="mClose" title="Cerrar (Esc)">✕</button>' : '') + html;
  if (modalClosable) $('#mClose').onclick = () => closeModal(true);
  updCursorUI();
}
function closeModal(relock) {
  $('#modal').classList.add('hidden'); SFX.click();
  const back = modalBack; ui = null; modalBack = null; labOpen = false;
  if (mode === 'menu') { showMenu(); return; }
  if (back === 'pause') { showPause(); return; }
  updCursorUI();
  if (relock) lock(); else showPause();
}
$('#modal').addEventListener('mousedown', e => { if (e.target.id === 'modal' && modalClosable) closeModal(true); });

function remedyDiscount() {
  if (!roomsOf('almacen').length) return 1;
  return Math.max(.55, .85 - S.up.proveedores * .1);
}
function remedyPrice(id) { return Math.max(1, Math.round(REMEDIOS[id].p * remedyDiscount())); }

function openShop() {
  const disc = Math.round((1 - remedyDiscount()) * 100);
  openModal(`<h2>🧪 Estantería de remedios</h2>
    <p>Tienes <b>${Math.floor(S.money)} 💰</b>. Pack de 5: 10% extra de descuento.${disc ? ` <b>Descuento de almacén activo: −${disc}%</b>.` : ''}</p>
    <div class="grid">${Object.entries(REMEDIOS).map(([id, r]) => {
      const pr = remedyPrice(id);
      return `<div class="item"><div class="ic">${r.i}</div><div class="t"><b>${r.n}</b><br>${r.h}<br>Tienes <b>${S.stock[id] || 0}</b> · ${pr} 💰/u</div>
        <div class="col"><button data-b="${id}" data-q="1">+1</button><button data-b="${id}" data-q="5">+5</button></div></div>`;
    }).join('')}</div>`, { cls: 'panel wide' });
  $('#mbox').querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
    const id = b.dataset.b, q = +b.dataset.q, cost = Math.round(remedyPrice(id) * q * (q === 5 ? .9 : 1));
    if (S.money < cost) { SFX.bad(); toast('No llega el dinero.', 'bad'); return; }
    S.money -= cost; S.today.spent += cost; S.stock[id] = (S.stock[id] || 0) + q; SFX.buy(); openShop();
  });
}

function labAccess() { return S.lab.mode === 'local' ? roomsOf('lab').length > 0 : (S.lab.owned || (S.lab.rent && S.lab.debt <= 0)); }
function hasRoomType(t) { return t === 'lab' ? labAccess() : Object.values(S.rooms).includes(t); }

function openUpgrades() {
  const list = MEJORAS.filter(m => !(m.room === 'lab' && S.lab.mode === 'pueblo' && !labAccess()));
  openModal(`<h2>🔨 Tablón de mejoras</h2>
    <p>Tienes <b>${Math.floor(S.money)} 💰</b> · Fama: <b>${Math.floor(S.pop)} ⭐</b>. Las reformas requieren la sala correspondiente, fama suficiente y <b>tardan 1 día</b> en completarse.</p>
    <div class="grid">${list.map(m => {
      const lv = S.up[m.id] || 0, max = m.c.length, cost = m.c[lv], reqFama = m.fama[lv] || 0;
      const inObra = S.obras.find(o => o.kind === 'up' && o.id === m.id);
      const roomOk = !m.room || hasRoomType(m.room);
      const famaOk = S.pop >= reqFama;
      let btn = '';
      if (lv >= max) btn = '<b class="okb">✔</b>';
      else if (inObra) btn = `<span class="badge warn">En obra<br>Día ${inObra.day}</span>`;
      else {
        const dis = !roomOk || !famaOk || S.money < cost;
        btn = `<button data-u="${m.id}" ${dis ? 'disabled' : ''}>${!roomOk ? 'Sin sala' : !famaOk ? reqFama + ' ⭐' : cost + ' 💰'}</button>`;
      }
      const reqTxt = [m.room ? (SALAS[m.room] ? SALAS[m.room].n : m.room === 'lab' ? 'Laboratorio' : m.room) : null, lv < max && reqFama ? `${reqFama} ⭐` : null].filter(Boolean).join(' · ');
      return `<div class="item"><div class="ic">${m.i}</div><div class="t"><b>${m.n}</b> <span class="dots">${'■'.repeat(lv)}${'□'.repeat(max - lv)}</span><br>${m.d}${reqTxt ? `<br><small>Req: ${reqTxt}</small>` : ''}</div>${btn}</div>`;
    }).join('')}</div>`, { cls: 'panel wide' });
  $('#mbox').querySelectorAll('[data-u]').forEach(b => b.onclick = () => {
    const m = MEJORAS.find(x => x.id === b.dataset.u), lv = S.up[m.id] || 0, cost = m.c[lv];
    if (S.money < cost || S.obras.some(o => o.kind === 'up' && o.id === m.id)) return;
    S.money -= cost; S.today.spent += cost;
    S.obras.push({ kind: 'up', id: m.id, day: S.day + 1 });
    SFX.hatch();
    toast(`${m.i} Encargada mejora: <b>${m.n}</b>. Estará lista mañana (día ${S.day + 1}).`, 'good');
    openUpgrades();
  });
}

function isSlotAdjacent(i) {
  const { c, r } = slotRC(i);
  return [slotIdx(c + 1, r), slotIdx(c - 1, r), slotIdx(c, r + 1), slotIdx(c, r - 1)].some(j => j >= 0 && !!S.rooms[j]);
}
function openPlanos(selectedSlot = null) {
  const rows = [];
  for (let r = GRID.rows - 1; r >= 0; r--) {
    for (let c = 0; c < GRID.cols; c++) {
      const i = slotIdx(c, r), t = S.rooms[i], o = obraAt(i), adj = isSlotAdjacent(i);
      let cls = 'plan-slot', body = '';
      if (t) {
        cls += i === GRID.entrance ? ' ent built' : ' built';
        body = `<b>${SALAS[t].i} ${SALAS[t].n}</b><small>${i === GRID.entrance ? 'Entrada principal' : `Mantenimiento: ${MANTENIMIENTO} 💰/d`}</small>`;
      } else if (o) {
        cls += ' obra';
        body = `<b>🚧 ${SALAS[o.type].n}</b><small>Lista el día ${o.day}</small>`;
      } else if (adj) {
        cls += ' buildable';
        body = `<b>➕ Solar ${i + 1}</b><small>Pulsa para construir</small>`;
      } else {
        cls += ' locked';
        body = `<b>Solar ${i + 1}</b><small>Necesita sala contigua</small>`;
      }
      rows.push(`<div class="${cls}" ${adj && !t && !o ? `data-slot="${i}"` : ''}>${body}</div>`);
    }
  }
  let picker = '';
  if (selectedSlot != null && !S.rooms[selectedSlot] && !obraAt(selectedSlot) && isSlotAdjacent(selectedSlot)) {
    const builtTypes = Object.values(S.rooms);
    const obraTypes = S.obras.filter(o => o.kind === 'room').map(o => o.type);
    const list = Object.entries(SALAS).filter(([k, s]) => (!s.mode || s.mode === S.lab.mode) && !(s.unique && (builtTypes.includes(k) || obraTypes.includes(k))));
    picker = `<h3>Elegir sala para el Solar ${selectedSlot + 1}</h3><div class="grid">${list.map(([k, s]) => {
      const okFama = S.pop >= s.fama, okMoney = S.money >= s.c;
      return `<div class="item"><div class="ic">${s.i}</div><div class="t"><b>${s.n}</b><br>${s.d}<br><small>Obra: ${s.dias} día(s) · Req: ${s.fama} ⭐</small></div>
        <button data-build="${k}" ${!okFama || !okMoney ? 'disabled' : ''}>${!okFama ? s.fama + ' ⭐' : s.c + ' 💰'}</button></div>`;
    }).join('')}</div>`;
  }
  openModal(`<h2>📐 Planos de ampliación</h2>
    <p>Tienes <b>${Math.floor(S.money)} 💰</b> · Fama: <b>${Math.floor(S.pop)} ⭐</b>. Cada sala suma <b>${MANTENIMIENTO} 💰/día</b> de mantenimiento. Arriba está el fondo y abajo la calle.</p>
    <div class="plan-grid">${rows.join('')}</div>${picker}`, { cls: 'panel wide' });
  $('#mbox').querySelectorAll('[data-slot]').forEach(el => el.onclick = () => { SFX.click(); openPlanos(+el.dataset.slot); });
  $('#mbox').querySelectorAll('[data-build]').forEach(b => b.onclick = () => {
    const type = b.dataset.build, s = SALAS[type];
    if (S.money < s.c || S.pop < s.fama || selectedSlot == null) return;
    S.money -= s.c; S.today.spent += s.c;
    S.obras.push({ kind: 'room', slot: selectedSlot, type, day: S.day + s.dias });
    SFX.hatch();
    toast(`🚧 Obra iniciada: <b>${s.n}</b> en el solar ${selectedSlot + 1}. Lista el día ${S.day + s.dias}.`, 'good');
    rebuildBuildings(); openPlanos();
  });
}

function maxStaffSlots() { return 2 + roomsOf('descanso').length * 2; }
function assignStaffRoom(role) {
  const rType = ROLES[role].room;
  const list = roomsOf(rType);
  if (!list.length) return null;
  if (rType === 'espera') return GRID.entrance;
  const free = list.find(R => !S.staff.some(s => s.roomSlot === R.slot));
  return (free || list[0]).slot;
}
function openStaff() {
  if (!S.candidates.length) generateCandidates();
  const maxS = maxStaffSlots();
  const curHtml = S.staff.length ? `<div class="grid">${S.staff.map(s => {
    const r = ROLES[s.role];
    return `<div class="item"><div class="ic">${r.i}</div><div class="t"><b>${s.name}</b> · ${r.n}<br><small>${s.trait}</small><br>Salario: <b>${s.salary} 💰/día</b> · Sala ${s.roomSlot === 'pueblo' ? 'pueblo' : (s.roomSlot + 1)}</div>
      <button class="sm danger" data-fire="${s.id}">Despedir</button></div>`;
  }).join('')}</div>` : '<p>No tienes personal contratado todavía.</p>';

  const candHtml = `<div class="grid">${S.candidates.map(c => {
    const r = ROLES[c.role], hasR = hasRoomType(r.room);
    const fullRole = r.max && staffCount(c.role) >= r.max;
    const fullCap = S.staff.length >= maxS;
    const dis = !hasR || fullRole || fullCap;
    const why = !hasR ? `Sin ${SALAS[r.room] ? SALAS[r.room].n : 'laboratorio (sótano)'}` :   /* J20: el lab no está en SALAS y esto rompía el panel */ fullRole ? 'Máximo alcanzado' : fullCap ? 'Sin plazas' : `Contratar (${c.salary} 💰/d)`;
    return `<div class="item"><div class="ic">${r.i}</div><div class="t"><b>${c.name}</b> · ${r.n}<br>${r.d}<br><small>${c.trait}</small></div>
      <button class="sm" data-hire="${c.id}" ${dis ? 'disabled' : ''}>${why}</button></div>`;
  }).join('')}</div>`;

  openModal(`<h2>👥 Gestión de personal</h2>
    <p>Plazas: <b>${S.staff.length}/${maxS}</b> <small>(construye Salas de personal para +2 plazas cada una)</small>.</p>
    <h3>Plantilla actual</h3>${curHtml}
    <h3>Candidatos de hoy</h3>${candHtml}`, { cls: 'panel wide' });

  $('#mbox').querySelectorAll('[data-fire]').forEach(b => b.onclick = () => {
    const idx = S.staff.findIndex(s => s.id == b.dataset.fire);
    if (idx >= 0) { const rm = S.staff.splice(idx, 1)[0]; toast(`${rm.name} ha dejado la clínica.`); rebuildStaff3D(); openStaff(); }
  });
  $('#mbox').querySelectorAll('[data-hire]').forEach(b => b.onclick = () => {
    const idx = S.candidates.findIndex(c => c.id == b.dataset.hire);
    if (idx < 0) return;
    const c = S.candidates.splice(idx, 1)[0];
    const slot = assignStaffRoom(c.role) || (c.role === 'cientifico' && S.lab.mode === 'pueblo' ? 'pueblo' : GRID.entrance);
    S.staff.push(Object.assign({}, c, { roomSlot: slot }));
    SFX.coin(); toast(`🤝 ¡Has contratado a <b>${c.name}</b> como ${ROLES[c.role].n}!`, 'good');
    rebuildStaff3D(); openStaff();
  });
}

let bookTab = 'best';
function openBook() {
  const tabs = `<div class="tabs">${[['best', 'Bestiario'], ['mal', 'Dolencias'], ['hist', 'Historial'], ['crea', `Creaciones (${S.creations.length})`]].map(([k, n]) => `<button data-t="${k}" class="${bookTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  let body = '';
  if (bookTab === 'best') {
    const totV = SP_IDS.length * VARIANTES.length, gotV = SP_IDS.reduce((a, s) => a + Object.keys(S.seen[s] || {}).length, 0);
    body = `<p>Variantes registradas: <b>${gotV}/${totV}</b>. Cura o cría criaturas para registrarlas.</p><div class="bgrid">` + SP_IDS.map(s => {
      const e = ESPECIES[s], seen = S.seen[s] || {}, any = Object.keys(seen).length, lk = e.pop > S.pop && !any;
      return `<div class="bent">${lk ? `<h4>???</h4><p>Aparece con ${e.pop} de fama.</p>` : `<img src="${thumb({ sp: s, color: e.base })}"><h4>${e.n}</h4><div>${e.d}</div>
      <div class="sws">${VARIANTES.map(v => seen[v.id] ? `<span class="sw" title="${v.n}" style="background:${hexCss(colorOf(s, v.id))}"></span>` : `<span class="sw q" title="???">?</span>`).join('')}</div>`}</div>`;
    }).join('') + '</div>';
  } else if (bookTab === 'mal') {
    body = '<div class="bgrid">' + Object.entries(MALES).map(([id, m]) => {
      if (!S.known[id]) return `<div class="bent"><h4>???</h4>Aún no has curado esta dolencia.</div>`;
      const cureTxt = m.cir ? `Quirófano: <b>${HERRAMIENTAS[m.cir].i} ${HERRAMIENTAS[m.cir].n}</b>` : `Remedio: <b>${REMEDIOS[m.cure].i} ${REMEDIOS[m.cure].n}</b>`;
      const aff = m.cir ? 'Casos quirúrgicos' : SP_IDS.filter(s => ESPECIES[s].mal.includes(id)).map(s => ESPECIES[s].n).join(', ');
      return `<div class="bent"><h4>${m.n}</h4>${cureTxt}.<br><small>Síntomas: ${m.obs.join(', ')}.</small><br><small>Afecta a: ${aff}</small></div>`;
    }).join('') + '</div>';
  } else if (bookTab === 'hist') {
    body = `<p>Curados: <b>${S.st.cur}</b> · Fallecidos: <b>${S.st.dead}</b> · Resucitados: <b>${S.st.rev}</b></p>` + (S.hist.length ? `<table class="hist">${S.hist.map(h => `<tr><td>Día ${h.d || '?'}</td><td><b>${h.pet}</b> (${ESPECIES[h.sp].n} ${VAR[h.v].n})</td><td>de ${h.o}</td><td>${S.known[h.mal] ? MALES[h.mal].n : '???'}</td><td>${h.res === 'Curado' || h.res === 'Operado' ? '✅' : h.res === 'Fallecido' ? '🪦' : h.res === 'Se fue' ? '😤' : '↩️'} ${h.res}</td><td>${h.pay ? '+' + h.pay + ' 💰' : ''}</td></tr>`).join('')}</table>` : '<p>Todavía no has atendido a nadie.</p>');
  } else {
    body = S.creations.length ? '<div class="bgrid">' + S.creations.map(c => `<div class="bent"><img src="${thumb(c, 'c' + c.id)}"><h4>${c.pet}</h4><b>${c.name}</b><br><small>${c.desc}</small></div>`).join('') + '</div>'
      : '<p>Aquí aparecerán las criaturas que crees en la Sala perturbante.</p>';
  }
  openModal('<h2>📖 Libro de criaturas</h2>' + tabs + body, { cls: 'book' });
  $('#mbox').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { bookTab = b.dataset.t; SFX.click(); openBook(); });
}

/* ---------------- SALA PERTURBANTE / LABORATORIO ---------------- */
function fusionCost() { return 40; }
function breedCost() { return 25; }
function maxEggs() { return Math.min(4, 1 + S.up.incubadoras); }
function eggDurationMs() {
  const base = [60, 42, 26][S.up.incuRapida] || 60;
  return Math.round(base * (hasRole('cientifico') ? .7 : 1) * 1000);
}
function labRooms() {
  return Object.values(ROOMS).filter(R => R.type === 'lab');
}
function labShowcase() { return S.creations.slice(-2); }
function refreshLabVisuals() {
  for (const R of labRooms()) {
    if (R.tubes) R.tubes.forEach((t, i) => t.target = (i === 0 ? labSel.a : labSel.b) ? .85 : .05);
    if (R.incs) R.incs.forEach((inc, k) => {
      const e = S.eggs.find(x => x.slot === k);
      inc.egg.visible = !!e;
      if (e) inc.egg.material.color.setHex(e.color);
    });
    if (R.peds) {
      const sh = labShowcase();
      R.peds.forEach((p, k) => {
        const cr = sh[k];
        if (!cr && p.mesh) { p.g.remove(p.mesh); p.mesh = null; p.id = null; }
        else if (cr && p.id !== cr.id) {
          if (p.mesh) p.g.remove(p.mesh);
          const m = makePetMesh(cr); m.scale.setScalar(.65); p.g.add(m); p.mesh = m; p.id = cr.id;
        }
      });
    }
  }
}
function incubatorLabel(k) {
  const e = S.eggs.find(x => x.slot === k);
  if (!e) return '';
  const left = Math.max(0, e.end - Date.now());
  return left > 0 ? `Incubadora ${k + 1} · quedan ${Math.ceil(left / 1000)} s` : `Incubadora ${k + 1} · ¡eclosionar huevo!`;
}
function incubatorAction(k) {
  const e = S.eggs.find(x => x.slot === k);
  if (!e) return;
  if (e.end <= Date.now()) hatch(k);
  else openLab('fusion');
}

function openLab(modeTab) {
  if (modeTab) labTab = modeTab;
  if (labTab === 'criar' && !S.up.criadero) labTab = 'fusion';
  const keysS = Object.keys(S.samples).filter(k => S.samples[k] > 0);
  const freeSlot = () => { for (let k = 0; k < maxEggs(); k++) if (!S.eggs.some(e => e.slot === k)) return k; return -1; };
  const eggsHtml = `<div class="egg-grid">${Array.from({ length: maxEggs() }, (_, k) => {
    const e = S.eggs.find(x => x.slot === k);
    if (!e) return `<div class="egg"><small>Incubadora ${k + 1}: vacía</small></div>`;
    const left = Math.max(0, e.end - Date.now());
    return `<div class="egg">🥚 <b>Inc. ${k + 1}:</b> <span data-egg-t="${k}">${left > 0 ? Math.ceil(left / 1000) + ' s' : '¡listo!'}</span>
      ${left <= 0 ? `<button class="sm" data-hatch="${k}">🐣 Eclosionar</button>` : ''}</div>`;
  }).join('')}</div>`;

  const tabs = `<div class="tabs">
    <button data-lt="fusion" class="${labTab === 'fusion' ? 'on' : ''}">⚗️ Fusionador de ADN</button>
    ${S.up.criadero ? `<button data-lt="criar" class="${labTab === 'criar' ? 'on' : ''}">💞 Criadero</button>` : ''}
  </div>`;

  let leftCol = '';
  if (labTab === 'fusion') {
    const lbl = k => { if (!k) return '<small>vacío</small>'; const [sp, v] = k.split('|'); return `<span class="sw" style="background:${hexCss(colorOf(sp, v))}"></span><br>${ESPECIES[sp].n}<br>${rarityTag(v)}`; };
    const mutPct = 10 + S.up.estabilizador * 5;
    leftCol = `<p>Elige dos muestras. Misma especie: colores raros. Distintas: híbrido único. <b>${mutPct}%</b> de mutación.</p>
      <div class="slots"><div class="slot" data-s="a">${lbl(labSel.a)}</div><div class="fuse">+</div><div class="slot" data-s="b">${lbl(labSel.b)}</div></div>
      <button id="bFuse" ${!labSel.a || !labSel.b || freeSlot() < 0 || S.money < fusionCost() ? 'disabled' : ''}>⚗️ Fusionar (${fusionCost()} 💰)</button>
      ${freeSlot() < 0 ? '<div class="small">Todas las incubadoras están ocupadas.</div>' : ''}${eggsHtml}`;
  } else {
    const cLbl = id => { const c = S.creations.find(x => x.id === id); return c ? `<img src="${thumb(c, 'c' + c.id)}" style="width:42px;height:42px;image-rendering:pixelated"><br><b>${c.pet}</b><br><small>${c.name}</small>` : '<small>elige criatura</small>'; };
    leftCol = `<p>Cruza dos de tus criaturas para obtener un huevo heredando rasgos y colores.</p>
      <div class="slots"><div class="slot" data-bs="a">${cLbl(breedSel.a)}</div><div class="fuse">💞</div><div class="slot" data-bs="b">${cLbl(breedSel.b)}</div></div>
      <button id="bBreed" ${!breedSel.a || !breedSel.b || breedSel.a === breedSel.b || freeSlot() < 0 || S.money < breedCost() ? 'disabled' : ''}>🥚 Criar huevo (${breedCost()} 💰)</button>
      ${eggsHtml}`;
  }

  const rightList = labTab === 'fusion'
    ? `<h3>Muestras de ADN</h3>
       ${keysS.length ? keysS.map(k => { const [sp, v] = k.split('|'); return `<div class="samp" data-k="${k}"><span class="sw" style="background:${hexCss(colorOf(sp, v))}"></span> ${ESPECIES[sp].n} ${rarityTag(v)} <span class="cnt">×${S.samples[k]}</span></div>`; }).join('') : '<div class="small">Sin muestras. Consíguelas al curar criaturas.</div>'}`
    : `<h3>Tus criaturas (pulsa para elegir pareja)</h3>
       ${S.creations.length ? S.creations.slice().reverse().map(c => `<div class="samp" data-pick="${c.id}"><img src="${thumb(c, 'c' + c.id)}"> <span><b>${c.pet}</b><br><small>${c.name}</small></span></div>`).join('') : '<div class="small">Crea primero al menos dos criaturas en el fusionador.</div>'}`;

  const creationsHtml = `<h3>Creaciones (${S.creations.length})</h3>
    ${S.creations.length ? S.creations.slice().reverse().map(c => `<div class="samp"><img src="${thumb(c, 'c' + c.id)}"> <span><b>${c.pet}</b><br><small>${c.name}</small></span>
      <button class="sm" data-sell="${c.id}">Vender ${c.price} 💰</button> <button class="sm sec" data-rel="${c.id}">Soltar (+2 ⭐)</button></div>`).join('') : '<div class="small">Nada todavía. Qué sala más poco perturbante.</div>'}`;

  openModal(`<h2>🧬 Sala perturbante</h2>${tabs}<div class="labwrap"><div>${leftCol}</div><div>${rightList}${creationsHtml}</div></div>`, { cls: 'panel wide labp' });
  labOpen = true;
  const box = $('#mbox');
  box.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => { SFX.click(); openLab(b.dataset.lt); });
  box.querySelectorAll('.samp[data-k]').forEach(d => d.onclick = () => {
    const k = d.dataset.k; SFX.click();
    const used = (labSel.a === k ? 1 : 0) + (labSel.b === k ? 1 : 0);
    if (used >= S.samples[k]) { toast('No tienes más muestras de esa.'); return; }
    if (!labSel.a) labSel.a = k; else if (!labSel.b) labSel.b = k; else { labSel.a = labSel.b; labSel.b = k; }
    refreshLabVisuals(); openLab();
  });
  box.querySelectorAll('.slot[data-s]').forEach(d => d.onclick = () => { labSel[d.dataset.s] = null; refreshLabVisuals(); openLab(); });
  box.querySelectorAll('.samp[data-pick]').forEach(d => d.onclick = () => {
    const id = +d.dataset.pick; SFX.click();
    if (breedSel.a === id || breedSel.b === id) return;
    if (!breedSel.a) breedSel.a = id; else if (!breedSel.b) breedSel.b = id; else { breedSel.a = breedSel.b; breedSel.b = id; }
    openLab('criar');
  });
  box.querySelectorAll('.slot[data-bs]').forEach(d => d.onclick = () => { breedSel[d.dataset.bs] = null; openLab('criar'); });
  const bf = $('#bFuse'); if (bf) bf.onclick = fuse;
  const bb = $('#bBreed'); if (bb) bb.onclick = breed;
  box.querySelectorAll('[data-hatch]').forEach(b => b.onclick = () => hatch(+b.dataset.hatch));
  box.querySelectorAll('[data-sell]').forEach(b => b.onclick = () => sellCreation(b.dataset.sell, openLab));
  box.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => releaseCreation(b.dataset.rel, openLab));
}

function sellCreation(id, after) {
  const c = S.creations.find(x => x.id == id); if (!c) return;
  S.money += c.price; S.today.earned += c.price; S.creations.splice(S.creations.indexOf(c), 1); SFX.coin();
  toast(`Has vendido a ${c.pet} por ${c.price} 💰.`); refreshLabVisuals(); after && after();
}
function releaseCreation(id, after) {
  const c = S.creations.find(x => x.id == id); if (!c) return;
  S.creations.splice(S.creations.indexOf(c), 1);
  S.st.released++; S.pop = clamp(S.pop + 2, 0, 100);
  SFX.creature(c.sp, 'happy');
  toast(`🌿 Has soltado a ${c.pet} en el valle (+2 ⭐).`, 'good');
  refreshLabVisuals(); checkPopUnlocks(); after && after();
}
function creatureInfo(c) {
  openModal(`<h2>${c.pet}</h2><div class="row"><img class="big" src="${thumb(c, 'c' + c.id)}"><div><h3>${c.name}</h3><p>${c.desc}</p>
    <div class="row"><button id="bSell">Vender por ${c.price} 💰</button><button id="bRel" class="sec">Soltar en libertad (+2 ⭐)</button></div></div></div>`);
  $('#bSell').onclick = () => sellCreation(c.id, () => closeModal(true));
  $('#bRel').onclick = () => releaseCreation(c.id, () => closeModal(true));
}
function rollRare() {
  const boost = 1 + S.up.refrigeracion * .35;
  const ws = VARIANTES.map(v => v.id === 'comun' ? 0 : Math.sqrt(v.w) * (v.m >= 3 ? boost : 1));
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ws.length; i++) { r -= ws[i]; if (r <= 0) return VARIANTES[i].id; }
  return 'dorado';
}
function nextFreeEggSlot() { for (let k = 0; k < maxEggs(); k++) if (!S.eggs.some(e => e.slot === k)) return k; return -1; }
function placeEgg(res) {
  const slot = nextFreeEggSlot();
  if (slot < 0) return false;
  const dur = eggDurationMs();
  S.eggs.push({ slot, end: Date.now() + dur, total: dur, res, color: res.color === 'rainbow' ? 0xffffff : res.color });
  SFX.zap();
  for (const R of labRooms()) {
    burst(new THREE.Vector3(R.c.x - 2.0, 2, R.c.z - 2.7), [0x6aff9a, 0xc07aff, 0xffffff], 35, { e: 1 });
    if (R.incs && R.incs[slot]) later(() => burst(R.incs[slot].pos, [0xffd23a, 0xffffff], 20), 400);
  }
  refreshLabVisuals();
  return true;
}
function fuse() {
  if (!labSel.a || !labSel.b || nextFreeEggSlot() < 0 || S.money < fusionCost()) return;
  S.money -= fusionCost(); S.today.spent += fusionCost();
  const [a, va] = labSel.a.split('|'), [b, vb] = labSel.b.split('|');
  S.samples[labSel.a]--; S.samples[labSel.b]--;
  const mut = Math.random() < (.1 + S.up.estabilizador * .05);
  let res;
  if (a === b) {
    const r = Math.random(); let v;
    if (mut) v = Math.random() < .3 ? 'arcoiris' : 'dorado';
    else if (va === vb) v = r < .6 ? va : rollRare();
    else v = r < .4 ? va : r < .8 ? vb : rollRare();
    res = { kind: 'pura', sp: a, v, color: colorOf(a, v) };
  } else {
    const A = ESPECIES[a].f, B = ESPECIES[b].f;
    const head = B.head !== 'none' ? B.head : A.head, ex = [...new Set([...A.ex, ...B.ex])];
    const ca = colorOf(a, va), cb = colorOf(b, vb);
    const color = mut ? (Math.random() < .3 ? 'rainbow' : new THREE.Color().setHSL(Math.random(), .75, .5).getHex()) : (ca === 'rainbow' || cb === 'rainbow' ? 'rainbow' : mix(ca, cb, rnd(.3, .7)));
    res = { kind: 'hibrida', sp: a, sp2: b, f: { body: A.body, head, ex }, color };
  }
  res.mut = mut;
  placeEgg(res);
  labSel.a = labSel.b = null;
  toast('⚗️ ¡Fusión completada! El huevo está en la incubadora.', 'good');
  openLab();
}
function breed() {
  const ca = S.creations.find(x => x.id === breedSel.a), cb = S.creations.find(x => x.id === breedSel.b);
  if (!ca || !cb || ca.id === cb.id || nextFreeEggSlot() < 0 || S.money < breedCost()) return;
  S.money -= breedCost(); S.today.spent += breedCost();
  const mut = Math.random() < (.12 + S.up.estabilizador * .06);
  const fA = ca.f || ESPECIES[ca.sp].f, fB = cb.f || ESPECIES[cb.sp].f;
  const head = Math.random() < .5 ? (fB.head !== 'none' ? fB.head : fA.head) : (fA.head !== 'none' ? fA.head : fB.head);
  const ex = [...new Set([...fA.ex, ...fB.ex])].slice(0, 5);
  const color = mut ? (Math.random() < .35 ? 'rainbow' : new THREE.Color().setHSL(Math.random(), .8, .55).getHex())
    : (ca.color === 'rainbow' || cb.color === 'rainbow' ? 'rainbow' : mix(ca.color, cb.color, rnd(.25, .75)));
  const res = { kind: 'hibrida', sp: ca.sp, sp2: cb.sp, f: { body: Math.random() < .5 ? fA.body : fB.body, head, ex }, color, mut, bred: true };
  S.st.bred++;
  placeEgg(res);
  breedSel.a = breedSel.b = null;
  toast('💞 ¡Huevo puesto en el criadero! Ha pasado a la incubadora.', 'good');
  openLab('criar');
}

let creaId = Date.now();
function hatch(slot, auto = false) {
  const idx = S.eggs.findIndex(e => e.slot === slot);
  if (idx < 0 || S.eggs[idx].end > Date.now()) return;
  const r = S.eggs.splice(idx, 1)[0].res;
  let c;
  if (r.kind === 'pura') {
    const sp = ESPECIES[r.sp]; S.seen[r.sp] = S.seen[r.sp] || {}; const nuevo = !S.seen[r.sp][r.v]; S.seen[r.sp][r.v] = true;
    c = { id: ++creaId, sp: r.sp, color: r.color, pet: pick(MOTES), name: `${sp.n} ${VAR[r.v].n}`, desc: `Criado en laboratorio.${nuevo ? ' ¡Variante nueva para el Libro!' : ''}`, price: Math.round(80 * VAR[r.v].m) };
  } else {
    const A = ESPECIES[r.sp].n, B = ESPECIES[r.sp2].n;
    const name = A.slice(0, Math.ceil(A.length / 2)) + B.slice(Math.floor(B.length / 2)).toLowerCase();
    c = { id: ++creaId, sp: r.sp, species: [r.sp, r.sp2], f: r.f, color: r.color, pet: pick(MOTES), name, desc: `${r.bred ? 'Cría' : 'Híbrido'} de ${A} y ${B}.${r.mut ? ' ¡Mutación!' : ''}`, price: Math.round(150 * (r.mut ? 3 : 1) * (r.color === 'rainbow' ? 2 : 1)) };
  }
  S.creations.push(c);
  const popG = r.mut ? 4 : 2; S.pop = clamp(S.pop + popG, 0, 100);
  SFX.hatch(); SFX.creature(c.sp, 'happy');
  for (const R of labRooms()) if (R.incs && R.incs[slot]) burst(R.incs[slot].pos, [0xfff2c0, 0xffd23a, 0xffffff], 35);
  refreshLabVisuals(); checkPopUnlocks();
  if (auto) { toast(`🐣 ¡Ha nacido ${c.pet} (${c.name}) en la incubadora ${slot + 1}!`, 'good'); return; }
  openModal(`<h2>🐣 ¡Ha nacido ${c.pet}!</h2><div class="row"><img class="big" src="${thumb(c, 'c' + c.id)}">
    <div><h3>${c.name}</h3><p>${c.desc}</p><p>+${popG} ⭐ de fama.</p>
    <div class="row"><button id="bSellNow">Vender (${c.price} 💰)</button><button id="bRelNow" class="sec">Soltar (+2 ⭐)</button><button id="bKeep" class="sec">Quedármela</button></div></div></div>`);
  $('#bSellNow').onclick = () => sellCreation(c.id, () => closeModal(true));
  $('#bRelNow').onclick = () => releaseCreation(c.id, () => closeModal(true));
  $('#bKeep').onclick = () => closeModal(true);
}

function labLockedLabel() {
  if (S.lab.mode === 'local') return 'Puerta cerrada · el laboratorio está dentro de tu clínica (Planos)';
  if (S.lab.rent && S.lab.debt > 0) return `Precintado · debes ${S.lab.debt} 💰 de alquiler`;
  return 'Cerrado a cal y canto · mira el cartel';
}
function labLockedAction() { if (S.lab.mode === 'local') toast('🔒 En este modo, construye la Sala perturbante en la mesa de planos de la clínica.'); else openLabRealEstate(); }
function labSignLabel() { return S.lab.owned ? 'es tuyo' : S.lab.rent ? (S.lab.debt > 0 ? 'deuda pendiente' : 'alquilado') : 'comprar o alquilar'; }
function openLabRealEstate() {
  const P = LAB_PUEBLO;
  let body;
  if (S.lab.owned) body = `<p>El local es tuyo. Nadie hace preguntas. Mejor así.</p>`;
  else if (S.lab.rent) body = `<p>Lo tienes alquilado: pagas <b>${P.alquiler} 💰</b> al cerrar cada día.${S.lab.debt > 0 ? ` <b class="bad">Debes ${S.lab.debt} 💰</b> y el local está precintado.` : ''}</p>
    <div class="row">${S.lab.debt > 0 ? `<button id="bDebt" ${S.money < S.lab.debt ? 'disabled' : ''}>Pagar la deuda (${S.lab.debt} 💰)</button>` : ''}<button id="bBuy" ${S.money < P.compra ? 'disabled' : ''}>Comprarlo (${P.compra} 💰)</button><button id="bQuit" class="sec">Dejar el alquiler</button></div>`;
  else body = `<p>«Se vende o se alquila local con encanto. Sótano con historia. Abstenerse curiosos.»</p>
    <div class="grid"><div class="item"><div class="ic">🏚️</div><div class="t"><b>Comprar</b><br>Pago único de <b>${P.compra} 💰</b>. Sin cuotas.</div><button id="bBuy" ${S.money < P.compra ? 'disabled' : ''}>${P.compra} 💰</button></div>
    <div class="item"><div class="ic">🗝️</div><div class="t"><b>Alquilar</b><br>Entrada de <b>${P.entrada} 💰</b> y <b>${P.alquiler} 💰</b> al cerrar cada día. Si no pagas, se precinta.</div><button id="bRent" ${S.money < P.entrada ? 'disabled' : ''}>${P.entrada} 💰</button></div></div>`;
  openModal(`<h2>🏚️ Local perturbante</h2>${body}`);
  const on = (id, f) => { const b = $(id); if (b) b.onclick = () => { f(); refreshLabLock(); SFX.coin(); openLabRealEstate(); }; };
  on('#bBuy', () => { S.money -= P.compra; S.today.spent += P.compra; S.lab.owned = true; S.lab.rent = false; S.lab.debt = 0; toast('🗝️ El local perturbante es tuyo.', 'good'); });
  on('#bRent', () => { S.money -= P.entrada; S.today.spent += P.entrada; S.lab.rent = true; toast('🗝️ Local alquilado. Te cobrarán al cerrar cada día.', 'good'); });
  on('#bDebt', () => { S.money -= S.lab.debt; S.today.spent += S.lab.debt; S.lab.debt = 0; toast('Deuda pagada. Han quitado el precinto.', 'good'); });
  on('#bQuit', () => { S.lab.rent = false; S.lab.debt = 0; toast('Has dejado el alquiler.'); });
}

/* ---------------- ENTIDADES 3D DE PERSONAL Y HOSPITALIZACIÓN ---------------- */
function rebuildStaff3D() {
  staffActors.forEach(a => scene.remove(a.mesh));
  staffActors.length = 0;
  for (const s of S.staff) {
    const R = ROOMS[s.roomSlot];
    if (!R || !R.staffPos) continue;
    const m = makePerson({ skin: s.skin, hair: s.hair, hairStyle: s.hairStyle, coat: ROLES[s.role].coat });
    m.position.copy(R.staffPos);
    m.rotation.y = R.staffRy || 0;
    scene.add(m);
    staffActors.push({ data: s, mesh: m, room: R });
  }
}
function refreshHospMeshes() {
  hospMeshes.forEach(m => scene.remove(m));
  hospMeshes.length = 0;
  for (const h of S.hosp) {
    const R = ROOMS[h.roomSlot];
    if (!R || !R.cages || !R.cages[h.cageIdx]) continue;
    const m = makePetMesh(h.pet); m.scale.setScalar(.34);
    m.position.copy(R.cages[h.cageIdx].pos);
    m.userData.sick = !h.done;
    scene.add(m);
    hospMeshes.push(m);
  }
}
function afterClinicBuilt() {
  rebuildStaff3D();
  refreshHospMeshes();
  refreshLabVisuals();
}
function updStaffWork(dt) {
  const spd = staffSpeedMul();
  // Veterinarios automáticos en consulta
  for (const s of S.staff.filter(x => x.role === 'vet')) {
    const R = ROOMS[s.roomSlot]; if (!R || R.type !== 'consulta') continue;
    if (!R.patient) {
      const p = patients.find(x => x.state === 'sit' && !MALES[x.pet.mal].cir);
      if (p) attend(p, true);
    } else if (R.patient.state === 'treat' && R.patient.autoStaff) {
      R.patient.autoT -= dt;
      if (R.patient.autoT <= 0) {
        const p = R.patient; R.patient = null;
        cure(p, R, false, true);
      }
    }
  }
  // Cirujano automático en quirófano
  for (const s of S.staff.filter(x => x.role === 'cirujano')) {
    const R = ROOMS[s.roomSlot]; if (!R || R.type !== 'quirofano') continue;
    if (!R.patient) {
      const p = patients.find(x => x.state === 'sit' && !!MALES[x.pet.mal].cir);
      if (p) attend(p, true);
    } else if (R.patient.state === 'treat' && R.patient.autoStaff) {
      R.patient.autoT -= dt;
      if (R.patient.autoT <= 0) {
        const p = R.patient; R.patient = null;
        if (Math.random() < Math.min(.95, .82 + S.up.instrumental * .05 + S.up.formacion * .04)) {
          cure(p, R, true, true);
        } else {
          toast(`🔪 Tu cirujano/a tuvo un susto operando a ${p.pet.name}, pero salió adelante.`, 'bad');
          p.pet.hp = 40;
          cure(p, R, true, true);
        }
      }
    }
  }
  // Científico loco: eclosión automática
  if (hasRole('cientifico')) {
    const ready = S.eggs.find(e => e.end <= Date.now());
    if (ready) hatch(ready.slot, true);
  }
  // Animación de personal
  staffActors.forEach(a => animPerson(a.mesh, T, false, dt));
}

/* ---------------- PAUSA, MENÚ, AJUSTES, ADMIN ---------------- */
function showPause() {
  if (mode !== 'play') return;
  ui = 'pause'; pauseAt = performance.now(); $('#pause').classList.remove('hidden'); updCursorUI();
}
function resumeGame() { $('#pause').classList.add('hidden'); ui = null; updCursorUI(); lock(); }
$('#pResume').onclick = resumeGame;
$('#pSettings').onclick = () => openSettings('pause');
$('#pAdmin').onclick = () => openAdmin('pause');
$('#pHelp').onclick = () => openHelp('pause');
$('#pExit').onclick = () => { save(); $('#pause').classList.add('hidden'); toMenu(); };

function showMenu() {
  mode = 'menu'; ui = null;
  $('#menu').classList.remove('hidden'); $('#hud').classList.add('hidden'); $('#queue').classList.add('hidden');
  $('#mContinue').classList.toggle('hidden', !hasSave());
  if (hasSave()) { try { const d = JSON.parse(localStorage.getItem(SAVE_KEY)); $('#mContinue').textContent = `▶ Continuar · Día ${d.day} · ${Math.floor(d.money)} 💰`; } catch (e) {} }
  updCursorUI();
}
function toMenu() { clearPatients(); showMenu(); }
function clearPatients() {
  clearTimers();
  [...patients].forEach(despawn);
  activePatient = null; activeRoom = null; transfers.length = 0;
  ghosts.forEach(g => scene.remove(g.g)); ghosts.length = 0;
  staffActors.forEach(a => scene.remove(a.mesh)); staffActors.length = 0;
  hospMeshes.forEach(m => scene.remove(m)); hospMeshes.length = 0;
}
function startGame(fresh) {
  clearPatients();
  if (fresh || !loadSave()) { S = DEF(); S.today.popStart = S.pop; generateAppointments(); generateCandidates(); }
  else {
    if (!S.appts.length && S.hour < HORA_CIERRA) generateAppointments();
    if (!S.candidates.length) generateCandidates();
  }
  mode = 'play'; ui = null;
  $('#menu').classList.add('hidden'); $('#hud').classList.remove('hidden'); $('#queue').classList.remove('hidden');
  rebuildBuildings();
  const ec = slotCenter(GRID.entrance);
  teleport(ec.x, ec.z + 1.5, 0);
  updCursorUI(); lock();
  if (fresh) later(() => toast('👋 ¡Bienvenido a tu clínica! Muévete con <kbd>WASD</kbd>, mira con el ratón e interactúa con <kbd>E</kbd>. Abres a las 9:00.'), 400);
}
$('#mContinue').onclick = () => startGame(false);
$('#mNew').onclick = () => {
  if (hasSave()) {
    openModal(`<h2>¿Empezar de cero?</h2><p>Se borrará la partida guardada.</p><div class="row"><button id="bOk">Sí, nueva partida</button><button id="bNo" class="sec">Cancelar</button></div>`);
    $('#bOk').onclick = () => { localStorage.removeItem(SAVE_KEY); $('#modal').classList.add('hidden'); ui = null; startGame(true); };
    $('#bNo').onclick = () => closeModal(false);
  } else startGame(true);
};
$('#mSettings').onclick = () => openSettings('menu');
$('#mHelp').onclick = () => openHelp('menu');

function openHelp(back) {
  openModal(`<h2>🎮 Controles</h2><table class="keys">
    <tr><td><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></td><td>Moverte</td></tr>
    <tr><td><kbd>Shift</kbd></td><td>Correr</td></tr>
    <tr><td>Ratón</td><td>Mirar</td></tr>
    <tr><td><kbd>E</kbd> o clic</td><td>Interactuar (clientes, camillas, planos, tablones, incubadoras, jaulas...)</td></tr>
    <tr><td><kbd>Esc</kbd></td><td>Pausa / cerrar ventanas</td></tr>
    <tr><td><kbd>F2</kbd> o <kbd>º</kbd></td><td>Menú de admin (temporal)</td></tr></table>
    <h3>Cómo se juega</h3>
    <p>Cada día abres a las 9:00 y cierras a las 20:00. En la recepción tienes la <b>Agenda de citas</b>, el tablón de <b>Mejoras</b> (tardan 1 día), la mesa de <b>Planos</b> (para construir nuevas salas) y el tablón de <b>Personal</b>.</p>
    <p>Construye quirófano, hospitalización, almacén, sala de personal o la Sala perturbante (también disponible como local en el pueblo según ajustes) para criar, incubar y soltar o vender criaturas.</p>`, { back: back === 'pause' ? 'pause' : null });
}

function openSettings(back) {
  const sel = (id, opts, v) => `<select id="${id}">${opts.map(([k, n]) => `<option value="${k}" ${String(v) === String(k) ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  openModal(`<h2>⚙️ Ajustes</h2><div class="set">
    <h3>Control</h3>
    <label>Sensibilidad del ratón <span><input type="range" id="sSens" min=".2" max="3" step=".1" value="${CFG.sens}"><output>${CFG.sens}</output></span></label>
    <label>Invertir eje vertical <input type="checkbox" id="sInv" ${CFG.invY ? 'checked' : ''}></label>
    <label>Movimiento de cabeza al andar <input type="checkbox" id="sBob" ${CFG.bob ? 'checked' : ''}></label>
    <h3>Gráficos</h3>
    <label>Campo de visión <span><input type="range" id="sFov" min="55" max="100" step="1" value="${CFG.fov}"><output>${CFG.fov}°</output></span></label>
    <label>Estilo de píxel ${sel('sPix', [[1, 'Nítido (sin píxel)'], [2, 'Píxel fino'], [3, 'Píxel'], [4, 'Retro grueso']], CFG.pix)}</label>
    <label>Sombras <input type="checkbox" id="sSh" ${CFG.shadows ? 'checked' : ''}></label>
    <h3>Interfaz y sonido</h3>
    <label>Tamaño del texto <span><input type="range" id="sUi" min=".85" max="1.4" step=".05" value="${CFG.ui}"><output>${Math.round(CFG.ui * 100)}%</output></span></label>
    <label>Volumen general <span><input type="range" id="sVol" min="0" max="1" step=".05" value="${CFG.vol}"><output>${Math.round(CFG.vol * 100)}%</output></span></label>
    <label>Música ambiente <span><input type="range" id="sMus" min="0" max="1" step=".05" value="${CFG.musicVol}"><output>${Math.round(CFG.musicVol * 100)}%</output></span></label>
    <h3>Partida</h3>
    <label>Duración del día ${sel('sDay', [['corta', 'Corta (~3 min)'], ['normal', 'Normal (~6 min)'], ['larga', 'Larga (~11 min)']], CFG.dayLen)}</label>
    <label>Sala perturbante ${sel('sLab', [['local', 'Dentro de la clínica (planos)'], ['pueblo', 'Local en el pueblo (compra o alquiler)']], S.lab.mode)}</label>
    <div class="row"><button id="sReset" class="sec">Restaurar ajustes</button></div></div>`, { back: back === 'pause' ? 'pause' : null });
  const bind = (id, key, conv, fmt) => { const el = $('#' + id); el.oninput = el.onchange = () => { CFG[key] = conv(el.type === 'checkbox' ? el.checked : el.value); const o = el.nextElementSibling; if (o && o.tagName === 'OUTPUT') o.textContent = fmt ? fmt(CFG[key]) : CFG[key]; applyCfg(); saveCfg(); }; };
  bind('sSens', 'sens', Number); bind('sInv', 'invY', Boolean); bind('sBob', 'bob', Boolean);
  bind('sFov', 'fov', Number, v => v + '°'); bind('sPix', 'pix', Number); bind('sSh', 'shadows', Boolean);
  bind('sUi', 'ui', Number, v => Math.round(v * 100) + '%');
  bind('sVol', 'vol', Number, v => Math.round(v * 100) + '%');
  bind('sMus', 'musicVol', Number, v => Math.round(v * 100) + '%');
  bind('sDay', 'dayLen', String);
  $('#sLab').onchange = () => setLabMode($('#sLab').value);
  $('#sReset').onclick = () => { CFG = Object.assign({}, CFG_DEF); saveCfg(); applyCfg(); openSettings(back); };
}
function setLabMode(m) {
  S.lab.mode = m; labSel.a = labSel.b = null;
  rebuildBuildings(); save();
  toast(m === 'local' ? '🧬 Sala perturbante: ampliable desde la mesa de planos.' : '🏚️ Sala perturbante: local morado de la calle.');
}
function rebuildBuildings() { buildClinic(); buildLab(); renderQueue(); }

function openAdmin(back) {
  const upRows = MEJORAS.map(m => `<div class="arow"><span>${m.i} ${m.n}</span><span><button class="sm" data-dn="${m.id}">−</button> <b>${S.up[m.id] || 0}/${m.c.length}</b> <button class="sm" data-upx="${m.id}">+</button></span></div>`).join('');
  openModal(`<h2>🛠️ Admin (temporal)</h2><div class="admin">
    <div><h3>Economía</h3>
      <div class="arow"><span>Dinero</span><span><input type="number" id="aMoney" value="${Math.floor(S.money)}" style="width:100px"> <button class="sm" id="aMoneySet">Fijar</button> <button class="sm" id="aMoney1k">+1000</button></span></div>
      <div class="arow"><span>Fama</span><span><input type="range" id="aPop" min="0" max="100" value="${Math.floor(S.pop)}"> <b id="aPopV">${Math.floor(S.pop)}</b></span></div>
      <div class="arow"><span>Remedios</span><button class="sm" id="aStock">+10 de todo</button></div>
      <h3>Tiempo</h3>
      <div class="arow"><span>Día</span><span><input type="number" id="aDay" value="${S.day}" style="width:70px"> <button class="sm" id="aDaySet">Fijar</button></span></div>
      <div class="arow"><span>Hora</span><span><input type="range" id="aHour" min="8" max="23.4" step=".1" value="${S.hour}"> <b id="aHourV">${hourStr(S.hour)}</b></span></div>
      <div class="arow"><span>Congelar reloj</span><input type="checkbox" id="aFreeze" ${S.admin.freeze ? 'checked' : ''}></div>
      <div class="arow"><span>Velocidad del reloj</span><select id="aSpeed">${[1, 3, 10, 30].map(v => `<option ${S.admin.speed == v ? 'selected' : ''} value="${v}">×${v}</option>`).join('')}</select></div>
      <div class="arow"><span>Fin de día</span><button class="sm" id="aEnd">Terminar día ya</button></div>
      <h3>Pacientes y salas</h3>
      <div class="arow"><span>Sin límite diario</span><input type="checkbox" id="aNoLim" ${S.admin.noLimit ? 'checked' : ''}></div>
      <div class="arow"><span>Paciente</span><span><button class="sm" id="aSpawn">Traer uno</button> <button class="sm" id="aClear">Vaciar sala</button></span></div>
      <div class="arow"><span>Camilla</span><span><button class="sm" id="aCure">Curar</button> <button class="sm" id="aKill">Matar</button></span></div>
      <div class="arow"><span>Salas</span><button class="sm" id="aAllRooms">Construir clínica completa</button></div>
    </div><div>
      <h3>Mejoras</h3>${upRows}
      <div class="arow"><span>Todas</span><span><button class="sm" id="aUpAll">Al máximo</button> <button class="sm" id="aUpNone">A cero</button></span></div>
      <h3>Sala perturbante</h3>
      <div class="arow"><span>Ubicación</span><select id="aLabMode"><option value="local" ${S.lab.mode === 'local' ? 'selected' : ''}>En la clínica</option><option value="pueblo" ${S.lab.mode === 'pueblo' ? 'selected' : ''}>En el pueblo</option></select></div>
      <div class="arow"><span>Local del pueblo</span><span><label><input type="checkbox" id="aOwned" ${S.lab.owned ? 'checked' : ''}> comprado</label> <label><input type="checkbox" id="aRent" ${S.lab.rent ? 'checked' : ''}> alquilado</label></span></div>
      <div class="arow"><span>Deuda</span><span><input type="number" id="aDebt" value="${S.lab.debt}" style="width:80px"> <button class="sm" id="aDebtSet">Fijar</button></span></div>
      <div class="arow"><span>ADN y huevos</span><span><button class="sm" id="aSamples">+muestras</button> <button class="sm" id="aEgg">Huevos listos</button></span></div>
      <h3>Libro</h3>
      <div class="arow"><span>Bestiario y dolencias</span><span><button class="sm" id="aBookAll">Completar</button> <button class="sm" id="aBookNone">Vaciar</button></span></div>
      <h3>Ir a</h3>
      <div class="arow tp"><button class="sm" data-tp="clinic">Clínica</button> <button class="sm" data-tp="lab">Local pueblo</button> <button class="sm" data-tp="plaza">Plaza</button> <button class="sm" data-tp="mirador">Mirador</button></div>
      <h3>Partida</h3>
      <div class="arow"><span>Borrar todo</span><button class="sm danger" id="aWipe">Reiniciar partida</button></div>
    </div></div>`, { back: back === 'pause' ? 'pause' : 'admin', cls: 'panel wide' });
  const re = () => { updHud(); openAdmin(back); };
  const on = (id, f, ev = 'onclick') => { const e = $('#' + id); if (e) e[ev] = () => { f(e); }; };
  on('aMoneySet', () => { S.money = +$('#aMoney').value || 0; re(); });
  on('aMoney1k', () => { S.money += 1000; re(); });
  on('aPop', e => { S.pop = +e.value; $('#aPopV').textContent = S.pop; checkPopUnlocks(); updHud(); }, 'oninput');
  on('aStock', () => { Object.keys(REMEDIOS).forEach(k => S.stock[k] = (S.stock[k] || 0) + 10); toast('+10 de cada remedio'); });
  on('aDaySet', () => { S.day = Math.max(1, +$('#aDay').value || 1); re(); });
  on('aHour', e => { S.hour = +e.value; if (S.hour < HORA_CIERRA) S.today.closedMsg = false; S.nextArr = Math.min(S.nextArr, S.hour); $('#aHourV').textContent = hourStr(S.hour); updHud(); }, 'oninput');
  on('aFreeze', e => { S.admin.freeze = e.checked; }, 'onchange');
  on('aSpeed', e => { S.admin.speed = +e.value; }, 'onchange');
  on('aEnd', () => { if (activePatient) { toast('Termina antes con la camilla.'); return; } endDay(false); });
  on('aNoLim', e => { S.admin.noLimit = e.checked; updHud(); }, 'onchange');
  on('aSpawn', () => { spawnPatient(true, null); toast('Paciente en camino.'); });
  on('aClear', () => { patients.filter(p => p !== activePatient).forEach(despawn); });
  on('aCure', () => { const p = activePatient || patients.find(x => x.state === 'treat'); if (p) { closeModal(true); cure(p, p.targetRoom); } else toast('No hay nadie en camilla.'); });
  on('aKill', () => { const p = activePatient || patients.find(x => x.state === 'treat'); if (p) { closeModal(true); die(p, p.targetRoom); } else toast('No hay nadie en camilla.'); });
  on('aAllRooms', () => { S.rooms = { 0: 'espera', 1: 'espera', 2: 'almacen', 3: 'descanso', 4: 'consulta', 5: 'consulta', 6: 'quirofano', 7: 'hosp', 9: 'lab' }; S.obras = []; rebuildBuildings(); re(); });
  $('#mbox').querySelectorAll('[data-dn]').forEach(b => b.onclick = () => { const id = b.dataset.dn; S.up[id] = Math.max(0, (S.up[id] || 0) - 1); rebuildBuildings(); re(); });
  $('#mbox').querySelectorAll('[data-upx]').forEach(b => b.onclick = () => { const id = b.dataset.upx, m = MEJORAS.find(x => x.id === id); S.up[id] = Math.min(m.c.length, (S.up[id] || 0) + 1); rebuildBuildings(); re(); });
  on('aUpAll', () => { MEJORAS.forEach(m => S.up[m.id] = m.c.length); rebuildBuildings(); re(); });
  on('aUpNone', () => { MEJORAS.forEach(m => S.up[m.id] = 0); rebuildBuildings(); re(); });
  on('aLabMode', e => { setLabMode(e.value); re(); }, 'onchange');
  on('aOwned', e => { S.lab.owned = e.checked; refreshLabLock(); }, 'onchange');
  on('aRent', e => { S.lab.rent = e.checked; refreshLabLock(); }, 'onchange');
  on('aDebtSet', () => { S.lab.debt = Math.max(0, +$('#aDebt').value || 0); refreshLabLock(); re(); });
  on('aSamples', () => { SP_IDS.forEach(s => ['comun', pick(VARIANTES).id].forEach(v => { const k = s + '|' + v; S.samples[k] = (S.samples[k] || 0) + 2; })); toast('🧬 Muestras añadidas'); });
  on('aEgg', () => { if (S.eggs.length) { S.eggs.forEach(e => e.end = Date.now()); toast('Huevos listos.'); } else toast('No hay huevos incubando.'); });
  on('aBookAll', () => { SP_IDS.forEach(s => { S.seen[s] = {}; VARIANTES.forEach(v => S.seen[s][v.id] = true); }); Object.keys(MALES).forEach(k => S.known[k] = true); toast('📖 Libro completo'); });
  on('aBookNone', () => { S.seen = {}; S.known = {}; toast('📖 Libro vaciado'); });
  $('#mbox').querySelectorAll('[data-tp]').forEach(b => b.onclick = () => {
    const t = b.dataset.tp, ec = slotCenter(GRID.entrance);
    if (t === 'clinic') teleport(ec.x, ec.z + 1.5, 0);
    if (t === 'lab') teleport(LABP.cx, LABP.fz + 4, 0);
    if (t === 'plaza') teleport(-3, 9, Math.PI);
    if (t === 'mirador') teleport(0, 30, Math.PI);
    modalBack = null; closeModal(true);
  });
  on('aWipe', () => { if (confirm('¿Seguro? Se borra la partida.')) { localStorage.removeItem(SAVE_KEY); clearPatients(); S = DEF(); S.today.popStart = S.pop; generateAppointments(); generateCandidates(); rebuildBuildings(); modalBack = null; closeModal(true); } });
}

/* ---------------- BUCLE ---------------- */
let last = performance.now(), qTick = 0, menuT = 0;
const DEBUG = new URLSearchParams(location.search).has('sim');
function step(dt) {
  T += dt; updRainbow(T);
  updMusic(dt, currentEnv(), mode === 'play' ? S.hour : 11);
  if (mode === 'play') {
    movePlayer(dt);
    updDay(dt);
    const frozen = ui === 'modal' || ui === 'pause';
    if (!frozen) {
      updTransfers(dt);
      updStaffWork(dt);
    }
    for (const p of [...patients]) {
      const moving = frozen ? false : stepWalk(p, dt);
      animPerson(p.owner, T, moving, dt);
      animCreature(p.mesh, T);
      const u = p.mesh.userData;
      if (u.flip) { u.flip -= dt * 1.6; u.parts.root.rotation.x = (1 - Math.max(0, u.flip)) * Math.PI * 2; u.parts.root.position.y += Math.sin(Math.max(0, u.flip) * Math.PI) * .6; if (u.flip <= 0) { u.flip = 0; u.parts.root.rotation.x = 0; } }
      if (frozen) continue;
      if (p.state === 'sit') {
        p.patience -= dt;
        if (p.patience <= 0) {
          S.pop = clamp(S.pop - 3, 0, 100); S.today.left++;
          if (p.appt) p.appt.state = 'perdida';
          logHist(p, 'Se fue', 0); SFX.angry();
          toast(`😤 ${p.ownerName} se ha ido harto de esperar con ${p.pet.name}. −3 ⭐`, 'bad');
          leave(p, '¡Me voy!');
        }
      }
      if (p.state === 'treat' && !p.autoStaff) {
        const slow = Math.max(.35, 1 - S.up.camilla * .25);
        p.pet.hp -= dt * .7 * MALES[p.pet.mal].sev * slow;
        if (p.pet.hp <= 0) { if (ui === 'treat') closeTreat(false); die(p, p.targetRoom); }
      }
    }
    qTick += dt;
    if (qTick > .25) {
      qTick = 0; updHud();
      patients.forEach(p => {
        const b = document.querySelector(`[data-pat="${p.id}"]`);
        if (b) { const r = p.patience / p.maxPat; b.style.width = r * 100 + '%'; b.style.background = r > .5 ? '#6bd36b' : r > .25 ? '#e9c23b' : '#e2463b'; }
      });
      if (ui === 'modal' && labOpen) {
        for (const e of S.eggs) {
          const el = document.querySelector(`[data-egg-t="${e.slot}"]`);
          if (el) {
            const left = Math.max(0, e.end - Date.now());
            el.textContent = left > 0 ? Math.ceil(left / 1000) + ' s' : '¡listo!';
            if (left <= 0 && !el.parentElement.querySelector('[data-hatch]')) openLab();
          }
        }
      }
    }
    if (ui !== 'modal') labOpen = false;
    const actors = [{ x: player.x, z: player.z }, ...patients.map(p => p.owner.position)];
    updDoors(dt, actors);
  } else {
    menuT += dt * .04;
    camera.position.set(Math.sin(menuT) * 46, 16 + Math.sin(menuT * 2) * 3, 14 + Math.cos(menuT) * 36);
    camera.lookAt(0, 3, -8);
  }
  updFocus();
  updParts(dt); updFloats(dt); updTown(dt, T);
  hospMeshes.forEach(m => animCreature(m, T));
  for (let i = ghosts.length - 1; i >= 0; i--) { const g = ghosts[i]; g.t += dt; g.g.position.y += dt * .8; g.g.position.x += Math.sin(g.t * 4) * dt * .5; if (g.t > 3) { scene.remove(g.g); ghosts.splice(i, 1); } }
  for (const f of fx) {
    if (f.t === 'ring') { f.o.rotation.z += dt * 1.5; f.o.position.y = f.y + Math.sin(T * 2) * .08; }
    else if (f.t === 'altar') f.o.intensity = .4 + S.up.altar * .2 + Math.sin(T * 3) * .15;
    else if (f.t === 'flicker') f.o.intensity = .6 + Math.sin(T * 2.5) * .25 + (Math.random() < .02 ? .6 : 0);
  }
  for (const R of labRooms()) {
    if (R.tubes) R.tubes.forEach(t => { t.liq.scale.y = lerp(t.liq.scale.y, t.target, dt * 3); t.liq.position.y = .2 + t.liq.scale.y * .5; });
    if (R.incs) R.incs.forEach((inc, k) => {
      const e = S.eggs.find(x => x.slot === k);
      if (e && inc.egg) {
        const left = e.end - Date.now();
        inc.egg.rotation.z = Math.sin(T * (left < 5000 ? 20 : 3)) * (left < 5000 ? .15 : .04);
        if (left <= 0 && Math.random() < .08) burst(inc.pos, [0xffd23a], 2);
      }
    });
    if (R.peds) R.peds.forEach(p => { if (p.mesh) { p.mesh.rotation.y += dt * .6; animCreature(p.mesh, T); } });
  }
  const hour = mode === 'play' ? S.hour : 11;
  const day = updSky(hour, camera.position, dt);
  const night = 1 - day;
  winMat.emissiveIntensity = night * .9; lampMat.emissiveIntensity = .2 + night * 1.4;
}
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  step(dt);
  renderer.render(scene, camera);
}

/* ---------------- INICIO ---------------- */
function init() {
  applyCfg();
  buildTerrain(); buildSky(); buildTown();
  S = DEF(); if (hasSave()) loadSave();
  buildClinic(); buildLab();
  showMenu();
  requestAnimationFrame(loop);
  debugHooks();
}
function debugHooks() {
  const q = new URLSearchParams(location.search); if (!q.has('sim')) return;
  if (q.has('nuevo')) localStorage.removeItem(SAVE_KEY);
  startGame(!hasSave());
  if (q.has('hora')) S.hour = +q.get('hora');
  if (q.has('lab')) setLabMode(q.get('lab'));
  if (q.has('max')) {
    S.rooms = { 0: 'espera', 1: 'espera', 2: 'almacen', 3: 'descanso', 4: 'consulta', 5: 'consulta', 6: 'quirofano', 7: 'hosp', 9: 'lab' };
    MEJORAS.forEach(m => S.up[m.id] = m.c.length);
    S.lab.owned = true; S.money = 5000; S.pop = 60; rebuildBuildings();
  }
  if (q.has('noLim')) S.admin.noLimit = true;
  const n = +q.get('sim'); for (let i = 0; i < n; i++) step(1 / 20);
  if (q.has('atiende')) { const p = patients.find(x => x.state === 'sit'); if (p) { attend(p); for (let i = 0; i < 160; i++) step(1 / 20); } }
  if (q.has('look')) { const [x, z, yaw, pitch] = q.get('look').split(',').map(Number); teleport(x, z, yaw); player.pitch = pitch || 0; step(1 / 60); }
  if (q.has('walk')) { keys.KeyW = true; for (let i = 0; i < +q.get('walk'); i++) step(1 / 20); keys.KeyW = false; document.title = 'POS ' + player.x.toFixed(2) + ',' + player.z.toFixed(2); toast('Posición: ' + player.x.toFixed(2) + ', ' + player.z.toFixed(2)); }
  if (q.has('trata') && activePatient) openTreat();
  if (q.has('libro')) openBook();
  if (q.has('admin')) openAdmin();
  if (q.has('ajustes')) openSettings();
  if (q.has('mejoras')) openUpgrades();
  if (q.has('planos')) openPlanos();
  if (q.has('agenda')) openAgenda();
  if (q.has('personal')) openStaff();
  if (q.has('fusion')) { S.samples = { 'dragon|comun': 2, 'kraken|dorado': 1 }; labSel.a = 'dragon|comun'; labSel.b = 'kraken|dorado'; fuse(); S.eggs[0].end = Date.now(); hatch(0); closeModal(true); for (let i = 0; i < 10; i++) step(1 / 20); }
  if (q.has('menu')) toMenu();
  for (let i = 0; i < 3; i++) step(1 / 60);
}
// arranca cuando estén TODOS los scripts (lore*.js) cargados: con las fuentes en caché, la promesa se resolvía antes y se perdían los enganches (Nueva partida no arrancaba tras recargar)
const domReady = document.readyState === 'loading' ? new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true })) : Promise.resolve();
domReady.then(() => document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('700 40px "Pixelify Sans"'), document.fonts.load('700 20px Nunito')]), new Promise(r => setTimeout(r, 2500))]) : null).then(init, init);
