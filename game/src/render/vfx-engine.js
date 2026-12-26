// 2D Cartoon VFX & Camera Micro-Shake Engine for Mercato del Sole
// 100% headless-safe, zero DOM/window dependencies.

const OUTLINE = '#2f1a10';
const TRICOLORE_GOLD = ['#2f9e44', '#ffffff', '#d63e2a', '#f5c242', '#ff922b'];

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function drawStar(ctx, x, y, outerR, innerR, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawHeart(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.35);
  ctx.bezierCurveTo(x - size, y - size * 0.35, x - size * 0.55, y - size, x, y - size * 0.3);
  ctx.bezierCurveTo(x + size * 0.55, y - size, x + size, y - size * 0.35, x, y + size * 0.35);
  ctx.closePath();
}

export function createVfxEngine() {
  const particles = [];
  let shakeIntensity = 0;
  let shakeDurationMs = 0;
  let shakeElapsedMs = 0;

  function emit(type, x, y, opts = {}) {
    const count = Number.isFinite(opts.count)
      ? opts.count
      : type === 'confetti'
        ? 22
        : type === 'sparks'
          ? 10
          : type === 'crumbs'
            ? 8
            : type === 'hearts'
              ? 5
              : type === 'coin'
                ? 4
                : type === 'steam'
                  ? 2
                  : 1;

    for (let i = 0; i < count; i += 1) {
      if (type === 'steam') {
        particles.push({
          type,
          x: x + randRange(-10, 10),
          y: y + randRange(-4, 4),
          vx: randRange(-8, 8),
          vy: randRange(-34, -18),
          size: randRange(6, 12),
          lifeMs: 0,
          maxLifeMs: randRange(900, 1400),
          color: opts.color || 'rgba(255, 252, 245, 0.72)',
          rot: randRange(0, Math.PI * 2),
          vrot: randRange(-1.2, 1.2),
        });
      } else if (type === 'crumbs') {
        particles.push({
          type,
          x: x + randRange(-12, 12),
          y: y + randRange(-8, 8),
          vx: randRange(-110, 110),
          vy: randRange(-140, -50),
          gravity: 380,
          size: randRange(3.5, 6.5),
          lifeMs: 0,
          maxLifeMs: randRange(450, 750),
          color: opts.color || (i % 2 === 0 ? '#f5d08a' : '#d68c45'),
          rot: randRange(0, Math.PI * 2),
          vrot: randRange(-8, 8),
        });
      } else if (type === 'sparks') {
        const angle = randRange(0, Math.PI * 2);
        const speed = randRange(50, 145);
        particles.push({
          type,
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 30,
          gravity: 160,
          size: randRange(5, 9),
          lifeMs: 0,
          maxLifeMs: randRange(350, 620),
          color: opts.color || (i % 2 === 0 ? '#ffe066' : '#ff922b'),
          rot: randRange(0, Math.PI * 2),
          vrot: randRange(-6, 6),
        });
      } else if (type === 'confetti') {
        const angle = randRange(-Math.PI * 0.88, -Math.PI * 0.12);
        const speed = randRange(95, 230);
        particles.push({
          type,
          x: x + randRange(-14, 14),
          y: y + randRange(-10, 10),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 260,
          size: randRange(5, 9),
          star: i % 4 === 0,
          lifeMs: 0,
          maxLifeMs: randRange(900, 1500),
          color: TRICOLORE_GOLD[i % TRICOLORE_GOLD.length],
          rot: randRange(0, Math.PI * 2),
          vrot: randRange(-9, 9),
        });
      } else if (type === 'sweat') {
        particles.push({
          type,
          x: x + randRange(-6, 6),
          y: y + randRange(-4, 4),
          vx: randRange(18, 45) * (opts.dir || 1),
          vy: randRange(-55, -25),
          gravity: 240,
          size: randRange(5, 7),
          lifeMs: 0,
          maxLifeMs: randRange(480, 720),
          color: '#6ec6ff',
          rot: 0,
          vrot: 0,
        });
      } else if (type === 'hearts') {
        particles.push({
          type,
          x: x + randRange(-18, 18),
          y: y + randRange(-8, 8),
          vx: randRange(-16, 16),
          vy: randRange(-65, -35),
          gravity: -10,
          size: randRange(7, 11),
          lifeMs: 0,
          maxLifeMs: randRange(750, 1150),
          color: i % 2 === 0 ? '#ff6b6b' : '#ffd43b',
          star: i % 2 === 1,
          rot: 0,
          vrot: 0,
        });
      } else if (type === 'coin') {
        particles.push({
          type,
          x: x + randRange(-8, 8),
          y,
          vx: randRange(-55, 55),
          vy: randRange(-170, -110),
          gravity: 340,
          size: 10,
          lifeMs: 0,
          maxLifeMs: randRange(650, 950),
          color: '#f5c242',
          rot: 0,
          vrot: 0,
        });
      } else if (type === 'ring') {
        particles.push({
          type,
          x,
          y,
          vx: 0,
          vy: 0,
          size: opts.startRadius || 14,
          maxRadius: opts.maxRadius || 66,
          lifeMs: 0,
          maxLifeMs: opts.durationMs || 520,
          color: opts.color || '#f5c242',
        });
      } else if (type === 'floatText') {
        particles.push({
          type,
          x,
          y,
          vx: 0,
          vy: -42,
          text: String(opts.text || 'Perfetto!'),
          size: opts.fontSize || 20,
          lifeMs: 0,
          maxLifeMs: opts.durationMs || 950,
          color: opts.color || '#ffe066',
        });
      }
    }
  }

  function triggerShake(intensity = 5, durationMs = 180) {
    shakeIntensity = Math.max(shakeIntensity, intensity);
    shakeDurationMs = Math.max(shakeDurationMs, durationMs);
    shakeElapsedMs = 0;
  }

  function update(dtMs = 16.67) {
    const dt = Math.max(0, Math.min(100, Number.isFinite(dtMs) ? dtMs : 16.67));
    const dtSec = dt / 1000;

    if (shakeDurationMs > 0) {
      shakeElapsedMs += dt;
      if (shakeElapsedMs >= shakeDurationMs) {
        shakeIntensity = 0;
        shakeDurationMs = 0;
        shakeElapsedMs = 0;
      }
    }

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.lifeMs += dt;
      if (p.lifeMs >= p.maxLifeMs) {
        particles.splice(i, 1);
        continue;
      }
      if (p.vx) p.x += p.vx * dtSec;
      if (p.vy) p.y += p.vy * dtSec;
      if (p.gravity) p.vy += p.gravity * dtSec;
      if (p.vrot) p.rot += p.vrot * dtSec;
    }
  }

  function getShakeOffset() {
    if (shakeDurationMs <= 0 || shakeIntensity <= 0) {
      return { x: 0, y: 0 };
    }
    const decay = Math.max(0, 1 - shakeElapsedMs / shakeDurationMs);
    const amp = shakeIntensity * decay;
    return {
      x: Math.round((Math.random() * 2 - 1) * amp),
      y: Math.round((Math.random() * 2 - 1) * amp),
    };
  }

  function render(ctx) {
    if (!ctx || particles.length === 0) return;
    ctx.save();
    for (const p of particles) {
      const t = Math.min(1, p.lifeMs / p.maxLifeMs);
      const alpha = p.type === 'steam' ? Math.sin(t * Math.PI) * 0.65 : 1 - t * t;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (p.type === 'steam') {
        const r = p.size * (0.7 + t * 1.1);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'crumbs') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.5;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.8);
        ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.8);
      } else if (p.type === 'sparks') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        drawStar(ctx, 0, 0, p.size, p.size * 0.42, 4);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (p.type === 'confetti') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.star) {
          drawStar(ctx, 0, 0, p.size, p.size * 0.45, 5);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 1.4;
          ctx.fillRect(-p.size * 0.55, -p.size * 0.35, p.size * 1.1, p.size * 0.7);
          ctx.strokeRect(-p.size * 0.55, -p.size * 0.35, p.size * 1.1, p.size * 0.7);
        }
      } else if (p.type === 'sweat') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - p.size);
        ctx.quadraticCurveTo(p.x + p.size * 0.8, p.y + p.size * 0.2, p.x, p.y + p.size * 0.8);
        ctx.quadraticCurveTo(p.x - p.size * 0.8, p.y + p.size * 0.2, p.x, p.y - p.size);
        ctx.closePath();
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else if (p.type === 'hearts') {
        if (p.star) {
          drawStar(ctx, p.x, p.y, p.size, p.size * 0.45, 5);
        } else {
          drawHeart(ctx, p.x, p.y, p.size);
        }
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else if (p.type === 'coin') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fff5cc';
        ctx.beginPath();
        ctx.arc(p.x - 3, p.y - 3, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'ring') {
        const r = p.size + (p.maxRadius - p.size) * t;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1.5, 4.5 * (1 - t));
        ctx.stroke();
      } else if (p.type === 'floatText') {
        const popScale = t < 0.2 ? 0.65 + (t / 0.2) * 0.45 : 1.05;
        ctx.translate(p.x, p.y);
        ctx.scale(popScale, popScale);
        ctx.font = `900 ${p.size}px "Trebuchet MS", "Segoe UI", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4.5;
        ctx.strokeText(p.text, 0, 0);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, 0, 0);
      }

      ctx.restore();
    }
    ctx.restore();
  }

  function clear() {
    particles.length = 0;
    shakeIntensity = 0;
    shakeDurationMs = 0;
    shakeElapsedMs = 0;
  }

  return {
    emit,
    triggerShake,
    update,
    render,
    getShakeOffset,
    clear,
  };
}
