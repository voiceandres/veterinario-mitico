'use strict';
/* =====================================================================
   lore23 · «Gráficos mejorados by Andrés» (13-12)
   Criaturas low poly facetadas estilo «≈100 tris»: formas redondeadas con
   caras planas, cabeza grande, ojos enormes y brillantes, barriga crema,
   cuernos y garras oscuros. Mismas piezas animables que buildCreature
   (root, wings, tail, tent, heads, snake, mouth) para que todo lo demás
   siga funcionando. Se activa en Ajustes → Gráficos (CFG.hd23).
   Depuración: ?zoo23 (todas las especies en fila), ?hd23=1|0
   ===================================================================== */

/* ---------- 1. geometrías base (caras planas + color por cara) ---------- */
const G23 = (() => {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // color por cara: leve variación para que cada faceta se lea
  const faceCols = (g, amp = .1) => {
    const n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 3) { const k = 1 - amp / 2 + rnd() * amp; for (let j = 0; j < 9; j++) c[i * 3 + j] = k; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
  };
  const flat = (g, jit = 0, amp) => {
    g = g.index ? g.toNonIndexed() : g;
    if (jit) {   // mismo desplazamiento para vértices que coinciden → sin grietas
      const p = g.attributes.position, map = {};
      for (let i = 0; i < p.count; i++) {
        const k = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3);
        const d = map[k] || (map[k] = [(rnd() - .5) * jit, (rnd() - .5) * jit, (rnd() - .5) * jit]);
        p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
      }
    }
    g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.computeVertexNormals(); g.computeBoundingSphere();
    return faceCols(g, amp);
  };
  const horn = (() => {   // cuerno curvo hacia atrás
    const g = new THREE.ConeGeometry(.5, 1, 5, 4); g.translate(0, .5, 0);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) - y * y * .9); }
    return flat(g);
  })();
  return {
    ball: flat(new THREE.IcosahedronGeometry(.5, 1), .045),     // 80 caras: cuerpos y cabezas
    gem: flat(new THREE.IcosahedronGeometry(.5, 0), .03),       // 20 caras: patas, hocicos, detalles
    eye: flat(new THREE.IcosahedronGeometry(.5, 1), 0, .02),    // ojos: sin deformar
    cone: flat(new THREE.ConeGeometry(.5, 1, 5, 1).translate(0, .5, 0)),
    leg: flat(new THREE.CylinderGeometry(.5, .42, 1, 6, 1)),
    horn,
    smile: flat(new THREE.TorusGeometry(.5, .09, 3, 7, Math.PI).rotateZ(Math.PI), 0, 0),
    ring: flat(new THREE.TorusGeometry(.5, .1, 3, 8), 0, 0),
    flat,
  };
})();

