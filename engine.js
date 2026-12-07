'use strict';
/* =========================================================
   VETERINARIO MÍTICO · motor (render, texturas, colisiones,
   criaturas, personas, partículas, terreno)
   ========================================================= */
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
// aleatorio con semilla (para que el pueblo sea siempre igual)
let _seed = 12345;
const srand = () => { _seed = (_seed * 16807) % 2147483647; return (_seed - 1) / 2147483646; };
const srnd = (a, b) => a + srand() * (b - a);

/* ---------------- RENDER ---------------- */
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fd0ff);
scene.fog = new THREE.Fog(0x8fd0ff, 140, 650);
const camera = new THREE.PerspectiveCamera(75, 1, .05, 1200);
camera.rotation.order = 'YXZ';

const hemi = new THREE.HemisphereLight(0xfff1dc, 0x4a3a2a, .75);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, .8);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 160 });
sun.shadow.bias = -.0015;
scene.add(sun); scene.add(sun.target);

/* ---------------- TEXTURAS PIXEL ---------------- */
function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.NearestMipmapLinearFilter; }
  return t;
}
function noiseFill(x, w, h, base, vars, n = 400, s = 1) {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { x.fillStyle = pick(vars); x.fillRect(Math.floor(Math.random() * w), Math.floor(Math.random() * h), s, s); }
}
const TEX = {
  wood: canvasTex(64, 64, (x) => {
    const cols = ['#9a643a', '#8a5830', '#a46c40', '#7e5029'];
    for (let r = 0; r < 8; r++) {
      x.fillStyle = cols[r % 4]; x.fillRect(0, r * 8, 64, 8);
      for (let k = 0; k < 18; k++) { x.fillStyle = Math.random() < .5 ? '#00000014' : '#ffffff10'; x.fillRect(Math.floor(Math.random() * 64), r * 8 + 1 + Math.floor(Math.random() * 6), rint(3, 10), 1); }
      x.fillStyle = '#4a2e18'; x.fillRect(0, r * 8 + 7, 64, 1);
      const cut = (r * 23) % 64; x.fillRect(cut, r * 8, 1, 8); x.fillRect((cut + 32) % 64, r * 8, 1, 8);
    }
  }),
  wall: canvasTex(32, 32, (x) => {
    x.fillStyle = '#2f5257'; x.fillRect(0, 0, 32, 32);
    x.fillStyle = '#35595e'; for (let i = 0; i < 32; i += 8) x.fillRect(i, 0, 3, 32);
    for (let i = 0; i < 30; i++) { x.fillStyle = '#ffffff0a'; x.fillRect(rint(0, 31), rint(0, 31), 1, 1); }
    x.fillStyle = '#e9c27a22'; for (let i = 4; i < 32; i += 8) for (let j = 4; j < 32; j += 8) x.fillRect(i, j, 1, 1);
  }),
  wainscot: canvasTex(32, 32, (x) => {
    x.fillStyle = '#6b4428'; x.fillRect(0, 0, 32, 32);
    x.fillStyle = '#5a3820'; x.fillRect(0, 0, 32, 2); x.fillRect(0, 30, 32, 2);
    x.fillStyle = '#7a4e2e'; x.fillRect(3, 5, 10, 22); x.fillRect(19, 5, 10, 22);
    x.fillStyle = '#4a2e18'; x.fillRect(3, 26, 10, 1); x.fillRect(19, 26, 10, 1); x.fillRect(12, 5, 1, 22); x.fillRect(28, 5, 1, 22);
  }),
  wallMint: canvasTex(32, 32, (x) => {
    x.fillStyle = '#cfe6d6'; x.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#c4ddcb' : '#d8eddf'; x.fillRect(i * 8, j * 8, 8, 8); }
    x.fillStyle = '#b4cfbb'; for (let i = 0; i < 32; i += 8) { x.fillRect(i, 0, 1, 32); x.fillRect(0, i, 32, 1); }
  }),
  tileWhite: canvasTex(32, 32, (x) => {
    x.fillStyle = '#9fb4b8'; x.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i * 3 + j) % 5 ? '#e8f0f0' : '#dce8ea'; x.fillRect(i * 8 + 1, j * 8 + 1, 7, 7); }
  }),
  straw: canvasTex(16, 16, (x) => noiseFill(x, 16, 16, '#d8b85a', ['#c8a84a', '#e8c86a', '#b8983a'], 120)),
  ashlar: canvasTex(64, 64, (x) => {
    x.fillStyle = '#6e665c'; x.fillRect(0, 0, 64, 64);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 4; c++) {
      const w = 22, o = (r % 2) * 11;
      x.fillStyle = pick(['#b8ad9a', '#a89e8a', '#c2b8a4', '#aea390', '#9e9482']);
      x.fillRect(c * w + o + 1, r * 16 + 1, w - 2, 14);
      x.fillStyle = '#ffffff14'; x.fillRect(c * w + o + 1, r * 16 + 1, w - 2, 2);
      x.fillStyle = '#00000018'; x.fillRect(c * w + o + 1, r * 16 + 13, w - 2, 2);
    }
  }),
  ashlarDark: canvasTex(64, 64, (x) => {
    x.fillStyle = '#2a2430'; x.fillRect(0, 0, 64, 64);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 4; c++) { const w = 22, o = (r % 2) * 11; x.fillStyle = pick(['#4a4250', '#40384a', '#524a5a']); x.fillRect(c * w + o + 1, r * 16 + 1, w - 2, 14); }
    for (let i = 0; i < 10; i++) { x.fillStyle = '#5aff9a22'; x.fillRect(rint(0, 63), rint(0, 63), 1, rint(2, 6)); }
  }),
  timber: canvasTex(64, 64, (x) => {
    noiseFill(x, 64, 64, '#efe4c8', ['#e6d9b8', '#f6eed8'], 300);
    x.fillStyle = '#4a2e18';
    x.fillRect(0, 0, 64, 5); x.fillRect(0, 59, 64, 5); x.fillRect(0, 0, 5, 64); x.fillRect(30, 0, 5, 64);
    for (let i = 0; i < 26; i++) { x.fillRect(5 + i, 5 + i * 2, 4, 3); x.fillRect(57 - i, 5 + i * 2, 4, 3); }
  }),
  plasterLime: canvasTex(32, 32, (x) => noiseFill(x, 32, 32, '#f0e8d6', ['#e8dfca', '#f6f0e2', '#e2d8c0'], 200)),
  shingle: canvasTex(32, 32, (x) => {
    x.fillStyle = '#3e2a1c'; x.fillRect(0, 0, 32, 32);
    for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) { x.fillStyle = pick(['#7a5232', '#6a4628', '#86603c', '#5e3e22']); x.fillRect(c * 8 + (r % 2) * 4, r * 4, 7, 3); }
  }),
  plaster: canvasTex(32, 32, (x) => noiseFill(x, 32, 32, '#efe2c4', ['#e4d4b2', '#f6ecd4', '#ddcca8'], 220)),
  plasterPink: canvasTex(32, 32, (x) => noiseFill(x, 32, 32, '#e9b8a6', ['#deab98', '#f2c6b6', '#d49c8a'], 220)),
  plasterBlue: canvasTex(32, 32, (x) => noiseFill(x, 32, 32, '#a9c8d8', ['#9cbccd', '#b7d4e2', '#90b0c2'], 220)),
  plasterYellow: canvasTex(32, 32, (x) => noiseFill(x, 32, 32, '#efd48a', ['#e2c67a', '#f6de9a', '#d8ba6c'], 220)),
  plasterGreen: canvasTex(32, 32, (x) => noiseFill(x, 32, 32, '#b8d4a0', ['#aac892', '#c4dead', '#9cbc86'], 220)),
  brick: canvasTex(32, 32, (x) => {
    x.fillStyle = '#7a6a5e'; x.fillRect(0, 0, 32, 32);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) {
      x.fillStyle = pick(['#a4543e', '#b0603f', '#94483a', '#a85a44']);
      x.fillRect(c * 16 + (r % 2) * 8 + 1, r * 8 + 1, 14, 6);
    }
  }),
  stone: canvasTex(64, 64, (x) => {
    x.fillStyle = '#5e5a54'; x.fillRect(0, 0, 64, 64);
    for (let r = 0; r < 8; r++) for (let c = -1; c < 9; c++) {
      const w = 8, o = (r % 2) * 4;
      x.fillStyle = pick(['#9c968c', '#a8a296', '#8e887e', '#b2ab9e', '#958f84']);
      x.fillRect(c * w + o + 1, r * 8 + 1, w - 2, 6);
      x.fillStyle = '#ffffff18'; x.fillRect(c * w + o + 1, r * 8 + 1, w - 2, 1);
    }
  }),
  roof: canvasTex(32, 32, (x) => {
    x.fillStyle = '#7a2a1e'; x.fillRect(0, 0, 32, 32);
    for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) {
      x.fillStyle = pick(['#b4442e', '#a83c28', '#c04e34', '#9c3826']);
      x.fillRect(c * 8 + (r % 2) * 4, r * 4, 7, 3);
      x.fillStyle = '#00000030'; x.fillRect(c * 8 + (r % 2) * 4, r * 4 + 3, 7, 1);
    }
  }),
  roofSlate: canvasTex(32, 32, (x) => {
    x.fillStyle = '#2a2a38'; x.fillRect(0, 0, 32, 32);
    for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) { x.fillStyle = pick(['#3e3e52', '#46465c', '#383848']); x.fillRect(c * 8 + (r % 2) * 4, r * 4, 7, 3); }
  }),
  labWall: canvasTex(32, 32, (x) => {
    x.fillStyle = '#2c2238'; x.fillRect(0, 0, 32, 32);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { x.fillStyle = pick(['#3a2e4a', '#342842', '#40324f']); x.fillRect(c * 16 + (r % 2) * 8 + 1, r * 8 + 1, 14, 6); }
    for (let i = 0; i < 12; i++) { x.fillStyle = '#5aff9a22'; x.fillRect(rint(0, 31), rint(0, 31), 1, rint(1, 4)); }
  }),
  labFloor: canvasTex(32, 32, (x) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#4a4258' : '#5a5268'; x.fillRect(i * 16, j * 16, 16, 16); }
    x.fillStyle = '#2a2430'; x.fillRect(0, 0, 32, 1); x.fillRect(0, 16, 32, 1); x.fillRect(0, 0, 1, 32); x.fillRect(16, 0, 1, 32);
    x.fillStyle = '#6a1a2a55'; x.fillRect(20, 6, 5, 3); x.fillRect(22, 9, 2, 2);
  }),
  tile: canvasTex(32, 32, (x) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#e8e4da' : '#d8d2c4'; x.fillRect(i * 8, j * 8, 8, 8); }
  }),
  dirt: canvasTex(32, 32, (x) => noiseFill(x, 32, 32, '#b89a6a', ['#a88a5c', '#c4a878', '#9c7e52'], 260)),
  fabric: canvasTex(16, 16, (x) => { x.fillStyle = '#9a3a4a'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#d88a4a'; x.fillRect(2, 2, 12, 12); x.fillStyle = '#9a3a4a'; x.fillRect(4, 4, 8, 8); x.fillStyle = '#f2d27a'; x.fillRect(7, 7, 2, 2); }),
  bark: canvasTex(16, 16, (x) => { x.fillStyle = '#6b4a2e'; x.fillRect(0, 0, 16, 16); for (let i = 0; i < 16; i += 3) { x.fillStyle = '#58391f'; x.fillRect(i, 0, 1, 16); } }),
};

/* ---------------- MATERIALES ---------------- */
const BOX = new THREE.BoxGeometry(1, 1, 1);
const CONE = new THREE.ConeGeometry(.05, .32, 5);
const matCache = {};
function mat(hex, e = 0) {
  if (typeof hex !== 'number') return hex;
  const k = hex + '|' + e;
  if (!matCache[k]) matCache[k] = new THREE.MeshLambertMaterial({ color: hex, emissive: e ? hex : 0, emissiveIntensity: e || 0 });
  return matCache[k];
}
// material con textura que se repite en coordenadas de mundo (escala = repeticiones por metro)
function tmat(texName, scale = .5, tint = 0xffffff) {
  const k = 't|' + texName + '|' + scale + '|' + tint;
  if (!matCache[k]) { const m = new THREE.MeshLambertMaterial({ map: TEX[texName], color: tint }); m.userData.wuv = scale; matCache[k] = m; }
  return matCache[k];
}
function bx(parent, w, h, d, col, x = 0, y = 0, z = 0, e = 0) {
  const m = new THREE.Mesh(BOX, mat(col, e));
  m.scale.set(w, h, d); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
function shade(hex, k) { const c = new THREE.Color(hex); c.r = Math.min(1, c.r * k); c.g = Math.min(1, c.g * k); c.b = Math.min(1, c.b * k); return c.getHex(); }
function lighten(hex, t) { const c = new THREE.Color(hex); c.lerp(new THREE.Color(0xffffff), t); return c.getHex(); }
function mix(a, b, t) { const c = new THREE.Color(a); c.lerp(new THREE.Color(b), t); return c.getHex(); }
const hexCss = h => h === 'rainbow' ? 'linear-gradient(90deg,#ff5f5f,#ffd23a,#5fe39a,#79a8ff,#d27bff)' : '#' + new THREE.Color(h).getHexString();

const RB = [0, 1, 2].map(() => new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x222222 }));
function updRainbow(t) { RB.forEach((m, i) => m.color.setHSL((t * .15 + i * .12) % 1, .8, i === 2 ? .75 : .55)); }

