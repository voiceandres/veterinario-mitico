'use strict';
/* =========================================================
   VETERINARIO MÍTICO · lore13 · G17 la noche de la décima criatura,
   C4 desafío a Vaelion (ritual de runas con acertijos),
   cotilleos raros de los aldeanos
   ========================================================= */
const Q13 = new URLSearchParams(location.search);
function ensure13() {
  if (!S) return;
  if (S.g17 === undefined) S.g17 = 0;           // 0 · 'pend' · 'done'
  if (S.terror === undefined) S.terror = 0;     // día en que pasó el evento (dura esa noche)
  S.rit = S.rit || { act: null, next: 0, curse: 0, wins: 0, losses: 0 };
  S.gossip = S.gossip || { bag: [], day: 0, n: 0 };
}
const terrorOn = () => !!(S && mode === 'play' && S.terror && S.terror === S.day);

/* ---------------- datos: acertijos del ritual (C4) ---------------- */
// a/b = especies que tiene que llevar en la sangre (en cualquier orden); v = color
const ACERTIJOS = [
  { t: 'El juramento de la naturaleza', a: 'dragon', b: 'grifo', v: 'esmeralda',
    x: 'En mi sangre conviven la criatura que los antiguos asociaron con la destrucción de los reinos y el soberano alado que jamás necesitó ser domado. Mi esencia conserva el tono de la gema que duerme bajo las raíces de los árboles.' },
  { t: 'El engaño de los inmortales', a: 'unicornio', b: 'kitsune', v: 'zafiro',
    x: 'La pureza de una antigua leyenda se mezcla con el espíritu oriental capaz de adoptar rostros ajenos y conducir a los viajeros hacia su perdición. Mi esencia posee el fulgor de la piedra que los antiguos relacionaban con la sabiduría y la nobleza.' },
  { t: 'La sentencia de piedra', a: 'quimera', b: 'basilisco', v: 'onix',
    x: 'Una naturaleza dividida en varias bestias comparte su sangre con el monarca de los reptiles, cuya presencia inspiraba temor incluso antes de revelar su verdadero poder. Mi piel tiene el tono de aquello que absorbe la luz sin devolverla.' },
  { t: 'El secreto de las aguas eternas', a: 'kraken', b: 'hidra', v: 'albino',
    x: 'Del abismo procede una criatura cuya llegada anunciaba el fin de los navegantes; de otra estirpe heredo la capacidad de convertir una herida en muchas amenazas. Mi cuerpo carece del color que distingue a los seres vivos.' },
  { t: 'El ciclo de los antiguos', a: 'fenix', b: 'nessie', v: 'dorado',
    x: 'Mi origen pertenece a quien convirtió su final en un nuevo comienzo y a una criatura cuya existencia ha sido perseguida durante siglos entre las brumas de las Highlands. Mi cuerpo refleja el metal que los reyes codiciaban por encima de todos los demás.' },
  { t: 'La paradoja celestial', a: 'fenix', b: 'kraken', v: 'arcoiris',
    x: 'Mi naturaleza une al ser que desafía a la muerte con aquel que convirtió los océanos en su territorio. En mi cuerpo se reúnen los tonos que aparecen cuando la luz atraviesa una tormenta.' },
  { t: 'El pacto de las apariencias', a: 'quimera', b: 'kitsune', v: 'rubi',
    x: 'Mi sangre procede de una criatura que jamás tuvo una única naturaleza y de un espíritu que, según las antiguas historias, podía engañar incluso a los hombres más sabios. Mi piel comparte el tono de la gema que simboliza el corazón y la guerra.' },
  { t: 'La creación imposible', a: 'dragon', b: 'basilisco', v: 'cuarzo',
    x: 'De una estirpe que dominó los cielos y el fuego heredo mi fuerza; de otra, el terror que convirtió una simple mirada en una sentencia. Mi piel tiene la delicadeza cromática de una gema asociada al amor y la serenidad.' },
  { t: 'La leyenda que nunca muere', a: 'grifo', b: 'nessie', v: 'amatista',
    x: 'Mi sangre une al guardián de los tesoros celestiales con una criatura que ha sido buscada durante generaciones sin que nadie consiga demostrar su existencia. Mi esencia recuerda a la piedra que los antiguos vinculaban con la protección espiritual y los sueños.' },
  { t: 'El guardián de las profundidades', a: 'unicornio', b: 'hidra', v: 'esmeralda',
    x: 'La criatura que representa la pureza de los antiguos relatos comparte mi origen con aquella cuyo nombre quedó ligado a uno de los trabajos más temidos de Heracles. Mi piel conserva el tono de la gema que representa la vida y la renovación.' },
];
const RIT = { rounds: 3, days: 6, cooldown: 7, fama: 40, minCreated: 10, curseMax: 3 };

