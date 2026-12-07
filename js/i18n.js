/**
 * Полный двуязычный словарь RU / EN и хелперы локализации контента.
 */
export const DICT = {
  ru: {
    gameTitle: 'Хроники Пепельного Кургана',
    gameSub: 'Сага Десяти Глав · Сюжетное издание v4.5',
    startRun: 'Начать поход',
    saves: 'Сохранения (3 слота)',
    balanceBot: '⚖️ Баланс-бот',
    settings: '⚙️ Настройки',
    yourTurn: 'Ваш ход',
    enemyTurn: 'Ход врага',
    autoBtn: '🤖 Автобой',
    heroLabel: 'Герой ▾',
    enemyLabel: 'Враг ▾',
    talentsTitle: 'Ветки талантов',
    gearTitle: 'Снаряжение и Реликвии',
    setsTitle: 'Синергии реликвий (Сеты)',
    chronicleTitle: 'Летопись Похода',
    savesTitle: 'Сохранения',
    settingsTitle: 'Настройки',
    setQuality: 'Качество графики',
    setMusic: 'Громкость музыки',
    setSfx: 'Громкость эффектов (SFX)',
    setCb: 'Цветокоррекция (дальтонизм)',
    setFont: 'Размер шрифта UI',
    balTitle: 'Симулятор баланса (Playtest Bot v4.5 · 10 Глав)',
    balRunsLabel: 'Забегов на класс',
    balStratLabel: 'Стратегия бота',
    balStartBtn: '▶ Запустить',
    balReady: 'Готов к запуску',
    balEdmg: 'Урон врагов',
    balEhp: 'HP врагов',
    balHeal: 'Лечение',
    balShd: 'Щит',
    balApply: '✓ Применить',
    balReset: '↺ Сброс',
    balPrompt: 'Запустите симуляцию для анализа баланса.',
    cursedWarn: 'Проклятая руна: наносит 3 урона герою при сборе, но очищает клетку.',
    chapterScrollKicker: 'Свиток Главы',
    continueJourney: 'Ступить на тропу →',
    epilogueKicker: 'Финал Саги',
    returnMenu: 'Вернуться к кургану (в меню)',
    campTitle: 'Привал у Костра',
    campDesc: 'Тёплое пламя отгоняет сырость и тени Нави. У костра можно перевести дух или наточить клинок.',
    shopTitle: 'Лавка Бродячего Купца',
    shopContinue: 'Продолжить путь',
    equippedTitle: 'Надето',
    bagTitle: 'Рюкзак',
    bagEmpty: 'Рюкзак пуст.',
    equipBtn: 'Надеть',
    unequipBtn: 'Снять',
    slotWeapon: 'Оружие',
    slotArmor: 'Броня',
    slotAmulet: 'Амулет',
    activeRelicsTitle: 'Надетые артефакты (Реликвии)',
    bagRelicsTitle: 'Артефакты в рюкзаке',
    noRelicsEquipped: 'Нет надетых артефактов.',
    noRelicsBag: 'Снятых артефактов нет.',
    emptySlot: 'Пусто',
    saveBtn: 'Сохранить',
    loadBtn: 'Загрузить',
    slotLabel: 'Слот',
    chapterShort: 'Глава',
    levelShort: 'Ур.',
    shieldLabel: 'Щит',
    manaLabel: 'Мана',
    fatigueLabel: 'Усталость лечения',
    phaseLabel: 'Фаза',
    intentAtk: 'Атака',
    intentShield: 'Щит (+16)',
    intentCurse: 'Проклятие поля',
    inTurns: 'Через {n} ход(а)',
    manaCost: '{n} маны',
    unlockLvl: 'Ур. {n}',
    ultReady: 'ГОТОВО!',
    pointsLabel: 'Очков',
    defeatMsg: 'Герой пал в Пепельном Кургане. Новые тропы ждут следующего смельчака!',
    helpTitle: 'Справка по бою',
    defeatTitle: 'Поражение',
    nodeCombat: 'Схватка',
    nodeElite: 'Элитный враг',
    nodeStory: 'Диалог',
    nodeShrine: 'Святилище',
    nodeTreasure: 'Тайник',
    nodeEvent: 'Событие',
    nodeShop: 'Лавка',
    nodeCamp: 'Привал',
    nodeBoss: 'Владыка главы',
    shrineTitle: 'Древнее Святилище',
    shrineDesc: 'Среди пепла уцелел резной алтарь старых богов. Пламя в чаше откликается на вашу волю.',
    treasureTitle: 'Забытый Тайник',
    treasureDesc: 'За обрушенной кладкой скрыт окованный железом ларь. Замок тронут ржавчиной и тёмной печатью.',
    bossConfrontKicker: 'Перед схваткой',
    storyEncounterKicker: 'Сюжетная встреча',
    beginBossFight: 'Вступить в бой ⚔️'
  },
  en: {
    gameTitle: 'Chronicles of the Ash Kurgan',
    gameSub: 'Ten-Chapter Saga · Story Edition v4.5',
    startRun: 'Begin Expedition',
    saves: 'Saves (3 Slots)',
    balanceBot: '⚖️ Balance Bot',
    settings: '⚙️ Settings',
    yourTurn: 'Your Turn',
    enemyTurn: 'Enemy Turn',
    autoBtn: '🤖 Auto-Battle',
    heroLabel: 'Hero ▾',
    enemyLabel: 'Enemy ▾',
    talentsTitle: 'Talent Branches',
    gearTitle: 'Equipment & Relics',
    setsTitle: 'Relic Synergies (Sets)',
    chronicleTitle: 'Expedition Chronicle',
    savesTitle: 'Saved Expeditions',
    settingsTitle: 'Settings',
    setQuality: 'Graphics Quality',
    setMusic: 'Music Volume',
    setSfx: 'Effects Volume (SFX)',
    setCb: 'Colorblind Correction',
    setFont: 'UI Font Size',
    balTitle: 'Balance Simulator (Playtest Bot v4.5 · 10 Chapters)',
    balRunsLabel: 'Runs per Class',
    balStratLabel: 'Bot Strategy',
    balStartBtn: '▶ Run Simulation',
    balReady: 'Ready to run',
    balEdmg: 'Enemy Damage',
    balEhp: 'Enemy HP',
    balHeal: 'Healing',
    balShd: 'Shield',
    balApply: '✓ Apply',
    balReset: '↺ Reset',
    balPrompt: 'Run a simulation to analyze 10-chapter balance.',
    cursedWarn: 'Cursed Rune: deals 3 damage to the hero when matched, cleansing the tile.',
    chapterScrollKicker: 'Chapter Scroll',
    continueJourney: 'Step onto the Path →',
    epilogueKicker: 'Saga Epilogue',
    returnMenu: 'Return to the Kurgan (Menu)',
    campTitle: 'Campfire Rest',
    campDesc: 'Warm flames push back the chill of Nav. Rest your wounds or whet your blade.',
    shopTitle: 'Wandering Merchant',
    shopContinue: 'Continue Journey',
    equippedTitle: 'Equipped',
    bagTitle: 'Satchel',
    bagEmpty: 'Your satchel is empty.',
    equipBtn: 'Equip',
    unequipBtn: 'Unequip',
    slotWeapon: 'Weapon',
    slotArmor: 'Armor',
    slotAmulet: 'Amulet',
    activeRelicsTitle: 'Equipped Artifacts (Relics)',
    bagRelicsTitle: 'Artifacts in Satchel',
    noRelicsEquipped: 'No artifacts equipped.',
    noRelicsBag: 'No unequipped artifacts.',
    emptySlot: 'Empty',
    saveBtn: 'Save',
    loadBtn: 'Load',
    slotLabel: 'Slot',
    chapterShort: 'Ch.',
    levelShort: 'Lv.',
    shieldLabel: 'Shield',
    manaLabel: 'Mana',
    fatigueLabel: 'Heal Fatigue',
    phaseLabel: 'Phase',
    intentAtk: 'Attack',
    intentShield: 'Shield (+16)',
    intentCurse: 'Field Curse',
    inTurns: 'In {n} turn(s)',
    manaCost: '{n} mana',
    unlockLvl: 'Lv. {n}',
    ultReady: 'READY!',
    pointsLabel: 'Points',
    defeatMsg: 'The hero fell in the Ash Kurgan. New paths await the next brave soul!',
    helpTitle: 'Combat Guide',
    defeatTitle: 'Defeat',
    nodeCombat: 'Skirmish',
    nodeElite: 'Elite Foe',
    nodeStory: 'Dialogue',
    nodeShrine: 'Shrine',
    nodeTreasure: 'Treasure',
    nodeEvent: 'Event',
    nodeShop: 'Merchant',
    nodeCamp: 'Campfire',
    nodeBoss: 'Chapter Boss',
    shrineTitle: 'Ancient Shrine',
    shrineDesc: 'A carved altar of the old gods stands intact amid the ash. The brazier answers your will.',
    treasureTitle: 'Forgotten Cache',
    treasureDesc: 'Behind collapsed masonry lies an iron-bound chest sealed with rust and a faint dark ward.',
    bossConfrontKicker: 'Before the Battle',
    storyEncounterKicker: 'Story Encounter',
    beginBossFight: 'Enter Battle ⚔️'
  }
};

let currentLang = 'ru';
const listeners = [];

export function onLanguageChange(fn) {
  listeners.push(fn);
}

export function getLanguage() {
  return currentLang;
}

export function setLanguage(lang) {
  currentLang = DICT[lang] ? lang : 'ru';
  document.documentElement.lang = currentLang;
  document.title = currentLang === 'en'
    ? 'Chronicles of the Ash Kurgan — v4.5'
    : 'Хроники Пепельного Кургана — v4.5';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (DICT[currentLang][key]) el.textContent = DICT[currentLang][key];
  });
  listeners.forEach((fn) => fn(currentLang));
}

export function t(key, vars = {}) {
  let str = (DICT[currentLang] && DICT[currentLang][key]) || DICT.ru[key] || key;
  Object.entries(vars).forEach(([k, v]) => {
    str = str.replace(`{${k}}`, String(v));
  });
  return str;
}

/** Возвращает локализованное поле объекта (например, obj.nameEn при lang === 'en') */
export function loc(obj, field) {
  if (!obj) return '';
  if (currentLang === 'en') {
    const enKey = field + 'En';
    if (obj[enKey] !== undefined) return obj[enKey];
  }
  return obj[field] || '';
}