// tubo facetado que sigue una línea y se estrecha (colas, cuellos, tentáculos)
function sweep23(pts, r0, r1, sides = 5) {
  const P = pts.map(p => new THREE.Vector3(...p)), n = P.length, rings = [];
  let up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const t = new THREE.Vector3().subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
    if (Math.abs(t.dot(up)) > .95) up = new THREE.Vector3(1, 0, 0);
    const a = new THREE.Vector3().crossVectors(t, up).normalize(), b = new THREE.Vector3().crossVectors(a, t).normalize();
    const r = r0 + (r1 - r0) * (i / (n - 1)), ring = [];
    for (let s = 0; s < sides; s++) { const an = s / sides * Math.PI * 2; ring.push(P[i].clone().addScaledVector(a, Math.cos(an) * r).addScaledVector(b, Math.sin(an) * r)); }
    rings.push(ring);
  }
  const v = [], push = (...q) => q.forEach(p => v.push(p.x, p.y, p.z));
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < sides; s++) {
    const a = rings[i][s], b = rings[i][(s + 1) % sides], c = rings[i + 1][s], d = rings[i + 1][(s + 1) % sides];
    push(a, c, b, b, c, d);
  }
  const first = P[0], last = P[n - 1];
  for (let s = 0; s < sides; s++) { push(first, rings[0][s], rings[0][(s + 1) % sides]); push(last, rings[n - 1][(s + 1) % sides], rings[n - 1][s]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  const c = new Float32Array(v.length); for (let i = 0; i < v.length; i += 9) { const k = .93 + ((i * 7919) % 13) / 100; for (let j = 0; j < 9; j++) c[i + j] = k; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeBoundingSphere();
  return g;
}
// lámina con picos (alas de murciélago, aletas): abanico de puntos desde el hombro
function fan23(pts) {
  const v = [], o = pts[0];
  for (let i = 1; i < pts.length - 1; i++) v.push(...o, ...pts[i], ...pts[i + 1]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  const c = new Float32Array(v.length); for (let i = 0; i < v.length; i += 9) { const k = i % 18 ? .9 : 1.04; for (let j = 0; j < 9; j++) c[i + j] = k; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}
const SWEEP23 = {};
const sw23 = (key, pts, r0, r1, sides) => SWEEP23[key] || (SWEEP23[key] = sweep23(pts, r0, r1, sides));

/* ---------- 2. materiales ---------- */
const MAT23 = {};
function m23(c, o = {}) {
  if (c && c.isMaterial) return c;
  const k = c + '|' + (o.e || 0) + '|' + (o.ds ? 1 : 0) + '|' + (o.basic ? 1 : 0);
  if (!MAT23[k]) MAT23[k] = o.basic ? new THREE.MeshBasicMaterial({ color: c })
    : new THREE.MeshLambertMaterial({ color: c, vertexColors: true, flatShading: true, emissive: o.e ? c : 0, emissiveIntensity: o.e || 0, side: o.ds ? THREE.DoubleSide : THREE.FrontSide });
  return MAT23[k];
}
// pieza: geometría + color + posición + escala (+ giro x,y,z)
function pc23(parent, geo, col, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, mo) {
  const m = new THREE.Mesh(geo, m23(col, mo));
  m.position.set(x, y, z); m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); m.rotation.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}

/* ---------- 3. constructor ---------- */
function buildCreature23(f, color, opts = {}) {
  const rainbow = color === 'rainbow', glow = opts.glow && !rainbow;
  const lum = rainbow ? .6 : (() => { const c = new THREE.Color(color); return c.r * .3 + c.g * .59 + c.b * .11; })();
  const M = rainbow ? RB[0] : (glow ? m23(color, { e: .3 }) : color);
  const D = rainbow ? RB[1] : shade(color, .72);
  const L = rainbow ? RB[2] : lighten(color, .3);
  const B = rainbow ? RB[2] : mix(color, 0xffe4bd, lum > .8 ? .35 : .68);         // barriga crema
  const SN = rainbow ? RB[0] : mix(color, 0xffd6a8, .2);
  const K = lum < .22 ? 0x9a8f86 : 0x4a2219;                                        // cuernos y garras
  const A = opts.accent != null ? (opts.glow ? m23(opts.accent, { e: .45 }) : opts.accent) : (rainbow ? RB[2] : mix(color, 0xffa52e, .55));
  const IRIS = 0xd2731e;
  const g = new THREE.Group(), root = grp(g);
  const P = { root, wings: [], tail: [], tent: [], heads: [], snake: [], mouth: null };
  const G = G23;

  // ojo grande: contorno oscuro, iris ámbar, pupila y dos brillos
  const eye = (h, x, y, z, s, ry, iris = IRIS) => {
    const e = grp(h, x, y, z); e.rotation.y = ry;
    pc23(e, G.eye, 0x2a130a, 0, 0, 0, s * .86, s, s * .4);
    pc23(e, G.eye, iris, 0, -s * .1, s * .09, s * .66, s * .72, s * .3);
    pc23(e, G.eye, 0x1c0b05, 0, -s * .02, s * .15, s * .4, s * .48, s * .24);
    pc23(e, G.gem, 0xffffff, -s * .16, s * .22, s * .24, s * .28, s * .3, s * .1, 0, 0, 0, { basic: true });
    pc23(e, G.gem, 0xffffff, s * .14, -s * .24, s * .22, s * .12, s * .12, s * .06, 0, 0, 0, { basic: true });
  };
  const eyes = (h, sp, y, z, s, turn = .38, iris) => { eye(h, -sp, y, z, s, -turn, iris); eye(h, sp, y, z, s, turn, iris); };
  const smile = (h, y, z, w = .07) => pc23(h, G.smile, 0x3a160c, 0, y, z, w, w, w * .5, 0, 0, 0, { basic: true });
  const claws = (par, x, y, z, n = 3, s = 1) => { for (let i = 0; i < n; i++) pc23(par, G.cone, K, x + (i - (n - 1) / 2) * .045 * s, y, z, .035 * s, .07 * s, .035 * s, Math.PI / 2 - .2, 0, 0); };
  // patas traseras sentadas (muslo + pie con garras)
  const haunch = (sx, x, y, z, s = 1) => {
    pc23(root, G.ball, M, sx * x, y, z, .24 * s, .26 * s, .32 * s, 0, sx * .15, 0);
    pc23(root, G.gem, M, sx * (x + .01), .045, z + .14 * s, .14 * s, .09, .2 * s);
    claws(root, sx * (x + .01), .03, z + .25 * s, 3, s);
  };
  const frontLeg = (sx, x, z, hgt, col = M, s = 1, cl = true) => {
    pc23(root, G.leg, col, sx * x, hgt / 2, z, .1 * s, hgt, .1 * s);
    pc23(root, G.gem, col, sx * x, .04, z + .03, .13 * s, .08, .15 * s);
    if (cl) claws(root, sx * x, .03, z + .1, 3, s * .85);
  };

  let headPos, tailPos, bodyTop, halfW = .22, wingY, wingZ = -.06;
  switch (f.body) {
    case 'lizard':
      pc23(root, G.ball, M, 0, .4, 0, .5, .58, .54, -.22);                       // cuerpo (hijo 0: lo mide el arnés)
      pc23(root, G.ball, B, 0, .38, .17, .32, .44, .24, -.25);                    // barriga
      [-1, 1].forEach(s => { haunch(s, .19, .2, -.04); frontLeg(s, .11, .2, .26); });
      headPos = new THREE.Vector3(0, .84, .1); tailPos = new THREE.Vector3(0, .16, -.26); bodyTop = .62; wingY = .6; break;
    case 'feline':
      pc23(root, G.ball, M, 0, .42, 0, .46, .56, .5, -.25);
      pc23(root, G.ball, B, 0, .42, .16, .3, .42, .22, -.28);
      [-1, 1].forEach(s => { haunch(s, .18, .2, -.05, .95); frontLeg(s, .1, .19, .3); });
      headPos = new THREE.Vector3(0, .86, .12); tailPos = new THREE.Vector3(0, .2, -.24); bodyTop = .66; wingY = .64; break;
    case 'bird':
      pc23(root, G.ball, M, 0, .48, 0, .52, .56, .54, -.12);
      pc23(root, G.ball, B, 0, .44, .17, .34, .4, .24, -.1);
      [-1, 1].forEach(s => {
        pc23(root, G.leg, ACC.beak, s * .1, .12, .02, .05, .24, .05);
        for (let i = -1; i <= 1; i++) pc23(root, G.cone, ACC.beak, s * .1 + i * .04, .02, .06, .03, .12, .03, Math.PI / 2, i * .4, 0);
      });
      headPos = new THREE.Vector3(0, .9, .1); tailPos = new THREE.Vector3(0, .5, -.24); bodyTop = .72; wingY = .58; wingZ = -.02; halfW = .24; break;
    case 'horse':
      pc23(root, G.ball, M, 0, .56, 0, .5, .48, .8);
      pc23(root, G.ball, B, 0, .46, .04, .34, .26, .56);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
        pc23(root, G.leg, M, sx * .15, .22, sz * .25, .16, .36, .16);
        pc23(root, G.gem, D, sx * .15, .05, sz * .25 + .01, .19, .11, .2);
      });
      root.add(new THREE.Mesh(sw23('hneck2', [[0, .6, .24], [0, .76, .34], [0, .9, .4]], .18, .15, 6), m23(M)));
      headPos = new THREE.Vector3(0, .98, .44); tailPos = new THREE.Vector3(0, .66, -.4); bodyTop = .78; wingY = .72; wingZ = .05; halfW = .22; break;
    case 'blob':
      pc23(root, G.ball, M, 0, .66, 0, .82, .78, .76);
      pc23(root, G.ball, M, 0, 1.06, -.06, .56, .5, .54);
      pc23(root, G.gem, D, 0, 1.3, -.08, .26, .16, .26);
      [[-.26, .95, .2], [.22, 1.12, .1], [.3, .75, .28], [-.08, 1.25, .12]].forEach(([x, y, z]) => pc23(root, G.gem, L, x, y, z, .1, .1, .06));
      eyes(root, .17, .76, .33, .2, .3);
      smile(root, .56, .37, .09);
      headPos = null; tailPos = new THREE.Vector3(0, .5, -.3); bodyTop = 1.3; halfW = .36;
      P.mouth = grp(root, 0, .56, .38); break;
    case 'snake':
      for (let i = 0; i < 7; i++) { const s = .26 - i * .024; P.snake.push(pc23(root, G.ball, i % 3 === 1 ? D : M, 0, s * .45, .32 - i * .15, s, s * .85, .24)); }
      root.add(new THREE.Mesh(sw23('sneck', [[0, .1, .38], [0, .26, .48], [0, .42, .52]], .13, .11, 6), m23(M)));
      pc23(root, G.ball, B, 0, .26, .52, .14, .3, .1, -.3);
      headPos = new THREE.Vector3(0, .5, .56); tailPos = new THREE.Vector3(0, .1, -.72); bodyTop = .28; halfW = .13; wingY = .2; break;
    case 'fox':
      pc23(root, G.ball, M, 0, .38, 0, .38, .5, .44, -.25);
      pc23(root, G.ball, ACC.white, 0, .44, .14, .24, .32, .16, -.3);
      [-1, 1].forEach(s => { haunch(s, .15, .18, -.04, .8); frontLeg(s, .08, .16, .24, D, .8, false); });
      headPos = new THREE.Vector3(0, .76, .1); tailPos = new THREE.Vector3(0, .2, -.2); bodyTop = .6; halfW = .18; wingY = .55; break;
    case 'plesio':
      pc23(root, G.ball, M, 0, .34, 0, .64, .4, .92);
      pc23(root, G.ball, B, 0, .24, .04, .46, .16, .7);
      [[-.14, .5, -.1], [.12, .52, .12], [0, .54, -.3]].forEach(([x, y, z]) => pc23(root, G.gem, D, x, y, z, .14, .1, .14));
      root.add(new THREE.Mesh(sw23('pneck2', [[0, .4, .32], [0, .68, .5], [0, .98, .66], [0, 1.2, .78], [0, 1.32, .84]], .21, .14, 6), m23(M)));
      headPos = new THREE.Vector3(0, 1.4, .9); tailPos = new THREE.Vector3(0, .34, -.42); bodyTop = .52; halfW = .3; wingY = .3; break;
    default:
      return null;
  }
  wingY = wingY == null ? bodyTop - .02 : wingY;

  let headTop = null;
  const headType = f.ex.includes('hydra') ? 'none' : f.head;
  // cabezas (también las usa la hidra en pequeño)
  const makeHead = (h, type, sc = 1) => {
    let top = .2;
    const hs = (x, y, z) => [x * sc, y * sc, z * sc];
    if (type === 'dragon') {
      pc23(h, G.ball, M, 0, 0, 0, .54 * sc, .46 * sc, .48 * sc);
      pc23(h, G.ball, SN, ...hs(0, -.1, .2), .3 * sc, .2 * sc, .24 * sc);
      pc23(h, G.gem, K, ...hs(-.05, -.07, .32), .03 * sc); pc23(h, G.gem, K, ...hs(.05, -.07, .32), .03 * sc);
      [-1, 1].forEach(s => { pc23(h, G.cone, M, ...hs(s * .25, .04, -.04), .12 * sc, .2 * sc, .05 * sc, 0, 0, -s * 1.25); pc23(h, G.cone, A, ...hs(s * .27, .04, -.03), .06 * sc, .12 * sc, .03 * sc, 0, 0, -s * 1.25); });
      eyes(h, .115 * sc, .03 * sc, .19 * sc, .15 * sc); smile(h, -.14 * sc, .325 * sc, .045 * sc);
      top = .2 * sc; return { top, mouth: hs(0, -.12, .34) };
    }
    if (type === 'lion') {
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; pc23(h, G.gem, D, Math.sin(a) * .24, Math.cos(a) * .22, -.06, .2, .2, .14, 0, 0, -a); }
      pc23(h, G.ball, M, 0, 0, .04, .46, .42, .42);
      pc23(h, G.ball, B, 0, -.1, .2, .24, .16, .18);
      pc23(h, G.gem, K, 0, -.05, .29, .06, .045, .04);
      [-1, 1].forEach(s => pc23(h, G.cone, M, s * .16, .18, .02, .09, .1, .06, 0, 0, -s * .4));
      eyes(h, .1, .04, .19, .13); smile(h, -.15, .27, .045);
      return { top: .26, mouth: [0, -.12, .3] };
    }
    if (type === 'eagle' || type === 'bird') {
      const hc = type === 'eagle' ? L : M;
      pc23(h, G.ball, hc, 0, 0, 0, .44, .42, .42);
      const bk = pc23(h, G.cone, ACC.beak, 0, -.04, .17, type === 'eagle' ? .15 : .11, .2, type === 'eagle' ? .12 : .08, 1.75, 0, 0);
      if (type === 'eagle') pc23(h, G.gem, ACC.beak, 0, -.1, .3, .06, .06, .05);
      eyes(h, .11, .05, .16, .14, .4); bk.scale.y = type === 'eagle' ? .22 : .16;
      return { top: .2, mouth: [0, -.05, .3] };
    }
    if (type === 'horse') {
      pc23(h, G.ball, M, 0, .03, 0, .44, .42, .44);
      pc23(h, G.ball, SN, 0, -.09, .2, .3, .22, .26);
      pc23(h, G.gem, D, -.06, -.09, .33, .035); pc23(h, G.gem, D, .06, -.09, .33, .035);
      eyes(h, .13, .07, .15, .15, .55); smile(h, -.15, .335, .04);
      [-1, 1].forEach(s => pc23(h, G.cone, M, s * .12, .18, -.06, .08, .15, .05, -.2, 0, -s * .3));
      if (f.ex.includes('mane')) for (let i = 0; i < 5; i++) pc23(h, G.gem, A, 0, .2 - i * .1, -.18 - i * .05, .12, .16, .14, .3);
      return { top: .22, mouth: [0, -.1, .34] };
    }
    if (type === 'fox') {
      pc23(h, G.ball, M, 0, 0, 0, .42, .36, .38);
      pc23(h, G.cone, M, 0, -.06, .16, .1, .2, .09, 1.57, 0, 0);
      pc23(h, G.ball, ACC.white, 0, -.09, .1, .3, .14, .22);
      pc23(h, G.gem, K, 0, -.05, .36, .04);
      [-1, 1].forEach(s => { pc23(h, G.cone, M, s * .12, .14, -.02, .13, .24, .07, 0, 0, -s * .25); pc23(h, G.cone, A, s * .12, .16, .01, .07, .15, .03, 0, 0, -s * .25); });
      eyes(h, .1, .03, .16, .12, .4, 0xffb020);
      return { top: .3, mouth: [0, -.08, .34] };
    }
    if (type === 'plesio') {
      pc23(h, G.ball, M, 0, 0, .04, .42, .36, .46);
      pc23(h, G.ball, SN, 0, -.08, .2, .28, .16, .24);
      eyes(h, .12, .06, .16, .14, .5); smile(h, -.13, .31, .045);
      return { top: .17, mouth: [0, -.08, .34] };
    }
    if (type === 'snake') {
      pc23(h, G.ball, M, 0, 0, .02, .38, .24, .4);
      pc23(h, G.ball, B, 0, -.07, .08, .26, .08, .28);
      eyes(h, .1, .05, .14, .12, .5, 0xe8c21c);
      pc23(h, G.cone, 0xd0302a, 0, -.06, .2, .02, .1, .01, 1.57, 0, 0);
      return { top: .12, mouth: [0, -.03, .22] };
    }
    return null;
  };
  if (headPos && headType !== 'none') {
    const h = grp(root, headPos.x, headPos.y, headPos.z); P.heads.push(h);
    const r = makeHead(h, headType);
    if (r) { headTop = { g: h, y: r.top }; P.mouth = grp(h, ...r.mouth); }
  }
  const topAnchor = headTop || { g: root, y: bodyTop };
  const feathered = f.head === 'eagle' || f.head === 'bird' || f.body === 'bird';

  for (const ex of f.ex) {
    switch (ex) {
      case 'wings': [-1, 1].forEach(s => {
        const w = grp(root, s * halfW * .7, wingY, wingZ); w.userData.s = s; w.rotation.y = -s * .35;
        if (feathered) {   // ala de plumas: abanico de plumas largas
          pc23(w, G.ball, M, s * .12, .02, 0, .3, .2, .24, 0, 0, s * .35);
          for (let i = 0; i < 3; i++) pc23(w, G.gem, i === 2 ? A : (i ? D : M), s * (.26 + i * .05), -.02 - i * .07, -.04 - i * .03, .38 - i * .04, .07, .16, 0, s * .2, -s * (.1 + i * .3));
        } else {           // ala de murciélago: hueso + membrana con picos
          w.add(new THREE.Mesh(sw23('wbone' + s, [[0, 0, 0], [s * .22, .24, -.05], [s * .5, .3, -.12]], .04, .025, 4), m23(M)));
          const mem = new THREE.Mesh(fan23([[0, 0, 0], [s * .22, .24, -.05], [s * .5, .3, -.12], [s * .44, .06, -.16], [s * .34, .1, -.12], [s * .3, -.08, -.12], [s * .2, .02, -.08], [s * .08, -.1, -.04]]), m23(A, { ds: true }));
          mem.castShadow = true; w.add(mem);
          pc23(w, G.cone, K, s * .5, .3, -.12, .03, .07, .03, 0, 0, -s * 1);
        }
        P.wings.push(w);
      }); break;
      case 'horns': [-1, 1].forEach(s => pc23(topAnchor.g, G.horn, K, s * .13, topAnchor.y - .04, -.05, .1, .24, .1, -.15, 0, -s * .25)); break;
      case 'horn': {
        const hh = pc23(topAnchor.g, G.cone, ACC.gold, 0, topAnchor.y - .02, .08, .07, .34, .07, .45, 0, 0, { e: .3 });
        hh.material = m23(ACC.gold, { e: .3 }); break;
      }
      case 'crest': for (let i = -1; i <= 1; i++) pc23(topAnchor.g, G.horn, A, i * .06, topAnchor.y - .04, -.04 - Math.abs(i) * .03, .06, .24 - Math.abs(i) * .05, .06, -.1, 0, -i * .3); break;
      case 'crown': for (let i = -1; i <= 1; i++) pc23(topAnchor.g, G.cone, ACC.red, i * .07, topAnchor.y - .03, -.02, .07, i ? .1 : .15, .06); break;
      case 'tail': {   // cola que se enrosca hacia arriba, punta de flecha
        const t = grp(root, tailPos.x, tailPos.y, tailPos.z);
        t.add(new THREE.Mesh(sw23('tail', [[0, 0, 0], [0, -.04, -.18], [.02, -.04, -.36], [.06, .04, -.52], [.06, .18, -.6], [.03, .3, -.54], [.01, .32, -.44]], .13, .035, 6), m23(M)));
        pc23(t, G.gem, A, .01, .34, -.42, .12, .07, .14); P.tail.push(t); break;
      }
      case 'tuft': {
        const t = grp(root, tailPos.x, tailPos.y, tailPos.z);
        t.add(new THREE.Mesh(sw23('tuft', [[0, 0, 0], [0, .02, -.2], [0, .14, -.36], [0, .32, -.42]], .05, .03, 5), m23(M)));
        pc23(t, G.gem, D, 0, .36, -.42, .14, .16, .14); P.tail.push(t); break;
      }
      case 'tailHair': {
        const t = grp(root, tailPos.x, tailPos.y, tailPos.z);
        t.add(new THREE.Mesh(sw23('thair', [[0, .02, 0], [0, -.04, -.14], [0, -.22, -.22], [0, -.44, -.2]], .1, .03, 5), m23(A)));
        pc23(t, G.gem, A, 0, -.12, -.18, .14, .2, .14); P.tail.push(t); break;
      }
      case 'feathers': {
        const t = grp(root, tailPos.x, tailPos.y, tailPos.z);
        [-1, 0, 1].forEach(i => { const m = new THREE.Mesh(sw23('fea', [[0, 0, 0], [0, .06, -.22], [0, .18, -.42], [0, .34, -.5]], .07, .02, 4), m23(i ? M : A)); m.rotation.y = i * .35; m.scale.x = 1.6; t.add(m); });
        P.tail.push(t); break;
      }
      case 'snakeTail': {
        const t = grp(root, tailPos.x, tailPos.y, tailPos.z);
        t.add(new THREE.Mesh(sw23('stail', [[0, 0, 0], [0, .02, -.18], [0, .16, -.3], [0, .34, -.28]], .07, .06, 5), m23(ACC.snake)));
        const sh = grp(t, 0, .4, -.24); pc23(sh, G.ball, ACC.snake, 0, 0, 0, .16, .12, .18);
        eyes(sh, .05, .02, .07, .06, .5, 0xe8c21c); P.tail.push(t); break;
      }
      case 'goat': {
        const gg = grp(root, .13, bodyTop - .02, -.08);
        gg.add(new THREE.Mesh(sw23('gneck', [[0, 0, 0], [0, .14, .02], [0, .24, .06]], .07, .06, 5), m23(ACC.goat)));
        const hd = grp(gg, 0, .3, .08);
        pc23(hd, G.ball, ACC.goat, 0, 0, 0, .22, .22, .26); pc23(hd, G.gem, lighten(ACC.goat, .3), 0, -.05, .12, .12, .1, .12);
        [-1, 1].forEach(s => pc23(hd, G.horn, 0x5a4a3a, s * .06, .06, -.04, .05, .18, .05, -.4, 0, -s * .3));
        eyes(hd, .06, .03, .09, .07, .5); P.heads.push(gg); break;
      }
      case 'tentacles': for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2 + .3, t = grp(root, Math.sin(a) * .26, .32, Math.cos(a) * .26); t.rotation.y = a;
        t.add(new THREE.Mesh(sw23('tent2', [[0, 0, 0], [0, -.08, .18], [0, -.1, .38], [0, -.03, .54], [0, .1, .6], [0, .19, .53]], .14, .045, 6), m23(i % 2 ? M : D)));
        [.16, .32, .46].forEach(z => pc23(t, G.gem, B, 0, -.1 + z * .06, z, .05, .03, .05));
        P.tent.push(t);
      } break;
      case 'hydra': [-1, 0, 1].forEach(i => {
        const base = headPos || new THREE.Vector3(0, bodyTop, .2);
        const n = grp(root, i * .15, bodyTop - .12, .14); n.rotation.z = -i * .32;
        n.add(new THREE.Mesh(sw23('hyd', [[0, 0, 0], [0, .2, .03], [0, .38, .08]], .09, .07, 5), m23(M)));
        const h = grp(n, 0, .48, .1); makeHead(h, 'dragon', .62);
        P.heads.push(n); if (i === 0) P.mouth = grp(h, 0, -.07, .22);
      }); break;
      case 'sevenTails': for (let i = 0; i < 7; i++) {
        const k = (i - 3) / 3, o = grp(root, tailPos.x, tailPos.y, tailPos.z); o.rotation.y = k * .95; o.rotation.x = .25 + (1 - Math.abs(k)) * .3;
        const t = grp(o);
        t.add(new THREE.Mesh(sw23('kit', [[0, 0, 0], [0, .03, -.16], [0, .12, -.32], [0, .26, -.42]], .07, .1, 5), m23(M)));
        pc23(t, G.ball, A, 0, .3, -.44, .16, .18, .16); P.tail.push(t);
      } break;
      case 'flippers': [[-1, .24], [1, .24], [-1, -.26], [1, -.26]].forEach(([sd, z]) => {
        const w = grp(root, sd * halfW, .26, z); w.userData.s = sd;
        pc23(w, G.gem, D, sd * .18, 0, 0, .38, .06, .2, 0, sd * .2, 0); pc23(w, G.gem, D, sd * .34, 0, -.05, .16, .05, .14);
        P.wings.push(w);
      }); break;
      case 'mane': if (headType !== 'horse') for (let i = 0; i < 4; i++) pc23(topAnchor.g, G.gem, A, 0, topAnchor.y - .02 - i * .06, -.12 - i * .07, .1, .13, .12, .3); break;
    }
  }
  if (!P.mouth) P.mouth = grp(root, 0, bodyTop, .4);
  g.userData.parts = P; g.userData.ph = Math.random() * 10; g.userData.hd23 = true;
  return g;
}

