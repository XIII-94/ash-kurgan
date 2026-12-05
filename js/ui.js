import {
  CLASSES, TALENT_TREES, RELICS, RELIC_SETS, FORMULAS,
  GameState, getDerivedStats, listSaveSlots, saveToSlot, loadFromSlot
} from './state.js';
import { Audio } from './audio.js';
import { VFX } from './vfx.js';
import { setLanguage } from './i18n.js';

let tooltipTimer = null;

export function initUI(handlers) {
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => { const m = document.getElementById(btn.getAttribute('data-close')); if (m) m.hidden = true; });
  });
  document.querySelectorAll('.mobile-collapse-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-target'));
      if (target) btn.setAttribute('aria-expanded', String(!target.classList.toggle('collapsed')));
    });
  });

  document.addEventListener('mousemove', (e) => {
    const btn = e.target.closest?.('.tilt-btn');
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    btn.style.transform = `perspective(500px) rotateX(${((e.clientY - r.top) / r.height - 0.5) * -12}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 12}deg)`;
  });
  document.addEventListener('mouseout', (e) => { const btn = e.target.closest?.('.tilt-btn'); if (btn) btn.style.transform = ''; });

  const setQ = document.getElementById('set-quality'), setM = document.getElementById('set-music'), setS = document.getElementById('set-sfx');
  const setCb = document.getElementById('set-cb'), setF = document.getElementById('set-font'), setL = document.getElementById('set-lang');
  setQ?.addEventListener('change', () => { GameState.settings.quality = setQ.value; VFX.resize(); });
  setM?.addEventListener('input', () => { GameState.settings.musicVol = Number(setM.value) / 100; document.getElementById('val-music').textContent = `${setM.value}%`; Audio.applyVolumes(); });
  setS?.addEventListener('input', () => { GameState.settings.sfxVol = Number(setS.value) / 100; document.getElementById('val-sfx').textContent = `${setS.value}%`; Audio.applyVolumes(); });
  setCb?.addEventListener('change', () => { GameState.settings.colorblind = setCb.value; document.documentElement.setAttribute('data-cb', setCb.value); });
  setF?.addEventListener('change', () => { GameState.settings.fontSize = setF.value; document.documentElement.setAttribute('data-font', setF.value); });
  setL?.addEventListener('change', () => { GameState.settings.lang = setL.value; setLanguage(setL.value); });

  document.getElementById('btn-talents')?.addEventListener('click', () => { renderTalentsModal(); openModal('modal-talents'); });
  document.getElementById('btn-gear')?.addEventListener('click', () => { renderGearModal(); openModal('modal-gear'); });
  document.getElementById('btn-chronicle')?.addEventListener('click', () => { renderChronicleModal(); openModal('modal-chronicle'); });
  document.getElementById('btn-saves')?.addEventListener('click', () => { renderSavesModal(handlers.onLoadRun); openModal('modal-saves'); });
  document.getElementById('btn-settings-hud')?.addEventListener('click', () => openModal('modal-settings'));
  document.getElementById('btn-settings-menu')?.addEventListener('click', () => openModal('modal-settings'));
}

export function openModal(id) { const m = document.getElementById(id); if (m) m.hidden = false; }

export function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  document.getElementById(screenId)?.classList.add('active');
  const hud = document.getElementById('top-hud'); if (hud) hud.hidden = screenId === 'screen-menu';
}

export function renderClassSelector(selectedId, onSelect) {
  const grid = document.getElementById('class-grid'); if (!grid) return;
  grid.innerHTML = '';
  Object.values(CLASSES).forEach((cls) => {
    const card = document.createElement('div');
    card.className = `class-card ${cls.id === selectedId ? 'selected' : ''}`;
    card.innerHTML = `<h3>${cls.icon} ${cls.name}</h3><p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:8px;">${cls.desc}</p><small>HP: ${cls.hp} · Атака: ${cls.atk} · Крит: ${Math.round(cls.crit * 100)}%</small>`;
    card.onclick = () => { Audio.playTick(); onSelect(cls.id); };
    grid.appendChild(card);
  });
}

