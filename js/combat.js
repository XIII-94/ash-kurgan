import {
  FORMULAS, CLASSES, CHAPTERS, CHAPTER_ENEMIES, RUNE_TYPES, EQUIPMENT_POOL, RELICS,
  GameState, getDerivedStats, saveToSlot
} from './state.js';
import { Audio } from './audio.js';
import { VFX } from './vfx.js';
import { loc, getLanguage } from './i18n.js';

const GRID = 8;

class CombatEngine {
  constructor() {
    this.active = false; this.board = []; this.selected = null;
    this.cursor = { r: 0, c: 0 }; this.busy = false; this.turnCount = 0;
    this.heroShield = 0; this.heroMana = 0; this.ultCharge = 0;
    this.heroStatuses = { burn: 0, freeze: 0, weaken: 0, vuln: 0, bleed: 0 };
    this.enemy = null; this.autoBattle = false; this.autoSpeed = 1;
    this.autoTimer = null; this.dragStart = null; this.callbacks = {}; this._boundInputs = false;
  }

  setCallbacks(cbs) { this.callbacks = cbs; }

  /** Показывает реплику героя или босса в боевом диалоговом окне */
  showDialogue(speaker, quote) {
    const bar = document.getElementById('combat-dialogue-bar');
    const spEl = document.getElementById('dialogue-speaker');
    const qEl = document.getElementById('dialogue-quote');
    if (!bar || !spEl || !qEl || !quote) return;
    bar.hidden = false;
    spEl.textContent = speaker + ':';
    qEl.textContent = quote;
  }

  startBattle(kind = 'normal', preBuff = null) {
    const run = GameState.run;
    const ch = CHAPTERS[run.chapter - 1] || CHAPTERS[0];
    const derived = getDerivedStats(run);
    const isEn = getLanguage() === 'en';

    this.active = true; this.busy = false; this.turnCount = 1; this.selected = null;
    this.heroShield = Math.min(Math.round(derived.maxHp * derived.shieldCap), derived.startShield);
    this.heroMana = (run.equipment.armor?.special === 'startMana' ? 6 : 0) + (run.relics.includes('r_w4') ? 3 : 0);
    this.ultCharge = derived.setCounts.air >= 3 ? 2 : 0;
    this.heroStatuses = { burn: 0, freeze: 0, weaken: 0, vuln: 0, bleed: 0 };

    const hpScale = FORMULAS.chapterHpScale(run.chapter) * FORMULAS.enemyHpMult;
    const atkScale = FORMULAS.chapterAtkScale(run.chapter) * FORMULAS.enemyDmgMult;
    const isBoss = kind === 'boss', isElite = kind === 'elite';
    const baseHp = isBoss ? Math.round(ch.boss.hp * 1.2) : isElite ? 180 : 135;
    const baseAtk = isBoss ? Math.round(ch.boss.atk * 1.2) : isElite ? 17 : 14;
    const maxHp = Math.round(baseHp * (isBoss ? FORMULAS.enemyHpMult : hpScale));
    const atk = Math.round(baseAtk * (isBoss ? FORMULAS.enemyDmgMult : atkScale));

    const stanceNotes = [];
    if (preBuff?.shield) { this.heroShield += preBuff.shield; stanceNotes.push(isEn ? `+${preBuff.shield} Shield` : `+${preBuff.shield} Щита`); }
    if (preBuff?.mana) { this.heroMana = Math.min(run.maxMana, this.heroMana + preBuff.mana); stanceNotes.push(isEn ? `+${preBuff.mana} Mana` : `+${preBuff.mana} Маны`); }
    if (preBuff?.atkBonus) { stanceNotes.push(isEn ? `+${preBuff.atkBonus} Atk` : `+${preBuff.atkBonus} Атаки`); }
    if (stanceNotes.length) this._log(isEn ? `Pre-battle stance active: ${stanceNotes.join(', ')}.` : `Стойка перед боем: ${stanceNotes.join(', ')}.`);
    this._lowHpSpoken = false;

    const roster = CHAPTER_ENEMIES[run.chapter] || CHAPTER_ENEMIES[1];
    const picked = isBoss ? null : (isElite
      ? roster.elite[Math.floor(Math.random() * roster.elite.length)]
      : roster.normal[Math.floor(Math.random() * roster.normal.length)]);

    this.enemy = {
      kind, isBoss,
      name: isBoss ? loc(ch.boss, 'name') : loc(picked, 'name'),
      icon: isBoss ? '👑' : (picked?.icon || '💀'),
      portrait: isBoss ? null : (picked?.portrait || (isElite ? 'enemy_elite' : 'enemy_normal')),
      bossLines: isBoss ? (isEn ? ch.boss.linesEn : ch.boss.lines) : null,
      battleCry: picked ? loc(picked, 'line') : null,
      hp: maxHp, maxHp, atk, shield: isBoss ? 15 : 0, phase: 1, cd: 2, intent: 'attack',
      statuses: { burn: 0, freeze: 0, weaken: 0, vuln: 0, poison: 0 }
    };

    // Живое диалоговое вступление
    if (isBoss && this.enemy.bossLines?.[0]) {
      this.showDialogue(this.enemy.name, this.enemy.bossLines[0]);
    } else if (this.enemy.battleCry) {
      this.showDialogue(this.enemy.name, this.enemy.battleCry);
    } else {
      const cls = CLASSES[run.classId];
      this.showDialogue(loc(cls, 'name'), loc(cls, 'quote'));
    }

    this._initBoard();
    VFX.setBoardRef(this.board, this.selected, this.cursor);
    Audio.setMusicMode(isBoss ? 'boss' : 'combat');
    document.getElementById('bg-stage')?.classList.remove('boss-rage');
    this._bindInputHandlers();
    this._log(isEn ? `Battle started: ${this.enemy.name} (${this.enemy.maxHp} HP).` : `Бой начат: ${this.enemy.name} (${this.enemy.maxHp} HP).`);
    this._syncUI();
    if (this.autoBattle) this._scheduleAutoMove();
  }

