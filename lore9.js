'use strict';
/* =========================================================
   VETERINARIO MÍTICO · lore9 · F4 bestiario estilo Dredge
   Una criatura por doble página: ilustración grande a la izquierda,
   mitología, hábitat, dieta y curiosidades a la derecha.
   ========================================================= */

/* ---------------- datos del bestiario ---------------- */
const BESTIARIO = {
  dragon: {
    lat: 'Draco minor domesticus',
    origen: 'Europa entera lo conoce: el Fáfnir de las sagas nórdicas, el dragón de San Jorge o el cuélebre asturiano, que guarda tesoros en las cuevas. Su nombre viene del griego «drakōn», «el que mira fijo».',
    habitat: 'Cuevas de montaña y ruinas. En el pueblo busca el calor: chimeneas, hornos de pan y el regazo de su dueño.',
    dieta: 'Carnívoro. Chorizo, castañas asadas y un trocito de carbón de encina de postre para mantener la llama.',
    curio: ['Acumula todo lo que brilla. Un dragón sano duerme encima de su tesoro (o de monedas de chocolate).', 'El cuélebre asturiano, de viejo, crece alas y se marcha volando al mar.', 'Si tose humo gris, no es fuego: es la garganta pidiendo jarabe.'],
  },
  grifo: {
    lat: 'Gryps aquilaleo',
    origen: 'Nace en Persia y en las estepas de Escitia. Heródoto contaba que los grifos guardaban el oro de las montañas frente a los arimaspos, un pueblo de hombres con un solo ojo.',
    habitat: 'Riscos altos y torres. Necesita un sitio elevado desde el que vigilarlo todo, aunque sea el armario.',
    dieta: 'Carne fresca y algún conejo despistado. Desprecia el pienso con la misma mirada con la que desprecia a los caballos.',
    curio: ['En la Edad Media se vendían «garras de grifo» como copas de lujo. Eran cuernos de íbice.', 'Odia a los caballos. Si un grifo y una yegua se enamoran, nace un hipogrifo, y eso ya es otro libro.', 'Es el animal de los escudos de armas por excelencia: rey del cielo y de la tierra a la vez.'],
  },
  unicornio: {
    lat: 'Monoceros gentilis',
    origen: 'El griego Ctesias lo describió en el siglo V a.C. como un asno salvaje de la India con un cuerno que curaba venenos. La Europa medieval lo convirtió en símbolo de pureza.',
    habitat: 'Bosques profundos y claros con niebla al amanecer. Huye del ruido y de la gente con prisa.',
    dieta: 'Hierba tierna, flores silvestres y rocío. Las gominolas no son dieta, son soborno.',
    curio: ['Los «cuernos de unicornio» de los reyes eran colmillos de narval y se pagaban a precio de oro.', 'Se creía que solo una persona de corazón puro podía acercarse a él.', 'Es el animal nacional de Escocia, y en su escudo aparece encadenado: tan salvaje era.'],
  },
  quimera: {
    lat: 'Chimaera tricephala',
    origen: 'Licia, en la actual Turquía. Homero y Hesíodo la hacen hija de Tifón y Equidna. El héroe Belerofonte la venció montado en Pegaso: le metió plomo en la boca y su propio aliento lo fundió.',
    habitat: 'Montes volcánicos. En el monte Yanartaş, en Turquía, todavía salen llamas de la roca y allí la sitúa la leyenda.',
    dieta: 'Omnívora por obligación: el león quiere carne, la cabra quiere hierba y la serpiente quiere ratones. A la vez.',
    curio: ['En español «quimera» acabó significando algo imposible, un sueño que no puede existir.', 'En biología, una quimera es un ser vivo con dos ADN distintos. Existen de verdad.', 'La Quimera de Arezzo es un bronce etrusco de hace 2.400 años que se conserva en Florencia.'],
  },
  kraken: {
    lat: 'Krakenus abyssalis',
    origen: 'Noruega y el mar del Norte. Los marineros hablaban de él desde hacía siglos y el obispo Erik Pontoppidan lo describió en 1752 como una bestia tan grande que la confundían con una isla.',
    habitat: 'Aguas profundas y frías. En casa, la bañera; en verano, la piscina municipal (está prohibido, pero nadie se atreve a decírselo).',
    dieta: 'Peces, arenques y cangrejos. Los pescadores noruegos decían que donde estaba el kraken había pesca abundante.',
    curio: ['Casi seguro que la leyenda nació del calamar gigante. Nadie lo fotografió vivo hasta 2004.', 'El calamar colosal tiene los ojos más grandes del reino animal: como un balón de fútbol.', 'Abraza para mostrar cariño. Con ocho brazos, el cariño aprieta.'],
  },
  fenix: {
    lat: 'Phoenix renascens',
    origen: 'Egipto y Grecia. Los egipcios adoraban al Bennu en Heliópolis, la ciudad del sol. Heródoto y Ovidio cuentan que vive 500 años, arde en un nido de canela y mirra y renace de sus cenizas.',
    habitat: 'Desiertos de Arabia y templos al sol. Busca sitios cálidos, secos y con buena vista al amanecer.',
    dieta: 'Según Ovidio, no come frutos ni semillas: se alimenta de lágrimas de incienso y de bálsamo.',
    curio: ['La leyenda dice que solo existe un fénix a la vez en todo el mundo. Aquí, por suerte, no.', 'A sus lágrimas se les atribuía el poder de curar cualquier herida.', 'Si renace a medias, no lo dejes así: huele a barbacoa y se pone de muy mal humor.'],
  },
  basilisco: {
    lat: 'Basiliscus regulus',
    origen: 'Plinio el Viejo lo situó en Cirenaica, en la actual Libia. Su nombre significa «reyezuelo» por la mancha en forma de corona de la cabeza. Su mirada y su aliento mataban.',
    habitat: 'Desiertos y criptas. Decían que los desiertos de Libia los creó él: todo lo que tocaba su aliento se secaba.',
    dieta: 'Lagartijas, escarabajos y, según los bestiarios, piedras que él mismo petrifica antes.',
    curio: ['Su único enemigo natural es la comadreja, inmune a su veneno. El canto del gallo también lo espanta.', 'En la Edad Media se creía que nacía de un huevo puesto por un gallo e incubado por un sapo.', 'Existe un lagarto real llamado basilisco que corre sobre el agua sin hundirse.'],
  },
  hidra: {
    lat: 'Hydra lernaea',
    origen: 'El lago de Lerna, en Grecia. Otra hija de Tifón y Equidna. Matarla fue el segundo trabajo de Heracles: por cada cabeza cortada salían dos, hasta que su sobrino Yolao quemó los cuellos con una antorcha.',
    habitat: 'Pantanos, lagos y aguas quietas. Le gusta el barro y la humedad, y que nadie la moleste.',
    dieta: 'Ranas, peces de pantano y anguilas. Cada cabeza cree que la otra ya ha comido.',
    curio: ['Una de sus cabezas era inmortal: Heracles la enterró bajo una roca enorme.', 'Existe un animal de agua dulce llamado hidra que regenera su cuerpo y casi no envejece.', 'Hidra es la constelación más grande del cielo.'],
  },
  kitsune: {
    lat: 'Vulpes septicauda',
    origen: 'Japón. En el folclore, el zorro que vive cien años gana una cola nueva y poderes nuevos; la de nueve colas es casi una diosa. Muchas sirven a Inari, la diosa del arroz, y guardan sus santuarios.',
    habitat: 'Bosques al pie de la montaña, santuarios y campos de arroz. En el pueblo duerme enroscada al lado de la chimenea, envuelta en sus colas como en una manta.',
    dieta: 'Omnívora. Le chifla el tofu frito (en Japón el «kitsune udon» lleva su nombre por eso), las bayas y algún ratón despistado.',
    curio: ['Enciende el «kitsunebi», el fuego del zorro: bolitas de luz azulada que flotan de noche.', 'Se dice que puede tomar forma humana, pero la delata la sombra o el reflejo en el agua.', 'Esta tiene siete colas: le quedan dos para la sabiduría completa. Paciencia.'],
  },
  nessie: {
    lat: 'Plesiosaurus nessiensis',
    origen: 'El lago Ness, en Escocia. Ya en el siglo VI se cuenta que san Columba espantó a una bestia del río Ness. La foto más famosa, la «foto del cirujano» de 1934, resultó ser un juguete con cuello de madera.',
    habitat: 'Lagos profundos, fríos y oscuros, y los ríos que los conectan. Aquí ha encontrado un río tranquilo y no tiene prisa por volver.',
    dieta: 'Salmones, anguilas y, si se descuida el panadero, las migas que tiran los niños al río.',
    curio: ['Solo se deja ver de lejos y siempre sale borrosa. Nadie sabe si es timidez o coquetería.', 'Tiene el cuello tan largo que a veces se le tuerce de tanto asomarse.', 'Se parece mucho a un plesiosaurio, un reptil marino que desapareció hace 66 millones de años. O eso nos han dicho.'],
  },
};