export function updateTopHUD() {
  const run = GameState.run; if (!run) return;
  document.getElementById('hud-chapter').textContent = `Глава ${run.chapter}/10`;
  document.getElementById('hud-level').textContent = `Ур. ${run.level}`;
  document.getElementById('hud-gold').textContent = `${run.gold} 🪙`;
  document.getElementById('hud-align').textContent = `${run.align >= 0 ? '☀️' : '🔥'} ${run.align}`;
  const badge = document.getElementById('talent-pts-badge');
  if (badge) { badge.hidden = run.talentPoints <= 0; badge.textContent = String(run.talentPoints); }

  const strip = document.getElementById('map-relics-strip');
  if (strip) {
    strip.innerHTML = '';
    run.relics.forEach((rid) => {
      const r = RELICS.find((x) => x.id === rid); if (!r) return;
      const chip = document.createElement('span'); chip.className = 'relic-chip'; chip.textContent = r.icon;
      attachTooltip(chip, `${r.icon} ${r.name}`, r.desc); strip.appendChild(chip);
    });
  }
}

export function updateCombatUI(combat, onUseSkill) {
  const run = GameState.run, derived = getDerivedStats(run), cls = CLASSES[run.classId];
  document.getElementById('hero-name').textContent = `${cls.icon} ${cls.name}`;
  document.getElementById('hero-portrait').innerHTML = buildUnitSVG(cls.icon, '#e5a93c');
  document.getElementById('hero-portrait').classList.toggle('low-hp', run.hp / derived.maxHp < 0.3);
  document.getElementById('hero-shield-dome').hidden = combat.heroShield <= 0;

  setBar('hero-hp', run.hp, derived.maxHp, `${run.hp} / ${derived.maxHp}`, true);
  setBar('hero-shield', combat.heroShield, Math.round(derived.maxHp * derived.shieldCap), `Щит: ${combat.heroShield}`);
  setBar('hero-mana', combat.heroMana, run.maxMana, `Мана: ${combat.heroMana} / ${run.maxMana}`);
  const xpNeed = FORMULAS.xpToNext(run.level);
  setBar('hero-xp', run.xp, xpNeed, `XP: ${run.xp} / ${xpNeed}`);

  const fatEl = document.getElementById('fatigue-badge');
  const fatPct = combat.turnCount > FORMULAS.fatigueStartTurn ? Math.min(60, (combat.turnCount - FORMULAS.fatigueStartTurn) * 6) : 0;
  if (fatEl) { fatEl.hidden = fatPct === 0; fatEl.textContent = `Усталость лечения: -${fatPct}%`; }

  const ultBtn = document.getElementById('btn-ultimate'), ultReady = combat.ultCharge >= derived.ultNeed;
  if (ultBtn) {
    ultBtn.disabled = !ultReady;
    document.getElementById('ult-label').textContent = ultReady ? `⚡ ${cls.ultName} (ГОТОВО!)` : `${cls.ultName} (${combat.ultCharge}/${derived.ultNeed})`;
    document.getElementById('ult-bar').style.width = `${Math.min(100, (combat.ultCharge / derived.ultNeed) * 100)}%`;
  }

  const skillsBar = document.getElementById('skills-bar');
  if (skillsBar) {
    skillsBar.innerHTML = '';
    cls.skills.forEach((sk, idx) => {
      const unlocked = run.level >= sk.unlockLvl;
      const b = document.createElement('button'); b.className = 'skill-btn tilt-btn'; b.disabled = !unlocked || combat.heroMana < sk.mana;
      b.innerHTML = `<strong>${sk.name}</strong><small>${unlocked ? `${sk.mana} маны` : `Ур. ${sk.unlockLvl}`}</small>`;
      attachTooltip(b, sk.name, sk.desc); b.onclick = () => onUseSkill(idx); skillsBar.appendChild(b);
    });
  }

  const en = combat.enemy;
  if (en) {
    document.getElementById('enemy-name').textContent = en.name;
    document.getElementById('enemy-portrait').innerHTML = buildUnitSVG(en.isBoss ? '👑' : '💀', en.phase >= 2 ? '#ff3b3b' : '#b55cff');
    document.getElementById('boss-aura').hidden = !(en.isBoss && en.phase >= 2);
    const pBadge = document.getElementById('enemy-phase-badge');
    if (pBadge) { pBadge.hidden = !en.isBoss; pBadge.textContent = `Фаза ${en.phase}/3`; }
    setBar('enemy-hp', en.hp, en.maxHp, `${en.hp} / ${en.maxHp}`, true);
    setBar('enemy-shield', en.shield, Math.max(20, en.shield), `Щит: ${en.shield}`);

    const intentBox = document.getElementById('enemy-intent');
    const intentMap = { attack: { cls: 'atk', icon: '⚔️', title: `Атака (${en.atk})` }, shield: { cls: 'def', icon: '🛡️', title: 'Щит (+16)' }, curse: { cls: 'debuff', icon: '💀', title: 'Проклятие поля' } }[en.intent] || { cls: 'atk', icon: '⚔️', title: 'Атака' };
    intentBox.className = `intent-box ${intentMap.cls}`;
    document.getElementById('intent-icon').textContent = intentMap.icon;
    document.getElementById('intent-title').textContent = intentMap.title;
    document.getElementById('intent-cd').textContent = `Через ${en.cd} ход(а)`;
    renderStatuses('enemy-statuses', en.statuses);
  }
  renderStatuses('hero-statuses', combat.heroStatuses);
  updateTopHUD();
}