  toggleAutoBattle() {
    this.autoBattle = !this.autoBattle;
    document.getElementById('btn-autobattle')?.setAttribute('aria-pressed', String(this.autoBattle));
    if (this.autoBattle && this.active && !this.busy) this._scheduleAutoMove();
    else clearTimeout(this.autoTimer);
  }

  cycleAutoSpeed() {
    this.autoSpeed = this.autoSpeed === 1 ? 2 : this.autoSpeed === 2 ? 4 : 1;
    const btn = document.getElementById('btn-autospeed');
    if (btn) btn.textContent = `×${this.autoSpeed}`;
  }

  useSkill(idx) {
    if (!this.active || this.busy) return;
    const run = GameState.run, cls = CLASSES[run.classId], skill = cls.skills[idx];
    if (!skill || run.level < skill.unlockLvl || this.heroMana < skill.mana) return;
    this.heroMana -= skill.mana;
    const derived = getDerivedStats(run);
    Audio.playMatch(3);

    if (skill.id === 'v1') { this._damageEnemy(Math.round(derived.atk * 1.5), false); this._addHeroShield(10); }
    else if (skill.id === 'v2') { this._addHeroShield(22); this.enemy.statuses.weaken = Math.max(this.enemy.statuses.weaken, 2); }
    else if (skill.id === 'v3') { this._damageEnemy(Math.round(derived.atk * 2.2), false); this.enemy.statuses.vuln = Math.max(this.enemy.statuses.vuln, 2); }
    else if (skill.id === 'v4') { this._damageEnemy(Math.round(derived.atk * 3.0), true); this.enemy.statuses.burn = Math.max(this.enemy.statuses.burn, 3); }
    else if (skill.id === 'w1') { this._damageEnemy(Math.round(derived.atk * 1.2), false); this.enemy.statuses.poison += 4; }
    else if (skill.id === 'w2') { this.enemy.statuses.freeze = 1; this._addHeroShield(10); }
    else if (skill.id === 'w3') { this._addHeroShield(16); this._healHero(14); this.enemy.statuses.poison += 3; }
    else if (skill.id === 'w4') { this._damageEnemy(Math.round(derived.atk * 2.6), true); this.enemy.statuses.poison += 6; this._healHero(16); }
    else if (skill.id === 's1') { this._damageEnemy(Math.round(derived.atk * 1.7), false, 0.35); }
    else if (skill.id === 's2') { this._damageEnemy(Math.round(derived.atk * 1.4), false); this.enemy.statuses.burn = Math.max(this.enemy.statuses.burn, 3); this.enemy.statuses.vuln = Math.max(this.enemy.statuses.vuln, 2); }
    else if (skill.id === 's3') { this._addHeroShield(16); this._healHero(12); }
    else if (skill.id === 's4') { this._damageEnemy(Math.round(derived.atk * 3.2), false); VFX.spawnLightning(3, 0, 3, 7); Audio.playLightning(); }

    const isEn = getLanguage() === 'en';
    this._log(isEn ? `Used skill: ${loc(skill, 'name')}.` : `Применено умение: ${loc(skill, 'name')}.`);
    this._syncUI(); this._checkBattleEnd();
  }

