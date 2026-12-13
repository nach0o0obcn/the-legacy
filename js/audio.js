// ============================================================
//  Sonido sintetizado con WebAudio (no necesita archivos)
// ============================================================
'use strict';

const Sfx = {
  ctx: null, master: null, noiseBuf: null, enabled: true,

  unlock() {
    if (this.ctx) { if (['suspended', 'interrupted'].includes(this.ctx.state)) this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 0.5;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },

  _noise(dur, freq, vol, type = 'lowpass') {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + dur);
  },

  _tone(f0, f1, dur, vol, type = 'square', delay = 0) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur);
  },

  // Murmullo de grada con bandas de ruido, palmas y vocales sintéticas.
  crowd(mood) {
    if (!this.ctx || !this.enabled) return;
    const c = this.ctx, cheer = mood === 'cheer', t = c.currentTime;
    for (let i = 0; i < 5; i++) {
      const at = t + i * 0.065, src = c.createBufferSource();
      src.buffer = this.noiseBuf; src.loop = true; src.playbackRate.value = 0.77 + i * 0.11;
      const band = c.createBiquadFilter(), amp = c.createGain();
      band.type = 'bandpass'; band.Q.value = cheer ? 1.8 : 5;
      band.frequency.setValueAtTime((cheer ? 650 : 480) + 60 * i, at);
      band.frequency.exponentialRampToValueAtTime((cheer ? 1700 : 210) + i * 45, at + 0.8);
      amp.gain.setValueAtTime(0, at); amp.gain.linearRampToValueAtTime(0.13, at + 0.18);
      amp.gain.exponentialRampToValueAtTime(0.001, at + 1.15);
      src.connect(band); band.connect(amp); amp.connect(this.master);
      src.start(at, i * 0.077); src.stop(at + 1.16);
      if (!cheer) this._tone(224 + i * 17, 142 + i * 14, 1.05, 0.045, 'triangle', i * 0.065);
      else {
        const clap = c.createBufferSource(), gain = c.createGain();
        clap.buffer = this.noiseBuf; clap.connect(gain); gain.connect(this.master);
        const when = t + 0.17 + i * 0.135;
        gain.gain.setValueAtTime(0.095, when); gain.gain.exponentialRampToValueAtTime(0.001, when + 0.08);
        clap.start(when, i * 0.04, 0.09);
      }
    }
  },

  whoosh() { this._noise(0.09, 1800, 0.12, 'bandpass'); },
  hit(strong) {
    this._noise(strong ? 0.22 : 0.12, strong ? 900 : 1500, strong ? 0.7 : 0.45);
    this._tone(strong ? 160 : 240, 50, strong ? 0.18 : 0.1, 0.35, 'square');
  },
  block() { this._tone(900, 600, 0.06, 0.15, 'triangle'); this._noise(0.05, 3000, 0.15, 'highpass'); },
  special() { this._tone(200, 900, 0.25, 0.18, 'sawtooth'); this._noise(0.25, 1200, 0.15, 'bandpass'); },
  parry() { this._tone(1400, 2600, 0.12, 0.16, 'square'); this._tone(2600, 2200, 0.25, 0.08, 'triangle', 0.05); this._noise(0.08, 4000, 0.2, 'highpass'); },
  jump() { this._tone(300, 520, 0.08, 0.06, 'square'); },
  land() { this._noise(0.06, 400, 0.15); },
  ko() { this._tone(400, 40, 1.0, 0.35, 'sawtooth'); this._noise(0.6, 600, 0.5); },
  select() { this._tone(660, 990, 0.07, 0.12, 'square'); },
  confirm() { this._tone(523, 523, 0.08, 0.12, 'square'); this._tone(784, 784, 0.14, 0.12, 'square', 0.08); },
  back() { this._tone(400, 250, 0.08, 0.1, 'square'); },
  bell() { this._tone(1200, 1180, 0.6, 0.15, 'triangle'); this._tone(1800, 1790, 0.4, 0.07, 'sine'); },
  tick() { this._tone(1000, 1000, 0.03, 0.05, 'square'); },
};
