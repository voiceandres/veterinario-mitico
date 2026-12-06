'use strict';
/* =========================================================
   VETERINARIO MÍTICO · datos
   ========================================================= */
const REMEDIOS = {
  magma:    { n: 'Jarabe de magma',      p: 14, i: '🧪', c: 0xff6a2a, h: 'Calma gargantas que arden de más.' },
  pedernal: { n: 'Pedernal de chispa',   p: 18, i: '🔥', c: 0xffb020, h: 'Reaviva la chispa interior del buche.' },
  venda:    { n: 'Venda de seda élfica', p: 12, i: '🩹', c: 0xf4f0e6, h: 'Inmoviliza alas y membranas dañadas.' },
  pomada:   { n: 'Pomada de escamas',    p: 13, i: '🫙', c: 0x8fd18a, h: 'Ablanda escamas y pieles que no se sueltan.' },
  lima:     { n: 'Lima de garras',       p: 10, i: '💅', c: 0xd9d9e0, h: 'Recorta garras y pezuñas encarnadas.' },
  luna:     { n: 'Polvo de luna',        p: 22, i: '🌙', c: 0xc9d4ff, h: 'Devuelve el brillo a cuernos apagados.' },
  veneno:   { n: 'Suero de veneno',      p: 20, i: '🐍', c: 0x6bdc3a, h: 'Recarga glándulas venenosas vacías.' },
  tila:     { n: 'Tila de tres cabezas', p: 15, i: '🍵', c: 0xc8e07a, h: 'Calma a criaturas con más de una opinión.' },
  sal:      { n: 'Sal de abismo',        p: 16, i: '🧂', c: 0x6fc7e6, h: 'Hidrata criaturas de las profundidades.' },
  tinta:    { n: 'Tónico de tinta',      p: 18, i: '🦑', c: 0x2a2440, h: 'Rellena sacos de tinta vacíos.' },
  ceniza:   { n: 'Ceniza de renacer',    p: 26, i: '⚱️', c: 0xffa040, h: 'Desatasca ciclos de muerte y renacimiento.' },
  espejo:   { n: 'Gafas de espejo',      p: 24, i: '🕶️', c: 0xbfe6ff, h: 'Bloquea miradas peligrosas. Con estilo.' },
};

