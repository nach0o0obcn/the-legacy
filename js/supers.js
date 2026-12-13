// ============================================================
//  Ataques secretos de The Legacy (modo súper). Cada uno devuelve un controlador:
//  { dur, freezeOpp, update(t), draw(ctx, clock) }
//  y puede añadir efectos duraderos a game.fx.
// ============================================================
'use strict';

const rand = (a, b) => a + Math.random() * (b - a);

// Golpe de súper: no se puede bloquear (se esquiva saltando o agachándose)
function superHit(game, att, def, dmg, o = {}) {
  const a = {
    unblockable: true, isSuper: true, level: 'mid', strong: !!o.strong,
    hitstun: o.hitstun ?? 14, blockstun: 10, push: o.push ?? 1.5, knockdown: !!o.knockdown,
  };
  const hb = def.hurtbox();
  return game.resolveHit(att, def, a, Math.round(o.maxFraction ? def.maxHp * o.maxFraction : dmg * att.def.stats.power), o.x ?? def.x, o.y ?? hb.y + hb.h * 0.4);
}

function boxHits(def, x, y, w, h) {
  const hb = def.hurtbox();
  return x < hb.x + hb.w && x + w > hb.x && y < hb.y + hb.h && y + h > hb.y;
}


function speech(ctx, x, y, text) {
  // quien habla mueve la boca
  if (typeof Game !== 'undefined' && Game.p1) for (const f of [Game.p1, Game.p2]) if (Math.abs(f.x - x) < 1) f.talkFrame = Game.clock;
  ctx.font = 'bold 9px Arial, sans-serif';
  const w = ctx.measureText(text).width + 12;
  const bx = Math.max(4, Math.min(GAME.W - w - 4, x - w / 2));
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, y - 16, w, 16, 5) : ctx.rect(bx, y - 16, w, 16); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x, y + 6); ctx.lineTo(x + 4, y); ctx.fill();
  ctx.fillStyle = '#000'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + 6, y - 8);
}


function drawDizzy(ctx, x, y, clock) {
  for (let i = 0; i < 3; i++) {
    const a = clock * 0.15 + i * Math.PI * 2 / 3;
    const sx = x + Math.cos(a) * 12, sy = y + Math.sin(a) * 3;
    ctx.fillStyle = '#ffe14a';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) { const b = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 1.4 : 3.4; ctx.lineTo(sx + Math.cos(b) * r, sy + Math.sin(b) * r); }
    ctx.fill();
  }
}


