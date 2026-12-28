import {
  ACTIONS,
  EVENTS,
  FIXED_DT_MS,
  GRADES,
  IMMERSION_MODES,
  LANGUAGES,
  PHASES,
} from './engine/contract.js';
import { UPGRADE_CATALOG, createSimulation } from './engine/simulation.js';
import { attachGABridge } from './engine/ga-bridge.js';
import { getRecipe } from './data/recipes.js';
import { QUADERNO_ENTRIES, VERB_GUIDE } from './data/italian-curriculum.js';
import {
  SKILL_BRANCHES,
  SKILL_EDGES,
  SKILL_NODES,
  canUnlockNode,
  getSkillNode,
  getUnlockedDishIds,
} from './data/skill-tree.js';
import {
  ITALY_REGIONS,
  getRegion,
  isRegionUnlocked,
} from './data/italy-tour.js';
import {
  DIARIO_PUZZLES,
  MERCATO_SCENARIOS,
  RISTORANTE_SCENARIOS,
} from './data/immersion-modes.js';
import {
  createDiarioSession,
  createMercatoSession,
  createRistoranteSession,
} from './cooking/immersion-engine.js';
import { t } from './data/i18n.js';
import { getMinigameById } from './cooking/registry.js';
import { createKitchenRenderer } from './render/kitchen-renderer.js';
import { createMercatoRenderer } from './render/mercato-renderer.js';
import { artAssets } from './render/asset-loader.js';
import { createSoundEngine } from './audio/sound-engine.js';
import {
  isVoiceEnabled,
  setVoiceEnabled,
  speakCustomerLine,
  speakItalian,
  stopSpeaking,
} from './audio/speech-voice.js';

const SAVE_KEY = 'mercato_del_sole_save_v1';

const sim = createSimulation({ seed: 2025, lang: LANGUAGES.EN });
const sound = createSoundEngine();

let vocabRecall = {};

function loadProgress() {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    sim.hydrateSave(parsed);
    if (parsed && parsed.vocabRecall && typeof parsed.vocabRecall === 'object') {
      vocabRecall = { ...parsed.vocabRecall };
    }
  } catch {
    // Ignore corrupted storage
  }
}