/* ---------------- datos: cotilleos (raros, casi sin repetir) ---------------- */
const COTILLEOS = [
  'El otro día mi dragón se comió el ónix que tenía guardado en el cajón. Ahora absorbe toda la luz de mi casa. ¡Tengo que cenar con una vela y aun así no veo ni el plato!',
  'Mi grifo encontró una piedra entre los árboles y se empeñó en llevársela al nido. Desde entonces no hay quien lo saque de allí. Dice que tiene el mismo color que el bosque después de la lluvia. ¡Menudo dramático!',
  'Le regalé un zafiro a mi unicornio y ahora no quiere beber de ningún río que no tenga ese mismo tono. ¡Se ha vuelto más exigente que un noble de palacio!',
  'Mi hidra se metió en una montaña nevada y volvió completamente blanca. Ahora sus otras cabezas no la reconocen. ¡Llevan tres días discutiendo sobre quién es la original!',
  'Mi fénix se posó encima de una caja de monedas y ahora no hay quien lo mueva. Dice que ese brillo es digno de un rey. ¡Como siga así, tendré que cobrarle alquiler al pájaro!',
  'Vi un kraken salir del agua después de una tormenta y parecía que se había tragado el arcoíris entero. ¡Hasta sus tentáculos cambiaban de color! No sé qué habrá desayunado ese día.',
  'Mi kitsune se ha obsesionado con una piedra roja como las brasas. La esconde entre sus colas y luego finge que no sabe dónde está. ¡Lo peor es que cada vez que le pregunto, me aparecen dos piedras más!',
  'Mi vecino pintó su casa de un rosa tan suave que parece el interior de una concha. Dice que se inspiró en el cuarzo rosa. Yo creo que simplemente se quedó sin pintura blanca.',
  'Mi cuñado asegura que dormir con una amatista debajo de la almohada le ayuda a descansar. Desde que lo hace, sueña que es una flor de lavanda gigante. No sé qué es peor, sus sueños o que se lo crea.',
];
function nextGossip() {
  ensure13();
  const g = S.gossip;
  if (g.day !== S.day) { g.day = S.day; g.n = 0; }
  if (g.n >= 2) return null;                        // como mucho dos al día
  if (!g.bag.length) g.bag = COTILLEOS.map((_, i) => i).sort(() => Math.random() - .5);   // bolsa: no se repite ninguno hasta oír los nueve
  g.n++;
  return COTILLEOS[g.bag.shift()];
}
const _talkVillager13 = talkVillager;
talkVillager = function (w) {
  ensure13();
  if (terrorOn()) return;
  if (stressTier() < 3 && Math.random() < .1) {
    const l = nextGossip();
    if (l) { faceTo(w.p, player.x, player.z); w.wait = 6; say(`${w.name} · ${w.job}`, l, Math.max(6, l.length * .06)); if (w.petSp) SFX.creature(w.petSp, 'happy'); return; }
  }
  _talkVillager13(w);
};

/* ---------------- sonidos ---------------- */
function rumble(k = 1) {
  noiseBurst(1.8, .14 * k, 85); noiseBurst(1.4, .09 * k, 150, .35); noiseBurst(1, .06 * k, 60, .9);
  beep(38, 1.6, 'sawtooth', .07 * k, 30); beep(31, 1.2, 'sine', .08 * k, 26, .5);
}
const TM = { drone: 0, hb: 0, scr: 3, rum: 8, wh: 5 };
function ambTerror(dt) {
  TM.drone -= dt; TM.hb -= dt; TM.scr -= dt; TM.rum -= dt; TM.wh -= dt;
  const mv = MUSIC_VOL;
  if (TM.drone <= 0) { TM.drone = 3.1; musicNote(46.25, 3.5, 'sawtooth', .03); musicNote(49, 3.5, 'sawtooth', .026); musicNote(65.4, 3.5, 'sine', .02); musicNote(92.5, 3.5, 'triangle', .012); }
  if (TM.hb <= 0) { TM.hb = .85; beep(52, .14, 'sine', .1 * mv * 2); beep(45, .12, 'sine', .08 * mv * 2, null, .22); }
  if (TM.scr <= 0) { TM.scr = rnd(4, 9); beep(rnd(1500, 2300), 1.6, 'sine', .013 * mv * 2, rnd(800, 1200)); beep(rnd(1550, 2350), 1.4, 'sine', .009 * mv * 2, rnd(700, 1100), .1); }
  if (TM.wh <= 0) { TM.wh = rnd(6, 12); musicNote(pick([311.1, 329.6, 349.2]), 2.6, 'sine', .012); musicNote(pick([466.2, 493.9]), 2.6, 'sine', .008); }
  if (TM.rum <= 0) { TM.rum = rnd(14, 26); rumble(.35); shakeT = Math.max(shakeT, 1.2); shakeA = .05; }
}
function ambDead(dt) {
  TM.wh -= dt;
  if (TM.wh <= 0) { TM.wh = rnd(2.5, 4.5); noiseBurst(3, .01 * MUSIC_VOL * 2, rnd(250, 420)); }
}
const _updMusic13 = updMusic;
updMusic = function (dt, env, hour) {
  if (S && mode === 'play' && (terrorOn() || S.ended)) {
    if (!AC || AC.state !== 'running' || MASTER_VOL <= 0) return;
    if (S.ended) ambDead(dt); else ambTerror(dt);
    return;
  }
  _updMusic13(dt, env, hour);
};