// cartel con texto nítido
function signTex(text, o = {}) {
  const w = o.w || 512, h = o.h || 96;
  const t = canvasTex(w, h, (x) => {
    x.fillStyle = o.border || '#3a2614'; x.fillRect(0, 0, w, h);
    x.fillStyle = o.bg || '#e9a23b'; x.fillRect(6, 6, w - 12, h - 12);
    x.fillStyle = o.fg || '#2a1a10';
    x.font = `${o.weight || 700} ${o.size || Math.floor(h * .5)}px "Pixelify Sans", "Trebuchet MS", sans-serif`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const lines = String(text).split('\n');
    lines.forEach((l, i) => x.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * (o.size || h * .5) * 1.1));
  }, false);
  return sharpSign(t);
}
// G2: los carteles se veían como ruido de lejos (Nearest sin mipmaps). Mipmaps + anisotropía; de cerca siguen pixelados
function sharpSign(t) {
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.needsUpdate = true; return t;
}
function signMesh(parent, text, w, h, x, y, z, ry = 0, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: signTex(text, o), emissive: o.glow ? 0xffffff : 0, emissiveIntensity: o.glow || 0 }));
  if (o.glow) m.material.emissiveMap = m.material.map;
  m.material.polygonOffset = true; m.material.polygonOffsetFactor = -3; m.material.polygonOffsetUnits = -3;
  // G2: dorso de madera para que el cartel no desaparezca al verlo por detrás
  const b = new THREE.Mesh(m.geometry, SIGN_BACK); b.rotation.y = Math.PI; b.position.z = -.005; m.add(b);
  m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
}
const SIGN_BACK = new THREE.MeshLambertMaterial({ color: 0x5a3820 });
function picTex(w, h, draw) { return sharpSign(canvasTex(w, h, draw, false)); }
function picMesh(parent, tex, w, h, x, y, z, ry = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
}

/* ---------------- FUSIÓN DE GEOMETRÍA ESTÁTICA ---------------- */
// junta todas las mallas de un grupo por material (menos llamadas de dibujo)
function mergeGroup(src) {
  src.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(src.matrixWorld).invert();
  const buckets = new Map();
  src.traverse(o => { if (o.isMesh && !o.userData.keep) { if (!buckets.has(o.material)) buckets.set(o.material, []); buckets.get(o.material).push(o); } });
  const out = new THREE.Group();
  buckets.forEach((meshes, material) => {
    const geos = []; let total = 0;
    for (const m of meshes) {
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
      geos.push(g); total += g.attributes.position.count;
    }
    const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2);
    let o = 0;
    const wuv = material.userData.wuv;
    for (const g of geos) {
      const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv ? g.attributes.uv.array : null, n = g.attributes.position.count;
      pos.set(P, o * 3); nor.set(N, o * 3);
      for (let i = 0; i < n; i++) {
        if (wuv) {
          const nx = Math.abs(N[i * 3]), ny = Math.abs(N[i * 3 + 1]), nz = Math.abs(N[i * 3 + 2]);
          const px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2];
          let u, v;
          if (ny >= nx && ny >= nz) { u = px; v = pz; } else if (nx >= nz) { u = pz; v = py; } else { u = px; v = py; }
          uv[(o + i) * 2] = u * wuv; uv[(o + i) * 2 + 1] = v * wuv;
        } else if (U) { uv[(o + i) * 2] = U[i * 2]; uv[(o + i) * 2 + 1] = U[i * 2 + 1]; }
      }
      o += n; g.dispose();
    }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    bg.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    bg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    bg.computeBoundingSphere();
    const mesh = new THREE.Mesh(bg, material); mesh.castShadow = true; mesh.receiveShadow = true;
    out.add(mesh);
  });
  return out;
}

