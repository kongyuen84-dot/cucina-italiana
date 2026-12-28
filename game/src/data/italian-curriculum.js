// Authentic Italian market curriculum, 8-day + Endless progression,
// deterministic order generator (16 dishes with beginnerGloss & glossTokens),
// and 30+ trilingual Quaderno glossary entries.
// Zero DOM/window dependencies — safe for Node.js headless runs.

import {
  DISH_IDS,
  DISH_LIST,
  VERB_IDS,
  CUSTOMER_ARCHETYPES,
  DAYS_TOTAL,
  UPGRADE_IDS,
} from '../engine/contract.js';
import { getRegion } from './italy-tour.js';

export const VERB_GUIDE = Object.freeze({
  [VERB_IDS.TAGLIA]: Object.freeze({
    id: VERB_IDS.TAGLIA,
    it: 'Taglia!',
    pronunciation: 'TA-glia',
    beginnerTag: Object.freeze({ en: 'Slice', yue: '切開' }),
    advancedPrompt: Object.freeze({
      it: 'Taglialo finemente senza fretta!',
      en: 'Slice it finely without rushing!',
      yue: '唔好急，將佢切得幼細均勻！',
    }),
  }),
  [VERB_IDS.MESCOLA]: Object.freeze({
    id: VERB_IDS.MESCOLA,
    it: 'Mescola!',
    pronunciation: 'ME-sco-la',
    beginnerTag: Object.freeze({ en: 'Stir', yue: '攪拌' }),
    advancedPrompt: Object.freeze({
      it: 'Mescola pian piano finché non bolle!',
      en: 'Stir gently until it simmers!',
      yue: '慢慢拌勻，直到醬汁微微滾起！',
    }),
  }),
  [VERB_IDS.GIRA]: Object.freeze({
    id: VERB_IDS.GIRA,
    it: 'Gira!',
    pronunciation: 'GI-ra',
    beginnerTag: Object.freeze({ en: 'Flip', yue: '反面' }),
    advancedPrompt: Object.freeze({
      it: 'Girala al momento giusto, quando è dorata!',
      en: 'Flip it at the right moment, when golden!',
      yue: '睇準金黃色嘅黃金時機反面！',
    }),
  }),
  [VERB_IDS.VERSA]: Object.freeze({
    id: VERB_IDS.VERSA,
    it: 'Versa!',
    pronunciation: 'VER-sa',
    beginnerTag: Object.freeze({ en: 'Pour', yue: '斟倒' }),
    advancedPrompt: Object.freeze({
      it: 'Versalo con cura fino alla linea d’oro!',
      en: 'Pour it carefully right to the golden line!',
      yue: '小心斟倒，啱啱到金色刻度線！',
    }),
  }),
  [VERB_IDS.SPOLVERA]: Object.freeze({
    id: VERB_IDS.SPOLVERA,
    it: 'Spolvera!',
    pronunciation: 'SPOL-ve-ra',
    beginnerTag: Object.freeze({ en: 'Sprinkle', yue: '撒上' }),
    advancedPrompt: Object.freeze({
      it: 'Spolvera in modo uniforme come uno chef!',
      en: 'Dust evenly across every zone like a chef!',
      yue: '好似大廚咁均勻灑滿每一個角落！',
    }),
  }),
});

export const DAYS = Object.freeze([
  Object.freeze({
    day: 1,
    title: Object.freeze({
      it: 'Giorno 1: Bar & Caffè',
      en: 'Day 1: Bar & Coffee Basics',
      yue: '第 1 日：意式咖啡吧入門',
    }),
    subtitle: Object.freeze({
      it: 'Espresso, cappuccino e spremuta per iniziare!',
      en: 'Start with Espresso, Cappuccino & Orange Juice — beginner glosses ON.',
      yue: '由濃縮咖啡、泡沫咖啡同鮮榨橙汁開始，附新手雙語提示。',
    }),
    dishPool: Object.freeze([DISH_IDS.ESPRESSO, DISH_IDS.CAPPUCCINO, DISH_IDS.SPREMUTA]),
    orderTarget: 5,
    durationSec: 150,
    patienceMul: 1.25,
  }),
  Object.freeze({
    day: 2,
    title: Object.freeze({
      it: 'Giorno 2: Pane & Antipasti',
      en: 'Day 2: Bread & Starters',
      yue: '第 2 日：麵包與前菜',
    }),
    subtitle: Object.freeze({
      it: 'Bruschetta al pomodoro e focaccia calda!',
      en: 'Serve Bruschetta & Rosemary Focaccia — beginner glosses ON.',
      yue: '學整意式蕃茄多士同迷迭香佛卡夏麵包，附新手雙語提示。',
    }),
    dishPool: Object.freeze([DISH_IDS.BRUSCHETTA, DISH_IDS.FOCACCIA, DISH_IDS.ESPRESSO]),
    orderTarget: 6,
    durationSec: 165,
    patienceMul: 1.15,
  }),
  Object.freeze({
    day: 3,
    title: Object.freeze({
      it: 'Giorno 3: Insalate & Taglieri',
      en: 'Day 3: Salads & Antipasto Boards',
      yue: '第 3 日：沙律與凍肉芝士拼盤',
    }),
    subtitle: Object.freeze({
      it: 'Caprese fresca e tagliere misto del mercato!',
      en: 'Caprese Salad & Tagliere join the counter (ring Scusi? for hints).',
      yue: '卡布里沙律同凍肉芝士拼盤登場（撳 Scusi? 鈴可睇提示）。',
    }),
    dishPool: Object.freeze([DISH_IDS.CAPRESE, DISH_IDS.TAGLIERE, DISH_IDS.BRUSCHETTA, DISH_IDS.SPREMUTA]),
    orderTarget: 6,
    durationSec: 175,
    patienceMul: 1.05,
  }),
  Object.freeze({
    day: 4,
    title: Object.freeze({
      it: 'Giorno 4: Padella & Uova',
      en: 'Day 4: Hot Skillet & Eggs',
      yue: '第 4 日：熱鑊煎蛋餅',
    }),
    subtitle: Object.freeze({
      it: 'Gira la frittata alle erbe e servi l’affogato!',
      en: 'Master the Herb Frittata flip and Coffee Affogato.',
      yue: '學識反轉香草煎蛋餅，配搭濃縮咖啡浸雪糕！',
    }),
    dishPool: Object.freeze([DISH_IDS.FRITTATA, DISH_IDS.AFFOGATO, DISH_IDS.FOCACCIA, DISH_IDS.CAPPUCCINO]),
    orderTarget: 7,
    durationSec: 185,
    patienceMul: 1.0,
  }),
  Object.freeze({
    day: 5,
    title: Object.freeze({
      it: 'Giorno 5: Primi Piatti',
      en: 'Day 5: Classic Pasta',
      yue: '第 5 日：經典意粉',
    }),
    subtitle: Object.freeze({
      it: 'Pasta al pomodoro e carbonara romana!',
      en: 'Three-step Tomato Pasta & Carbonara join the lunch rush!',
      yue: '三步驟蕃茄意粉同正宗卡邦尼意粉加入午市高峰！',
    }),
    dishPool: Object.freeze([DISH_IDS.PASTA, DISH_IDS.CARBONARA, DISH_IDS.CAPRESE, DISH_IDS.ESPRESSO]),
    orderTarget: 7,
    durationSec: 195,
    patienceMul: 0.96,
  }),
  Object.freeze({
    day: 6,
    title: Object.freeze({
      it: 'Giorno 6: Cucina Classica',
      en: 'Day 6: Classic Italian Kitchen',
      yue: '第 6 日：經典意式廚房',
    }),
    subtitle: Object.freeze({
      it: 'Risotto allo zafferano e piatti caldi del giorno!',
      en: 'Saffron Risotto joins the hot kitchen lineup!',
      yue: '藏紅花意式燉飯登場，考驗熱廚功力！',
    }),
    dishPool: Object.freeze([DISH_IDS.RISOTTO, DISH_IDS.CARBONARA, DISH_IDS.PASTA, DISH_IDS.FRITTATA, DISH_IDS.TAGLIERE]),
    orderTarget: 8,
    durationSec: 205,
    patienceMul: 0.92,
  }),
  Object.freeze({
    day: 7,
    title: Object.freeze({
      it: 'Giorno 7: Pasticceria & Dolci',
      en: 'Day 7: Desserts & Gelato',
      yue: '第 7 日：意式甜品屋',
    }),
    subtitle: Object.freeze({
      it: 'Tiramisù, panna cotta, cannoli siciliani e gelato!',
      en: 'Sweet showcase: Tiramisù, Panna Cotta, Cannoli & Gelato!',
      yue: '甜品大放送：提拉米蘇、奶凍、西西里脆卷同手工雪糕！',
    }),
    dishPool: Object.freeze([DISH_IDS.TIRAMISU, DISH_IDS.PANNA_COTTA, DISH_IDS.CANNOLI, DISH_IDS.GELATO, DISH_IDS.AFFOGATO]),
    orderTarget: 8,
    durationSec: 210,
    patienceMul: 0.9,
  }),
  Object.freeze({
    day: 8,
    title: Object.freeze({
      it: 'Giorno 8: Gran Mercato del Sole',
      en: 'Day 8: Grand Market Festival',
      yue: '第 8 日：太陽市集嘉年華',
    }),
    subtitle: Object.freeze({
      it: 'Tutti i 16 piatti del mercato in un solo turno!',
      en: 'All 16 Italian recipes in the grand festival rush!',
      yue: '全 16 款意式料理一齊上陣，挑戰太陽市集大高峰！',
    }),
    dishPool: DISH_LIST,
    orderTarget: 10,
    durationSec: 225,
    patienceMul: 0.86,
  }),
]);