/* ---------------- G17: la noche de la décima criatura ---------------- */
let shakeT = 0, shakeA = 0, g17Wait = 0, spark = null;
const _onCreated13 = onCreatureCreated;
onCreatureCreated = function (c) {
  _onCreated13(c);
  ensure13();
  if (!S.g17 && S.created >= RIT.minCreated) { S.g17 = 'pend'; g17Wait = 2.5; save(); }
};
function buildSpark() {
  if (spark) { scene.remove(spark.g); spark = null; }
  const g = new THREE.Group(), z = 202, y0 = VALLEY_Y;
  const beamM = new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 3.2, 220, 16, 1, true), beamM); beam.position.set(0, y0 + 110, z); g.add(beam);
  const coreM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
  const core = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 12), coreM); core.position.set(0, y0 + 6, z); g.add(core);
  const haloM = new THREE.MeshBasicMaterial({ color: 0xffd66b, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(14, 16, 12), haloM); halo.position.copy(core.position); g.add(halo);
  const light = new THREE.PointLight(0xffe6a0, 6, 260); light.position.set(0, y0 + 20, z); g.add(light);
  scene.add(g);
  spark = { g, beam, core, halo, light, t: 0 };
}
function updSpark(dt) {
  if (!spark) return;
  spark.t += dt; const t = spark.t;
  const k = t < 1.2 ? t / 1.2 : Math.max(.15, 1 - (t - 1.2) / 25);   // estalla y luego se queda como un rescoldo
  spark.beam.material.opacity = .75 * k; spark.beam.scale.set(1 + Math.sin(t * 9) * .08, 1, 1 + Math.sin(t * 9) * .08);
  spark.core.material.opacity = k; spark.core.scale.setScalar(1 + (t < 1.2 ? t * 2 : 2.4 * k) + Math.sin(t * 13) * .1);
  spark.halo.material.opacity = .35 * k; spark.halo.scale.setScalar(1 + Math.sin(t * 2) * .15);
  spark.light.intensity = 6 * k + Math.sin(t * 17) * .4;
  if (Math.random() < dt * 8 * k) burst(new THREE.Vector3(rnd(-3, 3), VALLEY_Y + rnd(4, 30), 202 + rnd(-3, 3)), [0xffd66b, 0xffffff, 0xfff2c0], 3, { e: 1, g: -.5, life: 2 });
  if (!terrorOn()) { scene.remove(spark.g); spark = null; }
}
function startG17() {
  ensure13();
  S.g17 = 'done'; S.terror = S.day;
  if (S.hour < 21.3) S.hour = 21.3;              // se hace de noche de golpe
  if (S.today) S.today.closedMsg = true;
  S.angelGateOpen = true; refreshAngelGate();
  addStress(15);
  flashWhite(); SFX.zap(); rumble(1.2);
  shakeT = 7; shakeA = .22;
  later(() => rumble(.8), 1800); later(() => rumble(.6), 3800);
  buildSpark();
  burst(new THREE.Vector3(0, VALLEY_Y + 6, 202), [0xffffff, 0xffd66b, 0xfff2c0], 90, { e: 1 });
  const far = Math.hypot(player.x, player.z - 202) > 60;
  toast('🌑 El cielo se apaga de golpe. La tierra ruge bajo el pueblo.', 'bad');
  later(() => toast(far ? '✨ Al sur, sobre el valle, se alza una columna de luz que no viene de este mundo.' : '✨ Del corazón del valle brota una luz cegadora.', 'bad'), 2600);
  later(() => toast('🚪 Los vecinos corren a encerrarse en sus casas.', 'bad'), 5200);
  later(() => addClue('La noche de la décima criatura la tierra tembló y algo despertó en el valle del sur. El sello de la cueva se ha roto.'), 7500);
  save();
}
// aldeanos escondidos: invisibles y sin opción de hablar mientras dura la noche
let walkerPatched = 0;
function patchWalkers() {
  if (walkerPatched === walkers.length) return;
  walkerPatched = walkers.length;
  for (const w of walkers) w.p.traverse(o => {
    const it = o.userData && o.userData.it; if (!it || it._t13) return;
    const en = it.enabled; it.enabled = () => !terrorOn() && (!en || en()); it._t13 = 1;
  });
}
function updHiding() {
  patchWalkers();
  const hide = terrorOn();
  for (const w of walkers) if (w.p.visible === hide) w.p.visible = !hide;
}
// dentro de las casas están aterrados
const TERROR_CASA = [
  '¡Cierra la puerta! ¡Ciérrala ya!',
  '¿Lo has oído? La tierra ha gritado... y luego esa luz.',
  'No salgas. Esta noche no. Algo nos mira desde el valle.',
  'Han sido tus bichos... los has hecho tú... y lo han despertado.',
  'Mi abuela lo decía: a la décima, el que teje abre los ojos.',
  'Apaga el candil. Que no nos vea. Por favor, apágalo.',
];
let houseVictim = null;
const _enterHouse13 = enterHouse;
enterHouse = function (idx) {
  _enterHouse13(idx);
  if (!terrorOn()) return;
  setTimeout(() => {
    if (inHouse !== idx || !houseGrp) return;
    const p = makePerson(); p.position.set(-2.6, 0, -302.1); p.scale.set(1, .82, 1);
    p.rotation.y = Math.atan2(player.x - p.position.x, player.z - p.position.z);
    houseGrp.add(p); houseVictim = p;
    say(`${HOUSES[idx].ownerName}, encogido en un rincón`, pick(TERROR_CASA), 5);
    SFX.angry();
  }, 520);
};

