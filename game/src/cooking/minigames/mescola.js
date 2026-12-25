// Mescola! (Stir!) — Circular stirring in a warm copper pot of tomato sauce.
// Supports mouse/touch circular drag AND keyboard (Arrow keys / Space to stir smoothly).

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

const POT_CX = 240;
const POT_CY = 160;
const POT_R = 88;
const TARGET_REVS = 3.5;

export const mescolaMinigame = {
  id: 'mescola',
  verbIt: 'Mescola!',
  prompt: {
    en: 'Stir in circles around the copper pot (or tap Space / Arrows)!',
    yue: '喺銅煲入面打圈攪拌（或者按空白鍵／方向鍵）！',
    it: 'Mescola in cerchio nella pentola di rame (o premi Spazio)!',
  },

  init(config = {}) {
    const tb = config.talentBonuses || {};
    const mescolaSpeed = Math.max(0, Number(tb.mescolaSpeed) || 0);
    return {
      dishId: config.dishId || 'pasta',
      immersionLevel: normalizeImmersionLevel(config.immersionLevel),
      mescolaSpeed,
      timeLimit: 10,
      timeLeft: 10,
      done: false,
      pointerDown: false,
      lastAngle: null,
      spoonAngle: 0,
      spoonDist: 44,
      totalRadians: 0,
      targetRadians: Math.PI * 2 * TARGET_REVS,
      speedPenalty: 0,
      bubbleTimer: 0,
      bubbles: [
        { angle: 0.4, r: 28, size: 6 },
        { angle: 2.1, r: 52, size: 5 },
        { angle: 4.3, r: 36, size: 7 },
      ],
      particles: [],
      floaters: [],
      score: 0,
      lastRevAnnounced: 0,
    };
  },

  handlePointer(state, ev) {
    if (state.done || !ev) return;
    const x = clamp(ev.x ?? POT_CX, 0, CANVAS_W);
    const y = clamp(ev.y ?? POT_CY, 0, CANVAS_H);
    const dx = x - POT_CX;
    const dy = y - POT_CY;
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    if (ev.type === 'down') {
      state.pointerDown = true;
      state.lastAngle = angle;
      state.spoonAngle = angle;
      state.spoonDist = clamp(dist, 22, POT_R - 18);
    } else if (ev.type === 'move' && state.pointerDown) {
      if (state.lastAngle !== null && dist >= 16) {
        let delta = angle - state.lastAngle;
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
        advanceStir(state, Math.abs(delta));
      }
      state.lastAngle = angle;
      state.spoonAngle = angle;
      state.spoonDist = clamp(dist, 22, POT_R - 18);
    } else if (ev.type === 'up') {
      state.pointerDown = false;
      state.lastAngle = null;
    }
  },

  handleKey(state, ev) {
    if (state.done || !ev || ev.type !== 'down') return;
    const key = ev.key || ev.code || '';
    if (
      key === ' ' ||
      key === 'Space' ||
      key === 'Enter' ||
      key === 'ArrowRight' ||
      key === 'ArrowLeft' ||
      key === 'ArrowUp' ||
      key === 'ArrowDown'
    ) {
      const stepRad = 0.85;
      state.spoonAngle += stepRad;
      state.spoonDist = 48;
      advanceStir(state, stepRad);
    }
  },

  update(state, dt) {
    const step = normalizeDt(dt);
    if (step <= 0) return;

    updateParticles(state.particles, step, 40);
    updateFloaters(state.floaters, step);

    // Gentle simmer bubbles
    state.bubbleTimer += step;
    for (const b of state.bubbles) {
      b.angle += 0.4 * step;
    }

    if (state.done) return;

    state.timeLeft = Math.max(0, state.timeLeft - step);
    const progress = clamp(state.totalRadians / state.targetRadians, 0, 1);
    state.score = Math.round(clamp(progress * 100 - state.speedPenalty, 0, 100));

    if (progress >= 1 || state.timeLeft <= 0) {
      const timeBonus = progress >= 1 ? Math.min(10, Math.round(state.timeLeft * 1.5)) : 0;
      state.score = Math.round(clamp(progress * 94 + timeBonus - state.speedPenalty, 0, 100));
      state.done = true;
    }
  },

  render(ctx, state) {
    drawTiledKitchenBg(ctx);
    drawTimerBar(ctx, state.timeLeft, state.timeLimit);

    // Copper pot handles
    drawPixelBox(ctx, POT_CX - POT_R - 28, POT_CY - 14, 24, 28, P.COPPER_DARK, P.ESPRESSO, P.COPPER_LIGHT);
    drawPixelBox(ctx, POT_CX + POT_R + 4, POT_CY - 14, 24, 28, P.COPPER_DARK, P.ESPRESSO, P.COPPER_LIGHT);

    // Copper pot outer rim (pixel circle approximated with crisp rects/arc)
    if (ctx.beginPath && ctx.arc) {
      ctx.beginPath();
      ctx.arc(POT_CX, POT_CY + 4, POT_R + 10, 0, Math.PI * 2);
      ctx.fillStyle = P.SHADOW;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(POT_CX, POT_CY, POT_R + 8, 0, Math.PI * 2);
      ctx.fillStyle = P.ESPRESSO;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(POT_CX, POT_CY, POT_R + 5, 0, Math.PI * 2);
      ctx.fillStyle = P.COPPER;
      ctx.fill();

      // Tomato sauce interior
      ctx.beginPath();
      ctx.arc(POT_CX, POT_CY, POT_R - 6, 0, Math.PI * 2);
      ctx.fillStyle = P.TOMATO;
      ctx.fill();

      // Sauce swirl ring
      ctx.beginPath();
      ctx.arc(POT_CX, POT_CY, POT_R - 26, state.spoonAngle, state.spoonAngle + Math.PI * 1.3);
      ctx.strokeStyle = P.TOMATO_LIGHT;
      ctx.lineWidth = 6;
      ctx.stroke();
    } else {
      drawPixelBox(ctx, POT_CX - POT_R, POT_CY - POT_R, POT_R * 2, POT_R * 2, P.TOMATO, P.COPPER);
    }

    // Basil leaves & simmer bubbles
    for (const b of state.bubbles) {
      const bx = Math.round(POT_CX + Math.cos(b.angle) * b.r);
      const by = Math.round(POT_CY + Math.sin(b.angle) * b.r);
      ctx.fillStyle = P.TOMATO_LIGHT;
      ctx.fillRect(bx - 3, by - 3, b.size, b.size);
      ctx.fillStyle = P.OLIVE;
      ctx.fillRect(bx + 6, by - 5, 6, 4);
    }

    // Wooden spoon
    const sx = Math.round(POT_CX + Math.cos(state.spoonAngle) * state.spoonDist);
    const sy = Math.round(POT_CY + Math.sin(state.spoonAngle) * state.spoonDist);
    drawPixelBox(ctx, sx - 8, sy - 8, 16, 16, P.WOOD_LIGHT, P.WOOD_DEEP);
    // Spoon handle extending upward-right
    drawPixelBox(ctx, sx + 2, sy - 54, 10, 50, P.WARM_WOOD, P.WOOD_DEEP, P.WOOD_LIGHT);

    // Stir progress bar on right
    const pct = clamp(state.totalRadians / state.targetRadians, 0, 1);
    const bx = 420;
    const by = 64;
    const bw = 24;
    const bh = 180;
    drawPixelBox(ctx, bx, by, bw, bh, P.ESPRESSO, P.WOOD_DEEP);
    const fh = Math.round((bh - 6) * pct);
    if (fh > 0) {
      ctx.fillStyle = pct >= 0.85 ? P.GOLD_BRIGHT : P.OLIVE_LIGHT;
      ctx.fillRect(bx + 3, by + bh - 3 - fh, bw - 6, fh);
    }

    drawParticles(ctx, state.particles);
    drawFloaters(ctx, state.floaters);

    if (ctx.fillText) {
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = P.ESPRESSO;
      ctx.fillText(`MESCOLA! ${Math.round(pct * 100)}%`, 20, CANVAS_H - 26);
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

function advanceStir(state, rad) {
  const mul = 1 + (state.mescolaSpeed || 0);
  const capped = Math.min(rad, 1.1) * mul;
  state.totalRadians += capped;
  const sx = POT_CX + Math.cos(state.spoonAngle) * state.spoonDist;
  const sy = POT_CY + Math.sin(state.spoonAngle) * state.spoonDist;
  spawnParticles(state.particles, sx, sy, 3, P.TOMATO_LIGHT, 45);

  const revs = Math.floor(state.totalRadians / (Math.PI * 2));
  if (revs > state.lastRevAnnounced) {
    state.lastRevAnnounced = revs;
    spawnFloater(state.floaters, POT_CX, POT_CY - 45, revs >= 3 ? 'PERFETTO!' : 'BRAVO!', P.GOLD_BRIGHT);
  }
}
