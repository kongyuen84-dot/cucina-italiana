import { getRegion } from '../data/italy-tour.js';
import { artAssets, drawCoverImage } from './asset-loader.js';
import { drawCartoonCharacter, drawCartoonProduce } from './cartoon-art.js';
import { createVfxEngine } from './vfx-engine.js';

export const MERCATO_W = 640;
export const MERCATO_H = 340;

const INK = '#2f1a10';
const CRATE_W = 124;
const CRATE_H = 74;
const BASKET_RECT = { x: 118, y: 254, w: 296, h: 74 };

export function getCrateRect(index) {
  const col = index % 3;
  const row = Math.floor(index / 3);
  return {
    x: 20 + col * 134,
    y: 78 + row * 84,
    w: CRATE_W,
    h: CRATE_H,
  };
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function createMercatoRenderer(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  const vfx = opts.vfx || createVfxEngine();
  artAssets.preloadCore();

  function hitTestItem(x, y, items = []) {
    for (let i = 0; i < items.length; i++) {
      const r = getCrateRect(i);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return { item: items[i], index: i, rect: r };
      }
    }
    return null;
  }

  function isOverBasket(x, y) {
    return (
      x >= BASKET_RECT.x - 10 &&
      x <= BASKET_RECT.x + BASKET_RECT.w + 10 &&
      y >= BASKET_RECT.y - 10 &&
      y <= BASKET_RECT.y + BASKET_RECT.h + 10
    );
  }

  function drawPiazzaBackdrop(theme) {
    // Sunlit sky & warm stucco wall
    const grad = ctx.createLinearGradient(0, 0, 0, MERCATO_H);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(0.38, theme.skyBot);
    grad.addColorStop(0.39, '#f5e4c6');
    grad.addColorStop(1, '#dfc090');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, MERCATO_W, MERCATO_H);

    // Distant Tuscan cypress silhouettes on horizon
    ctx.fillStyle = 'rgba(72, 102, 58, 0.35)';
    for (const cx of [54, 86, 468, 594, 616]) {
      ctx.beginPath();
      ctx.ellipse(cx, 118, 7, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sunlit Italian piazza stone arches in background
    ctx.strokeStyle = 'rgba(138, 94, 58, 0.28)';
    ctx.lineWidth = 4;
    for (let ax = 48; ax < MERCATO_W; ax += 112) {
      ctx.beginPath();
      ctx.arc(ax, 128, 36, Math.PI, 0);
      ctx.stroke();
    }
  }

  function drawStringLights(timeMs) {
    // Gentle catenary wire under awning
    ctx.strokeStyle = '#4a2e1d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.quadraticCurveTo(160, 68, 320, 56);
    ctx.quadraticCurveTo(480, 68, 640, 56);
    ctx.stroke();

    const pulse = 0.85 + 0.15 * Math.sin((timeMs || 0) * 0.004);
    for (let lx = 36; lx < MERCATO_W; lx += 64) {
      const sag = Math.sin((lx / 320) * Math.PI) * 7;
      const ly = 58 + Math.abs(sag);
      ctx.fillStyle = `rgba(255, 224, 130, ${0.35 * pulse})`;
      ctx.beginPath();
      ctx.arc(lx, ly, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(lx, ly, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function render({
    regionId = 'roma',
    lang = 'en',
    scenario,
    pickedIds = [],
    basketCounts = {},
    targetCounts = {},
    itemPrices = {},
    drag = null,
    vendorBubble = '',
    vendorMood = 'neutral',
    timeMs = 0,
    basketBounce = 0,
  }) {
    ctx.imageSmoothingEnabled = true;
    vfx.update(16);
    const shake = vfx.getShakeOffset();

    ctx.save();
    ctx.translate(shake.x, shake.y);

    const reg = getRegion(regionId);
    const theme = reg?.theme || {
      skyTop: '#7ab8e6',
      skyBot: '#f7d694',
      awningA: '#c84b31',
      awningB: '#fff5df',
    };

    const bgImg = artAssets.getImage('bg_mercato');
    const hasBg = Boolean(bgImg);

    if (hasBg) {
      drawCoverImage(ctx, bgImg, MERCATO_W, MERCATO_H);
      // Subtle warm vignette so interactive cards read effortlessly
      ctx.fillStyle = 'rgba(47, 26, 16, 0.12)';
      ctx.fillRect(0, 0, MERCATO_W, MERCATO_H);
    } else {
      drawPiazzaBackdrop(theme);

      // Scalloped striped regional awning with bold cartoon outline
      const stripeW = 32;
      for (let x = 0; x < MERCATO_W; x += stripeW) {
        ctx.fillStyle = (x / stripeW) % 2 === 0 ? theme.awningA : theme.awningB;
        ctx.fillRect(x, 0, stripeW, 42);
        ctx.beginPath();
        ctx.arc(x + stripeW / 2, 42, stripeW / 2, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      drawStringLights(timeMs);
    }

    // Wooden market sign
    roundRect(ctx, 188, 7, 264, 28, 12);
    ctx.fillStyle = 'rgba(78, 42, 18, 0.9)';
    ctx.fill();
    ctx.strokeStyle = '#e6b13c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff8eb';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`AL MERCATO · ${(reg?.city?.it || regionId).toUpperCase()}`, 320, 26);

    if (!hasBg) {
      // Soft contact shadow under stall
      ctx.fillStyle = 'rgba(47, 26, 16, 0.2)';
      roundRect(ctx, 16, 76, 414, 176, 10);
      ctx.fill();

      // 2-tier weathered woodgrain stall frame
      roundRect(ctx, 12, 70, 414, 176, 10);
      ctx.fillStyle = '#8b5329';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    const items = scenario?.stallItems || [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const r = getCrateRect(i);
      const count = basketCounts[item.id] || 0;
      const needed = targetCounts[item.id] || 0;
      const isPicked = needed > 0 ? count >= needed : pickedIds.includes(item.id);
      const isDragged = drag && drag.item?.id === item.id;

      // Warm parchment produce card (translucent over watercolor bg)
      roundRect(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fillStyle = isPicked
        ? 'rgba(226, 242, 213, 0.94)'
        : hasBg
          ? 'rgba(255, 248, 235, 0.9)'
          : '#c98a4b';
      ctx.fill();
      ctx.strokeStyle = isPicked ? '#3b8c52' : 'rgba(92, 51, 23, 0.78)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Corner nails
      ctx.fillStyle = '#4e2a12';
      for (const [nx, ny] of [
        [r.x + 6, r.y + 6],
        [r.x + 6, r.y + r.h - 6],
        [r.x + r.w - 6, r.y + r.h - 6],
      ]) {
        ctx.beginPath();
        ctx.arc(nx, ny, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Hanging parchment price tag with twine
      ctx.strokeStyle = '#6b3e1f';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(r.x + r.w - 18, r.y);
      ctx.lineTo(r.x + r.w - 18, r.y + 5);
      ctx.stroke();
      roundRect(ctx, r.x + r.w - 32, r.y + 4, 28, 17, 4);
      ctx.fillStyle = '#fff4cc';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`€${itemPrices[item.id] ?? ((i % 2) + 1)}`, r.x + r.w - 18, r.y + 16);

      // Bespoke 2D Cartoon Produce Illustration (zero emojis!)
      if (!isDragged) {
        drawCartoonProduce(ctx, item.id, r.x + 32, r.y + 26, 0.95);
      }

      ctx.fillStyle = INK;
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(item.it.slice(0, 14), r.x + 8, r.y + 53);

      const sub = lang === 'yue' ? item.yue : item.en;
      ctx.fillStyle = '#5c4332';
      ctx.font = '10px "Trebuchet MS", sans-serif';
      ctx.fillText((sub || '').slice(0, 16), r.x + 8, r.y + 66);

      if (count > 0) {
        ctx.fillStyle = isPicked ? '#2b693c' : '#8f391b';
        ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(isPicked ? `✓×${count}` : `×${count}`, r.x + r.w - 6, r.y + 40);
      }
    }

    if (!hasBg) {
      // Zio Marco (Italian Uncle) procedural fallback behind right-side counter
      const charMood =
        vendorMood === 'happy' ? 'delighted' : vendorMood === 'wrong' ? 'shake' : 'happy';
      drawCartoonCharacter(ctx, 'vendor', 536, 198, 1.05, {
        timeMs,
        mood: charMood,
        talking: Boolean(vendorBubble),
      });

      // Vendor wooden counter with contact shadow
      ctx.fillStyle = 'rgba(47, 26, 16, 0.22)';
      roundRect(ctx, 448, 220, 184, 58, 8);
      ctx.fill();

      roundRect(ctx, 444, 214, 184, 58, 8);
      ctx.fillStyle = '#a86b3c';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Charming wooden nameplate: Zio Marco
    roundRect(ctx, 480, 226, 112, 24, 6);
    ctx.fillStyle = '#5c3317';
    ctx.fill();
    ctx.strokeStyle = '#e6b13c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff8eb';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Zio Marco', 536, 242);

    // Rounded cartoon speech bubble positioned to the left of Zio Marco's face with pointer tail
    if (vendorBubble) {
      const bx = 286;
      const by = 40;
      const bw = 186;
      const bh = 42;
      roundRect(ctx, bx, by, bw, bh, 10);
      ctx.fillStyle = 'rgba(255, 253, 247, 0.96)';
      ctx.fill();
      ctx.strokeStyle = vendorMood === 'wrong' ? '#d63e2a' : INK;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Pointer tail aimed right toward Zio Marco
      ctx.beginPath();
      ctx.moveTo(bx + bw, by + 16);
      ctx.lineTo(bx + bw + 12, by + 24);
      ctx.lineTo(bx + bw, by + 28);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.96)';
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = vendorMood === 'wrong' ? '#a62617' : INK;
      ctx.font = 'bold 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      const words = vendorBubble.split(' ');
      let line = '';
      let ly = by + 17;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (test.length > 25 && line) {
          ctx.fillText(line, bx + 10, ly);
          line = w;
          ly += 14;
          if (ly > by + bh - 6) break;
        } else {
          line = test;
        }
      }
      if (line && ly <= by + bh - 6) ctx.fillText(line, bx + 10, ly);
    }

    // Soft contact shadow under woven basket
    ctx.fillStyle = 'rgba(47, 26, 16, 0.22)';
    roundRect(ctx, BASKET_RECT.x + 4, BASKET_RECT.y + 6, BASKET_RECT.w, BASKET_RECT.h, 12);
    ctx.fill();

    // Woven Shopping Basket (Cestino) with squash-and-stretch bounce
    const basketHover = drag && isOverBasket(drag.x, drag.y);
    const bScaleX = 1 + basketBounce * 0.08;
    const bScaleY = 1 - basketBounce * 0.07;
    const bCx = BASKET_RECT.x + BASKET_RECT.w / 2;
    const bCy = BASKET_RECT.y + BASKET_RECT.h / 2;

    ctx.save();
    ctx.translate(bCx, bCy);
    ctx.scale(bScaleX, bScaleY);
    ctx.translate(-bCx, -bCy);

    roundRect(ctx, BASKET_RECT.x, BASKET_RECT.y, BASKET_RECT.w, BASKET_RECT.h, 12);
    ctx.fillStyle = basketHover ? '#fff3c4' : '#d49a56';
    ctx.fill();
    ctx.strokeStyle = basketHover ? '#c84b31' : INK;
    ctx.lineWidth = basketHover ? 3.5 : 3;
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Cestino (Drop / Click items here)', BASKET_RECT.x + 12, BASKET_RECT.y + 17);

    // Render collected items inside basket using bespoke cartoon produce art
    const basketItemIds = [];
    for (const it of items) {
      const c = basketCounts[it.id] || (pickedIds.includes(it.id) ? 1 : 0);
      for (let k = 0; k < c; k++) basketItemIds.push(it.id);
    }
    basketItemIds.slice(0, 7).forEach((id, idx) => {
      drawCartoonProduce(ctx, id, BASKET_RECT.x + 34 + idx * 40, BASKET_RECT.y + 48, 0.85);
    });
    ctx.restore();

    // Floating dragged item using bespoke cartoon produce art
    if (drag && drag.item) {
      ctx.fillStyle = 'rgba(47, 26, 16, 0.22)';
      ctx.beginPath();
      ctx.arc(drag.x + 4, drag.y + 7, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fffdf7';
      ctx.beginPath();
      ctx.arc(drag.x, drag.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c84b31';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      drawCartoonProduce(ctx, drag.item.id, drag.x, drag.y, 1.0);
    }

    vfx.render(ctx);
    ctx.restore();
  }

  return { render, hitTestItem, isOverBasket, vfx };
}
