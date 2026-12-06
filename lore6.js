/* =========================================================
   lore6.js · fase C1: MODO CONSTRUCCIÓN (salas)
   Vista desde arriba de la clínica sin tejado, como en Tavern Master.
   Herramientas: construir (sala fantasma verde/roja), mover y derribar.
   Se entra desde la carpintería o desde los carteles de solar (openPlanos).
   ========================================================= */
const BM = {
  tool: 'build', type: null, hover: -1, moveFrom: -1, confirm: -1,
  mouse: { x: 0, y: 0, inside: false },
  cam: { x: 0, z: -19, dist: 27, yaw: 0, yawT: 0 },
  ghost: null, marks: null, held: null, fg: null, hoverF: null, fState: null,
};
const BM_REFUND = .4, BM_MOVE = .25, BM_CANCEL = .5;
const bmRay = new THREE.Raycaster(), bmPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), bmHit = new THREE.Vector3();
const bmCenter = () => ({ x: GRID.x0 + GRID.cols * GRID.size / 2, z: GRID.zf - GRID.rows * GRID.size / 2 });

/* ---------- reglas ---------- */
const bmNeighbors = i => { const { c, r } = slotRC(i); return [slotIdx(c + 1, r), slotIdx(c - 1, r), slotIdx(c, r + 1), slotIdx(c, r - 1)].filter(j => j >= 0); };
// ¿todas las salas de este conjunto llegan andando a la entrada?
function bmConnected(set) {
  if (!set.has(GRID.entrance)) return false;
  const seen = new Set([GRID.entrance]), q = [GRID.entrance];
  while (q.length) { const i = q.shift(); for (const j of bmNeighbors(i)) if (set.has(j) && !seen.has(j)) { seen.add(j); q.push(j); } }
  return seen.size === set.size;
}
const bmRoomSet = () => new Set(Object.keys(S.rooms).map(Number));
function bmCanBuild(i, type) {
  if (i < 0) return 'Fuera de la parcela';
  if (S.rooms[i] || obraAt(i)) return 'Este solar ya está ocupado';
  if (!isSlotAdjacent(i)) return 'Tiene que tocar otra sala';
  const s = SALAS[type];
  const taken = Object.values(S.rooms).includes(type) || S.obras.some(o => o.kind === 'room' && o.type === type);
  if (s.unique && taken) return 'Solo puede haber una';
  if (S.pop < s.fama) return `Necesitas ${s.fama} ⭐ de fama`;
  if (S.money < s.c) return `Te faltan ${Math.ceil(s.c - S.money)} 💰`;
  return '';
}
// lo que impide tocar una sala ya hecha (mover o derribar)
function bmBlocked(i) {
  const t = S.rooms[i];
  if (i === GRID.entrance) return 'La entrada no se toca';
  if (t === 'lab') return 'El laboratorio va en el sótano';
  const inRoom = p => p.roomSlot === i || (p.targetRoom && p.targetRoom.slot === i) || (p.seat != null && SEATS[p.seat] && SEATS[p.seat].room === i);
  if (patients.some(inRoom)) return 'Hay clientes dentro';
  if (t === 'espera' && patients.some(p => p.seat != null)) return 'Espera a que no haya nadie sentado';
  return '';
}
function bmMoveCost(i) { return Math.round(SALAS[S.rooms[i]].c * BM_MOVE); }
function bmCanMove(from, to) {
  if (to < 0) return 'Fuera de la parcela';
  if (to === from) return 'Elige otro solar';
  if (S.rooms[to] || obraAt(to)) return 'Este solar ya está ocupado';
  const set = bmRoomSet(); set.delete(from); set.add(to);
  if (!bmConnected(set)) return 'Tiene que quedar unida a la clínica';
  if (S.money < bmMoveCost(from)) return `Te faltan ${Math.ceil(bmMoveCost(from) - S.money)} 💰`;
  return '';
}
function bmCanDemolish(i) {
  if (i < 0) return 'Fuera de la parcela';
  if (obraAt(i)) return '';
  if (!S.rooms[i]) return 'Aquí no hay nada';
  const b = bmBlocked(i); if (b) return b;
  if (S.hosp.some(h => h.roomSlot === i)) return 'Hay criaturas ingresadas';
  const set = bmRoomSet(); set.delete(i);
  if (!bmConnected(set)) return 'Dejaría salas aisladas';
  if (S.rooms[i] === 'descanso' && S.staff.length > maxStaffSlots() - 2) return 'Te quedarías sin plazas de personal';
  return '';
}

/* ---------- acciones ---------- */
function bmBuild(i, type) {
  const s = SALAS[type];
  S.money -= s.c; S.today.spent += s.c;
  S.obras.push({ kind: 'room', slot: i, type, day: S.day + s.dias });
  SFX.hatch(); toast(`🚧 Obra iniciada: <b>${s.n}</b>. Lista el día ${S.day + s.dias}.`, 'good');
  burst(slotCenter(i).setY(1), [0xffd23a, 0xc8a070], 24);
  rebuildBuildings(); bmRefresh();
}
function bmMove(from, to) {
  const t = S.rooms[from], cost = bmMoveCost(from);
  S.money -= cost; S.today.spent += cost;
  S.rooms[to] = t; delete S.rooms[from];
  S.decor = S.decor || {}; S.layout = S.layout || {};
  if (S.decor[from]) { S.decor[to] = S.decor[from]; delete S.decor[from]; }
  if (S.layout[from]) { S.layout[to] = S.layout[from]; delete S.layout[from]; }
  S.staff.forEach(s => { if (s.roomSlot === from) s.roomSlot = to; });
  S.hosp.forEach(h => { if (h.roomSlot === from) h.roomSlot = to; });
  SFX.hatch(); toast(`↔️ ${SALAS[t].n} trasladada (${cost} 💰).`, 'good');
  burst(slotCenter(to).setY(1), [0x7ae0ff, 0xffffff], 24);
  rebuildBuildings(); bmRefresh();
}
function bmDemolish(i) {
  const o = obraAt(i);
  if (o) {
    const back = Math.round(SALAS[o.type].c * BM_CANCEL);
    S.obras.splice(S.obras.indexOf(o), 1); S.money += back;
    toast(`🧾 Obra cancelada: te devuelven ${back} 💰.`);
  } else {
    const furn = ((S.decor || {})[i] || []).reduce((a, e) => a + Math.round(((MUEBLES[e.id] || {}).c || 0) * BM_SELL), 0);
    const t = S.rooms[i], back = Math.round(SALAS[t].c * BM_REFUND) + furn;
    delete S.rooms[i]; S.money += back;
    if (S.decor) delete S.decor[i]; if (S.layout) delete S.layout[i];
    S.staff.forEach(s => {
      if (s.roomSlot !== i) return;
      const other = Object.keys(S.rooms).map(Number).find(j => S.rooms[j] === ROLES[s.role].room);
      s.roomSlot = other != null ? other : GRID.entrance;
    });
    toast(`🧨 ${SALAS[t].n} derribada: recuperas ${back} 💰.`);
  }
  beep(90, .25, 'sawtooth', .05);
  burst(slotCenter(i).setY(.6), [0x9a8a7a, 0x6a5a4a], 30);
  rebuildBuildings(); bmRefresh();
}

