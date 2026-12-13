// ============================================================
//  Cerebro de la CPU: rellena un InputState como si fuera un jugador
// ============================================================
'use strict';

const AI_LEVELS = [
  { react: 26, aggro: 0.35, block: 0.15, antiAir: 0.10, special: 0.12, punish: 0.10 }, // FÁCIL
  { react: 14, aggro: 0.55, block: 0.45, antiAir: 0.40, special: 0.25, punish: 0.40 }, // NORMAL
  { react: 7,  aggro: 0.75, block: 0.78, antiAir: 0.75, special: 0.35, punish: 0.80 }, // DIFÍCIL
];

class CpuBrain {
  constructor(level) {
    this.p = AI_LEVELS[level] || AI_LEVELS[1];
    this.level = level;
    this.timer = 20; this.intent = 'idle';
    this.press = null; this.pressT = 0; this.pressDown = false;
    this.lastThreat = -1; this.blockRoll = false;
    this.lastProj = -1; this.projRoll = 1;
    this.aaRolled = false;
  }

  pressBtn(name) {
    this.press = name === 'cpunch' ? 'punch' : name === 'ckick' ? 'kick' : name;
    this.pressDown = name === 'cpunch' || name === 'ckick';
    this.pressForward = name === 'firma';
    if (this.pressForward) this.press = 'punch';
    this.pressT = 2;
  }

  think(me, opp, game, inp) {
    const h = inp.held;
    BUTTONS.forEach(b => h[b] = false);
    if (!game.canAct) return;

    // durante el ataque secreto del rival: agacharse y retroceder
    if (opp.state === 'super' || opp.hidden) { h.down = true; h[opp.x > me.x ? 'left' : 'right'] = true; return; }
    // si está transformado, usa el ataque secreto
    if (me.powered && ['idle', 'walk', 'crouch'].includes(me.state) && Math.random() < 0.012 + 0.012 * this.level) { h.special = true; return; }

    const toward = opp.x > me.x ? 1 : -1;
    const fwd = toward === 1 ? 'right' : 'left';
    const back = toward === 1 ? 'left' : 'right';
    const dist = Math.abs(opp.x - me.x);
    const R = Math.random;

    // ---- defensa reactiva: cada ataque nuevo del rival se tira una vez ----
    if (opp.state === 'attack' && opp.attackSerial !== this.lastThreat) {
      this.lastThreat = opp.attackSerial;
      this.parryRoll = R() < [0, 0.12, 0.3][this.level ?? 1];
      this.blockRoll = !this.parryRoll && R() < this.p.block;
    }
    const proj = game.projectiles.find(p => p.owner !== me && (me.x - p.x) * p.vx > 0 && Math.abs(me.x - p.x) < 130);
    if (proj && proj.id !== this.lastProj) { this.lastProj = proj.id; this.projRoll = R(); }

    // parry: tocar hacia delante (o abajo) justo antes del impacto
    if (opp.state === 'attack' && this.parryRoll && dist < 90) {
      const a = ATTACKS[opp.attack];
      if (!a.projectile && opp.t === a.startup - 4) return;   // soltar para que el toque cuente
      if (!a.projectile && opp.t === a.startup - 3) {
        if (a.level === 'low') h.down = true; else h[fwd] = true;
        return;
      }
    }
    if (opp.state === 'attack' && this.blockRoll && dist < 95 && !ATTACKS[opp.attack].projectile) {
      h[back] = true;
      if (ATTACKS[opp.attack].level === 'low') h.down = true;
      return;
    }
    if (proj && Math.abs(me.x - proj.x) < 110) {
      if (this.projRoll < this.p.block) { h[back] = true; return; }
      if (this.projRoll < this.p.block + 0.2 && !me.air) { h.up = true; h[fwd] = true; return; }
    }

    // ---- antiaéreo ----
    if (!opp.air) this.aaRolled = false;
    else if (!this.aaRolled && dist < 75 && (opp.x - me.x) * opp.vx < 0) {
      this.aaRolled = true;
      if (R() < this.p.antiAir) this.pressBtn(R() < 0.6 ? 'kick' : 'punch');
    }

    // ---- castigar recuperación ----
    if (opp.state === 'attack') {
      const a = ATTACKS[opp.attack];
      if (opp.t > a.startup + a.active && dist < 48 && R() < this.p.punish * 0.15) this.pressBtn('punch');
    }

    // ---- botones en curso ----
    if (this.pressT > 0) {
      this.pressT--;
      h[this.press] = true;
      if (this.pressDown) h.down = true;
      if (this.pressForward) h[fwd] = true;
    }

    // ---- nueva decisión ----
    if (this.timer > 0) {
      this.timer--;
    } else {
      this.timer = this.p.react + Math.floor(R() * this.p.react);
      const r = R();
      const canShoot = me.projCooldown === 0 && !game.hasProjectile(me);
      if (dist > 150) {
        if (canShoot && r < this.p.special) this.pressBtn('special');
        else if (r < this.p.special + 0.15) this.intent = 'jumpin';
        else this.intent = 'approach';
      } else if (dist > 52) {
        if (r < this.p.aggro * 0.6) this.intent = 'approach';
        else if (canShoot && r < this.p.aggro * 0.6 + this.p.special * 0.5) this.pressBtn('special');
        else if (r < this.p.aggro * 0.6 + 0.2) this.intent = 'jumpin';
        else if (r < 0.85) this.intent = 'idle';
        else this.intent = 'retreat';
      } else {
        if (r < this.p.aggro) {
          const moves = ['punch', 'punch', 'kick', 'cpunch', 'ckick'];
          const move = SIGNATURES[me.def.id];
          const inRange = move && dist < (me.bw + opp.bw) / 2 - 4 + move.reach + move.step;
          if (inRange && R() < (dist > 40 ? 0.45 : 0.18)) this.pressBtn('firma');
          else this.pressBtn(moves[Math.floor(R() * moves.length)]);
          this.intent = 'idle';
        } else if (r < this.p.aggro + 0.15) this.intent = 'retreat';
        else this.intent = 'block';
      }
    }

    switch (this.intent) {
      case 'approach': h[fwd] = true; break;
      case 'retreat': h[back] = true; break;
      case 'block': h[back] = true; if (R() < 0.02) h.down = !h.down; break;
      case 'jumpin': h.up = true; h[fwd] = true; this.intent = 'idle'; break;
    }
  }
}