const MALES = {
  garganta: { n: 'Garganta irritada', cure: 'magma', sev: 1,
    dicho: ['Lleva dos días carraspeando como un abuelo fumador.', 'Le pica la garganta y tose humito gris.', 'Ruge y le sale un gallo. Qué vergüenza pasa.'],
    obs: ['Tos seca con humo gris', 'Bebe agua sin parar', 'Voz ronca al rugir'] },
  sinfuego: { n: 'Llama apagada', cure: 'pedernal', sev: .8,
    dicho: ['Intenta escupir fuego y solo le sale un eructo.', 'Quise encender la chimenea con él y nada, cero chispa.', 'Antes me tostaba el pan. Ahora ni templa.'],
    obs: ['Hipo sin chispas', 'Buche frío al tacto', 'Se frustra y se esconde'] },
  ala: { n: 'Ala lesionada', cure: 'venda', sev: 1.2,
    dicho: ['Se chocó contra la lámpara del salón.', 'Ya no vuela, solo da saltitos tristes.', 'Quiso perseguir a una paloma y acabó en el contenedor.'],
    obs: ['Un ala caída hacia un lado', 'Se queja al estirarla', 'Membrana arañada'] },
  escamas: { n: 'Muda atascada', cure: 'pomada', sev: .9,
    dicho: ['Va dejando trozos de piel por todo el sofá.', 'Se rasca contra las esquinas como un oso.', 'Tiene la piel como un cartón viejo.'],
    obs: ['Escamas levantadas', 'Se rasca sin parar', 'Piel seca y tirante'] },
  garras: { n: 'Garra encarnada', cure: 'lima', sev: .7,
    dicho: ['Cojea y no deja que le toque las patas.', 'Me ha rayado el parqué entero y ahora le duele.', 'Camina de puntillas, como si pisara Legos.'],
    obs: ['Cojera leve', 'Lame una pata', 'Uña curvada hacia dentro'] },
  cuerno: { n: 'Cuerno opaco', cure: 'luna', sev: .8,
    dicho: ['El cuerno ya no brilla ni de noche.', 'Antes concedía deseos pequeños; hoy ni aparca bien.', 'Está apagado, como un móvil sin batería.'],
    obs: ['Cuerno mate y frío', 'Chispas que no salen', 'Mirada melancólica'] },
  veneno: { n: 'Glándula seca', cure: 'veneno', sev: .9,
    dicho: ['Antes asustaba al cartero. Ahora el cartero le acaricia.', 'Muerde y no pasa nada, está hecho un flan.', 'Ha mordido a mi suegra y mi suegra sigue aquí.'],
    obs: ['Colmillos sin brillo', 'Mordisco inofensivo', 'Saliva transparente'] },
  cabezas: { n: 'Discusión de cabezas', cure: 'tila', sev: 1,
    dicho: ['Sus cabezas no se ponen de acuerdo ni para comer.', 'Una quiere ir al parque y la otra al sofá. Llevan así tres días.', 'Se muerden entre ellas. Es como una cena de Navidad.'],
    obs: ['Cabezas gruñéndose', 'Movimientos descoordinados', 'No come por discutir'] },
  reseco: { n: 'Tentáculos resecos', cure: 'sal', sev: 1.1,
    dicho: ['Se le quedan los tentáculos pegados al sofá.', 'Le dejé al sol y ahora parece una pasa.', 'Hace ruido de bolsa de patatas al moverse.'],
    obs: ['Ventosas agrietadas', 'Piel sin brillo', 'Busca el grifo todo el rato'] },
  tinta: { n: 'Sin tinta', cure: 'tinta', sev: .8,
    dicho: ['Se asusta y no suelta tinta. Está muy frustrado.', 'Antes me firmaba los documentos. Ahora nada.', 'Hace el gesto de echar tinta y sale aire.'],
    obs: ['Saco de tinta vacío', 'Se pone pálido', 'Resopla sin efecto'] },
  ceniza: { n: 'Renacer atascado', cure: 'ceniza', sev: 1.4,
    dicho: ['Se prendió fuego para renacer y se quedó a medias.', 'Lleva una semana medio ceniza, medio pájaro.', 'Huele a barbacoa y no termina de volver.'],
    obs: ['Plumas grises', 'Calor que va y viene', 'Brasas apagadas en el plumaje'] },
  mirada: { n: 'Mirada descontrolada', cure: 'espejo', sev: 1,
    dicho: ['Ha petrificado al gato. Otra vez.', 'Tengo el pasillo lleno de estatuas de palomas.', 'Miró al repartidor y aún sigue en la puerta.'],
    obs: ['Ojos que destellan', 'Polvillo de piedra alrededor', 'Parpadeo nervioso'] },
  cuello: { n: 'Cuello torcido', cure: 'venda', sev: 1,
    dicho: ['Se asomó demasiado a mirar un barco y se le quedó el cuello así.', 'Va por la vida mirando de lado, como si sospechara de todo.', 'Intentó atarse el cuello en un lazo. No le salió bien.'],
    obs: ['Cuello inclinado hacia un lado', 'Gira entero para mirar', 'Se queja al estirarse'] },
  fatuo: { n: 'Fuego fatuo apagado', cure: 'luna', sev: .9,
    dicho: ['Antes encendía bolitas de luz azul por la noche. Ya ni una.', 'Le ponía de lamparilla en el pasillo y ahora me doy con todo.', 'Hace el gesto de encender su fuego y sale un suspiro.'],
    obs: ['Puntas de las colas frías', 'Ni una chispa azul', 'Duerme mucho y mal'] },
  colas: { n: 'Colas enredadas', cure: 'pomada', sev: .8,
    dicho: ['Se ha hecho un nudo con las siete colas. No sé ni cómo.', 'Va arrastrando las colas como una escoba vieja.', 'Persiguió su propia cola. Las siete. A la vez.'],
    obs: ['Pelo de las colas apelmazado', 'Nudos imposibles', 'Se muerde las colas'] },
};

