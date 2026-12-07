'use strict';
/* =========================================================
   VETERINARIO MÍTICO · lore14 · pedido 7-12
   1) Colores de las crías: mismo color → ese color; colores distintos → uno de los dos, por turnos (50/50 sin azar)
   2) Pedir perdón a Vaelion la noche de la 10.ª criatura acaba el terror (el pueblo sigue inquieto)
   3) Ritual: «Entregar criatura» en el diálogo de Vaelion, una oportunidad extra por acertijo,
      plazo total para las 3 y final alternativo «El desterrado» si fallas dos veces o se acaba el tiempo
   4) Contador del ritual arriba, en el HUD
   ========================================================= */
const Q14 = new URLSearchParams(location.search);
RIT.total = RIT.days * RIT.rounds;   // días para entregarlas TODAS (18)
RIT.tries = 2;                       // en TODO el ritual: el primer fallo avisa, el segundo es el final

/* ---------------- 1) colores de las crías ---------------- */
function sameCol(a, b) {
  if (a === 'rainbow' || b === 'rainbow') return a === b;
  const x = new THREE.Color(a), y = new THREE.Color(b);
  return Math.abs(x.r - y.r) + Math.abs(x.g - y.g) + Math.abs(x.b - y.b) < .04;
}
// por turnos: la primera vez que cruzas esa pareja de colores sale uno, la siguiente el otro, y así
function altPick(a, b) {
  S.colAlt = S.colAlt || {};
  const [p, q] = [String(a), String(b)].sort(), k = p + '~' + q;
  const t = S.colAlt[k] || 0; S.colAlt[k] = t ^ 1;
  const r = t ? q : p;
  return r === String(a) ? a : b;
}
function colorRule(res) {
  if (res.bred && breedSel.a != null) {
    const ca = S.creations.find(x => x.id === breedSel.a), cb = S.creations.find(x => x.id === breedSel.b);
    if (ca && cb) res.color = sameCol(ca.color, cb.color) ? ca.color : altPick(ca.color, cb.color);
  } else if (labSel.a && labSel.b) {
    const [a, va] = labSel.a.split('|'), [b, vb] = labSel.b.split('|');
    if (res.kind === 'pura') { res.v = va === vb ? va : altPick(va, vb); res.color = colorOf(a, res.v); }
    else { const ca = colorOf(a, va), cb = colorOf(b, vb); res.color = sameCol(ca, cb) ? ca : altPick(ca, cb); }
  }
}
const _placeEgg14 = placeEgg;
placeEgg = function (res) {
  try { if (res) colorRule(res); } catch (e) { console.warn('lore14 color', e); }
  return _placeEgg14(res);
};
// texto del fusionador
const _openLab14 = openLab;
openLab = function (tab) {
  const r = _openLab14(tab);
  const box = $('#mbox');
  if (box) box.querySelectorAll('p').forEach(p => {
    if (p.innerHTML.includes('Misma especie: colores raros')) p.innerHTML = p.innerHTML.replace('Misma especie: colores raros. Distintas: híbrido único.', 'Mismo color: la cría sale de ese color. Colores distintos: sale uno de los dos, por turnos. Especies distintas: híbrido único.');
    if (p.innerHTML.includes('heredando rasgos y colores')) p.innerHTML = 'Cruza dos de tus criaturas. Si son del mismo color, la cría sale de ese color; si no, de uno de los dos, por turnos.';
  });
  return r;
};

