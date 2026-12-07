import { CHAPTERS, GameState, createRunState, saveToSlot } from './state.js';
import { Audio } from './audio.js';
import { VFX } from './vfx.js';
import { Combat } from './combat.js';
import { renderMap, openNodeScreen, openChapterScroll, openBossConfrontation, openEpilogueScreen } from './map.js';
import { initBalanceUI } from './balance.js';
import { initUI, showScreen, renderClassSelector, updateTopHUD, updateCombatUI } from './ui.js';
import { t, setLanguage, onLanguageChange, getLanguage } from './i18n.js';

let selectedClass = 'vityaz';

window.addEventListener('error', (ev) => {
  console.error('[AshKurgan Error]', ev.message);
  const b = document.getElementById('error-banner');
  if (b) { b.hidden = false; b.textContent = `Ошибка: ${ev.message}`; }
});

async function runLoader() {
  const bar = document.getElementById('loading-bar'), pct = document.getElementById('loading-pct'), bio = document.getElementById('loading-biome');
  const titles = ['Пробуждение Пепельного Бора...', 'Загрузка рун и шейдеров...', 'Настройка гуслей и колоколов...'];
  for (let i = 1; i <= 3; i++) {
    if (bio) bio.textContent = titles[i - 1];
    if (bar) bar.style.width = `${i * 33}%`;
    if (pct) pct.textContent = `${i * 33}%`;
    await new Promise((r) => setTimeout(r, 140));
  }
  if (bar) bar.style.width = '100%'; if (pct) pct.textContent = '100%';
  const screen = document.getElementById('loading-screen');
  if (screen) { screen.classList.add('fade-out'); setTimeout(() => screen.remove(), 520); }
}

/** Открывает карту главы (или межглавный сюжетный свиток в начале новой главы) */
function goToMap(withIntroScroll = false) {
  const run = GameState.run, ch = CHAPTERS[run.chapter - 1] || CHAPTERS[0];
  VFX.setBiome(ch.biome, run.chapter);
  Audio.setMusicMode('ambient');
  updateTopHUD();

  if (withIntroScroll) {
    showScreen('screen-node');
    openChapterScroll(() => goToMap(false));
    return;
  }

  showScreen('screen-map');
  renderMap((node) => {
    if (node.type === 'boss') {
      showScreen('screen-node');
      openBossConfrontation((preBuff) => {
        showScreen('screen-combat');
        VFX.resize();
        Combat.startBattle('boss', preBuff);
      });
    } else if (node.type === 'combat' || node.type === 'elite') {
      showScreen('screen-combat');
      VFX.resize();
      Combat.startBattle(node.type === 'combat' ? 'normal' : 'elite');
    } else {
      showScreen('screen-node');
      openNodeScreen(node, () => goToMap(false));
    }
  });
}