const ESPECIES = {
  dragon:    { n: 'Dragón',    base: 0xd23b2a, f: { body: 'lizard', head: 'dragon', ex: ['wings', 'horns', 'tail'] }, anest: 'fuerte', pop: 0, mal: ['garganta', 'sinfuego', 'ala', 'escamas', 'garras'], fire: 1, fly: 1,
    d: 'Pequeño pero orgulloso. Duerme sobre monedas de chocolate.' },
  grifo:     { n: 'Grifo',     base: 0xc9a04a, f: { body: 'feline', head: 'eagle', ex: ['wings', 'tuft'] }, anest: 'normal', pop: 0, mal: ['ala', 'garras', 'garganta'], fly: 1,
    d: 'Mitad águila, mitad león, cien por cien drama.' },
  unicornio: { n: 'Unicornio', base: 0xf6d5ec, f: { body: 'horse', head: 'horse', ex: ['horn', 'mane', 'tailHair'] }, anest: 'normal', pop: 0, mal: ['cuerno', 'garras', 'garganta'], accent: 0xb48cf0, sparkle: 1,
    d: 'Concede deseos del tamaño de una gominola.' },
  quimera:   { n: 'Quimera',   base: 0xd9932b, f: { body: 'feline', head: 'lion', ex: ['goat', 'snakeTail', 'wings'] }, anest: 'fuerte', pop: 15, mal: ['cabezas', 'veneno', 'ala', 'sinfuego', 'garras'], fire: 1,
    d: 'León, cabra y serpiente compartiendo piso. Sale caro en tila.' },
  kraken:    { n: 'Kraken',    base: 0x7a3fa0, f: { body: 'blob', head: 'none', ex: ['tentacles'] }, anest: 'suave', pop: 15, mal: ['reseco', 'tinta'], ink: 1,
    d: 'Hunde barcos de juguete en la bañera. Abraza fuerte.' },
  fenix:     { n: 'Fénix',     base: 0xff8a1a, f: { body: 'bird', head: 'bird', ex: ['wings', 'crest', 'feathers'] }, anest: 'suave', pop: 30, mal: ['ceniza', 'ala', 'garganta', 'sinfuego'], accent: 0xffd23a, glow: 1, fire: 1, fly: 1,
    d: 'Si se muere, vuelve. Normalmente. Casi siempre.' },
  basilisco: { n: 'Basilisco', base: 0x4f8a3a, f: { body: 'snake', head: 'snake', ex: ['crown'] }, anest: 'suave', pop: 30, mal: ['mirada', 'veneno', 'escamas'],
    d: 'Nunca le mires a los ojos sin gafas. Nunca.' },
  hidra:     { n: 'Hidra',     base: 0x2f7f74, f: { body: 'lizard', head: 'none', ex: ['hydra', 'tail'] }, anest: 'fuerte', pop: 50, mal: ['cabezas', 'veneno', 'escamas', 'garganta'],
    d: 'Tres cabezas, tres opiniones, un solo estómago.' },
  kitsune:   { n: 'Kitsune',   base: 0xe89a3c, f: { body: 'fox', head: 'fox', ex: ['sevenTails'] }, anest: 'normal', pop: 40, mal: ['fatuo', 'colas', 'garras', 'garganta'], accent: 0xfff3e2, foxfire: 1,
    d: 'Zorra de siete colas. Cuantas más colas, más sabia. Y más pelo en el sofá.' },
  nessie:    { n: 'Nessie',    base: 0x4f7a5e, f: { body: 'plesio', head: 'plesio', ex: ['flippers', 'tail'] }, anest: 'fuerte', pop: 70, mal: ['cuello', 'reseco', 'escamas', 'garganta'], water: 1,
    d: 'Del lago Ness, de vacaciones en el río. Sale en todas las fotos borrosas.' },
};
const SP_IDS = Object.keys(ESPECIES);

