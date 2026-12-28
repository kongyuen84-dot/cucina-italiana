// Strict it-IT Web Speech API voice engine with melodic 16-bit blip fallback
// Prioritizes Neural / Google / Microsoft Italian voices.

import { CUSTOMER_ARCHETYPES } from '../engine/contract.js';

let voiceEnabled = true;
let cachedItalianVoice = null;
let voicesInitialized = false;

const ARCHETYPE_VOICE_PROFILES = Object.freeze({
  [CUSTOMER_ARCHETYPES.NONNA]: { rate: 0.88, pitch: 0.94, baseHz: 330 },
  [CUSTOMER_ARCHETYPES.STUDENTE]: { rate: 1.06, pitch: 1.12, baseHz: 440 },
  [CUSTOMER_ARCHETYPES.TURISTA]: { rate: 0.92, pitch: 1.05, baseHz: 392 },
  [CUSTOMER_ARCHETYPES.SIGNORE]: { rate: 0.96, pitch: 0.84, baseHz: 262 },
  [CUSTOMER_ARCHETYPES.CHEF]: { rate: 1.04, pitch: 1.0, baseHz: 349 },
});

function hasSpeechSynthesis() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

function scoreItalianVoice(voice) {
  if (!voice || !voice.lang) return -1;
  const lang = voice.lang.toLowerCase();
  if (!lang.startsWith('it')) return -1;
  const name = (voice.name || '').toLowerCase();
  let score = lang === 'it-it' ? 50 : 30;
  if (name.includes('neural') || name.includes('natural')) score += 40;
  if (name.includes('google')) score += 35;
  if (name.includes('elsa') || name.includes('diego') || name.includes('alice') || name.includes('federica')) {
    score += 25;
  }
  if (!voice.localService) score += 10;
  return score;
}

function pickBestItalianVoice() {
  if (!hasSpeechSynthesis()) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  let best = null;
  let bestScore = -1;
  for (const v of voices) {
    const s = scoreItalianVoice(v);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  cachedItalianVoice = best;
  return best;
}

function initVoicesOnce() {
  if (voicesInitialized || !hasSpeechSynthesis()) return;
  voicesInitialized = true;
  pickBestItalianVoice();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      pickBestItalianVoice();
    });
  }
}

function playMelodicBlipFallback(text, baseHz = 360) {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const syllables = Math.min(8, Math.max(3, Math.ceil((text || '').length / 6)));
    const scale = [1, 1.125, 1.25, 1.5, 1.25, 1.125];
    const now = ctx.currentTime;
    for (let i = 0; i < syllables; i += 1) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const freq = baseHz * scale[i % scale.length];
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      gain.gain.setValueAtTime(0.001, now + i * 0.075);
      gain.gain.linearRampToValueAtTime(0.08, now + i * 0.075 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.07);
    }
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, syllables * 85 + 150);
  } catch {
    // Ignore audio errors in restricted environments
  }
}

export function stopSpeaking() {
  if (hasSpeechSynthesis()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export function setVoiceEnabled(enabled) {
  voiceEnabled = Boolean(enabled);
  if (!voiceEnabled) stopSpeaking();
}

export function isVoiceEnabled() {
  return voiceEnabled;
}

export function speakItalian(text, opts = {}) {
  if (!voiceEnabled || !text) return false;
  initVoicesOnce();
  const cleanText = String(text).trim();
  if (!cleanText) return false;

  if (!hasSpeechSynthesis()) {
    playMelodicBlipFallback(cleanText, opts.baseHz || 360);
    return false;
  }

  // Always refresh voice list so async-loaded Italian voices are picked up immediately
  const voice = pickBestItalianVoice() || cachedItalianVoice;

  try {
    const synth = window.speechSynthesis;
    if (opts.interrupt !== false) {
      synth.cancel();
    }
    if (typeof synth.resume === 'function') {
      synth.resume();
    }
    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = 'it-IT';
    // Assign explicit Italian voice when available; otherwise leave unset so the
    // browser's built-in it-IT TTS engine speaks instead of staying silent.
    if (voice) {
      utter.voice = voice;
    }
    const rawRate = Number.isFinite(opts.rate) ? opts.rate : 0.94;
    utter.rate = Math.max(0.5, Math.min(1.5, rawRate));
    utter.pitch = Number.isFinite(opts.pitch) ? opts.pitch : 1.0;
    utter.volume = Number.isFinite(opts.volume) ? opts.volume : 1.0;
    synth.speak(utter);
    return true;
  } catch {
    playMelodicBlipFallback(cleanText, opts.baseHz || 360);
    return false;
  }
}

export function speakCustomerLine(text, archetype = CUSTOMER_ARCHETYPES.NONNA, opts = {}) {
  const profile = ARCHETYPE_VOICE_PROFILES[archetype] || ARCHETYPE_VOICE_PROFILES[CUSTOMER_ARCHETYPES.NONNA];
  return speakItalian(text, { ...profile, ...opts });
}
