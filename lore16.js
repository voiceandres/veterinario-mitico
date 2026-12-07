/* lore16.js · arreglos 7-12 noche: G4 colisiones y G5 distancia a los puestos.
   (G2, carteles, está en engine.js: sharpSign y SIGN_BACK)
   G4: - cada criatura choca con un radio según su tamaño real (antes 0,5 fijo: el unicornio se te metía en la cámara)
       - las mascotas de los clientes y de los aldeanos también chocan
       - aldeanos, clientes y criaturas se paran si te tienen delante en vez de atravesarte
       - rocas del pie de la montaña con colisión
   G5: una franja invisible delante de cada puesto para que no te metas bajo el toldo; compras desde ~1,9 m, viendo cartel y tendero */

/* ---------------- G4: radio según el tamaño ---------------- */
const _b16 = new THREE.Box3(), _s16 = new THREE.Vector3(), _v16 = new THREE.Vector3();
function colR16(m, min = .35) {
  const u = m.userData;
  if (u.colR16 == null) {
    _b16.setFromObject(m); _b16.getSize(_s16);
    u.colR16 = isFinite(_s16.x) ? clamp(Math.max(_s16.x, _s16.z) * .42, min, 2.2) : min;
  }
  return u.colR16;
}
const _updCircles16 = updateCircleColliders;
updateCircleColliders = function () {
  _updCircles16();
  // criaturas sueltas: radio real (el de 0,5 se queda, este lo amplía)
  for (const c of critters) if (c.kind === 'wander' && c.m.visible !== false) COL.circles.push({ x: c.m.position.x, z: c.m.position.z, r: colR16(c.m, .5) });
  // mascotas de los clientes (no en la camilla)
  for (const p of patients) if (p.mesh && p.mesh.parent && p.state !== 'treat') {
    p.mesh.getWorldPosition(_v16); COL.circles.push({ x: _v16.x, z: _v16.z, r: Math.min(colR16(p.mesh, .3), .6) });
  }
  // mascotas que pasean con los aldeanos
  for (const w of walkers) { const pet = w.p.userData.pet; if (pet && pet.visible !== false) { pet.getWorldPosition(_v16); COL.circles.push({ x: _v16.x, z: _v16.z, r: Math.min(colR16(pet, .3), .6) }); } }
};

/* ---------------- G4: no atravesar al jugador ---------------- */
// ¿está el jugador justo delante (a menos de `near` y en la dirección en la que va)?
function playerAhead16(pos, dir, near) {
  if (mode !== 'play' || driving) return false;
  const dx = player.x - pos.x, dz = player.z - pos.z, d = Math.hypot(dx, dz);
  if (d > near) return false;
  if (!dir) return true;
  const l = Math.hypot(dir.x, dir.z) || 1;
  return (dx * dir.x + dz * dir.z) / (l * d || 1) > .2;
}
// clientes: esperan si te tienen delante
const _stepWalk16 = stepWalk;
stepWalk = function (p, dt) {
  if (p.path && p.path.length && env16() !== 'lab' && !/[?&]no16w/.test(location.search)) {
    const tgt = p.path[0], o = p.owner.position;
    // espera como mucho 1 s; si sigues ahí (p. ej. plantado en la puerta), pasa y el empujón te aparta
    if (p.pass16 > 0) p.pass16 -= dt;
    else if (playerAhead16(o, { x: tgt.x - o.x, z: tgt.z - o.z }, .95)) {
      p.wait16 = (p.wait16 || 0) + dt;
      if (p.wait16 < 1) return false;
      p.wait16 = 0; p.pass16 = 2;
    } else p.wait16 = 0;
  }
  return _stepWalk16(p, dt);
};
const env16 = () => { try { return currentEnv(); } catch (e) { return 'town'; } };
// aldeanos y criaturas: tras moverse, si se han metido en tu sitio, vuelven atrás
const _updTown16 = updTown;
updTown = function (dt, t) {
  const before = new Map();
  walkers.forEach(w => before.set(w, [w.p.position.x, w.p.position.z]));
  critters.forEach(c => { if (c.kind === 'wander') before.set(c, [c.m.position.x, c.m.position.z]); });
  _updTown16(dt, t);
  if (mode !== 'play' || driving) return;
  walkers.forEach(w => {
    const b = before.get(w), p = w.p.position;
    if (w.pass16 > 0) { w.pass16 -= dt; return; }
    if (b && playerAhead16(p, { x: p.x - b[0], z: p.z - b[1] }, .85)) {
      w.wait16 = (w.wait16 || 0) + dt;
      if (w.wait16 > 1.5) { w.wait16 = 0; w.pass16 = 2; return; }
      p.x = b[0]; p.z = b[1]; w.wait = Math.max(w.wait || 0, .4);
    } else w.wait16 = 0;
  });
  critters.forEach(c => {
    if (c.kind !== 'wander') return;
    const b = before.get(c), p = c.m.position, r = colR16(c.m, .5) + .4;
    if (b && playerAhead16(p, { x: p.x - b[0], z: p.z - b[1] }, r)) { p.x = b[0]; p.z = b[1]; c.tgt.copy(p); c.t = rnd(1, 3); }
  });
};