/* ---------------- ilustración grande ---------------- */
const bigR = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
bigR.setSize(360, 360, false);
const bigCache = {};
function bigPic(sp, v) {
  const key = sp + '|' + v;
  if (bigCache[key]) return bigCache[key];
  const e = ESPECIES[sp];
  let color = colorOf(sp, v); if (color === 'rainbow') color = 0xff6fd0;
  const m = buildCreature(featuresOf({ sp, color }), color, { accent: e.accent, glow: e.glow });
  m.rotation.y = .75; thumbScene.add(m);
  const box = new THREE.Box3().setFromObject(m), ctr = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3()).length();
  thumbCam.position.set(ctr.x + sz * .55, ctr.y + sz * .35, ctr.z + sz * 1.45); thumbCam.lookAt(ctr);
  bigR.render(thumbScene, thumbCam);
  thumbScene.remove(m);
  return bigCache[key] = bigR.domElement.toDataURL();
}

/* ---------------- estado y estilos ---------------- */
let bestPage = 0, bestVar = {};
(function () {
  const st = document.createElement('style');
  st.textContent = `
#mbox.book.dredge{width:min(1080px,96vw)}
.dz{display:grid;grid-template-columns:1fr 1fr;gap:0;background:linear-gradient(90deg,#e8d7b0 0,#efe2c2 46%,#cdb88d 50%,#efe2c2 54%,#e8d7b0 100%);border:2px solid #7a5530;box-shadow:inset 0 0 40px #a07a4a66;min-height:470px;position:relative}
.dz .pg{padding:14px 24px;position:relative}
.dz .pg.l{display:flex;flex-direction:column;align-items:center;border-right:1px dashed #a0805466}
.dz .num{position:absolute;bottom:8px;font:italic .85em Georgia,serif;color:#8a6a44}
.dz .pg.l .num{left:20px}.dz .pg.r .num{right:20px}
.dz h3{font:700 1.9em Georgia,serif;color:#4a2410;margin:0;letter-spacing:.5px;text-align:center}
.dz .lat{font:italic .95em Georgia,serif;color:#7a5a38;margin:2px 0 8px;text-align:center}
.dz .frame{width:300px;height:300px;border:3px double #6a4422;background:radial-gradient(#f6ecd2,#d9c497);position:relative;box-shadow:inset 0 0 30px #8a643a55}
.dz .frame img{width:100%;height:100%;filter:sepia(.18) contrast(1.05) drop-shadow(3px 5px 0 #5a3a1a33)}
.dz .frame img.sil{filter:brightness(0) opacity(.55)}
.dz .frame .q{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:700 5em Georgia,serif;color:#f1e4c4;text-shadow:0 0 6px #0006}
.dz .frame:before,.dz .frame:after{content:'❦';position:absolute;color:#6a4422;font-size:1.2em}
.dz .frame:before{top:-2px;left:4px}.dz .frame:after{bottom:-2px;right:4px;transform:rotate(180deg)}
.dz .vars{display:flex;gap:6px;margin-top:12px;flex-wrap:wrap;justify-content:center}
.dz .vars .sw{width:24px;height:24px;border:2px solid #5a3417;cursor:pointer;border-radius:50%}
.dz .vars .sw.on{outline:3px solid #7a2d14;outline-offset:2px}
.dz .vars .sw.q{cursor:default;background:#c8b48c;color:#7a5a38;font:700 .8em Georgia;display:flex;align-items:center;justify-content:center}
.dz .vn{font:italic .9em Georgia,serif;color:#5a4028;margin-top:6px}
.dz .stamp{margin-top:8px;font:.85em Georgia,serif;color:#5a4028;text-align:center}
.dz .sec{margin:0 0 7px}
.dz .sec h5{font:700 .8em Georgia,serif;letter-spacing:2px;text-transform:uppercase;color:#7a2d14;margin:0 0 3px;border-bottom:1px solid #a0805488;padding-bottom:2px}
.dz .sec p{margin:0;font:.93em/1.36 Georgia,serif;color:#3a2614}
.dz .sec ul{margin:2px 0 0;padding-left:1.1em;font:.88em/1.33 Georgia,serif;color:#3a2614}
.dz .sec ul li{margin:.2em 0}
.dz .note{background:#f7edd4;border-left:4px solid #7a2d14;padding:6px 10px;font:italic .92em/1.4 Georgia,serif;color:#4a3420;transform:rotate(-.4deg)}
.dz .lock{font:italic 1.05em/1.5 Georgia,serif;color:#7a5a38;margin-top:40px;text-align:center}
.dznav{display:flex;align-items:center;justify-content:space-between;margin-top:10px;gap:10px}
.dznav button.ar{font-size:1.3em;padding:4px 16px}
.dzidx{display:flex;gap:5px;flex-wrap:wrap;justify-content:center}
.dzidx .ix{width:46px;height:46px;border:2px solid #8a6a44;background:#e3d1a8;cursor:pointer;display:flex;align-items:center;justify-content:center;font:700 1.2em Georgia;color:#8a6a44}
.dzidx .ix img{width:100%;height:100%;image-rendering:pixelated}
.dzidx .ix img.sil{filter:brightness(0) opacity(.5)}
.dzidx .ix.on{border-color:#7a2d14;box-shadow:0 0 0 2px #7a2d14}
.dzcount{font:.9em Georgia,serif;color:#5a4028}
`;
  document.head.appendChild(st);
})();

