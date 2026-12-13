// ============================================================
//  Dibujo: luchadores (por código), escenario, efectos y HUD
// ============================================================
'use strict';

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((f - r) * p + r); g = Math.round((f - g) * p + g); b = Math.round((f - b) * p + b);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

// ---------- Poses (mirando a la derecha, origen = pies) ----------
const BASE = {
  idle:   { hip: [0, -32], sh: [2, -54], hd: [3, -63], fk: [8, -16], ff: [11, 0], bk: [-6, -16], bf: [-11, 0], fe: [11, -42], fh: [18, -49], be: [4, -41], bh: [10, -47] },
  crouch: { hip: [0, -19], sh: [5, -37], hd: [7, -46], fk: [12, -13], ff: [10, 0], bk: [-8, -9], bf: [-13, 0], fe: [13, -30], fh: [17, -38], be: [6, -29], bh: [11, -36] },
  jump:   { hip: [0, -34], sh: [2, -55], hd: [3, -64], fk: [10, -26], ff: [5, -14], bk: [-4, -24], bf: [-11, -15], fe: [10, -47], fh: [15, -55], be: [2, -46], bh: [8, -53] },
  hit:    { hip: [-2, -31], sh: [-7, -52], hd: [-10, -60], fk: [7, -15], ff: [10, 0], bk: [-8, -16], bf: [-12, 0], fe: [-2, -44], fh: [6, -40], be: [-12, -44], bh: [-18, -50] },
  lie:    { hip: [-4, -4], sh: [-24, -4], hd: [-33, -6], fk: [6, -7], ff: [18, -3], bk: [5, -4], bf: [18, -2], fe: [-20, -2], fh: [-12, -1], be: [-26, -9], bh: [-34, -3] },
  fall:   { hip: [0, -26], sh: [-16, -36], hd: [-24, -41], fk: [8, -32], ff: [17, -26], bk: [6, -26], bf: [15, -20], fe: [-14, -42], fh: [-8, -48], be: [-18, -28], bh: [-25, -22] },
  kick:   { hip: [-2, -33], sh: [-6, -53], hd: [-7, -62], fk: [12, -37], ff: [29, -46], bk: [-4, -16], bf: [-6, 0], fe: [2, -46], fh: [8, -52], be: [-10, -44], bh: [-14, -38] },
  ckick:  { hip: [-4, -15], sh: [-2, -33], hd: [-1, -42], fk: [14, -7], ff: [32, -3], bk: [-10, -8], bf: [-14, 0], fe: [6, -27], fh: [12, -33], be: [-8, -24], bh: [-14, -12] },
  special:{ hip: [-1, -31], sh: [4, -52], hd: [5, -61], fk: [9, -16], ff: [14, 0], bk: [-8, -15], bf: [-15, 0], fe: [13, -48], fh: [24, -48], be: [11, -44], bh: [22, -44] },
};
const mod = (base, over) => Object.assign({}, BASE[base], over);
const POSE = Object.assign({}, BASE, {
  grito: mod('idle', { sh: [6,-54], hd: [11,-65], fe: [-6,-43], fh: [-16,-47], be: [9,-41], bh: [18,-44], ff: [16,0], bf: [-16,0] }),
  abrazo: mod('idle', { sh: [5,-52], hd: [-4,-62], fe: [21,-38], fh: [39,-44], be: [19,-56], bh: [36,-52] }),
  punch:  mod('idle',   { sh: [5, -54], hd: [6, -63], fe: [14, -54], fh: [27, -56], be: [0, -46], bh: [4, -51] }),
  cpunch: mod('crouch', { fe: [16, -35], fh: [27, -37] }),
  jpunch: mod('jump',   { fe: [12, -45], fh: [23, -39] }),
  jkick:  mod('jump',   { fk: [12, -25], ff: [26, -19], bk: [-6, -27], bf: [-12, -21] }),
  windup: mod('idle',   { sh: [0, -53], fe: [-2, -46], fh: [-8, -44], be: [-4, -44], bh: [-10, -42] }),
  block:  mod('idle',   { sh: [0, -53], hd: [1, -62], fe: [11, -52], fh: [12, -64], be: [8, -50], bh: [14, -60] }),
  cblock: mod('crouch', { fe: [12, -36], fh: [14, -46], be: [9, -34], bh: [15, -44] }),
  win:    mod('idle',   { sh: [1, -55], hd: [2, -64], be: [-3, -66], bh: [-1, -80], fe: [10, -44], fh: [6, -36] }),
});
// Preparación y contacto calculados una sola vez por personaje.
for (const c of CHARACTERS) {
  const a = SIGNATURES[c.id];
  if (!a) continue;
  const w = c.build.w, lean = 6 + a.step * 0.35;
  const x = (12 * w - 4 + a.reach * (0.85 + 0.15 * w)) / w - 4;
  const bend = Math.max(0, a.arc * 0.45);
  POSE['carga_' + c.id] = mod('idle', {
    hip: [-3, -29], sh: [-4, -52 + bend], hd: [-5, -61 + bend],
    fe: [-11, -42 + bend], fh: [1, -48 + a.arc * 0.75],
    be: [8, -42], bh: [12, -54], fk: [12, -15], bk: [-12, -15],
  });
  POSE['firma_' + c.id] = mod('idle', {
    hip: [3, -31], sh: [lean, -51], hd: [lean + 1, -60],
    fe: [(lean + x) / 2, (-51 - a.lift) / 2 + a.arc * 0.48], fh: [x, -a.lift],
    be: [-3, -40], bh: [-10, -45], fk: [15, -16], ff: [16, 0], bf: [-15, 0],
  });
}
const JOINTS = Object.keys(BASE.idle);

function lerpPose(a, b, k) {
  const o = {};
  for (const j of JOINTS) o[j] = [a[j][0] + (b[j][0] - a[j][0]) * k, a[j][1] + (b[j][1] - a[j][1]) * k];
  return o;
}

function getPose(f, clock) {
  const s = f.state;
  if (s === 'attack') {
    const a = ATTACKS[f.attack];
    const air = f.attack === 'jpunch' || f.attack === 'jkick';
    const crouch = f.attack === 'cpunch' || f.attack === 'ckick';
    const rest = POSE[air ? 'jump' : crouch ? 'crouch' : 'idle'];
    const ext = POSE[f.attack];
    if (a.signature) {
      const prep = POSE['carga_' + f.attack.slice(6)];
      const t = f.t / a.startup;
      if (t < 0.55) return lerpPose(rest, prep, t / 0.55);
      if (t < 1) return lerpPose(prep, ext, Math.pow((t - 0.55) / 0.45, 2));
      const k = Math.max(0, (f.t - a.startup - a.active) / a.recovery);
      if (!k) return ext;
      const p = lerpPose(ext, rest, k * (2 - k));
      p.fh[1] += 5 * Math.sin(Math.PI * k);
      return p;
    }
    if (f.attack === 'special') {
      if (f.t < a.startup) return lerpPose(rest, POSE.windup, Math.min(1, f.t / 6));
      return lerpPose(ext, rest, Math.max(0, (f.t - a.startup - 6) / a.recovery));
    }
    if (f.t < a.startup) return lerpPose(rest, ext, f.t / a.startup * 0.6);
    if (f.t < a.startup + a.active) return ext;
    return lerpPose(ext, rest, (f.t - a.startup - a.active) / a.recovery);
  }
  if (s === 'super') {
    const sp = f.superPose || 'idle';
    if (sp === 'punchloop') return Math.floor(f.t / 4) % 2 ? POSE.punch : POSE.special;
    return POSE[sp] || POSE.idle;
  }
  if (s === 'hitstun') return f.air ? POSE.fall : POSE.hit;
  if (s === 'blockstun') return f.holdDown ? POSE.cblock : POSE.block;
  if (s === 'down' || s === 'ko') return f.air ? POSE.fall : POSE.lie;
  if (s === 'getup') return POSE.crouch;
  if (s === 'jump') return POSE.jump;
  if (s === 'win') {
    const p = lerpPose(POSE.idle, POSE.win, Math.min(1, f.t / 10));
    p.bh = [p.bh[0], p.bh[1] + Math.sin(clock * 0.2) * 2];
    return p;
  }
  if (s === 'crouch') return f.holdBack ? POSE.cblock : POSE.crouch;
  // idle / walk
  const p = lerpPose(POSE.idle, POSE.idle, 0);
  const bob = Math.sin(Math.floor(clock / 5) * 0.45 + f.side) * 1.2;
  for (const j of ['sh', 'hd', 'fe', 'fh', 'be', 'bh']) p[j][1] += bob;
  p.hip[1] += bob * 0.5;
  if (s === 'walk') {
    const ph = Math.floor(f.t / 3) * 0.72 * Math.sign(f.vx) * f.facing;
    const sw = Math.sin(ph) * 6;
    p.ff[0] += sw; p.fk[0] += sw * 0.5; p.ff[1] -= Math.max(0, Math.cos(ph)) * 3;
    p.bf[0] -= sw; p.bk[0] -= sw * 0.5; p.bf[1] -= Math.max(0, -Math.cos(ph)) * 3;
  }
  return p;
}

