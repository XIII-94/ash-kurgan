/**
 * Словарь локализации RU / EN для «Хроник Пепельного Кургана» v4.0.
 */
export const DICT = {
  ru: {
    gameTitle: 'Хроники Пепельного Кургана',
    gameSub: 'Сага Десяти Глав · Издание v4.0',
    startRun: 'Начать поход',
    saves: 'Сохранения (3 слота)',
    balanceBot: '⚖️ Баланс-бот',
    settings: '⚙️ Настройки',
    yourTurn: 'Ваш ход',
    enemyTurn: 'Ход врага',
    victory: 'Победа!',
    defeat: 'Поражение',
    ultReady: 'УЛЬТИМЕЙТ ГОТОВ!',
    cursedWarn: 'Проклятая руна: наносит 3 урона герою при сборе, но очищает клетку.'
  },
  en: {
    gameTitle: 'Chronicles of the Ash Kurgan',
    gameSub: 'Ten-Chapter Saga · Edition v4.0',
    startRun: 'Begin Expedition',
    saves: 'Saves (3 Slots)',
    balanceBot: '⚖️ Balance Bot',
    settings: '⚙️ Settings',
    yourTurn: 'Your Turn',
    enemyTurn: 'Enemy Turn',
    victory: 'Victory!',
    defeat: 'Defeat',
    ultReady: 'ULTIMATE READY!',
    cursedWarn: 'Cursed Rune: deals 3 damage to hero when matched, clearing the tile.'
  }
};

let currentLang = 'ru';

export function setLanguage(lang) {
  currentLang = DICT[lang] ? lang : 'ru';
  document.documentElement.lang = currentLang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (DICT[currentLang][key]) el.textContent = DICT[currentLang][key];
  });
}

export function t(key) {
  return (DICT[currentLang] && DICT[currentLang][key]) || DICT.ru[key] || key;
}
