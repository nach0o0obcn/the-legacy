// ============================================================
//  THE LEGACY — configuración general, luchadores y mundos
//  Motor basado en MATHERHAPERS (física, golpes, IA, controles)
// ============================================================
'use strict';

const GAME = {
  name: 'THE LEGACY',
  version: '0.7.0',
  W: 480,            // coordenadas lógicas del mundo
  H: 270,
  VH: 270,           // alto visible (en móviles alargados se recorta cielo para llenar la pantalla)
  VY: 0,             // recorte por arriba del mundo
  RES: 2,            // el canvas real es W*RES x H*RES (para que se vean las caras)
  GROUND: 240,
  STAGE_MARGIN: 14,
  ROUND_TIME: 60,
  ROUNDS_TO_WIN: 2,
  GRAVITY: 0.34,
  WAVE_BOSS: 5,       // un jefe cada cinco oleadas
  RANK_LIMIT: 100,    // mejores partidas guardadas en el navegador
  CROWD_IDLE: 7 * 60, // tiempo sin contacto hasta los abucheos
  FAMILY_DAMAGE: 0.8,
  METER_MAX: 4,          // golpes seguidos sin recibir daño para transformarse
  POWER_TIME: 20 * 60,   // frames que dura la transformación si no usas el ataque secreto
  WINS_PER_UNLOCK: 2,
};

