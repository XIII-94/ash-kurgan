/**
 * Единый модуль состояния, формул баланса, контента и сохранений.
 */

export const FORMULAS = {
  enemyDmgMult: 1.0,
  enemyHpMult: 1.0,
  healMult: 1.0,
  shieldMult: 1.0,
  cascadeStepBonus: 0.12,
  shieldCapRatio: 0.42,
  fatigueStartTurn: 8,
  fatigueStep: 0.06,
  fatigueMin: 0.40,
  ultChargeTarget: 10,
  cursedSelfDmg: 3,
  chapterHpScale: (ch) => 1 + (ch - 1) * 0.24,
  chapterAtkScale: (ch) => 1 + (ch - 1) * 0.18,
  xpToNext: (lvl) => Math.round(55 * Math.pow(1.28, lvl - 1))
};

export const RUNE_TYPES = [
  { id: 'sword',  name: 'Алый Клинок',   color: 0xe63946, hex: '#e63946', icon: '⚔️' },
  { id: 'mana',   name: 'Лазурная Мана', color: 0x3ba3f8, hex: '#3ba3f8', icon: '💧' },
  { id: 'heal',   name: 'Жизнецвет',     color: 0x38c97a, hex: '#38c97a', icon: '🌿' },
  { id: 'shield', name: 'Золотой Щит',   color: 0xf2c94c, hex: '#f2c94c', icon: '🛡️' },
  { id: 'poison', name: 'Аметист Нави',  color: 0xb55cff, hex: '#b55cff', icon: '☠️' },
  { id: 'sun',    name: 'Солнце Ярилы',  color: 0xffd166, hex: '#ffd166', icon: '☀️' }
];

export const CLASSES = {
  vityaz: {
    id: 'vityaz', name: 'Витязь Пепла', icon: '🛡️',
    desc: 'Несокрушимый страж. Высокий щит, контратаки и сокрушительные удары.',
    hp: 118, atk: 12, hpPerLvl: 12, atkPerLvl: 2, crit: 0.10, maxMana: 30,
    ultName: 'Гнев Перуна', ultDesc: 'Наносит 3.5× Атаки, даёт +25 Щита и накладывает Уязвимость (2 х.).',
    skills: [
      { id: 'v1', name: 'Удар Щитом', mana: 10, unlockLvl: 1, desc: 'Урон 1.5× Атаки + 10 Щита.' },
      { id: 'v2', name: 'Стена Кургана', mana: 14, unlockLvl: 3, desc: '+22 Щита и Ослабление врага (2 х.).' },
      { id: 'v3', name: 'Раскол Брони', mana: 18, unlockLvl: 6, desc: 'Урон 2.2× Атаки + Уязвимость (2 х.).' },
      { id: 'v4', name: 'Пепельный Приговор', mana: 24, unlockLvl: 10, desc: 'Урон 3.0× Атаки сквозь щит + Ожог (3 х.).' }
    ]
  },
  vedunya: {
    id: 'vedunya', name: 'Ведунья Тумана', icon: '🌙',
    desc: 'Повелительница маны, ядов и туманных чар. Контроль и истощение врага.',
    hp: 98, atk: 11, hpPerLvl: 11, atkPerLvl: 2, crit: 0.12, maxMana: 36,
    ultName: 'Зов Марены', ultDesc: 'Замораживает врага (1 х.), накладывает 8 Яда и лечит 24 HP.',
    skills: [
      { id: 'w1', name: 'Ядовитый Вдох', mana: 9, unlockLvl: 1, desc: 'Урон 1.2× Атаки + 4 Яда.' },
      { id: 'w2', name: 'Ледяной Морок', mana: 14, unlockLvl: 3, desc: 'Заморозка (1 х.) + 10 Щита.' },
      { id: 'w3', name: 'Туманный Покров', mana: 16, unlockLvl: 6, desc: '+16 Щита, +14 HP и 3 Яда врагу.' },
      { id: 'w4', name: 'Вихрь Нави', mana: 22, unlockLvl: 10, desc: 'Урон 2.6× сквозь щит + 6 Яда + 16 HP.' }
    ]
  },
  sledopyt: {
    id: 'sledopyt', name: 'Следопыт Степи', icon: '🏹',
    desc: 'Мастер критов, кровотечения и стремительных каскадов.',
    hp: 104, atk: 14, hpPerLvl: 10, atkPerLvl: 3, crit: 0.22, maxMana: 30,
    ultName: 'Град Стрел', ultDesc: '3 удара по 1.4× Атаки + Ожог (3 х.) + 20% крита на бой.',
    skills: [
      { id: 's1', name: 'Меткий Выстрел', mana: 10, unlockLvl: 1, desc: 'Урон 1.7× Атаки с повышенным критом.' },
      { id: 's2', name: 'Огненная Стрела', mana: 13, unlockLvl: 3, desc: 'Урон 1.4× + Ожог (3 х.) + Уязвимость.' },
      { id: 's3', name: 'Уход в Тень', mana: 15, unlockLvl: 6, desc: '+16 Щита, +12 HP и 100% крит след. хода.' },
      { id: 's4', name: 'Буря Степи', mana: 22, unlockLvl: 10, desc: 'Урон 3.2× Атаки + взрыв случайной линии.' }
    ]
  }
};