/* ---------------- COLISIONES ---------------- */
const COL = { town: [], clinic: [], lab: [], house: [], dyn: [], circles: [] };   // circles: gente y criaturas {x,z,r}
function colBox(list, x, z, w, d, tag) { list.push({ x1: x - w / 2, x2: x + w / 2, z1: z - d / 2, z2: z + d / 2, tag }); }
// caja + colisión a la vez
function wall(parent, list, w, h, d, col, x, y, z, e = 0) { const m = bx(parent, w, h, d, col, x, y, z, e); colBox(list, x, z, w, d); return m; }
function collide(p, r) {
  const all = [COL.town, COL.clinic, COL.lab, COL.house, COL.dyn];
  for (let it = 0; it < 2; it++) for (const L of all) for (const c of L) {
    if (c.off) continue;
    const cx = clamp(p.x, c.x1, c.x2), cz = clamp(p.z, c.z1, c.z2);
    let dx = p.x - cx, dz = p.z - cz; const d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 < 1e-8) { // dentro: sal por el lado más cercano
        const o = [p.x - c.x1, c.x2 - p.x, p.z - c.z1, c.z2 - p.z]; const m = Math.min(...o);
        if (m === o[0]) p.x = c.x1 - r; else if (m === o[1]) p.x = c.x2 + r; else if (m === o[2]) p.z = c.z1 - r; else p.z = c.z2 + r;
      } else { const d = Math.sqrt(d2); p.x = cx + dx / d * r; p.z = cz + dz / d * r; }
    }
  }
  // gente y criaturas: círculos que empujan con suavidad
  for (const c of COL.circles) {
    const dx = p.x - c.x, dz = p.z - c.z, rr = r + c.r, d2 = dx * dx + dz * dz;
    if (d2 < rr * rr && d2 > 1e-6) { const d = Math.sqrt(d2); p.x = c.x + dx / d * rr; p.z = c.z + dz / d * rr; }
  }
  // repasa paredes tras el empujón para no atravesarlas
  for (const L of all) for (const c of L) {
    if (c.off) continue;
    const cx = clamp(p.x, c.x1, c.x2), cz = clamp(p.z, c.z1, c.z2);
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 < r * r && d2 > 1e-8) { const d = Math.sqrt(d2); p.x = cx + dx / d * r; p.z = cz + dz / d * r; }
  }
}

/* ---------------- INTERACTUABLES ---------------- */
const INTERACT = [];   // { mesh, label(), action(), enabled() }
const hitMat = new THREE.MeshBasicMaterial({ visible: false });
function hitbox(parent, w, h, d, x, y, z, def) {
  const m = new THREE.Mesh(BOX, hitMat); m.scale.set(w, h, d); m.position.set(x, y, z); m.userData.keep = true;
  m.userData.it = def; parent.add(m); INTERACT.push(m); return m;
}
function removeInteract(root) { root.traverse(o => { const i = INTERACT.indexOf(o); if (i >= 0) INTERACT.splice(i, 1); }); }

/* ---------------- CRIATURAS ---------------- */
const ACC = { beak: 0xf2b632, horn: 0xefe3c2, eye: 0x141414, gold: 0xf5c542, goat: 0xe6ddc6, snake: 0x4f8a3a, red: 0xd0302a, white: 0xffffff };
function colorOf(sp, v) { const vv = VAR[v]; return vv.hex == null ? ESPECIES[sp].base : vv.hex; }

