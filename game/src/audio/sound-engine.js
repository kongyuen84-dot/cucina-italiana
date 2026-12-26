// Procedural 16-bit WebAudio Sound Engine for Mercato del Sole
// Zero external audio files; safe in headless Node.js environments.

const MELODY_NOTES = [
  // Cozy Italian market waltz / mandolin motif (Hz)
  523.25, 659.25, 783.99, 659.25,
  587.33, 659.25, 523.25, 440.00,
  493.88, 587.33, 659.25, 587.33,
  523.25, 392.00, 440.00, 493.88,
];

const BASS_NOTES = [
  130.81, 196.00, 196.00, 130.81,
  146.83, 220.00, 130.81, 220.00,
  196.00, 246.94, 196.00, 146.83,
  130.81, 196.00, 130.81, 196.00,
];

function getAudioContextClass() {
  if (typeof window === 'undefined') return null;
  return window.AudioContext || window.webkitAudioContext || null;
}

export function createSoundEngine() {
  let ctx = null;
  let muted = false;
  let bgmTimer = null;
  let bgmStep = 0;

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = getAudioContextClass();
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function unlock() {
    const c = ensureContext();
    if (c && c.state === 'suspended') {
      c.resume().catch(() => {});
    }
  }

  function playTone(freq, duration, type = 'triangle', gainVal = 0.14, delay = 0, endFreq = null) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, filterFreq = 1800, gainVal = 0.1, delay = 0, q = 1.2) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const sampleCount = Math.max(1, Math.floor(c.sampleRate * duration));
    const buffer = c.createBuffer(1, sampleCount, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  function play(sfxName) {
    if (muted) return;
    unlock();
    switch (sfxName) {
      case 'chop':
      case 'taglia':
        // Crisp wooden cutting board thock + knife slice transient
        playTone(260, 0.055, 'square', 0.14, 0, 95);
        playTone(620, 0.03, 'triangle', 0.08, 0, 280);
        playNoise(0.05, 2800, 0.16, 0, 1.6);
        break;
      case 'stir':
      case 'mescola':
        // Warm wooden spoon swirl in simmering copper pot
        playTone(175, 0.13, 'triangle', 0.09, 0, 275);
        playTone(290, 0.09, 'sine', 0.06, 0.03, 210);
        playNoise(0.12, 950, 0.08, 0.01, 2.2);
        break;
      case 'sizzle':
      case 'flip':
      case 'gira':
        // Cast-iron sizzle + crisp upward pan-toss whoosh
        playNoise(0.2, 3600, 0.14, 0, 0.85);
        playTone(250, 0.13, 'triangle', 0.11, 0.02, 560);
        playTone(560, 0.08, 'sine', 0.07, 0.11, 420);
        break;
      case 'pour':
      case 'versa':
        // Bubbling Moka espresso pour rising stream
        playTone(310, 0.15, 'sine', 0.1, 0, 520);
        playTone(460, 0.1, 'sine', 0.06, 0.06, 640);
        playNoise(0.15, 1650, 0.09, 0, 2.4);
        break;
      case 'sprinkle':
      case 'spolvera':
        // Sparkling cocoa/parmigiano shaker chimes
        playTone(987.77, 0.07, 'sine', 0.09, 0);
        playTone(1318.5, 0.08, 'sine', 0.09, 0.04);
        playTone(1567.98, 0.09, 'sine', 0.07, 0.08);
        playNoise(0.09, 4400, 0.07, 0, 1.2);
        break;
      case 'bell':
      case 'scusi':
        // Bright brass counter bell ding with metallic shimmer
        playTone(1046.5, 0.48, 'sine', 0.18, 0);
        playTone(2093.0, 0.36, 'triangle', 0.09, 0);
        playTone(3136.0, 0.22, 'sine', 0.05, 0);
        break;
      case 'order':
      case 'order_arrived':
        // Cozy café door chime when a new customer arrives
        playTone(659.25, 0.12, 'triangle', 0.11, 0);
        playTone(880.0, 0.18, 'triangle', 0.11, 0.09);
        break;
      case 'serve':
      case 'success':
      case 'perfetto':
        // Cheerful Italian major-6th Cooking Mama fanfare
        playTone(523.25, 0.12, 'triangle', 0.15, 0);
        playTone(659.25, 0.12, 'triangle', 0.15, 0.075);
        playTone(783.99, 0.13, 'triangle', 0.15, 0.15);
        playTone(1046.5, 0.3, 'triangle', 0.17, 0.225);
        break;
      case 'bene':
        // Warm 3-note "Bene!" chime
        playTone(523.25, 0.1, 'triangle', 0.13, 0);
        playTone(659.25, 0.1, 'triangle', 0.13, 0.08);
        playTone(783.99, 0.18, 'triangle', 0.13, 0.16);
        break;
      case 'error':
      case 'peccato':
      case 'expired':
        // Gentle comical descending "Peccato!"
        playTone(311.13, 0.16, 'sawtooth', 0.09, 0, 277.18);
        playTone(261.63, 0.24, 'sawtooth', 0.09, 0.15, 220.0);
        break;
      case 'coin':
      case 'upgrade':
        // Classic 16-bit double-chime coin pickup
        playTone(987.77, 0.08, 'square', 0.1, 0);
        playTone(1318.5, 0.2, 'square', 0.1, 0.07);
        break;
      case 'click':
      case 'select':
      default:
        playTone(440, 0.04, 'triangle', 0.09, 0, 520);
        break;
    }
  }

  const ACCORDION_CHORDS = [
    [261.63, 329.63, 392.0], // C major
    [293.66, 349.23, 440.0], // Dm
    [246.94, 293.66, 392.0], // G/B
    [261.63, 329.63, 392.0], // C major
  ];

  function startBgm() {
    if (bgmTimer !== null || typeof setInterval === 'undefined') return;
    bgmTimer = setInterval(() => {
      if (muted) return;
      const c = ensureContext();
      if (!c || c.state !== 'running') return;
      const idx = bgmStep % MELODY_NOTES.length;
      const melody = MELODY_NOTES[idx];
      const bass = BASS_NOTES[idx];
      // Italian Plaza Chamber Ensemble:
      // 1. Bright mandolin pluck + octave shimmer
      playTone(melody, 0.17, 'triangle', 0.032, 0);
      playTone(melody * 2, 0.09, 'sine', 0.012, 0.05);
      // 2. Warm pizzicato double bass
      playTone(bass, 0.25, 'sine', 0.042, 0);
      // 3. Gentle accordion triad pad on bar downbeats
      if (idx % 4 === 0) {
        const chord = ACCORDION_CHORDS[Math.floor(idx / 4) % ACCORDION_CHORDS.length];
        for (const freq of chord) {
          playTone(freq, 0.62, 'sine', 0.011, 0.02);
        }
      }
      bgmStep += 1;
    }, 340);
  }

  function stopBgm() {
    if (bgmTimer !== null) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  function setMuted(flag) {
    muted = Boolean(flag);
    if (muted) stopBgm();
  }

  function isMuted() {
    return muted;
  }

  return {
    unlock,
    play,
    setMuted,
    isMuted,
    startBgm,
    stopBgm,
  };
}