export function getDayConfig(day) {
  const d = Math.max(1, Math.floor(Number(day) || 1));
  if (d <= DAYS_TOTAL) {
    return DAYS[d - 1];
  }
  const extra = d - DAYS_TOTAL;
  return Object.freeze({
    day: d,
    endless: true,
    title: Object.freeze({
      it: `Mercato Infinito — Giorno ${d}`,
      en: `Endless Market — Day ${d}`,
      yue: `無盡市集 — 第 ${d} 日`,
    }),
    subtitle: Object.freeze({
      it: 'Tutti i 16 piatti del mercato, ritmo sempre più vivace!',
      en: 'All 16 recipes with livelier market pace!',
      yue: '全 16 款菜式供應，市集節奏越嚟越快！',
    }),
    dishPool: DISH_LIST,
    orderTarget: 10 + Math.min(6, extra),
    durationSec: 225,
    patienceMul: Math.max(0.7, 0.84 - extra * 0.03),
  });
}

export const UPGRADES = Object.freeze({
  [UPGRADE_IDS.FAST_MOKA]: Object.freeze({
    id: UPGRADE_IDS.FAST_MOKA,
    cost: 18,
    name: Object.freeze({
      it: 'Moka Rapida',
      en: 'Brass Moka Pot',
      yue: '快速銅摩卡壺',
    }),
    desc: Object.freeze({
      it: '+15% pazienza clienti sugli ordini.',
      en: '+15% customer patience on all orders.',
      yue: '所有客人耐性 +15%。',
    }),
  }),
  [UPGRADE_IDS.SHARP_KNIFE]: Object.freeze({
    id: UPGRADE_IDS.SHARP_KNIFE,
    cost: 24,
    name: Object.freeze({
      it: 'Coltello Affilato',
      en: 'Chef’s Knife',
      yue: '鋒利主廚刀',
    }),
    desc: Object.freeze({
      it: '+8 punti bonus in ogni passaggio di cucina.',
      en: '+8 bonus score on every cooking step.',
      yue: '每個烹飪步驟額外加 8 分。',
    }),
  }),
  [UPGRADE_IDS.WARM_BELL]: Object.freeze({
    id: UPGRADE_IDS.WARM_BELL,
    cost: 20,
    name: Object.freeze({
      it: 'Campanello Cortese',
      en: 'Warm Brass Bell',
      yue: '親切黃銅鈴',
    }),
    desc: Object.freeze({
      it: '“Scusi?” ridà un po’ di pazienza al cliente.',
      en: 'Ringing “Scusi?” restores a bit of customer patience.',
      yue: '按「Scusi?」鈴可回復少許客人耐性。',
    }),
  }),
  [UPGRADE_IDS.GOLDEN_APRON]: Object.freeze({
    id: UPGRADE_IDS.GOLDEN_APRON,
    cost: 32,
    name: Object.freeze({
      it: 'Grembiule d’Oro',
      en: 'Golden Apron',
      yue: '金色圍裙',
    }),
    desc: Object.freeze({
      it: '+25% mance sui piatti serviti con Perfetto!',
      en: '+25% tips on Perfetto! dishes.',
      yue: '「Perfetto!」菜式貼士增加 25%。',
    }),
  }),
});

const CUSTOMER_PROFILES = Object.freeze({
  [CUSTOMER_ARCHETYPES.NONNA]: Object.freeze({
    archetype: CUSTOMER_ARCHETYPES.NONNA,
    names: Object.freeze(['Nonna Giulia', 'Nonna Rosa']),
    praise: Object.freeze([
      'Che meraviglia! Proprio come una volta!',
      'Bravissimo, tesoro! Buonissimo!',
      'Perfetto! Mi scalda il cuore!',
    ]),
    angry: Object.freeze([
      'Madonna mia, che attesa! Vado via!',
      'Troppo lento, caro mio! Peccato!',
    ]),
  }),
  [CUSTOMER_ARCHETYPES.STUDENTE]: Object.freeze({
    archetype: CUSTOMER_ARCHETYPES.STUDENTE,
    names: Object.freeze(['Marco', 'Luca']),
    praise: Object.freeze([
      'Fantastico! Grazie mille!',
      'Buonissimo! Ci vediamo domani!',
      'Perfetto! Proprio quello che mi serviva!',
    ]),
    angry: Object.freeze([
      'Scusa, ho lezione tra poco! Devo scappare!',
      'Troppo tempo! Magari un’altra volta!',
    ]),
  }),
  [CUSTOMER_ARCHETYPES.TURISTA]: Object.freeze({
    archetype: CUSTOMER_ARCHETYPES.TURISTA,
    names: Object.freeze(['Chiara', 'Sofia']),
    praise: Object.freeze([
      'Delizioso! Viva la cucina italiana!',
      'Squisito! Grazie di cuore!',
      'Che bontà! Meraviglioso!',
    ]),
    angry: Object.freeze([
      'Oh no, il treno parte! Mi dispiace!',
      'Troppa attesa, peccato!',
    ]),
  }),
  [CUSTOMER_ARCHETYPES.SIGNORE]: Object.freeze({
    archetype: CUSTOMER_ARCHETYPES.SIGNORE,
    names: Object.freeze(['Signor Rossi', 'Signor Conti']),
    praise: Object.freeze([
      'Eccellente! Complimenti allo chef!',
      'Molto bene, grazie davvero!',
      'Impeccabile! Alla prossima!',
    ]),
    angry: Object.freeze([
      'Non ho tutto il giorno! Arrivederci!',
      'Inaccettabile questa attesa!',
    ]),
  }),
  [CUSTOMER_ARCHETYPES.CHEF]: Object.freeze({
    archetype: CUSTOMER_ARCHETYPES.CHEF,
    names: Object.freeze(['Chef Lorenzo', 'Chef Matteo']),
    praise: Object.freeze([
      'A regola d’arte! Chapeau!',
      'Ottima tecnica! Bravo!',
      'Equilibrio perfetto! Complimenti!',
    ]),
    angry: Object.freeze([
      'La cucina dorme oggi? Peccato!',
      'Troppo lento per un vero mercato!',
    ]),
  }),
});

