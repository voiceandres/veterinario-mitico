/* lore21.js · 12-12: botón para reportar fallos.
   - Botón 🐞 abajo a la derecha (se ve con el ratón suelto: menú, pausa, ventanas) y tecla F8 en cualquier momento.
   - Hace una captura de lo que se ve: la escena 3D + la interfaz (HUD, ventanas, avisos) encima.
   - Abre un panel con la captura, una casilla para explicar el fallo y datos de la partida.
   - «Descargar reporte» guarda UN png con la captura, el texto y los datos (para mandárselo a Brasa).
   Depuración: ?bug21 (abre el panel al empezar) */
const BUG21 = { open: false, prevUi: null, shot: null, w: 0, h: 0, info: null };
window.__vmErr = window.__vmErr || [];
(function () { // guarda los últimos errores para el reporte
  const push = m => { __vmErr.push(String(m).slice(0, 300)); if (__vmErr.length > 6) __vmErr.shift(); };
  addEventListener('error', e => push((e.message || '') + ' @ ' + String(e.filename || '').split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', e => push(e.reason && e.reason.stack ? e.reason.stack.split('\n')[0] : e.reason));
  const _e = console.error; console.error = function (...a) { push(a.map(x => x && x.message ? x.message : String(x)).join(' ')); return _e.apply(this, a); };
})();

/* ---------------- 1. interfaz ---------------- */
(function () {
  const st = document.createElement('style');
  st.textContent = `
#bugBtn{position:fixed;right:12px;bottom:12px;z-index:9000;font-size:.85em;padding:.3em .7em;background:#cdbf9f;opacity:.85}
#bugBtn:hover{opacity:1}
#bugRep{position:fixed;inset:0;z-index:9500;background:rgba(5,10,12,.72);display:flex;align-items:center;justify-content:center}
#bugRep .panel{width:min(760px,94vw);max-height:94vh;overflow:auto;padding:16px 18px}
#bugRep img{display:block;width:100%;border:3px solid #0b1214;margin:.3em 0 .6em;background:#000}
#bugRep textarea{width:100%;min-height:96px;resize:vertical;font:inherit;padding:.5em;border:3px solid #2a1a10;border-radius:3px;background:#f6eedd;color:#24160c;user-select:text}
#bugRep .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:.7em}
#bugRep .meta{font-size:.78em;color:var(--mut);white-space:pre-wrap;margin-top:.5em;user-select:text}
#bugRep .ok{color:#9be08a;font-size:.85em;margin-top:.4em;min-height:1.2em}`;
  document.head.appendChild(st);
  const b = document.createElement('button');
  b.id = 'bugBtn'; b.textContent = '🐞 Reportar fallo'; b.title = 'Reportar un fallo (F8)';
  b.onclick = e => { e.stopPropagation(); bugReport21(); };
  document.body.appendChild(b);
  const upd = () => { b.style.display = (document.pointerLockElement || BUG21.open) ? 'none' : ''; };
  document.addEventListener('pointerlockchange', upd); setInterval(upd, 500); upd();
})();

addEventListener('keydown', e => {
  if (e.code === 'F8') { e.preventDefault(); e.stopImmediatePropagation(); if (!BUG21.open) bugReport21(); return; }
  if (BUG21.open) {
    if (e.code === 'Escape') { e.preventDefault(); if (LIST21.open) bugListClose21(); else bugClose21(); }
    e.stopImmediatePropagation(); // que escribir en la casilla no mueva al jugador ni abra cosas
  }
}, true);

/* ---------------- 2. captura ---------------- */
function grab3D21() {
  try { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); } catch (e) { return null; }
}
// la interfaz (HTML) se pinta en un SVG con foreignObject; si el navegador no deja, se queda solo la escena 3D
function grabUI21(W, H) {
  return new Promise(res => {
    try {
      const css = [...document.querySelectorAll('style')].map(s => s.textContent).join('\n');
      const keep = [...document.body.children].filter(el => el.id !== 'c' && el.id !== 'bugBtn' && el.id !== 'bugRep' && el.tagName !== 'SCRIPT' && el.tagName !== 'CANVAS' && getComputedStyle(el).display !== 'none');
      const box = document.createElement('div');
      keep.forEach(el => {
        const cl = el.cloneNode(true);
        // los valores de inputs y canvas pequeños no viajan con cloneNode
        const src = el.querySelectorAll('input,select,textarea,canvas'), dst = cl.querySelectorAll('input,select,textarea,canvas');
        src.forEach((s, i) => {
          const d = dst[i]; if (!d) return;
          if (s.tagName === 'CANVAS') { try { const im = document.createElement('img'); im.src = s.toDataURL(); im.style.cssText = getComputedStyle(s).cssText || ''; im.width = s.clientWidth; im.height = s.clientHeight; im.className = s.className; d.replaceWith(im); } catch (e) {} }
          else if (s.type === 'checkbox' || s.type === 'radio') { if (s.checked) d.setAttribute('checked', ''); }
          else if (s.tagName === 'SELECT') { const o = d.options[s.selectedIndex]; if (o) o.setAttribute('selected', ''); }
          else d.setAttribute('value', s.value);
        });
        box.appendChild(cl);
      });
      const rootVars = document.documentElement.getAttribute('style') || '';
      const html = new XMLSerializer().serializeToString(box).replace(/^<div xmlns="http:\/\/www.w3.org\/1999\/xhtml">/, '').replace(/<\/div>$/, '');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="100%" height="100%">` +
        `<html xmlns="http://www.w3.org/1999/xhtml" style="${rootVars.replace(/"/g, '&quot;')}"><head><style>${css.replace(/</g, '&lt;').replace(/#c\{[^}]*\}/, '')}\nhtml,body{background:transparent!important}</style></head>` +
        `<body style="background:transparent;width:${W}px;height:${H}px">${html}</body></html></foreignObject></svg>`;
      const im = new Image();
      im.onload = () => res(im); im.onerror = () => res(null);
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    } catch (e) { res(null); }
  });
}
function loadImg21(src) { return new Promise(r => { if (!src) return r(null); const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); }

async function captureScreen21() {
  const W = innerWidth, H = innerHeight;
  const g3 = await loadImg21(grab3D21());
  const ui = await grabUI21(W, H);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d');
  cx.fillStyle = '#0b1214'; cx.fillRect(0, 0, W, H);
  if (g3) { cx.imageSmoothingEnabled = false; cx.drawImage(g3, 0, 0, W, H); }
  let withUI = false;
  if (ui) { try { cx.drawImage(ui, 0, 0, W, H); cv.toDataURL(); withUI = true; } catch (e) { cx.clearRect(0, 0, W, H); if (g3) cx.drawImage(g3, 0, 0, W, H); } }
  return { canvas: cv, withUI };
}

/* ---------------- 3. datos de la partida ---------------- */
function bugInfo21() {
  const f = (n, d = 1) => (Math.round(n * 10 ** d) / 10 ** d);
  const L = [];
  const ver = (document.querySelector('script[src*="game.js"]') || {}).src || '';
  L.push('Fecha: ' + new Date().toLocaleString('es-ES') + ' · versión v=' + ((ver.match(/v=(\d+)/) || [])[1] || '?'));
  try {
    if (typeof mode !== 'undefined') L.push('Pantalla: ' + mode + (ui ? ' · ventana: ' + ui : '') + (BUG21.prevUi ? ' · ventana: ' + BUG21.prevUi : ''));
    if (typeof S !== 'undefined' && S) {
      const h0 = S.hour || 0, h = ((h0 % 24) + 24) % 24;
      L.push('Partida: día ' + S.day + ' · ' + String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 60)).padStart(2, '0') + (h0 >= 24 ? ' (madrugada)' : '') + ' · ' + Math.floor(S.money || 0) + ' 💰');
    }
    if (typeof player !== 'undefined') L.push('Posición: x ' + f(player.x) + ', z ' + f(player.z) + ' · mirada ' + f(player.yaw, 2) + ', ' + f(player.pitch, 2) + '  (?look=' + f(player.x) + ',' + f(player.z) + ',' + f(player.yaw, 2) + ',' + f(player.pitch, 2) + ')');
    const dentro = [typeof L19 !== 'undefined' && L19.in, typeof L20 !== 'undefined' && L20.in].filter(Boolean);
    if (dentro.length) L.push('Dentro de: ' + dentro.join(', '));
    const mt = document.querySelector('#modal:not(.hidden) h2');
    if (mt) L.push('Ventana abierta: ' + mt.textContent.trim());
  } catch (e) { L.push('(no se pudieron leer los datos: ' + e.message + ')'); }
  L.push('Resolución: ' + innerWidth + '×' + innerHeight + ' · ' + navigator.userAgent.replace(/^Mozilla\/5\.0 /, ''));
  if (__vmErr.length) { L.push('Errores recientes:'); __vmErr.forEach(m => L.push('  · ' + m)); }
  return L;
}

