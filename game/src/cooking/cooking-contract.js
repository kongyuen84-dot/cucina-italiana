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
  ctx.font = 'bold 16px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const f of floaters) {
    if (ctx.strokeText) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#2f1a10';
      ctx.strokeText(f.text, Math.round(f.x), Math.round(f.y));
    } else {
      ctx.fillStyle = '#2f1a10';
      ctx.fillText(f.text, Math.round(f.x) + 1, Math.round(f.y) + 1);
    }
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, Math.round(f.x), Math.round(f.y));
  }
}

// --- Good Pizza / Cooking Fever HD 2D Cartoon drawing helpers (headless-safe) ---

export const INK = '#2f1a10';

export function roundRectPath(ctx, x, y, w, h, r = 10) {
  const rad = Math.min(r, w / 2, h / 2);
  if (ctx.beginPath && ctx.moveTo && ctx.quadraticCurveTo) {
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    if (ctx.closePath) ctx.closePath();
    return true;
  }
  return false;
}

export function drawCartoonRect(ctx, x, y, w, h, r, fill, stroke = INK, lineWidth = 2.8, highlight = null) {
  if (roundRectPath(ctx, x, y, w, h, r)) {
    ctx.fillStyle = fill;
    if (ctx.fill) ctx.fill();
    if (highlight) {
      ctx.fillStyle = highlight;
      ctx.fillRect(x + Math.max(6, r * 0.6), y + 3, Math.max(4, w - Math.max(12, r * 1.2)), 4);
    }
    if (stroke && ctx.stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  } else {
    drawPixelBox(ctx, x, y, w, h, fill, stroke || INK, highlight);
  }
}

export function drawCartoonKitchenBg(ctx, w = CANVAS_W, h = CANVAS_H) {
  if ('imageSmoothingEnabled' in ctx) ctx.imageSmoothingEnabled = true;
  // Warm cream kitchen wall
  ctx.fillStyle = '#fdf4e3';
  ctx.fillRect(0, 0, w, h);
  // Subtle Majolica tile grid
  const tile = 32;
  ctx.strokeStyle = 'rgba(200, 155, 110, 0.22)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y < h; y += tile) {
    for (let x = 0; x < w; x += tile) {
      if (ctx.strokeRect) ctx.strokeRect(x, y, tile, tile);
      if (((x / tile) + (y / tile)) % 2 === 0) {
        ctx.fillStyle = 'rgba(230, 177, 60, 0.08)';
        ctx.fillRect(x + 12, y + 12, 8, 8);
      }
    }
  }
  // Warm butcher-block counter trim at bottom
  ctx.fillStyle = '#c85a32';
  ctx.fillRect(0, h - 22, w, 22);
  ctx.fillStyle = INK;
  ctx.fillRect(0, h - 24, w, 3);
}

export function drawCartoonTimerBar(ctx, timeLeft, timeLimit) {
  const pct = clamp(timeLimit > 0 ? timeLeft / timeLimit : 0, 0, 1);
  const x = 18;
  const y = 12;
  const w = CANVAS_W - 36;
  const h = 16;
  drawCartoonRect(ctx, x, y, w, h, 8, '#3b2417', INK, 2.5);
  const fillW = Math.round((w - 6) * pct);
  if (fillW > 4) {
    const col = pct > 0.4 ? '#f2b830' : pct > 0.2 ? '#e6732c' : '#e0412d';
    drawCartoonRect(ctx, x + 3, y + 3, fillW, h - 6, 5, col, null, 0, 'rgba(255,255,255,0.45)');
  }
}

export function drawCartoonBadge(ctx, text, x = 18, y = CANVAS_H - 36) {
  drawCartoonRect(ctx, x, y, 148, 26, 10, '#fff7e6', INK, 2.5);
  if (ctx.fillText) {
    ctx.font = 'bold 13px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.fillText(text, x + 12, y + 17);
  }
}

export function drawCartoonParticles(ctx, particles) {
  for (const p of particles) {
    const r = Math.max(2, (p.size || 4) * clamp(p.life / (p.maxLife || 0.65), 0.35, 1));
    if (ctx.beginPath && ctx.arc) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      if (ctx.fill) ctx.fill();
      if (ctx.stroke) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - r), Math.round(p.y - r), Math.round(r * 2), Math.round(r * 2));
    }
  }
}