function setBar(prefix, val, max, text, hasTrail = false) {
  const pct = Math.max(0, Math.min(100, (val / Math.max(1, max)) * 100));
  const fill = document.getElementById(`${prefix}-fill`), txt = document.getElementById(`${prefix}-text`);
  if (fill) fill.style.width = `${pct}%`; if (txt) txt.textContent = text;
  if (hasTrail) { const tr = document.getElementById(`${prefix}-trail`); if (tr) tr.style.width = `${pct}%`; }
}

function renderStatuses(containerId, st) {
  const el = document.getElementById(containerId); if (!el) return;
  const icons = { burn: '🔥', freeze: '❄️', weaken: '⬇️', vuln: '🎯', poison: '☠️', bleed: '🩸' };
  el.innerHTML = Object.entries(st).filter(([, v]) => v > 0).map(([k, v]) => `<span class="status-chip">${icons[k] || ''} ${v}</span>`).join('');
}

function buildUnitSVG(glyph, accent) {
  return `<svg viewBox="0 0 120 120" width="100%" height="100%"><defs><radialGradient id="ug" cx="50%" cy="35%" r="65%"><stop offset="0%" stop-color="${accent}" stop-opacity="0.35"/><stop offset="100%" stop-color="#0d0a14"/></radialGradient></defs><rect width="120" height="120" fill="url(#ug)"/><circle cx="60" cy="56" r="34" fill="rgba(255,255,255,0.06)" stroke="${accent}" stroke-width="2"/><text x="60" y="70" text-anchor="middle" font-size="42">${glyph}</text></svg>`;
}

export function renderTalentsModal() {
  const run = GameState.run; if (!run) return;
  document.getElementById('talents-points-label').textContent = `(Очков: ${run.talentPoints})`;
  const host = document.getElementById('talents-trees'); host.innerHTML = '';
  Object.values(TALENT_TREES).forEach((branch) => {
    const col = document.createElement('div'); col.className = 'talent-branch'; col.innerHTML = `<h3>${branch.name}</h3>`;
    branch.nodes.forEach((node) => {
      const owned = run.talents.includes(node.id);
      const b = document.createElement('button'); b.className = `talent-node ${owned ? 'owned' : ''}`; b.disabled = owned || run.talentPoints <= 0;
      b.innerHTML = `<strong>${node.name}</strong><br><small>${node.desc}</small>`;
      b.onclick = () => { run.talents.push(node.id); run.talentPoints--; Audio.playLevelUp(); saveToSlot('auto'); renderTalentsModal(); updateTopHUD(); };
      col.appendChild(b);
    });
    host.appendChild(col);
  });
}

