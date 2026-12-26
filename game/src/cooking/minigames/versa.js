// Versa! (Pour!) — Hold to pour rich Moka espresso (or golden olive oil) to the golden target line.
// Supports mouse/touch hold-and-release AND keyboard (hold Space / Enter / ArrowDown).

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
    drawCartoonKitchenBg(ctx);
    drawCartoonTimerBar(ctx, state.timeLeft, state.timeLimit);

    const liquidColor = state.isOil ? '#e6a825' : '#3d1f12';
    const cremaColor = state.isOil ? '#ffe27a' : '#cf8a42';

    // Classic cel-shaded Italian Moka pot that tilts smoothly when pouring
    const potX = state.pouring ? 156 : 126;
    const potY = state.pouring ? 44 : 52;
    if (ctx.save) ctx.save();
    if (ctx.translate && ctx.rotate) {
      ctx.translate(potX + 30, potY + 32);
      ctx.rotate(state.pouring ? 0.34 : 0);
      ctx.translate(-(potX + 30), -(potY + 32));
    }
    // Moka handle
    drawCartoonRect(ctx, potX - 18, potY + 12, 20, 38, 8, '#3b2417', INK, 2.6);
    // Moka metallic octagonal body
    drawCartoonRect(ctx, potX, potY, 60, 64, 10, '#cfd8e2', INK, 3, '#ffffff');
    // Lid knob
    drawCartoonRect(ctx, potX + 20, potY - 12, 20, 12, 5, '#3b2417', INK, 2.5);
    // Spout
    drawCartoonRect(ctx, potX + 56, potY + 14, 24, 14, 6, '#cfd8e2', INK, 2.6, '#ffffff');
    if (ctx.restore) ctx.restore();

    // Glossy curved pouring stream
    const cupX = 186;
    const cupY = 140;
    const cupW = 108;
    const cupH = 112;
    const fillH = Math.round(clamp(state.level, 0, 1) * (cupH - 10));
    const liquidTop = cupY + cupH - 5 - fillH;

    if (state.pouring) {
      if (ctx.beginPath && ctx.moveTo && ctx.quadraticCurveTo) {
        ctx.beginPath();
        ctx.moveTo(222, 76);
        ctx.quadraticCurveTo(244, 100, 240, Math.max(145, liquidTop + 4));
        ctx.strokeStyle = liquidColor;
        ctx.lineWidth = 10;
        if (ctx.stroke) ctx.stroke();
        ctx.strokeStyle = cremaColor;
        ctx.lineWidth = 3;
        if (ctx.stroke) ctx.stroke();
      } else {
        ctx.fillStyle = liquidColor;
        ctx.fillRect(236, 76, 8, Math.max(8, liquidTop - 76));
      }
    }

    // Ceramic saucer & espresso cup
    drawCartoonRect(ctx, cupX - 22, cupY + cupH - 6, cupW + 44, 18, 9, '#fff9ed', INK, 2.8, '#ffffff');
    drawCartoonRect(ctx, cupX + cupW - 4, cupY + 26, 26, 46, 12, '#fff9ed', INK, 2.8);
    drawCartoonRect(ctx, cupX, cupY, cupW, cupH, 18, '#fff9ed', INK, 3, '#ffffff');

    // Liquid inside cup with rising surface ripples + golden crema foam layer
    if (fillH > 4) {
      drawCartoonRect(ctx, cupX + 5, liquidTop, cupW - 10, fillH, 10, liquidColor, null, 0);
      // Golden crema foam top
      const ripple = state.pouring ? Math.sin(state.streamPhase) * 2 : 0;
      drawCartoonRect(ctx, cupX + 5, liquidTop + ripple, cupW - 10, Math.min(12, fillH), 6, cremaColor, INK, 1.5, 'rgba(255,255,255,0.45)');
    }

    // Golden target line across cup (fades after 2.5s in pro Italian immersion mode)
    const targetY = cupY + cupH - 5 - Math.round(state.targetLevel * (cupH - 10));
    if (state.immersionLevel < 2 || state.timeLeft > state.timeLimit - 2.5) {
      for (let x = cupX - 10; x <= cupX + cupW + 6; x += 12) {
        drawCartoonRect(ctx, x, targetY - 2, 7, 4, 2, P.GOLD_BRIGHT, INK, 1);
      }
      if (ctx.fillText && state.immersionLevel === 0) {
        ctx.font = 'bold 12px "Trebuchet MS", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = P.GOLD_DARK;
        ctx.fillText('TARGET', cupX + cupW + 28, targetY + 4);
      }
    }

    drawCartoonParticles(ctx, state.particles);
    drawFloaters(ctx, state.floaters);
    drawCartoonBadge(ctx, `☕ VERSA! ${Math.round(clamp(state.level, 0, 1) * 100)}%`);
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
