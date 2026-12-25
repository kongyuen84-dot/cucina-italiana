// Shared contract for Mercato del Sole (16-bit Italian Market + Cooking Mama study game)
// Zero DOM/window dependencies — safe for both browser and Node.js headless runs.

export const GAME_ID = 'mercato-del-sole';
export const GAME_TITLE = 'Mercato del Sole';
export const GAME_VERSION = '2.0.0';

export const FIXED_DT_MS = 50;
export const DAYS_TOTAL = 8;
export const MAX_ACTIVE_ORDERS = 3;

export const KITCHEN_CANVAS = Object.freeze({
  WIDTH: 960,
  HEIGHT: 600,
});

export const MINIGAME_CANVAS = Object.freeze({
  WIDTH: 480,
  HEIGHT: 300,
});

export const DISH_CATEGORIES = Object.freeze({
  BEVANDE: 'bevande',
  ANTIPASTI: 'antipasti',
  PRIMI: 'primi',
  DOLCI: 'dolci',
});

export const IMMERSION_MODES = Object.freeze({
  MERCATO: 'mercato',
  CUCINA: 'cucina',
  RISTORANTE: 'ristorante',
  DIARIO: 'diario',
});

export const DISH_IDS = Object.freeze({
  // Bevande
  ESPRESSO: 'espresso',
  CAPPUCCINO: 'cappuccino',
  SPREMUTA: 'spremuta',
  AFFOGATO: 'affogato',
  BICERIN: 'bicerin',
  SPRITZ: 'spritz',
  // Antipasti
  BRUSCHETTA: 'bruschetta',
  CAPRESE: 'caprese',
  TAGLIERE: 'tagliere',
  FOCACCIA: 'focaccia',
  ARANCINI: 'arancini',
  VITELLO_TONNATO: 'vitello_tonnato',
  // Primi / Secondi
  FRITTATA: 'frittata',
  PASTA: 'pasta',
  CARBONARA: 'carbonara',
  RISOTTO: 'risotto',
  RIBOLLITA: 'ribollita',
  BISTECCA: 'bistecca',
  // Dolci
  TIRAMISU: 'tiramisu',
  PANNA_COTTA: 'panna_cotta',
  CANNOLI: 'cannoli',
  GELATO: 'gelato',
  CANTUCCI: 'cantucci',
  GIANDUIOTTO: 'gianduiotto',
});

export const DISH_LIST = Object.freeze([
  DISH_IDS.ESPRESSO,
  DISH_IDS.CAPPUCCINO,
  DISH_IDS.SPREMUTA,
  DISH_IDS.AFFOGATO,
  DISH_IDS.BICERIN,
  DISH_IDS.SPRITZ,
  DISH_IDS.BRUSCHETTA,
  DISH_IDS.CAPRESE,
  DISH_IDS.TAGLIERE,
  DISH_IDS.FOCACCIA,
  DISH_IDS.ARANCINI,
  DISH_IDS.VITELLO_TONNATO,
  DISH_IDS.FRITTATA,
  DISH_IDS.PASTA,
  DISH_IDS.CARBONARA,
  DISH_IDS.RISOTTO,
  DISH_IDS.RIBOLLITA,
  DISH_IDS.BISTECCA,
  DISH_IDS.TIRAMISU,
  DISH_IDS.PANNA_COTTA,
  DISH_IDS.CANNOLI,
  DISH_IDS.GELATO,
  DISH_IDS.CANTUCCI,
  DISH_IDS.GIANDUIOTTO,
]);

export const VERB_IDS = Object.freeze({
  TAGLIA: 'taglia',
  MESCOLA: 'mescola',
  GIRA: 'gira',
  VERSA: 'versa',
  SPOLVERA: 'spolvera',
});

export const VERB_LIST = Object.freeze([
  VERB_IDS.TAGLIA,
  VERB_IDS.MESCOLA,
  VERB_IDS.GIRA,
  VERB_IDS.VERSA,
  VERB_IDS.SPOLVERA,
]);

export const STATION_IDS = Object.freeze({
  BOARD: 'board',
  POT: 'pot',
  SKILLET: 'skillet',
  MOKA: 'moka',
  FINISH: 'finish',
  BELL: 'bell',
  TRAY: 'tray',
});

export const VERB_TO_STATION = Object.freeze({
  [VERB_IDS.TAGLIA]: STATION_IDS.BOARD,
  [VERB_IDS.MESCOLA]: STATION_IDS.POT,
  [VERB_IDS.GIRA]: STATION_IDS.SKILLET,
  [VERB_IDS.VERSA]: STATION_IDS.MOKA,
  [VERB_IDS.SPOLVERA]: STATION_IDS.FINISH,
});

