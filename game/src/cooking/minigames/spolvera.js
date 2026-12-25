// Spolvera! (Sprinkle!) — Tap 3 dish zones evenly to dust Parmigiano or cocoa powder.
// Supports mouse/touch tap on zones AND keyboard (Left/Right + Space/Enter, or 1/2/3).

import {
  CANVAS_W,
  CANVAS_H,
  COOKING_PALETTE as P,
  clamp,
  gradeFromScore,
  normalizeDt,
  normalizeImmersionLevel,
  drawTiledKitchenBg,
  drawPixelBox,
  drawTimerBar,
  spawnParticles,
  updateParticles,
  drawParticles,
  spawnFloater,
  updateFloaters,
  drawFloaters,
} from '../cooking-contract.js';

const ZONE_CENTERS = [152, 240, 328];
const ZONE_Y = 176;
const TARGET_PER_ZONE = 3;

export const spolveraMinigame = {
  id: 'spolvera',
  verbIt: 'Spolvera!',
  prompt: {
    en: 'Tap all 3 zones evenly to sprinkle (or use Arrows + Space)!',
    yue: '平均點擊三個區域撒粉（或者用方向鍵＋空白鍵）！',
    it: 'Tocca le 3 zone in modo uniforme per spolverare!',
  },

  init(config = {}) {
    const isCocoa = config.dishId === 'tiramisu';
    const tb = config.talentBonuses || {};
    const spolveraBoost = Math.max(0, Number(tb.spolveraBoost) || 0);
    return {
      dishId: config.dishId || 'pasta',
      immersionLevel: normalizeImmersionLevel(config.immersionLevel),
      spolveraBoost,
      isCocoa,
      timeLimit: 10,
      timeLeft: 10,
      done: false,
      zones: ZONE_CENTERS.map((x, idx) => ({
        index: idx,
        x,
        y: ZONE_Y,
        count: 0,
        target: TARGET_PER_ZONE,
        specks: [],
      })),
      selectedZone: 0,
      shakerX: ZONE_CENTERS[0],
      shakerAnim: 0,
      particles: [],
      floaters: [],
      score: 0,
    };
  },

  handlePointer(state, ev) {
    if (state.done || !ev || ev.type !== 'down') return;
    const x = clamp(ev.x ?? 240, 0, CANVAS_W);
    // Pick nearest of the 3 zones
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < state.zones.length; i++) {
      const d = Math.abs(state.zones[i].x - x);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    state.selectedZone = bestIdx;
    sprinkleZone(state, bestIdx);
  },

  handleKey(state, ev) {
    if (state.done || !ev || ev.type !== 'down') return;
    const key = ev.key || ev.code || '';
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      state.selectedZone = (state.selectedZone + 2) % 3;
      state.shakerX = state.zones[state.selectedZone].x;
    } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      state.selectedZone = (state.selectedZone + 1) % 3;
      state.shakerX = state.zones[state.selectedZone].x;
    } else if (key === '1' || key === '2' || key === '3') {
      state.selectedZone = Number(key) - 1;
      sprinkleZone(state, state.selectedZone);
    } else if (key === ' ' || key === 'Space' || key === 'Enter') {
      // If current zone is already full, auto-advance to an incomplete zone for smooth keyboard play
      if (state.zones[state.selectedZone].count >= TARGET_PER_ZONE) {
        const next = state.zones.findIndex((z) => z.count < TARGET_PER_ZONE);
        if (next >= 0) state.selectedZone = next;
      }
      sprinkleZone(state, state.selectedZone);
    }
  },

  update(state, dt) {
    const step = normalizeDt(dt);
    if (step <= 0) return;

    updateParticles(state.particles, step, 110);
    updateFloaters(state.floaters, step);
    if (state.shakerAnim > 0) state.shakerAnim = Math.max(0, state.shakerAnim - step * 4);

    if (state.done) return;

    state.timeLeft = Math.max(0, state.timeLeft - step);
    state.score = computeSpolveraScore(state);

    const allDone = state.zones.every((z) => z.count >= z.target);
    if (allDone || state.timeLeft <= 0) {
      state.score = computeSpolveraScore(state);
      state.done = true;
    }
  },

  render(ctx, state) {
    drawTiledKitchenBg(ctx);
    drawTimerBar(ctx, state.timeLeft, state.timeLimit);

    const dustColor = state.isCocoa ? '#5c3317' : P.GOLD_BRIGHT;
    const dishFill = state.isCocoa ? P.CREAM : P.TOMATO;
    const dishBorder = state.isCocoa ? P.WOOD_DARK : P.TOMATO_DARK;

    // Ceramic serving plate
    drawPixelBox(ctx, 74, 126, 332, 112, P.CREAM, P.ESPRESSO, P.WHITE);
    // Dish base inside plate
    drawPixelBox(ctx, 94, 140, 292, 84, dishFill, dishBorder);

    // 3 Sprinkle zones
    for (const z of state.zones) {
      const isSelected = z.index === state.selectedZone;
      const complete = z.count >= z.target;
      const zx = z.x - 40;
      const zy = 148;
      const zw = 80;
      const zh = 68;

      ctx.strokeStyle = complete ? P.OLIVE_LIGHT : isSelected ? P.GOLD_BRIGHT : P.CREAM;
      ctx.lineWidth = isSelected ? 3 : 2;
      if (ctx.strokeRect) ctx.strokeRect(zx, zy, zw, zh);

      // Sprinkled specks
      ctx.fillStyle = dustColor;
      for (const sp of z.specks) {
        ctx.fillRect(sp.x, sp.y, 4, 4);
      }

      // Count pips underneath
      for (let p = 0; p < z.target; p++) {
        ctx.fillStyle = p < z.count ? P.GOLD_BRIGHT : P.ESPRESSO;
        ctx.fillRect(z.x - 16 + p * 12, 224, 8, 6);
      }
    }

    // Shaker hovering above active zone
    const sx = Math.round(state.shakerX);
    const sy = 64 + Math.round(Math.sin(state.shakerAnim * Math.PI) * 14);
    drawPixelBox(ctx, sx - 16, sy, 32, 44, state.isCocoa ? P.WOOD_DARK : P.CREAM_SHADE, P.ESPRESSO, P.WHITE);
    drawPixelBox(ctx, sx - 14, sy + 42, 28, 8, P.STEEL_LIGHT, P.ESPRESSO);

    drawParticles(ctx, state.particles);
    drawFloaters(ctx, state.floaters);

    if (ctx.fillText) {
      const total = state.zones.reduce((s, z) => s + Math.min(z.count, z.target), 0);
      const max = state.zones.length * TARGET_PER_ZONE;
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = P.ESPRESSO;
      ctx.fillText(`SPOLVERA! ${total}/${max}`, 20, CANVAS_H - 26);
    }
  },

  getResult(state) {
    const score = Math.round(clamp(state.score, 0, 100));
    return {
      done: Boolean(state.done),
      score,
      grade: gradeFromScore(score),
    };
  },
};