/* ---------------- 2) perdón la noche del terror ---------------- */
function endTerrorByForgiveness() {
  S.terror = 0; S.angel.forgivenDay = S.day; S.g17Forgiven = S.day;
  addStress(Math.max(0, 55 - (S.stress || 0)));   // el pueblo se queda inquieto
  SFX.zap(); flashWhite(); rumble(.3);
  angelBox('¿PERDÓN?<br>...<br>LAS RUEDAS SE DETIENEN. LA TIERRA CALLARÁ ESTA NOCHE.<br>PERO LOS TUYOS NO OLVIDARÁN LO QUE HAN SENTIDO. NI YO TAMPOCO.',
    '<p class="small">Se acaba el terror: los vecinos vuelven a salir. La inquietud del pueblo sigue alta.</p><div class="row"><button id="rOk">Marcharte</button></div>');
  $('#rOk').onclick = () => closeModal(true);
  later(() => toast('🌕 La tierra deja de rugir. La luz del valle se apaga despacio.', 'good'), 1500);
  later(() => toast('🚪 Los vecinos se asoman a las puertas, con el candil en la mano.', 'bad'), 4000);
  later(() => toast(`😟 Pueblo ${stressTier() >= 2 ? 'muy inquieto' : 'inquieto'}: hablan de ti en voz baja y miran hacia el valle.`, 'bad'), 6500);
  addClue('Pediste perdón a Vaelion la noche de la décima criatura. La tierra calló, pero el pueblo no lo ha olvidado.');
  save();
}
document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('#aPerdon')) return;
  if (!terrorOn()) return;            // fuera de esa noche, el perdón de siempre (lore.js)
  e.stopImmediatePropagation(); e.preventDefault();
  endTerrorByForgiveness();
}, true);
// los vecinos, el día del perdón, comentan lo que pasó
const AVISOS_PERDON = [
  'Anoche la tierra rugió... y de pronto, silencio. Dicen que alguien bajó al valle a suplicar.',
  'No pienso dormir tranquilo en una semana. Esa luz... aún la veo al cerrar los ojos.',
  'Mi hija pregunta si van a volver los temblores. ¿Qué le digo?',
  'Algunos dicen que fue culpa de tus bichos. Yo no digo nada... pero lo pienso.',
  'Hemos puesto sal en las puertas. Por si acaso.',
];
const _talkVillager14 = talkVillager;
talkVillager = function (w) {
  if (S.g17Forgiven != null && S.day - S.g17Forgiven <= 1 && !terrorOn() && Math.random() < .5) {
    const l = pick(AVISOS_PERDON);
    faceTo(w.p, player.x, player.z); w.wait = 6; say(`${w.name} · ${w.job}`, l, Math.max(5, l.length * .06)); return;
  }
  _talkVillager14(w);
};

