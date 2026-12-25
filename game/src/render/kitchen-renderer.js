// 16-bit Cozy Italian Kitchen Renderer (Cooking Mama Workbench Perspective)
// Renders top serving window, customer order bubbles, patience bars, tiled backsplash,
// interactive workbench stations, Scusi? bell, and plating/serve tray.

import {
  KITCHEN_CANVAS,
  STATION_IDS,
  VERB_IDS,
  VERB_TO_STATION,
  PALETTE,
  LANGUAGES,
} from '../engine/contract.js';
import { createSpriteAtlas, drawSprite, SPRITE_NAMES } from './pixel-sprites.js';
import { getRegion } from '../data/italy-tour.js';

const W = KITCHEN_CANVAS.WIDTH;
const H = KITCHEN_CANVAS.HEIGHT;

const ORDER_SLOTS = [
  { index: 0, x: 36, y: 50, w: 280, h: 192 },
  { index: 1, x: 340, y: 50, w: 280, h: 192 },
  { index: 2, x: 644, y: 50, w: 280, h: 192 },
];

const WORKBENCH_STATIONS = [
  {
    id: STATION_IDS.BOARD,
    verbId: VERB_IDS.TAGLIA,
    labelIt: 'TAGLIA!',
    subEn: 'Slice',
    subYue: '切開',
    pronunciation: 'TA-glia',
    sprite: SPRITE_NAMES.STATION_BOARD,
    x: 28,
    y: 388,
    w: 152,
    h: 172,
  },
  {
    id: STATION_IDS.POT,
    verbId: VERB_IDS.MESCOLA,
    labelIt: 'MESCOLA!',
    subEn: 'Stir',
    subYue: '攪拌',
    pronunciation: 'ME-sco-la',
    sprite: SPRITE_NAMES.STATION_POT,
    x: 190,
    y: 388,
    w: 152,
    h: 172,
  },
  {
    id: STATION_IDS.SKILLET,
    verbId: VERB_IDS.GIRA,
    labelIt: 'GIRA!',
    subEn: 'Flip',
    subYue: '反面',
    pronunciation: 'GI-ra',
    sprite: SPRITE_NAMES.STATION_SKILLET,
    x: 352,
    y: 388,
    w: 152,
    h: 172,
  },
  {
    id: STATION_IDS.MOKA,
    verbId: VERB_IDS.VERSA,
    labelIt: 'VERSA!',
    subEn: 'Pour',
    subYue: '斟倒',
    pronunciation: 'VER-sa',
    sprite: SPRITE_NAMES.STATION_MOKA,
    x: 514,
    y: 388,
    w: 152,
    h: 172,
  },
  {
    id: STATION_IDS.FINISH,
    verbId: VERB_IDS.SPOLVERA,
    labelIt: 'SPOLVERA!',
    subEn: 'Sprinkle',
    subYue: '撒上',
    pronunciation: 'SPOL-ve-ra',
    sprite: SPRITE_NAMES.STATION_FINISH,
    x: 676,
    y: 388,
    w: 152,
    h: 172,
  },
];

const BELL_RECT = { id: STATION_IDS.BELL, x: 842, y: 388, w: 94, h: 74 };
const TRAY_RECT = { id: STATION_IDS.TRAY, x: 842, y: 472, w: 94, h: 88 };

