// 4-Stage Italian Immersion Loop data:
// 1. MERCATO_SCENARIOS (12 shopping + quantity/haggling scenarios)
// 2. RISTORANTE_SCENARIOS (12 customer allergy, dietary & complaint scenarios)
// 3. DIARIO_PUZZLES (12 cultural sentence-building word-tile puzzles)
// Zero DOM/window dependencies — safe for Node.js headless runs.

import { CUSTOMER_ARCHETYPES, DISH_IDS } from '../engine/contract.js';

export const MERCATO_SCENARIOS = Object.freeze([
  Object.freeze({
    id: 'merc_roma_1',
    regionId: 'roma',
    listIt: 'Lista: due pomodori freschi e un mazzo di basilico.',
    listGloss: Object.freeze({
      en: 'List: two fresh tomatoes and a bunch of basil.',
      yue: '購物清單：兩個新鮮蕃茄同一束羅勒。',
    }),
    targetItems: Object.freeze(['pomodori', 'basilico']),
    stallItems: Object.freeze([
      Object.freeze({ id: 'pomodori', it: 'Pomodori', en: 'Tomatoes', yue: '蕃茄', icon: '🍅' }),
      Object.freeze({ id: 'basilico', it: 'Basilico', en: 'Basil', yue: '羅勒', icon: '🌿' }),
      Object.freeze({ id: 'limoni', it: 'Limoni', en: 'Lemons', yue: '檸檬', icon: '🍋' }),
      Object.freeze({ id: 'patate', it: 'Patate', en: 'Potatoes', yue: '薯仔', icon: '🥔' }),
    ]),
    dialoguePromptIt: 'Fruttivendolo: “Buongiorno! Cosa prende oggi?”',
    dialogueGloss: Object.freeze({
      en: 'Greengrocer: “Good morning! What will you take today?”',
      yue: '菜檔老闆：「早晨！今日想買啲咩呀？」',
    }),
    options: Object.freeze([
      Object.freeze({
        it: 'Vorrei due pomodori e un mazzo di basilico. Quanto costa?',
        en: 'I’d like two tomatoes and a bunch of basil. How much is it?',
        yue: '我想要兩個蕃茄同一束羅勒。請問幾錢？',
        correct: true,
        feedback: Object.freeze({
          en: 'Perfetto! Polite “Vorrei…” + “Quanto costa?” works at every Italian market.',
          yue: 'Perfetto! 用禮貌嘅「Vorrei…」加「Quanto costa?」（幾錢）喺每個意大利市集都啱用！',
          it: 'Perfetto! Molto cortese e naturale al mercato.',
        }),
      }),
      Object.freeze({
        it: 'Dove è la stazione?',
        en: 'Where is the train station?',
        yue: '火車站喺邊度？',
        correct: false,
        feedback: Object.freeze({
          en: 'That asks for the train station! Use “Vorrei…” and “Quanto costa?” to buy ingredients.',
          yue: '呢句係問火車站喺邊！買食材應該講「Vorrei…」同「Quanto costa?」。',
          it: 'Così chiedi la stazione! Per comprare usa “Vorrei…” e “Quanto costa?”.',
        }),
      }),
      Object.freeze({
        it: 'Il conto, per favore.',
        en: 'The bill, please.',
        yue: '唔該埋單。',
        correct: false,
        feedback: Object.freeze({
          en: '“Il conto” is for restaurants! At a market stall, ask “Quanto costa?”.',
          yue: '「Il conto」係餐廳埋單講嘅！喺街市檔口問價應該講「Quanto costa?」。',
          it: '“Il conto” si usa al ristorante; al mercato si dice “Quanto costa?”.',
        }),
      }),
    ]),
    vocabNote: Object.freeze({
      en: '“Quanto costa?” (singular) / “Quanto costano?” (plural) = How much is it / are they?',
      yue: '「Quanto costa?」（單數）/「Quanto costano?」（複數）＝ 幾錢？',
      it: '“Quanto costa?” (singolare) / “Quanto costano?” (plurale).',
    }),
  }),

  Object.freeze({
    id: 'merc_roma_2',
    regionId: 'roma',
    listIt: 'Lista: un etto di guanciale e del pecorino romano.',
    listGloss: Object.freeze({
      en: 'List: 100 grams of guanciale and some Pecorino Romano.',
      yue: '購物清單：100克意式豬面頰肉同羅馬羊奶芝士。',
    }),
    targetItems: Object.freeze(['guanciale', 'pecorino']),
    stallItems: Object.freeze([
      Object.freeze({ id: 'guanciale', it: 'Guanciale', en: 'Cured pork cheek', yue: '意式豬面頰肉', icon: '🥓' }),
      Object.freeze({ id: 'pecorino', it: 'Pecorino', en: 'Pecorino cheese', yue: '羊奶芝士', icon: '🧀' }),
      Object.freeze({ id: 'pesce', it: 'Pesce', en: 'Fish', yue: '鮮魚', icon: '🐟' }),
      Object.freeze({ id: 'mele', it: 'Mele', en: 'Apples', yue: '蘋果', icon: '🍎' }),
    ]),
    dialoguePromptIt: 'Salumiere: “Quanto guanciale desidera?”',
    dialogueGloss: Object.freeze({
      en: 'Deli clerk: “How much guanciale would you like?”',
      yue: '熟食檔老闆：「請問想要幾多豬面頰肉？」',
    }),
    options: Object.freeze([
      Object.freeze({
        it: 'Mi dia un etto di guanciale, per favore.',
        en: 'Give me 100 grams of guanciale, please.',
        yue: '唔該俾 100 克豬面頰肉我。',
        correct: true,
        feedback: Object.freeze({
          en: 'Bravissimo! “Un etto” (100g) is the #1 weight unit at Italian delis!',
          yue: 'Bravissimo! 「Un etto」（100克）係意大利熟食店最常用嘅重量單位！',
          it: 'Ottimo! “Un etto” (100 grammi) è l’unità classica dal salumiere.',
        }),
      }),
      Object.freeze({
        it: 'Vorrei un bicchiere d’acqua.',
        en: 'I would like a glass of water.',
        yue: '我想要一杯水。',
        correct: false,
        feedback: Object.freeze({
          en: 'That orders a glass of water! Ask for “un etto di guanciale”.',
          yue: '呢句係叫一杯水！買 100 克應該講「un etto di guanciale」。',
          it: 'Così chiedi acqua! Per 100g si dice “un etto”.',
        }),
      }),
      Object.freeze({
        it: 'Arrivederci e grazie!',
        en: 'Goodbye and thank you!',
        yue: '再見，唔該晒！',
        correct: false,
        feedback: Object.freeze({
          en: 'Don’t leave before ordering the weight! Say “Mi dia un etto…”.',
          yue: '未講要幾多唔好走住！應該講「Mi dia un etto…」。',
          it: 'Non salutare prima di ordinare il peso!',
        }),
      }),
    ]),
    vocabNote: Object.freeze({
      en: '“Un etto” = 100g, “due etti” = 200g, “mezzo chilo” = 500g.',
      yue: '「Un etto」＝ 100克，「due etti」＝ 200克，「mezzo chilo」＝ 半公斤（500克）。',
      it: '1 etto = 100g; mezzo chilo = 500g.',
    }),
  }),

  Object.freeze({
    id: 'merc_milano_1',
    regionId: 'milano',
    listIt: 'Lista: mezzo chilo di riso Carnaroli e dello zafferano.',
    listGloss: Object.freeze({
      en: 'List: half a kilo of Carnaroli rice and saffron.',
      yue: '購物清單：半公斤意式燉飯米同藏紅花。',
    }),
    targetItems: Object.freeze(['riso', 'zafferano']),
    stallItems: Object.freeze([
      Object.freeze({ id: 'riso', it: 'Riso Carnaroli', en: 'Carnaroli rice', yue: '燉飯米', icon: '🍚' }),
      Object.freeze({ id: 'zafferano', it: 'Zafferano', en: 'Saffron', yue: '藏紅花', icon: '🌼' }),
      Object.freeze({ id: 'pane', it: 'Pane', en: 'Bread', yue: '麵包', icon: '🥖' }),
      Object.freeze({ id: 'uova', it: 'Uova', en: 'Eggs', yue: '雞蛋', icon: '🥚' }),
    ]),
    dialoguePromptIt: 'Bottegaio: “Per il risotto alla milanese, quanto riso?”',
    dialogueGloss: Object.freeze({
      en: 'Shopkeeper: “For Milanese risotto, how much rice?”',
      yue: '雜貨店老闆：「整米蘭燉飯，想要幾多米？」',
    }),
    options: Object.freeze([
      Object.freeze({
        it: 'Mezzo chilo di riso e una bustina di zafferano, grazie!',
        en: 'Half a kilo of rice and a sachet of saffron, thanks!',
        yue: '半公斤米同一小包藏紅花，唔該！',
        correct: true,
        feedback: Object.freeze({
          en: 'Eccellente! “Mezzo chilo” (500g) + “una bustina” (a little packet).',
          yue: 'Eccellente! 「Mezzo chilo」（半公斤）加「una bustina」（一小包）非常地道！',
          it: 'Eccellente! Perfetto per un risotto alla milanese.',
        }),
      }),
      Object.freeze({
        it: 'Non mi piace il riso.',
        en: 'I don’t like rice.',
        yue: '我唔鍾意食飯。',
        correct: false,
        feedback: Object.freeze({
          en: 'We need rice for risotto! Choose “Mezzo chilo di riso…”.',
          yue: '整燉飯一定要買米！揀「Mezzo chilo di riso…」。',
          it: 'Serve il riso per il risotto!',
        }),
      }),
      Object.freeze({
        it: 'Che ore sono?',
        en: 'What time is it?',
        yue: '而家幾點呀？',
        correct: false,
        feedback: Object.freeze({
          en: 'That asks the time! Reply with the quantity: “Mezzo chilo di riso…”.',
          yue: '呢句係問幾點鐘！應該講返數量「Mezzo chilo di riso…」。',
          it: 'Così chiedi l’ora, non la quantità!',
        }),
      }),
    ]),
    vocabNote: Object.freeze({
      en: '“Mezzo” (half) agrees in gender: “mezzo chilo” (m.), “mezza dozzina” (f.).',
      yue: '「Mezzo」（一半）會跟名詞陰陽性變化：mezzo chilo（陽性）、mezza dozzina（陰性）。',
      it: '“Mezzo” si accorda con il nome: mezzo chilo, mezza dozzina.',
    }),
  }),

  Object.freeze({
    id: 'merc_napoli_1',
    regionId: 'napoli',
    listIt: 'Lista: una mozzarella di bufala e pomodori maturi.',
    listGloss: Object.freeze({
      en: 'List: one buffalo mozzarella and ripe tomatoes.',
      yue: '購物清單：一粒水牛芝士同熟透蕃茄。',
    }),
    targetItems: Object.freeze(['mozzarella', 'pomodori']),
    stallItems: Object.freeze([
      Object.freeze({ id: 'mozzarella', it: 'Mozzarella', en: 'Mozzarella', yue: '水牛芝士', icon: '⚪' }),
      Object.freeze({ id: 'pomodori', it: 'Pomodori', en: 'Tomatoes', yue: '蕃茄', icon: '🍅' }),
      Object.freeze({ id: 'aglio', it: 'Aglio', en: 'Garlic', yue: '蒜頭', icon: '🧄' }),
      Object.freeze({ id: 'pepe', it: 'Pepe nero', en: 'Black pepper', yue: '黑椒', icon: '🧂' }),
    ]),
    dialoguePromptIt: 'Venditore: “È freschissima! Sono sei euro in tutto.”',
    dialogueGloss: Object.freeze({
      en: 'Vendor: “It’s super fresh! That’s six euros in total.”',
      yue: '檔主：「超新鮮呀！總共 6 歐元。」',
    }),
    options: Object.freeze([
      Object.freeze({
        it: 'Perfetto! Ecco sei euro, grazie mille!',
        en: 'Perfect! Here is six euros, thank you very much!',
        yue: '好呀！呢度 6 歐元，唔該晒！',
        correct: true,
        feedback: Object.freeze({
          en: 'Bravo! “Ecco…” (Here is…) is used whenever handing over money or a dish.',
          yue: 'Bravo! 「Ecco…」（呢度係……）遞錢或者遞嘢食嗰陣都常用。',
          it: 'Bravo! “Ecco…” è perfetto quando porgi qualcosa.',
        }),
      }),
      Object.freeze({
        it: 'È troppo freddo!',
        en: 'It’s too cold!',
        yue: '太凍喇！',
        correct: false,
        feedback: Object.freeze({
          en: 'Mozzarella is supposed to be cool and fresh! Hand over the payment with “Ecco sei euro”.',
          yue: '水牛芝士本來就係凍食嘅！俾錢應該講「Ecco sei euro」。',
          it: 'La mozzarella è fresca! Paga con “Ecco sei euro”.',
        }),
      }),
      Object.freeze({
        it: 'Vorrei un tavolo per due.',
        en: 'I’d like a table for two.',
        yue: '我想要一張兩人枱。',
        correct: false,
        feedback: Object.freeze({
          en: 'That’s for booking a restaurant table! Pay the vendor with “Ecco sei euro”.',
          yue: '呢句係餐廳攞位！喺市集俾錢講「Ecco sei euro」。',
          it: 'Quella frase è per prenotare al ristorante!',
        }),
      }),
    ]),
    vocabNote: Object.freeze({
      en: 'Numbers 1–6: uno, due, tre, quattro, cinque, sei.',
      yue: '意大利文數字 1–6：uno, due, tre, quattro, cinque, sei。',
      it: 'Numeri da 1 a 6: uno, due, tre, quattro, cinque, sei.',
    }),
  }),

  Object.freeze({
    id: 'merc_bologna_1',
    regionId: 'bologna',
    listIt: 'Lista: due etti di prosciutto e rosmarino fresco.',
    listGloss: Object.freeze({
      en: 'List: 200g of prosciutto and fresh rosemary.',
      yue: '購物清單：200克風乾火腿同新鮮迷迭香。',
    }),
    targetItems: Object.freeze(['prosciutto', 'rosmarino']),
    stallItems: Object.freeze([
      Object.freeze({ id: 'prosciutto', it: 'Prosciutto', en: 'Prosciutto', yue: '風乾火腿', icon: '🍖' }),
      Object.freeze({ id: 'rosmarino', it: 'Rosmarino', en: 'Rosemary', yue: '迷迭香', icon: '🌿' }),
      Object.freeze({ id: 'latte', it: 'Latte', en: 'Milk', yue: '牛奶', icon: '🥛' }),
      Object.freeze({ id: 'miele', it: 'Miele', en: 'Honey', yue: '蜂蜜', icon: '🍯' }),
    ]),
    dialoguePromptIt: 'Salumiere: “Lo taglio sottile il prosciutto?”',
    dialogueGloss: Object.freeze({
      en: 'Deli clerk: “Shall I slice the prosciutto thin?”',
      yue: '熟食檔老闆：「火腿要唔要幫你切薄啲？」',
    }),
    options: Object.freeze([
      Object.freeze({
        it: 'Sì, sottile per favore! E anche del rosmarino.',
        en: 'Yes, thin please! And some rosemary too.',
        yue: '係呀，唔該切薄啲！仲要啲迷迭香。',
        correct: true,
        feedback: Object.freeze({
          en: 'Perfetto! “Sottile” (thin) is a super useful word at Italian delis.',
          yue: 'Perfetto! 「Sottile」（薄）喺意大利熟食檔買火腿芝士超好用！',
          it: 'Perfetto! “Sottile” è la parola chiave dal salumiere.',
        }),
      }),
      Object.freeze({
        it: 'No, sono vegetariano.',
        en: 'No, I am vegetarian.',
        yue: '唔使，我食素嘅。',
        correct: false,
        feedback: Object.freeze({
          en: 'We are shopping for a Tagliere Misto with prosciutto! Say “Sì, sottile per favore!”.',
          yue: '我哋要買火腿整凍肉拼盤！應該答「Sì, sottile per favore!」。',
          it: 'Ci serve il prosciutto per il tagliere!',
        }),
      }),
      Object.freeze({
        it: 'Buonanotte!',
        en: 'Good night!',
        yue: '晚安！',
        correct: false,
        feedback: Object.freeze({
          en: 'It’s market time, not bedtime! Answer “Sì, sottile per favore!”.',
          yue: '而家逛緊市集唔係瞓覺！應該答「Sì, sottile per favore!」。',
          it: 'Siamo al mercato di giorno!',
        }),
      }),
    ]),
    vocabNote: Object.freeze({
      en: '“Sottile” = thin; “spesso” = thick; “anche” = also/too.',
      yue: '「Sottile」＝ 薄；「spesso」＝ 厚；「anche」＝ 仲要/都。',
      it: '“Sottile” (fino) vs “spesso” (grosso).',
    }),
  }),

  Object.freeze({
    id: 'merc_venezia_1',
    regionId: 'venezia',
    listIt: 'Lista: mascarpone fresco, caffè e cacao amaro.',
    listGloss: Object.freeze({
      en: 'List: fresh mascarpone, coffee, and unsweetened cocoa.',
      yue: '購物清單：新鮮馬斯卡彭芝士、咖啡同無糖可可粉。',
    }),
    targetItems: Object.freeze(['mascarpone', 'cacao']),
    stallItems: Object.freeze([
      Object.freeze({ id: 'mascarpone', it: 'Mascarpone', en: 'Mascarpone', yue: '馬斯卡彭', icon: '🥣' }),
      Object.freeze({ id: 'cacao', it: 'Cacao amaro', en: 'Bitter cocoa', yue: '無糖可可粉', icon: '🍫' }),
      Object.freeze({ id: 'cipolla', it: 'Cipolla', en: 'Onion', yue: '洋蔥', icon: '🧅' }),
      Object.freeze({ id: 'carote', it: 'Carote', en: 'Carrots', yue: '紅蘿蔔', icon: '🥕' }),
    ]),
    dialoguePromptIt: 'Negoziante: “Fa il tiramisù oggi? Serve altro?”',
    dialogueGloss: Object.freeze({
      en: 'Shopkeeper: “Making tiramisù today? Need anything else?”',
      yue: '店主：「今日整提拉米蘇呀？仲需唔需要其他嘢？」',
    }),
    options: Object.freeze([
      Object.freeze({
        it: 'Basta così, grazie! Quanto viene in totale?',
        en: 'That’s all, thanks! How much is the total?',
        yue: '夠喇，唔該！請問總共幾錢？',
        correct: true,
        feedback: Object.freeze({
          en: 'Bravissimo! “Basta così” (That’s enough/all) is pure everyday Italian.',
          yue: 'Bravissimo! 「Basta così」（夠喇/就咁多）係最地道嘅意大利日常用語！',
          it: 'Bravissimo! “Basta così” è naturalissimo.',
        }),
      }),
      Object.freeze({
        it: 'Mi dispiace, è chiuso.',
        en: 'I’m sorry, it’s closed.',
        yue: '唔好意思，關咗門。',
        correct: false,
        feedback: Object.freeze({
          en: 'The shop is open! Say “Basta così, grazie!” when you have everything.',
          yue: '間舖開緊門呀！買齊嘢應該講「Basta così, grazie!」。',
          it: 'Il negozio è aperto! Rispondi “Basta così, grazie!”.',
        }),
      }),
      Object.freeze({
        it: 'Vorrei una camera singola.',
        en: 'I would like a single room.',
        yue: '我想要一間單人房。',
        correct: false,
        feedback: Object.freeze({
          en: 'That’s for a hotel! Say “Basta così, grazie!”.',
          yue: '呢句係訂酒店房！買完嘢應該講「Basta così, grazie!」。',
          it: 'Quella frase è per l’albergo!',
        }),
      }),
    ]),
    vocabNote: Object.freeze({
      en: '“Basta così” = That’s enough / That’s all. “In totale” = in total.',
      yue: '「Basta così」＝ 夠喇/就咁多；「In totale」＝ 總共。',
      it: '“Basta così” + “Quanto viene in totale?”.',
    }),
  }),

  Object.freeze({
    id: 'merc_sicilia_1',
    regionId: 'sicilia',
    listIt: 'Lista: un chilo di arance rosse e pistacchi di Bronte.',
    listGloss: Object.freeze({
      en: 'List: one kilo of blood oranges and Bronte pistachios.',
      yue: '購物清單：一公斤西西里血橙同布龍泰開心果。',
    }),
    targetItems: Object.freeze(['arance', 'pistacchi']),
    stallItems: Object.freeze([
      Object.freeze({ id: 'arance', it: 'Arance rosse', en: 'Blood oranges', yue: '西西里血橙', icon: '🍊' }),
      Object.freeze({ id: 'pistacchi', it: 'Pistacchi', en: 'Pistachios', yue: '開心果', icon: '🥜' }),
      Object.freeze({ id: 'funghi', it: 'Funghi', en: 'Mushrooms', yue: '蘑菇', icon: '🍄' }),
      Object.freeze({ id: 'mais', it: 'Mais', en: 'Corn', yue: '粟米', icon: '🌽' }),
    ]),
    dialoguePromptIt: 'Venditore: “Arance dolci di Sicilia! Un chilo sono tre euro.”',
    dialogueGloss: Object.freeze({
      en: 'Vendor: “Sweet Sicilian oranges! One kilo is three euros.”',
      yue: '檔主：「香甜西西里橙！一公斤 3 歐元。」',
    }),
    options: Object.freeze([
      Object.freeze({
        it: 'Che buon prezzo! Prendo un chilo di arance e i pistacchi.',
        en: 'What a great price! I’ll take a kilo of oranges and the pistachios.',
        yue: '好抵呀！我要一公斤橙同開心果。',
        correct: true,
        feedback: Object.freeze({
          en: 'Fantastico! “Che buon prezzo!” (What a good price!) warms every market vendor.',
          yue: 'Fantastico! 讚句「Che buon prezzo!」（好抵呀！）檔主聽見一定好開心！',
          it: 'Fantastico! Un complimento fa sempre piacere al mercato.',
        }),
      }),
      Object.freeze({
        it: 'Non parlo inglese.',
        en: 'I don’t speak English.',
        yue: '我唔識講英文。',
        correct: false,
        feedback: Object.freeze({
          en: 'He is speaking Italian! Reply “Prendo un chilo di arance…”.',
          yue: '佢講緊意大利文！揀「Prendo un chilo di arance…」。',
          it: 'Sta parlando italiano! Usa “Prendo un chilo…”.',
        }),
      }),
      Object.freeze({
        it: 'Senza ghiaccio, grazie.',
        en: 'Without ice, thanks.',
        yue: '走冰，唔該。',
        correct: false,
        feedback: Object.freeze({
          en: 'We’re buying whole fruit by the kilo! Use “Prendo un chilo…”.',
          yue: '買成個橙唔使走冰！揀「Prendo un chilo…」。',
          it: 'Stiamo comprando frutta al chilo!',
        }),
      }),
    ]),
    vocabNote: Object.freeze({
      en: 'Plural endings: “arancia” -> “arance” (f. pl.); “pistacchio” -> “pistacchi” (m. pl.).',
      yue: '複數變化：arancia -> arance（陰性複數）；pistacchio -> pistacchi（陽性複數）。',
      it: 'Plurale: arancia -> arance; pistacchio -> pistacchi.',
    }),
  }),

  Object.freeze({
    id: 'merc_firenze_1',
    regionId: 'firenze',
    listIt: 'Lista: cavolo nero toscano e fagioli cannellini.',
    listGloss: Object.freeze({
      en: 'List: Tuscan black kale and cannellini white beans.',
      yue: '購物清單：托斯卡納黑羽衣甘藍同白腰豆。',
    }),
    targetItems: Object.freeze(['cavolo', 'fagioli']),
    stallItems: Object.freeze([
      Object.freeze({ id: 'cavolo', it: 'Cavolo nero', en: 'Tuscan kale', yue: '黑羽衣甘藍', icon: '🥬' }),
      Object.freeze({ id: 'fagioli', it: 'Fagioli', en: 'White beans', yue: '白腰豆', icon: '🫘' }),
      Object.freeze({ id: 'fragole', it: 'Fragole', en: 'Strawberries', yue: '士多啤梨', icon: '🍓' }),
      Object.freeze({ id: 'burro', it: 'Burro', en: 'Butter', yue: '牛油', icon: '🧈' }),
    ]),
    dialoguePromptIt: 'Contadina: “Cavolo nero raccolto stamattina! Quanti mazzi?”',
    dialogueGloss: Object.freeze({
      en: 'Farmer: “Black kale picked this morning! How many bunches?”',
      yue: '農婦：「今朝新鮮摘嘅黑羽衣甘藍！要幾多束？」',
    }),
    options: Object.freeze([
      Object.freeze({
        it: 'Un mazzo di cavolo nero e mezzo chilo di fagioli, per favore.',
        en: 'One bunch of black kale and half a kilo of beans, please.',
        yue: '唔該要一束黑羽衣甘藍同半公斤白腰豆。',
        correct: true,
        feedback: Object.freeze({
          en: 'Perfetto! Ready to simmer authentic Tuscan Ribollita!',
          yue: 'Perfetto! 買齊料可以煲正宗托斯卡納蔬菜濃湯喇！',
          it: 'Perfetto! Tutto pronto per una vera Ribollita!',
        }),
      }),
      Object.freeze({
        it: 'Vorrei un caffè macchiato.',
        en: 'I’d like a caffè macchiato.',
        yue: '我想要一杯瑪奇朵咖啡。',
        correct: false,
        feedback: Object.freeze({
          en: 'You’re at a vegetable farm stand! Order “Un mazzo di cavolo nero…”.',
          yue: '呢度係菜檔唔係咖啡店！揀「Un mazzo di cavolo nero…」。',
          it: 'Siamo al banco delle verdure!',
        }),
      }),
      Object.freeze({
        it: 'A che ora parte il treno?',
        en: 'What time does the train leave?',
        yue: '火車幾點開？',
        correct: false,
        feedback: Object.freeze({
          en: 'Stay focused on the veggies! Reply “Un mazzo di cavolo nero…”.',
          yue: '專心買菜先！答「Un mazzo di cavolo nero…」。',
          it: 'Rispondi con la quantità di cavolo nero!',
        }),
      }),
    ]),
    vocabNote: Object.freeze({
      en: '“Quanti” (m. pl.) = how many? “Un mazzo di…” = a bunch of…',
      yue: '「Quanti」（陽性複數）＝ 幾多（個/束）？「Un mazzo di…」＝ 一束……。',
      it: '“Quanti mazzi?” -> “Un mazzo di cavolo nero”.',
    }),
  }),

  Object.freeze({
    id: 'merc_torino_1',
    regionId: 'torino',
    listIt: 'Lista: nocciole del Piemonte e cioccolata fondente.',
    listGloss: Object.freeze({
      en: 'List: Piedmont hazelnuts and dark chocolate.',
      yue: '購物清單：皮埃蒙特榛子同黑朱古力。',
    }),
    targetItems: Object.freeze(['nocciole', 'cioccolata']),
    stallItems: Object.freeze([
      Object.freeze({ id: 'nocciole', it: 'Nocciole', en: 'Hazelnuts', yue: '榛子', icon: '🌰' }),
      Object.freeze({ id: 'cioccolata', it: 'Cioccolata', en: 'Dark chocolate', yue: '黑朱古力', icon: '🍫' }),
      Object.freeze({ id: 'peperoni', it: 'Peperoni', en: 'Bell peppers', yue: '燈籠椒', icon: '🫑' }),
      Object.freeze({ id: 'sale', it: 'Sale', en: 'Salt', yue: '鹽', icon: '🧂' }),
    ]),
    dialoguePromptIt: 'Cioccolatiere: “Benvenuto! Cerca ingredienti per il gianduiotto?”',
    dialogueGloss: Object.freeze({
      en: 'Chocolatier: “Welcome! Looking for gianduiotto ingredients?”',
      yue: '朱古力師傅：「歡迎！搵緊整榛子朱古力嘅材料？」',
    }),
    options: Object.freeze([
      Object.freeze({
        it: 'Sì! Vorrei due etti di nocciole e della cioccolata fondente.',
        en: 'Yes! I’d like 200g of hazelnuts and some dark chocolate.',
        yue: '係呀！唔該要 200 克榛子同啲黑朱古力。',
        correct: true,
        feedback: Object.freeze({
          en: 'Squisito! “Fondente” means rich dark chocolate in Italian.',
          yue: 'Squisito! 「Fondente」喺意大利文解黑朱古力。',
          it: 'Squisito! Le nocciole del Piemonte sono le migliori.',
        }),
      }),
      Object.freeze({
        it: 'Mi fa male la testa.',
        en: 'I have a headache.',
        yue: '我頭痛呀。',
        correct: false,
        feedback: Object.freeze({
          en: 'Chocolate might help, but let’s order properly: “Vorrei due etti di nocciole…”.',
          yue: '買食材應該講「Vorrei due etti di nocciole…」。',
          it: 'Ordina con “Vorrei due etti di nocciole…”.',
        }),
      }),
      Object.freeze({
        it: 'Possiamo pagare separati?',
        en: 'Can we pay separately?',
        yue: '可唔可以分開俾錢？',
        correct: false,
        feedback: Object.freeze({
          en: 'Tell the chocolatier what you want first!',
          yue: '先同師傅講你想買咩先！',
          it: 'Prima chiedi gli ingredienti!',
        }),
      }),
    ]),
    vocabNote: Object.freeze({
      en: '“Della cioccolata” uses the partitive article (“some chocolate”).',
      yue: '「Della cioccolata」用咗部分冠詞，意思係「一啲朱古力」。',
      it: 'Articolo partitivo: “della cioccolata” = un po’ di cioccolata.',
    }),
  }),

  Object.freeze({
    id: 'merc_roma_3',
    regionId: 'roma',
    listIt: 'Lista: sei uova fresche e olio extravergine d’oliva.',
    listGloss: Object.freeze({
      en: 'List: six fresh eggs and extra-virgin olive oil.',
      yue: '購物清單：六隻新鮮雞蛋同初榨橄欖油。',
    }),
    targetItems: Object.freeze(['uova', 'olio']),
    stallItems: Object.freeze([
      Object.freeze({ id: 'uova', it: 'Uova fresche', en: 'Fresh eggs', yue: '新鮮雞蛋', icon: '🥚' }),
      Object.freeze({ id: 'olio', it: 'Olio d’oliva', en: 'Olive oil', yue: '橄欖油', icon: '🫒' }),
      Object.freeze({ id: 'zucchero', it: 'Zucchero', en: 'Sugar', yue: '白糖', icon: '🍬' }),
      Object.freeze({ id: 'uva', it: 'Uva', en: 'Grapes', yue: '提子', icon: '🍇' }),
    ]),
    dialoguePromptIt: 'Venditore: “Quante uova le servono oggi?”',
    dialogueGloss: Object.freeze({
      en: 'Vendor: “How many eggs do you need today?”',
      yue: '檔主：「今日需要幾多隻蛋呀？」',
    }),
    options: Object.freeze([
      Object.freeze({
        it: 'Mezza dozzina di uova e una bottiglia d’olio, per favore.',
        en: 'Half a dozen eggs and a bottle of olive oil, please.',
        yue: '唔該要半打雞蛋同一支橄欖油。',
        correct: true,
        feedback: Object.freeze({
          en: 'Bravissimo! “L’uovo” (m. sg.) becomes “le uova” (f. pl.) — a famous Italian grammar gem!',
          yue: 'Bravissimo! 單數「l’uovo」（陽性）變複數「le uova」（陰性），係意大利文經典文法！',
          it: 'Perfetto! Nota il plurale irregolare: un uovo -> sei uova!',
        }),
      }),
      Object.freeze({
        it: 'Un caffè lungo, grazie.',
        en: 'A lungo coffee, thanks.',
        yue: '一杯長萃咖啡，唔該。',
        correct: false,
        feedback: Object.freeze({
          en: 'We need eggs and oil! Choose “Mezza dozzina di uova…”.',
          yue: '我哋買緊蛋同油！揀「Mezza dozzina di uova…」。',
          it: 'Servono uova e olio!',
        }),
      }),
      Object.freeze({
        it: 'Non ho fame.',
        en: 'I’m not hungry.',
        yue: '我唔肚餓。',
        correct: false,
        feedback: Object.freeze({
          en: 'Your customers are hungry! Order “Mezza dozzina di uova…”.',
          yue: '你啲客人肚餓呀！揀「Mezza dozzina di uova…」。',
          it: 'I clienti hanno fame! Ordina le uova.',
        }),
      }),
    ]),
    vocabNote: Object.freeze({
      en: 'Irregular plural: “un uovo” (masculine) -> “due/sei uova” (feminine!).',
      yue: '不規則複數：un uovo（陽性單數）-> due/sei uova（陰性複數！）。',
      it: 'Plurale irregolare: l’uovo (m.) -> le uova (f.).',
    }),
  }),

  Object.freeze({
    id: 'merc_firenze_2',
    regionId: 'firenze',
    listIt: 'Lista: mandorle tostate e miele di acacia.',
    listGloss: Object.freeze({
      en: 'List: toasted almonds and acacia honey.',
      yue: '購物清單：烤香杏仁同洋槐蜂蜜。',
    }),
    targetItems: Object.freeze(['mandorle', 'miele']),
    stallItems: Object.freeze([
      Object.freeze({ id: 'mandorle', it: 'Mandorle', en: 'Almonds', yue: '杏仁', icon: '🥜' }),
      Object.freeze({ id: 'miele', it: 'Miele', en: 'Honey', yue: '蜂蜜', icon: '🍯' }),
      Object.freeze({ id: 'aglio', it: 'Aglio', en: 'Garlic', yue: '蒜頭', icon: '🧄' }),
      Object.freeze({ id: 'tonno', it: 'Tonno', en: 'Tuna', yue: '吞拿魚', icon: '🐟' }),
    ]),
    dialoguePromptIt: 'Apicoltore: “Vuole assaggiare il nostro miele toscano?”',
    dialogueGloss: Object.freeze({
      en: 'Beekeeper: “Would you like to taste our Tuscan honey?”',
      yue: '養蜂人：「想唔想試下我哋嘅托斯卡納蜂蜜？」',
    }),
    options: Object.freeze([
      Object.freeze({
        it: 'Volentieri! È dolcissimo, prendo un vasetto e le mandorle.',
        en: 'Gladly! It’s super sweet, I’ll take a jar and the almonds.',
        yue: '好呀！好甜呀，我要一樽蜂蜜同杏仁。',
        correct: true,
        feedback: Object.freeze({
          en: 'Ottimo! “Volentieri!” (Gladly!) is one of the warmest Italian replies.',
          yue: 'Ottimo! 「Volentieri!」（好樂意！）係意大利文最親切嘅回應之一。',
          it: 'Ottimo! “Volentieri” è una risposta gentilissima.',
        }),
      }),
      Object.freeze({
        it: 'È troppo piccante!',
        en: 'It’s too spicy!',
        yue: '太辣喇！',
        correct: false,
        feedback: Object.freeze({
          en: 'Honey is sweet (“dolce”), not spicy (“piccante”)!',
          yue: '蜂蜜係甜（dolce）唔係辣（piccante）呀！',
          it: 'Il miele è dolce, non piccante!',
        }),
      }),
      Object.freeze({
        it: 'Scusi, dov’è il bagno?',
        en: 'Excuse me, where is the restroom?',
        yue: '唔好意思，請問洗手間喺邊？',
        correct: false,
        feedback: Object.freeze({
          en: 'Accept the tasting with “Volentieri!” and buy the honey.',
          yue: '接受試食應該講「Volentieri!」再買蜂蜜。',
          it: 'Rispondi “Volentieri!” per assaggiare e comprare.',
        }),
      }),
    ]),
    vocabNote: Object.freeze({
      en: '“-issimo” makes an adjective superlative: “dolce” -> “dolcissimo” (very sweet).',
      yue: '字尾「-issimo」表示「非常」：dolce（甜）-> dolcissimo（非常甜）。',
      it: 'Superlativo assoluto: dolce -> dolcissimo.',
    }),
  }),

  Object.freeze({
    id: 'merc_venezia_2',
    regionId: 'venezia',
    listIt: 'Lista: una bottiglia di Prosecco e arance fresche.',
    listGloss: Object.freeze({
      en: 'List: a bottle of Prosecco and fresh oranges.',
      yue: '購物清單：一支氣泡酒同新鮮甜橙。',
    }),
    targetItems: Object.freeze(['prosecco', 'arance']),
    stallItems: Object.freeze([
      Object.freeze({ id: 'prosecco', it: 'Prosecco', en: 'Prosecco', yue: '意式氣泡酒', icon: '🍾' }),
      Object.freeze({ id: 'arance', it: 'Arance', en: 'Oranges', yue: '甜橙', icon: '🍊' }),
      Object.freeze({ id: 'pasta', it: 'Pasta', en: 'Pasta', yue: '意粉', icon: '🍝' }),
      Object.freeze({ id: 'formaggio', it: 'Formaggio', en: 'Cheese', yue: '芝士', icon: '🧀' }),
    ]),
    dialoguePromptIt: 'Enotecario: “Per l’aperitivo di stasera? Ecco il Prosecco!”',
    dialogueGloss: Object.freeze({
      en: 'Wine seller: “For tonight’s aperitivo? Here’s the Prosecco!”',
      yue: '酒舖老闆：「今晚開胃酒用？呢支係 Prosecco！」',
    }),
    options: Object.freeze([
      Object.freeze({
        it: 'Perfetto! Posso pagare con la carta?',
        en: 'Perfect! Can I pay by card?',
        yue: '太好喇！請問可唔可以碌卡？',
        correct: true,
        feedback: Object.freeze({
          en: 'Bravo! “Posso pagare con la carta?” is essential for every traveler in Italy.',
          yue: 'Bravo! 「Posso pagare con la carta?」（可唔可以碌卡？）去意大利旅行必學！',
          it: 'Bravo! Frase utilissima in ogni negozio.',
        }),
      }),
      Object.freeze({
        it: 'Vorrei un gelato al cioccolato.',
        en: 'I’d like a chocolate gelato.',
        yue: '我想要一杯朱古力雪糕。',
        correct: false,
        feedback: Object.freeze({
          en: 'You’re paying at a wine shop! Ask “Posso pagare con la carta?”.',
          yue: '喺酒舖俾錢應該問「Posso pagare con la carta?」。',
          it: 'Siamo in enoteca! Chiedi “Posso pagare con la carta?”.',
        }),
      }),
      Object.freeze({
        it: 'Buon compleanno!',
        en: 'Happy birthday!',
        yue: '生日快樂！',
        correct: false,
        feedback: Object.freeze({
          en: 'Not his birthday! Ask “Posso pagare con la carta?”.',
          yue: '唔係佢生日呀！問「Posso pagare con la carta?」。',
          it: 'Chiedi come pagare: “Posso pagare con la carta?”.',
        }),
      }),
    ]),
    vocabNote: Object.freeze({
      en: '“Posso…” = Can I / May I…? “Con la carta” = by card; “in contanti” = in cash.',
      yue: '「Posso…」＝ 我可唔可以……？「con la carta」＝ 碌卡；「in contanti」＝ 現金。',
      it: '“Posso pagare con la carta / in contanti?”.',
    }),
  }),
]);