/* ---------------- 4. panel ---------------- */
async function bugReport21() {
  if (BUG21.open) return;
  BUG21.open = true;
  BUG21.prevUi = (typeof ui !== 'undefined') ? ui : null;
  document.getElementById('bugBtn').style.display = 'none';
  const shot = await captureScreen21(); // antes de soltar el ratón, para que no salga la pausa
  BUG21.shot = shot.canvas; BUG21.info = bugInfo21();
  if (typeof ui !== 'undefined' && !ui) ui = 'bug';
  if (typeof unlock === 'function') unlock();
  const d = document.createElement('div'); d.id = 'bugRep';
  d.innerHTML = `<div class="panel">
    <h2>🐞 Reportar un fallo</h2>
    <small>Esto es lo que se veía${shot.withUI ? '' : ' (solo el juego; la interfaz no se pudo capturar en este navegador)'}:</small>
    <img id="bugImg" alt="captura">
    <b>¿Qué ha pasado?</b>
    <textarea id="bugTxt" placeholder="Ej.: he entrado en la ermita y me he caído al vacío. Antes estaba hablando con Teodoro…"></textarea>
    <div class="meta" id="bugMeta"></div>
    <div class="row">
      <button id="bugDl">💾 Guardar reporte</button>
      <button id="bugVer" class="sec">📂 Ver reportes</button>
      <button id="bugCp" class="sec">📋 Copiar imagen</button>
      ${navigator.canShare ? '<button id="bugSh" class="sec">📤 Compartir</button>' : ''}
      <button id="bugNo" class="sec">Cancelar</button>
    </div>
    <div class="ok" id="bugOk"></div>
    <small>El reporte es una imagen con la captura, tu explicación y los datos de la partida. La primera vez eliges la carpeta de reportes; se guarda en «pendientes» hasta que lo marques como corregido.</small>
  </div>`;
  document.body.appendChild(d);
  d.querySelector('#bugImg').src = BUG21.shot.toDataURL('image/png');
  d.querySelector('#bugMeta').textContent = BUG21.info.join('\n');
  const ok = m => { d.querySelector('#bugOk').textContent = m; };
  d.querySelector('#bugNo').onclick = bugClose21;
  d.querySelector('#bugDl').onclick = async () => {
    const btn = d.querySelector('#bugDl'); if (btn.disabled) return; btn.disabled = true;
    const name = bugName21(), blob = await new Promise(r => bugSheet21().toBlob(r, 'image/png'));
    const meta = { name, t: Date.now(), txt: bugText21(), info: BUG21.info, estado: 'pendiente' };
    bugKeep21();
    if (DIR21.ok) {
      try {
        const root = await bugDir21(true);
        if (root) {
          const pend = await root.getDirectoryHandle('pendientes', { create: true });
          await bugWrite21(pend, name, blob); await bugWrite21(pend, name.replace(/\.png$/, '.json'), JSON.stringify(meta, null, 1));
          btn.textContent = '✅ Guardado'; ok('✅ Guardado en «' + root.name + '/pendientes». Míralo en «📂 Ver reportes».'); return;
        }
        btn.disabled = false; ok('No se ha elegido carpeta. Vuelve a pulsar «💾 Guardar reporte» y elige «Reportes Veterinario Mitico».'); return;
      } catch (e) { console.warn('reportes: no se pudo guardar en la carpeta', e); }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    btn.textContent = '✅ Descargado'; ok('✅ Descargado: ' + name + ' (en Descargas; este navegador no deja elegir carpeta)');
  };
  d.querySelector('#bugVer').onclick = () => bugList21();
  d.querySelector('#bugCp').onclick = () => {
    bugSheet21().toBlob(async b => {
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); bugKeep21(); ok('✅ Copiada. Pégala en WhatsApp o donde quieras con Ctrl+V.'); }
      catch (e) { ok('⚠ Este navegador no deja copiar imágenes; usa «Descargar reporte».'); }
    }, 'image/png');
  };
  const sh = d.querySelector('#bugSh');
  if (sh) sh.onclick = () => {
    bugSheet21().toBlob(async b => {
      const file = new File([b], bugName21(), { type: 'image/png' });
      try { if (!navigator.canShare({ files: [file] })) throw 0; await navigator.share({ files: [file], title: 'Fallo en Veterinario Mítico', text: bugText21() }); bugKeep21(); ok('✅ Enviado.'); }
      catch (e) { if (e && e.name === 'AbortError') return; ok('⚠ No se pudo compartir desde aquí; usa «Descargar reporte».'); }
    }, 'image/png');
  };
  setTimeout(() => d.querySelector('#bugTxt').focus(), 50);
}
function bugText21() { const t = document.getElementById('bugTxt'); return (t && t.value.trim()) || '(sin explicación)'; }
function bugName21() {
  const n = new Date(), p = x => String(x).padStart(2, '0');
  return 'fallo-veterinario-' + n.getFullYear() + p(n.getMonth() + 1) + p(n.getDate()) + '-' + p(n.getHours()) + p(n.getMinutes()) + p(n.getSeconds()) + '.png';
}
// guarda solo el texto de los últimos reportes (las imágenes pesan demasiado para localStorage)
function bugKeep21() {
  try { const k = 'vm_bugs', a = JSON.parse(localStorage.getItem(k) || '[]'); a.push({ t: Date.now(), txt: bugText21(), info: BUG21.info }); localStorage.setItem(k, JSON.stringify(a.slice(-15))); } catch (e) {}
}
// la hoja final: captura arriba, explicación y datos abajo
function bugSheet21() {
  const s = BUG21.shot, W = Math.max(900, Math.min(1600, s.width)), sh = Math.round(s.height * W / s.width), pad = 24;
  const tmp = document.createElement('canvas').getContext('2d');
  const wrap = (txt, font, max) => { tmp.font = font; const out = []; String(txt).split('\n').forEach(par => { let line = ''; par.split(' ').forEach(w => { const t = line ? line + ' ' + w : w; if (tmp.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; }); out.push(line); }); return out; };
  const fT = 'bold 22px Nunito, Segoe UI, sans-serif', fB = '20px Nunito, Segoe UI, sans-serif', fM = '15px Consolas, monospace';
  const tl = wrap(bugText21(), fB, W - pad * 2), ml = wrap(BUG21.info.join('\n'), fM, W - pad * 2);
  const H = sh + pad + 34 + tl.length * 28 + 18 + ml.length * 20 + pad;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#142024'; x.fillRect(0, 0, W, H);
  x.drawImage(s, 0, 0, W, sh);
  let y = sh + pad + 22;
  x.fillStyle = '#ffd66b'; x.font = fT; x.fillText('🐞 Fallo reportado en Veterinario Mítico', pad, y); y += 34;
  x.fillStyle = '#f6eedd'; x.font = fB; tl.forEach(l => { x.fillText(l, pad, y); y += 28; }); y += 18;
  x.fillStyle = '#b9c4bf'; x.font = fM; ml.forEach(l => { x.fillText(l, pad, y); y += 20; });
  return c;
}
/* ---------------- 5. carpeta de reportes (pendientes / corregidos) ----------------
   Navegadores Chromium (Opera GX, Chrome, Edge): se elige la carpeta una vez y se recuerda (IndexedDB).
   Dentro: pendientes/ y corregidos/, cada reporte = NOMBRE.png + NOMBRE.json. Otros navegadores: descarga normal. */
const SUB21 = /^(pendientes|corregidos)$/i;
const DIR21 = { ok: typeof showDirectoryPicker === 'function', h: null, test: new URLSearchParams(location.search).get('bug21') === 'opfs' };
if (DIR21.test) DIR21.ok = true;
function idb21(op, val) {
  return new Promise(res => {
    try {
      const rq = indexedDB.open('vm_reportes', 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore('kv');
      rq.onsuccess = () => { const tx = rq.result.transaction('kv', op === 'get' ? 'readonly' : 'readwrite'), st = tx.objectStore('kv'); const r = op === 'get' ? st.get('dir') : st.put(val, 'dir'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); };
      rq.onerror = () => res(null);
    } catch (e) { res(null); }
  });
}
// devuelve la carpeta con permiso de escritura; ask = puede abrir el selector (necesita un clic reciente)
async function bugDir21(ask, pickNew) {
  if (DIR21.test) return DIR21.h || (DIR21.h = await navigator.storage.getDirectory());
  if (!DIR21.ok) return null;
  if (!DIR21.h && !pickNew) DIR21.h = await idb21('get');
  if (DIR21.h && !pickNew) {
    let p = await DIR21.h.queryPermission({ mode: 'readwrite' });
    if (p === 'prompt' && ask) p = await DIR21.h.requestPermission({ mode: 'readwrite' });
    if (p === 'granted' && !SUB21.test(DIR21.h.name)) return DIR21.h;
    if (SUB21.test(DIR21.h.name)) { DIR21.h = null; if (!ask) return null; }
    else if (!ask) return null;
  }
  if (!ask) return null;
  try { DIR21.h = await showDirectoryPicker({ id: 'vm-reportes', mode: 'readwrite', startIn: 'documents' }); }
  catch (e) { return null; } // canceló
  if (SUB21.test(DIR21.h.name)) { const n = DIR21.h.name; DIR21.h = null; alert('Has elegido «' + n + '», que es una subcarpeta. Elige la de arriba: «Reportes Veterinario Mitico».'); return null; }
  await idb21('put', DIR21.h);
  return DIR21.h;
}
async function bugWrite21(dir, name, data) { const fh = await dir.getFileHandle(name, { create: true }); const w = await fh.createWritable(); await w.write(data); await w.close(); }
async function bugRead21(dir) {
  const out = [];
  for await (const [n, h] of dir.entries()) if (h.kind === 'file' && /\.png$/i.test(n)) out.push(n);
  return out;
}
async function bugMove21(root, name, from, to) {
  const a = await root.getDirectoryHandle(from, { create: true }), b = await root.getDirectoryHandle(to, { create: true });
  for (const n of [name, name.replace(/\.png$/, '.json')]) {
    let fh; try { fh = await a.getFileHandle(n); } catch (e) { continue; }
    let data = await fh.getFile();
    if (n.endsWith('.json')) { try { const m = JSON.parse(await data.text()); m.estado = to === 'corregidos' ? 'corregido' : 'pendiente'; if (to === 'corregidos') m.corregido = Date.now(); else delete m.corregido; data = JSON.stringify(m, null, 1); } catch (e) {} }
    await bugWrite21(b, n, data); await a.removeEntry(n);
  }
}

const LIST21 = { open: false, f: 'pendiente', urls: [], prevUi: null };
async function bugList21() {
  if (!LIST21.open) {
    LIST21.open = true; LIST21.prevUi = null;
    if (!BUG21.open && typeof ui !== 'undefined') { LIST21.prevUi = ui; if (!ui) ui = 'bug'; }
    if (typeof unlock === 'function') unlock();
    const d = document.createElement('div'); d.id = 'bugList';
    d.innerHTML = `<div class="panel"><h2>📂 Reportes de fallos</h2>
      <div class="row" id="blTabs"></div><div id="blBody"></div>
      <div class="row"><button id="blDir" class="sec sm">📁 Cambiar carpeta</button><button id="blClose" class="sec">Cerrar</button></div></div>`;
    document.body.appendChild(d);
    d.querySelector('#blClose').onclick = bugListClose21;
    d.querySelector('#blDir').onclick = async () => { await bugDir21(true, true); bugListDraw21(); };
  }
  bugListDraw21();
}
async function bugListDraw21() {
  const d = document.getElementById('bugList'); if (!d) return;
  const body = d.querySelector('#blBody'), tabs = d.querySelector('#blTabs');
  LIST21.urls.forEach(u => URL.revokeObjectURL(u)); LIST21.urls = [];
  if (!DIR21.ok) { tabs.innerHTML = ''; body.innerHTML = '<p>Este navegador no deja usar una carpeta de reportes: se guardan en Descargas. Usa Opera GX, Chrome o Edge para tener la lista con filtros.</p>'; return; }
  const root = await bugDir21(false);
  if (!root) { tabs.innerHTML = ''; body.innerHTML = '<p>Aún no hay carpeta de reportes elegida (o hay que volver a darle permiso).</p><button id="blPick">📁 Elegir carpeta de reportes</button>'; body.querySelector('#blPick').onclick = async () => { await bugDir21(true); bugListDraw21(); }; return; }
  const all = [];
  for (const [sub, est] of [['pendientes', 'pendiente'], ['corregidos', 'corregido']]) {
    const dir = await root.getDirectoryHandle(sub, { create: true });
    for (const n of await bugRead21(dir)) {
      let m = { name: n, txt: '', t: 0 };
      try { m = Object.assign(m, JSON.parse(await (await (await dir.getFileHandle(n.replace(/\.png$/, '.json'))).getFile()).text())); } catch (e) {}
      if (!m.t) m.t = (await (await dir.getFileHandle(n)).getFile()).lastModified;
      m.estado = est; m.dir = dir; all.push(m);
    }
  }
  all.sort((a, b) => b.t - a.t);
  const cnt = { pendiente: all.filter(r => r.estado === 'pendiente').length, corregido: all.filter(r => r.estado === 'corregido').length };
  tabs.innerHTML = [['pendiente', '🔴 Pendientes', cnt.pendiente], ['corregido', '✅ Corregidos', cnt.corregido], ['todos', 'Todos', all.length]]
    .map(([k, l, n]) => `<button class="sm ${LIST21.f === k ? '' : 'sec'}" data-f="${k}">${l} (${n})</button>`).join('') + `<small style="align-self:center">Carpeta: <b>${root.name}</b></small>`;
  tabs.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { LIST21.f = b.dataset.f; bugListDraw21(); });
  const vis = all.filter(r => LIST21.f === 'todos' || r.estado === LIST21.f);
  if (!vis.length) { body.innerHTML = '<p class="small">' + (LIST21.f === 'pendiente' ? 'No hay fallos pendientes. 🎉' : 'Nada por aquí.') + '</p>'; return; }
  body.innerHTML = '';
  for (const r of vis) {
    const url = URL.createObjectURL(await (await r.dir.getFileHandle(r.name)).getFile()); LIST21.urls.push(url);
    const c = document.createElement('div'); c.className = 'blCard' + (r.estado === 'corregido' ? ' done' : '');
    const fecha = new Date(r.t).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
    c.innerHTML = `<a href="${url}" target="_blank" title="Abrir en grande"><img src="${url}"></a>
      <div><div class="small">${fecha} · <b>${r.estado === 'corregido' ? '✅ Corregido' : '🔴 Pendiente'}</b>${r.corregido ? ' el ' + new Date(r.corregido).toLocaleDateString('es-ES') : ''}</div>
      <div class="blTxt"></div>
      <button class="sm ${r.estado === 'corregido' ? 'sec' : ''}">${r.estado === 'corregido' ? '↩ Volver a pendiente' : '✔ Marcar corregido'}</button></div>`;
    c.querySelector('.blTxt').textContent = r.txt || '(sin explicación)';
    c.querySelector('button').onclick = async () => { await bugMove21(root, r.name, r.estado === 'corregido' ? 'corregidos' : 'pendientes', r.estado === 'corregido' ? 'pendientes' : 'corregidos'); bugListDraw21(); };
    body.appendChild(c);
  }
}
function bugListClose21() {
  const d = document.getElementById('bugList'); if (d) d.remove();
  LIST21.urls.forEach(u => URL.revokeObjectURL(u)); LIST21.urls = [];
  LIST21.open = false;
  if (!BUG21.open && typeof ui !== 'undefined' && ui === 'bug') { ui = LIST21.prevUi; if (!ui && mode === 'play' && typeof showPause === 'function') showPause(); }
}
(function () { // estilos del visor y botón en la pausa
  const st = document.createElement('style');
  st.textContent = `#bugList{position:fixed;inset:0;z-index:9600;background:rgba(5,10,12,.78);display:flex;align-items:center;justify-content:center}
#bugList .panel{width:min(820px,95vw);max-height:92vh;overflow:auto;padding:16px 18px}
#bugList .row{display:flex;gap:8px;flex-wrap:wrap;margin:.5em 0}
.blCard{display:grid;grid-template-columns:220px 1fr;gap:12px;padding:10px;margin:8px 0;background:#142024;border:2px solid #4d6f73;border-left:6px solid #e2463b}
.blCard.done{border-left-color:#6cc15a;opacity:.8}
.blCard img{width:100%;display:block;border:2px solid #0b1214}
.blTxt{margin:.3em 0 .5em;white-space:pre-wrap;user-select:text}`;
  document.head.appendChild(st);
  const p = document.getElementById('pHelp');
  if (p) { const b = document.createElement('button'); b.id = 'pBugs'; b.className = 'sec'; b.textContent = '🐞 Reportes de fallos'; b.onclick = () => bugList21(); p.after(b); }
})();
addEventListener('keydown', e => {
  if (!LIST21.open || BUG21.open) return;
  if (e.code === 'Escape') { e.preventDefault(); bugListClose21(); }
  e.stopImmediatePropagation();
}, true);

function bugClose21() {
  const d = document.getElementById('bugRep'); if (d) d.remove();
  BUG21.open = false; BUG21.shot = null;
  if (typeof ui !== 'undefined' && ui === 'bug') { ui = null; if (mode === 'play' && typeof showPause === 'function') showPause(); }
  if (typeof updCursorUI === 'function') updCursorUI();
}

if (new URLSearchParams(location.search).has('bug21')) setTimeout(bugReport21, 3500);
if (new URLSearchParams(location.search).get('bug21') === 'hoja') setTimeout(() => { const t = document.getElementById('bugTxt'); if (!t) return; t.value = 'Prueba: al hablar con Kiko la ventana se queda en blanco y no puedo cerrarla.'; document.getElementById('bugImg').src = bugSheet21().toDataURL(); }, 5000);
if (DIR21.test) setTimeout(async () => { // prueba con el almacén privado del navegador (OPFS)
  const t = document.getElementById('bugTxt'); if (!t) return;
  t.value = 'Prueba 1: la ventana del tablón se queda en blanco.'; document.getElementById('bugDl').click();
  await new Promise(r => setTimeout(r, 1500)); const root = await bugDir21(false);
  const pend = await root.getDirectoryHandle('pendientes', { create: true }); const n1 = (await bugRead21(pend))[0];
  await bugWrite21(pend, n1.replace('.png', 'b.png'), await (await pend.getFileHandle(n1)).getFile());
  await bugWrite21(pend, n1.replace('.png', 'b.json'), JSON.stringify({ t: Date.now() - 3600e3, txt: 'Prueba 2: me caigo por el sendero de la ermita.' }));
  await bugMove21(root, n1, 'pendientes', 'corregidos');
  LIST21.f = new URLSearchParams(location.search).get('f') || 'todos'; bugList21();
}, 5000);