/* ---------------- C4: el desafío ---------------- */
function colorIs(col, v) {
  if (v === 'arcoiris') return col === 'rainbow';
  if (col === 'rainbow' || col == null) return false;
  const a = new THREE.Color(col), b = new THREE.Color(VAR[v].hex);
  return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < .3;
}
function ritMatch(c, R) {
  const lin = c.lin || c.species || [c.sp];
  return lin.length >= 2 && lin.includes(R.a) && lin.includes(R.b) && colorIs(c.color, R.v);
}
const curR = () => S.rit.act && ACERTIJOS[S.rit.act.list[S.rit.act.stage]];
function angelBox(speech, extra = '') {
  openModal(`<div class="angelbox"><h2>👁️ VAELION</h2><p class="angel">${speech}</p>${extra}</div>`, { cls: 'panel angelp' });
}
function riddleCard() {
  const a = S.rit.act, R = curR(), left = a.deadline - S.day;
  return `<div style="border:1px solid #c9a24a;border-radius:6px;padding:10px 14px;margin:10px 0;background:rgba(40,28,8,.35)">
    <p class="small">Acertijo ${a.stage + 1} de ${RIT.rounds}</p>
    <h3 style="margin:.2em 0">${R.t}</h3>
    <p class="lorep"><i>«${R.x}»</i></p>
    <p class="small">Plazo: hasta el final del día ${a.deadline} (${left <= 0 ? 'hoy es el último día' : left === 1 ? 'queda 1 día' : `quedan ${left} días`}). Tráela al círculo de runas.</p></div>`;
}
function giveRiddleClue() {
  const R = curR(); if (R) addClue(`Acertijo de Vaelion · «${R.t}»: ${R.x}`);
}
function challengeAngel() {
  ensure13();
  const r = S.rit;
  if (S.ended) return;
  if (r.act) { angelBox('YA TIENES MI ENIGMA. NO ME HAGAS REPETIRLO.', riddleCard() + '<div class="row"><button id="rOk">Entendido</button></div>'); $('#rOk').onclick = () => closeModal(true); return; }
  if (S.g17 !== 'done' || S.created < RIT.minCreated) { closeModal(true); expel('INSOLENTE. AÚN NO HAS TEJIDO LO SUFICIENTE PARA MIRARME A LOS OJOS.'); addStress(10); return; }
  if (S.day < r.next) { const n = r.next - S.day; angelBox(`TU DERROTA AÚN RESUENA EN MIS RUEDAS. VUELVE DENTRO DE ${n} ${n === 1 ? 'DÍA' : 'DÍAS'}.`); return; }
  if (S.pop < RIT.fama) { angelBox(`¿QUIÉN ERES TÚ? EN TU PROPIO PUEBLO APENAS SE PRONUNCIA TU NOMBRE. VUELVE CUANDO PESE MÁS.`, `<p class="small">Necesitas al menos ${RIT.fama} ⭐ de fama.</p>`); return; }
  angelBox(`¿ME RETAS, CRIATURA DE BARRO? BIEN.<br>EL RITUAL DE LAS RUNAS: TE DIRÉ ${RIT.rounds} ENIGMAS, UNO TRAS OTRO. CADA UNO ESCONDE UNA BESTIA QUE TÚ DEBES TEJER: DOS SANGRES Y UN COLOR. TRÁEMELA AL CÍRCULO ANTES DE QUE EL SOL DÉ ${RIT.days} VUELTAS.<br>SI FALLAS UNA SOLA VEZ, MIS HILOS SE CERRARÁN PARA TI. SI ACIERTAS LAS ${RIT.rounds}... YA NO ME NECESITARÁS. Y ESO TIENE UN PRECIO.`,
    `<p class="small">Si pierdes, la partida sigue, pero tus fusiones y cruces tendrán menos mutaciones y no podrás volver a retarle en ${RIT.cooldown} días. Si ganas, la historia termina.</p>
     <div class="row"><button id="rYes">✊ Acepto el ritual</button><button id="rNo" class="sec">Todavía no</button></div>`);
  $('#rNo').onclick = () => closeModal(true);
  $('#rYes').onclick = () => {
    const list = ACERTIJOS.map((_, i) => i).sort(() => Math.random() - .5).slice(0, RIT.rounds);
    r.act = { list, stage: 0, deadline: S.day + RIT.days };
    giveRiddleClue(); save();
    SFX.zap(); flashWhite(); shakeT = 1.2; shakeA = .08; rumble(.4);
    angelBox('ESCUCHA.', riddleCard() + '<div class="row"><button id="rOk">Lo traeré</button></div>');
    $('#rOk').onclick = () => closeModal(true);
  };
}
// el botón «Desafiarle» del diálogo de lore.js ahora abre el ritual
document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('#aDesaf')) return;
  e.stopImmediatePropagation(); e.preventDefault();
  challengeAngel();
}, true);

