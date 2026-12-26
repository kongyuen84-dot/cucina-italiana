// Headless stateful controllers for the 3 Italian Immersion Modes:
// - Al Mercato (market shopping + haggling dialogue)
// - Al Ristorante (customer allergy / complaint diplomacy)
// - Il Diario (clickable Italian word-tile sentence builder)
// Zero DOM/window dependencies — 100% Node.js headless-safe.

function hashSeed(seed) {
  let s = typeof seed === 'number' && Number.isFinite(seed) ? Math.floor(seed) : 1337;
  if (typeof seed === 'string') {
    s = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      s ^= seed.charCodeAt(i);
      s = Math.imul(s, 16777619);
    }
  }
  return (s >>> 0) || 1337;
}

function nextRand(state) {
  state.s = (Math.imul(state.s, 1664525) + 1013904223) >>> 0;
  return state.s / 0x100000000;
}

function deterministicShuffle(items, seed) {
  const arr = items.slice();
  const rng = { s: hashSeed(seed) };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand(rng) * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  // If shuffle accidentally kept exact original order and length > 1, rotate by 1
  if (arr.length > 1 && arr.every((v, idx) => v === items[idx])) {
    arr.push(arr.shift());
  }
  return arr;
}

function normalizeItalianSentence(str) {
  return String(str || '')
    .trim()
    .replace(/\s+([,.;!?])/g, '$1')
    .replace(/\s+/g, ' ');
}