/* ---------- el edificio guarda quién está en cada sala al reconstruirse ---------- */
const _buildClinic6 = buildClinic;
buildClinic = function () {
  const busy = {};
  for (const k in ROOMS) if (ROOMS[k] && ROOMS[k].patient) busy[k] = { p: ROOMS[k].patient, t: ROOMS[k].type };
  _buildClinic6();
  for (const k in busy) { const R = ROOMS[k]; if (R && R.type === busy[k].t) R.patient = busy[k].p; }
  patients.forEach(p => { if (p.targetRoom && p.targetRoom.slot != null && ROOMS[p.targetRoom.slot]) p.targetRoom = ROOMS[p.targetRoom.slot]; });
};

/* ---------- entrar y salir ---------- */
openPlanos = function (slot) { enterBuild(slot); };
function enterBuild(slot) {
  if (mode !== 'play' || (typeof driving !== 'undefined' && driving)) return;
  if (ui === 'modal') { $('#modal').classList.add('hidden'); modalBack = null; }
  ui = 'build'; unlock(); updCursorUI();
  const c = bmCenter(); Object.assign(BM.cam, { x: c.x, z: c.z, dist: 27, yaw: 0, yawT: 0 });
  if (slot != null && slot >= 0) { const sc = slotCenter(slot); BM.cam.x = lerp(c.x, sc.x, .5); BM.cam.z = lerp(c.z, sc.z, .5); }
  BM.tool = 'build'; BM.type = null; BM.moveFrom = -1; BM.confirm = -1; BM.held = null;
  BUILD_CUTAWAY = true; rebuildBuildings();
  $('#build').classList.remove('hidden');
  if (typeof hideBubble === 'function') hideBubble();
  bmRefresh(); SFX.click();
}
function exitBuild() {
  if (ui !== 'build') return;
  if (BM.held) bmCancelHeld();
  if (BM.fg) { scene.remove(BM.fg); BM.fg = null; }
  bmZones(-1);
  ui = null; BUILD_CUTAWAY = false;
  $('#build').classList.add('hidden'); $('#bmTip').classList.add('hidden');
  bmClear3D(); rebuildBuildings(); updCursorUI(); SFX.click();
  lock(); later(() => { if (mode === 'play' && !ui && !locked() && !DEBUG) showPause(); }, 400);
}

/* ---------- interfaz ---------- */
(function bmUI() {
  const css = document.createElement('style');
  css.textContent = `
#build{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:12;padding:.6em .8em;width:min(880px,96vw)}
#build .bh{display:flex;gap:.8em;flex-wrap:nowrap;white-space:nowrap;align-items:center;justify-content:space-between;margin-bottom:.5em}
#build .bh h3{margin:0}
#build .tools{display:flex;gap:.4em}
#build .rot{display:flex;gap:.25em}
#build .rot button{min-width:2.2em;font-size:1.1em;padding:.1em .3em}
#build .tools button.on{background:var(--gold);outline:3px solid #fff8}
#build .bcards{display:flex;gap:.45em;overflow-x:auto;padding-bottom:.2em}
#build .bcard{flex:0 0 122px;background:var(--bg2);border:3px solid var(--line);box-shadow:0 0 0 2px var(--edge) inset;padding:.4em .45em;cursor:pointer;text-align:center;border-radius:3px;line-height:1.2}
#build .bcard .ic{font-size:1.7em}
#build .bcard b{display:block;font-size:.9em;margin:.15em 0}
#build .bcard small{display:block}
#build .bcard.on{box-shadow:0 0 0 3px var(--gold) inset;background:#2c3f30}
#build .bcard.off{opacity:.45}
#build .help{margin-top:.45em;font-size:.82em;color:var(--mut);text-align:center}
#build .msg{font-size:.95em;color:var(--ink);padding:.3em 0}
#bmTip{position:fixed;z-index:13;pointer-events:none;background:#fff8e6;color:#2a1a10;border:3px solid #2a1a10;border-radius:6px;padding:.2em .55em;font-weight:800;font-size:.9em;transform:translate(14px,14px);white-space:nowrap}
#bmTip.no{background:#ffd6cf}
#build.mu .bcard{flex-basis:84px;padding:.25em .3em}
#build.mu .bcard .ic{font-size:1.25em}
#build.mu .bcard b{font-size:.78em;margin:.05em 0}
#build.mu .bcard small{font-size:.75em}
#build.mu .msg{padding:.15em 0 0;font-size:.85em}`;
  document.head.appendChild(css);
  const d = document.createElement('div'); d.id = 'build'; d.className = 'panel hidden'; document.body.appendChild(d);
  const t = document.createElement('div'); t.id = 'bmTip'; t.className = 'hidden'; document.body.appendChild(t);
})();

function bmRefresh() {
  const box = $('#build'); if (!box) return;
  const tools = [['build', '🏗️ Construir'], ['move', '↔️ Mover'], ['demolish', '🧨 Derribar'], ['decor', '🪑 Muebles']];
  let body = '';
  if (BM.tool === 'build') {
    const list = Object.entries(SALAS).filter(([, s]) => !s.mode || s.mode === S.lab.mode);
    body = `<div class="bcards">${list.map(([k, s]) => {
      const taken = s.unique && (Object.values(S.rooms).includes(k) || S.obras.some(o => o.kind === 'room' && o.type === k));
      const off = taken || S.pop < s.fama || S.money < s.c;
      const sub = taken ? 'Ya la tienes' : S.pop < s.fama ? `Req. ${s.fama} ⭐` : `${s.c} 💰 · ${s.dias} d`;
      return `<div class="bcard ${BM.type === k ? 'on' : ''} ${off ? 'off' : ''}" data-bt="${k}" title="${s.d}"><div class="ic">${s.i}</div><b>${s.n}</b><small>${sub}</small></div>`;
    }).join('')}</div>`;
  } else if (BM.tool === 'move') {
    body = `<div class="msg">${BM.moveFrom >= 0 ? `Llevando <b>${SALAS[S.rooms[BM.moveFrom]].i} ${SALAS[S.rooms[BM.moveFrom]].n}</b>: pulsa un solar libre. Cuesta <b>${bmMoveCost(BM.moveFrom)} 💰</b> (la cuadrilla lo hace al momento).` : 'Pulsa la sala que quieras cambiar de sitio. La entrada no se mueve.'}</div>`;
  } else if (BM.tool === 'decor') {
    const H = BM.held;
    body = `${bmPassBar()}<div class="bcards">${bmPassList().map(([k, M]) => {
      if (typeof M === 'string') return M;
      const lock = bmLocked(M), off = S.money < M.c || lock;
      const sub = lock ? `🔒 ${M.p} ⭐` : `${M.c} 💰 · ✨${M.enc || 0}`;
      return `<div class="bcard ${H && H.kind === 'new' && H.id === k ? 'on' : ''} ${off ? 'off' : ''}" data-mu="${k}" title="${M.t || ''}"><div class="ic">${M.i}</div><b>${M.n}</b><small>${sub}</small></div>`;
    }).join('')}</div>
    <div class="msg" style="text-align:center">${H ? `Llevando <b>${H.kind === 'func' ? FUNC_NAMES[H.key] : MUEBLES[H.id].n}</b> · <kbd>R</kbd> girar${H.kind !== 'func' ? ' · <kbd>Supr</kbd> vender' : ''} · clic derecho: soltar` : 'Elige un mueble o pulsa uno ya puesto para moverlo (también la mesa, la estantería y el atril).'}</div>`;
  } else {
    body = `<div class="msg">Pulsa una sala para derribarla (recuperas el ${BM_REFUND * 100}%) o una obra para cancelarla (el ${BM_CANCEL * 100}%). Hay que pulsar dos veces.</div>`;
  }
  box.classList.toggle('mu', BM.tool === 'decor');
  box.innerHTML = `<div class="bh"><h3>🏗️ Modo construcción</h3>
      <div class="tools">${tools.map(([k, n]) => `<button class="sm ${BM.tool === k ? 'on' : 'sec'}" data-tool="${k}">${n}</button>`).join('')}</div>
      <span title="Mantenimiento: ${MANTENIMIENTO} 💰 por sala y día">💰 <b>${Math.floor(S.money)}</b> · ⭐ <b>${Math.floor(S.pop)}</b></span>
      <span class="rot"><button class="sm sec" id="bmRotL" title="Girar vista (Q)">⟲</button><button class="sm sec" id="bmRotR" title="Girar vista (E)">⟳</button></span>
      <button class="sm danger" id="bmExit">✕ Salir</button></div>
    ${body}
    <div class="help">Clic: colocar · Clic derecho: soltar · <kbd>WASD</kbd> mover vista · Rueda: zoom · <kbd>Q</kbd>/<kbd>E</kbd>, ⟲ ⟳ o arrastrar con clic derecho/rueda: girar vista${BM.tool === 'decor' ? ' · <kbd>R</kbd> girar mueble' : ''} · <kbd>Esc</kbd> salir</div>`;
  box.querySelectorAll('[data-mu]').forEach(b => b.onclick = () => {
    const k = b.dataset.mu, M = MUEBLES[k];
    if (BM.held && BM.held.kind === 'new' && BM.held.id === k) BM.held = null;
    else { if (BM.held) bmCancelHeld(); if (S.money < M.c || bmLocked(M)) { beep(140, .08, 'square', .03); return; } BM.held = { kind: 'new', id: k, ry: 0 }; }
    SFX.click(); bmRefresh();
  });
  box.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => { if (BM.held) bmCancelHeld(); bmZones(-1); bmFurnGhost(false); BM.tool = b.dataset.tool; BM.type = null; BM.moveFrom = -1; BM.confirm = -1; SFX.click(); bmRefresh(); });
  box.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => { BM.type = BM.type === b.dataset.bt ? null : b.dataset.bt; SFX.click(); bmRefresh(); });
  $('#bmExit').onclick = exitBuild;
  $('#bmRotL').onclick = () => { BM.cam.yawT += Math.PI / 2; SFX.click(); };
  $('#bmRotR').onclick = () => { BM.cam.yawT -= Math.PI / 2; SFX.click(); };
  bmMarks();
}