// face: reposo · faceLaugh: atacando / hablando · faceAlt: se aparta · faceWin: al ganar (img/caras/<id>.webp)
// colors: jacket, shirt, tie, pants, shoes, skin · tie: 'long' | 'bow' | 'none'
// super: id del ataque secreto (js/supers.js) · special: bola de la tecla ★
const CHARACTERS = [
  {
    id: 'nacho', name: 'NACHO', face: 'nacho', faceLaugh: 'nacho_laugh', faceAlt: 'nacho_alt', faceWin: 'nacho_win', desc: 'El escorpión. Su veneno no falla',
    stats: { speed: 1.05, power: 1.1, jump: 1.0, health: 106 },
    build: { w: 1.06, h: 1.04 }, tie: 'long',
    colors: { skin: '#d49062', jacket: '#272535', shirt: '#f2f2f2', tie: '#86ed56', pants: '#373344', shoes: '#171526' },
    special: { name: 'Gota de veneno', color: '#86ed56', core: '#eaffd8', speed: 4.6, dmg: 11 },
    super: 'veneno', superName: 'ESCUPITAJO DE ESCORPIÓN', aura: '#86ed56',
  },
  {
    id: 'mich', name: 'MICH', face: 'mich', faceLaugh: 'mich_alt', faceAlt: 'mich_laugh', faceWin: 'mich_win', desc: 'Bailarina de puntas. Gira y no perdona',
    stats: { speed: 1.18, power: 0.96, jump: 1.12, health: 96 },
    build: { w: 0.92, h: 1.0 }, tie: 'bow',
    colors: { skin: '#edb489', jacket: '#211d32', shirt: '#ffd6ea', tie: '#ff9ed7', pants: '#2c223a', shoes: '#eee6de' },
    special: { name: 'Pirueta rosa', color: '#ff9ed7', core: '#fff0f8', speed: 5.0, dmg: 10 },
    super: 'pirueta', superName: 'PATADA DE PUNTAS', aura: '#ff9ed7',
  },
  {
    id: 'anais', name: 'ANAIS', face: 'anais', faceLaugh: 'anais_laugh', faceAlt: 'anais_alt', faceWin: 'anais_win', desc: 'Mamá a tiempo completo. Leche a presión',
    stats: { speed: 1.05, power: 1.02, jump: 1.02, health: 102 },
    build: { w: 0.96, h: 1.0 }, tie: 'none',
    colors: { skin: '#cc855c', jacket: '#ede2c9', shirt: '#f3e5d6', tie: '#ad7644', pants: '#f3e5d6', shoes: '#a56438' },
    special: { name: 'Biberón', color: '#fff3c9', core: '#ffffff', speed: 4.4, dmg: 11 },
    super: 'leche', superName: 'MILK BLAST', aura: '#fff3c9',
  },
  {
    id: 'wessel', name: 'WESSEL', face: 'wessel', faceLaugh: 'wessel_laugh', faceAlt: 'wessel_alt', faceWin: 'wessel_win', desc: 'Granjero de ciudad: te llueven verduras',
    stats: { speed: 0.98, power: 1.08, jump: 0.96, health: 112 },
    build: { w: 1.08, h: 1.1 }, tie: 'long',
    colors: { skin: '#e8ad82', jacket: '#f1e7d8', shirt: '#ffffff', tie: '#29689d', pants: '#ac886a', shoes: '#602e26' },
    special: { name: 'Chancla', color: '#58ddff', core: '#e8fbff', speed: 4.2, dmg: 12 },
    super: 'verduras', superName: 'CUCUMBER ATTACK', aura: '#58ddff',
  },
  {
    id: 'paul', name: 'PAUL', face: 'paul', faceLaugh: 'paul_laugh', faceAlt: 'paul_alt', faceWin: 'paul_win', desc: 'Rockero. Su canción te deja tieso',
    stats: { speed: 1.04, power: 1.06, jump: 1.0, health: 104 },
    build: { w: 1.04, h: 1.04 }, tie: 'none',
    colors: { skin: '#c08158', jacket: '#242333', shirt: '#1c1c1c', tie: '#ff573f', pants: '#363246', shoes: '#181520' },
    special: { name: 'Púa', color: '#ff573f', core: '#ffe0d8', speed: 5.2, dmg: 10 },
    super: 'rock', superName: 'SOLO DE ROCK', aura: '#ff573f',
  },
  {
    id: 'anastasia', name: 'ANASTASIA', face: 'anastasia', faceLaugh: 'anastasia_laugh', faceAlt: 'anastasia_alt', faceWin: 'anastasia_win', desc: 'Viola en mano. Notas que cortan',
    stats: { speed: 1.1, power: 1.0, jump: 1.06, health: 98 },
    build: { w: 0.94, h: 1.04 }, tie: 'bow',
    colors: { skin: '#f3bd9e', jacket: '#253045', shirt: '#e8e2ff', tie: '#be9bff', pants: '#252038', shoes: '#242034' },
    special: { name: 'Nota', color: '#be9bff', core: '#f4eeff', speed: 4.8, dmg: 10 },
    super: 'viola', superName: 'ONDA DE VIOLA', aura: '#be9bff',
  },
  {
    id: 'luuk', name: 'LUUK', face: 'luuk', faceLaugh: 'luuk_laugh', faceAlt: 'luuk_alt', faceWin: 'luuk_win', desc: 'Pequeño, pero se convierte en dinosaurio',
    stats: { speed: 1.22, power: 1.16, jump: 1.14, health: 110 },
    build: { w: 0.9, h: 0.88 }, tie: 'bow',
    colors: { skin: '#b47752', jacket: '#207261', shirt: '#fffce1', tie: '#68eea6', pants: '#233f47', shoes: '#e7e3cc' },
    special: { name: 'Rugido', color: '#68eea6', core: '#eafff3', speed: 5.6, dmg: 11 },
    super: 'dino', superName: 'DINO LUUK', aura: '#68eea6',
  },
  {
    id: 'emma', name: 'EMMA', face: 'emma', faceLaugh: 'emma_win', faceAlt: 'emma_alt', faceWin: 'emma_laugh', desc: 'Mirada de ángel. No la hagas llorar',
    stats: { speed: 1.16, power: 1.12, jump: 1.1, health: 108 },
    build: { w: 0.86, h: 0.84 }, tie: 'bow',
    colors: { skin: '#f2b998', jacket: '#ffb1c9', shirt: '#fff1f5', tie: '#ffcf59', pants: '#e390b3', shoes: '#fce0e6' },
    special: { name: 'Destello', color: '#ffcf59', core: '#ffffff', speed: 5.4, dmg: 11 },
    super: 'angel', superName: 'MIRADA DE ÁNGEL', aura: '#ffcf59',
  },
  {
    id: 'vic', name: 'VIC', face: 'vic', desc: 'Tacos al peso. No preguntes de qué',
    stats: { speed: 1.08, power: 1.02, jump: 1.04, health: 102 },
    build: { w: 1.0, h: 1.02 }, tie: 'long',
    colors: { skin: '#d59771', jacket: '#898280', shirt: '#ffffff', tie: '#bb4631', pants: '#303b56', shoes: '#eee9db' },
    special: { name: 'Jalapeño', color: '#ffad3e', core: '#fff0c8', speed: 4.6, dmg: 11 },
    super: 'tacos', superName: 'TACOS AL PESO', aura: '#ffad3e',
  },
];