function buildCreature(f, color, opts = {}) {
  const rainbow = color === 'rainbow';
  const glow = opts.glow && !rainbow;
  const M = rainbow ? RB[0] : (glow ? mat(color, .35) : color);
  const D = rainbow ? RB[1] : shade(color, .68);
  const L = rainbow ? RB[2] : lighten(color, .35);
  const A = opts.accent != null ? (opts.glow ? mat(opts.accent, .5) : opts.accent) : L;
  const g = new THREE.Group();
  const root = grp(g);
  const P = { root, wings: [], tail: [], tent: [], heads: [], snake: [], mouth: null };
  const eyes = (h, sp, y, z, col = ACC.eye, e = 0) => {
    bx(h, .06, .07, .04, col, -sp / 2, y, z, e); bx(h, .06, .07, .04, col, sp / 2, y, z, e);
    if (!e) { bx(h, .025, .025, .02, ACC.white, -sp / 2 + .015, y + .02, z + .02, .5); bx(h, .025, .025, .02, ACC.white, sp / 2 + .015, y + .02, z + .02, .5); }
  };
  let headPos, tailPos, bodyTop, halfW = .22;
  switch (f.body) {
    case 'lizard':
      bx(root, .5, .36, .85, M, 0, .42, 0); bx(root, .38, .06, .66, L, 0, .23, .02);
      for (let i = 0; i < 4; i++) bx(root, .08, .06, .1, D, 0, .62, .3 - i * .2);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { bx(root, .13, .26, .13, D, sx * .19, .13, sz * .27); bx(root, .15, .05, .17, D, sx * .19, .02, sz * .27 + .03); });
      headPos = new THREE.Vector3(0, .66, .52); tailPos = new THREE.Vector3(0, .45, -.42); bodyTop = .6; halfW = .25; break;
    case 'feline':
      bx(root, .48, .4, .8, M, 0, .55, 0); bx(root, .36, .08, .6, L, 0, .36, 0);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { bx(root, .13, .38, .13, D, sx * .17, .19, sz * .28); bx(root, .15, .06, .17, L, sx * .17, .03, sz * .28 + .02); });
      headPos = new THREE.Vector3(0, .8, .46); tailPos = new THREE.Vector3(0, .62, -.4); bodyTop = .75; break;
    case 'bird':
      bx(root, .42, .46, .52, M, 0, .56, 0); bx(root, .3, .3, .1, L, 0, .52, .26);
      bx(root, .06, .3, .06, ACC.beak, -.1, .16, 0); bx(root, .06, .3, .06, ACC.beak, .1, .16, 0);
      bx(root, .12, .03, .14, ACC.beak, -.1, .02, .04); bx(root, .12, .03, .14, ACC.beak, .1, .02, .04);
      headPos = new THREE.Vector3(0, .92, .2); tailPos = new THREE.Vector3(0, .58, -.26); bodyTop = .78; break;
    case 'horse':
      bx(root, .44, .42, .85, M, 0, .72, 0);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { bx(root, .12, .52, .12, M, sx * .15, .26, sz * .3); bx(root, .13, .08, .13, D, sx * .15, .04, sz * .3); });
      headPos = new THREE.Vector3(0, 1.05, .5); tailPos = new THREE.Vector3(0, .85, -.43); bodyTop = .93; break;
    case 'blob':
      bx(root, .7, .6, .65, M, 0, .72, 0); bx(root, .5, .32, .5, M, 0, 1.15, -.04); bx(root, .3, .15, .3, D, 0, 1.36, -.06);
      bx(root, .15, .15, .05, ACC.white, -.16, .78, .33); bx(root, .15, .15, .05, ACC.white, .16, .78, .33);
      bx(root, .07, .09, .03, ACC.eye, -.16, .76, .36); bx(root, .07, .09, .03, ACC.eye, .16, .76, .36);
      for (let i = 0; i < 5; i++) bx(root, .06, .06, .03, L, -.24 + i * .12, .55, .33);
      headPos = null; tailPos = new THREE.Vector3(0, .5, -.3); bodyTop = 1.3; halfW = .35;
      P.mouth = grp(root, 0, .6, .35); break;
    case 'snake':
      for (let i = 0; i < 7; i++) { const s = .22 - i * .02; P.snake.push(bx(root, s, s * .9, .2, i % 2 ? D : M, 0, .12, .38 - i * .17)); }
      bx(root, .16, .32, .16, M, 0, .3, .5); bx(root, .1, .28, .04, L, 0, .3, .58);
      headPos = new THREE.Vector3(0, .5, .58); tailPos = new THREE.Vector3(0, .12, -.8); bodyTop = .25; halfW = .12; break;
    case 'fox': // G13 kitsune: esbelta y baja, pecho blanco
      bx(root, .36, .32, .72, M, 0, .46, 0); bx(root, .26, .14, .3, ACC.white, 0, .44, .26); bx(root, .26, .06, .5, L, 0, .3, 0);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { bx(root, .09, .32, .09, D, sx * .12, .16, sz * .26); bx(root, .1, .05, .13, 0x2a1d16, sx * .12, .02, sz * .26 + .02); });
      headPos = new THREE.Vector3(0, .7, .42); tailPos = new THREE.Vector3(0, .54, -.34); bodyTop = .62; halfW = .18; break;
    case 'plesio': // G10 Nessie: cuerpo plano y cuello largo
      bx(root, .62, .34, .92, M, 0, .36, 0); bx(root, .5, .06, .72, L, 0, .18, 0);
      bx(root, .42, .12, .32, D, 0, .57, -.12); bx(root, .3, .1, .22, D, 0, .58, .2);
      for (let i = 0; i < 5; i++) { const w = .18 - i * .012; const nz = .36 + i * .07 + i * i * .018; bx(root, w, .24, w, M, 0, .5 + i * .2, nz); bx(root, w * .7, .24, .03, L, 0, .5 + i * .2, nz + w / 2); }
      headPos = new THREE.Vector3(0, 1.56, .98); tailPos = new THREE.Vector3(0, .38, -.44); bodyTop = .52; halfW = .3; break;
  }
  let headTop = null;
  const headType = f.ex.includes('hydra') ? 'none' : f.head;
  if (headPos && headType !== 'none') {
    const h = grp(root, headPos.x, headPos.y, headPos.z); P.heads.push(h); let top = .14;
    if (headType === 'dragon') { bx(h, .3, .26, .3, M); bx(h, .22, .14, .24, M, 0, -.04, .25); bx(h, .2, .04, .2, L, 0, -.12, .22); bx(h, .04, .03, .02, ACC.eye, -.06, -.01, .375); bx(h, .04, .03, .02, ACC.eye, .06, -.01, .375); eyes(h, .17, .05, .16); top = .13; P.mouth = grp(h, 0, -.05, .4); }
    else if (headType === 'lion') { bx(h, .54, .52, .16, D, 0, 0, -.06); bx(h, .32, .3, .28, M, 0, 0, .08); bx(h, .16, .12, .12, L, 0, -.06, .26); bx(h, .06, .05, .03, ACC.eye, 0, -.02, .33); eyes(h, .17, .05, .22); bx(h, .08, .1, .06, M, -.13, .17, .06); bx(h, .08, .1, .06, M, .13, .17, .06); top = .26; P.mouth = grp(h, 0, -.08, .34); }
    else if (headType === 'eagle') { bx(h, .26, .28, .28, L); bx(h, .1, .1, .16, ACC.beak, 0, -.03, .2); bx(h, .08, .07, .06, ACC.beak, 0, -.1, .26); eyes(h, .15, .05, .12); top = .14; P.mouth = grp(h, 0, -.05, .3); }
    else if (headType === 'bird') { bx(h, .25, .25, .25, M); bx(h, .09, .07, .14, ACC.beak, 0, -.02, .18); eyes(h, .14, .04, .12); top = .12; P.mouth = grp(h, 0, -.02, .26); }
    else if (headType === 'horse') { bx(h, .2, .36, .2, M, 0, -.2, -.08); bx(h, .22, .22, .4, M, 0, .04, .1); bx(h, .2, .15, .12, L, 0, -.02, .32); bx(h, .03, .03, .02, ACC.eye, -.05, .0, .385); bx(h, .03, .03, .02, ACC.eye, .05, .0, .385); eyes(h, .23, .1, .02); top = .16; P.mouth = grp(h, 0, -.05, .4); if (f.ex.includes('mane')) bx(h, .07, .42, .16, A, 0, -.08, -.2); bx(h, .06, .1, .06, M, -.07, .19, -.04); bx(h, .06, .1, .06, M, .07, .19, -.04); }
    else if (headType === 'fox') { bx(h, .26, .24, .24, M); bx(h, .12, .1, .2, L, 0, -.05, .19); bx(h, .2, .08, .06, ACC.white, 0, -.08, .1); bx(h, .05, .04, .03, ACC.eye, 0, -.02, .3); eyes(h, .14, .04, .12, 0xffb020, .4);
      [-1, 1].forEach(sx => { bx(h, .09, .18, .05, M, sx * .08, .19, -.03); bx(h, .05, .1, .02, A, sx * .08, .17, 0); }); top = .26; P.mouth = grp(h, 0, -.06, .3); }
    else if (headType === 'plesio') { bx(h, .22, .18, .32, M, 0, 0, .06); bx(h, .16, .1, .16, L, 0, -.05, .22); bx(h, .03, .03, .02, ACC.eye, -.04, -.01, .31); bx(h, .03, .03, .02, ACC.eye, .04, -.01, .31); eyes(h, .17, .05, .1); top = .1; P.mouth = grp(h, 0, -.06, .3); }
    else if (headType === 'snake') { bx(h, .24, .15, .3, M); bx(h, .2, .05, .16, L, 0, -.07, .1); eyes(h, .2, .04, .08, 0xffe14a, .6); bx(h, .03, .06, .02, 0xd0302a, 0, -.1, .17); top = .08; P.mouth = grp(h, 0, -.03, .18); }
    headTop = { g: h, y: top };
  }
  const topAnchor = headTop || { g: root, y: bodyTop };
  for (const ex of f.ex) {
    switch (ex) {
      case 'wings': [-1, 1].forEach(s => {
        const w = grp(root, s * halfW, bodyTop - .02, .05); w.userData.s = s;
        bx(w, .55, .05, .07, M, s * .28, 0, 0); bx(w, .5, .03, .38, D, s * .27, -.02, -.17);
        bx(w, .03, .035, .34, M, s * .15, -.01, -.17); bx(w, .03, .035, .3, M, s * .38, -.01, -.15);
        bx(w, .1, .05, .1, A, s * .55, 0, -.02);
        P.wings.push(w);
      }); break;
      case 'horns': bx(topAnchor.g, .06, .18, .06, ACC.horn, -.08, topAnchor.y + .06, -.06).rotation.x = -.55; bx(topAnchor.g, .06, .18, .06, ACC.horn, .08, topAnchor.y + .06, -.06).rotation.x = -.55; break;
      case 'horn': { const c = new THREE.Mesh(CONE, mat(ACC.gold, .3)); c.position.set(0, topAnchor.y + .12, .1); c.rotation.x = .5; c.castShadow = true; topAnchor.g.add(c); break; }
      case 'crest': for (let i = -1; i <= 1; i++) { const b = bx(topAnchor.g, .04, .18, .06, A, i * .05, topAnchor.y + .08, -.04 - Math.abs(i) * .03); b.rotation.x = -.4 - Math.abs(i) * .2; } break;
      case 'crown': for (let i = -1; i <= 1; i++) bx(topAnchor.g, .05, i ? .1 : .15, .05, ACC.red, i * .07, topAnchor.y + .05, -.02); break;
      case 'tail': { const t = grp(root, tailPos.x, tailPos.y, tailPos.z); bx(t, .2, .16, .3, M, 0, -.03, -.14); bx(t, .14, .12, .3, M, 0, -.07, -.42); bx(t, .08, .08, .2, D, 0, -.1, -.64); bx(t, .14, .04, .1, A, 0, -.08, -.76); P.tail.push(t); break; }
      case 'tuft': { const t = grp(root, tailPos.x, tailPos.y, tailPos.z); const b = bx(t, .06, .06, .42, M, 0, .05, -.2); b.rotation.x = -.5; bx(t, .14, .14, .14, D, 0, .16, -.4); P.tail.push(t); break; }
      case 'tailHair': { const t = grp(root, tailPos.x, tailPos.y, tailPos.z); const b = bx(t, .12, .4, .12, A, 0, -.16, -.08); b.rotation.x = .3; P.tail.push(t); break; }
      case 'feathers': { const t = grp(root, tailPos.x, tailPos.y, tailPos.z); [-1, 0, 1].forEach(i => { const b = bx(t, .07, .04, .55, i ? M : A, i * .09, .02 - Math.abs(i) * .05, -.28); b.rotation.y = i * .25; b.rotation.x = .15; }); P.tail.push(t); break; }
      case 'snakeTail': { const t = grp(root, tailPos.x, tailPos.y, tailPos.z); bx(t, .1, .1, .2, ACC.snake, 0, 0, -.1); bx(t, .09, .09, .2, ACC.snake, 0, .1, -.24); bx(t, .08, .2, .08, ACC.snake, 0, .26, -.3); bx(t, .13, .1, .18, ACC.snake, 0, .38, -.25); bx(t, .03, .03, .02, 0xffe14a, -.04, .4, -.16, .5); bx(t, .03, .03, .02, 0xffe14a, .04, .4, -.16, .5); P.tail.push(t); break; }
      case 'goat': { const gg = grp(root, .12, bodyTop, -.05); bx(gg, .1, .22, .1, ACC.goat, 0, .1, 0); bx(gg, .18, .18, .24, ACC.goat, 0, .27, .05); eyes(gg, .1, .29, .18); const h1 = bx(gg, .05, .18, .05, 0x5a4a3a, -.06, .42, -.02); h1.rotation.x = -.6; const h2 = bx(gg, .05, .18, .05, 0x5a4a3a, .06, .42, -.02); h2.rotation.x = -.6; P.heads.push(gg); break; }
      case 'tentacles': for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2 + .3; const t = grp(root, Math.sin(a) * .22, .45, Math.cos(a) * .22); t.rotation.y = a;
        bx(t, .11, .1, .3, i % 2 ? M : D, 0, 0, .15); bx(t, .08, .08, .26, M, 0, -.02, .4); bx(t, .05, .05, .14, L, 0, -.03, .58);
        P.tent.push(t);
      } break;
      case 'hydra': [-1, 0, 1].forEach(i => {
        const base = headPos || new THREE.Vector3(0, bodyTop, .35);
        const n = grp(root, i * .17, base.y - .15, base.z - .1); n.rotation.z = -i * .3;
        bx(n, .12, .45, .12, M, 0, .22, 0); bx(n, .2, .17, .22, M, 0, .48, .04); bx(n, .15, .1, .14, L, 0, .45, .18);
        eyes(n, .13, .52, .15); P.heads.push(n); if (i === 0) P.mouth = grp(n, 0, .45, .26);
      }); break;
      case 'sevenTails': for (let i = 0; i < 7; i++) { // G13: abanico de 7 colas con la punta clara
        const k = (i - 3) / 3, o = grp(root, tailPos.x, tailPos.y, tailPos.z); o.rotation.y = k * .95; o.rotation.x = .55 + (1 - Math.abs(k)) * .35;
        const t = grp(o); bx(t, .1, .1, .26, M, 0, 0, -.13); bx(t, .14, .14, .2, M, 0, 0, -.33); bx(t, .12, .12, .14, A, 0, 0, -.49); P.tail.push(t);
      } break;
      case 'flippers': [[-1, .26], [1, .26], [-1, -.26], [1, -.26]].forEach(([sd, z]) => { // G10: aletas que reman
        const w = grp(root, sd * halfW, .3, z); w.userData.s = sd; bx(w, .36, .04, .2, D, sd * .18, 0, 0); bx(w, .14, .04, .14, D, sd * .38, 0, -.04); P.wings.push(w);
      }); break;
      case 'mane': if (headType !== 'horse') bx(topAnchor.g, .07, .2, .3, A, 0, topAnchor.y + .05, -.1); break;
    }
  }
  if (!P.mouth) P.mouth = grp(root, 0, bodyTop, .4);
  g.userData.parts = P; g.userData.ph = Math.random() * 10;
  return g;
}
function animCreature(c, t) {
  const P = c.userData.parts, ph = c.userData.ph, sick = c.userData.sick ? .55 : 1;
  if (c.userData.dead) return;
  const fly = c.userData.flying;
  P.root.position.y = fly ? 0 : Math.abs(Math.sin(t * 3 * sick + ph)) * .05;
  P.wings.forEach(w => w.rotation.z = w.userData.s * (fly ? Math.sin(t * 6 + ph) * .8 : (.25 + Math.sin(t * 9 * sick + ph) * .45)));
  P.tail.forEach((s, i) => s.rotation.y = Math.sin(t * 3 + ph + i) * .35);
  P.tent.forEach((s, i) => s.rotation.x = .45 + Math.sin(t * 3 + i * 1.1 + ph) * .3);
  P.heads.forEach((h, i) => h.rotation.y = Math.sin(t * 1.7 + i * 2 + ph) * .25);
  P.snake.forEach((s, i) => s.position.x = Math.sin(t * 4 + i * .9 + ph) * .1);
}
function featuresOf(c) { return c.f || ESPECIES[c.sp].f; }
function makePetMesh(c) {
  const sp = ESPECIES[c.sp] || ESPECIES.dragon;
  return buildCreature(featuresOf(c), c.color, { accent: sp.accent, glow: sp.glow });
}

