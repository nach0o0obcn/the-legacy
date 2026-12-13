// ============================================================
//  Luchador: física, estados y ataques
// ============================================================
'use strict';

// Frames a 60 fps. reach = alcance desde el frente del cuerpo.
// y/h = posición vertical de la caja de golpe respecto a los pies.
// level: 'high' (se bloquea de pie) | 'mid' | 'low' (se bloquea agachado)
const ATTACKS = {
  punch:   { startup: 4,  active: 3, recovery: 8,  dmg: 6,  reach: 22, y: -60, h: 14, hitstun: 15, blockstun: 10, push: 2.6, level: 'mid' },
  kick:    { startup: 7,  active: 4, recovery: 15, dmg: 10, reach: 32, y: -50, h: 18, hitstun: 19, blockstun: 12, push: 4.0, level: 'mid', strong: true },
  cpunch:  { startup: 4,  active: 3, recovery: 8,  dmg: 5,  reach: 22, y: -40, h: 12, hitstun: 13, blockstun: 9,  push: 2.2, level: 'mid' },
  ckick:   { startup: 8,  active: 4, recovery: 20, dmg: 9,  reach: 34, y: -12, h: 12, hitstun: 0,  blockstun: 12, push: 3.0, level: 'low', knockdown: true, strong: true },
  jpunch:  { startup: 3,  active: 8, recovery: 4,  dmg: 7,  reach: 20, y: -48, h: 20, hitstun: 16, blockstun: 10, push: 2.6, level: 'high' },
  jkick:   { startup: 5,  active: 8, recovery: 4,  dmg: 9,  reach: 26, y: -32, h: 20, hitstun: 18, blockstun: 11, push: 3.4, level: 'high', strong: true },
  special: { startup: 13, active: 1, recovery: 24, projectile: true },
};
for (const [id, move] of Object.entries(SIGNATURES)) {
  ATTACKS['firma_' + id] = {
    ...move, signature: true, active: 3, y: -move.lift - 9, h: 18,
    level: 'mid', strong: move.dmg >= 9, hitstun: 16, blockstun: 10,
  };
}
const PROJECTILE_HIT = { hitstun: 18, blockstun: 12, push: 3.2, level: 'mid', strong: true };

const WALK_SPEED = 1.55;
const JUMP_VY = 6.6;
const JUMP_VX = 2.3;

class Fighter {
  constructor(def, side) {
    this.def = def;
    this.side = side;              // 0 = izquierda (P1), 1 = derecha (P2)
    this.maxHp = def.stats.health;
    this.wins = 0;
    this.attackSerial = 0;
    this.resetRound();
  }

  resetRound() {
    this.x = this.side === 0 ? GAME.W * 0.3 : GAME.W * 0.7;
    this.y = GAME.GROUND;
    this.vx = 0; this.vy = 0;
    this.facing = this.side === 0 ? 1 : -1;
    this.hp = this.maxHp;
    this.shownHp = this.maxHp;     // barra roja retrasada
    this.state = 'idle'; this.t = 0;
    this.attack = null; this.attackHit = false;
    this.stun = 0; this.hitstop = 0; this.flash = 0; this.invuln = 0;
    this.projCooldown = 0; this.airAttacks = 0;
    this.holdBack = false; this.holdDown = false;
    this.combo = 0;
    this.meter = 0; this.powered = false; this.powerTimer = 0;
    this.superPose = null; this.lying = false;
    this.parryWin = 0; this.parryCd = 0; this.parryType = 'high'; this.prevFwd = false; this.prevDown = false;
    this.squash = 0; this.trail = []; this.counter = false;
    this.talk = 0; this.speech = null; this.talkFrame = -99;
    this.slow = 0;     // Dad Mode de Wessel: frames a media velocidad
  }

  // hablar: la boca se mueve mientras dura (sin texto = grito)
  say(text, dur = 80) { this.speech = text; this.talk = dur; }

  get air() { return this.y < GAME.GROUND - 0.01; }
  get bw() { return 24 * this.def.build.w; }
  get crouching() {
    return this.state === 'crouch' ||
      (this.state === 'attack' && (this.attack === 'cpunch' || this.attack === 'ckick')) ||
      (this.state === 'blockstun' && this.holdDown) || this.state === 'getup';
  }
  get bh() {
    if (this.state === 'down' || this.state === 'ko') return 18;
    return (this.crouching ? 52 : 76) * this.def.build.h;
  }

  hurtbox() {
    return { x: this.x - this.bw / 2, y: this.y - this.bh, w: this.bw, h: this.bh };
  }