export const RISTORANTE_SCENARIOS = Object.freeze([
  Object.freeze({
    id: 'rist_1',
    regionId: 'roma',
    archetype: CUSTOMER_ARCHETYPES.TURISTA,
    customerLineIt: 'Mi scusi! Sono allergico alle noci e alle nocciole.',
    customerGloss: Object.freeze({
      en: 'Excuse me! I am allergic to walnuts and hazelnuts.',
      yue: '唔好意思！我對核桃同榛子過敏。',
    }),
    issueTag: Object.freeze({ en: 'Nut Allergy', yue: '堅果過敏', it: 'Allergia' }),
    options: Object.freeze([
      Object.freeze({
        it: 'Nessun problema! Preparo un piatto senza noci né nocciole.',
        en: 'No problem! I’ll prepare a dish without walnuts or hazelnuts.',
        yue: '無問題！我即刻幫您整一份無堅果嘅菜式。',
        correct: true,
        feedback: Object.freeze({
          en: 'Perfetto! “Senza…” (without) reassures guests with allergies immediately.',
          yue: 'Perfetto! 「Senza…」（唔加/無……）係處理過敏客人最關鍵嘅字！',
          it: 'Perfetto! Risposta professionale e sicura.',
        }),
      }),
      Object.freeze({
        it: 'Aggiungo più nocciole, sono buonissime!',
        en: 'I’ll add more hazelnuts, they’re delicious!',
        yue: '我加多啲榛子俾您，好好味㗎！',
        correct: false,
        feedback: Object.freeze({
          en: 'Dangerous! “Sono allergico a…” means allergic — always use “senza…”.',
          yue: '好危險！「Sono allergico a…」係過敏，一定要答「senza…」（唔加）！',
          it: 'Attenzione! “Allergico” richiede sempre “senza…”.',
        }),
      }),
      Object.freeze({
        it: 'Il conto è venti euro.',
        en: 'The bill is twenty euros.',
        yue: '埋單 20 歐元。',
        correct: false,
        feedback: Object.freeze({
          en: 'Address the allergy first before any bill!',
          yue: '要先處理客人嘅過敏要求！',
          it: 'Prima rassicura il cliente sull’allergia!',
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'rist_2',
    regionId: 'napoli',
    archetype: CUSTOMER_ARCHETYPES.SIGNORE,
    customerLineIt: 'Mi scusi, questa pasta è un po’ troppo salata!',
    customerGloss: Object.freeze({
      en: 'Excuse me, this pasta is a bit too salty!',
      yue: '唔好意思，呢碟意粉有啲太鹹！',
    }),
    issueTag: Object.freeze({ en: 'Too Salty', yue: '太鹹投訴', it: 'Troppo salato' }),
    options: Object.freeze([
      Object.freeze({
        it: 'Mi dispiace molto! Gliela rifaccio subito con meno sale.',
        en: 'I’m very sorry! I’ll remake it for you right away with less salt.',
        yue: '真係唔好意思！我即刻幫您重煮一碟少鹽嘅。',
        correct: true,
        feedback: Object.freeze({
          en: 'Bravissimo! “Mi dispiace molto!” + “con meno sale” (with less salt) wins back the guest.',
          yue: 'Bravissimo! 「Mi dispiace molto!」（非常抱歉）加「con meno sale」（少鹽）即刻挽回客人！',
          it: 'Bravissimo! Cortesia impeccabile.',
        }),
      }),
      Object.freeze({
        it: 'Non è vero, è perfetta così!',
        en: 'That’s not true, it’s perfect as is!',
        yue: '唔係呀，明明好完美！',
        correct: false,
        feedback: Object.freeze({
          en: 'Never argue with a guest! Apologize with “Mi dispiace molto!”.',
          yue: '唔好同客人拗！應該道歉「Mi dispiace molto!」。',
          it: 'Meglio scusarsi e offrire una soluzione!',
        }),
      }),
      Object.freeze({
        it: 'Ecco il sale e il pepe!',
        en: 'Here is the salt and pepper!',
        yue: '呢度係鹽同胡椒粉！',
        correct: false,
        feedback: Object.freeze({
          en: '“Troppo salata” means TOO salty — don’t bring more salt!',
          yue: '「Troppo salata」係太鹹，唔好再拎鹽俾佢呀！',
          it: '“Troppo salata” significa già troppo sale!',
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'rist_3',
    regionId: 'milano',
    archetype: CUSTOMER_ARCHETYPES.STUDENTE,
    customerLineIt: 'Scusi, avete piatti senza glutine?',
    customerGloss: Object.freeze({
      en: 'Excuse me, do you have gluten-free dishes?',
      yue: '唔好意思，你哋有無無麩質（gluten-free）菜式？',
    }),
    issueTag: Object.freeze({ en: 'Gluten-Free', yue: '無麩質需求', it: 'Senza glutine' }),
    options: Object.freeze([
      Object.freeze({
        it: 'Certamente! Il risotto allo zafferano è senza glutine.',
        en: 'Certainly! The saffron risotto is gluten-free.',
        yue: '當然有！藏紅花意式燉飯係無麩質嘅。',
        correct: true,
        feedback: Object.freeze({
          en: 'Eccellente! “Certamente!” (Certainly!) + recommending naturally gluten-free risotto.',
          yue: 'Eccellente! 「Certamente!」（當然！）再推介天然無麩質嘅意式燉飯！',
          it: 'Eccellente! Il risotto è naturalmente senza glutine.',
        }),
      }),
      Object.freeze({
        it: 'Sì, le consiglio la focaccia di grano.',
        en: 'Yes, I recommend the wheat focaccia.',
        yue: '有呀，推介小麥佛卡夏麵包。',
        correct: false,
        feedback: Object.freeze({
          en: 'Wheat bread contains gluten! Recommend rice (“risotto”) instead.',
          yue: '小麥麵包有麩質㗎！應該推介米製嘅 risotto。',
          it: 'Il grano contiene glutine! Meglio il risotto.',
        }),
      }),
      Object.freeze({
        it: 'Non so cos’è il risotto.',
        en: 'I don’t know what risotto is.',
        yue: '我唔知咩係燉飯。',
        correct: false,
        feedback: Object.freeze({
          en: 'You’re the chef in Milan! Recommend the gluten-free risotto.',
          yue: '你係米蘭主廚呀！快啲推介無麩質燉飯。',
          it: 'Sei lo chef a Milano! Consiglia il risotto.',
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'rist_4',
    regionId: 'firenze',
    archetype: CUSTOMER_ARCHETYPES.NONNA,
    customerLineIt: 'Caro, questa ribollita è arrivata un po’ fredda…',
    customerGloss: Object.freeze({
      en: 'Dear, this ribollita soup arrived a bit cold…',
      yue: '後生仔，呢碗濃湯嚟到有啲凍喎……',
    }),
    issueTag: Object.freeze({ en: 'Cold Dish', yue: '食物唔夠熱', it: 'È freddo' }),
    options: Object.freeze([
      Object.freeze({
        it: 'Mi scusi, Nonna! La scaldo subito e gliela porto bollente!',
        en: 'I’m sorry, Nonna! I’ll heat it right up and bring it piping hot!',
        yue: '唔好意思婆婆！我即刻幫您翻熱，熱辣辣捧上嚟！',
        correct: true,
        feedback: Object.freeze({
          en: 'Bravo! “Freddo” (cold) vs “bollente” (piping hot) — great temperature pair.',
          yue: 'Bravo! 「Freddo」（凍）對「bollente」（熱辣辣），記住呢對溫度形容詞！',
          it: 'Bravo! Nonna apprezza sempre la premura.',
        }),
      }),
      Object.freeze({
        it: 'Metto del ghiaccio sopra?',
        en: 'Shall I put some ice on top?',
        yue: '要唔要加啲冰落去？',
        correct: false,
        feedback: Object.freeze({
          en: '“Fredda” means cold — Nonna wants hot soup, not ice!',
          yue: '「Fredda」係凍，婆婆想飲熱湯唔係加冰！',
          it: 'Vuole la zuppa calda, non il ghiaccio!',
        }),
      }),
      Object.freeze({
        it: 'Va bene, arrivederci!',
        en: 'Okay, goodbye!',
        yue: '好啦，再見！',
        correct: false,
        feedback: Object.freeze({
          en: 'Offer to heat it up with “La scaldo subito!”.',
          yue: '應該話「La scaldo subito!」（我即刻翻熱）。',
          it: 'Offriti di scaldarla subito!',
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'rist_5',
    regionId: 'venezia',
    archetype: CUSTOMER_ARCHETYPES.CHEF,
    customerLineIt: 'Sono intollerante al lattosio. Posso prendere il tiramisù?',
    customerGloss: Object.freeze({
      en: 'I’m lactose intolerant. Can I have the tiramisù?',
      yue: '我有乳糖不耐症，可唔可以食提拉米蘇？',
    }),
    issueTag: Object.freeze({ en: 'Lactose Free', yue: '乳糖不耐症', it: 'Senza lattosio' }),
    options: Object.freeze([
      Object.freeze({
        it: 'Il tiramisù ha il mascarpone; meglio una spremuta o un espresso!',
        en: 'Tiramisù has mascarpone; better an orange juice or an espresso!',
        yue: '提拉米蘇有馬斯卡彭芝士，建議改點鮮榨橙汁或者濃縮咖啡！',
        correct: true,
        feedback: Object.freeze({
          en: 'Perfetto! Honest ingredient knowledge keeps guests safe.',
          yue: 'Perfetto! 誠實講清楚食材成分，保護客人健康！',
          it: 'Perfetto! Ottima conoscenza degli ingredienti.',
        }),
      }),
      Object.freeze({
        it: 'Sì, il mascarpone non ha latte!',
        en: 'Yes, mascarpone has no milk!',
        yue: '可以呀，馬斯卡彭無奶㗎！',
        correct: false,
        feedback: Object.freeze({
          en: 'Mascarpone is a dairy cream cheese! Warn the guest honestly.',
          yue: '馬斯卡彭係忌廉芝士有乳糖㗎！要誠實提醒客人。',
          it: 'Il mascarpone è un latticino!',
        }),
      }),
      Object.freeze({
        it: 'Prenda anche una panna cotta!',
        en: 'Have a panna cotta too!',
        yue: '不如再加多份奶凍！',
        correct: false,
        feedback: Object.freeze({
          en: 'Panna cotta is literally “cooked cream” — full of lactose!',
          yue: 'Panna cotta 字面就係「煮熟忌廉」，好多乳糖㗎！',
          it: 'Anche la panna cotta contiene lattosio!',
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'rist_6',
    regionId: 'bologna',
    archetype: CUSTOMER_ARCHETYPES.STUDENTE,
    customerLineIt: 'Salve! Sono vegetariano. Cosa mi consiglia?',
    customerGloss: Object.freeze({
      en: 'Hello! I am vegetarian. What do you recommend?',
      yue: '你好！我係素食者，請問有咩推介？',
    }),
    issueTag: Object.freeze({ en: 'Vegetarian', yue: '素食推介', it: 'Vegetariano' }),
    options: Object.freeze([
      Object.freeze({
        it: 'Le consiglio la focaccia al rosmarino o la bruschetta al pomodoro!',
        en: 'I recommend the rosemary focaccia or tomato bruschetta!',
        yue: '我推介迷迭香佛卡夏麵包或者意式蕃茄多士！',
        correct: true,
        feedback: Object.freeze({
          en: 'Bravissimo! “Le consiglio…” (I recommend to you, formal) sounds like a real Italian host.',
          yue: 'Bravissimo! 「Le consiglio…」（我向您推介……）好似真正意式餐廳經理咁專業！',
          it: 'Bravissimo! “Le consiglio…” è cortese ed elegante.',
        }),
      }),
      Object.freeze({
        it: 'Provi il tagliere di prosciutto!',
        en: 'Try the prosciutto board!',
        yue: '試下風乾火腿拼盤啦！',
        correct: false,
        feedback: Object.freeze({
          en: 'Prosciutto is cured ham — not vegetarian!',
          yue: 'Prosciutto 係火腿唔係素食呀！',
          it: 'Il prosciutto è carne!',
        }),
      }),
      Object.freeze({
        it: 'Non abbiamo verdure.',
        en: 'We have no vegetables.',
        yue: '我哋無蔬菜。',
        correct: false,
        feedback: Object.freeze({
          en: 'We have plenty of delicious vegetarian dishes like focaccia and bruschetta!',
          yue: '我哋有好多好味素食，例如佛卡夏同意式蕃茄多士！',
          it: 'Abbiamo focaccia e bruschetta!',
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'rist_7',
    regionId: 'torino',
    archetype: CUSTOMER_ARCHETYPES.SIGNORE,
    customerLineIt: 'Mi scusi, ho ordinato un bicerin, non un espresso!',
    customerGloss: Object.freeze({
      en: 'Excuse me, I ordered a bicerin, not an espresso!',
      yue: '唔好意思，我點嘅係三層朱古力咖啡，唔係濃縮咖啡！',
    }),
    issueTag: Object.freeze({ en: 'Wrong Order', yue: '送錯餐', it: 'Ordine sbagliato' }),
    options: Object.freeze([
      Object.freeze({
        it: 'Ha ragione, mi scusi! Le porto subito il suo bicerin!',
        en: 'You’re right, I’m sorry! I’ll bring your bicerin right away!',
        yue: '您講得啱，唔好意思！我即刻拎杯三層朱古力咖啡俾您！',
        correct: true,
        feedback: Object.freeze({
          en: 'Perfetto! “Ha ragione” (You are right, formal) instantly calms a mix-up.',
          yue: 'Perfetto! 「Ha ragione」（您講得啱）即刻化解送錯餐嘅尷尬！',
          it: 'Perfetto! “Ha ragione, mi scusi!” risolve tutto.',
        }),
      }),
      Object.freeze({
        it: 'È la stessa cosa, beva questo!',
        en: 'It’s the same thing, drink this!',
        yue: '差唔多啦，飲住先！',
        correct: false,
        feedback: Object.freeze({
          en: 'Never dismiss a mix-up! Say “Ha ragione, mi scusi!”.',
          yue: '唔好敷衍客人！應該講「Ha ragione, mi scusi!」。',
          it: 'Un bicerin ha anche cioccolata e crema!',
        }),
      }),
      Object.freeze({
        it: 'Non capisco.',
        en: 'I don’t understand.',
        yue: '我唔明。',
        correct: false,
        feedback: Object.freeze({
          en: '“Ho ordinato…” means “I ordered…”. Apologize and bring the bicerin!',
          yue: '「Ho ordinato…」解「我點咗……」，快啲道歉並換返 bicerin！',
          it: '“Ho ordinato…” significa che aveva chiesto un altro piatto.',
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'rist_8',
    regionId: 'sicilia',
    archetype: CUSTOMER_ARCHETYPES.TURISTA,
    customerLineIt: 'Scusi, il caffè è senza caffeina? Non posso bere caffeina la sera.',
    customerGloss: Object.freeze({
      en: 'Excuse me, is the coffee decaf? I can’t drink caffeine in the evening.',
      yue: '唔好意思，咖啡係唔係低因㗎？我夜晚唔飲得咖啡因。',
    }),
    issueTag: Object.freeze({ en: 'No Caffeine', yue: '無咖啡因', it: 'Decaffeinato' }),
    options: Object.freeze([
      Object.freeze({
        it: 'Posso prepararle un caffè decaffeinato o una spremuta d’arancia!',
        en: 'I can make you a decaf coffee or a fresh orange juice!',
        yue: '我可以幫您沖低因咖啡，或者點杯鮮榨橙汁！',
        correct: true,
        feedback: Object.freeze({
          en: 'Bravo! “Decaffeinato” (decaf) is a handy café word across Italy.',
          yue: 'Bravo! 「Decaffeinato」（低因咖啡）喺意大利咖啡店好實用！',
          it: 'Bravo! Ottima alternativa per la sera.',
        }),
      }),
      Object.freeze({
        it: 'Le faccio un espresso doppio!',
        en: 'I’ll make you a double espresso!',
        yue: '幫您沖杯雙倍濃縮咖啡！',
        correct: false,
        feedback: Object.freeze({
          en: 'A double espresso has double the caffeine! Offer “decaffeinato”.',
          yue: '雙倍濃縮咖啡因仲多！應該提供「decaffeinato」。',
          it: 'Un espresso doppio ha tantissima caffeina!',
        }),
      }),
      Object.freeze({
        it: 'Buongiorno!',
        en: 'Good morning!',
        yue: '早晨！',
        correct: false,
        feedback: Object.freeze({
          en: 'It’s evening (“la sera”)! Offer decaf or orange juice.',
          yue: '而家係夜晚（la sera）！應該提供低因咖啡或者橙汁。',
          it: 'È sera! Offri un decaffeinato.',
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'rist_9',
    regionId: 'roma',
    archetype: CUSTOMER_ARCHETYPES.CHEF,
    customerLineIt: 'Complimenti! Questa carbonara è squisita! Qual è il segreto?',
    customerGloss: Object.freeze({
      en: 'Compliments! This carbonara is exquisite! What’s the secret?',
      yue: '讚！呢碟卡邦尼意粉超好味！有咩秘訣？',
    }),
    issueTag: Object.freeze({ en: 'Chef Praise', yue: '大廚讚賞', it: 'Complimenti' }),
    options: Object.freeze([
      Object.freeze({
        it: 'Grazie mille! Solo guanciale, tuorli, pecorino e pepe nero — niente panna!',
        en: 'Thank you so much! Only guanciale, egg yolks, pecorino & black pepper — no cream!',
        yue: '多謝晒！只用豬面頰肉、蛋黃、羊奶芝士同黑椒——絕對唔落忌廉！',
        correct: true,
        feedback: Object.freeze({
          en: 'Perfetto! Knowing “niente panna” (no cream) earns instant respect in Rome!',
          yue: 'Perfetto! 講出「niente panna」（唔落忌廉）即刻贏得羅馬人嘅尊重！',
          it: 'Perfetto! Un vero chef romano!',
        }),
      }),
      Object.freeze({
        it: 'Tanta panna e ketchup!',
        en: 'Lots of heavy cream and ketchup!',
        yue: '落好多忌廉同茄汁！',
        correct: false,
        feedback: Object.freeze({
          en: 'Mamma mia! In Rome, cream & ketchup in carbonara is a culinary crime!',
          yue: 'Mamma mia! 喺羅馬整卡邦尼落忌廉同茄汁會俾人鬧㗎！',
          it: 'Mamma mia, mai panna né ketchup nella carbonara!',
        }),
      }),
      Object.freeze({
        it: 'Non lo so.',
        en: 'I don’t know.',
        yue: '我唔知喎。',
        correct: false,
        feedback: Object.freeze({
          en: 'Be proud of your recipe! Share the classic 4 ingredients.',
          yue: '大方分享你嘅正宗四寶秘訣啦！',
          it: 'Condividi con orgoglio gli ingredienti classici!',
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'rist_10',
    regionId: 'firenze',
    archetype: CUSTOMER_ARCHETYPES.SIGNORE,
    customerLineIt: 'Scusi, vorrei la bistecca ben cotta, per favore.',
    customerGloss: Object.freeze({
      en: 'Excuse me, I would like the steak well-done, please.',
      yue: '唔好意思，我塊牛扒想要全熟，唔該。',
    }),
    issueTag: Object.freeze({ en: 'Cooking Doneness', yue: '牛扒熟度', it: 'Cottura' }),
    options: Object.freeze([
      Object.freeze({
        it: 'La Fiorentina tradizionale è al sangue, ma la cuocio come preferisce Lei!',
        en: 'Traditional Florentine steak is rare, but I’ll cook it just as you prefer!',
        yue: '傳統佛羅倫斯牛扒係三成熟，不過我會按您喜好煎熟啲！',
        correct: true,
        feedback: Object.freeze({
          en: 'Eccellente! “Al sangue” (rare) vs “ben cotta” (well-done) — great dining vocab.',
          yue: 'Eccellente! 學識「al sangue」（生/三成熟）對「ben cotta」（全熟）！',
          it: 'Eccellente! Rispettoso della tradizione e del cliente.',
        }),
      }),
      Object.freeze({
        it: 'Impossibile! Vada via!',
        en: 'Impossible! Go away!',
        yue: '無可能！走啦！',
        correct: false,
        feedback: Object.freeze({
          en: 'Too harsh! Explain the tradition warmly and accommodate the guest.',
          yue: '太無禮貌喇！應該親切解釋傳統再配合客人。',
          it: 'Troppo brusco! Sii sempre ospitale.',
        }),
      }),
      Object.freeze({
        it: 'Ecco il tiramisù!',
        en: 'Here is the tiramisù!',
        yue: '呢份係提拉米蘇！',
        correct: false,
        feedback: Object.freeze({
          en: 'He ordered a steak (“bistecca”), not dessert!',
          yue: '佢點嘅係牛扒（bistecca）唔係甜品！',
          it: 'Ha ordinato la bistecca!',
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'rist_11',
    regionId: 'napoli',
    archetype: CUSTOMER_ARCHETYPES.NONNA,
    customerLineIt: 'Scusi, possiamo avere il conto, per favore?',
    customerGloss: Object.freeze({
      en: 'Excuse me, may we have the bill, please?',
      yue: '唔好意思，唔該埋單呀！',
    }),
    issueTag: Object.freeze({ en: 'The Bill', yue: '結帳埋單', it: 'Il conto' }),
    options: Object.freeze([
      Object.freeze({
        it: 'Subito! Ecco il conto. È andato tutto bene?',
        en: 'Right away! Here is the bill. Was everything good?',
        yue: '即刻嚟！呢張係單據，請問今日啲嘢食合唔合口味？',
        correct: true,
        feedback: Object.freeze({
          en: 'Perfetto! “Subito!” (Right away!) + “È andato tutto bene?” is classic Italian hospitality.',
          yue: 'Perfetto! 「Subito!」（即刻！）加「È andato tutto bene?」（一切都好嗎？）超貼心！',
          it: 'Perfetto! Ospitalità da dieci e lode.',
        }),
      }),
      Object.freeze({
        it: 'No, restate qui!',
        en: 'No, stay here!',
        yue: '唔得，留喺度！',
        correct: false,
        feedback: Object.freeze({
          en: 'Bring the bill politely with “Subito! Ecco il conto.”.',
          yue: '應該禮貌遞單：「Subito! Ecco il conto.」。',
          it: 'Porta il conto con cortesia!',
        }),
      }),
      Object.freeze({
        it: 'Taglia i pomodori!',
        en: 'Chop the tomatoes!',
        yue: '切蕃茄！',
        correct: false,
        feedback: Object.freeze({
          en: 'Don’t give cooking commands to your guests! Bring the bill.',
          yue: '唔好叫客人切蕃茄！快啲遞單俾佢哋。',
          it: 'Non dare ordini di cucina agli ospiti!',
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'rist_12',
    regionId: 'sicilia',
    archetype: CUSTOMER_ARCHETYPES.TURISTA,
    customerLineIt: 'Che bontà questi cannoli! Posso prenderne due da portare via?',
    customerGloss: Object.freeze({
      en: 'These cannoli are so good! Can I take two to go?',
      yue: '呢啲西西里脆卷好好味！可唔可以外賣兩個帶走？',
    }),
    issueTag: Object.freeze({ en: 'Takeaway', yue: '外賣帶走', it: 'Da portare via' }),
    options: Object.freeze([
      Object.freeze({
        it: 'Certo! Li metto subito in una scatola da portare via!',
        en: 'Of course! I’ll put them in a takeaway box right away!',
        yue: '無問題！我即刻幫您入盒外賣帶走！',
        correct: true,
        feedback: Object.freeze({
          en: 'Bravissimo! “Da portare via” (to go / takeaway) is super handy in Italy.',
          yue: 'Bravissimo! 「Da portare via」（外賣帶走）喺意大利買甜品同小食超常用！',
          it: 'Bravissimo! “Da portare via” è chiarissimo.',
        }),
      }),
      Object.freeze({
        it: 'No, deve mangiarli sul pavimento.',
        en: 'No, you must eat them on the floor.',
        yue: '唔得，要喺地下食。',
        correct: false,
        feedback: Object.freeze({
          en: 'Haha, definitely pack them nicely in a box (“in una scatola”)!',
          yue: '梗係幫客人好好入盒（in una scatola）外賣啦！',
          it: 'Meglio metterli in una bella scatola!',
        }),
      }),
      Object.freeze({
        it: 'È chiuso ieri.',
        en: 'It is closed yesterday.',
        yue: '尋日關門。',
        correct: false,
        feedback: Object.freeze({
          en: 'Say “Certo! Li metto subito in una scatola…”.',
          yue: '應該答「Certo! Li metto subito in una scatola…」。',
          it: 'Rispondi “Certo! Li metto in una scatola…”.',
        }),
      }),
    ]),
  }),
]);

export const DIARIO_PUZZLES = Object.freeze([
  Object.freeze({
    id: 'diario_1',
    dishId: DISH_IDS.ESPRESSO,
    regionId: 'roma',
    promptGloss: Object.freeze({
      en: 'Build: “Good morning! I would like an espresso, please.”',
      yue: '砌出句子：「早晨！唔該我想要一杯濃縮咖啡。」',
    }),
    sentenceIt: 'Buongiorno! Vorrei un caffè espresso, per favore.',
    tokens: Object.freeze(['Buongiorno!', 'Vorrei', 'un caffè espresso,', 'per favore.']),
    grammarNote: Object.freeze({
      en: 'Polite café formula: Greeting + Vorrei + [article + item] + per favore.',
      yue: '咖啡店萬用禮貌句式：問候語 + Vorrei（我想要）+ 食物 + per favore（唔該）。',
      it: 'Formula cortese: Saluto + Vorrei + articolo + piatto + per favore.',
    }),
  }),
  Object.freeze({
    id: 'diario_2',
    dishId: DISH_IDS.BRUSCHETTA,
    regionId: 'roma',
    promptGloss: Object.freeze({
      en: 'Build: “Chop the tomatoes and pour the olive oil.”',
      yue: '砌出句子：「切碎蕃茄，再淋上橄欖油。」',
    }),
    sentenceIt: 'Taglia i pomodori e versa l’olio d’oliva.',
    tokens: Object.freeze(['Taglia', 'i pomodori', 'e versa', 'l’olio d’oliva.']),
    grammarNote: Object.freeze({
      en: 'Two kitchen imperatives joined by “e” (and): “Taglia…” e “versa…”.',
      yue: '用「e」（同/再）連接兩個廚房祈使動詞：Taglia（切）e versa（淋）。',
      it: 'Due imperativi uniti da “e”: Taglia… e versa…',
    }),
  }),
  Object.freeze({
    id: 'diario_3',
    dishId: DISH_IDS.CARBONARA,
    regionId: 'roma',
    promptGloss: Object.freeze({
      en: 'Build: “Authentic carbonara has no heavy cream!”',
      yue: '砌出句子：「正宗卡邦尼意粉係唔落忌廉嘅！」',
    }),
    sentenceIt: 'La vera carbonara non ha la panna!',
    tokens: Object.freeze(['La vera', 'carbonara', 'non ha', 'la panna!']),
    grammarNote: Object.freeze({
      en: 'Negation in Italian puts “non” directly before the verb: “non ha” (does not have).',
      yue: '意大利文否定句將「non」放喺動詞前面：non ha（沒有）。',
      it: 'Negazione: “non” precede sempre il verbo (“non ha”).',
    }),
  }),
  Object.freeze({
    id: 'diario_4',
    dishId: DISH_IDS.RISOTTO,
    regionId: 'milano',
    promptGloss: Object.freeze({
      en: 'Build: “Stir the saffron risotto slowly.”',
      yue: '砌出句子：「慢慢攪拌藏紅花意式燉飯。」',
    }),
    sentenceIt: 'Mescola piano il risotto allo zafferano.',
    tokens: Object.freeze(['Mescola', 'piano', 'il risotto', 'allo zafferano.']),
    grammarNote: Object.freeze({
      en: '“Allo” = a + lo (used before masculine nouns starting with z, like “zafferano”).',
      yue: '「Allo」= a + lo，用喺 z 開頭嘅陽性名詞（zafferano）前面。',
      it: 'Preposizione articolata “allo” davanti a parole con z.',
    }),
  }),
  Object.freeze({
    id: 'diario_5',
    dishId: DISH_IDS.CAPPUCCINO,
    regionId: 'milano',
    promptGloss: Object.freeze({
      en: 'Build: “In Italy we drink cappuccino in the morning.”',
      yue: '砌出句子：「喺意大利我哋朝早飲泡沫咖啡。」',
    }),
    sentenceIt: 'In Italia beviamo il cappuccino la mattina.',
    tokens: Object.freeze(['In Italia', 'beviamo', 'il cappuccino', 'la mattina.']),
    grammarNote: Object.freeze({
      en: '“Beviamo” = we drink (present tense of “bere”). “La mattina” = in the morning.',
      yue: '「Beviamo」係「我哋飲」（動詞 bere）；「la mattina」解朝早。',
      it: '“Beviamo” (noi, verbo bere) + “la mattina”.',
    }),
  }),
  Object.freeze({
    id: 'diario_6',
    dishId: DISH_IDS.CAPRESE,
    regionId: 'napoli',
    promptGloss: Object.freeze({
      en: 'Build: “Caprese salad has tomato, mozzarella, and basil.”',
      yue: '砌出句子：「卡布里沙律有蕃茄、水牛芝士同羅勒。」',
    }),
    sentenceIt: 'La caprese ha pomodoro, mozzarella e basilico.',
    tokens: Object.freeze(['La caprese', 'ha pomodoro,', 'mozzarella', 'e basilico.']),
    grammarNote: Object.freeze({
      en: 'The three colors of Caprese (red, white, green) match the Italian flag!',
      yue: '卡布里沙律嘅紅、白、綠三色正好對應意大利國旗！',
      it: 'I tre colori della caprese ricordano la bandiera italiana.',
    }),
  }),
  Object.freeze({
    id: 'diario_7',
    dishId: DISH_IDS.PASTA,
    regionId: 'napoli',
    promptGloss: Object.freeze({
      en: 'Build: “Sprinkle Parmigiano on the tomato pasta!”',
      yue: '砌出句子：「喺蕃茄意粉上面灑上巴馬臣芝士！」',
    }),
    sentenceIt: 'Spolvera il parmigiano sulla pasta al pomodoro!',
    tokens: Object.freeze(['Spolvera', 'il parmigiano', 'sulla pasta', 'al pomodoro!']),
    grammarNote: Object.freeze({
      en: '“Sulla” = su (on) + la (the, feminine) -> “sulla pasta” (on the pasta).',
      yue: '「Sulla」= su（在上面）+ la（陰性定冠詞）-> sulla pasta（喺意粉上面）。',
      it: 'Preposizione articolata: su + la = sulla.',
    }),
  }),
  Object.freeze({
    id: 'diario_8',
    dishId: DISH_IDS.TAGLIERE,
    regionId: 'bologna',
    promptGloss: Object.freeze({
      en: 'Build: “Could you give me 100g of prosciutto, please?”',
      yue: '砌出句子：「請俾我 100 克風乾火腿，唔該。」',
    }),
    sentenceIt: 'Mi dia un etto di prosciutto, per favore.',
    tokens: Object.freeze(['Mi dia', 'un etto', 'di prosciutto,', 'per favore.']),
    grammarNote: Object.freeze({
      en: '“Mi dia…” is the polite formal request at any Italian market or deli.',
      yue: '「Mi dia…」（請俾我……）係意大利市集同熟食店最標準嘅敬語點餐句。',
      it: '“Mi dia…” (Lei) + “un etto di…” (100g).',
    }),
  }),
  Object.freeze({
    id: 'diario_9',
    dishId: DISH_IDS.TIRAMISU,
    regionId: 'venezia',
    promptGloss: Object.freeze({
      en: 'Build: “For dessert, I’ll have a house tiramisù.”',
      yue: '砌出句子：「甜品方面，我要一份招牌提拉米蘇。」',
    }),
    sentenceIt: 'Come dolce, prendo un tiramisù della casa.',
    tokens: Object.freeze(['Come dolce,', 'prendo', 'un tiramisù', 'della casa.']),
    grammarNote: Object.freeze({
      en: '“Della casa” (of the house) = house specialty. “Prendo” = I’ll have.',
      yue: '「Della casa」解招牌/自家製；「Prendo」解我要。',
      it: '“Come dolce” + “prendo” + “della casa”.',
    }),
  }),
  Object.freeze({
    id: 'diario_10',
    dishId: DISH_IDS.CANNOLI,
    regionId: 'sicilia',
    promptGloss: Object.freeze({
      en: 'Build: “Sicilian cannoli are crispy and sweet.”',
      yue: '砌出句子：「西西里脆卷又香脆又甜。」',
    }),
    sentenceIt: 'I cannoli siciliani sono croccanti e dolci.',
    tokens: Object.freeze(['I cannoli', 'siciliani', 'sono', 'croccanti e dolci.']),
    grammarNote: Object.freeze({
      en: 'Plural adjectives agree with plural nouns: “croccanti” & “dolci” (-e -> -i).',
      yue: '形容詞要跟名詞變複數：croccante -> croccanti；dolce -> dolci。',
      it: 'Accordo al plurale: i cannoli sono croccanti e dolci.',
    }),
  }),
  Object.freeze({
    id: 'diario_11',
    dishId: DISH_IDS.BISTECCA,
    regionId: 'firenze',
    promptGloss: Object.freeze({
      en: 'Build: “Flip the Florentine steak on the hot grill!”',
      yue: '砌出句子：「喺熱辣辣嘅烤架上反轉佛羅倫斯牛扒！」',
    }),
    sentenceIt: 'Gira la bistecca fiorentina sulla griglia calda!',
    tokens: Object.freeze(['Gira', 'la bistecca fiorentina', 'sulla griglia', 'calda!']),
    grammarNote: Object.freeze({
      en: 'In Italian, adjectives usually come AFTER the noun: “griglia calda” (hot grill).',
      yue: '意大利文形容詞通常放喺名詞後面：griglia calda（熱烤架）。',
      it: 'L’aggettivo di solito segue il nome: “griglia calda”.',
    }),
  }),
  Object.freeze({
    id: 'diario_12',
    dishId: DISH_IDS.BICERIN,
    regionId: 'torino',
    promptGloss: Object.freeze({
      en: 'Build: “Turin’s bicerin unites coffee, chocolate, and cream.”',
      yue: '砌出句子：「都靈三層咖啡結合咗咖啡、朱古力同忌廉。」',
    }),
    sentenceIt: 'Il bicerin di Torino unisce caffè, cioccolata e crema.',
    tokens: Object.freeze(['Il bicerin', 'di Torino', 'unisce caffè,', 'cioccolata e crema.']),
    grammarNote: Object.freeze({
      en: '“Di + city” shows origin: “di Torino” (from Turin), “di Roma” (from Rome).',
      yue: '「Di + 城市名」表示出產地：di Torino（都靈嘅）、di Roma（羅馬嘅）。',
      it: '“Di + città” indica la provenienza: il bicerin di Torino.',
    }),
  }),
]);

export function getMercatoScenario(indexOrId) {
  if (typeof indexOrId === 'string') {
    return MERCATO_SCENARIOS.find((s) => s.id === indexOrId) || MERCATO_SCENARIOS[0];
  }
  const idx = Math.abs(Math.floor(Number(indexOrId) || 0)) % MERCATO_SCENARIOS.length;
  return MERCATO_SCENARIOS[idx];
}

export function getRistoranteScenario(indexOrId) {
  if (typeof indexOrId === 'string') {
    return RISTORANTE_SCENARIOS.find((s) => s.id === indexOrId) || RISTORANTE_SCENARIOS[0];
  }
  const idx = Math.abs(Math.floor(Number(indexOrId) || 0)) % RISTORANTE_SCENARIOS.length;
  return RISTORANTE_SCENARIOS[idx];
}

export function getDiarioPuzzle(indexOrId) {
  if (typeof indexOrId === 'string') {
    return DIARIO_PUZZLES.find((p) => p.id === indexOrId) || DIARIO_PUZZLES[0];
  }
  const idx = Math.abs(Math.floor(Number(indexOrId) || 0)) % DIARIO_PUZZLES.length;
  return DIARIO_PUZZLES[idx];
}