export const CUSTOMER_ARCHETYPES = Object.freeze({
  NONNA: 'nonna',
  STUDENTE: 'studente',
  TURISTA: 'turista',
  SIGNORE: 'signore',
  CHEF: 'chef',
});

export const CUSTOMER_ARCHETYPE_LIST = Object.freeze([
  CUSTOMER_ARCHETYPES.NONNA,
  CUSTOMER_ARCHETYPES.STUDENTE,
  CUSTOMER_ARCHETYPES.TURISTA,
  CUSTOMER_ARCHETYPES.SIGNORE,
  CUSTOMER_ARCHETYPES.CHEF,
]);

export const PHASES = Object.freeze({
  TITLE: 'title',
  DAY_INTRO: 'day_intro',
  PLAYING: 'playing',
  COOKING_MINIGAME: 'cooking_minigame',
  DAY_SUMMARY: 'day_summary',
  QUADERNO: 'quaderno',
  SKILL_TREE: 'skill_tree',
  ITALY_MAP: 'italy_map',
  GAME_OVER: 'game_over',
});

export const LANGUAGES = Object.freeze({
  EN: 'en',
  YUE: 'yue',
  IT: 'it',
});

export const GRADES = Object.freeze({
  PERFETTO: 'perfetto',
  BENE: 'bene',
  PECCATO: 'peccato',
});

export function gradeFromScore(score) {
  const s = Number.isFinite(score) ? score : 0;
  if (s >= 85) return GRADES.PERFETTO;
  if (s >= 55) return GRADES.BENE;
  return GRADES.PECCATO;
}

export const UPGRADE_IDS = Object.freeze({
  FAST_MOKA: 'fast_moka',
  SHARP_KNIFE: 'sharp_knife',
  WARM_BELL: 'warm_bell',
  GOLDEN_APRON: 'golden_apron',
});

export const ACTIONS = Object.freeze({
  START_DAY: 'START_DAY',
  START_ENDLESS: 'START_ENDLESS',
  SELECT_ORDER: 'SELECT_ORDER',
  RING_BELL: 'RING_BELL',
  START_COOKING_STEP: 'START_COOKING_STEP',
  COMPLETE_COOKING_STEP: 'COMPLETE_COOKING_STEP',
  CANCEL_COOKING: 'CANCEL_COOKING',
  SERVE_ORDER: 'SERVE_ORDER',
  DISCARD_PLATE: 'DISCARD_PLATE',
  BUY_UPGRADE: 'BUY_UPGRADE',
  UNLOCK_SKILL_NODE: 'UNLOCK_SKILL_NODE',
  SET_LANGUAGE: 'SET_LANGUAGE',
  TOGGLE_QUADERNO: 'TOGGLE_QUADERNO',
  TOGGLE_SKILL_TREE: 'TOGGLE_SKILL_TREE',
  TOGGLE_ITALY_MAP: 'TOGGLE_ITALY_MAP',
  TRAVEL_REGION: 'TRAVEL_REGION',
  NEXT_DAY: 'NEXT_DAY',
  RESTART: 'RESTART',
});

export const EVENTS = Object.freeze({
  DAY_STARTED: 'DAY_STARTED',
  ORDER_ARRIVED: 'ORDER_ARRIVED',
  ORDER_SELECTED: 'ORDER_SELECTED',
  BELL_RUNG: 'BELL_RUNG',
  STEP_STARTED: 'STEP_STARTED',
  STEP_COMPLETED: 'STEP_COMPLETED',
  DISH_PLATED: 'DISH_PLATED',
  ORDER_SERVED: 'ORDER_SERVED',
  ORDER_EXPIRED: 'ORDER_EXPIRED',
  DAY_COMPLETED: 'DAY_COMPLETED',
  UPGRADE_BOUGHT: 'UPGRADE_BOUGHT',
  SKILL_NODE_UNLOCKED: 'SKILL_NODE_UNLOCKED',
  REGION_STAMP_EARNED: 'REGION_STAMP_EARNED',
  VOCAB_LEARNED: 'VOCAB_LEARNED',
});

export const PALETTE = Object.freeze({
  TERRACOTTA: '#c85a32',
  TERRACOTTA_DARK: '#8f391b',
  CREAM: '#fbf3e2',
  WARM_WOOD: '#a86b3c',
  WOOD_DARK: '#6b3e1f',
  OLIVE: '#5d7a3a',
  GOLD: '#e6b13c',
  ESPRESSO: '#2e1c14',
  TOMATO: '#d63e2a',
  TILE_LIGHT: '#f4e8d1',
  TILE_DARK: '#e5d3b3',
});
