// Illustrated Art Asset Manifest & Headless-Safe Image Loader (Route 1 Watercolor/Gouache)
// 100% safe in Node.js (returns null when Image is undefined so procedural fallbacks work seamlessly).

const AVAILABLE_CHARACTERS = Object.freeze({
  nonna: './assets/art/characters/nonna.jpg',
  chef: './assets/art/characters/chef.jpg',
  signore: './assets/art/characters/signore.jpg',
  studente: './assets/art/characters/studente.jpg',
  turista: './assets/art/characters/turista.jpg',
});

const AVAILABLE_DISHES = Object.freeze({
  bruschetta: './assets/art/dishes/bruschetta.jpg',
});

export const ART_MANIFEST = Object.freeze({
  bg_kitchen: './assets/art/bg-kitchen.jpg',
  bg_mercato: './assets/art/bg-mercato.jpg',
  bg_ristorante: './assets/art/bg-ristorante.jpg',
  bg_diario: './assets/art/bg-diario.jpg',
  characters: AVAILABLE_CHARACTERS,
  dishes: AVAILABLE_DISHES,
  dishPath: (dishId) => AVAILABLE_DISHES[dishId] || `./assets/art/dishes/${dishId}.jpg`,
  producePath: (itemId) => `./assets/art/produce/${itemId}.png`,
  characterPath: (archetype) => AVAILABLE_CHARACTERS[archetype] || `./assets/art/characters/${archetype}.jpg`,
});

export function drawCoverImage(ctx, img, targetW, targetH) {
  if (!ctx || !img || !img.naturalWidth || !img.naturalHeight) return false;
  const srcRatio = img.naturalWidth / img.naturalHeight;
  const dstRatio = targetW / targetH;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (srcRatio > dstRatio) {
    sw = img.naturalHeight * dstRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / dstRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
  return true;
}

export function createAssetLoader() {
  const cache = new Map();
  const failed = new Set();

  function requestImage(key, src) {
    if (typeof Image === 'undefined' || !src) return null;
    if (failed.has(key)) return null;
    let img = cache.get(key);
    if (!img) {
      img = new Image();
      img.decoding = 'async';
      img.onerror = () => {
        failed.add(key);
      };
      img.src = src;
      cache.set(key, img);
    }
    if (img.complete && img.naturalWidth > 0) {
      return img;
    }
    return null;
  }

  function preloadCore() {
    if (typeof Image === 'undefined') return;
    requestImage('bg_kitchen', ART_MANIFEST.bg_kitchen);
    requestImage('bg_mercato', ART_MANIFEST.bg_mercato);
    requestImage('bg_ristorante', ART_MANIFEST.bg_ristorante);
    requestImage('bg_diario', ART_MANIFEST.bg_diario);
    for (const [arch, src] of Object.entries(AVAILABLE_CHARACTERS)) {
      requestImage(`char:${arch}`, src);
    }
    for (const [dishId, src] of Object.entries(AVAILABLE_DISHES)) {
      requestImage(`dish:${dishId}`, src);
    }
  }

  function getImage(key) {
    const src = ART_MANIFEST[key];
    if (typeof src !== 'string') return null;
    return requestImage(key, src);
  }

  function getDishImage(dishId) {
    if (!dishId || !AVAILABLE_DISHES[dishId]) return null;
    return requestImage(`dish:${dishId}`, AVAILABLE_DISHES[dishId]);
  }

  function getProduceImage(itemId) {
    if (!itemId) return null;
    return requestImage(`produce:${itemId}`, ART_MANIFEST.producePath(itemId));
  }

  function getCharacterImage(archetype) {
    if (!archetype || !AVAILABLE_CHARACTERS[archetype]) return null;
    return requestImage(`char:${archetype}`, AVAILABLE_CHARACTERS[archetype]);
  }

  return {
    preloadCore,
    getImage,
    getDishImage,
    getProduceImage,
    getCharacterImage,
    drawCoverImage,
  };
}

export const artAssets = createAssetLoader();