function saveProgress() {
  try {
    if (typeof localStorage === 'undefined') return;
    const s = sim.getState();
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        lire: s.lire,
        totalLire: s.totalLire,
        unlockedNodes: s.unlockedNodes,
        completedRegions: s.completedRegions,
        dishMastery: s.dishMastery,
        currentRegionId: s.currentRegionId,
        freshBuffCharges: s.freshBuffCharges,
        diarioCompletedIds: s.diarioCompletedIds,
        vocabRecall,
        lang: s.lang,
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

function recordRecallHit(word, stageName) {
  if (!word || !word.id || !stageName) return false;
  const entry = vocabRecall[word.id] || { stages: [] };
  if (!Array.isArray(entry.stages)) entry.stages = [];
  if (entry.stages.includes(stageName) || entry.stages.length >= 3) return false;
  entry.stages.push(stageName);
  vocabRecall[word.id] = entry;
  if (entry.stages.length === 3) {
    const s = sim.getState();
    s.lire += 15;
    sound.play('perfetto');
    speakItalian(word.it, { rate: 0.88, interrupt: true });
    renderer.vfx?.emit('confetti', 480, 260);
    renderer.vfx?.emit('floatText', 480, 220, { text: `🇮🇹 ${word.it} +€15!` });
  }
  saveProgress();
  return true;
}

function checkCrossContextRecall(stageName, textOrIds) {
  const s = sim.getState();
  const reg = getRegion(s.currentRegionId);
  const focus = reg?.focusWords || [];
  if (!focus.length) return;
  const haystack = Array.isArray(textOrIds)
    ? textOrIds.join(' ').toLowerCase()
    : String(textOrIds || '').toLowerCase();
  for (const w of focus) {
    const tokens = [w.id, w.it, ...(w.matchTokens || [])]
      .filter(Boolean)
      .map((x) => String(x).toLowerCase());
    if (tokens.some((tok) => haystack.includes(tok))) {
      recordRecallHit(w, stageName);
    }
  }
}

loadProgress();
artAssets.preloadCore();

const kitchenCanvas = document.getElementById('kitchen-canvas');
const mgCanvas = document.getElementById('minigame-canvas');
const mgCtx = mgCanvas.getContext('2d');
const renderer = createKitchenRenderer(kitchenCanvas);

// DOM references
const appEl = document.getElementById('app');
const hudCity = document.getElementById('hud-city');
const hudTimer = document.getElementById('hud-timer');
const hudOrders = document.getElementById('hud-orders');
const hudLire = document.getElementById('hud-lire');
const hudFresh = document.getElementById('hud-fresh');
const hudRep = document.getElementById('hud-rep');
const orderItalian = document.getElementById('order-italian');
const orderHint = document.getElementById('order-hint');
const orderGlossTokens = document.getElementById('order-gloss-tokens');
const btnOrderSpeak = document.getElementById('btn-order-speak');
const stepPills = document.getElementById('step-pills');
const btnScusi = document.getElementById('btn-scusi');
const btnCookOrServe = document.getElementById('btn-cook-or-serve');
const btnCityHub = document.getElementById('btn-city-hub');
const btnSkillTree = document.getElementById('btn-skill-tree');
const btnSkillTreeLabel = document.getElementById('btn-skill-tree-label');
const skillTreeDot = document.getElementById('skill-tree-dot');
const btnMute = document.getElementById('btn-mute');

const overlayTitle = document.getElementById('overlay-title');
const overlayCityHub = document.getElementById('overlay-city-hub');
const overlayMinigame = document.getElementById('overlay-minigame');
const overlaySummary = document.getElementById('overlay-summary');
const overlayQuaderno = document.getElementById('overlay-quaderno');
const overlaySkillTree = document.getElementById('overlay-skill-tree');
const overlayItalyMap = document.getElementById('overlay-italy-map');
const overlayGameover = document.getElementById('overlay-gameover');

const orderBarEl = document.getElementById('order-bar');
const panelMercato = document.getElementById('panel-mercato');
const panelRistorante = document.getElementById('panel-ristorante');
const panelDiario = document.getElementById('panel-diario');

let selectedMapRegionId = 'roma';
let selectedStartRegionId = 'roma';
let selectedTalentNodeId = 'espresso';
let activeTalentBranch = 'bevande';
let showCityHub = false;
let currentMode = IMMERSION_MODES.CUCINA;
let mercatoIdx = 0;
let ristoranteIdx = 0;
let diarioIdx = 0;
let mercatoSession = null;
let mercatoRenderer = null;
let mercatoDrag = null;
let mercatoVendorBubble = '';
let mercatoVendorMood = 'neutral';
let ristoranteSession = null;
let diarioSession = null;

const mgVerbBadge = document.getElementById('mg-verb-badge');
const mgVerbGuide = document.getElementById('mg-verb-guide');
const btnMgSpeak = document.getElementById('btn-mg-speak');
const mgDishName = document.getElementById('mg-dish-name');
const mgPrompt = document.getElementById('mg-prompt');
const mgResultBanner = document.getElementById('mg-result-banner');

let activeMg = null; // { mod, state, finishTimerMs, completed }
let hoveredTarget = null;
let lastFrameMs = performance.now();
let simAccumMs = 0;
let lastMgSfxMs = 0;

attachGABridge(sim, {
  getActiveMinigame: () => activeMg,
});

function formatTime(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getSelectedOrder(state) {
  return state.orders.find((o) => o.id === state.selectedOrderId) || state.orders[0] || null;
}

function getCanvasPoint(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / Math.max(1, rect.width);
  const scaleY = canvas.height / Math.max(1, rect.height);
  return {
    x: (ev.clientX - rect.left) * scaleX,
    y: (ev.clientY - rect.top) * scaleY,
  };
}

function startMinigameRuntime(state) {
  const meta = state.activeMinigame;
  if (!meta) return;
  const mod = getMinigameById(meta.verbId);
  if (!mod) return;

  const recipe = getRecipe(meta.dishId);
  const mastery = state.dishMastery?.[meta.dishId] || 0;
  const immersionLevel = mastery >= 2 ? 2 : mastery === 1 ? 1 : 0;
  const mgState = mod.init({
    dishId: meta.dishId,
    day: state.day,
    seed: state.seed + state.timeElapsedMs,
    immersionLevel,
    talentBonuses: state.talentBonuses || {},
  });

  activeMg = { mod, state: mgState, finishTimerMs: 0, completed: false, midSpoken: false };

  const verbInfo = VERB_GUIDE?.[meta.verbId];
  const verbCmd = verbInfo?.it || mod.verbIt || `${meta.verbId.toUpperCase()}!`;
  mgVerbBadge.textContent = verbCmd;
  if (mgVerbGuide) {
    if (verbInfo) {
      if (state.lang === LANGUAGES.YUE) {
        mgVerbGuide.textContent = `${verbInfo.pronunciation} · ${verbInfo.beginnerTag.yue}`;
      } else if (state.lang === LANGUAGES.EN) {
        mgVerbGuide.textContent = `${verbInfo.pronunciation} · ${verbInfo.beginnerTag.en}`;
      } else {
        mgVerbGuide.textContent = verbInfo.pronunciation;
      }
    } else {
      mgVerbGuide.textContent = '';
    }
  }
  mgDishName.textContent = recipe?.name?.it || meta.dishId;
  const advPrompt =
    immersionLevel >= 1 && verbInfo?.advancedPrompt
      ? verbInfo.advancedPrompt[state.lang] || verbInfo.advancedPrompt.it
      : null;
  mgPrompt.textContent =
    advPrompt || mod.prompt?.[state.lang] || mod.prompt?.en || 'Complete the cooking step!';
  mgResultBanner.classList.add('hidden');
  mgResultBanner.textContent = '';

  speakItalian(`${verbCmd} ${recipe?.name?.it || ''}`.trim(), { rate: 0.85, interrupt: true });
}

function processSimEvents(state) {
  const evs = sim.getEvents();
  if (!evs.length) return;
  sim.clearEvents();

  for (const ev of evs) {
    switch (ev.type) {
      case EVENTS.DAY_STARTED:
        sound.unlock();
        sound.startBgm();
        break;
      case EVENTS.ORDER_ARRIVED: {
        sound.play('order');
        const order = state.orders.find((o) => o.id === ev.orderId);
        if (order && state.orders.length === 1) {
          speakCustomerLine(order.italianLine, order.archetype, {
            rate: state.day <= 2 ? 0.85 : 0.95,
            interrupt: true,
          });
        }
        break;
      }
      case EVENTS.BELL_RUNG:
        sound.play('bell');
        renderer.vfx?.emit('ring', 850, 385);
        renderer.vfx?.emit('floatText', 850, 355, { text: 'Scusi?' });
        if (ev.clarifierIt) {
          speakItalian(ev.clarifierIt, { rate: 0.8, interrupt: true });
        }
        break;
      case EVENTS.STEP_STARTED:
        startMinigameRuntime(state);
        break;
      case EVENTS.STEP_COMPLETED:
        sound.play(ev.grade || GRADES.BENE);
        if (ev.verbId) checkCrossContextRecall('cucina', ev.verbId);
        if (ev.grade === GRADES.PERFETTO) {
          renderer.vfx?.emit('confetti', 480, 340);
          renderer.vfx?.emit('floatText', 480, 300, { text: 'Perfetto!' });
          speakItalian('Perfetto!', { rate: 0.9, interrupt: true });
        } else if (ev.grade === GRADES.BENE) {
          renderer.vfx?.emit('sparks', 480, 340);
          speakItalian('Bene!', { rate: 0.9, interrupt: true });
        }
        break;
      case EVENTS.ORDER_SERVED:
        sound.play(ev.grade || 'serve');
        if (ev.grade === GRADES.PERFETTO) {
          renderer.vfx?.emit('confetti', 480, 210);
          renderer.vfx?.emit('hearts', 480, 180);
          renderer.vfx?.emit('coin', 480, 240);
          renderer.vfx?.triggerShake(5, 220);
        } else if (ev.grade === GRADES.BENE) {
          renderer.vfx?.emit('coin', 480, 240);
        }
        if (state.lastFeedback?.text) {
          speakItalian(state.lastFeedback.text, { rate: 0.9, interrupt: true });
        } else if (ev.grade !== GRADES.PECCATO) {
          speakItalian('Grazie!', { rate: 0.9, interrupt: true });
        }
        checkCrossContextRecall('cucina', [ev.dishId, state.lastFeedback?.text || 'grazie']);
        saveProgress();
        break;
      case EVENTS.ORDER_EXPIRED:
        sound.play('error');
        break;
      case EVENTS.DAY_COMPLETED:
        sound.stopBgm();
        renderSummary(state);
        break;
      case EVENTS.UPGRADE_BOUGHT:
        sound.play('coin');
        renderSummary(state);
        break;
      case EVENTS.SKILL_NODE_UNLOCKED: {
        sound.play('perfetto');
        const node = getSkillNode(ev.nodeId);
        const recipe = ev.dishId ? getRecipe(ev.dishId) : null;
        if (recipe && node) {
          speakItalian(`${recipe.name.it}! ${node.ingredientIt || ''}`, {
            rate: 0.85,
            interrupt: true,
          });
        } else if (node?.name?.it) {
          speakItalian(node.name.it, { rate: 0.85, interrupt: true });
        }
        renderSkillTree(state);
        saveProgress();
        break;
      }
      case EVENTS.REGION_STAMP_EARNED: {
        sound.play('perfetto');
        const reg = getRegion(ev.regionId);
        if (reg) {
          speakItalian(`Bravissimo! ${reg.city.it}!`, { rate: 0.9, interrupt: true });
        }
        saveProgress();
        break;
      }
      default:
        break;
    }
  }
}

function syncUI(state) {
  const lang = state.lang;

  const region = getRegion(state.currentRegionId);
  if (hudCity && region) {
    const cityName = region.city?.[lang] || region.city?.it || region.id;
    hudCity.textContent = `${region.stampIcon} ${cityName} · ${region.regionIt}`;
  }
  hudTimer.textContent = state.endless ? '∞' : formatTime(state.dayTimeLeftMs);
  hudOrders.textContent = state.endless
    ? `${state.completedOrdersToday}`
    : `${state.completedOrdersToday}/${state.orderTargetToday}`;
  hudLire.textContent = `€ ${state.lire}`;
  if (hudFresh) {
    const charges = state.freshBuffCharges || 0;
    hudFresh.classList.toggle('hidden', charges <= 0);
    hudFresh.textContent = `🌿 Fresh +25% (${charges})`;
  }
  hudRep.textContent = `★ ${state.reputation}`;

  document.querySelectorAll('.lang-switch .btn-chip').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  if (appEl) {
    appEl.classList.toggle('is-title', state.phase === PHASES.TITLE);
  }

  overlayTitle.classList.toggle('hidden', state.phase !== PHASES.TITLE);
  overlayMinigame.classList.toggle('hidden', state.phase !== PHASES.COOKING_MINIGAME);
  overlaySummary.classList.toggle('hidden', state.phase !== PHASES.DAY_SUMMARY);
  overlayQuaderno.classList.toggle('hidden', state.phase !== PHASES.QUADERNO);
  if (overlaySkillTree) {
    overlaySkillTree.classList.toggle('hidden', state.phase !== PHASES.SKILL_TREE);
  }
  if (overlayItalyMap) {
    overlayItalyMap.classList.toggle('hidden', state.phase !== PHASES.ITALY_MAP);
  }
  overlayGameover.classList.toggle('hidden', state.phase !== PHASES.GAME_OVER);

  if (state.phase === PHASES.TITLE) {
    renderPassportTitle(state);
  }

  if (btnCityHub) {
    btnCityHub.textContent = t('hub.backToCity', lang);
  }
  const inCucinaLive =
    !showCityHub &&
    state.phase === PHASES.PLAYING &&
    currentMode === IMMERSION_MODES.CUCINA;

  if (hudTimer) hudTimer.style.display = inCucinaLive ? '' : 'none';
  if (hudOrders) hudOrders.style.display = inCucinaLive ? '' : 'none';
  if (hudRep) hudRep.style.display = inCucinaLive ? '' : 'none';

  if (overlayCityHub) {
    overlayCityHub.classList.toggle(
      'hidden',
      !showCityHub || state.phase !== PHASES.PLAYING
    );
    if (showCityHub && state.phase === PHASES.PLAYING) {
      renderCityHub(state);
    }
  }

  const isCucina = !showCityHub && currentMode === IMMERSION_MODES.CUCINA;
  if (kitchenCanvas) kitchenCanvas.style.display = isCucina ? 'block' : 'none';
  if (orderBarEl) orderBarEl.style.display = isCucina ? 'flex' : 'none';
  if (panelMercato) {
    panelMercato.classList.toggle(
      'hidden',
      showCityHub || currentMode !== IMMERSION_MODES.MERCATO
    );
  }
  if (panelRistorante) {
    panelRistorante.classList.toggle(
      'hidden',
      showCityHub || currentMode !== IMMERSION_MODES.RISTORANTE
    );
  }
  if (panelDiario) {
    panelDiario.classList.toggle(
      'hidden',
      showCityHub || currentMode !== IMMERSION_MODES.DIARIO
    );
  }

  if (btnSkillTreeLabel) {
    btnSkillTreeLabel.textContent = t('hud.skillTree', lang);
  }
  if (skillTreeDot) {
    const hasAffordable = SKILL_NODES.some(
      (n) => canUnlockNode(n.id, state.unlockedNodes, state.lire).ok
    );
    skillTreeDot.classList.toggle('hidden', !hasAffordable);
  }

  const selected = getSelectedOrder(state);
  if (selected) {
    orderItalian.textContent = `${selected.customerName}: "${selected.italianLine}"`;
    const showBeginner = state.day <= 2 || selected.clarified;
    if (showBeginner) {
      const gloss =
        selected.beginnerGloss?.[lang] ||
        (lang === LANGUAGES.YUE ? selected.hintYue : selected.hintEn) ||
        '';
      orderHint.textContent = selected.clarified
        ? `💡 ${selected.clarifierIt} — ${gloss}`
        : `💡 ${gloss}`;
    } else {
      orderHint.textContent = t('hud.pressScusi', lang);
    }

    if (orderGlossTokens) {
      orderGlossTokens.innerHTML = '';
      if (showBeginner && Array.isArray(selected.glossTokens)) {
        for (const tok of selected.glossTokens) {
          const chip = document.createElement('span');
          chip.className = 'gloss-chip';
          const tr = lang === LANGUAGES.YUE ? tok.yue : tok.en;
          chip.innerHTML = `<strong>${tok.it}</strong> ${tr}`;
          orderGlossTokens.appendChild(chip);
        }
      }
    }

    const recipe = getRecipe(selected.dishId);
    const plate = state.plate && state.plate.orderId === selected.id ? state.plate : null;
    const completedCount = plate ? plate.completedSteps.length : 0;

    stepPills.innerHTML = '';
    if (recipe) {
      recipe.steps.forEach((verb, idx) => {
        const span = document.createElement('span');
        span.className = 'step-pill';
        if (idx < completedCount) span.classList.add('done');
        else if (idx === completedCount) span.classList.add('active');
        span.textContent = verb;
        stepPills.appendChild(span);
      });
    }

    if (plate && plate.ready) {
      btnCookOrServe.textContent = `🍽️ ${t('action.serve', lang)}`;
    } else {
      const nextVerb = recipe?.steps?.[completedCount] || '';
      btnCookOrServe.textContent = `🍳 ${nextVerb ? nextVerb.toUpperCase() + '!' : t('action.cook', lang)}`;
    }
  } else {
    orderItalian.textContent = t('hud.waitingOrder', lang);
    orderHint.textContent = '';
    if (orderGlossTokens) orderGlossTokens.innerHTML = '';
    stepPills.innerHTML = '';
    btnCookOrServe.textContent = `🍳 ${t('action.cook', lang)}`;
  }
}

function switchMode(mode) {
  currentMode = mode;
  const state = sim.getState();
  const regId = state.currentRegionId;
  if (mode === IMMERSION_MODES.MERCATO) {
    const matchIdx = MERCATO_SCENARIOS.findIndex((s) => s.regionId === regId);
    if (!mercatoSession || (matchIdx >= 0 && mercatoSession.getState().scenario.regionId !== regId)) {
      mercatoIdx = matchIdx >= 0 ? matchIdx : mercatoIdx % MERCATO_SCENARIOS.length;
      mercatoSession = createMercatoSession(MERCATO_SCENARIOS[mercatoIdx]);
      mercatoVendorBubble = '';
      mercatoVendorMood = 'neutral';
    }
    renderMercatoPanel(state);
    const mSc = mercatoSession?.getState()?.scenario;
    if (mSc?.listIt) {
      speakItalian(`Buongiorno! ${mSc.listIt}`, { rate: 0.88, interrupt: true });
    }
  } else if (mode === IMMERSION_MODES.RISTORANTE) {
    const matchIdx = RISTORANTE_SCENARIOS.findIndex((s) => s.regionId === regId);
    if (!ristoranteSession || (matchIdx >= 0 && ristoranteSession.getState().scenario.regionId !== regId)) {
      ristoranteIdx = matchIdx >= 0 ? matchIdx : ristoranteIdx % RISTORANTE_SCENARIOS.length;
      ristoranteSession = createRistoranteSession(RISTORANTE_SCENARIOS[ristoranteIdx]);
    }
    renderRistorantePanel(state);
  } else if (mode === IMMERSION_MODES.DIARIO) {
    const matchIdx = DIARIO_PUZZLES.findIndex((p) => p.regionId === regId);
    if (!diarioSession || (matchIdx >= 0 && diarioSession.getState().puzzle.regionId !== regId)) {
      diarioIdx = matchIdx >= 0 ? matchIdx : diarioIdx % DIARIO_PUZZLES.length;
      diarioSession = createDiarioSession(DIARIO_PUZZLES[diarioIdx], state.seed + diarioIdx);
    }
    renderDiarioPanel(state);
  }
  syncUI(state);
}

const IT_NUMBERS = {
  1: 'uno',
  2: 'due',
  3: 'tre',
  4: 'quattro',
  5: 'cinque',
  6: 'sei',
  7: 'sette',
  8: 'otto',
  9: 'nove',
  10: 'dieci',
  11: 'undici',
  12: 'dodici',
};

function renderMercatoPanel(state) {
  if (!panelMercato || !mercatoSession) return;
  const lang = state.lang;
  const ms = mercatoSession.getState();
  const sc = ms.scenario;
  const listGloss = sc.listGloss?.[lang] || sc.listGloss?.en || '';
  const targetCounts = ms.targetCounts || {};
  const basketCounts = ms.basketCounts || {};

  if (!mercatoVendorBubble) {
    mercatoVendorBubble =
      ms.stage === 'shopping'
        ? 'Buongiorno! Cosa desidera?'
        : `Sono ${IT_NUMBERS[ms.priceEur] || ms.priceEur} euro! (€${ms.priceEur})`;
  }

  const targetChips = (sc.targetItems || [])
    .map((tid) => {
      const itObj = sc.stallItems.find((x) => x.id === tid);
      const needed = targetCounts[tid] || 1;
      const have = basketCounts[tid] || 0;
      const done = have >= needed;
      const qtyWord = IT_NUMBERS[needed] || String(needed);
      return `<span class="lista-chip ${done ? 'done' : ''}">${done ? '✅' : '○'} ${qtyWord} ${
        itObj?.it || tid
      } (${have}/${needed})</span>`;
    })
    .join('');

  const activeCity = getRegion(state.currentRegionId)?.city?.[lang] || state.currentRegionId.toUpperCase();
  panelMercato.innerHTML = `
    <div class="immersion-header">
      <div>
        <h3>🛒 Al Mercato — ${activeCity}</h3>
        <div class="italian-line">"${sc.listIt}" <button id="btn-m-speak" class="btn-chip">🔊</button></div>
        <div class="hint-line">${listGloss}</div>
        <div class="lista-spesa-row">${targetChips}</div>
      </div>
      <span class="hud-pill gold">€ ${state.lire}</span>
    </div>
    <canvas id="mercato-canvas" width="640" height="340"></canvas>
    <div id="mercato-body"></div>
  `;

  panelMercato.querySelector('#btn-m-speak')?.addEventListener('click', () => {
    sound.unlock();
    speakItalian(sc.listIt, { rate: 0.85, interrupt: true });
  });

  const mCanvas = panelMercato.querySelector('#mercato-canvas');
  mercatoRenderer = createMercatoRenderer(mCanvas);

  function drawMercato() {
    if (!mercatoRenderer || !mercatoSession) return;
    const cur = mercatoSession.getState();
    mercatoRenderer.render({
      regionId: state.currentRegionId || sc.regionId,
      lang: sim.getState().lang,
      scenario: sc,
      pickedIds: cur.picked || [],
      basketCounts: cur.basketCounts || {},
      targetCounts: cur.targetCounts || {},
      itemPrices: cur.itemPrices || {},
      drag: mercatoDrag,
      vendorBubble: mercatoVendorBubble,
      vendorMood: mercatoVendorMood,
      timeMs: performance.now(),
      basketBounce: 0,
    });
  }

  function tryAddMercatoItem(item) {
    if (!item || !mercatoSession) return;
    const cur = mercatoSession.getState();
    if (cur.stage !== 'shopping') return;

    const res = mercatoSession.addItem(item.id);
    if (res.ok) {
      sound.play('coin');
      checkCrossContextRecall('mercato', [item.id, item.it]);
      mercatoRenderer?.vfx?.emit('sparks', 266, 290);
      mercatoRenderer?.vfx?.emit('coin', 266, 280);
      const countWord = IT_NUMBERS[res.count] || String(res.count);
      speakItalian(`${countWord}! ${item.it}`, { rate: 0.9, interrupt: true });
      mercatoVendorMood = 'happy';
      mercatoVendorBubble = `Bravo! ${countWord} ${item.it}!`;

      if (res.allMatched) {
        const conf = mercatoSession.confirmBasket();
        const priceWord = IT_NUMBERS[conf.priceEur] || String(conf.priceEur);
        mercatoVendorBubble = `Sono ${priceWord} euro! (€${conf.priceEur})`;
        speakItalian(`Sono ${priceWord} euro!`, { rate: 0.85, interrupt: true });
      }
      renderMercatoPanel(sim.getState());
    } else if (res.overCount) {
      sound.play('error');
      speakItalian('Troppi!', { rate: 0.9, interrupt: true });
      mercatoVendorMood = 'wrong';
      mercatoVendorBubble =
        lang === LANGUAGES.YUE ? 'Troppi! Basta così! (夠晒啦！)' : 'Troppi! Basta così! (Too many!)';
      drawMercato();
    } else {
      sound.play('error');
      mercatoRenderer?.vfx?.triggerShake(4, 160);
      speakItalian('No, non è nella lista!', { rate: 0.88, interrupt: true });
      mercatoVendorMood = 'wrong';
      mercatoVendorBubble =
        lang === LANGUAGES.YUE
          ? 'No, non è nella lista! (唔喺清單入面)'
          : 'No, non è nella lista! (Not on list)';
      drawMercato();
    }
  }

  if (ms.stage === 'shopping') {
    mCanvas.addEventListener('pointerdown', (ev) => {
      sound.unlock();
      const pt = getCanvasPoint(mCanvas, ev);
      const hit = mercatoRenderer.hitTestItem(pt.x, pt.y, sc.stallItems);
      if (hit) {
        mercatoDrag = {
          item: hit.item,
          startX: pt.x,
          startY: pt.y,
          x: pt.x,
          y: pt.y,
          moved: false,
        };
        drawMercato();
      } else if (mercatoRenderer.isOverBasket(pt.x, pt.y)) {
        const rem = mercatoSession.removeItem();
        if (rem.ok) {
          sound.play('click');
          renderMercatoPanel(sim.getState());
        }
      }
    });

    mCanvas.addEventListener('pointermove', (ev) => {
      if (!mercatoDrag) return;
      const pt = getCanvasPoint(mCanvas, ev);
      if (Math.hypot(pt.x - mercatoDrag.startX, pt.y - mercatoDrag.startY) > 6) {
        mercatoDrag.moved = true;
      }
      mercatoDrag.x = pt.x;
      mercatoDrag.y = pt.y;
      drawMercato();
    });

    const endDrag = (ev) => {
      if (!mercatoDrag) return;
      const pt = getCanvasPoint(mCanvas, ev);
      const dragged = mercatoDrag;
      mercatoDrag = null;
      if (!dragged.moved || mercatoRenderer.isOverBasket(pt.x, pt.y)) {
        tryAddMercatoItem(dragged.item);
      } else {
        drawMercato();
      }
    };
    mCanvas.addEventListener('pointerup', endDrag);
    mCanvas.addEventListener('pointercancel', endDrag);
  }

  drawMercato();

  const body = panelMercato.querySelector('#mercato-body');
  if (ms.stage === 'checkout') {
    const priceWord = IT_NUMBERS[ms.priceEur] || String(ms.priceEur);
    const placedHtml = (ms.coinsPlaced || []).length
      ? ms.coinsPlaced.map((c) => `<span class="euro-placed-chip">€${c}</span>`).join('')
      : '<span class="hint-line">Tap €1 / €2 / €5 coins to pay exact amount...</span>';

    body.innerHTML = `
      <div class="euro-checkout-box">
        <div class="italian-line">
          Alla Cassa! "Sono ${priceWord} euro!" (€${ms.priceEur})
          <button id="btn-price-speak" class="btn-chip">🔊</button>
        </div>
        <div class="euro-placed-row">
          <span>Paid: €${ms.paidEur} / €${ms.priceEur}</span>
          ${placedHtml}
        </div>
        <div class="euro-coins-tray">
          <button class="euro-coin-btn" data-coin="1">🪙 €1</button>
          <button class="euro-coin-btn" data-coin="2">🪙 €2</button>
          <button class="euro-coin-btn euro-bill-btn" data-coin="5">💵 €5</button>
          <button id="btn-coins-clear" class="btn-chip">↩ Clear</button>
          <button id="btn-haggle" class="btn-action secondary" ${ms.haggled ? 'disabled' : ''}>
            💬 "Un po' meno?" (-€1)
          </button>
          <button id="btn-pay-now" class="btn-action primary">✓ Paga! (Pay)</button>
        </div>
      </div>
    `;

    body.querySelector('#btn-price-speak')?.addEventListener('click', () => {
      sound.unlock();
      speakItalian(`Sono ${priceWord} euro!`, { rate: 0.85, interrupt: true });
    });

    body.querySelectorAll('.euro-coin-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.unlock();
        sound.play('coin');
        const val = Number(btn.dataset.coin);
        mercatoSession.addCoin(val);
        renderMercatoPanel(sim.getState());
      });
    });

    body.querySelector('#btn-coins-clear')?.addEventListener('click', () => {
      sound.play('click');
      mercatoSession.clearCoins();
      renderMercatoPanel(sim.getState());
    });

    body.querySelector('#btn-haggle')?.addEventListener('click', () => {
      sound.unlock();
      const h = mercatoSession.tryHaggle();
      if (h.ok) {
        sound.play('bene');
        const npWord = IT_NUMBERS[h.newPrice] || String(h.newPrice);
        mercatoVendorMood = 'happy';
        mercatoVendorBubble = `Va bene, ${npWord} euro! (€${h.newPrice})`;
        speakItalian(`Va bene, ${npWord} euro!`, { rate: 0.85, interrupt: true });
        renderMercatoPanel(sim.getState());
      }
    });

    body.querySelector('#btn-pay-now')?.addEventListener('click', () => {
      sound.unlock();
      const res = mercatoSession.pay();
      if (res.ok) {
        sound.play('perfetto');
        speakItalian('Grazie mille! Arrivederci!', { rate: 0.88, interrupt: true });
        state.lire += res.coinsEarned + (state.talentBonuses?.mercatoBonus || 0);
        state.freshBuffCharges = 3;
        checkCrossContextRecall('mercato', [sc.listIt, 'grazie', 'quanto costa']);
        saveProgress();
        mercatoVendorMood = 'happy';
        mercatoVendorBubble = 'Grazie mille! Arrivederci!';
        renderMercatoPanel(sim.getState());
        syncUI(sim.getState());
      } else if (res.reason === 'too_low') {
        sound.play('error');
        speakItalian('Mancano euro!', { rate: 0.88, interrupt: true });
        mercatoVendorMood = 'wrong';
        mercatoVendorBubble =
          lang === LANGUAGES.YUE
            ? `Mancano €${res.diff}! (唔夠 €${res.diff}！)`
            : `Mancano €${res.diff}! (Need €${res.diff} more)`;
        drawMercato();
      } else {
        sound.play('error');
        speakItalian('Troppi euro!', { rate: 0.88, interrupt: true });
        mercatoVendorMood = 'wrong';
        mercatoVendorBubble =
          lang === LANGUAGES.YUE
            ? `Troppi euro! (+€${res.diff}，畀多咗！)`
            : `Troppi euro! (€${res.diff} too much)`;
        drawMercato();
      }
    });
  } else if (ms.stage === 'done') {
    const totalEarned = ms.coinsEarned + (state.talentBonuses?.mercatoBonus || 0);
    body.innerHTML = `
      <div class="immersion-feedback">
        <strong>🎉 Grazie mille!</strong> +€${totalEarned} · 🌿 Fresh +25% (3 dishes in In Cucina!)
      </div>
      <div style="display:flex;gap:8px;margin-top:10px">
        <button id="btn-m-next" class="btn-action primary">Next Market Stall →</button>
        <button id="btn-m-hub" class="btn-action secondary">← City</button>
      </div>
    `;
    body.querySelector('#btn-m-next')?.addEventListener('click', () => {
      mercatoIdx = (mercatoIdx + 1) % MERCATO_SCENARIOS.length;
      mercatoSession = createMercatoSession(MERCATO_SCENARIOS[mercatoIdx]);
      mercatoVendorBubble = '';
      mercatoVendorMood = 'neutral';
      renderMercatoPanel(sim.getState());
    });
    body.querySelector('#btn-m-hub')?.addEventListener('click', () => {
      showCityHub = true;
      syncUI(sim.getState());
    });
  }
}

