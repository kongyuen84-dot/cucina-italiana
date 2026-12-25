// Gira! (Flip!) — Timed skillet flip in the golden sweet-spot zone.
// Supports mouse/touch click/tap AND keyboard (Space / Enter / ArrowUp).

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

const TOTAL_FLIPS = 3;
const BAR_X = 72;
const BAR_Y = 218;
const BAR_W = 336;
const BAR_H = 26;

export const giraMinigame = {
  id: 'gira',
  verbIt: 'Gira!',
  prompt: {
    en: 'Click or press Space when the marker enters the golden zone!',
    yue: '指標去到金色區域時點擊或者按空白鍵反轉！',
    it: 'Premi Spazio o clicca nella zona dorata per girare!',
  },

  init(config = {}) {
    const immersionLevel = normalizeImmersionLevel(config.immersionLevel);
    const tb = config.talentBonuses || {};
    const giraZone = Math.max(0, Number(tb.giraZone) || 0);
    const baseHalf = immersionLevel >= 2 ? 0.12 : 0.14;
    return {
      dishId: config.dishId || 'frittata',
      immersionLevel,
      giraZone,
      timeLimit: 11,
      timeLeft: 11,
      done: false,
      flipsDone: 0,
      totalFlips: TOTAL_FLIPS,
      flipScores: [],
      cursorPos: 0.1, // 0..1
      cursorDir: 1,
      cursorSpeed: immersionLevel >= 2 ? 1.2 : 1.05,
      zoneCenter: 0.5,
      zoneHalfWidth: clamp(baseHalf * (1 + giraZone), 0.1, 0.34),
      panFlipAnim: 0, // 0..1 when flipping
      foodSpin: 0,
      shakeTimer: 0,
      particles: [],
      floaters: [],
      score: 0,
    };
  },

  handlePointer(state, ev) {
    if (state.done || !ev || ev.type !== 'down') return;
    triggerFlip(state);
  },

  handleKey(state, ev) {
    if (state.done || !ev || ev.type !== 'down') return;
    const key = ev.key || ev.code || '';
    if (key === ' ' || key === 'Space' || key === 'Enter' || key === 'ArrowUp') {
      triggerFlip(state);
    }
  },

  update(state, dt) {
    const step = normalizeDt(dt);
    if (step <= 0) return;

    updateParticles(state.particles, step, 140);
    updateFloaters(state.floaters, step);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - step);

    if (state.panFlipAnim > 0) {
      state.panFlipAnim = Math.max(0, state.panFlipAnim - step * 2.6);
      state.foodSpin += step * 14;
    }

    if (state.done) return;

    // Move timing cursor smoothly back and forth
    state.cursorPos += state.cursorDir * state.cursorSpeed * step;
    if (state.cursorPos >= 1) {
      state.cursorPos = 1;
      state.cursorDir = -1;
    } else if (state.cursorPos <= 0) {
      state.cursorPos = 0;
      state.cursorDir = 1;
    }

    state.timeLeft = Math.max(0, state.timeLeft - step);
    if (state.flipsDone >= state.totalFlips || state.timeLeft <= 0) {
      finalizeGira(state);
    }
  },

  render(ctx, state) {
    const sx = state.shakeTimer > 0 ? Math.round(Math.sin(state.shakeTimer * 60) * 3) : 0;
    if (ctx.save) ctx.save();
    if (ctx.translate) ctx.translate(sx, 0);

    drawTiledKitchenBg(ctx);
    drawTimerBar(ctx, state.timeLeft, state.timeLimit);

    // Stove burner glow
    ctx.fillStyle = P.TERRACOTTA_DARK;
    ctx.fillRect(156, 178, 168, 12);
    ctx.fillStyle = P.TOMATO;
    ctx.fillRect(172, 180, 136, 6);

    // Cast-iron skillet
    const panLift = Math.round(Math.sin(state.panFlipAnim * Math.PI) * 14);
    const panY = 148 - panLift;
    // Handle
    drawPixelBox(ctx, 326, panY + 6, 98, 14, P.STEEL_DARK, P.ESPRESSO, P.STEEL);
    // Pan body
    drawPixelBox(ctx, 140, panY, 192, 32, P.STEEL_DARK, P.ESPRESSO, P.STEEL);

    // Frittata / dish flipping in air
    const foodArc = Math.round(Math.sin(state.panFlipAnim * Math.PI) * 76);
    const foodY = panY - 12 - foodArc;
    const foodH = Math.max(8, Math.round(Math.abs(Math.cos(state.foodSpin)) * 18));
    drawPixelBox(ctx, 168, foodY + (18 - foodH) / 2, 136, foodH, P.GOLD, P.GOLD_DARK, P.GOLD_BRIGHT);
    // Herb specks on frittata
    ctx.fillStyle = P.OLIVE;
    ctx.fillRect(190, foodY + 6, 8, 4);
    ctx.fillRect(240, foodY + 8, 8, 4);
    ctx.fillStyle = P.TOMATO;
    ctx.fillRect(216, foodY + 5, 8, 4);
    ctx.fillRect(268, foodY + 7, 8, 4);

    // Timing bar
    drawPixelBox(ctx, BAR_X, BAR_Y, BAR_W, BAR_H, P.ESPRESSO, P.WOOD_DEEP);
    // Good zone (olive)
    const goodL = BAR_X + Math.round((state.zoneCenter - state.zoneHalfWidth * 1.6) * BAR_W);
    const goodW = Math.round(state.zoneHalfWidth * 3.2 * BAR_W);
    ctx.fillStyle = P.OLIVE;
    ctx.fillRect(clamp(goodL, BAR_X + 3, BAR_X + BAR_W - 3), BAR_Y + 3, goodW, BAR_H - 6);
    // Golden sweet-spot zone
    const sweetL = BAR_X + Math.round((state.zoneCenter - state.zoneHalfWidth) * BAR_W);
    const sweetW = Math.round(state.zoneHalfWidth * 2 * BAR_W);
    ctx.fillStyle = P.GOLD;
    ctx.fillRect(sweetL, BAR_Y + 3, sweetW, BAR_H - 6);
    ctx.fillStyle = P.GOLD_BRIGHT;
    ctx.fillRect(sweetL, BAR_Y + 3, sweetW, 4);

    // Moving marker
    const mx = BAR_X + Math.round(state.cursorPos * (BAR_W - 10));
    drawPixelBox(ctx, mx, BAR_Y - 6, 10, BAR_H + 12, P.CREAM, P.ESPRESSO, P.WHITE);

    drawParticles(ctx, state.particles);
    drawFloaters(ctx, state.floaters);

    if (ctx.fillText) {
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = P.ESPRESSO;
      ctx.fillText(`GIRA! ${state.flipsDone}/${state.totalFlips}`, 20, CANVAS_H - 26);
    }

    if (ctx.restore) ctx.restore();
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

function triggerFlip(state) {
  const dist = Math.abs(state.cursorPos - state.zoneCenter);
  let flipScore = 35;
  let label = 'PECCATO!';
  let color = P.TOMATO_LIGHT;

  if (dist <= state.zoneHalfWidth) {
    flipScore = 100;
    label = 'PERFETTO!';
    color = P.GOLD_BRIGHT;
  } else if (dist <= state.zoneHalfWidth * 1.8) {
    flipScore = 72;
    label = 'BENE!';
    color = P.CREAM;
  }

  state.flipScores.push(flipScore);
  state.flipsDone += 1;
  state.panFlipAnim = 1;
  state.shakeTimer = 0.14;
  state.cursorSpeed = Math.min(1.65, state.cursorSpeed + 0.18);

  spawnParticles(state.particles, 236, 144, 12, color, 105);
  spawnFloater(state.floaters, 236, 98, label, color);

  const sum = state.flipScores.reduce((a, b) => a + b, 0);
  state.score = Math.round(sum / state.totalFlips);
}

function finalizeGira(state) {
  const sum = state.flipScores.reduce((a, b) => a + b, 0);
  state.score = Math.round(clamp(sum / state.totalFlips, 0, 100));
  state.done = true;
}
