/* ==========================================================================
   PEACH PAW SPA — PROCEDURAL WEB AUDIO SFX & LOFI BGM
   Không cần tải file MP3 ngoài, hoạt động mượt ngay lập tức.
   ========================================================================== */

window.SoundFX = (() => {
  let ctx = null;
  let sfxEnabled = true;
  let bgmEnabled = true;
  let bgmTimer = null;
  let stepIdx = 0;

  // Cozy C-major / Fmaj7 pentatonic notes (Hz)
  const melody = [261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 349.23, 440.00, 523.25, 440.00, 392.00];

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
    if (bgmTimer || !bgmEnabled) return;
    bgmTimer = setInterval(() => {
      if (!bgmEnabled || !ctx || ctx.state !== 'running') return;
      const note = melody[stepIdx % melody.length];
      stepIdx++;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.022, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.75);
    }, 820);
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  return {
    unlock() {
      ensureCtx();
      if (bgmEnabled) startBgm();
    },
    isSfxOn() { return sfxEnabled; },
    isBgmOn() { return bgmEnabled; },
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
    cash()    { tone(784, 0.09, 'sine', 0.07, 0); tone(1046.5, 0.22, 'sine', 0.08, 0.08); },
    warn()    { tone(260, 0.14, 'sawtooth', 0.045, 0); tone(210, 0.18, 'sawtooth', 0.045, 0.1); },
    pet()     { tone(600, 0.08, 'sine', 0.06, 0); tone(740, 0.12, 'sine', 0.06, 0.06); }
  };
})();