function renderRistorantePanel(state) {
  if (!panelRistorante || !ristoranteSession) return;
  const lang = state.lang;
  const rs = ristoranteSession.getState();
  const sc = rs.scenario;
  const custGloss = sc.customerGloss?.[lang] || sc.customerGloss?.en || '';
  const issue = sc.issueTag?.[lang] || sc.issueTag?.en || '';

  const custArch = sc.archetype || 'nonna';
  panelRistorante.innerHTML = `
    <div class="immersion-header">
      <div class="ristorante-guest-row">
        <img src="./assets/art/characters/${custArch}.jpg" class="char-medallion" alt="${custArch}" />
        <div>
          <h3>🍽️ Al Ristorante — <span class="hud-pill">${issue}</span></h3>
          <div class="italian-line">"${sc.customerLineIt}" <button id="btn-r-speak" class="btn-chip">🔊</button></div>
          <div class="hint-line">${custGloss}</div>
        </div>
      </div>
      <span class="hud-pill olive">★ ${state.reputation}</span>
    </div>
    <div class="dialogue-options" id="r-opts"></div>
    <div id="r-footer"></div>
  `;
  panelRistorante.querySelector('#btn-r-speak')?.addEventListener('click', () => {
    sound.unlock();
    speakItalian(sc.customerLineIt, { rate: 0.85, interrupt: true });
  });

  const optsEl = panelRistorante.querySelector('#r-opts');
  sc.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = `dialogue-btn ${rs.done ? (opt.correct ? 'correct' : rs.selectedOption === idx ? 'wrong' : '') : ''}`;
    btn.disabled = rs.done;
    const tr = lang === LANGUAGES.YUE ? opt.yue : opt.en;
    btn.innerHTML = `<strong>${opt.it}</strong><br/><span class="hint-line">${tr}</span>`;
    btn.addEventListener('click', () => {
      const res = ristoranteSession.chooseReply(idx);
      sound.play(res.correct ? 'perfetto' : 'peccato');
      speakItalian(opt.it, { rate: 0.88, interrupt: true });
      if (res.correct && res.coinsEarned) {
        state.lire += res.coinsEarned + (state.talentBonuses?.ristoranteBonus || 0);
        checkCrossContextRecall('ristorante', [opt.it, sc.customerLineIt]);
        saveProgress();
      }
      renderRistorantePanel(sim.getState());
      syncUI(sim.getState());
    });
    optsEl.appendChild(btn);
  });

  if (rs.done) {
    const footer = panelRistorante.querySelector('#r-footer');
    footer.innerHTML = `
      <div class="immersion-feedback ${rs.correct ? '' : 'error'}">
        ${rs.feedback?.[lang] || rs.feedback?.en || ''} ${rs.correct ? `(+€${rs.coinsEarned})` : ''}
      </div>
      <button id="btn-r-next" class="btn-action primary" style="margin-top:10px">Next Table →</button>
    `;
    footer.querySelector('#btn-r-next').addEventListener('click', () => {
      ristoranteIdx = (ristoranteIdx + 1) % RISTORANTE_SCENARIOS.length;
      ristoranteSession = createRistoranteSession(RISTORANTE_SCENARIOS[ristoranteIdx]);
      renderRistorantePanel(sim.getState());
    });
  }
}