function openCircle() {
  ensure13();
  if (S.ended) { say('Círculo de runas', 'Piedra fría. Las runas ya no dicen nada.'); return; }
  if (!S.rit.act) { say('Círculo de runas', 'Las runas giran despacio, esperando. Solo Vaelion puede despertarlas.'); return; }
  const list = S.creations.map(c => `<div class="samp" style="display:flex;align-items:center;gap:8px;margin:4px 0">
      <img src="${thumb(c, 'c' + c.id)}" style="width:48px;height:48px"><span style="flex:1"><b>${c.pet}</b> · ${c.name}</span>
      <button class="sm" data-rit="${c.id}">Ofrecer</button></div>`).join('');
  openModal(`<h2>🔱 Círculo de runas</h2>${riddleCard()}
    <h3>Tus criaturas</h3>${S.creations.length ? `<div style="max-height:40vh;overflow:auto">${list}</div>` : '<p class="small">No tienes ninguna criatura guardada. Tendrás que tejerla en el laboratorio.</p>'}
    <div class="row"><button id="rClose" class="sec">Alejarte del círculo</button></div>`, { cls: 'panel' });
  $('#rClose').onclick = () => closeModal(true);
  $('#mbox').querySelectorAll('[data-rit]').forEach(b => b.onclick = () => {
    const c = S.creations.find(x => x.id == b.dataset.rit); if (!c) return;
    openModal(`<h2>🔱 ¿Ofrecer a ${c.pet}?</h2><p>Si no es la criatura del enigma, <b>pierdes el desafío</b>. Si lo es, el círculo se la queda.</p>
      <div class="row"><button id="rGo">Ponerla en el círculo</button><button id="rBack" class="sec">Pensarlo mejor</button></div>`);
    $('#rBack').onclick = () => openCircle();
    $('#rGo').onclick = () => offerToCircle(c);
  });
}
function offerToCircle(c) {
  const R = curR(), a = S.rit.act;
  const at = new THREE.Vector3(0, VALLEY_Y + 1.5, 202);
  if (!ritMatch(c, R)) { ritualLose(`${c.pet.toUpperCase()} NO ES LO QUE TE PEDÍ.`); return; }
  S.creations.splice(S.creations.indexOf(c), 1); refreshLabVisuals();
  SFX.zap(); SFX.creature(c.sp, 'happy'); burst(at, [0xffd66b, 0xffffff, 0x9ef0ff], 70, { e: 1 });
  shakeT = 1.5; shakeA = .1; rumble(.5);
  if (a.stage + 1 >= RIT.rounds) { closeModal(true); ritualWin(); return; }
  a.stage++; a.deadline = S.day + RIT.days; giveRiddleClue(); save();
  const msg = a.stage === 1 ? `${c.pet.toUpperCase()}. SÍ... ES EXACTAMENTE LO QUE NOMBRÉ. LAS RUNAS LA ACEPTAN.<br>NO TE CONFÍES.` : `OTRA VEZ. ¿CÓMO LO HACES? MIS RUEDAS CHIRRÍAN.<br>EL ÚLTIMO. EL MÁS ANTIGUO.`;
  angelBox(msg, riddleCard() + '<div class="row"><button id="rOk">Lo traeré</button></div>');
  $('#rOk').onclick = () => closeModal(true);
}
function ritualLose(why) {
  const r = S.rit;
  r.act = null; r.losses++; r.curse = Math.min(RIT.curseMax, r.curse + 1); r.next = S.day + RIT.cooldown;
  addStress(10); save();
  SFX.angry(); flashWhite(); shakeT = 2; shakeA = .14; rumble(.7);
  angelBox(`${why}<br>HAS FALLADO. MIS HILOS SE CIERRAN PARA TI: LO QUE TEJAS SALDRÁ MÁS PARECIDO A LO QUE YA EXISTE.<br>VUELVE DENTRO DE ${RIT.cooldown} DÍAS, SI TE QUEDA ORGULLO.`,
    `<p class="small">Derrota: −${Math.round(r.curse * 3.5)} % de mutaciones en fusiones y cruces (se acumula hasta ${RIT.curseMax} derrotas). Podrás volver a retarle el día ${r.next}.</p><div class="row"><button id="rOk">Marcharte</button></div>`);
  $('#rOk').onclick = () => closeModal(true);
  addClue(`Perdiste el ritual de las runas el día ${S.day}. Vaelion ha cerrado parte de sus hilos.`);
}
// derrota: menos mutaciones (combinaciones nuevas de ADN) en fusiones y cruces
function withCurse(fn) {
  return function () {
    ensure13(); const k = S.rit.curse * .7;
    S.up.estabilizador -= k; try { return fn.apply(this, arguments); } finally { S.up.estabilizador += k; }
  };
}
fuse = withCurse(fuse); breed = withCurse(breed);
const _openLab13 = openLab;
openLab = function (tab) { ensure13(); const k = S.rit.curse * .7; S.up.estabilizador -= k; try { return _openLab13(tab); } finally { S.up.estabilizador += k; } };
// plazo vencido al empezar el día
const _newDay13 = newDay;
newDay = function () {
  _newDay13();
  ensure13();
  const a = S.rit.act;
  if (a && S.day > a.deadline) { later(() => ritualLose('EL SOL HA DADO SUS VUELTAS Y NO HAS VENIDO.'), 1200); }
  else if (a) { const left = a.deadline - S.day; later(() => toast(`🔱 Acertijo de Vaelion «${curR().t}»: ${left ? `te quedan ${left} días` : 'hoy es el último día'}. Lo tienes en Pistas.`), 2500); }
};

