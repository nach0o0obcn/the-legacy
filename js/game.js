// ============================================================
//  Combate: rondas, golpes, transformaciones, súper y bucle principal
// ============================================================
'use strict';

const Game = {
  canvas: null, ctx: null,
  running: false, paused: false,
  clock: 0, acc: 0, last: 0,
  p1: null, p2: null,
  in1: new InputState(), in2: new InputState(), brain: null,
  phase: 'menu', phaseT: 0, round: 1, timer: 0,
  projectiles: [], particles: [], fx: [], sparks: [], popups: [], cam: { z: 1, x: 240, y: 135 }, shake: 0, hype: 0, slow: 0, projId: 0, flash: 0,
  cine: null, sup: null, freezeOppSoft: false,
  stageId: '',
  koText: '', onMatchEnd: null,

  init() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    this.fit();
    const refit = () => { clearTimeout(this._fitT); this._fitT = setTimeout(() => this.fit(), 60); };
    window.addEventListener('resize', refit);
    window.addEventListener('orientationchange', refit);
    document.addEventListener('fullscreenchange', refit);
    if (window.visualViewport) visualViewport.addEventListener('resize', refit);
    requestAnimationFrame(t => this.loop(t));
  },

  // Ajusta el lienzo a la pantalla: sin bandas negras en móviles alargados y nítido en pantallas densas
  fit() {
    const vv = window.visualViewport;
    const cw = vv ? vv.width : innerWidth, ch = vv ? vv.height : innerHeight;
    const aspect = cw / Math.max(1, ch);
    const vh = Math.round(Math.max(206, Math.min(GAME.H, GAME.W / Math.max(aspect, 0.1))));
    const dpr = window.devicePixelRatio || 1;
    const cssW = Math.min(cw, ch * GAME.W / vh), cssH = cssW * vh / GAME.W;
    const res = Math.max(2, Math.min(3, Math.ceil(cssH * dpr / vh)));
    if (res !== GAME.RES && typeof STAGE_CACHE !== 'undefined') for (const k in STAGE_CACHE) delete STAGE_CACHE[k];
    GAME.VH = vh; GAME.VY = Math.round((GAME.H - vh) * 0.8); GAME.RES = res;
    this.canvas.width = GAME.W * res; this.canvas.height = vh * res;
    this.canvas.style.width = cssW + 'px'; this.canvas.style.height = cssH + 'px';
    // posición del botón de pausa (debajo del reloj)
    const root = document.documentElement.style;
    root.setProperty('--hud-bottom', (cssH * 40 / vh) + 'px');
    root.setProperty('--game-h', cssH + 'px');
    root.setProperty('--game-w', cssW + 'px');
    if (this.ctx) this.render();
  },

  get canAct() { return this.phase === 'fight' && !this.cine; },

  start(def1, def2, difficulty, stageId, run = null) {
    this.run = run;
    this.p1 = new Fighter(def1, 0);
    this.p2 = new Fighter(def2, 1);
    this.brain = new CpuBrain(difficulty);
    this.stageId = stageId || STAGES[0].id;
    this.round = 1;
    this.running = true; this.paused = false;
    if (typeof Music !== 'undefined') { Music.duck(false); Music.play(this.stageId); }
    this.startRound();
  },

  stop() { this.running = false; this.paused = false; this.phase = 'menu'; this.cine = null; this.sup = null; },

  startRound() {
    this.p1.resetRound(); this.p2.resetRound();
    this.in1.clear(); this.in2.clear();
    this.projectiles = []; this.particles = []; this.fx = []; this.sparks = []; this.popups = [];
    this.cam = { z: 1, x: GAME.W / 2, y: GAME.VY + GAME.VH / 2 };
    this.cine = null; this.sup = null; this.freezeOppSoft = false;
    this.timer = GAME.ROUND_TIME * 60;
    this.phase = 'intro'; this.phaseT = 0;
    this.slow = 0; this.hype = 0;
    this.audience = { mood: 'watch', until: 0, soundAt: 0, idle: 0, blocks: 0, focus: null };
    StageArt.reset();
    Sfx.bell();
  },

  togglePause() {
    if (!this.running || this.phase === 'over') return;
    this.paused = !this.paused;
    UI.showPause(this.paused);
  },

  hasProjectile(f) { return this.projectiles.some(p => p.owner === f); },
  other(f) { return f === this.p1 ? this.p2 : this.p1; },

  spawnProjectile(f) {
    const sp = f.def.special;
    this.projectiles.push({
      id: ++this.projId, owner: f,
      x: f.x + f.facing * 22 * f.def.build.w, y: f.y - 50 * f.def.build.h,
      vx: f.facing * sp.speed, color: sp.color, core: sp.core,
      dmg: Math.round(sp.dmg * f.def.stats.power), r: 7, life: 240,
    });
    f.projCooldown = 45;
  },

  burst(x, y, color, n, star) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 3;
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.5, life: 14 + Math.random() * 10, max: 24, color, size: Math.random() < 0.5 ? 2 : 3 });
    }
    if (star) this.particles.push({ x, y, vx: 0, vy: 0, life: 8, max: 8, color: '#fff', size: 16, star: true });
  },

  // polvo al aterrizar / caer
  dust(x, n) {
    for (let i = 0; i < n; i++) this.particles.push({ x: x + (Math.random() - 0.5) * 16, y: GAME.GROUND - 1, vx: (Math.random() - 0.5) * 2.4, vy: -Math.random() * 1.2, life: 16 + Math.random() * 8, max: 24, color: '#d8c8b0', size: 3, soft: true });
  },
  spark(x, y, type, dir = 1) { this.sparks.push({ x, y, type, t: 0, dir, rot: Math.random() * Math.PI }); },
  popup(text, x, y, color) { this.popups.push({ text, x, y, t: 0, color }); },

  // ---------- Transformación (4 golpes seguidos sin recibir daño) ----------
  startTransform(f) {
    f.say(null, 60);
    f.powered = true; f.powerTimer = GAME.POWER_TIME; f.meter = GAME.METER_MAX;
    const d = f.def;
    let text;
    if (d.alter && d.alter.twin) text = '¡APARECEN ' + d.alter.name + '!';
    else if (d.alter) text = `¡${d.name} SE CONVIERTE EN ${d.alter.name}!`;
    else text = `¡${d.name} MODO SÚPER!`;
    this.cine = { type: 'transform', f, t: 0, dur: 90, text };
    Sfx.special(); Sfx.bell();
  },

  // ---------- Ataque secreto ----------
  startSuper(f) {
    if (this.sup || this.cine) return;
    const make = SUPERS[f.def.super];
    if (!make) return;
    f.state = 'super'; f.t = 0; f.vx = 0; f.invuln = 9999; f.say(null, 50);
    f.attackSerial++;
    this.cine = {
      type: 'superIntro', f, t: 0, dur: 55, text: f.def.superName,
      onEnd: () => { this.sup = { f, t: 0, ctl: make(this, f, this.other(f)) }; },
    };
    Sfx.special();
  },

  endSuper() {
    const s = this.sup;
    if (!s) return;
    if (s.ctl.onEnd) s.ctl.onEnd();
    const f = s.f;
    f.hidden = false; f.eyesGlow = false; f.superPose = null;
    f.powered = false; f.meter = 0; f.invuln = 12;
    if (f.state === 'super') { f.state = 'idle'; f.t = 0; f.vx = 0; }
    this.sup = null; this.freezeOppSoft = false;
  },

  react(mood, focus, duration = 85) {
    const crowd = this.audience;
    crowd.mood = mood; crowd.until = this.clock + duration; crowd.focus = focus;
    crowd.idle = crowd.blocks = 0;
    if (this.clock >= crowd.soundAt) {
      Sfx.crowd(mood);
      crowd.soundAt = this.clock + 100;
    }
  },

  resolveHit(att, def, a, dmg, x, y) {
    const dir = def.x >= att.x ? 1 : -1;
    const res = def.takeHit(a, dmg, dir);
    if (res === 'miss') return false;
    // Solo cuentan impactos que conectan durante el asalto.
    if (this.run && this.phase === 'fight' && res === 'hit') {
      if (att === this.p1) {
        this.run.hits++;
        if (a.isSuper || a === PROJECTILE_HIT) this.run.specials++;
      } else this.run.received++;
    }
    if (this.phase === 'fight') {
      const crowd = this.audience;
      crowd.idle = 0;
      if (res === 'block') {
        if (++crowd.blocks >= 3) this.react('boo', def);
      } else {
        crowd.blocks = 0;
        if (res === 'parry') this.react('cheer', def);
        else if (a.strong || a.isSuper || def.combo >= 2 || def.counter) this.react('cheer', att);
        else if (crowd.mood === 'boo') crowd.until = this.clock;
      }
    }
    if (res === 'parry') {
      att.hitstop = 18; def.hitstop = 8;
      this.spark(x, y, 'parry', -dir);
      this.popup('¡PARRY!', def.x, def.y - 100, '#7fdcff');
      Sfx.parry(); this.flash = 3;
      if (!def.powered) { def.meter = Math.min(GAME.METER_MAX, def.meter + 1); if (def.meter >= GAME.METER_MAX) this.pendingTransform = def; }
      return true;
    }
    const stop = res === 'block' ? 5 : (a.isSuper ? 3 : a.strong ? 9 : 6);
    if (!a.isSuper) att.hitstop = stop;
    def.hitstop = stop;
    const m = GAME.STAGE_MARGIN + def.bw / 2 + 2;
    if (!a.isSuper && ((def.x <= m && dir < 0) || (def.x >= GAME.W - m && dir > 0))) att.vx = -dir * a.push * 0.8;
    if (res === 'block') {
      Sfx.block(); this.spark(x, y, 'block', dir);
    } else {
      Sfx.hit(a.strong || dmg >= 10);
      this.spark(x, y, a.isSuper ? 'super' : a.strong ? 'heavy' : 'light', dir);
      this.burst(x, y, a.strong ? '#ffb000' : '#fff2a0', a.strong ? 8 : 4, false);
      if (a.strong && !a.isSuper && def.hp > 0 && !def.talk && !att.speech && Math.random() < 0.3) def.say(pickLine('hurt', this.clock), 35);
      if (def.counter && !a.isSuper) { this.popup('¡CONTRA!', def.x, def.y - 100, '#ff5a3d'); def.counter = false; }
      if (def.state === 'down' || def.state === 'ko') this.dust(def.x, 6);
      this.shake = Math.max(this.shake, a.strong ? 6 : 3);
      if (a.strong || a.isSuper) this.hype = Math.max(this.hype, 40);
      def.comboShow = 60;
      if (navigator.vibrate && this.mobile && def === this.p1) navigator.vibrate(30);
      // racha para transformarse
      if (!a.isSuper && !att.powered && att.state !== 'ko') {
        att.meter = Math.min(GAME.METER_MAX, att.meter + 1);
        if (att.meter >= GAME.METER_MAX && def.hp > 0) this.pendingTransform = att;
      }
    }
    return true;
  },

  overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; },

  step() {
    this.clock++;
    if (this.clock % 15 === 0 && typeof Music !== 'undefined') {
      // la música se anima en el asalto decisivo, con poca vida o con el súper
      const A = this.p1, B = this.p2, need = GAME.ROUNDS_TO_WIN;
      let h = (A.wins === need - 1 && B.wins === need - 1) ? 0.5 : 0;
      if (Math.min(A.hp / A.maxHp, B.hp / B.maxHp) < 0.3) h += 0.4;
      if (A.powered || B.powered || this.sup) h += 0.3;
      Music.heat = Math.min(1, h);
    }
    StageArt.hazards(this);
    if (this.canAct && !this.sup && ++this.audience.idle >= GAME.CROWD_IDLE) this.react('boo', null);
    if (this.shake > 0) this.shake--;
    if (this.hype > 0) this.hype--;
    if (this.flash > 0) this.flash--;
    for (const f of [this.p1, this.p2]) { if (f.split > 0) f.split--; if (f.talk > 0 && --f.talk === 0) f.speech = null; }

    // pausa cinemática (transformación / presentación del súper)
    if (this.cine) {
      this.cine.t++;
      if (this.cine.t % 6 === 0) {
        const f = this.cine.f;
        this.particles.push({ x: f.x + (Math.random() - 0.5) * 40, y: f.y - Math.random() * 80, vx: 0, vy: -1.5, life: 20, max: 20, color: f.def.aura, size: 3 });
      }
      this.tickParticles();
      if (this.cine.t >= this.cine.dur) { const c = this.cine; this.cine = null; if (c.onEnd) c.onEnd(); }
      this.updateCamera();
      return;
    }

    this.phaseT++;
    // charla al empezar la ronda
    if (this.phase === 'fight') {
      const sd = this.round * 7 + this.p1.def.id.length * 3 + this.p2.def.id.length;
      if (this.phaseT === 2) this.p1.say(pickLine('intro', sd), 85);
      if (this.phaseT === 92) this.p2.say(pickLine('reply', sd + 5), 75);
    }
    readHumanInput(this.in1);
    this.brain.think(this.p2, this.p1, this, this.in2);
    this.in1.tick(); this.in2.tick();

    const A = this.p1, B = this.p2;
    const sup = this.sup;
    const frozen = f => sup && sup.f !== f && (sup.ctl.freezeOpp || this.freezeOppSoft) && f.state !== 'ko';
    if (!frozen(A)) A.update(this.in1, B, this);
    if (!frozen(B)) B.update(this.in2, A, this);

    if (sup) {
      sup.t++;
      sup.ctl.update(sup.t);
      if (sup.t >= sup.ctl.dur) this.endSuper();
    }

    // empuje entre cuerpos
    if (!A.hidden && !B.hidden && A.state !== 'ko' && B.state !== 'ko' && A.state !== 'down' && B.state !== 'down') {
      const ha = A.hurtbox(), hb = B.hurtbox();
      const minD = (A.bw + B.bw) / 2 - 4;
      const d = B.x - A.x;
      if (Math.abs(d) < minD && ha.y < hb.y + hb.h && ha.y + ha.h > hb.y) {
        const push = (minD - Math.abs(d)) / 2;
        const s = d === 0 ? (A.side === 0 ? -1 : 1) : Math.sign(d);
        A.x -= s * push; B.x += s * push;
        const m1 = GAME.STAGE_MARGIN + A.bw / 2, m2 = GAME.STAGE_MARGIN + B.bw / 2;
        if (A.x < m1) { B.x += m1 - A.x; A.x = m1; }
        if (B.x < m2) { A.x += m2 - B.x; B.x = m2; }
        if (A.x > GAME.W - m1) { B.x -= A.x - (GAME.W - m1); A.x = GAME.W - m1; }
        if (B.x > GAME.W - m2) { A.x -= B.x - (GAME.W - m2); B.x = GAME.W - m2; }
      }
    }

    // golpes cuerpo a cuerpo
    const hits = [];
    for (const [att, def] of [[A, B], [B, A]]) {
      const hb = att.hitbox();
      if (hb && this.overlap(hb, def.hurtbox())) hits.push([att, def, hb]);
    }
    for (const [att, def, hb] of hits) {
      att.attackHit = true;
      const a = ATTACKS[att.attack];
      const dmg = Math.round(a.dmg * att.def.stats.power * (att.powered ? 1.15 : 1));
      this.resolveHit(att, def, a, dmg, hb.x + (att.facing === 1 ? hb.w : 0), hb.y + hb.h / 2);
    }

    // proyectiles normales
    for (const p of this.projectiles) {
      if (p.owner.hitstop > 0 && p.life > 230) continue;
      p.x += p.vx; p.life--;
      if (this.clock % 2 === 0) this.particles.push({ x: p.x, y: p.y + (Math.random() * 8 - 4), vx: -p.vx * 0.2, vy: 0, life: 10, max: 10, color: p.color, size: 2 });
    }
    for (let i = 0; i < this.projectiles.length; i++) for (let j = i + 1; j < this.projectiles.length; j++) {
      const a = this.projectiles[i], b = this.projectiles[j];
      if (a.owner !== b.owner && Math.abs(a.x - b.x) < a.r + b.r && Math.abs(a.y - b.y) < a.r + b.r) {
        a.life = b.life = 0; this.burst((a.x + b.x) / 2, a.y, '#fff', 16, true); Sfx.block();
      }
    }
    for (const p of this.projectiles) {
      if (p.life <= 0) continue;
      const target = this.other(p.owner);
      const hb = target.hurtbox();
      if (!target.hidden && p.x + p.r > hb.x && p.x - p.r < hb.x + hb.w && p.y + p.r > hb.y && p.y - p.r < hb.y + hb.h) {
        if (this.resolveHit(p.owner, target, PROJECTILE_HIT, p.dmg, p.x, p.y)) { p.owner.hitstop = 0; p.life = 0; }
      }
      if (p.x < -20 || p.x > GAME.W + 20) p.life = 0;
    }
    this.projectiles = this.projectiles.filter(p => p.life > 0);

    // efectos de súper (castor, balas, birras...)
    this.fx = this.fx.filter(e => e.update(this) !== false);

    for (const f of [A, B]) {
      if (f.comboShow > 0) f.comboShow--;
      if (f.shownHp > f.hp) { if ((f.state !== 'hitstun' && f.state !== 'down') || f.shownHp - f.hp > 40) f.shownHp -= 0.6; }
      else f.shownHp = f.hp;
      if (f.powered && this.clock % 5 === 0 && !f.hidden)
        this.particles.push({ x: f.x + (Math.random() - 0.5) * 34, y: f.y - Math.random() * 70, vx: 0, vy: -1.2, life: 16, max: 16, color: f.def.aura, size: 2 });
    }
    this.tickParticles();
    this.updateCamera();
    for (const sp of this.sparks) sp.t++;
    this.sparks = this.sparks.filter(sp => sp.t < 16);
    for (const p of this.popups) p.t++;
    this.popups = this.popups.filter(p => p.t < 50);
    // rastros (imágenes residuales) al ir rápido o transformado
    for (const f of [A, B]) {
      if (this.clock % 2 === 0) {
        const fast = Math.abs(f.vx) > (f.powered ? 1.2 : 3.5) || f.state === 'super' || (f.powered && f.air);
        if (fast && !f.hidden && f.state !== 'ko') f.trail.unshift({ x: f.x, y: f.y, pose: getPose(f, this.clock), facing: f.facing });
        if (f.trail.length > 4 || (f.trail.length && !fast)) f.trail.pop();
      }
    }

    if (this.pendingTransform) {
      const f = this.pendingTransform; this.pendingTransform = null;
      if (this.phase === 'fight' && !this.sup && f.hp > 0 && this.other(f).hp > 0) this.startTransform(f);
    }
    this.updatePhase();
  },

  tickParticles() {
    for (const p of this.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life--; }
    this.particles = this.particles.filter(p => p.life > 0);
  },

  updatePhase() {
    const A = this.p1, B = this.p2;
    switch (this.phase) {
      case 'intro':
        if (this.phaseT >= 110) { this.phase = 'fight'; this.phaseT = 0; }
        break;
      case 'fight': {
        if (!this.sup) this.timer--;
        if (this.timer > 0 && this.timer <= 600 && this.timer % 60 === 0) Sfx.tick();
        const koA = A.hp <= 0, koB = B.hp <= 0;
        if (koA || koB || this.timer <= 0) {
          this.phase = 'ko'; this.phaseT = 0;
          if (koA || koB) { this.koText = 'K.O.'; this.slow = 50; this.hype = 120; Sfx.ko(); this.shake = 10; }
          else { this.koText = '¡TIEMPO!'; Sfx.bell(); }
          let w = null;
          if (koA && !koB) w = B; else if (koB && !koA) w = A;
          else if (!koA && !koB) w = A.hp / A.maxHp > B.hp / B.maxHp ? A : B.hp / B.maxHp > A.hp / A.maxHp ? B : null;
          this.roundWinner = w;
          this.react(w ? 'cheer' : 'boo', w, 185);
          if (w) w.wins++; else { A.wins++; B.wins++; }
        }
        break;
      }
      case 'ko':
        if (this.phaseT === 90) {
          if (this.sup) this.endSuper();
          for (const f of [A, B]) if (f === this.roundWinner && f.hp > 0 && !f.air) { f.state = 'win'; f.t = 0; f.vx = 0; f.say(pickLine('win', this.clock), 110); }
        }
        if (this.phaseT >= 200) {
          const need = this.run ? 1 : GAME.ROUNDS_TO_WIN;
          if (A.wins >= need || B.wins >= need) {
            this.phase = 'over'; this.phaseT = 0;
            const res = A.wins >= need && B.wins >= need ? 'draw' : A.wins >= need ? 'win' : 'lose';
            setTimeout(() => { if (this.onMatchEnd) this.onMatchEnd(res); }, 600);
          } else { this.round++; this.startRound(); }
        }
        break;
    }
  },

  loop(ts) {
    requestAnimationFrame(t => this.loop(t));
    const dt = Math.min(100, ts - (this.last || ts));
    this.last = ts;
    if (typeof FX !== 'undefined' && this.running && !this.paused) FX.perf(dt);
    if (this.running && !this.paused) {
      this.acc += dt;
      let n = 0;
      while (this.acc >= 1000 / 60 && n < 5) {
        this.acc -= 1000 / 60; n++;
        if (this.slow > 0) { this.slow--; if (this.slow % 2) continue; }
        this.step();
      }
    } else { this.acc = 0; if (!this.running) this.clock++; }
    this.render();
  },

  updateCamera() {
    const A = this.p1, B = this.p2, cam = this.cam;
    let z = 1, fx = (A.x + B.x) / 2, fy = GAME.VY + GAME.VH / 2;
    if (this.mobile) {
      // en el móvil la cámara se acerca cuando están cerca para que se vean grandes
      z = Math.max(1, Math.min(1.14, GAME.W * 0.72 / (Math.abs(A.x - B.x) + 190)));
      fy = GAME.GROUND + 4 - GAME.VH / (2 * z) * 0.86 * 1.0;
    }
    if (this.sup && this.sup.t < 40) { z = Math.max(z, 1.14); fx = this.sup.f.x; fy = this.sup.f.y - 50; }
    else if (this.phase === 'ko' && this.phaseT < 120) {
      const loser = A.hp <= 0 ? A : B.hp <= 0 ? B : null;
      if (loser) { z = 1.22; fx = loser.x; fy = loser.y - 30; }
    } else if (this.cine && this.cine.f) { z = 1.18; fx = this.cine.f.x; fy = this.cine.f.y - 45; }
    cam.z += (z - cam.z) * 0.12;
    cam.x += (fx - cam.x) * 0.15;
    cam.y += (fy - cam.y) * 0.15;
  },

  camCenter() {
    const c = this.cam, z = c.z;
    const hw = GAME.W / (2 * z), hh = GAME.VH / (2 * z);
    return [Math.max(hw, Math.min(GAME.W - hw, c.x)), Math.max(hh, Math.min(GAME.H - hh, c.y))];
  },

  applyCamera(ctx) {
    const z = this.cam.z, [cx, cy] = this.camCenter();
    ctx.translate(GAME.W / 2, GAME.VH / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
  },

  drawSpeedLines(ctx, f, k) {
    ctx.save();
    ctx.globalAlpha = 0.5 * k;
    ctx.strokeStyle = '#ffffff';
    const cx = GAME.W / 2, cy = GAME.VH / 2;
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 + (this.clock % 7) * 0.05;
      const r0 = 150 + ((i * 37 + this.clock * 9) % 60), r1 = 320;
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke();
    }
    ctx.restore();
  },

  drawFighterFull(ctx, f) {
    if (f.hidden) return;
    // imágenes residuales
    f.trail.forEach((tr, i) => {
      const ghost = Object.assign({}, f, { x: tr.x, y: tr.y, facing: tr.facing, flash: 0, invuln: 0 });
      drawFighter(ctx, ghost, this.clock, { pose: tr.pose, ghost: true, alpha: 0.3 - i * 0.07, colors: ghostColors(f.powered ? f.def.aura : '#8fd0ff') });
    });
    drawTwin(ctx, f, this.clock, { alpha: 0.95 });
    if (f.split > 0) {
      // partido en dos (Javito)
      const k = Math.min(1, (70 - f.split) / 10) * 6;
      const cut = f.y - 40;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, GAME.W, cut); ctx.clip(); ctx.translate(-k * f.facing, -k); drawFighter(ctx, f, this.clock); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(0, cut, GAME.W, GAME.H); ctx.clip(); ctx.translate(k * f.facing, 0); drawFighter(ctx, f, this.clock); ctx.restore();
      ctx.fillStyle = '#ff2a4a'; ctx.fillRect(f.x - 14, cut - 1, 28, 2);
    } else drawFighter(ctx, f, this.clock);
  },

  render() {
    const ctx = this.ctx;
    ctx.setTransform(GAME.RES, 0, 0, GAME.RES, 0, 0);
    ctx.save();
    if (this.shake > 0) ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    if (this.running && this.p1) this.applyCamera(ctx); else ctx.translate(0, -GAME.VY);
    const sid = this.running ? this.stageId : (UI.menuStage || STAGES[0].id);
    drawStage(ctx, sid, this.clock, this.hype);
    if (typeof FX !== 'undefined') { FX.setLight(sid); FX.stageLight(ctx, sid, this.clock); }
    if (this.running && this.p1 && this.sup) {
      // fondo oscurecido durante el ataque secreto
      ctx.fillStyle = `rgba(10,0,20,${Math.min(0.55, this.sup.t / 20)})`; ctx.fillRect(-50, -50, GAME.W + 100, GAME.H + 100);
    }
    if (this.running && this.p1) {
      const front = this.sup ? this.sup.f : (this.p2.state === 'attack' ? this.p2 : this.p1);
      if (typeof FX !== 'undefined') for (const f of [this.p1, this.p2]) { FX.shadow(ctx, f); FX.reflect(ctx, f, this.clock, sid); }
      for (const f of [this.other(front), front]) this.drawFighterFull(ctx, f);
      for (const e of this.fx) e.draw(ctx, this.clock);
      if (this.sup) this.sup.ctl.draw(ctx, this.clock, this.sup.t);
      for (const p of this.projectiles) drawProjectile(ctx, p, this.clock);
      drawParticles(ctx, this.particles);
      for (const sp of this.sparks) drawSpark(ctx, sp);
      for (const p of this.popups) outlinedText(ctx, p.text, p.x, p.y - p.t * 0.6, p.t < 6 ? 10 + (6 - p.t) * 2 : 10, p.color, '#000', 'center', 3);
    }
    ctx.restore();
    if (typeof FX !== 'undefined') FX.post(ctx, sid, this.clock, this.hype);

    if (!this.running || !this.p1) return;
    if (this.sup && this.sup.t < 45) this.drawSpeedLines(ctx, this.sup.f, 1 - this.sup.t / 45);
    if (this.cine) this.drawCine(ctx);
    drawHUD(ctx, this);
    if (this.run) {
      const boss = this.run.wave % GAME.WAVE_BOSS === 0;
      outlinedText(ctx, (boss ? 'JEFE ' : 'OLEADA ') + this.run.wave, 240, 40, 8, boss ? '#ff9251' : '#79f4ff', '#080617', 'center', 2);
    }
    if (this.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${this.flash / 10})`; ctx.fillRect(0, 0, GAME.W, GAME.VH); }
    if (this.phase === 'intro') {
      if (this.phaseT < 65) drawBanner(ctx, this.run ? 'OLEADA ' + this.run.wave : `RONDA ${this.round}`, this.phaseT / 65);
      else drawBanner(ctx, '¡PELEA!', (this.phaseT - 65) / 45, '#ffffff', '#ff3b3b', 52);
    } else if (this.phase === 'ko' || this.phase === 'over') {
      const t = this.phase === 'over' ? 999 : this.phaseT;
      if (t < 110) drawBanner(ctx, this.koText, t / 110, '#ff6b6b', '#b30000', 60);
      else {
        const w = this.roundWinner;
        const txt = w ? `¡GANA ${displayName(w)}!` : 'EMPATE';
        drawBanner(ctx, txt, Math.min(1, (t - 110) / 60), '#fff27a', '#ff7a00', 30);
      }
    }
    // bocadillos encima de todo (con la cámara aplicada a mano)
    for (const f of [this.p1, this.p2]) {
      if (!(f.talk > 0 && f.speech) || f.hidden) continue;
      const [x, y] = this.toScreen(f.x, f.y - 104 * f.def.build.h);
      speech(ctx, x, Math.max(20, y), f.speech);
    }
  },

  toScreen(x, y) {
    const z = this.cam.z, [cx, cy] = this.camCenter();
    return [(x - cx) * z + GAME.W / 2, (y - cy) * z + GAME.VH / 2];
  },

  drawCine(ctx) {
    const c = this.cine, f = c.f, k = c.t / c.dur;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, GAME.W, GAME.VH);
    if (c.type === 'transform') {
      ctx.save(); this.applyCamera(ctx);
      // rayos
      if (c.t % 10 < 3) {
        ctx.strokeStyle = f.def.aura; ctx.lineWidth = 2;
        ctx.beginPath(); let x = f.x + (Math.random() - 0.5) * 60; ctx.moveTo(x, 0);
        for (let y = 0; y < f.y; y += 20) { x += (Math.random() - 0.5) * 24; ctx.lineTo(x, y); }
        ctx.stroke();
      }
      const was = f.powered; f.powered = c.t > 30 || c.t % 6 < 3;
      drawTwinIfReady(ctx, f, this.clock, c.t);
      drawFighter(ctx, f, this.clock, { pose: POSE.win });
      f.powered = was;
      ctx.restore();
      drawBanner(ctx, c.text, Math.min(1, c.t / 40), '#ffffff', f.def.aura, c.text.length > 22 ? 20 : 26);
    } else {
      // presentación del ataque secreto: la cara cruza la pantalla
      const band = 70, y = GAME.VH / 2 - band / 2 - 10;
      ctx.fillStyle = f.def.aura; ctx.fillRect(0, y, GAME.W, band);
      ctx.fillStyle = '#000'; ctx.fillRect(0, y + 3, GAME.W, band - 6);
      const slide = k < 0.2 ? (1 - k / 0.2) : 0;
      const fx = (f.side === 0 ? 90 : GAME.W - 90) + (f.side === 0 ? -1 : 1) * slide * 200;
      drawFaceIcon(ctx, f.def.faceLaugh || f.def.face, fx, y + band / 2, 66);
      outlinedText(ctx, c.text, f.side === 0 ? 150 : GAME.W - 150, y + band / 2, c.text.length > 14 ? 18 : 24, '#fff', f.def.aura, f.side === 0 ? 'left' : 'right', 4);
      ctx.save(); this.applyCamera(ctx);
      drawFighter(ctx, f, this.clock, { pose: POSE.windup });
      ctx.restore();
    }
  },
};

function drawTwinIfReady(ctx, f, clock, t) {
  if (t > 30) drawTwin(ctx, f, clock, { alpha: Math.min(1, (t - 30) / 20), pose: POSE.win });
}