function renderDiarioPanel(state) {
  if (!panelDiario || !diarioSession) return;
  const lang = state.lang;
  const ds = diarioSession.getState();
  const pz = ds.puzzle;
  const prompt = pz.promptGloss?.[lang] || pz.promptGloss?.en || '';

  const activeCity = getRegion(state.currentRegionId)?.city?.[lang] || state.currentRegionId.toUpperCase();
  panelDiario.innerHTML = `
    <div class="immersion-header">
      <div>
        <h3>📓 Il Diario — ${activeCity}</h3>
        <div class="hint-line">${prompt}</div>
      </div>
      <span class="hud-pill gold">€ ${state.lire}</span>
    </div>
    <div class="diario-slots" id="d-slots"></div>
    <div class="diario-pool" id="d-pool"></div>
    <div style="display:flex;gap:8px;margin-top:4px">
      <button id="btn-d-check" class="btn-action primary" ${ds.done ? 'disabled' : ''}>✓ Check Sentence</button>
      <button id="btn-d-clear" class="btn-action" ${ds.done ? 'disabled' : ''}>↺ Clear</button>
    </div>
    <div id="d-footer"></div>
  `;

  const slotsEl = panelDiario.querySelector('#d-slots');
  if (ds.placed.length === 0) {
    slotsEl.innerHTML = '<span class="hint-line">Tap Italian word tiles below to assemble the sentence...</span>';
  } else {
    ds.placed.forEach((tile, slotIdx) => {
      const b = document.createElement('button');
      b.className = 'word-tile';
      b.textContent = tile.text;
      b.addEventListener('click', () => {
        if (ds.done) return;
        diarioSession.removePlaced(slotIdx);
        renderDiarioPanel(sim.getState());
      });
      slotsEl.appendChild(b);
    });
  }

  const poolEl = panelDiario.querySelector('#d-pool');
  (ds.tiles || []).forEach((tile, tileIdx) => {
    const b = document.createElement('button');
    b.className = `word-tile ${tile.used ? 'used' : ''}`;
    b.disabled = tile.used || ds.done;
    b.textContent = tile.text;
    b.addEventListener('click', () => {
      sound.unlock();
      sound.play('click');
      diarioSession.pickTile(tileIdx);
      speakItalian(tile.text, { rate: 0.92, interrupt: true });
      renderDiarioPanel(sim.getState());
    });
    poolEl.appendChild(b);
  });

  panelDiario.querySelector('#btn-d-clear').addEventListener('click', () => {
    diarioSession.clear();
    renderDiarioPanel(sim.getState());
  });
  panelDiario.querySelector('#btn-d-check').addEventListener('click', () => {
    const res = diarioSession.checkAnswer();
    sound.play(res.correct ? 'perfetto' : 'peccato');
    if (res.correct) {
      speakItalian(pz.sentenceIt, { rate: 0.85, interrupt: true });
      if (res.coinsEarned) state.lire += res.coinsEarned;
      if (pz.id && !state.diarioCompletedIds.includes(pz.id)) {
        state.diarioCompletedIds.push(pz.id);
      }
      checkCrossContextRecall('diario', [pz.sentenceIt, pz.dishId]);
      saveProgress();
    }
    renderDiarioPanel(sim.getState());
    syncUI(sim.getState());
  });

  if (ds.done || ds.attempts > 0) {
    const footer = panelDiario.querySelector('#d-footer');
    const note = pz.grammarNote?.[lang] || pz.grammarNote?.en || '';
    footer.innerHTML = `
      <div class="immersion-feedback ${ds.correct ? '' : 'error'}">
        <strong>${ds.correct ? `Perfetto! "${pz.sentenceIt}" (+€${ds.coinsEarned})` : 'Try adjusting the word order!'}</strong>
        ${note ? `<div style="margin-top:4px">💡 ${note}</div>` : ''}
      </div>
      ${ds.done ? '<button id="btn-d-next" class="btn-action primary" style="margin-top:10px">Next Diary Entry →</button>' : ''}
    `;
    footer.querySelector('#btn-d-next')?.addEventListener('click', () => {
      diarioIdx = (diarioIdx + 1) % DIARIO_PUZZLES.length;
      diarioSession = createDiarioSession(DIARIO_PUZZLES[diarioIdx], state.seed + diarioIdx);
      renderDiarioPanel(sim.getState());
    });
  }
}