function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function drawRoundedRect(ctx, x, y, w, h, r, fill, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function wrapText(ctx, text, maxWidth, maxLines = 3) {
  if (!text) return [];
  const words = String(text).split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function getSelectedOrder(state) {
  if (!state || !Array.isArray(state.orders)) return null;
  if (!state.selectedOrderId) return state.orders[0] || null;
  return state.orders.find((o) => o.id === state.selectedOrderId) || state.orders[0] || null;
}

function getNextVerbForOrder(order) {
  if (!order || !Array.isArray(order.steps)) return null;
  const idx = Number.isFinite(order.completedSteps) ? order.completedSteps : 0;
  return order.steps[idx] || null;
}

export function createKitchenRenderer(canvas) {
  const ctx = canvas ? canvas.getContext('2d') : null;
  const atlas = createSpriteAtlas(4);

  function drawSkyAndAwning(state, timeMs) {
    const region = (state && state.currentRegionId) ? getRegion(state.currentRegionId) : null;
    const theme = (region && region.theme) || {};
    const skyTop = theme.skyTop || '#8cc8e8';
    const skyBot = theme.skyBot || '#f0c987';
    const awningA = theme.awningA || PALETTE.TERRACOTTA;
    const awningB = theme.awningB || PALETTE.CREAM;

    // Sunny Italian piazza sky behind the serving window
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 248);
    skyGrad.addColorStop(0, skyTop);
    skyGrad.addColorStop(1, skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, 248);

    // Distant warm Tuscan hills & roofs
    ctx.fillStyle = '#c9a66b';
    ctx.fillRect(0, 185, W, 63);
    ctx.fillStyle = '#d98a5f';
    ctx.fillRect(60, 158, 90, 32);
    ctx.fillRect(420, 162, 110, 28);
    ctx.fillRect(760, 152, 120, 38);
    // Cypress silhouettes
    ctx.fillStyle = PALETTE.OLIVE;
    for (const cx of [185, 205, 580, 602, 910]) {
      ctx.fillRect(cx, 134, 12, 54);
      ctx.fillRect(cx + 3, 124, 6, 12);
    }

    // Striped market awning at top (themed per Italian city)
    const stripeW = 48;
    const scallopY = 34;
    for (let x = 0, i = 0; x < W; x += stripeW, i += 1) {
      ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
      ctx.fillRect(x, 0, stripeW, scallopY);
      ctx.beginPath();
      ctx.arc(x + stripeW / 2, scallopY, stripeW / 2, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.WOOD_DARK;
    ctx.fillRect(0, 0, W, 6);

    // Warm wooden city nameplate on the awning beam
    if (region) {
      const icon = region.stampIcon || '🇮🇹';
      const cityIt = (region.city && region.city.it ? region.city.it : region.id).toUpperCase();
      const regIt = (region.regionIt || '').toUpperCase();
      const plateText = regIt ? `${icon} ${cityIt} · ${regIt}` : `${icon} ${cityIt}`;
      const plateW = 240;
      const plateH = 24;
      const plateX = Math.round((W - plateW) / 2);
      const plateY = 8;
      drawRoundedRect(ctx, plateX, plateY, plateW, plateH, 6, PALETTE.WOOD_DARK, PALETTE.GOLD, 2);
      ctx.fillStyle = PALETTE.CREAM;
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(plateText, W / 2, plateY + 16);
    }

    // Subtle animated sunbeam
    const shimmer = 0.05 + 0.03 * Math.sin(timeMs / 900);
    ctx.fillStyle = `rgba(255, 248, 214, ${shimmer.toFixed(3)})`;
    ctx.fillRect(0, 38, W, 210);
  }

  function drawBacksplashAndRibbon(state, timeMs) {
    // Serving window wooden sill
    ctx.fillStyle = PALETTE.WOOD_DARK;
    ctx.fillRect(0, 242, W, 10);
    ctx.fillStyle = PALETTE.WARM_WOOD;
    ctx.fillRect(0, 244, W, 6);

    // Ceramic checkerboard backsplash (y: 252..356)
    const tile = 26;
    for (let y = 252, ry = 0; y < 356; y += tile, ry += 1) {
      for (let x = 0, rx = 0; x < W; x += tile, rx += 1) {
        ctx.fillStyle = (rx + ry) % 2 === 0 ? PALETTE.TILE_LIGHT : PALETTE.TILE_DARK;
        ctx.fillRect(x, y, tile, tile);
      }
    }

    // Decorative olive & terracotta trim line
    ctx.fillStyle = PALETTE.OLIVE;
    ctx.fillRect(0, 252, W, 4);
    ctx.fillStyle = PALETTE.TERRACOTTA;
    ctx.fillRect(0, 352, W, 4);

    // Selected order recipe step ribbon on the backsplash
    const selected = getSelectedOrder(state);
    if (selected && Array.isArray(selected.steps) && selected.steps.length > 0) {
      const boxW = 540;
      const boxX = Math.round((W - boxW) / 2);
      const boxY = 268;
      const boxH = 72;
      drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 10, 'rgba(251, 243, 226, 0.94)', PALETTE.WOOD_DARK, 3);

      // Dish icon on left of ribbon
      const dishSprite = `dish_${selected.dishId}`;
      drawSprite(ctx, atlas, dishSprite, boxX + 12, boxY + 12, 48, 48);

      ctx.fillStyle = PALETTE.ESPRESSO;
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'left';
      const title = selected.dishName || selected.dishId.toUpperCase();
      ctx.fillText(title, boxX + 70, boxY + 24);

      const completed = Number.isFinite(selected.completedSteps) ? selected.completedSteps : 0;
      const stepStartX = boxX + 70;
      const stepW = 104;
      selected.steps.forEach((verbId, i) => {
        const sx = stepStartX + i * (stepW + 8);
        const sy = boxY + 34;
        const isDone = i < completed;
        const isNext = i === completed && !selected.readyToServe;
        const pulse = isNext ? 0.5 + 0.5 * Math.sin(timeMs / 220) : 0;
        const bg = isDone
          ? PALETTE.OLIVE
          : isNext
            ? `rgba(230, 177, 60, ${0.75 + pulse * 0.25})`
            : PALETTE.TILE_DARK;
        const fg = isDone ? PALETTE.CREAM : PALETTE.ESPRESSO;
        drawRoundedRect(ctx, sx, sy, stepW, 26, 6, bg, PALETTE.ESPRESSO, 2);
        ctx.fillStyle = fg;
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        const mark = isDone ? '✓ ' : `${i + 1}. `;
        ctx.fillText(`${mark}${verbId.toUpperCase()}`, sx + stepW / 2, sy + 17);
      });
    } else {
      // Cozy kitchen motto when no order is selected
      drawRoundedRect(ctx, 270, 282, 420, 44, 10, 'rgba(251, 243, 226, 0.88)', PALETTE.WOOD_DARK, 2);
      ctx.fillStyle = PALETTE.ESPRESSO;
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('MERCATO DEL SOLE — BUON APPETITO!', W / 2, 309);
    }
  }

  function drawCustomers(state, timeMs, hoveredId) {
    const orders = (state && Array.isArray(state.orders)) ? state.orders : [];
    const lang = (state && state.language) || LANGUAGES.EN;

    for (let i = 0; i < ORDER_SLOTS.length; i += 1) {
      const slot = ORDER_SLOTS[i];
      const order = orders[i];
      if (!order) {
        // Empty window sill
        drawRoundedRect(ctx, slot.x + 60, slot.y + 130, 160, 48, 8, 'rgba(251, 243, 226, 0.45)', 'rgba(107, 62, 31, 0.35)', 2);
        ctx.fillStyle = 'rgba(46, 28, 20, 0.45)';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('...', slot.x + 140, slot.y + 158);
        continue;
      }

      const isSelected = state.selectedOrderId === order.id;
      const isHovered = hoveredId === order.id;
      const bob = Math.round(Math.sin(timeMs / 320 + i * 1.4) * 3);

      // Customer pixel portrait
      const archSprite = `customer_${order.archetype || 'nonna'}`;
      drawSprite(ctx, atlas, archSprite, slot.x + 8, slot.y + 92 + bob, 88, 88);

      // Speech bubble
      const bx = slot.x + 98;
      const by = slot.y + 6;
      const bw = slot.w - 102;
      const bh = 136;
      const borderColor = isSelected
        ? PALETTE.GOLD
        : isHovered
          ? PALETTE.TERRACOTTA
          : PALETTE.ESPRESSO;
      const borderW = isSelected || isHovered ? 4 : 2;
      drawRoundedRect(ctx, bx, by, bw, bh, 10, PALETTE.CREAM, borderColor, borderW);

      // Customer name tag + clickable audio badge
      ctx.fillStyle = PALETTE.TERRACOTTA_DARK;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(order.customerName || (order.archetype || 'Cliente').toUpperCase(), bx + 10, by + 18);

      // Small 🔊 badge in top-right of speech bubble
      drawRoundedRect(ctx, bx + bw - 28, by + 6, 22, 18, 5, isSelected ? PALETTE.GOLD : PALETTE.TILE_LIGHT, PALETTE.WOOD_DARK, 1.5);
      ctx.fillStyle = PALETTE.ESPRESSO;
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔊', bx + bw - 17, by + 19);

      // Italian order line
      ctx.fillStyle = PALETTE.ESPRESSO;
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'left';
      const lines = wrapText(ctx, order.italianLine || '', bw - 18, 2);
      lines.forEach((line, li) => {
        ctx.fillText(line, bx + 10, by + 37 + li * 16);
      });

      // Inline EN/粵語 beginner gloss on Day 1-2 or when Scusi? clarified on Day 3+
      const dayNum = Number.isFinite(state && state.day) ? state.day : 1;
      const showBeginnerGloss = dayNum <= 2 || Boolean(order.clarified);
      let glossText = '';
      if (showBeginnerGloss) {
        const bg = order.beginnerGloss;
        if (bg && typeof bg === 'object') {
          glossText = lang === LANGUAGES.YUE ? (bg.yue || bg.en) : lang === LANGUAGES.IT ? (order.clarifierIt || bg.en) : (bg.en || bg.yue);
        }
        if (!glossText) {
          glossText = (lang === LANGUAGES.YUE ? order.hintYue : lang === LANGUAGES.IT ? order.clarifierIt : order.hintEn) || order.clarifierIt || '';
        }
      }
      if (glossText) {
        ctx.fillStyle = PALETTE.OLIVE;
        ctx.font = 'bold 11px sans-serif';
        const hintLines = wrapText(ctx, glossText, bw - 18, 2);
        hintLines.forEach((hl, hi) => {
          ctx.fillText(hl, bx + 10, by + 78 + hi * 14);
        });
      }

      // Patience bar
      const ratio = Math.max(0, Math.min(1, Number.isFinite(order.patienceRatio) ? order.patienceRatio : 1));
      const barX = bx + 10;
      const barY = by + bh - 18;
      const barW = bw - 20;
      const barH = 10;
      drawRoundedRect(ctx, barX, barY, barW, barH, 4, PALETTE.TILE_DARK, PALETTE.ESPRESSO, 1.5);
      const barColor = ratio > 0.5 ? PALETTE.OLIVE : ratio > 0.25 ? PALETTE.GOLD : PALETTE.TOMATO;
      if (ratio > 0) {
        drawRoundedRect(ctx, barX + 1, barY + 1, Math.max(4, (barW - 2) * ratio), barH - 2, 3, barColor, null);
      }

      // Ready-to-serve badge if dish is plated for this order
      if (order.readyToServe) {
        drawRoundedRect(ctx, slot.x + 12, slot.y + 62, 80, 22, 6, PALETTE.GOLD, PALETTE.ESPRESSO, 2);
        ctx.fillStyle = PALETTE.ESPRESSO;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PRONTO!', slot.x + 52, slot.y + 77);
      }
    }
  }

  function drawWorkbench(state, timeMs, hoveredId) {
    // Wooden counter surface (y: 356..600)
    ctx.fillStyle = PALETTE.WARM_WOOD;
    ctx.fillRect(0, 356, W, H - 356);
    // Bevel highlight
    ctx.fillStyle = '#c48552';
    ctx.fillRect(0, 356, W, 10);
    // Wood plank lines
    ctx.fillStyle = PALETTE.WOOD_DARK;
    ctx.fillRect(0, 366, W, 3);
    ctx.fillRect(0, 578, W, 22);
    for (let y = 420; y < 578; y += 52) {
      ctx.fillStyle = 'rgba(107, 62, 31, 0.28)';
      ctx.fillRect(0, y, W, 2);
    }

    const selected = getSelectedOrder(state);
    const nextVerb = getNextVerbForOrder(selected);
    const nextStationId = nextVerb ? VERB_TO_STATION[nextVerb] : null;
    const pulse = 0.5 + 0.5 * Math.sin(timeMs / 240);

    // 5 Interactive Cooking Stations
    for (const st of WORKBENCH_STATIONS) {
      const isHovered = hoveredId === st.id;
      const isTarget = nextStationId === st.id && selected && !selected.readyToServe;
      const lift = isHovered ? -4 : 0;

      const cardFill = isTarget
        ? `rgba(251, 243, 226, ${0.88 + pulse * 0.12})`
        : isHovered
          ? 'rgba(251, 243, 226, 0.78)'
          : 'rgba(251, 243, 226, 0.55)';
      const borderColor = isTarget
        ? PALETTE.GOLD
        : isHovered
          ? PALETTE.TERRACOTTA
          : PALETTE.WOOD_DARK;
      const borderW = isTarget || isHovered ? 4 : 2;

      drawRoundedRect(ctx, st.x, st.y + lift, st.w, st.h, 12, cardFill, borderColor, borderW);

      // Station 16-bit sprite
      drawSprite(ctx, atlas, st.sprite, st.x + 28, st.y + 18 + lift, 96, 96);

      // Italian Verb Label
      ctx.fillStyle = PALETTE.ESPRESSO;
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(st.labelIt, st.x + st.w / 2, st.y + 134 + lift);

      // Beginner subtitle in active learner language (EN / 粵語 / IT pronunciation)
      const lang = (state && state.language) || LANGUAGES.EN;
      const subLabel = lang === LANGUAGES.YUE
        ? `${st.subYue} · ${st.pronunciation}`
        : lang === LANGUAGES.IT
          ? st.pronunciation
          : `${st.subEn} · ${st.pronunciation}`;
      ctx.fillStyle = PALETTE.TERRACOTTA_DARK;
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(subLabel, st.x + st.w / 2, st.y + 154 + lift);
    }

    // Scusi? Brass Bell
    const bellHover = hoveredId === BELL_RECT.id;
    const bellLift = bellHover ? -3 : 0;
    drawRoundedRect(
      ctx,
      BELL_RECT.x,
      BELL_RECT.y + bellLift,
      BELL_RECT.w,
      BELL_RECT.h,
      10,
      bellHover ? PALETTE.CREAM : 'rgba(251, 243, 226, 0.75)',
      bellHover ? PALETTE.GOLD : PALETTE.WOOD_DARK,
      bellHover ? 3 : 2,
    );
    drawSprite(ctx, atlas, SPRITE_NAMES.PROP_BELL, BELL_RECT.x + 23, BELL_RECT.y + 4 + bellLift, 48, 48);
    ctx.fillStyle = PALETTE.ESPRESSO;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SCUSI?', BELL_RECT.x + BELL_RECT.w / 2, BELL_RECT.y + 64 + bellLift);

    // Plating / Serve Tray
    const trayHover = hoveredId === TRAY_RECT.id;
    const hasPlated = Boolean(state && (state.platedDish || (selected && selected.readyToServe)));
    const trayLift = trayHover ? -3 : 0;
    drawRoundedRect(
      ctx,
      TRAY_RECT.x,
      TRAY_RECT.y + trayLift,
      TRAY_RECT.w,
      TRAY_RECT.h,
      10,
      hasPlated ? `rgba(230, 177, 60, ${0.7 + pulse * 0.3})` : 'rgba(251, 243, 226, 0.7)',
      hasPlated || trayHover ? PALETTE.TERRACOTTA : PALETTE.WOOD_DARK,
      hasPlated || trayHover ? 3 : 2,
    );
    drawSprite(ctx, atlas, SPRITE_NAMES.PROP_TRAY, TRAY_RECT.x + 19, TRAY_RECT.y + 12 + trayLift, 56, 56);
    if (hasPlated) {
      const platedId = (state && state.platedDish && state.platedDish.dishId) || (selected && selected.dishId);
      if (platedId) {
        drawSprite(ctx, atlas, `dish_${platedId}`, TRAY_RECT.x + 23, TRAY_RECT.y + 6 + trayLift, 48, 48);
      }
    }
    ctx.fillStyle = PALETTE.ESPRESSO;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(hasPlated ? 'SERVI!' : 'PIATTO', TRAY_RECT.x + TRAY_RECT.w / 2, TRAY_RECT.y + 78 + trayLift);
  }

  function render(state, timeMs = 0, hoveredId = null) {
    if (!ctx) return;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    drawSkyAndAwning(state, timeMs);
    drawCustomers(state, timeMs, hoveredId);
    drawBacksplashAndRibbon(state, timeMs);
    drawWorkbench(state, timeMs, hoveredId);
    ctx.restore();
  }

  function hitTest(x, y, state) {
    // 1. Check active customer order slots
    const orders = (state && Array.isArray(state.orders)) ? state.orders : [];
    for (let i = 0; i < ORDER_SLOTS.length; i += 1) {
      const order = orders[i];
      if (!order) continue;
      if (pointInRect(x, y, ORDER_SLOTS[i])) {
        return { type: 'order', id: order.id };
      }
    }

    // 2. Check 5 cooking workbench stations
    for (const st of WORKBENCH_STATIONS) {
      if (pointInRect(x, y, st)) {
        return { type: 'station', id: st.id, verbId: st.verbId };
      }
    }

    // 3. Check Scusi? bell
    if (pointInRect(x, y, BELL_RECT)) {
      return { type: 'bell', id: STATION_IDS.BELL };
    }

    // 4. Check Plating / Serve Tray
    if (pointInRect(x, y, TRAY_RECT)) {
      return { type: 'tray', id: STATION_IDS.TRAY };
    }

    return null;
  }

  return {
    render,
    hitTest,
    atlas,
  };
}