/* ---------- 3D: marcas de solar y sala fantasma ---------- */
function bmClear3D() {
  if (BM.ghost) { scene.remove(BM.ghost); BM.ghost = null; }
  if (BM.marks) { scene.remove(BM.marks); BM.marks = null; }
}
function bmMarks() {
  if (BM.marks) scene.remove(BM.marks);
  const g = BM.marks = new THREE.Group(); scene.add(g);
  if (BM.tool === 'decor') return;
  const s = GRID.size;
  for (let i = 0; i < GRID.cols * GRID.rows; i++) {
    if (S.rooms[i] || obraAt(i)) continue;
    const ok = isSlotAdjacent(i), c = slotCenter(i);
    const tile = new THREE.Mesh(new THREE.PlaneGeometry(s - .5, s - .5), new THREE.MeshBasicMaterial({ color: ok ? 0x8fe07a : 0x6b6258, transparent: true, opacity: ok ? .22 : .12, depthWrite: false }));
    tile.rotation.x = -Math.PI / 2; tile.position.set(c.x, .07, c.z); g.add(tile);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s - .5, .01, s - .5)), new THREE.LineBasicMaterial({ color: ok ? 0xbfffa8 : 0x8a8078, transparent: true, opacity: ok ? .9 : .4 }));
    edge.position.set(c.x, .08, c.z); g.add(edge);
  }
}
function bmGhost(i, color, h) {
  if (!BM.ghost) {
    const g = BM.ghost = new THREE.Group();
    const m = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ transparent: true, opacity: .28, depthWrite: false }));
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ transparent: true, opacity: .95 }));
    g.add(m, e); g.userData = { m, e }; scene.add(g);
  }
  const g = BM.ghost; g.visible = i >= 0; if (i < 0) return;
  const c = slotCenter(i), s = GRID.size - .2;
  g.position.set(c.x, h / 2 + .02, c.z); g.scale.set(s, h, s);
  g.userData.m.material.color.setHex(color); g.userData.e.material.color.setHex(color);
  g.userData.m.material.opacity = .42 + Math.sin(T * 5) * .08;
}
function bmSlotAt(mx, my) {
  bmRay.setFromCamera({ x: mx / innerWidth * 2 - 1, y: -(my / innerHeight) * 2 + 1 }, camera);
  if (!bmRay.ray.intersectPlane(bmPlane, bmHit)) return -1;
  const c = Math.floor((bmHit.x - GRID.x0) / GRID.size), r = Math.floor((GRID.zf - bmHit.z) / GRID.size);
  return slotIdx(c, r);
}
// qué pasaría si haces clic ahora: { ok, text, color, h }
function bmPreview(i) {
  const GOOD = 0x3fe0ff, BAD = 0xe2463b, H = GRID.H;
  if (BM.tool === 'build') {
    if (!BM.type) return i >= 0 && S.rooms[i] ? { text: `${SALAS[S.rooms[i]].i} ${SALAS[S.rooms[i]].n}`, color: 0xffffff, h: .15, ok: false, info: 1 } : null;
    const why = bmCanBuild(i, BM.type);
    return { ok: !why, text: why || `${SALAS[BM.type].i} ${SALAS[BM.type].n} · ${SALAS[BM.type].c} 💰`, color: why ? BAD : GOOD, h: H };
  }
  if (BM.tool === 'move') {
    if (BM.moveFrom < 0) {
      if (i < 0 || !S.rooms[i]) return null;
      const why = bmBlocked(i);
      return { ok: !why, text: why || `Coger ${SALAS[S.rooms[i]].n}`, color: why ? BAD : 0x7ae0ff, h: H };
    }
    const why = bmCanMove(BM.moveFrom, i);
    return { ok: !why, text: why || `Dejar aquí · ${bmMoveCost(BM.moveFrom)} 💰`, color: why ? BAD : GOOD, h: H };
  }
  if (i < 0 || (!S.rooms[i] && !obraAt(i))) return null;
  const why = bmCanDemolish(i), o = obraAt(i);
  const what = o ? `Cancelar obra (+${Math.round(SALAS[o.type].c * BM_CANCEL)} 💰)` : `Derribar ${SALAS[S.rooms[i]].n} (+${Math.round(SALAS[S.rooms[i]].c * BM_REFUND)} 💰)`;
  return { ok: !why, text: why || (BM.confirm === i ? '¿Seguro? Clic otra vez' : what), color: why ? 0x8a8078 : BAD, h: H + .3 };
}

