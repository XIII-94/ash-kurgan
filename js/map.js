import { CHAPTERS, EVENTS, RELICS, EQUIPMENT_POOL, GameState, getDerivedStats, saveToSlot } from './state.js';
import { Audio } from './audio.js';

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

export function renderMap(onEnterNode) {
  const run = GameState.run;
  if (!run.map) run.map = generateChapterMap();
  const ch = CHAPTERS[run.chapter - 1] || CHAPTERS[0];
  document.getElementById('map-chapter-title').textContent = ch.name;
  document.getElementById('map-chapter-desc').textContent = ch.desc;

  const svg = document.getElementById('map-svg');
  svg.innerHTML = '';
  const nodes = run.map.nodes, byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const current = run.map.currentNodeId ? byId[run.map.currentNodeId] : null;
  const reachable = new Set(current ? current.next : nodes.filter((n) => n.col === 0).map((n) => n.id));

  nodes.forEach((n) => {
    n.next.forEach((tid) => {
      const t = byId[tid]; if (!t) return;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${n.x} ${n.y} Q ${(n.x + t.x) / 2} ${n.y} ${t.x} ${t.y}`);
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
  const run = GameState.run;
  const iconEl = document.getElementById('node-icon'), titleEl = document.getElementById('node-title');
  const descEl = document.getElementById('node-desc'), extraEl = document.getElementById('node-extra'), choicesEl = document.getElementById('node-choices');
  extraEl.innerHTML = ''; choicesEl.innerHTML = '';

  if (node.type === 'camp') {
    const derived = getDerivedStats(run), heal = Math.round(derived.maxHp * 0.35);
    iconEl.textContent = '🔥'; titleEl.textContent = 'Привал у Костра';
    descEl.textContent = 'Тёплое пламя отгоняет сырость и тени. Как проведёте ночь?';
    addChoice(choicesEl, `Отдохнуть (+${heal} HP)`, () => { run.hp = Math.min(derived.maxHp, run.hp + heal); Audio.playHeal(); onDone(); });
    addChoice(choicesEl, 'Наточить клинок (+2 к базовой Атаке)', () => { run.atk += 2; onDone(); });
    return;
  }

  if (node.type === 'shop') {
    const scale = 1 + (run.chapter - 1) * 0.15;
    const potionPrice = Math.round(30 * scale), relic = RELICS.find((r) => !run.relics.includes(r.id)) || RELICS[0], relicPrice = Math.round(75 * scale);
    const eq = EQUIPMENT_POOL[Math.floor(Math.random() * EQUIPMENT_POOL.length)], eqPrice = Math.round(eq.price * scale);
    iconEl.textContent = '🛒'; titleEl.textContent = 'Лавка Бродячего Купца'; descEl.textContent = `У вас ${run.gold} 🪙.`;
    const grid = document.createElement('div'); grid.className = 'shop-grid';
    [
      { label: `🧪 Зелье (+40 HP) — ${potionPrice} 🪙`, buy: () => { if (run.gold >= potionPrice) { run.gold -= potionPrice; run.hp = Math.min(getDerivedStats(run).maxHp, run.hp + 40); } } },
      { label: `${relic.icon} ${relic.name} — ${relicPrice} 🪙`, buy: () => { if (run.gold >= relicPrice && !run.relics.includes(relic.id)) { run.gold -= relicPrice; run.relics.push(relic.id); } } },
      { label: `⚔️ ${eq.name} — ${eqPrice} 🪙`, buy: () => { if (run.gold >= eqPrice) { run.gold -= eqPrice; run.bag.push({ ...eq }); } } }
    ].forEach((item) => {
      const b = document.createElement('button'); b.className = 'shop-item'; b.textContent = item.label;
      b.onclick = () => { item.buy(); b.disabled = true; descEl.textContent = `Осталось ${run.gold} 🪙.`; saveToSlot('auto'); };
      grid.appendChild(b);
    });
    extraEl.appendChild(grid);
    addChoice(choicesEl, 'Продолжить путь', onDone);
    return;
  }

  const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
  iconEl.textContent = ev.icon; titleEl.textContent = ev.title; descEl.textContent = ev.desc;
  ev.choices.forEach((ch) => {
    addChoice(choicesEl, ch.text, () => {
      if (ch.align) run.align += ch.align;
      if (ch.gold) run.gold += ch.gold;
      if (ch.atk) run.atk += ch.atk;
      if (ch.maxHp) run.maxHp += ch.maxHp;
      if (ch.heal) run.hp = Math.max(1, Math.min(getDerivedStats(run).maxHp, run.hp + ch.heal));
      if (ch.talentPt) run.talentPoints += ch.talentPt;
      if (ch.relic) { const pool = RELICS.filter((r) => !run.relics.includes(r.id)); if (pool.length) run.relics.push(pool[Math.floor(Math.random() * pool.length)].id); }
      if (ch.gear) run.bag.push({ ...EQUIPMENT_POOL[Math.floor(Math.random() * EQUIPMENT_POOL.length)] });
      if (ev.flag && ch.setFlag !== undefined) run.flags[ev.flag] = ch.setFlag;
      run.chronicle.push(`Событие «${ev.title}»: ${ch.text}`);
      saveToSlot('auto'); onDone();
    });
  });
}

function addChoice(container, text, onClick) {
  const btn = document.createElement('button'); btn.className = 'btn-secondary tilt-btn'; btn.textContent = text; btn.onclick = onClick; container.appendChild(btn);
}