// ---------- Dibujo del luchador ----------
// ---------- Caras (fotos recortadas por el contorno de la cabeza) ----------
// <cara>.webp sin fondo · las variantes golpeado (rojo) y K.O. (gris) se tiñen al cargar
const FACES = {};
const FACE_FX = {};      // capas calculadas una vez: silueta, borde, volumen
const FACE_K = 1.42;     // la foto mide fs*FACE_K (la cabeza ocupa ~el 60% de la foto)
const FACE_CHIN = 0.42;  // la barbilla queda a 0.42*fs por debajo del centro de la cabeza

function faceIds() {
  const ids = new Set();
  CHARACTERS.forEach(c => { for (const k of ['face', 'faceWin', 'faceLaugh', 'faceAlt']) if (c[k]) ids.add(c[k]); });
  return [...ids];
}
function faceCanvas(img) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  return c;
}
// variante golpeado / K.O. hecha con el propio recorte
function faceVariant(img, kind) {
  const c = faceCanvas(img), g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  if (kind === 'ko') {
    g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(120,150,110,0.22)'; g.fillRect(0, 0, c.width, c.height);
  } else {
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,40,24,0.4)'; g.fillRect(0, 0, c.width, c.height);
  }
  g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0);
  return c;
}
function preloadFaces() {
  return Promise.all(faceIds().map(id => new Promise(res => {
    const img = new Image();
    img.onload = () => { FACES[id] = img; res(); };
    img.onerror = () => res();
    img.src = `img/caras/${id}.webp?v=${GAME.version}`;
  }))).then(() => {
    CHARACTERS.forEach(c => {
      const img = FACES[c.face];
      if (img) { FACES[c.face + '_hit'] = faceVariant(img, 'hit'); FACES[c.face + '_ko'] = faceVariant(img, 'ko'); }
    });
  });
}
// capas: 'tint' (silueta de un color), 'line' (borde oscuro de recortable), 'shade' (volumen según el lado de la luz)
function faceLayer(id, kind, arg) {
  const key = id + '|' + kind + '|' + arg;
  if (FACE_FX[key]) return FACE_FX[key];
  const img = FACES[id];
  const c = faceCanvas(img), g = c.getContext('2d'), W = c.width;
  if (kind === 'line') {
    const r = W * 0.0125;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.drawImage(img, Math.cos(a) * r, Math.sin(a) * r); }
    g.globalCompositeOperation = 'source-in'; g.fillStyle = arg; g.fillRect(0, 0, W, W);
  } else if (kind === 'tint') {
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = arg; g.fillRect(0, 0, W, W);
  } else {
    const rig = rigFor(id);
    const cx = (rig.eyes[0][0] + rig.eyes[1][0]) / 2, cy = (rig.top + rig.chin[1]) / 2;
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-in';
    const hg = g.createRadialGradient((cx - 0.1 * arg) * W, (cy - 0.14) * W, W * 0.05, cx * W, cy * W, W * 0.4);
    hg.addColorStop(0, 'rgba(255,240,225,0.16)'); hg.addColorStop(0.5, 'rgba(0,0,0,0)'); hg.addColorStop(1, 'rgba(10,4,0,0.5)');
    g.fillStyle = hg; g.fillRect(0, 0, W, W);
  }
  return (FACE_FX[key] = c);
}
// caja de la foto para dibujar solo la cara (menús, presentación del súper)
function drawFaceIcon(ctx, id, cx, cy, size) {
  const img = FACES[id];
  if (!img) return false;
  const rig = rigFor(id), W = img.width;
  const h = (rig.chin[1] - rig.top) * 1.12;
  const u = ((rig.eyes[0][0] + rig.eyes[1][0]) / 2 + rig.chin[0]) / 2, v = (rig.top + rig.chin[1]) / 2;
  ctx.drawImage(img, (u - h / 2) * W, (v - h / 2) * W, h * W, h * W, cx - size / 2, cy - size / 2, size, size);
  return true;
}

function fighterColors(f) {
  const d = f.def;
  if (f.powered && d.alter && d.alter.colors) return Object.assign({}, d.colors, d.alter.colors);
  return d.colors;
}

// ---------- Gestos (estilo recortable: la foto cambia y la mandíbula se mueve) ----------
const TALK_SEQ = [0, 0.85, 0.35, 1, 0.15, 0.7, 0.5, 0, 0.9, 0.3];
function talkOpen(f, clock) { return TALK_SEQ[(Math.floor(clock / 4) + (f.side || 0) * 3) % TALK_SEQ.length]; }
function isTalking(f, clock) { return f.talk > 0 || (f.talkFrame !== undefined && clock - f.talkFrame <= 2); }
function hasFace(id) { return id && FACES[id] ? id : null; }