/* --------- miniaturas --------- */
const thumbR = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true });
thumbR.setSize(72, 72, false);
const thumbScene = new THREE.Scene();
thumbScene.add(new THREE.HemisphereLight(0xffffff, 0x554433, .95));
const tl = new THREE.DirectionalLight(0xffffff, .6); tl.position.set(2, 3, 3); thumbScene.add(tl);
const thumbCam = new THREE.PerspectiveCamera(30, 1, .1, 20);
const thumbCache = {};
function thumb(c, key) {
  key = key || (c.sp + '|' + c.color + '|' + JSON.stringify(c.f || ''));
  if (thumbCache[key]) return thumbCache[key];
  const sp = ESPECIES[c.sp] || ESPECIES.dragon;
  const color = c.color === 'rainbow' ? 0xff6fd0 : c.color;
  const m = buildCreature(featuresOf(c), color, { accent: sp.accent, glow: sp.glow });
  m.rotation.y = .7; thumbScene.add(m);
  const box = new THREE.Box3().setFromObject(m), ctr = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3()).length();
  thumbCam.position.set(ctr.x + sz * .55, ctr.y + sz * .45, ctr.z + sz * 1.5); thumbCam.lookAt(ctr);
  thumbR.render(thumbScene, thumbCam);
  thumbScene.remove(m);
  return thumbCache[key] = thumbR.domElement.toDataURL();
}

/* ---------------- PERSONAS (vestimenta antigua) ---------------- */
const SKIN = [0xf1c9a5, 0xe0ac85, 0xc58c62, 0x8d5a3b, 0xf7dcc3];
const HAIR = [0x3b2516, 0x6b3e1f, 0x1a1a1a, 0xc9a04a, 0xb5462a, 0x8a8a8a, 0x5a2d6b];
const TUNIC = [0x6e3a2c, 0x3b5239, 0x4b3b64, 0x8a6428, 0x7d3240, 0x2f4d5a, 0x9b8662, 0x543927, 0x4a5b4e];
const CLOAK = [0x2a2420, 0x422a38, 0x2a3b2e, 0x5c4424, 0x30364c, 0x4d3228];
const PANTS = [0x2b2620, 0x3a2a20, 0x222024, 0x4a4238, 0x523b26];
let personSeed = 0;
function makePerson(o = {}) {
  const g = new THREE.Group();
  const skin = o.skin ?? pick(SKIN), hair = o.hair ?? pick(HAIR), tunic = o.shirt ?? pick(TUNIC), cloak = o.cloak ?? pick(CLOAK), pants = o.pants ?? pick(PANTS);
  const body = grp(g);
  const legL = grp(body, -.14, .8, 0), legR = grp(body, .14, .8, 0);
  bx(legL, .22, .8, .26, pants, 0, -.4, 0); bx(legR, .22, .8, .26, pants, 0, -.4, 0);
  bx(legL, .24, .12, .36, 0x2a1b12, 0, -.75, .05); bx(legR, .24, .12, .36, 0x2a1b12, 0, -.75, .05);
  // túnica / jubón largo antiguo con faldón y cinturón
  bx(body, .64, .82, .4, tunic, 0, 1.18, 0);
  bx(body, .68, .32, .44, shade(tunic, .88), 0, .72, 0);
  bx(body, .68, .1, .43, 0x3a2414, 0, .88, 0);
  bx(body, .12, .1, .04, ACC.gold, 0, .88, .22);
  bx(body, .32, .12, .03, lighten(tunic, .3), 0, 1.52, .21);
  if (o.coat) {
    bx(body, .7, .62, .44, o.coat, 0, 1.0, 0);
    bx(body, .1, .2, .03, ACC.gold, .18, 1.24, .23);
  } else if (o.hasCloak ?? Math.random() < .65) {
    // capa o manto antiguo sobre los hombros
    bx(body, .72, .16, .46, cloak, 0, 1.52, -.02);
    bx(body, .64, .78, .08, cloak, 0, 1.12, -.23);
  }
  const armL = grp(body, -.42, 1.5, 0), armR = grp(body, .42, 1.5, 0);
  bx(armL, .2, .7, .24, o.coat ?? tunic, 0, -.32, 0); bx(armR, .2, .7, .24, o.coat ?? tunic, 0, -.32, 0);
  bx(armL, .22, .1, .26, lighten(tunic, .25), 0, -.64, 0); bx(armR, .22, .1, .26, lighten(tunic, .25), 0, -.64, 0);
  bx(armL, .16, .14, .18, skin, 0, -.74, 0); bx(armR, .16, .14, .18, skin, 0, -.74, 0);
  const head = grp(body, 0, 1.6, 0);
  bx(head, .2, .1, .2, skin, 0, .02, 0);
  bx(head, .48, .5, .44, skin, 0, .3, 0);
  bx(head, .07, .08, .03, 0xffffff, -.11, .32, .222); bx(head, .07, .08, .03, 0xffffff, .11, .32, .222);
  bx(head, .04, .06, .03, 0x161616, -.1, .31, .228); bx(head, .04, .06, .03, 0x161616, .12, .31, .228);
  bx(head, .1, .03, .03, shade(hair, .8), -.11, .4, .225); bx(head, .1, .03, .03, shade(hair, .8), .11, .4, .225);
  bx(head, .06, .08, .06, shade(skin, .9), 0, .25, .24);
  bx(head, .12, .03, .03, 0xa0503a, 0, .14, .225);
  bx(head, .05, .1, .08, skin, -.25, .3, 0); bx(head, .05, .1, .08, skin, .25, .3, 0);
  const style = o.hairStyle ?? rint(0, 3);
  bx(head, .52, .14, .48, hair, 0, .58, -.01);
  bx(head, .52, .3, .1, hair, 0, .42, -.22);
  if (style === 1) bx(head, .52, .5, .12, hair, 0, .28, -.24);
  if (style === 2) bx(head, .2, .2, .2, hair, 0, .72, -.12);
  if (style === 3) { bx(head, .1, .3, .44, hair, -.26, .4, 0); bx(head, .1, .3, .44, hair, .26, .4, 0); }
  // barba / anteojos antiguos de latón
  if (o.beard ?? (!o.coat && Math.random() < .35)) bx(head, .32, .18, .12, hair, 0, .06, .18);
  if (o.glasses ?? Math.random() < .2) { bx(head, .14, .12, .03, ACC.gold, .11, .32, .238); bx(head, .02, .18, .02, ACC.gold, .18, .22, .238); }
  // tocados extraños antiguos (capucha, sombrero ancho, cofia, bonete)
  const hat = o.hatStyle ?? (o.coat ? -1 : rint(0, 4));
  if (hat === 0) { // capucha antigua puntiaguda
    bx(head, .56, .2, .54, cloak, 0, .58, -.04); bx(head, .34, .22, .34, cloak, 0, .74, -.12); bx(head, .18, .18, .2, cloak, 0, .86, -.22);
  } else if (hat === 1) { // sombrero ancho de peregrino/cronista
    bx(head, .82, .06, .82, cloak, 0, .56, 0); bx(head, .48, .28, .48, cloak, 0, .72, 0); bx(head, .5, .06, .5, ACC.gold, 0, .61, 0);
  } else if (hat === 2) { // cofia / pañuelo de lino antiguo
    bx(head, .56, .18, .5, 0xeadfc6, 0, .57, -.02); bx(head, .1, .36, .42, 0xeadfc6, -.27, .36, -.02); bx(head, .1, .36, .42, 0xeadfc6, .27, .36, -.02);
  } else if (hat === 3) { // bonete extraño alto
    bx(head, .52, .32, .48, shade(tunic, .7), 0, .68, 0); bx(head, .54, .08, .5, 0x3a2414, 0, .54, 0);
  }
  const anchor = grp(body, .33, 1.6, -.02);
  g.userData = { body, legL, legR, armL, armR, head, anchor, walk: 0, seed: ++personSeed };
  return g;
}
function animPerson(p, t, moving, dt) {
  const u = p.userData;
  if (u.sit) {
    u.legL.rotation.x = u.legR.rotation.x = -Math.PI / 2; u.body.position.y = -.35;
    u.armL.rotation.x = u.armR.rotation.x = -.5; return;
  }
  u.body.position.y = 0;
  if (moving) { u.walk += dt * 9; const s = Math.sin(u.walk) * .55; u.legL.rotation.x = s; u.legR.rotation.x = -s; u.armL.rotation.x = -s * .7; u.armR.rotation.x = s * .7; u.body.position.y = Math.abs(Math.cos(u.walk)) * .04; }
  else { u.legL.rotation.x *= .8; u.legR.rotation.x *= .8; u.armL.rotation.x *= .85; u.armR.rotation.x *= .85; u.head.rotation.y = Math.sin(t * .7 + u.seed) * .2; }
}

