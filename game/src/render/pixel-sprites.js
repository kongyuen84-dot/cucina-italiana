// 16-bit offscreen-baked pixel-art sprite atlas for Mercato del Sole
// Safe in both browser (Canvas 2D) and headless Node.js (returns null canvases gracefully).

export const SPRITE_NAMES = Object.freeze({
  CUSTOMER_NONNA: 'customer_nonna',
  CUSTOMER_STUDENTE: 'customer_studente',
  CUSTOMER_TURISTA: 'customer_turista',
  CUSTOMER_SIGNORE: 'customer_signore',
  CUSTOMER_CHEF: 'customer_chef',
  DISH_BRUSCHETTA: 'dish_bruschetta',
  DISH_ESPRESSO: 'dish_espresso',
  DISH_PASTA: 'dish_pasta',
  DISH_FRITTATA: 'dish_frittata',
  DISH_TAGLIERE: 'dish_tagliere',
  DISH_TIRAMISU: 'dish_tiramisu',
  DISH_CAPPUCCINO: 'dish_cappuccino',
  DISH_SPREMUTA: 'dish_spremuta',
  DISH_AFFOGATO: 'dish_affogato',
  DISH_CAPRESE: 'dish_caprese',
  DISH_FOCACCIA: 'dish_focaccia',
  DISH_CARBONARA: 'dish_carbonara',
  DISH_RISOTTO: 'dish_risotto',
  DISH_PANNA_COTTA: 'dish_panna_cotta',
  DISH_CANNOLI: 'dish_cannoli',
  DISH_GELATO: 'dish_gelato',
  STATION_BOARD: 'station_board',
  STATION_POT: 'station_pot',
  STATION_SKILLET: 'station_skillet',
  STATION_MOKA: 'station_moka',
  STATION_FINISH: 'station_finish',
  PROP_BELL: 'prop_bell',
  PROP_TRAY: 'prop_tray',
  ICON_COIN: 'icon_coin',
  ICON_STAR: 'icon_star',
  ICON_HEART: 'icon_heart',
});

const SHARED_COLORS = {
  '.': null,
  'k': '#2e1c14', // espresso outline
  'w': '#fbf3e2', // cream white
  's': '#f5c9a6', // warm skin
  'd': '#d99e75', // skin shadow
  'r': '#d63e2a', // tomato red
  't': '#c85a32', // terracotta
  'o': '#e68a2e', // warm orange
  'y': '#e6b13c', // gold yellow
  'g': '#5d7a3a', // olive green
  'l': '#8ab354', // light basil green
  'b': '#3b6ea5', // mediterranean blue
  'c': '#6fa8dc', // sky blue
  'm': '#a86b3c', // warm wood / bread
  'n': '#6b3e1f', // dark wood / espresso
  'a': '#b8bec4', // silver / aluminum
  'i': '#7a828a', // iron / dark steel
  'h': '#e8ecef', // bright highlight
  'p': '#b56576', // berry / wine
  'v': '#d4c4b0', // silver hair / linen
};

