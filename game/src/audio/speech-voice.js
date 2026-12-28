// 3-Tier Natural Italian Voice Engine for Mercato del Sole
// Tier 1: Pre-generated Studio Neural Italian MP3 bank (it-IT-ElsaNeural & it-IT-DiegoNeural)
//         with smart sentence-split chaining for compound phrases.
// Tier 2: Strict real-Italian (it*) Web Speech API ONLY (locked pitch = 1.0, never non-Italian SAPI).
// Tier 3: Cozy melodic 16-bit blip fallback when neither MP3 nor real Italian TTS exists.
// 100% headless-safe in Node.js (zero DOM/window crashes).

import { CUSTOMER_ARCHETYPES } from '../engine/contract.js';

const VOICE_BASE_URL = './assets/voice/';
const MANIFEST_URL = `${VOICE_BASE_URL}manifest.json`;

let voiceEnabled = true;
let manifestEntries = null;
let manifestLoading = false;
let currentAudio = null;
let playbackToken = 0;

let cachedItalianVoice = null;
let voicesInitialized = false;

// Strictly pitch = 1.0 to avoid robotic/chipmunk Web Speech distortion
const ARCHETYPE_VOICE_PROFILES = Object.freeze({
  [CUSTOMER_ARCHETYPES.NONNA]: { rate: 0.90, pitch: 1.0, baseHz: 330 },
  [CUSTOMER_ARCHETYPES.STUDENTE]: { rate: 1.02, pitch: 1.0, baseHz: 440 },
  [CUSTOMER_ARCHETYPES.TURISTA]: { rate: 0.92, pitch: 1.0, baseHz: 392 },
  [CUSTOMER_ARCHETYPES.SIGNORE]: { rate: 0.94, pitch: 1.0, baseHz: 262 },
  [CUSTOMER_ARCHETYPES.CHEF]: { rate: 1.00, pitch: 1.0, baseHz: 349 },
});

export function normalizeVoiceKey(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[¡¿?!.,:;'"«»()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function loadManifestOnce() {
  if (manifestEntries !== null || manifestLoading) return;
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  manifestLoading = true;
  fetch(MANIFEST_URL)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data && typeof data === 'object') {
        manifestEntries = data;
      }
    })
    .catch(() => {
      // Gracefully fall through to Tier 2 / Tier 3
    })
    .finally(() => {
      manifestLoading = false;
    });
}

// Kick off manifest fetch eagerly in browser environments
if (typeof window !== 'undefined') {
  loadManifestOnce();
}

function hasSpeechSynthesis() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function scoreItalianVoice(voice) {
  if (!voice || !voice.lang) return -1;
  const lang = voice.lang.toLowerCase();
  // STRICT: only real Italian voices (never English/Chinese desktop SAPI)
  if (!lang.startsWith('it')) return -1;
  const name = (voice.name || '').toLowerCase();
  let score = lang === 'it-it' ? 60 : 40;
  if (name.includes('neural') || name.includes('natural')) score += 45;
  if (name.includes('google')) score += 35;
  if (name.includes('elsa') || name.includes('diego') || name.includes('alice') || name.includes('federica')) {
    score += 25;
  }
  if (!voice.localService) score += 10;
  // Deprioritize robotic desktop/espeak SAPI voices
  if (name.includes('desktop') || name.includes('espeak')) score -= 30;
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

function resolveTier1Clips(text) {
  if (!manifestEntries || typeof Audio === 'undefined') return null;
  const fullKey = normalizeVoiceKey(text);
  if (fullKey && manifestEntries[fullKey]) {
    return [manifestEntries[fullKey]];
  }
  // Smart sentence-split chaining for compound phrases like "Buongiorno! Vorrei..."
  const parts = String(text || '')
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length > 1) {
    const clips = [];
    for (const part of parts) {
      const k = normalizeVoiceKey(part);
      if (!k || !manifestEntries[k]) return null;
      clips.push(manifestEntries[k]);
    }
    return clips;
  }
  return null;
}

function playTier1Sequence(clips, rate, volume, myToken) {
  if (!clips || clips.length === 0 || typeof Audio === 'undefined') return false;
  const playbackRate = Number.isFinite(rate) && rate < 0.9 ? 0.88 : 1.0;
  const vol = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 1.0;

  let index = 0;
  function playNext() {
    if (myToken !== playbackToken || !voiceEnabled || index >= clips.length) return;
    const file = clips[index];
    index += 1;
    try {
      const audio = new Audio(`${VOICE_BASE_URL}${file}`);
      audio.volume = vol;
      audio.playbackRate = playbackRate;
      if ('preservesPitch' in audio) audio.preservesPitch = true;
      currentAudio = audio;
      audio.onended = () => {
        if (currentAudio === audio) currentAudio = null;
        if (index < clips.length) playNext();
      };
      audio.onerror = () => {
        if (currentAudio === audio) currentAudio = null;
      };
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch {
      // Ignore playback errors in restricted environments
    }
  }

  playNext();
  return true;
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
  playbackToken += 1;
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // Ignore
    }
    currentAudio = null;
  }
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
  const cleanText = String(text).trim();
  if (!cleanText) return false;

  loadManifestOnce();
  initVoicesOnce();

  if (opts.interrupt !== false) {
    stopSpeaking();
  }
  const myToken = playbackToken;

  // Tier 1: Studio Neural Italian MP3 bank (with sentence-split chaining)
  const clips = resolveTier1Clips(cleanText);
  if (clips) {
    return playTier1Sequence(clips, opts.rate, opts.volume, myToken);
  }

  // Tier 2: Strict real-Italian (it*) Web Speech API ONLY (locked pitch = 1.0)
  if (hasSpeechSynthesis()) {
    const voice = pickBestItalianVoice() || cachedItalianVoice;
    if (voice) {
      try {
        const synth = window.speechSynthesis;
        if (typeof synth.resume === 'function') {
          synth.resume();
        }
        const utter = new SpeechSynthesisUtterance(cleanText);
        utter.lang = 'it-IT';
        utter.voice = voice;
        const rawRate = Number.isFinite(opts.rate) ? opts.rate : 0.94;
        utter.rate = Math.max(0.75, Math.min(1.15, rawRate));
        utter.pitch = 1.0; // Strictly locked to 1.0 to prevent robotic distortion
        utter.volume = Number.isFinite(opts.volume) ? opts.volume : 1.0;
        synth.speak(utter);
        return true;
      } catch {
        // Fall through to Tier 3
      }
    }
  }

  // Tier 3: Cozy melodic 16-bit blip fallback (never let English/Chinese SAPI read Italian)
  playMelodicBlipFallback(cleanText, opts.baseHz || 360);
  return false;
}

export function speakCustomerLine(text, archetype = CUSTOMER_ARCHETYPES.NONNA, opts = {}) {
  const profile = ARCHETYPE_VOICE_PROFILES[archetype] || ARCHETYPE_VOICE_PROFILES[CUSTOMER_ARCHETYPES.NONNA];
  return speakItalian(text, { ...profile, ...opts, pitch: 1.0 });
}
