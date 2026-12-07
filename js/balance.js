import { FORMULAS, CLASSES, CHAPTERS } from './state.js';
import { loc, getLanguage } from './i18n.js';

let lastReport = null;
let isRunning = false;

export function initBalanceUI() {
  const sliders = [
    ['bsl-edmg', 'bval-edmg', 'enemyDmgMult'],
    ['bsl-ehp',  'bval-ehp',  'enemyHpMult'],
    ['bsl-heal', 'bval-heal', 'healMult'],
    ['bsl-shd',  'bval-shd',  'shieldMult']
  ];
  sliders.forEach(([slId, valId]) => {
    const sl = document.getElementById(slId), vl = document.getElementById(valId);
    if (sl && vl) sl.addEventListener('input', () => { vl.textContent = `${Number(sl.value).toFixed(2)}x`; });
  });
  document.getElementById('bal-apply')?.addEventListener('click', () => {
    sliders.forEach(([slId, , key]) => { const sl = document.getElementById(slId); if (sl) FORMULAS[key] = Number(sl.value); });
    const st = document.getElementById('bal-status');
    if (st) st.textContent = getLanguage() === 'en' ? 'Multipliers applied to active game.' : 'Коэффициенты применены к активной игре.';
  });
  document.getElementById('bal-reset')?.addEventListener('click', () => {
    sliders.forEach(([slId, valId, key]) => {
      FORMULAS[key] = 1.0;
      const sl = document.getElementById(slId), vl = document.getElementById(valId);
      if (sl) sl.value = '1'; if (vl) vl.textContent = '1.00x';
    });
  });
  document.getElementById('bal-run-btn')?.addEventListener('click', () => { if (!isRunning) runSimulation(); });
  document.getElementById('bal-export-csv')?.addEventListener('click', () => exportReport('csv'));
  document.getElementById('bal-export-json')?.addEventListener('click', () => exportReport('json'));
}

