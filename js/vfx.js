import { GameState, RUNE_TYPES } from './state.js';

const GRID = 8;

const BIOME_PALETTES = {
  forest:  { top: '#171014', bot: '#2c1816', part: '#ff9642', mode: 'embers' },
  swamp:   { top: '#0c1916', bot: '#163329', part: '#45f59b', mode: 'wisps' },
  canyon:  { top: '#1f100e', bot: '#3b1c15', part: '#f28c4b', mode: 'embers' },
  snow:    { top: '#0e1824', bot: '#1b2f45', part: '#d4f1ff', mode: 'snow' },
  eclipse: { top: '#130d21', bot: '#291a47', part: '#c48cff', mode: 'wisps' },
  lava:    { top: '#240b0b', bot: '#4a1410', part: '#ff5238', mode: 'embers' },
  ruins:   { top: '#1a1812', bot: '#302b1c', part: '#ebd278', mode: 'embers' },
  mist:    { top: '#0d1c1e', bot: '#18363b', part: '#7df5e6', mode: 'wisps' },
  void:    { top: '#170b1a', bot: '#331138', part: '#ff6ba3', mode: 'spiral' },
  heart:   { top: '#1f060a', bot: '#450d16', part: '#ff3b5c', mode: 'spiral' }
};

class VFXEngine {
  constructor() {
    this.bgCanvas = null; this.bgCtx = null;
    this.boardCanvas = null; this.boardCtx = null;
    this.usePixi = false; this.biome = 'forest';
    this.bgParticles = []; this.vfxParticles = [];
    this.bolts = []; this.rings = []; this.floaters = [];
    this.boardState = null; this.selected = null; this.cursor = { r: 0, c: 0 };
    this.hitStopUntil = 0; this.shakeAmp = 0; this.time = 0; this.rafId = null;
  }

  async init() {
    this.usePixi = Boolean(window.PIXI && window.PIXI.Application);

    const bgHost = document.getElementById('bg-stage');
    this.bgCanvas = document.createElement('canvas');
    this.bgCanvas.style.cssText = 'width:100%;height:100%;display:block;';
    bgHost.innerHTML = ''; bgHost.appendChild(this.bgCanvas);
    this.bgCtx = this.bgCanvas.getContext('2d');

    const boardHost = document.getElementById('board-stage');
    this.boardCanvas = document.createElement('canvas');
    this.boardCanvas.style.cssText = 'width:100%;height:100%;display:block;border-radius:8px;';
    boardHost.innerHTML = ''; boardHost.appendChild(this.boardCanvas);
    this.boardCtx = this.boardCanvas.getContext('2d');

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.setBiome('forest', 1);
    this._startLoop();
  }

  resize() {
    const q = GameState.settings.quality;
    const maxDpr = q === 'low' ? 1 : q === 'ultra' ? 2 : 1.5;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    if (this.bgCanvas) {
      this.bgCanvas.width = Math.floor(window.innerWidth * dpr);
      this.bgCanvas.height = Math.floor(window.innerHeight * dpr);
      this.bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (this.boardCanvas && this.boardCanvas.parentElement) {
      const rect = this.boardCanvas.parentElement.getBoundingClientRect();
      const size = Math.max(240, Math.floor(rect.width || 480));
      this.boardCanvas.width = Math.floor(size * dpr);
      this.boardCanvas.height = Math.floor(size * dpr);
      this.boardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  setBiome(biomeKey, chapterNum = 1) {
    this.biome = BIOME_PALETTES[biomeKey] ? biomeKey : 'forest';
    document.documentElement.setAttribute('data-theme', `biome-${Math.min(10, Math.max(1, chapterNum))}`);
    const q = GameState.settings.quality;
    const count = q === 'low' ? 40 : q === 'medium' ? 120 : q === 'high' ? 260 : 480;
    this.bgParticles = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.6, vy: -(0.3 + Math.random() * 1.1),
      r: 1.2 + Math.random() * 2.8, phase: Math.random() * Math.PI * 2, alpha: 0.25 + Math.random() * 0.65
    }));
  }

  setBoardRef(board, selected, cursor) {
    this.boardState = board; this.selected = selected;
    if (cursor) this.cursor = cursor;
  }