/* ---------------- C4: victoria y final «El telar vacío» ---------------- */
let endApplied = null;
function ritualWin() {
  const r = S.rit; r.act = null; r.wins++;
  angelBox('TRES VECES.<br>HAS NOMBRADO LO QUE NO EXISTÍA Y LO HAS TRAÍDO AL MUNDO SIN MÍ.<br>ENTONCES YA NO HACE FALTA EL QUE TEJE.<br>...<br>PERO TODO LO QUE CAMINA, VUELA Y NADA AQUÍ ESTÁ HECHO DE MIS HILOS. SI YO ME DESHAGO, ELLAS TAMBIÉN.<br>ADIÓS, CRIATURA DE BARRO.',
    '<div class="row"><button id="rEnd">...</button></div>');
  $('#rEnd').onclick = () => {
    closeModal(true);
    shakeT = 6; shakeA = .2; rumble(1.2); later(() => rumble(.9), 2000);
    flashWhite(); SFX.zap();
    later(() => { S.ended = 'telar'; save(); applyEndWorld(true); flashWhite(); }, 1800);
    later(() => endScreen(), 7000);
  };
}
function applyEndWorld(fx) {
  endApplied = S;
  let n = 0;
  scene.traverse(o => {
    if (!o.userData || !o.userData.sp || !o.visible) return;
    if (fx && n++ < 50) burst(o.getWorldPosition(new THREE.Vector3()), [0xffd66b, 0xffffff], 8, { e: 1, g: -.6 });
    o.visible = false;
  });
  if (fx && angelObj) burst(angelObj.getWorldPosition(new THREE.Vector3()), [0xffd66b, 0xffffff, 0xfff2c0], 80, { e: 1 });
  dimVegetation();
}
function greyOut(c) {
  const h = {}; c.getHSL(h);
  if (h.s > .12 && h.h > .1 && h.h < .5) c.setHSL(.09, h.s * .18, h.l * .55);   // verdes y amarillos → pardo apagado
}
function dimVegetation() {
  const seen = new Set();
  scene.traverse(o => {
    if (!o.isMesh && !o.isInstancedMesh && !o.isPoints) return;
    (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m && m.color && !seen.has(m)) { seen.add(m); greyOut(m.color); } });
    const ca = o.geometry && o.geometry.attributes && o.geometry.attributes.color;
    if (ca && !seen.has(ca)) {
      seen.add(ca); const c = new THREE.Color();
      for (let i = 0; i < ca.count; i++) { c.setRGB(ca.getX(i), ca.getY(i), ca.getZ(i)); greyOut(c); ca.setXYZ(i, c.r, c.g, c.b); }
      ca.needsUpdate = true;
    }
    if (o.isInstancedMesh && o.instanceColor && !seen.has(o.instanceColor)) {
      seen.add(o.instanceColor); const c = new THREE.Color();
      for (let i = 0; i < o.count; i++) { o.getColorAt(i, c); greyOut(c); o.setColorAt(i, c); }
      o.instanceColor.needsUpdate = true;
    }
  });
}
function endScreen() {
  const st = S.st || {};
  openModal(`<h2>🕯️ FIN · El telar vacío</h2>
    <p class="lorep">Las criaturas se deshicieron en hebras de luz, una tras otra: las del pueblo, las de tu clínica, las del cielo. El círculo se apagó y, con él, el verde del valle. Ahora el viento suena distinto, como si al mundo le faltara una palabra.</p>
    <p class="lorep">Ganaste el ritual. Nadie volverá a tejer bestias en esta tierra... ni siquiera tú.</p>
    <p class="small">Día ${S.day} · ${S.created} criaturas creadas · ${S.pop} ⭐ de fama${st.cured != null ? ` · ${st.cured} pacientes curados` : ''}.</p>
    <div class="row"><button id="eWalk">Seguir caminando por el mundo apagado</button><button id="eMenu" class="sec">Volver al menú</button></div>`, { cls: 'panel' });
  $('#eWalk').onclick = () => closeModal(true);
  $('#eMenu').onclick = () => { save(); location.reload(); };
}
// con la partida terminada: sin pacientes, sin laboratorio y sin criaturas nuevas
const _spawnPatient13 = spawnPatient;
spawnPatient = function (force, appt) { if (S && S.ended) { if (appt) appt.state = 'perdida'; return null; } return _spawnPatient13(force, appt); };
const _fuse13 = fuse, _breed13 = breed;
fuse = function () { if (S.ended) { toast('El telar está vacío. Las muestras ya no responden.', 'bad'); return; } return _fuse13(); };
breed = function () { if (S.ended) { toast('El telar está vacío. Ya no nace nada.', 'bad'); return; } return _breed13(); };
const _makePet13 = makePetMesh;
makePetMesh = function () { const m = _makePet13.apply(this, arguments); if (S && S.ended && mode === 'play' && m) m.visible = false; return m; };
const _talkAngel13 = talkAngel;
talkAngel = function () { if (S.ended) { say('Círculo de piedra', 'Aquí ya no hay nadie. Solo el eco de tus pasos.'); return; } _talkAngel13(); };