export async function runSimulation() {
  isRunning = true;
  const runsPerClass = Number(document.getElementById('bal-runs')?.value || 100);
  const strategy = document.getElementById('bal-strategy')?.value || 'optimal';
  const cfg = {
    edmg: Number(document.getElementById('bsl-edmg')?.value || 1),
    ehp:  Number(document.getElementById('bsl-ehp')?.value || 1),
    heal: Number(document.getElementById('bsl-heal')?.value || 1),
    shd:  Number(document.getElementById('bsl-shd')?.value || 1)
  };
  const classIds = Object.keys(CLASSES), totalRuns = runsPerClass * classIds.length;
  let done = 0;
  const progEl = document.getElementById('bal-progress'), statusEl = document.getElementById('bal-status');
  const results = {};

  for (const cid of classIds) {
    const stat = { classId: cid, name: loc(CLASSES[cid], 'name'), wins: 0, chapterClear: Array(10).fill(0), totalTurns: 0, totalBattles: 0, endHpPctSum: 0, avgChapterSum: 0 };
    for (let i = 0; i < runsPerClass; i++) {
      const outcome = simulateSingleRun(cid, strategy, cfg);
      if (outcome.won) stat.wins++;
      for (let c = 0; c < outcome.clearedChapters; c++) stat.chapterClear[c]++;
      stat.totalTurns += outcome.turns; stat.totalBattles += outcome.battles;
      stat.endHpPctSum += outcome.hpPctSum; stat.avgChapterSum += outcome.reachedChapter;
      done++;
      if (done % 15 === 0 || done === totalRuns) {
        if (progEl) progEl.style.width = `${Math.round((done / totalRuns) * 100)}%`;
        if (statusEl) statusEl.textContent = `${done} / ${totalRuns}`;
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    results[cid] = stat;
  }
  lastReport = { timestamp: new Date().toISOString(), runsPerClass, strategy, cfg, results };
  renderSimulationReport(lastReport);
  isRunning = false;
}

function simulateSingleRun(classId, strategy, cfg) {
  const cls = CLASSES[classId];
  let maxHp = cls.hp, hp = cls.hp, atk = cls.atk, crit = cls.crit, level = 1, xp = 0;
  let turns = 0, battles = 0, hpPctSum = 0, clearedChapters = 0;
  const stratSkill = { optimal: 1.14, balanced: 1.0, aggressive: 0.96, defensive: 0.95, random: 0.72 }[strategy] || 1.0;

  for (let ch = 1; ch <= 10; ch++) {
    const chData = CHAPTERS[ch - 1];
    const encounters = [
      { hp: Math.round(135 * FORMULAS.chapterHpScale(ch) * cfg.ehp), atk: Math.round(14 * FORMULAS.chapterAtkScale(ch) * cfg.edmg), boss: false },
      { hp: Math.round(145 * FORMULAS.chapterHpScale(ch) * cfg.ehp), atk: Math.round(15 * FORMULAS.chapterAtkScale(ch) * cfg.edmg), boss: false },
      { hp: Math.round(180 * FORMULAS.chapterHpScale(ch) * cfg.ehp), atk: Math.round(17 * FORMULAS.chapterAtkScale(ch) * cfg.edmg), boss: false },
      { hp: Math.round(chData.boss.hp * 1.2 * cfg.ehp), atk: Math.round(chData.boss.atk * 1.2 * cfg.edmg), boss: true }
    ];
    for (const enc of encounters) {
      battles++;
      let eHp = enc.hp, eAtk = enc.atk, shield = classId === 'vityaz' ? 12 : 6, bTurn = 0, phase = 1;
      while (hp > 0 && eHp > 0 && bTurn < 45) {
        bTurn++; turns++;
        const hasCascade = Math.random() < 0.35;
        const cascadeMult = hasCascade ? (1 + FORMULAS.cascadeStepBonus) * 0.86 : 1;
        const dmgRoll = atk * (1.02 + Math.random() * 0.65) * stratSkill * cascadeMult * (Math.random() < crit ? 1.65 : 1);
        eHp -= Math.round(dmgRoll + (classId === 'vedunya' ? 4 + level * 0.8 : 1.5));

        const fatigue = bTurn <= FORMULAS.fatigueStartTurn ? 1 : Math.max(FORMULAS.fatigueMin, 1 - (bTurn - FORMULAS.fatigueStartTurn) * FORMULAS.fatigueStep);
        hp = Math.min(maxHp, hp + (classId === 'vedunya' ? 7.02 : classId === 'sledopyt' ? 5.25 : 5.05) * cfg.heal * fatigue * stratSkill * (0.65 + Math.random() * 0.70));
        shield = Math.min(maxHp * FORMULAS.shieldCapRatio, shield + (classId === 'vityaz' ? 7.82 : classId === 'sledopyt' ? 6.00 : 5.72) * cfg.shd * stratSkill * (0.65 + Math.random() * 0.70));

        if (enc.boss && eHp > 0) {
          const r = eHp / enc.hp, np = r <= 0.3 ? 3 : r <= 0.6 ? 2 : 1;
          if (np > phase) { phase = np; eAtk = Math.round(eAtk * 1.14); }
        }
        if (eHp > 0 && bTurn % 2 === 0) { const hit = Math.round(eAtk * (0.84 + Math.random() * 0.32)); const blk = Math.min(shield, hit); shield -= blk; hp -= (hit - blk); }
      }
      if (hp <= 0) return { won: false, reachedChapter: ch, clearedChapters, turns, battles, hpPctSum };
      hpPctSum += (hp / maxHp) * 100;
      xp += enc.boss ? 55 : 28;
      while (xp >= FORMULAS.xpToNext(level)) {
        xp -= FORMULAS.xpToNext(level); level++;
        maxHp += cls.hpPerLvl + 4; hp = Math.min(maxHp, hp + cls.hpPerLvl + 6);
        atk += cls.atkPerLvl + 0.8; crit = Math.min(0.65, crit + 0.015);
      }
    }
    hp = Math.min(maxHp, hp + maxHp * 0.32);
    clearedChapters = ch;
  }
  return { won: true, reachedChapter: 10, clearedChapters, turns, battles, hpPctSum };
}

function renderSimulationReport(rep) {
  const isEn = getLanguage() === 'en';
  const rows = Object.values(rep.results);
  const winRates = rows.map((r) => Math.round((r.wins / rep.runsPerClass) * 100));
  const spread = Math.max(...winRates) - Math.min(...winRates);
  const verdictEl = document.getElementById('bal-verdict');
  if (verdictEl) {
    const ok = winRates.every((w) => w >= 35 && w <= 58) && spread <= 12;
    verdictEl.textContent = ok
      ? (isEn ? `✅ Balance is in ideal range (35–58%, spread ${spread}%).` : `✅ Баланс в идеальном коридоре (35–58%, разброс ${spread}%).`)
      : (isEn ? `⚠️ Adjustment needed: win rates ${winRates.join('% / ')}%, spread ${spread}%.` : `⚠️ Требуется подстройка: винрейты ${winRates.join('% / ')}%, разброс ${spread}% (норма ≤12%).`);
  }
  const tblWrap = document.getElementById('bal-table-wrap');
  if (tblWrap) {
    const headers = isEn ? ['Class', 'Win Rate', 'Avg Ch.', 'Turns/Fight', 'Post-Fight HP'] : ['Класс', 'Винрейт', 'Ср. глава', 'Ходов/бой', 'HP после боя'];
    tblWrap.innerHTML = `<table class="bal-table"><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${
      rows.map((r) => `<tr><td>${r.name}</td><td><strong>${Math.round((r.wins / rep.runsPerClass) * 100)}%</strong></td><td>${(r.avgChapterSum / rep.runsPerClass).toFixed(1)}</td><td>${(r.totalTurns / Math.max(1, r.totalBattles)).toFixed(1)}</td><td>${Math.round(r.endHpPctSum / Math.max(1, r.totalBattles))}%</td></tr>`).join('')
    }</tbody></table>`;
  }
  const chartWrap = document.getElementById('bal-chart-wrap');
  if (chartWrap) {
    const colors = ['#e5a93c', '#b55cff', '#38c97a'], bars = [];
    for (let ch = 0; ch < 10; ch++) {
      const gx = 30 + ch * 64;
      rows.forEach((r, idx) => {
        const pct = (r.chapterClear[ch] / rep.runsPerClass) * 100, h = Math.max(2, pct * 1.1);
        bars.push(`<rect x="${gx + idx * 16}" y="${130 - h}" width="13" height="${h}" fill="${colors[idx]}" rx="2"><title>${r.name} — Ch.${ch + 1}: ${Math.round(pct)}%</title></rect>`);
      });
      bars.push(`<text x="${gx + 20}" y="146" fill="#a99f91" font-size="11" text-anchor="middle">${isEn ? 'Ch.' : 'Гл.'}${ch + 1}</text>`);
    }
    chartWrap.innerHTML = `<svg viewBox="0 0 690 155" style="width:100%;height:auto;display:block;">${bars.join('')}</svg>`;
  }
}

export function exportReport(format) {
  if (!lastReport) return;
  let content = '', mime = 'application/json';
  if (format === 'json') content = JSON.stringify(lastReport, null, 2);
  else {
    mime = 'text/csv;charset=utf-8';
    const header = 'Class,WinRatePct,Ch1,Ch2,Ch3,Ch4,Ch5,Ch6,Ch7,Ch8,Ch9,Ch10';
    const lines = Object.values(lastReport.results).map((r) => [r.name, Math.round((r.wins / lastReport.runsPerClass) * 100), ...r.chapterClear.map((c) => Math.round((c / lastReport.runsPerClass) * 100))].join(','));
    content = [header, ...lines].join('\n');
  }
  const blob = new Blob([content], { type: mime }), url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `ash-kurgan-balance.${format}`; a.click(); URL.revokeObjectURL(url);
}