/* ---------------- PARTÍCULAS Y TEXTOS ---------------- */
const parts = [];
function burst(pos, col, n = 14, o = {}) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(BOX, mat(Array.isArray(col) ? pick(col) : col, o.e ?? .6));
    const s = o.size ?? rnd(.04, .09); m.scale.setScalar(s);
    m.position.copy(pos); scene.add(m);
    const v = o.dir ? o.dir.clone().multiplyScalar(rnd(.7, 1.3)).add(new THREE.Vector3(rnd(-.4, .4), rnd(-.3, .3), rnd(-.4, .4))) : new THREE.Vector3(rnd(-1.2, 1.2), rnd(.8, 2.6), rnd(-1.2, 1.2));
    parts.push({ m, v, life: o.life ?? rnd(.6, 1.2), g: o.g ?? -4, s });
  }
}
function updParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt;
    p.v.y += p.g * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += dt * 4;
    p.m.scale.setScalar(p.s * clamp(p.life * 2, 0, 1));
    if (p.life <= 0) { scene.remove(p.m); parts.splice(i, 1); }
  }
}
const floats = [];
function floatText(pos, text, color = '#ffd66b', life = 1.8) {
  const d = document.createElement('div'); d.textContent = text; d.style.color = color; $('#floats').appendChild(d);
  floats.push({ d, pos: pos.clone(), life, max: life });
}
const _v = new THREE.Vector3();
function updFloats(dt) {
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i]; f.life -= dt; f.pos.y += dt * .6;
    _v.copy(f.pos).project(camera);
    const vis = _v.z < 1 && Math.abs(_v.x) < 1.1 && Math.abs(_v.y) < 1.1;
    f.d.style.display = vis ? '' : 'none';
    f.d.style.left = ((_v.x + 1) / 2 * innerWidth) + 'px'; f.d.style.top = ((1 - _v.y) / 2 * innerHeight) + 'px';
    f.d.style.opacity = clamp(f.life / f.max * 2, 0, 1);
    if (f.life <= 0) { f.d.remove(); floats.splice(i, 1); }
  }
}
function toast(html, cls = '') {
  const d = document.createElement('div'); d.className = 'toast ' + cls; d.innerHTML = html; $('#toasts').appendChild(d);
  while ($('#toasts').children.length > 5) $('#toasts').firstChild.remove();
  setTimeout(() => { d.style.transition = 'opacity .5s'; d.style.opacity = 0; setTimeout(() => d.remove(), 500); }, 4200);
}