const VARIANTES = [
  { id: 'comun',     n: 'Común',     hex: null,      w: 55,  m: 1 },
  { id: 'esmeralda', n: 'Esmeralda', hex: 0x2fbf71,  w: 12,  m: 1.3 },
  { id: 'zafiro',    n: 'Zafiro',    hex: 0x2f6fdf,  w: 12,  m: 1.3 },
  { id: 'onix',      n: 'Ónix',      hex: 0x34323e,  w: 8,   m: 1.6 },
  { id: 'albino',    n: 'Albino',    hex: 0xf4efe6,  w: 7,   m: 1.8 },
  { id: 'dorado',    n: 'Dorado',    hex: 0xf2c230,  w: 4,   m: 3 },
  { id: 'cuarzo',    n: 'Cuarzo Rosa', hex: 0xf3a6c4, w: 3,  m: 3.2, gem: 1 },
  { id: 'rubi',      n: 'Rubí',      hex: 0xc8102e,  w: 2.4, m: 3.6, gem: 1 },
  { id: 'amatista',  n: 'Amatista',  hex: 0x8e4fd0,  w: 2,   m: 4,   gem: 1 },
  { id: 'arcoiris',  n: 'Arcoíris',  hex: 'rainbow', w: 1.2, m: 6 },
];
const VAR = Object.fromEntries(VARIANTES.map(v => [v.id, v]));

const DUENOS = ['Marta', 'Paco', 'Lucía', 'Andrés', 'Carmen', 'Javi', 'Nuria', 'Manolo', 'Sofía', 'Rober', 'Inés', 'Toñi', 'Dani', 'Pilar', 'Hugo', 'Alba', 'Fermín', 'Lola', 'Quique', 'Remedios', 'Iker', 'Vane', 'Chema', 'Elena'];
const MOTES = ['Chispas', 'Bigotes', 'Toby', 'Lolo', 'Pancho', 'Mimi', 'Kiko', 'Cachorro', 'Gominola', 'Sr. Pepinillo', 'Brasa', 'Nube', 'Pelusa', 'Ramón', 'Croqueta', 'Trueno', 'Fideo', 'Duquesa', 'Bollito', 'Garbanzo', 'Morcilla', 'Princesa', 'Tostada', 'Zarpas'];

const HORA_ABRE = 9, HORA_CIERRA = 20, HORA_INICIO = 8, HORA_FIN = 23.5;

/* ---------- casos de quirófano (no se curan con remedios) ---------- */
Object.assign(MALES, {
  alaRota: { n: 'Ala rota', cir: 'ferula', sev: 1.3, fly: 1,
    dicho: ['Se estampó contra la torre del reloj. La torre está bien.', 'Oí un crac al aterrizar y desde entonces no la mueve.', 'Quiso hacer un looping. Le salió medio.'],
    obs: ['Ala torcida en ángulo raro', 'No deja que se la toquen', 'Hinchazón en la articulación'] },
  moneda: { n: 'Moneda tragada', cir: 'iman', sev: 1.1,
    dicho: ['Se ha comido la hucha de mi sobrino. Entera.', 'Tintinea cuando salta. No es normal, ¿verdad?', 'Le dejé las vueltas del pan encima de la mesa...'],
    obs: ['Tintineo metálico al moverse', 'Barriga dura', 'No quiere comer'] },
  espina: { n: 'Espina de mantícora', cir: 'pinzas', sev: 1,
    dicho: ['Se metió en el zarzal del cementerio.', 'Persiguió a una mantícora. Perdió.', 'Tiene algo clavado y no deja que lo saque.'],
    obs: ['Algo brillante clavado bajo la piel', 'Se lame una zona sin parar', 'Cojea de una pata'] },
  bulto: { n: 'Bulto sospechoso', cir: 'bisturi', sev: 1.2,
    dicho: ['Le ha salido un bulto que ayer no tenía.', 'Tiene como una pelota debajo de las escamas.', 'El bulto se mueve. No sé si quiero saber más.'],
    obs: ['Bulto duro bajo la piel', 'Le molesta al tumbarse', 'Está apagado'] },
});
const CIR_MALES = ['alaRota', 'moneda', 'espina', 'bulto'];
const HERRAMIENTAS = { ferula: { n: 'Férula', i: '🦴' }, iman: { n: 'Imán', i: '🧲' }, pinzas: { n: 'Pinzas', i: '🥢' }, bisturi: { n: 'Bisturí', i: '🔪' } };
const ANESTESIA = { suave: 'Suave', normal: 'Normal', fuerte: 'Fuerte' };
const CIERRES = [{ id: 'puntos', n: 'Puntos normales', c: 0, b: 0 }, { id: 'plata', n: 'Hilo de plata', c: 15, b: .1 }, { id: 'luz', n: 'Grapas de luz', c: 40, b: .2 }];

