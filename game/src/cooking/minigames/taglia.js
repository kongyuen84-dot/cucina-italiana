// Taglia! (Chop!) — Swipe across dotted cut lines on a warm wooden cutting board.
// Supports mouse/touch swipe AND keyboard (Space/Enter to chop current line, Left/Right to aim).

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

const CUT_XS = [148, 208, 268, 328];
const BOARD_X = 56;
const BOARD_Y = 58;
const BOARD_W = 368;
const BOARD_H = 196;

function pickIngredientColors(dishId) {
  if (dishId === 'tagliere') {
    return { body: '#e8c474', crust: '#b57b2a', inner: '#f7dfa0', juice: '#ffd966' }; // Cheese/bread
  }
  if (dishId === 'frittata') {
    return { body: '#d63e2a', crust: '#5d7a3a', inner: '#f2785c', juice: '#f26a52' }; // Tomato/pepper
  }
  // Default Bruschetta ciabatta + tomato
  return { body: '#d99a5b', crust: '#8f4f20', inner: '#f5dfb8', juice: '#d63e2a' };
}

export const tagliaMinigame = {
  id: 'taglia',
  verbIt: 'Taglia!',
  prompt: {
    en: 'Swipe down across the dotted lines (or press Space)!',
    yue: '沿住虛線向下切（或者按空白鍵）！',
    it: 'Taglia lungo le linee tratteggiate (o premi Spazio)!',
  },

  init(config = {}) {
    const sharpKnife = Boolean(config.upgrades && config.upgrades.sharp_knife);
    const tb = config.talentBonuses || {};
    const tagliaTolerance = Math.max(0, Number(tb.tagliaTolerance) || 0);
    const timeLimit = sharpKnife ? 11 : 9;
    return {
      dishId: config.dishId || 'bruschetta',
      immersionLevel: normalizeImmersionLevel(config.immersionLevel),
      tagliaTolerance,
      timeLimit,
      timeLeft: timeLimit,
      done: false,
      doneTimer: 0,
      cuts: CUT_XS.map((x, idx) => ({
        index: idx,
        x,
        cut: false,
        accuracy: 0,
        offsetX: 0,
      })),
      activeCutIdx: 0,
      pointerDown: false,
      swipeStart: null,
      swipeTrail: [],
      knifeX: CUT_XS[0],
      knifeY: 84,
      knifeSlashTimer: 0,
      shakeTimer: 0,
      particles: [],
      floaters: [],
      score: 0,
      sharpKnife,
    };
  },

  handlePointer(state, ev) {
    if (state.done || !ev) return;
    const x = clamp(ev.x ?? 0, 0, CANVAS_W);
    const y = clamp(ev.y ?? 0, 0, CANVAS_H);

    if (ev.type === 'down') {
      state.pointerDown = true;
      state.swipeStart = { x, y };
      state.swipeTrail = [{ x, y, life: 0.25 }];
      state.knifeX = x;
      state.knifeY = y;
    } else if (ev.type === 'move' && state.pointerDown) {
      state.knifeX = x;
      state.knifeY = y;
      state.swipeTrail.push({ x, y, life: 0.25 });
      if (state.swipeTrail.length > 18) state.swipeTrail.shift();

      // Check if swipe crossed the ingredient vertical band near any uncut line
      if (state.swipeStart && Math.abs(y - state.swipeStart.y) >= 34 && y >= 115 && y <= 225) {
        performCutNear(state, x);
        state.swipeStart = { x, y };
      }
    } else if (ev.type === 'up') {
      if (state.pointerDown && state.swipeStart) {
        const dy = Math.abs(y - state.swipeStart.y);
        // Also allow a quick tap/click directly on an uncut line for accessibility
        if (dy < 20 && y >= 95 && y <= 235) {
          performCutNear(state, x);
        }
      }
      state.pointerDown = false;
      state.swipeStart = null;
    }
  },

  handleKey(state, ev) {
    if (state.done || !ev || ev.type !== 'down') return;
    const key = ev.key || ev.code || '';
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      state.knifeX = clamp(state.knifeX - 18, 100, 380);
    } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      state.knifeX = clamp(state.knifeX + 18, 100, 380);
    } else if (key === ' ' || key === 'Space' || key === 'Enter' || key === 'ArrowDown') {
      // Snap gently toward next uncut line if close, otherwise chop at knifeX
      const next = state.cuts.find((c) => !c.cut);
      if (next) {
        state.knifeX = next.x;
        performCutNear(state, next.x);
      }
    }
  },

  update(state, dt) {
    const step = normalizeDt(dt);
    if (step <= 0) return;

    updateParticles(state.particles, step);
    updateFloaters(state.floaters, step);

    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - step);
    if (state.knifeSlashTimer > 0) state.knifeSlashTimer = Math.max(0, state.knifeSlashTimer - step);

    for (let i = state.swipeTrail.length - 1; i >= 0; i--) {
      state.swipeTrail[i].life -= step;
      if (state.swipeTrail[i].life <= 0) state.swipeTrail.splice(i, 1);
    }

    // Slide sliced pieces slightly apart for juice
    for (let i = 0; i < state.cuts.length; i++) {
      if (state.cuts[i].cut && state.cuts[i].offsetX < 6) {
        state.cuts[i].offsetX = Math.min(6, state.cuts[i].offsetX + 36 * step);
      }
    }

    if (state.done) return;

    state.timeLeft = Math.max(0, state.timeLeft - step);
    const allCut = state.cuts.every((c) => c.cut);
    if (allCut || state.timeLeft <= 0) {
      finalizeTaglia(state);
    }
  },

  render(ctx, state) {
    const sx = state.shakeTimer > 0 ? Math.round(Math.sin(state.shakeTimer * 65) * 3) : 0;
    const sy = state.shakeTimer > 0 ? Math.round(Math.cos(state.shakeTimer * 55) * 2) : 0;

    if (ctx.save) ctx.save();
    if (ctx.translate) ctx.translate(sx, sy);

    drawTiledKitchenBg(ctx);
    drawTimerBar(ctx, state.timeLeft, state.timeLimit);

    // Wooden cutting board
    drawPixelBox(ctx, BOARD_X, BOARD_Y, BOARD_W, BOARD_H, P.WARM_WOOD, P.WOOD_DEEP, P.WOOD_LIGHT);
    // Wood grain stripes
    ctx.fillStyle = P.WOOD_DARK;
    ctx.fillRect(BOARD_X + 10, BOARD_Y + 28, BOARD_W - 20, 2);
    ctx.fillRect(BOARD_X + 16, BOARD_Y + 164, BOARD_W - 32, 2);
    // Board handle hole
    drawPixelBox(ctx, BOARD_X + BOARD_W - 34, BOARD_Y + 82, 18, 32, P.TILE_DARK, P.WOOD_DEEP);

    // Ingredient loaf (segmented by cuts)
    const colors = pickIngredientColors(state.dishId);
    const loafY = 114;
    const loafH = 84;
    const segBounds = [104, ...CUT_XS, 372];

    for (let i = 0; i < segBounds.length - 1; i++) {
      let shift = 0;
      for (let c = 0; c < i; c++) {
        shift += state.cuts[c].offsetX;
      }
      const x1 = Math.round(segBounds[i] + shift);
      const x2 = Math.round(segBounds[i + 1] + shift);
      const w = Math.max(8, x2 - x1 - 2);

      // Shadow
      ctx.fillStyle = P.SHADOW;
      ctx.fillRect(x1 + 3, loafY + loafH - 2, w, 8);
      // Loaf segment
      drawPixelBox(ctx, x1, loafY, w, loafH, colors.body, colors.crust, colors.inner);
      // Center topping dots (tomato/herb flecks)
      ctx.fillStyle = colors.juice;
      ctx.fillRect(x1 + 8, loafY + 24, 10, 10);
      ctx.fillStyle = P.OLIVE;
      ctx.fillRect(x1 + 22, loafY + 48, 8, 8);
    }

    // Dotted cut lines (subtle/fading at higher immersionLevel)
    const showLines = state.immersionLevel < 2 || state.timeLeft > state.timeLimit - 2.5;
    for (const c of state.cuts) {
      if (c.cut) continue;
      const isNext = c.index === state.activeCutIdx;
      if (showLines) {
        ctx.fillStyle = isNext ? P.GOLD_BRIGHT : P.CREAM;
        for (let y = loafY - 12; y <= loafY + loafH + 10; y += (state.immersionLevel === 1 ? 14 : 10)) {
          ctx.fillRect(c.x - 1, y, 3, 5);
        }
      }
      if (isNext && state.immersionLevel === 0) {
        // Downward arrow indicator (guided mode only)
        ctx.fillStyle = P.GOLD_BRIGHT;
        ctx.fillRect(c.x - 5, loafY - 22, 11, 3);
        ctx.fillRect(c.x - 3, loafY - 19, 7, 3);
        ctx.fillRect(c.x - 1, loafY - 16, 3, 3);
      }
    }

    // Swipe trail
    for (const pt of state.swipeTrail) {
      ctx.fillStyle = P.WHITE;
      ctx.fillRect(Math.round(pt.x) - 2, Math.round(pt.y) - 2, 4, 4);
    }

    // Pixel chef knife
    const ky = state.knifeSlashTimer > 0 ? 182 : Math.round(state.knifeY);
    const kx = Math.round(state.knifeX);
    // Blade
    drawPixelBox(ctx, kx - 6, ky - 26, 12, 34, P.STEEL_LIGHT, P.ESPRESSO, P.WHITE);
    // Handle
    drawPixelBox(ctx, kx - 5, ky - 46, 10, 22, P.WOOD_DARK, P.ESPRESSO, P.WARM_WOOD);

    drawParticles(ctx, state.particles);
    drawFloaters(ctx, state.floaters);

    // Progress badge
    const cutCount = state.cuts.filter((c) => c.cut).length;
    if (ctx.fillText) {
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = P.ESPRESSO;
      ctx.fillText(`TAGLIA! ${cutCount}/${state.cuts.length}`, 20, CANVAS_H - 26);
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

function performCutNear(state, x) {
  let best = null;
  let bestDist = Infinity;
  for (const c of state.cuts) {
    if (c.cut) continue;
    const d = Math.abs(c.x - x);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  const baseTolerance = state.sharpKnife ? 34 : 26;
  const tolerance = baseTolerance * (1 + (state.tagliaTolerance || 0));
  if (!best || bestDist > tolerance) return;

  best.cut = true;
  const accuracy = clamp(1 - bestDist / (tolerance * 1.4), 0.55, 1);
  best.accuracy = accuracy;
  state.knifeX = best.x;
  state.knifeSlashTimer = 0.14;
  state.shakeTimer = 0.12;

  const nextUncut = state.cuts.find((c) => !c.cut);
  state.activeCutIdx = nextUncut ? nextUncut.index : state.cuts.length;

  const colors = pickIngredientColors(state.dishId);
  spawnParticles(state.particles, best.x, 156, 10, colors.juice, 95);
  spawnFloater(state.floaters, best.x, 106, accuracy >= 0.85 ? 'PERFETTO!' : 'BENE!', accuracy >= 0.85 ? P.GOLD_BRIGHT : P.CREAM);

  // Update running score
  const avgAcc = state.cuts.reduce((sum, c) => sum + (c.cut ? c.accuracy : 0), 0) / state.cuts.length;
  state.score = Math.round(avgAcc * 100);
}

function finalizeTaglia(state) {
  const cutCount = state.cuts.filter((c) => c.cut).length;
  const avgAcc = state.cuts.reduce((sum, c) => sum + (c.cut ? c.accuracy : 0), 0) / state.cuts.length;
  const timeBonus = cutCount === state.cuts.length ? Math.min(10, Math.round(state.timeLeft * 1.5)) : 0;
  state.score = Math.round(clamp(avgAcc * 92 + timeBonus, 0, 100));
  state.done = true;
}