/* ---------------- G4: rocas del pie de la montaña ---------------- */
// (world.js las pone sin colisión; las que están a la altura del terreno estorban de verdad)
(function () {
  const _rock = rock;
  rock = function (st, x, z, s, y) { _rock(st, x, z, s, y); if (y == null && COL && COL.town) colBox(COL.town, x, z, s * 1.3, s * 1.3, 'rock16'); };
})();

/* ---------------- G5: distancia a los puestos ---------------- */
function stallStandoff16() {
  const L = COL.town; if (!L) return;
  for (let i = L.length - 1; i >= 0; i--) if (L[i].tag === 'g5') L.splice(i, 1);
  // franja delante del mostrador: de 0,7 a 1,55 m del centro → el jugador se queda a ~1,9 m
  const band = (x, z, ry, w, from, to) => {
    const mid = (from + to) / 2, dep = to - from, fx = Math.sin(ry), fz = Math.cos(ry);
    const odd = Math.abs(fx) > .5;
    colBox(L, x + fx * mid, z + fz * mid, odd ? dep : w, odd ? w : dep, 'g5');
  };
  STALL_DEFS.forEach(d => band(d.x, d.z, d.ry, d.board ? 2.6 : 3.1, d.board ? .1 : .7, 1.55));
  band(10, 11, 0, 3.2, .7, 1.55);            // frutas del valle
  band(38 - 1.8, -13 + 3.2, 0, 3.1, .5, 1.05); // mostrador de la carpintería
}
const _buildStalls16 = buildStalls;
buildStalls = function (st, dyn, L) { _buildStalls16(st, dyn, L); stallStandoff16(); };

/* ---------------- depuración ?col16 ?pat16 ---------------- */
if (/[?&]pat16/.test(location.search)) setInterval(() => { if (mode === 'play') console.log('PAT16 t=' + T.toFixed(1) + ' jug=' + player.x.toFixed(1) + ',' + player.z.toFixed(1) + ' ' + patients.map(p => p.state + '@' + p.owner.position.x.toFixed(1) + ',' + p.owner.position.z.toFixed(1) + '/' + p.path.length).join(' ')); }, 2000);
(function () {
  if (!/[?&]col16/.test(location.search)) return;
  const _dh = debugHooks;
  debugHooks = function () {
    _dh();
    later(() => {
      const g5 = COL.town.filter(c => c.tag === 'g5').length, rk = COL.town.filter(c => c.tag === 'rock16').length;
      updateCircleColliders();
      console.log('COL16 g5=' + g5 + ' rocas=' + rk + ' circulos=' + COL.circles.length + ' radios=' + critters.filter(c => c.kind === 'wander').map(c => colR16(c.m, .5).toFixed(2)).join(','));
      // empuja al jugador contra el puesto de la herrería y mide dónde se queda
      teleport(8.0, 19.5, -Math.PI / 2);
      for (let i = 0; i < 60; i++) { player.x += .05; collide(player, .35); }
      console.log('COL16 herreria x=' + player.x.toFixed(2) + ' (centro 9.5)');
    }, 1500);
  };
})();
