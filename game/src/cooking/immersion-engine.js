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
  const targetSet = new Set(targets);

  const state = {
    scenario,
    stage: 'pick', // 'pick' | 'dialogue' | 'done'
    picked: [],
    targetItems: targets,
    basketCorrect: false,
    selectedOption: null,
    done: false,
    correct: false,
    coinsEarned: 0,
    feedback: null,
    attempts: 0,
  };

  function checkBasketMatch() {
    const pickedSet = new Set(state.picked);
    const missing = targets.filter((id) => !pickedSet.has(id));
    const extra = state.picked.filter((id) => !targetSet.has(id));
    const ok = missing.length === 0 && extra.length === 0;
    state.basketCorrect = ok;
    return { ok, missing, extra };
  }

  function getState() {
    return {
      scenario: state.scenario,
      stage: state.stage,
      picked: state.picked.slice(),
      targetItems: state.targetItems.slice(),
      basketCorrect: state.basketCorrect,
      selectedOption: state.selectedOption,
      done: state.done,
      correct: state.correct,
      coinsEarned: state.coinsEarned,
      feedback: state.feedback,
      attempts: state.attempts,
    };
  }

  function toggleItem(itemId) {
    if (state.done || state.stage !== 'pick') {
      return { picked: state.picked.slice(), basketCorrect: state.basketCorrect, stage: state.stage };
    }
    const idx = state.picked.indexOf(itemId);
    if (idx >= 0) {
      state.picked.splice(idx, 1);
    } else {
      state.picked.push(itemId);
    }
    checkBasketMatch();
    return { picked: state.picked.slice(), basketCorrect: state.basketCorrect, stage: state.stage };
  }

  function confirmBasket() {
    if (state.done) {
      return { ok: state.basketCorrect, stage: state.stage, missing: [], extra: [] };
    }
    const res = checkBasketMatch();
    if (res.ok) {
      state.stage = 'dialogue';
    } else {
      state.attempts += 1;
    }
    return { ok: res.ok, stage: state.stage, missing: res.missing, extra: res.extra };
  }

  function chooseDialogue(optionIndex) {
    if (state.done) {
      return {
        done: state.done,
        correct: state.correct,
        coinsEarned: state.coinsEarned,
        feedback: state.feedback,
      };
    }
    const options = Array.isArray(scenario?.options) ? scenario.options : [];
    const opt = options[optionIndex] || null;
    state.selectedOption = optionIndex;
    state.correct = Boolean(opt && opt.correct);
    state.done = true;
    state.stage = 'done';
    state.coinsEarned = state.correct ? (state.attempts === 0 ? 18 : 12) : 4;
    state.feedback = (opt && opt.feedback) || null;
    return {
      done: state.done,
      correct: state.correct,
      coinsEarned: state.coinsEarned,
      feedback: state.feedback,
    };
  }

  return {
    getState,
    toggleItem,
    confirmBasket,
    chooseDialogue,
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
