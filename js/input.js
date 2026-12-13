// ============================================================
//  Entrada: teclado, controles táctiles y mando
// ============================================================
'use strict';

const BUTTONS = ['left', 'right', 'up', 'down', 'punch', 'kick', 'special'];
const BUFFERED = ['punch', 'kick', 'special', 'up'];

// Estado de entrada de un luchador (lo rellena el jugador o la CPU)
class InputState {
  constructor() {
    this.held = {}; this.prev = {}; this.buffer = {};
    BUTTONS.forEach(b => { this.held[b] = false; this.prev[b] = false; this.buffer[b] = 0; });
  }
  // se llama una vez por frame, después de rellenar held
  tick() {
    for (const b of BUFFERED) {
      if (this.held[b] && !this.prev[b]) this.buffer[b] = 6;
      else if (this.buffer[b] > 0) this.buffer[b]--;
    }
    for (const b of BUTTONS) this.prev[b] = this.held[b];
  }
  consume(b) {
    if (this.buffer[b] > 0) { this.buffer[b] = 0; return true; }
    return false;
  }
  clear() { BUTTONS.forEach(b => { this.held[b] = false; this.buffer[b] = 0; }); }
}

// ---------- Teclado ----------
const KEYMAP = {
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
  KeyW: 'up', ArrowUp: 'up', Space: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyJ: 'punch', KeyZ: 'punch',
  KeyK: 'kick', KeyX: 'kick',
  KeyL: 'special', KeyC: 'special',
};

const Keyboard = {
  keys: {},
  init() {
    window.addEventListener('keydown', e => {
      if (KEYMAP[e.code] || e.code === 'Escape' || e.code === 'KeyP') {
        if (typeof Game !== 'undefined' && Game.running) e.preventDefault();
      }
      if (!e.repeat && (e.code === 'Escape' || e.code === 'KeyP')) {
        if (typeof Game !== 'undefined') Game.togglePause();
      }
      this.keys[e.code] = true;
    });
    window.addEventListener('keyup', e => { this.keys[e.code] = false; });
    window.addEventListener('blur', () => { this.keys = {}; });
  },
  read(out) {
    for (const code in KEYMAP) if (this.keys[code]) out[KEYMAP[code]] = true;
  },
};

// ---------- Táctil ----------
const Touch = {
  state: {},
  padPointer: null,
  init() {
    BUTTONS.forEach(b => this.state[b] = false);
    const pad = document.getElementById('dpad');
    const knob = document.getElementById('dpad-knob');

    const setPad = (e) => {
      const r = pad.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const max = r.width / 2;
      const len = Math.hypot(dx, dy);
      if (len > max) { dx = dx / len * max; dy = dy / len * max; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      const dead = r.width * 0.16;
      this.state.left = dx < -dead;
      this.state.right = dx > dead;
      this.state.up = dy < -r.height * 0.24;
      this.state.down = dy > r.height * 0.24;
    };
    const releasePad = () => {
      this.padPointer = null;
      knob.style.transform = 'translate(0px, 0px)';
      this.state.left = this.state.right = this.state.up = this.state.down = false;
    };
    pad.addEventListener('pointerdown', e => {
      e.preventDefault();
      this.padPointer = e.pointerId;
      try { pad.setPointerCapture(e.pointerId); } catch (_) {}
      setPad(e);
    });
    pad.addEventListener('pointermove', e => { if (e.pointerId === this.padPointer) setPad(e); });
    pad.addEventListener('pointerup', e => { if (e.pointerId === this.padPointer) releasePad(); });
    pad.addEventListener('pointercancel', e => { if (e.pointerId === this.padPointer) releasePad(); });

    document.querySelectorAll('.tbtn[data-btn]').forEach(el => {
      const b = el.dataset.btn;
      const down = e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) {} this.state[b] = true; el.classList.add('on'); if (navigator.vibrate) navigator.vibrate(8); };
      const up = () => { this.state[b] = false; el.classList.remove('on'); };
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    });
    document.getElementById('touch-controls').addEventListener('contextmenu', e => e.preventDefault());
  },
  read(out) { for (const b of BUTTONS) if (this.state[b]) out[b] = true; },
};

// ---------- Mando ----------
const Pad = {
  startPrev: false,
  read(out) {
    if (!navigator.getGamepads) return;
    const gp = [...navigator.getGamepads()].find(g => g && g.connected);
    if (!gp) return;
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const btn = i => gp.buttons[i] && gp.buttons[i].pressed;
    if (ax < -0.4 || btn(14)) out.left = true;
    if (ax > 0.4 || btn(15)) out.right = true;
    if (ay < -0.5 || btn(12)) out.up = true;
    if (ay > 0.5 || btn(13)) out.down = true;
    if (btn(2)) out.punch = true;      // X / □
    if (btn(0)) out.kick = true;       // A / ✕
    if (btn(1) || btn(3)) out.special = true; // B / ○ / Y
    const start = btn(9);
    if (start && !this.startPrev && typeof Game !== 'undefined') Game.togglePause();
    this.startPrev = start;
  },
};

// Junta todas las fuentes en el InputState del jugador humano
function readHumanInput(input) {
  BUTTONS.forEach(b => input.held[b] = false);
  Keyboard.read(input.held);
  Touch.read(input.held);
  Pad.read(input.held);
  // izquierda + derecha a la vez = nada
  if (input.held.left && input.held.right) input.held.left = input.held.right = false;
}

// ---------- Sin zoom ni gestos del navegador ----------
// Safari ignora user-scalable=no: bloqueamos doble toque, pellizco y menú de pulsación larga.
(function noBrowserZoom() {
  if (typeof document === 'undefined' || !document.addEventListener) return;
  let lastEnd = 0;
  document.addEventListener('touchend', e => {
    const now = Date.now();
    // Los menús ya usan touch-action: manipulation. No cancelar el siguiente botón.
    if (now - lastEnd < 350 && !e.target.closest('button, input, .tile, .stile, #scr-vs')) e.preventDefault();
    lastEnd = now;
  }, { passive: false });
  document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', e => e.preventDefault());
})();