function sprinkleZone(state, idx) {
  const z = state.zones[idx];
  if (!z) return;
  z.count += 1 + (state.spolveraBoost || 0);
  state.shakerX = z.x;
  state.shakerAnim = 1;

  const dustColor = state.isCocoa ? '#5c3317' : P.GOLD_BRIGHT;
  // Add deterministic-looking crisp specks inside the zone
  const countInt = Math.round(z.count * 10);
  for (let i = 0; i < 6; i++) {
    const ox = (((countInt * 29 + i * 17) % 64) - 32);
    const oy = (((countInt * 19 + i * 23) % 50) - 25);
    z.specks.push({ x: z.x + ox, y: z.y + oy });
  }
  spawnParticles(state.particles, z.x, 128, 8, dustColor, 60);

  if (z.count >= z.target && z.count < z.target + 1 + (state.spolveraBoost || 0)) {
    spawnFloater(state.floaters, z.x, 134, 'PERFETTO!', P.GOLD_BRIGHT);
  } else if (z.count >= z.target + 1 + (state.spolveraBoost || 0)) {
    spawnFloater(state.floaters, z.x, 134, 'TROPPO!', P.TOMATO_LIGHT);
  }
}

function computeSpolveraScore(state) {
  let score = 0;
  for (const z of state.zones) {
    const filled = Math.min(z.count, z.target);
    const over = Math.max(0, z.count - z.target);
    score += (filled / z.target) * (100 / state.zones.length) - over * 8;
  }
  return Math.round(clamp(score, 0, 100));
}