  spawnMatchBurst(r, c, hexColor, combo = 1) {
    const size = this._cellSize();
    const cx = (c + 0.5) * size, cy = (r + 0.5) * size;
    const q = GameState.settings.quality;
    const count = q === 'low' ? 12 : q === 'medium' ? 28 : 48;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2, spd = 1.6 + Math.random() * 4.8;
      this.vfxParticles.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.2, life: 1, decay: 0.025 + Math.random() * 0.025, r: 2 + Math.random() * 3.5, color: hexColor });
    }
    this.rings.push({ x: cx, y: cy, r: size * 0.2, maxR: size * 1.35, life: 1, color: hexColor });
    this.hitStopUntil = performance.now() + 40;
    this.shakeAmp = Math.min(8, 3 + combo);
  }

  spawnLightning(r1, c1, r2, c2) {
    const s = this._cellSize();
    const x1 = (c1 + 0.5) * s, y1 = (r1 + 0.5) * s, x2 = (c2 + 0.5) * s, y2 = (r2 + 0.5) * s;
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12, j = i === 0 || i === 12 ? 0 : (Math.random() - 0.5) * 18;
      pts.push({ x: x1 + (x2 - x1) * t + j, y: y1 + (y2 - y1) * t + j });
    }
    this.bolts.push({ pts, life: 1 });
    this.shakeAmp = 6;
  }

  screenFlash(opacity = 0.3, ms = 80) {
    const el = document.getElementById('flash-overlay');
    if (!el) return;
    el.style.opacity = String(opacity);
    setTimeout(() => { el.style.opacity = '0'; }, ms);
  }

  spawnFloatingText(text, color = '#ffd166', isCrit = false) {
    const layer = document.getElementById('floating-layer');
    if (!layer) return;
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = `position:absolute;font-family:var(--font-title);font-weight:900;color:${color};font-size:${isCrit ? '1.8rem' : '1.25rem'};text-shadow:0 2px 8px #000;pointer-events:none;`;
    layer.appendChild(el);
    this.floaters.push({ el, x: layer.clientWidth * (0.3 + Math.random() * 0.4), y: layer.clientHeight * 0.45, vx: (Math.random() - 0.5) * 2.4, vy: isCrit ? -5.5 : -3.8, life: 1 });
  }

  _cellSize() { return (this.boardCanvas?.clientWidth || 480) / GRID; }

  _startLoop() {
    const tick = (now) => {
      this.rafId = requestAnimationFrame(tick);
      if (now < this.hitStopUntil) return;
      this.time += 0.016;
      this._renderBackground();
      this._renderBoard();
      this._updateFloaters();
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _renderBackground() {
    const ctx = this.bgCtx;
    if (!ctx) return;
    const w = window.innerWidth, h = window.innerHeight, pal = BIOME_PALETTES[this.biome];
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, pal.top); grad.addColorStop(1, pal.bot);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

    const sway = Math.sin(this.time * 0.7) * 6;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 90) ctx.lineTo(x, h * 0.72 + Math.sin(x * 0.008 + sway * 0.05) * 34);
    ctx.lineTo(w, h); ctx.closePath(); ctx.fill();

    ctx.save();
    for (const p of this.bgParticles) {
      if (pal.mode === 'snow') { p.y += Math.abs(p.vy) * 0.9; p.x += Math.sin(this.time + p.phase) * 0.6; if (p.y > h) { p.y = -4; p.x = Math.random() * w; } }
      else if (pal.mode === 'spiral') { const dx = p.x - w * 0.5, dy = p.y - h * 0.5; p.x += -dy * 0.002 + p.vx; p.y += dx * 0.002 + p.vy * 0.5; if (p.y < -10 || p.y > h + 10) { p.y = Math.random() * h; p.x = Math.random() * w; } }
      else { p.x += p.vx + Math.sin(this.time + p.phase) * 0.3; p.y += p.vy; if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; } }
      ctx.globalAlpha = p.alpha; ctx.fillStyle = pal.part;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  _renderBoard() {
    const ctx = this.boardCtx;
    if (!ctx || !this.boardState) return;
    const size = this._cellSize();
    ctx.save();
    if (this.shakeAmp > 0.2) {
      ctx.translate((Math.random() - 0.5) * this.shakeAmp, (Math.random() - 0.5) * this.shakeAmp);
      this.shakeAmp *= 0.85;
    }

    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#14111d' : '#1b1727';
        ctx.fillRect(c * size, r * size, size, size);
      }
    }

    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const gem = this.boardState[r]?.[c];
        if (!gem) continue;
        if (gem.fallOffset > 0.5) {
          gem.fallVel = (gem.fallVel || 0) + 1.4;
          gem.fallOffset = Math.max(0, gem.fallOffset - gem.fallVel);
          if (gem.fallOffset === 0 && gem.fallVel > 4) { gem.bounce = 4; gem.fallVel = 0; }
        }
        if (gem.bounce > 0.1) gem.bounce *= 0.78;

        const isSel = this.selected && this.selected.r === r && this.selected.c === c;
        const isCur = this.cursor && this.cursor.r === r && this.cursor.c === c;
        const breathe = 1 + Math.sin(this.time * 2.1 + r * 0.7 + c) * 0.02;
        const lift = isSel ? -6 : -(gem.bounce || 0);
        const cx = (c + 0.5) * size, cy = (r + 0.5) * size - (gem.fallOffset || 0) + lift;
        const rad = size * 0.37 * breathe, meta = RUNE_TYPES[gem.type] || RUNE_TYPES[0];

        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath(); ctx.ellipse(cx + 3, (r + 0.5) * size + rad * 0.75, rad * 0.82, rad * 0.32, 0, 0, Math.PI * 2); ctx.fill();

        const g = ctx.createRadialGradient(cx - rad * 0.3, cy - rad * 0.3, rad * 0.1, cx, cy, rad);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.28, meta.hex); g.addColorStop(1, '#120d1a');
        ctx.fillStyle = g;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i - Math.PI / 6;
          i === 0 ? ctx.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad) : ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
        }
        ctx.closePath(); ctx.fill();

        ctx.lineWidth = isSel ? 3 : 1.5;
        ctx.strokeStyle = isSel ? '#ffffff' : gem.cursed ? '#ff2a55' : 'rgba(255,255,255,0.55)';
        ctx.stroke();

        ctx.font = `${Math.floor(size * 0.34)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const glyph = gem.special === 'line' ? '⚡' : gem.special === 'bomb' ? '💥' : gem.special === 'color' ? '🌌' : gem.special === 'rainbow' ? '🌈' : gem.cursed ? '💀' : meta.icon;
        ctx.fillText(glyph, cx, cy + 1);

        if (isCur) { ctx.strokeStyle = 'rgba(229,169,60,0.75)'; ctx.lineWidth = 2; ctx.strokeRect(c * size + 2, r * size + 2, size - 4, size - 4); }
      }
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const rg = this.rings[i]; rg.r += (rg.maxR - rg.r) * 0.18; rg.life -= 0.06;
      if (rg.life <= 0) { this.rings.splice(i, 1); continue; }
      ctx.strokeStyle = rg.color; ctx.globalAlpha = rg.life * 0.7; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke();
    }
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i]; b.life -= 0.08;
      if (b.life <= 0) { this.bolts.splice(i, 1); continue; }
      ctx.globalAlpha = b.life; ctx.strokeStyle = '#9be8ff'; ctx.lineWidth = 3.5;
      ctx.beginPath(); b.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y))); ctx.stroke();
    }
    for (let i = this.vfxParticles.length - 1; i >= 0; i--) {
      const p = this.vfxParticles[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.life -= p.decay;
      if (p.life <= 0) { this.vfxParticles.splice(i, 1); continue; }
      ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.restore();
  }

  _updateFloaters() {
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i]; f.x += f.vx; f.y += f.vy; f.vy += 0.18; f.vx *= 0.98; f.life -= 0.022;
      if (f.life <= 0) { f.el.remove(); this.floaters.splice(i, 1); continue; }
      f.el.style.transform = `translate(${f.x}px, ${f.y}px)`; f.el.style.opacity = String(f.life);
    }
  }
}

export const VFX = new VFXEngine();
