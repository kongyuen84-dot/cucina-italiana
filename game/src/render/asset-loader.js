// Illustrated Art Asset Manifest & Headless-Safe Image Loader (Route 1 Watercolor/Gouache)
// 100% safe in Node.js (returns null when Image is undefined so procedural fallbacks work seamlessly).

export const ART_MANIFEST = Object.freeze({
  bg_kitchen: './assets/art/bg-kitchen.jpg',
  bg_mercato: './assets/art/bg-mercato.jpg',
  dishPath: (dishId) => `./assets/art/dishes/${dishId}.png`,
  producePath: (itemId) => `./assets/art/produce/${itemId}.png`,
  characterPath: (archetype) => `./assets/art/characters/${archetype}.png`,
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
  }

  function getImage(key) {
    const src = ART_MANIFEST[key];
    if (typeof src !== 'string') return null;
    return requestImage(key, src);
  }

  function getDishImage(dishId) {
    if (!dishId) return null;
    return requestImage(`dish:${dishId}`, ART_MANIFEST.dishPath(dishId));
  }

  function getProduceImage(itemId) {
    if (!itemId) return null;
    return requestImage(`produce:${itemId}`, ART_MANIFEST.producePath(itemId));
  }

  function getCharacterImage(archetype) {
    if (!archetype) return null;
    return requestImage(`char:${archetype}`, ART_MANIFEST.characterPath(archetype));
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