/* ---------------- hitbox del círculo ---------------- */
let ritHit = null;
function ensureRitHit() {
  if (!townDyn || (ritHit && ritHit.parent === townDyn)) return;
  ritHit = hitbox(townDyn, 9, 1.2, 2.4, 0, VALLEY_Y + .6, 195.2, {
    label: () => S.ended ? 'Círculo de runas apagado' : S.rit && S.rit.act ? 'Círculo de runas · ofrecer una criatura' : 'Círculo de runas · examinar',
    action: () => openCircle(), enabled: () => !!S.angelGateOpen });
}

/* ---------------- bucle ---------------- */
const _step13 = step;
step = function (dt) {
  _step13(dt);
  if (mode !== 'play' || !S) return;
  ensure13(); ensureRitHit(); updHiding(); updSpark(dt);
  if (S.g17 === 'pend' && !ui) { g17Wait -= dt; if (g17Wait <= 0) startG17(); }
  if (terrorOn() && !spark && S.g17 === 'done' && Math.hypot(player.x, player.z) < 400) buildSpark(), spark.t = 30;   // al recargar esa misma noche
  if (houseVictim) { if (inHouse == null || !houseVictim.parent) houseVictim = null; else { houseVictim.position.x = -2.6 + Math.sin(T * 47) * .012; houseVictim.rotation.z = Math.sin(T * 31) * .02; } }
  if (S.ended) {
    if (endApplied !== S) applyEndWorld(false);
    if (angelObj) angelObj.visible = false;
    if (runeCircle) runeCircle.visible = false;
    if (angelLight) angelLight.intensity = 0;
  }
  if (shakeT > 0) {
    shakeT -= dt; const a = shakeA * Math.min(1, shakeT);
    camera.position.x += rnd(-a, a); camera.position.y += rnd(-a, a) * .6; camera.position.z += rnd(-a, a);
  }
};