/* ---------- 4. enganche: solo con el ajuste activado ---------- */
const Q23 = new URLSearchParams(location.search);
if (Q23.has('hd23')) { CFG.hd23 = Q23.get('hd23') !== '0'; }
CFG_DEF.hd23 = false;
const _buildCreature23 = buildCreature;
buildCreature = function (f, color, opts) {
  if (CFG.hd23) { try { const m = buildCreature23(f, color, opts); if (m) return m; } catch (e) { console.warn('hd23', e); } }
  return _buildCreature23(f, color, opts);
};
for (const k in thumbCache) delete thumbCache[k];

/* ---------- 5. ajuste «✨ Gráficos mejorados by Andrés» ---------- */
const _openSettings23 = openSettings;
openSettings = function (back) {
  _openSettings23(back);
  const sh = $('#sSh'); if (!sh) return;
  const lab = document.createElement('label');
  lab.innerHTML = `<span>✨ Gráficos mejorados <i style="opacity:.7">by Andrés</i><br><small style="opacity:.6">Criaturas low poly facetadas. Recarga el juego al cambiarlo.</small></span> <input type="checkbox" id="sHd23" ${CFG.hd23 ? 'checked' : ''}>`;
  sh.closest('label').after(lab);
  $('#sHd23').onchange = () => {
    CFG.hd23 = $('#sHd23').checked; saveCfg();
    const inGame = S && mode !== 'menu' && !S.ended;
    if (inGame) localStorage.setItem(SAVE_KEY, JSON.stringify(S));
    mode = 'menu';
    sessionStorage.setItem('vm_go23', inGame ? 'seguir' : 'menu');
    location.reload();
  };
};
(function () {
  const _dh = debugHooks;
  debugHooks = function () {
    const go = sessionStorage.getItem('vm_go23');
    if (go) {
      sessionStorage.removeItem('vm_go23');
      if (go === 'seguir') { startGame(false); later(() => toast(CFG.hd23 ? '✨ Gráficos mejorados by Andrés: activados.' : 'Gráficos clásicos activados.', 'good'), 500); }
      return;
    }
    _dh();
    if (Q23.has('zoo23')) zoo23();
    if (Q23.has('hdclick23') && !sessionStorage.getItem('hdc23')) { sessionStorage.setItem('hdc23', 1); S.money = 4321; later(() => { openSettings(); $('#sHd23').click(); }, 300); }
  };
})();

