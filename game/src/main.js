import {
  ACTIONS,
  EVENTS,
  FIXED_DT_MS,
  GRADES,
  LANGUAGES,
  PHASES,
} from './engine/contract.js';
import { UPGRADE_CATALOG, createSimulation } from './engine/simulation.js';
import { attachGABridge } from './engine/ga-bridge.js';
import { getRecipe } from './data/recipes.js';
import { QUADERNO_ENTRIES, VERB_GUIDE } from './data/italian-curriculum.js';
import {
  SKILL_BRANCHES,
  SKILL_NODES,
  canUnlockNode,
  getSkillNode,
} from './data/skill-tree.js';
import {
  ITALY_REGIONS,
  getRegion,
  isRegionUnlocked,
} from './data/italy-tour.js';
import { t } from './data/i18n.js';
import { getMinigameById } from './cooking/registry.js';
import { createKitchenRenderer } from './render/kitchen-renderer.js';
import { createSoundEngine } from './audio/sound-engine.js';
import {
  isVoiceEnabled,
  setVoiceEnabled,
  speakCustomerLine,
  speakItalian,
  stopSpeaking,
} from './audio/speech-voice.js';

const sim = createSimulation({ seed: 2025, lang: LANGUAGES.EN });
const sound = createSoundEngine();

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
const hudRep = document.getElementById('hud-rep');
const orderItalian = document.getElementById('order-italian');
const orderHint = document.getElementById('order-hint');
const orderGlossTokens = document.getElementById('order-gloss-tokens');
const btnOrderSpeak = document.getElementById('btn-order-speak');
const stepPills = document.getElementById('step-pills');
const btnScusi = document.getElementById('btn-scusi');
const btnCookOrServe = document.getElementById('btn-cook-or-serve');
const btnItalyMap = document.getElementById('btn-italy-map');
const btnItalyMapLabel = document.getElementById('btn-italy-map-label');
const btnSkillTree = document.getElementById('btn-skill-tree');
const btnSkillTreeLabel = document.getElementById('btn-skill-tree-label');
const skillTreeDot = document.getElementById('skill-tree-dot');
const btnQuaderno = document.getElementById('btn-quaderno');
const btnVoice = document.getElementById('btn-voice');
const btnMute = document.getElementById('btn-mute');

const overlayTitle = document.getElementById('overlay-title');
const overlayMinigame = document.getElementById('overlay-minigame');
const overlaySummary = document.getElementById('overlay-summary');
const overlayQuaderno = document.getElementById('overlay-quaderno');
const overlaySkillTree = document.getElementById('overlay-skill-tree');
const overlayItalyMap = document.getElementById('overlay-italy-map');
const overlayGameover = document.getElementById('overlay-gameover');

