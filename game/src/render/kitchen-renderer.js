// Good Pizza, Great Pizza / Cooking Fever 2D Cartoon Kitchen Renderer
// Bold #2f1a10 outlines, cel-shaded warm lighting, animated cartoon customers,
// regional Italian sky/awning themes, Majolica backsplash, and integrated VFX.

import {
  KITCHEN_CANVAS,
  STATION_IDS,
  VERB_IDS,
  VERB_TO_STATION,
  PALETTE,
  LANGUAGES,
} from '../engine/contract.js';
import { getRegion } from '../data/italy-tour.js';
import { drawCartoonCharacter, drawCartoonDish } from './cartoon-art.js';
import { createVfxEngine } from './vfx-engine.js';
import { artAssets, drawCoverImage } from './asset-loader.js';

const W = KITCHEN_CANVAS.WIDTH;
const H = KITCHEN_CANVAS.HEIGHT;
const OUTLINE = '#2f1a10';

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

function drawRoundedRect(ctx, x, y, w, h, r, fill, stroke, lineWidth = 2.5) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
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
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth || !current) {
      current = test;
    } else {
      lines.push(current);
      if (lines.length >= maxLines) {
        // Append ellipsis to the last pushed line if words remain
        let last = lines[lines.length - 1];
        while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
          last = last.slice(0, -1).trimEnd();
        }
        lines[lines.length - 1] = `${last}…`;
        return lines;
      }
      current = word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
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

