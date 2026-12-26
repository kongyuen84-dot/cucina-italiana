// Spolvera! (Sprinkle!) — Tap 3 dish zones evenly to dust Parmigiano or cocoa powder.
// Supports mouse/touch tap on zones AND keyboard (Left/Right + Space/Enter, or 1/2/3).

import {
  CANVAS_W,
  CANVAS_H,
  COOKING_PALETTE as P,
  INK,
  clamp,
  gradeFromScore,
  normalizeDt,
  normalizeImmersionLevel,
  drawCartoonKitchenBg,
  drawCartoonRect,
  drawCartoonTimerBar,
  drawCartoonBadge,
  spawnParticles,
  updateParticles,
  drawCartoonParticles,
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
    drawCartoonKitchenBg(ctx);
    drawCartoonTimerBar(ctx, state.timeLeft, state.timeLimit);

    const dustColor = state.isCocoa ? '#6b3a19' : '#ffe375';
    const dishFill = state.isCocoa ? '#fff3dc' : '#dc432b';

    // Contact shadow & glossy cel-shaded ceramic serving plate
    drawCartoonRect(ctx, 74, 132, 336, 114, 28, 'rgba(47,26,16,0.2)', null, 0);
    drawCartoonRect(ctx, 72, 124, 336, 114, 28, '#fff9ed', INK, 3, '#ffffff');
    // Dish base inside plate
    drawCartoonRect(ctx, 94, 138, 292, 86, 20, dishFill, INK, 2.5, 'rgba(255,255,255,0.22)');

    // 3 Sprinkle zones with soft cartoon outlines & Parmigiano/cocoa flakes
    for (const z of state.zones) {
      const isSelected = z.index === state.selectedZone;
      const complete = z.count >= z.target;
      const zx = z.x - 40;
      const zy = 148;
      const zw = 80;
      const zh = 66;

      drawCartoonRect(
        ctx,
        zx,
        zy,
        zw,
        zh,
        12,
        'rgba(255,255,255,0.08)',
        complete ? '#79b84c' : isSelected ? P.GOLD_BRIGHT : 'rgba(255,247,230,0.65)',
        isSelected ? 3 : 2
      );

      // Settled Parmigiano / cocoa flakes
      for (const sp of z.specks) {
        drawCartoonRect(ctx, sp.x - 2, sp.y - 2, 6, 4, 2, dustColor, INK, 0.8);
      }

      // Count pips underneath
      for (let p = 0; p < z.target; p++) {
        drawCartoonRect(ctx, z.x - 18 + p * 14, 222, 10, 7, 3, p < z.count ? P.GOLD_BRIGHT : '#3b2417', INK, 1.5);
      }
    }

    // Animated shaking cheese grater / shaker at tap point
    const sx = Math.round(state.shakerX);
    const sy = 56 + Math.round(Math.sin(state.shakerAnim * Math.PI) * 16);
    const tilt = Math.sin(state.shakerAnim * Math.PI * 3) * 0.22;
    if (ctx.save) ctx.save();
    if (ctx.translate && ctx.rotate) {
      ctx.translate(sx, sy + 24);
      ctx.rotate(tilt);
      ctx.translate(-sx, -(sy + 24));
    }
    drawCartoonRect(ctx, sx - 18, sy, 36, 48, 10, state.isCocoa ? '#7a4424' : '#f7e6c4', INK, 2.8, '#ffffff');
    drawCartoonRect(ctx, sx - 16, sy + 44, 32, 10, 4, '#cfd8e2', INK, 2.5);
    if (ctx.restore) ctx.restore();

    drawCartoonParticles(ctx, state.particles);
    drawFloaters(ctx, state.floaters);

    const total = state.zones.reduce((s, z) => s + Math.min(Math.floor(z.count), z.target), 0);
    const max = state.zones.length * TARGET_PER_ZONE;
    drawCartoonBadge(ctx, `🧀 SPOLVERA! ${total}/${max}`);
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