/* ---------- controles ---------- */
canvas.addEventListener('mousemove', e => {
  BM.mouse.x = e.clientX; BM.mouse.y = e.clientY; BM.mouse.inside = true;
  const D = BM.drag; if (ui !== 'build' || !D) return;
  const dx = e.clientX - D.x0;
  if (!D.moved && Math.abs(dx) > 5) D.moved = true;
  if (D.moved) { BM.cam.yawT = BM.cam.yaw = D.yaw0 - dx * 0.008; }
});
addEventListener('mouseup', e => {
  const D = BM.drag; if (!D || e.button !== D.btn) return;
  BM.drag = null;
  if (ui !== 'build' || D.moved || D.btn !== 2) return;
  // clic derecho sin arrastrar: soltar / cancelar como antes
  if (BM.held) { bmCancelHeld(); return; }
  BM.type = null; BM.moveFrom = -1; BM.confirm = -1; bmRefresh();
});
canvas.addEventListener('mouseleave', () => { if (!BM.mouse.fixed) BM.mouse.inside = false; });
canvas.addEventListener('contextmenu', e => { if (ui === 'build') e.preventDefault(); });
canvas.addEventListener('wheel', e => { if (ui !== 'build') return; e.preventDefault(); BM.cam.dist = clamp(BM.cam.dist + Math.sign(e.deltaY) * 2.5, 12, 46); }, { passive: false });
canvas.addEventListener('mousedown', e => {
  if (ui !== 'build') return;
  if (e.button === 1 || e.button === 2) { e.preventDefault(); BM.drag = { btn: e.button, x0: e.clientX, yaw0: BM.cam.yaw, moved: false }; return; }
  if (e.button !== 0) return;
  if (BM.tool === 'decor') {
    if (BM.held) { if (BM.fState) bmDrop(BM.fState.slot, BM.fState.lx, BM.fState.lz); else beep(140, .08, 'square', .03); }
    else { const i = bmSlotAt(e.clientX, e.clientY), f = i >= 0 ? bmFurnAt(i, bmHit.x, bmHit.z) : null; if (f) bmPick(f); }
    return;
  }
  const i = bmSlotAt(e.clientX, e.clientY), pv = bmPreview(i);
  if (!pv || !pv.ok) { if (pv && !pv.info) beep(140, .08, 'square', .03); return; }
  if (BM.tool === 'build') { bmBuild(i, BM.type); if (SALAS[BM.type].unique || S.money < SALAS[BM.type].c) BM.type = null; bmRefresh(); }
  else if (BM.tool === 'move') { if (BM.moveFrom < 0) { BM.moveFrom = i; SFX.click(); bmRefresh(); } else { bmMove(BM.moveFrom, i); BM.moveFrom = -1; bmRefresh(); } }
  else { if (BM.confirm === i) { BM.confirm = -1; bmDemolish(i); } else { BM.confirm = i; SFX.click(); } }
});
addEventListener('keydown', e => {
  if (ui !== 'build') return;
  if (BM.tool === 'decor') {
    if (e.code === 'KeyR') bmRotate();
    if (e.code === 'Delete' || e.code === 'Backspace' || e.code === 'KeyX') {
      if (BM.held && BM.held.kind !== 'func') bmSell({ kind: 'held' });
      else if (!BM.held && BM.hoverF && BM.hoverF.kind === 'decor') { bmSell(BM.hoverF); BM.hoverF = null; }
    }
    if (e.code === 'Escape' && BM.held) { bmCancelHeld(); return; }
  }
  if (e.code === 'Escape') {
    if (BM.type || BM.moveFrom >= 0 || BM.confirm >= 0) { BM.type = null; BM.moveFrom = -1; BM.confirm = -1; bmRefresh(); }
    else exitBuild();
  }
  if (e.code === 'KeyQ') BM.cam.yawT += Math.PI / 2;
  if (e.code === 'KeyE') BM.cam.yawT -= Math.PI / 2;
});

/* ---------- bucle: cámara de arriba, reloj parado ---------- */
const _clockPaused6 = clockPaused;
clockPaused = function () { return ui === 'build' || _clockPaused6(); };
const _step6 = step;
step = function (dt) {
  if (ui !== 'build') return _step6(dt);
  ui = 'modal'; try { _step6(dt); } finally { ui = 'build'; }
  const C = BM.cam, cc = bmCenter();
  C.yaw = lerp(C.yaw, C.yawT, Math.min(1, dt * 8));
  const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  const r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  const sp = 14 * dt * (C.dist / 27), sy = Math.sin(C.yaw), cy = Math.cos(C.yaw);
  C.x = clamp(C.x + (-sy * f + cy * r) * sp, cc.x - 16, cc.x + 16);
  C.z = clamp(C.z + (-cy * f - sy * r) * sp, cc.z - 14, cc.z + 14);
  C.pitch = lerp(C.pitch || 1.08, BM.tool === 'decor' ? 1.34 : 1.08, Math.min(1, dt * 6));
  const pitch = C.pitch, hz = Math.cos(pitch) * C.dist;
  camera.position.set(C.x + Math.sin(C.yaw) * hz, Math.sin(pitch) * C.dist, C.z + Math.cos(C.yaw) * hz);
  camera.lookAt(C.x, 0, C.z); camera.updateMatrixWorld();
  // fantasma y etiqueta
  const tip = $('#bmTip');
  if (BM.tool === 'decor') { const ok = bmFurnFrame(tip); canvas.style.cursor = ok ? 'pointer' : 'default'; return; }
  const i = BM.mouse.inside ? bmSlotAt(BM.mouse.x, BM.mouse.y) : -1;
  if (BM.confirm >= 0 && i !== BM.confirm) BM.confirm = -1;
  const pv = BM.mouse.inside ? bmPreview(i) : null;
  if (pv && i >= 0) {
    bmGhost(i, pv.color, pv.h);
    tip.textContent = pv.text; tip.classList.remove('hidden'); tip.classList.toggle('no', !pv.ok && !pv.info);
    tip.style.left = BM.mouse.x + 'px'; tip.style.top = BM.mouse.y + 'px';
  } else { bmGhost(-1); tip.classList.add('hidden'); }
  canvas.style.cursor = pv && pv.ok ? 'pointer' : 'default';
};
const _exitCursor = updCursorUI;
updCursorUI = function () { _exitCursor(); if (ui !== 'build') canvas.style.cursor = ''; };

/* depuración C1b: ?sim=N&decoset → sillas extra en la entrada para ver si los clientes se sientan */
(function () {
  const q = new URLSearchParams(location.search); if (!q.has('sim') || !q.has('decoset')) return;
  setTimeout(() => {
    bmDecor(GRID.entrance).push({ id: 'silla', x: 1.6, z: -1.2, ry: Math.PI / 2 }, { id: 'banco', x: 1.75, z: 1.45, ry: -Math.PI / 2 });
    rebuildBuildings(); console.log('DECOSET seats=' + SEATS.length);
    for (let k = 0; k < +(q.get('decoset') || 0); k++) step(1 / 20);
    setTimeout(() => console.log('DECOSET seated=' + patients.filter(p => p.seat != null).map(p => p.seat).join(',') + ' seats=' + SEATS.length), 5000);
  }, 1200);
})();