/* ---------- 6. depuración: ?zoo23[=var] → estudio de fotos con todas en fila ---------- */
function zoo23() {
  const list = SP_IDS.map(sp => ({ sp, color: ESPECIES[sp].base }));
  if (Q23.get('zoo23') === 'var') { list.length = 0; VARIANTES.forEach(v => list.push({ sp: Q23.get('sp') || 'dragon', color: v.hex })); }
  const people = Q23.get('zoo23') === 'gente';
  if (Q23.get('zoo23') === 'mix') { list.length = 0; [['lizard','eagle',['wings','tuft']],['horse','dragon',['horn','mane','tailHair']],['bird','bird',['crown','snakeTail']],['fox','lion',['wings','sevenTails']],['snake','fox',['horns']]].forEach(([b,h,ex]) => list.push({ sp: 'dragon', color: 0x3a9a6a, f: { body: b, head: h, ex } })); }
  const C = 5, R = Math.ceil(list.length / C), cw = 300, ch = 300, W = cw * C, H = ch * R;
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(W, H); r.shadowMap.enabled = true; r.setScissorTest(true);
  const ry = Number(Q23.get('ry') || .6);
  updRainbow(1);
  list.forEach((c, i) => {
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0xf6e6d6);
    sc.add(new THREE.HemisphereLight(0xfff1e0, 0x9a7a66, .6));
    const sun = new THREE.DirectionalLight(0xffffff, .75); sun.position.set(2.5, 5, 4); sun.castShadow = true; sc.add(sun);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(1.2, 24), new THREE.MeshLambertMaterial({ color: 0xe8cdb6 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
    const sp = ESPECIES[c.sp];
    const m = people ? makePerson([{}, { coat: 0x5a1a2a, beard: true, glasses: true, hatStyle: 1 }, { hatStyle: 0 }, { hatStyle: 2, hairStyle: 1 }, { hatStyle: 3 }, { hatStyle: -1, hairStyle: 2 }, { hatStyle: -1, hairStyle: 3, beard: true }, { coat: 0x2a4a6a }, { skin: 0x9a948a, hair: 0x9a948a, pants: 0x9a948a, shirt: 0x9a948a, cloak: 0x9a948a, coat: 0x9a948a, hatStyle: 1 }, { glasses: true }][i]) : buildCreature(c.f || sp.f, c.color, { accent: sp.accent, glow: sp.glow }); m.rotation.y = ry; sc.add(m);
    const box = new THREE.Box3().setFromObject(m), ctr = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3()).length();
    const cam = new THREE.PerspectiveCamera(30, 1, .05, 50); cam.position.set(ctr.x, ctr.y + sz * .35, ctr.z + sz * 1.85); cam.lookAt(ctr);
    const x = (i % C) * cw, y = H - (Math.floor(i / C) + 1) * ch;
    r.setViewport(x, y, cw, ch); r.setScissor(x, y, cw, ch); r.render(sc, cam);
  });
  const img = document.createElement('img'); img.src = r.domElement.toDataURL();
  img.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;object-fit:contain;z-index:99999;background:#f6e6d6';
  document.body.appendChild(img);
}

