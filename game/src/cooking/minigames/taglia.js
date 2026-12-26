// Taglia! (Chop!) — Swipe across dotted cut lines on a warm wooden cutting board.
// Supports mouse/touch swipe AND keyboard (Space/Enter to chop current line, Left/Right to aim).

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
    const sx = state.shakeTimer > 0 ? Math.round(Math.sin(state.shakeTimer * 75) * 4) : 0;
    const sy = state.shakeTimer > 0 ? Math.round(Math.cos(state.shakeTimer * 60) * 3) : 0;

    if (ctx.save) ctx.save();
    if (ctx.translate) ctx.translate(sx, sy);

    drawCartoonKitchenBg(ctx);
    drawCartoonTimerBar(ctx, state.timeLeft, state.timeLimit);

    // Contact shadow under wooden cutting board
    drawCartoonRect(ctx, BOARD_X + 6, BOARD_Y + 8, BOARD_W, BOARD_H, 18, 'rgba(47,26,16,0.22)', null, 0);
    // Glossy 2D cartoon wooden cutting board
    drawCartoonRect(ctx, BOARD_X, BOARD_Y, BOARD_W, BOARD_H, 18, '#c9884c', INK, 3, 'rgba(255,235,200,0.45)');
    // Soft wood grain lines
    ctx.fillStyle = 'rgba(107,62,31,0.28)';
    ctx.fillRect(BOARD_X + 20, BOARD_Y + 34, BOARD_W - 60, 3);
    ctx.fillRect(BOARD_X + 28, BOARD_Y + 158, BOARD_W - 76, 3);
    // Board handle hole
    drawCartoonRect(ctx, BOARD_X + BOARD_W - 36, BOARD_Y + 78, 18, 40, 8, '#fdf4e3', INK, 2.5);

    // Cel-shaded crusty ciabatta / ingredient loaf (halves physically slide apart on cut)
    const colors = pickIngredientColors(state.dishId);
    const loafY = 112;
    const loafH = 88;
    const segBounds = [102, ...CUT_XS, 374];

    for (let i = 0; i < segBounds.length - 1; i++) {
      let shift = 0;
      for (let c = 0; c < i; c++) {
        shift += state.cuts[c].offsetX * 1.4;
      }
      const x1 = Math.round(segBounds[i] + shift);
      const x2 = Math.round(segBounds[i + 1] + shift);
      const w = Math.max(12, x2 - x1 - 2);

      // Loaf contact shadow
      drawCartoonRect(ctx, x1 + 3, loafY + loafH - 6, w, 12, 6, 'rgba(47,26,16,0.22)', null, 0);
      // Loaf cel-shaded body
      drawCartoonRect(ctx, x1, loafY, w, loafH, 12, colors.body, INK, 2.8, colors.inner);
      // Glossy tomato/herb topping
      if (ctx.beginPath && ctx.arc) {
        ctx.beginPath();
        ctx.arc(x1 + w * 0.45, loafY + 32, 9, 0, Math.PI * 2);
        ctx.fillStyle = colors.juice;
        if (ctx.fill) ctx.fill();
        if (ctx.stroke) { ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
        // Specular highlight dot
        ctx.beginPath();
        ctx.arc(x1 + w * 0.45 - 3, loafY + 29, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        if (ctx.fill) ctx.fill();
      }
      drawCartoonRect(ctx, x1 + w * 0.3, loafY + 54, 14, 7, 3, P.OLIVE_LIGHT, INK, 1.8);
    }

    // Dotted cut lines (subtle/fading at higher immersionLevel)
    const showLines = state.immersionLevel < 2 || state.timeLeft > state.timeLimit - 2.5;
    for (const c of state.cuts) {
      if (c.cut) continue;
      const isNext = c.index === state.activeCutIdx;
      if (showLines) {
        ctx.fillStyle = isNext ? P.GOLD_BRIGHT : P.CREAM;
        for (let y = loafY - 12; y <= loafY + loafH + 10; y += (state.immersionLevel === 1 ? 14 : 10)) {
          drawCartoonRect(ctx, c.x - 2, y, 4, 6, 2, isNext ? P.GOLD_BRIGHT : '#fff7e6', INK, 1);
        }
      }
      if (isNext && state.immersionLevel === 0 && ctx.beginPath && ctx.moveTo) {
        ctx.beginPath();
        ctx.moveTo(c.x, loafY - 14);
        ctx.lineTo(c.x - 8, loafY - 26);
        ctx.lineTo(c.x + 8, loafY - 26);
        if (ctx.closePath) ctx.closePath();
        ctx.fillStyle = P.GOLD_BRIGHT;
        if (ctx.fill) ctx.fill();
        if (ctx.stroke) { ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
      }
    }

    // Gleaming animated knife slash arc
    if (state.knifeSlashTimer > 0 && ctx.beginPath && ctx.arc) {
      ctx.beginPath();
      ctx.arc(state.knifeX, 154, 48, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 6;
      if (ctx.stroke) ctx.stroke();
    }

    // Swipe trail
    for (const pt of state.swipeTrail) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillRect(Math.round(pt.x) - 2, Math.round(pt.y) - 2, 5, 5);
    }

    // Glossy 2D cartoon chef knife
    const ky = state.knifeSlashTimer > 0 ? 186 : Math.round(state.knifeY);
    const kx = Math.round(state.knifeX);
    drawCartoonRect(ctx, kx - 7, ky - 26, 14, 38, 5, '#dce5ee', INK, 2.5, '#ffffff');
    drawCartoonRect(ctx, kx - 6, ky - 50, 12, 26, 5, '#7a4424', INK, 2.5, '#b87244');

    drawCartoonParticles(ctx, state.particles);
    drawFloaters(ctx, state.floaters);

    const cutCount = state.cuts.filter((c) => c.cut).length;
    drawCartoonBadge(ctx, `🔪 TAGLIA! ${cutCount}/${state.cuts.length}`);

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
