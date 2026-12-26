// Good Pizza, Great Pizza / Cooking Fever 2D Cartoon Art Module
// Bold #2f1a10 outlines, cel-shaded warm fills, rosy cheeks, animated expressions,
// and glossy highlights for all 6 character archetypes and all 24 Italian dishes.
// 100% headless-safe, zero DOM/window dependencies.

const OUTLINE = '#2f1a10';

function drawStar(ctx, x, y, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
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
}

const ARCHETYPE_STYLES = {
  nonna: {
    skin: '#f9d5b5',
    skinShadow: '#e6b28a',
    shirt: '#9b6b9e',
    accent: '#fff5e4',
    hair: '#e5dfd5',
  },
  studente: {
    skin: '#f8cfa8',
    skinShadow: '#e2ae80',
    shirt: '#3b6ea5',
    accent: '#e6b13c',
    hair: '#5a3825',
  },
  turista: {
    skin: '#f6c8a0',
    skinShadow: '#df9f74',
    shirt: '#5d9b54',
    accent: '#f5c242',
    hair: '#8a5a36',
  },
  signore: {
    skin: '#f3c69f',
    skinShadow: '#d9a176',
    shirt: '#4a3a35',
    accent: '#d63e2a',
    hair: '#3a2c26',
  },
  chef: {
    skin: '#fad4b4',
    skinShadow: '#e5b089',
    shirt: '#fffaf0',
    accent: '#d63e2a',
    hair: '#4a2e1d',
  },
  vendor: {
    skin: '#f7caa4',
    skinShadow: '#dfa478',
    shirt: '#2f7d4a',
    accent: '#fff6e0',
    hair: '#4d3020',
  },
};

