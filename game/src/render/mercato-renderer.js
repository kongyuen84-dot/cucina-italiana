import { getRegion } from '../data/italy-tour.js';

export const MERCATO_W = 640;
export const MERCATO_H = 340;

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

export function createMercatoRenderer(canvas) {
  const ctx = canvas.getContext('2d');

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

  function drawVendor(x, y, mood) {
    // Counter
    ctx.fillStyle = '#8b5329';
    ctx.fillRect(x - 16, y + 62, 168, 56);
    ctx.fillStyle = '#b97843';
    ctx.fillRect(x - 18, y + 56, 172, 10);
    ctx.strokeStyle = '#4e2a12';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 16, y + 56, 168, 62);

    // Body / Apron
    ctx.fillStyle = '#3b6e4c';
    ctx.fillRect(x + 42, y + 26, 48, 32);
    ctx.fillStyle = '#fbf3e2';
    ctx.fillRect(x + 50, y + 28, 32, 30);

    // Head
    ctx.fillStyle = '#f2c29b';
    ctx.fillRect(x + 48, y, 36, 28);
    // Hat
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(x + 44, y - 6, 44, 8);
    ctx.fillRect(x + 50, y - 14, 32, 8);

    // Eyes
    ctx.fillStyle = '#2e1c14';
    ctx.fillRect(x + 56, y + 10, 4, 4);
    ctx.fillRect(x + 72, y + 10, 4, 4);

    // Mustache / Mouth
    ctx.fillStyle = '#4a2915';
    ctx.fillRect(x + 56, y + 18, 20, 4);
    if (mood === 'wrong') {
      ctx.fillStyle = '#c84b31';
      ctx.fillRect(x + 62, y + 22, 8, 4);
    } else if (mood === 'happy') {
      ctx.fillStyle = '#2e1c14';
      ctx.fillRect(x + 60, y + 22, 12, 3);
    }
  }

  function render({
    regionId = 'roma',
    lang = 'en',
    scenario,
    pickedIds = [],
    drag = null,
    vendorBubble = '',
    vendorMood = 'neutral',
  }) {
    const reg = getRegion(regionId);
    const theme = reg?.theme || {
      skyTop: '#7ab8e6',
      skyBot: '#f7d694',
      awningA: '#c84b31',
      awningB: '#fff5df',
    };

    // Sky & wall backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, MERCATO_H);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(0.35, theme.skyBot);
    grad.addColorStop(0.36, '#e8d5b5');
    grad.addColorStop(1, '#d4b88c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, MERCATO_W, MERCATO_H);

    // Striped regional awning
    const stripeW = 32;
    for (let x = 0; x < MERCATO_W; x += stripeW) {
      ctx.fillStyle = (x / stripeW) % 2 === 0 ? theme.awningA : theme.awningB;
      ctx.fillRect(x, 0, stripeW, 44);
      ctx.beginPath();
      ctx.arc(x + stripeW / 2, 44, stripeW / 2, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(0, 56, MERCATO_W, 6);

    // Wooden market sign
    ctx.fillStyle = '#6b3e1f';
    ctx.fillRect(190, 8, 260, 26);
    ctx.strokeStyle = '#e6b13c';
    ctx.lineWidth = 2;
    ctx.strokeRect(190, 8, 260, 26);
    ctx.fillStyle = '#fbf3e2';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`🛒 AL MERCATO · ${(reg?.city?.it || regionId).toUpperCase()}`, 320, 25);

    // 2-tier wooden stall shelves
    ctx.fillStyle = '#7c4824';
    ctx.fillRect(12, 70, 414, 176);
    ctx.strokeStyle = '#4e2a12';
    ctx.lineWidth = 3;
    ctx.strokeRect(12, 70, 414, 176);

    const items = scenario?.stallItems || [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const r = getCrateRect(i);
      const isPicked = pickedIds.includes(item.id);
      const isDragged = drag && drag.item?.id === item.id;

      ctx.fillStyle = isPicked ? '#dce8c8' : '#b87a44';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = isPicked ? '#5d7a3a' : '#5c3317';
      ctx.lineWidth = 2;
      ctx.strokeRect(r.x, r.y, r.w, r.h);

      // Price tag
      ctx.fillStyle = '#f9e3a1';
      ctx.fillRect(r.x + r.w - 30, r.y + 4, 26, 15);
      ctx.fillStyle = '#2e1c14';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`€${(i % 3) + 2}`, r.x + r.w - 17, r.y + 15);

      if (!isDragged) {
        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.icon || '🧺', r.x + 28, r.y + 34);
      }

      ctx.fillStyle = '#2e1c14';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(item.it.slice(0, 14), r.x + 8, r.y + 52);

      const sub = lang === 'yue' ? item.yue : item.en;
      ctx.fillStyle = '#4f3626';
      ctx.font = '10px "Courier New", monospace';
      ctx.fillText((sub || '').slice(0, 15), r.x + 8, r.y + 66);

      if (isPicked) {
        ctx.fillStyle = '#3b6e4c';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('✓', r.x + r.w - 6, r.y + 40);
      }
    }

    // Vendor on right
    drawVendor(466, 156, vendorMood);

    // Vendor speech bubble
    if (vendorBubble) {
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(442, 74, 186, 62);
      ctx.strokeStyle = vendorMood === 'wrong' ? '#d63e2a' : '#5c3317';
      ctx.lineWidth = 2;
      ctx.strokeRect(442, 74, 186, 62);
      ctx.fillStyle = vendorMood === 'wrong' ? '#a62617' : '#2e1c14';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.textAlign = 'left';
      const words = vendorBubble.split(' ');
      let line = '';
      let ly = 92;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (test.length > 22 && line) {
          ctx.fillText(line, 450, ly);
          line = w;
          ly += 15;
          if (ly > 128) break;
        } else {
          line = test;
        }
      }
      if (line && ly <= 128) ctx.fillText(line, 450, ly);
    }

    // Woven Shopping Basket (Cestino)
    const basketHover = drag && isOverBasket(drag.x, drag.y);
    ctx.fillStyle = basketHover ? '#f9e3a1' : '#c99352';
    ctx.fillRect(BASKET_RECT.x, BASKET_RECT.y, BASKET_RECT.w, BASKET_RECT.h);
    ctx.strokeStyle = basketHover ? '#c84b31' : '#5c3317';
    ctx.lineWidth = basketHover ? 4 : 3;
    ctx.strokeRect(BASKET_RECT.x, BASKET_RECT.y, BASKET_RECT.w, BASKET_RECT.h);

    // Wicker weave lines
    ctx.strokeStyle = 'rgba(92, 51, 23, 0.25)';
    ctx.lineWidth = 1;
    for (let wx = BASKET_RECT.x + 16; wx < BASKET_RECT.x + BASKET_RECT.w; wx += 18) {
      ctx.beginPath();
      ctx.moveTo(wx, BASKET_RECT.y);
      ctx.lineTo(wx, BASKET_RECT.y + BASKET_RECT.h);
      ctx.stroke();
    }

    ctx.fillStyle = '#4e2a12';
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('🧺 Cestino (Drop / Click items here)', BASKET_RECT.x + 10, BASKET_RECT.y + 16);

    // Collected items inside basket
    const pickedObjs = items.filter((it) => pickedIds.includes(it.id));
    pickedObjs.forEach((it, idx) => {
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(it.icon || '🧺', BASKET_RECT.x + 34 + idx * 46, BASKET_RECT.y + 52);
    });

    // Floating dragged item
    if (drag && drag.item) {
      ctx.fillStyle = 'rgba(46, 28, 20, 0.25)';
      ctx.beginPath();
      ctx.arc(drag.x + 4, drag.y + 6, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fffdf7';
      ctx.beginPath();
      ctx.arc(drag.x, drag.y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c84b31';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(drag.item.icon || '🧺', drag.x, drag.y + 8);
    }
  }

  return { render, hitTestItem, isOverBasket };
}