let selectedMapRegionId = 'roma';
let selectedStartRegionId = 'roma';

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
  const mgState = mod.init({
    dishId: meta.dishId,
    day: state.day,
    seed: state.seed + state.timeElapsedMs,
  });

  activeMg = { mod, state: mgState, finishTimerMs: 0, completed: false };

  const verbInfo = VERB_GUIDE?.[meta.verbId];
  const verbCmd = verbInfo?.it || mod.verbIt || `${meta.verbId.toUpperCase()}!`;
  mgVerbBadge.textContent = verbCmd;
  if (mgVerbGuide) {
    if (verbInfo) {
      const tag =
        state.lang === LANGUAGES.YUE
          ? `${verbInfo.beginnerTag.yue} / ${verbInfo.beginnerTag.en}`
          : `${verbInfo.beginnerTag.en} / ${verbInfo.beginnerTag.yue}`;
      mgVerbGuide.textContent = `${verbInfo.pronunciation} · ${tag}`;
    } else {
      mgVerbGuide.textContent = '';
    }
  }
  mgDishName.textContent = recipe?.name?.it || meta.dishId;
  mgPrompt.textContent =
    mod.prompt?.[state.lang] || mod.prompt?.en || 'Complete the cooking step!';
  mgResultBanner.classList.add('hidden');
  mgResultBanner.textContent = '';

  speakItalian(verbCmd, { rate: 0.85, interrupt: true });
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
        if (ev.clarifierIt) {
          speakItalian(ev.clarifierIt, { rate: 0.8, interrupt: true });
        }
        break;
      case EVENTS.STEP_STARTED:
        startMinigameRuntime(state);
        break;
      case EVENTS.STEP_COMPLETED:
        sound.play(ev.grade || GRADES.BENE);
        if (ev.grade === GRADES.PERFETTO) {
          speakItalian('Perfetto!', { rate: 0.9, interrupt: true });
        } else if (ev.grade === GRADES.BENE) {
          speakItalian('Bene!', { rate: 0.9, interrupt: true });
        }
        break;
      case EVENTS.ORDER_SERVED:
        sound.play(ev.grade || 'serve');
        if (state.lastFeedback?.text) {
          speakItalian(state.lastFeedback.text, { rate: 0.9, interrupt: true });
        } else if (ev.grade !== GRADES.PECCATO) {
          speakItalian('Grazie!', { rate: 0.9, interrupt: true });
        }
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
        const recipe = getRecipe(ev.dishId);
        if (recipe && node) {
          speakItalian(`${recipe.name.it}! ${node.ingredientIt}`, {
            rate: 0.85,
            interrupt: true,
          });
        }
        renderSkillTree(state);
        break;
      }
      case EVENTS.REGION_STAMP_EARNED: {
        sound.play('perfetto');
        const reg = getRegion(ev.regionId);
        if (reg) {
          speakItalian(`Bravissimo! ${reg.city.it}!`, { rate: 0.9, interrupt: true });
        }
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
  hudLire.textContent = `₤ ${state.lire}`;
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

  if (btnItalyMapLabel) {
    btnItalyMapLabel.textContent = t('hud.map', lang);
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
    recipesCountEl.textContent = t('title.recipesCount', lang, {
      n: state.unlockedNodes.length,
      total: SKILL_NODES.length,
    });
  }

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
    <div class="stat-box"><strong>${t('summary.earned', lang)}</strong><br/>₤ ${sum.earnedLire}</div>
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
        ${owned ? '✓ Owned' : `Buy ₤${upg.cost}`}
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

function renderSkillTree(state) {
  const container = document.getElementById('skill-tree-branches');
  const coinsEl = document.getElementById('skill-tree-coins');
  const titleEl = document.getElementById('skill-tree-title');
  if (!container) return;

  const lang = state.lang;
  if (titleEl) titleEl.textContent = `🌳 ${t('tree.title', lang)}`;
  if (coinsEl) coinsEl.textContent = `₤ ${state.lire}`;
  container.innerHTML = '';

  const branches = Array.isArray(SKILL_BRANCHES)
    ? SKILL_BRANCHES
    : Object.values(SKILL_BRANCHES);

  for (const branch of branches) {
    const col = document.createElement('div');
    col.className = 'tree-branch';

    const hdr = document.createElement('div');
    hdr.className = 'tree-branch-header';
    hdr.style.background = branch.color || '#c85a32';
    hdr.textContent = branch.title?.[lang] || branch.title?.it || branch.id;
    col.appendChild(hdr);

    const nodes = SKILL_NODES.filter((n) => n.branch === branch.id).sort(
      (a, b) => a.tier - b.tier
    );

    for (const node of nodes) {
      const unlocked = state.unlockedNodes.includes(node.id);
      const check = canUnlockNode(node.id, state.unlockedNodes, state.lire);
      const recipe = getRecipe(node.dishId);
      const mastery = state.dishMastery?.[node.dishId] || 0;
      const stars = mastery > 0 ? '★'.repeat(Math.min(3, mastery)) : '';

      const card = document.createElement('div');
      card.className = `tree-node ${
        unlocked ? 'unlocked' : check.ok ? 'affordable' : 'locked'
      }`;

      const ingGloss =
        lang === LANGUAGES.YUE ? node.ingredientGloss?.yue : node.ingredientGloss?.en;
      const reqText =
        !unlocked && node.requires?.length
          ? `${t('tree.requires', lang)}: ${node.requires.join(' + ')}`
          : '';

      card.innerHTML = `
        <div class="tree-node-top">
          <span>${recipe?.icon || '🍽️'} ${recipe?.name?.it || node.dishId}</span>
          <span>${stars}</span>
        </div>
        <div class="tree-node-meta"><strong>${node.ingredientIt}</strong> (${ingGloss || ''})</div>
        <div class="tree-node-meta">${(node.verbs || []).join(' → ')}</div>
        ${reqText ? `<div class="tree-req">${reqText}</div>` : ''}
      `;

      const btn = document.createElement('button');
      btn.className = 'btn-chip';
      if (unlocked) {
        btn.textContent = `✓ ${t('tree.unlocked', lang)}`;
        btn.disabled = true;
      } else if (check.ok) {
        btn.textContent = `🔓 ${t('tree.unlock', lang)} (€${node.costCoins})`;
        btn.addEventListener('click', () => {
          sound.unlock();
          sim.dispatch({ type: ACTIONS.UNLOCK_SKILL_NODE, nodeId: node.id });
          processSimEvents(sim.getState());
          syncUI(sim.getState());
        });
      } else {
        btn.textContent = `🔒 €${node.costCoins}`;
        btn.disabled = true;
      }
      card.appendChild(btn);
      col.appendChild(card);
    }

    container.appendChild(col);
  }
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

if (hudCity) hudCity.addEventListener('click', toggleItalyMap);
if (btnItalyMap) btnItalyMap.addEventListener('click', toggleItalyMap);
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

btnQuaderno.addEventListener('click', toggleQuaderno);
document.getElementById('btn-title-quaderno').addEventListener('click', toggleQuaderno);
document.getElementById('btn-close-quaderno').addEventListener('click', toggleQuaderno);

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

btnVoice.addEventListener('click', () => {
  const next = !isVoiceEnabled();
  setVoiceEnabled(next);
  if (!next) stopSpeaking();
  btnVoice.textContent = next ? '🗣️' : '🤫';
});

// Main animation loop
function tick(nowMs) {
  const dtMs = Math.min(100, Math.max(0, nowMs - lastFrameMs));
  lastFrameMs = nowMs;

  const state = sim.getState();

  if (state.phase === PHASES.PLAYING) {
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
      const res = activeMg.mod.getResult(activeMg.state);
      if (res && res.done) {
        activeMg.completed = true;
        activeMg.result = res;
        activeMg.finishTimerMs = 850;
        const gradeLabel = t(`grade.${res.grade}`, state.lang);
        mgResultBanner.textContent = `${gradeLabel} (${res.score}%)`;
        mgResultBanner.classList.remove('hidden');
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