/* ---------- depuración: ?build[&tool=move|demolish][&tipo=consulta][&mx=..&my=..] ---------- */
(function () {
  const q = new URLSearchParams(location.search); if (!q.has('sim') || !q.has('build')) return;
  setTimeout(() => {
    if (q.has('rico')) { S.money = 99999; S.pop = 80; }
    enterBuild();
    if (q.has('tool')) BM.tool = q.get('tool');
    if (q.has('tipo')) BM.type = q.get('tipo');
    if (q.has('mx')) { BM.mouse.x = +q.get('mx'); BM.mouse.y = +q.get('my'); BM.mouse.inside = BM.mouse.fixed = true; }
    if (q.has('coger')) BM.moveFrom = +q.get('coger');
    if (q.has('yaw')) BM.cam.yawT = BM.cam.yaw = +q.get('yaw');
    if (q.has('zoom')) BM.cam.dist = +q.get('zoom');
    if (q.has('camx')) { BM.cam.x = +q.get('camx'); BM.cam.z = +q.get('camz'); }
    if (q.has('at')) { BM.at = q.get('at').split(',').map(Number); BM.mouse.inside = BM.mouse.fixed = true; }
    if (q.has('mueble')) BM.held = { kind: 'new', id: q.get('mueble'), ry: +(q.get('ry') || 0) };
    if (q.has('decoflow')) {
      try {
        const L = m => console.log('FLOW ' + m + ' money=' + Math.floor(S.money) + ' decor=' + JSON.stringify(S.decor || {}) + ' layout=' + JSON.stringify(S.layout || {}));
        BM.tool = 'decor'; S.money = 1000;
        BM.held = { kind: 'new', id: 'ficus', ry: 0 }; bmDrop(5, -2.75, -1.5); L('comprado ficus');
        const R = ROOMS[5]; const f = bmFurnAt(5, R.c.x - 2.75, R.c.z - 1.5); L('bajo raton=' + (f && f.kind + ':' + (f.e && f.e.id)));
        bmPick(f); L('cogido held=' + JSON.stringify(BM.held));
        console.log('FLOW why en -2.75,1.5 -> ' + (bmFurnWhy(5, -2.75, 1.5, BM.held) || 'OK'));
        bmDrop(5, -2.75, 1.5); L('movido');
        bmPick(bmFurnAt(5, R.c.x - 2.75, R.c.z + 1.5)); bmCancelHeld(); L('cancelado (vuelve)');
        const g = bmFurnAt(5, ROOMS[5].c.x - 2.75, ROOMS[5].c.z + 1.5); bmSell(g); L('vendido');
        BM.held = { kind: 'new', id: 'estatua', ry: 0 }; bmDrop(5, 2.25, 1.25); L('estatua');
        const fm = bmFurnAt(5, ROOMS[5].c.x + 1.9, ROOMS[5].c.z - 1.7); L('mesa bajo raton=' + (fm && fm.kind + ':' + fm.key));
        finishObrasNow && finishObrasNow();
        console.log('FLOW mover sala 5->4? ' + (bmCanMove(5, 4) || 'OK')); bmMove(5, 4); L('sala movida');
        console.log('FLOW rooms=' + JSON.stringify(S.rooms) + ' R4 decorBoxes=' + (ROOMS[4] && ROOMS[4].decorBoxes.length));
        BM.held = { kind: 'new', id: 'barril', ry: 0 };
        console.log('FLOW barril en entrada 2.75,1.5? ' + (bmFurnWhy(1, 2.75, 1.5, BM.held) || 'OK')); BM.held = null;
        S.rooms[6] = 'almacen'; bmDecor(6).push({ id: 'cofre', x: 2.5, z: 2.5, ry: 0 }); rebuildBuildings();
        console.log('FLOW derribar 6? ' + (bmCanDemolish(6) || 'OK')); bmDemolish(6); L('derribada 6 (40% de 100? + cofre 25)');
      } catch (e) { console.log('FLOW ERR ' + e.message + ' ' + e.stack); }
    }
    if (q.has('decotest')) {
      try {
        const D = (slot, id, x, z, ry = 0) => { const w = bmFurnWhy(slot, x, z, { kind: 'new', id, ry }); console.log('DECO ' + slot + ' ' + id + ' ' + x + ',' + z + ' -> ' + (w || 'OK')); if (!w) bmDecor(slot).push({ id, x, z, ry }); };
        D(1, 'silla', 1.6, -1.6, Math.PI); D(1, 'setas', 1.6, 1.6); D(1, 'alfombra', 0, 0); D(1, 'silla', 0, 0);
        D(5, 'banco', -1.8, 1.6); D(5, 'ficus', -2.7, -1.6); D(5, 'estatua', 2.4, 1.3); D(5, 'pecera', 2.4, -.2);
        rebuildBuildings();
        console.log('DECO seats=' + SEATS.length + ' decor=' + JSON.stringify(S.decor));
        const H = { kind: 'func', key: 'mesa', slot: 5, ry: Math.PI / 2, w: 1.7, d: 1.1 }, MX = 1.6, MZ = -1.75;
        const w = bmFurnWhy(5, MX, MZ, H); console.log('DECO mesa-> ' + (w || 'OK'));
        if (!w) { BM.held = H; bmDrop(5, MX, MZ); }
        const R5 = ROOMS[5]; console.log('DECO cust=' + R5.cust.x.toFixed(2) + ',' + R5.cust.z.toFixed(2) + ' staff=' + R5.staffPos.x.toFixed(2) + ',' + R5.staffPos.z.toFixed(2) + ' c=' + R5.c.x + ',' + R5.c.z);
        bmRefresh();
      } catch (e) { console.log('DECO ERR ' + e.message + ' ' + e.stack); }
    }
    bmRefresh(); updHud();
    if (q.has('bmtest')) {
      let L = m => console.log('BMTEST ' + m + ' rooms=' + JSON.stringify(S.rooms) + ' obras=' + S.obras.length + ' money=' + Math.floor(S.money));
      try {
        const L0 = L; L = () => {};
        L('build0? ' + JSON.stringify(bmCanBuild(0, 'quirofano'))); bmBuild(0, 'quirofano'); L('obra');
        finishObrasNow(); L('acabada');
        L('mover5a4? ' + JSON.stringify(bmCanMove(5, 4))); bmMove(5, 4); L('movida');
        L('derribar1? ' + JSON.stringify(bmCanDemolish(1)) + ' derribar0? ' + JSON.stringify(bmCanDemolish(0)));
        bmDemolish(0); L('derribada');
        L = L0; bmBuild(5, 'almacen'); L('obra puesta'); bmDemolish(5); L('obra cancelada');
        exitBuild(); L('fuera ui=' + ui);
      } catch (e) { console.log('BMTEST ERR ' + e.message + ' ' + e.stack); }
    }
  }, 1500);
})();

/* =========================================================
   C1b · MUEBLES: decoración y asientos libres, y mover los muebles con función.
   S.decor[slot] = [{ id, x, z, ry }] en coordenadas de la sala (giros de 90°).
   S.layout[slot][key] = { x, z, ry } para la mesa, la estantería y el atril (world.js: layOf).
   ========================================================= */
