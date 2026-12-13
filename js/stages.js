// ============================================================
//  Mundos de Ámsterdam: los fondos y la vida de The Legacy
//  Se dibujan en su espacio original de 1120 x 630 y se escalan
//  al mundo del motor (480 x 270). El suelo coincide (560 → 240).
// ============================================================
'use strict';

const STAGE_CACHE = {};   // el motor la vacía al cambiar de resolución
const LEGACY_W = 1120, LEGACY_H = 630;

const StageArt = (() => {
  const imgs = {};
  for (const st of STAGES) {
    const img = new Image();
    img.src = 'assets/escenarios/' + st.img + '.webp';
    imgs[st.id] = img;
  }
  let c = null;   // contexto en uso
  const { sin, abs } = Math;
  function box(x, y, w, h, color) { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); }
  function oval(x, y, w, h, color) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fill(); }
  function line(x, y, a, b, w, color) {
    c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); c.stroke();
  }
  function child(i, t, cry) {
    const x = 35 + i * 75, y = 459 + sin(i * 3.4) * 12;
    const skin = ['#ffc69b', '#c47c55', '#f6ad78'][i % 3];
    const hair = ['#573641', '#392638', '#f29938', '#47222c'][i % 4];
    oval(x, y, 30, 6, '#28132866');
    c.save(); c.translate(x, y);
    for (const d of [-1, 1]) { box(d * 9 - 6, -23, 12, 22, '#363456'); box(d * 10 - 8, -7, 16, 8, '#faf1d4'); }
    c.translate(0, cry ? abs(sin(t * 10 + i)) * 4 : 0);
    oval(0, -29, 20, 19, '#351937');
    oval(0, -30, 18, 17, ['#fc4877', '#298dc9', '#ffb934', '#55cb9b'][i % 4]);
    if (i % 2) for (const d of [-1, 1]) oval(d * 22, -69, 10, 11, hair);
    oval(0, -61, 26, 26, hair);
    oval(0, -56, 23, 20, skin);
    oval(-8, -76, 15, 7, hair);
    oval(0, -46, 6, cry ? 5 + sin(t * 12 + i) * 2 : 1, '#79263b');
    for (const d of [-1, 1]) {
      line(d * 7, -58, d * 14, -61, 3, '#392638');
      if (cry) box(d * 12 - 2, -56, 4, 8 + (i * 9 + t * 42) % 15, '#99ecff');
      line(d * 15, -32, d * 19, cry ? -51 : -24, 9, skin);
    }
    c.restore();
  }
  function runner(x, t, soldier) {
    const coat = soldier ? '#435157' : '#945b39';
    const step = sin(t * 14);
    oval(x, 540, 36, 6, '#10152366');
    c.save(); c.translate(x, 536 - 6 * abs(step)); c.rotate(0.17);
    for (const d of [-1, 1]) {
      const k = step * d;
      line(0, -44, 16 * k + 6, -26 - 8 * k, 12, '#191a28');
      line(16 * k + 6, -26 - 8 * k, 28 * k - 11, -5 - 12 * Math.max(0, -k), 10, '#191a28');
      line(0, -76, -20 * k, -55, 10, coat);
      line(-20 * k, -55, 8 - 25 * k, -63 - 10 * k, 8, coat);
    }
    box(-15, -84, 30, 50, coat);
    box(-15, -62, 30, 6, '#272336');
    oval(3, -96, 11, 14, '#daa17c');
    oval(1, -104, 14, 9, soldier ? '#303a43' : '#382330');
    box(-13, -104, 31, 5, '#272230');
    if (soldier) box(-15, -77, 11, 8, '#b52f32'); else box(6, -79, 6, 6, '#ffdc54');
    c.restore();
  }
  function pigeon(x, y, t, d, flying) {
    c.save(); c.translate(x, y); c.scale(d, 1);
    if (!flying) { oval(0, 10, 18, 3, '#27193877'); box(-4, 4, 8, 6, '#ca6045'); }
    line(-22, -5, -5, 0, 6, '#30354e');
    oval(0, 0, 14, 8, '#8997b1');
    oval(9, -5, 6, 9, '#276066');
    oval(10, -12, 6, 6, '#303449');
    box(12, -14, 2, 2, '#ffd56a');
    box(15, -12, 6, 3, '#fa9251');
    const w = flying ? sin(t * 22) * 23 : -4;
    line(0, 0, -13, w, 10, '#454761');
    line(-5, 0, -17, w, 5, '#bec9d8');
    c.restore();
  }

  // ---------- Peligro de Dam Square: bandadas de palomas (saltar para esquivar) ----------
  let flock = null;
  const newFlock = clock => ({ start: clock + 120 + Math.random() * 240, dir: Math.random() < 0.5 ? 1 : -1, hit: new Set() });
  const PIGEON_HIT = { unblockable: true, level: 'mid', hitstun: 14, blockstun: 0, push: 1.6, strong: false };
  function flockX(game) { return flock.dir === 1 ? (game.clock - flock.start - 66) * 12 - 50 : 1170 - (game.clock - flock.start - 66) * 12; }
  function hazards(game) {
    if (game.stageId !== 'dam' || !game.canAct) return;
    if (!flock) flock = newFlock(game.clock);
    const e = game.clock - flock.start;
    if (e < 66) return;                          // aviso de 1,1 s
    const x = flockX(game) * GAME.W / LEGACY_W;
    for (const f of [game.p1, game.p2]) {
      if (flock.hit.has(f) || f.state === 'ko' || f.invuln > 0) continue;
      if (Math.abs(f.x - x) < 17 && f.y > GAME.GROUND - 30) {
        flock.hit.add(f);
        const res = f.takeHit(PIGEON_HIT, 7, flock.dir);
        if (res === 'hit') { game.spark(f.x, f.y - 30, 'light', flock.dir); game.burst(f.x, f.y - 30, '#bec9d8', 6, false); Sfx.hit(false); }
      }
    }
    if (e > 186) flock = newFlock(game.clock);
  }
  function drawFlock(t) {
    const game = typeof Game !== 'undefined' ? Game : null;
    if (!game || !game.running || game.stageId !== 'dam' || !flock) return;
    const e = game.clock - flock.start;
    if (e < 0) return;
    if (e < 66) {
      box(405, 119, 310, 40, '#9b1224');
      c.font = 'italic 900 27px Arial'; c.textAlign = 'center'; c.fillStyle = '#fff';
      c.fillText((flock.dir === 1 ? '▶▶  ' : '') + 'JUMP!' + (flock.dir === -1 ? '  ◀◀' : ''), 560, 149);
      return;
    }
    const x = flockX(game);
    for (let i = 0; i < 9; i++) pigeon(x - flock.dir * i * 15, 527 + sin(i * 7 + t * 9) * 19, t + i, flock.dir, true);
  }

  function scene(ctx, id, t, live) {
    c = ctx;
    const img = imgs[id];
    if (img && img.naturalWidth) c.drawImage(img, 0, 0, LEGACY_W, LEGACY_H);
    else { c.fillStyle = '#1c1830'; c.fillRect(0, 0, LEGACY_W, LEGACY_H); }
    if (id === 'wallen') {
      for (let i = 0; i < 75; i++) box((i * 179 + 6 * sin(i + t * 2)) % 1120, 390 + i * 17 % 61, 17, 2, '#ff91ae55');
      box(0, 0, 1120, 380, 'rgba(255,0,65,' + (0.045 + 0.04 * sin(t * 4)) + ')');
    }
    if (id === 'dam') for (let i = 0; i < 38; i++) {
      const flying = i < 12;
      pigeon(flying ? (i * 191 + t * 95) % 1210 - 40 : i * 187 % 1100 + 8 * sin(i + t),
        flying ? 185 + 80 * sin(t + i * 4) + i * 9 : 473 + i * 37 % 55, t + i, i % 2 || flying ? 1 : -1, flying);
    }
    if (id === 'joods') {
      const x = ((t + 2) % 13) * 195 - 180;
      if (x < 1510) for (let i = 0; i < 3; i++) runner(x - [0, 212, 296][i], t + i, i > 0);
    }
    if (id === 'creche') for (let i = 0; i < 15; i++) child(i, t, live);
    if (id === 'tulpen' || id === 'ghetto') for (let i = 0; i < 42; i++) {
      const x = (i * 173 + t * (95 + i)) % 1200 - 30;
      const y = (i * 43 + t * 28) % 630 + sin(t * 3 + i) * 17;
      oval(x, y, 5, 1 + 3 * abs(sin(i + t * 5)), id === 'ghetto' ? '#ed843c' : i % 2 ? '#ff3465' : '#ffd444');
    }
    if (id === 'super' && sin(t * 3) > 0.99) box(0, 0, 1120, 630, '#b3ffff20');
  }
  return { scene, hazards, drawFlock, img: id => imgs[id], reset() { flock = null; } };
})();

function drawStage(ctx, id, clock, hype) {
  const t = clock / 60;
  ctx.save();
  ctx.scale(GAME.W / LEGACY_W, GAME.H / LEGACY_H);
  StageArt.scene(ctx, id, t, typeof Game !== 'undefined' && Game.running);
  StageArt.drawFlock(t);
  ctx.restore();
}

function drawStageThumb(canvas, id) {
  const img = StageArt.img(id);
  if (img && !img.naturalWidth) { img.addEventListener('load', () => drawStageThumb(canvas, id), { once: true }); return; }
  const g = canvas.getContext('2d');
  g.save();
  g.scale(canvas.width / LEGACY_W, canvas.height / LEGACY_H);
  StageArt.scene(g, id, 0, false);
  g.restore();
}