/* ---------------- 3) ritual: entrega, segunda oportunidad, plazo total ---------------- */
const ritLeft = () => S.rit.act ? S.rit.act.deadline - S.day : 0;
riddleCard = function () {
  const a = S.rit.act, R = curR(), left = ritLeft();
  const tries = RIT.tries - (a.miss || 0);
  return `<div style="border:1px solid #c9a24a;border-radius:6px;padding:10px 14px;margin:10px 0;background:rgba(40,28,8,.35)">
    <p class="small">Acertijo ${a.stage + 1} de ${RIT.rounds}${a.miss ? ' · <b style="color:#ff8a6a">ÚLTIMA OPORTUNIDAD</b>' : ''}</p>
    <h3 style="margin:.2em 0">${R.t}</h3>
    <p class="lorep"><i>«${R.x}»</i></p>
    <p class="small">Plazo para entregar las ${RIT.rounds}: hasta el final del día ${a.deadline} (${left <= 0 ? 'hoy es el último día' : left === 1 ? 'queda 1 día' : `quedan ${left} días`}). Llévasela a Vaelion o al círculo de runas, de una en una. ${tries === 1 ? 'Ya fallaste una vez: si vuelves a fallar, pierdes el ritual.' : 'Tienes un error de margen en todo el ritual.'}</p></div>`;
};
challengeAngel = function () {
  ensure13();
  const r = S.rit;
  if (S.ended) return;
  if (r.act) { openDeliver('angel'); return; }
  if (r.next && S.day < r.next) { angelBox(`¿OTRA VEZ TÚ? AÚN HUELES A DERROTA.<br>VUELVE CUANDO EL SOL HAYA DADO SUS VUELTAS.`, `<p class="small">Podrás volver a desafiarle el día ${r.next}.</p><div class="row"><button id="rOk">Marcharte</button></div>`); $('#rOk').onclick = () => closeModal(true); return; }
  if (S.g17 !== 'done' || S.created < RIT.minCreated) { closeModal(true); expel('INSOLENTE. AÚN NO HAS TEJIDO LO SUFICIENTE PARA MIRARME A LOS OJOS.'); addStress(10); return; }
  if (S.pop < RIT.fama) { angelBox(`¿QUIÉN ERES TÚ? EN TU PROPIO PUEBLO APENAS SE PRONUNCIA TU NOMBRE. VUELVE CUANDO PESE MÁS.`, `<p class="small">Necesitas al menos ${RIT.fama} ⭐ de fama.</p>`); return; }
  angelBox(`¿ME RETAS, CRIATURA DE BARRO? BIEN.<br>EL RITUAL DE LAS RUNAS: TE DIRÉ ${RIT.rounds} ENIGMAS, UNO TRAS OTRO. CADA UNO ESCONDE UNA BESTIA QUE TÚ DEBES TEJER: DOS SANGRES Y UN COLOR. TRÁEMELAS DE UNA EN UNA ANTES DE QUE EL SOL DÉ ${RIT.total} VUELTAS.<br>SI ME TRAES LA EQUIVOCADA, TE CONCEDERÉ UN ÚNICO ERROR EN TODO EL RITUAL. EL SEGUNDO... O EL SOL... Y CERRARÉ MIS HILOS PARA TI.`,
    `<p class="small">Si fallas dos veces o se acaba el plazo, pierdes el ritual: el mundo sigue igual, pero durante ${RIT.cooldown} días tu laboratorio solo podrá tejer 1 criatura al día (y con menos mutaciones). Luego podrás volver a retarle. Si ganas, la historia termina.</p>
     <div class="row"><button id="rYes">✊ Acepto el ritual</button><button id="rNo" class="sec">Todavía no</button></div>`);
  $('#rNo').onclick = () => closeModal(true);
  $('#rYes').onclick = () => {
    const list = ACERTIJOS.map((_, i) => i).sort(() => Math.random() - .5).slice(0, RIT.rounds);
    r.act = { list, stage: 0, deadline: S.day + RIT.total, miss: 0 };
    giveRiddleClue(); save();
    SFX.zap(); flashWhite(); shakeT = 1.2; shakeA = .08; rumble(.4);
    angelBox('ESCUCHA.', riddleCard() + '<div class="row"><button id="rOk">Lo traeré</button></div>');
    $('#rOk').onclick = () => closeModal(true);
  };
};
// lista de entrega (desde Vaelion o desde el círculo)
function openDeliver(src) {
  ensure13();
  if (S.ended) return;
  if (!S.rit.act) { if (src === 'circle') say('Círculo de runas', 'Las runas giran despacio, esperando. Solo Vaelion puede despertarlas.'); return; }
  const list = S.creations.map(c => `<div class="samp" style="display:flex;align-items:center;gap:8px;margin:4px 0">
      <img src="${thumb(c, 'c' + c.id)}" style="width:48px;height:48px"><span style="flex:1"><b>${c.pet}</b> · ${c.name}</span>
      <button class="sm" data-rit="${c.id}">Entregar</button></div>`).join('');
  const head = src === 'angel' ? '<h2>👁️ Entregar a Vaelion</h2>' : '<h2>🔱 Círculo de runas</h2>';
  openModal(`${head}${riddleCard()}
    <h3>Tus criaturas</h3>${S.creations.length ? `<div style="max-height:40vh;overflow:auto">${list}</div>` : '<p class="small">No tienes ninguna criatura guardada. Tendrás que tejerla en el laboratorio.</p>'}
    <div class="row"><button id="rClose" class="sec">${src === 'angel' ? 'Todavía no la tengo' : 'Alejarte del círculo'}</button></div>`, { cls: 'panel' });
  $('#rClose').onclick = () => closeModal(true);
  $('#mbox').querySelectorAll('[data-rit]').forEach(b => b.onclick = () => {
    const c = S.creations.find(x => x.id == b.dataset.rit); if (!c) return;
    const last = (S.rit.act.miss || 0) + 1 >= RIT.tries;
    openModal(`<h2>¿Entregar a ${c.pet}?</h2><p>${last ? 'Es tu <b>última oportunidad</b>: si no es la criatura del enigma, <b>pierdes el ritual</b>.' : 'Si no es la criatura del enigma, Vaelion te la devolverá, pero gastarás <b>tu único error</b> del ritual.'} Si lo es, se la queda.</p>
      <div class="row"><button id="rGo">Entregarla</button><button id="rBack" class="sec">Pensarlo mejor</button></div>`);
    $('#rBack').onclick = () => openDeliver(src);
    $('#rGo').onclick = () => offerToCircle(c);
  });
}
openCircle = function () {
  ensure13();
  if (S.ended) { say('Círculo de runas', 'Piedra fría. Las runas ya no dicen nada.'); return; }
  openDeliver('circle');
};
offerToCircle = function (c) {
  const R = curR(), a = S.rit.act;
  const at = new THREE.Vector3(0, VALLEY_Y + 1.5, 202);
  if (!ritMatch(c, R)) {
    a.miss = (a.miss || 0) + 1;
    if (a.miss >= RIT.tries) { ritualLose(`${c.pet.toUpperCase()}. OTRA VEZ NO.`); return; }
    save(); SFX.angry(); flashWhite(); shakeT = 1.4; shakeA = .12; rumble(.6); addStress(5);
    angelBox(`${c.pet.toUpperCase()} NO ES LO QUE TE PEDÍ.<br>LLÉVATELA. TE CONCEDO UN ÚNICO ERROR EN TODO EL RITUAL, CRIATURA DE BARRO. NO HABRÁ OTRO.`,
      riddleCard() + '<div class="row"><button id="rOk">Lo traeré</button></div>');
    $('#rOk').onclick = () => closeModal(true);
    return;
  }
  (a.given = a.given || []).push(c);             // por si luego vuelves al día anterior (lore15)
  S.creations.splice(S.creations.indexOf(c), 1); refreshLabVisuals();
  SFX.zap(); SFX.creature(c.sp, 'happy'); burst(at, [0xffd66b, 0xffffff, 0x9ef0ff], 70, { e: 1 });
  shakeT = 1.5; shakeA = .1; rumble(.5);
  if (a.stage + 1 >= RIT.rounds) { closeModal(true); ritualWin(); return; }
  a.stage++; giveRiddleClue(); save();          // el plazo NO se reinicia: es para las tres
  const msg = a.stage === 1 ? `${c.pet.toUpperCase()}. SÍ... ES EXACTAMENTE LO QUE NOMBRÉ. LAS RUNAS LA ACEPTAN.<br>NO TE CONFÍES.` : `OTRA VEZ. ¿CÓMO LO HACES? MIS RUEDAS CHIRRÍAN.<br>EL ÚLTIMO. EL MÁS ANTIGUO.`;
  angelBox(msg, riddleCard() + '<div class="row"><button id="rOk">Lo traeré</button></div>');
  $('#rOk').onclick = () => closeModal(true);
};
// botón «Entregar criatura» en el diálogo de Vaelion mientras dura el ritual
function addDeliverBtn() {
  if (!S.rit || !S.rit.act || S.ended) return;
  const row = $('#mbox .angelbox .row'); if (!row || row.querySelector('#aEntr')) return;
  const b = document.createElement('button'); b.id = 'aEntr'; b.textContent = `🔱 Entregar criatura (${S.rit.act.stage + 1}/${RIT.rounds})`;
  b.onclick = () => openDeliver('angel');
  row.prepend(b);
}
const _talkAngel14 = talkAngel;
talkAngel = function () { _talkAngel14(); addDeliverBtn(); };
new MutationObserver(() => { if (S && mode === 'play') addDeliverBtn(); }).observe(document.body, { childList: true, subtree: true });