/* ---------------- AUDIO ---------------- */
let AC = null, MASTER_VOL = .8, MUSIC_VOL = .5;
function ensureAC() {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    return AC;
  } catch (e) { return null; }
}
function beep(f, d = .12, type = 'square', v = .06, f2 = null, delay = 0) {
  if (MASTER_VOL <= 0) return;
  const ac = ensureAC(); if (!ac) return;
  try {
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(Math.max(.0001, v * MASTER_VOL), t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) {}
}
function noiseBurst(d = .2, v = .04, freq = 2200, delay = 0) {
  if (MASTER_VOL <= 0) return;
  const ac = ensureAC(); if (!ac) return;
  try {
    const len = Math.max(1, Math.floor(ac.sampleRate * d)), buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0); for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(); src.buffer = buf;
    const flt = ac.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = freq; flt.Q.value = 1.6;
    const g = ac.createGain(), t = ac.currentTime + delay;
    g.gain.setValueAtTime(Math.max(.0001, v * MASTER_VOL), t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    src.connect(flt).connect(g).connect(ac.destination); src.start(t); src.stop(t + d + .02);
  } catch (e) {}
}
const SFX = {
  coin: () => { beep(988, .08); beep(1319, .18, 'square', .06, null, .08); },
  heal: () => { [523, 659, 784, 1046].forEach((f, i) => beep(f, .14, 'triangle', .07, null, i * .08)); },
  bad: () => beep(220, .25, 'sawtooth', .06, 110),
  click: () => beep(660, .04, 'square', .035),
  door: () => { beep(1200, .1, 'triangle', .04); beep(900, .2, 'triangle', .04, null, .1); },
  dead: () => { [392, 330, 262, 196].forEach((f, i) => beep(f, .3, 'triangle', .07, null, i * .22)); },
  zap: () => { beep(80, .6, 'sawtooth', .08, 1200); beep(1600, .4, 'square', .03, 200, .2); },
  hatch: () => { [262, 330, 392, 523, 659, 784].forEach((f, i) => beep(f, .12, 'square', .05, null, i * .06)); },
  angry: () => beep(180, .3, 'square', .05, 140),
  step: () => beep(rnd(90, 130), .05, 'triangle', .025),
  bell: () => { beep(1568, .5, 'sine', .07); beep(2093, .6, 'sine', .04, null, .05); },
  snip: () => { beep(1100, .05, 'triangle', .04, 550); beep(1400, .06, 'triangle', .03, 700, .05); },
  creature(sp, mood = 'happy') {
    const s = mood === 'sick' ? .82 : mood === 'angry' ? .72 : 1.08;
    const v = mood === 'ambient' ? .022 : .048;
    switch (sp) {
      case 'dragon':
        beep(130 * s, .22, 'sawtooth', v, (mood === 'happy' ? 190 : 95) * s);
        if (mood === 'happy') beep(260, .16, 'triangle', v * .8, 390, .1);
        break;
      case 'grifo':
        beep(780 * s, .14, 'triangle', v, 1180 * s);
        beep(640 * s, .18, 'sine', v * .8, 480 * s, .12);
        break;
      case 'unicornio':
        [659, 880, 1175].forEach((f, i) => beep(f * s, .16, 'sine', v * .8, null, i * .06));
        break;
      case 'quimera':
        beep(180 * s, .18, 'sawtooth', v * .8, 140 * s);
        beep(520 * s, .14, 'triangle', v * .7, 460 * s, .08);
        break;
      case 'kraken':
        beep(220 * s, .14, 'sine', v, 420 * s);
        beep(260 * s, .16, 'sine', v * .9, 170 * s, .11);
        break;
      case 'fenix':
        [587, 740, 880, 1175].forEach((f, i) => beep(f * s, .18, 'triangle', v * .85, f * 1.06, i * .05));
        break;
      case 'basilisco':
        noiseBurst(.22, v * .9, 3200);
        beep(190 * s, .14, 'square', v * .4, 150 * s, .04);
        break;
      case 'kitsune':
        beep(880 * s, .1, 'triangle', v * .8, 1320 * s); beep(1100 * s, .14, 'sine', v * .7, 700 * s, .09);
        break;
      case 'nessie':
        beep(70 * s, .5, 'sine', v * 1.2, 110 * s); beep(140 * s, .4, 'triangle', v * .5, 90 * s, .2);
        break;
      case 'hidra':
        [0, .07, .14].forEach((d, i) => beep((180 + i * 55) * s, .14, 'sawtooth', v * .65, (230 + i * 40) * s, d));
        break;
      default:
        beep(440 * s, .15, 'triangle', v, 520 * s);
    }
  },
};

/* ---------------- MÚSICA AMBIENTE ADAPTATIVA ---------------- */
// Inspirada en Dark Cloud y Animal Crossing: motivos cálidos por entorno y franja horaria
const MUSIC = { step: 0, acc: 0, padT: 0 };
const SCALES = {
  town_dawn:    { tempo: .46, wave: 'triangle', bass: 'sine',     chords: [[261.6,329.6,392.0,493.9],[293.7,349.2,440.0,523.3],[246.9,329.6,392.0,493.9],[261.6,329.6,392.0,440.0]], mel: [523.3,587.3,659.3,784.0,659.3,0,587.3,493.9] },
  town_day:     { tempo: .36, wave: 'triangle', bass: 'triangle', chords: [[261.6,329.6,392.0],[349.2,440.0,523.3],[392.0,493.9,587.3],[261.6,329.6,392.0]], mel: [523.3,659.3,784.0,659.3,880.0,784.0,659.3,587.3] },
  town_dusk:    { tempo: .52, wave: 'sine',     bass: 'sine',     chords: [[220.0,261.6,329.6,392.0],[174.6,220.0,261.6,349.2],[196.0,246.9,293.7,392.0],[220.0,261.6,329.6,392.0]], mel: [440.0,523.3,659.3,587.3,523.3,0,440.0,392.0] },
  town_night:   { tempo: .68, wave: 'sine',     bass: 'sine',     chords: [[196.0,246.9,293.7],[220.0,261.6,329.6],[174.6,220.0,261.6],[196.0,246.9,293.7]], mel: [784.0,0,659.3,587.3,0,523.3,493.9,0] },
  clinic_day:   { tempo: .44, wave: 'sine',     bass: 'triangle', chords: [[293.7,370.0,440.0],[246.9,293.7,370.0],[196.0,246.9,293.7,370.0],[220.0,277.2,329.6]], mel: [587.3,659.3,740.0,587.3,493.9,587.3,659.3,0] },
  clinic_night: { tempo: .64, wave: 'sine',     bass: 'sine',     chords: [[220.0,277.2,329.6],[196.0,246.9,293.7],[174.6,220.0,261.6],[164.8,246.9,329.6]], mel: [659.3,0,587.3,523.3,440.0,0,392.0,0] },
  lab:          { tempo: .50, wave: 'sine',     bass: 'triangle', chords: [[220.0,261.6,311.1,392.0],[207.7,246.9,311.1,370.0],[196.0,233.1,293.7,349.2],[185.0,220.0,277.2,329.6]], mel: [622.3,587.3,0,493.9,466.2,0,392.0,440.0] },
  valley_day:   { tempo: .42, wave: 'triangle', bass: 'sine',     chords: [[293.7,349.2,440.0],[261.6,329.6,392.0],[233.1,293.7,349.2],[261.6,329.6,392.0]], mel: [587.3,698.5,880.0,784.0,698.5,659.3,587.3,0] },
  valley_night: { tempo: .62, wave: 'sine',     bass: 'sine',     chords: [[196.0,233.1,293.7],[174.6,220.0,261.6],[155.6,196.0,233.1],[174.6,220.0,261.6]], mel: [587.3,0,523.3,466.2,0,392.0,440.0,0] },
  angel:        { tempo: .72, wave: 'sine',     bass: 'sine',     chords: [[261.6,392.0,523.3,659.3],[246.9,370.0,493.9,622.3],[220.0,329.6,440.0,587.3],[261.6,392.0,523.3,740.0]], mel: [1046.5,0,987.8,880.0,0,784.0,740.0,0] },
  house:        { tempo: .48, wave: 'triangle', bass: 'sine',     chords: [[261.6,329.6,392.0],[220.0,261.6,329.6],[174.6,220.0,261.6],[196.0,246.9,293.7]], mel: [523.3,0,659.3,587.3,523.3,440.0,392.0,0] },
  menu:         { tempo: .54, wave: 'triangle', bass: 'sine',     chords: [[261.6,329.6,392.0,493.9],[220.0,261.6,329.6,392.0],[174.6,220.0,261.6,349.2],[196.0,246.9,293.7,392.0]], mel: [523.3,659.3,784.0,0,659.3,587.3,523.3,0] },
};
function musicNote(freq, dur, wave, vol) {
  if (!AC || AC.state !== 'running' || MASTER_VOL <= 0 || MUSIC_VOL <= 0) return;
  try {
    const t = AC.currentTime, o = AC.createOscillator(), flt = AC.createBiquadFilter(), g = AC.createGain();
    o.type = wave; o.frequency.setValueAtTime(freq, t);
    flt.type = 'lowpass'; flt.frequency.value = wave === 'sine' ? 1800 : 1400;
    const peak = Math.max(.0001, vol * MASTER_VOL * MUSIC_VOL);
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + .025);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(flt).connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + .03);
  } catch (e) {}
}
function musicThemeKey(env, hour) {
  if (env === 'menu') return 'menu';
  if (env === 'lab') return 'lab';
  if (env === 'angel') return 'angel';
  if (env === 'house') return 'house';
  const night = hour < 6 || hour >= 20;
  if (env === 'valley') return night ? 'valley_night' : 'valley_day';
  if (env === 'clinic') return night ? 'clinic_night' : 'clinic_day';
  if (hour >= 6 && hour < 9) return 'town_dawn';
  if (hour >= 17 && hour < 20) return 'town_dusk';
  return night ? 'town_night' : 'town_day';
}
function updMusic(dt, env, hour) {
  if (MASTER_VOL <= 0 || MUSIC_VOL <= 0) return;
  if (!AC || AC.state !== 'running') return;
  const th = SCALES[musicThemeKey(env, hour)] || SCALES.town_day;
  MUSIC.acc += dt;
  if (MUSIC.acc < th.tempo) return;
  MUSIC.acc -= th.tempo;
  const s = MUSIC.step++;
  const ch = th.chords[Math.floor(s / 4) % th.chords.length];
  if (s % 4 === 0) {
    musicNote(ch[0] * .5, th.tempo * 3.6, th.bass, .038);
    ch.forEach((f, idx) => musicNote(f, th.tempo * 2.2, 'sine', .016 - idx * .002));
  } else if (s % 2 === 0) {
    musicNote(ch[(s / 2) % ch.length], th.tempo * 1.1, th.wave, .018);
  }
  const m = th.mel[s % th.mel.length];
  if (m && (s % 8 !== 7 || Math.random() < .6)) {
    const varF = (s % 16 >= 8 && Math.random() < .25) ? m * 1.122 : m;
    musicNote(varF, th.tempo * 1.5, th.wave, .028);
  }
}