  hitbox() {
    if (this.state !== 'attack' || this.attackHit) return null;
    const a = ATTACKS[this.attack];
    if (a.projectile) return null;
    if (this.t < a.startup || this.t >= a.startup + a.active) return null;
    const reach = a.reach * (0.85 + 0.15 * this.def.build.w);
    const front = this.x + this.facing * (this.bw / 2 - 4);
    const x0 = this.facing === 1 ? front : front - reach;
    return { x: x0, y: this.y + a.y * this.def.build.h, w: reach, h: a.h };
  }

  setState(s) { if (this.state !== s) { this.state = s; this.t = 0; } }

  startAttack(name) {
    this.state = 'attack'; this.t = 0;
    this.attack = name; this.attackHit = false;
    this.attackSerial++;
    if (!this.air) this.vx = 0;
    if (name === 'special') Sfx.special(); else Sfx.whoosh();
  }

  canBlock(level) {
    const ok = ['idle', 'walk', 'crouch', 'blockstun'].includes(this.state);
    if (!ok || !this.holdBack || this.air) return false;
    if (level === 'low') return this.holdDown;
    if (level === 'high') return !this.holdDown;
    return true;
  }

  // dir = dirección hacia la que sale empujado
  canParry(level) {
    if (this.parryWin <= 0 || this.air) return false;
    if (!['idle', 'walk', 'crouch'].includes(this.state)) return false;
    if (level === 'low') return this.parryType === 'low';
    if (level === 'high') return this.parryType === 'high';
    return true;
  }

  takeHit(a, dmg, dir) {
    if (this.invuln > 0 || this.state === 'ko') return 'miss';
    if (!a.unblockable && this.canParry(a.level)) {
      this.parryWin = 0; this.parryCd = 0;
      this.vx = 0; this.setState(this.holdDown ? 'crouch' : 'idle');
      return 'parry';
    }
    // contraataque: le pillas arrancando su ataque
    this.counter = this.state === 'attack' && ATTACKS[this.attack] && this.t < ATTACKS[this.attack].startup;
    if (this.counter && !a.isSuper) dmg = Math.round(dmg * 1.25);
    if (!a.unblockable && this.canBlock(a.level)) {
      const chip = Math.max(1, Math.round(dmg * 0.12));
      this.hp = Math.max(1, this.hp - chip);
      this.state = 'blockstun'; this.t = 0;
      this.stun = a.blockstun;
      this.vx = dir * a.push * 0.9;
      return 'block';
    }
    const wasStunned = this.state === 'hitstun' || this.state === 'down';
    this.combo = wasStunned ? this.combo + 1 : 1;
    this.hp = Math.max(0, this.hp - dmg);
    this.flash = 4;
    if (!this.powered) this.meter = 0;   // recibir daño rompe la racha
    if (this.hp <= 0) {
      this.state = 'ko'; this.t = 0;
      this.vy = -5.5; this.vx = dir * 2.6;
      this.y = Math.min(this.y, GAME.GROUND - 1);
    } else if (a.knockdown || this.air) {
      this.state = 'down'; this.t = 0; this.lying = false;
      this.vy = this.air ? -3.5 : -3; this.vx = dir * 2.2;
      this.y = Math.min(this.y, GAME.GROUND - 1);
    } else {
      this.state = 'hitstun'; this.t = 0;
      this.stun = a.hitstun;
      this.vx = dir * a.push;
    }
    return 'hit';
  }

