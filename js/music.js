// ============================================================
//  Música electrónica sintetizada en directo (WebAudio, sin archivos)
//  Techno y tech house: un tema original por pantalla, generado
//  siempre igual a partir de su semilla, con mezcla por grupos
//  (compresión de bombo, ecualización, reverb y eco en estéreo)
//  y trucos de DJ: filtro de entrada, subida con ruido y redoble,
//  corte antes del drop, filtro en la pausa y cambio de tema con eco.
// ============================================================
'use strict';

// géneros: cómo suena cada uno
const MUSIC_GENRES = {
  // tech house con mucho groove (bajo sincopado, shaker, congas, voces cortadas)
  techhouse:  { swing: 0.58, kick: 'punch',  bass: 'groove',  lead: 'chop',     perc: ['shaker', 'conga', 'rim'],            openHat: true,  clap: 'clap',  prog: 'vamp2' },
  // minimal: graves cortos, clics y pitidos
  minimal:    { swing: 0.56, kick: 'deep',   bass: 'sub',     lead: 'bleep',    perc: ['rim', 'click', 'shaker'],            openHat: false, clap: 'rim',   prog: 'vamp1' },
  // techno de pista: bombo con retumbe, ride, riff hipnótico
  peak:       { swing: 0.5,  kick: 'rumble', bass: 'roll',    lead: 'riff',     perc: ['ride', 'shaker'],                    openHat: true,  clap: 'clap',  prog: 'vamp1' },
  // acid: línea de bajo con filtro resonante que chilla
  acid:       { swing: 0.52, kick: 'punch',  bass: 'acid',    lead: null,       perc: ['shaker', 'ride'],                    openHat: true,  clap: 'clap',  prog: 'vamp1' },
  // techno melódico: arpegios, pads y bajo rodante
  melodic:    { swing: 0.5,  kick: 'punch',  bass: 'roll',    lead: 'arp',      perc: ['shaker'],                            openHat: true,  clap: 'snare', prog: 'four' },
  // hard groove: percusión tribal, toms, cencerro y acorde en bucle
  hardgroove: { swing: 0.54, kick: 'punch',  bass: 'offbeat', lead: 'stab',     perc: ['conga', 'tom', 'cowbell', 'shaker'], openHat: true,  clap: 'clap',  prog: 'vamp1' },
  // dub techno: acordes con mucho eco y grave profundo
  dub:        { swing: 0.53, kick: 'deep',   bass: 'sub',     lead: 'dubchord', perc: ['shaker', 'rim'],                     openHat: false, clap: 'rim',   prog: 'vamp2' },
};

// un tema por pantalla: género, tempo, tónica (MIDI), escala y semilla
// Cuatro frases originales. Cada paso marca un grado de la escala del mundo.
const FIGHT_RIFFS = [
  [0,null,0,2,4,null,7,null,6,null,4,2,0,null,-1,null],
  [0,null,4,null,7,6,null,4,2,null,4,null,6,null,2,4],
  [7,null,4,2,0,null,0,null,3,4,null,2,4,null,6,null],
  [0,0,null,4,null,5,4,null,2,null,-1,0,null,4,null,2],
];
const MUSIC_STAGE = {
  calle:       { g: 'techhouse',  bpm: 126, root: 41, scale: 'minor',    seed: 101 },
  terraza:     { g: 'techhouse',  bpm: 124, root: 45, scale: 'dorian',   seed: 102 },
  parque:      { g: 'minimal',    bpm: 125, root: 43, scale: 'minor',    seed: 103 },
  piramides:   { g: 'acid',       bpm: 132, root: 40, scale: 'phrygian', seed: 104 },
  papa:        { g: 'hardgroove', bpm: 140, root: 38, scale: 'minor',    seed: 105 },
  maristas:    { g: 'peak',       bpm: 134, root: 42, scale: 'minor',    seed: 106 },
  sanjuan:     { g: 'melodic',    bpm: 123, root: 44, scale: 'minor',    seed: 107 },
  snack:       { g: 'techhouse',  bpm: 127, root: 39, scale: 'minor',    seed: 108 },
  discoteca:   { g: 'peak',       bpm: 136, root: 41, scale: 'minor',    seed: 109 },
  ciutadella:  { g: 'dub',        bpm: 122, root: 43, scale: 'minor',    seed: 110 },
  topxic:      { g: 'acid',       bpm: 135, root: 38, scale: 'minor',    seed: 111 },
  bolsa:       { g: 'minimal',    bpm: 127, root: 40, scale: 'phrygian', seed: 112 },
  sagrada:     { g: 'melodic',    bpm: 124, root: 42, scale: 'minor',    seed: 113 },
  cine:        { g: 'dub',        bpm: 120, root: 45, scale: 'dorian',   seed: 114 },
  espanyol:    { g: 'hardgroove', bpm: 142, root: 40, scale: 'minor',    seed: 115 },
  barceloneta: { g: 'techhouse',  bpm: 125, root: 46, scale: 'dorian',   seed: 116 },
  montjuic:    { g: 'melodic',    bpm: 125, root: 41, scale: 'minor',    seed: 117 },
  ramblas:     { g: 'techhouse',  bpm: 128, root: 43, scale: 'minor',    seed: 118 },
  gotic:       { g: 'peak',       bpm: 133, root: 40, scale: 'phrygian', seed: 119 },
  gracia:      { g: 'minimal',    bpm: 124, root: 44, scale: 'dorian',   seed: 120 },
  wallen:      { g: 'peak',       bpm: 132, root: 41, scale: 'minor',    seed: 201 },
  dam:         { g: 'techhouse',  bpm: 126, root: 43, scale: 'dorian',   seed: 202 },
  joods:       { g: 'dub',        bpm: 118, root: 40, scale: 'phrygian', seed: 203 },
  tulpen:      { g: 'melodic',    bpm: 124, root: 45, scale: 'dorian',   seed: 204 },
  creche:      { g: 'minimal',    bpm: 125, root: 44, scale: 'minor',    seed: 205 },
  ghetto:      { g: 'hardgroove', bpm: 138, root: 38, scale: 'minor',    seed: 206 },
  super:       { g: 'acid',       bpm: 130, root: 42, scale: 'minor',    seed: 207 },
  _menu:       { g: 'techhouse',  bpm: 120, root: 45, scale: 'dorian',   seed: 7, chill: true },
};
const MUSIC_SCALES = { minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10] };
const MUSIC_PROGS = { vamp1: [[0, 0, 0, 0], [0, 0, 0, 5]], vamp2: [[0, 0, 3, 3], [0, 0, 5, 5], [0, 0, 6, 6]], four: [[0, 5, 2, 6], [0, 3, 5, 4], [5, 3, 0, 6]] };
// vocales para las voces cortadas (formantes F1, F2, F3)
const MUSIC_VOWELS = { a: [800, 1150, 2900], e: [420, 1700, 2600], i: [330, 2200, 3000], o: [470, 820, 2800], u: [330, 700, 2500] };
const midiHz = n => 440 * Math.pow(2, (n - 69) / 12);