export function createMercatoSession(scenario) {
  const targets = Array.isArray(scenario?.targetItems) ? scenario.targetItems.slice() : [];
  const targetCounts = {};
  if (scenario?.targetCounts && typeof scenario.targetCounts === 'object') {
    for (const [k, v] of Object.entries(scenario.targetCounts)) {
      const n = Math.max(1, Math.floor(Number(v) || 1));
      targetCounts[k] = n;
    }
  } else {
    targets.forEach((id, idx) => {
      // Deterministic quantity 1..3 per target item (first item 2, others 1..2 for snappy play)
      const h = hashSeed(`${scenario?.id || 'mercato'}:${id}:${idx}`);
      targetCounts[id] = idx === 0 ? 2 : 1 + (h % 2);
    });
  }

  const basketCounts = {};
  for (const id of Object.keys(targetCounts)) {
    basketCounts[id] = 0;
  }

  const priceEur =
    Number.isFinite(scenario?.priceEur) && scenario.priceEur >= 2
      ? Math.floor(scenario.priceEur)
      : 4 + (hashSeed(scenario?.id || 'mercato_price') % 8); // 4..11

  const state = {
    scenario,
    stage: 'shopping', // 'shopping' | 'checkout' | 'done'
    targetItems: Object.keys(targetCounts),
    targetCounts,
    basketCounts,
    basketHistory: [],
    picked: [],
    basketCorrect: false,
    priceEur,
    paidEur: 0,
    coinsPlaced: [],
    haggled: false,
    haggleSuccess: false,
    done: false,
    correct: false,
    coinsEarned: 0,
    attempts: 0,
  };

  function isAllMatched() {
    const keys = Object.keys(state.targetCounts);
    if (keys.length === 0) return true;
    return keys.every((id) => (state.basketCounts[id] || 0) === state.targetCounts[id]);
  }

  function syncPicked() {
    state.picked = Object.keys(state.basketCounts).filter((id) => (state.basketCounts[id] || 0) > 0);
    state.basketCorrect = isAllMatched();
  }

  function getState() {
    return {
      scenario: state.scenario,
      stage: state.stage,
      targetItems: state.targetItems.slice(),
      targetCounts: { ...state.targetCounts },
      basketCounts: { ...state.basketCounts },
      basketHistory: state.basketHistory.slice(),
      picked: state.picked.slice(),
      basketCorrect: state.basketCorrect,
      priceEur: state.priceEur,
      paidEur: state.paidEur,
      coinsPlaced: state.coinsPlaced.slice(),
      haggled: state.haggled,
      haggleSuccess: state.haggleSuccess,
      done: state.done,
      correct: state.correct,
      coinsEarned: state.coinsEarned,
      attempts: state.attempts,
    };
  }

  function addItem(itemId) {
    if (state.done || state.stage !== 'shopping') {
      return {
        ok: false,
        wrongItem: false,
        overCount: false,
        count: state.basketCounts[itemId] || 0,
        needed: state.targetCounts[itemId] || 0,
        allMatched: isAllMatched(),
      };
    }
    const needed = state.targetCounts[itemId] || 0;
    const cur = state.basketCounts[itemId] || 0;
    if (needed <= 0) {
      state.attempts += 1;
      return { ok: false, wrongItem: true, overCount: false, count: cur, needed: 0, allMatched: isAllMatched() };
    }
    if (cur >= needed) {
      state.attempts += 1;
      return { ok: false, wrongItem: false, overCount: true, count: cur, needed, allMatched: isAllMatched() };
    }
    state.basketCounts[itemId] = cur + 1;
    state.basketHistory.push(itemId);
    syncPicked();
    return {
      ok: true,
      wrongItem: false,
      overCount: false,
      count: state.basketCounts[itemId],
      needed,
      allMatched: state.basketCorrect,
    };
  }

  function removeItem(itemId) {
    if (state.done || state.stage !== 'shopping') {
      return { ok: false, count: 0, allMatched: isAllMatched() };
    }
    const targetId = itemId || state.basketHistory[state.basketHistory.length - 1];
    if (!targetId) return { ok: false, count: 0, allMatched: isAllMatched() };
    const cur = state.basketCounts[targetId] || 0;
    if (cur <= 0) return { ok: false, count: 0, allMatched: isAllMatched() };
    state.basketCounts[targetId] = cur - 1;
    const hIdx = state.basketHistory.lastIndexOf(targetId);
    if (hIdx >= 0) state.basketHistory.splice(hIdx, 1);
    syncPicked();
    return { ok: true, itemId: targetId, count: state.basketCounts[targetId], allMatched: state.basketCorrect };
  }

  function confirmBasket() {
    if (state.done) {
      return { ok: state.basketCorrect, stage: state.stage, priceEur: state.priceEur, missing: [] };
    }
    const missing = Object.keys(state.targetCounts).filter(
      (id) => (state.basketCounts[id] || 0) < state.targetCounts[id]
    );
    const ok = isAllMatched();
    if (ok) {
      state.stage = 'checkout';
    } else {
      state.attempts += 1;
    }
    return { ok, stage: state.stage, priceEur: state.priceEur, missing };
  }

  function addCoin(value) {
    if (state.done || state.stage !== 'checkout') {
      return { paidEur: state.paidEur, priceEur: state.priceEur, coinsPlaced: state.coinsPlaced.slice() };
    }
    const v = Number(value);
    if (v !== 1 && v !== 2 && v !== 5) {
      return { paidEur: state.paidEur, priceEur: state.priceEur, coinsPlaced: state.coinsPlaced.slice() };
    }
    state.coinsPlaced.push(v);
    state.paidEur += v;
    return { paidEur: state.paidEur, priceEur: state.priceEur, coinsPlaced: state.coinsPlaced.slice() };
  }

  function clearCoins() {
    if (state.done || state.stage !== 'checkout') {
      return { paidEur: state.paidEur, priceEur: state.priceEur, coinsPlaced: state.coinsPlaced.slice() };
    }
    state.coinsPlaced.length = 0;
    state.paidEur = 0;
    return { paidEur: 0, priceEur: state.priceEur, coinsPlaced: [] };
  }

  function tryHaggle() {
    if (state.done || state.stage !== 'checkout' || state.haggled) {
      return { ok: false, newPrice: state.priceEur, lineIt: 'Prezzo già deciso!' };
    }
    state.haggled = true;
    if (state.priceEur > 2) {
      state.priceEur -= 1;
      state.haggleSuccess = true;
      return { ok: true, newPrice: state.priceEur, lineIt: 'Va bene, uno sconto per te!' };
    }
    return { ok: false, newPrice: state.priceEur, lineIt: 'Mi dispiace, prezzo fisso!' };
  }

  function pay() {
    if (state.done) {
      return {
        ok: state.correct,
        done: state.done,
        correct: state.correct,
        coinsEarned: state.coinsEarned,
        paidEur: state.paidEur,
        priceEur: state.priceEur,
      };
    }
    if (state.stage !== 'checkout') {
      return { ok: false, reason: 'not_checkout', paidEur: state.paidEur, priceEur: state.priceEur };
    }
    if (state.paidEur < state.priceEur) {
      return {
        ok: false,
        reason: 'too_low',
        diff: state.priceEur - state.paidEur,
        paidEur: state.paidEur,
        priceEur: state.priceEur,
      };
    }
    if (state.paidEur > state.priceEur) {
      return {
        ok: false,
        reason: 'too_high',
        diff: state.paidEur - state.priceEur,
        paidEur: state.paidEur,
        priceEur: state.priceEur,
      };
    }
    state.stage = 'done';
    state.done = true;
    state.correct = true;
    state.coinsEarned = 10 + (state.haggleSuccess ? 3 : 0);
    return {
      ok: true,
      done: true,
      correct: true,
      coinsEarned: state.coinsEarned,
      paidEur: state.paidEur,
      priceEur: state.priceEur,
    };
  }

  return {
    getState,
    addItem,
    removeItem,
    toggleItem: addItem,
    confirmBasket,
    addCoin,
    clearCoins,
    tryHaggle,
    pay,
  };
}

