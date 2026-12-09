/* ==========================================================================
   PEACH PAW SPA — INTERACTIVE SPA MINI-GAMES ENGINE
   Hỗ trợ cả chuột (desktop) & cảm ứng (mobile) + phím Space cho Timing.
   ========================================================================== */

window.MiniGames = (() => {
  let active = null; // { step, onComplete, onMistake, onProgress }
  let rafId = null;
  let lastTs = 0;

  // Shared state for active mini-game
  let progress = 0;
  let holding = false;
  let heat = 0;
  let overheated = false;
  let cursorPos = 0;
  let cursorDir = 1;
  let hits = 0;
  let zoneStart = 38;
  let zoneWidth = 24;
  let lastPointer = null;
  let bubbleCooldown = 0;

  // DOM refs (cached on init)
  let dom = {};

  function cacheDom() {
    dom = {
      progressFill: document.getElementById('progress-fill'),
      progressText: document.getElementById('progress-text'),
      progressLabel: document.getElementById('progress-label'),
      rinseZone: document.getElementById('rinse-zone'),
      heatMeter: document.getElementById('heat-meter'),
      heatProgress: document.getElementById('heat-progress'),
      gestureStep: document.getElementById('gesture-step'),
      gesturePad: document.getElementById('gesture-pad'),
      gesturePadText: document.getElementById('gesture-pad-text'),
      rinseStep: document.getElementById('rinse-step'),
      rinseHold: document.getElementById('rinse-hold'),
      dryStep: document.getElementById('dry-step'),
      dryerHold: document.getElementById('dryer-hold'),
      timingStep: document.getElementById('timing-step'),
      timingInstruction: document.getElementById('timing-instruction'),
      timingZone: document.getElementById('timing-zone'),
      timingCursor: document.getElementById('timing-cursor'),
      timingCounter: document.getElementById('timing-counter'),
      timingHitBtn: document.getElementById('timing-hit-btn'),
      pickStep: document.getElementById('pick-step'),
      pickInstruction: document.getElementById('pick-instruction'),
      completeStep: document.getElementById('complete-step'),
      showerTool: document.getElementById('shower-tool'),
      petWrap: document.getElementById('pet-wrap'),
      soapOverlay: document.getElementById('soap-overlay')
    };
  }

  function hideAllSteps() {
    [dom.gestureStep, dom.rinseStep, dom.dryStep, dom.timingStep, dom.pickStep, dom.completeStep].forEach(el => {
      if (el) el.hidden = true;
    });
    if (dom.rinseZone) dom.rinseZone.hidden = true;
    if (dom.heatMeter) dom.heatMeter.hidden = true;
    if (dom.showerTool) dom.showerTool.classList.remove('is-flowing');
    if (dom.petWrap) dom.petWrap.classList.remove('is-scrubbing', 'is-drying');
  }

  function setProgress(pct) {
    progress = Math.max(0, Math.min(100, pct));
    if (dom.progressFill) dom.progressFill.style.width = progress + '%';
    if (dom.progressText) dom.progressText.textContent = Math.round(progress) + '%';
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    holding = false;
    lastPointer = null;
  }

  function start(step, callbacks) {
    stopLoop();
    hideAllSteps();
    active = { step, ...callbacks };
    progress = 0;
    heat = 0;
    overheated = false;
    hits = 0;
    setProgress(0);

    if (!step) {
      dom.completeStep.hidden = false;
      setProgress(100);
      dom.progressLabel.textContent = 'Hoàn tất';
      return;
    }

    if (step.type === 'pick') {
      dom.pickStep.hidden = false;
      dom.progressLabel.textContent = 'Chọn vật tư';
      dom.pickInstruction.innerHTML = `Hãy chọn đúng <strong>${step.label}</strong> ở bảng Vật tư bên phải →`;
      return;
    }

    if (step.type === 'gesture') {
      dom.gestureStep.hidden = false;
      dom.progressLabel.textContent = step.id === 'detangle' ? 'Gỡ rối' : 'Chà bọt';
      dom.gesturePadText.textContent = step.id === 'detangle'
        ? '🪮 Kéo qua lại nhẹ nhàng để gỡ rối lông bé'
        : '🧼 Kéo qua lại liên tục để tạo bọt làm sạch bé';
      return;
    }

    if (step.type === 'rinse') {
      dom.rinseStep.hidden = false;
      dom.rinseZone.hidden = false;
      const easy = window.GameState.hasUpgrade('eq_shower');
      zoneStart = easy ? 64 : 70;
      zoneWidth = easy ? 24 : 18;
      dom.rinseZone.style.left = zoneStart + '%';
      dom.rinseZone.style.width = zoneWidth + '%';
      dom.progressLabel.textContent = 'Xả nước';
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (step.type === 'dry') {
      dom.dryStep.hidden = false;
      dom.heatMeter.hidden = false;
      dom.heatProgress.style.width = '0%';
      dom.progressLabel.textContent = 'Sấy khô';
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (step.type === 'timing') {
      dom.timingStep.hidden = false;
      dom.progressLabel.textContent = step.id === 'trim' ? 'Cắt tỉa' : 'Chăm sóc';
      const easy = window.GameState.hasUpgrade('eq_scissors');
      zoneWidth = easy ? 28 : 22;
      randomizeTimingZone();
      cursorPos = 5;
      cursorDir = 1;
      dom.timingCounter.textContent = `Nhịp chuẩn: 0 / ${step.hitsNeeded}`;
      dom.timingHitBtn.textContent = step.id === 'trim' ? '✂️ Cắt ngay! (Space)' : '💅 Bấm đúng nhịp! (Space)';
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function randomizeTimingZone() {
    zoneStart = 20 + Math.floor(Math.random() * (60 - zoneWidth));
    dom.timingZone.style.left = zoneStart + '%';
    dom.timingZone.style.width = zoneWidth + '%';
  }

  function tick(ts) {
    if (!active) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    const step = active.step;

    if (step.type === 'rinse') {
      if (holding) {
        setProgress(progress + dt * 58);
        if (progress >= 100) {
          // Overshot
          holding = false;
          dom.rinseHold.classList.remove('is-holding');
          dom.showerTool.classList.remove('is-flowing');
          window.SoundFX.warn();
          active.onMistake('Xả quá tay rồi! Thả đúng vùng xanh lá nhé.');
          setProgress(0);
        }
      }
    } else if (step.type === 'dry') {
      const fast = window.GameState.hasUpgrade('eq_dryer');
      if (holding && !overheated) {
        setProgress(progress + dt * (fast ? 44 : 33));
        heat = Math.min(100, heat + dt * (fast ? 32 : 44));
        if (heat >= 98) {
          overheated = true;
          holding = false;
          dom.dryerHold.classList.remove('is-holding');
          dom.petWrap.classList.remove('is-drying');
          window.SoundFX.warn();
          active.onMistake('Máy sấy hơi nóng! Nhả tay nghỉ 1 giây nhé.');
        }
        if (progress >= 100) {
          finishStep();
          return;
        }
      } else {
        heat = Math.max(0, heat - dt * 52);
        if (overheated && heat < 35) overheated = false;
      }
      dom.heatProgress.style.width = heat + '%';
    } else if (step.type === 'timing') {
      const speed = step.id === 'trim' ? 86 : 74;
      cursorPos += cursorDir * speed * dt;
      if (cursorPos >= 96) { cursorPos = 96; cursorDir = -1; }
      if (cursorPos <= 0)  { cursorPos = 0;  cursorDir = 1; }
      dom.timingCursor.style.left = cursorPos + '%';
    }

    rafId = requestAnimationFrame(tick);
  }

  function finishStep() {
    const cb = active && active.onComplete;
    stopLoop();
    active = null;
    if (cb) cb();
  }

  function handleTimingHit() {
    if (!active || active.step.type !== 'timing') return;
    const inZone = cursorPos >= zoneStart - 2 && cursorPos <= zoneStart + zoneWidth + 2;
    if (inZone) {
      hits++;
      window.SoundFX.snip();
      const needed = active.step.hitsNeeded;
      setProgress((hits / needed) * 100);
      dom.timingCounter.textContent = `Nhịp chuẩn: ${hits} / ${needed}`;
      if (hits >= needed) {
        finishStep();
      } else {
        randomizeTimingZone();
      }
    } else {
      window.SoundFX.warn();
      active.onMistake('Chệch nhịp nhẹ rồi! Canh kim vào vùng xanh nhé.');
    }
  }

  function init() {
    cacheDom();

    // Gesture Pad (Mouse + Touch Pointer Events)
    const pad = dom.gesturePad;
    pad.addEventListener('pointerdown', e => {
      if (!active || active.step.type !== 'gesture') return;
      pad.setPointerCapture(e.pointerId);
      lastPointer = { x: e.clientX, y: e.clientY };
      dom.petWrap.classList.add('is-scrubbing');
    });

    pad.addEventListener('pointermove', e => {
      if (!active || active.step.type !== 'gesture' || !lastPointer) return;
      const dist = Math.hypot(e.clientX - lastPointer.x, e.clientY - lastPointer.y);
      lastPointer = { x: e.clientX, y: e.clientY };
      if (dist > 2) {
        setProgress(progress + dist * 0.16);
        if (active.step.id === 'scrub' && progress > 15) {
          dom.soapOverlay.hidden = false;
        }
        bubbleCooldown -= dist;
        if (bubbleCooldown <= 0) {
          window.SoundFX.bubble();
          bubbleCooldown = 48;
        }
        if (progress >= 100) {
          finishStep();
        }
      }
    });

    const endGesture = () => {
      lastPointer = null;
      dom.petWrap.classList.remove('is-scrubbing');
    };
    pad.addEventListener('pointerup', endGesture);
    pad.addEventListener('pointercancel', endGesture);

    // Rinse Hold
    const startRinse = e => {
      if (!active || active.step.type !== 'rinse') return;
      e.preventDefault();
      holding = true;
      dom.rinseHold.classList.add('is-holding');
      dom.showerTool.classList.add('is-flowing');
      window.SoundFX.bubble();
    };
    const endRinse = () => {
      if (!active || active.step.type !== 'rinse' || !holding) return;
      holding = false;
      dom.rinseHold.classList.remove('is-holding');
      dom.showerTool.classList.remove('is-flowing');
      if (progress >= zoneStart && progress <= zoneStart + zoneWidth) {
        dom.soapOverlay.hidden = true;
        finishStep();
      } else {
        window.SoundFX.warn();
        active.onMistake('Chưa vào vùng xanh lá! Thử xả lại nhé.');
        setProgress(0);
      }
    };
    dom.rinseHold.addEventListener('pointerdown', startRinse);
    window.addEventListener('pointerup', endRinse);

    // Dryer Hold
    const startDry = e => {
      if (!active || active.step.type !== 'dry') return;
      e.preventDefault();
      if (overheated) return;
      holding = true;
      dom.dryerHold.classList.add('is-holding');
      dom.petWrap.classList.add('is-drying');
    };
    const endDry = () => {
      if (!active || active.step.type !== 'dry') return;
      holding = false;
      dom.dryerHold.classList.remove('is-holding');
      dom.petWrap.classList.remove('is-drying');
    };
    dom.dryerHold.addEventListener('pointerdown', startDry);
    window.addEventListener('pointerup', endDry);

    // Timing Hit Button + Spacebar
    dom.timingHitBtn.addEventListener('click', handleTimingHit);
    window.addEventListener('keydown', e => {
      if (e.code === 'Space' && active && active.step.type === 'timing') {
        e.preventDefault();
        handleTimingHit();
      }
    });
  }

  return {
    init,
    start,
    stop() {
      stopLoop();
      hideAllSteps();
      active = null;
    },
    redo() {
      if (!active) return;
      const { step, ...cbs } = active;
      start(step, cbs);
    }
  };
})();