  useUltimate() {
    if (!this.active || this.busy) return;
    const run = GameState.run, derived = getDerivedStats(run), cls = CLASSES[run.classId];
    if (this.ultCharge < derived.ultNeed) return;
    this.ultCharge = 0; Audio.playLightning(); VFX.screenFlash(0.45, 140);
    this.showDialogue(loc(cls, 'name'), loc(cls, 'quote'));

    if (run.classId === 'vityaz') { this._damageEnemy(Math.round(derived.atk * 3.5), true); this._addHeroShield(25); this.enemy.statuses.vuln = 2; }
    else if (run.classId === 'vedunya') { this.enemy.statuses.freeze = 1; this.enemy.statuses.poison += 8; this._healHero(24); }
    else { for (let i = 0; i < 3; i++) this._damageEnemy(Math.round(derived.atk * 1.4), false, 0.25); this.enemy.statuses.burn = 3; }

    const ultTag = getLanguage() === 'en' ? 'ULTIMATE' : 'УЛЬТА';
    this._log(`${ultTag}: ${loc(cls, 'ultName')}!`);
    this._syncUI(); this._checkBattleEnd();
  }

  _initBoard() {
    this.board = Array.from({ length: GRID }, () => Array(GRID).fill(null));
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        let type;
        do { type = Math.floor(Math.random() * RUNE_TYPES.length); }
        while ((c >= 2 && this.board[r][c - 1].type === type && this.board[r][c - 2].type === type) || (r >= 2 && this.board[r - 1][c].type === type && this.board[r - 2][c].type === type));
        this.board[r][c] = { type, special: null, cursed: false, fallOffset: 0, fallVel: 0, bounce: 0 };
      }
    }
  }

  _bindInputHandlers() {
    if (this._boundInputs) return;
    this._boundInputs = true;
    const container = document.getElementById('board-container');
    if (!container) return;

    const getCell = (ev) => {
      const rect = container.getBoundingClientRect();
      const pt = ev.touches ? ev.touches[0] : ev;
      return {
        r: Math.max(0, Math.min(GRID - 1, Math.floor(((pt.clientY - rect.top) / rect.height) * GRID))),
        c: Math.max(0, Math.min(GRID - 1, Math.floor(((pt.clientX - rect.left) / rect.width) * GRID)))
      };
    };

    container.addEventListener('pointerdown', (ev) => {
      if (!this.active || this.busy) return;
      Audio.init();
      const cell = getCell(ev);
      this.dragStart = { ...cell, x: ev.clientX, y: ev.clientY };
      this.cursor = { ...cell };
      VFX.setBoardRef(this.board, this.selected, this.cursor);
    });
    container.addEventListener('pointermove', (ev) => {
      if (!this.dragStart || !this.active || this.busy) return;
      const dx = ev.clientX - this.dragStart.x, dy = ev.clientY - this.dragStart.y;
      if (Math.hypot(dx, dy) < 24) return;
      const nr = this.dragStart.r + (Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0);
      const nc = this.dragStart.c + (Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0);
      const from = { r: this.dragStart.r, c: this.dragStart.c };
      this.dragStart = null;
      if (nr >= 0 && nr < GRID && nc >= 0 && nc < GRID) { this.selected = null; this._attemptSwap(from, { r: nr, c: nc }); }
    });
    container.addEventListener('pointerup', () => {
      if (!this.dragStart || !this.active || this.busy) return;
      const cell = { r: this.dragStart.r, c: this.dragStart.c };
      this.dragStart = null; this._handleCellClick(cell);
    });
    container.addEventListener('keydown', (ev) => {
      if (!this.active || this.busy) return;
      if (ev.key === 'ArrowUp') { this.cursor.r = Math.max(0, this.cursor.r - 1); ev.preventDefault(); }
      else if (ev.key === 'ArrowDown') { this.cursor.r = Math.min(GRID - 1, this.cursor.r + 1); ev.preventDefault(); }
      else if (ev.key === 'ArrowLeft') { this.cursor.c = Math.max(0, this.cursor.c - 1); ev.preventDefault(); }
      else if (ev.key === 'ArrowRight') { this.cursor.c = Math.min(GRID - 1, this.cursor.c + 1); ev.preventDefault(); }
      else if (ev.key === 'Enter' || ev.key === ' ') { this._handleCellClick({ ...this.cursor }); ev.preventDefault(); }
      VFX.setBoardRef(this.board, this.selected, this.cursor);
    });
  }

  _handleCellClick(cell) {
    if (!this.selected) { this.selected = cell; Audio.playTick(); VFX.setBoardRef(this.board, this.selected, this.cursor); return; }
    if (Math.abs(this.selected.r - cell.r) + Math.abs(this.selected.c - cell.c) === 1) {
      const a = this.selected; this.selected = null; this._attemptSwap(a, cell);
    } else { this.selected = cell; Audio.playTick(); VFX.setBoardRef(this.board, this.selected, this.cursor); }
  }

  async _attemptSwap(a, b) {
    this.busy = true; VFX.setBoardRef(this.board, null, this.cursor); this._swap(a, b);
    const groups = this._findMatches();
    if (groups.length === 0) { await this._delay(160); this._swap(a, b); this.busy = false; return; }
    await this._resolveCascades(groups);
    if (this._checkBattleEnd()) return;
    await this._endHeroTurn();
    this.busy = false;
    if (this.active && this.autoBattle) this._scheduleAutoMove();
  }

  async _resolveCascades(initialGroups) {
    let groups = initialGroups, combo = 0;
    const isEn = getLanguage() === 'en';
    while (groups.length > 0 && this.active) {
      combo++;
      const comboEl = document.getElementById('combo-indicator');
      if (comboEl) { comboEl.hidden = combo < 2; comboEl.textContent = isEn ? `Combo ×${combo}` : `Комбо ×${combo}`; }
      if (combo >= 3) VFX.screenFlash(0.3, 80);
      Audio.playMatch(combo);

      const toClear = new Set(), specialsToSpawn = [];
      let bonusUltCharge = 0;
      for (const g of groups) {
        g.cells.forEach((p) => toClear.add(`${p.r},${p.c}`));
        const anchor = g.cells[0];
        if (g.cells.length >= 5) {
          bonusUltCharge += 2;
          specialsToSpawn.push({ r: anchor.r, c: anchor.c, type: g.type, special: g.isCross ? 'rainbow' : 'color' });
        } else if (g.isCross) {
          bonusUltCharge += 2;
          specialsToSpawn.push({ r: anchor.r, c: anchor.c, type: g.type, special: 'bomb' });
        } else if (g.cells.length === 4) {
          bonusUltCharge += 1;
          specialsToSpawn.push({ r: anchor.r, c: anchor.c, type: g.type, special: 'line' });
          if (GameState.run.relics.includes('r_a2')) {
            const maxM = GameState.run.maxMana + (GameState.run.relics.includes('r_w2') ? 5 : 0);
            this.heroMana = Math.min(maxM, this.heroMana + 3);
          }
        }
      }

      [...toClear].forEach((key) => {
        const [r, c] = key.split(',').map(Number), gem = this.board[r]?.[c];
        if (!gem || !gem.special) return;
        if (gem.special === 'line') { Audio.playLightning(); VFX.spawnLightning(r, 0, r, GRID - 1); for (let cc = 0; cc < GRID; cc++) toClear.add(`${r},${cc}`); }
        else if (gem.special === 'bomb') { for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (r + dr >= 0 && r + dr < GRID && c + dc >= 0 && c + dc < GRID) toClear.add(`${r + dr},${c + dc}`); }
        else if (gem.special === 'color' || gem.special === 'rainbow') {
          const targetTypes = gem.special === 'rainbow' ? [gem.type, (gem.type + 1) % RUNE_TYPES.length] : [gem.type];
          for (let rr = 0; rr < GRID; rr++) for (let cc = 0; cc < GRID; cc++) if (targetTypes.includes(this.board[rr][cc]?.type)) toClear.add(`${rr},${cc}`);
        }
      });

      const counts = [0, 0, 0, 0, 0, 0]; let cursedHits = 0;
      toClear.forEach((key) => {
        const [r, c] = key.split(',').map(Number), gem = this.board[r][c];
        if (!gem) return;
        counts[gem.type]++; if (gem.cursed) cursedHits++;
        VFX.spawnMatchBurst(r, c, RUNE_TYPES[gem.type].hex, combo);
        this.board[r][c] = null;
      });
      for (const sp of specialsToSpawn) this.board[sp.r][sp.c] = { type: sp.type, special: sp.special, cursed: false, fallOffset: 0, fallVel: 0, bounce: 0 };

      this._applyMatchEffects(counts, combo, cursedHits, bonusUltCharge);
      this._refillBoard(); this._syncUI();
      await this._delay(Math.max(110, 300 / this.autoSpeed));
      if (this.enemy.hp <= 0) break;
      groups = this._findMatches();
    }
  }

  _applyMatchEffects(counts, combo, cursedHits, bonusUltCharge = 0) {
    const run = GameState.run, derived = getDerivedStats(run);
    const isEn = getLanguage() === 'en';
    const cascadeDamp = combo === 1 ? 1 : Math.max(0.55, 1 - (combo - 1) * 0.14);
    const mult = (1 + (combo - 1) * (FORMULAS.cascadeStepBonus + (derived.cascadeBonus || 0))) * cascadeDamp;
    const prevUlt = this.ultCharge;
    this.ultCharge = Math.min(derived.ultNeed, this.ultCharge + 1 + bonusUltCharge);
    if (Math.floor(this.ultCharge / 2) > Math.floor(prevUlt / 2)) Audio.playUltTick(this.ultCharge);

    if (cursedHits > 0) {
      const dmg = cursedHits * (run.talents.includes('uti5') ? 1 : FORMULAS.cursedSelfDmg);
      run.hp = Math.max(1, run.hp - dmg);
      VFX.spawnPortraitText('hero-portrait-wrap', `-${dmg} 💀`, '#ff4d6d');
      this._log(isEn ? `Cleansed ${cursedHits} cursed rune(s) for ${dmg} backlash dmg.` : `Очищено проклятых рун: ${cursedHits} (ответный урон: ${dmg}).`);
    }

    const atkGems = counts[0] + counts[5];
    if (atkGems > 0) {
      let dmg = Math.round(derived.atk * (0.42 * atkGems) * mult);
      if (this.heroStatuses.weaken > 0) dmg = Math.round(dmg * 0.75);
      this._damageEnemy(dmg, false);
      if (combo >= 3 && (run.talents.includes('off4') || run.equipment.weapon?.special === 'comboBurn')) this.enemy.statuses.burn = Math.max(this.enemy.statuses.burn, 3);
    }
    if (counts[1] + counts[5] > 0) this.heroMana = Math.min(run.maxMana, this.heroMana + Math.round((counts[1] * 2.4 + counts[5]) * mult));
    if (counts[2] > 0) this._healHero(Math.round(counts[2] * 3.4 * mult));
    if (counts[3] > 0) this._addHeroShield(Math.round(counts[3] * 3.6 * mult));
    if (counts[4] > 0) {
      const p = Math.max(1, Math.round(counts[4] * 1.1 * derived.poisonPct));
      this.enemy.statuses.poison += p;
      VFX.spawnPortraitText('enemy-portrait-wrap', `+${p} ☠️`, '#b55cff');
    }
    this._applyElementRuneSynergy(counts, combo);
  }

  _inflictCursedRunes(count = 2) {
    let placed = 0, tries = 0;
    while (placed < count && tries < 64) {
      tries++;
      const rr = Math.floor(Math.random() * GRID), cc = Math.floor(Math.random() * GRID);
      const cell = this.board[rr]?.[cc];
      if (cell && !cell.cursed && !cell.special) {
        cell.cursed = true;
        placed++;
      }
    }
    if (placed > 0) Audio.playCurse();
    return placed;
  }

  _applyElementRuneSynergy(counts, combo) {
    const run = GameState.run;
    if (!run || !this.enemy || this.enemy.hp <= 0) return;
    const isEn = getLanguage() === 'en';
    const relics = run.relics || [];

    const fireGems = counts[0] + counts[5];
    if (fireGems >= 4 || (relics.some((id) => ['r_f1', 'r_f2', 'r_f3', 'r_f4', 'r_f5'].includes(id)) && fireGems >= 3 && combo >= 2)) {
      const burnAdd = relics.includes('r_f4') ? 3 : 2;
      this.enemy.statuses.burn = Math.max(this.enemy.statuses.burn, burnAdd);
      VFX.spawnPortraitText('enemy-portrait-wrap', isEn ? `🔥 Burn ${burnAdd}t` : `🔥 Ожог ${burnAdd}х`, '#ff7b47');
    }

    if (counts[1] >= 4) {
      const bonusMana = relics.includes('r_w2') || relics.includes('r_w4') ? 5 : 3;
      this.heroMana = Math.min(run.maxMana, this.heroMana + bonusMana);
      VFX.spawnPortraitText('hero-portrait-wrap', isEn ? `💧 +${bonusMana} Mana` : `💧 +${bonusMana} Маны`, '#3ba3f8');
      Audio.playRuneResonance();
    }

    if (counts[2] >= 4 || counts[3] >= 4) {
      const bonusShield = relics.some((id) => ['r_e1', 'r_e2', 'r_e3', 'r_e4', 'r_e5'].includes(id)) ? 12 : 8;
      this._addHeroShield(bonusShield);
      if (counts[2] >= 4) this._healHero(8);
    }

    if (counts[4] >= 4) {
      const bonusPoison = relics.includes('r_w3') ? 4 : 2;
      this.enemy.statuses.poison += bonusPoison;
      this.enemy.statuses.vuln = Math.max(this.enemy.statuses.vuln, 1);
      VFX.spawnPortraitText('enemy-portrait-wrap', isEn ? `☠️ +${bonusPoison} & Vuln` : `☠️ +${bonusPoison} и Уязв.`, '#d946ff');
      Audio.playRuneResonance();
    }
  }

  _shuffleBoardPreserveSpecials() {
    const cells = [];
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const g = this.board[r]?.[c];
        if (g) cells.push({ type: g.type, special: g.special, cursed: g.cursed });
      }
    }
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    let idx = 0;
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const item = cells[idx++];
        if (item) this.board[r][c] = { ...item, fallOffset: 0, fallVel: 0, bounce: 3 };
      }
    }
    VFX.setBoardRef(this.board, this.selected, this.cursor);
  }

  _damageEnemy(rawDmg, ignoreShield = false, bonusCrit = 0) {
    const derived = getDerivedStats(GameState.run);
    const isCrit = Math.random() < (derived.crit + bonusCrit);
    let dmg = isCrit ? Math.round(rawDmg * 1.65) : rawDmg;
    const run = GameState.run;
    if (run.talents.includes('off5') && run.hp / derived.maxHp < 0.4) dmg = Math.round(dmg * 1.25);
    if (isCrit && run.equipment.weapon?.special === 'critPoison') this.enemy.statuses.poison += 3;
    if (isCrit && derived.setCounts.fire >= 3) this.enemy.statuses.burn = Math.max(this.enemy.statuses.burn, 2);
    if (this.enemy.statuses.vuln > 0) dmg = Math.round(dmg * 1.2);
    if (!ignoreShield && this.enemy.shield > 0) { const blk = Math.min(this.enemy.shield, dmg); this.enemy.shield -= blk; dmg -= blk; }
    this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
    Audio.playHit(isCrit);
    const critWord = getLanguage() === 'en' ? 'CRIT' : 'КРИТ';
    VFX.spawnPortraitText('enemy-portrait-wrap', isCrit ? `${critWord} -${dmg}!` : `-${dmg}`, isCrit ? '#ffd166' : '#ff5e5e', isCrit);
    if (this.callbacks.onEnemyHit) this.callbacks.onEnemyHit(isCrit);
    this._checkBossPhase();
  }

  _checkBossPhase() {
    if (!this.enemy || !this.enemy.isBoss) return;
    const ratio = this.enemy.hp / this.enemy.maxHp;
    const newPhase = ratio <= 0.30 ? 3 : ratio <= 0.60 ? 2 : 1;
    if (newPhase > this.enemy.phase) {
      this.enemy.phase = newPhase; this.enemy.atk = Math.round(this.enemy.atk * 1.14); this.enemy.shield += 18;
      this._inflictCursedRunes(newPhase >= 3 ? 3 : 2);
      if (newPhase === 2) this.enemy.intent = 'attack';
      else if (newPhase === 3) { this.enemy.intent = 'attack'; this.enemy.cd = 1; }
      document.getElementById('bg-stage')?.classList.add('boss-rage');
      Audio.playPhaseShift();
      VFX.screenFlash(0.4, 140);
      const quote = this.enemy.bossLines?.[newPhase - 1];
      if (quote) this.showDialogue(this.enemy.name, quote);
      this._log(getLanguage() === 'en' ? `⚡ ${this.enemy.name} enters Phase ${newPhase}/3!` : `⚡ ${this.enemy.name} входит в Фазу ${newPhase}/3!`);
    }
  }

  _healHero(amount) {
    const run = GameState.run, derived = getDerivedStats(run);
    const fatigue = this.turnCount <= FORMULAS.fatigueStartTurn ? 1 : Math.max(FORMULAS.fatigueMin, 1 - (this.turnCount - FORMULAS.fatigueStartTurn) * FORMULAS.fatigueStep);
    const finalHeal = Math.max(1, Math.round(amount * FORMULAS.healMult * derived.healPct * fatigue));
    run.hp = Math.min(derived.maxHp, run.hp + finalHeal);
    Audio.playHeal();
    VFX.spawnPortraitText('hero-portrait-wrap', `+${finalHeal} HP`, '#38c97a');
  }

  _addHeroShield(amount) {
    const derived = getDerivedStats(GameState.run);
    const gain = Math.round(amount * FORMULAS.shieldMult * derived.shieldPct);
    const cap = Math.round(derived.maxHp * derived.shieldCap);
    const actual = Math.max(0, Math.min(cap, this.heroShield + gain) - this.heroShield);
    this.heroShield += actual;
    Audio.playShield();
    if (actual > 0) VFX.spawnPortraitText('hero-portrait-wrap', `+${actual} 🛡️`, '#f2c94c');
  }

  async _endHeroTurn() {
    const run = GameState.run, derived = getDerivedStats(run), isEn = getLanguage() === 'en';
    this.turnCount++; this.heroMana = Math.min(run.maxMana, this.heroMana + derived.manaRegen); if (run.equipment.amulet?.special === 'ultBoost') this.ultCharge = Math.min(derived.ultNeed, this.ultCharge + 1);
    if (this.enemy.statuses.burn > 0) { this.enemy.hp = Math.max(0, this.enemy.hp - (4 + derived.burnBonus)); this.enemy.statuses.burn--; }
    if (this.enemy.statuses.poison > 0) { this.enemy.hp = Math.max(0, this.enemy.hp - this.enemy.statuses.poison); this.enemy.statuses.poison = Math.max(0, this.enemy.statuses.poison - 1); }
    if (this._checkBattleEnd()) return;

    if (this.enemy.statuses.freeze > 0) {
      this.enemy.statuses.freeze--;
      if (derived.freezeDmg > 0) this.enemy.hp = Math.max(0, this.enemy.hp - derived.freezeDmg);
      this._log(isEn ? `${this.enemy.name} is frozen!` : `${this.enemy.name} заморожен!`);
    } else {
      this.enemy.cd--;
      if (this.enemy.cd <= 0) { await this._delay(220); this._executeEnemyIntent(); }
    }

    ['weaken', 'vuln'].forEach((k) => { if (this.enemy.statuses[k] > 0) this.enemy.statuses[k]--; if (this.heroStatuses[k] > 0) this.heroStatuses[k]--; });
    if (this.heroStatuses.bleed > 0) { run.hp = Math.max(0, run.hp - this.heroStatuses.bleed * 2); this.heroStatuses.bleed--; }
    this._syncUI(); this._checkBattleEnd();
  }

  _executeEnemyIntent() {
    const run = GameState.run, isEn = getLanguage() === 'en';
    let dmg = this.enemy.atk;
    if (this.enemy.statuses.weaken > 0) dmg = Math.round(dmg * 0.75);
    if (this.enemy.intent === 'shield') {
      this.enemy.shield += 16;
      this._log(isEn ? `${this.enemy.name} raises a shield (+16).` : `${this.enemy.name} укрывается щитом (+16).`);
    } else if (this.enemy.intent === 'curse') {
      const placed = this._inflictCursedRunes(2);
      this._log(isEn ? `${this.enemy.name} curses ${placed} runes on the board!` : `${this.enemy.name} проклинает рун на поле: ${placed}.`);
    } else {
      const derived = getDerivedStats(run); const blk = Math.min(this.heroShield, dmg); this.heroShield -= blk; const rem = dmg - blk; if (blk > 0 && derived.thorns > 0) this.enemy.hp = Math.max(0, this.enemy.hp - derived.thorns);
      run.hp = Math.max(0, run.hp - rem); Audio.playHit(false);
      if (rem > 0) VFX.spawnPortraitText('hero-portrait-wrap', `-${rem}`, '#ff5e5e');
      else { Audio.playBlock(); VFX.spawnPortraitText('hero-portrait-wrap', isEn ? `BLOCK (${blk})` : `БЛОК (${blk})`, '#f2c94c'); }
      if (this.callbacks.onHeroHit) this.callbacks.onHeroHit();
      const maxH = getDerivedStats(run).maxHp;
      if (!this._lowHpSpoken && run.hp > 0 && run.hp / maxH < 0.32) {
        this._lowHpSpoken = true;
        const cls = CLASSES[run.classId];
        this.showDialogue(loc(cls, 'name'), isEn ? '“Not yet... I will not fall before the Kurgan!”' : '«Ещё рано... я не паду перед Курганом!»');
      }
      this._log(isEn ? `${this.enemy.name} strikes for ${rem} dmg (blocked ${blk}).` : `${this.enemy.name} атакует: ${rem} урона (блок ${blk}).`);
    }
    const intents = ['attack', 'attack', 'shield', 'curse'];
    this.enemy.intent = intents[Math.floor(Math.random() * intents.length)];
    this.enemy.cd = 2;
  }

  _checkBattleEnd() {
    const run = GameState.run, isEn = getLanguage() === 'en';
    if (this.enemy.hp <= 0) {
      this.active = false; clearTimeout(this.autoTimer); Audio.playFatalBlow(); VFX.screenFlash(0.55, 220);
      const xpGain = this.enemy.isBoss ? 55 : this.enemy.kind === 'elite' ? 35 : 22;
      const derivedEnd = getDerivedStats(run);
      const goldGain = Math.round((this.enemy.isBoss ? 65 : 28) * (1 + derivedEnd.goldPct));
      if (derivedEnd.postBattleHeal > 0) run.hp = Math.min(derivedEnd.maxHp, run.hp + derivedEnd.postBattleHeal);
      run.xp += xpGain; run.gold += goldGain; run.stats.battlesWon++;

      let leveledUp = false, lootName = null, relicName = null;
      while (run.xp >= FORMULAS.xpToNext(run.level)) {
        run.xp -= FORMULAS.xpToNext(run.level); run.level++; run.talentPoints++; leveledUp = true;
        const cls = CLASSES[run.classId]; run.maxHp += cls.hpPerLvl; run.hp = Math.min(getDerivedStats(run).maxHp, run.hp + cls.hpPerLvl); run.atk += cls.atkPerLvl;
        Audio.playLevelUp();
        run.chronicle.push(isEn ? `Reached Level ${run.level}! Gained 1 Talent Point.` : `Достигнут ${run.level}-й уровень! Получено очко таланта.`);
      }
      if (this.enemy.kind !== 'normal' && Math.random() < 0.75) {
        const eq = EQUIPMENT_POOL[Math.floor(Math.random() * EQUIPMENT_POOL.length)];
        run.bag.push({ ...eq });
        lootName = loc(eq, 'name');
        run.chronicle.push(isEn ? `Looted gear: ${lootName}.` : `Добыто снаряжение: ${lootName}.`);
      }
      if (this.enemy.isBoss) {
        const pool = RELICS.filter((r) => !run.relics.includes(r.id) && !(run.relicBag || []).includes(r.id));
        if (pool.length) {
          const rel = pool[Math.floor(Math.random() * pool.length)];
          run.relics.push(rel.id);
          relicName = `${rel.icon} ${loc(rel, 'name')}`;
        }
        run.stats.bossesDefeated++;
        run.chronicle.push(isEn ? `Defeated boss: ${this.enemy.name}!` : `Повержен владыка главы: ${this.enemy.name}!`);
      }
      saveToSlot('auto');
      const summary = { isBoss: this.enemy.isBoss, enemyName: this.enemy.name, xpGain, goldGain, leveledUp, newLevel: run.level, lootName, relicName };
      setTimeout(() => { if (this.callbacks.onVictory) this.callbacks.onVictory(summary); }, 700);
      return true;
    }
    if (run.hp <= 0) { this.active = false; clearTimeout(this.autoTimer); if (this.callbacks.onDefeat) this.callbacks.onDefeat(); return true; }
    return false;
  }

  _findMatches() {
    const groups = [], seen = new Set();
    for (let r = 0; r < GRID; r++) {
      let c = 0;
      while (c < GRID) {
        const t0 = this.board[r][c]?.type; let len = 1;
        while (c + len < GRID && this.board[r][c + len]?.type === t0) len++;
        if (len >= 3) { const cells = Array.from({ length: len }, (_, k) => ({ r, c: c + k })); groups.push({ type: t0, cells, isCross: false }); cells.forEach((p) => seen.add(`${p.r},${p.c}`)); }
        c += len;
      }
    }
    for (let c = 0; c < GRID; c++) {
      let r = 0;
      while (r < GRID) {
        const t0 = this.board[r][c]?.type; let len = 1;
        while (r + len < GRID && this.board[r + len][c]?.type === t0) len++;
        if (len >= 3) { const cells = Array.from({ length: len }, (_, k) => ({ r: r + k, c })); groups.push({ type: t0, cells, isCross: cells.some((p) => seen.has(`${p.r},${p.c}`)) }); }
        r += len;
      }
    }
    return groups;
  }

  _refillBoard() {
    for (let c = 0; c < GRID; c++) {
      let write = GRID - 1;
      for (let r = GRID - 1; r >= 0; r--) {
        if (this.board[r][c]) { if (write !== r) { this.board[write][c] = this.board[r][c]; this.board[write][c].fallOffset = (write - r) * 56; this.board[r][c] = null; } write--; }
      }
      for (let r = write; r >= 0; r--) this.board[r][c] = { type: Math.floor(Math.random() * RUNE_TYPES.length), special: null, cursed: false, fallOffset: (write - r + 2) * 58, fallVel: 0, bounce: 0 };
    }
  }

  _scheduleAutoMove() {
    clearTimeout(this.autoTimer);
    this.autoTimer = setTimeout(() => {
      if (!this.active || this.busy || !this.autoBattle) return;
      const mv = this._findBestMove();
      if (mv) this._attemptSwap(mv.a, mv.b); else { this._shuffleBoardPreserveSpecials(); this._scheduleAutoMove(); }
    }, Math.max(120, 480 / this.autoSpeed));
  }

  _findBestMove() {
    for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const nr = r + dr, nc = c + dc; if (nr >= GRID || nc >= GRID) continue;
      this._swap({ r, c }, { r: nr, c: nc }); const ok = this._findMatches().length > 0; this._swap({ r, c }, { r: nr, c: nc });
      if (ok) return { a: { r, c }, b: { r: nr, c: nc } };
    }
    return null;
  }

  _swap(a, b) { const tmp = this.board[a.r][a.c]; this.board[a.r][a.c] = this.board[b.r][b.c]; this.board[b.r][b.c] = tmp; }
  _delay(ms) { return new Promise((res) => setTimeout(res, ms)); }
  _log(msg) { const el = document.getElementById('combat-log'); if (!el) return; const p = document.createElement('div'); p.textContent = msg; el.prepend(p); }
  _syncUI() { if (this.callbacks.onUpdateUI) this.callbacks.onUpdateUI(this); }
}

export const Combat = new CombatEngine();