// ---------- Proyectiles genéricos de los súper ----------
// o: { x, y, vx, vy, g, dmg, r, draw(ctx, p, clock), hit: {...} }
function makeShot(game, f, opp, o) {
  const p = { x: o.x, y: o.y, vx: o.vx, vy: o.vy || 0, t: 0, r: o.r || 4 };
  return {
    update() {
      p.t++; p.vy += o.g || 0; p.x += p.vx; p.y += p.vy;
      if (o.grow) p.r += o.grow;
      if (boxHits(opp, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2)) {
        superHit(game, f, opp, o.dmg, Object.assign({ x: p.x, y: p.y }, o.hit || {}));
        if (o.splash) for (let i = 0; i < 8; i++) game.particles.push({ x: p.x, y: p.y, vx: rand(-2, 2), vy: rand(-2.5, 0.5), life: 18, max: 18, color: o.splash, size: 2 });
        return false;
      }
      return p.y < GAME.GROUND + 2 && p.x > -30 && p.x < GAME.W + 30 && p.t < 200;
    },
    draw(ctx, clock) { o.draw(ctx, p, clock); },
  };
}
function glow(ctx, x, y, r, color, core) {
  ctx.save();
  ctx.shadowColor = color; ctx.shadowBlur = 8;
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  if (core) { ctx.fillStyle = core; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.45, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function mouthOf(f) { return [f.x + f.facing * 9 * f.def.build.w, f.y - 60 * f.def.build.h]; }
function handOf(f) { return [f.x + f.facing * 24 * f.def.build.w, f.y - 46 * f.def.build.h]; }

// Wessel: verduras para el Cucumber Attack
function drawVeg(ctx, kind, x, y, rot, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  if (kind === 'pepino') {
    ctx.fillStyle = '#2f8f3a'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 3.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#58c05a'; ctx.beginPath(); ctx.ellipse(-1, -1.2, 7.5, 1.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d5e26'; for (let i = -7; i <= 7; i += 3.5) { ctx.fillRect(i, 1.2, 1, 1); ctx.fillRect(i + 1.7, -2.4, 1, 1); }
    ctx.fillStyle = '#c9b25a'; ctx.fillRect(9.4, -0.8, 1.8, 1.6);
  } else if (kind === 'zanahoria') {
    ctx.fillStyle = '#f27a1a'; ctx.beginPath(); ctx.moveTo(-4, -3.4); ctx.lineTo(9, 0); ctx.lineTo(-4, 3.4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#b4520c'; ctx.beginPath(); ctx.moveTo(0, -1.6); ctx.lineTo(1.6, -0.6); ctx.moveTo(3, 1.2); ctx.lineTo(4.6, 0.4); ctx.stroke();
    ctx.fillStyle = '#4cb443'; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-9, -3.5); ctx.lineTo(-7, 0); ctx.lineTo(-9, 3.5); ctx.closePath(); ctx.fill();
  } else if (kind === 'tomate') {
    ctx.fillStyle = '#e3342a'; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(-1.5, -1.6, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3d9a34'; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 1.4, -4 + Math.sin(a) * 0.8, 1.8, 0.7, a, 0, Math.PI * 2); ctx.fill(); }
  } else {
    ctx.fillStyle = '#8fce6a'; ctx.fillRect(-1.3, 0, 2.6, 5.5);
    ctx.fillStyle = '#2f8a2e';
    for (const [cx, cy, r] of [[-3, -1, 2.8], [0, -3, 3], [3, -1, 2.8], [0, 0, 2.6]]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#4fae45'; ctx.beginPath(); ctx.arc(-1, -3.2, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
const VEG_SPLASH = { pepino: '#7fd06a', zanahoria: '#ff9a3a', tomate: '#ff3b2a', brocoli: '#4fae45' };

function drawDino(ctx, x, y, dir, clock, run) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  const step = run ? Math.sin(clock * 0.6) : 0;
  const body = '#3fbf7f', dark = '#1f7a52', belly = '#c8f5c0';
  ctx.fillStyle = dark;
  ctx.fillRect(-10 + step * 4, -14, 8, 14); ctx.fillRect(4 - step * 4, -14, 8, 14);           // patas
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-14, -30); ctx.quadraticCurveTo(-44, -26, -52, -12); ctx.quadraticCurveTo(-30, -18, -12, -16); ctx.fill(); // cola
  ctx.beginPath(); ctx.ellipse(0, -28, 20, 16, -0.15, 0, Math.PI * 2); ctx.fill();         // cuerpo
  ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(6, -24, 10, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(16, -54, 16, 11, 0.1, 0, Math.PI * 2); ctx.fill();          // cabeza
  ctx.fillRect(8, -48, 10, 14);                                                             // cuello
  ctx.fillStyle = dark; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-16 + i * 7, -42 + i * 2 - (i > 2 ? 6 : 0)); ctx.lineTo(-12 + i * 7, -50 + i * 2 - (i > 2 ? 8 : 0)); ctx.lineTo(-8 + i * 7, -42 + i * 2 - (i > 2 ? 6 : 0)); ctx.fill(); }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(20, -58, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(21, -58, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a0e1a'; ctx.beginPath(); ctx.ellipse(26, -50, 5, 2 + Math.abs(step) * 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) ctx.fillRect(22 + i * 3, -52, 1.6, 2);
  ctx.fillStyle = dark; ctx.fillRect(14, -32, 9, 3);                                        // bracito
  ctx.restore();
}

function drawTaco(ctx, x, y, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(0, 0, 6, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#6a3a1a'; ctx.fillRect(-4.5, -2.5, 9, 2);
  ctx.fillStyle = '#5cc24a'; ctx.fillRect(-4, -4, 3, 1.6); ctx.fillRect(1, -4.2, 3, 1.6);
  ctx.fillStyle = '#e83a2a'; ctx.fillRect(-1, -4, 2, 1.6);
  ctx.restore();
}

const SUPERS = {
  // ---------- NACHO: ESCUPITAJO DE ESCORPIÓN ----------
  veneno(game, f, opp) {
    return {
      dur: 72,
      update(t) {
        f.superPose = t < 16 ? 'windup' : 'grito';
        if (t === 16) Sfx.special();
        if (t >= 18 && t <= 54 && (t - 18) % 9 === 0) {
          const [x, y] = mouthOf(f), last = t === 54;
          // apunta al pecho del rival (aunque se agache) con una parábola
          const n = Math.max(4, Math.abs(opp.x - x) / 6.4), ty = opp.y - opp.bh * 0.5;
          Sfx.whoosh();
          game.fx.push(makeShot(game, f, opp, {
            x, y, vx: f.facing * 6.4, vy: (ty - y - 0.06 * n * n / 2) / n, g: 0.06, r: last ? 5 : 3.5, dmg: last ? 6 : 3.5, splash: '#86ed56',
            hit: last ? { knockdown: true, strong: true, push: 3 } : { hitstun: 16, push: 0.6 },
            draw(ctx, p, clock) { glow(ctx, p.x, p.y, p.r, '#5fd23a', '#eaffd8'); },
          }));
        }
      },
      draw(ctx, clock, t) { if (t < 16) speech(ctx, f.x, f.y - 106, 'Ssssss!'); },
    };
  },

  // ---------- MICH: PATADA DE PUNTAS ----------
  pirueta(game, f, opp) {
    let done = false, end = 64;
    return {
      get dur() { return end; },
      update(t) {
        if (t < 12) { f.superPose = 'windup'; f.vx = 0; return; }
        f.superPose = Math.floor(t / 4) % 2 ? 'kick' : 'special';
        if (done) { f.vx *= 0.8; return; }
        f.vx = f.facing * 5.2;
        if (t % 8 === 0) Sfx.whoosh();
        if (Math.abs(opp.x - f.x) < 30 && opp.y > GAME.GROUND - 40) {
          done = true; end = t + 18; game.flash = 4;
          superHit(game, f, opp, 20, { knockdown: true, strong: true, push: 3.4 });
        }
        if (t > 52) { done = true; end = t + 8; }
      },
      draw(ctx, clock, t) {
        if (t < 12) return;
        ctx.save(); ctx.strokeStyle = '#ff9ed7'; ctx.lineWidth = 2; ctx.globalAlpha = 0.8;
        for (let i = 0; i < 3; i++) {
          const a = clock * 0.5 + i * 2.1;
          ctx.beginPath(); ctx.ellipse(f.x, f.y - 40, 22, 7, 0, a, a + 2); ctx.stroke();
        }
        ctx.restore();
      },
    };
  },

  // ---------- ANAIS: MILK BLAST ----------
  leche(game, f, opp) {
    const reach = 150;
    return {
      dur: 84,
      update(t) {
        f.superPose = t < 12 ? 'windup' : 'special';
        if (t === 12) Sfx.special();
        if (t >= 12 && t <= 76) {
          const [x, y] = handOf(f);
          game.particles.push({ x: x + f.facing * rand(0, reach), y: y + rand(-3, 3), vx: f.facing * rand(1, 3), vy: rand(-0.6, 0.6), life: 14, max: 14, color: '#fffaf0', size: 2 });
          if ((t - 16) % 12 === 0 && boxHits(opp, Math.min(x, x + f.facing * reach), y - 6, reach, 12)) {
            superHit(game, f, opp, 5, { hitstun: 16, push: 0.9, x: opp.x, y });
          }
        }
      },
      draw(ctx, clock, t) {
        if (t < 12 || t > 76) return;
        const [x, y] = handOf(f);
        ctx.save(); ctx.strokeStyle = '#fffdf5'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let i = 1; i <= 10; i++) ctx.lineTo(x + f.facing * reach * i / 10, y + Math.sin(clock * 0.6 + i) * 2.5);
        ctx.stroke(); ctx.restore();
        if (t < 40) speech(ctx, f.x, f.y - 106, 'Snack time!');
      },
    };
  },

  // ---------- WESSEL: CUCUMBER ATTACK (lluvia de verduras y pepino gigante al final) ----------
  verduras(game, f, opp) {
    const kinds = ['zanahoria', 'tomate', 'pepino', 'brocoli', 'zanahoria', 'tomate'];
    return {
      dur: 96,
      update(t) {
        f.superPose = t < 14 ? 'windup' : (t >= 70 && t < 80 ? 'windup' : (t % 10 < 5 ? 'punch' : 'windup'));
        const throwT = (t - 14) / 9;
        if (t >= 14 && t <= 59 && Number.isInteger(throwT)) {
          const [x, y] = handOf(f), kind = kinds[throwT % kinds.length];
          // parábola hacia el pecho del rival (aunque se agache)
          const vx = 5.6, n = Math.max(5, Math.abs(opp.x - x) / vx), ty = opp.y - opp.bh * 0.5, g = 0.12;
          Sfx.whoosh();
          game.fx.push(makeShot(game, f, opp, {
            x, y: y - 6, vx: f.facing * vx, vy: (ty - (y - 6) - g * n * n / 2) / n, g, r: 5, dmg: 3.5, splash: VEG_SPLASH[kind],
            hit: { hitstun: 18, push: 0.7 },
            draw(ctx, p) { drawVeg(ctx, kind, p.x, p.y, p.t * 0.35 * f.facing); },
          }));
        }
        if (t === 80) {
          // el pepino gigante: recto y girando
          const [x, y] = handOf(f);
          Sfx.special(); game.shake = 5;
          game.fx.push(makeShot(game, f, opp, {
            x, y: Math.min(y - 4, opp.y - opp.bh * 0.5), vx: f.facing * 7.5, r: 11, dmg: 9, splash: '#7fd06a',
            hit: { knockdown: true, strong: true, push: 3.2 },
            draw(ctx, p) { drawVeg(ctx, 'pepino', p.x, p.y, p.t * 0.5 * f.facing, 2.6); },
          }));
        }
      },
      draw(ctx, clock, t) {
        if (t < 30) speech(ctx, f.x, f.y - 106, 'CUCUMBER ATTACK!');
        else if (t >= 66 && t < 86) speech(ctx, f.x, f.y - 106, 'Eat your veggies!');
        if (t >= 66 && t < 80) drawVeg(ctx, 'pepino', handOf(f)[0], handOf(f)[1] - 12, -0.4 * f.facing, 2.6);
      },
    };
  },

  // ---------- PAUL: SOLO DE ROCK (paraliza hasta terminar el canto) ----------
  rock(game, f, opp) {
    const notes = [];
    return {
      dur: 150, freezeOpp: true,
      update(t) {
        f.superPose = t < 128 ? 'special' : 'kick';
        if (t % 10 === 0 && t < 120) { Sfx.tick(); notes.push({ x: f.x + f.facing * 20, y: f.y - 50, t: 0 }); }
        for (const n of notes) { n.t++; n.x += (opp.x - n.x) * 0.05; n.y += (opp.y - 80 - n.y) * 0.05 + Math.sin(n.t * 0.3); }
        if (t === 130) { game.flash = 6; game.shake = 10; superHit(game, f, opp, 20, { knockdown: true, strong: true, push: 3 }); }
      },
      draw(ctx, clock, t) {
        // guitarra
        const gx = f.x + f.facing * 8, gy = f.y - 40;
        ctx.save(); ctx.translate(gx, gy); ctx.scale(f.facing, 1); ctx.rotate(-0.5);
        ctx.fillStyle = '#d8262a'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(6, -1.2, 22, 2.4); ctx.fillStyle = '#111'; ctx.fillRect(26, -2.4, 5, 4.8);
        ctx.restore();
        ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center';
        for (const n of notes) if (n.t < 60) { ctx.fillStyle = n.t % 20 < 10 ? '#ff573f' : '#ffe14a'; ctx.fillText(n.t % 2 ? '♪' : '♫', n.x, n.y); }
        if (t < 128) drawDizzy(ctx, opp.x, opp.y - 92 * opp.def.build.h, clock);
        if (t < 70) speech(ctx, f.x, f.y - 106, '♪ This one\'s for you! ♪');
      },
    };
  },

  // ---------- ANASTASIA: ONDA DE VIOLA ----------
  viola(game, f, opp) {
    return {
      dur: 76,
      update(t) {
        f.superPose = 'special';
        if (t === 10) Sfx.special();
        if (t === 16 || t === 32 || t === 48) {
          const [x, y] = handOf(f);
          game.fx.push(makeShot(game, f, opp, {
            x, y: y - 4, vx: f.facing * 4.6, r: 5, grow: 0.12, dmg: 7, splash: '#be9bff',
            hit: t === 48 ? { knockdown: true, strong: true, push: 2.6 } : { hitstun: 18, push: 1.2 },
            draw(ctx, p) {
              ctx.save(); ctx.strokeStyle = '#be9bff'; ctx.shadowColor = '#be9bff'; ctx.shadowBlur = 6;
              for (let k = 0; k < 3; k++) { ctx.lineWidth = 2 - k * 0.5; ctx.beginPath(); ctx.arc(p.x - f.facing * k * 4, p.y, p.r + k * 3, -1, 1); if (f.facing < 0) { ctx.beginPath(); ctx.arc(p.x - f.facing * k * 4, p.y, p.r + k * 3, Math.PI - 1, Math.PI + 1); } ctx.stroke(); }
              ctx.restore();
            },
          }));
        }
      },
      draw(ctx, clock, t) {
        const gx = f.x + f.facing * 6, gy = f.y - 58;
        ctx.save(); ctx.translate(gx, gy); ctx.scale(f.facing, 1); ctx.rotate(0.4);
        ctx.fillStyle = '#8a4a1e'; ctx.beginPath(); ctx.ellipse(0, 0, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ddd'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-10, -6 + Math.sin(clock * 0.8) * 3); ctx.lineTo(14, 4); ctx.stroke();
        ctx.restore();
      },
    };
  },

  // ---------- LUUK: DINO LUUK (lanza al rival por el aire) ----------
  dino(game, f, opp) {
    let done = false, end = 90, x = f.x;
    return {
      get dur() { return end; },
      update(t) {
        f.superPose = 'idle';
        if (t === 14) { f.hidden = true; Sfx.special(); game.burst(f.x, f.y - 30, '#68eea6', 16, true); }
        if (t < 24) { f.vx = 0; x = f.x; return; }
        if (done) { f.vx = 0; return; }
        f.vx = f.facing * 4.6; x = f.x;
        if (t % 10 === 0) { game.shake = 3; Sfx.land(); }
        if (Math.abs(opp.x - f.x) < 34) {
          done = true; end = t + 30; game.flash = 6;
          if (superHit(game, f, opp, 30, { knockdown: true, strong: true, push: 3.6 })) opp.vy = -8.5;
        }
        if (t > 80) { done = true; end = t + 4; }
      },
      draw(ctx, clock, t) {
        if (t < 14) { speech(ctx, f.x, f.y - 90, 'GRRRR!'); return; }
        drawDino(ctx, f.x, f.y, f.facing, clock, t >= 24 && !done);
        if (t < 40) speech(ctx, f.x, f.y - 74, 'ROAAAR!');
      },
      onEnd() { f.hidden = false; },
    };
  },

  // ---------- EMMA: MIRADA DE ÁNGEL ----------
  angel(game, f, opp) {
    return {
      dur: 150, freezeOpp: true,
      update(t) {
        f.superPose = 'idle';
        f.eyesGlow = t > 10 && t < 140;
        if (t === 36) Sfx.special();
        if (t >= 42 && t <= 132 && (t - 42) % 10 === 0) {
          const last = t === 132;
          superHit(game, f, opp, last ? 6 : 2.7, { knockdown: last, strong: last, hitstun: 12, push: last ? 3 : 0.3 });
        }
        if (t >= 40 && t <= 134 && t % 2 === 0) { const hb = opp.hurtbox(); game.burst(opp.x, hb.y + hb.h * 0.35, '#fff3b0', 2, false); }
      },
      draw(ctx, clock, t) {
        if (t < 40 || t > 134 || !f.beamEyes) return;
        const hb = opp.hurtbox(), tx = opp.x, ty = hb.y + hb.h * 0.35;
        ctx.save(); ctx.lineCap = 'round';
        f.beamEyes.forEach(([ex, ey], i) => {
          const off = (i ? 1 : -1) * 3;
          ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(tx, ty + off);
          ctx.strokeStyle = '#ffcf5999'; ctx.lineWidth = 6 + Math.sin(clock); ctx.stroke();
          ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 3; ctx.stroke();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3; ctx.stroke();
        });
        // aureola
        ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 2; ctx.shadowColor = '#ffcf59'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.ellipse(f.x, f.y - 96 * f.def.build.h, 12, 3.5, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      },
    };
  },

  // ---------- VIC: TACOS AL PESO ----------
  tacos(game, f, opp) {
    return {
      dur: 70,
      update(t) {
        f.superPose = t % 15 < 7 ? 'windup' : 'punch';
        if (t === 15 || t === 30 || t === 45) {
          const [x, y] = handOf(f), last = t === 45;
          Sfx.whoosh();
          const dist = Math.max(30, Math.abs(opp.x - x));
          game.fx.push(makeShot(game, f, opp, {
            x, y: y - 8, vx: f.facing * Math.min(6, dist / 26), vy: -3.2, g: 0.16, r: 5, dmg: last ? 8 : 6, splash: '#f2c14e',
            hit: last ? { knockdown: true, strong: true, push: 2.6 } : { hitstun: 16, push: 0.8 },
            draw(ctx, p, clock) { drawTaco(ctx, p.x, p.y, p.t * 0.3 * f.facing); },
          }));
        }
      },
      draw(ctx, clock, t) { if (t < 50) speech(ctx, f.x, f.y - 106, 'Tacos by the pound! Of what? Better not ask'); },
    };
  },
};