document.querySelectorAll('.mode-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    sound.unlock();
    switchMode(btn.dataset.mode);
  });
});

function renderPassportTitle(state) {
  const lang = state.lang;
  const eyebrowEl = document.getElementById('title-eyebrow');
  const subEl = document.getElementById('title-subtitle');
  const langPromptEl = document.getElementById('title-lang-prompt');
  const startBtn = document.getElementById('btn-start-day');
  const stampsHeading = document.getElementById('passport-stamps-heading');
  const stampsRatio = document.getElementById('passport-stamps-ratio');
  const stampsGrid = document.getElementById('passport-stamps-grid');
  const pinsEl = document.getElementById('passport-map-pins');
  const recipesCountEl = document.getElementById('passport-recipes-count');

  const pickHintEl = document.getElementById('passport-pick-hint');
  const previewEl = document.getElementById('passport-city-preview');
  const selReg = getRegion(selectedStartRegionId) || ITALY_REGIONS[0];
  const selCityName = selReg?.city?.[lang] || selReg?.city?.it || 'Roma';

  if (pickHintEl) pickHintEl.textContent = t('title.pickCityHint', lang);
  if (eyebrowEl) eyebrowEl.textContent = t('title.eyebrow', lang);
  if (subEl) subEl.textContent = t('title.subtitle', lang);
  if (langPromptEl) langPromptEl.textContent = t('title.langPrompt', lang);
  if (startBtn) {
    startBtn.textContent = t('title.startFromCity', lang, { city: selCityName });
  }
  if (stampsHeading) stampsHeading.textContent = t('title.stampsHeading', lang);
  if (stampsRatio) {
    stampsRatio.textContent = `${state.completedRegions.length} / ${ITALY_REGIONS.length}`;
  }
  if (recipesCountEl) {
    const totalDishes = SKILL_NODES.filter((n) => n.kind === 'dish').length;
    recipesCountEl.textContent = t('title.recipesCount', lang, {
      n: getUnlockedDishIds(state.unlockedNodes).length,
      total: totalDishes,
    });
  }
  const titleQuadBtn = document.getElementById('btn-title-quaderno');
  if (titleQuadBtn) titleQuadBtn.textContent = `📖 ${t('hud.quaderno', lang)}`;
  const resetBtnEl = document.getElementById('btn-reset-save');
  if (resetBtnEl) resetBtnEl.textContent = `🔄 ${t('title.resetSave', lang)}`;

  document.querySelectorAll('.passport-lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });

  if (pinsEl) {
    pinsEl.innerHTML = '';
    for (const reg of ITALY_REGIONS) {
      const stamped = state.completedRegions.includes(reg.id);
      const isSelected = reg.id === selectedStartRegionId;
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = `passport-pin ${stamped ? 'stamped' : ''} ${isSelected ? 'selected' : ''}`;
      pin.style.left = `${reg.mapPos.x}%`;
      pin.style.top = `${reg.mapPos.y}%`;
      pin.textContent = `${reg.stampIcon} ${reg.city.it}`;
      pin.addEventListener('click', () => {
        sound.unlock();
        sound.play('click');
        selectedStartRegionId = reg.id;
        if (reg.greetingIt) {
          speakItalian(reg.greetingIt, { rate: 0.85, interrupt: true });
        }
        renderPassportTitle(sim.getState());
      });
      pinsEl.appendChild(pin);
    }
  }

  if (previewEl && selReg) {
    const note = selReg.cultureNote?.[lang] || selReg.cultureNote?.en || '';
    const dishesHtml = selReg.dishes
      .map((d) => {
        const r = getRecipe(d);
        return `<span class="gloss-chip">${r?.icon || '🍽️'} ${r?.name?.it || d}</span>`;
      })
      .join('');
    previewEl.innerHTML = `
      <div><strong>${selReg.stampIcon} ${selCityName} · ${selReg.regionIt}</strong></div>
      <div class="city-dishes-row">${dishesHtml}</div>
      <div>${note}</div>
    `;
  }

  if (stampsGrid) {
    stampsGrid.innerHTML = '';
    for (const reg of ITALY_REGIONS) {
      const earned = state.completedRegions.includes(reg.id);
      const slot = document.createElement('div');
      slot.className = `stamp-slot ${earned ? 'earned' : ''}`;
      const cityLabel = reg.city?.[lang] || reg.city?.it;
      slot.textContent = earned ? `${reg.stampIcon} ${cityLabel} ✅` : `○ ${cityLabel}`;
      stampsGrid.appendChild(slot);
    }
  }
}

function renderSummary(state) {
  const sum = state.daySummary;
  if (!sum) return;
  const lang = state.lang;
  const summaryTitleEl = document.getElementById('summary-title');
  if (summaryTitleEl) {
    const reg = getRegion(state.currentRegionId);
    const cityLabel = reg?.city?.[lang] || reg?.city?.it || '';
    summaryTitleEl.textContent = `${reg?.stampIcon || '🇮🇹'} ${cityLabel} — ${t('dayCompleteTitle', lang)}`;
  }
  const statsEl = document.getElementById('summary-stats');
  statsEl.innerHTML = `
    <div class="stat-box"><strong>${t('summary.served', lang)}</strong><br/>${sum.served} / ${state.endless ? '∞' : sum.target}</div>
    <div class="stat-box"><strong>${t('summary.earned', lang)}</strong><br/>€ ${sum.earnedLire}</div>
    <div class="stat-box"><strong>${t('summary.perfetto', lang)}</strong><br/>${sum.perfettoCount}</div>
    <div class="stat-box"><strong>${t('summary.avgScore', lang)}</strong><br/>${sum.avgScore}%</div>
  `;

  const upgEl = document.getElementById('upgrades-list');
  upgEl.innerHTML = '';
  for (const upg of UPGRADE_CATALOG) {
    const owned = Boolean(state.upgrades[upg.id]);
    const div = document.createElement('div');
    div.className = 'upgrade-item';
    div.innerHTML = `
      <strong>${t(`upgrade.${upg.id}.name`, lang)}</strong>
      <span>${t(`upgrade.${upg.id}.desc`, lang)}</span>
      <button class="btn-chip" ${owned || state.lire < upg.cost ? 'disabled' : ''}>
        ${owned ? '✓ Owned' : `Buy €${upg.cost}`}
      </button>
    `;
    div.querySelector('button').addEventListener('click', () => {
      sim.dispatch({ type: ACTIONS.BUY_UPGRADE, upgradeId: upg.id });
      processSimEvents(sim.getState());
      syncUI(sim.getState());
    });
    upgEl.appendChild(div);
  }
}

function renderItalyMap(state) {
  const pinsEl = document.getElementById('italy-map-pins');
  const detailEl = document.getElementById('italy-city-detail');
  const titleEl = document.getElementById('italy-map-title');
  const stampsEl = document.getElementById('italy-map-stamps');
  if (!pinsEl || !detailEl) return;

  const lang = state.lang;
  if (titleEl) titleEl.textContent = `🇮🇹 ${t('tour.title', lang)}`;
  if (stampsEl) {
    stampsEl.textContent = `${state.completedRegions.length} / ${ITALY_REGIONS.length} Stamps`;
  }

  pinsEl.innerHTML = '';
  for (const reg of ITALY_REGIONS) {
    const unlocked = isRegionUnlocked(reg.id, state.completedRegions);
    const stamped = state.completedRegions.includes(reg.id);
    const isCurrent = state.currentRegionId === reg.id;
    const btn = document.createElement('button');
    btn.className = `map-pin ${isCurrent ? 'current' : ''} ${stamped ? 'stamped' : ''} ${
      !unlocked ? 'locked' : ''
    } ${selectedMapRegionId === reg.id ? 'selected' : ''}`;
    btn.style.left = `${reg.mapPos.x}%`;
    btn.style.top = `${reg.mapPos.y}%`;
    const badge = stamped ? '✅' : !unlocked ? '🔒' : reg.stampIcon;
    btn.textContent = `${badge} ${reg.city.it}`;
    btn.addEventListener('click', () => {
      selectedMapRegionId = reg.id;
      renderItalyMap(sim.getState());
    });
    pinsEl.appendChild(btn);
  }

  const sel = getRegion(selectedMapRegionId) || getRegion(state.currentRegionId);
  if (!sel) return;
  const unlocked = isRegionUnlocked(sel.id, state.completedRegions);
  const stamped = state.completedRegions.includes(sel.id);
  const isCurrent = state.currentRegionId === sel.id;
  const cityLabel = sel.city?.[lang] || sel.city?.it;
  const note = sel.cultureNote?.[lang] || sel.cultureNote?.en || '';

  detailEl.innerHTML = `
    <h3>${sel.stampIcon} ${cityLabel} (${sel.regionIt}) ${stamped ? '✅' : ''}</h3>
    <p><em>"${sel.greetingIt}"</em></p>
    <p>${note}</p>
    <div class="city-dishes-row">
      ${sel.dishes
        .map((d) => {
          const r = getRecipe(d);
          return `<span class="gloss-chip">${r?.icon || '🍽️'} <strong>${r?.name?.it || d}</strong></span>`;
        })
        .join('')}
    </div>
  `;

  const travelBtn = document.createElement('button');
  travelBtn.className = 'btn-action primary';
  if (isCurrent) {
    travelBtn.textContent = `📍 ${t('tour.current', lang)}`;
    travelBtn.disabled = true;
  } else if (unlocked) {
    travelBtn.textContent = `🚂 ${t('tour.travel', lang)} — ${sel.city.it}`;
    travelBtn.addEventListener('click', () => {
      sound.unlock();
      showCityHub = true;
      sim.dispatch({ type: ACTIONS.TRAVEL_REGION, regionId: sel.id });
      speakItalian(sel.greetingIt, { rate: 0.85, interrupt: true });
      processSimEvents(sim.getState());
      syncUI(sim.getState());
    });
  } else {
    travelBtn.textContent = `🔒 ${t('tour.lockedStamps', lang)} (${sel.requiredStamps})`;
    travelBtn.disabled = true;
  }
  detailEl.appendChild(travelBtn);
}

function renderCityHub(state) {
  const titleEl = document.getElementById('hub-city-title');
  const greetEl = document.getElementById('hub-city-greeting');
  const promptEl = document.getElementById('hub-choose-prompt');
  const badgeEl = document.getElementById('hub-stamp-badge');
  const gridEl = document.getElementById('hub-activities-grid');
  if (!gridEl) return;

  const lang = state.lang;
  const reg = getRegion(state.currentRegionId) || ITALY_REGIONS[0];
  const cityLabel = reg.city?.[lang] || reg.city?.it || reg.id;
  const stamped = state.completedRegions.includes(reg.id);

  if (titleEl) titleEl.textContent = `${reg.stampIcon} ${cityLabel} · ${reg.regionIt} ${stamped ? '✅' : ''}`;
  if (greetEl) greetEl.textContent = `"${reg.greetingIt}"`;
  const targetOrders = reg.targetOrders || 4;
  const doneOrders = stamped ? targetOrders : Math.min(targetOrders, state.regionOrdersServed || 0);
  const pct = Math.round((doneOrders / Math.max(1, targetOrders)) * 100);
  if (promptEl) {
    const stampLine = stamped
      ? t('hub.stampDone', lang)
      : t('hub.stampProgress', lang, { done: doneOrders, target: targetOrders });
    const focusWords = reg.focusWords || [];
    const focusChipsHtml = focusWords
      .map((w) => {
        const hits = Math.min(3, vocabRecall[w.id]?.stages?.length || 0);
        const mastered = hits >= 3;
        const dots = '●'.repeat(hits) + '○'.repeat(3 - hits);
        const tr = lang === LANGUAGES.YUE ? w.yue : w.en;
        const label = mastered
          ? `🇮🇹 ${w.it}`
          : lang === LANGUAGES.IT
            ? `🔊 ${w.it}`
            : `🔊 ${w.it} · ${tr}`;
        return `<button type="button" class="recall-chip ${mastered ? 'mastered' : ''}" data-speak="${w.it}">${label} <span class="recall-dots">${dots}</span></button>`;
      })
      .join('');
    promptEl.innerHTML = `
      <div>${t('hub.chooseActivity', lang, { city: cityLabel })}</div>
      <div class="hub-stamp-progress-wrap">
        <div class="hub-stamp-label">${stampLine}</div>
        <div class="hub-stamp-bar"><div class="hub-stamp-fill" style="width:${pct}%"></div></div>
      </div>
      ${
        focusWords.length
          ? `<div class="hub-recall-strip">
               <div class="hub-recall-title">${t('recall.title', lang)}</div>
               <div class="hub-recall-chips">${focusChipsHtml}</div>
             </div>`
          : ''
      }
    `;
    promptEl.querySelectorAll('.recall-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        sound.unlock();
        sound.play('click');
        speakItalian(chip.dataset.speak, { rate: 0.85, interrupt: true });
      });
    });
  }
  if (badgeEl) badgeEl.textContent = `${state.completedRegions.length} / ${ITALY_REGIONS.length} Stamps`;

  const suggestedMode =
    (state.freshBuffCharges || 0) === 0
      ? IMMERSION_MODES.MERCATO
      : !stamped
        ? IMMERSION_MODES.CUCINA
        : IMMERSION_MODES.RISTORANTE;

  const freshTag =
    (state.freshBuffCharges || 0) > 0
      ? ` <span class="hud-pill olive">🌿 +25% (${state.freshBuffCharges})</span>`
      : '';
  const diarioCount = (state.diarioCompletedIds || []).length;
  const activities = [
    {
      mode: IMMERSION_MODES.CUCINA,
      title: `${t('mode.cucina', lang)}${freshTag}`,
      desc: t('hub.cucinaDesc', lang),
      primary: true,
    },
    {
      mode: IMMERSION_MODES.MERCATO,
      title: t('mode.mercato', lang),
      desc: t('hub.mercatoDesc', lang),
    },
    {
      mode: IMMERSION_MODES.RISTORANTE,
      title: t('mode.ristorante', lang),
      desc: t('hub.ristoranteDesc', lang),
    },
    {
      mode: IMMERSION_MODES.DIARIO,
      title: `${t('mode.diario', lang)} <span class="hud-pill">${diarioCount}/${DIARIO_PUZZLES.length}</span>`,
      desc: t('hub.diarioDesc', lang),
    },
  ];

  gridEl.innerHTML = '';
  for (const act of activities) {
    const isSuggested = act.mode === suggestedMode;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `hub-activity-card ${act.primary ? 'primary-card' : ''} ${
      isSuggested ? 'suggested-card' : ''
    }`;
    card.innerHTML = `
      ${isSuggested ? `<span class="suggested-pill">${t('hub.nextStep', lang)}</span>` : ''}
      <div class="hub-activity-title">${act.title}</div>
      <div class="hint-line">${act.desc}</div>
    `;
    card.addEventListener('click', () => {
      sound.unlock();
      sound.play('click');
      showCityHub = false;
      switchMode(act.mode);
    });
    gridEl.appendChild(card);
  }
}