/* ---------------- 3b) derrota (7-12, 2.º ajuste): el mundo NO cambia; el laboratorio queda limitado y puedes volver a retarle ---------------- */
RIT.labLimit = 1;   // criaturas al día mientras dura el castigo
ritualLose = function (why) {
  const r = S.rit;
  if (r.act && r.act.given) { r.act.given.forEach(c => S.creations.push(c)); refreshLabVisuals(); }   // te devuelve las que ya entregaste
  r.act = null; r.losses++; r.curse = Math.min(RIT.curseMax, r.curse + 1); r.next = S.day + RIT.cooldown; r.limitTo = r.next - 1;
  addStress(5); save();
  SFX.angry(); flashWhite(); shakeT = 2; shakeA = .14; rumble(.7);
  angelBox(`${why}<br>HAS FALLADO, CRIATURA DE BARRO. NO MERECES MI IRA... SOLO MI DESPRECIO.<br>CIERRO MIS HILOS PARA TI: TU TELAR TEJERÁ MENOS ABERRACIONES, Y MÁS PARECIDAS A LO QUE YA EXISTE.<br>VUELVE DENTRO DE ${RIT.cooldown} DÍAS, SI TE QUEDA ORGULLO.`,
    `<p class="small">Has perdido el ritual. El mundo sigue igual, pero hasta el día ${r.limitTo} incluido tu laboratorio solo puede crear ${RIT.labLimit} criatura al día, y tus fusiones y cruces tienen −${Math.round(r.curse * 3.5)} % de mutaciones. Las criaturas que ya le habías entregado vuelven contigo. Podrás retarle otra vez desde el día ${r.next}.</p><div class="row"><button id="rOk">Marcharte</button></div>`);
  $('#rOk').onclick = () => closeModal(true);
  addClue(`Perdiste el ritual de las runas el día ${S.day}. Hasta el día ${r.limitTo}, solo 1 criatura al día en el laboratorio. Podrás retarle de nuevo el día ${r.next}.`);
};
const labLimited = () => S.rit && S.rit.limitTo && S.day <= S.rit.limitTo && (S.today.tej || 0) >= RIT.labLimit;
const _fuse14 = fuse, _breed14 = breed, _placeEggR = placeEgg;
const limitMsg = () => toast(`🔱 La maldición de Vaelion: hoy ya has tejido ${RIT.labLimit} criatura. Hasta el día ${S.rit.limitTo}, solo ${RIT.labLimit} al día.`, 'bad');
fuse = function () { ensure13(); if (labLimited()) { limitMsg(); return; } return _fuse14.apply(this, arguments); };
breed = function () { ensure13(); if (labLimited()) { limitMsg(); return; } return _breed14.apply(this, arguments); };
placeEgg = function (res) { const r = _placeEggR.apply(this, arguments); if (S && S.today) S.today.tej = (S.today.tej || 0) + 1; return r; };
endScreen = function () {
  const st = S.st || {}, lose = S.ended === 'ira';
  openModal(`<h2>🌋 FIN · ${lose ? 'La ira del telar' : 'El telar vacío'}</h2>
    ${lose
      ? `<p class="lorep">Vaelion se deshizo en un grito de luz, y con él cada criatura que había tejido: las del pueblo, las de tu clínica, las del cielo. Al norte, la montaña se partió y empezó a escupir fuego. La ceniza cubrió el valle y el verde se marchitó en una sola noche.</p>
         <p class="lorep">Fallaste el ritual. Ya no queda nada que curar... ni nadie que te lo pida.</p>`
      : `<p class="lorep">Las criaturas se deshicieron en hebras de luz, una tras otra: las del pueblo, las de tu clínica, las del cielo. El círculo se apagó y, con él, el verde del valle. Al norte, la montaña despertó y empezó a escupir fuego, como si la tierra llorase al que la tejía.</p>
         <p class="lorep">Ganaste el ritual. Nadie volverá a tejer bestias en esta tierra... ni siquiera tú.</p>`}
    <p class="small">Día ${S.day} · ${S.created} criaturas creadas · ${S.pop} ⭐ de fama${st.cured != null ? ` · ${st.cured} pacientes curados` : ''}.</p>
    <div class="row"><button id="eWalk">Seguir caminando por el mundo apagado</button><button id="eMenu" class="sec">Volver al menú</button></div>`, { cls: 'panel' });
  $('#eWalk').onclick = () => closeModal(true);
  $('#eMenu').onclick = () => { save(); location.reload(); };
};