/* =====================================================================
   7. Gráficos mejorados (2): personas, árboles, terreno y casas
   Todo bajo el mismo interruptor CFG.hd23.
   ===================================================================== */
const CYL23 = {};
const cyl23 = (rt, rb, sides = 7) => CYL23[rt + '|' + rb + '|' + sides] || (CYL23[rt + '|' + rb + '|' + sides] = G23.flat(new THREE.CylinderGeometry(rt * .5, rb * .5, 1, sides, 1), .0, .08));
// sin colores por vértice: para lo que se funde con mergeGroup (que no copia el color)
const MATNV23 = {};
function mnv23(c) { return MATNV23[c] || (MATNV23[c] = new THREE.MeshLambertMaterial({ color: c, flatShading: true })); }
function pnv23(parent, geo, col, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mnv23(col)); m.position.set(x, y, z); m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); m.rotation.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
// ojo suelto (personas)
function eye23(h, x, y, z, s, ry, iris, flat) {
  const e = grp(h, x, y, z); e.rotation.y = ry;
  if (flat != null) { pc23(e, G23.eye, flat, 0, 0, 0, s * .8, s, s * .4); return e; }
  pc23(e, G23.eye, 0x24120a, 0, 0, 0, s * .8, s, s * .4);
  pc23(e, G23.eye, iris, 0, -s * .1, s * .09, s * .6, s * .66, s * .3);
  pc23(e, G23.gem, 0xffffff, -s * .16, s * .2, s * .22, s * .3, s * .3, s * .1, 0, 0, 0, { basic: true });
  return e;
}