function computeDecisionTreePositions(branchNodes, canvasW = 460) {
  const byRow = new Map();
  for (const n of branchNodes) {
    const r = n.row ?? 0;
    if (!byRow.has(r)) byRow.set(r, []);
    byRow.get(r).push(n);
  }
  const rows = [...byRow.keys()].sort((a, b) => a - b);
  const posMap = new Map();
  rows.forEach((r, tierIdx) => {
    const group = byRow.get(r).sort((a, b) => (a.col ?? 0) - (b.col ?? 0));
    const count = group.length;
    const y = 48 + tierIdx * 86;
    group.forEach((node, idx) => {
      const x =
        count === 2
          ? idx === 0
            ? Math.round(canvasW * 0.25)
            : Math.round(canvasW * 0.75)
          : Math.round(((idx + 1) / (count + 1)) * canvasW);
      posMap.set(node.id, { x, y });
    });
  });
  return posMap;
}

function renderSkillTree(state) {
  const tabsEl = document.getElementById('talent-branch-tabs');
  const svgEl = document.getElementById('talent-edges-svg');
  const nodesLayer = document.getElementById('talent-nodes-layer');
  const inspectorEl = document.getElementById('talent-inspector');
  const bonusesEl = document.getElementById('skill-tree-bonuses');
  const coinsEl = document.getElementById('skill-tree-coins');
  const titleEl = document.getElementById('skill-tree-title');
  if (!svgEl || !nodesLayer || !inspectorEl) return;

  const lang = state.lang;
  if (titleEl) titleEl.textContent = t('tree.title', lang);
  if (coinsEl) coinsEl.textContent = `€ ${state.lire}`;

  const branches = Array.isArray(SKILL_BRANCHES)
    ? SKILL_BRANCHES
    : Object.values(SKILL_BRANCHES);

  if (tabsEl) {
    tabsEl.innerHTML = '';
    for (const br of branches) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isAct = br.id === activeTalentBranch;
      btn.className = `branch-tab-btn ${isAct ? 'active' : ''}`;
      if (isAct) btn.style.background = br.color || '#c85a32';
      btn.textContent = br.title?.[lang] || br.title?.it || br.id;
      btn.addEventListener('click', () => {
        sound.unlock();
        sound.play('click');
        activeTalentBranch = br.id;
        const firstInBranch = SKILL_NODES.find((n) => n.branch === br.id);
        if (firstInBranch) selectedTalentNodeId = firstInBranch.id;
        renderSkillTree(sim.getState());
      });
      tabsEl.appendChild(btn);
    }
  }

  // Active Bonuses bar
  if (bonusesEl) {
    const tb = state.talentBonuses || {};
    const chips = [];
    if (tb.versaTolerance) chips.push(`☕ +${Math.round(tb.versaTolerance * 100)}% Versa`);
    if (tb.tagliaTolerance) chips.push(`🔪 +${Math.round(tb.tagliaTolerance * 100)}% Taglia`);
    if (tb.giraZone) chips.push(`🍳 +${Math.round(tb.giraZone * 100)}% Gira`);
    if (tb.mescolaSpeed) chips.push(`🥄 +${Math.round(tb.mescolaSpeed * 100)}% Mescola`);
    if (tb.spolveraBoost) chips.push(`✨ +${Math.round(tb.spolveraBoost * 100)}% Spolvera`);
    if (tb.drinkTips) chips.push(`🍷 +${Math.round(tb.drinkTips * 100)}% Drinks`);
    if (tb.dessertTips) chips.push(`🍰 +${Math.round(tb.dessertTips * 100)}% Dolci`);
    if (tb.allCoinsMul) chips.push(`€ +${Math.round(tb.allCoinsMul * 100)}% All`);
    if (tb.patienceSlow) chips.push(`⏳ -${Math.round(tb.patienceSlow * 100)}% Patience`);
    if (tb.mercatoBonus) chips.push(`🛒 +€${tb.mercatoBonus}`);
    if (tb.ristoranteBonus) chips.push(`🍽️ +€${tb.ristoranteBonus}`);
    bonusesEl.innerHTML = chips.length
      ? `<span>${t('tree.activeBonuses', lang)}:</span> ${chips.map((c) => `<span class="gloss-chip">${c}</span>`).join('')}`
      : `<span>${t('tree.activeBonuses', lang)}: —</span>`;
  }

  const branchNodes = SKILL_NODES.filter((n) => n.branch === activeTalentBranch);
  const branchIds = new Set(branchNodes.map((n) => n.id));
  const posMap = computeDecisionTreePositions(branchNodes, 480);

  // Draw crisp 90-degree orthogonal flowchart elbow connectors (M x1 y1 V midY H x2 V y2)
  const paths = [];
  const halfH = 22;
  for (const edge of SKILL_EDGES) {
    if (!branchIds.has(edge.from) || !branchIds.has(edge.to)) continue;
    const p1 = posMap.get(edge.from);
    const p2 = posMap.get(edge.to);
    if (!p1 || !p2) continue;
    const y1 = p1.y + halfH;
    const y2 = p2.y - halfH;
    const midY = Math.round((y1 + y2) / 2);
    const fromUnl = state.unlockedNodes.includes(edge.from);
    const toUnl = state.unlockedNodes.includes(edge.to);
    const toAff = !toUnl && canUnlockNode(edge.to, state.unlockedNodes, state.lire).ok;
    const stroke = fromUnl && toUnl ? '#3b8c52' : toAff ? '#d9822b' : '#bfa588';
    const d = `M ${p1.x} ${y1} V ${midY} H ${p2.x} V ${y2}`;
    paths.push(
      `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" ${
        fromUnl && toUnl ? '' : 'stroke-dasharray="6,5"'
      } />`
    );
  }
  svgEl.innerHTML = paths.join('');

  // Render minimalist breathable Decision Tree node pills
  nodesLayer.innerHTML = '';
  for (const node of branchNodes) {
    const pos = posMap.get(node.id);
    if (!pos) continue;
    const unlocked = state.unlockedNodes.includes(node.id);
    const check = canUnlockNode(node.id, state.unlockedNodes, state.lire);
    const recipe = node.dishId ? getRecipe(node.dishId) : null;
    const icon =
      node.icon ||
      recipe?.icon ||
      (node.kind === 'capstone' ? '👑' : node.kind === 'talent' ? '⚡' : '🍽️');
    const shortName = recipe?.name?.it || node.name?.it || node.id;
    const statusBadge = unlocked ? '✓' : check.ok ? `€${node.costCoins}` : '🔒';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dt-node kind-${node.kind || 'dish'} ${
      unlocked ? 'unlocked' : check.ok ? 'affordable' : 'locked'
    } ${selectedTalentNodeId === node.id ? 'selected' : ''}`;
    btn.style.left = `${pos.x}px`;
    btn.style.top = `${pos.y}px`;
    btn.innerHTML = `
      <span>${icon}</span>
      <span class="dt-node-name">${shortName}</span>
      <span class="dt-node-status">${statusBadge}</span>
    `;
    btn.addEventListener('click', () => {
      sound.unlock();
      sound.play('click');
      selectedTalentNodeId = node.id;
      renderSkillTree(sim.getState());
    });
    nodesLayer.appendChild(btn);
  }

  // Render Inspector Card for selectedTalentNodeId
  const sel = getSkillNode(selectedTalentNodeId) || branchNodes[0];
  if (!sel) return;
  const unlocked = state.unlockedNodes.includes(sel.id);
  const check = canUnlockNode(sel.id, state.unlockedNodes, state.lire);
  const recipe = sel.dishId ? getRecipe(sel.dishId) : null;
  const kindTag =
    sel.kind === 'capstone'
      ? t('tree.capstoneTag', lang)
      : sel.kind === 'talent'
        ? t('tree.talentTag', lang)
        : t('tree.dishTag', lang);
  const titleIt = recipe?.name?.it || sel.name?.it || sel.id;
  const titleTr =
    recipe?.name?.[lang] || sel.name?.[lang] || recipe?.name?.en || sel.name?.en || '';
  const desc =
    sel.kind === 'dish'
      ? `<strong>${sel.ingredientIt || ''}</strong> (${
          (lang === LANGUAGES.YUE ? sel.ingredientGloss?.yue : sel.ingredientGloss?.en) || ''
        })<br/>${(sel.verbs || []).join(' → ')}`
      : sel.effectDesc?.[lang] || sel.effectDesc?.en || '';

  const reqList = (sel.requires || [])
    .map((r) => {
      const rn = getSkillNode(r);
      const rRec = rn?.dishId ? getRecipe(rn.dishId) : null;
      const rLabel = rRec?.name?.it || rn?.name?.it || r;
      return state.unlockedNodes.includes(r) ? `✅ ${rLabel}` : `🔒 ${rLabel}`;
    })
    .join(', ');
  const reqHtml = sel.requires?.length
    ? `<div class="tree-req"><strong>${t('tree.requires', lang, { reqs: reqList })}</strong></div>`
    : '';

  const hasDishArt = sel.dishId && Boolean(artAssets.getDishImage(sel.dishId));
  const dishThumbHtml = hasDishArt
    ? `<img src="./assets/art/dishes/${sel.dishId}.jpg" class="dish-medallion" alt="${titleIt}" />`
    : '';

  inspectorEl.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
      <div style="display:flex;flex-direction:column;gap:6px">
        <div><span class="hud-pill">${kindTag}</span></div>
        <h3 style="margin-top:2px">${sel.icon || recipe?.icon || '🍽️'} ${titleIt}</h3>
        <div class="hint-line">${titleTr}</div>
      </div>
      ${dishThumbHtml}
    </div>
    <div>${desc}</div>
    ${reqHtml}
  `;

  const actionBtn = document.createElement('button');
  actionBtn.className = 'btn-action primary';
  if (unlocked) {
    actionBtn.textContent = `✓ ${t('tree.unlocked', lang)}`;
    actionBtn.disabled = true;
  } else if (check.ok) {
    actionBtn.textContent = `✨ ${t('tree.unlock', lang)} (€${sel.costCoins})`;
    actionBtn.addEventListener('click', () => {
      sound.unlock();
      sim.dispatch({ type: ACTIONS.UNLOCK_SKILL_NODE, nodeId: sel.id });
      processSimEvents(sim.getState());
      syncUI(sim.getState());
    });
  } else {
    actionBtn.textContent = `🔒 €${sel.costCoins}`;
    actionBtn.disabled = true;
  }
  inspectorEl.appendChild(actionBtn);
}