const Music = {
  on: (() => { try { return localStorage.getItem('mh_music') !== '0'; } catch (e) { return true; } })(),
  vol: 0.53,
  heat: 0,            // 0..1: más capas y filtro abierto en el asalto decisivo, poca vida o súper
  song: null, timer: null, step: 0, nextT: 0, ducked: false, built: false,

  // ---------- mesa de mezclas ----------
  _build() {
    const c = Sfx.ctx;
    if (!c) return false;
    if (this.built) return true;
    const G = v => { const g = c.createGain(); g.gain.value = v; return g; };
    const F = (type, f, q) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q) n.Q.value = q; return n; };
    this.pan = v => { if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = v; return p; } return G(1); };
    // salida: filtro de DJ (paso bajo y paso alto) → compresor → limitador
    this.master = G(0);
    this.djLP = F('lowpass', 20000, 0.9); this.djHP = F('highpass', 20, 0.8);
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.12; comp.knee.value = 6;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -2; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.06; lim.knee.value = 0;
    // ecualización final: menos sub (los móviles no lo reproducen y solo ensucia) y más brillo y presencia
    const eqLo = F('lowshelf', 95), eqMid = F('peaking', 2800, 0.8), eqHi = F('highshelf', 6000);
    eqLo.gain.value = -4; eqMid.gain.value = 1.5; eqHi.gain.value = 4;
    this.master.connect(this.djLP); this.djLP.connect(this.djHP); this.djHP.connect(eqLo); eqLo.connect(eqMid); eqMid.connect(eqHi);
    eqHi.connect(comp); comp.connect(lim); lim.connect(c.destination);
    // grupos
    this.kickBus = G(0.72); this.kickBus.connect(this.master);
    this.drumBus = G(1.15); const dhp = F('highpass', 250); this.drumBus.connect(dhp); dhp.connect(this.master);
    this.bassBus = G(0.7); const bhp = F('highpass', 32), blp = F('lowpass', 3200); this.bassBus.connect(bhp); bhp.connect(blp);
    this.bassDuck = G(1); blp.connect(this.bassDuck); this.bassDuck.connect(this.master);
    this.synBus = G(1.1); const shp = F('highpass', 180); this.synBus.connect(shp);
    this.synDuck = G(1); shp.connect(this.synDuck); this.synDuck.connect(this.master);
    // reverb (respuesta generada: ruido estéreo que se apaga)
    const len = Math.floor(c.sampleRate * 1.8), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch); let lp = 0;
      for (let i = 0; i < len; i++) { lp = lp * 0.55 + (Math.random() * 2 - 1) * 0.45; d[i] = lp * Math.pow(1 - i / len, 3.2); }
    }
    this.rev = c.createConvolver(); this.rev.buffer = ir;
    this.revSend = G(1); const rhp = F('highpass', 300); this.revSend.connect(rhp); rhp.connect(this.rev);
    const revRet = G(0.32); this.rev.connect(revRet); revRet.connect(this.synDuck);
    // eco ping-pong (izquierda / derecha)
    this.dlySend = G(1);
    this.dL = c.createDelay(2); this.dR = c.createDelay(2);
    this.dFb = G(0.38); const dlp = F('lowpass', 3000), dhp2 = F('highpass', 350);
    this.dlySend.connect(dhp2); dhp2.connect(this.dL); this.dL.connect(this.dR); this.dR.connect(dlp); dlp.connect(this.dFb); this.dFb.connect(this.dL);
    const pl = this.pan(-0.7), pr = this.pan(0.7), dRet = G(0.3);
    this.dL.connect(pl); this.dR.connect(pr); pl.connect(dRet); pr.connect(dRet); dRet.connect(this.synDuck);
    // ruido largo para platos, subidas y percusión
    const nl = c.sampleRate * 2; this.noise = c.createBuffer(1, nl, c.sampleRate);
    const nd = this.noise.getChannelData(0); for (let i = 0; i < nl; i++) nd[i] = Math.random() * 2 - 1;
    // saturación suave del bombo
    this.kSat = c.createWaveShaper(); const cv = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; cv[i] = Math.tanh(x * 1.8) / Math.tanh(1.8); }
    this.kSat.curve = cv; this.kSat.connect(this.kickBus);
    this.built = true;
    return true;
  },

  setOn(v) {
    this.on = v;
    try { localStorage.setItem('mh_music', v ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
    if (!v) this.stop(); else if (this.want) this.play(this.want, true);
  },

  // pone el tema de una pantalla (o '_menu'); si ya suena no lo reinicia. Si cambia, mezcla como un DJ.
  play(id, force) {
    this.want = id;
    if (!this.on || !this._build()) return;
    if (!force && this.song && this.song.id === id && this.timer) return;
    const c = Sfx.ctx, now = c.currentTime;
    const cfg = MUSIC_STAGE[id] || MUSIC_STAGE.dam;
    const mixing = !!(this.song && this.timer);
    this._halt();
    if (mixing) {
      // salida con eco: el tema anterior se va por el filtro con la cola del eco
      this.dFb.gain.cancelScheduledValues(now); this.dFb.gain.setValueAtTime(0.62, now); this.dFb.gain.setTargetAtTime(0.38, now + 1.2, 0.4);
    }
    this.song = this._compose(id, cfg);
    this.step = 0; this.nextT = now + (mixing ? 0.35 : 0.1);
    this._lastAcid = 0;
    // Entrada breve, con medios audibles desde el primer toque
    const bar = this.song.sd * 16;
    const f = this.djLP.frequency;
    f.cancelScheduledValues(now); f.setValueAtTime(Math.max(2600, f.value), now);
    f.exponentialRampToValueAtTime(2600, now + 0.12);
    f.exponentialRampToValueAtTime(this.ducked ? 700 : 20000, this.nextT + bar);
    this.djHP.frequency.cancelScheduledValues(now); this.djHP.frequency.setValueAtTime(20, now);
    this._gain(this.ducked ? this.vol * 0.45 : this.vol, 0.14);
    this.timer = setInterval(() => this._tick(), 25);
  },
  _gain(v, time) {
    const c = Sfx.ctx, g = this.master.gain;
    g.cancelScheduledValues(c.currentTime); g.setValueAtTime(g.value, c.currentTime); g.linearRampToValueAtTime(v, c.currentTime + time);
  },
  _halt() { if (this.timer) clearInterval(this.timer); this.timer = null; },
  stop() { this._halt(); this.song = null; if (this.built) this._gain(0, 0.4); },
  // pausa: más bajo y con el filtro cerrado, como un DJ que corta los agudos
  duck(on) {
    this.ducked = on;
    if (!this.built || !this.song) return;
    const c = Sfx.ctx, f = this.djLP.frequency;
    f.cancelScheduledValues(c.currentTime); f.setValueAtTime(f.value, c.currentTime);
    f.exponentialRampToValueAtTime(on ? 700 : 20000, c.currentTime + 0.35);
    this._gain(on ? this.vol * 0.45 : this.vol, 0.3);
  },

  _tick() {
    const c = Sfx.ctx;
    if (!c || !this.song) return;
    if (c.state !== 'running') { this.nextT = c.currentTime + 0.1; return; }
    if (this.nextT < c.currentTime - 0.3) this.nextT = c.currentTime + 0.05;   // la pestaña estuvo parada
    const S = this.song;
    while (this.nextT < c.currentTime + 0.16) {
      const sw = (this.step % 2 === 1) ? (S.swing - 0.5) * 2 * S.sd : 0;   // swing en las semicorcheas
      this._play(this.step, this.nextT + sw, this.nextT);
      this.nextT += S.sd; this.step++;
    }
  },

  // ---------- composición: todo sale de la semilla ----------
  _compose(id, cfg) {
    let s = cfg.seed * 7919 + 13;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const pick = a => a[Math.floor(rnd() * a.length)];
    const G = MUSIC_GENRES[cfg.g], sc = MUSIC_SCALES[cfg.scale];
    const note = (deg, oct) => cfg.root + sc[((deg % 7) + 7) % 7] + 12 * (Math.floor(deg / 7) + (oct || 0));
    const prog = pick(MUSIC_PROGS[G.prog]);
    // percusión: patrón de 16 pasos con fuerza (0 = nada)
    const perc = {};
    for (const p of G.perc) {
      const pat = [];
      for (let i = 0; i < 16; i++) {
        let pr = 0;
        if (p === 'shaker') pr = i % 2 ? 0.75 : 0.9;
        else if (p === 'conga') pr = i % 4 === 0 ? 0.1 : (i % 2 ? 0.45 : 0.3);
        else if (p === 'rim') pr = i % 4 === 0 ? 0 : (i % 4 === 3 ? 0.55 : 0.22);
        else if (p === 'click') pr = i % 2 ? 0.4 : 0.15;
        else if (p === 'ride') pr = i % 4 === 2 ? 1 : (i % 2 ? 0.25 : 0.5);
        else if (p === 'tom') pr = i % 4 === 0 ? 0 : 0.2;
        else if (p === 'cowbell') pr = i % 4 === 0 ? 0.05 : (i % 4 === 3 ? 0.4 : 0.15);
        pat.push(rnd() < pr ? (0.55 + rnd() * 0.45) * (i % 4 === 2 ? 1 : 0.8) : 0);
      }
      perc[p] = { pat, pitch: pick([0, 2, 3, 5, 7]), pan: (rnd() < 0.5 ? -1 : 1) * (0.3 + rnd() * 0.45) };
    }
    // bajo
    const bass = [];
    for (let i = 0; i < 16; i++) {
      let on = false, deg = 0, oct = -1, len = 0.6, acc = rnd() < 0.3, slide = false;
      if (G.bass === 'groove') { on = i % 4 !== 0 && rnd() < (i % 4 === 2 ? 0.8 : 0.42); deg = pick([0, 0, 0, 0, 7, 4, -1]); len = pick([0.5, 0.8, 1.6]); }
      else if (G.bass === 'roll') { on = i % 4 !== 0; deg = 0; len = 0.55; acc = i % 4 === 2; }
      else if (G.bass === 'offbeat') { on = i % 4 === 2; len = 1.6; }
      else if (G.bass === 'sub') { on = i % 4 !== 0 && rnd() < 0.3; deg = pick([0, 0, 4, 7]); len = 0.9; }
      else if (G.bass === 'acid') { on = rnd() < 0.78; deg = pick([0, 0, 0, 2, 4, 5, 7, -2]); oct = rnd() < 0.3 ? 0 : -1; len = 0.7; slide = rnd() < 0.28; }
      bass.push({ on, deg, oct, len, acc, slide });
    }
    if (!bass.some(b => b.on)) bass[2].on = true;
    // melodía / voces / riff
    const lead = [];
    const vowels = Object.keys(MUSIC_VOWELS);
    for (let i = 0; i < 32; i++) {
      let on = false;
      if (G.lead === 'chop') on = i % 16 === 3 || i % 16 === 6 || rnd() < 0.12;
      else if (G.lead === 'bleep') on = rnd() < 0.18;
      else if (G.lead === 'riff') on = i % 2 === 1 ? rnd() < 0.6 : rnd() < 0.25;
      else if (G.lead === 'stab') on = i % 16 === 3 || i % 16 === 10 || (i % 16 === 14 && rnd() < 0.5);
      else if (G.lead === 'dubchord') on = i % 16 === 2 || (i % 16 === 11 && rnd() < 0.7);
      else if (G.lead === 'arp') on = true;
      lead.push({ on, deg: pick([0, 2, 4, 7, 4, 2, 9, 6]), v1: pick(vowels), v2: pick(vowels), up: rnd() < 0.3 });
    }
    // relleno de batería al final de cada frase
    const fill = pick(['snare', 'tom', 'clap']);
    return {
      id, cfg, G, note, prog, perc, bass, lead, fill,
      riffIndex: cfg.seed % FIGHT_RIFFS.length,
      sd: 60 / (cfg.chill ? cfg.bpm : Math.max(136, cfg.bpm + 6)) / 4, swing: G.swing, chill: !!cfg.chill,
      chord: deg => [note(deg), note(deg + 2), note(deg + 4), note(deg + 6)],
      acidCut: 300 + rnd() * 400, riffWave: pick(['sawtooth', 'square']), arpPat: pick([[0, 1, 2, 3], [0, 2, 1, 3], [3, 2, 1, 0], [0, 1, 2, 1]]),
    };
  },

  // ---------- un paso (semicorchea) ----------
  // estructura de 64 compases: entrada · groove · groove con melodía · parón · subida · drop · salida
  _play(i, t, tg) {
    const S = this.song, G = S.G, sd = S.sd;
    const st = i % 16, barAbs = Math.floor(i / 16), bar = barAbs % 64, first = barAbs < 64;
    const chill = S.chill, heat = this.heat;
    const intro = bar < 8, grooveA = bar >= 8 && bar < 24, grooveB = bar >= 24 && bar < 32;
    const brk = bar >= 32 && bar < 40, build = bar >= 40 && bar < 44, drop = bar >= 44 && bar < 60, outro = bar >= 60;
    const deg = S.prog[bar % S.prog.length];
    const n = S.note;
    const gap = build && bar === 43 && st >= 12;          // silencio justo antes del drop
    const kickOn = !brk && !gap;
    const bassOn = !brk && !gap && !(build && bar >= 42);
    const leadOn = (grooveB || drop || (brk && bar >= 34) || (heat > 0.45 && !intro)) && !gap;

    // ---- DJ: filtros en las secciones ----
    if (st === 0) {
      if (bar === 40) this._sweep(this.djHP.frequency, 20, 420, tg, sd * 64);              // subida: se quitan los graves
      if (bar === 44) { this.djHP.frequency.cancelScheduledValues(tg); this.djHP.frequency.setValueAtTime(20, tg); } // drop
      if (bar === 32 && !this.ducked) this._sweep(this.djLP.frequency, 20000, 1800, tg, sd * 32);   // parón: más cálido
      if (bar === 38 && !this.ducked) this._sweep(this.djLP.frequency, 1800, 20000, tg, sd * 32);
      if (bar === 40) this.riser(tg, sd * 64);
      if (bar === 44 || (bar === 8 && !first) || bar === 24) this.crash(tg, 0.32);
      if (bar === 44) this.impact(tg);
    }

    // ---- batería ----
    if (kickOn && st % 4 === 0) {
      this.kick(tg, G.kick, 0.85); this._duck(tg, sd * 4);
      if (G.kick === 'rumble') { this.rumble(tg + sd * 2, n(0, -2), 1); this.rumble(tg + sd * 3, n(0, -2), 0.6); }
    }
    const clapOn = !intro || bar >= 1;
    if (clapOn && !gap && (st === 4 || st === 12) && !(brk && bar < 36)) {
      if (G.clap === 'clap') this.clap(t, 0.55); else if (G.clap === 'snare') this.snare(t, 0.5); else this.rim(t, 0.6, 0.1);
    }
    if (!gap) {
      if (st % 4 === 2 && G.openHat && !brk) this.hat(t, 0.42, true, 0.2);
      else if (st % 4 === 2) { this.hat(t, 0.4, false, 0.15); this.hat(t + sd * 0.5, 0.12, false, -0.25); }
      if ((st % 2 === 1 && !intro) || (heat > 0.6 && st % 4 !== 2)) this.hat(t, st % 4 === 3 ? 0.24 : 0.15, false, -0.3);
    }
    for (const name in S.perc) {
      const P = S.perc[name], v = P.pat[st];
      if (!v || gap) continue;
      if (intro && first && bar < 4 && name !== 'shaker') continue;
      if (brk && name !== 'shaker' && name !== 'ride') continue;
      this.perc(name, t, v * (drop ? 1 : 0.85), P.pitch, P.pan);
    }
    // relleno al final de cada 8 compases
    if (bar % 8 === 7 && st >= 12 && !brk && !build) {
      if (S.fill === 'tom') this.perc('tom', t, 0.6, 7 - (st - 12) * 2, (st - 13.5) * 0.3);
      else if (S.fill === 'clap') this.clap(t, 0.32);
      else this.snare(t, 0.3);
    }
    // redoble que se acelera en la subida
    if (build) {
      const div = bar < 42 ? 4 : bar < 43 ? 2 : 1;
      if (!gap && st % div === 0) this.snare(t, 0.12 + (bar - 40) * 0.07 + st * 0.006);
    }

    // ---- bajo ----
    if (bassOn) {
      const b = S.bass[st];
      if (b.on) {
        const hz = midiHz(n(deg + b.deg, b.oct));
        if (G.bass === 'acid') {
          const cut = S.acidCut * (1 + 0.9 * Math.sin(barAbs / 8 * Math.PI)) + heat * 900 + (b.acc ? 900 : 0);
          this.acid(t, hz, sd * (b.slide ? 1.05 : b.len), b.acc, Math.max(150, cut), b.slide ? this._lastAcid : 0);
          this._lastAcid = hz;
        } else this.bass(t, hz, sd * b.len, G.bass, b.acc);
      }
    }

    // Motivo de entrada en un registro audible en altavoces pequeños.
    // En combate, alternar la melodía arcade con el instrumento del escenario.
    if (!chill && !gap && !brk && (!leadOn || bar % 4 < 2)) {
      const phrase = FIGHT_RIFFS[(S.riffIndex + (bar % 4 === 3 ? 1 : 0)) % 4];
      const step = phrase[st];
      if (step !== null) {
        const hz = midiHz(n(deg + step, 1));
        const len = sd * (phrase[(st + 1) % 16] === null ? 1.85 : 0.85);
        const accent = st % 4 === 0;
        const voice = this._voice(t, hz, len, accent ? 0.085 : 0.058,
          'sawtooth', 1800 + heat * 2100, this.synBus, 0.004, -4);
        voice.connect(this.revSend);
        if (accent || heat >= 0.4) this._voice(t, hz * 2, len * 0.65, 0.032, 'square', 3200, this.synBus, 0.003, 5);
        if (st === 0 && bar % 2 === 0) this.stab(tg, [hz / 2, midiHz(n(deg + 4, 0))], sd * 2.5, 0.045);
      }
    }
    if (chill && first && bar < 4 && [0, 3, 6, 10, 14].includes(st)) {
      const chord = S.chord(deg);
      const note = st === 0 ? 0 : st === 6 ? 2 : 1;
      this.pluck(t, midiHz(chord[note] + 24), sd * 2.4, st === 0 ? 0.12 : 0.085);
    }
    // ---- melodía, voces, acordes ----
    const L = S.lead[(bar % 2) * 16 + st];
    if (leadOn && (chill || brk || bar % 4 >= 2) && L.on && G.lead) {
      const ch = S.chord(deg);
      if (G.lead === 'chop') this.chop(t, midiHz(n(L.deg, chill ? 0 : 1) + (L.up ? 12 : 0)), sd * 2.2, L.v1, L.v2, chill ? 0.14 : 0.2);
      else if (G.lead === 'bleep') this.bleep(t, midiHz(n(L.deg, 2)), 0.12);
      else if (G.lead === 'riff') this.riff(t, midiHz(n(L.deg % 5, 0)), sd * 0.9, 600 + 2400 * (0.5 + 0.5 * Math.sin(barAbs / 4 * Math.PI)) + heat * 1500, S.riffWave);
      else if (G.lead === 'stab') this.stab(t, ch.slice(0, 3).map(x => midiHz(x + 12)), sd * 1.2, 0.09);
      else if (G.lead === 'dubchord') this.dubChord(t, ch.map(x => midiHz(x + 12)), sd * 2, 0.08, 500 + 1500 * (0.5 + 0.5 * Math.sin(barAbs / 8 * Math.PI)));
      else if (G.lead === 'arp' && st % 2 === 0) this.pluck(t, midiHz(ch[S.arpPat[(st / 2) % 4]] + 24), sd * 1.6, 0.07);
    }
    // en el tech house sale una voz cortada de vez en cuando aunque no toque la melodía
    if (G.lead === 'chop' && !leadOn && (grooveA || outro) && bar % 4 === 3 && st === 14 && !gap) this.chop(t, midiHz(n(0, 1)), sd * 2, 'o', 'a', 0.08);
    // pad en el parón (y de fondo en el melódico y el menú)
    if (st === 0 && (brk || (G.lead === 'arp' && (drop || grooveB)) || (chill && bar % 2 === 0))) this.pad(t, S.chord(deg).map(x => midiHz(x + 12)), sd * (chill ? 32 : 16), brk ? 0.2 : 0.08);
  },

  // ---------- ayudas ----------
  _sweep(param, a, b, t, dur) { param.cancelScheduledValues(t); param.setValueAtTime(a, t); param.exponentialRampToValueAtTime(b, t + dur); },
  _duck(t, len) {   // compresión por el bombo: el bajo y los sintes "respiran"
    for (const g of [this.bassDuck.gain, this.synDuck.gain]) {
      g.cancelScheduledValues(t); g.setValueAtTime(0.22, t); g.setTargetAtTime(1, t + 0.02, len * 0.22);
    }
  },
  _env(g, t, a, peak, dur) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); },
  _osc(type, hz, t, dur) { const o = Sfx.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(hz, t); o.start(t); o.stop(t + dur + 0.05); return o; },
  _nz(t, dur, type, freq, q, v, dest, a) {
    const c = Sfx.ctx, src = c.createBufferSource(); src.buffer = this.noise; src.loop = true;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q;
    const g = c.createGain(); this._env(g, t, a || 0.001, v, dur);
    src.connect(f); f.connect(g); g.connect(dest);
    src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.05);
    return { f, g };
  },

  // ---------- batería ----------
  kick(t, type, v) {
    const c = Sfx.ctx;
    const deep = type === 'deep', base = deep ? 46 : 52, top = deep ? 140 : 190, dec = deep ? 0.42 : 0.34;
    const o = this._osc('sine', top, t, dec), g = c.createGain();
    o.frequency.exponentialRampToValueAtTime(base, t + (deep ? 0.09 : 0.06));
    this._env(g, t, 0.0015, v, dec); o.connect(g); g.connect(this.kSat);
    // clic de ataque (da nitidez al bombo en altavoces pequeños)
    const ck = this._osc('triangle', 1600, t, 0.012), cg = c.createGain();
    ck.frequency.exponentialRampToValueAtTime(400, t + 0.01);
    this._env(cg, t, 0.0005, v * (deep ? 0.12 : 0.22), 0.012); ck.connect(cg); cg.connect(this.kickBus);
  },
  rumble(t, note, v) {   // retumbe grave entre bombos (techno de pista)
    const c = Sfx.ctx, o = this._osc('sine', midiHz(note + 12), t, 0.2), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'lowpass'; f.frequency.value = 160;
    this._env(g, t, 0.02, 0.22 * v, 0.2); o.connect(f); f.connect(g); g.connect(this.bassDuck);
  },
  hat(t, v, open, pan) {
    const p = this.pan(pan || 0); p.connect(this.drumBus);
    this._nz(t, open ? 0.22 : 0.04, 'highpass', open ? 6800 : 7400, 0.7, v, p);
  },
  clap(t, v) {
    const p = this.pan(0.05); p.connect(this.drumBus); p.connect(this.revSend);
    for (let k = 0; k < 4; k++) this._nz(t + k * 0.009, k === 3 ? 0.16 : 0.012, 'bandpass', 1250, 1.1, v, p);
  },
  snare(t, v) {
    const c = Sfx.ctx, p = this.pan(0); p.connect(this.drumBus); p.connect(this.revSend);
    this._nz(t, 0.15, 'bandpass', 2100, 0.7, v, p);
    const o = this._osc('triangle', 230, t, 0.1), g = c.createGain();
    o.frequency.exponentialRampToValueAtTime(150, t + 0.07); this._env(g, t, 0.001, v * 0.7, 0.09); o.connect(g); g.connect(p);
  },
  rim(t, v, pan) {
    const c = Sfx.ctx, p = this.pan(pan || 0); p.connect(this.drumBus); p.connect(this.revSend);
    const o = this._osc('triangle', 1750, t, 0.025), g = c.createGain();
    this._env(g, t, 0.0005, v * 0.5, 0.025); o.connect(g); g.connect(p);
    this._nz(t, 0.02, 'bandpass', 2600, 4, v * 0.5, p);
  },
  crash(t, v) { const p = this.pan(-0.15); p.connect(this.drumBus); p.connect(this.revSend); this._nz(t, 1.6, 'highpass', 5200, 0.5, v, p); },
  perc(name, t, v, pitch, pan) {
    const c = Sfx.ctx;
    if (name === 'rim') { this.rim(t, v * 0.8, pan); return; }
    const p = this.pan(pan); p.connect(this.drumBus);
    const k = Math.pow(2, (pitch || 0) / 12);
    if (name === 'shaker') { this._nz(t, 0.055, 'bandpass', 6200, 1.2, v * 0.42, p, 0.008); return; }
    if (name === 'click') { this._nz(t, 0.01, 'highpass', 8000, 0.7, v * 0.6, p); return; }
    if (name === 'ride') { this._nz(t, 0.3, 'bandpass', 8500, 1.6, v * 0.3, p); return; }
    if (name === 'cowbell') {
      for (const hz of [545, 815]) { const o = this._osc('square', hz * k, t, 0.12), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = 900 * k; f.Q.value = 3; this._env(g, t, 0.001, v * 0.08, 0.12); o.connect(f); f.connect(g); g.connect(p); }
      return;
    }
    // conga / tom: tono que cae
    const tom = name === 'tom', f0 = (tom ? 150 : 300) * k;
    const o = this._osc('sine', f0 * 1.25, t, tom ? 0.3 : 0.16), g = c.createGain();
    o.frequency.exponentialRampToValueAtTime(f0, t + 0.03);
    this._env(g, t, 0.001, v * (tom ? 0.4 : 0.32), tom ? 0.3 : 0.16); o.connect(g); g.connect(p);
    if (!tom) g.connect(this.revSend);
  },

  // ---------- graves ----------
  bass(t, hz, dur, kind, acc) {
    const c = Sfx.ctx, f = c.createBiquadFilter(), g = c.createGain();
    const sub = kind === 'sub';
    f.type = 'lowpass'; f.Q.value = sub ? 1 : 7;
    const top = sub ? 600 : (acc ? 2400 : 1500);
    f.frequency.setValueAtTime(top, t); f.frequency.exponentialRampToValueAtTime(sub ? 300 : 180, t + Math.max(0.06, dur * 0.8));
    this._env(g, t, 0.004, sub ? 0.5 : 0.36, dur + 0.03);
    const o1 = this._osc(sub ? 'sine' : 'sawtooth', hz, t, dur + 0.03); o1.connect(f);
    if (!sub) { const o2 = this._osc('square', hz, t, dur + 0.03), g2 = c.createGain(); g2.gain.value = 0.5; o2.detune.value = -6; o2.connect(g2); g2.connect(f); }
    // sub grave limpio debajo
    const s = this._osc('sine', hz, t, dur + 0.03), sg = c.createGain(); this._env(sg, t, 0.004, sub ? 0.25 : 0.32, dur + 0.03); s.connect(sg); sg.connect(this.bassBus);
    f.connect(g); g.connect(this.bassBus);
  },
  // línea acid: sierra con filtro resonante, acentos y ligados
  acid(t, hz, dur, acc, cut, from) {
    const c = Sfx.ctx, o = this._osc('sawtooth', from || hz, t, dur + 0.02), f = c.createBiquadFilter(), g = c.createGain();
    if (from) o.frequency.setTargetAtTime(hz, t, 0.03);
    f.type = 'lowpass'; f.Q.value = acc ? 18 : 12;
    f.frequency.setValueAtTime(Math.min(9000, cut * (acc ? 3.2 : 2.2)), t); f.frequency.exponentialRampToValueAtTime(Math.max(120, cut * 0.6), t + dur);
    this._env(g, t, 0.003, acc ? 0.3 : 0.2, dur + 0.02);
    o.connect(f); f.connect(g); g.connect(this.bassBus);
    const d = c.createGain(); d.gain.value = 0.25; g.connect(d); d.connect(this.dlySend);
  },

  // ---------- sintes ----------
  _voice(t, hz, dur, v, type, cut, dest, a, det) {
    const c = Sfx.ctx, o = this._osc(type, hz, t, dur), f = c.createBiquadFilter(), g = c.createGain();
    if (det) o.detune.value = det;
    f.type = 'lowpass'; f.frequency.value = cut;
    this._env(g, t, a || 0.004, v, dur); o.connect(f); f.connect(g); g.connect(dest);
    return g;
  },
  pluck(t, hz, dur, v) {
    const g = this._voice(t, hz, dur, v, 'triangle', 4200, this.synBus);
    const g2 = this._voice(t, hz * 2, dur * 0.5, v * 0.3, 'square', 2600, this.synBus);
    g.connect(this.dlySend); g2.connect(this.revSend);
  },
  bleep(t, hz, v) { const g = this._voice(t, hz, 0.07, v, 'sine', 8000, this.synBus, 0.002); g.connect(this.dlySend); },
  riff(t, hz, dur, cut, wave) {
    const c = Sfx.ctx, o = this._osc(wave, hz, t, dur), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'lowpass'; f.Q.value = 9; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(200, cut * 0.4), t + dur);
    this._env(g, t, 0.003, 0.12, dur); o.connect(f); f.connect(g); g.connect(this.synBus);
    const s = c.createGain(); s.gain.value = 0.5; g.connect(s); s.connect(this.dlySend);
  },
  stab(t, hzs, dur, v) {
    for (const hz of hzs) for (const d of [-8, 8]) { const g = this._voice(t, hz, dur, v * 0.6, 'sawtooth', 2200, this.synBus, 0.003, d); g.connect(this.dlySend); g.connect(this.revSend); }
  },
  dubChord(t, hzs, dur, v, cut) {
    hzs.forEach((hz, k) => { const g = this._voice(t, hz, dur, v * 0.6, 'sawtooth', cut, this.synBus, 0.004, (k - 1.5) * 5); const s = Sfx.ctx.createGain(); s.gain.value = 1.6; g.connect(s); s.connect(this.dlySend); g.connect(this.revSend); });
  },
  pad(t, hzs, dur, v) {
    for (const hz of hzs) for (const d of [-11, 0, 11]) { const g = this._voice(t, hz, dur, v * 0.45, 'sawtooth', 1300, this.synBus, dur * 0.3, d); g.connect(this.revSend); }
  },
  // voz cortada: sierra con tres filtros de vocal que pasan de una vocal a otra ("ya", "oh-a")
  chop(t, hz, dur, v1, v2, v) {
    const c = Sfx.ctx, src = this._osc('sawtooth', hz, t, dur), out = c.createGain();
    const vib = this._osc('sine', 5.5, t, dur), vg = c.createGain(); vg.gain.value = 8; vib.connect(vg); vg.connect(src.detune);
    const A = MUSIC_VOWELS[v1], B = MUSIC_VOWELS[v2];
    [1, 0.6, 0.35].forEach((amp, k) => {
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 9 + k * 3;
      f.frequency.setValueAtTime(A[k], t); f.frequency.linearRampToValueAtTime(B[k], t + dur * 0.6);
      const g = c.createGain(); g.gain.value = amp * 3.2; src.connect(f); f.connect(g); g.connect(out);
    });
    out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(v, t + 0.008); out.gain.setValueAtTime(v, t + dur * 0.55); out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    out.connect(this.synBus); out.connect(this.dlySend); out.connect(this.revSend);
  },

  // ---------- efectos de DJ ----------
  riser(t, dur) {   // ruido que sube durante la subida
    const p = this.pan(0); p.connect(this.synBus); p.connect(this.revSend);
    const r = this._nz(t, dur, 'bandpass', 400, 3, 0.16, p, 0.01);
    r.g.gain.cancelScheduledValues(t); r.g.gain.setValueAtTime(0.0001, t); r.g.gain.exponentialRampToValueAtTime(0.16, t + dur * 0.97); r.g.gain.linearRampToValueAtTime(0.0001, t + dur);
    r.f.frequency.setValueAtTime(400, t); r.f.frequency.exponentialRampToValueAtTime(9000, t + dur);
  },
  impact(t) {   // golpe del drop: grave que cae y ruido que baja
    const c = Sfx.ctx, o = this._osc('sine', 110, t, 1.2), g = c.createGain();
    o.frequency.exponentialRampToValueAtTime(32, t + 1.0); this._env(g, t, 0.003, 0.5, 1.2); o.connect(g); g.connect(this.kickBus);
    const p = this.pan(0); p.connect(this.synBus); p.connect(this.revSend);
    const r = this._nz(t, 1.4, 'lowpass', 8000, 1, 0.14, p);
    r.f.frequency.setValueAtTime(8000, t); r.f.frequency.exponentialRampToValueAtTime(200, t + 1.3);
  },
};