const BM_SELL = .5;
const fishMat = new THREE.MeshLambertMaterial({ color: 0x4ab0ff, transparent: true, opacity: .42, emissive: 0x0a3050 });
const legs4 = (g, w, d, h, col) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(g, .06, h, .06, col, a * w, h / 2, b * d));
const MUEBLES = {
  silla:    { n: 'Silla', i: '🪑', c: 60, w: .7, d: .7, seats: [[0, 0]], t: 'En la sala de espera es una plaza más', b(g) { const col = S.up.confort >= 2 ? 0x2f9a6a : 0x3f7fbf; bx(g, .62, .1, .6, col, 0, .45, 0); bx(g, .62, .65, .1, col, 0, .78, -.27); legs4(g, .26, .25, .42, 0x333333); } },
  banco:    { n: 'Banco de madera', i: '🛋️', c: 110, w: 1.7, d: .7, seats: [[-.42, 0], [.42, 0]], t: 'En la sala de espera son dos plazas', b(g) { bx(g, 1.6, .1, .55, 0x8a5a32, 0, .45, 0); bx(g, 1.6, .5, .08, 0x7a4e2a, 0, .78, -.25); legs4(g, .72, .22, .42, 0x5a3820); } },
  planta:   { n: 'Maceta', i: '🪴', c: 25, w: .6, d: .6, b(g) { bx(g, .45, .45, .45, 0xb5562a, 0, .22, 0); bx(g, .6, .5, .6, 0x3f8a3a, 0, .7, 0); bx(g, .4, .4, .4, 0x4f9a4a, .05, 1.05, .05); } },
  ficus:    { n: 'Árbol de interior', i: '🌳', c: 70, w: .9, d: .9, b(g) { bx(g, .6, .5, .6, 0x8a4a2a, 0, .25, 0); bx(g, .12, 1.3, .12, 0x6b4428, 0, 1.1, 0); bx(g, .9, .7, .9, 0x3f8a3a, 0, 1.85, 0); bx(g, .6, .5, .6, 0x4f9a4a, .1, 2.3, -.05); bx(g, .5, .4, .5, 0x2f7a32, -.2, 1.6, .2); } },
  setas:    { n: 'Setas brillantes', i: '🍄', c: 90, w: .8, d: .8, t: 'Brillan de noche', b(g) { bx(g, .75, .12, .75, 0x4a6a3a, 0, .06, 0); [[0, 0, .5, 0x7ae0ff], [.2, .15, .32, 0xb070ff], [-.2, .12, .26, 0x7ae0ff], [.05, -.22, .2, 0xff7ad0]].forEach(([x, z, h, col]) => { bx(g, .07, h, .07, 0xf4ecd8, x, .12 + h / 2, z); bx(g, h * .55, .07, h * .55, col, x, .14 + h, z, .8); }); } },
  alfombra: { n: 'Alfombra', i: '🟥', c: 40, w: 2.2, d: 1.4, flat: true, t: 'Se puede pisar y poner cosas encima', b(g) { bx(g, 2.2, .02, 1.4, 0x9a3a2a, 0, .012, 0); bx(g, 1.9, .022, 1.1, 0xd8a24a, 0, .014, 0); bx(g, 1.5, .024, .7, 0x9a3a2a, 0, .016, 0); } },
  mesita:   { n: 'Mesita con revistas', i: '📰', c: 45, w: .9, d: .6, b(g) { bx(g, .9, .06, .6, 0x6b4428, 0, .45, 0); legs4(g, .38, .23, .42, 0x5a3820); bx(g, .3, .02, .22, 0xd0302a, -.15, .49, 0).rotation.y = .3; bx(g, .3, .02, .22, 0x2a6ab0, .17, .5, .03).rotation.y = -.2; } },
  lampara:  { n: 'Lámpara de pie', i: '🕯️', c: 55, w: .5, d: .5, b(g) { bx(g, .35, .06, .35, 0x2a2a30, 0, .03, 0); bx(g, .06, 1.5, .06, 0x3a3a40, 0, .8, 0); bx(g, .42, .35, .42, 0xfff2c0, 0, 1.62, 0, .9); } },
  barril:   { n: 'Barril', i: '🛢️', c: 30, w: .7, d: .7, b(g) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .9, 10), mat(0x8a5a32)); m.position.y = .45; g.add(m); [.15, .75].forEach(y => { const r = new THREE.Mesh(new THREE.CylinderGeometry(.31, .31, .06, 10), mat(0x3a3a40)); r.position.y = y; g.add(r); }); } },
  cofre:    { n: 'Cofre', i: '🧰', c: 50, w: 1, d: .6, b(g) { bx(g, 1, .5, .6, 0x7a4e2a, 0, .25, 0); bx(g, 1.02, .18, .62, 0x6b4428, 0, .58, 0); [-.35, .35].forEach(x => bx(g, .08, .7, .64, ACC.gold, x, .34, 0)); bx(g, .12, .14, .04, ACC.gold, 0, .45, .31); } },
  libreria: { n: 'Librería', i: '📚', c: 120, w: 1.4, d: .5, b(g) { bx(g, 1.4, 1.9, .08, 0x5a3820, 0, .95, -.2); [-1, 1].forEach(s => bx(g, .06, 1.9, .45, 0x5a3820, s * .67, .95, 0)); const cols = [0xc94f3d, 0x3f7fbf, 0x4f9a5a, 0xe0b33a, 0x7a4fa0, 0xd07aa8]; for (let r = 0; r < 4; r++) { bx(g, 1.3, .05, .42, 0x7a4e2a, 0, .1 + r * .46, 0); for (let k = 0; k < 7; k++) bx(g, .12, .3 + ((k * 7 + r * 3) % 4) * .03, .3, cols[(k + r * 2) % 6], -.5 + k * .165, .28 + r * .46, .02); } } },
  pecera:   { n: 'Pecera', i: '🐠', c: 150, w: 1.2, d: .6, b(g) { bx(g, 1.2, .7, .6, 0x5a3820, 0, .35, 0); bx(g, 1.1, .04, .5, 0xd8c08a, 0, .72, 0); const w = new THREE.Mesh(BOX, fishMat); w.scale.set(1.1, .55, .5); w.position.y = 1.02; g.add(w); bx(g, .14, .08, .03, 0xff8a2a, -.2, 1.05, .05, .6); bx(g, .12, .07, .03, 0xffd23a, .25, .9, -.08, .6); bx(g, .05, .25, .05, 0x3f8a3a, .4, .85, .1); } },
  estatua:  { n: 'Estatua de grifo', i: '🗿', c: 220, w: .9, d: .9, fama: 20, t: 'Los clientes se quedan mirándola', b(g) { bx(g, .9, .5, .9, 0x8a8a92, 0, .25, 0); bx(g, .45, .6, .7, 0xa0a0a8, 0, .8, 0); bx(g, .3, .32, .35, 0xa8a8b0, 0, 1.25, .28); bx(g, .1, .1, .22, 0xc8b060, 0, 1.22, .52); [-1, 1].forEach(s => { const wg = bx(g, .06, .55, .6, 0x9a9aa2, s * .27, 1.05, -.1); wg.rotation.z = s * .35; }); bx(g, .15, .3, .12, 0xa0a0a8, 0, .75, -.42); } },
};
const FUNC_NAMES = { mesa: 'Mesa de exploración', estanteria: 'Estantería de remedios', atril: 'Atril del libro' };
const bmDecor = slot => { S.decor = S.decor || {}; return S.decor[slot] || (S.decor[slot] = []); };
const bmFoot = (w, d, ry) => quarterOdd(ry) ? [d, w] : [w, d];
const bxOf = (x, z, w, d) => ({ x1: x - w / 2, x2: x + w / 2, z1: z - d / 2, z2: z + d / 2 });
const bmOv = (a, b) => a.x1 < b.x2 - .02 && a.x2 > b.x1 + .02 && a.z1 < b.z2 - .02 && a.z2 > b.z1 + .02;
const bmIn = (b, x, z) => x >= b.x1 && x <= b.x2 && z >= b.z1 && z <= b.z2;