/* ---------------- página ---------------- */
function bestState(s) {
  const e = ESPECIES[s], seen = S.seen[s] || {}, any = Object.keys(seen).length;
  return { e, seen, any, lk: e.pop > S.pop && !any };
}
function dredgeBody() {
  const n = SP_IDS.length; bestPage = ((bestPage % n) + n) % n;
  const s = SP_IDS[bestPage], { e, seen, any, lk } = bestState(s), B = BESTIARIO[s];
  const totV = SP_IDS.length * VARIANTES.length, gotV = SP_IDS.reduce((a, k) => a + Object.keys(S.seen[k] || {}).length, 0);
  let v = bestVar[s]; if (!v || !seen[v]) v = seen.comun ? 'comun' : (VARIANTES.find(x => seen[x.id]) || VARIANTES[0]).id;
  const atend = S.hist.filter(h => h.sp === s).length, cur = S.hist.filter(h => h.sp === s && (h.res === 'Curado' || h.res === 'Operado')).length;
  const pl = bestPage * 2 + 1;
  let left, right;
  if (!any) {
    left = `<h3>${lk ? '???' : e.n}</h3><div class="lat">${lk ? 'Especie sin registrar' : B.lat}</div>
      <div class="frame"><img class="sil" src="${bigPic(s, 'comun')}"><div class="q">?</div></div>
      <div class="stamp">${lk ? `Se deja ver cuando la clínica tenga <b>${e.pop} ⭐</b> de fama.` : 'Todavía no ha pasado por tu consulta.'}</div>`;
    right = `<div class="lock">«Las páginas siguientes están en blanco.<br>Atiende o cría ${lk ? 'a esta criatura' : 'un ' + e.n.toLowerCase()} para completar la entrada.»</div>
      ${lk ? '' : `<div class="sec" style="margin-top:30px"><h5>Origen</h5><p>${B.origen.split('. ')[0]}.</p></div>`}`;
  } else {
    const vv = VAR[v];
    left = `<h3>${e.n}</h3><div class="lat">${B.lat}</div>
      <div class="frame"><img src="${bigPic(s, v)}"></div>
      <div class="vn">Variante: <b class="rar rar-${v}" style="color:inherit">${vv.n}</b></div>
      <div class="vars">${VARIANTES.map(x => seen[x.id] ? `<span class="sw${x.id === v ? ' on' : ''}" data-var="${x.id}" title="${x.n}" style="background:${x.id === 'arcoiris' ? 'linear-gradient(135deg,#ff5f6d,#ffc36d,#7de07a,#6fb7ff,#c77dff)' : hexCss(colorOf(s, x.id))}"></span>` : `<span class="sw q" title="???">?</span>`).join('')}</div>
      <div class="stamp">Atendidos: <b>${atend}</b> · Curados: <b>${cur}</b> · Variantes: <b>${Object.keys(seen).length}/${VARIANTES.length}</b></div>`;
    const males = e.mal.map(k => S.known[k] ? MALES[k].n : '???').join(', ');
    right = `<div class="sec"><h5>Mitología y origen</h5><p>${B.origen}</p></div>
      <div class="sec"><h5>Dónde vive</h5><p>${B.habitat}</p></div>
      <div class="sec"><h5>Qué come</h5><p>${B.dieta}</p></div>
      <div class="sec"><h5>Curiosidades</h5><ul>${B.curio.map(c => `<li>${c}</li>`).join('')}</ul></div>
      <div class="note">Nota de consulta: anestesia <b>${e.anest}</b>. Suele venir por: ${males}.<br>«${e.d}»</div>`;
  }
  const idx = SP_IDS.map((k, i) => { const st = bestState(k); return `<div class="ix${i === bestPage ? ' on' : ''}" data-pg="${i}" title="${st.lk ? '???' : ESPECIES[k].n}">${st.lk ? '?' : `<img class="${st.any ? '' : 'sil'}" src="${thumb({ sp: k, color: ESPECIES[k].base })}">`}</div>`; }).join('');
  return `<div class="dz"><div class="pg l">${left}<span class="num">${pl}</span></div><div class="pg r">${right}<span class="num">${pl + 1}</span></div></div>
    <div class="dznav"><button class="ar" data-nav="-1" title="Anterior (←)">◀</button><div class="dzidx">${idx}</div><button class="ar" data-nav="1" title="Siguiente (→)">▶</button></div>
    <div class="dzcount" style="text-align:center;margin-top:6px">Variantes registradas: <b>${gotV}/${totV}</b></div>`;
}
function dredgeWire() {
  const box = $('#mbox');
  box.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => { bestPage += +b.dataset.nav; SFX.click(); openBook(); });
  box.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { bestPage = +b.dataset.pg; SFX.click(); openBook(); });
  box.querySelectorAll('[data-var]').forEach(b => b.onclick = () => { bestVar[SP_IDS[bestPage]] = b.dataset.var; SFX.click(); openBook(); });
}

/* ---------------- enganche al libro ---------------- */
const _openBookF4 = openBook;
openBook = function () {
  _openBookF4();
  if (bookTab !== 'best') return;
  const box = $('#mbox'), tabs = box.querySelector('.tabs'); if (!tabs) return;
  while (tabs.nextSibling) tabs.nextSibling.remove();
  tabs.insertAdjacentHTML('afterend', dredgeBody());
  box.classList.add('dredge');
  dredgeWire();
};
addEventListener('keydown', ev => {
  if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
  if (ui !== 'modal' || bookTab !== 'best' || !$('#mbox .dz')) return;
  bestPage += ev.key === 'ArrowLeft' ? -1 : 1; SFX.click(); openBook(); ev.preventDefault();
});

/* ---------------- depuración: ?bestiario[=N][&bestall] ---------------- */
(function () {
  const q = new URLSearchParams(location.search);
  if (!q.has('bestiario')) return;
  setTimeout(() => {
    if (q.has('bestall')) SP_IDS.forEach((s, i) => { S.seen[s] = {}; VARIANTES.slice(0, 2 + i % 5).forEach(v => S.seen[s][v.id] = true); });
    bestPage = +q.get('bestiario') || 0; bookTab = 'best'; openBook();
  }, 1500);
})();
