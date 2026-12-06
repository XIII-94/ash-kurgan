/**
 * Состояние игры, формулы баланса и полный двуязычный лор (RU / EN):
 * 10 глав со свитками, 10 боссов с репликами на 3 фазах, 3 класса с диалогами,
 * 3 ветки талантов, экипировка, 20 реликвий с сетами и 25 уникальных событий.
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
  { id: 'sword',  name: 'Алый Клинок',   nameEn: 'Crimson Blade', color: 0xe63946, hex: '#e63946', icon: '⚔️' },
  { id: 'mana',   name: 'Лазурная Мана', nameEn: 'Azure Mana',    color: 0x3ba3f8, hex: '#3ba3f8', icon: '💧' },
  { id: 'heal',   name: 'Жизнецвет',     nameEn: 'Lifebloom',     color: 0x38c97a, hex: '#38c97a', icon: '🌿' },
  { id: 'shield', name: 'Золотой Щит',   nameEn: 'Golden Shield', color: 0xf2c94c, hex: '#f2c94c', icon: '🛡️' },
  { id: 'poison', name: 'Аметист Нави',  nameEn: 'Nav Amethyst',  color: 0xb55cff, hex: '#b55cff', icon: '☠️' },
  { id: 'sun',    name: 'Солнце Ярилы',  nameEn: 'Yarilo Sun',    color: 0xffd166, hex: '#ffd166', icon: '☀️' }
];

export const CLASSES = {
  vityaz: {
    id: 'vityaz',
    name: 'Витязь Пепла', nameEn: 'Ash Vityaz', icon: '🛡️',
    desc: 'Несокрушимый страж. Высокий щит, контратаки и сокрушительные удары.',
    descEn: 'Unyielding guardian. High shields, counter-strikes, and crushing blows.',
    quote: '«Пока мой щит цел, Пепельный Курган не поглотит этот мир.»',
    quoteEn: '“While my shield stands, the Ash Kurgan shall not swallow this realm.”',
    hp: 118, atk: 12, hpPerLvl: 12, atkPerLvl: 2, crit: 0.10, maxMana: 30,
    ultName: 'Гнев Перуна', ultNameEn: 'Perun’s Wrath',
    ultDesc: 'Наносит 3.5× Атаки, даёт +25 Щита и накладывает Уязвимость (2 х.).',
    ultDescEn: 'Deals 3.5× Attack, grants +25 Shield, and inflicts Vulnerable (2 turns).',
    skills: [
      { id: 'v1', name: 'Удар Щитом', nameEn: 'Shield Bash', mana: 10, unlockLvl: 1, desc: 'Урон 1.5× Атаки + 10 Щита.', descEn: 'Deals 1.5× Attack + 10 Shield.' },
      { id: 'v2', name: 'Стена Кургана', nameEn: 'Kurgan Wall', mana: 14, unlockLvl: 3, desc: '+22 Щита и Ослабление врага (2 х.).', descEn: '+22 Shield and Weakens enemy (2 turns).' },
      { id: 'v3', name: 'Раскол Брони', nameEn: 'Armor Sundering', mana: 18, unlockLvl: 6, desc: 'Урон 2.2× Атаки + Уязвимость (2 х.).', descEn: 'Deals 2.2× Attack + Vulnerable (2 turns).' },
      { id: 'v4', name: 'Пепельный Приговор', nameEn: 'Ashen Verdict', mana: 24, unlockLvl: 10, desc: 'Урон 3.0× Атаки сквозь щит + Ожог (3 х.).', descEn: 'Deals 3.0× Attack piercing shield + Burn (3 turns).' }
    ]
  },
  vedunya: {
    id: 'vedunya',
    name: 'Ведунья Тумана', nameEn: 'Mist Vedunya', icon: '🌙',
    desc: 'Повелительница маны, ядов и туманных чар. Контроль и истощение врага.',
    descEn: 'Mistress of mana, venoms, and mist hexes. Control and attrition.',
    quote: '«Шёпот Нави выдаёт каждую трещину в броне чудовищ.»',
    quoteEn: '“The whispers of Nav betray every crack in a monster’s armor.”',
    hp: 98, atk: 11, hpPerLvl: 11, atkPerLvl: 2, crit: 0.12, maxMana: 36,
    ultName: 'Зов Марены', ultNameEn: 'Marena’s Call',
    ultDesc: 'Замораживает врага (1 х.), накладывает 8 Яда и лечит 24 HP.',
    ultDescEn: 'Freezes enemy (1 turn), inflicts 8 Poison, and heals 24 HP.',
    skills: [
      { id: 'w1', name: 'Ядовитый Вдох', nameEn: 'Venom Breath', mana: 9, unlockLvl: 1, desc: 'Урон 1.2× Атаки + 4 Яда.', descEn: 'Deals 1.2× Attack + 4 Poison.' },
      { id: 'w2', name: 'Ледяной Морок', nameEn: 'Frost Glamour', mana: 14, unlockLvl: 3, desc: 'Заморозка (1 х.) + 10 Щита.', descEn: 'Freezes enemy (1 turn) + 10 Shield.' },
      { id: 'w3', name: 'Туманный Покров', nameEn: 'Mist Shroud', mana: 16, unlockLvl: 6, desc: '+16 Щита, +14 HP и 3 Яда врагу.', descEn: '+16 Shield, +14 HP, and 3 Poison.' },
      { id: 'w4', name: 'Вихрь Нави', nameEn: 'Vortex of Nav', mana: 22, unlockLvl: 10, desc: 'Урон 2.6× сквозь щит + 6 Яда + 16 HP.', descEn: 'Deals 2.6× piercing shield + 6 Poison + 16 HP.' }
    ]
  },
  sledopyt: {
    id: 'sledopyt',
    name: 'Следопыт Степи', nameEn: 'Steppe Pathfinder', icon: '🏹',
    desc: 'Мастер критов, кровотечения и стремительных каскадов.',
    descEn: 'Master of critical strikes, bleeding, and swift cascades.',
    quote: '«Ветер степи приносит запах гари издалека. Моя тетива уже натянута.»',
    quoteEn: '“The steppe wind carries the scent of ash from afar. My bowstring is drawn.”',
    hp: 104, atk: 14, hpPerLvl: 10, atkPerLvl: 3, crit: 0.22, maxMana: 30,
    ultName: 'Град Стрел', ultNameEn: 'Hail of Arrows',
    ultDesc: '3 удара по 1.4× Атаки + Ожог (3 х.) + 20% крита на бой.',
    ultDescEn: '3 strikes for 1.4× Attack + Burn (3 turns) + 20% crit for battle.',
    skills: [
      { id: 's1', name: 'Меткий Выстрел', nameEn: 'Aimed Shot', mana: 10, unlockLvl: 1, desc: 'Урон 1.7× Атаки с повышенным критом.', descEn: 'Deals 1.7× Attack with high crit chance.' },
      { id: 's2', name: 'Огненная Стрела', nameEn: 'Fire Arrow', mana: 13, unlockLvl: 3, desc: 'Урон 1.4× + Ожог (3 х.) + Уязвимость.', descEn: 'Deals 1.4× + Burn (3 turns) + Vulnerable.' },
      { id: 's3', name: 'Уход в Тень', nameEn: 'Shadow Step', mana: 15, unlockLvl: 6, desc: '+16 Щита, +12 HP и 100% крит след. хода.', descEn: '+16 Shield, +12 HP, and guaranteed crit.' },
      { id: 's4', name: 'Буря Степи', nameEn: 'Steppe Tempest', mana: 22, unlockLvl: 10, desc: 'Урон 3.2× Атаки + взрыв случайной линии.', descEn: 'Deals 3.2× Attack + clears a random row.' }
    ]
  }
};

export const CHAPTERS = [
  {
    id: 1, biome: 'forest',
    name: 'Глава I: Пепельный Бор', nameEn: 'Chapter I: The Ashen Pinewood',
    desc: 'Обугленные сосны и тлеющий мох у подножия Кургана.',
    descEn: 'Charred pines and smoldering moss at the foot of the Kurgan.',
    story: 'Три луны назад над Пепельным Курганом раскололось небо, и серый пепел накрыл княжеские земли. Деревни опустели, а древние капища проснулись. Вы вступаете в обугленный бор, где первый страж уже чует живую кровь.',
    storyEn: 'Three moons ago, the sky split above the Ash Kurgan, blanketing the realm in gray cinders. Villages fell silent and ancient shrines awoke. You enter the charred pinewood where the first guardian already scents living blood.',
    boss: {
      name: 'Костяной Воевода', nameEn: 'Bone Voivode', hp: 145, atk: 14,
      lines: [
        '«Ни один смертный не пройдёт за черту пепла!»',
        '«Мои кости закалены в горниле Кургана! Вставайте, павшие!»',
        '«Клянусь Владыкой... я заберу тебя с собой в Навь!»'
      ],
      linesEn: [
        '“No mortal shall cross the line of ash!”',
        '“My bones were forged in the Kurgan’s furnace! Rise, O fallen!”',
        '“By the Lord’s oath... I will drag you into Nav with me!”'
      ]
    }
  },
  {
    id: 2, biome: 'swamp',
    name: 'Глава II: Костяные Топи', nameEn: 'Chapter II: Bone Marshes',
    desc: 'Ядовитые испарения и блуждающие болотные огни.',
    descEn: 'Toxic vapors and wandering marsh lights.',
    story: 'За сгоревшим лесом тропа тонет в трясине, где веками хоронили нечистых колдунов. Болотные огни заманивают путников в омуты, а в самой глубине топей пробудилась их древняя хозяйка.',
    storyEn: 'Beyond the burned forest, the path sinks into a mire where dark sorcerers were buried for centuries. Marsh lights lure travelers into black pools, and deep within the bog its ancient mistress has awakened.',
    boss: {
      name: 'Матерь Топей', nameEn: 'Mother of the Mire', hp: 185, atk: 16,
      lines: [
        '«Ступай мягче, гость... трясина любит терпеливых.»',
        '«Яд в твоих жилах поёт колыбельную! Дыши глубже!»',
        '«Топь поглотит твои кости без остатка!»'
      ],
      linesEn: [
        '“Tread softly, guest... the mire favors the patient.”',
        '“The venom in your veins sings a lullaby! Breathe deeper!”',
        '“The bog shall swallow your bones without a trace!”'
      ]
    }
  },
  {
    id: 3, biome: 'canyon',
    name: 'Глава III: Волчий Овраг', nameEn: 'Chapter III: Wolf Ravine',
    desc: 'Эхо звериного воя и багровые уступы.',
    descEn: 'Echoes of feral howls and crimson cliffs.',
    story: 'Выбравшись из болот, вы поднимаетесь к красным скалам Волчьего Оврага. Стаи оборотней, испивших пепельной воды, сбились под знаменем свирепого вожака.',
    storyEn: 'Emerging from the bogs, you climb toward the red cliffs of Wolf Ravine. Packs of skinchangers who drank the ashen waters have gathered beneath a ferocious alpha.',
    boss: {
      name: 'Альфа-Волкодлак', nameEn: 'Alpha Volkodlak', hp: 225, atk: 19,
      lines: [
        '«Свежая добыча сама пришла в логово стаи!»',
        '«Кровь! Больше крови под багровой луной!»',
        '«Р-р-разорву! Никто не уйдёт из оврага!»'
      ],
      linesEn: [
        '“Fresh prey walks straight into the pack’s den!”',
        '“Blood! More blood beneath the crimson moon!”',
        '“I’ll tear you apart! None leave this ravine!”'
      ]
    }
  },
  {
    id: 4, biome: 'snow',
    name: 'Глава IV: Ледяной Перевал', nameEn: 'Chapter IV: Frostbite Pass',
    desc: 'Вечная вьюга, сковывающая клинки и дыхание.',
    descEn: 'An eternal blizzard freezing blades and breath alike.',
    story: 'На перевале пепел смешивается со снегом. Древние дружинники, замёрзшие здесь во время забытого похода, поднялись по зову Кургана в ледяных латах.',
    storyEn: 'Upon the mountain pass, cinders mingle with snow. Ancient warriors frozen here during a forgotten campaign have risen in ice-bound mail at the Kurgan’s call.',
    boss: {
      name: 'Ледяной Богатырь', nameEn: 'Frost Bogatyr', hp: 270, atk: 21,
      lines: [
        '«Холод хранит верность лучше любой клятвы.»',
        '«Буря сметает живых, как сухую листву!»',
        '«Мой ледяной панцирь не дрогнет!»'
      ],
      linesEn: [
        '“Cold keeps faith better than any oath.”',
        '“The blizzard sweeps the living like dry leaves!”',
        '“My frost-forged armor shall not falter!”'
      ]
    }
  },
  {
    id: 5, biome: 'eclipse',
    name: 'Глава V: Храм Затмения', nameEn: 'Chapter V: Temple of Eclipse',
    desc: 'Чёрные менгиры и тени отступников-волхвов.',
    descEn: 'Black menhirs and shadows of apostate volkhvs.',
    story: 'На середине пути высится Храм Затмения — место, где отступники-волхвы впервые вскрыли печать под Курганом. Здесь воздух гудит от запретных заклятий.',
    storyEn: 'Midway stands the Temple of Eclipse—where apostate volkhvs first broke the seal beneath the Kurgan. Here the air hums with forbidden incantations.',
    boss: {
      name: 'Волхв Затмения', nameEn: 'Volkhv of Eclipse', hp: 320, atk: 24,
      lines: [
        '«Мы погасили солнце, чтобы увидеть истинный свет пепла.»',
        '«Тьма сгущается! Твои руны бессильны против затмения!»',
        '«Загляни в бездну между звёзд и сгори!»'
      ],
      linesEn: [
        '“We quenched the sun to behold the true light of ash.”',
        '“Darkness gathers! Your runes are powerless against the eclipse!”',
        '“Gaze into the void between stars and burn!”'
      ]
    }
  },
  {
    id: 6, biome: 'lava',
    name: 'Глава VI: Огненные Разломы', nameEn: 'Chapter VI: Magma Rifts',
    desc: 'Трещины в земной тверди и жар подземного горнила.',
    descEn: 'Fissures in the earth and heat of the subterranean forge.',
    story: 'Земля у подножия главного хребта расколота лавовыми реками. В этих разломах жрецы пепла куют чёрные клинки для грядущего нашествия.',
    storyEn: 'The earth beneath the main ridge is split by rivers of lava. Within these rifts, ash priests forge black blades for the coming invasion.',
    boss: {
      name: 'Жрец Пепла', nameEn: 'Priest of Cinders', hp: 375, atk: 27,
      lines: [
        '«Всё рождается в огне и в пепел возвращается!»',
        '«Горнило требует новой жертвы!»',
        '«Сгори дотла во славу Великого Кургана!»'
      ],
      linesEn: [
        '“All is born in fire and to cinders shall return!”',
        '“The furnace demands a fresh sacrifice!”',
        '“Burn to ash for the glory of the Great Kurgan!”'
      ]
    }
  },
  {
    id: 7, biome: 'ruins',
    name: 'Глава VII: Забытое Городище', nameEn: 'Chapter VII: Forgotten Stronghold',
    desc: 'Призрачные башни павшей древней столицы.',
    descEn: 'Spectral towers of a fallen ancient capital.',
    story: 'Руины некогда великого града стерегут его бывшие защитники, обращённые в призраков. Над центральной башней кружит крылатый вестник гибели.',
    storyEn: 'The ruins of a once-great city are guarded by its former defenders turned wraiths. Above the central tower circles a winged harbinger of doom.',
    boss: {
      name: 'Буревестник Праха', nameEn: 'Harbinger of Dust', hp: 430, atk: 30,
      lines: [
        '«Этот град пал за тысячу лет до твоего рождения.»',
        '«Ветер праха сдует тебя со стен!»',
        '«Небо обрушится на твою голову!»'
      ],
      linesEn: [
        '“This city fell a thousand years before your birth.”',
        '“The wind of dust shall sweep you from these walls!”',
        '“The sky itself shall crash upon your head!”'
      ]
    }
  },
  {
    id: 8, biome: 'mist',
    name: 'Глава VIII: Мёртвые Озёра', nameEn: 'Chapter VIII: Dead Lakes',
    desc: 'Зеркальная чёрная гладь и шёпот утопленников.',
    descEn: 'Mirror-black waters and whispers of the drowned.',
    story: 'У Мёртвых Озёр вода не отражает неба — лишь лица тех, кто не вернулся из похода. На берегу ждёт Палач Кургана, собирающий дань с каждой души.',
    storyEn: 'At the Dead Lakes, the water reflects no sky—only the faces of those who never returned. On the shore waits the Kurgan Executioner, collecting toll from every soul.',
    boss: {
      name: 'Палач Кургана', nameEn: 'Kurgan Executioner', hp: 495, atk: 33,
      lines: [
        '«Твоё имя уже высечено на моём топоре.»',
        '«Никакой щит не спасёт от приговора!»',
        '«Склони голову! Час расплаты пробил!»'
      ],
      linesEn: [
        '“Your name is already carved upon my axe.”',
        '“No shield can stay the executioner’s sentence!”',
        '“Bow your head! The hour of reckoning has struck!”'
      ]
    }
  },
  {
    id: 9, biome: 'void',
    name: 'Глава IX: Врата Печати', nameEn: 'Chapter IX: Gates of the Seal',
    desc: 'Последний рубеж перед Сердцем Пепельного Кургана.',
    descEn: 'The final threshold before the Heart of the Ash Kurgan.',
    story: 'Перед вами исполинские врата из чёрного обсидиана. Древний Страж Печати, созданный первыми богами, испытывает каждого, кто осмелится войти в Сердце.',
    storyEn: 'Before you tower colossal gates of black obsidian. The ancient Keeper of the Seal, wrought by the first gods, tests all who dare enter the Heart.',
    boss: {
      name: 'Страж Печати', nameEn: 'Keeper of the Seal', hp: 560, atk: 37,
      lines: [
        '«Врата заперты не для защиты Владыки, а чтобы удержать его внутри.»',
        '«Докажи, что твоя воля крепче обсидиана!»',
        '«Печать дрогнула... да помогут тебе древние боги!»'
      ],
      linesEn: [
        '“These gates are locked not to guard the Lord, but to keep him bound.”',
        '“Prove your will is harder than obsidian!”',
        '“The seal wavers... may the old gods aid you!”'
      ]
    }
  },
  {
    id: 10, biome: 'heart',
    name: 'Глава X: Сердце Кургана', nameEn: 'Chapter X: Heart of the Kurgan',
    desc: 'Обсидиановый трон Владыки Пепельного Кургана.',
    descEn: 'The obsidian throne of the Lord of the Ash Kurgan.',
    story: 'В самом сердце Кургана пылает чёрное солнце. На троне из спечённых костей и пепла восседает Владыка. От вашего клинка и выборов в пути зависит, взойдёт ли над землёй новый рассвет.',
    storyEn: 'In the very heart of the Kurgan burns a black sun. Upon a throne of fused bone and cinder sits the Lord. Upon your blade and past choices depends whether a new dawn rises over the land.',
    boss: {
      name: 'Владыка Пепельного Кургана', nameEn: 'Lord of the Ash Kurgan', hp: 660, atk: 42,
      lines: [
        '«Ты прошёл десять кругов пепла лишь затем, чтобы стать частью моего трона.»',
        '«Восстань, пламя древней Нави! Сотри эту искру!»',
        '«Невозможно... неужели свет всё ещё жив в этом мире?!»'
      ],
      linesEn: [
        '“You crossed ten circles of ash only to become part of my throne.”',
        '“Rise, flame of ancient Nav! Extinguish this spark!”',
        '“Impossible... does light still endure within this world?!”'
      ]
    }
  }
];

export const TALENT_TREES = {
  offense: {
    name: '⚔️ Натиск', nameEn: '⚔️ Offense',
    nodes: [
      { id: 'off1', name: 'Острый Клинок', nameEn: 'Keen Edge', desc: '+3 к базовой Атаке', descEn: '+3 Base Attack', effect: { atk: 3 } },
      { id: 'off2', name: 'Глаз Сокола', nameEn: 'Falcon Eye', desc: '+7% к шансу крита', descEn: '+7% Critical Chance', effect: { crit: 0.07 } },
      { id: 'off3', name: 'Искра Каскада', nameEn: 'Cascade Spark', desc: '+6% к бонусу каскадов', descEn: '+6% Cascade Damage Bonus', effect: { cascade: 0.06 } },
      { id: 'off4', name: 'Жар Боя', nameEn: 'Battle Heat', desc: 'Комбо ×3 накладывает Ожог', descEn: 'Combo ×3 inflicts Burn', effect: { comboBurn: true } },
      { id: 'off5', name: 'Ярость Крови', nameEn: 'Blood Fury', desc: '+25% урона при HP < 40%', descEn: '+25% Damage when HP < 40%', effect: { lowHpDmg: 0.25 } },
      { id: 'off6', name: 'Печать Воина', nameEn: 'Warrior Seal', desc: '+6 Атаки и +10% крита', descEn: '+6 Attack and +10% Crit', effect: { atk: 6, crit: 0.10 } }
    ]
  },
  defense: {
    name: '🛡️ Стойкость', nameEn: '🛡️ Defense',
    nodes: [
      { id: 'def1', name: 'Кованая Плоть', nameEn: 'Forged Flesh', desc: '+18 к макс. HP', descEn: '+18 Max HP', effect: { maxHp: 18 } },
      { id: 'def2', name: 'Оплот Духа', nameEn: 'Spirit Bastion', desc: '+15% к эффективности щита', descEn: '+15% Shield Gain', effect: { shieldPct: 0.15 } },
      { id: 'def3', name: 'Шипы Кургана', nameEn: 'Kurgan Thorns', desc: 'Возвращает 4 урона при блоке', descEn: 'Reflects 4 damage on block', effect: { thorns: 4 } },
      { id: 'def4', name: 'Живая Вода', nameEn: 'Living Water', desc: '+15% к лечению', descEn: '+15% Healing Power', effect: { healPct: 0.15 } },
      { id: 'def5', name: 'Несокрушимость', nameEn: 'Unbreakable', desc: 'Лимит щита +12% maxHp', descEn: '+12% Max HP Shield Cap', effect: { shieldCap: 0.12 } },
      { id: 'def6', name: 'Благословение Рода', nameEn: 'Ancestral Blessing', desc: '+30 HP и +12 Щита в начале боя', descEn: '+30 HP and +12 Shield at battle start', effect: { maxHp: 30, startShield: 12 } }
    ]
  },
  utility: {
    name: '✨ Мудрость', nameEn: '✨ Utility',
    nodes: [
      { id: 'uti1', name: 'Источник Маны', nameEn: 'Mana Wellspring', desc: '+2 маны каждый ход', descEn: '+2 Mana every turn', effect: { manaRegen: 2 } },
      { id: 'uti2', name: 'Алхимия Яда', nameEn: 'Venom Alchemy', desc: '+25% урона ядом', descEn: '+25% Poison Damage', effect: { poisonPct: 0.25 } },
      { id: 'uti3', name: 'Удача Путника', nameEn: 'Wayfarer Luck', desc: '+25% золота за бои', descEn: '+25% Gold from battles', effect: { goldPct: 0.25 } },
      { id: 'uti4', name: 'Скорый Заряд', nameEn: 'Swift Charge', desc: 'Ульта заряжается на 2 матча быстрее', descEn: 'Ultimate charges 2 matches faster', effect: { ultFast: 2 } },
      { id: 'uti5', name: 'Очищение', nameEn: 'Purification', desc: 'Проклятые руны наносят 1 урон вместо 3', descEn: 'Cursed runes deal 1 damage instead of 3', effect: { curseResist: true } },
      { id: 'uti6', name: 'Властелин Рун', nameEn: 'Runemaster', desc: 'Спецруны наносят +25% урона', descEn: 'Special runes deal +25% damage', effect: { specPct: 0.25 } }
    ]
  }
};

export const RELICS = [
  { id: 'r_f1', set: 'fire', icon: '🔥', name: 'Уголь Перуна', nameEn: 'Perun’s Ember', desc: '+3 Атаки', descEn: '+3 Attack' },
  { id: 'r_f2', set: 'fire', icon: '🌋', name: 'Пепельный Перстень', nameEn: 'Ashen Ring', desc: '+6% крита', descEn: '+6% Crit' },
  { id: 'r_f3', set: 'fire', icon: '☄️', name: 'Огниво Сварога', nameEn: 'Svarog’s Flint', desc: 'Спецруны +15% урона', descEn: 'Special runes +15% damage' },
  { id: 'r_f4', set: 'fire', icon: '🕯️', name: 'Свеча Кургана', nameEn: 'Kurgan Candle', desc: 'Урон Ожогом +2', descEn: '+2 Burn damage' },
  { id: 'r_f5', set: 'fire', icon: '🗡️', name: 'Кинжал Жертвы', nameEn: 'Sacrificial Dagger', desc: '+4 Атаки в начале боя', descEn: '+4 Attack at battle start' },
  { id: 'r_w1', set: 'water', icon: '💧', name: 'Слеза Русалки', nameEn: 'Rusalka’s Tear', desc: '+15% лечения', descEn: '+15% Healing' },
  { id: 'r_w2', set: 'water', icon: '❄️', name: 'Осколок Мороза', nameEn: 'Frost Shard', desc: '+5 макс. Маны', descEn: '+5 Max Mana' },
  { id: 'r_w3', set: 'water', icon: '🫧', name: 'Болотный Фиал', nameEn: 'Bog Phial', desc: '+20% урона ядом', descEn: '+20% Poison damage' },
  { id: 'r_w4', set: 'water', icon: '🌊', name: 'Гребень Волны', nameEn: 'Wave Crest', desc: '+3 маны в начале боя', descEn: '+3 Mana at battle start' },
  { id: 'r_w5', set: 'water', icon: '🧿', name: 'Око Тумана', nameEn: 'Eye of Mist', desc: 'Заморозка наносит 8 урона', descEn: 'Freeze deals 8 damage' },
  { id: 'r_e1', set: 'earth', icon: '🪨', name: 'Камень Алатырь', nameEn: 'Alatyr Stone', desc: '+15 макс. HP', descEn: '+15 Max HP' },
  { id: 'r_e2', set: 'earth', icon: '🛡️', name: 'Железный Оберег', nameEn: 'Iron Amulet', desc: '+8 Щита в начале боя', descEn: '+8 Shield at battle start' },
  { id: 'r_e3', set: 'earth', icon: '🌿', name: 'Корень Жизни', nameEn: 'Root of Life', desc: '+5 HP после каждого боя', descEn: '+5 HP after every battle' },
  { id: 'r_e4', set: 'earth', icon: '🪙', name: 'Клад Купца', nameEn: 'Merchant Hoard', desc: '+20% золота', descEn: '+20% Gold' },
  { id: 'r_e5', set: 'earth', icon: '⛰️', name: 'Сердце Горы', nameEn: 'Mountain Heart', desc: '+12% к щиту', descEn: '+12% Shield gain' },
  { id: 'r_a1', set: 'air', icon: '🪶', name: 'Перо Финиста', nameEn: 'Finist’s Feather', desc: '+7% крита', descEn: '+7% Crit' },
  { id: 'r_a2', set: 'air', icon: '⚡', name: 'Искра Грозы', nameEn: 'Storm Spark', desc: '4-в-ряд даёт +3 маны', descEn: '4-match grants +3 Mana' },
  { id: 'r_a3', set: 'air', icon: '🌪️', name: 'Свисток Ветра', nameEn: 'Wind Whistle', desc: '+10% к урону каскадов', descEn: '+10% Cascade damage' },
  { id: 'r_a4', set: 'air', icon: '🔔', name: 'Колокольчик Степи', nameEn: 'Steppe Bell', desc: 'Ульта заряжается быстрее', descEn: 'Ultimate charges faster' },
  { id: 'r_a5', set: 'air', icon: '🦅', name: 'Коготь Беркута', nameEn: 'Eagle Talon', desc: '+3 Атаки и +3% крита', descEn: '+3 Attack and +3% Crit' }
];

export const RELIC_SETS = {
  fire:  { name: 'Сет Огня (3+)', nameEn: 'Fire Set (3+)', bonus: '+15% урона с руки и Ожог при крите', bonusEn: '+15% Strike damage & Burn on crit' },
  water: { name: 'Сет Воды (3+)', nameEn: 'Water Set (3+)', bonus: '+20% лечения и +2 маны каждый ход', bonusEn: '+20% Healing & +2 Mana per turn' },
  earth: { name: 'Сет Земли (3+)', nameEn: 'Earth Set (3+)', bonus: '+25 макс. HP и +15% к щиту', bonusEn: '+25 Max HP & +15% Shield gain' },
  air:   { name: 'Сет Воздуха (3+)', nameEn: 'Air Set (3+)', bonus: '+12% крита и +2 заряда ульты в начале боя', bonusEn: '+12% Crit & +2 Ultimate charge at start' }
};

export const EQUIPMENT_POOL = [
  { id: 'eq_w1', slot: 'weapon', name: 'Булатный Меч', nameEn: 'Damascus Sword', atk: 4, crit: 0.04, special: null, price: 65 },
  { id: 'eq_w2', slot: 'weapon', name: 'Секира Пламени', nameEn: 'Flame Broadaxe', atk: 6, crit: 0.05, special: 'comboBurn', desc: 'Комбо ×3 накладывает Ожог', descEn: 'Combo ×3 inflicts Burn', price: 110 },
  { id: 'eq_w3', slot: 'weapon', name: 'Клинок Нави', nameEn: 'Blade of Nav', atk: 8, crit: 0.08, special: 'critPoison', desc: 'Крит накладывает 3 Яда', descEn: 'Crits inflict 3 Poison', price: 155 },
  { id: 'eq_a1', slot: 'armor', name: 'Кольчуга Дружинника', nameEn: 'Druzhina Mail', hp: 20, shield: 6, special: null, price: 60 },
  { id: 'eq_a2', slot: 'armor', name: 'Панцирь Кургана', nameEn: 'Kurgan Plate', hp: 35, shield: 12, special: 'thorns', desc: 'Возвращает 3 урона', descEn: 'Reflects 3 damage', price: 115 },
  { id: 'eq_a3', slot: 'armor', name: 'Плащ Туманов', nameEn: 'Cloak of Mists', hp: 28, shield: 10, special: 'startMana', desc: '+6 маны в начале боя', descEn: '+6 Mana at battle start', price: 145 },
  { id: 'eq_m1', slot: 'amulet', name: 'Лунница Ведуньи', nameEn: 'Vedunya Lunula', hp: 12, crit: 0.05, special: 'healBoost', desc: '+15% лечения', descEn: '+15% Healing', price: 75 },
  { id: 'eq_m2', slot: 'amulet', name: 'Коловрат Света', nameEn: 'Kolovrat of Light', atk: 4, hp: 18, special: 'ultBoost', desc: '+1 заряд ульты за ход', descEn: '+1 Ultimate charge per turn', price: 130 }
];

/** 25 уникальных сюжетных встреч (первые 5 влияют на Эпилог через флаги) */
export const EVENTS = [
  {
    id: 'ev_flag1', flag: 'spared_spirit', icon: '👻',
    title: 'Дух Старого Кузнеца', titleEn: 'Spirit of the Old Smith',
    desc: 'В разрушенной кузнице призрак раздувает призрачные мехи: «Не дай горну погаснуть, путник — и я выкую тебе оберег.»',
    descEn: 'In a ruined smithy, a specter pumps ghostly bellows: “Keep the forge lit, traveler—and I shall temper a charm for you.”',
    choices: [
      { text: 'Поддержать огонь (+15 Свет, +1 реликвия)', textEn: 'Tend the fire (+15 Light, +1 Relic)', align: 15, relic: true, setFlag: true },
      { text: 'Забрать угли силой (-15 Пепел, +70 золота)', textEn: 'Seize the embers by force (-15 Ash, +70 Gold)', align: -15, gold: 70, setFlag: false }
    ]
  },
  {
    id: 'ev_flag2', flag: 'sealed_altar', icon: '⛩️',
    title: 'Алтарь Затмения', titleEn: 'Altar of Eclipse',
    desc: 'Чёрный камень пульсирует тёмной силой: «Прими пепел в сердце — и клинок твой станет беспощадным.»',
    descEn: 'A black stone pulses with dark power: “Welcome ash into your heart—and your blade shall know no mercy.”',
    choices: [
      { text: 'Освятить алтарь (+15 Свет, +25 HP)', textEn: 'Consecrate the altar (+15 Light, +25 HP)', align: 15, heal: 25, setFlag: true },
      { text: 'Принять силу Пепла (-15 Пепел, +4 Атаки)', textEn: 'Embrace Ashen power (-15 Ash, +4 Attack)', align: -15, atk: 4, setFlag: false }
    ]
  },
  {
    id: 'ev_flag3', flag: 'saved_caravan', icon: '🛒',
    title: 'Заблудший Обоз', titleEn: 'Stranded Caravan',
    desc: 'Купцы сбились с дороги в густом тумане, а вокруг уже кружат тени.',
    descEn: 'Merchants have lost their way in thick mist while shadows circle nearby.',
    choices: [
      { text: 'Вывести обоз на тракт (+10 Свет, +55 золота)', textEn: 'Guide the caravan to safety (+10 Light, +55 Gold)', align: 10, gold: 55, setFlag: true },
      { text: 'Обыскать повозки (-15 Пепел, +1 экипировка)', textEn: 'Plunder the wagons (-15 Ash, +1 Gear)', align: -15, gear: true, setFlag: false }
    ]
  },
  {
    id: 'ev_flag4', flag: 'oath_keeper', icon: '🗡️',
    title: 'Клятва Павшего Витязя', titleEn: 'Oath of the Fallen Vityaz',
    desc: 'Умирающий воин протягивает треснувший медальон: «Передай это тем, кто ждёт у подножия...»',
    descEn: 'A dying warrior offers a cracked medallion: “Carry this to those waiting at the foothills...”',
    choices: [
      { text: 'Принять клятву (+15 Свет, +1 очко таланта)', textEn: 'Swear the oath (+15 Light, +1 Talent Point)', align: 15, talentPt: 1, setFlag: true },
      { text: 'Пройти мимо (-10 Пепел, +30 HP)', textEn: 'Walk past (-10 Ash, +30 HP)', align: -10, heal: 30, setFlag: false }
    ]
  },
  {
    id: 'ev_flag5', flag: 'crown_refused', icon: '👑',
    title: 'Венец Пепла', titleEn: 'Crown of Cinders',
    desc: 'На обсидиановом постаменте покоится тлеющая корона древнего князя.',
    descEn: 'Upon an obsidian plinth rests the smoldering crown of an ancient prince.',
    choices: [
      { text: 'Разбить венец (+20 Свет, +20 макс. HP)', textEn: 'Shatter the crown (+20 Light, +20 Max HP)', align: 20, maxHp: 20, setFlag: true },
      { text: 'Надеть венец (-20 Пепел, +6 Атаки)', textEn: 'Don the crown (-20 Ash, +6 Attack)', align: -20, atk: 6, setFlag: false }
    ]
  },
  { id: 'ev_u1', icon: '🌲', title: 'Шепчущий Дуб', titleEn: 'Whispering Oak', desc: 'В дупле древнего дуба спрятан берестяной свиток и кошель.', descEn: 'Inside an ancient oak hollow lies a birch scroll and a purse.', choices: [{ text: 'Взять кошель (+45 золота)', textEn: 'Take the purse (+45 Gold)', gold: 45, align: 0 }, { text: 'Прочесть заговор (+2 Атаки)', textEn: 'Read the incantation (+2 Attack)', atk: 2, align: -5 }] },
  { id: 'ev_u2', icon: '🕯️', title: 'Часовня Забытых', titleEn: 'Chapel of the Forgotten', desc: 'Одинокая свеча горит на ветру, не угасая.', descEn: 'A solitary candle burns against the gale without flickering out.', choices: [{ text: 'Помолиться у свечи (+30 HP, +10 Свет)', textEn: 'Pray by the candle (+30 HP, +10 Light)', heal: 30, align: 10 }, { text: 'Забрать подсвечник (+50 золота, -10 Пепел)', textEn: 'Take the candlestick (+50 Gold, -10 Ash)', gold: 50, align: -10 }] },
  { id: 'ev_u3', icon: '🏺', title: 'Курган Древнего Князя', titleEn: 'Ancient Prince Barrow', desc: 'Каменная плита сдвинута, изнутри тянет холодом.', descEn: 'A stone slab lies shifted; cold air drafts from within.', choices: [{ text: 'Спуститься в склеп (+1 реликвия, -12 HP)', textEn: 'Descend into the crypt (+1 Relic, -12 HP)', relic: true, heal: -12, align: -5 }, { text: 'Закрыть плиту (+15 макс. HP, +10 Свет)', textEn: 'Seal the slab (+15 Max HP, +10 Light)', maxHp: 15, align: 10 }] },
  { id: 'ev_u4', icon: '🐺', title: 'Раненый Лютоволк', titleEn: 'Wounded Direwolf', desc: 'Огромный серый волк попал в железный капкан браконьеров.', descEn: 'A massive gray wolf is caught in an iron poacher trap.', choices: [{ text: 'Освободить зверя (+10 Свет, +20 HP)', textEn: 'Free the beast (+10 Light, +20 HP)', heal: 20, align: 10 }, { text: 'Добить и снять шкуру (+45 золота, -10 Пепел)', textEn: 'Skin the beast (+45 Gold, -10 Ash)', gold: 45, align: -10 }] },
  { id: 'ev_u5', icon: '🔮', title: 'Колодец Отражений', titleEn: 'Well of Reflections', desc: 'В чёрной воде видны возможные пути вашей судьбы.', descEn: 'In the black water shimmer possible paths of your fate.', choices: [{ text: 'Испиты воды мудрости (+1 очко таланта)', textEn: 'Drink the water of wisdom (+1 Talent Point)', talentPt: 1, align: 5 }, { text: 'Бросить монету (+25 макс. HP)', textEn: 'Toss a coin (+25 Max HP)', maxHp: 25, align: 5 }] },
  { id: 'ev_u6', icon: '⚒️', title: 'Походная Наковальня', titleEn: 'Field Anvil', desc: 'Брошенная наковальня ещё хранит тепло недавней ковки.', descEn: 'An abandoned anvil still holds the warmth of recent forging.', choices: [{ text: 'Перековать оружие (+3 Атаки)', textEn: 'Reforge weapon (+3 Attack)', atk: 3, align: 0 }, { text: 'Укрепить доспех (+20 макс. HP)', textEn: 'Reinforce armor (+20 Max HP)', maxHp: 20, align: 0 }] },
  { id: 'ev_u7', icon: '🌿', title: 'Поляна Жизнецвета', titleEn: 'Lifebloom Glade', desc: 'Среди пепла пробились светящиеся изумрудные травы.', descEn: 'Luminous emerald herbs sprout amid the gray cinders.', choices: [{ text: 'Собрать целебный отвар (+45 HP)', textEn: 'Brew healing draught (+45 HP)', heal: 45, align: 5 }, { text: 'Выкопать корни на продажу (+40 золота)', textEn: 'Dig roots for sale (+40 Gold)', gold: 40, align: 0 }] },
  { id: 'ev_u8', icon: '🦅', title: 'Гнездо Беркута', titleEn: 'Golden Eagle Nest', desc: 'На вершине утёса блестят трофеи, принесённые гигантской птицей.', descEn: 'Atop a crag gleam trophies carried by a giant bird.', choices: [{ text: 'Осторожно забрать снаряжение (+1 экипировка)', textEn: 'Carefully retrieve gear (+1 Gear)', gear: true, align: 0 }, { text: 'Оставить подношение (+10 Свет, +15 макс. HP)', textEn: 'Leave an offering (+10 Light, +15 Max HP)', maxHp: 15, align: 10 }] },
  { id: 'ev_u9', icon: '🕸️', title: 'Паутина Лихолесья', titleEn: 'Mirkwood Web', desc: 'В серебристых нитях запутался путник в богатом кафтане.', descEn: 'A traveler in a rich caftan is tangled in silvery threads.', choices: [{ text: 'Разрубить паутину (+10 Свет, +40 золота)', textEn: 'Cut the webs (+10 Light, +40 Gold)', gold: 40, align: 10 }, { text: 'Обыскать и уйти (-15 Пепел, +65 золота)', textEn: 'Loot and leave (-15 Ash, +65 Gold)', gold: 65, align: -15 }] },
  { id: 'ev_u10', icon: '🗿', title: 'Каменная Баба', titleEn: 'Stone Idol', desc: 'Древний истукан смотрит на восток пустыми глазницами.', descEn: 'An ancient monolith gazes eastward with hollow eyes.', choices: [{ text: 'Поклониться предкам (+20 HP, +2 Атаки)', textEn: 'Honor the ancestors (+20 HP, +2 Attack)', heal: 20, atk: 2, align: 5 }, { text: 'Выломать самоцветы (+55 золота, -10 Пепел)', textEn: 'Pry out gemstones (+55 Gold, -10 Ash)', gold: 55, align: -10 }] },
  { id: 'ev_u11', icon: '🧪', title: 'Повозка Знахаря', titleEn: 'Apothecary Cart', desc: 'Среди битых склянок уцелели два странных эликсира.', descEn: 'Among shattered vials, two strange elixirs remain intact.', choices: [{ text: 'Выпить алый настой (+3 Атаки, -10 HP)', textEn: 'Drink crimson draught (+3 Attack, -10 HP)', atk: 3, heal: -10, align: -5 }, { text: 'Выпить зелёный настой (+35 HP)', textEn: 'Drink emerald draught (+35 HP)', heal: 35, align: 5 }] },
  { id: 'ev_u12', icon: '🔥', title: 'Негасимый Костёр', titleEn: 'Undying Bonfire', desc: 'Пламя горит без дров, излучая спокойствие.', descEn: 'Flames dance without wood, radiating calm.', choices: [{ text: 'Согреться у огня (+30 HP, +5 Свет)', textEn: 'Warm yourself (+30 HP, +5 Light)', heal: 30, align: 5 }, { text: 'Закалить клинок в пламени (+2 Атаки)', textEn: 'Temper blade in flame (+2 Attack)', atk: 2, align: 0 }] },
  { id: 'ev_u13', icon: '📜', title: 'Берестяная Грамота', titleEn: 'Birchbark Chronicle', desc: 'Записи предыдущего отряда, сгинувшего в этих землях.', descEn: 'Notes left by a prior company that perished in these lands.', choices: [{ text: 'Изучить тактику (+1 очко таланта)', textEn: 'Study their tactics (+1 Talent Point)', talentPt: 1, align: 5 }, { text: 'Забрать карту тайников (+50 золота)', textEn: 'Take stash map (+50 Gold)', gold: 50, align: 0 }] },
  { id: 'ev_u14', icon: '🌙', title: 'Лунный Камень', titleEn: 'Moonstone', desc: 'Осколок метеорита светится холодным серебром.', descEn: 'A meteorite shard glows with cold silver light.', choices: [{ text: 'Коснуться камня (+20 макс. HP)', textEn: 'Touch the stone (+20 Max HP)', maxHp: 20, align: 5 }, { text: 'Расколоть на руны (+3 Атаки)', textEn: 'Shatter into runes (+3 Attack)', atk: 3, align: -5 }] },
  { id: 'ev_u15', icon: '🐺', title: 'След Белого Волка', titleEn: 'Trail of the White Wolf', desc: 'Призрачный зверь зовёт вас в сторону от главной тропы.', descEn: 'A spectral beast beckons you off the main trail.', choices: [{ text: 'Последовать за ним (+1 реликвия)', textEn: 'Follow the spirit (+1 Relic)', relic: true, align: 10 }, { text: 'Не сходить с пути (+25 HP)', textEn: 'Stay on the path (+25 HP)', heal: 25, align: 0 }] },
  { id: 'ev_u16', icon: '⚱️', title: 'Урна с Пеплом Героев', titleEn: 'Urn of Fallen Heroes', desc: 'На урне выбиты имена защитников старой заставы.', descEn: 'Names of old outpost defenders are etched upon the urn.', choices: [{ text: 'Развеять пепел с почестями (+15 Свет, +25 HP)', textEn: 'Scatter ashes with honor (+15 Light, +25 HP)', heal: 25, align: 15 }, { text: 'Поглотить силу предков (-15 Пепел, +4 Атаки)', textEn: 'Absorb ancestral might (-15 Ash, +4 Attack)', atk: 4, align: -15 }] },
  { id: 'ev_u17', icon: '🌉', title: 'Разрушенный Мост', titleEn: 'Broken Bridge', desc: 'Через глубокую расселину перекинуты гнилые брёвна.', descEn: 'Rotting logs span a deep chasm.', choices: [{ text: 'Перебраться с риском (+1 экипировка, -10 HP)', textEn: 'Cross cautiously (+1 Gear, -10 HP)', gear: true, heal: -10, align: 0 }, { text: 'Обойти ущелье (+30 золота)', textEn: 'Detour around chasm (+30 Gold)', gold: 30, align: 0 }] },
  { id: 'ev_u18', icon: '🔔', title: 'Вечевой Колокол', titleEn: 'Veche Bell', desc: 'Треснувший бронзовый колокол висит на покосившейся балке.', descEn: 'A cracked bronze bell hangs from a crooked beam.', choices: [{ text: 'Ударить в колокол (+10 Свет, +2 Атаки)', textEn: 'Ring the bell (+10 Light, +2 Attack)', atk: 2, align: 10 }, { text: 'Снять бронзу (+45 золота)', textEn: 'Salvage the bronze (+45 Gold)', gold: 45, align: -5 }] },
  { id: 'ev_u19', icon: '💧', title: 'Родник Перуна', titleEn: 'Perun’s Spring', desc: 'Чистейшая вода бьёт прямо из чёрного базальта.', descEn: 'Crystal water surges straight from black basalt.', choices: [{ text: 'Омыть раны (+40 HP)', textEn: 'Wash your wounds (+40 HP)', heal: 40, align: 5 }, { text: 'Наполнить фляги (+15 макс. HP)', textEn: 'Fill your flasks (+15 Max HP)', maxHp: 15, align: 5 }] },
  { id: 'ev_u20', icon: '🐦‍⬛', title: 'Вещий Ворон', titleEn: 'Prophetic Raven', desc: 'Трёхглазый ворон роняет к вашим ногам блестящий ключ.', descEn: 'A three-eyed raven drops a gleaming key at your feet.', choices: [{ text: 'Открыть тайник ворона (+60 золота)', textEn: 'Open the raven’s cache (+60 Gold)', gold: 60, align: 0 }, { text: 'Отблагодарить птицу (+10 Свет, +20 HP)', textEn: 'Thank the bird (+10 Light, +20 HP)', heal: 20, align: 10 }] }
];

const SAVE_PREFIX = 'ash_kurgan_v41_slot_';
const LEGACY_KEYS = ['ash_kurgan_v4_slot_auto', 'ash_kurgan_v31_save'];

export function createRunState(classId = 'vityaz') {
  const cls = CLASSES[classId] || CLASSES.vityaz;
  return {
    version: 4.1, classId: cls.id, chapter: 1, level: 1, xp: 0,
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
      for (const lk of LEGACY_KEYS) {
        const legacy = localStorage.getItem(lk);
        if (legacy) {
          const parsed = JSON.parse(legacy);
          const old = parsed.run || parsed;
          const migrated = createRunState(old.classId || old.heroClass || 'vityaz');
          migrated.chapter = Math.min(10, old.chapter || 1);
          migrated.level = old.level || 1;
          migrated.gold = old.gold || 40;
          migrated.align = old.align || 0;
          GameState.run = migrated;
          saveToSlot('auto');
          return migrated;
        }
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
      return { slot, empty: false, savedAt, classId: run.classId, chapter: run.chapter, level: run.level };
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