export function createRistoranteSession(scenario) {
  const state = {
    scenario,
    selectedOption: null,
    done: false,
    correct: false,
    coinsEarned: 0,
    repDelta: 0,
    feedback: null,
  };

  function getState() {
    return { ...state };
  }

  function chooseReply(optionIndex) {
    if (state.done) {
      return {
        done: state.done,
        correct: state.correct,
        coinsEarned: state.coinsEarned,
        repDelta: state.repDelta,
        feedback: state.feedback,
      };
    }
    const options = Array.isArray(scenario?.options) ? scenario.options : [];
    const opt = options[optionIndex] || null;
    state.selectedOption = optionIndex;
    state.correct = Boolean(opt && opt.correct);
    state.done = true;
    state.coinsEarned = state.correct ? 20 : 5;
    state.repDelta = state.correct ? 1 : -1;
    state.feedback = (opt && opt.feedback) || null;
    return {
      done: state.done,
      correct: state.correct,
      coinsEarned: state.coinsEarned,
      repDelta: state.repDelta,
      feedback: state.feedback,
    };
  }

  return {
    getState,
    chooseReply,
  };
}

export function createDiarioSession(puzzle, seed = 1) {
  const targetTokens = Array.isArray(puzzle?.tokens) ? puzzle.tokens.slice() : [];
  const targetIt = puzzle?.sentenceIt || normalizeItalianSentence(targetTokens.join(' '));
  const shuffledTexts = deterministicShuffle(targetTokens, seed);

  const state = {
    puzzle,
    tiles: shuffledTexts.map((text, idx) => ({ id: idx, text, used: false })),
    placed: [],
    done: false,
    correct: false,
    attempts: 0,
    coinsEarned: 0,
  };

  function assembledIt() {
    return normalizeItalianSentence(state.placed.map((p) => p.text).join(' '));
  }

  function getState() {
    return {
      puzzle: state.puzzle,
      tiles: state.tiles.map((t) => ({ ...t })),
      placed: state.placed.map((p) => ({ ...p })),
      done: state.done,
      correct: state.correct,
      attempts: state.attempts,
      coinsEarned: state.coinsEarned,
      assembledIt: assembledIt(),
      targetIt,
    };
  }

  function pickTile(tileIndex) {
    if (state.done) return getState();
    const tile = state.tiles[tileIndex];
    if (!tile || tile.used) return getState();
    tile.used = true;
    state.placed.push({ tileIndex, text: tile.text });
    return getState();
  }

  function removePlaced(slotIndex) {
    if (state.done) return getState();
    if (slotIndex < 0 || slotIndex >= state.placed.length) return getState();
    const [removed] = state.placed.splice(slotIndex, 1);
    if (removed && state.tiles[removed.tileIndex]) {
      state.tiles[removed.tileIndex].used = false;
    }
    return getState();
  }

  function clear() {
    if (state.done) return getState();
    for (const t of state.tiles) t.used = false;
    state.placed.length = 0;
    return getState();
  }

  function checkAnswer() {
    const assembled = assembledIt();
    if (state.done) {
      return {
        done: state.done,
        correct: state.correct,
        coinsEarned: state.coinsEarned,
        assembledIt: assembled,
        targetIt,
      };
    }
    state.attempts += 1;
    const tokensMatch =
      state.placed.length === targetTokens.length &&
      state.placed.every((p, i) => p.text === targetTokens[i]);
    const textMatch = assembled.toLowerCase() === normalizeItalianSentence(targetIt).toLowerCase();
    const isCorrect = tokensMatch || textMatch;
    state.correct = isCorrect;
    if (isCorrect) {
      state.done = true;
      state.coinsEarned = state.attempts <= 1 ? 22 : 14;
    }
    return {
      done: state.done,
      correct: state.correct,
      coinsEarned: state.coinsEarned,
      assembledIt: assembled,
      targetIt,
    };
  }

  return {
    getState,
    pickTile,
    removePlaced,
    clear,
    checkAnswer,
  };
}