export const CHAPTERS = [
  { id: 1, name: 'Глава I: Пепельный Бор', biome: 'forest', desc: 'Обугленные сосны и тлеющий мох.', boss: { name: 'Костяной Воевода', hp: 145, atk: 14 } },
  { id: 2, name: 'Глава II: Костяные Топи', biome: 'swamp', desc: 'Ядовитые испарения и болотные огни.', boss: { name: 'Матерь Топей', hp: 185, atk: 16 } },
  { id: 3, name: 'Глава III: Волчий Овраг', biome: 'canyon', desc: 'Эхо воя и красные скалы.', boss: { name: 'Альфа-Волкодлак', hp: 225, atk: 19 } },
  { id: 4, name: 'Глава IV: Ледяной Перевал', biome: 'snow', desc: 'Вьюга, сковывающая клинки.', boss: { name: 'Ледяной Богатырь', hp: 270, atk: 21 } },
  { id: 5, name: 'Глава V: Храм Затмения', biome: 'eclipse', desc: 'Тени древних волхвов.', boss: { name: 'Волхв Затмения', hp: 320, atk: 24 } },
  { id: 6, name: 'Глава VI: Огненные Разломы', biome: 'lava', desc: 'Магма под ногами и жар бездны.', boss: { name: 'Жрец Пепла', hp: 375, atk: 27 } },
  { id: 7, name: 'Глава VII: Забытое Городище', biome: 'ruins', desc: 'Призрачные стены павшей твердыни.', boss: { name: 'Буревестник Праха', hp: 430, atk: 30 } },
  { id: 8, name: 'Глава VIII: Мёртвые Озёра', biome: 'mist', desc: 'Зеркальная гладь и шёпот утопленников.', boss: { name: 'Палач Кургана', hp: 495, atk: 33 } },
  { id: 9, name: 'Глава IX: Врата Печати', biome: 'void', desc: 'Последний рубеж перед Сердцем.', boss: { name: 'Страж Печати', hp: 560, atk: 37 } },
  { id: 10, name: 'Глава X: Сердце Кургана', biome: 'heart', desc: 'Обсидиановый трон Владыки.', boss: { name: 'Владыка Пепельного Кургана', hp: 660, atk: 42 } }
];

export const TALENT_TREES = {
  offense: {
    name: '⚔️ Натиск',
    nodes: [
      { id: 'off1', name: 'Острый Клинок', desc: '+3 к базовой Атаке', effect: { atk: 3 } },
      { id: 'off2', name: 'Глаз Сокола', desc: '+7% к шансу крита', effect: { crit: 0.07 } },
      { id: 'off3', name: 'Искра Каскада', desc: '+6% к бонусу каскадов', effect: { cascade: 0.06 } },
      { id: 'off4', name: 'Жар Боя', desc: 'Комбо ×3 накладывает Ожог', effect: { comboBurn: true } },
      { id: 'off5', name: 'Ярость Крови', desc: '+25% урона при HP < 40%', effect: { lowHpDmg: 0.25 } },
      { id: 'off6', name: 'Печать Воина', desc: '+6 Атаки и +10% крита', effect: { atk: 6, crit: 0.10 } }
    ]
  },
  defense: {
    name: '🛡️ Стойкость',
    nodes: [
      { id: 'def1', name: 'Кованая Плоть', desc: '+18 к макс. HP', effect: { maxHp: 18 } },
      { id: 'def2', name: 'Оплот Духа', desc: '+15% к эффективности щита', effect: { shieldPct: 0.15 } },
      { id: 'def3', name: 'Шипы Кургана', desc: 'Возвращает 4 урона при блоке', effect: { thorns: 4 } },
      { id: 'def4', name: 'Живая Вода', desc: '+15% к лечению', effect: { healPct: 0.15 } },
      { id: 'def5', name: 'Несокрушимость', desc: 'Лимит щита +12% maxHp', effect: { shieldCap: 0.12 } },
      { id: 'def6', name: 'Благословение Рода', desc: '+30 HP и +12 Щита в начале боя', effect: { maxHp: 30, startShield: 12 } }
    ]
  },
  utility: {
    name: '✨ Мудрость',
    nodes: [
      { id: 'uti1', name: 'Источник Маны', desc: '+2 маны каждый ход', effect: { manaRegen: 2 } },
      { id: 'uti2', name: 'Алхимия Яда', desc: '+25% урона ядом', effect: { poisonPct: 0.25 } },
      { id: 'uti3', name: 'Удача Путника', desc: '+25% золота за бои', effect: { goldPct: 0.25 } },
      { id: 'uti4', name: 'Скорый Заряд', desc: 'Ульта заряжается на 2 матча быстрее', effect: { ultFast: 2 } },
      { id: 'uti5', name: 'Очищение', desc: 'Проклятые руны наносят 1 урон вместо 3', effect: { curseResist: true } },
      { id: 'uti6', name: 'Властелин Рун', desc: 'Спецруны наносят +25% урона', effect: { specPct: 0.25 } }
    ]
  }
};

