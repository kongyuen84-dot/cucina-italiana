import {
  ACTIONS,
  CUSTOMER_ARCHETYPE_LIST,
  DAYS_TOTAL,
  EVENTS,
  FIXED_DT_MS,
  GRADES,
  LANGUAGES,
  MAX_ACTIVE_ORDERS,
  PHASES,
  UPGRADE_IDS,
  gradeFromScore,
} from './contract.js';
import { getRecipe } from '../data/recipes.js';
import {
  generateOrder,
  getCustomerNameForArchetype,
  getDayConfig,
} from '../data/italian-curriculum.js';
import {
  canUnlockNode,
  computeTalentBonuses,
  getStarterUnlockedIds,
  getUnlockedDishIds,
} from '../data/skill-tree.js';
import {
  getRegion,
  getStarterRegionId,
  isRegionUnlocked,
} from '../data/italy-tour.js';

export const UPGRADE_CATALOG = Object.freeze([
  { id: UPGRADE_IDS.SHARP_KNIFE, cost: 60, bonusScore: 8 },
  { id: UPGRADE_IDS.FAST_MOKA, cost: 80, bonusScore: 8 },
  { id: UPGRADE_IDS.WARM_BELL, cost: 100, patienceBonus: 0.25 },
  { id: UPGRADE_IDS.GOLDEN_APRON, cost: 140, tipMultiplier: 1.25 },
]);

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function createSimulation({ seed = 1337, lang = LANGUAGES.EN } = {}) {
  let state = createInitialState(seed, lang);
  let events = [];
  let orderCounter = 0;
  let nextSpawnAtMs = 0;

  function emit(type, payload = {}) {
    events.push({ type, atMs: state.timeElapsedMs, ...payload });
    if (events.length > 64) events.shift();
  }

  function createInitialState(initSeed, initLang) {
    return {
      phase: PHASES.TITLE,
      previousPhase: null,
      day: 1,
      endless: false,
      lang: initLang || LANGUAGES.EN,
      seed: initSeed,
      timeElapsedMs: 0,
      dayTimeLeftMs: 90000,
      dayDurationMs: 90000,
      lire: 0,
      totalLire: 0,
      reputation: 75,
      streak: 0,
      bestStreak: 0,
      orders: [],
      selectedOrderId: null,
      plate: null,
      activeMinigame: null,
      completedOrdersToday: 0,
      orderTargetToday: 4,
      missedOrdersToday: 0,
      perfettoToday: 0,
      earnedLireToday: 0,
      scoreSumToday: 0,
      daySummary: null,
      upgrades: {
        [UPGRADE_IDS.FAST_MOKA]: false,
        [UPGRADE_IDS.SHARP_KNIFE]: false,
        [UPGRADE_IDS.WARM_BELL]: false,
        [UPGRADE_IDS.GOLDEN_APRON]: false,
      },
      unlockedNodes: getStarterUnlockedIds(),
      talentBonuses: computeTalentBonuses(getStarterUnlockedIds()),
      dishMastery: {},
      currentRegionId: getStarterRegionId(),
      completedRegions: [],
      regionOrdersServed: 0,
      freshBuffCharges: 0,
      diarioCompletedIds: [],
      learnedVocab: [],
      lastFeedback: null,
    };
  }

  function unlockVocab(vocabIds) {
    if (!Array.isArray(vocabIds)) return;
    for (const id of vocabIds) {
      if (id && !state.learnedVocab.includes(id)) {
        state.learnedVocab.push(id);
        emit(EVENTS.VOCAB_LEARNED, { vocabId: id });
      }
    }
  }

  function findOpenSlot() {
    const used = new Set(state.orders.map((o) => o.slot));
    for (let s = 0; s < MAX_ACTIVE_ORDERS; s++) {
      if (!used.has(s)) return s;
    }
    return -1;
  }

  function spawnOrder() {
    const slot = findOpenSlot();
    if (slot === -1) return null;

    const cfg = getDayConfig(state.day);
    const region = getRegion(state.currentRegionId);
    const unlockedDishes = getUnlockedDishIds(state.unlockedNodes);
    let allowedDishes = unlockedDishes;
    if (region && Array.isArray(region.dishes) && region.dishes.length > 0) {
      const regionalUnlocked = region.dishes.filter((d) => unlockedDishes.includes(d));
      const sigs = region.dishes.slice(0, 2);
      allowedDishes = [...new Set([...sigs, ...regionalUnlocked])];
    }

    // Encounter variety: avoid repeating the most recent active order's dish when >= 2 dishes available
    const lastActiveDish = state.orders.length > 0 ? state.orders[state.orders.length - 1].dishId : null;
    const dishPool =
      allowedDishes.length >= 2 && lastActiveDish
        ? allowedDishes.filter((d) => d !== lastActiveDish)
        : allowedDishes;

    const raw = generateOrder(
      state.day,
      state.seed,
      orderCounter++,
      dishPool.length > 0 ? dishPool : allowedDishes,
      state.currentRegionId
    );

    // Encounter variety: avoid duplicating an archetype currently waiting in the queue
    const usedArchetypes = new Set(state.orders.map((o) => o.archetype));
    if (usedArchetypes.has(raw.archetype)) {
      const alt = CUSTOMER_ARCHETYPE_LIST.find((a) => !usedArchetypes.has(a));
      if (alt) {
        raw.archetype = alt;
        raw.customerName = getCustomerNameForArchetype(alt, orderCounter);
      }
    }
    const recipe = getRecipe(raw.dishId);
    const basePatienceSec = (recipe?.timeLimitSec || 35) * (cfg?.patienceMul || 1);
    const bellBonus = state.upgrades[UPGRADE_IDS.WARM_BELL] ? 1.25 : 1.0;
    const maxPatienceMs = Math.round(basePatienceSec * bellBonus * 1000);

    const order = {
      ...raw,
      slot,
      patienceMs: maxPatienceMs,
      maxPatienceMs,
      clarified: false,
      arrivedAtMs: state.timeElapsedMs,
    };

    state.orders.push(order);
    if (!state.selectedOrderId) {
      state.selectedOrderId = order.id;
    }
    unlockVocab(order.vocabIds);
    emit(EVENTS.ORDER_ARRIVED, { orderId: order.id, dishId: order.dishId, slot });
    return order;
  }

  function startDay(dayNum, endless = false) {
    const cfg = getDayConfig(dayNum);
    state.day = dayNum;
    state.endless = endless;
    state.phase = PHASES.PLAYING;
    state.previousPhase = null;
    state.dayDurationMs = (cfg?.durationSec || 95) * 1000;
    state.dayTimeLeftMs = state.dayDurationMs;
    const region = getRegion(state.currentRegionId);
    state.orderTargetToday = endless ? 999 : (region?.targetOrders || cfg?.orderTarget || 4);
    state.regionOrdersServed = 0;
    state.orders = [];
    state.selectedOrderId = null;
    state.plate = null;
    state.activeMinigame = null;
    state.completedOrdersToday = 0;
    state.missedOrdersToday = 0;
    state.perfettoToday = 0;
    state.earnedLireToday = 0;
    state.scoreSumToday = 0;
    state.daySummary = null;
    state.lastFeedback = null;
    nextSpawnAtMs = state.timeElapsedMs + 4500;

    emit(EVENTS.DAY_STARTED, { day: state.day, endless });
    spawnOrder();
  }

  function finishDay() {
    const avgScore =
      state.completedOrdersToday > 0
        ? Math.round(state.scoreSumToday / state.completedOrdersToday)
        : 0;
    const passed =
      state.endless ||
      (state.completedOrdersToday >= state.orderTargetToday && state.reputation > 0);

    state.daySummary = {
      day: state.day,
      served: state.completedOrdersToday,
      target: state.orderTargetToday,
      missed: state.missedOrdersToday,
      earnedLire: state.earnedLireToday,
      perfettoCount: state.perfettoToday,
      avgScore,
      passed,
    };
    state.activeMinigame = null;
    state.plate = null;
    state.phase = state.reputation <= 0 ? PHASES.GAME_OVER : PHASES.DAY_SUMMARY;
    emit(EVENTS.DAY_COMPLETED, { summary: state.daySummary });
  }

  function ensurePlateForOrder(order) {
    const recipe = getRecipe(order.dishId);
    if (!recipe) return null;
    if (!state.plate || state.plate.orderId !== order.id) {
      state.plate = {
        orderId: order.id,
        dishId: order.dishId,
        steps: [...recipe.steps],
        completedSteps: [],
        ready: false,
      };
    }
    return state.plate;
  }

  function dispatch(action) {
    if (!action || typeof action.type !== 'string') return state;

    switch (action.type) {
      case ACTIONS.SET_LANGUAGE: {
        if (Object.values(LANGUAGES).includes(action.lang)) {
          state.lang = action.lang;
        }
        break;
      }

      case ACTIONS.START_DAY: {
        if (action.regionId && getRegion(action.regionId)) {
          state.currentRegionId = action.regionId;
        }
        const targetDay = clamp(action.day || state.day || 1, 1, DAYS_TOTAL);
        startDay(targetDay, false);
        break;
      }

      case ACTIONS.START_ENDLESS: {
        startDay(DAYS_TOTAL + 1, true);
        break;
      }

      case ACTIONS.NEXT_DAY: {
        if (state.day < DAYS_TOTAL) {
          startDay(state.day + 1, false);
        } else {
          startDay(DAYS_TOTAL + 1, true);
        }
        break;
      }

      case ACTIONS.RESTART: {
        orderCounter = 0;
        events = [];
        state = createInitialState(action.seed ?? state.seed, state.lang);
        break;
      }

      case ACTIONS.TOGGLE_QUADERNO: {
        if (state.phase === PHASES.QUADERNO) {
          state.phase = state.previousPhase || PHASES.PLAYING;
          state.previousPhase = null;
        } else if (state.phase !== PHASES.COOKING_MINIGAME) {
          state.previousPhase =
            state.phase === PHASES.SKILL_TREE ? state.previousPhase || PHASES.PLAYING : state.phase;
          state.phase = PHASES.QUADERNO;
        }
        break;
      }

      case ACTIONS.TOGGLE_SKILL_TREE: {
        if (state.phase === PHASES.SKILL_TREE) {
          state.phase = state.previousPhase || PHASES.PLAYING;
          state.previousPhase = null;
        } else if (state.phase !== PHASES.COOKING_MINIGAME) {
          state.previousPhase =
            state.phase === PHASES.QUADERNO || state.phase === PHASES.ITALY_MAP
              ? state.previousPhase || PHASES.PLAYING
              : state.phase;
          state.phase = PHASES.SKILL_TREE;
        }
        break;
      }

      case ACTIONS.TOGGLE_ITALY_MAP: {
        if (state.phase === PHASES.ITALY_MAP) {
          state.phase = state.previousPhase || PHASES.PLAYING;
          state.previousPhase = null;
        } else if (state.phase !== PHASES.COOKING_MINIGAME) {
          state.previousPhase =
            state.phase === PHASES.QUADERNO || state.phase === PHASES.SKILL_TREE
              ? state.previousPhase || PHASES.PLAYING
              : state.phase;
          state.phase = PHASES.ITALY_MAP;
        }
        break;
      }

      case ACTIONS.TRAVEL_REGION: {
        const region = getRegion(action.regionId);
        if (!region || !isRegionUnlocked(region.id, state.completedRegions)) break;
        state.currentRegionId = region.id;
        state.previousPhase = null;
        startDay(state.day, state.endless);
        break;
      }

      case ACTIONS.UNLOCK_SKILL_NODE: {
        const check = canUnlockNode(action.nodeId, state.unlockedNodes, state.lire);
        if (!check || !check.ok || !check.node) break;
        state.lire -= check.node.costCoins;
        state.unlockedNodes = [...state.unlockedNodes, check.node.id];
        state.talentBonuses = computeTalentBonuses(state.unlockedNodes);
        emit(EVENTS.SKILL_NODE_UNLOCKED, {
          nodeId: check.node.id,
          dishId: check.node.dishId,
          cost: check.node.costCoins,
        });
        break;
      }

      case ACTIONS.SELECT_ORDER: {
        if (state.phase !== PHASES.PLAYING) break;
        const found = state.orders.find((o) => o.id === action.orderId);
        if (found) {
          state.selectedOrderId = found.id;
          emit(EVENTS.ORDER_SELECTED, { orderId: found.id });
        }
        break;
      }

      case ACTIONS.RING_BELL: {
        if (state.phase !== PHASES.PLAYING) break;
        const targetId = action.orderId || state.selectedOrderId;
        const order = state.orders.find((o) => o.id === targetId);
        if (order) {
          order.clarified = true;
          const bonusMs = state.upgrades[UPGRADE_IDS.WARM_BELL] ? 5000 : 2500;
          order.patienceMs = Math.min(order.maxPatienceMs, order.patienceMs + bonusMs);
          emit(EVENTS.BELL_RUNG, { orderId: order.id, clarifierIt: order.clarifierIt });
        }
        break;
      }

      case ACTIONS.START_COOKING_STEP: {
        if (state.phase !== PHASES.PLAYING) break;
        const order = state.orders.find((o) => o.id === (action.orderId || state.selectedOrderId));
        if (!order) break;
        const plate = ensurePlateForOrder(order);
        if (!plate || plate.ready) break;

        const nextStepIndex = plate.completedSteps.length;
        const expectedVerb = plate.steps[nextStepIndex];
        const requestedVerb = action.verbId || expectedVerb;
        if (requestedVerb !== expectedVerb) {
          // Wrong station clicked — gentle feedback, no crash
          state.lastFeedback = {
            text: expectedVerb,
            grade: GRADES.PECCATO,
            wrongStation: true,
            expectedVerb,
            atMs: state.timeElapsedMs,
          };
          break;
        }

        state.activeMinigame = {
          orderId: order.id,
          dishId: order.dishId,
          verbId: expectedVerb,
          stepIndex: nextStepIndex,
          totalSteps: plate.steps.length,
          startedAtMs: state.timeElapsedMs,
        };
        state.phase = PHASES.COOKING_MINIGAME;
        emit(EVENTS.STEP_STARTED, {
          orderId: order.id,
          dishId: order.dishId,
          verbId: expectedVerb,
          stepIndex: nextStepIndex,
        });
        break;
      }

      case ACTIONS.CANCEL_COOKING: {
        if (state.phase === PHASES.COOKING_MINIGAME) {
          state.activeMinigame = null;
          state.phase = PHASES.PLAYING;
        }
        break;
      }

      case ACTIONS.COMPLETE_COOKING_STEP: {
        if (state.phase !== PHASES.COOKING_MINIGAME || !state.activeMinigame || !state.plate) {
          break;
        }
        let rawScore = clamp(Math.round(action.score ?? 70), 0, 100);
        if (state.upgrades[UPGRADE_IDS.SHARP_KNIFE] && state.activeMinigame.verbId === 'taglia') {
          rawScore = clamp(rawScore + 8, 0, 100);
        }
        if (state.upgrades[UPGRADE_IDS.FAST_MOKA] && state.activeMinigame.verbId === 'versa') {
          rawScore = clamp(rawScore + 8, 0, 100);
        }
        const grade = gradeFromScore(rawScore);

        state.plate.completedSteps.push({
          verbId: state.activeMinigame.verbId,
          score: rawScore,
          grade,
        });

        const completedVerb = state.activeMinigame.verbId;
        state.activeMinigame = null;
        state.phase = PHASES.PLAYING;

        emit(EVENTS.STEP_COMPLETED, {
          verbId: completedVerb,
          score: rawScore,
          grade,
        });

        if (state.plate.completedSteps.length >= state.plate.steps.length) {
          state.plate.ready = true;
          emit(EVENTS.DISH_PLATED, {
            orderId: state.plate.orderId,
            dishId: state.plate.dishId,
          });
        }
        break;
      }

      case ACTIONS.DISCARD_PLATE: {
        if (state.phase !== PHASES.PLAYING) break;
        state.plate = null;
        break;
      }

      case ACTIONS.SERVE_ORDER: {
        if (state.phase !== PHASES.PLAYING || !state.plate || !state.plate.ready) break;
        const targetId = action.orderId || state.plate.orderId || state.selectedOrderId;
        const idx = state.orders.findIndex((o) => o.id === targetId);
        if (idx === -1) {
          state.plate = null;
          break;
        }

        const order = state.orders[idx];
        const recipe = getRecipe(order.dishId);
        const avgStepScore =
          state.plate.completedSteps.reduce((acc, s) => acc + s.score, 0) /
          Math.max(1, state.plate.completedSteps.length);
        const patienceRatio = order.patienceMs / Math.max(1, order.maxPatienceMs);
        const finalScore = clamp(Math.round(avgStepScore * 0.8 + patienceRatio * 20), 0, 100);
        const grade = gradeFromScore(finalScore);

        const basePrice = recipe?.basePrice || 15;
        const gradeMul = grade === GRADES.PERFETTO ? 1.4 : grade === GRADES.BENE ? 1.0 : 0.6;
        const apronMul = state.upgrades[UPGRADE_IDS.GOLDEN_APRON] ? 1.25 : 1.0;
        const tb = state.talentBonuses || {};
        const catBonus =
          recipe?.category === 'bevande'
            ? tb.drinkTips || 0
            : recipe?.category === 'dolci'
              ? tb.dessertTips || 0
              : 0;
        const talentMul = 1 + (tb.allCoinsMul || 0) + catBonus;
        const freshMul = state.freshBuffCharges > 0 ? 1.25 : 1.0;
        if (state.freshBuffCharges > 0) {
          state.freshBuffCharges -= 1;
        }
        const earned = Math.round(basePrice * gradeMul * apronMul * talentMul * freshMul);

        state.lire += earned;
        state.totalLire += earned;
        state.earnedLireToday += earned;
        state.completedOrdersToday += 1;
        state.regionOrdersServed += 1;
        state.scoreSumToday += finalScore;
        state.dishMastery[order.dishId] = (state.dishMastery[order.dishId] || 0) + 1;

        const curRegion = getRegion(state.currentRegionId);
        if (
          curRegion &&
          state.regionOrdersServed >= curRegion.targetOrders &&
          !state.completedRegions.includes(curRegion.id)
        ) {
          state.completedRegions = [...state.completedRegions, curRegion.id];
          emit(EVENTS.REGION_STAMP_EARNED, {
            regionId: curRegion.id,
            stampIcon: curRegion.stampIcon,
          });
        }

        if (grade === GRADES.PERFETTO) {
          state.perfettoToday += 1;
          state.streak += 1;
          state.bestStreak = Math.max(state.bestStreak, state.streak);
          state.reputation = clamp(state.reputation + 5, 0, 100);
        } else if (grade === GRADES.BENE) {
          state.streak += 1;
          state.bestStreak = Math.max(state.bestStreak, state.streak);
          state.reputation = clamp(state.reputation + 2, 0, 100);
        } else {
          state.streak = 0;
          state.reputation = clamp(state.reputation - 5, 0, 100);
        }

        state.lastFeedback = {
          text: grade === GRADES.PECCATO ? order.angryIt : order.praiseIt,
          grade,
          earned,
          score: finalScore,
          customerName: order.customerName,
          atMs: state.timeElapsedMs,
        };

        state.orders.splice(idx, 1);
        state.plate = null;
        state.selectedOrderId = state.orders[0]?.id || null;

        emit(EVENTS.ORDER_SERVED, {
          orderId: order.id,
          dishId: order.dishId,
          grade,
          score: finalScore,
          earned,
        });

        if (!state.endless && state.completedOrdersToday >= state.orderTargetToday) {
          finishDay();
        } else if (state.orders.length === 0) {
          spawnOrder();
        }
        break;
      }

      case ACTIONS.BUY_UPGRADE: {
        const upg = UPGRADE_CATALOG.find((u) => u.id === action.upgradeId);
        if (!upg || state.upgrades[upg.id]) break;
        if (state.lire < upg.cost) break;
        state.lire -= upg.cost;
        state.upgrades[upg.id] = true;
        emit(EVENTS.UPGRADE_BOUGHT, { upgradeId: upg.id, cost: upg.cost });
        break;
      }

      default:
        break;
    }

    return state;
  }

  function step(dtMs = FIXED_DT_MS) {
    const dt = clamp(dtMs, 0, 250);
    state.timeElapsedMs += dt;

    if (state.phase !== PHASES.PLAYING) {
      return state;
    }

    if (!state.endless) {
      state.dayTimeLeftMs = Math.max(0, state.dayTimeLeftMs - dt);
    }

    // Drain customer patience (slowed by patienceSlow talent bonus)
    const patienceDecayMul = 1 - clamp(state.talentBonuses?.patienceSlow || 0, 0, 0.6);
    for (let i = state.orders.length - 1; i >= 0; i--) {
      const o = state.orders[i];
      o.patienceMs -= dt * patienceDecayMul;
      if (o.patienceMs <= 0) {
        state.orders.splice(i, 1);
        state.missedOrdersToday += 1;
        state.streak = 0;
        state.reputation = clamp(state.reputation - 15, 0, 100);
        state.lastFeedback = {
          text: o.angryIt,
          grade: GRADES.PECCATO,
          expired: true,
          customerName: o.customerName,
          atMs: state.timeElapsedMs,
        };
        if (state.plate && state.plate.orderId === o.id) {
          state.plate = null;
        }
        if (state.selectedOrderId === o.id) {
          state.selectedOrderId = state.orders[0]?.id || null;
        }
        emit(EVENTS.ORDER_EXPIRED, { orderId: o.id, dishId: o.dishId });
      }
    }

    if (state.reputation <= 0) {
      finishDay();
      return state;
    }

    if (!state.endless && state.dayTimeLeftMs <= 0) {
      finishDay();
      return state;
    }

    // Spawn new orders periodically
    if (state.orders.length < MAX_ACTIVE_ORDERS && state.timeElapsedMs >= nextSpawnAtMs) {
      spawnOrder();
      nextSpawnAtMs = state.timeElapsedMs + (state.endless ? 7500 : 9500);
    }

    return state;
  }

  function hydrateSave(data) {
    if (!data || typeof data !== 'object') return state;
    if (Number.isFinite(data.lire) && data.lire >= 0) state.lire = Math.floor(data.lire);
    if (Number.isFinite(data.totalLire) && data.totalLire >= 0) {
      state.totalLire = Math.floor(data.totalLire);
    }
    if (Array.isArray(data.unlockedNodes) && data.unlockedNodes.length > 0) {
      const merged = new Set([...getStarterUnlockedIds(), ...data.unlockedNodes.filter((x) => typeof x === 'string')]);
      state.unlockedNodes = [...merged];
      state.talentBonuses = computeTalentBonuses(state.unlockedNodes);
    }
    if (Array.isArray(data.completedRegions)) {
      state.completedRegions = [...new Set(data.completedRegions.filter((x) => typeof x === 'string'))];
    }
    if (data.dishMastery && typeof data.dishMastery === 'object') {
      state.dishMastery = { ...data.dishMastery };
    }
    if (typeof data.currentRegionId === 'string' && getRegion(data.currentRegionId)) {
      state.currentRegionId = data.currentRegionId;
    }
    if (Number.isFinite(data.freshBuffCharges) && data.freshBuffCharges >= 0) {
      state.freshBuffCharges = Math.floor(data.freshBuffCharges);
    }
    if (Array.isArray(data.diarioCompletedIds)) {
      state.diarioCompletedIds = [...new Set(data.diarioCompletedIds.filter((x) => typeof x === 'string'))];
    }
    if (typeof data.lang === 'string' && Object.values(LANGUAGES).includes(data.lang)) {
      state.lang = data.lang;
    }
    return state;
  }

  return {
    getState: () => state,
    dispatch,
    step,
    hydrateSave,
    getEvents: () => [...events],
    clearEvents: () => {
      events = [];
    },
    reset: (opts = {}) => {
      orderCounter = 0;
      events = [];
      state = createInitialState(opts.seed ?? seed, opts.lang ?? state.lang);
      return state;
    },
  };
}
