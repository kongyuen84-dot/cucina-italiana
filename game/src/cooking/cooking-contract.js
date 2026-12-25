// Shared contract & 16-bit pixel-art helpers for Cooking Mama mini-games.
// Zero DOM/window dependencies — 100% headless-safe for Node.js.

export const CANVAS_W = 480;
export const CANVAS_H = 300;

export const COOKING_GRADES = Object.freeze({
  PERFETTO: 'perfetto',
  BENE: 'bene',
  PECCATO: 'peccato',
});

export const IMMERSION_LEVELS = Object.freeze({
  GUIDED: 0,     // Full visual hints & arrows
  SUBTLE: 1,     // Subtle hints
  PRO_ITALIAN: 2, // Pro Italian-only fading guides
});

export function normalizeImmersionLevel(level) {
  const n = Number(level);
  if (!Number.isFinite(n) || n <= 0) return IMMERSION_LEVELS.GUIDED;
  if (n >= 2) return IMMERSION_LEVELS.PRO_ITALIAN;
  return IMMERSION_LEVELS.SUBTLE;
}

export const COOKING_PALETTE = Object.freeze({
  TERRACOTTA: '#c85a32',
  TERRACOTTA_DARK: '#8f391b',
  CREAM: '#fbf3e2',
  CREAM_SHADE: '#ebd9b7',
  WARM_WOOD: '#a86b3c',
  WOOD_LIGHT: '#c98a55',
  WOOD_DARK: '#6b3e1f',
  WOOD_DEEP: '#472711',
  OLIVE: '#5d7a3a',
  OLIVE_LIGHT: '#82a654',
  GOLD: '#e6b13c',
  GOLD_BRIGHT: '#ffd966',
  GOLD_DARK: '#a87618',
  ESPRESSO: '#2e1c14',
  TOMATO: '#d63e2a',
  TOMATO_DARK: '#9e2618',
  TOMATO_LIGHT: '#f26a52',
  COPPER: '#c96d3b',
  COPPER_LIGHT: '#eb9763',
  COPPER_DARK: '#7d3d1c',
  STEEL: '#8c949c',
  STEEL_LIGHT: '#c2cbd4',
  STEEL_DARK: '#4a5057',
  TILE_LIGHT: '#f4e8d1',
  TILE_DARK: '#e5d3b3',
  WHITE: '#ffffff',
  SHADOW: 'rgba(46, 28, 20, 0.25)',
});

export function clamp(v, min, max) {
  if (!Number.isFinite(v)) return min;
  return v < min ? min : v > max ? max : v;
}

export function gradeFromScore(score) {
  const s = Number.isFinite(score) ? score : 0;
  if (s >= 85) return COOKING_GRADES.PERFETTO;
  if (s >= 55) return COOKING_GRADES.BENE;
  return COOKING_GRADES.PECCATO;
}

export function normalizeDt(dt) {
  if (!Number.isFinite(dt) || dt <= 0) return 0;
  // Support callers passing seconds (e.g. 0.016, 0.05) or milliseconds (e.g. 16, 50)
  const sec = dt > 1 ? dt / 1000 : dt;
  return clamp(sec, 0, 0.1);
}

export function validateMinigameModule(mod) {
  const errors = [];
  if (!mod || typeof mod !== 'object') {
    return { ok: false, errors: ['Module must be an object'] };
  }
  if (typeof mod.id !== 'string' || !mod.id) errors.push('Missing string id');
  if (typeof mod.verbIt !== 'string' || !mod.verbIt) errors.push('Missing string verbIt');
  if (!mod.prompt || typeof mod.prompt !== 'object') {
    errors.push('Missing prompt object');
  } else {
    for (const lang of ['en', 'yue', 'it']) {
      if (typeof mod.prompt[lang] !== 'string') errors.push(`Missing prompt.${lang}`);
    }
  }
  for (const fn of ['init', 'handlePointer', 'handleKey', 'update', 'render', 'getResult']) {
    if (typeof mod[fn] !== 'function') errors.push(`Missing function ${fn}`);
  }
  return { ok: errors.length === 0, errors };
}

// --- Shared 16-bit pixel-art drawing helpers (headless-safe) ---

export function drawTiledKitchenBg(ctx, w = CANVAS_W, h = CANVAS_H) {
  const tile = 24;
  for (let y = 0; y < h; y += tile) {
    for (let x = 0; x < w; x += tile) {
      const alt = ((x / tile) + (y / tile)) % 2 === 0;
      ctx.fillStyle = alt ? COOKING_PALETTE.TILE_LIGHT : COOKING_PALETTE.TILE_DARK;
      ctx.fillRect(x, y, tile, tile);
    }
  }
  // Subtle warm terracotta wainscoting trim at bottom
  ctx.fillStyle = COOKING_PALETTE.TERRACOTTA_DARK;
  ctx.fillRect(0, h - 18, w, 4);
  ctx.fillStyle = COOKING_PALETTE.TERRACOTTA;
  ctx.fillRect(0, h - 14, w, 14);
}

export function drawPixelBox(ctx, x, y, w, h, fill, border = COOKING_PALETTE.ESPRESSO, highlight = null) {
  ctx.fillStyle = border;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  if (highlight) {
    ctx.fillStyle = highlight;
    ctx.fillRect(x + 2, y + 2, w - 4, 2);
  }
}

export function drawTimerBar(ctx, timeLeft, timeLimit) {
  const pct = clamp(timeLimit > 0 ? timeLeft / timeLimit : 0, 0, 1);
  const x = 16;
  const y = 12;
  const w = CANVAS_W - 32;
  const h = 14;
  drawPixelBox(ctx, x, y, w, h, COOKING_PALETTE.ESPRESSO, COOKING_PALETTE.WOOD_DEEP);
  const fillW = Math.round((w - 6) * pct);
  ctx.fillStyle = pct > 0.4 ? COOKING_PALETTE.GOLD : pct > 0.2 ? COOKING_PALETTE.TERRACOTTA : COOKING_PALETTE.TOMATO;
  if (fillW > 0) {
    ctx.fillRect(x + 3, y + 3, fillW, h - 6);
    ctx.fillStyle = COOKING_PALETTE.GOLD_BRIGHT;
    ctx.fillRect(x + 3, y + 3, fillW, 2);
  }
}

export function spawnParticles(particles, x, y, count, color, speed = 80) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + ((i % 3) * 0.27);
    const spd = speed * (0.55 + ((i * 37) % 10) / 15);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 25,
      life: 0.45 + ((i * 19) % 10) / 30,
      maxLife: 0.65,
      size: i % 2 === 0 ? 4 : 3,
      color,
    });
  }
}

export function updateParticles(particles, dt, gravity = 180) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += gravity * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.fillStyle = p.color;
    const sz = Math.max(2, Math.round(p.size * clamp(p.life / p.maxLife, 0.3, 1)));
    ctx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
  }
}

export function spawnFloater(floaters, x, y, text, color = COOKING_PALETTE.GOLD_BRIGHT) {
  floaters.push({ x, y, text, color, life: 0.75, maxLife: 0.75 });
}

export function updateFloaters(floaters, dt) {
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.y -= 28 * dt;
    f.life -= dt;
    if (f.life <= 0) floaters.splice(i, 1);
  }
}

export function drawFloaters(ctx, floaters) {
  if (!ctx.fillText) return;
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.fillStyle = COOKING_PALETTE.ESPRESSO;
    ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
  }
}