/* ---------------- TERRENO Y CIELO ---------------- */
function hash2(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}
function fbm(x, z) { return vnoise(x, z) * .55 + vnoise(x * 2.1, z * 2.1) * .3 + vnoise(x * 4.3, z * 4.3) * .15; }
// pueblo: repisa plana (z -31..34). Montaña al norte, paso del este (x=58, z=34..90) hacia el valle y santuario (z=75..220)
const SHELF_N = -31, SHELF_S = 34, TOWN_X = 82, PASS_X = 58, VALLEY_Y = -15;
function roadX(z) { return lerp(PASS_X, 0, ease(clamp((z - SHELF_S) / 56, 0, 1))); }
function roadY(z) { return lerp(-.06, VALLEY_Y, ease(clamp((z - SHELF_S) / 56, 0, 1))); }
function isValleyPath(x, z) {
  if (z >= SHELF_S && z <= 92 && Math.abs(x - roadX(z)) < 5.5) return 1;
  if (z >= 88 && z <= 160 && Math.abs(x) < 4.5) return 2; // F2: el camino se pierde en el bosque
  if (z >= 100 && z <= 110 && Math.abs(x) <= 115) return 3;
  if (Math.hypot(x, z - 202) < 22) return 4;
  return 0;
}
function terrainH(x, z) {
  const n = fbm(x * .03, z * .03);
  let h;
  if (z < SHELF_N) {
    const d = SHELF_N - z;
    h = Math.pow(d, 1.22) * .95 + (n - .5) * d * .5 + Math.max(0, Math.abs(x) - 60) * .1;
  } else if (z <= SHELF_S) {
    h = -.06 + Math.min(32, Math.max(0, Math.abs(x) - TOWN_X - 4) * 1.1 * (.6 + n));
  } else {
    const d = z - SHELF_S;
    const drop = Math.min(d * 1.3, -VALLEY_Y);
    h = -drop + (d > 24 ? (n - .5) * 4.5 : (n - .5) * 1.5 * d / 24);
    // montañas infranqueables rodeando el valle y el desfiladero del santuario
    const edgeX = Math.max(0, Math.abs(x) - 134);
    const edgeZ = Math.max(0, z - 216);
    // colinas bajas y redondeadas alrededor del valle (no llegan al cielo)
    if (edgeX > 0) h += Math.min(26, edgeX * 1.15) + n * 5 * Math.min(1, edgeX / 10);
    if (edgeZ > 0) h += Math.min(26, edgeZ * 1.15) + n * 5 * Math.min(1, edgeZ / 10);
    if (z > 144 && z < 184 && Math.abs(x) > 10) {
      const gw = Math.abs(x) - 10;
      h += Math.min(16, gw * 1.3);
    }
    // río del valle
    const river = Math.abs(z - 132 - Math.sin(x * .025) * 14);
    if (river < 8 && d > 24 && Math.abs(x) > 5.5) h -= (8 - river) * .42;
    if (Math.abs(x) > TOWN_X + 4 && d < 26) h += Math.min(26, (Math.abs(x) - TOWN_X - 4) * .8) * (1 - d / 26);
    // suavizado sobre carretera, caminos del valle y santuario
    if (z <= 94) {
      const dr = Math.abs(x - roadX(z));
      if (dr < 30) { const w = 1 - ease(clamp((dr - 9.5) / 20.5, 0, 1)); h = lerp(h, roadY(z), w); } // F3: zona plana más ancha que una celda del terreno
    } else if (z <= 222) {
      const ds = Math.hypot(x, z - 202);
      const dxN = Math.abs(x);
      const dzE = Math.abs(z - 105);
      if (ds < 26) h = lerp(h, VALLEY_Y, 1 - ease(clamp((ds - 19) / 7, 0, 1)));
      else if (dxN < 9 && z < 205) h = lerp(h, VALLEY_Y, 1 - ease(clamp((dxN - 4.5) / 4.5, 0, 1)));
      else if (dzE < 9 && Math.abs(x) < 120) h = lerp(h, VALLEY_Y, 1 - ease(clamp((dzE - 4.5) / 4.5, 0, 1)));
    }
  }
  return h;
}
// F3: altura EXACTA de la malla del terreno que se ve (interpola los triángulos de buildTerrain: 900 m, 220 celdas)
const TER_S = 900 / 220;
function meshH(x, z) {
  const gx = (x + 450) / TER_S, gz = (z + 450) / TER_S, ix = Math.floor(gx), iz = Math.floor(gz), u = gx - ix, v = gz - iz;
  const X0 = ix * TER_S - 450, Z0 = iz * TER_S - 450;
  const ha = terrainH(X0, Z0), hb = terrainH(X0, Z0 + TER_S), hd = terrainH(X0 + TER_S, Z0);
  if (u + v <= 1) return ha + u * (hd - ha) + v * (hb - ha);
  const hc = terrainH(X0 + TER_S, Z0 + TER_S);
  return hc + (1 - u) * (hb - hc) + (1 - v) * (hd - hc);
}
function terrainBlocked(nx, nz, ox, oz) {
  if (oz < -200) return false; // zona de interiores aislados
  if (Math.abs(nx) > 136 || nz < -30.5 || nz > 217) return true;
  if ((oz <= SHELF_S && nz > SHELF_S) || (oz > SHELF_S && nz <= SHELF_S)) {
    if (Math.abs(nx - PASS_X) > 5.5) return true;
  }
  const nh = terrainH(nx, nz), oh = terrainH(ox, oz);
  if (nh - oh > .55) return true;
  if (nz > SHELF_S + 56 && nh > VALLEY_Y + 4.5) return true;
  return false;
}
let terrainMesh = null;
function buildTerrain() {
  const S = 900, N = 220;
  const g = new THREE.PlaneGeometry(S, S, N, N); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, terrainH(p.getX(i), p.getZ(i)));
  const ng = g.toNonIndexed(); ng.computeVertexNormals();
  const P = ng.attributes.position;
  const cols = new Float32Array(P.count * 3); const c = new THREE.Color();
  for (let i = 0; i < P.count; i += 3) {
    const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, z = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3;
    const ax = P.getX(i + 1) - P.getX(i), ay = P.getY(i + 1) - P.getY(i), az = P.getZ(i + 1) - P.getZ(i);
    const bx2 = P.getX(i + 2) - P.getX(i), by = P.getY(i + 2) - P.getY(i), bz = P.getZ(i + 2) - P.getZ(i);
    const ny = Math.abs(az * bx2 - ax * bz) / Math.hypot(ay * bz - az * by, az * bx2 - ax * bz, ax * by - ay * bx2);
    const r = hash2(Math.floor(x / 4), Math.floor(z / 4));
    const vp = isValleyPath(x, z);
    if (y > 55 + r * 12) c.setHex(r < .5 ? 0xf2f4f6 : 0xe4e8ee);
    else if (vp === 4) c.setHex(r < .5 ? 0xd8c8a0 : 0xcbb990);
    else if (vp) c.setHex(r < .5 ? 0xb89a6a : 0xa88a5c);
    else if (ny < .65) c.setHex(r < .5 ? 0x8a8378 : 0x7a7368);
    else if (z > SHELF_S + 26 && Math.abs(z - 132 - Math.sin(x * .025) * 14) < 6) c.setHex(0x4a90c8);
    else if (z > SHELF_S + 26 && z < 216) { const f = hash2(Math.floor(x / 22), Math.floor(z / 18)); c.setHex([0x7cb85a, 0x9ac860, 0xd8c860, 0x6aa04a, 0x88c070, 0x72ab56][Math.floor(f * 6)]); }
    else if (y > 28) c.setHex(r < .5 ? 0x5e8a4a : 0x6a9452);
    else c.setHex(r < .33 ? 0x7cb85a : r < .66 ? 0x86c060 : 0x74ae54);
    for (let k = 0; k < 3; k++) { cols[(i + k) * 3] = c.r; cols[(i + k) * 3 + 1] = c.g; cols[(i + k) * 3 + 2] = c.b; }
  }
  ng.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  terrainMesh = new THREE.Mesh(ng, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);
}
// cielo: sol, luna, estrellas, nubes
const sky = { sun: null, moon: null, stars: null, clouds: [] };
function buildSky() {
  sky.sun = new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0xfff2b0, fog: false }));
  sky.moon = new THREE.Mesh(new THREE.BoxGeometry(18, 18, 18), new THREE.MeshBasicMaterial({ color: 0xe8ecff, fog: false }));
  scene.add(sky.sun, sky.moon);
  const sg = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 700; i++) { const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * .45; const r = 800; sp.push(Math.cos(th) * Math.cos(ph) * r, Math.sin(ph) * r + 40, Math.sin(th) * Math.cos(ph) * r); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  sky.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }));
  scene.add(sky.stars);
  const cm = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x888888, flatShading: true });
  for (let i = 0; i < 18; i++) {
    const c = new THREE.Group();
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(6, 12), 0), cm); m.position.set(rnd(-14, 14), rnd(-2, 3), rnd(-6, 6)); m.scale.y = .6; c.add(m); }
    c.position.set(rnd(-450, 450), rnd(70, 120), rnd(-300, 400)); c.userData.v = rnd(1.5, 4);
    scene.add(c); sky.clouds.push(c);
  }
}
const SKYC = { night: new THREE.Color(0x04050a), dawn: new THREE.Color(0xf6a46b), day: new THREE.Color(0x8fd0ff), dusk: new THREE.Color(0xe86a48) };
function updSky(hour, center, dt) {
  const a = (hour - 6) / 14 * Math.PI;          // 6h sale, 20h se pone
  const el = Math.sin(a);
  const sunDir = new THREE.Vector3(-Math.cos(a), Math.max(el, -.3), .45).normalize();
  sky.sun.position.copy(center).addScaledVector(sunDir, 700);
  sky.moon.position.copy(center).addScaledVector(sunDir, -700); sky.moon.position.y = Math.abs(sky.moon.position.y - center.y) + center.y;
  sky.sun.lookAt(center); sky.moon.lookAt(center);
  const sm = t => t * t * (3 - 2 * t);
  const day = sm(clamp((el + .22) / .72, 0, 1));                  // transición lenta entre noche y día
  const warm = Math.max(0, 1 - Math.abs(el - .06) / .32);           // tonos dorados cerca del horizonte
  const col = new THREE.Color().copy(SKYC.night).lerp(SKYC.day, day).lerp(hour < 13 ? SKYC.dawn : SKYC.dusk, warm * .7);
  scene.background.copy(col); scene.fog.color.copy(col);
  sun.intensity = .95 * day; hemi.intensity = .34 + .5 * day;
  hemi.color.copy(new THREE.Color(0x8a9ad8).lerp(new THREE.Color(0xfff1dc), day));
  sun.color.copy(new THREE.Color(0xfff0d8).lerp(new THREE.Color(0xffa860), warm));
  sun.position.copy(center).addScaledVector(sunDir.y > .05 ? sunDir : new THREE.Vector3(0, 1, .3), 80);
  sun.target.position.copy(center);
  sky.stars.material.opacity = clamp(-el * 4, 0, 1);
  sky.stars.position.copy(center);
  sky.clouds.forEach(c => { c.position.x += c.userData.v * dt; if (c.position.x > 500) c.position.x = -500; });
  return day;
}