// Qué foto y qué gesto poner según lo que esté haciendo
function faceExpression(f, clock, portrait) {
  const d = f.def, s = f.state;
  const seed = (d.id || '').length * 37 + (f.side || 0) * 101;
  const laugh = hasFace(d.faceLaugh), alt = hasFace(d.faceAlt);
  const e = { img: d.face, rot: 0, sx: 1, sy: 1, dx: 0, dy: 0, brows: null, xeyes: false, dizzy: false, open: 0, blink: 0, wide: 0 };
  if ((clock + seed * 13) % 210 < 5) e.blink = 1;
  // hablar: la mandíbula sube y baja y en los golpes de voz salta a la foto con la boca abierta
  const talk = () => {
    const o = talkOpen(f, clock);
    if (laugh && o >= 0.85) { e.img = laugh; e.open = 0; }
    else e.open = Math.max(e.open * 0.3, o);
    e.rot += (o - 0.45) * 0.06; e.dy -= o * 0.8;
  };
  if (portrait) {
    if (isTalking(f, clock)) talk();
    return facePop(f, e, clock, '_pFace');
  }
  if (s === 'ko' || (s === 'down' && f.lying)) {
    e.img = d.face + '_ko'; e.xeyes = s === 'ko'; e.dizzy = s === 'down'; e.open = 0.55; e.blink = 0;
  } else if (s === 'down' || s === 'hitstun' || f.flash > 0) {
    e.img = d.face + '_hit'; e.rot = -0.28; e.sx = 1.06; e.sy = 0.9; e.dx = -2; e.brows = 'pain'; e.open = 0.8; e.wide = 1; e.blink = 0;
  } else if (s === 'blockstun') {
    // se aparta: otro ángulo si hay foto, si no, ojos cerrados
    if (alt) { e.img = alt; e.rot = -0.08; } else { e.rot = -0.12; e.blink = 1; }
    e.brows = 'pain'; e.dx = -1.5; e.open = 0.15;
  } else if (s === 'attack' || s === 'super') {
    const a = ATTACKS[f.attack];
    const active = s === 'super' || (a && f.t >= a.startup && f.t < a.startup + a.active + 4);
    if (active) {
      // grito: la foto con la boca abierta (o la mandíbula del todo abajo)
      if (laugh) { e.img = laugh; e.open = 0; } else e.open = 1;
      e.rot = 0.16; e.sx = e.sy = 1.1; e.dx = 2; e.wide = 0.5; e.blink = 0; e.brows = laugh ? null : 'angry';
    } else { e.brows = 'angry'; e.rot = -0.06; e.open = 0.1; }
  } else if (s === 'win') {
    const w = hasFace(d.faceWin) || laugh || alt;
    const other = laugh && laugh !== w ? laugh : (alt && alt !== w ? alt : null);
    e.img = w && !(other && Math.floor(clock / 50) % 2) ? w : (other || d.face);
    const b = Math.abs(Math.sin(clock * 0.15));
    e.sy = 1 + b * 0.06; e.dy = -b * 2; e.rot = Math.sin(clock * 0.1) * 0.08;
  } else if (s === 'jump') {
    e.rot = f.vy < 0 ? -0.1 : 0.12;
    if (f.vy < 0 && laugh) e.img = laugh; else e.open = f.vy < 0 ? 0.35 : 0;
  } else if (s === 'walk') {
    e.rot = Math.sin(Math.floor(f.t / 3) * 0.72) * 0.06;
    e.dy = -Math.abs(Math.sin(f.t * 0.26)) * 1.2;
  } else if (s === 'transform') {
    e.img = laugh || d.face; e.brows = 'angry'; e.sx = e.sy = 1.08; e.wide = 1; e.blink = 0;
  } else if (s === 'getup') {
    e.img = d.face + '_hit'; e.rot = 0.1; e.open = 0.3;
  } else if (s === 'idle' || s === 'crouch') {
    // respira, y de vez en cuando mira a otro lado o se ríe (más chulo con el súper cargado)
    const t = clock + seed * 7;
    e.rot = Math.sin(t * 0.045) * 0.035; e.dy = Math.sin(t * 0.09) * 0.6;
    const ph = t % 320;
    if (alt && ph > 230 && ph < 275) e.img = alt;
    else if (laugh && (f.powered ? ph % 160 < 40 : ph > 290)) e.img = laugh;
  }
  if (isTalking(f, clock) && s !== 'ko') talk();
  if (f.superPose === 'grito') e.open = 1;
  if (f.superPose === 'abrazo') { e.brows = null; e.open = 0.1; }
  if (f.powered && !e.brows && s !== 'win' && e.img === d.face) e.brows = 'angry';
  if (!FACES[e.img]) e.img = d.face;
  return facePop(f, e, clock, '_face');
}
// al cambiar de foto la cabeza da un pequeño salto (como un recortable que se cambia)
function facePop(f, e, clock, key) {
  if (f[key] !== e.img) { f[key] = e.img; f[key + 'T'] = clock; }
  const k = Math.max(0, 1 - (clock - (f[key + 'T'] || -99)) / 6);
  if (k > 0) { e.sx *= 1 + 0.1 * k; e.sy *= 1 - 0.05 * k; e.dy -= 1.5 * k; }
  return e;
}