/* ---------------- admin ---------------- */
const _openAdmin13 = openAdmin;
openAdmin = function (back) {
  ensure13();
  _openAdmin13(back);
  const box = $('#mbox .admin > div:last-child'); if (!box) return;
  const d = document.createElement('div');
  d.innerHTML = `<h3>G17 y ritual (C4)</h3>
    <div class="arow"><span>Noche de la 10.ª criatura</span><button class="sm" id="xG17">Lanzar evento</button></div>
    <div class="arow"><span>Ritual ${S.rit.act ? `(acertijo ${S.rit.act.stage + 1}: ${curR().t})` : ''} · derrotas ${S.rit.losses}, maldición ${S.rit.curse}</span><span>
      <button class="sm" id="xRStart">Empezar</button> <button class="sm" id="xRGive">Dar la criatura pedida</button> <button class="sm" id="xRReset">Reiniciar ritual</button></span></div>`;
  box.appendChild(d);
  $('#xG17').onclick = () => { S.created = Math.max(S.created, RIT.minCreated); S.g17 = 'pend'; g17Wait = .5; closeModal(true); };
  $('#xRStart').onclick = () => { S.g17 = 'done'; S.created = Math.max(S.created, RIT.minCreated); S.pop = Math.max(S.pop, RIT.fama); S.rit.next = 0; S.angelGateOpen = true; refreshAngelGate(); closeModal(true); challengeAngel(); };
  $('#xRGive').onclick = () => { const R = curR(); if (!R) { toast('No hay ningún acertijo activo.'); return; } giveRiddleCreature(R); toast('Criatura del acertijo añadida a tus creaciones.'); };
  $('#xRReset').onclick = () => { S.rit = { act: null, next: 0, curse: 0, wins: 0, losses: 0 }; S.ended = undefined; save(); location.reload(); };
};
function giveRiddleCreature(R) {
  const A = ESPECIES[R.a].n, B = ESPECIES[R.b].n;
  S.creations.push({ id: ++creaId, sp: R.a, species: [R.a, R.b], lin: [R.a, R.b], f: comboShape ? comboShape(R.a, R.b).f : ESPECIES[R.a].f,
    color: R.v === 'arcoiris' ? 'rainbow' : VAR[R.v].hex, pet: pick(MOTES), name: A.slice(0, Math.ceil(A.length / 2)) + B.slice(Math.floor(B.length / 2)).toLowerCase(), desc: 'Admin.', price: 300 });
  refreshLabVisuals();
}

/* ---------------- depuración: ?g17  ?ritual[=N][&rgive][&rwin|&rlose]  ?chisme ---------------- */
(function () {
  const _dh = debugHooks;
  debugHooks = function () {
    _dh();
    ensure13();
    if (Q13.has('g17')) { S.created = RIT.minCreated - 1; onCreatureCreated({ name: 'Prueba', bred: false }); g17Wait = 0; for (let i = 0; i < 40; i++) step(1 / 20); }
    if (Q13.has('ritual')) {
      S.g17 = 'done'; S.created = Math.max(S.created, RIT.minCreated); S.pop = Math.max(S.pop, RIT.fama); S.angelGateOpen = true; refreshAngelGate();
      const n = Q13.get('ritual');
      S.rit.act = { list: [n ? +n : 0, 1, 2], stage: 0, deadline: S.day + RIT.days };
      teleport(0, 190, Math.PI); player.pitch = .3; step(1 / 20);
      if (Q13.has('rgive')) giveRiddleCreature(curR());
      if (Q13.has('rwin')) { S.rit.act.stage = RIT.rounds - 1; giveRiddleCreature(curR()); offerToCircle(S.creations[S.creations.length - 1]); later(() => { $('#rEnd') && $('#rEnd').click(); }, 300); }
      else if (Q13.has('rlose')) { giveRiddleCreature(ACERTIJOS[(S.rit.act.list[0] + 1) % 10]); offerToCircle(S.creations[S.creations.length - 1]); }
      else openCircle();
    }
    if (Q13.has('chisme')) { const w = walkers[0]; teleport(w.p.position.x, w.p.position.z + 3, 0); S.gossip.n = 0; const r = Math.random; Math.random = () => .01; try { talkVillager(w); } finally { Math.random = r; } step(1 / 20); }
  };
})();