export const RELICS = [
  { id: 'r_f1', set: 'fire', icon: '🔥', name: 'Уголь Перуна', desc: '+3 Атаки' },
  { id: 'r_f2', set: 'fire', icon: '🌋', name: 'Пепельный Перстень', desc: '+6% крита' },
  { id: 'r_f3', set: 'fire', icon: '☄️', name: 'Огниво Сварога', desc: 'Спецруны +15% урона' },
  { id: 'r_f4', set: 'fire', icon: '🕯️', name: 'Свеча Кургана', desc: 'Урон Ожогом +2' },
  { id: 'r_f5', set: 'fire', icon: '🗡️', name: 'Кинжал Жертвы', desc: '+4 Атаки в начале боя' },
  { id: 'r_w1', set: 'water', icon: '💧', name: 'Слеза Русалки', desc: '+15% лечения' },
  { id: 'r_w2', set: 'water', icon: '❄️', name: 'Осколок Мороза', desc: '+5 макс. Маны' },
  { id: 'r_w3', set: 'water', icon: '🫧', name: 'Болотный Фиал', desc: '+20% урона ядом' },
  { id: 'r_w4', set: 'water', icon: '🌊', name: 'Гребень Волны', desc: '+3 маны в начале боя' },
  { id: 'r_w5', set: 'water', icon: '🧿', name: 'Око Тумана', desc: 'Заморозка наносит 8 урона' },
  { id: 'r_e1', set: 'earth', icon: '🪨', name: 'Камень Алатырь', desc: '+15 макс. HP' },
  { id: 'r_e2', set: 'earth', icon: '🛡️', name: 'Железный Оберег', desc: '+8 Щита в начале боя' },
  { id: 'r_e3', set: 'earth', icon: '🌿', name: 'Корень Жизни', desc: '+5 HP после каждого боя' },
  { id: 'r_e4', set: 'earth', icon: '🪙', name: 'Клад Купца', desc: '+20% золота' },
  { id: 'r_e5', set: 'earth', icon: '⛰️', name: 'Сердце Горы', desc: '+12% к щиту' },
  { id: 'r_a1', set: 'air', icon: '🪶', name: 'Перо Финиста', desc: '+7% крита' },
  { id: 'r_a2', set: 'air', icon: '⚡', name: 'Искра Грозы', desc: '4-в-ряд даёт +3 маны' },
  { id: 'r_a3', set: 'air', icon: '🌪️', name: 'Свисток Ветра', desc: '+10% к урону каскадов' },
  { id: 'r_a4', set: 'air', icon: '🔔', name: 'Колокольчик Степи', desc: 'Ульта заряжается быстрее' },
  { id: 'r_a5', set: 'air', icon: '🦅', name: 'Коготь Беркута', desc: '+3 Атаки и +3% крита' }
];

export const RELIC_SETS = {
  fire:  { name: 'Сет Огня (3+)', bonus: '+15% урона с руки и Ожог при крите' },
  water: { name: 'Сет Воды (3+)', bonus: '+20% лечения и +2 маны каждый ход' },
  earth: { name: 'Сет Земли (3+)', bonus: '+25 макс. HP и +15% к щиту' },
  air:   { name: 'Сет Воздуха (3+)', bonus: '+12% крита и +2 заряда ульты в начале боя' }
};