/* ---------- salas que se pueden construir ---------- */
const SALAS = {
  espera:    { n: 'Sala de espera',   i: '🪑', c: 600,  fama: 0,  dias: 1, d: 'Más asientos para los clientes.' },
  consulta:  { n: 'Consulta',         i: '🩺', c: 900,  fama: 5,  dias: 1, d: 'Otra camilla. Con un veterinario contratado, atiende sola.' },
  quirofano: { n: 'Quirófano',        i: '🔪', c: 2200, fama: 15, dias: 2, d: 'Para operar: alas rotas, monedas tragadas, bultos...', unique: 1 },
  hosp:      { n: 'Hospitalización',  i: '🛏️', c: 1300, fama: 10, dias: 1, d: 'Jaulas y refugios para que las criaturas pasen la noche. Al recogerlas, pagan más.' },
  almacen:   { n: 'Almacén',          i: '📦', c: 700,  fama: 5,  dias: 1, d: 'Remedios un 15% más baratos y sitio para un reponedor.', unique: 1 },
  descanso:  { n: 'Sala de personal', i: '🛋️', c: 800,  fama: 10, dias: 1, d: '+2 plazas para contratar personal.' },
};
const MANTENIMIENTO = 15;   // por sala y día

/* ---------- mejoras (tardan un día en hacerse) ---------- */
const MEJORAS = [
  { id: 'sotano', room: null, n: 'Sótano perturbante', d: 'Excava un sótano secreto bajo la recepción: laboratorio de ADN, incubadoras y criadero. Se entra por una trampilla.', c: [2200], fama: [15], i: '🧬' },
  { id: 'agenda',       room: null,        n: 'Agenda de citas',         d: '+2 citas al día.', c: [150, 400, 900, 1800, 3500], fama: [0, 10, 25, 40, 60], i: '📅' },
  { id: 'publicidad',   room: null,        n: 'Carteles por el pueblo',  d: '+15% de fama al curar.', c: [200, 600, 1500], fama: [5, 20, 45], i: '📣' },
  { id: 'asientos',     room: 'espera',    n: 'Asientos extra',          d: '+1 asiento en cada sala de espera.', c: [120, 300, 700, 1400, 2500], fama: [0, 8, 18, 30, 45], i: '🪑' },
  { id: 'confort',      room: 'espera',    n: 'Confort',                 d: 'Plantas, café, cuadros y acuario. +20% de paciencia por nivel.', c: [150, 450, 1100], fama: [0, 15, 35], i: '🪴' },
  { id: 'escaner',      room: 'consulta',  n: 'Escáner rúnico',          d: 'Revela el diagnóstico de cada criatura.', c: [900], fama: [20], i: '🔮' },
  { id: 'camilla',      room: 'consulta',  n: 'Camilla térmica',         d: 'La salud baja un 25% más despacio por nivel.', c: [250, 700], fama: [5, 25], i: '🛏️' },
  { id: 'instrumental', room: 'quirofano', n: 'Instrumental fino',       d: '+10% de éxito en cirugía por nivel.', c: [400, 1000, 2200], fama: [15, 30, 50], i: '🔧' },
  { id: 'altar',        room: 'quirofano', n: 'Altar de resurrección',   d: '+15% de probabilidad de revivir por nivel.', c: [600, 1500, 3000], fama: [15, 35, 60], i: '🕯️' },
  { id: 'jaulas',       room: 'hosp',      n: 'Jaulas extra',            d: '+1 jaula en cada sala de hospitalización.', c: [200, 500, 1200], fama: [10, 20, 35], i: '🔒' },
  { id: 'cuidados',     room: 'hosp',      n: 'Mantas y comederos',      d: '+20% de pago al recoger a los ingresados.', c: [300, 800], fama: [10, 30], i: '🧺' },
  { id: 'incubadoras',  room: 'lab',       n: 'Incubadoras',             d: '+1 huevo incubando a la vez.', c: [500, 1300, 3000], fama: [20, 35, 55], i: '🥚' },
  { id: 'incuRapida',   room: 'lab',       n: 'Incubación rápida',       d: 'Los huevos eclosionan antes.', c: [400, 1100], fama: [20, 40], i: '⏱️' },
  { id: 'criadero',     room: 'lab',       n: 'Criadero',                d: 'Permite criar a dos criaturas tuyas para conseguir un huevo.', c: [1200], fama: [30], i: '💞' },
  { id: 'estabilizador',room: 'lab',       n: 'Estabilizador genético',  d: '+5% de mutaciones por nivel.', c: [800, 2000], fama: [25, 50], i: '🧪' },
  { id: 'proveedores',  room: 'almacen',   n: 'Proveedores',             d: '-10% más en remedios por nivel.', c: [300, 900], fama: [10, 30], i: '🚚' },
  { id: 'archivo',      room: 'consulta',  n: 'Archivo clínico',         d: '+15% de pago en consultas y cirugías por nivel.', c: [350, 950], fama: [10, 30], i: '🗂️' },
  { id: 'formacion',    room: 'descanso',  n: 'Cursos de formación',     d: 'El personal trabaja un 25% más rápido por nivel.', c: [450, 1200], fama: [15, 40], i: '🎓' },
  { id: 'refrigeracion',room: 'lab',       n: 'Cámara criogénica',       d: 'Aumenta la probabilidad de obtener muestras y variantes raras.', c: [600, 1600], fama: [20, 45], i: '❄️' },
];

