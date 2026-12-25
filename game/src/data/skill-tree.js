// Ingredient & Technique Skill-Tree Unlock ("Albero della Cucina" / 料理進階網)
// Zero DOM/window dependencies — safe for Node.js headless runs.

import { DISH_IDS, VERB_IDS } from '../engine/contract.js';

export const SKILL_BRANCHES = Object.freeze([
  Object.freeze({
    id: 'bevande',
    color: '#c85a32',
    title: Object.freeze({
      it: 'Bar & Caffè',
      en: 'Bar & Coffee',
      yue: '咖啡與飲品',
    }),
  }),
  Object.freeze({
    id: 'antipasti',
    color: '#5d7a3a',
    title: Object.freeze({
      it: 'Pane & Antipasti',
      en: 'Bread & Starters',
      yue: '麵包與前菜',
    }),
  }),
  Object.freeze({
    id: 'primi',
    color: '#d63e2a',
    title: Object.freeze({
      it: 'Padella & Primi',
      en: 'Skillet & Pasta',
      yue: '熱鑊與主菜',
    }),
  }),
  Object.freeze({
    id: 'dolci',
    color: '#b87a24',
    title: Object.freeze({
      it: 'Pasticceria & Dolci',
      en: 'Pastry & Desserts',
      yue: '意式甜品屋',
    }),
  }),
]);