/* ---------- personas ---------- */
function makePerson23(o = {}) {
  const g = new THREE.Group();
  const skin = o.skin ?? pick(SKIN), hair = o.hair ?? pick(HAIR), tunic = o.shirt ?? pick(TUNIC), cloak = o.cloak ?? pick(CLOAK), pants = o.pants ?? pick(PANTS);
  const statue = o.skin != null && o.skin === o.hair && o.hair === o.pants;
  const G = G23, body = grp(g);
  const legL = grp(body, -.14, .8, 0), legR = grp(body, .14, .8, 0);
  [legL, legR].forEach(l => { pc23(l, cyl23(1, .82, 6), pants, 0, -.4, 0, .24, .8, .26); pc23(l, G.gem, statue ? pants : 0x3a2416, 0, -.76, .06, .26, .16, .38); });
  pc23(body, cyl23(.84, 1), tunic, 0, 1.18, 0, .64, .84, .44);
  pc23(body, cyl23(.9, 1.15), shade(tunic, .88), 0, .72, 0, .68, .34, .48);
  pc23(body, cyl23(1, 1), statue ? tunic : 0x3a2414, 0, .88, 0, .68, .1, .47);
  pc23(body, G.gem, statue ? tunic : ACC.gold, 0, .88, .24, .12, .1, .06);
  pc23(body, G.gem, lighten(tunic, .3), 0, 1.53, .17, .34, .12, .1);
  if (o.coat) {
    pc23(body, cyl23(.92, 1.12), o.coat, 0, 1.0, 0, .72, .64, .48);
    pc23(body, G.gem, statue ? o.coat : ACC.gold, .18, 1.24, .24, .1, .1, .06);
  } else if (o.hasCloak ?? Math.random() < .65) {
    pc23(body, G.ball, cloak, 0, 1.5, -.03, .7, .22, .48);
    pc23(body, cyl23(.86, 1.06, 6), cloak, 0, 1.1, -.22, .68, .82, .1);
  }
  const armL = grp(body, -.39, 1.5, 0), armR = grp(body, .39, 1.5, 0);
  [armL, armR].forEach(a => {
    pc23(a, G.ball, o.coat ?? tunic, 0, -.04, 0, .26, .26, .28);
    pc23(a, cyl23(1, .88, 6), o.coat ?? tunic, 0, -.32, 0, .22, .7, .24);
    pc23(a, cyl23(1, 1, 6), lighten(o.coat ?? tunic, .25), 0, -.64, 0, .24, .1, .26);
    pc23(a, G.ball, skin, 0, -.75, 0, .18, .18, .18);
  });
  const head = grp(body, 0, 1.6, 0); head.scale.setScalar(1.22);
  pc23(head, cyl23(1, 1, 6), skin, 0, .02, 0, .18, .12, .18);
  pc23(head, G.ball, skin, 0, .32, 0, .58, .58, .54);
  const ef = statue ? shade(skin, .7) : null, iris = pick([0x6b3a1e, 0x3a6a8a, 0x4a6a32, 0x2a1a10]);
  eye23(head, -.115, .32, .23, .14, -.28, iris, ef); eye23(head, .115, .32, .23, .14, .28, iris, ef);
  pc23(head, G.gem, shade(hair, .8), -.11, .44, .24, .11, .03, .04, 0, 0, .1); pc23(head, G.gem, shade(hair, .8), .11, .44, .24, .11, .03, .04, 0, 0, -.1);
  pc23(head, G.gem, shade(skin, .9), 0, .26, .28, .07, .08, .07);
  pc23(head, G.smile, statue ? shade(skin, .7) : 0x8a3a2a, 0, .18, .26, .045, .045, .022, 0, 0, 0, { basic: !statue });
  pc23(head, G.gem, skin, -.28, .31, 0, .07, .13, .1); pc23(head, G.gem, skin, .28, .31, 0, .07, .13, .1);
  const style = o.hairStyle ?? rint(0, 3);
  pc23(head, G.ball, hair, 0, .5, -.03, .62, .38, .58);
  pc23(head, G.ball, hair, 0, .38, -.17, .58, .4, .26);
  if (style === 1) pc23(head, G.ball, hair, 0, .22, -.22, .56, .6, .18);
  if (style === 2) pc23(head, G.ball, hair, 0, .74, -.13, .24, .22, .24);
  if (style === 3) { pc23(head, G.ball, hair, -.27, .36, -.02, .13, .36, .46); pc23(head, G.ball, hair, .27, .36, -.02, .13, .36, .46); }
  if (o.beard ?? (!o.coat && Math.random() < .35)) pc23(head, G.ball, hair, 0, .1, .17, .38, .24, .2);
  if (o.glasses ?? Math.random() < .2) { [-1, 1].forEach(sx => pc23(head, G.ring, ACC.gold, sx * .11, .33, .28, .14, .14, .1)); pc23(head, G.gem, ACC.gold, 0, .34, .29, .06, .02, .02); }
  const hat = o.hatStyle ?? (o.coat ? -1 : rint(0, 4));
  if (hat === 0) { pc23(head, G.ball, cloak, 0, .55, -.04, .66, .36, .62); pc23(head, G.cone, cloak, 0, .62, -.12, .4, .42, .4, -.5); }
  else if (hat === 1) { pc23(head, cyl23(1, 1, 9), cloak, 0, .57, 0, .9, .05, .9); pc23(head, cyl23(.86, 1, 8), cloak, 0, .74, 0, .5, .32, .5); pc23(head, cyl23(1, 1, 8), statue ? cloak : ACC.gold, 0, .63, 0, .52, .06, .52); }
  else if (hat === 2) { pc23(head, G.ball, 0xeadfc6, 0, .54, -.02, .64, .36, .58); pc23(head, G.ball, 0xeadfc6, -.28, .34, -.03, .12, .4, .44); pc23(head, G.ball, 0xeadfc6, .28, .34, -.03, .12, .4, .44); }
  else if (hat === 3) { pc23(head, cyl23(1, .94, 7), shade(tunic, .7), 0, .7, 0, .54, .34, .5); pc23(head, cyl23(1, 1, 7), 0x3a2414, 0, .55, 0, .56, .08, .52); }
  const anchor = grp(body, .33, 1.6, -.02);
  g.userData = { body, legL, legR, armL, armR, head, anchor, walk: 0, seed: ++personSeed, hd23: true };
  return g;
}

