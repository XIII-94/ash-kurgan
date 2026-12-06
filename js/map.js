/**
 * Ветвящаяся карта 2 → 3 → 2 → Boss, межглавные сюжетные свитки,
 * экран Эпилога с последствиями флагов, магазин и 25 уникальных событий.
 */

import {
  CHAPTERS, CLASSES, EVENTS, RELICS, EQUIPMENT_POOL,
  GameState, getDerivedStats, saveToSlot
} from './state.js';
import { Audio } from './audio.js';
import { t, loc, getLanguage } from './i18n.js';

const NODE_ICONS = { combat: '⚔️', elite: '💀', event: '📜', shop: '🛒', camp: '🔥', boss: '👑' };

export function generateChapterMap() {
  const layout = [2, 3, 3, 2, 1];
  const cols = layout.map((count, colIdx) => {
    const nodes = [];
    for (let i = 0; i < count; i++) {
      const x = 90 + colIdx * 180;
      const y = count === 1 ? 210 : 90 + (i * 240) / (count - 1);
      let type = 'combat';
      if (colIdx === 4) type = 'boss';
      else if (colIdx === 0) type = i === 0 ? 'combat' : 'event';
      else if (colIdx === 3) type = i === 0 ? 'camp' : 'shop';
      else type = ['combat', 'event', 'elite', 'shop'][(colIdx + i + Math.floor(Math.random() * 2)) % 4];
      nodes.push({ id: `n_${colIdx}_${i}`, col: colIdx, row: i, x, y, type, next: [], visited: false });
    }
    return nodes;
  });

  for (let c = 0; c < cols.length - 1; c++) {
    const cur = cols[c], nxt = cols[c + 1];
    cur.forEach((node, idx) => {
      const primary = Math.min(nxt.length - 1, Math.round((idx / Math.max(1, cur.length - 1)) * (nxt.length - 1)));
      node.next.push(nxt[primary].id);
      if (nxt[primary + 1] && Math.random() < 0.6) node.next.push(nxt[primary + 1].id);
    });
    nxt.forEach((target, idx) => {
      if (!cur.some((n) => n.next.includes(target.id))) cur[Math.min(cur.length - 1, idx)].next.push(target.id);
    });
  }
  return { nodes: cols.flat(), currentNodeId: null };
}

/** Показывает межглавный сюжетный свиток с репликой героя */
export function openChapterScroll(onContinue) {
  const run = GameState.run;
  const ch = CHAPTERS[run.chapter - 1] || CHAPTERS[0];
  const cls = CLASSES[run.classId];

  const iconEl = document.getElementById('node-icon');
  const kickerEl = document.getElementById('node-kicker');
  const titleEl = document.getElementById('node-title');
  const dlgEl = document.getElementById('node-dialogue-box');
  const descEl = document.getElementById('node-desc');
  const extraEl = document.getElementById('node-extra');
  const choicesEl = document.getElementById('node-choices');

  iconEl.textContent = '📜';
  kickerEl.textContent = `${t('chapterScrollKicker')} · ${run.chapter} / 10`;
  titleEl.textContent = loc(ch, 'name');
  dlgEl.hidden = false;
  dlgEl.innerHTML = `<strong>${loc(cls, 'name')}:</strong> ${loc(cls, 'quote')}`;
  descEl.textContent = loc(ch, 'story');
  extraEl.innerHTML = '';
  choicesEl.innerHTML = '';

  const btn = document.createElement('button');
  btn.className = 'btn-primary tilt-btn';
  btn.textContent = t('continueJourney');
  btn.onclick = () => { Audio.playTick(); onContinue(); };
  choicesEl.appendChild(btn);
}