const ORDER_TEMPLATES = Object.freeze({
  [DISH_IDS.ESPRESSO]: Object.freeze([
    Object.freeze({
      it: 'Buongiorno! Un caffè espresso, per favore.',
      clarifierIt: 'Un caffè espresso caldo, per favore!',
      hintEn: 'Good morning! One espresso, please.',
      hintYue: '早晨！唔該要一杯意式濃縮咖啡。',
      vocabIds: Object.freeze(['buongiorno', 'espresso', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Buongiorno', en: 'Good morning', yue: '早晨' }),
        Object.freeze({ it: 'Un caffè espresso', en: 'One espresso', yue: '一杯濃縮咖啡' }),
        Object.freeze({ it: 'per favore', en: 'please', yue: '唔該' }),
      ]),
    }),
    Object.freeze({
      it: 'Salve! Vorrei un espresso veloce.',
      clarifierIt: 'Solo un caffè espresso, grazie!',
      hintEn: 'Hello! I would like a quick espresso.',
      hintYue: '你好！我想要一杯快手濃縮咖啡。',
      vocabIds: Object.freeze(['salve', 'vorrei', 'espresso']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Salve', en: 'Hello', yue: '你好' }),
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'un espresso', en: 'an espresso', yue: '一杯濃縮咖啡' }),
      ]),
    }),
  ]),

  [DISH_IDS.CAPPUCCINO]: Object.freeze([
    Object.freeze({
      it: 'Buongiorno! Un cappuccino con cacao, per favore.',
      clarifierIt: 'Un cappuccino caldo con una spolverata di cacao!',
      hintEn: 'Good morning! A cappuccino with cocoa, please.',
      hintYue: '早晨！唔該要一杯加可可粉嘅泡沫咖啡。',
      vocabIds: Object.freeze(['buongiorno', 'cappuccino', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Buongiorno', en: 'Good morning', yue: '早晨' }),
        Object.freeze({ it: 'Un cappuccino', en: 'A cappuccino', yue: '一杯泡沫咖啡' }),
        Object.freeze({ it: 'con cacao', en: 'with cocoa', yue: '加可可粉' }),
      ]),
    }),
    Object.freeze({
      it: 'Ciao! Vorrei un bel cappuccino schiumoso.',
      clarifierIt: 'Cappuccino: versa il caffè e spolvera il cacao!',
      hintEn: 'Hi! I would like a nice foamy cappuccino.',
      hintYue: '嗨！我想要一杯多泡嘅泡沫咖啡。',
      vocabIds: Object.freeze(['vorrei', 'cappuccino', 'versa', 'spolvera']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'un cappuccino', en: 'a cappuccino', yue: '一杯泡沫咖啡' }),
        Object.freeze({ it: 'schiumoso', en: 'foamy', yue: '多奶泡' }),
      ]),
    }),
  ]),

  [DISH_IDS.SPREMUTA]: Object.freeze([
    Object.freeze({
      it: 'Buongiorno! Una spremuta d’arancia fresca, per favore.',
      clarifierIt: 'Succo d’arancia fresco: taglia e versa!',
      hintEn: 'Good morning! A fresh orange juice, please.',
      hintYue: '早晨！唔該要一杯鮮榨橙汁。',
      vocabIds: Object.freeze(['buongiorno', 'spremuta', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Una spremuta', en: 'A fresh juice', yue: '一杯鮮榨汁' }),
        Object.freeze({ it: 'd’arancia', en: 'of orange', yue: '橙汁' }),
        Object.freeze({ it: 'fresca', en: 'fresh', yue: '新鮮' }),
      ]),
    }),
    Object.freeze({
      it: 'Salve! Mi fa una spremuta d’arancia?',
      clarifierIt: 'Una spremuta d’arancia dolce!',
      hintEn: 'Hello! Could you make me an orange juice?',
      hintYue: '你好！可唔可以幫我榨杯橙汁？',
      vocabIds: Object.freeze(['salve', 'spremuta', 'taglia', 'versa']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Mi fa', en: 'Make me', yue: '幫我整' }),
        Object.freeze({ it: 'una spremuta', en: 'a fresh juice', yue: '一杯鮮榨汁' }),
        Object.freeze({ it: 'd’arancia', en: 'orange', yue: '橙' }),
      ]),
    }),
  ]),

  [DISH_IDS.AFFOGATO]: Object.freeze([
    Object.freeze({
      it: 'Salve! Vorrei un affogato al caffè, per favore.',
      clarifierIt: 'Gelato alla vaniglia con caffè caldo versato sopra!',
      hintEn: 'Hello! I would like a coffee affogato, please.',
      hintYue: '你好！唔該要一份濃縮咖啡浸雪糕。',
      vocabIds: Object.freeze(['salve', 'vorrei', 'affogato']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'un affogato', en: 'an affogato', yue: '一份咖啡浸雪糕' }),
        Object.freeze({ it: 'al caffè', en: 'with coffee', yue: '配咖啡' }),
      ]),
    }),
    Object.freeze({
      it: 'Ciao! Prendo un affogato al caffè!',
      clarifierIt: 'Affogato: versa l’espresso sul gelato e spolvera!',
      hintEn: 'Hi! I’ll have a coffee affogato!',
      hintYue: '嗨！我要一份濃縮咖啡浸雪糕！',
      vocabIds: Object.freeze(['prendo', 'affogato', 'versa']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Prendo', en: 'I’ll have', yue: '我要' }),
        Object.freeze({ it: 'un affogato', en: 'an affogato', yue: '一份咖啡浸雪糕' }),
        Object.freeze({ it: 'al caffè', en: 'with coffee', yue: '配咖啡' }),
      ]),
    }),
  ]),

  [DISH_IDS.BRUSCHETTA]: Object.freeze([
    Object.freeze({
      it: 'Buongiorno! Vorrei una bruschetta al pomodoro.',
      clarifierIt: 'Una bruschetta con pomodori e olio!',
      hintEn: 'Good morning! I would like a tomato bruschetta.',
      hintYue: '早晨！我想要一份意式蕃茄多士。',
      vocabIds: Object.freeze(['buongiorno', 'vorrei', 'bruschetta']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Buongiorno', en: 'Good morning', yue: '早晨' }),
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'bruschetta al pomodoro', en: 'tomato bruschetta', yue: '意式蕃茄多士' }),
      ]),
    }),
    Object.freeze({
      it: 'Salve! Mi dia una bruschetta fresca, per favore.',
      clarifierIt: 'Pane tostato e pomodoro: una bruschetta!',
      hintEn: 'Hello! Give me a fresh bruschetta, please.',
      hintYue: '你好！唔該俾份新鮮蕃茄多士我。',
      vocabIds: Object.freeze(['mi_dia', 'bruschetta', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Mi dia', en: 'Give me', yue: '請俾我' }),
        Object.freeze({ it: 'una bruschetta', en: 'a bruschetta', yue: '一份蕃茄多士' }),
        Object.freeze({ it: 'per favore', en: 'please', yue: '唔該' }),
      ]),
    }),
  ]),

  [DISH_IDS.CAPRESE]: Object.freeze([
    Object.freeze({
      it: 'Buongiorno! Vorrei un’insalata caprese, per favore.',
      clarifierIt: 'Pomodoro, mozzarella e basilico: una caprese!',
      hintEn: 'Good morning! I would like a Caprese salad, please.',
      hintYue: '早晨！唔該要一份卡布里蕃茄芝士沙律。',
      vocabIds: Object.freeze(['vorrei', 'caprese', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'un’insalata caprese', en: 'a Caprese salad', yue: '一份卡布里沙律' }),
        Object.freeze({ it: 'per favore', en: 'please', yue: '唔該' }),
      ]),
    }),
    Object.freeze({
      it: 'Salve! Prendo una caprese fresca con olio d’oliva.',
      clarifierIt: 'Caprese: taglia, versa l’olio e spolvera l’origano!',
      hintEn: 'Hello! I’ll have a fresh Caprese with olive oil.',
      hintYue: '你好！我要一份淋橄欖油嘅卡布里沙律。',
      vocabIds: Object.freeze(['prendo', 'caprese', 'taglia', 'versa']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Prendo', en: 'I’ll have', yue: '我要' }),
        Object.freeze({ it: 'una caprese', en: 'a Caprese salad', yue: '一份卡布里沙律' }),
        Object.freeze({ it: 'olio d’oliva', en: 'olive oil', yue: '橄欖油' }),
      ]),
    }),
  ]),

  [DISH_IDS.TAGLIERE]: Object.freeze([
    Object.freeze({
      it: 'Buonasera! Un tagliere misto, per favore.',
      clarifierIt: 'Un tagliere di salumi e formaggi!',
      hintEn: 'Good evening! An antipasto board, please.',
      hintYue: '晚上好！唔該要一份意式凍肉芝士拼盤。',
      vocabIds: Object.freeze(['buonasera', 'tagliere', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Buonasera', en: 'Good evening', yue: '晚上好' }),
        Object.freeze({ it: 'Un tagliere misto', en: 'An antipasto board', yue: '一份凍肉芝士拼盤' }),
        Object.freeze({ it: 'per favore', en: 'please', yue: '唔該' }),
      ]),
    }),
    Object.freeze({
      it: 'Salve! Vorrei un bel tagliere da condividere.',
      clarifierIt: 'Tagliere misto: affetta e spolvera l’origano!',
      hintEn: 'Hello! I would like a nice antipasto board to share.',
      hintYue: '你好！想要一份凍肉芝士拼盤開心 share。',
      vocabIds: Object.freeze(['vorrei', 'tagliere', 'taglia', 'spolvera']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'un tagliere', en: 'an antipasto board', yue: '一份凍肉芝士拼盤' }),
        Object.freeze({ it: 'da condividere', en: 'to share', yue: '一齊 share' }),
      ]),
    }),
  ]),

  [DISH_IDS.FOCACCIA]: Object.freeze([
    Object.freeze({
      it: 'Buongiorno! Mi dia una focaccia al rosmarino.',
      clarifierIt: 'Focaccia calda con olio e rosmarino!',
      hintEn: 'Good morning! Give me a rosemary focaccia.',
      hintYue: '早晨！請俾我一份迷迭香佛卡夏麵包。',
      vocabIds: Object.freeze(['mi_dia', 'focaccia', 'buongiorno']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Mi dia', en: 'Give me', yue: '請俾我' }),
        Object.freeze({ it: 'una focaccia', en: 'a focaccia', yue: '一份佛卡夏麵包' }),
        Object.freeze({ it: 'al rosmarino', en: 'with rosemary', yue: '配迷迭香' }),
      ]),
    }),
    Object.freeze({
      it: 'Ciao! Vorrei una focaccia calda con olio d’oliva.',
      clarifierIt: 'Focaccia: versa l’olio e spolvera il rosmarino!',
      hintEn: 'Hi! I would like a warm focaccia with olive oil.',
      hintYue: '嗨！我想要一份熱辣辣嘅橄欖油佛卡夏。',
      vocabIds: Object.freeze(['vorrei', 'focaccia', 'versa', 'spolvera']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'focaccia calda', en: 'warm focaccia', yue: '熱佛卡夏麵包' }),
        Object.freeze({ it: 'olio d’oliva', en: 'olive oil', yue: '橄欖油' }),
      ]),
    }),
  ]),

  [DISH_IDS.FRITTATA]: Object.freeze([
    Object.freeze({
      it: 'Buongiorno! Vorrei una frittata alle erbe.',
      clarifierIt: 'Una frittata calda con erbe fresche!',
      hintEn: 'Good morning! I would like an herb frittata.',
      hintYue: '早晨！我想要一份香草意式煎蛋餅。',
      vocabIds: Object.freeze(['vorrei', 'frittata', 'gira']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'una frittata', en: 'a frittata', yue: '一份煎蛋餅' }),
        Object.freeze({ it: 'alle erbe', en: 'with herbs', yue: '配香草' }),
      ]),
    }),
    Object.freeze({
      it: 'Ciao! Mi prepara una frittata alle erbe, per favore?',
      clarifierIt: 'Frittata alle erbe: trita le erbe e gira in padella!',
      hintEn: 'Hi! Could you prepare an herb frittata for me, please?',
      hintYue: '嗨！唔該幫我整份香草煎蛋餅好嗎？',
      vocabIds: Object.freeze(['frittata', 'per_favore', 'taglia', 'gira']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Mi prepara', en: 'Prepare for me', yue: '幫我整' }),
        Object.freeze({ it: 'frittata alle erbe', en: 'herb frittata', yue: '香草煎蛋餅' }),
        Object.freeze({ it: 'per favore', en: 'please', yue: '唔該' }),
      ]),
    }),
  ]),

  [DISH_IDS.PASTA]: Object.freeze([
    Object.freeze({
      it: 'Buongiorno! Un piatto di pasta al pomodoro, per favore.',
      clarifierIt: 'Pasta al pomodoro con basilico e parmigiano!',
      hintEn: 'Good morning! A plate of tomato pasta, please.',
      hintYue: '早晨！唔該要一碟意式蕃茄意粉。',
      vocabIds: Object.freeze(['buongiorno', 'pasta', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Un piatto di', en: 'A plate of', yue: '一碟' }),
        Object.freeze({ it: 'pasta al pomodoro', en: 'tomato pasta', yue: '蕃茄意粉' }),
        Object.freeze({ it: 'per favore', en: 'please', yue: '唔該' }),
      ]),
    }),
    Object.freeze({
      it: 'Salve! Vorrei la pasta al pomodoro della casa.',
      clarifierIt: 'Pasta al pomodoro: taglia, mescola il sugo e spolvera!',
      hintEn: 'Hello! I would like the house tomato pasta.',
      hintYue: '你好！我想要招牌蕃茄意粉。',
      vocabIds: Object.freeze(['vorrei', 'pasta', 'mescola', 'spolvera']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'pasta al pomodoro', en: 'tomato pasta', yue: '蕃茄意粉' }),
        Object.freeze({ it: 'della casa', en: 'of the house', yue: '招牌' }),
      ]),
    }),
  ]),

  [DISH_IDS.CARBONARA]: Object.freeze([
    Object.freeze({
      it: 'Buonasera! Vorrei una pasta alla carbonara, per favore.',
      clarifierIt: 'Carbonara classica con guanciale, uovo e pecorino!',
      hintEn: 'Good evening! I would like a pasta alla carbonara, please.',
      hintYue: '晚上好！唔該要一碟正宗卡邦尼意粉。',
      vocabIds: Object.freeze(['buonasera', 'vorrei', 'carbonara']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Buonasera', en: 'Good evening', yue: '晚上好' }),
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'pasta alla carbonara', en: 'carbonara pasta', yue: '卡邦尼意粉' }),
      ]),
    }),
    Object.freeze({
      it: 'Ciao! Prendo una carbonara con tanto pecorino!',
      clarifierIt: 'Carbonara: taglia il guanciale, mescola e spolvera!',
      hintEn: 'Hi! I’ll have a carbonara with lots of pecorino!',
      hintYue: '嗨！我要一碟多芝士嘅卡邦尼意粉！',
      vocabIds: Object.freeze(['prendo', 'carbonara', 'mescola', 'spolvera']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Prendo', en: 'I’ll have', yue: '我要' }),
        Object.freeze({ it: 'una carbonara', en: 'a carbonara', yue: '一碟卡邦尼意粉' }),
        Object.freeze({ it: 'con tanto pecorino', en: 'with lots of pecorino', yue: '加多啲羊奶芝士' }),
      ]),
    }),
  ]),

  [DISH_IDS.RISOTTO]: Object.freeze([
    Object.freeze({
      it: 'Buonasera! Vorrei un risotto allo zafferano, per favore.',
      clarifierIt: 'Risotto dorato allo zafferano con parmigiano!',
      hintEn: 'Good evening! I would like a saffron risotto, please.',
      hintYue: '晚上好！唔該要一碟藏紅花意式燉飯。',
      vocabIds: Object.freeze(['buonasera', 'vorrei', 'risotto']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'un risotto', en: 'a risotto', yue: '一碟意式燉飯' }),
        Object.freeze({ it: 'allo zafferano', en: 'with saffron', yue: '配藏紅花' }),
      ]),
    }),
    Object.freeze({
      it: 'Salve! Mi prepara il risotto allo zafferano?',
      clarifierIt: 'Risotto: versa il brodo, mescola e spolvera il parmigiano!',
      hintEn: 'Hello! Could you prepare the saffron risotto for me?',
      hintYue: '你好！唔該幫我整碟藏紅花燉飯好嗎？',
      vocabIds: Object.freeze(['salve', 'risotto', 'versa', 'mescola']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Mi prepara', en: 'Prepare for me', yue: '幫我整' }),
        Object.freeze({ it: 'il risotto', en: 'the risotto', yue: '意式燉飯' }),
        Object.freeze({ it: 'allo zafferano', en: 'with saffron', yue: '藏紅花' }),
      ]),
    }),
  ]),

  [DISH_IDS.TIRAMISU]: Object.freeze([
    Object.freeze({
      it: 'Salve! Vorrei un tiramisù della casa, per favore.',
      clarifierIt: 'Un tiramisù con caffè, mascarpone e cacao!',
      hintEn: 'Hello! I would like a house tiramisù, please.',
      hintYue: '你好！唔該要一份招牌提拉米蘇。',
      vocabIds: Object.freeze(['vorrei', 'tiramisu', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'un tiramisù', en: 'a tiramisù', yue: '一份提拉米蘇' }),
        Object.freeze({ it: 'per favore', en: 'please', yue: '唔該' }),
      ]),
    }),
    Object.freeze({
      it: 'Ciao! Per finire, prendo un tiramisù!',
      clarifierIt: 'Tiramisù: versa il caffè, mescola e spolvera il cacao!',
      hintEn: 'Hi! To finish, I’ll have a tiramisù!',
      hintYue: '嗨！甜品我要一份提拉米蘇！',
      vocabIds: Object.freeze(['prendo', 'tiramisu', 'versa', 'mescola']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Per finire', en: 'To finish', yue: '最後/甜品' }),
        Object.freeze({ it: 'prendo', en: 'I’ll have', yue: '我要' }),
        Object.freeze({ it: 'un tiramisù', en: 'a tiramisù', yue: '一份提拉米蘇' }),
      ]),
    }),
  ]),

  [DISH_IDS.PANNA_COTTA]: Object.freeze([
    Object.freeze({
      it: 'Buonasera! Vorrei una panna cotta ai frutti di bosco.',
      clarifierIt: 'Panna cotta dolce con salsa ai frutti di bosco!',
      hintEn: 'Good evening! I would like a berry panna cotta.',
      hintYue: '晚上好！我想要一份雜莓意式奶凍。',
      vocabIds: Object.freeze(['buonasera', 'vorrei', 'panna_cotta']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'una panna cotta', en: 'a panna cotta', yue: '一份意式奶凍' }),
        Object.freeze({ it: 'ai frutti di bosco', en: 'with berries', yue: '配雜莓' }),
      ]),
    }),
    Object.freeze({
      it: 'Ciao! Come dolce, prendo una panna cotta!',
      clarifierIt: 'Panna cotta: mescola la crema e versa la salsa!',
      hintEn: 'Hi! For dessert, I’ll have a panna cotta!',
      hintYue: '嗨！甜品我要一份意式奶凍！',
      vocabIds: Object.freeze(['dolce', 'prendo', 'panna_cotta']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Come dolce', en: 'For dessert', yue: '甜品' }),
        Object.freeze({ it: 'prendo', en: 'I’ll have', yue: '我要' }),
        Object.freeze({ it: 'una panna cotta', en: 'a panna cotta', yue: '一份意式奶凍' }),
      ]),
    }),
  ]),

  [DISH_IDS.CANNOLI]: Object.freeze([
    Object.freeze({
      it: 'Salve! Mi dia due cannoli siciliani, per favore.',
      clarifierIt: 'Cannoli croccanti con ricotta dolce e pistacchio!',
      hintEn: 'Hello! Give me Sicilian cannoli, please.',
      hintYue: '你好！請俾我一份西西里忌廉脆卷。',
      vocabIds: Object.freeze(['mi_dia', 'cannoli', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Mi dia', en: 'Give me', yue: '請俾我' }),
        Object.freeze({ it: 'cannoli siciliani', en: 'Sicilian cannoli', yue: '西西里忌廉脆卷' }),
        Object.freeze({ it: 'per favore', en: 'please', yue: '唔該' }),
      ]),
    }),
    Object.freeze({
      it: 'Ciao! Vorrei dei cannoli siciliani con ricotta!',
      clarifierIt: 'Cannoli: mescola la ricotta e spolvera lo zucchero!',
      hintEn: 'Hi! I would like Sicilian cannoli with ricotta!',
      hintYue: '嗨！我想要瑞可塔芝士餡西西里脆卷！',
      vocabIds: Object.freeze(['vorrei', 'cannoli', 'mescola', 'spolvera']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'cannoli siciliani', en: 'Sicilian cannoli', yue: '西西里脆卷' }),
        Object.freeze({ it: 'con ricotta', en: 'with ricotta', yue: '配瑞可塔芝士' }),
      ]),
    }),
  ]),

  [DISH_IDS.GELATO]: Object.freeze([
    Object.freeze({
      it: 'Buongiorno! Vorrei un gelato artigianale, per favore.',
      clarifierIt: 'Un cono di gelato fresco con nocciole!',
      hintEn: 'Good morning! I would like an artisan gelato, please.',
      hintYue: '早晨！唔該要一杯手工意式雪糕。',
      vocabIds: Object.freeze(['vorrei', 'gelato', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'un gelato', en: 'a gelato', yue: '一杯意式雪糕' }),
        Object.freeze({ it: 'artigianale', en: 'artisan', yue: '手工製作' }),
      ]),
    }),
    Object.freeze({
      it: 'Ciao! Prendo un bel gelato al pistacchio!',
      clarifierIt: 'Gelato: gira la spatola e spolvera le nocciole!',
      hintEn: 'Hi! I’ll have a nice pistachio gelato!',
      hintYue: '嗨！我要一杯開心果手工雪糕！',
      vocabIds: Object.freeze(['prendo', 'gelato', 'gira', 'spolvera']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Prendo', en: 'I’ll have', yue: '我要' }),
        Object.freeze({ it: 'un gelato', en: 'a gelato', yue: '一杯雪糕' }),
        Object.freeze({ it: 'al pistacchio', en: 'pistachio', yue: '開心果味' }),
      ]),
    }),
  ]),

  // ── 8 NEW REGIONAL DISH ORDERS (24 TOTAL) ────────────────────
  [DISH_IDS.BICERIN]: Object.freeze([
    Object.freeze({
      it: 'Buongiorno! Vorrei un bicerin torinese, per favore.',
      clarifierIt: 'Caffè, cioccolata calda e crema di latte a strati!',
      hintEn: 'Good morning! I would like a Turin bicerin, please.',
      hintYue: '早晨！唔該我想要一杯都靈三層朱古力咖啡。',
      vocabIds: Object.freeze(['buongiorno', 'vorrei', 'bicerin']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'un bicerin', en: 'a bicerin', yue: '一杯三層朱古力咖啡' }),
        Object.freeze({ it: 'torinese', en: 'Turin-style', yue: '都靈風味' }),
      ]),
    }),
  ]),
  [DISH_IDS.SPRITZ]: Object.freeze([
    Object.freeze({
      it: 'Buonasera! Uno Spritz veneziano con arancia, per favore.',
      clarifierIt: 'Taglia l’arancia e versa lo Spritz frizzante!',
      hintEn: 'Good evening! A Venetian Spritz with orange, please.',
      hintYue: '晚上好！唔該要一杯配橙片嘅威尼斯氣泡特飲。',
      vocabIds: Object.freeze(['buonasera', 'spritz', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Buonasera', en: 'Good evening', yue: '晚上好' }),
        Object.freeze({ it: 'Uno Spritz', en: 'A Spritz', yue: '一杯氣泡特飲' }),
        Object.freeze({ it: 'con arancia', en: 'with orange', yue: '配鮮橙' }),
      ]),
    }),
  ]),
  [DISH_IDS.ARANCINI]: Object.freeze([
    Object.freeze({
      it: 'Salve! Vorrei degli arancini siciliani caldi!',
      clarifierIt: 'Arancini di riso croccanti: mescola e gira!',
      hintEn: 'Hello! I would like some hot Sicilian arancini!',
      hintYue: '你好！我想要熱辣辣嘅西西里炸飯糰！',
      vocabIds: Object.freeze(['salve', 'vorrei', 'arancini']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'arancini siciliani', en: 'Sicilian arancini', yue: '西西里炸飯糰' }),
        Object.freeze({ it: 'caldi', en: 'hot', yue: '熱辣辣' }),
      ]),
    }),
  ]),
  [DISH_IDS.VITELLO_TONNATO]: Object.freeze([
    Object.freeze({
      it: 'Buonasera! Prendo un vitello tonnato, per favore.',
      clarifierIt: 'Vitello sottile con salsa tonnata e capperi!',
      hintEn: 'Good evening! I’ll have a vitello tonnato, please.',
      hintYue: '晚上好！唔該我要一份吞拿魚醬小牛肉。',
      vocabIds: Object.freeze(['buonasera', 'prendo', 'vitello_tonnato']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Prendo', en: 'I’ll have', yue: '我要' }),
        Object.freeze({ it: 'un vitello tonnato', en: 'a vitello tonnato', yue: '一份吞拿魚醬小牛肉' }),
        Object.freeze({ it: 'per favore', en: 'please', yue: '唔該' }),
      ]),
    }),
  ]),
  [DISH_IDS.RIBOLLITA]: Object.freeze([
    Object.freeze({
      it: 'Buongiorno! Vorrei una ribollita toscana calda.',
      clarifierIt: 'Zuppa di cavolo nero, fagioli e olio nuovo!',
      hintEn: 'Good morning! I would like a warm Tuscan ribollita.',
      hintYue: '早晨！我想要一碗熱騰騰嘅托斯卡納蔬菜麵包濃湯。',
      vocabIds: Object.freeze(['buongiorno', 'vorrei', 'ribollita']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'una ribollita', en: 'a ribollita soup', yue: '一碗蔬菜麵包濃湯' }),
        Object.freeze({ it: 'toscana', en: 'Tuscan', yue: '托斯卡納式' }),
      ]),
    }),
  ]),
  [DISH_IDS.BISTECCA]: Object.freeze([
    Object.freeze({
      it: 'Buonasera! Vorrei una bistecca alla fiorentina!',
      clarifierIt: 'Bistecca sulla griglia: gira e spolvera sale grosso!',
      hintEn: 'Good evening! I would like a Florentine steak!',
      hintYue: '晚上好！我想要一份佛羅倫斯炭烤大牛扒！',
      vocabIds: Object.freeze(['buonasera', 'vorrei', 'bistecca']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'una bistecca', en: 'a steak', yue: '一份牛扒' }),
        Object.freeze({ it: 'alla fiorentina', en: 'Florentine-style', yue: '佛羅倫斯式' }),
      ]),
    }),
  ]),
  [DISH_IDS.CANTUCCI]: Object.freeze([
    Object.freeze({
      it: 'Salve! Mi dia dei cantucci alle mandorle, per favore.',
      clarifierIt: 'Biscotti croccanti di Firenze: taglia e spolvera!',
      hintEn: 'Hello! Give me some almond cantucci, please.',
      hintYue: '你好！請俾我一份杏仁脆餅，唔該。',
      vocabIds: Object.freeze(['mi_dia', 'cantucci', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Mi dia', en: 'Give me', yue: '請俾我' }),
        Object.freeze({ it: 'dei cantucci', en: 'some cantucci', yue: '一份杏仁脆餅' }),
        Object.freeze({ it: 'alle mandorle', en: 'with almonds', yue: '配杏仁' }),
      ]),
    }),
  ]),
  [DISH_IDS.GIANDUIOTTO]: Object.freeze([
    Object.freeze({
      it: 'Ciao! Vorrei un gianduiotto piemontese, per favore.',
      clarifierIt: 'Cioccolato alle nocciole di Torino: mescola e spolvera!',
      hintEn: 'Hi! I would like a Piedmontese gianduiotto, please.',
      hintYue: '嗨！唔該我想要一份都靈榛子朱古力。',
      vocabIds: Object.freeze(['vorrei', 'gianduiotto', 'per_favore']),
      glossTokens: Object.freeze([
        Object.freeze({ it: 'Vorrei', en: 'I would like', yue: '我想要' }),
        Object.freeze({ it: 'un gianduiotto', en: 'a gianduiotto', yue: '一份榛子朱古力' }),
        Object.freeze({ it: 'piemontese', en: 'Piedmontese', yue: '皮埃蒙特風味' }),
      ]),
    }),
  ]),
});