// Golpe propio de pie (hacia el rival + puño). step = avance durante la preparación.
const SIGNATURES = {
  nacho:     { name: 'Aguijón',        startup: 8,  recovery: 15, reach: 27, step: 7,  lift: 54, arc: 12,  dmg: 10, push: 4.2 },
  mich:      { name: 'Grand jeté',     startup: 6,  recovery: 12, reach: 30, step: 9,  lift: 58, arc: -14, dmg: 8,  push: 3.4 },
  anais:     { name: 'Bolsazo',        startup: 9,  recovery: 16, reach: 26, step: 5,  lift: 47, arc: 15,  dmg: 9,  push: 4.4 },
  wessel:    { name: 'Colleja',        startup: 11, recovery: 18, reach: 29, step: 3,  lift: 60, arc: -16, dmg: 11, push: 5.2 },
  paul:      { name: 'Guitarrazo',     startup: 10, recovery: 19, reach: 31, step: 4,  lift: 50, arc: 18,  dmg: 11, push: 4.6, knockdown: true },
  anastasia: { name: 'Arco de viola',  startup: 7,  recovery: 13, reach: 32, step: 2,  lift: 49, arc: -6,  dmg: 8,  push: 3.6 },
  luuk:      { name: 'Cabezazo',       startup: 6,  recovery: 11, reach: 22, step: 12, lift: 42, arc: 4,   dmg: 9,  push: 4.0 },
  emma:      { name: 'Manotazo',       startup: 5,  recovery: 10, reach: 21, step: 8,  lift: 40, arc: 10,  dmg: 8,  push: 3.0 },
  vic:       { name: 'Tortillazo',     startup: 8,  recovery: 14, reach: 26, step: 6,  lift: 52, arc: -10, dmg: 9,  push: 3.8 },
};

// ---------- Segunda ropa ("CALLE") ----------
// style: 'suit' | 'tshirt' | 'hoodie' | 'chandal' | 'stripes'
const STREET_OUTFITS = {
  nacho:     { style: 'tshirt',  colors: { jacket: '#272535', pants: '#373344', shoes: '#171526' } },
  mich:      { style: 'stripes', colors: { jacket: '#ff9ed7', stripe: '#ffffff', pants: '#2c223a', shoes: '#eee6de' } },
  anais:     { style: 'hoodie',  colors: { jacket: '#ede2c9', pants: '#5a4a3a', stripe: '#ad7644', shoes: '#a56438' } },
  wessel:    { style: 'tshirt',  colors: { jacket: '#f1e7d8', pants: '#ac886a', shoes: '#602e26' } },
  paul:      { style: 'tshirt',  colors: { jacket: '#1c1a24', pants: '#363246', shoes: '#181520' } },
  anastasia: { style: 'hoodie',  colors: { jacket: '#be9bff', pants: '#252038', stripe: '#ffffff', shoes: '#242034' } },
  luuk:      { style: 'chandal', colors: { jacket: '#207261', pants: '#233f47', stripe: '#68eea6', shoes: '#e7e3cc' } },
  emma:      { style: 'hoodie',  colors: { jacket: '#ffb1c9', pants: '#e390b3', stripe: '#ffffff', shoes: '#fce0e6' } },
  vic:       { style: 'stripes', colors: { jacket: '#bb4631', stripe: '#ffad3e', pants: '#303b56', shoes: '#eee9db' } },
};
CHARACTERS.forEach(c => {
  c.outfits = [
    Object.assign({ name: 'CALLE', tie: 'none' }, STREET_OUTFITS[c.id] || { style: 'tshirt', colors: {} }),
    { name: 'TRAJE', style: 'suit', colors: {}, tie: c.tie, noJacket: c.noJacket },
  ];
});

// Devuelve el luchador con la ropa elegida aplicada
function applyOutfit(def, i = 0) {
  const o = def.outfits[i % def.outfits.length];
  return Object.assign({}, def, {
    colors: Object.assign({}, def.colors, o.colors),
    tie: o.tie || 'none', noJacket: !!o.noJacket, style: o.style || 'suit',
    outfitIdx: i, outfitName: o.name,
  });
}

const LOCKED_SLOTS = 0;
const DIFFICULTIES = ['FÁCIL', 'NORMAL', 'DIFÍCIL'];