export function drawCartoonCharacter(ctx, archetype = 'nonna', x = 0, y = 0, scale = 1, anim = {}) {
  if (!ctx) return;
  const style = ARCHETYPE_STYLES[archetype] || ARCHETYPE_STYLES.nonna;
  const timeMs = Number.isFinite(anim.timeMs) ? anim.timeMs : 0;
  const mood = anim.mood || 'neutral';
  const talking = Boolean(anim.talking);

  // Subtle breathing + mood squash-and-stretch
  const breathe = Math.sin(timeMs / 420) * 2.2;
  let scaleX = scale;
  let scaleY = scale;
  let offsetX = 0;
  let offsetY = breathe;

  if (mood === 'delighted') {
    const bounce = Math.abs(Math.sin(timeMs / 170));
    scaleX = scale * (1 + (1 - bounce) * 0.08);
    scaleY = scale * (1 + bounce * 0.09);
    offsetY = -bounce * 9;
  } else if (mood === 'shake') {
    offsetX = Math.sin(timeMs / 45) * 5;
  } else if (mood === 'impatient') {
    offsetY = Math.sin(timeMs / 150) * 2.5;
  }

  // Periodic natural blink every ~3.4s
  const blinkPhase = (timeMs % 3400) / 3400;
  const isBlinking = blinkPhase > 0.94 && mood !== 'delighted';

  ctx.save();
  ctx.translate(x + offsetX, y + offsetY);
  ctx.scale(scaleX, scaleY);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- TORSO / SHOULDERS ---
  ctx.beginPath();
  ctx.moveTo(-32, 46);
  ctx.quadraticCurveTo(-34, 14, 0, 12);
  ctx.quadraticCurveTo(34, 14, 32, 46);
  ctx.closePath();
  ctx.fillStyle = style.shirt;
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Archetype torso details
  if (archetype === 'vendor') {
    // Striped market apron
    ctx.fillStyle = style.accent;
    ctx.fillRect(-16, 20, 8, 25);
    ctx.fillRect(8, 20, 8, 25);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.strokeRect(-20, 20, 40, 25);
  } else if (archetype === 'chef') {
    // Red neckerchief + buttons
    ctx.fillStyle = style.accent;
    ctx.beginPath();
    ctx.moveTo(-12, 14);
    ctx.lineTo(12, 14);
    ctx.lineTo(0, 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-8, 32, 2.5, 0, Math.PI * 2);
    ctx.arc(8, 32, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (archetype === 'signore') {
    // White collar + red tie
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.moveTo(-10, 14);
    ctx.lineTo(10, 14);
    ctx.lineTo(0, 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = style.accent;
    ctx.beginPath();
    ctx.moveTo(-3, 18);
    ctx.lineTo(3, 18);
    ctx.lineTo(4, 38);
    ctx.lineTo(0, 42);
    ctx.lineTo(-4, 38);
    ctx.closePath();
    ctx.fill();
  } else if (archetype === 'nonna') {
    // Cream lace shawl collar
    ctx.fillStyle = style.accent;
    ctx.beginPath();
    ctx.arc(0, 16, 18, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // --- NECK ---
  ctx.fillStyle = style.skinShadow;
  ctx.fillRect(-7, 6, 14, 10);

  // --- HEAD (Cel-shaded) ---
  ctx.beginPath();
  ctx.arc(0, -14, 26, 0, Math.PI * 2);
  ctx.fillStyle = style.skin;
  ctx.fill();
  // Soft cel shadow on bottom-right of face
  ctx.save();
  ctx.clip();
  ctx.fillStyle = style.skinShadow;
  ctx.beginPath();
  ctx.arc(6, -8, 25, 0, Math.PI * 2);
  ctx.globalAlpha = 0.25;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(0, -14, 26, 0, Math.PI * 2);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Rosy cartoon cheeks
  ctx.fillStyle = 'rgba(240, 110, 100, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-15, -8, 5.5, 3.5, 0, 0, Math.PI * 2);
  ctx.ellipse(15, -8, 5.5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- HAIR / HATS ---
  if (archetype === 'nonna') {
    // Silver bun on top + soft waves
    ctx.fillStyle = style.hair;
    ctx.beginPath();
    ctx.arc(0, -42, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -18, 27, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    ctx.stroke();
  } else if (archetype === 'chef') {
    // Tall pleated white chef toque
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.arc(-12, -45, 12, 0, Math.PI * 2);
    ctx.arc(0, -50, 14, 0, Math.PI * 2);
    ctx.arc(12, -45, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    drawRoundedRectPath(ctx, -20, -40, 40, 12, 4);
    ctx.fillStyle = '#fffdf7';
    ctx.fill();
    ctx.stroke();
  } else if (archetype === 'turista') {
    // Straw sunhat with red ribbon
    ctx.fillStyle = '#f5d278';
    ctx.beginPath();
    ctx.ellipse(0, -32, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -32, 18, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d63e2a';
    ctx.fillRect(-18, -36, 36, 5);
  } else if (archetype === 'signore') {
    // Dapper dark fedora
    ctx.fillStyle = '#4a3a35';
    ctx.beginPath();
    ctx.ellipse(0, -33, 30, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    drawRoundedRectPath(ctx, -18, -50, 36, 18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d63e2a';
    ctx.fillRect(-18, -38, 36, 4);
  } else if (archetype === 'vendor') {
    // Friendly Italian market flat cap
    ctx.fillStyle = '#2f7d4a';
    ctx.beginPath();
    ctx.ellipse(0, -34, 26, 11, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.fillStyle = '#1f5432';
    ctx.beginPath();
    ctx.ellipse(6, -33, 22, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Studente tousled hair
    ctx.fillStyle = style.hair;
    ctx.beginPath();
    ctx.arc(0, -20, 26, Math.PI * 1.02, Math.PI * 1.98);
    ctx.lineTo(14, -26);
    ctx.lineTo(0, -22);
    ctx.lineTo(-14, -27);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }

  // --- EYES ---
  const eyeY = -15;
  if (mood === 'delighted') {
    // Sparkling starry eyes!
    ctx.fillStyle = '#ffd43b';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    drawStar(ctx, -10, eyeY, 6, 2.8);
    ctx.fill();
    ctx.stroke();
    drawStar(ctx, 10, eyeY, 6, 2.8);
    ctx.fill();
    ctx.stroke();
  } else if (isBlinking) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-14, eyeY);
    ctx.lineTo(-6, eyeY);
    ctx.moveTo(6, eyeY);
    ctx.lineTo(14, eyeY);
    ctx.stroke();
  } else {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-10, eyeY, 3.6, 0, Math.PI * 2);
    ctx.arc(10, eyeY, 3.6, 0, Math.PI * 2);
    ctx.fill();
    // Glossy white eye highlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-11.2, eyeY - 1.2, 1.3, 0, Math.PI * 2);
    ctx.arc(8.8, eyeY - 1.2, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nonna round glasses
  if (archetype === 'nonna') {
    ctx.strokeStyle = '#c49b3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-10, eyeY, 7.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, eyeY, 7.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2.5, eyeY);
    ctx.lineTo(2.5, eyeY);
    ctx.stroke();
  }

  // Eyebrows (impatient furrow)
  if (mood === 'impatient') {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-16, eyeY - 8);
    ctx.lineTo(-5, eyeY - 5);
    ctx.moveTo(16, eyeY - 8);
    ctx.lineTo(5, eyeY - 5);
    ctx.stroke();
  }

  // Mustache for signore / chef / vendor
  if (archetype === 'signore' || archetype === 'chef' || archetype === 'vendor') {
    ctx.fillStyle = style.hair;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-6, -4, 7.5, 3.2, -0.15, 0, Math.PI * 2);
    ctx.ellipse(6, -4, 7.5, 3.2, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // --- MOUTH ---
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  if (talking && Math.sin(timeMs / 95) > 0) {
    ctx.fillStyle = '#c85a50';
    ctx.beginPath();
    ctx.ellipse(0, -1, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (mood === 'delighted' || mood === 'happy') {
    ctx.beginPath();
    ctx.arc(0, -4, 7.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (mood === 'impatient' || mood === 'shake') {
    ctx.beginPath();
    ctx.arc(0, 5, 6.5, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -5, 6, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }

  // Impatient animated blue sweat drop
  if (mood === 'impatient') {
    const dropY = -28 + ((timeMs / 25) % 12);
    ctx.beginPath();
    ctx.moveTo(22, dropY - 6);
    ctx.quadraticCurveTo(27, dropY + 1, 22, dropY + 5);
    ctx.quadraticCurveTo(17, dropY + 1, 22, dropY - 6);
    ctx.closePath();
    ctx.fillStyle = '#6ec6ff';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  ctx.restore();
}

export function drawCartoonDish(ctx, dishId, x = 0, y = 0, radius = 24) {
  if (!ctx) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const isDrink =
    dishId === 'espresso' ||
    dishId === 'cappuccino' ||
    dishId === 'spremuta' ||
    dishId === 'affogato' ||
    dishId === 'bicerin' ||
    dishId === 'spritz';

  if (isDrink) {
    // Saucer
    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.55, radius * 0.88, radius * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cup / Glass body
    const fillMap = {
      espresso: '#4a2511',
      cappuccino: '#d9a97c',
      spremuta: '#ff922b',
      affogato: '#f5e4c3',
      bicerin: '#5c3317',
      spritz: '#ff6b2b',
    };
    drawRoundedRectPath(ctx, -radius * 0.52, -radius * 0.45, radius * 1.04, radius * 0.96, radius * 0.25);
    ctx.fillStyle = dishId === 'spremuta' || dishId === 'spritz' ? fillMap[dishId] : '#fffaf0';
    ctx.fill();
    ctx.stroke();

    // Liquid top ellipse
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.32, radius * 0.42, radius * 0.16, 0, 0, Math.PI * 2);
    ctx.fillStyle = fillMap[dishId] || '#5c3317';
    ctx.fill();
    ctx.stroke();

    // Glossy highlight
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(-radius * 0.2, -radius * 0.1, radius * 0.1, radius * 0.24, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Glossy ceramic plate
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#fffaf0';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.strokeStyle = '#e5d3b3';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Main food body color by dish
    const foodColors = {
      bruschetta: '#d63e2a',
      caprese: '#e03e2d',
      tagliere: '#c48552',
      focaccia: '#e6b13c',
      frittata: '#f5c242',
      pasta: '#e85d35',
      carbonara: '#f2cb57',
      risotto: '#f0d78c',
      tiramisu: '#6b3e1f',
      panna_cotta: '#fff5e6',
      cannoli: '#c98542',
      gelato: '#ff8fab',
      ribollita: '#a84b28',
      bistecca: '#8c3b2b',
      cantucci: '#d49a5a',
      vitello_tonnato: '#e3c3a8',
      gianduiotto: '#6e3f24',
      arancini: '#e68a2e',
    };
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = foodColors[dishId] || '#e68a2e';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Fresh basil leaf or cream garnish accent
    ctx.beginPath();
    ctx.ellipse(radius * 0.16, -radius * 0.16, radius * 0.2, radius * 0.11, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = dishId === 'tiramisu' || dishId === 'panna_cotta' || dishId === 'gelato' ? '#fffdf7' : '#5d9b44';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Specular white highlight
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.ellipse(-radius * 0.22, -radius * 0.22, radius * 0.12, radius * 0.06, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
