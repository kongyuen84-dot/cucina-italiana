// Culinary Road Trip across Italy ("Giro d'Italia in Cucina" / 環遊意大利美食之旅)
// Zero DOM/window dependencies — safe for Node.js headless runs.

import { DISH_IDS } from '../engine/contract.js';

export const ITALY_REGIONS = Object.freeze([
  Object.freeze({
    id: 'roma',
    starter: true,
    requiredStamps: 0,
    regionIt: 'Lazio',
    city: Object.freeze({ it: 'Roma', en: 'Rome', yue: '羅馬' }),
    stampIcon: '🏛️',
    mapPos: Object.freeze({ x: 52, y: 54 }),
    targetOrders: 4,
    dishes: Object.freeze([DISH_IDS.ESPRESSO, DISH_IDS.BRUSCHETTA, DISH_IDS.CARBONARA]),
    greetingIt: 'Ciao! Benvenuto a Roma!',
    cultureNote: Object.freeze({
      en: 'Start in Rome with espresso, crisp bruschetta, and classic carbonara.',
      yue: '從羅馬出發，先學點意式濃縮咖啡、番茄多士同經典卡邦尼意粉！',
      it: 'Inizia da Roma tra caffè, bruschetta e carbonara.',
    }),
    theme: Object.freeze({
      skyTop: '#7ab8e6',
      skyBot: '#f7d694',
      awningA: '#c84b31',
      awningB: '#fff5df',
    }),
  }),

  Object.freeze({
    id: 'milano',
    starter: false,
    requiredStamps: 0,
    regionIt: 'Lombardia',
    city: Object.freeze({ it: 'Milano', en: 'Milan', yue: '米蘭' }),
    stampIcon: '⛪',
    mapPos: Object.freeze({ x: 35, y: 17 }),
    targetOrders: 4,
    dishes: Object.freeze([DISH_IDS.CAPPUCCINO, DISH_IDS.RISOTTO, DISH_IDS.PANNA_COTTA]),
    greetingIt: 'Buongiorno da Milano!',
    cultureNote: Object.freeze({
      en: 'Northern elegance: morning cappuccino, saffron risotto, and silky panna cotta.',
      yue: '北意時尚之都米蘭：早晨泡沫咖啡、藏紅花意式燉飯同香滑奶凍。',
      it: 'Eleganza del Nord: cappuccino, risotto allo zafferano e panna cotta.',
    }),
    theme: Object.freeze({
      skyTop: '#8aaad0',
      skyBot: '#f5e1b8',
      awningA: '#1d4e89',
      awningB: '#fff5df',
    }),
  }),

  Object.freeze({
    id: 'napoli',
    starter: false,
    requiredStamps: 0,
    regionIt: 'Campania',
    city: Object.freeze({ it: 'Napoli', en: 'Naples', yue: '拿坡里' }),
    stampIcon: '🌋',
    mapPos: Object.freeze({ x: 60, y: 66 }),
    targetOrders: 4,
    dishes: Object.freeze([DISH_IDS.CAPRESE, DISH_IDS.PASTA, DISH_IDS.FRITTATA]),
    greetingIt: 'Uè! Benvenuto a Napoli!',
    cultureNote: Object.freeze({
      en: 'Sunny southern coast: fresh Caprese salad, tomato pasta, and herb frittata.',
      yue: '南意陽光海岸拿坡里：新鮮番茄水牛芝士沙律、番茄意粉同香草蛋餅！',
      it: 'Sole del Sud: caprese, pasta al pomodoro e frittata.',
    }),
    theme: Object.freeze({
      skyTop: '#4fa3e0',
      skyBot: '#b8e8ff',
      awningA: '#2a7b9b',
      awningB: '#fff8e7',
    }),
  }),

  Object.freeze({
    id: 'bologna',
    starter: false,
    requiredStamps: 0,
    regionIt: 'Emilia-Romagna',
    city: Object.freeze({ it: 'Bologna', en: 'Bologna', yue: '博洛尼亞' }),
    stampIcon: '🥖',
    mapPos: Object.freeze({ x: 45, y: 31 }),
    targetOrders: 5,
    dishes: Object.freeze([DISH_IDS.FOCACCIA, DISH_IDS.TAGLIERE, DISH_IDS.BRUSCHETTA]),
    greetingIt: 'Salve! Siamo a Bologna!',
    cultureNote: Object.freeze({
      en: 'Italy’s food capital: rosemary focaccia and cured prosciutto & cheese boards.',
      yue: '意大利美食之都博洛尼亞：迷迭香薄餅同巴馬火腿芝士拼盤。',
      it: 'La capitale del gusto: focaccia e tagliere di prosciutto e formaggio.',
    }),
    theme: Object.freeze({
      skyTop: '#88b3d6',
      skyBot: '#f2c894',
      awningA: '#a33827',
      awningB: '#f7e6c4',
    }),
  }),

  Object.freeze({
    id: 'venezia',
    starter: false,
    requiredStamps: 0,
    regionIt: 'Veneto',
    city: Object.freeze({ it: 'Venezia', en: 'Venice', yue: '威尼斯' }),
    stampIcon: '🚤',
    mapPos: Object.freeze({ x: 52, y: 21 }),
    targetOrders: 5,
    dishes: Object.freeze([DISH_IDS.TIRAMISU, DISH_IDS.AFFOGATO, DISH_IDS.ESPRESSO, DISH_IDS.SPRITZ]),
    greetingIt: 'Ciao da Venezia!',
    cultureNote: Object.freeze({
      en: 'Veneto is the birthplace of Tiramisù—pair espresso with decadent desserts!',
      yue: '威尼托係提拉米蘇發源地！感受水都咖啡配甜品嘅浪漫。',
      it: 'Il Veneto è la patria del Tiramisù e del caffè in piazza.',
    }),
    theme: Object.freeze({
      skyTop: '#5ca9b8',
      skyBot: '#d9f0e8',
      awningA: '#1c6b6b',
      awningB: '#fff6e0',
    }),
  }),

  Object.freeze({
    id: 'sicilia',
    starter: false,
    requiredStamps: 0,
    regionIt: 'Sicilia',
    city: Object.freeze({ it: 'Palermo', en: 'Sicily', yue: '西西里' }),
    stampIcon: '🍊',
    mapPos: Object.freeze({ x: 60, y: 88 }),
    targetOrders: 5,
    dishes: Object.freeze([DISH_IDS.SPREMUTA, DISH_IDS.CANNOLI, DISH_IDS.GELATO, DISH_IDS.ARANCINI]),
    greetingIt: 'Benvenuto in Sicilia!',
    cultureNote: Object.freeze({
      en: 'Sun-drenched island flavors: fresh blood-orange juice, crispy arancini, cannoli, and gelato.',
      yue: '西西里陽光島嶼風味：鮮榨橙汁、香脆炸飯糰、奶油卷同手工意式雪糕！',
      it: 'Sapori di Sicilia: spremuta d’arancia, arancini, cannoli e gelato.',
    }),
    theme: Object.freeze({
      skyTop: '#56a8e8',
      skyBot: '#ffe299',
      awningA: '#d97a1e',
      awningB: '#fff7db',
    }),
  }),

  Object.freeze({
    id: 'firenze',
    starter: false,
    requiredStamps: 0,
    regionIt: 'Toscana',
    city: Object.freeze({ it: 'Firenze', en: 'Florence', yue: '佛羅倫斯' }),
    stampIcon: '🌻',
    mapPos: Object.freeze({ x: 46, y: 40 }),
    targetOrders: 5,
    dishes: Object.freeze([DISH_IDS.RIBOLLITA, DISH_IDS.BISTECCA, DISH_IDS.CANTUCCI]),
    greetingIt: 'Buongiorno da Firenze!',
    cultureNote: Object.freeze({
      en: 'Heart of Tuscany: hearty ribollita soup, Florentine steak, and almond cantucci.',
      yue: '托斯卡納心臟佛羅倫斯：濃郁蔬菜麵包湯、佛羅倫斯牛扒同杏仁脆餅！',
      it: 'Cuore della Toscana: ribollita, bistecca alla fiorentina e cantucci.',
    }),
    theme: Object.freeze({
      skyTop: '#8db47e',
      skyBot: '#f6e1a8',
      awningA: '#6b7b2c',
      awningB: '#fff6df',
    }),
  }),

  Object.freeze({
    id: 'torino',
    starter: false,
    requiredStamps: 0,
    regionIt: 'Piemonte',
    city: Object.freeze({ it: 'Torino', en: 'Turin', yue: '都靈' }),
    stampIcon: '🍫',
    mapPos: Object.freeze({ x: 16, y: 26 }),
    targetOrders: 5,
    dishes: Object.freeze([DISH_IDS.BICERIN, DISH_IDS.VITELLO_TONNATO, DISH_IDS.GIANDUIOTTO]),
    greetingIt: 'Salve da Torino!',
    cultureNote: Object.freeze({
      en: 'Royal Piedmontese cafés: layered bicerin coffee-chocolate, vitello tonnato, and hazelnut gianduiotto.',
      yue: '皮埃蒙特皇室咖啡館都靈：三層朱古力咖啡、吞拿魚醬小牛肉同榛子朱古力！',
      it: 'Caffè storici di Torino: bicerin, vitello tonnato e gianduiotto.',
    }),
    theme: Object.freeze({
      skyTop: '#9c7c68',
      skyBot: '#f5dfc4',
      awningA: '#5a3222',
      awningB: '#fff3e0',
    }),
  }),
]);

const REGION_MAP = Object.freeze(
  ITALY_REGIONS.reduce((acc, r) => {
    acc[r.id] = r;
    return acc;
  }, {})
);

export function getRegion(id) {
  return REGION_MAP[id] || REGION_MAP.roma;
}

export function getStarterRegionId() {
  return 'roma';
}

export function isRegionUnlocked(regionId, _completedRegionIds = []) {
  return Boolean(REGION_MAP[regionId]);
}