/* ---------------- volcán: la montaña del norte en erupción tras cualquier final ---------------- */
const VOL = { x: 6, z: -112 };
let volc = null;
function buildVolcano() {
  const g = new THREE.Group();
  const y = meshH(VOL.x, VOL.z);
  VOL.y = y;
  const glowM = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  // cono volcánico apoyado en la ladera (la base se hunde en la montaña)
  const R0 = 42, R1 = 14, H = 96, base = y - 30, top = base + H;
  VOL.top = top;
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(R1, R0, H, 22, 4, true), new THREE.MeshLambertMaterial({ color: 0x2b1d18, flatShading: true }));
  cone.position.set(VOL.x, base + H / 2, VOL.z); g.add(cone);
  const pit = new THREE.Mesh(new THREE.CylinderGeometry(R1 * .95, R1 * .6, 8, 22, 1, true), new THREE.MeshBasicMaterial({ color: 0x5a1406, side: THREE.BackSide, fog: false }));
  pit.position.set(VOL.x, top - 4, VOL.z); g.add(pit);
  const lava = new THREE.Mesh(new THREE.CircleGeometry(R1 * .9, 22), new THREE.MeshBasicMaterial({ color: 0xff5a10, fog: false }));
  lava.rotation.x = -Math.PI / 2; lava.position.set(VOL.x, top - 2.5, VOL.z); g.add(lava);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(24, 16, 12), glowM(0xff4a10, .35)); glow.position.set(VOL.x, top + 4, VOL.z); g.add(glow);
  // ríos de lava: del borde del cráter, por la cara del cono, hasta media ladera (no llegan al pueblo)
  const flows = [];
  for (const ang of [-.45, .05, .5]) {
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const r = R1 + i * 2.4, a2 = ang + Math.sin(i * .7 + ang * 9) * .06;
      const x = VOL.x + Math.sin(a2) * r, z = VOL.z + Math.cos(a2) * r;
      const yc = r <= R0 ? top - (r - R1) / (R0 - R1) * H : -1e9;
      pts.push(new THREE.Vector3(x, Math.max(yc + .6, meshH(x, z) + .5), z));
    }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 50, 1.6, 6), new THREE.MeshBasicMaterial({ color: 0xff6a18, fog: false }));
    g.add(m); flows.push(m);
  }
  // columna de humo y ceniza
  const smokeTex = picTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(60,50,48,1)'); gr.addColorStop(.6, 'rgba(45,38,36,.6)'); gr.addColorStop(1, 'rgba(40,34,32,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  const puffs = [];
  for (let i = 0; i < 46; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, fog: false, opacity: .85 }));
    sp.userData.t = Math.random(); g.add(sp); puffs.push(sp);
  }
  const light = new THREE.PointLight(0xff5a20, 4, 520); light.position.set(VOL.x, VOL.top + 20, VOL.z); g.add(light);
  scene.add(g);
  volc = { g, lava, glow, flows, puffs, light, t: 0, bomb: 0, boom: 6 };
}
function updVolcano(dt) {
  if (!volc) buildVolcano();
  const v = volc; v.t += dt; const t = v.t;
  v.glow.material.opacity = .3 + Math.sin(t * 3.1) * .08 + Math.sin(t * 7.3) * .04;
  v.lava.material.color.setHSL(.04 + Math.sin(t * 2) * .012, 1, .5 + Math.sin(t * 5) * .05);
  v.flows.forEach((f, i) => f.material.color.setHSL(.03, 1, .4 + Math.sin(t * 1.7 + i) * .06));
  v.light.intensity = 3.5 + Math.sin(t * 4.3) * .8 + Math.random() * .4;
  for (const p of v.puffs) {
    p.userData.t = (p.userData.t + dt * .035) % 1; const k = p.userData.t;
    p.position.set(VOL.x + Math.sin(k * 6 + p.id) * 10 * k + k * 70, VOL.top + 4 + k * 230, VOL.z - k * 30);
    p.scale.setScalar(18 + k * 90); p.material.opacity = .85 * Math.min(1, k * 8) * (1 - k);
  }
  // bombas de lava
  v.bomb -= dt;
  if (v.bomb <= 0) { v.bomb = rnd(.15, .5); burst(new THREE.Vector3(VOL.x + rnd(-6, 6), VOL.top, VOL.z + rnd(-6, 6)), [0xff6a10, 0xffb030, 0xff3a00], 4, { e: 1, g: -9, life: 3.2, size: rnd(.7, 1.6), dir: new THREE.Vector3(rnd(-5, 5), rnd(16, 24), rnd(-5, 5)) }); }
  // explosiones y temblores
  v.boom -= dt;
  if (v.boom <= 0) {
    v.boom = rnd(10, 22);
    burst(new THREE.Vector3(VOL.x, VOL.top + 2, VOL.z), [0xff6a10, 0xffd060, 0xff3a00, 0x333333], 40, { e: 1, g: -9, life: 4, size: rnd(1, 2.2), dir: new THREE.Vector3(rnd(-8, 8), rnd(22, 32), rnd(-8, 8)) });
    const d = Math.hypot(player.x - VOL.x, player.z - VOL.z), k = clamp(1.4 - d / 400, .25, 1);
    later(() => { rumble(k); shakeT = Math.max(shakeT, 2.5); shakeA = .08 * k; }, Math.min(1500, d * 3));
  }
}
// cielo rojizo de ceniza (se tiñe al final de cada fotograma, después del cielo normal)
const ASH = new THREE.Color(0x4a1a0c), ASH_TOP = new THREE.Color(0x24100a);
function ashSky() {
  if (inHouse != null) return;
  scene.background.lerp(ASH, .7); scene.fog.color.copy(scene.background);
  scene.fog.near = 50; scene.fog.far = 430;
  sun.color.lerp(new THREE.Color(0xff8a50), .6); sun.intensity *= .6; hemi.intensity *= .65; hemi.color.lerp(new THREE.Color(0xc06040), .5);
  if (typeof skyDome !== 'undefined') { const u = skyDome.material.uniforms; u.hor.value.lerp(ASH, .75); u.top.value.lerp(ASH_TOP, .8); u.sunCol.value.multiplyScalar(.25); }
}

