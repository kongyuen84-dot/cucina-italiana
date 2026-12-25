// 16 authentic Italian market recipes across 4 categories (bevande, antipasti, primi, dolci),
// each mapped to 1–3 Cooking Mama verb steps.
// Zero DOM/window dependencies — safe for Node.js headless runs.

import { DISH_IDS, VERB_IDS } from '../engine/contract.js';

export const RECIPES = Object.freeze({
  // ── BEVANDE (Drinks) ─────────────────────────────────────────
  [DISH_IDS.ESPRESSO]: Object.freeze({
    id: DISH_IDS.ESPRESSO,
    category: 'bevande',
    name: Object.freeze({
      it: 'Caffè Espresso',
      en: 'Espresso',
      yue: '意式濃縮咖啡',
    }),
    steps: Object.freeze([VERB_IDS.VERSA]),
    basePrice: 4,
    timeLimitSec: 36,
    ingredients: Object.freeze(['caffè macinato', 'acqua calda']),
    icon: 'espresso',
    description: Object.freeze({
      it: 'Un caffè caldo dalla moka, pronto al volo.',
      en: 'Fresh Moka espresso poured to the golden line.',
      yue: '摩卡壺新鮮沖煮，斟到金色刻度線。',
    }),
  }),

  [DISH_IDS.CAPPUCCINO]: Object.freeze({
    id: DISH_IDS.CAPPUCCINO,
    category: 'bevande',
    name: Object.freeze({
      it: 'Cappuccino',
      en: 'Cappuccino',
      yue: '泡沫咖啡',
    }),
    steps: Object.freeze([VERB_IDS.VERSA, VERB_IDS.SPOLVERA]),
    basePrice: 6,
    timeLimitSec: 42,
    ingredients: Object.freeze(['espresso', 'latte caldo', 'cacao']),
    icon: 'cappuccino',
    description: Object.freeze({
      it: 'Versa caffè e schiuma di latte, poi spolvera di cacao.',
      en: 'Pour espresso and velvety foam, then dust with cocoa.',
      yue: '斟入濃縮咖啡同奶泡，再灑少少可可粉。',
    }),
  }),

  [DISH_IDS.SPREMUTA]: Object.freeze({
    id: DISH_IDS.SPREMUTA,
    category: 'bevande',
    name: Object.freeze({
      it: 'Spremuta d’Arancia',
      en: 'Fresh Orange Juice',
      yue: '鮮榨橙汁',
    }),
    steps: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.VERSA]),
    basePrice: 6,
    timeLimitSec: 42,
    ingredients: Object.freeze(['arance di Sicilia', 'ghiaccio']),
    icon: 'spremuta',
    description: Object.freeze({
      it: 'Taglia le arance dolci e versa il succo fresco.',
      en: 'Slice sweet Sicilian oranges and pour fresh juice.',
      yue: '切開香甜西西里橙，榨出新鮮橙汁。',
    }),
  }),

  [DISH_IDS.AFFOGATO]: Object.freeze({
    id: DISH_IDS.AFFOGATO,
    category: 'bevande',
    name: Object.freeze({
      it: 'Affogato al Caffè',
      en: 'Coffee Affogato',
      yue: '濃縮咖啡浸雪糕',
    }),
    steps: Object.freeze([VERB_IDS.VERSA, VERB_IDS.SPOLVERA]),
    basePrice: 8,
    timeLimitSec: 44,
    ingredients: Object.freeze(['gelato alla vaniglia', 'espresso caldo', 'cacao']),
    icon: 'affogato',
    description: Object.freeze({
      it: 'Versa l’espresso bollente sul gelato e spolvera di cacao.',
      en: 'Pour hot espresso over vanilla gelato and dust cocoa.',
      yue: '將熱濃縮咖啡淋喺雪糕上，再灑上可可粉。',
    }),
  }),

  // ── ANTIPASTI (Starters & Breads) ────────────────────────────
  [DISH_IDS.BRUSCHETTA]: Object.freeze({
    id: DISH_IDS.BRUSCHETTA,
    category: 'antipasti',
    name: Object.freeze({
      it: 'Bruschetta al Pomodoro',
      en: 'Tomato Bruschetta',
      yue: '意式蕃茄多士',
    }),
    steps: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.VERSA]),
    basePrice: 7,
    timeLimitSec: 44,
    ingredients: Object.freeze(['pane tostato', 'pomodori', 'olio d’oliva']),
    icon: 'bruschetta',
    description: Object.freeze({
      it: 'Taglia i pomodori freschi e versa un filo d’olio.',
      en: 'Dice fresh tomatoes and drizzle golden olive oil.',
      yue: '切碎新鮮蕃茄，再淋上初榨橄欖油。',
    }),
  }),

  [DISH_IDS.CAPRESE]: Object.freeze({
    id: DISH_IDS.CAPRESE,
    category: 'antipasti',
    name: Object.freeze({
      it: 'Insalata Caprese',
      en: 'Caprese Salad',
      yue: '卡布里蕃茄水牛芝士沙律',
    }),
    steps: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.VERSA, VERB_IDS.SPOLVERA]),
    basePrice: 9,
    timeLimitSec: 50,
    ingredients: Object.freeze(['mozzarella', 'pomodori', 'basilico', 'olio d’oliva']),
    icon: 'caprese',
    description: Object.freeze({
      it: 'Affetta pomodoro e mozzarella, versa olio e spolvera origano.',
      en: 'Slice tomato & mozzarella, drizzle oil, dust oregano.',
      yue: '切好蕃茄同水牛芝士、淋橄欖油，再灑上香草。',
    }),
  }),

  [DISH_IDS.TAGLIERE]: Object.freeze({
    id: DISH_IDS.TAGLIERE,
    category: 'antipasti',
    name: Object.freeze({
      it: 'Tagliere Misto',
      en: 'Antipasto Board',
      yue: '意式凍肉芝士拼盤',
    }),
    steps: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.SPOLVERA]),
    basePrice: 9,
    timeLimitSec: 46,
    ingredients: Object.freeze(['prosciutto', 'pecorino', 'origano']),
    icon: 'tagliere',
    description: Object.freeze({
      it: 'Affetta formaggio e salumi, poi spolvera di origano.',
      en: 'Slice pecorino and salumi, then dust with oregano.',
      yue: '切好芝士同風乾火腿，再灑上牛至香草。',
    }),
  }),

  [DISH_IDS.FOCACCIA]: Object.freeze({
    id: DISH_IDS.FOCACCIA,
    category: 'antipasti',
    name: Object.freeze({
      it: 'Focaccia al Rosmarino',
      en: 'Rosemary Focaccia',
      yue: '迷迭香佛卡夏麵包',
    }),
    steps: Object.freeze([VERB_IDS.VERSA, VERB_IDS.SPOLVERA]),
    basePrice: 7,
    timeLimitSec: 42,
    ingredients: Object.freeze(['impasto caldo', 'olio d’oliva', 'rosmarino', 'sale marino']),
    icon: 'focaccia',
    description: Object.freeze({
      it: 'Versa olio extravergine e spolvera sale e rosmarino.',
      en: 'Drizzle olive oil and sprinkle sea salt & rosemary.',
      yue: '淋上初榨橄欖油，再灑上海鹽同迷迭香。',
    }),
  }),

  // ── PRIMI / SECONDI (Hot Dishes) ─────────────────────────────
  [DISH_IDS.FRITTATA]: Object.freeze({
    id: DISH_IDS.FRITTATA,
    category: 'primi',
    name: Object.freeze({
      it: 'Frittata alle Erbe',
      en: 'Herb Frittata',
      yue: '香草意式煎蛋餅',
    }),
    steps: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.GIRA]),
    basePrice: 10,
    timeLimitSec: 48,
    ingredients: Object.freeze(['uova', 'basilico', 'cipolla']),
    icon: 'frittata',
    description: Object.freeze({
      it: 'Trita le erbe aromatiche e gira la frittata in padella.',
      en: 'Chop fresh herbs and flip the frittata cleanly in the skillet.',
      yue: '切碎新鮮香草，喺平底鑊精準反轉蛋餅。',
    }),
  }),

  [DISH_IDS.PASTA]: Object.freeze({
    id: DISH_IDS.PASTA,
    category: 'primi',
    name: Object.freeze({
      it: 'Pasta al Pomodoro',
      en: 'Tomato Pasta',
      yue: '意式蕃茄意粉',
    }),
    steps: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.MESCOLA, VERB_IDS.SPOLVERA]),
    basePrice: 13,
    timeLimitSec: 58,
    ingredients: Object.freeze(['pasta', 'pomodori', 'basilico', 'parmigiano']),
    icon: 'pasta',
    description: Object.freeze({
      it: 'Taglia il basilico, mescola il sugo e spolvera il parmigiano.',
      en: 'Chop tomatoes, stir the copper pot sauce, and dust Parmigiano.',
      yue: '切碎蕃茄香草、喺銅鍋拌勻醬汁，最後灑上巴馬臣芝士。',
    }),
  }),

  [DISH_IDS.CARBONARA]: Object.freeze({
    id: DISH_IDS.CARBONARA,
    category: 'primi',
    name: Object.freeze({
      it: 'Pasta alla Carbonara',
      en: 'Classic Carbonara',
      yue: '正宗卡邦尼意粉',
    }),
    steps: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.MESCOLA, VERB_IDS.SPOLVERA]),
    basePrice: 15,
    timeLimitSec: 60,
    ingredients: Object.freeze(['guanciale', 'tuorli d’uovo', 'pecorino', 'pepe nero']),
    icon: 'carbonara',
    description: Object.freeze({
      it: 'Taglia il guanciale, mescola la crema d’uovo e spolvera pecorino.',
      en: 'Slice guanciale, stir silky egg cream, and dust pecorino.',
      yue: '切好意式豬面頰肉、拌勻蛋黃醬汁，再灑上羊奶芝士同黑椒。',
    }),
  }),

  [DISH_IDS.RISOTTO]: Object.freeze({
    id: DISH_IDS.RISOTTO,
    category: 'primi',
    name: Object.freeze({
      it: 'Risotto allo Zafferano',
      en: 'Saffron Risotto',
      yue: '藏紅花意式燉飯',
    }),
    steps: Object.freeze([VERB_IDS.VERSA, VERB_IDS.MESCOLA, VERB_IDS.SPOLVERA]),
    basePrice: 16,
    timeLimitSec: 62,
    ingredients: Object.freeze(['riso carnaroli', 'brodo', 'zafferano', 'parmigiano']),
    icon: 'risotto',
    description: Object.freeze({
      it: 'Versa il brodo caldo, mescola piano e manteca col parmigiano.',
      en: 'Pour warm broth, stir steadily, and finish with Parmigiano.',
      yue: '倒入熱高湯、慢慢攪拌燉飯，最後灑上巴馬臣芝士。',
    }),
  }),

  // ── DOLCI (Desserts) ─────────────────────────────────────────
  [DISH_IDS.TIRAMISU]: Object.freeze({
    id: DISH_IDS.TIRAMISU,
    category: 'dolci',
    name: Object.freeze({
      it: 'Tiramisù della Casa',
      en: 'House Tiramisù',
      yue: '招牌提拉米蘇',
    }),
    steps: Object.freeze([VERB_IDS.VERSA, VERB_IDS.MESCOLA, VERB_IDS.SPOLVERA]),
    basePrice: 15,
    timeLimitSec: 60,
    ingredients: Object.freeze(['savoiardi', 'espresso', 'mascarpone', 'cacao']),
    icon: 'tiramisu',
    description: Object.freeze({
      it: 'Versa il caffè, mescola il mascarpone e spolvera il cacao.',
      en: 'Pour espresso, fold mascarpone cream, and dust with cocoa.',
      yue: '淋上濃縮咖啡、拌勻馬斯卡彭忌廉，最後灑上可可粉。',
    }),
  }),

  [DISH_IDS.PANNA_COTTA]: Object.freeze({
    id: DISH_IDS.PANNA_COTTA,
    category: 'dolci',
    name: Object.freeze({
      it: 'Panna Cotta ai Frutti di Bosco',
      en: 'Berry Panna Cotta',
      yue: '雜莓意式奶凍',
    }),
    steps: Object.freeze([VERB_IDS.MESCOLA, VERB_IDS.VERSA]),
    basePrice: 11,
    timeLimitSec: 48,
    ingredients: Object.freeze(['panna fresca', 'vaniglia', 'salsa ai frutti di bosco']),
    icon: 'panna_cotta',
    description: Object.freeze({
      it: 'Mescola la panna alla vaniglia e versa la salsa ai frutti di bosco.',
      en: 'Stir vanilla cream smooth and pour sweet berry coulis.',
      yue: '拌勻雲呢拿忌廉，再淋上酸甜雜莓果醬。',
    }),
  }),

  [DISH_IDS.CANNOLI]: Object.freeze({
    id: DISH_IDS.CANNOLI,
    category: 'dolci',
    name: Object.freeze({
      it: 'Cannoli Siciliani',
      en: 'Sicilian Cannoli',
      yue: '西西里忌廉脆卷',
    }),
    steps: Object.freeze([VERB_IDS.MESCOLA, VERB_IDS.SPOLVERA]),
    basePrice: 12,
    timeLimitSec: 48,
    ingredients: Object.freeze(['cialda croccante', 'ricotta dolce', 'pistacchio', 'zucchero a velo']),
    icon: 'cannoli',
    description: Object.freeze({
      it: 'Mescola la crema di ricotta e spolvera zucchero a velo.',
      en: 'Whip sweet ricotta filling and dust with powdered sugar.',
      yue: '拌勻甜瑞可塔芝士餡，再灑上糖霜同開心果碎。',
    }),
  }),

  [DISH_IDS.GELATO]: Object.freeze({
    id: DISH_IDS.GELATO,
    category: 'dolci',
    name: Object.freeze({
      it: 'Gelato Artigianale',
      en: 'Artisan Gelato',
      yue: '手工意式雪糕',
    }),
    steps: Object.freeze([VERB_IDS.GIRA, VERB_IDS.SPOLVERA]),
    basePrice: 10,
    timeLimitSec: 46,
    ingredients: Object.freeze(['gelato al pistacchio', 'cono croccante', 'granella di nocciole']),
    icon: 'gelato',
    description: Object.freeze({
      it: 'Gira la spatola con destrezza e spolvera granella di nocciole.',
      en: 'Swirl the gelato cleanly and top with crushed hazelnuts.',
      yue: '俐落舀起手工雪糕，再灑上香脆榛子碎。',
    }),
  }),
});

export const RECIPE_LIST = Object.freeze(Object.values(RECIPES));

export function getRecipe(dishId) {
  return RECIPES[dishId] || null;
}

export function getRecipesByCategory(category) {
  return RECIPE_LIST.filter((r) => r.category === category);
}