/* ---------- personal ---------- */
const ROLES = {
  recepcion:  { n: 'Recepcionista',      room: 'espera',    i: '📋', d: 'Los clientes esperan un 50% más.', coat: 0xe07aa8, base: 25, max: 1 },
  vet:        { n: 'Veterinario/a',      room: 'consulta',  i: '🩺', d: 'Atiende solo/a a los pacientes en su consulta.', coat: 0x2f8a74, base: 45 },
  cirujano:   { n: 'Cirujano/a',         room: 'quirofano', i: '🔪', d: 'Opera solo/a en el quirófano.', coat: 0x3f7fbf, base: 60, max: 1 },
  cuidador:   { n: 'Cuidador/a',         room: 'hosp',      i: '🧺', d: '+30% de pago al recoger a los ingresados.', coat: 0xe0b33a, base: 30 },
  cientifico: { n: 'Científico/a loco/a', room: 'lab',      i: '🧪', d: 'Huevos un 30% más rápidos y eclosión automática.', coat: 0xf4f0e6, base: 50, max: 1 },
  reponedor:  { n: 'Reponedor/a',        room: 'almacen',   i: '📦', d: 'Cada mañana repone los remedios que bajen de 2.', coat: 0x8a5a32, base: 20, max: 1 },
};
const STAFF_NAMES = ['Begoña', 'Ramiro', 'Yaiza', 'Teo', 'Maripaz', 'Gonzalo', 'Leire', 'Paquita', 'Unai', 'Rocío', 'Eusebio', 'Noa', 'Bruno', 'Candela', 'Jacinto', 'Olga', 'Saúl', 'Ainhoa'];
const STAFF_RASGOS = ['Habla con las plantas.', 'Alérgico/a a las plumas: estornuda mucho.', 'Fue domador/a de quimeras en un circo.', 'Colecciona escamas en tarros.', 'Jura que los krakens le entienden.', 'Nunca llega tarde. Nunca.', 'Duerme en la sala de personal.', 'Ex cazador/a de basiliscos, arrepentido/a.', 'Canta a los huevos para que eclosionen.', 'Lleva gafas de espejo hasta para dormir.', 'Tiene un grifo que le trae el desayuno.', 'Le tiene miedo a los unicornios.'];

// local perturbante en el pueblo
const LAB_PUEBLO = { compra: 3000, entrada: 300, alquiler: 60 };