function renderQuaderno(state) {
  const list = document.getElementById('quaderno-list');
  const lang = state.lang;
  list.innerHTML = '';
  for (const entry of QUADERNO_ENTRIES) {
    const card = document.createElement('div');
    card.className = 'vocab-card';
    const note = entry.grammarNote?.[lang] || entry.grammarNote?.en || '';
    card.innerHTML = `
      <div class="vocab-it">
        <span>${entry.it}</span>
        <button class="btn-chip" title="Listen">🔊</button>
      </div>
      <div><strong>EN:</strong> ${entry.en}</div>
      <div><strong>粵語:</strong> ${entry.yue}</div>
      ${note ? `<div class="vocab-note">${note}</div>` : ''}
    `;
    card.querySelector('button').addEventListener('click', () => {
      sound.unlock();
      speakItalian(entry.it, { rate: 0.85, interrupt: true });
    });
    list.appendChild(card);
  }
}

// Kitchen Canvas pointer interaction
kitchenCanvas.addEventListener('mousemove', (ev) => {
  const state = sim.getState();
  if (state.phase !== PHASES.PLAYING) {
    hoveredTarget = null;
    return;
  }
  const pt = getCanvasPoint(kitchenCanvas, ev);
  hoveredTarget = renderer.hitTest(pt.x, pt.y, state);
});

kitchenCanvas.addEventListener('click', (ev) => {
  sound.unlock();
  const state = sim.getState();
  if (state.phase !== PHASES.PLAYING) return;
  const pt = getCanvasPoint(kitchenCanvas, ev);
  const hit = renderer.hitTest(pt.x, pt.y, state);
  if (!hit) return;

  if (hit.type === 'order') {
    sim.dispatch({ type: ACTIONS.SELECT_ORDER, orderId: hit.id });
    const order = state.orders.find((o) => o.id === hit.id);
    if (order) {
      speakCustomerLine(order.italianLine, order.archetype, {
        rate: state.day <= 2 ? 0.85 : 0.95,
        interrupt: true,
      });
    }
  } else if (hit.type === 'bell') {
    sim.dispatch({ type: ACTIONS.RING_BELL });
  } else if (hit.type === 'tray') {
    sim.dispatch({ type: ACTIONS.SERVE_ORDER });
  } else if (hit.type === 'station') {
    sim.dispatch({ type: ACTIONS.START_COOKING_STEP, verbId: hit.verbId });
  }
  processSimEvents(sim.getState());
  syncUI(sim.getState());
});

// Minigame Canvas pointer interaction
function forwardMgPointer(type, ev) {
  if (!activeMg || activeMg.completed) return;
  ev.preventDefault();
  const pt = getCanvasPoint(mgCanvas, ev);
  activeMg.mod.handlePointer(activeMg.state, {
    type,
    x: pt.x,
    y: pt.y,
    buttons: ev.buttons,
  });
  if (type === 'down') {
    sound.play(activeMg.mod.id);
    lastMgSfxMs = performance.now();
  } else if (type === 'move' && ev.buttons > 0) {
    const now = performance.now();
    if (now - lastMgSfxMs > 180) {
      sound.play(activeMg.mod.id);
      lastMgSfxMs = now;
    }
  }
}

mgCanvas.addEventListener('pointerdown', (e) => forwardMgPointer('down', e));
mgCanvas.addEventListener('pointermove', (e) => forwardMgPointer('move', e));
mgCanvas.addEventListener('pointerup', (e) => forwardMgPointer('up', e));
mgCanvas.addEventListener('pointercancel', (e) => forwardMgPointer('up', e));

