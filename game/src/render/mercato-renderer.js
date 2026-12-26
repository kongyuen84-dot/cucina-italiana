import { getRegion } from '../data/italy-tour.js';
import { drawCartoonCharacter } from './cartoon-art.js';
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

    // Sunlit sky & warm stucco wall
    const grad = ctx.createLinearGradient(0, 0, 0, MERCATO_H);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(0.36, theme.skyBot);
    grad.addColorStop(0.37, '#f5e6cc');
    grad.addColorStop(1, '#e0c496');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, MERCATO_W, MERCATO_H);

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

    // Wooden market sign
    roundRect(ctx, 188, 7, 264, 28, 8);
    ctx.fillStyle = '#6b3e1f';
    ctx.fill();
    ctx.strokeStyle = '#e6b13c';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#fff8eb';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🛒 AL MERCATO · ${(reg?.city?.it || regionId).toUpperCase()}`, 320, 26);

    // 2-tier cel-shaded wooden stall frame
    roundRect(ctx, 12, 70, 414, 176, 10);
    ctx.fillStyle = '#8b5329';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();

    const items = scenario?.stallItems || [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const r = getCrateRect(i);
      const count = basketCounts[item.id] || 0;
      const needed = targetCounts[item.id] || 0;
      const isPicked = needed > 0 ? count >= needed : pickedIds.includes(item.id);
      const isDragged = drag && drag.item?.id === item.id;

      // Cel-shaded crate
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fillStyle = isPicked ? '#e2f2d5' : '#c98a4b';
      ctx.fill();
      // Top glossy highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(r.x + 4, r.y + 3, r.w - 8, 12);
      ctx.strokeStyle = isPicked ? '#3b8c52' : INK;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Price tag
      roundRect(ctx, r.x + r.w - 32, r.y + 4, 28, 16, 4);
      ctx.fillStyle = '#fff3c4';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`€${itemPrices[item.id] ?? ((i % 2) + 1)}`, r.x + r.w - 18, r.y + 15);

      if (!isDragged) {
        ctx.font = '26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.icon || '🧺', r.x + 28, r.y + 36);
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

    // Animated 2D Cartoon Vendor behind counter
    const charMood =
      vendorMood === 'happy' ? 'delighted' : vendorMood === 'wrong' ? 'shake' : 'happy';
    drawCartoonCharacter(ctx, 'vendor', 535, 198, 0.95, {
      timeMs,
      mood: charMood,
      talking: Boolean(vendorBubble),
    });

    // Vendor wooden counter
    roundRect(ctx, 444, 214, 184, 58, 8);
    ctx.fillStyle = '#a86b3c';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Rounded cartoon speech bubble
    if (vendorBubble) {
      roundRect(ctx, 438, 68, 192, 66, 10);
      ctx.fillStyle = '#fffdf7';
      ctx.fill();
      ctx.strokeStyle = vendorMood === 'wrong' ? '#d63e2a' : INK;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = vendorMood === 'wrong' ? '#a62617' : INK;
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      const words = vendorBubble.split(' ');
      let line = '';
      let ly = 87;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (test.length > 24 && line) {
          ctx.fillText(line, 448, ly);
          line = w;
          ly += 15;
          if (ly > 126) break;
        } else {
          line = test;
        }
      }
      if (line && ly <= 126) ctx.fillText(line, 448, ly);
    }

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
    ctx.fillText('🧺 Cestino (Drop / Click items here)', BASKET_RECT.x + 12, BASKET_RECT.y + 17);

    const basketIcons = [];
    for (const it of items) {
      const c = basketCounts[it.id] || (pickedIds.includes(it.id) ? 1 : 0);
      for (let k = 0; k < c; k++) basketIcons.push(it.icon || '🧺');
    }
    basketIcons.slice(0, 7).forEach((ic, idx) => {
      ctx.font = '25px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ic, BASKET_RECT.x + 30 + idx * 40, BASKET_RECT.y + 53);
    });
    ctx.restore();

    // Floating dragged item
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

      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(drag.item.icon || '🧺', drag.x, drag.y + 9);
    }

    vfx.render(ctx);
    ctx.restore();
  }

  return { render, hitTestItem, isOverBasket, vfx };
}
