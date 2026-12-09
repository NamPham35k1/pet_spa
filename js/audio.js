/* ==========================================================================
   THƯƠNG PET SPA — PROCEDURAL WEB AUDIO SFX & 3 LOFI BGM TRACKS
   Không cần tải file MP3 ngoài, hoạt động mượt ngay lập tức.
   ========================================================================== */

window.SoundFX = (() => {
  let ctx = null;
  let sfxEnabled = true;
  let bgmEnabled = true;
  let bgmTimer = null;
  let stepIdx = 0;
  let currentTrack = 'peach';

  const TRACKS = {
    peach: {
      name: '🌸 Đào Nhạt Lofi',
      tempoMs: 820,
      wave: 'triangle',
      notes: [261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 349.23, 440.00, 523.25, 440.00, 392.00]
    },
    rainy: {
      name: '🌧️ Mưa Rơi Êm Dịu',
      tempoMs: 980,
      wave: 'sine',
      notes: [220.00, 261.63, 329.63, 293.66, 246.94, 293.66, 349.23, 329.63, 196.00, 246.94, 293.66, 261.63]
    },
    sunny: {
      name: '☀️ Nắng Sớm Vui Tươi',
      tempoMs: 620,
      wave: 'triangle',
      notes: [392.00, 440.00, 493.88, 587.33, 493.88, 440.00, 392.00, 329.63, 392.00, 493.88, 587.33, 659.25]
    }
  };

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration = 0.12, type = 'sine', vol = 0.08, delay = 0) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function startBgm() {
    stopBgm();
    if (!bgmEnabled) return;
    const tr = TRACKS[currentTrack] || TRACKS.peach;
    bgmTimer = setInterval(() => {
      if (!bgmEnabled || !ctx || ctx.state !== 'running') return;
      const note = tr.notes[stepIdx % tr.notes.length];
      stepIdx++;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = tr.wave;
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.022, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (tr.tempoMs / 1000) * 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (tr.tempoMs / 1000) * 0.95);
    }, tr.tempoMs);
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  return {
    TRACKS,
    unlock() {
      ensureCtx();
      if (bgmEnabled && !bgmTimer) startBgm();
    },
    isSfxOn() { return sfxEnabled; },
    isBgmOn() { return bgmEnabled; },
    getTrack() { return currentTrack; },
    getTrackName() { return (TRACKS[currentTrack] || TRACKS.peach).name; },
    setTrack(id) {
      if (!TRACKS[id]) return currentTrack;
      currentTrack = id;
      stepIdx = 0;
      if (bgmEnabled) {
        ensureCtx();
        startBgm();
      }
      return currentTrack;
    },
    cycleTrack() {
      const keys = Object.keys(TRACKS);
      const next = keys[(keys.indexOf(currentTrack) + 1) % keys.length];
      return this.setTrack(next);
    },
    toggleSfx() {
      sfxEnabled = !sfxEnabled;
      return sfxEnabled;
    },
    toggleBgm() {
      bgmEnabled = !bgmEnabled;
      if (bgmEnabled) { ensureCtx(); startBgm(); }
      else stopBgm();
      return bgmEnabled;
    },
    click()   { tone(560, 0.06, 'sine', 0.05); },
    bubble()  { tone(420 + Math.random() * 240, 0.08, 'sine', 0.05); },
    snip()    { tone(880, 0.05, 'triangle', 0.06); tone(660, 0.05, 'triangle', 0.05, 0.04); },
    success() { tone(523.25, 0.12, 'triangle', 0.07, 0); tone(659.25, 0.14, 'triangle', 0.07, 0.08); tone(783.99, 0.2, 'triangle', 0.08, 0.16); },
    fever()   { tone(523.25, 0.1, 'triangle', 0.08, 0); tone(659.25, 0.1, 'triangle', 0.08, 0.08); tone(783.99, 0.1, 'triangle', 0.08, 0.16); tone(1046.5, 0.26, 'triangle', 0.09, 0.24); },
    cash()    { tone(784, 0.09, 'sine', 0.07, 0); tone(1046.5, 0.22, 'sine', 0.08, 0.08); },
    warn()    { tone(260, 0.14, 'sawtooth', 0.045, 0); tone(210, 0.18, 'sawtooth', 0.045, 0.1); },
    pet()     { tone(600, 0.08, 'sine', 0.06, 0); tone(740, 0.12, 'sine', 0.06, 0.06); }
  };
})();
