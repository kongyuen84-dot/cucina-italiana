// Mescola! (Stir!) — Circular stirring in a warm copper pot of tomato sauce.
// Supports mouse/touch circular drag AND keyboard (Arrow keys / Space to stir smoothly).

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
    drawCartoonKitchenBg(ctx);
    drawCartoonTimerBar(ctx, state.timeLeft, state.timeLimit);

    // Glossy copper pot handles
    drawCartoonRect(ctx, POT_CX - POT_R - 30, POT_CY - 16, 26, 32, 10, '#c96d3b', INK, 3, '#f2a879');
    drawCartoonRect(ctx, POT_CX + POT_R + 4, POT_CY - 16, 26, 32, 10, '#c96d3b', INK, 3, '#f2a879');

    // Glossy copper pot & cel-shaded swirling tomato sauce
    if (ctx.beginPath && ctx.arc) {
      // Drop shadow
      ctx.beginPath();
      ctx.arc(POT_CX, POT_CY + 8, POT_R + 12, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(47,26,16,0.22)';
      if (ctx.fill) ctx.fill();

      // Copper rim
      ctx.beginPath();
      ctx.arc(POT_CX, POT_CY, POT_R + 9, 0, Math.PI * 2);
      ctx.fillStyle = '#d4743f';
      if (ctx.fill) ctx.fill();
      if (ctx.stroke) { ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.stroke(); }

      // Specular rim highlight arc
      ctx.beginPath();
      ctx.arc(POT_CX, POT_CY, POT_R + 4, -Math.PI * 0.85, -Math.PI * 0.25);
      ctx.strokeStyle = 'rgba(255,235,205,0.65)';
      ctx.lineWidth = 4;
      if (ctx.stroke) ctx.stroke();

      // Rich tomato sauce interior
      ctx.beginPath();
      ctx.arc(POT_CX, POT_CY, POT_R - 5, 0, Math.PI * 2);
      ctx.fillStyle = '#d93d26';
      if (ctx.fill) ctx.fill();
      if (ctx.stroke) { ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke(); }

      // Swirling sauce spirals
      ctx.beginPath();
      ctx.arc(POT_CX, POT_CY, POT_R - 26, state.spoonAngle, state.spoonAngle + Math.PI * 1.25);
      ctx.strokeStyle = '#f57356';
      ctx.lineWidth = 7;
      if (ctx.stroke) ctx.stroke();

      ctx.beginPath();
      ctx.arc(POT_CX, POT_CY, POT_R - 48, state.spoonAngle + 1.2, state.spoonAngle + Math.PI * 2.1);
      ctx.strokeStyle = '#ff9d7e';
      ctx.lineWidth = 4;
      if (ctx.stroke) ctx.stroke();
    } else {
      drawCartoonRect(ctx, POT_CX - POT_R, POT_CY - POT_R, POT_R * 2, POT_R * 2, 24, P.TOMATO, INK, 3);
    }

    // Orbiting bright green basil leaves & simmering bubbles
    for (const b of state.bubbles) {
      const bx = Math.round(POT_CX + Math.cos(b.angle + state.spoonAngle * 0.3) * b.r);
      const by = Math.round(POT_CY + Math.sin(b.angle + state.spoonAngle * 0.3) * b.r);
      const pulse = 1 + Math.sin(state.bubbleTimer * 5 + b.r) * 0.2;
      if (ctx.beginPath && ctx.arc) {
        ctx.beginPath();
        ctx.arc(bx, by, b.size * pulse, 0, Math.PI * 2);
        ctx.fillStyle = '#ff8b6b';
        if (ctx.fill) ctx.fill();
        if (ctx.stroke) { ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); }
      }
      // Basil leaf
      drawCartoonRect(ctx, bx + 6, by - 7, 13, 8, 4, '#5fa343', INK, 1.8, '#90d16d');
    }

    // Rising animated steam wisps
    for (let i = 0; i < 3; i++) {
      const phase = (state.bubbleTimer * 0.7 + i * 0.33) % 1;
      const stx = POT_CX - 36 + i * 36 + Math.sin(state.bubbleTimer * 3 + i) * 8;
      const sty = POT_CY - 20 - phase * 65;
      if (ctx.beginPath && ctx.arc) {
        ctx.beginPath();
        ctx.arc(stx, sty, 7 + phase * 6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 252, 245, ${(1 - phase) * 0.45})`;
        if (ctx.fill) ctx.fill();
      }
    }

    // Smooth cartoon wooden spoon following pointer
    const sx = Math.round(POT_CX + Math.cos(state.spoonAngle) * state.spoonDist);
    const sy = Math.round(POT_CY + Math.sin(state.spoonAngle) * state.spoonDist);
    if (ctx.beginPath && ctx.arc) {
      ctx.beginPath();
      ctx.arc(sx, sy, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#d49a5a';
      if (ctx.fill) ctx.fill();
      if (ctx.stroke) { ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke(); }
    }
    drawCartoonRect(ctx, sx + 2, sy - 58, 12, 54, 6, '#b8763e', INK, 2.5, '#e3a86b');

    // Stir progress bar on right
    const pct = clamp(state.totalRadians / state.targetRadians, 0, 1);
    const bx = 420;
    const by = 64;
    const bw = 26;
    const bh = 180;
    drawCartoonRect(ctx, bx, by, bw, bh, 10, '#3b2417', INK, 2.8);
    const fh = Math.round((bh - 8) * pct);
    if (fh > 4) {
      drawCartoonRect(ctx, bx + 4, by + bh - 4 - fh, bw - 8, fh, 6, pct >= 0.85 ? P.GOLD_BRIGHT : P.OLIVE_LIGHT, null, 0);
    }

    drawCartoonParticles(ctx, state.particles);
    drawFloaters(ctx, state.floaters);
    drawCartoonBadge(ctx, `🥄 MESCOLA! ${Math.round(pct * 100)}%`);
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
