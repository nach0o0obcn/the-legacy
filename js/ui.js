// ============================================================
//  Menús y navegación entre pantallas
// ============================================================
'use strict';

const $ = id => document.getElementById(id);

const UI = {
  current: null,
  mode: localStorage.getItem('mh_mode'),            // 'mobile' | 'pc' | null
  difficulty: +(localStorage.getItem('mh_diff') ?? 1),
  sel: { step: 'p1', p1: 0, p2: null, cursor: 0, o1: 0, o2: 1, outfit: 0 },
  wins: +(localStorage.getItem('mh_wins') ?? 0),
  stageIdx: 0,
  menuStage: STAGES[0].id,

  init() {
    // iPhone en Safari: la pantalla completa solo existe al añadirlo a la pantalla de inicio
    if (/iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone) {
      const tip = document.createElement('p'); tip.className = 'ios-tip';
      tip.innerHTML = 'Para jugar a <b>pantalla completa</b>: pulsa <b>Compartir</b> y luego <b>Añadir a pantalla de inicio</b>.';
      $('scr-mode').appendChild(tip);
    }
    document.querySelectorAll('[data-name]').forEach(el => el.textContent = GAME.name);
    document.title = GAME.name;
    $('version').textContent = `v${GAME.version} · ${CHARACTERS.length} luchadores · ${this.wins} victorias`;

    // primer toque: activa el audio
    const unlock = () => { Sfx.unlock(); if (!Music.song) Music.play(Game.running ? Game.stageId : '_menu'); };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('touchend', unlock, { passive: true });
    window.addEventListener('click', unlock, true);
    window.addEventListener('keydown', unlock);

    document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { this.setMode(b.dataset.mode); Sfx.confirm(); this.show('title'); });
    $('m-play').onclick = () => { Sfx.confirm(); this.goFullscreen(); this.openSelect(); };
    $('m-waves').onclick = $('rank-waves').onclick = () => { Sfx.confirm(); this.openWaves(); };
    $('waves-back').onclick = () => { Sfx.back(); this.toMenu(); };
    $('waves-start').onclick = $('rank-play').onclick = () => {
      Sfx.confirm(); this.goFullscreen(); this.openSelect(true);
    };
    $('m-ranks').onclick = $('waves-ranks').onclick = () => { Sfx.select(); this.showRanks(); };
    $('rank-menu').onclick = () => this.toMenu();
    $('rank-form').onsubmit = e => { e.preventDefault(); this.saveScore(); };
    $('m-diff').onclick = () => { this.difficulty = (this.difficulty + 1) % DIFFICULTIES.length; localStorage.setItem('mh_diff', this.difficulty); this.refreshLabels(); Sfx.select(); };
    $('m-controls').onclick = () => { Sfx.select(); this.show('controls'); };
    $('m-mode').onclick = () => { Sfx.select(); this.show('mode'); };
    $('c-back').onclick = () => { Sfx.back(); this.show('title'); };

    $('sel-back').onclick = () => this.selectBack();
    $('sel-ok').onclick = () => this.selectConfirm();
    document.querySelectorAll('#pv-outfits button').forEach(b => b.onclick = () => { this.sel.outfit = +b.dataset.o; Sfx.select(); this.refreshSelect(); });
    $('stage-back').onclick = () => this.stageKey({ code: 'Escape', preventDefault() {} });
    $('stage-ok').onclick = () => this.stageConfirm();
    $('stage-random').onclick = () => { const open = STAGES.map((_, i) => i).filter(i => this.isStageOpen(i)); this.stageIdx = open[Math.floor(Math.random() * open.length)]; this.stageConfirm(); };
    const openSt = STAGES.filter((st, i) => this.isStageOpen(i));
    this.menuStage = openSt[Math.floor(Math.random() * openSt.length)].id;

    $('r-again').onclick = () => { Sfx.confirm(); this.startFight(); };
    $('r-select').onclick = () => { Sfx.select(); this.openSelect(); };
    $('r-menu').onclick = () => { Sfx.back(); this.toMenu(); };

    $('btn-pause').onclick = () => Game.togglePause();
    $('p-resume').onclick = () => Game.togglePause();
    const musicBtn = () => { Music.setOn(!Music.on); if (Music.on && !Music.timer) Music.play(Game.running ? Game.stageId : '_menu'); this.refreshLabels(); Sfx.select(); };
    $('m-music').onclick = musicBtn; $('p-music').onclick = musicBtn;
    $('p-restart').onclick = () => { this.showPause(false); this.startFight(); };
    $('p-quit').onclick = () => { this.showPause(false); if (this.run) this.finishRun('Retirada'); else this.toMenu(); };

    $('scr-vs').onclick = () => this.vsDone && this.vsDone();
    Game.onMatchEnd = res => this.showResult(res);

    window.addEventListener('keydown', e => this.onKey(e));
    this.buildGrid();
    if (this.mode) { this.setMode(this.mode); this.show('title'); }
    else this.show('mode');
  },

  setMode(m) {
    this.mode = m;
    localStorage.setItem('mh_mode', m);
    document.body.classList.toggle('mobile', m === 'mobile');
    Game.mobile = m === 'mobile';
    this.refreshLabels();
  },

  refreshLabels() {
    $('diff-label').textContent = DIFFICULTIES[this.difficulty];
    $('mode-label').textContent = this.mode === 'mobile' ? 'MÓVIL' : 'PC';
    $('music-label').textContent = $('music-label2').textContent = Music.on ? 'SÍ' : 'NO';
    $('ctl-pc').classList.toggle('current', this.mode !== 'mobile');
    $('ctl-mobile').classList.toggle('current', this.mode === 'mobile');
  },

  show(name) {
    document.querySelectorAll('.screen:not(.overlay)').forEach(s => s.classList.remove('active'));
    if (name) $('scr-' + name).classList.add('active');
    this.current = name;
    document.body.classList.toggle('playing', !name);
    this.focusIdx = -1;
    document.querySelectorAll('button.focus').forEach(b => b.classList.remove('focus'));
  },

  showPause(on) {
    $('scr-pause').classList.toggle('active', on);
    if (!on) Game.paused = false;
    Music.duck(on);
    this.focusIdx = -1;
  },

  goFullscreen() {
    if (this.mode !== 'mobile') return;
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req && !document.fullscreenElement) {
      Promise.resolve(req.call(el)).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {});
    }
  },

  toMenu() { this.run = null; this.waves = false; Game.stop(); Music.play('_menu'); this.show('title'); },

  // ---------- Selección ----------
  buildGrid() {
    const grid = $('grid');
    grid.innerHTML = '';
    CHARACTERS.forEach((c, i) => {
      const t = document.createElement('div');
      t.className = 'tile'; t.dataset.i = i;
      const cv = document.createElement('img'); cv.src = `img/caras/${c.face}.webp?v=${GAME.version}`; cv.alt = c.name; cv.draggable = false;
      const n = document.createElement('div'); n.className = 'tname'; n.textContent = c.name;
      t.append(cv, n);
      t.onclick = () => {
        if (this.sel.cursor === i) this.selectConfirm();
        else { this.sel.cursor = i; Sfx.select(); this.refreshSelect(); }
      };
      grid.appendChild(t);
    });
    const r = document.createElement('div');
    r.className = 'tile random'; r.dataset.i = -1; r.textContent = '?';
    r.title = 'Aleatorio';
    r.onclick = () => {
      if (this.sel.cursor === -1) this.selectConfirm();
      else { this.sel.cursor = -1; Sfx.select(); this.refreshSelect(); }
    };
    grid.appendChild(r);
    for (let i = 0; i < LOCKED_SLOTS; i++) {
      const l = document.createElement('div'); l.className = 'tile locked'; l.textContent = '?'; grid.appendChild(l);
    }
  },

  openSelect(waves = false) {
    this.waves = waves; this.run = null;
    $('wave-rules').hidden = !waves;
    Game.stop(); Music.play('_menu');
    this.sel.step = 'p1';
    this.sel.outfit = this.sel.o1 || 0;
    this.sel.cursor = this.sel.p1 ?? 0;
    this.show('select');
    this.refreshSelect();
  },

  refreshSelect() {
    const s = this.sel;
    $('sel-title').textContent = this.waves ? 'OLEADAS · ELIGE TU LUCHADOR' : s.step === 'p1' ? 'ELIGE TU LUCHADOR' : 'ELIGE A TU RIVAL';
    $('sel-ok').textContent = s.step === 'p1' ? 'CONFIRMAR' : '¡A LUCHAR!';
    document.querySelectorAll('#grid .tile').forEach(t => {
      const i = +t.dataset.i;
      t.classList.toggle('sel', i === s.cursor && !t.classList.contains('locked'));
      t.classList.toggle('taken', s.step === 'p2' && i === s.p1);
    });
    const pv = $('pv-canvas');
    if (s.cursor === -1) {
      pv.getContext('2d').clearRect(0, 0, pv.width, pv.height);
      $('pv-name').textContent = 'ALEATORIO';
      $('pv-desc').textContent = 'Que decida el destino';
      $('pv-stats').innerHTML = '';
      $('pv-special').textContent = '';
      $('pv-move').textContent = '';
      return;
    }
    const c = CHARACTERS[s.cursor];
    this.pvDef = applyOutfit(c, s.outfit); this.pvFlip = s.step === 'p2'; this.pvT = 0;
    drawPortrait(pv, this.pvDef, { flip: this.pvFlip });
    this.animPreview();
    document.querySelectorAll('#pv-outfits button').forEach(b => { b.classList.toggle('on', +b.dataset.o === s.outfit); b.textContent = c.outfits[+b.dataset.o].name; });
    $('pv-name').textContent = c.name;
    $('pv-desc').textContent = c.desc;
    const bar = v => `<div class="bar"><i style="width:${Math.min(100, v * 100)}%"></i></div>`;
    $('pv-stats').innerHTML =
      `<span>VELOCIDAD</span>${bar(c.stats.speed / 1.4)}` +
      `<span>FUERZA</span>${bar(c.stats.power / 1.4)}` +
      `<span>SALTO</span>${bar(c.stats.jump / 1.3)}` +
      `<span>VIDA</span>${bar(c.stats.health / 130)}`;
    $('pv-special').textContent = c.superName + (c.junior ? ' · 80 %' : '');
    const move = SIGNATURES[c.id];
    const button = this.mode === 'mobile' ? 'P' : 'J';
    $('pv-move').textContent = move ? 'Adelante + ' + button + ' · ' + move.name : '';
  },

  selectConfirm() {
    const s = this.sel;
    let pick = s.cursor;
    if (pick === -1) {
      const pool = CHARACTERS.map((_, i) => i).filter(i => s.step === 'p1' || i !== s.p1);
      pick = pool[Math.floor(Math.random() * pool.length)];
    }
    Sfx.confirm();
    if (s.step === 'p1') {
      s.p1 = pick; s.o1 = s.cursor === -1 ? Math.floor(Math.random() * 2) : s.outfit; s.step = 'p2';
      if (this.waves) {
        this.run = { wave: 1, hits: 0, specials: 0, received: 0, rivals: [], stages: [] };
        this.nextWave();
        return;
      }
      s.cursor = s.p2 != null && s.p2 !== pick ? s.p2 : (pick + 1) % CHARACTERS.length;
      this.refreshSelect();
    } else {
      s.p2 = pick; s.o2 = s.cursor === -1 ? Math.floor(Math.random() * 2) : s.outfit;
      if (s.p2 === s.p1 && s.o2 === s.o1) s.o2 = 1 - s.o1;   // espejo: otra ropa
      this.openStages();
    }
  },

  selectBack() {
    Sfx.back();
    if (this.sel.step === 'p2') { this.sel.step = 'p1'; this.sel.cursor = this.sel.p1; this.refreshSelect(); }
    else if (this.waves) this.openWaves();
    else this.show('title');
  },

  // vista previa viva: parpadea y se presenta hablando
  animPreview() {
    if (this.pvAnim) return;
    const loop = () => {
      const pv = $('pv-canvas');
      if (!pv || !$('scr-select').classList.contains('active') || !this.pvDef) { this.pvAnim = null; return; }
      this.pvT++;
      if (this.pvT % 2 === 0) drawPortrait(pv, this.pvDef, { flip: this.pvFlip, clock: this.pvT, talk: this.pvT < 70 });
      this.pvAnim = requestAnimationFrame(loop);
    };
    this.pvAnim = requestAnimationFrame(loop);
  },

  def1() { return applyOutfit(CHARACTERS[this.sel.p1], this.sel.o1); },
  def2() { return applyOutfit(CHARACTERS[this.sel.p2], this.sel.o2); },

  // ---------- VS y combate ----------
  showVs() {
    const a = this.def1(), b = this.def2();
    drawPortrait($('vs1'), a, { full: true });
    drawPortrait($('vs2'), b, { full: true, flip: true });
    $('vs1-name').textContent = a.name;
    $('vs2-name').textContent = b.name;
    const stage = STAGES[this.stageIdx];
    $('vs-stage').textContent = this.run
      ? 'OLEADA ' + this.run.wave + (this.run.boss ? ' · JEFE' : '') + ' · ' + DIFFICULTIES[this.run.level] + ' · ' + stage.name
      : stage.name + ' · ' + stage.place;
    this.show('vs');
    Sfx.bell();
    const timer = setTimeout(() => this.vsDone && this.vsDone(), 2200);
    this.vsDone = () => { clearTimeout(timer); this.vsDone = null; this.startFight(); };
  },

  startFight() {
    this.show(null);
    const r = this.run, rival = this.def2();
    $('p-restart').hidden = !!r;
    $('p-quit').textContent = r ? 'TERMINAR OLEADAS' : 'SALIR AL MENÚ';
    if (r) {
      // Aplicar la dificultad a esta copia, sin modificar los atributos originales.
      const extra = Math.min(40, Math.max(0, r.wave - 5) * 2) + (r.boss ? 25 : 0);
      rival.stats = { ...rival.stats, health: rival.stats.health + extra };
    }
    Game.start(this.def1(), rival, r ? r.level : this.difficulty, STAGES[this.stageIdx].id, r);
  },

  openWaves() {
    this.run = null; this.waves = true;
    const best = this.readRanks()[0];
    $('waves-record').textContent = best ? 'OLEADA ' + best.wave : 'SIN MARCAS';
    $('waves-player').textContent = best ? best.name + ' · ' + best.fighter : 'Sé el primero en la tabla';
    this.show('waves');
  },

  // Oleadas sin límite. Una bolsa de rivales y otra de mundos por ciclo.
  nextWave() {
    const r = this.run;
    const take = (bag, pool, previous) => {
      if (!bag.length) bag.push(...pool);
      let i = Math.floor(Math.random() * bag.length);
      if (bag.length > 1 && bag[i] === previous) i = (i + 1) % bag.length;
      return bag.splice(i, 1)[0];
    };
    const s = this.sel;
    s.p2 = take(r.rivals, CHARACTERS.map((_, i) => i).filter(i => i !== s.p1), s.p2);
    s.o2 = Math.floor(Math.random() * 2);
    this.stageIdx = take(r.stages, STAGES.map((_, i) => i).filter(i => this.isStageOpen(i)), this.stageIdx);
    r.boss = r.wave % GAME.WAVE_BOSS === 0;
    r.level = r.wave <= 2 ? 0 : r.wave <= 4 ? 1 : 2;
    this.showVs();
  },

  finishRun(reason) {
    Game.stop(); Music.play('_menu');
    const { wave, hits, specials, received } = this.run;
    this.run = null; this.waves = false;
    this.showRanks({ wave, hits, specials, received, fighter: this.def1().name }, reason);
  },

  showRanks(score = null, reason = '') {
    this.pendingScore = score;
    this.show('rank');
    $('rank-play').textContent = score ? 'NUEVA PARTIDA' : 'JUGAR';
    $('run-summary').hidden = !score;
    $('rank-form').hidden = !score;
    $('rank-name').value = '';
    $('rank-status').textContent = '';
    if (score) {
      $('run-score').textContent = score.fighter + ' · Oleada ' + score.wave + ' · ' + reason;
      const stats = document.createElement('small');
      stats.textContent = score.hits + ' dados · ' + score.specials + ' especiales · ' + score.received + ' recibidos';
      $('run-score').append(stats);
    }
    this.scores = this.readRanks();
    this.world = false;
    this.drawRanks();
    this.loadWorld();
    if (score && this.mode === 'pc') $('rank-name').focus();
  },

  // Tabla mundial (si Firebase está configurado). Si falla, se queda la local.
  loadWorld(mine) {
    $('rank-where').textContent = Online.ready ? 'OLEADAS · CARGANDO MUNDIAL…' : 'OLEADAS · ESTE NAVEGADOR';
    if (!Online.ready) return Promise.resolve();
    const ticket = this.rankTicket = (this.rankTicket || 0) + 1;
    return Online.load().then(rows => {
      if (ticket !== this.rankTicket || this.current !== 'rank') return;
      this.world = true; this.scores = rows;
      $('rank-where').textContent = 'OLEADAS · CLASIFICACIÓN MUNDIAL';
      this.drawRanks(mine && rows.find(r => r.name === mine.name && r.wave === mine.wave && r.hits === mine.hits && r.received === mine.received));
    }).catch(() => {
      if (ticket === this.rankTicket) $('rank-where').textContent = 'OLEADAS · ESTE NAVEGADOR (SIN CONEXIÓN)';
    });
  },

  readRanks() {
    try {
      const rows = JSON.parse(localStorage.getItem('mh_waves_v1') || '[]');
      return Array.isArray(rows) ? rows.filter(row => row && typeof row.name === 'string' &&
        ['wave','hits','specials','received'].every(k => Number.isSafeInteger(row[k]) && row[k] >= 0)) : [];
    } catch { return []; }
  },

  drawRanks(mine) {
    const list = $('rank-list');
    list.replaceChildren();
    if (!this.scores.length) {
      const cell = list.insertRow().insertCell();
      cell.colSpan = 7; cell.textContent = 'Aún no hay marcas guardadas';
    }
    this.scores.forEach((s, i) => {
      const row = list.insertRow();
      if (s === mine) row.className = 'mine';
      for (const value of [i + 1, s.name, s.fighter, s.wave, s.hits, s.specials, s.received]) row.insertCell().textContent = value;
    });
    list.parentElement.parentElement.scrollTop = 0;
    list.querySelector('.mine')?.scrollIntoView({ block: 'center' });
  },

  saveScore() {
    if (!this.pendingScore) return;
    const name = $('rank-name').value.trim().slice(0, 16);
    if (!name) { $('rank-status').textContent = 'Escribe tu nombre para guardar.'; $('rank-name').focus(); return; }
    const mine = { ...this.pendingScore, name };
    const all = [...this.readRanks(), mine].sort((a,b) => b.wave - a.wave || b.hits - a.hits || a.received - b.received);
    const place = all.indexOf(mine) + 1;
    const rows = all.slice(0, GAME.RANK_LIMIT);
    try { localStorage.setItem('mh_waves_v1', JSON.stringify(rows)); }
    catch { $('rank-status').textContent = 'El navegador no ha podido guardar la partida.'; return; }
    this.pendingScore = null;
    $('rank-form').hidden = true;
    Sfx.confirm();
    if (!Online.ready) {
      this.scores = rows;
      $('rank-status').textContent = place <= GAME.RANK_LIMIT ? '¡Guardado! Puesto ' + place : 'Tu marca queda fuera de las 100 mejores.';
      this.drawRanks(mine);
      return;
    }
    $('rank-status').textContent = 'Enviando a la clasificación mundial…';
    Online.send(mine)
      .then(() => { $('rank-status').textContent = '¡Guardado en la clasificación mundial!'; return this.loadWorld(mine); })
      .catch(() => { $('rank-status').textContent = 'Sin conexión: guardado solo en este navegador (puesto ' + place + ').'; this.scores = rows; this.drawRanks(mine); });
  },

  showResult(res) {
    if (!Game.running) return;
    Game.stop();
    if (this.run) {
      if (res === 'win') {
        this.run.wave++;
        this.nextWave();
      } else this.finishRun(res === 'draw' ? 'Empate' : 'Fin de partida');
      return;
    }
    Music.play('_menu');
    const t = $('res-title');
    t.textContent = res === 'win' ? '¡VICTORIA!' : res === 'lose' ? 'DERROTA' : 'EMPATE';
    t.classList.toggle('lose', res === 'lose');
    const winner = res === 'lose' ? this.def2() : this.def1();
    drawPortrait($('res-canvas'), winner, { full: true });
    $('res-sub').textContent = res === 'win'
      ? `${winner.name} gana a ${CHARACTERS[this.sel.p2].name} (CPU ${DIFFICULTIES[this.difficulty]})`
      : res === 'lose' ? `${winner.name} te ha dado una paliza. ¿Revancha?` : 'Nadie gana esta vez';
    let unlockMsg = '';
    if (res === 'win') {
      const before = this.unlockedCount();
      this.wins++; localStorage.setItem('mh_wins', this.wins);
      const after = this.unlockedCount();
      if (after > before) unlockMsg = `🔓 ¡NUEVO MUNDO: ${STAGES[after - 1].name}!`;
    }
    $('res-unlock').textContent = unlockMsg;
    this.show('result');
  },

  // ---------- Mundos ----------
  unlockedCount() {
    const drawn = STAGES.filter(st => !st.tbd).length;
    const base = STAGES.filter(st => st.unlocked).length;
    return Math.min(drawn, base + Math.floor(this.wins / GAME.WINS_PER_UNLOCK));
  },
  isStageOpen(i) { return !STAGES[i].tbd && i < this.unlockedCount(); },

  openStages() {
    const grid = $('stage-grid');
    if (!grid.childElementCount) {
      STAGES.forEach((st, i) => {
        const t = document.createElement('div');
        t.className = 'stile'; t.dataset.i = i;
        const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180;
        if (!st.tbd) setTimeout(() => drawStageThumb(cv, st.id), 40 + i * 60);
        const n = document.createElement('div'); n.className = 'sname';
        t.append(cv, n);
        t.onclick = () => {
          if (!this.isStageOpen(i)) { Sfx.back(); return; }
          if (this.stageIdx === i) this.stageConfirm(); else { this.stageIdx = i; Sfx.select(); this.refreshStages(); }
        };
        grid.appendChild(t);
      });
    }
    if (!this.isStageOpen(this.stageIdx ?? 0)) this.stageIdx = 0;
    this.stageIdx = this.stageIdx ?? 0;
    this.show('stage');
    this.refreshStages();
  },

  refreshStages() {
    const open = this.unlockedCount();
    document.querySelectorAll('#stage-grid .stile').forEach(t => {
      const i = +t.dataset.i, st = STAGES[i];
      const ok = this.isStageOpen(i);
      t.classList.toggle('locked', !ok);
      t.classList.toggle('sel', i === this.stageIdx);
      const base = STAGES.filter(x => x.unlocked).length;
      const need = (i - base + 1) * GAME.WINS_PER_UNLOCK - this.wins;
      t.querySelector('.sname').textContent = ok ? st.name : st.tbd ? '🔒 PRÓXIMAMENTE' : `🔒 GANA ${need} COMBATE${need === 1 ? '' : 'S'}`;
    });
    const st = STAGES[this.stageIdx];
    $('stage-info').textContent = `${st.name} — ${st.place}`;
  },

  stageConfirm() { Sfx.confirm(); this.showVs(); },

  stageKey(e) {
    const k = e.code, cols = 5;
    const moves = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -cols, KeyW: -cols, ArrowDown: cols, KeyS: cols };
    if (moves[k] !== undefined) {
      let i = this.stageIdx + moves[k];
      if (i >= 0 && i < STAGES.length && this.isStageOpen(i)) { this.stageIdx = i; Sfx.select(); this.refreshStages(); }
      e.preventDefault();
    } else if (k === 'Enter' || k === 'KeyJ' || k === 'Space') { this.stageConfirm(); e.preventDefault(); }
    else if (k === 'Escape' || k === 'Backspace') { Sfx.back(); this.openSelect(); this.sel.step = 'p2'; this.sel.cursor = this.sel.p2; this.refreshSelect(); }
  },

  // ---------- Teclado en menús ----------
  onKey(e) {
    if (e.target.tagName === 'INPUT') {
      if (e.code === 'Escape') e.target.blur();
      return;
    }
    if (this.current === 'waves' && e.code === 'Escape') { this.toMenu(); return; }
    if (this.current === 'rank' && e.code === 'Escape') { this.openWaves(); return; }
    const pauseOpen = $('scr-pause').classList.contains('active');
    if (!this.current && !pauseOpen) return;
    const k = e.code;
    if (this.current === 'select' && !pauseOpen) {
      const cols = 7, total = CHARACTERS.length + 1; // + aleatorio
      let idx = this.sel.cursor === -1 ? CHARACTERS.length : this.sel.cursor;
      const moves = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -cols, KeyW: -cols, ArrowDown: cols, KeyS: cols };
      if (moves[k] !== undefined) {
        idx = Math.max(0, Math.min(total - 1, idx + moves[k]));
        this.sel.cursor = idx === CHARACTERS.length ? -1 : idx;
        Sfx.select(); this.refreshSelect(); e.preventDefault();
      } else if (k === 'Enter' || k === 'KeyJ' || k === 'Space') { this.selectConfirm(); e.preventDefault(); }
      else if (k === 'KeyK' || k === 'KeyQ' || k === 'KeyE' || k === 'Tab') { this.sel.outfit = 1 - this.sel.outfit; Sfx.select(); this.refreshSelect(); e.preventDefault(); }
      else if (k === 'Escape' || k === 'Backspace') this.selectBack();
      return;
    }
    if (this.current === 'stage' && !pauseOpen) { this.stageKey(e); return; }
    if (this.current === 'vs') { if (k === 'Enter' || k === 'Space') this.vsDone && this.vsDone(); return; }
    // navegación vertical genérica por botones
    const root = pauseOpen ? $('scr-pause') : $('scr-' + this.current);
    const btns = [...root.querySelectorAll('button')].filter(b => b.offsetParent !== null);
    if (!btns.length) return;
    const dirs = { ArrowDown: 1, KeyS: 1, ArrowRight: 1, ArrowUp: -1, KeyW: -1, ArrowLeft: -1 };
    if (dirs[k] !== undefined) {
      this.focusIdx = this.focusIdx < 0 ? 0 : (this.focusIdx + dirs[k] + btns.length) % btns.length;
      btns.forEach((b, i) => b.classList.toggle('focus', i === this.focusIdx));
      Sfx.select(); e.preventDefault();
    } else if (k === 'Enter' || k === 'KeyJ') {
      const b = btns[this.focusIdx < 0 ? 0 : this.focusIdx];
      if (b) { b.click(); e.preventDefault(); }
    } else if (k === 'Escape' && this.current === 'controls') { $('c-back').click(); }
  },
};

window.addEventListener('load', () => {
  Keyboard.init();
  Touch.init();
  Game.init();
  preloadFaces().then(() => UI.init());
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
});