/** Показывает финальный свиток Эпилога с последствиями 5 сюжетных флагов */
export function openEpilogueScreen(onReturnMenu) {
  const run = GameState.run;
  const isEn = getLanguage() === 'en';
  const iconEl = document.getElementById('node-icon');
  const kickerEl = document.getElementById('node-kicker');
  const titleEl = document.getElementById('node-title');
  const dlgEl = document.getElementById('node-dialogue-box');
  const descEl = document.getElementById('node-desc');
  const extraEl = document.getElementById('node-extra');
  const choicesEl = document.getElementById('node-choices');

  let endingTitle, endingBody, endingQuote;
  if (run.align >= 20) {
    endingTitle = isEn ? 'Ending I: Dawn Over the Kurgan' : 'Концовка I: Светлый Рассвет';
    endingQuote = isEn ? '“The black sun shatters, and warm rain washes the gray cinders from the pines.”' : '«Чёрное солнце рассыпается искрами, и тёплый дождь смывает серый пепел с сосен.»';
    endingBody = isEn
      ? 'Having preserved mercy and ancient oaths, you turned the Kurgan’s heart into a beacon of renewal. Life returns to the scarred steppes.'
      : 'Сохранив милосердие и древние клятвы, вы обратили Сердце Кургана в маяк обновления. В израненные степи возвращается жизнь.';
  } else if (run.align <= -20) {
    endingTitle = isEn ? 'Ending II: Throne of Cinders' : 'Концовка II: Трон Пепла';
    endingQuote = isEn ? '“You claimed the obsidian crown—and the legions of Nav knelt before a new sovereign.”' : '«Вы возложили на чело обсидиановый венец — и легионы Нави преклонили колени перед новым владыкой.»';
    endingBody = isEn
      ? 'By embracing forbidden ash at every turn, you did not destroy the darkness—you mastered it.'
      : 'Принимая запретную силу пепла на каждом перепутье, вы не уничтожили тьму — вы подчинили её своей воле.';
  } else {
    endingTitle = isEn ? 'Ending III: Balance of the Kurgan' : 'Концовка III: Равновесие Кургана';
    endingQuote = isEn ? '“Neither light nor shadow claimed the seal. The gates stand locked for another age.”' : '«Ни свет, ни тень не завладели печатью. Врата заперты ещё на тысячу лет.»';
    endingBody = isEn
      ? 'Walking the razor’s edge between mercy and ruthlessness, you sealed the breach and returned as a legend.'
      : 'Пройдя по лезвию между милосердием и суровостью, вы запечатали разлом и вернулись домой легендой.';
  }

  iconEl.textContent = '👑';
  kickerEl.textContent = t('epilogueKicker');
  titleEl.textContent = endingTitle;
  dlgEl.hidden = false;
  dlgEl.textContent = endingQuote;
  descEl.textContent = endingBody;

  const flagNotes = [
    ['spared_spirit', isEn ? '• The Old Smith’s ghost still tends the eternal forge.' : '• Дух Старого Кузнеца по-прежнему хранит негасимый горн.', isEn ? '• The ruined smithy lies cold and silent.' : '• Разрушенная кузница остыла навсегда.'],
    ['saved_caravan', isEn ? '• The rescued merchants reopened trade across the pass.' : '• Спасённый обоз вновь открыл торговый тракт.', isEn ? '• Wild grass grows over the plundered wagons.' : '• Разграбленные повозки заросли полынью.'],
    ['oath_keeper', isEn ? '• You delivered the fallen vityaz’s medallion to his kin.' : '• Вы передали медальон павшего витязя его роду.', isEn ? '• A nameless grave remains unmarked in the mist.' : '• Безымянная могила так и осталась в тумане.'],
    ['crown_refused', isEn ? '• The shattered Crown of Cinders can never corrupt another.' : '• Разбитый Венец Пепла больше никого не искусит.', isEn ? '• Cold embers still whisper beneath your helm.' : '• Холодные угли венца всё ещё шепчут под вашим шлемом.']
  ];

  extraEl.innerHTML = flagNotes
    .filter(([k]) => run.flags[k] !== undefined)
    .map(([k, yesTxt, noTxt]) => `<div class="epilogue-consequence">${run.flags[k] ? yesTxt : noTxt}</div>`)
    .join('');

  choicesEl.innerHTML = '';
  const btn = document.createElement('button');
  btn.className = 'btn-primary tilt-btn';
  btn.textContent = t('returnMenu');
  btn.onclick = onReturnMenu;
  choicesEl.appendChild(btn);
}