export function renderGearModal() {
  const run = GameState.run; if (!run) return;
  const slotsEl = document.getElementById('gear-slots'), bagEl = document.getElementById('gear-bag'), setsEl = document.getElementById('relic-sets-view');
  slotsEl.innerHTML = '<h3>Надето</h3>';
  ['weapon', 'armor', 'amulet'].forEach((slot) => {
    const eq = run.equipment[slot], div = document.createElement('div'); div.className = 'gear-slot-card';
    div.innerHTML = `<strong>${slot.toUpperCase()}:</strong> ${eq ? `${eq.name} (${eq.desc || `+${eq.atk || eq.hp || 0}`})` : 'Пусто'}`;
    slotsEl.appendChild(div);
  });
  bagEl.innerHTML = '<h3>Рюкзак</h3>';
  if (!run.bag.length) bagEl.innerHTML += '<p class="muted">Рюкзак пуст.</p>';
  run.bag.forEach((item, idx) => {
    const div = document.createElement('div'); div.className = 'bag-item'; div.innerHTML = `<strong>${item.name}</strong> (${item.slot}) `;
    const eqBtn = document.createElement('button'); eqBtn.className = 'btn-small'; eqBtn.textContent = 'Надеть';
    eqBtn.onclick = () => { const prev = run.equipment[item.slot]; run.equipment[item.slot] = item; run.bag.splice(idx, 1); if (prev) run.bag.push(prev); saveToSlot('auto'); renderGearModal(); };
    div.appendChild(eqBtn); bagEl.appendChild(div);
  });
  const derived = getDerivedStats(run);
  setsEl.innerHTML = Object.entries(RELIC_SETS).map(([k, meta]) => `<div class="gear-slot-card" style="border-color:${(derived.setCounts[k] || 0) >= 3 ? 'var(--heal)' : ''}"><strong>${meta.name} [${derived.setCounts[k] || 0}/3]</strong><br><small>${meta.bonus}</small></div>`).join('');
}

function renderChronicleModal() {
  const list = document.getElementById('chronicle-list'); if (!list || !GameState.run) return;
  list.innerHTML = GameState.run.chronicle.map((c) => `<p style="margin-bottom:6px;">• ${c}</p>`).join('');
}

function renderSavesModal(onLoadRun) {
  const list = document.getElementById('saves-list'); if (!list) return;
  list.innerHTML = '';
  listSaveSlots().forEach((s) => {
    const row = document.createElement('div'); row.className = 'gear-slot-card'; row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;';
    row.innerHTML = `<div><strong>Слот ${s.slot}</strong>: ${s.empty ? 'Пусто' : `${s.className}, Глава ${s.chapter}, Ур. ${s.level}`}</div>`;
    const acts = document.createElement('div');
    if (GameState.run && s.slot !== 'auto') { const sv = document.createElement('button'); sv.className = 'btn-small'; sv.textContent = 'Сохранить'; sv.onclick = () => { saveToSlot(s.slot); renderSavesModal(onLoadRun); }; acts.appendChild(sv); }
    if (!s.empty) { const ld = document.createElement('button'); ld.className = 'btn-small'; ld.textContent = 'Загрузить'; ld.onclick = () => { const run = loadFromSlot(s.slot); if (run) { document.getElementById('modal-saves').hidden = true; onLoadRun(run); } }; acts.appendChild(ld); }
    row.appendChild(acts); list.appendChild(row);
  });
}

function attachTooltip(el, title, body) {
  const tip = document.getElementById('tooltip'); if (!tip) return;
  el.addEventListener('mouseenter', (e) => {
    clearTimeout(tooltipTimer);
    tooltipTimer = setTimeout(() => { tip.innerHTML = `<strong>${title}</strong><br>${body}`; tip.hidden = false; tip.style.left = `${Math.min(window.innerWidth - 290, e.clientX + 14)}px`; tip.style.top = `${Math.min(window.innerHeight - 100, e.clientY + 14)}px`; }, 300);
  });
  el.addEventListener('mouseleave', () => { clearTimeout(tooltipTimer); tip.hidden = true; });
}