function drawStationArt(ctx, stationId, cx, cy, timeMs) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft contact shadow
  ctx.fillStyle = 'rgba(47, 26, 16, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 32, 42, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  if (stationId === STATION_IDS.BOARD) {
    // Glossy wooden cutting board + tomato + knife
    drawRoundedRect(ctx, -40, -10, 80, 40, 10, '#d99a5b', OUTLINE, 2.8);
    drawRoundedRect(ctx, -34, -4, 68, 28, 6, '#e8b374', null);
    // Tomato
    ctx.beginPath();
    ctx.arc(-14, 10, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#e03e2d';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.ellipse(-18, 5, 4, 2, -0.5, 0, Math.PI * 2);
    ctx.fill();
    // Chef knife
    ctx.save();
    ctx.rotate(-0.35);
    drawRoundedRect(ctx, -4, -22, 34, 12, 3, '#e8eef2', OUTLINE, 2.4);
    drawRoundedRect(ctx, 26, -20, 16, 8, 3, '#6b3e1f', OUTLINE, 2.2);
    ctx.restore();
  } else if (stationId === STATION_IDS.POT) {
    // Gleaming copper pot + wooden spoon + live steam
    drawRoundedRect(ctx, -32, -8, 64, 38, 12, '#d46a34', OUTLINE, 2.8);
    ctx.fillStyle = '#f0945b';
    ctx.fillRect(-20, -2, 10, 26);
    // Pot rim & simmering sauce
    ctx.beginPath();
    ctx.ellipse(0, -8, 32, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#d63e2a';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    // Wooden spoon
    ctx.save();
    ctx.rotate(0.28 + Math.sin(timeMs / 400) * 0.08);
    drawRoundedRect(ctx, 4, -36, 8, 30, 4, '#c48552', OUTLINE, 2.2);
    ctx.restore();
    // Rising cartoon steam wisps
    for (let i = 0; i < 2; i += 1) {
      const sy = -22 - ((timeMs / 30 + i * 18) % 24);
      const sx = -10 + i * 20 + Math.sin(timeMs / 260 + i) * 4;
      ctx.fillStyle = 'rgba(255, 252, 245, 0.7)';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stationId === STATION_IDS.SKILLET) {
    // Cast-iron skillet + golden frittata
    drawRoundedRect(ctx, 22, 6, 26, 9, 4, '#3d3f44', OUTLINE, 2.4);
    ctx.beginPath();
    ctx.ellipse(-4, 10, 34, 18, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#4c4f56';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-4, 9, 25, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f5c242';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  } else if (stationId === STATION_IDS.MOKA) {
    // Classic octagonal Italian Moka pot
    ctx.beginPath();
    ctx.moveTo(-18, 30);
    ctx.lineTo(-12, 2);
    ctx.lineTo(12, 2);
    ctx.lineTo(18, 30);
    ctx.closePath();
    ctx.fillStyle = '#dce2e8';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-16, -24);
    ctx.lineTo(16, -24);
    ctx.lineTo(12, 2);
    ctx.lineTo(-12, 2);
    ctx.closePath();
    ctx.fillStyle = '#eef2f5';
    ctx.fill();
    ctx.stroke();
    // Black handle + knob
    ctx.beginPath();
    ctx.arc(16, -10, 10, -Math.PI / 2, Math.PI / 2);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(0, -29, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (stationId === STATION_IDS.FINISH) {
    // Parmigiano / cocoa shaker + basil sprig
    drawRoundedRect(ctx, -14, -22, 28, 42, 8, '#fff7e6', OUTLINE, 2.6);
    drawRoundedRect(ctx, -14, -26, 28, 10, 4, '#cfd6dc', OUTLINE, 2.4);
    // Sparkles
    ctx.fillStyle = '#f5c242';
    ctx.beginPath();
    ctx.arc(-24, 14, 4, 0, Math.PI * 2);
    ctx.arc(24, 10, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d9b44';
    ctx.beginPath();
    ctx.ellipse(22, 22, 10, 5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  ctx.restore();
}

export function createKitchenRenderer(canvas, opts = {}) {
  const ctx = canvas ? canvas.getContext('2d') : null;
  const vfx = opts.vfx || createVfxEngine();
  let lastTimeMs = 0;
  artAssets.preloadCore();

  function drawWatercolorMedallion(img, cx, cy, radius, outerColor = PALETTE.GOLD, innerColor = PALETTE.TERRACOTTA) {
    if (!img || !img.naturalWidth || !img.naturalHeight) return false;
    ctx.save();
    // Soft drop shadow
    ctx.fillStyle = 'rgba(47, 26, 16, 0.25)';
    ctx.beginPath();
    ctx.arc(cx, cy + 3, radius + 2, 0, Math.PI * 2);
    ctx.fill();

    // Circular clip & cover-fit image
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    const minSide = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - minSide) / 2;
    const sy = (img.naturalHeight - minSide) / 2;
    ctx.drawImage(img, sx, sy, minSide, minSide, cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();

    // Inner terracotta rim + outer gold rim
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = innerColor;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, radius + 2.5, 0, Math.PI * 2);
    ctx.strokeStyle = outerColor;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
    return true;
  }

  function drawDishVisual(dishId, cx, cy, radius) {
    const dishImg = artAssets.getDishImage(dishId);
    if (dishImg && drawWatercolorMedallion(dishImg, cx, cy, radius, '#fffaf0', OUTLINE)) {
      return;
    }
    drawCartoonDish(ctx, dishId, cx, cy, radius);
  }

  function drawCityNameplate(state) {
    const region = (state && state.currentRegionId) ? getRegion(state.currentRegionId) : null;
    if (!region) return;
    const icon = region.stampIcon || '🇮🇹';
    const cityIt = (region.city && region.city.it ? region.city.it : region.id).toUpperCase();
    const regIt = (region.regionIt || '').toUpperCase();
    const plateText = regIt ? `${icon} ${cityIt} · ${regIt}` : `${icon} ${cityIt}`;
    const plateW = 260;
    const plateH = 28;
    const plateX = Math.round((W - plateW) / 2);
    const plateY = 8;
    drawRoundedRect(ctx, plateX, plateY, plateW, plateH, 10, 'rgba(47, 26, 16, 0.86)', PALETTE.GOLD, 2.2);
    ctx.fillStyle = PALETTE.CREAM;
    ctx.font = 'bold 12px Georgia, "Palatino Linotype", serif';
    ctx.textAlign = 'center';
    ctx.fillText(plateText, W / 2, plateY + 18);
  }

  function drawSkyAndAwning(state, timeMs) {
    const region = (state && state.currentRegionId) ? getRegion(state.currentRegionId) : null;
    const theme = (region && region.theme) || {};
    const skyTop = theme.skyTop || '#7ab8e6';
    const skyBot = theme.skyBot || '#f7d694';
    const awningA = theme.awningA || PALETTE.TERRACOTTA;
    const awningB = theme.awningB || PALETTE.CREAM;

    // Sunny Italian piazza sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 248);
    skyGrad.addColorStop(0, skyTop);
    skyGrad.addColorStop(1, skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, 248);

    // Drifting cartoon clouds
    ctx.fillStyle = 'rgba(255, 253, 248, 0.78)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((timeMs * 0.012 + i * 330) % (W + 140)) - 70;
      const cy = 62 + i * 22;
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 6, 24, 0, Math.PI * 2);
      ctx.arc(cx + 40, cy, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant rolling Tuscan hills & warm rooftops
    ctx.fillStyle = '#c8a86b';
    ctx.beginPath();
    ctx.moveTo(0, 248);
    ctx.quadraticCurveTo(240, 156, 480, 198);
    ctx.quadraticCurveTo(720, 152, W, 204);
    ctx.lineTo(W, 248);
    ctx.closePath();
    ctx.fill();

    // Golden diagonal sunbeams
    ctx.save();
    ctx.fillStyle = 'rgba(255, 248, 214, 0.14)';
    ctx.beginPath();
    ctx.moveTo(120, 38);
    ctx.lineTo(260, 38);
    ctx.lineTo(150, 248);
    ctx.lineTo(20, 248);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(640, 38);
    ctx.lineTo(790, 38);
    ctx.lineTo(680, 248);
    ctx.lineTo(540, 248);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Scalloped striped market awning with bold cartoon outline
    const stripeW = 48;
    const scallopY = 34;
    for (let x = 0, i = 0; x < W; x += stripeW, i += 1) {
      ctx.fillStyle = i % 2 === 0 ? awningA : awningB;
      ctx.beginPath();
      ctx.rect(x, 0, stripeW, scallopY);
      ctx.arc(x + stripeW / 2, scallopY, stripeW / 2, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + stripeW / 2, scallopY, stripeW / 2, 0, Math.PI);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.WOOD_DARK;
    ctx.fillRect(0, 0, W, 6);

    // Warm wooden city nameplate on the awning beam
    if (region) {
      const icon = region.stampIcon || '🇮🇹';
      const cityIt = (region.city && region.city.it ? region.city.it : region.id).toUpperCase();
      const regIt = (region.regionIt || '').toUpperCase();
      const plateText = regIt ? `${icon} ${cityIt} · ${regIt}` : `${icon} ${cityIt}`;
      const plateW = 250;
      const plateH = 26;
      const plateX = Math.round((W - plateW) / 2);
      const plateY = 7;
      drawRoundedRect(ctx, plateX, plateY, plateW, plateH, 8, PALETTE.WOOD_DARK, PALETTE.GOLD, 2.5);
      ctx.fillStyle = PALETTE.CREAM;
      ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(plateText, W / 2, plateY + 17);
    }

    // Warm glowing overhead piazza string lights draped under the awning
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 42);
    for (let sx = 0; sx < W; sx += 160) {
      ctx.quadraticCurveTo(sx + 80, 58, sx + 160, 42);
    }
    ctx.stroke();
    const glowPulse = 0.78 + 0.22 * Math.sin(timeMs / 480);
    for (let bx = 40; bx < W; bx += 80) {
      const sag = Math.sin(((bx % 160) / 160) * Math.PI) * 12;
      const by = 46 + sag;
      ctx.fillStyle = `rgba(255, 224, 120, ${(0.28 * glowPulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx, by, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBacksplashAndRibbon(state, timeMs) {
    // Serving window wooden sill
    ctx.fillStyle = PALETTE.WOOD_DARK;
    ctx.fillRect(0, 242, W, 12);
    ctx.fillStyle = '#c48552';
    ctx.fillRect(0, 244, W, 6);

    // Potted terracotta basil herbs on left & right windowsill corners
    for (const px of [18, W - 18]) {
      ctx.save();
      ctx.translate(px, 238);
      // Leaves
      ctx.fillStyle = '#5d9b44';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-6, -14, 7, 4, -0.5, 0, Math.PI * 2);
      ctx.ellipse(6, -14, 7, 4, 0.5, 0, Math.PI * 2);
      ctx.ellipse(0, -19, 6, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Terracotta pot
      ctx.fillStyle = PALETTE.TERRACOTTA;
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.lineTo(10, -10);
      ctx.lineTo(7, 4);
      ctx.lineTo(-7, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Majolica ceramic tile backsplash (y: 254..356)
    const tile = 26;
    for (let y = 254, ry = 0; y < 356; y += tile, ry += 1) {
      for (let x = 0, rx = 0; x < W; x += tile, rx += 1) {
        ctx.fillStyle = (rx + ry) % 2 === 0 ? '#fbf3e2' : '#f0e1c4';
        ctx.fillRect(x, y, tile, tile);
        if ((rx + ry) % 4 === 0) {
          ctx.fillStyle = 'rgba(93, 122, 58, 0.22)';
          ctx.beginPath();
          ctx.arc(x + tile / 2, y + tile / 2, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.fillStyle = PALETTE.OLIVE;
    ctx.fillRect(0, 254, W, 4);
    ctx.fillStyle = PALETTE.TERRACOTTA;
    ctx.fillRect(0, 352, W, 4);

    // Selected order recipe step ribbon
    const selected = getSelectedOrder(state);
    if (selected && Array.isArray(selected.steps) && selected.steps.length > 0) {
      const boxW = 556;
      const boxX = Math.round((W - boxW) / 2);
      const boxY = 268;
      const boxH = 72;
      drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 14, 'rgba(255, 250, 240, 0.96)', OUTLINE, 3);

      // Cel-shaded cartoon dish icon
      drawDishVisual(selected.dishId, boxX + 38, boxY + 36, 23);

      ctx.fillStyle = OUTLINE;
      ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      const title = selected.dishName || selected.dishId.toUpperCase();
      ctx.fillText(title, boxX + 74, boxY + 24);

      const completed = Number.isFinite(selected.completedSteps) ? selected.completedSteps : 0;
      const stepStartX = boxX + 74;
      const stepW = 108;
      selected.steps.forEach((verbId, i) => {
        const sx = stepStartX + i * (stepW + 8);
        const sy = boxY + 34;
        const isDone = i < completed;
        const isNext = i === completed && !selected.readyToServe;
        const pulse = isNext ? 0.5 + 0.5 * Math.sin(timeMs / 220) : 0;
        const bg = isDone
          ? PALETTE.OLIVE
          : isNext
            ? `rgba(245, 194, 66, ${0.8 + pulse * 0.2})`
            : PALETTE.TILE_DARK;
        const fg = isDone ? PALETTE.CREAM : OUTLINE;
        drawRoundedRect(ctx, sx, sy, stepW, 27, 8, bg, OUTLINE, 2.2);
        ctx.fillStyle = fg;
        ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        const mark = isDone ? '✓ ' : `${i + 1}. `;
        ctx.fillText(`${mark}${verbId.toUpperCase()}`, sx + stepW / 2, sy + 18);
      });
    } else {
      drawRoundedRect(ctx, 270, 282, 420, 44, 12, 'rgba(255, 250, 240, 0.92)', OUTLINE, 2.5);
      ctx.fillStyle = OUTLINE;
      ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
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
        drawRoundedRect(ctx, slot.x + 60, slot.y + 132, 160, 44, 10, 'rgba(255, 250, 240, 0.48)', 'rgba(47, 26, 16, 0.25)', 2);
        ctx.fillStyle = 'rgba(47, 26, 16, 0.45)';
        ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('...', slot.x + 140, slot.y + 158);
        continue;
      }

      const isSelected = state.selectedOrderId === order.id;
      const isHovered = hoveredId === order.id;
      const ratio = Math.max(0, Math.min(1, Number.isFinite(order.patienceRatio) ? order.patienceRatio : 1));
      const mood = order.readyToServe
        ? 'delighted'
        : ratio < 0.28
          ? 'impatient'
          : isSelected
            ? 'happy'
            : 'neutral';

      // Animated watercolor portrait medallion (with cartoon fallback)
      const charImg = artAssets.getCharacterImage(order.archetype || 'nonna');
      if (charImg) {
        const bob = mood === 'delighted'
          ? -Math.abs(Math.sin((timeMs + i * 310) / 170)) * 7
          : Math.sin((timeMs + i * 310) / 420) * 2.5;
        const borderCol = isSelected ? PALETTE.GOLD : '#f5d796';
        drawWatercolorMedallion(charImg, slot.x + 48, slot.y + 132 + bob, 38, borderCol, PALETTE.TERRACOTTA);
        if (mood === 'delighted' || mood === 'impatient') {
          ctx.font = '16px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(mood === 'delighted' ? '✨' : '💦', slot.x + 80, slot.y + 102 + bob);
        }
      } else {
        drawCartoonCharacter(ctx, order.archetype || 'nonna', slot.x + 50, slot.y + 156, 1.05, {
          timeMs: timeMs + i * 310,
          mood,
          talking: isSelected,
        });
      }

      // Cel-shaded speech bubble
      const bx = slot.x + 98;
      const by = slot.y + 6;
      const bw = slot.w - 102;
      const bh = 136;
      const borderColor = isSelected ? PALETTE.GOLD : isHovered ? PALETTE.TERRACOTTA : OUTLINE;
      const borderW = isSelected || isHovered ? 3.8 : 2.6;
      drawRoundedRect(ctx, bx, by, bw, bh, 14, '#fffdf7', borderColor, borderW);

      // Customer name tag + 🔊 badge
      ctx.fillStyle = PALETTE.TERRACOTTA_DARK;
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(order.customerName || (order.archetype || 'Cliente').toUpperCase(), bx + 10, by + 18);

      drawRoundedRect(ctx, bx + bw - 28, by + 6, 22, 18, 6, isSelected ? PALETTE.GOLD : PALETTE.TILE_LIGHT, OUTLINE, 1.6);
      ctx.fillStyle = OUTLINE;
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔊', bx + bw - 17, by + 19);

      // Italian order line (clean word-boundary wrapping across 2-3 short lines)
      ctx.fillStyle = OUTLINE;
      ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      const lines = wrapText(ctx, order.italianLine || '', bw - 20, 3);
      lines.forEach((line, li) => {
        ctx.fillText(line, bx + 10, by + 35 + li * 14);
      });

      // Inline EN/粵語 beginner gloss on Day 1-2 or when Scusi? clarified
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

      // Glossy patience bar
      const barX = bx + 10;
      const barY = by + bh - 18;
      const barW = bw - 20;
      const barH = 10;
      drawRoundedRect(ctx, barX, barY, barW, barH, 5, PALETTE.TILE_DARK, OUTLINE, 1.8);
      const barColor = ratio > 0.5 ? '#5d9b44' : ratio > 0.25 ? '#f5c242' : '#e03e2d';
      if (ratio > 0) {
        drawRoundedRect(ctx, barX + 1.5, barY + 1.5, Math.max(5, (barW - 3) * ratio), barH - 3, 4, barColor, null);
      }

      // Ready-to-serve badge
      if (order.readyToServe) {
        drawRoundedRect(ctx, slot.x + 10, slot.y + 62, 82, 24, 8, PALETTE.GOLD, OUTLINE, 2.2);
        ctx.fillStyle = OUTLINE;
        ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PRONTO!', slot.x + 51, slot.y + 78);
      }
    }
  }

  function drawWorkbench(state, timeMs, hoveredId, hasPaintedBg = false) {
    if (!hasPaintedBg) {
      // Warm butcher-block wooden counter with weathered woodgrain & nail accents
      ctx.fillStyle = '#b87642';
      ctx.fillRect(0, 356, W, H - 356);
      ctx.fillStyle = '#d4945e';
      ctx.fillRect(0, 356, W, 10);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(0, 366, W, 3);
      ctx.fillStyle = PALETTE.WOOD_DARK;
      ctx.fillRect(0, 578, W, 22);
      for (let y = 418; y < 578; y += 52) {
        ctx.fillStyle = 'rgba(47, 26, 16, 0.16)';
        ctx.fillRect(0, y, W, 2.5);
        // Subtle wood plank nail dots
        ctx.fillStyle = 'rgba(47, 26, 16, 0.35)';
        for (const nx of [16, 184, 346, 508, 670, 834, 944]) {
          ctx.beginPath();
          ctx.arc(nx, y + 10, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const selected = getSelectedOrder(state);
    const nextVerb = getNextVerbForOrder(selected);
    const nextStationId = nextVerb ? VERB_TO_STATION[nextVerb] : null;
    const pulse = 0.5 + 0.5 * Math.sin(timeMs / 240);
    const lang = (state && state.language) || LANGUAGES.EN;

    // 5 Interactive Cooking Stations (sleek warm translucent parchment tokens over painted workbench)
    for (const st of WORKBENCH_STATIONS) {
      const isHovered = hoveredId === st.id;
      const isTarget = nextStationId === st.id && selected && !selected.readyToServe;
      const lift = isHovered ? -5 : 0;

      const cardFill = isTarget
        ? `rgba(255, 248, 224, ${0.82 + pulse * 0.14})`
        : isHovered
          ? 'rgba(255, 250, 240, 0.80)'
          : hasPaintedBg
            ? 'rgba(255, 248, 234, 0.56)'
            : 'rgba(255, 250, 240, 0.72)';
      const borderColor = isTarget ? PALETTE.GOLD : isHovered ? PALETTE.TERRACOTTA : OUTLINE;
      const borderW = isTarget || isHovered ? 3.5 : 2.2;

      drawRoundedRect(ctx, st.x, st.y + lift, st.w, st.h, 18, cardFill, borderColor, borderW);
      drawStationArt(ctx, st.id, st.x + st.w / 2, st.y + 66 + lift, timeMs);

      ctx.fillStyle = OUTLINE;
      ctx.font = 'bold 15px Georgia, "Palatino Linotype", serif';
      ctx.textAlign = 'center';
      ctx.fillText(st.labelIt, st.x + st.w / 2, st.y + 134 + lift);

      const subLabel = lang === LANGUAGES.YUE
        ? `${st.subYue} · ${st.pronunciation}`
        : lang === LANGUAGES.IT
          ? st.pronunciation
          : `${st.subEn} · ${st.pronunciation}`;
      ctx.fillStyle = PALETTE.TERRACOTTA_DARK;
      ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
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
      14,
      bellHover ? '#fffdf7' : 'rgba(255, 250, 240, 0.82)',
      bellHover ? PALETTE.GOLD : OUTLINE,
      bellHover ? 3.4 : 2.6,
    );
    // Brass bell dome
    const bcx = BELL_RECT.x + BELL_RECT.w / 2;
    const bcy = BELL_RECT.y + 34 + bellLift;
    ctx.fillStyle = '#f5c242';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(bcx, bcy + 6, 18, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff5cc';
    ctx.beginPath();
    ctx.arc(bcx - 5, bcy - 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(bcx - 20, bcy + 6, 40, 5);
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCUSI?', bcx, BELL_RECT.y + 64 + bellLift);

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
      14,
      hasPlated ? `rgba(245, 194, 66, ${0.78 + pulse * 0.22})` : 'rgba(255, 250, 240, 0.8)',
      hasPlated || trayHover ? PALETTE.TERRACOTTA : OUTLINE,
      hasPlated || trayHover ? 3.4 : 2.6,
    );
    const tcx = TRAY_RECT.x + TRAY_RECT.w / 2;
    const tcy = TRAY_RECT.y + 38 + trayLift;
    const platedId = hasPlated
      ? ((state && state.platedDish && state.platedDish.dishId) || (selected && selected.dishId))
      : null;
    if (platedId) {
      drawDishVisual(platedId, tcx, tcy, 22);
    } else {
      ctx.beginPath();
      ctx.arc(tcx, tcy, 20, 0, Math.PI * 2);
      ctx.fillStyle = '#fffdf7';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    ctx.fillStyle = OUTLINE;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(hasPlated ? 'SERVI!' : 'PIATTO', tcx, TRAY_RECT.y + 78 + trayLift);
  }

  function drawRecipeRibbonOnly(state, timeMs) {
    const selected = getSelectedOrder(state);
    if (selected && Array.isArray(selected.steps) && selected.steps.length > 0) {
      const boxW = 556;
      const boxX = Math.round((W - boxW) / 2);
      const boxY = 268;
      const boxH = 72;
      drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 16, 'rgba(255, 250, 240, 0.90)', OUTLINE, 2.5);

      drawDishVisual(selected.dishId, boxX + 38, boxY + 36, 23);

      ctx.fillStyle = OUTLINE;
      ctx.font = 'bold 14px Georgia, "Palatino Linotype", serif';
      ctx.textAlign = 'left';
      const title = selected.dishName || selected.dishId.toUpperCase();
      ctx.fillText(title, boxX + 74, boxY + 24);

      const completed = Number.isFinite(selected.completedSteps) ? selected.completedSteps : 0;
      const stepStartX = boxX + 74;
      const stepW = 108;
      selected.steps.forEach((verbId, i) => {
        const sx = stepStartX + i * (stepW + 8);
        const sy = boxY + 34;
        const isDone = i < completed;
        const isNext = i === completed && !selected.readyToServe;
        const pulse = isNext ? 0.5 + 0.5 * Math.sin(timeMs / 220) : 0;
        const bg = isDone
          ? PALETTE.OLIVE
          : isNext
            ? `rgba(245, 194, 66, ${0.84 + pulse * 0.16})`
            : PALETTE.TILE_DARK;
        const fg = isDone ? PALETTE.CREAM : OUTLINE;
        drawRoundedRect(ctx, sx, sy, stepW, 27, 8, bg, OUTLINE, 2);
        ctx.fillStyle = fg;
        ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        const mark = isDone ? '✓ ' : `${i + 1}. `;
        ctx.fillText(`${mark}${verbId.toUpperCase()}`, sx + stepW / 2, sy + 18);
      });
    }
  }

  function render(state, timeMs = 0, hoveredId = null) {
    if (!ctx) return;
    const dtMs = lastTimeMs > 0 ? Math.min(64, Math.max(0, timeMs - lastTimeMs)) : 16.67;
    lastTimeMs = timeMs;
    vfx.update(dtMs);
    const shake = vfx.getShakeOffset();

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.clearRect(0, 0, W, H);
    ctx.translate(shake.x, shake.y);

    const bgImg = artAssets.getImage('bg_kitchen');
    const hasPaintedBg = Boolean(bgImg && drawCoverImage(ctx, bgImg, W, H));
    if (hasPaintedBg) {
      // Subtle regional atmosphere tint so all 8 Italian cities feel distinct
      const region = (state && state.currentRegionId) ? getRegion(state.currentRegionId) : null;
      if (region && region.theme && region.theme.skyTop) {
        ctx.save();
        ctx.globalAlpha = 0.10;
        ctx.fillStyle = region.theme.skyTop;
        ctx.fillRect(0, 0, W, 250);
        ctx.restore();
      }
      drawCityNameplate(state);
      drawCustomers(state, timeMs, hoveredId);
      drawRecipeRibbonOnly(state, timeMs);
      drawWorkbench(state, timeMs, hoveredId, true);
    } else {
      drawSkyAndAwning(state, timeMs);
      drawCustomers(state, timeMs, hoveredId);
      drawBacksplashAndRibbon(state, timeMs);
      drawWorkbench(state, timeMs, hoveredId, false);
    }

    vfx.render(ctx);
    ctx.restore();
  }

  function hitTest(x, y, state) {
    const orders = (state && Array.isArray(state.orders)) ? state.orders : [];
    for (let i = 0; i < ORDER_SLOTS.length; i += 1) {
      const order = orders[i];
      if (!order) continue;
      if (pointInRect(x, y, ORDER_SLOTS[i])) {
        return { type: 'order', id: order.id };
      }
    }
    for (const st of WORKBENCH_STATIONS) {
      if (pointInRect(x, y, st)) {
        return { type: 'station', id: st.id, verbId: st.verbId };
      }
    }
    if (pointInRect(x, y, BELL_RECT)) {
      return { type: 'bell', id: STATION_IDS.BELL };
    }
    if (pointInRect(x, y, TRAY_RECT)) {
      return { type: 'tray', id: STATION_IDS.TRAY };
    }
    return null;
  }

  return {
    render,
    hitTest,
    vfx,
  };
}