// los muebles se dibujan dentro de cada sala, después de lo fijo; las sillas y bancos de la sala de espera son plazas
for (const k of Object.keys(BUILDERS)) {
  const f = BUILDERS[k];
  BUILDERS[k] = function (st, dyn, L, R) {
    const n0 = L.length; f(st, dyn, L, R);
    R.fixedBoxes = L.slice(n0); R.decorBoxes = [];
    if (k === 'lab' || typeof R.slot !== 'number') return;
    bmDecor(R.slot).forEach((e, idx) => {
      const M = MUEBLES[e.id]; if (!M) return;
      const x = R.c.x + e.x, z = R.c.z + e.z, g = grp(st, x, 0, z); g.rotation.y = e.ry; M.b(g);
      const [fw, fd] = bmFoot(M.w, M.d, e.ry);
      R.decorBoxes.push(Object.assign(bxOf(x, z, fw, fd), { idx, flat: !!M.flat }));
      if (!M.flat) colBox(L, x, z, fw, fd);
      if (M.seats && R.type === 'espera' && R.seats) M.seats.forEach(([a, b]) => R.seats.push({ p: rotOff(x, z, e.ry, a, b), ry: e.ry, room: R.slot }));
      const lc = M.light || (e.id === 'setas' ? [0x7ae0ff, .35] : e.id === 'lampara' ? [0xffd890, .35] : null);
      if (lc) { const l = new THREE.PointLight(lc[0], lc[1], lc[2] || 3.5); l.position.set(x, lc[3] || 1.3, z); dyn.add(l); }
    });
  };
}

// zonas que hay que dejar libres: pasillos a las cuatro puertas posibles, el centro, la trampilla y donde se ponen clientes y personal
function bmClearZones(R, skipKey) {
  const c = R.c, hs = GRID.size / 2, { c: col, r } = slotRC(R.slot), Z = [bxOf(c.x, c.z, 1.3, 1.3)];
  if (slotIdx(col + 1, r) >= 0) Z.push(bxOf(c.x + hs / 2, c.z, hs, 1.6));
  if (slotIdx(col - 1, r) >= 0) Z.push(bxOf(c.x - hs / 2, c.z, hs, 1.6));
  if (slotIdx(col, r + 1) >= 0) Z.push(bxOf(c.x, c.z - hs / 2, 1.6, hs));
  if (slotIdx(col, r - 1) >= 0 || R.slot === GRID.entrance) Z.push(bxOf(c.x, c.z + hs / 2, 1.8, hs));
  if (R.slot === GRID.entrance) Z.push(bxOf(c.x - 1.2, c.z + 1.2, 1.3, 2.3));
  if (skipKey !== 'mesa') { if (R.cust) Z.push(bxOf(R.cust.x, R.cust.z, .7, .7)); }
  if (R.staffPos && skipKey !== 'mesa') Z.push(bxOf(R.staffPos.x, R.staffPos.z, .7, .7));
  (R.seats || []).forEach(s => Z.push(bxOf(s.p.x + Math.sin(s.ry) * .75, s.p.z + Math.cos(s.ry) * .75, .5, .5)));
  return Z;
}
// ¿se puede dejar aquí? item = { kind, id|key, ry }; devuelve el motivo o ''
function bmFurnWhy(slot, lx, lz, H) {
  const R = ROOMS[slot];
  if (slot < 0) return 'Fuera de la clínica';
  if (obraAt(slot)) return 'La sala está en obras';
  if (!R) return 'Aquí no hay sala';
  if (R.type === 'lab') return 'El laboratorio no se decora';
  const func = H.kind === 'func', M = func ? null : MUEBLES[H.id];
  if (func && slot !== H.slot) return 'Este mueble no sale de su sala';
  const w = func ? H.w : M.w, d = func ? H.d : M.d, [fw, fd] = bmFoot(w, d, H.ry), lim = GRID.size / 2 - .28;
  if (Math.abs(lx) + fw / 2 > lim || Math.abs(lz) + fd / 2 > lim) return 'Choca con la pared';
  const x = R.c.x + lx, z = R.c.z + lz, me = bxOf(x, z, fw, fd);
  if (func) { const b = bmBlocked(slot); if (b && slot !== GRID.entrance) return b; }
  if (H.kind === 'new' && S.money < M.c) return `Te faltan ${Math.ceil(M.c - S.money)} 💰`;
  if (H.kind === 'new' && bmLocked(M)) return `Se desbloquea al llegar a ${M.p} ⭐ de fama`;
  if (M && M.seats && R.type === 'espera' && patients.some(p => p.seat != null)) return 'Espera a que no haya nadie sentado';
  if (M && M.flat) return '';
  const own = func ? R.movable.find(m => m.key === H.key) : null;
  const ownBox = own ? bxOf(R.c.x + own.lx, R.c.z + own.lz, ...bmFoot(own.w, own.d, own.ry)) : null;
  const fixed = (R.fixedBoxes || []).filter(b => !(ownBox && bmIn(ownBox, (b.x1 + b.x2) / 2, (b.z1 + b.z2) / 2)));
  if (fixed.some(b => bmOv(b, me))) return 'Choca con otro mueble';
  if ((R.decorBoxes || []).some(b => !b.flat && bmOv(b, me))) return 'Choca con otro mueble';
  if (bmClearZones(R, func ? H.key : null).some(b => bmOv(b, me))) return 'Deja libre el paso';
  if (M && M.seats) for (const [a, b] of M.seats) {
    const p = rotOff(x, z, H.ry, a, b + .75), pb = bxOf(p.x, p.z, .5, .5), lim2 = GRID.size / 2 - .4;
    if (Math.abs(p.x - R.c.x) > lim2 || Math.abs(p.z - R.c.z) > lim2 || fixed.some(q => bmOv(q, pb)) || (R.decorBoxes || []).some(q => !q.flat && bmOv(q, pb))) return 'No hay sitio para sentarse: gírala (R)';
  }
  if (func && H.key === 'mesa') {
    const pts = [rotOff(x, z, H.ry, 0, 1.25), rotOff(x, z, H.ry, 0, -1.25)], lim2 = GRID.size / 2 - .45;
    for (const p of pts) {
      if (Math.abs(p.x - R.c.x) > lim2 || Math.abs(p.z - R.c.z) > lim2) return 'No queda sitio para el cliente o el veterinario';
      const pb = bxOf(p.x, p.z, .5, .5);
      if (fixed.some(b => bmOv(b, pb)) || (R.decorBoxes || []).some(b => !b.flat && bmOv(b, pb))) return 'No queda sitio para el cliente o el veterinario';
    }
  }
  if (bmIn(bxOf(x, z, fw + .5, fd + .5), player.x, player.z)) return 'Estás tú justo ahí';
  return '';
}
// qué hay bajo el ratón: mueble decorativo o con función
function bmFurnAt(slot, x, z) {
  const R = ROOMS[slot]; if (!R || !R.decorBoxes) return null;
  const hit = R.decorBoxes.filter(b => bmIn(b, x, z)).sort((a, b) => a.flat - b.flat)[0];
  if (hit) return { kind: 'decor', slot, idx: hit.idx, e: bmDecor(slot)[hit.idx] };
  const m = (R.movable || []).find(m => bmIn(bxOf(R.c.x + m.lx, R.c.z + m.lz, ...bmFoot(m.w, m.d, m.ry)), x, z));
  return m ? { kind: 'func', slot, key: m.key, m } : null;
}