async function bootstrap() {
  await VFX.init();
  initBalanceUI();
  initUI({ onLoadRun: () => goToMap(false) });

  const rerenderClasses = () => renderClassSelector(selectedClass, (id) => { selectedClass = id; rerenderClasses(); });
  rerenderClasses();

  // Реактивное обновление открытого экрана при смене языка RU/EN
  window.addEventListener('ashkurgan:statsChanged', () => {
    if (Combat.active) updateCombatUI(Combat, (idx) => Combat.useSkill(idx));
  });

  onLanguageChange(() => {
    rerenderClasses();
    if (GameState.run) {
      updateTopHUD();
      if (Combat.active) updateCombatUI(Combat, (idx) => Combat.useSkill(idx));
      else if (document.getElementById('screen-map')?.classList.contains('active')) goToMap(false);
    }
  });

  // Быстрая кнопка переключения языка RU / EN в главном меню
  document.getElementById('btn-lang-quick')?.addEventListener('click', () => {
    const next = getLanguage() === 'ru' ? 'en' : 'ru';
    GameState.settings.lang = next;
    const sel = document.getElementById('set-lang');
    if (sel) sel.value = next;
    setLanguage(next);
  });

  // Кнопка повторного чтения свитка текущей главы в верхнем HUD
  document.getElementById('btn-story-recap')?.addEventListener('click', () => {
    if (!GameState.run || Combat.active) return;
    goToMap(true);
  });

  // Старт похода открывает Пролог (Свиток Главы I)
  document.getElementById('btn-start-run')?.addEventListener('click', () => {
    Audio.init();
    GameState.run = createRunState(selectedClass);
    saveToSlot('auto');
    goToMap(true);
  });

  const toggleBal = () => { const m = document.getElementById('modal-balance'); if (m) m.hidden = !m.hidden; };
  document.getElementById('btn-balance-menu')?.addEventListener('click', toggleBal);
  document.getElementById('btn-balance-hud')?.addEventListener('click', toggleBal);
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.code === 'KeyB') { e.preventDefault(); toggleBal(); }
  });

  document.getElementById('btn-autobattle')?.addEventListener('click', () => Combat.toggleAutoBattle());
  document.getElementById('btn-autospeed')?.addEventListener('click', () => Combat.cycleAutoSpeed());
  document.getElementById('btn-ultimate')?.addEventListener('click', () => Combat.useUltimate());
  document.getElementById('btn-tutorial')?.addEventListener('click', () => showInfoModal(t('helpTitle'), t('cursedWarn')));

  Combat.setCallbacks({
    onUpdateUI: (c) => updateCombatUI(c, (idx) => Combat.useSkill(idx)),
    onEnemyHit: (isCrit) => {
      const p = document.getElementById('enemy-portrait'); if (!p) return;
      p.classList.add('hit-shake', isCrit ? 'crit-flash' : 'hit-flash');
      setTimeout(() => p.classList.remove('hit-shake', 'crit-flash', 'hit-flash'), 280);
    },
    onHeroHit: () => {
      const p = document.getElementById('hero-portrait'); if (!p) return;
      p.classList.add('hit-shake', 'hit-flash');
      setTimeout(() => p.classList.remove('hit-shake', 'hit-flash'), 280);
    },
    onVictory: (summary) => {
      const run = GameState.run, isEn = getLanguage() === 'en';
      const lines = [
        `${isEn ? 'Defeated' : 'Повержен'}: ${summary.enemyName}`,
        `+${summary.xpGain} XP  ·  +${summary.goldGain} 🪙`
      ];
      if (summary.leveledUp) lines.push(isEn ? `⭐ Level Up! Now Level ${summary.newLevel} (+1 Talent Point)` : `⭐ Новый уровень: ${summary.newLevel} (+1 очко таланта)`);
      if (summary.lootName) lines.push(`${isEn ? '⚔️ Gear' : '⚔️ Снаряжение'}: ${summary.lootName}`);
      if (summary.relicName) lines.push(`${isEn ? '✨ Relic' : '✨ Реликвия'}: ${summary.relicName}`);

      showInfoModal(isEn ? 'Victory!' : 'Победа!', lines.join('\n'), () => {
        if (summary.isBoss) {
          if (run.chapter >= 10) {
            showScreen('screen-node');
            openEpilogueScreen(() => showScreen('screen-menu'));
            return;
          }
          run.chapter++; run.map = null; saveToSlot('auto');
          goToMap(true);
          return;
        }
        goToMap(false);
      });
    },
    onDefeat: () => {
      showInfoModal(t('defeatTitle'), t('defeatMsg'), () => showScreen('screen-menu'));
    }
  });

  await runLoader();
}

function showInfoModal(title, body, onClose = null) {
  const m = document.getElementById('modal-info');
  if (!m) return;
  document.getElementById('info-modal-title').textContent = title;
  document.getElementById('info-modal-body').textContent = body;
  const ok = document.getElementById('info-modal-ok');
  const finish = () => { m.hidden = true; window.removeEventListener('keydown', onKey); if (onClose) onClose(); };
  const onKey = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); finish(); } };
  if (ok) ok.onclick = finish;
  window.addEventListener('keydown', onKey);
  m.hidden = false;
}

window.addEventListener('DOMContentLoaded', bootstrap);
