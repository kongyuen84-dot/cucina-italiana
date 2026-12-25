// Versa! (Pour!) — Hold to pour rich Moka espresso (or golden olive oil) to the golden target line.
// Supports mouse/touch hold-and-release AND keyboard (hold Space / Enter / ArrowDown).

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

const TARGET_LEVEL = 0.78;
const TARGET_TOL = 0.09;

export const versaMinigame = {
  id: 'versa',
  verbIt: 'Versa!',
  prompt: {
    en: 'Hold mouse or Space to pour — release at the golden line!',
    yue: '按住滑鼠或者空白鍵倒落去——去到金線就放手！',
    it: 'Tieni premuto per versare e rilascia alla linea dorata!',
  },

  init(config = {}) {
    const fastMoka = Boolean(config.upgrades && config.upgrades.fast_moka);
    const tb = config.talentBonuses || {};
    const versaTolerance = Math.max(0, Number(tb.versaTolerance) || 0);
    const isOil = config.dishId === 'bruschetta' || config.dishId === 'pasta';
    const baseTol = fastMoka ? TARGET_TOL * 1.2 : TARGET_TOL;
    return {
      dishId: config.dishId || 'espresso',
      immersionLevel: normalizeImmersionLevel(config.immersionLevel),
      versaTolerance,
      isOil,
      timeLimit: 10,
      timeLeft: 10,
      done: false,
      pouring: false,
      hasPoured: false,
      level: 0, // 0..1.15
      pourRate: fastMoka ? 0.56 : 0.48,
      targetLevel: TARGET_LEVEL,
      targetTol: clamp(baseTol * (1 + versaTolerance), 0.05, 0.25),
      streamPhase: 0,
      particles: [],
      floaters: [],
      score: 0,
    };
  },

  handlePointer(state, ev) {
    if (state.done || !ev) return;
    if (ev.type === 'down') {
      state.pouring = true;
      state.hasPoured = true;
    } else if (ev.type === 'up') {
      if (state.pouring) {
        state.pouring = false;
        if (state.level >= 0.25) {
          finalizeVersa(state);
        }
      }
    }
  },

  handleKey(state, ev) {
    if (state.done || !ev) return;
    const key = ev.key || ev.code || '';
    if (key === ' ' || key === 'Space' || key === 'Enter' || key === 'ArrowDown') {
      if (ev.type === 'down') {
        state.pouring = true;
        state.hasPoured = true;
      } else if (ev.type === 'up') {
        if (state.pouring) {
          state.pouring = false;
          if (state.level >= 0.25) {
            finalizeVersa(state);
          }
        }
      }
    }
  },

  update(state, dt) {
    const step = normalizeDt(dt);
    if (step <= 0) return;

    updateParticles(state.particles, step, 120);
    updateFloaters(state.floaters, step);

    if (state.done) return;

    state.timeLeft = Math.max(0, state.timeLeft - step);

    if (state.pouring) {
      state.level = clamp(state.level + state.pourRate * step, 0, 1.15);
      state.streamPhase += step * 18;
      const liquidColor = state.isOil ? P.GOLD : P.ESPRESSO;
      if (Math.floor(state.streamPhase) % 2 === 0) {
        spawnParticles(state.particles, 240, 232 - state.level * 100, 1, liquidColor, 35);
      }
      if (state.level >= 1.1) {
        state.pouring = false;
        finalizeVersa(state);
        return;
      }
    }

    // Live score preview
    state.score = computeVersaScore(state);

    if (state.timeLeft <= 0) {
      state.pouring = false;
      finalizeVersa(state);
    }
  },

  render(ctx, state) {
    drawTiledKitchenBg(ctx);
    drawTimerBar(ctx, state.timeLeft, state.timeLimit);

    const liquidColor = state.isOil ? P.GOLD : '#3b2116';
    const cremaColor = state.isOil ? P.GOLD_BRIGHT : '#c48341';

    // Moka pot (top-left tilted when pouring)
    const potX = state.pouring ? 156 : 126;
    const potY = state.pouring ? 44 : 52;
    drawPixelBox(ctx, potX, potY, 56, 62, P.STEEL_LIGHT, P.ESPRESSO, P.WHITE);
    // Moka lid knob
    drawPixelBox(ctx, potX + 20, potY - 10, 16, 10, P.ESPRESSO, P.ESPRESSO);
    // Moka handle
    drawPixelBox(ctx, potX - 16, potY + 12, 16, 36, P.ESPRESSO, P.ESPRESSO);
    // Spout
    drawPixelBox(ctx, potX + 54, potY + 16, 22, 12, P.STEEL_LIGHT, P.ESPRESSO);

    // Pouring stream
    if (state.pouring) {
      const streamX = 236;
      const streamTop = potY + 26;
      const cupBottom = 248;
      const liquidTop = cupBottom - Math.round(clamp(state.level, 0, 1) * 104);
      ctx.fillStyle = liquidColor;
      ctx.fillRect(streamX, streamTop, 8, Math.max(8, liquidTop - streamTop));
      ctx.fillStyle = cremaColor;
      ctx.fillRect(streamX + 2, streamTop, 3, Math.max(8, liquidTop - streamTop));
    }

    // Espresso cup / ceramic bowl
    const cupX = 186;
    const cupY = 140;
    const cupW = 108;
    const cupH = 112;
    // Saucer
    drawPixelBox(ctx, cupX - 18, cupY + cupH - 4, cupW + 36, 14, P.CREAM, P.ESPRESSO, P.WHITE);
    // Cup handle
    drawPixelBox(ctx, cupX + cupW - 2, cupY + 26, 22, 42, P.CREAM, P.ESPRESSO);
    // Cup body
    drawPixelBox(ctx, cupX, cupY, cupW, cupH, P.CREAM, P.ESPRESSO, P.WHITE);

    // Liquid inside cup
    const fillH = Math.round(clamp(state.level, 0, 1) * (cupH - 8));
    if (fillH > 0) {
      const ly = cupY + cupH - 4 - fillH;
      ctx.fillStyle = liquidColor;
      ctx.fillRect(cupX + 4, ly, cupW - 8, fillH);
      // Golden crema foam top
      ctx.fillStyle = cremaColor;
      ctx.fillRect(cupX + 4, ly, cupW - 8, Math.min(8, fillH));
    }

    // Golden target line across cup (fades after 2.5s in pro Italian immersion mode)
    const targetY = cupY + cupH - 4 - Math.round(state.targetLevel * (cupH - 8));
    if (state.immersionLevel < 2 || state.timeLeft > state.timeLimit - 2.5) {
      ctx.fillStyle = P.GOLD_BRIGHT;
      for (let x = cupX - 10; x <= cupX + cupW + 6; x += 10) {
        ctx.fillRect(x, targetY - 1, 6, 3);
      }
      if (ctx.fillText && state.immersionLevel === 0) {
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = P.GOLD_DARK;
        ctx.fillText('TARGET', cupX + cupW + 26, targetY + 4);
      }
    }

    drawParticles(ctx, state.particles);
    drawFloaters(ctx, state.floaters);

    if (ctx.fillText) {
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = P.ESPRESSO;
      ctx.fillText(`VERSA! ${Math.round(clamp(state.level, 0, 1) * 100)}%`, 20, CANVAS_H - 26);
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

function computeVersaScore(state) {
  if (state.level <= 0.05) return 0;
  const err = Math.abs(state.level - state.targetLevel);
  if (err <= state.targetTol) {
    return Math.round(100 - (err / state.targetTol) * 12);
  }
  const extra = err - state.targetTol;
  return Math.round(clamp(85 - extra * 170, 15, 85));
}

function finalizeVersa(state) {
  state.score = computeVersaScore(state);
  const label = state.score >= 85 ? 'PERFETTO!' : state.score >= 55 ? 'BENE!' : 'PECCATO!';
  const color = state.score >= 85 ? P.GOLD_BRIGHT : state.score >= 55 ? P.CREAM : P.TOMATO_LIGHT;
  spawnFloater(state.floaters, 240, 124, label, color);
  spawnParticles(state.particles, 240, 154, 12, color, 80);
  state.done = true;
}