/* ---------- árboles y pinos: se construyen como siempre y se cambia la pieza ---------- */
const LEAF23 = [0x5aa04a, 0x66ad4c, 0x4f9444, 0x78b450, 0x8cbc52];
const PINE23 = [0x2f7040, 0x3a7e46, 0x2a6438];
function swapAdded23(st, n0, fn) {
  const added = st.children.slice(n0); if (!added.length) return;
  const trunk = added[0]; added.forEach(c => st.remove(c)); fn(trunk);
}
function tree23(st, x, y, z, s) {
  const r = hash2(x * 1.3, z * .7);
  pnv23(st, cyl23(.62, 1, 6), 0x7a5233, x, y + 1.1 * s, z, .44 * s, 2.2 * s, .44 * s, 0, r * 3, 0);
  const c1 = LEAF23[Math.floor(r * LEAF23.length)], c2 = shade(c1, 1.12), c3 = shade(c1, .9);
  pnv23(st, G23.ball, c1, x, y + 2.7 * s, z, 2.5 * s, 2.0 * s, 2.4 * s, 0, r * 6, 0);
  pnv23(st, G23.ball, c2, x + .3 * s, y + 3.5 * s, z - .2 * s, 1.7 * s, 1.5 * s, 1.7 * s, 0, r * 4, 0);
  pnv23(st, G23.ball, c3, x - .7 * s, y + 2.3 * s, z + .5 * s, 1.4 * s, 1.2 * s, 1.4 * s, 0, r * 2, 0);
  pnv23(st, G23.ball, c2, x + .8 * s, y + 2.2 * s, z + .3 * s, 1.2 * s, 1.0 * s, 1.2 * s);
}
function pine23(st, x, y, z, s) {
  const r = hash2(x * .9, z * 1.7), c = PINE23[Math.floor(r * PINE23.length)];
  pnv23(st, cyl23(.6, 1, 5), 0x6a4428, x, y + .7 * s, z, .34 * s, 1.4 * s, .34 * s);
  for (let i = 0; i < 4; i++) pnv23(st, G23.cone, i % 2 ? shade(c, 1.12) : c, x, y + (1.0 + i * .78) * s, z, (2.5 - i * .52) * s, (1.5 - i * .14) * s, (2.5 - i * .52) * s, 0, i * .6 + r, 0);
}