/* ---------- lore, aldeanos y casas ---------- */
const ALDEANOS_NOMBRES = ['Aldara', 'Fray Berto', 'Segismundo', 'Urraca', 'Guzmán', 'Brígida', 'Lope', 'Mencía', 'Tadeo', 'Elvira', 'Anselmo', 'Jimena'];
const ALDEANOS_OFICIOS = ['Panadera', 'Herrero', 'Herbolaria', 'Molinero', 'Cronista', 'Curtidor', 'Tejedora', 'Campanero', 'Alfarero', 'Boticario', 'Pastora', 'Tallista'];
const PET_CHISMES = [
  'Mi grifo se llevó el cucharón del caldo y lo usó para peinarse las plumas.',
  'Ayer mi dragón estornudó sobre la masa del pan. Salió tostado de más, pero crujiente.',
  'Mi kraken aprendió a desenroscar los toneles de sidra con tres tentáculos a la vez.',
  'El unicornio del vecino se comió mis coles y luego defecó purpurina en el huerto.',
  'Mi basilisco miró sin querer al gallo del corral. Ahora tengo un pisapapeles precioso.',
  'La quimera no se pone de acuerdo ni para dormir: la cabra ronca y la serpiente silba.',
  'Mi fénix se prendió fuego en el pajar; por suerte volvió a nacer antes de que llegara el aguacil.',
  'La hidra me roba las botas: tres cabezas mirando y ninguna sabe dónde las dejó.',
];
const CHARLA_NORMAL = [
  'Baja buena brisa de la cumbre hoy. Que los vientos nos sean leves.',
  'El molino del valle lleva girando desde antes que naciera mi abuelo.',
  'Lleva cuidado por el barranco; las piedras antiguas resbalan con el rocío.',
  'En este pueblo siempre hemos convivido con las bestias del cielo y del río.',
  'Si te acercas al puesto de frutas, dicen que las manzanas saben a miel este año.',
];
const ANGEL_PISTAS = [
  'Por el paso del sur, junto al mirador, baja un camino de carros hasta el valle rodeado de colinas.',
  'Del valle salen cuatro caminos: uno sube aquí, otro va al molino, otro a las ruinas, y el del sur nadie lo pisa.',
  'Al fondo del camino sur hay una cueva. De noche se ve un resplandor amarillo en la boca, como un ojo enorme.',
  'Mi abuelo decía que en esa cueva duerme algo muy viejo. Más viejo que la montaña. Que no es un animal, pero tampoco una persona.',
  'Dicen que lo de la cueva no soporta que nadie haga bestias nuevas. Que las cuenta. Una a una.',
  'La entrada de la cueva está sellada con luz. Cuentan que solo se abre ante un fénix que no nació de forma natural.',
]
const STRESS_LINES = {
  low: [
    '¿Es verdad que tienes frascos con chispas raras en tu clínica?',
    'A veces se oye un zumbido violeta por la noche... serán grillos.',
  ],
  mid: [
    'Se comenta en la plaza que estás mezclando esencias de criaturas. Ten tiento.',
    'Anoche el resplandor de la cueva del sur se vio desde el mirador. Nunca había brillado tanto.',
    'Dos vecinos juran haber visto un animal que nunca existió salir de tu puerta.',
  ],
  high: [
    '¡Por los cielos! Cada bicho que fabricas hace temblar algo allá abajo, en la cueva.',
    'La gente tiene miedo de que lo que duerme en el valle despierte y suba a pedir cuentas.',
    '¡Para ya con esos experimentos! ¿No notas cómo nos miran las estrellas?',
  ],
}
const HOUSE_SECRETS = [
  { title: 'Diario polvoriento', text: '«Día 412: Otra vez la luz amarilla en la cueva del sur. Mi padre decía que allí dentro algo teje a todas las bestias, como quien hace punto.»', reward: 'clue' },
  { title: 'Cofre de latón antiguo', text: 'Encuentras unas monedas olvidadas bajo una tabla suelta del suelo.', reward: 'money', amount: 45 },
  { title: 'Frasco sellado con cera', text: 'Una muestra antigua perfectamente conservada entre hierbas secas.', reward: 'sample' },
  { title: 'Carta sin enviar', text: '«Querida hermana: si bajas al valle, no te acerques a la cueva. Quien mira dentro dice que hay ojos. Muchos ojos. Y ruedas.»', reward: 'clue' },
  { title: 'Tarro de escamas brillantes', text: 'Alguien coleccionaba escamas doradas y monedas de chocolate.', reward: 'money', amount: 60 },
  { title: 'Grabado en la viga', text: '«Lo de la cueva no es un dragón. Los dragones le tienen miedo.»', reward: 'clue' },
]