export const SKILL_NODES = Object.freeze([
  // ── BEVANDE ──────────────────────────────────────────────────
  Object.freeze({
    id: DISH_IDS.ESPRESSO,
    dishId: DISH_IDS.ESPRESSO,
    branch: 'bevande',
    tier: 0,
    requires: Object.freeze([]),
    costCoins: 0,
    starter: true,
    ingredientIt: 'caffè macinato',
    ingredientGloss: Object.freeze({ en: 'ground coffee', yue: '研磨咖啡粉' }),
    verbs: Object.freeze([VERB_IDS.VERSA]),
    unlockNote: Object.freeze({
      it: 'La base del bar italiano: versa l’espresso dalla moka!',
      en: 'The heart of an Italian bar: pour fresh Moka espresso!',
      yue: '意式咖啡吧起點：用摩卡壺斟出濃縮咖啡！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.CAPPUCCINO,
    dishId: DISH_IDS.CAPPUCCINO,
    branch: 'bevande',
    tier: 1,
    requires: Object.freeze([DISH_IDS.ESPRESSO]),
    costCoins: 14,
    starter: false,
    ingredientIt: 'schiuma di latte',
    ingredientGloss: Object.freeze({ en: 'steamed milk foam', yue: '綿密奶泡' }),
    verbs: Object.freeze([VERB_IDS.VERSA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Aggiungi schiuma di latte e cacao per il cappuccino!',
      en: 'Add velvety milk foam & cocoa for morning cappuccinos!',
      yue: '解鎖綿密奶泡同可可粉，沖出正宗泡沫咖啡！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.SPREMUTA,
    dishId: DISH_IDS.SPREMUTA,
    branch: 'bevande',
    tier: 2,
    requires: Object.freeze([DISH_IDS.CAPPUCCINO]),
    costCoins: 22,
    starter: false,
    ingredientIt: 'arance di Sicilia',
    ingredientGloss: Object.freeze({ en: 'Sicilian oranges', yue: '西西里甜橙' }),
    verbs: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.VERSA]),
    unlockNote: Object.freeze({
      it: 'Arance fresche di Sicilia per spremute vitaminiche!',
      en: 'Sweet Sicilian oranges for fresh-squeezed juice!',
      yue: '解鎖西西里甜橙，即切即榨鮮橙汁！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.AFFOGATO,
    dishId: DISH_IDS.AFFOGATO,
    branch: 'bevande',
    tier: 2,
    requires: Object.freeze([DISH_IDS.CAPPUCCINO, DISH_IDS.GELATO]),
    costCoins: 28,
    starter: false,
    ingredientIt: 'espresso + gelato',
    ingredientGloss: Object.freeze({ en: 'hot espresso + gelato', yue: '熱濃縮咖啡＋雪糕' }),
    verbs: Object.freeze([VERB_IDS.VERSA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Incrocio goloso tra Bar e Pasticceria: affogato al caffè!',
      en: 'Cross-branch café & dessert fusion: coffee affogato!',
      yue: '跨系融合料理：熱濃縮咖啡淋上冰涼雪糕！',
    }),
  }),

  // ── ANTIPASTI ────────────────────────────────────────────────
  Object.freeze({
    id: DISH_IDS.BRUSCHETTA,
    dishId: DISH_IDS.BRUSCHETTA,
    branch: 'antipasti',
    tier: 0,
    requires: Object.freeze([]),
    costCoins: 0,
    starter: true,
    ingredientIt: 'pane e pomodori',
    ingredientGloss: Object.freeze({ en: 'toasted bread & tomatoes', yue: '烤麵包與蕃茄' }),
    verbs: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.VERSA]),
    unlockNote: Object.freeze({
      it: 'Taglia i pomodori freschi e versa un filo d’olio d’oliva!',
      en: 'Dice fresh tomatoes and drizzle olive oil on toasted bread!',
      yue: '前菜起點：切碎新鮮蕃茄再淋上橄欖油！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.CAPRESE,
    dishId: DISH_IDS.CAPRESE,
    branch: 'antipasti',
    tier: 1,
    requires: Object.freeze([DISH_IDS.BRUSCHETTA]),
    costCoins: 14,
    starter: false,
    ingredientIt: 'mozzarella e basilico',
    ingredientGloss: Object.freeze({ en: 'mozzarella & basil', yue: '水牛芝士與羅勒' }),
    verbs: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.VERSA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'I colori dell’Italia in un piatto: Insalata Caprese!',
      en: 'Unlock fresh mozzarella & basil for Caprese Salad!',
      yue: '解鎖水牛芝士同新鮮羅勒，製作卡布里沙律！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.FOCACCIA,
    dishId: DISH_IDS.FOCACCIA,
    branch: 'antipasti',
    tier: 2,
    requires: Object.freeze([DISH_IDS.CAPRESE]),
    costCoins: 22,
    starter: false,
    ingredientIt: 'rosmarino e sale marino',
    ingredientGloss: Object.freeze({ en: 'rosemary & sea salt', yue: '迷迭香與海鹽' }),
    verbs: Object.freeze([VERB_IDS.VERSA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Focaccia calda profumata al rosmarino e olio extravergine!',
      en: 'Warm Ligurian focaccia with olive oil & rosemary!',
      yue: '解鎖迷迭香同海鹽，烤出香噴噴佛卡夏麵包！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.TAGLIERE,
    dishId: DISH_IDS.TAGLIERE,
    branch: 'antipasti',
    tier: 2,
    requires: Object.freeze([DISH_IDS.CAPRESE]),
    costCoins: 26,
    starter: false,
    ingredientIt: 'prosciutto e pecorino',
    ingredientGloss: Object.freeze({ en: 'prosciutto & pecorino', yue: '風乾火腿與羊奶芝士' }),
    verbs: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Salumi e formaggi stagionati per il Tagliere Misto!',
      en: 'Cured meats & aged pecorino for the Antipasto Board!',
      yue: '解鎖風乾火腿同熟成芝士，拼出意式凍肉芝士拼盤！',
    }),
  }),

  // ── PRIMI ────────────────────────────────────────────────────
  Object.freeze({
    id: DISH_IDS.FRITTATA,
    dishId: DISH_IDS.FRITTATA,
    branch: 'primi',
    tier: 0,
    requires: Object.freeze([DISH_IDS.BRUSCHETTA]),
    costCoins: 12,
    starter: false,
    ingredientIt: 'uova ed erbe',
    ingredientGloss: Object.freeze({ en: 'eggs & fresh herbs', yue: '雞蛋與新鮮香草' }),
    verbs: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.GIRA]),
    unlockNote: Object.freeze({
      it: 'Accendi la padella: impara a girare la frittata alle erbe!',
      en: 'Fire up the skillet and master the herb frittata flip!',
      yue: '開啟熱鑊主菜分支：學識反轉香草意式煎蛋餅！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.PASTA,
    dishId: DISH_IDS.PASTA,
    branch: 'primi',
    tier: 1,
    requires: Object.freeze([DISH_IDS.FRITTATA]),
    costCoins: 18,
    starter: false,
    ingredientIt: 'sugo e parmigiano',
    ingredientGloss: Object.freeze({ en: 'tomato sauce & Parmigiano', yue: '蕃茄醬汁與巴馬臣芝士' }),
    verbs: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.MESCOLA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Il classico della cucina italiana: Pasta al Pomodoro!',
      en: 'Master the copper pot sauce for classic Tomato Pasta!',
      yue: '解鎖銅鍋醬汁技法，煮出經典意式蕃茄意粉！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.CARBONARA,
    dishId: DISH_IDS.CARBONARA,
    branch: 'primi',
    tier: 2,
    requires: Object.freeze([DISH_IDS.PASTA]),
    costCoins: 28,
    starter: false,
    ingredientIt: 'guanciale e pecorino',
    ingredientGloss: Object.freeze({ en: 'guanciale & pecorino', yue: '意式豬面頰肉與羊奶芝士' }),
    verbs: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.MESCOLA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Ricetta romana doc: guanciale, tuorli e pecorino!',
      en: 'Authentic Roman Carbonara — silky egg cream, no heavy cream!',
      yue: '解鎖羅馬正宗卡邦尼：蛋黃配羊奶芝士，唔落忌廉！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.RISOTTO,
    dishId: DISH_IDS.RISOTTO,
    branch: 'primi',
    tier: 2,
    requires: Object.freeze([DISH_IDS.PASTA]),
    costCoins: 30,
    starter: false,
    ingredientIt: 'riso e zafferano',
    ingredientGloss: Object.freeze({ en: 'Carnaroli rice & saffron', yue: '意式燉飯米與藏紅花' }),
    verbs: Object.freeze([VERB_IDS.VERSA, VERB_IDS.MESCOLA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Versa il brodo e manteca il Risotto allo Zafferano!',
      en: 'Pour warm broth and stir golden Milanese Saffron Risotto!',
      yue: '解鎖米蘭名菜：倒入高湯慢慢拌出金黃藏紅花燉飯！',
    }),
  }),

  // ── DOLCI ────────────────────────────────────────────────────
  Object.freeze({
    id: DISH_IDS.GELATO,
    dishId: DISH_IDS.GELATO,
    branch: 'dolci',
    tier: 0,
    requires: Object.freeze([DISH_IDS.ESPRESSO]),
    costCoins: 12,
    starter: false,
    ingredientIt: 'pistacchio e nocciole',
    ingredientGloss: Object.freeze({ en: 'pistachio & hazelnuts', yue: '開心果與榛子碎' }),
    verbs: Object.freeze([VERB_IDS.GIRA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Apri la gelateria: gira la spatola per il Gelato Artigianale!',
      en: 'Open the dessert branch with Artisan Gelato!',
      yue: '開啟意式甜品分支：解鎖手工開心果意式雪糕！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.PANNA_COTTA,
    dishId: DISH_IDS.PANNA_COTTA,
    branch: 'dolci',
    tier: 1,
    requires: Object.freeze([DISH_IDS.GELATO]),
    costCoins: 20,
    starter: false,
    ingredientIt: 'panna e frutti di bosco',
    ingredientGloss: Object.freeze({ en: 'vanilla cream & berries', yue: '雲呢拿忌廉與雜莓' }),
    verbs: Object.freeze([VERB_IDS.MESCOLA, VERB_IDS.VERSA]),
    unlockNote: Object.freeze({
      it: 'Dolce al cucchiaio piemontese: Panna Cotta ai frutti di bosco!',
      en: 'Silky Piedmontese Panna Cotta with berry coulis!',
      yue: '解鎖香滑雜莓意式奶凍！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.CANNOLI,
    dishId: DISH_IDS.CANNOLI,
    branch: 'dolci',
    tier: 2,
    requires: Object.freeze([DISH_IDS.PANNA_COTTA]),
    costCoins: 28,
    starter: false,
    ingredientIt: 'ricotta e pistacchio',
    ingredientGloss: Object.freeze({ en: 'sweet ricotta & pistachio', yue: '甜瑞可塔芝士與開心果' }),
    verbs: Object.freeze([VERB_IDS.MESCOLA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Cialda croccante e ricotta dolce: Cannoli Siciliani!',
      en: 'Crisp Sicilian shells filled with whipped sweet ricotta!',
      yue: '解鎖西西里忌廉脆卷，灑上糖霜同開心果碎！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.TIRAMISU,
    dishId: DISH_IDS.TIRAMISU,
    branch: 'dolci',
    tier: 3,
    requires: Object.freeze([DISH_IDS.CAPPUCCINO, DISH_IDS.PANNA_COTTA]),
    costCoins: 38,
    starter: false,
    ingredientIt: 'savoiardi, mascarpone e cacao',
    ingredientGloss: Object.freeze({ en: 'ladyfingers, mascarpone & cocoa', yue: '手指餅、馬斯卡彭與可可粉' }),
    verbs: Object.freeze([VERB_IDS.VERSA, VERB_IDS.MESCOLA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Capolavoro finale che unisce Bar e Pasticceria: Tiramisù!',
      en: 'Cross-branch ultimate dessert uniting Café & Pastry: Tiramisù!',
      yue: '終極跨系招牌甜品：結合咖啡與奶凍技法，解鎖提拉米蘇！',
    }),
  }),

  // ── 8 NEW REGIONAL NODES (24 TOTAL) ──────────────────────────
  Object.freeze({
    id: DISH_IDS.BICERIN,
    dishId: DISH_IDS.BICERIN,
    branch: 'bevande',
    tier: 1,
    requires: Object.freeze([DISH_IDS.ESPRESSO]),
    costCoins: 16,
    starter: false,
    ingredientIt: 'cioccolata calda e crema',
    ingredientGloss: Object.freeze({ en: 'hot chocolate & cream', yue: '熱朱古力與忌廉' }),
    verbs: Object.freeze([VERB_IDS.VERSA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Specialità storica di Torino: Bicerin a tre strati!',
      en: 'Historic Turin layered espresso, chocolate & cream!',
      yue: '解鎖都靈百年名飲：三層朱古力咖啡！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.SPRITZ,
    dishId: DISH_IDS.SPRITZ,
    branch: 'bevande',
    tier: 2,
    requires: Object.freeze([DISH_IDS.SPREMUTA]),
    costCoins: 24,
    starter: false,
    ingredientIt: 'prosecco e arancia',
    ingredientGloss: Object.freeze({ en: 'prosecco & orange slice', yue: '氣泡酒與鮮橙片' }),
    verbs: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.VERSA]),
    unlockNote: Object.freeze({
      it: 'L’aperitivo simbolo di Venezia: Spritz Veneziano!',
      en: 'Venice’s iconic golden-hour aperitivo: Spritz!',
      yue: '解鎖威尼斯招牌黃昏開胃氣泡特飲！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.ARANCINI,
    dishId: DISH_IDS.ARANCINI,
    branch: 'antipasti',
    tier: 2,
    requires: Object.freeze([DISH_IDS.BRUSCHETTA]),
    costCoins: 20,
    starter: false,
    ingredientIt: 'riso e mozzarella',
    ingredientGloss: Object.freeze({ en: 'saffron rice & mozzarella', yue: '藏紅花米飯與水牛芝士' }),
    verbs: Object.freeze([VERB_IDS.MESCOLA, VERB_IDS.GIRA]),
    unlockNote: Object.freeze({
      it: 'Street food dorato della Sicilia: Arancini croccanti!',
      en: 'Golden Sicilian street food: crispy Arancini!',
      yue: '解鎖西西里街頭小食：金黃香脆炸飯糰！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.VITELLO_TONNATO,
    dishId: DISH_IDS.VITELLO_TONNATO,
    branch: 'antipasti',
    tier: 3,
    requires: Object.freeze([DISH_IDS.TAGLIERE]),
    costCoins: 32,
    starter: false,
    ingredientIt: 'vitello e salsa tonnata',
    ingredientGloss: Object.freeze({ en: 'sliced veal & tuna-caper sauce', yue: '薄切小牛肉與吞拿魚醬' }),
    verbs: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.MESCOLA, VERB_IDS.VERSA]),
    unlockNote: Object.freeze({
      it: 'Elegante antipasto piemontese: Vitello Tonnato!',
      en: 'Classic Piedmontese elegance: Vitello Tonnato!',
      yue: '解鎖皮埃蒙特經典前菜：吞拿魚醬小牛肉！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.RIBOLLITA,
    dishId: DISH_IDS.RIBOLLITA,
    branch: 'primi',
    tier: 1,
    requires: Object.freeze([DISH_IDS.FRITTATA]),
    costCoins: 18,
    starter: false,
    ingredientIt: 'cavolo nero e fagioli',
    ingredientGloss: Object.freeze({ en: 'Tuscan kale & white beans', yue: '黑羽衣甘藍與白豆' }),
    verbs: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.MESCOLA, VERB_IDS.VERSA]),
    unlockNote: Object.freeze({
      it: 'Zuppa rustica di Firenze: Ribollita Toscana!',
      en: 'Warm Tuscan comfort soup: Ribollita!',
      yue: '解鎖佛羅倫斯家常名湯：蔬菜麵包濃湯！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.BISTECCA,
    dishId: DISH_IDS.BISTECCA,
    branch: 'primi',
    tier: 3,
    requires: Object.freeze([DISH_IDS.RIBOLLITA, DISH_IDS.CARBONARA]),
    costCoins: 36,
    starter: false,
    ingredientIt: 'bistecca e rosmarino',
    ingredientGloss: Object.freeze({ en: 'Florentine steak & rosemary', yue: '厚切牛扒與迷迭香' }),
    verbs: Object.freeze([VERB_IDS.GIRA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'La regina della griglia toscana: Bistecca alla Fiorentina!',
      en: 'King of the Tuscan grill: Bistecca alla Fiorentina!',
      yue: '解鎖托斯卡納頂級主菜：佛羅倫斯炭烤大牛扒！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.CANTUCCI,
    dishId: DISH_IDS.CANTUCCI,
    branch: 'dolci',
    tier: 1,
    requires: Object.freeze([DISH_IDS.GELATO]),
    costCoins: 16,
    starter: false,
    ingredientIt: 'mandorle tostate',
    ingredientGloss: Object.freeze({ en: 'toasted almonds', yue: '烤香杏仁' }),
    verbs: Object.freeze([VERB_IDS.TAGLIA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Biscotti croccanti di Firenze: Cantucci alle Mandorle!',
      en: 'Crisp twice-baked Tuscan almond biscotti!',
      yue: '解鎖佛羅倫斯杏仁脆餅！',
    }),
  }),
  Object.freeze({
    id: DISH_IDS.GIANDUIOTTO,
    dishId: DISH_IDS.GIANDUIOTTO,
    branch: 'dolci',
    tier: 2,
    requires: Object.freeze([DISH_IDS.BICERIN, DISH_IDS.CANTUCCI]),
    costCoins: 26,
    starter: false,
    ingredientIt: 'nocciole del Piemonte',
    ingredientGloss: Object.freeze({ en: 'Piedmont hazelnuts & cocoa', yue: '皮埃蒙特榛子與可可' }),
    verbs: Object.freeze([VERB_IDS.MESCOLA, VERB_IDS.SPOLVERA]),
    unlockNote: Object.freeze({
      it: 'Cioccolatino reale di Torino: Gianduiotto!',
      en: 'Silky hazelnut chocolate from Turin: Gianduiotto!',
      yue: '解鎖都靈皇室級榛子朱古力！',
    }),
  }),
]);

const NODE_MAP = Object.freeze(
  SKILL_NODES.reduce((acc, node) => {
    acc[node.id] = node;
    return acc;
  }, {})
);

export function getSkillNode(id) {
  return NODE_MAP[id] || null;
}

export function getStarterUnlockedIds() {
  return SKILL_NODES.filter((n) => n.starter).map((n) => n.id);
}

export function canUnlockNode(nodeId, unlockedIds = [], coins = 0) {
  const node = getSkillNode(nodeId);
  if (!node) return { ok: false, reason: 'unknown_node' };
  const unlockedSet = new Set(Array.isArray(unlockedIds) ? unlockedIds : []);
  if (unlockedSet.has(node.id)) return { ok: false, reason: 'already_unlocked' };
  const missing = node.requires.filter((reqId) => !unlockedSet.has(reqId));
  if (missing.length > 0) return { ok: false, reason: 'missing_prereq', missing };
  if ((Number(coins) || 0) < node.costCoins) return { ok: false, reason: 'insufficient_coins', needed: node.costCoins };
  return { ok: true, node };
}

export function getUnlockedDishIds(unlockedIds = []) {
  const unlockedSet = new Set(Array.isArray(unlockedIds) ? unlockedIds : []);
  const dishes = SKILL_NODES.filter((n) => unlockedSet.has(n.id)).map((n) => n.dishId);
  return dishes.length > 0 ? dishes : getStarterUnlockedIds();
}