// Dibuja la cabeza de foto: centro de la cabeza en (0,0), barbilla en (0, FACE_CHIN*fs)
function drawPhotoHead(ctx, id, fs, e, fallbackSkin) {
  const img = FACES[id];
  if (!img) return false;
  const rig = rigFor(id);
  const S = fs * FACE_K, ox = -rig.chin[0] * S, oy = FACE_CHIN * fs - rig.chin[1] * S;
  const P = (u, v) => [ox + u * S, oy + v * S];
  const [mx, my] = P(rig.mouth[0], rig.mouth[1]);
  const mw = rig.mw * S;
  const ed = Math.hypot(rig.eyes[1][0] - rig.eyes[0][0], rig.eyes[1][1] - rig.eyes[0][1]) * S;
  const gap = rig.noJaw ? 0 : e.open * fs * 0.15;
  const skin = rig.skin || fallbackSkin;
  const base = id.replace(/_(hit|ko)$/, '');
  const a0 = ctx.globalAlpha, fc = e.fc || 1;
  // sombra de recortable de papel
  ctx.globalAlpha = a0 * 0.3; ctx.drawImage(faceLayer(base, 'tint', '#000'), ox + 1.2, oy + 1.6, S, S);
  ctx.globalAlpha = a0;
  // luz de contorno (por detrás: solo asoma por el borde iluminado)
  if (e.lit && typeof LIGHT !== 'undefined' && LIGHT.on) {
    ctx.globalAlpha = a0 * 0.85; ctx.drawImage(faceLayer(base, 'tint', LIGHT.rim), ox + 1.1 * fc, oy - 0.5, S, S);
    if (LIGHT.rim2) { ctx.globalAlpha = a0 * 0.6; ctx.drawImage(faceLayer(base, 'tint', LIGHT.rim2), ox - 1 * fc, oy - 0.3, S, S); }
    ctx.globalAlpha = a0;
  }
  const line = faceLayer(base, 'line', '#160d08');
  ctx.drawImage(line, ox, oy, S, S);
  ctx.drawImage(img, ox, oy, S, S);
  const shadeL = e.lit ? faceLayer(base, 'shade', fc > 0 ? 1 : -1) : null;
  if (shadeL) ctx.drawImage(shadeL, ox, oy, S, S);
  if (gap > 0.4) {
    const rx = Math.max(mw * 0.95, ed * 1.15), cw = Math.min(mw * 0.82, ed * 0.8);
    // mejillas estiradas (color de piel) y hueco de la boca
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(mx, my + gap * 0.5, cw, gap * 0.5 + 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a0808';
    ctx.beginPath(); ctx.ellipse(mx, my + gap * 0.5, mw * 0.5, gap * 0.5 + 0.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b8323c';
    ctx.beginPath(); ctx.ellipse(mx, my + gap * 0.85, mw * 0.3, gap * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2ede4';
    ctx.fillRect(mx - mw * 0.36, my - 0.2, mw * 0.72, Math.min(1.8, gap * 0.3));
    // la mandíbula baja (trozo recortado de la propia foto, con su borde)
    ctx.save();
    ctx.beginPath(); ctx.ellipse(mx, my + gap, rx, S * 0.6, 0, 0, Math.PI); ctx.closePath(); ctx.clip();
    ctx.drawImage(line, ox, oy + gap, S, S);
    ctx.drawImage(img, ox, oy + gap, S, S);
    if (shadeL) ctx.drawImage(shadeL, ox, oy + gap, S, S);
    ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(mx - cw * 0.8, my + gap); ctx.lineTo(mx + cw * 0.8, my + gap); ctx.stroke();
  }
  if (!rig.shades) {
    // ojos muy abiertos (susto, golpe)
    if (e.wide > 0) for (const ev of rig.eyes) {
      const [ex, ey] = P(ev[0], ev[1]);
      const r = ed * 0.3, k = 1 + 0.38 * e.wide;
      const sw = (r * 2 / S) * img.width;
      ctx.save();
      ctx.beginPath(); ctx.ellipse(ex, ey, r * k, r * k * 0.82, 0, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(img, ev[0] * img.width - sw / 2, ev[1] * img.height - sw / 2, sw, sw, ex - r * k, ey - r * k, r * 2 * k, r * 2 * k);
      ctx.restore();
    }
    // parpadeo
    if (e.blink > 0.5) {
      for (const ev of rig.eyes) {
        const [ex, ey] = P(ev[0], ev[1]);
        const rx = ed * 0.29, ry = ed * 0.18;
        ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(ex - rx * 0.9, ey); ctx.quadraticCurveTo(ex, ey + ry * 0.8, ex + rx * 0.9, ey); ctx.stroke();
      }
    }
  }
  // destello blanco al recibir / color del aura con el súper
  if (e.tint) { ctx.globalAlpha = a0 * e.tintA; ctx.drawImage(faceLayer(base, 'tint', e.tint), ox, oy, S, S); ctx.globalAlpha = a0; }
  return true;
}
// puntos de la cara en coordenadas de la cabeza (para cejas, gafas, ojos que brillan)
function facePoints(id, fs) {
  const rig = rigFor(id);
  const S = fs * FACE_K, ox = -rig.chin[0] * S, oy = FACE_CHIN * fs - rig.chin[1] * S;
  return { eyes: rig.eyes.map(ev => [ox + ev[0] * S, oy + ev[1] * S]), ed: Math.hypot(rig.eyes[1][0] - rig.eyes[0][0], rig.eyes[1][1] - rig.eyes[0][1]) * S };
}

// Aura de modo súper (detrás del cuerpo)
function drawAura(ctx, f, clock, col) {
  const h = 92 * f.def.build.h;
  ctx.save();
  for (let layer = 0; layer < 2; layer++) {
    ctx.globalAlpha = layer ? 0.55 : 0.28;
    ctx.fillStyle = layer ? '#ffffff' : col;
    const sc = layer ? 0.62 : 1;
    ctx.beginPath();
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI + (i / n) * Math.PI;
      const flick = 1 + 0.18 * Math.sin(clock * 0.5 + i * 2.1) + (i % 2 ? 0.22 : 0);
      ctx.lineTo(Math.cos(a) * 28 * sc * flick, -h * 0.45 + Math.sin(a) * h * 0.62 * sc * flick);
    }
    ctx.lineTo(26 * sc, 2); ctx.lineTo(-26 * sc, 2);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

const HEAD_SIZE = 44;

function drawFighter(ctx, f, clock, opts = {}) {
  const def = f.def;
  const style = def.style || 'suit';
  const flash = f.flash > 0 && !opts.portrait;
  const C = flash
    ? { skin: '#fff', jacket: '#fff', shirt: '#fff', tie: '#fff', pants: '#fff', shoes: '#fff', stripe: '#fff' }
    : (opts.colors || fighterColors(f));
  const p = opts.pose || getPose(f, clock);
  const sx = def.build.w, sy = def.build.h;
  const P = j => [p[j][0] * sx, p[j][1] * sy];
  const powered = f.powered && !opts.portrait;

  ctx.save();
  ctx.translate(Math.round(f.x * 2) / 2, Math.round(f.y * 2) / 2);
  ctx.scale(f.facing, 1);
  // aplastar y estirar
  if (!opts.portrait) {
    const atk = f.state === 'attack' && ATTACKS[f.attack];
    const activeAtk = atk && f.t >= atk.startup && f.t < atk.startup + atk.active + 2;
    if (f.squash > 0) { const k = f.squash / 7; ctx.scale(1 + 0.14 * k, 1 - 0.14 * k); }
    else if (activeAtk && !atk.signature) ctx.scale(1.07, 0.97);
    else if (atk && f.t < atk.startup) ctx.scale(0.96, 1.03);
    else if (f.state === 'jump' && f.vy < -2.5) ctx.scale(0.93, 1.07);
    else if (f.state === 'hitstun' && f.t < 4) ctx.scale(0.92, 1.04);
  }
  if (opts.alpha) ctx.globalAlpha = opts.alpha;
  if (f.invuln > 0 && f.state === 'idle' && Math.floor(clock / 3) % 2) ctx.globalAlpha = 0.5;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  const lying = (f.state === 'down' || f.state === 'ko') && !f.air;
  if (powered && !lying && !opts.ghost && !opts.reflect) drawAura(ctx, f, clock, def.aura);

  // --- utilidades de "papel recortado": relleno plano + borde oscuro ---
  const OUT = c => (flash ? '#cfcfcf' : shade(c, -0.55));
  const back = c => (flash ? c : shade(c, -0.22));
  const path = pts => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); };
  const shaded = !flash && !opts.ghost && !opts.reflect && !opts.portrait;
  const fc = f.facing;
  const seg = (pts, col, w, outline = true) => {
    if (outline) { ctx.strokeStyle = OUT(col); ctx.lineWidth = w + 1.5; path(pts); ctx.stroke(); }
    ctx.strokeStyle = col; ctx.lineWidth = w; path(pts); ctx.stroke();
    if (shaded && outline && w >= 5) {
      // luz desde arriba-izquierda: brillo en un lado y sombra en el otro
      ctx.save();
      ctx.translate(w * 0.17 * fc, w * 0.12); ctx.strokeStyle = shade(col, -0.2); ctx.lineWidth = w * 0.26; ctx.globalAlpha = 0.7; path(pts); ctx.stroke();
      ctx.restore(); ctx.save();
      ctx.translate(-w * 0.2 * fc, -w * 0.16); ctx.strokeStyle = shade(col, 0.2); ctx.lineWidth = w * 0.2; ctx.globalAlpha = 0.55; path(pts); ctx.stroke();
      ctx.restore();
    }
  };
  const disc = (pt, r, col, outline = true) => {
    if (outline) { ctx.fillStyle = OUT(col); ctx.beginPath(); ctx.arc(pt[0], pt[1], r + 0.75, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(pt[0], pt[1], r, 0, Math.PI * 2); ctx.fill();
  };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const lw = sx;
  const stripe = C.stripe || '#ffffff';
  const shortSleeve = style === 'tshirt' || style === 'stripes';

  const detail = !flash && !opts.ghost && !opts.reflect && (opts.portrait || FX.q > 0);
  // manopla con pulgar
  const mitten = (h, e, col) => {
    const ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
    const th = [h[0] + Math.cos(ang - 1.4) * 3.6 * lw, h[1] + Math.sin(ang - 1.4) * 3.6 * lw];
    disc(th, 1.7 * lw, col);
    disc(h, 4 * lw, col);
    if (detail) {
      ctx.strokeStyle = shade(col, -0.42); ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(...h, 3.45 * lw, 0.25, 2.4); ctx.stroke();
      disc([h[0] - fc, h[1] - 2], 1.05, shade(col, 0.55), false);
    }
  };
  const arm = (s, e, h, isBack) => {
    const col = isBack ? back(C.jacket) : C.jacket;
    const skin = isBack ? back(C.skin) : C.skin;
    if (shortSleeve) {
      seg([lerp(s, e, 0.6), e, h], skin, 5 * lw);
      seg([s, lerp(s, e, 0.7)], col, 7 * lw);
    } else {
      seg([s, e, h], col, 7.4 * lw);
      if (style === 'chandal' && !flash) seg([s, e, lerp(e, h, 0.8)], isBack ? back(stripe) : stripe, 1.1 * lw, false);
      if (style === 'suit' && !def.noJacket && !flash) seg([lerp(h, e, 0.3), lerp(h, e, 0.16)], isBack ? back(C.shirt) : C.shirt, 6.4 * lw, false);
    }
    if (detail) {
      const crease = lerp(e, h, 0.28);
      seg([e, [crease[0], crease[1] + 1]], '#170e263d', 1.6, false);
      if (!isBack) seg([lerp(s, e, 0.16), lerp(s, e, 0.5)], '#ffffff33', 1, false);
    }
    mitten(h, e, skin);
  };
  const leg = (k, ft, isBack) => {
    const col = isBack ? back(C.pants) : C.pants;
    const ankle = lerp(ft, k, Math.min(0.5, 4.5 / (Math.hypot(ft[0] - k[0], ft[1] - k[1]) || 1)));
    seg([P('hip'), k, ankle], col, 9.2 * lw);
    if (style === 'chandal' && !flash) seg([P('hip'), k, lerp(k, ft, 0.85)], isBack ? back(stripe) : stripe, 1.1 * lw, false);
    if (detail) {
      seg([lerp(P('hip'), k, 0.68), k, lerp(k, ft, 0.15)], shade(col, 0.19), 1.4, false);
      seg([lerp(k, ft, 0.73), lerp(k, ft, 0.86)], shade(col, -0.46), 8.5 * lw, false);
    }
    // zapato ovalado
    const sc = isBack ? back(C.shoes) : C.shoes;
    const cx = ft[0] + 2.6 * sx, cy = ft[1] - 2.2;
    ctx.fillStyle = OUT(sc); ctx.beginPath(); ctx.ellipse(cx, cy, 6.4 * sx, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sc; ctx.beginPath(); ctx.ellipse(cx, cy, 5.6 * sx, 2.9, 0, 0, Math.PI * 2); ctx.fill();
    if (detail) {
      seg([[cx - 5, cy + 2], [cx + 5, cy + 2]], style === 'suit' ? '#805b49' : '#ebe6d9', 1.4, false);
      seg([[cx + 1, cy - 1.7], [cx + 4, cy - 1.1]], '#ffffff77', 1, false);
    }
  };

  const hip = P('hip'), sh = P('sh'), hd = P('hd');
  const fs = HEAD_SIZE, fcx = hd[0] + 1, fcy = hd[1] - (lying ? 11 : 7);

  // eje del torso (sirve también tumbado)
  let ux = sh[0] - hip[0], uy = sh[1] - hip[1];
  const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
  const nx = -uy, ny = ux;   // perpendicular (hacia delante si está de pie)
  const w1 = 11 * sx, w2 = 13 * sx;
  const torsoPath = () => {
    ctx.beginPath();
    ctx.moveTo(sh[0] - nx * w1, sh[1] - ny * w1);
    ctx.quadraticCurveTo(sh[0] + ux * 7, sh[1] + uy * 7, sh[0] + nx * w1, sh[1] + ny * w1);
    ctx.lineTo(hip[0] + nx * w2, hip[1] + ny * w2 - uy * 0 + 0);
    ctx.quadraticCurveTo(hip[0] - ux * 6, hip[1] - uy * 6, hip[0] - nx * w2, hip[1] - ny * w2);
    ctx.closePath();
  };
  const at = (k, off = 0) => [hip[0] + (sh[0] - hip[0]) * k + nx * off, hip[1] + (sh[1] - hip[1]) * k + ny * off];

  arm(sh, P('be'), P('bh'), true);
  leg(P('bk'), P('bf'), true);
  // capucha (detrás de la cabeza)
  if (style === 'hoodie' && !lying) {
    ctx.fillStyle = OUT(C.jacket); ctx.beginPath(); ctx.ellipse(fcx - 8, fcy + 7, 14, 15, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = back(C.jacket); ctx.beginPath(); ctx.ellipse(fcx - 8, fcy + 7, 13, 14, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  leg(P('fk'), P('ff'), false);

  // torso de papel
  torsoPath(); ctx.fillStyle = OUT(C.jacket); ctx.lineWidth = 1.6; ctx.strokeStyle = OUT(C.jacket); ctx.stroke();
  if (shaded) {
    const gA = [hip[0] - nx * w2 * fc, hip[1] - ny * w2 * fc], gB = [hip[0] + nx * w2 * fc, hip[1] + ny * w2 * fc];
    const tg = ctx.createLinearGradient(gA[0], gA[1], gB[0], gB[1]);
    tg.addColorStop(0, shade(C.jacket, 0.16)); tg.addColorStop(0.5, C.jacket); tg.addColorStop(1, shade(C.jacket, -0.34));
    ctx.fillStyle = tg;
  } else ctx.fillStyle = C.jacket;
  ctx.fill();
  if (!flash && !opts.ghost) {
    ctx.save(); torsoPath(); ctx.clip();
    if (style === 'suit') {
      if (!def.noJacket) {
        // camisa en V y solapas
        ctx.fillStyle = C.shirt;
        ctx.beginPath(); ctx.moveTo(...at(1.12, -4.5)); ctx.lineTo(...at(1.12, 4.5)); ctx.lineTo(...at(0.42, 0)); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = shade(C.jacket, -0.35); ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(...at(1.05, -6)); ctx.lineTo(...at(0.42, 0)); ctx.lineTo(...at(1.05, 6)); ctx.stroke();
        ctx.fillStyle = shade(C.jacket, -0.4);
        for (const k of [0.32, 0.18]) { const b = at(k, 0.6); ctx.beginPath(); ctx.arc(b[0], b[1], 0.9, 0, Math.PI * 2); ctx.fill(); }
      }
      if (def.tie === 'long') { seg([at(0.98, 0), at(0.45, 0)], C.tie, 2.4, false); }
      else if (def.tie === 'bow') {
        const b = at(1.0, 0); ctx.fillStyle = C.tie;
        ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - 4, b[1] - 2.2); ctx.lineTo(b[0] - 4, b[1] + 2.2); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + 4, b[1] - 2.2); ctx.lineTo(b[0] + 4, b[1] + 2.2); ctx.closePath(); ctx.fill();
      }
    } else if (style === 'stripes') {
      for (let off = -12; off <= 12; off += 4.5) seg([at(-0.2, off), at(1.3, off)], stripe, 2, false);
    } else if (style === 'chandal') {
      seg([at(1.1, 1), at(0.0, 1)], shade(C.jacket, -0.4), 0.9, false);
      seg([at(1.1, -w1 + 1.5), at(-0.1, -w2 + 1.5)], stripe, 1.4, false);
      seg([at(1.1, w1 - 1.5), at(-0.1, w2 - 1.5)], stripe, 1.4, false);
      seg([at(1.02, -4), at(1.02, 4)], stripe, 2, false);
    } else if (style === 'hoodie') {
      ctx.fillStyle = shade(C.jacket, -0.18);
      const a = at(0.32, -6), b = at(0.32, 6), c2 = at(0.08, 7), d2 = at(0.08, -7);
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c2); ctx.lineTo(...d2); ctx.closePath(); ctx.fill();
      seg([at(0.98, -2.5), at(0.74, -2.5)], stripe, 0.8, false); seg([at(0.98, 2.5), at(0.76, 2.5)], stripe, 0.8, false);
    } else if (style === 'tshirt') {
      const n = at(1.02, 0); ctx.fillStyle = C.skin; ctx.beginPath(); ctx.arc(n[0], n[1], 3.6, 0, Math.PI); ctx.fill();
    }
    if (detail) {
      // Sombra bajo la barbilla, pliegues de cintura y luz de perfil.
      const cloth = ctx.createLinearGradient(...sh, ...hip);
      cloth.addColorStop(0, '#0b051d99'); cloth.addColorStop(0.42, '#0b051d00');
      cloth.addColorStop(0.8, '#09071b12'); cloth.addColorStop(1, '#09071b69');
      ctx.fillStyle = cloth; ctx.fillRect(-50, -85, 100, 100);
      for (const side of [-1, 1]) {
        seg([at(0.14, 12 * side), at(0.27, 5 * side)], '#08041961', 1.3, false);
        seg([at(0.2, 12 * side), at(0.31, 5 * side)], '#ffffff33', 0.65, false);
      }
      seg([at(1, -10 * fc), at(0.78, -11 * fc), at(0.18, -12 * fc)], LIGHT.rim + 'ab', 1.5, false);
      if (style === 'suit' && !def.noJacket) {
        for (const side of [-1, 1]) {
          path([at(1.05, side * 4), at(0.93, side * 8), at(0.81, side * 5), at(0.75, side * 7), at(0.36, 0)]);
          ctx.closePath(); ctx.fillStyle = shade(C.jacket, side === -fc ? 0.27 : 0.12); ctx.fill();
          ctx.strokeStyle = '#0a061b70'; ctx.lineWidth = 0.6; ctx.stroke();
        }
        seg([at(0.55, -9), at(0.57, -5)], '#fff7df', 1.2, false);
        disc(at(0.28, 0), 0.86, '#e2bb79', false);
      }
    }
    // sombra lateral de papel
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.moveTo(...at(1.1, -w1)); ctx.lineTo(...at(1.1, -w1 + 3)); ctx.lineTo(...at(-0.1, -w2 + 3)); ctx.lineTo(...at(-0.1, -w2)); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // pelo de súper / cuernos (detrás de la cara)
  const hk = fs / 30;
  if (powered && !lying) {
    ctx.fillStyle = flash ? '#fff' : '#ffe14a';
    ctx.strokeStyle = '#c99a00'; ctx.lineWidth = 1;
    ctx.beginPath();
    const spikes = 7;
    for (let i = 0; i <= spikes; i++) {
      const a = Math.PI * (1.05 + 0.9 * i / spikes);
      const rr = (i % 2 ? 14 : 22 + Math.sin(clock * 0.4 + i) * 1.5) * hk;
      ctx.lineTo(fcx + Math.cos(a) * rr - 2, fcy - 2 + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (def.alter && def.alter.horns && powered) {
    ctx.fillStyle = '#c80000';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fcx + s * 6 * hk, fcy - 11 * hk); ctx.lineTo(fcx + s * 12 * hk, fcy - 23 * hk); ctx.lineTo(fcx + s * 10 * hk, fcy - 9 * hk); ctx.fill(); }
  }

  // brazo delantero: detrás de la cabeza en guardia, delante al pegar o bloquear
  const armOver = (f.superPose !== 'grito' && ['attack', 'super', 'win', 'blockstun'].includes(f.state)) || (f.state === 'crouch' && f.holdBack);
  if (!armOver) arm(sh, P('fe'), P('fh'), false);

  // cabeza grande de foto con cuello corto (estilo recortable)
  const ex = faceExpression(f, clock, opts.portrait);
  const rig = rigFor(ex.img);
  ex.fc = f.facing; ex.lit = shaded;
  ex.tint = flash ? '#ffffff' : (powered ? def.aura : null); ex.tintA = flash ? 0.55 : 0.14;
  if (!lying && !opts.ghost && FACES[ex.img]) {
    // cuello: une la cabeza al cuerpo, con la sombra de la barbilla encima
    const nTop = [fcx + ex.dx * 0.5, fcy + ex.dy * 0.5 + fs * 0.2], nBot = [sh[0] + 0.5, sh[1] + 2.5];
    const neckCol = flash ? '#ffffff' : shade(rig.skin || C.skin, -0.14);
    seg([nTop, nBot], neckCol, fs * 0.25);
    if (!flash) {
      ctx.fillStyle = 'rgba(20,8,0,0.32)';
      ctx.beginPath(); ctx.ellipse(fcx + ex.dx, fcy + ex.dy + fs * 0.45, fs * 0.15, fs * 0.075, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.save();
  ctx.translate(fcx + ex.dx, fcy + ex.dy);
  if (lying) { ctx.translate(0, 8); ctx.rotate(-Math.PI / 2); ctx.translate(0, -8); }
  ctx.rotate(ex.rot);
  ctx.scale(ex.sx, ex.sy);
  if (opts.ghost) { ctx.fillStyle = C.skin; ctx.beginPath(); ctx.ellipse(0, -fs * 0.04, fs * 0.38, fs * 0.47, 0, 0, Math.PI * 2); ctx.fill(); }
  else if (!drawPhotoHead(ctx, ex.img, fs, ex, def.colors.skin)) disc([0, 0], fs * 0.42, C.skin);
  if (!opts.ghost) {
    const fp = facePoints(ex.img, fs), eyes = fp.eyes, eu = fp.ed / 0.28;
    const mid = (eyes[0][0] + eyes[1][0]) / 2;
    if (def.alter && def.alter.shades && powered) {
      ctx.fillStyle = '#050505';
      for (const [x, y] of eyes) { ctx.beginPath(); ctx.ellipse(x, y, eu * 0.11, eu * 0.075, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillRect(eyes[0][0], eyes[0][1] - 1, eyes[1][0] - eyes[0][0], 1.6);
      ctx.fillStyle = '#ffffff99'; ctx.fillRect(eyes[0][0] - eu * 0.06, eyes[0][1] - eu * 0.03, 3, 1.2);
    }
    // cejas de cómic
    if (ex.brows && !flash) {
      ctx.strokeStyle = '#1a0e08'; ctx.lineWidth = eu * 0.06; ctx.lineCap = 'round';
      ctx.beginPath();
      for (const [x, y] of eyes) {
        const out = x < mid ? -1 : 1;
        const ox = x + out * eu * 0.09, ix = x - out * eu * 0.05;
        if (ex.brows === 'angry') { ctx.moveTo(ox, y - eu * 0.14); ctx.lineTo(ix, y - eu * 0.07); }
        else { ctx.moveTo(ox, y - eu * 0.09); ctx.lineTo(ix, y - eu * 0.15); }
      }
      ctx.stroke();
    }
    if (ex.xeyes) {
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1.6;
      const r = eu * 0.07;
      for (const [x, y] of eyes) { ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); }
    }
    if (opts.eyesGlow || f.eyesGlow) {
      // Los rayos nacen en los ojos incluso al girar la cabeza o cambiar de foto.
      if (f.eyesGlow && !opts.reflect) {
        const cos = Math.cos(ex.rot), sin = Math.sin(ex.rot);
        f.beamEyes = eyes.map(([x, y]) => [
          f.x + fc * (fcx + ex.dx + x * ex.sx * cos - y * ex.sy * sin),
          f.y + fcy + ex.dy + x * ex.sx * sin + y * ex.sy * cos,
        ]);
      }
      ctx.fillStyle = '#bff4ff'; ctx.shadowColor = '#3da5ff'; ctx.shadowBlur = 8;
      for (const [x, y] of eyes) ctx.fillRect(x - 2, y - 1.5, 4, 3);
      ctx.shadowBlur = 0;
    }
  }
  ctx.restore();
  if (ex.dizzy && typeof drawDizzy === 'function') drawDizzy(ctx, fcx, fcy - fs * 0.55, clock);

  if (armOver) arm(sh, P('fe'), P('fh'), false);
  // estela del golpe (arco de movimiento)
  if (!opts.portrait && !opts.alpha && f.state === 'attack' && ATTACKS[f.attack] && !ATTACKS[f.attack].projectile) {
    const a = ATTACKS[f.attack];
    const k = f.t - a.startup;
    if (k >= -1 && k < a.active + 3) {
      const kick = f.attack.includes('kick');
      const j = kick ? 'ff' : 'fh';
      const air = f.attack[0] === 'j', crouch = f.attack[0] === 'c';
      const rest = a.signature ? POSE['carga_' + f.attack.slice(6)].fh : POSE[air ? 'jump' : crouch ? 'crouch' : 'idle'][j], ext = POSE[f.attack][j];
      const r = [rest[0] * sx, rest[1] * sy], e2 = [ext[0] * sx, ext[1] * sy];
      const ctrl = a.signature ? [e2[0] * 0.65, e2[1] + a.arc] : kick ? [(r[0] + e2[0]) / 2 - 4, Math.min(r[1], e2[1]) + (crouch ? 8 : -10)] : [(r[0] + e2[0]) / 2, (r[1] + e2[1]) / 2 - 2];
      const fade = 1 - Math.max(0, k) / (a.active + 3);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.55 * fade; ctx.strokeStyle = powered ? def.aura : a.signature ? def.special.color : '#ffffff'; ctx.lineWidth = a.signature ? 9 : kick ? 7 : 5;
      ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.quadraticCurveTo(ctrl[0], ctrl[1], e2[0], e2[1]); ctx.stroke();
      ctx.globalAlpha = 0.9 * fade; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = kick ? 2.5 : 1.8;
      ctx.beginPath(); ctx.moveTo((r[0] + e2[0]) / 2, (r[1] + e2[1]) / 2); ctx.quadraticCurveTo(ctrl[0], ctrl[1], e2[0], e2[1]); ctx.stroke();
      if (!kick) for (const dy of [-3, 0, 3]) { ctx.globalAlpha = 0.5 * fade; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(e2[0] - 14, e2[1] + dy); ctx.lineTo(e2[0] - 5, e2[1] + dy); ctx.stroke(); }
      ctx.restore();
    }
  }
  if (opts.extra) opts.extra(ctx, P, p);
  ctx.restore();
}


// El otro gemelo Murguia aparece detrás al transformarse (con la misma ropa)
function twinOf(f) {
  if (!f.powered || !f.def.alter || !f.def.alter.twin) return null;
  const base = CHARACTERS.find(c => c.id === f.def.alter.twin);
  return base ? applyOutfit(base, f.def.outfitIdx || 0) : null;
}

function drawTwin(ctx, f, clock, opts = {}) {
  const tdef = twinOf(f);
  if (!tdef) return;
  // Si no cabe detrás, el segundo gemelo aparece más arriba.
  const x = Math.max(23, Math.min(GAME.W - 23, f.x - f.facing * 45));
  const rise = Math.max(f.state === 'super' ? 26 : 4, 43 - Math.abs(x - f.x));
  const tw = Object.assign({}, f, { def: tdef, x, y: f.y - rise, flash: 0, invuln: 0 });
  drawFighter(ctx, tw, clock, Object.assign({ pose: getPose(f, clock + 7) }, opts));
  if (f.eyesGlow) f.twinEyes = tw.beamEyes;
}


// Retrato para menús (canvas propio)
function drawPortrait(canvas, def, opts = {}) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const fake = { def, x: 0, y: 0, facing: opts.flip ? -1 : 1, state: 'idle', t: 0, side: 0, flash: 0, invuln: 0, vx: 0, powered: !!opts.powered, talk: opts.talk ? 1 : 0 };
  const scale = opts.full ? canvas.height / 112 : canvas.height / 84;
  ctx.save();
  ctx.translate(canvas.width / 2 - (opts.flip ? -2 : 2) * scale, canvas.height + (opts.full ? -3 : 14 * scale));
  ctx.scale(scale, scale);
  drawFighter(ctx, fake, opts.clock || 0, { portrait: !opts.powered, pose: opts.full ? POSE.win : POSE.idle });
  ctx.restore();
}

// ---------- Proyectiles y partículas ----------
function drawProjectile(ctx, pr, clock) {
  const r = 7 + Math.sin(clock * 0.6) * 1;
  ctx.save();
  ctx.globalAlpha = 0.35; ctx.fillStyle = pr.color;
  for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(pr.x - Math.sign(pr.vx) * i * 6, pr.y, r - i * 1.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = pr.color; ctx.beginPath(); ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = pr.core; ctx.beginPath(); ctx.arc(pr.x + Math.sign(pr.vx) * 1.5, pr.y, r * 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, parts) {
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    if (p.star) {
      const s = p.size * (1.4 - p.life / p.max);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, rr = i % 2 ? s * 0.35 : s;
        ctx.lineTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr);
      }
      ctx.fill();
    } else if (p.soft) {
      ctx.globalAlpha *= 0.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.6 - p.life / p.max), 0, Math.PI * 2); ctx.fill();
    } else ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

// ---------- HUD ----------
function outlinedText(ctx, txt, x, y, size, fill, stroke = '#000', align = 'center', lw = 3) {
  ctx.font = `bold ${size}px Impact, 'Arial Black', sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeText(txt, x, y);
  ctx.fillStyle = fill; ctx.fillText(txt, x, y);
}

// ---------- Chispas de golpe ----------
function ghostColors(col) {
  return { skin: col, jacket: col, shirt: col, tie: col, pants: col, shoes: col, stripe: col };
}

function drawSpark(ctx, sp) {
  const k = sp.t / 16;
  ctx.save();
  ctx.translate(sp.x, sp.y);
  const big = sp.type === 'heavy' || sp.type === 'super' || sp.type === 'parry';
  const R = (big ? 26 : 16) * (0.4 + k);
  if (sp.type === 'parry') {
    ctx.globalAlpha = 1 - k;
    ctx.strokeStyle = '#7fdcff'; ctx.lineWidth = 4 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.3, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#c8f0ff';
    for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.fillRect(R * 0.9, -1, R * 0.7, 2); }
  } else if (sp.type === 'block') {
    ctx.globalAlpha = 1 - k;
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = '#9fe8ff'; ctx.lineWidth = 3 * (1 - k) + 1;
    ctx.strokeRect(-R * 0.6, -R * 0.6, R * 1.2, R * 1.2);
    ctx.fillStyle = 'rgba(159,232,255,0.35)'; ctx.fillRect(-R * 0.35, -R * 0.35, R * 0.7, R * 0.7);
  } else {
    const col = sp.type === 'light' ? '#fff6b0' : sp.type === 'super' ? '#ff6af0' : '#ffb020';
    // anillo
    ctx.globalAlpha = Math.max(0, 1 - k * 1.2);
    ctx.strokeStyle = col; ctx.lineWidth = (big ? 4 : 2.5) * (1 - k) + 0.5;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
    // rayos
    ctx.rotate(sp.rot);
    ctx.fillStyle = col;
    const n = big ? 10 : 7;
    for (let i = 0; i < n; i++) {
      ctx.rotate(Math.PI * 2 / n);
      const len = R * (i % 2 ? 0.9 : 1.5), w = big ? 3 : 2;
      ctx.beginPath(); ctx.moveTo(R * 0.25, -w); ctx.lineTo(R * 0.25 + len, 0); ctx.lineTo(R * 0.25, w); ctx.fill();
    }
    // núcleo
    if (sp.t < 5) { ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, (big ? 9 : 6) * (1 - sp.t / 5), 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

// ---------- HUD ----------
function slantPath(ctx, x, y, w, h, slantRight) {
  const s = h * 0.9;
  ctx.beginPath();
  if (slantRight) { ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - s, y + h); ctx.lineTo(x, y + h); }
  else { ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x + s, y + h); }
  ctx.closePath();
}

function drawBar(ctx, f, x, y, w, rightSide, clock) {
  const h = 11;
  // marco metálico
  const mg = ctx.createLinearGradient(0, y - 3, 0, y + h + 3);
  mg.addColorStop(0, '#f4f4fa'); mg.addColorStop(0.45, '#8a8a9a'); mg.addColorStop(0.55, '#5a5a6a'); mg.addColorStop(1, '#d0d0dc');
  ctx.fillStyle = '#000'; slantPath(ctx, x - 4, y - 4, w + 8, h + 8, !rightSide); ctx.fill();
  ctx.fillStyle = mg; slantPath(ctx, x - 3, y - 3, w + 6, h + 6, !rightSide); ctx.fill();
  ctx.save();
  slantPath(ctx, x, y, w, h, !rightSide); ctx.clip();
  ctx.fillStyle = '#1a0204'; ctx.fillRect(x, y, w, h);
  const show = w * f.shownHp / f.maxHp, real = w * f.hp / f.maxHp;
  ctx.fillStyle = '#e8102a';
  if (rightSide) ctx.fillRect(x, y, show, h); else ctx.fillRect(x + w - show, y, show, h);
  const low = f.hp / f.maxHp < 0.3;
  const gr = ctx.createLinearGradient(0, y, 0, y + h);
  if (low && Math.floor(clock / 8) % 2) { gr.addColorStop(0, '#ffb0a0'); gr.addColorStop(1, '#ff3a1a'); }
  else { gr.addColorStop(0, '#fffbd0'); gr.addColorStop(0.35, '#ffe23a'); gr.addColorStop(1, '#e08a00'); }
  ctx.fillStyle = gr;
  if (rightSide) ctx.fillRect(x, y, real, h); else ctx.fillRect(x + w - real, y, real, h);
  // brillo y marcas
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, y + 1, w, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 1; i < 10; i++) ctx.fillRect(x + (w * i) / 10, y, 0.8, h);
  ctx.restore();
}

function displayName(f) {
  return f.powered && f.def.alter ? f.def.alter.name : f.def.name;
}

function drawNamePlate(ctx, f, x, y, rightSide, tag, tagCol) {
  const name = displayName(f);
  ctx.font = "bold 10px Impact, 'Arial Black', sans-serif";
  const w = ctx.measureText(name).width + 18;
  const bx = rightSide ? x - w : x;
  ctx.fillStyle = 'rgba(0,0,0,0.75)'; slantPath(ctx, bx, y - 6, w, 13, !rightSide); ctx.fill();
  outlinedText(ctx, name, rightSide ? x - 6 : x + 6, y + 0.5, 10, f.powered ? '#ffd000' : '#ffffff', '#000', rightSide ? 'right' : 'left', 2.5);
  outlinedText(ctx, tag, rightSide ? bx - 4 : bx + w + 4, y + 0.5, 8, tagCol, '#000', rightSide ? 'right' : 'left', 2);
}

function drawMeter(ctx, f, x, y, rightSide, clock) {
  // medidor de racha: 4 casillas (4 golpes seguidos sin recibir daño)
  const cw = 15, ch = 6, gap = 2, n = GAME.METER_MAX;
  const total = n * (cw + gap);
  const x0 = rightSide ? x - total : x;
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x0 - 2, y - 2, total + 2, ch + 4);
  for (let i = 0; i < n; i++) {
    const idx = rightSide ? n - 1 - i : i;
    const cx = x0 + i * (cw + gap);
    const on = f.powered || f.meter > idx;
    let col = '#20242c';
    if (on) col = f.powered ? `hsl(${(clock * 6 + i * 40) % 360},100%,60%)` : '#2ea8ff';
    ctx.fillStyle = col; slantPath(ctx, cx, y, cw, ch, !rightSide); ctx.fill();
    if (on && !f.powered) { ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(cx + 1, y + 1, cw - 4, 1.5); }
  }
  if (f.powered) {
    const k = f.powerTimer / GAME.POWER_TIME;
    ctx.fillStyle = '#000'; ctx.fillRect(x0, y + ch + 3, total - 2, 3);
    ctx.fillStyle = f.def.aura; ctx.fillRect(rightSide ? x0 + (total - 2) * (1 - k) : x0, y + ch + 3, (total - 2) * k, 3);
    outlinedText(ctx, f.def.superName + '  ★', rightSide ? x0 - 4 : x0 + total + 4, y + 3, f.def.superName.length > 15 ? 7 : 8, Math.floor(clock / 6) % 2 ? '#fff' : '#ffd000', '#a00000', rightSide ? 'right' : 'left', 2.5);
  } else {
    outlinedText(ctx, 'STREAK', rightSide ? x0 - 4 : x0 + total + 4, y + 3, 7, '#9fd8ff', '#000', rightSide ? 'right' : 'left', 2);
  }
}

function drawHUD(ctx, g) {
  const bw = 180, clock = g.clock;
  drawBar(ctx, g.p1, 16, 12, bw, false, clock);
  drawBar(ctx, g.p2, GAME.W - 16 - bw, 12, bw, true, clock);
  drawNamePlate(ctx, g.p1, 16, 33, false, 'YOU', '#3df2ff');
  drawNamePlate(ctx, g.p2, GAME.W - 16, 33, true, 'CPU', '#ff8c3d');
  // victorias de ronda
  for (let i = 0; i < GAME.ROUNDS_TO_WIN; i++) {
    const mark = (cx, won) => {
      ctx.save(); ctx.translate(cx, 33); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#000'; ctx.fillRect(-4.5, -4.5, 9, 9);
      ctx.fillStyle = won ? '#ffd000' : '#2a2a30'; ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
    };
    mark(16 + bw - 6 - i * 12, g.p1.wins > i);
    mark(GAME.W - 16 - bw + 6 + i * 12, g.p2.wins > i);
  }
  drawMeter(ctx, g.p1, 18, 45, false, clock);
  drawMeter(ctx, g.p2, GAME.W - 18, 45, true, clock);
  // reloj
  const secs = Math.max(0, Math.ceil(g.timer / 60));
  const mg = ctx.createLinearGradient(0, 4, 0, 36);
  mg.addColorStop(0, '#f4f4fa'); mg.addColorStop(0.5, '#6a6a7a'); mg.addColorStop(1, '#d0d0dc');
  ctx.fillStyle = '#000'; ctx.fillRect(GAME.W / 2 - 19, 3, 38, 32);
  ctx.fillStyle = mg; ctx.fillRect(GAME.W / 2 - 18, 4, 36, 30);
  ctx.fillStyle = '#0a0a14'; ctx.fillRect(GAME.W / 2 - 15, 7, 30, 24);
  outlinedText(ctx, String(secs).padStart(2, '0'), GAME.W / 2, 20, 22, secs <= 10 && Math.floor(clock / 15) % 2 ? '#ff4040' : '#fff', '#000', 'center', 2);
  // contador de combos
  for (const [f, x, al] of [[g.p2, 22, 'left'], [g.p1, GAME.W - 22, 'right']]) {
    if (f.combo >= 2 && f.comboShow > 0) {
      const pop = f.comboShow > 52 ? 1 + (f.comboShow - 52) * 0.08 : 1;
      ctx.save();
      ctx.globalAlpha = Math.min(1, f.comboShow / 15);
      ctx.translate(x, 92); ctx.scale(pop, pop);
      outlinedText(ctx, String(f.combo), 0, 0, 30, '#ffe23a', '#a00000', al, 4);
      ctx.font = "bold 30px Impact, 'Arial Black', sans-serif";
      const w = ctx.measureText(String(f.combo)).width;
      outlinedText(ctx, 'HITS', al === 'left' ? w + 4 : -w - 4, 6, 11, '#ffffff', '#a00000', al, 3);
      ctx.restore();
    }
  }
}


function drawBanner(ctx, text, k, color1 = '#fff27a', color2 = '#ff7a00', size = 44) {
  // k: 0..1 progreso de aparición
  const s = k < 0.15 ? 2.2 - (k / 0.15) * 1.2 : 1;
  ctx.save();
  ctx.translate(GAME.W / 2, GAME.VH / 2 - 20);
  ctx.scale(s, s);
  ctx.font = `bold ${size}px Impact, 'Arial Black', sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const gr = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
  gr.addColorStop(0, color1); gr.addColorStop(1, color2);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.strokeText(text, 0, 0);
  ctx.strokeStyle = '#7a0000'; ctx.lineWidth = 4; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = gr; ctx.fillText(text, 0, 0);
  ctx.restore();
}