// ---------- Mundos de Ámsterdam (fondos de The Legacy, ver js/stages.js) ----------
const STAGES = [
  { id: 'wallen',  name: 'RED LIGHT DISTRICT', place: 'De Wallen · neones junto al canal', unlocked: true, img: '97b8' },
  { id: 'dam',     name: 'DAM SQUARE',         place: '¡Salta cuando vengan las palomas!', unlocked: true, img: 'c13b' },
  { id: 'joods',   name: 'BARRIO JUDÍO',       place: 'Ámsterdam bajo la ocupación', unlocked: true, img: '2afe' },
  { id: 'tulpen',  name: 'TULIPANES',          place: 'Molino y pétalos al viento', unlocked: true, img: 'd997' },
  { id: 'creche',  name: 'KINDERGARTEN',       place: 'Toda la guardería llorando', unlocked: true, img: 'd0f4' },
  { id: 'ghetto',  name: 'THE GHETTO',         place: 'La cancha de noche', unlocked: true, img: '6e4b' },
  { id: 'super',   name: 'SUPERMERCADO',       place: 'Última llamada en caja', unlocked: true, img: '97e5' },
];

// ---------- Rig de caras (img/caras/*.webp, 256 px, cabeza de y=0.08 a y=0.80) ----------
// ojos [x,y], boca [x,y], mw = ancho de boca, chin = barbilla, top = arriba, skin = piel
// shades = gafas de sol (no parpadea) · noJaw = no abre la boca
const R = (e1, e2, m, mw, skin, extra = {}) => Object.assign({ eyes: [e1, e2], mouth: m, mw, chin: [0.5, 0.79], top: 0.08, skin }, extra);
const FACE_RIG = {
  nacho:           R([0.423, 0.499], [0.584, 0.499], [0.507, 0.688], 0.14, '#c98a66', { chin: [0.5, 0.84], top: 0.164 }),
  nacho_laugh:     R([0.415, 0.507], [0.559, 0.499], [0.5, 0.663], 0.145, '#d29a80', { chin: [0.5, 0.84], top: 0.225 }),
  nacho_alt:       R([0.41, 0.54], [0.552, 0.524], [0.474, 0.68], 0.116, '#a9756a', { chin: [0.5, 0.84], top: 0.236 }),
  nacho_win:       R([0.5, 0.499], [0.617, 0.482], [0.603, 0.63], 0.096, '#8a5a44', { chin: [0.5, 0.84], top: 0.219, noJaw: 1 }),
  mich:            R([0.436, 0.482], [0.613, 0.482], [0.564, 0.68], 0.113, '#e2b39a', { chin: [0.5, 0.84], top: 0.229 }),
  mich_laugh:      R([0.4, 0.548], [0.539, 0.548], [0.461, 0.721], 0.092, '#d89a7c', { chin: [0.5, 0.84], top: 0.135, shades: 1 }),
  mich_alt:        R([0.417, 0.466], [0.56, 0.458], [0.5, 0.639], 0.15, '#e0a88c', { chin: [0.5, 0.84], top: 0.248 }),
  mich_win:        R([0.406, 0.532], [0.601, 0.515], [0.453, 0.721], 0.109, '#eac2b0', { chin: [0.5, 0.84], top: 0.189 }),
  anais:           R([0.414, 0.474], [0.56, 0.458], [0.52, 0.672], 0.119, '#b98060', { chin: [0.5, 0.84], top: 0.236 }),
  anais_laugh:     R([0.408, 0.458], [0.557, 0.441], [0.436, 0.672], 0.128, '#b97a5e', { chin: [0.5, 0.84], top: 0.23 }),
  anais_alt:       R([0.411, 0.458], [0.581, 0.441], [0.47, 0.672], 0.133, '#c78c6c', { chin: [0.5, 0.84], top: 0.193 }),
  anais_win:       R([0.437, 0.507], [0.595, 0.491], [0.532, 0.672], 0.101, '#c08c70', { chin: [0.5, 0.84], top: 0.223 }),
  wessel:          R([0.415, 0.458], [0.578, 0.458], [0.507, 0.68], 0.131, '#e0b090', { chin: [0.5, 0.84], top: 0.223 }),
  wessel_laugh:    R([0.393, 0.474], [0.557, 0.458], [0.486, 0.647], 0.142, '#e2b496', { chin: [0.5, 0.84], top: 0.205 }),
  wessel_alt:      R([0.406, 0.507], [0.559, 0.499], [0.488, 0.696], 0.117, '#b8a0a0', { chin: [0.5, 0.84], top: 0.258 }),
  wessel_win:      R([0.413, 0.474], [0.593, 0.474], [0.5, 0.63], 0.149, '#d88850', { chin: [0.5, 0.84], top: 0.223 }),
  paul:            R([0.391, 0.565], [0.573, 0.565], [0.478, 0.696], 0.116, '#d0a088', { chin: [0.5, 0.84], top: 0.232, shades: 1 }),
  paul_laugh:      R([0.381, 0.548], [0.57, 0.532], [0.437, 0.713], 0.112, '#c08870', { chin: [0.5, 0.84], top: 0.23, shades: 1 }),
  paul_alt:        R([0.404, 0.532], [0.569, 0.532], [0.5, 0.713], 0.124, '#d8a888', { chin: [0.5, 0.84], top: 0.215 }),
  paul_win:        R([0.41, 0.532], [0.583, 0.532], [0.485, 0.68], 0.12, '#a07050', { chin: [0.5, 0.84], top: 0.252, shades: 1 }),
  anastasia:       R([0.42, 0.482], [0.587, 0.482], [0.507, 0.688], 0.174, '#ecc0b0', { chin: [0.5, 0.84], top: 0.24 }),
  anastasia_laugh: R([0.405, 0.581], [0.573, 0.581], [0.485, 0.754], 0.116, '#d0a080', { chin: [0.5, 0.84], top: 0.148 }),
  anastasia_alt:   R([0.316, 0.45], [0.5, 0.45], [0.352, 0.663], 0.129, '#9a8a86', { chin: [0.5, 0.84], top: 0.252, shades: 1 }),
  anastasia_win:   R([0.437, 0.598], [0.57, 0.598], [0.475, 0.737], 0.101, '#d8a080', { chin: [0.5, 0.84], top: 0.244, shades: 1 }),
  luuk:            R([0.365, 0.499], [0.572, 0.499], [0.46, 0.737], 0.119, '#a87458', { chin: [0.5, 0.84], top: 0.217 }),
  luuk_laugh:      R([0.38, 0.499], [0.564, 0.482], [0.5, 0.737], 0.12, '#e0c0b0', { chin: [0.5, 0.84], top: 0.225, noJaw: 1 }),
  luuk_alt:        R([0.376, 0.589], [0.546, 0.589], [0.423, 0.754], 0.108, '#b08060', { chin: [0.5, 0.84], top: 0.227, shades: 1 }),
  luuk_win:        R([0.443, 0.466], [0.592, 0.482], [0.578, 0.672], 0.113, '#c09070', { chin: [0.5, 0.84], top: 0.248 }),
  emma:            R([0.362, 0.556], [0.557, 0.556], [0.443, 0.721], 0.13, '#e8b8a0', { chin: [0.5, 0.84], top: 0.258 }),
  emma_laugh:      R([0.354, 0.499], [0.612, 0.499], [0.5, 0.704], 0.157, '#e0a888', { chin: [0.5, 0.84], top: 0.139, noJaw: 1 }),
  emma_alt:        R([0.373, 0.532], [0.627, 0.532], [0.521, 0.721], 0.148, '#e0a888', { chin: [0.5, 0.84], top: 0.139, noJaw: 1 }),
  emma_win:        R([0.417, 0.565], [0.624, 0.565], [0.533, 0.754], 0.116, '#f0c8c0', { chin: [0.5, 0.84], top: 0.25, noJaw: 1 }),
  vic:             R([0.402, 0.507], [0.591, 0.507], [0.508, 0.729], 0.151, '#c89070', { chin: [0.5, 0.84], top: 0.168 }),
};
const FACE_RIG_DEFAULT = R([0.4, 0.42], [0.6, 0.42], [0.5, 0.64], 0.18, '#d29a80');
function rigFor(imgId) { return FACE_RIG[String(imgId).replace(/_(hit|ko)$/, '')] || FACE_RIG_DEFAULT; }

// Frases (la boca se mueve mientras hablan)
const LINES = {
  intro: ['¡Vamos allá!', 'Hoy pagas tú las birras', '¿Preparado?', 'Te voy a dar una lección', 'Esto va a ser rápido', '¡Ven aquí!', 'No llores luego', '¿Tú otra vez?', 'Calienta, que sales'],
  reply: ['Eso ya lo veremos', '¡Ja! Ni de broma', 'Habla menos y pelea', 'Te espero', 'Qué miedo me das...', 'Venga, va'],
  win:   ['¡Demasiado fácil!', '¡La próxima invitas tú!', '¿Eso es todo?', '¡Toma ya!', 'Vuelve cuando entrenes', '¡Soy el mejor!'],
  hurt:  ['¡Ay!', '¡Uf!', '¡Auch!', '¡Oye!'],
  ko:    ['Nooo...', 'Me he resbalado...', 'Revancha...'],
  transform: ['¡AAAAAAH!', '¡AHORA VERÁS!', '¡MODO BESTIA!'],
};
function pickLine(kind, seed) { const a = LINES[kind]; return a[Math.abs(Math.floor(seed)) % a.length]; }