// Keyboard controls
window.addEventListener('keydown', (ev) => {
  const state = sim.getState();

  if (state.phase === PHASES.COOKING_MINIGAME && activeMg && !activeMg.completed) {
    if (ev.key === 'Escape') {
      activeMg = null;
      sim.dispatch({ type: ACTIONS.CANCEL_COOKING });
      syncUI(sim.getState());
      return;
    }
    activeMg.mod.handleKey(activeMg.state, { type: 'down', key: ev.key, code: ev.code });
    const now = performance.now();
    if (now - lastMgSfxMs > 120) {
      sound.play(activeMg.mod.id);
      lastMgSfxMs = now;
    }
    return;
  }

  if (state.phase === PHASES.PLAYING) {
    if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
      const idx = Number(ev.key) - 1;
      const order = state.orders[idx];
      if (order) {
        sim.dispatch({ type: ACTIONS.SELECT_ORDER, orderId: order.id });
        speakCustomerLine(order.italianLine, order.archetype);
      }
    } else if (ev.key.toLowerCase() === 'b') {
      sim.dispatch({ type: ACTIONS.RING_BELL });
    } else if (ev.key.toLowerCase() === 't') {
      toggleSkillTree();
      return;
    } else if (ev.key.toLowerCase() === 'm') {
      toggleItalyMap();
      return;
    } else if (ev.key === ' ' || ev.key === 'Enter') {
      ev.preventDefault();
      if (state.plate && state.plate.ready) {
        sim.dispatch({ type: ACTIONS.SERVE_ORDER });
      } else {
        sim.dispatch({ type: ACTIONS.START_COOKING_STEP });
      }
    }
    processSimEvents(sim.getState());
    syncUI(sim.getState());
  }
});

window.addEventListener('keyup', (ev) => {
  const state = sim.getState();
  if (state.phase === PHASES.COOKING_MINIGAME && activeMg && !activeMg.completed) {
    activeMg.mod.handleKey(activeMg.state, { type: 'up', key: ev.key, code: ev.code });
  }
});

// UI Buttons
document.getElementById('btn-start-day').addEventListener('click', () => {
  sound.unlock();
  showCityHub = true;
  sim.dispatch({ type: ACTIONS.START_DAY, day: 1, regionId: selectedStartRegionId });
  const state = sim.getState();
  const reg = getRegion(state.currentRegionId);
  if (reg?.greetingIt) {
    speakItalian(reg.greetingIt, { rate: 0.85, interrupt: true });
  }
  processSimEvents(state);
  syncUI(state);
});

document.querySelectorAll('.passport-lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    sim.dispatch({ type: ACTIONS.SET_LANGUAGE, lang: btn.dataset.lang });
    syncUI(sim.getState());
  });
});

document.getElementById('btn-next-day').addEventListener('click', () => {
  sim.dispatch({ type: ACTIONS.NEXT_DAY });
  processSimEvents(sim.getState());
  syncUI(sim.getState());
});

document.getElementById('btn-restart').addEventListener('click', () => {
  sim.dispatch({ type: ACTIONS.RESTART });
  sim.dispatch({ type: ACTIONS.START_DAY, day: 1 });
  processSimEvents(sim.getState());
  syncUI(sim.getState());
});

btnScusi.addEventListener('click', () => {
  sound.unlock();
  sim.dispatch({ type: ACTIONS.RING_BELL });
  processSimEvents(sim.getState());
  syncUI(sim.getState());
});

btnCookOrServe.addEventListener('click', () => {
  sound.unlock();
  const state = sim.getState();
  if (state.plate && state.plate.ready) {
    sim.dispatch({ type: ACTIONS.SERVE_ORDER });
  } else {
    sim.dispatch({ type: ACTIONS.START_COOKING_STEP });
  }
  processSimEvents(sim.getState());
  syncUI(sim.getState());
});

document.getElementById('btn-mg-cancel').addEventListener('click', () => {
  activeMg = null;
  sim.dispatch({ type: ACTIONS.CANCEL_COOKING });
  syncUI(sim.getState());
});

if (btnMgSpeak) {
  btnMgSpeak.addEventListener('click', () => {
    sound.unlock();
    if (!activeMg) return;
    const verbInfo = VERB_GUIDE?.[activeMg.mod.id];
    speakItalian(verbInfo?.it || activeMg.mod.verbIt || activeMg.mod.id, {
      rate: 0.85,
      interrupt: true,
    });
  });
}

if (btnOrderSpeak) {
  btnOrderSpeak.addEventListener('click', () => {
    sound.unlock();
    const state = sim.getState();
    const selected = getSelectedOrder(state);
    if (selected) {
      speakCustomerLine(selected.italianLine, selected.archetype, {
        rate: state.day <= 2 ? 0.85 : 0.95,
        interrupt: true,
      });
    }
  });
}

function toggleQuaderno() {
  sim.dispatch({ type: ACTIONS.TOGGLE_QUADERNO });
  const state = sim.getState();
  if (state.phase === PHASES.QUADERNO) {
    renderQuaderno(state);
  }
  syncUI(state);
}

function toggleItalyMap() {
  sim.dispatch({ type: ACTIONS.TOGGLE_ITALY_MAP });
  const state = sim.getState();
  if (state.phase === PHASES.ITALY_MAP) {
    selectedMapRegionId = state.currentRegionId;
    renderItalyMap(state);
  }
  syncUI(state);
}

if (btnCityHub) {
  btnCityHub.addEventListener('click', () => {
    sound.unlock();
    sound.play('click');
    showCityHub = true;
    syncUI(sim.getState());
  });
}
if (hudCity) hudCity.addEventListener('click', toggleItalyMap);
const btnHubMap = document.getElementById('btn-hub-map');
if (btnHubMap) btnHubMap.addEventListener('click', toggleItalyMap);
const btnHubTree = document.getElementById('btn-hub-tree');
if (btnHubTree) btnHubTree.addEventListener('click', toggleSkillTree);
const btnHubQuaderno = document.getElementById('btn-hub-quaderno');
if (btnHubQuaderno) btnHubQuaderno.addEventListener('click', toggleQuaderno);
const btnSummaryMap = document.getElementById('btn-summary-map');
if (btnSummaryMap) btnSummaryMap.addEventListener('click', toggleItalyMap);
const btnCloseItalyMap = document.getElementById('btn-close-italy-map');
if (btnCloseItalyMap) btnCloseItalyMap.addEventListener('click', toggleItalyMap);

function toggleSkillTree() {
  sim.dispatch({ type: ACTIONS.TOGGLE_SKILL_TREE });
  const state = sim.getState();
  if (state.phase === PHASES.SKILL_TREE) {
    renderSkillTree(state);
  }
  syncUI(state);
}

if (btnSkillTree) btnSkillTree.addEventListener('click', toggleSkillTree);
const btnSummaryTree = document.getElementById('btn-summary-tree');
if (btnSummaryTree) btnSummaryTree.addEventListener('click', toggleSkillTree);
const btnCloseSkillTree = document.getElementById('btn-close-skill-tree');
if (btnCloseSkillTree) btnCloseSkillTree.addEventListener('click', toggleSkillTree);

document.getElementById('btn-title-quaderno').addEventListener('click', toggleQuaderno);
document.getElementById('btn-close-quaderno').addEventListener('click', toggleQuaderno);

const btnResetSave = document.getElementById('btn-reset-save');
if (btnResetSave) {
  btnResetSave.addEventListener('click', () => {
    if (typeof window !== 'undefined' && !window.confirm('Reset all saved progress?')) return;
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    sim.reset();
    vocabRecall = {};
    selectedStartRegionId = sim.getState().currentRegionId;
    syncUI(sim.getState());
  });
}

document.querySelectorAll('.lang-switch .btn-chip').forEach((btn) => {
  btn.addEventListener('click', () => {
    sim.dispatch({ type: ACTIONS.SET_LANGUAGE, lang: btn.dataset.lang });
    const state = sim.getState();
    if (state.phase === PHASES.QUADERNO) renderQuaderno(state);
    if (state.phase === PHASES.SKILL_TREE) renderSkillTree(state);
    if (state.phase === PHASES.ITALY_MAP) renderItalyMap(state);
    if (state.phase === PHASES.DAY_SUMMARY) renderSummary(state);
    syncUI(state);
  });
});

btnMute.addEventListener('click', () => {
  const next = !sound.isMuted();
  sound.setMuted(next);
  btnMute.textContent = next ? '🔇' : '🔊';
});

// Main animation loop
function tick(nowMs) {
  const dtMs = Math.min(100, Math.max(0, nowMs - lastFrameMs));
  lastFrameMs = nowMs;

  const state = sim.getState();

  if (state.phase === PHASES.PLAYING && !showCityHub && currentMode === IMMERSION_MODES.CUCINA) {
    simAccumMs += dtMs;
    while (simAccumMs >= FIXED_DT_MS) {
      sim.step(FIXED_DT_MS);
      simAccumMs -= FIXED_DT_MS;
    }
    processSimEvents(sim.getState());
    syncUI(sim.getState());
  } else if (state.phase === PHASES.COOKING_MINIGAME && activeMg) {
    if (!activeMg.completed) {
      activeMg.mod.update(activeMg.state, dtMs / 1000);
      if (!activeMg.midSpoken && (activeMg.state?.progress ?? 0) >= 0.5) {
        activeMg.midSpoken = true;
        speakItalian('Bravo!', { rate: 0.92, interrupt: false });
      }
      const res = activeMg.mod.getResult(activeMg.state);
      if (res && res.done) {
        activeMg.completed = true;
        activeMg.result = res;
        activeMg.finishTimerMs = 850;
        const gradeLabel = t(`grade.${res.grade}`, state.lang);
        mgResultBanner.textContent = `${gradeLabel} (${res.score}%)`;
        mgResultBanner.classList.remove('hidden');
        const finishPhrase =
          res.grade === GRADES.PERFETTO
            ? 'Perfetto!'
            : res.grade === GRADES.BENE
              ? 'Bene!'
              : 'Peccato, riprova!';
        speakItalian(finishPhrase, { rate: 0.9, interrupt: true });
      }
    } else {
      activeMg.finishTimerMs -= dtMs;
      if (activeMg.finishTimerMs <= 0) {
        const score = activeMg.result?.score ?? 70;
        activeMg = null;
        sim.dispatch({ type: ACTIONS.COMPLETE_COOKING_STEP, score });
        processSimEvents(sim.getState());
        syncUI(sim.getState());
      }
    }
    if (activeMg) {
      activeMg.mod.render(mgCtx, activeMg.state);
    }
  }

  renderer.render(sim.getState(), nowMs, hoveredTarget?.id || null);
  requestAnimationFrame(tick);
}

syncUI(sim.getState());
requestAnimationFrame(tick);