/* ---------------- 4) contador del ritual en el HUD ---------------- */
let ritHud = null;
function updRitHud() {
  if (!ritHud) {
    const hud = $('#hud'); if (!hud) return;
    ritHud = document.createElement('div'); ritHud.className = 'line';
    ritHud.innerHTML = '<div class="stat" id="hRit" style="border-color:#c9a24a;color:#ffd66b"></div>';
    hud.appendChild(ritHud);
  }
  const a = S.rit && S.rit.act;
  ritHud.style.display = a ? '' : 'none';
  if (!a) return;
  const left = ritLeft();
  const txt = `🔱 Ritual de Vaelion · ${a.stage}/${RIT.rounds} entregadas · ${left <= 0 ? '¡HOY es el último día!' : left === 1 ? 'queda 1 día' : `quedan ${left} días`}${a.miss ? ' · ⚠️ última oportunidad' : ''}`;
  const el = $('#hRit'); if (el.textContent !== txt) el.textContent = txt;
}
const _step14 = step;
step = function (dt) {
  _step14(dt);
  if (mode !== 'play' || !S) return;
  ensure13(); updRitHud();
  if (S.ended) { updVolcano(dt); ashSky(); }
};

/* ---------------- depuración: ?color14  ?perdon14  ?rit14[&rfail|&rfail2|&rtime] ---------------- */
(function () {
  const _dh = debugHooks;
  debugHooks = function () {
    _dh();
    ensure13();
    if (Q14.has('color14')) {
      const out = [];
      const tryF = (ka, kb) => { const res = { kind: ka.split('|')[0] === kb.split('|')[0] ? 'pura' : 'hibrida' }; labSel.a = ka; labSel.b = kb;
        try { colorRule(res); } finally { labSel.a = labSel.b = null; }
        return res.v || '#' + (res.color === 'rainbow' ? 'rainbow' : res.color.toString(16)); };
      for (let i = 0; i < 4; i++) out.push('dragon esm+esm: ' + tryF('dragon|esmeralda', 'dragon|esmeralda'));
      for (let i = 0; i < 4; i++) out.push('dragon esm+zaf: ' + tryF('dragon|esmeralda', 'dragon|zafiro'));
      for (let i = 0; i < 4; i++) out.push('dragon esm + grifo zaf: ' + tryF('dragon|esmeralda', 'grifo|zafiro'));
      out.push('esmeralda=#' + VAR.esmeralda.hex.toString(16) + ' zafiro=#' + VAR.zafiro.hex.toString(16));
      console.log('COLOR14 ' + out.join(' | '));
    }
    if (Q14.has('volcan')) { S.ended = Q14.get('volcan') || 'ira'; for (let i = 0; i < 60; i++) step(1 / 20); }
    if (Q14.has('perdon14')) {
      S.created = RIT.minCreated - 1; onCreatureCreated({ name: 'Prueba', bred: false }); g17Wait = 0; for (let i = 0; i < 40; i++) step(1 / 20);
      teleport(0, 190, Math.PI); step(1 / 20);
      talkAngel(); $('#aPerdon').click();
      console.log('PERDON14 terror=' + terrorOn() + ' stress=' + S.stress);
    }
    if (Q14.has('rit14')) {
      S.g17 = 'done'; S.created = Math.max(S.created, RIT.minCreated); S.pop = Math.max(S.pop, RIT.fama); S.angelGateOpen = true; refreshAngelGate();
      S.rit.act = { list: [0, 1, 2], stage: 0, deadline: S.day + RIT.total, miss: 0 };
      teleport(0, 190, Math.PI); player.pitch = .3; step(1 / 20);
      const wrong = () => { giveRiddleCreature(ACERTIJOS[5]); offerToCircle(S.creations[S.creations.length - 1]); };
      if (Q14.has('rfail')) wrong();
      else if (Q14.has('rfail2')) { wrong(); wrong(); later(() => $('#rEnd') && $('#rEnd').click(), 200); }
      else if (Q14.has('rtime')) { S.rit.act.deadline = S.day - 1; ritualLose('EL SOL HA DADO SUS VUELTAS Y NO HAS VENIDO.'); later(() => $('#rEnd') && $('#rEnd').click(), 200); }
      else if (Q14.has('rwin14')) { S.rit.act.stage = RIT.rounds - 1; giveRiddleCreature(curR()); offerToCircle(S.creations[S.creations.length - 1]); later(() => $('#rEnd') && $('#rEnd').click(), 200); }
      else if (Q14.has('rok')) { giveRiddleCreature(curR()); offerToCircle(S.creations[S.creations.length - 1]); }
      else { talkAngel(); }
      console.log('RIT14 ' + JSON.stringify(S.rit.act) + ' ended=' + S.ended);
    }
  };
})();
