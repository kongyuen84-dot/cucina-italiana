// Gira! (Flip!) — Timed skillet flip in the golden sweet-spot zone.
// Supports mouse/touch click/tap AND keyboard (Space / Enter / ArrowUp).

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
    const sx = state.shakeTimer > 0 ? Math.round(Math.sin(state.shakeTimer * 70) * 4) : 0;
    if (ctx.save) ctx.save();
    if (ctx.translate) ctx.translate(sx, 0);

    drawCartoonKitchenBg(ctx);
    drawCartoonTimerBar(ctx, state.timeLeft, state.timeLimit);

    // Warm animated gas burner flame
    const flamePulse = Math.sin((state.timeLimit - state.timeLeft) * 18) * 3;
    drawCartoonRect(ctx, 152, 180, 176, 14, 7, '#4a3022', INK, 2.5);
    for (let i = 0; i < 6; i++) {
      const fx = 168 + i * 26;
      drawCartoonRect(ctx, fx, 168 - flamePulse * (i % 2 === 0 ? 1 : -0.6), 14, 16, 7, '#ff7b29', INK, 1.8, '#ffe066');
    }

    // Cast-iron skillet with recoil bounce
    const panLift = Math.round(Math.sin(state.panFlipAnim * Math.PI) * 18 - Math.sin(state.panFlipAnim * Math.PI * 2) * 5);
    const panY = 148 - panLift;
    // Handle
    drawCartoonRect(ctx, 322, panY + 6, 102, 16, 8, '#464d56', INK, 2.8, '#7a8491');
    // Skillet body
    drawCartoonRect(ctx, 136, panY, 196, 34, 14, '#3a4047', INK, 3, '#6c7580');

    // Golden cel-shaded frittata launching in a dramatic parabolic flip arc with 180° squash-and-stretch
    const arcT = state.panFlipAnim;
    const foodArc = Math.round(Math.sin(arcT * Math.PI) * 92);
    const foodY = panY - 14 - foodArc;
    const stretch = Math.abs(Math.cos(state.foodSpin));
    const foodH = Math.max(8, Math.round(stretch * 24));
    const foodW = Math.round(142 - (1 - stretch) * 12);
    const foodX = 234 - Math.round(foodW / 2);

    drawCartoonRect(ctx, foodX, foodY + (24 - foodH) / 2, foodW, foodH, 10, '#f5c23b', INK, 2.8, '#ffe680');
    if (foodH >= 12) {
      drawCartoonRect(ctx, foodX + 18, foodY + 8, 12, 6, 3, '#5fa343', INK, 1.5);
      drawCartoonRect(ctx, foodX + 66, foodY + 10, 12, 6, 3, '#e0412d', INK, 1.5);
      drawCartoonRect(ctx, foodX + 104, foodY + 7, 12, 6, 3, '#5fa343', INK, 1.5);
    }

    // Timing bar
    drawCartoonRect(ctx, BAR_X, BAR_Y, BAR_W, BAR_H, 12, '#3b2417', INK, 2.8);
    // Good zone (olive)
    const goodL = BAR_X + Math.round((state.zoneCenter - state.zoneHalfWidth * 1.6) * BAR_W);
    const goodW = Math.round(state.zoneHalfWidth * 3.2 * BAR_W);
    drawCartoonRect(ctx, clamp(goodL, BAR_X + 4, BAR_X + BAR_W - 4), BAR_Y + 4, goodW, BAR_H - 8, 6, '#6f9c46', null, 0);
    // Golden sweet-spot zone
    const sweetL = BAR_X + Math.round((state.zoneCenter - state.zoneHalfWidth) * BAR_W);
    const sweetW = Math.round(state.zoneHalfWidth * 2 * BAR_W);
    drawCartoonRect(ctx, sweetL, BAR_Y + 4, sweetW, BAR_H - 8, 6, '#f5c23b', INK, 1.8, '#fff0a6');

    // Moving glossy marker
    const mx = BAR_X + Math.round(state.cursorPos * (BAR_W - 14));
    drawCartoonRect(ctx, mx, BAR_Y - 7, 14, BAR_H + 14, 6, '#fffaf0', INK, 2.8, '#ffffff');

    drawCartoonParticles(ctx, state.particles);
    drawFloaters(ctx, state.floaters);
    drawCartoonBadge(ctx, `🍳 GIRA! ${state.flipsDone}/${state.totalFlips}`);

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