export function renderMap(onEnterNode) {
  const run = GameState.run;
  if (!run.map) run.map = generateChapterMap();
  const ch = CHAPTERS[run.chapter - 1] || CHAPTERS[0];
  document.getElementById('map-chapter-title').textContent = loc(ch, 'name');
  document.getElementById('map-chapter-desc').textContent = loc(ch, 'desc');

  const svg = document.getElementById('map-svg');
  svg.innerHTML = '';
  const nodes = run.map.nodes, byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const current = run.map.currentNodeId ? byId[run.map.currentNodeId] : null;
  const reachable = new Set(current ? current.next : nodes.filter((n) => n.col === 0).map((n) => n.id));

  nodes.forEach((n) => {
    n.next.forEach((tid) => {
      const tNode = byId[tid]; if (!tNode) return;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${n.x} ${n.y} Q ${(n.x + tNode.x) / 2} ${n.y} ${tNode.x} ${tNode.y}`);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', reachable.has(tid) && (!current || current.id === n.id) ? '#e5a93c' : 'rgba(255,255,255,0.22)');
      path.setAttribute('stroke-width', reachable.has(tid) ? '3' : '2');
      path.setAttribute('stroke-dasharray', '6 5');
      svg.appendChild(path);
    });
  });

  nodes.forEach((n) => {
    const canGo = reachable.has(n.id);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.style.cursor = canGo ? 'pointer' : 'default';
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', n.x); circle.setAttribute('cy', n.y); circle.setAttribute('r', n.type === 'boss' ? '30' : '22');
    circle.setAttribute('fill', n.visited ? '#2a3d2f' : canGo ? '#3a2228' : '#181522');
    circle.setAttribute('stroke', canGo ? '#e5a93c' : '#6c5c4a'); circle.setAttribute('stroke-width', canGo ? '3' : '1.5');
    g.appendChild(circle);
    const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    txt.setAttribute('x', n.x); txt.setAttribute('y', n.y + 6); txt.setAttribute('text-anchor', 'middle');
    txt.setAttribute('font-size', n.type === 'boss' ? '22' : '18'); txt.textContent = NODE_ICONS[n.type] || '•';
    g.appendChild(txt);

    if (canGo) {
      g.addEventListener('click', () => {
        Audio.playTick();
        animateTraveler(current || { x: 30, y: 210 }, n, () => {
          n.visited = true; run.map.currentNodeId = n.id; saveToSlot('auto'); onEnterNode(n);
        });
      });
    }
    svg.appendChild(g);
  });
}

function animateTraveler(from, to, done) {
  const dot = document.getElementById('map-traveler');
  if (!dot) { done(); return; }
  dot.style.display = 'block';
  dot.style.left = `${(from.x / 900) * 100}%`; dot.style.top = `${(from.y / 420) * 100}%`;
  requestAnimationFrame(() => { dot.style.left = `${(to.x / 900) * 100}%`; dot.style.top = `${(to.y / 420) * 100}%`; });
  setTimeout(() => { dot.style.display = 'none'; done(); }, 560);
}

export function openNodeScreen(node, onDone) {
  const run = GameState.run, isEn = getLanguage() === 'en';
  const iconEl = document.getElementById('node-icon'), kickerEl = document.getElementById('node-kicker');
  const titleEl = document.getElementById('node-title'), dlgEl = document.getElementById('node-dialogue-box');
  const descEl = document.getElementById('node-desc'), extraEl = document.getElementById('node-extra'), choicesEl = document.getElementById('node-choices');
  kickerEl.textContent = ''; dlgEl.hidden = true; extraEl.innerHTML = ''; choicesEl.innerHTML = '';

  if (node.type === 'camp') {
    const derived = getDerivedStats(run), heal = Math.round(derived.maxHp * 0.35);
    iconEl.textContent = '🔥'; titleEl.textContent = t('campTitle'); descEl.textContent = t('campDesc');
    addChoice(choicesEl, isEn ? `Rest by the fire (+${heal} HP)` : `Отдохнуть у огня (+${heal} HP)`, () => { run.hp = Math.min(derived.maxHp, run.hp + heal); Audio.playHeal(); onDone(); });
    addChoice(choicesEl, isEn ? 'Whet your blade (+2 Base Attack)' : 'Наточить клинок (+2 к базовой Атаке)', () => { run.atk += 2; onDone(); });
    return;
  }

  if (node.type === 'shop') {
    const scale = 1 + (run.chapter - 1) * 0.15;
    const potionPrice = Math.round(30 * scale), relic = RELICS.find((r) => !run.relics.includes(r.id)) || RELICS[0], relicPrice = Math.round(75 * scale);
    const eq = EQUIPMENT_POOL[Math.floor(Math.random() * EQUIPMENT_POOL.length)], eqPrice = Math.round(eq.price * scale);
    iconEl.textContent = '🛒'; titleEl.textContent = t('shopTitle');
    descEl.textContent = isEn ? `You carry ${run.gold} 🪙. Choose your wares:` : `У вас ${run.gold} 🪙. Выберите товар:`;
    const grid = document.createElement('div'); grid.className = 'shop-grid';
    [
      { label: isEn ? `🧪 Potion (+40 HP) — ${potionPrice} 🪙` : `🧪 Зелье (+40 HP) — ${potionPrice} 🪙`, buy: () => { if (run.gold >= potionPrice) { run.gold -= potionPrice; run.hp = Math.min(getDerivedStats(run).maxHp, run.hp + 40); } } },
      { label: `${relic.icon} ${loc(relic, 'name')} — ${relicPrice} 🪙`, buy: () => { if (run.gold >= relicPrice && !run.relics.includes(relic.id)) { run.gold -= relicPrice; run.relics.push(relic.id); } } },
      { label: `⚔️ ${loc(eq, 'name')} — ${eqPrice} 🪙`, buy: () => { if (run.gold >= eqPrice) { run.gold -= eqPrice; run.bag.push({ ...eq }); } } }
    ].forEach((item) => {
      const b = document.createElement('button'); b.className = 'shop-item'; b.textContent = item.label;
      b.onclick = () => { item.buy(); b.disabled = true; descEl.textContent = isEn ? `Remaining: ${run.gold} 🪙.` : `Осталось: ${run.gold} 🪙.`; saveToSlot('auto'); };
      grid.appendChild(b);
    });
    extraEl.appendChild(grid);
    addChoice(choicesEl, t('shopContinue'), onDone);
    return;
  }

  const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
  iconEl.textContent = ev.icon;
  titleEl.textContent = loc(ev, 'title');
  descEl.textContent = loc(ev, 'desc');
  ev.choices.forEach((ch) => {
    const label = loc(ch, 'text');
    addChoice(choicesEl, label, () => {
      if (ch.align) run.align += ch.align;
      if (ch.gold) run.gold += ch.gold;
      if (ch.atk) run.atk += ch.atk;
      if (ch.maxHp) run.maxHp += ch.maxHp;
      if (ch.heal) run.hp = Math.max(1, Math.min(getDerivedStats(run).maxHp, run.hp + ch.heal));
      if (ch.talentPt) run.talentPoints += ch.talentPt;
      if (ch.relic) { const pool = RELICS.filter((r) => !run.relics.includes(r.id)); if (pool.length) run.relics.push(pool[Math.floor(Math.random() * pool.length)].id); }
      if (ch.gear) run.bag.push({ ...EQUIPMENT_POOL[Math.floor(Math.random() * EQUIPMENT_POOL.length)] });
      if (ev.flag && ch.setFlag !== undefined) run.flags[ev.flag] = ch.setFlag;
      run.chronicle.push(`«${loc(ev, 'title')}»: ${label}`);
      saveToSlot('auto'); onDone();
    });
  });
}

function addChoice(container, text, onClick) {
  const btn = document.createElement('button'); btn.className = 'btn-secondary tilt-btn'; btn.textContent = text; btn.onclick = onClick; container.appendChild(btn);
}