// Deterministic hash PRNG (mulberry32)
function mulberry32(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(list, rng) {
  return list[Math.floor(rng() * list.length) % list.length];
}

export function getCustomerNameForArchetype(archetype, index = 0) {
  const profile = CUSTOMER_PROFILES[archetype] || CUSTOMER_PROFILES[CUSTOMER_ARCHETYPES.NONNA];
  const idx = Math.abs(Math.floor(Number(index) || 0)) % profile.names.length;
  return profile.names[idx];
}

export function generateOrder(day, seed, orderIndex, allowedDishIds = null, regionId = null) {
  const cfg = getDayConfig(day);
  const region = regionId ? getRegion(regionId) : null;
  const mixedSeed = ((Number(seed) || 1337) * 2654435761) ^ ((Number(day) || 1) * 97) ^ ((Number(orderIndex) || 0) * 1931);
  const rng = mulberry32(mixedSeed >>> 0);

  const pool = Array.isArray(allowedDishIds) && allowedDishIds.length > 0
    ? allowedDishIds
    : (region ? region.dishes : cfg.dishPool);
  const dishId = pool[(Number(orderIndex) + Math.floor(rng() * pool.length)) % pool.length];
  const archetypes = Object.values(CUSTOMER_ARCHETYPES);
  const archetype = pick(archetypes, rng);
  const profile = CUSTOMER_PROFILES[archetype];
  const templates = ORDER_TEMPLATES[dishId] || ORDER_TEMPLATES[DISH_IDS.ESPRESSO];
  const tpl = pick(templates, rng);

  let italianLine = tpl.it;
  if (region && Number(orderIndex) === 0) {
    const rest = tpl.it.replace(/^(Buongiorno|Buonasera|Salve|Ciao)!\s*/i, '');
    italianLine = `${region.greetingIt} ${rest}`;
  }

  return {
    id: `ord_d${cfg.day}_${orderIndex}_${Math.floor(rng() * 10000)}`,
    dishId,
    regionId: region ? region.id : null,
    archetype,
    customerName: pick(profile.names, rng),
    italianLine,
    clarifierIt: tpl.clarifierIt,
    hintEn: tpl.hintEn,
    hintYue: tpl.hintYue,
    beginnerGloss: {
      en: tpl.hintEn,
      yue: tpl.hintYue,
    },
    glossTokens: tpl.glossTokens.map((tok) => ({ ...tok })),
    praiseIt: pick(profile.praise, rng),
    angryIt: pick(profile.angry, rng),
    vocabIds: [...tpl.vocabIds],
  };
}

export const QUADERNO_ENTRIES = Object.freeze([
  // ── 16 Dishes ────────────────────────────────────────────────
  Object.freeze({
    id: 'espresso',
    it: 'Caffè espresso',
    en: 'Espresso coffee',
    yue: '意式濃縮咖啡',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Masculine noun (“un caffè”). In Italy, asking for “un caffè” always means espresso.',
      yue: '陽性名詞（un caffè）。喺意大利講「un caffè」預設就係濃縮咖啡。',
      it: 'Nome maschile: “un caffè”. In Italia indica sempre l’espresso.',
    }),
  }),
  Object.freeze({
    id: 'cappuccino',
    it: 'Cappuccino',
    en: 'Cappuccino',
    yue: '泡沫咖啡',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Named after the Capuchin friars’ brown robes. Traditionally drunk in the morning in Italy.',
      yue: '名字源自卡布奇諾修士嘅啡色長袍。喺意大利傳統上係朝早飲嘅。',
      it: 'Bevanda tipica della colazione italiana con caffè e schiuma di latte.',
    }),
  }),
  Object.freeze({
    id: 'spremuta',
    it: 'Spremuta d’arancia',
    en: 'Freshly squeezed orange juice',
    yue: '鮮榨橙汁',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'From “spremere” (to squeeze). Feminine noun: “una spremuta”.',
      yue: '源自「spremere」（榨汁），陰性名詞：una spremuta。',
      it: 'Da “spremere”: succo fresco appena spremuto.',
    }),
  }),
  Object.freeze({
    id: 'affogato',
    it: 'Affogato al caffè',
    en: 'Coffee affogato (lit. “drowned in coffee”)',
    yue: '濃縮咖啡浸雪糕',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Literally “drowned” — hot espresso poured over cold vanilla gelato.',
      yue: '字面意思係「浸喺入面」，指將熱濃縮咖啡淋落雪糕度。',
      it: 'Letteralmente “immerso nel caffè”: gelato alla vaniglia con espresso caldo.',
    }),
  }),
  Object.freeze({
    id: 'bruschetta',
    it: 'Bruschetta al pomodoro',
    en: 'Tomato bruschetta',
    yue: '意式蕃茄多士',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Pronounced “broo-SKET-ta” (ch = hard k). “Al pomodoro” means “with tomato”.',
      yue: '讀音係「broo-SKET-ta」（ch 讀 k 音）。「al pomodoro」意思係配蕃茄。',
      it: 'Si pronuncia con la “c” dura (bruskétta). “Al” = a + il.',
    }),
  }),
  Object.freeze({
    id: 'caprese',
    it: 'Insalata caprese',
    en: 'Caprese salad (Capri-style)',
    yue: '卡布里蕃茄水牛芝士沙律',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Named after the island of Capri; its red, white, and green mirror the Italian flag.',
      yue: '以卡布里島命名；紅蕃茄、白芝士、綠羅勒正好代表意大利國旗三色。',
      it: 'Tipica dell’isola di Capri: pomodoro, mozzarella e basilico.',
    }),
  }),
  Object.freeze({
    id: 'tagliere',
    it: 'Tagliere misto',
    en: 'Mixed antipasto board',
    yue: '意式凍肉芝士拼盤',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'From “tagliare” (to cut). Literally a wooden cutting board served with sliced cheeses & meats.',
      yue: '源自「tagliare」（切），原意指木砧板，餐廳用來指凍肉芝士拼盤。',
      it: 'Deriva dal verbo “tagliare”: indica il vassoio di legno con salumi e formaggi.',
    }),
  }),
  Object.freeze({
    id: 'focaccia',
    it: 'Focaccia al rosmarino',
    en: 'Rosemary focaccia',
    yue: '迷迭香佛卡夏麵包',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Pronounced “fo-KAT-cha”. “ccia” makes a soft “cha” sound.',
      yue: '讀音係「fo-KAT-cha」，「ccia」發音似「cha」。',
      it: 'Pane piatto soffice tipico della Liguria, condito con olio e rosmarino.',
    }),
  }),
  Object.freeze({
    id: 'frittata',
    it: 'Frittata alle erbe',
    en: 'Herb frittata',
    yue: '香草意式煎蛋餅',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Feminine noun (“una frittata”). “Alle erbe” = “with herbs” (a + le).',
      yue: '陰性名詞（una frittata）。「alle erbe」即係「配香草」。',
      it: 'Nome femminile: “una frittata”. “Alle” è la preposizione articolata (a + le).',
    }),
  }),
  Object.freeze({
    id: 'pasta',
    it: 'Pasta al pomodoro',
    en: 'Tomato pasta',
    yue: '意式蕃茄意粉',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: '“Un piatto di pasta” = a plate of pasta. Classic Italian comfort dish.',
      yue: '「Un piatto di pasta」指一碟意粉，係最經典嘅意式家常菜。',
      it: '“Un piatto di pasta al pomodoro”: il classico della cucina italiana.',
    }),
  }),
  Object.freeze({
    id: 'carbonara',
    it: 'Pasta alla carbonara',
    en: 'Classic Roman carbonara',
    yue: '正宗卡邦尼意粉',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: '“Alla” (a + la) means “in the style of”. Authentic carbonara uses egg yolks, pecorino, guanciale & black pepper — no cream!',
      yue: '「alla」意為「以……方式」。正宗卡邦尼只用蛋黃、羊奶芝士、豬面頰肉同黑椒，唔落忌廉！',
      it: 'Ricetta romana: guanciale, tuorli, pecorino romano e pepe nero.',
    }),
  }),
  Object.freeze({
    id: 'risotto',
    it: 'Risotto allo zafferano',
    en: 'Saffron risotto',
    yue: '藏紅花意式燉飯',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Uses “allo” (a + lo) because “zafferano” starts with “z”. Famous Milanese golden dish!',
      yue: '因為「zafferano」以 z 開頭，所以介詞用「allo」。米蘭名菜！',
      it: '“Allo” si usa davanti a z/s+consonante. Piatto simbolo di Milano.',
    }),
  }),
  Object.freeze({
    id: 'tiramisu',
    it: 'Tiramisù',
    en: 'Tiramisù (lit. “pick me up”)',
    yue: '提拉米蘇（字面意為「提神」）',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Compound of “tira” (pull) + “mi” (me) + “su” (up) — thanks to the espresso!',
      yue: '由「tira」（拉）+「mi」（我）+「su」（向上）組成，寓意咖啡令人精神一振！',
      it: 'Parola composta: “tira + mi + su”, dolce al caffè e mascarpone.',
    }),
  }),
  Object.freeze({
    id: 'panna_cotta',
    it: 'Panna cotta',
    en: 'Panna cotta (lit. “cooked cream”)',
    yue: '意式奶凍（字面意為「煮熟嘅忌廉」）',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: '“Panna” = cream, “cotta” = cooked (feminine past participle of “cuocere”).',
      yue: '「panna」係忌廉，「cotta」係煮熟咗（陰性形式）。',
      it: 'Letteralmente “panna cucinata”, dolce al cucchiaio piemontese.',
    }),
  }),
  Object.freeze({
    id: 'cannoli',
    it: 'Cannoli siciliani',
    en: 'Sicilian cannoli',
    yue: '西西里忌廉脆卷',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Plural of “cannolo” (little tube). Filled with sweet ricotta cheese.',
      yue: '「cannolo」（小管子）嘅複數，入面釀滿香甜瑞可塔芝士餡。',
      it: 'Plurale di “cannolo”: cialda croccante ripiena di ricotta dolce.',
    }),
  }),
  Object.freeze({
    id: 'gelato',
    it: 'Gelato artigianale',
    en: 'Artisan gelato',
    yue: '手工意式雪糕',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Literally “frozen”. “Artigianale” means handmade in small batches.',
      yue: '字面意為「冰凍嘅」。「artigianale」指手工小批量製作。',
      it: 'Gelato preparato fresco ogni giorno con ingredienti naturali.',
    }),
  }),

  // ── 5 Cooking Verbs (Imperative) ─────────────────────────────
  Object.freeze({
    id: VERB_IDS.TAGLIA,
    it: 'Taglia!',
    en: 'Chop! / Slice!',
    yue: '切開！',
    category: 'verbs',
    grammarNote: Object.freeze({
      en: 'Imperative (tu) of “tagliare” (to cut). Pronounced TA-glia (“gl” like “lli” in million).',
      yue: '動詞「tagliare」（切）嘅命令式，讀音 TA-glia（「gl」似英文 million 嘅 lli）。',
      it: 'Imperativo (tu) del verbo “tagliare”.',
    }),
  }),
  Object.freeze({
    id: VERB_IDS.MESCOLA,
    it: 'Mescola!',
    en: 'Stir! / Mix!',
    yue: '攪拌！/ 拌勻！',
    category: 'verbs',
    grammarNote: Object.freeze({
      en: 'Imperative (tu) of “mescolare” (to stir). Stress on the first syllable: ME-sco-la.',
      yue: '動詞「mescolare」（攪拌）嘅命令式，重音喺第一音節：ME-sco-la。',
      it: 'Imperativo (tu) del verbo “mescolare”.',
    }),
  }),
  Object.freeze({
    id: VERB_IDS.GIRA,
    it: 'Gira!',
    en: 'Flip! / Turn!',
    yue: '反面！/ 轉動！',
    category: 'verbs',
    grammarNote: Object.freeze({
      en: 'Imperative (tu) of “girare” (to turn/flip). Pronounced GI-ra (soft “J”).',
      yue: '動詞「girare」（反轉）嘅命令式，讀音 GI-ra（「gi」似英文 J）。',
      it: 'Imperativo (tu) del verbo “girare”.',
    }),
  }),
  Object.freeze({
    id: VERB_IDS.VERSA,
    it: 'Versa!',
    en: 'Pour!',
    yue: '斟倒！/ 淋上！',
    category: 'verbs',
    grammarNote: Object.freeze({
      en: 'Imperative (tu) of “versare” (to pour) — used for coffee, olive oil, broth, or sauce.',
      yue: '動詞「versare」（斟/倒）嘅命令式，常用於咖啡、橄欖油、高湯或醬汁。',
      it: 'Imperativo (tu) del verbo “versare”.',
    }),
  }),
  Object.freeze({
    id: VERB_IDS.SPOLVERA,
    it: 'Spolvera!',
    en: 'Sprinkle! / Dust!',
    yue: '撒上！',
    category: 'verbs',
    grammarNote: Object.freeze({
      en: 'Imperative (tu) of “spolverare” (to dust/sprinkle) — used for Parmigiano, cocoa, or sugar.',
      yue: '動詞「spolverare」（灑上）嘅命令式，常用於巴馬臣芝士、可可粉或糖霜。',
      it: 'Imperativo (tu) del verbo “spolverare” (parmigiano, cacao, zucchero).',
    }),
  }),

  // ── 10 Market & Café Phrases ─────────────────────────────────
  Object.freeze({
    id: 'buongiorno',
    it: 'Buongiorno!',
    en: 'Good morning! / Good day!',
    yue: '早晨！/ 日安！',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'Polite daytime greeting used from morning until mid-afternoon.',
      yue: '由朝早用到下晝嘅禮貌問候語。',
      it: 'Saluto cortese usato dal mattino fino al pomeriggio.',
    }),
  }),
  Object.freeze({
    id: 'buonasera',
    it: 'Buonasera!',
    en: 'Good evening!',
    yue: '晚上好！',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'Polite greeting used from late afternoon through the evening.',
      yue: '黃昏同夜晚使用嘅禮貌問候語。',
      it: 'Saluto cortese usato dal tardo pomeriggio alla sera.',
    }),
  }),
  Object.freeze({
    id: 'salve',
    it: 'Salve!',
    en: 'Hello! (polite, any time)',
    yue: '你好！（全天候禮貌問候）',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'Friendly yet polite greeting that works at any hour of the day.',
      yue: '任何時段都適用嘅禮貌問候語，介乎 ciao 同 buongiorno 之間。',
      it: 'Saluto cortese adatto a qualsiasi ora del giorno.',
    }),
  }),
  Object.freeze({
    id: 'vorrei',
    it: 'Vorrei...',
    en: 'I would like...',
    yue: '我想要……（禮貌講法）',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'Conditional of “volere” (to want). Much more polite than “voglio” when ordering.',
      yue: '「volere」（想）嘅條件式，點餐時比「voglio」禮貌得多。',
      it: 'Condizionale di “volere”: la forma più gentile per ordinare.',
    }),
  }),
  Object.freeze({
    id: 'prendo',
    it: 'Prendo...',
    en: 'I’ll have... / I’ll take...',
    yue: '我要……（點餐常用）',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'First person of “prendere” (to take) — natural everyday way to order at a café.',
      yue: '「prendere」（拿/點）嘅第一人稱，餐廳點餐好自然常用。',
      it: 'Prima persona di “prendere”, molto naturale per ordinare al bar.',
    }),
  }),
  Object.freeze({
    id: 'per_favore',
    it: 'Per favore',
    en: 'Please',
    yue: '唔該 / 請',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'Essential polite phrase at any Italian café or market stall.',
      yue: '喺意大利咖啡店或市集必備嘅禮貌用語。',
      it: 'Formula di cortesia fondamentale al bar e al mercato.',
    }),
  }),
  Object.freeze({
    id: 'mi_dia',
    it: 'Mi dia...',
    en: 'Could you give me... (formal)',
    yue: '請俾我……（敬語）',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'Formal imperative (Lei) of “dare” (to give), common at market counters.',
      yue: '「dare」（給）嘅敬語命令式，喺市集檔口買嘢好常用。',
      it: 'Imperativo di cortesia (Lei) del verbo “dare”, tipico del mercato.',
    }),
  }),
  Object.freeze({
    id: 'scusi',
    it: 'Scusi?',
    en: 'Excuse me? / Pardon?',
    yue: '唔好意思，可以再講一次嗎？',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'Polite formal way to ask a customer to repeat or clarify their order.',
      yue: '禮貌地請客人重覆或者講清楚啲佢哋想點乜。',
      it: 'Modo cortese (Lei) per chiedere di ripetere un ordine.',
    }),
  }),
  Object.freeze({
    id: 'dolce',
    it: 'Come dolce...',
    en: 'For dessert...',
    yue: '甜品方面……',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: '“Dolce” means both “sweet” and “dessert”.',
      yue: '「dolce」既可以解「甜嘅」，亦可以解「甜品」。',
      it: '“Dolce” indica sia il sapore sia il dessert a fine pasto.',
    }),
  }),
  Object.freeze({
    id: 'ecco_a_lei',
    it: 'Ecco a Lei!',
    en: 'Here you go! (formal)',
    yue: '唔該，您嘅嘢食到喇！',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'Polite phrase servers say when handing a finished dish to a customer.',
      yue: '侍應或檔主上菜時對客人講嘅禮貌用語。',
      it: 'Formula cortese usata quando si serve un piatto al cliente.',
    }),
  }),

  // ── 8 NEW REGIONAL DISHES + 7 IMMERSION PHRASES (46 TOTAL) ───
  Object.freeze({
    id: 'bicerin',
    it: 'Bicerin torinese',
    en: 'Turin layered coffee & chocolate',
    yue: '都靈三層朱古力咖啡',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Piedmontese dialect for “little glass” — never stirred so you taste all 3 layers!',
      yue: '皮埃蒙特方言指「小玻璃杯」，飲嘅時候唔好攪拌，一次過品嚐三層口感！',
      it: 'Dal piemontese “bicchierino”: espresso, cioccolata calda e crema.',
    }),
  }),
  Object.freeze({
    id: 'spritz',
    it: 'Spritz veneziano',
    en: 'Venetian Spritz aperitivo',
    yue: '威尼斯柑橘氣泡特飲',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Uses “uno” (not “un”) because “Spritz” starts with s + consonant.',
      yue: '因為「Spritz」以 s 加輔音開頭，不定冠詞要用「uno」。',
      it: 'Si usa l’articolo “uno” davanti a s + consonante: uno Spritz.',
    }),
  }),
  Object.freeze({
    id: 'arancini',
    it: 'Arancini siciliani',
    en: 'Sicilian crispy rice balls',
    yue: '西西里香脆炸飯糰',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Means “little oranges” because of their golden color and round shape.',
      yue: '意思係「小橙子」，因為炸到金黃色又圓碌碌好似橙！',
      it: 'Chiamati così per la forma e il colore dorato simili a piccole arance.',
    }),
  }),
  Object.freeze({
    id: 'vitello_tonnato',
    it: 'Vitello tonnato',
    en: 'Sliced veal with tuna-caper sauce',
    yue: '吞拿魚醬薄切小牛肉',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Iconic chilled Piedmontese antipasto (“tonnato” = dressed with tuna sauce).',
      yue: '皮埃蒙特經典冷盤前菜，「tonnato」意思係配吞拿魚醬。',
      it: 'Antipasto piemontese classico servito fresco con salsa tonnata.',
    }),
  }),
  Object.freeze({
    id: 'ribollita',
    it: 'Ribollita toscana',
    en: 'Tuscan re-boiled bread & kale soup',
    yue: '托斯卡納蔬菜麵包濃湯',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Literally “reboiled” — tastes even richer the next day!',
      yue: '字面意思係「再煮一次」，越煲越濃郁好味！',
      it: 'Letteralmente “bollita due volte”: zuppa di cavolo nero, fagioli e pane.',
    }),
  }),
  Object.freeze({
    id: 'bistecca',
    it: 'Bistecca alla fiorentina',
    en: 'Florentine T-bone steak',
    yue: '佛羅倫斯炭烤大牛扒',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: '“Alla fiorentina” = in the Florentine style. Traditionally grilled rare (“al sangue”).',
      yue: '「Alla fiorentina」解佛羅倫斯式，傳統上食三成熟（al sangue）。',
      it: 'Taglio alto di Chianina, cotta sulla brace viva.',
    }),
  }),
  Object.freeze({
    id: 'cantucci',
    it: 'Cantucci alle mandorle',
    en: 'Tuscan almond biscotti',
    yue: '托斯卡納杏仁脆餅',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Twice-baked almond cookies traditionally dipped in sweet Vin Santo wine.',
      yue: '兩次烘烤嘅杏仁脆餅，傳統上會點托斯卡納甜酒一齊食。',
      it: 'Biscotti secchi alle mandorle, perfetti col Vin Santo.',
    }),
  }),
  Object.freeze({
    id: 'gianduiotto',
    it: 'Gianduiotto piemontese',
    en: 'Turin hazelnut chocolate',
    yue: '都靈榛子朱古力',
    category: 'dishes',
    grammarNote: Object.freeze({
      en: 'Born in Turin in 1865 using local Piedmont hazelnuts and cocoa.',
      yue: '1865 年誕生於都靈，用當地皮埃蒙特榛子同可可製成。',
      it: 'Cioccolatino tipico di Torino a base di nocciole e cacao.',
    }),
  }),
  Object.freeze({
    id: 'un_etto',
    it: 'Un etto di...',
    en: '100 grams of...',
    yue: '100 克……（市集必用）',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'Standard Italian deli weight unit: un etto (100g), due etti (200g).',
      yue: '意大利熟食店標準重量單位：un etto（100克）、due etti（200克）。',
      it: 'Unità di peso usata in salumeria: 1 etto = 100 grammi.',
    }),
  }),
  Object.freeze({
    id: 'quanto_costa',
    it: 'Quanto costa?',
    en: 'How much does it cost?',
    yue: '請問幾錢？',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'Use “Quanto costa?” for one item and “Quanto costano?” for plural items.',
      yue: '單數物品問「Quanto costa?」，複數物品問「Quanto costano?」。',
      it: 'Singolare: “Quanto costa?”; plurale: “Quanto costano?”.',
    }),
  }),
  Object.freeze({
    id: 'basta_cosi',
    it: 'Basta così, grazie!',
    en: 'That’s enough / That’s all, thanks!',
    yue: '夠喇，唔該！',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'Polite way to finish ordering at a market stall or stop someone pouring.',
      yue: '喺市集買完嘢或者叫人唔使再加嗰陣最自然嘅講法。',
      it: 'Espressione quotidiana per dire che non serve altro.',
    }),
  }),
  Object.freeze({
    id: 'sono_allergico',
    it: 'Sono allergico/a a...',
    en: 'I am allergic to...',
    yue: '我對……過敏',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: '“Allergico” (m.) / “allergica” (f.) + “a” + allergen.',
      yue: '男性講 allergico，女性講 allergica，後面加「a」同過敏原。',
      it: 'Accordo di genere: allergico (m.) / allergica (f.).',
    }),
  }),
  Object.freeze({
    id: 'senza_glutine',
    it: 'Senza glutine / lattosio',
    en: 'Gluten-free / Lactose-free',
    yue: '無麩質 / 無乳糖',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: '“Senza” (without) works for any ingredient: “senza sale”, “senza noci”.',
      yue: '「Senza」（唔加/無）可以配任何食材：senza sale（走鹽）、senza noci（無堅果）。',
      it: '“Senza” indica l’assenza di un ingrediente.',
    }),
  }),
  Object.freeze({
    id: 'il_conto',
    it: 'Il conto, per favore.',
    en: 'The bill, please.',
    yue: '唔該埋單。',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'In Italy, waiters wait for you to ask for “il conto” — they never rush you!',
      yue: '喺意大利侍應唔會主動遞單催你走，要自己講「Il conto, per favore」。',
      it: 'In Italia il conto si chiede sempre al cameriere.',
    }),
  }),
  Object.freeze({
    id: 'da_portare_via',
    it: 'Da portare via',
    en: 'To go / Takeaway',
    yue: '外賣帶走',
    category: 'phrases',
    grammarNote: Object.freeze({
      en: 'Literally “to carry away” — used at bakeries, gelaterias, and cafés.',
      yue: '字面意思係「帶走」，喺餅店、雪糕店同咖啡店都好常用。',
      it: 'Formula usata per l’asporto in bar e pasticcerie.',
    }),
  }),
]);

export function getQuadernoEntry(id) {
  return QUADERNO_ENTRIES.find((e) => e.id === id) || null;
}