export const EQUIPMENT_POOL = [
  { id: 'eq_w1', slot: 'weapon', name: 'Булатный Меч', atk: 4, crit: 0.04, special: null, price: 65 },
  { id: 'eq_w2', slot: 'weapon', name: 'Секира Пламени', atk: 6, crit: 0.05, special: 'comboBurn', desc: 'Комбо ×3 накладывает Ожог', price: 110 },
  { id: 'eq_w3', slot: 'weapon', name: 'Клинок Нави', atk: 8, crit: 0.08, special: 'critPoison', desc: 'Крит накладывает 3 Яда', price: 155 },
  { id: 'eq_a1', slot: 'armor', name: 'Кольчуга Дружинника', hp: 20, shield: 6, special: null, price: 60 },
  { id: 'eq_a2', slot: 'armor', name: 'Панцирь Кургана', hp: 35, shield: 12, special: 'thorns', desc: 'Возвращает 3 урона', price: 115 },
  { id: 'eq_a3', slot: 'armor', name: 'Плащ Туманов', hp: 28, shield: 10, special: 'startMana', desc: '+6 маны в начале боя', price: 145 },
  { id: 'eq_m1', slot: 'amulet', name: 'Лунница Ведуньи', hp: 12, crit: 0.05, special: 'healBoost', desc: '+15% лечения', price: 75 },
  { id: 'eq_m2', slot: 'amulet', name: 'Коловрат Света', atk: 4, hp: 18, special: 'ultBoost', desc: '+1 заряд ульты за ход', price: 130 }
];

export const EVENTS = [
  { id: 'ev_flag1', flag: 'spared_spirit', icon: '👻', title: 'Дух Старого Кузнеца', desc: 'Призрак просит не тушить его горн в обмен на благословение.', choices: [
    { text: 'Поддержать огонь (+15 Свет, +1 реликвия)', align: 15, relic: true, setFlag: true },
    { text: 'Забрать угли силой (-15 Пепел, +70 золота)', align: -15, gold: 70, setFlag: false }
  ]},
  { id: 'ev_flag2', flag: 'sealed_altar', icon: '⛩️', title: 'Алтарь Затмения', desc: 'Тёмный камень шепчет обещания могущества.', choices: [
    { text: 'Освятить алтарь (+15 Свет, +25 HP)', align: 15, heal: 25, setFlag: true },
    { text: 'Принять силу Пепла (-15 Пепел, +4 Атаки)', align: -15, atk: 4, setFlag: false }
  ]},
  { id: 'ev_flag3', flag: 'saved_caravan', icon: '🛒', title: 'Заблудший Обоз', desc: 'Купцы окружены туманом и просят защиты.', choices: [
    { text: 'Вывести обоз (+10 Свет, +55 золота)', align: 10, gold: 55, setFlag: true },
    { text: 'Обыскать повозки (-15 Пепел, +1 экипировка)', align: -15, gear: true, setFlag: false }
  ]},
  { id: 'ev_flag4', flag: 'oath_keeper', icon: '🗡️', title: 'Клятва Павшего Витязя', desc: 'Умирающий воин протягивает сломанный знак.', choices: [
    { text: 'Принять клятву (+15 Свет, +1 очко таланта)', align: 15, talentPt: 1, setFlag: true },
    { text: 'Пройти мимо (-10 Пепел, +30 HP)', align: -10, heal: 30, setFlag: false }
  ]},
  { id: 'ev_flag5', flag: 'crown_refused', icon: '👑', title: 'Венец Пепла', desc: 'На обсидиановом постаменте лежит тлеющая корона.', choices: [
    { text: 'Разбить венец (+20 Свет, +20 макс. HP)', align: 20, maxHp: 20, setFlag: true },
    { text: 'Надеть венец (-20 Пепел, +6 Атаки)', align: -20, atk: 6, setFlag: false }
  ]},
  ...Array.from({ length: 20 }, (_, i) => ({
    id: `ev_std_${i + 1}`,
    icon: ['🌲', '🕯️', '🏺', '🐺', '🔮'][i % 5],
    title: ['Древний Идол', 'Заброшенный Привал', 'Тайник Волхва', 'Родник Живой Воды', 'Загадка Ворона'][i % 5] + ` #${Math.floor(i / 5) + 1}`,
    desc: 'Тропа выводит вас к необычному знаку на камне. Как поступите?',
    choices: [
      { text: 'Исследовать осторожно (+35 золота, +15 HP)', gold: 35, heal: 15, align: 5 },
      { text: 'Рискнуть ради силы (+2 Атаки, -10 HP)', atk: 2, heal: -10, align: -5 }
    ]
  }))
];

const SAVE_PREFIX = 'ash_kurgan_v4_slot_';
const LEGACY_KEY = 'ash_kurgan_v31_save';