  update(inp, opp, game) {
    if (this.hitstop > 0) { this.hitstop--; return; }
    this.t++;
    if (this.slow > 0 && this.game && this.game.canAct) this.slow--;
    if (this.flash > 0) this.flash--;
    if (this.invuln > 0) this.invuln--;
    if (this.powered && this.state !== 'super' && game.canAct && --this.powerTimer <= 0) { this.powered = false; this.meter = 0; }
    if (this.projCooldown > 0 && !game.hasProjectile(this)) this.projCooldown--;

    const toward = opp.x >= this.x ? 1 : -1;
    const h = inp.held;
    this.holdBack = toward === 1 ? h.left : h.right;
    this.holdDown = h.down;
    // parry: toca hacia delante (o abajo para golpes bajos) justo antes del golpe
    const fwdHeld = toward === 1 ? h.right : h.left;
    if (this.parryWin > 0) this.parryWin--;
    if (this.parryCd > 0) this.parryCd--;
    if (['idle', 'walk', 'crouch'].includes(this.state) && !this.air && this.parryCd === 0) {
      if (fwdHeld && !this.prevFwd) { this.parryWin = 10; this.parryType = 'high'; this.parryCd = 26; }
      else if (h.down && !this.prevDown) { this.parryWin = 10; this.parryType = 'low'; this.parryCd = 26; }
    }
    this.prevFwd = fwdHeld; this.prevDown = h.down;
    if (this.squash > 0) this.squash--;
    this.game = game;
    const canAct = game.canAct;

    switch (this.state) {
      case 'idle': case 'walk': case 'crouch': {
        this.facing = toward;
        if (!canAct) { this.vx = 0; this.setState('idle'); break; }
        const crouch = h.down;
        if (this.powered && inp.consume('special')) { game.startSuper(this); break; }
        if (inp.consume('special') && this.projCooldown === 0) { this.startAttack('special'); break; }
        if (inp.consume('kick')) { this.startAttack(crouch ? 'ckick' : 'kick'); break; }
        if (inp.consume('punch')) {
          const firma = fwdHeld && !this.holdBack && SIGNATURES[this.def.id];
          this.startAttack(crouch ? 'cpunch' : firma ? 'firma_' + this.def.id : 'punch');
          break;
        }
        if (h.up || inp.buffer.up > 0) {
          inp.buffer.up = 0;
          const dir = (h.right ? 1 : 0) - (h.left ? 1 : 0);
          this.vy = -JUMP_VY * this.def.stats.jump;
          this.vx = dir * JUMP_VX * (0.8 + 0.2 * this.def.stats.speed) * (this.slow > 0 ? 0.5 : 1);
          this.y -= 1;
          this.airAttacks = 0;
          this.setState('jump');
          Sfx.jump();
          break;
        }
        if (crouch) { this.vx = 0; this.setState('crouch'); break; }
        const dir = (h.right ? 1 : 0) - (h.left ? 1 : 0);
        const spd = WALK_SPEED * this.def.stats.speed * (dir === -toward ? 0.75 : 1) * (this.slow > 0 ? 0.5 : 1);
        this.vx = dir * spd;
        this.setState(dir ? 'walk' : 'idle');
        break;
      }
      case 'jump':
        if (canAct && this.airAttacks < 1) {
          if (inp.consume('kick')) { this.airAttacks++; this.startAttack('jkick'); }
          else if (inp.consume('punch')) { this.airAttacks++; this.startAttack('jpunch'); }
        }
        break;
      case 'attack': {
        const a = ATTACKS[this.attack];
        // Avance acelerado, sin inercia después del contacto ni al chocar con la esquina.
        if (a.signature && this.t <= a.startup) {
          this.x += this.facing * a.step * (2 * this.t - 1) / (a.startup * a.startup);
        }
        if (a.projectile && this.t === a.startup) game.spawnProjectile(this);
        if (this.t >= a.startup + a.active + a.recovery) {
          if (this.air) { this.state = 'jump'; this.t = 0; }
          else this.setState('idle');
        }
        break;
      }
      case 'hitstun': case 'blockstun':
        if (!this.air) this.vx *= 0.82;
        if (this.t >= this.stun && !this.air) this.setState(this.holdDown ? 'crouch' : 'idle');
        break;
      case 'down':
        if (this.lying) {
          this.vx = 0;
          if (this.t >= 34) { this.setState('getup'); this.invuln = 22; }
        }
        break;
      case 'getup':
        if (this.t >= 18) { this.facing = toward; this.setState('idle'); }
        break;
      case 'ko':
        if (!this.air) this.vx *= 0.85;
        break;
      case 'win':
        this.vx = 0;
        break;
      case 'super': case 'transform':
        this.facing = toward;
        break;
    }

    // ---- física ----
    if (this.air || this.vy < 0) this.vy += GAME.GRAVITY;
    this.x += this.vx;
    this.y += this.vy;
    if (this.y >= GAME.GROUND) {
      const wasAir = this.vy > 0;
      this.y = GAME.GROUND; this.vy = 0;
      if (wasAir) this.onLand();
    }
    const m = GAME.STAGE_MARGIN + this.bw / 2;
    this.x = Math.max(m, Math.min(GAME.W - m, this.x));
  }

  onLand() {
    this.squash = 7;
    if (this.game) this.game.dust(this.x, 5);
    if (this.state === 'jump' || (this.state === 'attack' && (this.attack === 'jpunch' || this.attack === 'jkick'))) {
      this.vx = 0; this.setState('idle'); Sfx.land();
    } else if (this.state === 'down' && !this.lying) {
      this.lying = true; this.t = 0; this.vx *= 0.3; Sfx.land();
    } else if (this.state === 'ko') {
      Sfx.land();
    }
  }
}