/* ---------- terreno: tono por cara ---------- */
function terrain23() {
  const col = terrainMesh && terrainMesh.geometry.attributes.color; if (!col) return;
  const P = terrainMesh.geometry.attributes.position, c = new THREE.Color(), hsl = {};
  for (let i = 0; i < col.count; i += 3) {
    c.setRGB(col.getX(i), col.getY(i), col.getZ(i)); c.getHSL(hsl);
    const k = hash2(P.getX(i) * .37 + i * .001, P.getZ(i) * .53);
    const warm = hsl.h > .15 && hsl.h < .45 ? -.012 : 0;               // verdes un pelín más cálidos
    c.setHSL(hsl.h + warm, Math.min(1, hsl.s * 1.22), Math.min(1, hsl.l * (.86 + k * .22)));
    for (let j = 0; j < 3; j++) col.setXYZ(i + j, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
}

/* ---------- casas y suelos: texturas menos pixeladas (menos contraste, filtro suave) ---------- */
const SOFT23 = new WeakSet();
function soften23(t, k = .28) {
  if (!t || !t.isTexture || SOFT23.has(t) || !t.image || !t.image.getContext) return;
  SOFT23.add(t);
  const cv = t.image, x = cv.getContext('2d'), d = x.getImageData(0, 0, cv.width, cv.height), a = d.data;
  let r = 0, gg = 0, b = 0; const n = a.length / 4;
  for (let i = 0; i < a.length; i += 4) { r += a[i]; gg += a[i + 1]; b += a[i + 2]; }
  r /= n; gg /= n; b /= n;
  for (let i = 0; i < a.length; i += 4) {
    a[i] = Math.min(255, (r + (a[i] - r) * k) * 1.03); a[i + 1] = gg + (a[i + 1] - gg) * k; a[i + 2] = (b + (a[i + 2] - b) * k) * .97;
  }
  x.putImageData(d, 0, 0);
  t.magFilter = THREE.LinearFilter; if (t.generateMipmaps) t.minFilter = THREE.LinearMipmapLinearFilter; else t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
}
function softenAll23(obj) { for (const k in obj) { const v = obj[k]; if (v && v.isTexture) soften23(v, /timber|Beam|wood/i.test(k) ? .55 : .28); else if (v && typeof v === 'object') for (const k2 in v) if (v[k2] && v[k2].isTexture) soften23(v[k2]); } }

/* ---------- enganches (solo con el ajuste) ---------- */
if (CFG.hd23) {
  makePerson = makePerson23;
  const _tree23 = tree, _pine23 = pine;
  tree = function (st, list, x, z, s = 1, y = 0) {
    const n0 = st.children.length, res = _tree23.apply(this, arguments);
    swapAdded23(st, n0, tr => tree23(st, tr.position.x, tr.position.y - .9 * s, tr.position.z, s));
    return res;
  };
  pine = function (st, x, z, s = 1) {
    const n0 = st.children.length, res = _pine23.apply(this, arguments);
    swapAdded23(st, n0, tr => pine23(st, tr.position.x, tr.position.y - .6 * s, tr.position.z, s));
    return res;
  };
  const _buildTerrain23 = buildTerrain;
  buildTerrain = function () { const r = _buildTerrain23.apply(this, arguments); try { terrain23(); } catch (e) { console.warn('terrain23', e); } return r; };
  try { softenAll23(TEX); if (typeof TEX22 !== 'undefined') softenAll23(TEX22); if (typeof CTEX !== 'undefined') softenAll23(CTEX); } catch (e) { console.warn('soften23', e); }
  // mergeGroup no copia los colores por vértice: lo que lleve material con vertexColors pasa a su versión sin ellos
  const _mg23 = mergeGroup;
  mergeGroup = function (src) {
    src.traverse(o => { if (o.isMesh && o.material && o.material.vertexColors && !o.userData.keep) { const m = o.material; o.material = m.userData.nv23 || (m.userData.nv23 = Object.assign(m.clone(), { vertexColors: false })); } });
    return _mg23.apply(this, arguments);
  };
}