export function createRunState(classId = 'vityaz') {
  const cls = CLASSES[classId] || CLASSES.vityaz;
  return {
    version: 4, classId: cls.id, chapter: 1, level: 1, xp: 0,
    talentPoints: 1, talents: [], gold: 40, align: 0,
    hp: cls.hp, maxHp: cls.hp, atk: cls.atk, crit: cls.crit, maxMana: cls.maxMana,
    relics: [], equipment: { weapon: null, armor: null, amulet: null },
    bag: [], flags: {}, chronicle: [`Начат поход за класс «${cls.name}».`],
    map: null, stats: { battlesWon: 0, bossesDefeated: 0 }
  };
}

export const GameState = {
  run: null,
  settings: { quality: 'high', musicVol: 0.5, sfxVol: 0.7, colorblind: 'off', fontSize: 'm', lang: 'ru' }
};

export function saveToSlot(slot = 'auto') {
  if (!GameState.run) return;
  try { localStorage.setItem(SAVE_PREFIX + slot, JSON.stringify({ savedAt: Date.now(), run: GameState.run })); } catch (_) {}
}

export function loadFromSlot(slot = 'auto') {
  try {
    let raw = localStorage.getItem(SAVE_PREFIX + slot);
    if (!raw && slot === 'auto') {
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        const old = JSON.parse(legacy);
        const migrated = createRunState(old.heroClass || 'vityaz');
        migrated.chapter = Math.min(10, old.chapter || 1);
        migrated.level = old.level || 1;
        migrated.gold = old.gold || 40;
        migrated.chronicle.push('Сохранение перенесено с версии v3.1.2.');
        GameState.run = migrated;
        saveToSlot('auto');
        return migrated;
      }
      return null;
    }
    if (!raw) return null;
    GameState.run = JSON.parse(raw).run;
    return GameState.run;
  } catch (_) { return null; }
}

export function listSaveSlots() {
  return ['auto', 1, 2, 3].map((slot) => {
    try {
      const raw = localStorage.getItem(SAVE_PREFIX + slot);
      if (!raw) return { slot, empty: true };
      const { savedAt, run } = JSON.parse(raw);
      return { slot, empty: false, savedAt, className: CLASSES[run.classId]?.name || run.classId, chapter: run.chapter, level: run.level };
    } catch (_) { return { slot, empty: true }; }
  });
}

export function getDerivedStats(run) {
  let maxHp = run.maxHp, atk = run.atk, crit = run.crit;
  let shieldPct = 1, healPct = 1, poisonPct = 1, manaRegen = 0, startShield = 0;
  let ultNeed = FORMULAS.ultChargeTarget, shieldCap = FORMULAS.shieldCapRatio;

  const allNodes = Object.values(TALENT_TREES).flatMap((b) => b.nodes);
  run.talents.forEach((tid) => {
    const n = allNodes.find((x) => x.id === tid);
    if (!n) return;
    if (n.effect.atk) atk += n.effect.atk;
    if (n.effect.crit) crit += n.effect.crit;
    if (n.effect.maxHp) maxHp += n.effect.maxHp;
    if (n.effect.shieldPct) shieldPct += n.effect.shieldPct;
    if (n.effect.healPct) healPct += n.effect.healPct;
    if (n.effect.poisonPct) poisonPct += n.effect.poisonPct;
    if (n.effect.manaRegen) manaRegen += n.effect.manaRegen;
    if (n.effect.startShield) startShield += n.effect.startShield;
    if (n.effect.ultFast) ultNeed -= n.effect.ultFast;
    if (n.effect.shieldCap) shieldCap += n.effect.shieldCap;
  });

  Object.values(run.equipment).forEach((eq) => {
    if (!eq) return;
    if (eq.atk) atk += eq.atk;
    if (eq.hp) maxHp += eq.hp;
    if (eq.crit) crit += eq.crit;
    if (eq.shield) startShield += eq.shield;
  });

  const setCounts = { fire: 0, water: 0, earth: 0, air: 0 };
  run.relics.forEach((rid) => {
    const r = RELICS.find((x) => x.id === rid);
    if (r) setCounts[r.set]++;
  });
  if (setCounts.fire >= 3) atk = Math.round(atk * 1.15);
  if (setCounts.water >= 3) { healPct += 0.2; manaRegen += 2; }
  if (setCounts.earth >= 3) { maxHp += 25; shieldPct += 0.15; }
  if (setCounts.air >= 3) crit += 0.12;

  return { maxHp, atk, crit: Math.min(0.85, crit), shieldPct, healPct, poisonPct, manaRegen, startShield, ultNeed: Math.max(5, ultNeed), shieldCap, setCounts };
}