/* ---------- acciones con muebles ---------- */
function bmPick(f) {
  if (f.kind === 'decor') {
    const M = MUEBLES[f.e.id];
    if (M.seats && ROOMS[f.slot].type === 'espera' && patients.some(p => p.seat != null)) { toast('Espera a que no haya nadie sentado.'); return; }
    bmDecor(f.slot).splice(f.idx, 1);
    BM.held = { kind: 'decor', id: f.e.id, ry: f.e.ry, back: { slot: f.slot, e: f.e } };
    rebuildBuildings();
  } else {
    const b = bmBlocked(f.slot); if (b && f.slot !== GRID.entrance) { toast(b + '.'); return; }
    BM.held = { kind: 'func', key: f.key, slot: f.slot, ry: f.m.ry, w: f.m.w, d: f.m.d };
  }
  SFX.pickup(); bmRefresh();
}
function bmDrop(slot, lx, lz) {
  const H = BM.held;
  if (H.kind === 'func') {
    S.layout = S.layout || {}; (S.layout[slot] = S.layout[slot] || {})[H.key] = { x: lx, z: lz, ry: H.ry };
    BM.held = null;
  } else {
    bmDecor(slot).push({ id: H.id, x: lx, z: lz, ry: H.ry });
    if (H.kind === 'new') { const M = MUEBLES[H.id]; S.money -= M.c; S.today.spent += M.c; if (S.money < M.c) BM.held = null; }
    else BM.held = null;
  }
  SFX.place(); burst(new THREE.Vector3(ROOMS[slot].c.x + lx, .5, ROOMS[slot].c.z + lz), [0xffd23a, 0xffffff], 12);
  rebuildBuildings(); bmRefresh();
}
function bmCancelHeld() {
  const H = BM.held; if (!H) return;
  BM.held = null;
  if (H.kind === 'decor') { bmDecor(H.back.slot).push(H.back.e); rebuildBuildings(); }
  bmRefresh();
}
function bmSell(f) {
  const M = MUEBLES[f.kind === 'held' ? BM.held.id : f.e.id], back = Math.round(M.c * BM_SELL);
  if (f.kind !== 'held') {
    if (M.seats && ROOMS[f.slot].type === 'espera' && patients.some(p => p.seat != null)) { toast('Espera a que no haya nadie sentado.'); return; }
    bmDecor(f.slot).splice(f.idx, 1);
  }
  BM.held = null; S.money += back;
  toast(`💸 ${M.n} vendido: +${back} 💰.`); beep(520, .08, 'square', .04);
  rebuildBuildings(); bmRefresh();
}
function bmRotate() { if (BM.held) { BM.held.ry = (BM.held.ry + Math.PI / 2) % (Math.PI * 2); SFX.click(); } }

/* ---------- fantasma del mueble ---------- */
const bmFurnMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: .55, depthWrite: false });
function bmFurnGhost(show, x, z, ry, color) {
  const H = BM.held, sig = H ? H.kind + (H.id || H.key) : '';
  if (BM.fg && BM.fg.userData.sig !== sig) { scene.remove(BM.fg); BM.fg = null; }
  if (!show || !H) { if (BM.fg) BM.fg.visible = false; return; }
  if (!BM.fg) {
    const g = BM.fg = new THREE.Group(); g.userData.sig = sig;
    if (H.kind === 'func') { if (H.key === 'mesa') examTable(g, [], 0, 0, ROOMS[H.slot].type === 'quirofano'); else bx(g, H.w, H.key === 'estanteria' ? 2.4 : 1.2, H.d, 0xffffff, 0, H.key === 'estanteria' ? 1.2 : .6, 0); }
    else MUEBLES[H.id].b(g);
    g.traverse(o => { if (o.isMesh) { o.material = bmFurnMat; o.castShadow = false; } });
    const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: .5, depthWrite: false, color: 0xffffff }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = .03; g.add(ring); g.userData.ring = ring;
    const w = H.kind === 'func' ? H.w : MUEBLES[H.id].w, d = H.kind === 'func' ? H.d : MUEBLES[H.id].d; ring.scale.set(w + .1, d + .1, 1);
    scene.add(g);
  }
  const g = BM.fg; g.visible = true; g.position.set(x, .02, z); g.rotation.y = ry;
  bmFurnMat.color.setHex(color); g.userData.ring.material.color.setHex(color);
  bmFurnMat.opacity = .7 + Math.sin(T * 5) * .08;
}
// zonas de paso pintadas en el suelo de la sala donde está el ratón
const bmZoneMat = new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: .3, depthWrite: false });
function bmZones(slot) {
  const R = slot >= 0 ? ROOMS[slot] : null, key = R && BM.held ? slot + '|' + (BM.held.kind === 'func' ? BM.held.key : '') + '|' + clinicSt.uuid : '';
  if (BM.zKey === key) return;
  BM.zKey = key;
  if (BM.zones) { scene.remove(BM.zones); BM.zones = null; }
  if (!key || R.type === 'lab') return;
  const g = BM.zones = new THREE.Group(); scene.add(g);
  bmClearZones(R, BM.held.kind === 'func' ? BM.held.key : null).forEach(b => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b.x2 - b.x1, b.z2 - b.z1), bmZoneMat);
    m.rotation.x = -Math.PI / 2; m.position.set((b.x1 + b.x2) / 2, .025, (b.z1 + b.z2) / 2); g.add(m);
  });
}
// un fotograma del modo muebles: fantasma y etiqueta. Devuelve si un clic haría algo
function bmFurnFrame(tip) {
  bmGhost(-1);
  const show = (txt, ok, info) => { tip.textContent = txt; tip.classList.remove('hidden'); tip.classList.toggle('no', !ok && !info); tip.style.left = BM.mouse.x + 'px'; tip.style.top = BM.mouse.y + 'px'; };
  BM.fState = null;
  if (BM.at) { const c = slotCenter(BM.at[0]), v = new THREE.Vector3(c.x + BM.at[1], 0, c.z + BM.at[2]).project(camera); BM.mouse.x = (v.x + 1) / 2 * innerWidth; BM.mouse.y = (1 - v.y) / 2 * innerHeight; }
  const i = BM.mouse.inside ? bmSlotAt(BM.mouse.x, BM.mouse.y) : -1;
  if (i < 0 && !BM.held) { bmFurnGhost(false); bmZones(-1); tip.classList.add('hidden'); return false; }
  const px = bmHit.x, pz = bmHit.z, H = BM.held;
  bmZones(H ? i : -1);
  if (H) {
    if (i < 0) { bmFurnGhost(false); show('Fuera de la clínica', false); return false; }
    const c = slotCenter(i), lx = Math.round((px - c.x) * 4) / 4, lz = Math.round((pz - c.z) * 4) / 4;
    const why = bmFurnWhy(i, lx, lz, H);
    bmFurnGhost(true, c.x + lx, c.z + lz, H.ry, why ? 0xe2463b : 0x3fe0ff);
    const name = H.kind === 'func' ? FUNC_NAMES[H.key] : MUEBLES[H.id].n;
    show(why || (H.kind === 'new' ? `${name} · ${MUEBLES[H.id].c} 💰` : `Dejar ${name} aquí`), !why);
    BM.fState = why ? null : { slot: i, lx, lz };
    return !why;
  }
  bmFurnGhost(false);
  const f = bmFurnAt(i, px, pz); BM.hoverF = f;
  if (!f) { tip.classList.add('hidden'); return false; }
  if (f.kind === 'decor') { const M = MUEBLES[f.e.id]; show(`${M.i} ${M.n} · clic: mover · Supr: vender (+${Math.round(M.c * BM_SELL)} 💰)`, true); }
  else show(`${FUNC_NAMES[f.key]} · clic: mover`, true);
  return true;
}