// 16x16 pixel grids
const SPRITE_DEFS = {
  [SPRITE_NAMES.CUSTOMER_NONNA]: {
    grid: [
      '.....vvvvvv.....',
      '....vvvvvvvv....',
      '...vvssssssvv...',
      '...vssssssssv...',
      '...skwsssswks...',
      '...ssskssskss...',
      '...ssssssssss...',
      '....ssdrrdss....',
      '....ppksskkp....',
      '...pppppppppp...',
      '..ppwwppppwwpp..',
      '..pppppppppppp..',
      '..ppwppppppwpp..',
      '..pppppppppppp..',
      '...kkkkkkkkkk...',
      '................',
    ],
  },
  [SPRITE_NAMES.CUSTOMER_STUDENTE]: {
    grid: [
      '....nnnnnnnn....',
      '...nnnnnnnnnn...',
      '...nnssssssnn...',
      '...nssssssssn...',
      '...skksssskks...',
      '...ssskssskss...',
      '...ssssssssss...',
      '....ssskksss....',
      '....bbssssbb....',
      '...bbbbbbbbbb...',
      '..bbbwwbbwwbbb..',
      '..bbbbbbbbbbbb..',
      '..bbbyybbbyybb..',
      '..bbbbbbbbbbbb..',
      '...kkkkkkkkkk...',
      '................',
    ],
  },
  [SPRITE_NAMES.CUSTOMER_TURISTA]: {
    grid: [
      '....yyyyyyyy....',
      '..yyyyyyyyyyyy..',
      '...rrrrrrrrrr...',
      '...ssssssssss...',
      '...skksssskks...',
      '...sbbssssbbs...',
      '...ssssssssss...',
      '....ssskksss....',
      '....ggssssgg....',
      '...gggggggggg...',
      '..ggkkyyyykggg..',
      '..ggkkhhhhkkgg..',
      '..ggkkkkkkkkgg..',
      '..gggggggggggg..',
      '...kkkkkkkkkk...',
      '................',
    ],
  },
  [SPRITE_NAMES.CUSTOMER_SIGNORE]: {
    grid: [
      '....iiiiiiii....',
      '...iiiiiiiiii...',
      '..kkkkkkkkkkkk..',
      '...ssssssssss...',
      '...skksssskks...',
      '...ssssssssss...',
      '...ssnnnnnnss...',
      '....ssskksss....',
      '....nnwwwwnn....',
      '...nnnrrwwnnn...',
      '..nnnnrrwwnnnn..',
      '..nnnnrrwwnnnn..',
      '..nnnnnnnnnnnn..',
      '..nnnnnnnnnnnn..',
      '...kkkkkkkkkk...',
      '................',
    ],
  },
  [SPRITE_NAMES.CUSTOMER_CHEF]: {
    grid: [
      '....wwwwwwww....',
      '...wwwwwwwwww...',
      '...wwwwwwwwww...',
      '....wwwwwwww....',
      '...ssssssssss...',
      '...skksssskks...',
      '...ssssssssss...',
      '...sskkkkkkss...',
      '....rrwwwwrr....',
      '...wwwwwwwwww...',
      '..wwwkwwwwkwww..',
      '..wwwwwwwwwwww..',
      '..wwwkwwwwkwww..',
      '..wwwwwwwwwwww..',
      '...kkkkkkkkkk...',
      '................',
    ],
  },

  // 6 Italian Dishes (16x16)
  [SPRITE_NAMES.DISH_BRUSCHETTA]: {
    grid: [
      '................',
      '......ll........',
      '.....lggl.......',
      '....rrlrrr......',
      '...rrrrrrrr.....',
      '..mrrrrrrrrrm...',
      '.mmmmmmmmmmmmm..',
      '.mwwwwwwwwwwwm..',
      '.mmmmmmmmmmmmm..',
      '..nnnnnnnnnnn...',
      '...wwwwwwwww....',
      '..wwwwwwwwwww...',
      '...aaaaaaaaa....',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_ESPRESSO]: {
    grid: [
      '......h...h.....',
      '.....h...h......',
      '......h...h.....',
      '................',
      '...kkkkkkkkkk...',
      '..kwwnnnnnnwwk..',
      '..kwwwwwwwwwwkkk',
      '..kwwwwwwwwwwk.k',
      '..kwwwwwwwwwwkkk',
      '...kwwwwwwwwk...',
      '....kkkkkkkk....',
      '..wwwwwwwwwwww..',
      '...aaaaaaaaaa...',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_PASTA]: {
    grid: [
      '.......ll.......',
      '......lggl......',
      '.....rrrrrr.....',
      '....ryryryrr....',
      '...yyyyyyyyyy...',
      '..yyryyyyyyryy..',
      '.yyyyyyyyyyyyyy.',
      '.kwwwwwwwwwwwwk.',
      '..kwwwwwwwwwwk..',
      '...kwwwwwwwwk...',
      '....kkkkkkkk....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_FRITTATA]: {
    grid: [
      '................',
      '................',
      '....kkkkkkkk....',
      '..kkyyyyyyyykk..',
      '.kyyyggyyyyryyk.',
      '.kyyyyyyyryyyyk.',
      '.kyyryyyyggyyyk.',
      '.kyyyyyyyyyyyyk.',
      '..kkyyyyyyyykk..',
      '...kkooooookk...',
      '..wwwwwwwwwwww..',
      '...aaaaaaaaaa...',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_TAGLIERE]: {
    grid: [
      '................',
      '................',
      '..mmmmmmmmmmmm..',
      '.mmyyy..ppppm...',
      '.mmyyy..ppppm...',
      '.mmrrr..gggmm...',
      '.mmrrr..gggmm...',
      '.mmmmmmmmmmmmmm.',
      '.nnnnnnnnnnnnnn.',
      '..nnnnnnnnnnnn..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_TIRAMISU]: {
    grid: [
      '................',
      '................',
      '...nnnnnnnnnn...',
      '..nnnnnnnnnnnn..',
      '..wwwwwwwwwwww..',
      '..mmmmmmmmmmmm..',
      '..wwwwwwwwwwww..',
      '..nnnnnnnnnnnn..',
      '..wwwwwwwwwwww..',
      '...kkkkkkkkkk...',
      '..wwwwwwwwwwww..',
      '...aaaaaaaaaa...',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_CAPPUCCINO]: {
    grid: [
      '.....h....h.....',
      '....h....h......',
      '....wwwwwwww....',
      '...wwwnnnnwww...',
      '..kwwwwwwwwwwk..',
      '..kwwmmwwmmwwkkk',
      '..kwwwwwwwwwwk.k',
      '..kwwwwwwwwwwkkk',
      '...kwwwwwwwwk...',
      '....kkkkkkkk....',
      '..wwwwwwwwwwww..',
      '...aaaaaaaaaa...',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_SPREMUTA]: {
    grid: [
      '..........ll....',
      '.........lggl...',
      '....kkkkkkkk....',
      '....khhwwhhk....',
      '....kooooook....',
      '....kooyyook....',
      '....kooooook....',
      '....kooyyook....',
      '....kooooook....',
      '....kooooook....',
      '....khhhhhhk....',
      '.....kkkkkk.....',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_AFFOGATO]: {
    grid: [
      '................',
      '.....wwwwww.....',
      '....wwwwwwww....',
      '...kwwnwwnwwk...',
      '...kwwnnnnwwk...',
      '...knnnnnnnnk...',
      '....knnnnnnk....',
      '....khhhhhhk....',
      '.....kkkkkk.....',
      '.......kk.......',
      '....kkkkkkkk....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_CAPRESE]: {
    grid: [
      '................',
      '......ll........',
      '.....lggl.......',
      '...rrrwwrrr.....',
      '..rrrrwwrrrr....',
      '..rrwwrrwwrr....',
      '..rrwwrrwwrr....',
      '...wwrrrrww.....',
      '..wwwwwwwwwwww..',
      '..kwwwwwwwwwwk..',
      '...aaaaaaaaaa...',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_FOCACCIA]: {
    grid: [
      '................',
      '................',
      '...kkkkkkkkkk...',
      '..kyygyyygyyyk..',
      '.kyyygyyyyygyyk.',
      '.kyyyyyggyyyyyk.',
      '.kyygyyyyyygyyk.',
      '.kmmmmmmmmmmmmk.',
      '.knnnnnnnnnnnnk.',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_CARBONARA]: {
    grid: [
      '................',
      '.....yyyyyy.....',
      '...yyytttyyyy...',
      '..yykkyyyyykky..',
      '.yyyyyyyyyyyyyy.',
      '.yyttyyyyttyyyy.',
      '.kwwwwwwwwwwwwk.',
      '..kwwwwwwwwwwk..',
      '...kwwwwwwwwk...',
      '....kkkkkkkk....',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_RISOTTO]: {
    grid: [
      '................',
      '.......ll.......',
      '......lggl......',
      '....yyyyyyyy....',
      '...yyhyyyyhyy...',
      '..yyyyyhyyyyyy..',
      '.kwwwwwwwwwwwwk.',
      '..kwwwwwwwwwwk..',
      '...kwwwwwwwwk...',
      '....kkkkkkkk....',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_PANNA_COTTA]: {
    grid: [
      '................',
      '......pppp......',
      '.....prrrrp.....',
      '....prwwwwrp....',
      '....pwwwwwwp....',
      '...kwwwwwwwwk...',
      '...kwwwwwwwwk...',
      '...kwwwwwwwwk...',
      '..wwwwwwwwwwww..',
      '..kwwwwwwwwwwk..',
      '...aaaaaaaaaa...',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_CANNOLI]: {
    grid: [
      '................',
      '................',
      '................',
      '...kkkkkkkkkk...',
      '..kwmmmmmmmmwk..',
      '.kwwmmoommomwwk.',
      '.kwwmmmmmmmmwwk.',
      '..kwmmmmmmmmwk..',
      '...kkkkkkkkkk...',
      '..wwwwwwwwwwww..',
      '...aaaaaaaaaa...',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.DISH_GELATO]: {
    grid: [
      '......pppp......',
      '.....pppppp.....',
      '....pppwwppp....',
      '...lllwwwwlll...',
      '...lllwwwwlll...',
      '....kkkkkkkk....',
      '....kmmmmmkk....',
      '.....kmmmmk.....',
      '.....kmmmmk.....',
      '......kmmk......',
      '......kmmk......',
      '.......kk.......',
      '................',
      '................',
      '................',
      '................',
    ],
  },

  // 5 Kitchen Stations (16x16)
  [SPRITE_NAMES.STATION_BOARD]: {
    grid: [
      '................',
      '..........hhhh..',
      '.........hhhha..',
      '........hhhaa...',
      '..mmmmmmmmmmm...',
      '.mmmmmmmmmmmmm..',
      '.mmrrrmmmmmmrm..',
      '.mmrrrmmmmmmrm..',
      '.mmmmggmmmmmmm..',
      '.mmmmmmmmmmmmm..',
      '.mmmmmmmmmmmmmm.',
      '.nnnnnnnnnnnnnn.',
      '..nnnnnnnnnnnn..',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.STATION_POT]: {
    grid: [
      '.....h....h.....',
      '......h....h....',
      '.........mm.....',
      '........mm......',
      '..kttttttttttk..',
      '.kkttooooootkk..',
      'kk.kttttttttk.kk',
      'k..kttoooootk..k',
      'kk.kttttttttk.kk',
      '...kttoooootk...',
      '...kttttttttk...',
      '....kkkkkkkk....',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.STATION_SKILLET]: {
    grid: [
      '................',
      '................',
      '....kkkkkkkk....',
      '..kkiiiiiiiiik..',
      '.kiiyyyyyyyyiik.',
      '.kiiyyryyggyiik.',
      '.kiiyyyyyyyyiik.',
      '.kiiyggyyryyiik.',
      '..kkiiiiiiiiik..',
      '....kkkkkkkkkkk.',
      '............kkkk',
      '.............kkk',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.STATION_MOKA]: {
    grid: [
      '......kkkk......',
      '....khhhhhhk....',
      '...khaaahaahk...',
      '...khaaahaahkkk.',
      '....khaaahaak.kk',
      '....khaaahaak..k',
      '.....kkkkkkk...k',
      '....khaaahaak.kk',
      '...khaaahaahkkk.',
      '...khaaahaahk...',
      '..khaaahaahaak..',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.STATION_FINISH]: {
    grid: [
      '......kkkk......',
      '.....kaaaak.....',
      '.....kaaaak.....',
      '....kwwwwwwk....',
      '....kwyyyywk....',
      '....kwyyyywk....',
      '....kwwwwwwk....',
      '.....kkkkkk.....',
      '..y...y..y...y..',
      '....y......y....',
      '..lggl....lggl..',
      '...ll......ll...',
      '................',
      '................',
      '................',
      '................',
    ],
  },

  // Props & Icons
  [SPRITE_NAMES.PROP_BELL]: {
    grid: [
      '................',
      '......kkkk......',
      '......kyyk......',
      '.....kkkkkk.....',
      '....kyyyyyyk....',
      '...kyyhhhhyyk...',
      '..kyyhyyyyyyyk..',
      '..kyyyyyyyyyyk..',
      '..kyyyyyyyyyyk..',
      '.kkkkkkkkkkkkkk.',
      '.kiiiiiiiiiiiik.',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.PROP_TRAY]: {
    grid: [
      '................',
      '................',
      '................',
      '....kkkkkkkk....',
      '..kkwwwwwwwwkk..',
      '.kwwaaaaaaaawwk.',
      '.kwawwwwwwwwawk.',
      '.kwawwwwwwwwawk.',
      '.kwwaaaaaaaawwk.',
      '..kkwwwwwwwwkk..',
      '....kkkkkkkk....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.ICON_COIN]: {
    grid: [
      '.....kkkkkk.....',
      '...kkyyyyyykk...',
      '..kyyhhhhhyyyk..',
      '.kyyhhyyyyyyyyk.',
      '.kyyhyyyooyyyyk.',
      '.kyyhyyyooyyyyk.',
      '.kyyyyyyooyyyyk.',
      '.kyyyyyyyyyyyyk.',
      '..kyyyyyyyyyyk..',
      '...kkyyyyyykk...',
      '.....kkkkkk.....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.ICON_STAR]: {
    grid: [
      '.......kk.......',
      '......kyyk......',
      '......kyyk......',
      '.kkkkkyyyykkkkk.',
      '..kyyyhhhhyyyk..',
      '...kyyyyyyyyk...',
      '....kyyyyyyk....',
      '...kyyyyyyyyk...',
      '..kyyyk..kyyyk..',
      '..kyyk....kyyk..',
      '..kkk......kkk..',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  [SPRITE_NAMES.ICON_HEART]: {
    grid: [
      '................',
      '..kkkk....kkkk..',
      '.krrrrk..krrrrk.',
      'krhhrrrrkrrrrrrk',
      'krhrrrrrrrrrrrrk',
      'krrrrrrrrrrrrrrk',
      '.krrrrrrrrrrrrk.',
      '..krrrrrrrrrrk..',
      '...krrrrrrrrk...',
      '....krrrrrrk....',
      '.....krrrrk.....',
      '......krrk......',
      '.......kk.......',
      '................',
      '................',
      '................',
    ],
  },
};

function bakeGridToCanvas(grid, palette, pixelScale = 3) {
  if (typeof document === 'undefined') return null;
  const rows = grid.length;
  const cols = grid[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = cols * pixelScale;
  canvas.height = rows * pixelScale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < rows; y += 1) {
    const row = grid[y];
    for (let x = 0; x < cols; x += 1) {
      const ch = row[x];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * pixelScale, y * pixelScale, pixelScale, pixelScale);
    }
  }
  return canvas;
}

export function createSpriteAtlas(pixelScale = 3) {
  const sprites = Object.create(null);
  for (const [name, def] of Object.entries(SPRITE_DEFS)) {
    const palette = def.palette ? { ...SHARED_COLORS, ...def.palette } : SHARED_COLORS;
    sprites[name] = bakeGridToCanvas(def.grid, palette, pixelScale);
  }
  return {
    pixelScale,
    sprites,
    get(name) {
      return sprites[name] || null;
    },
  };
}

export function drawSprite(ctx, atlas, name, x, y, drawWidth, drawHeight) {
  if (!ctx || !atlas) return false;
  const img = atlas.get(name);
  if (!img) return false;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const w = drawWidth || img.width;
  const h = drawHeight || img.height;
  ctx.drawImage(img, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  ctx.restore();
  return true;
}
