/* ==========================================================================
   PEACH PAW / THƯƠNG PET SPA — INTERACTIVE SPA MINI-GAMES ENGINE
   Hỗ trợ kéo/chà/giữ TRỰC TIẾP trên thú cưng & dụng cụ trên bàn spa,
   đồng thời giữ các nút điều khiển bên dưới để chơi mượt cả PC & Mobile.
   ========================================================================== */

window.MiniGames = (() => {
  let active = null; // { step, onComplete, onMistake }
  let rafId = null;
  let lastTs = 0;

  // Shared state for active mini-game
  let progress = 0;
  let holding = false;
  let stageDragging = false;
  let heat = 0;
  let overheated = false;
  let cursorPos = 0;
  let cursorDir = 1;
  let hits = 0;
  let zoneStart = 38;
  let zoneWidth = 24;
  let lastPointer = null;
  let bubbleCooldown = 0;
  let particleCooldown = 0;

  let dom = {};

  function cacheDom() {
    dom = {
      stageScene: document.getElementById('stage-scene'),
      dragCursor: document.getElementById('stage-drag-cursor'),
      particles: document.getElementById('stage-particles'),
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
      brushTool: document.getElementById('brush-tool'),
      soapTool: document.getElementById('soap-tool'),
      dryerTool: document.getElementById('dryer-tool'),
      scissorsTool: document.getElementById('scissors-tool'),
      petWrap: document.getElementById('pet-wrap'),
      soapOverlay: document.getElementById('soap-overlay')
    };
  }

  function clearActiveTools() {
    [dom.showerTool, dom.brushTool, dom.soapTool, dom.dryerTool, dom.scissorsTool].forEach(el => {
      if (el) el.classList.remove('is-active-tool');
    });
    if (dom.stageScene) {
      dom.stageScene.classList.remove('is-interactive', 'is-dragging-tool');
    }
    if (dom.dragCursor) dom.dragCursor.hidden = true;
  }

  function hideAllSteps() {
    [dom.gestureStep, dom.rinseStep, dom.dryStep, dom.timingStep, dom.pickStep, dom.completeStep].forEach(el => {
      if (el) el.hidden = true;
    });
    if (dom.rinseZone) dom.rinseZone.hidden = true;
    if (dom.heatMeter) dom.heatMeter.hidden = true;
    if (dom.showerTool) {
      dom.showerTool.classList.remove('is-flowing', 'is-manual-pos');
      dom.showerTool.style.left = '';
    }
    if (dom.petWrap) dom.petWrap.classList.remove('is-scrubbing', 'is-drying');
    clearActiveTools();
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
    stageDragging = false;
    lastPointer = null;
  }

  function getToolEmoji(step) {
    if (!step) return '';
    if (step.id === 'detangle') return '🪮';
    if (step.id === 'scrub') return '🧼';
    if (step.id === 'rinse') return '🚿';
    if (step.id === 'dry') return '💨';
    if (step.id === 'trim') return '✂️';
    if (step.id === 'care') return '💅';
    return '✨';
  }

  function spawnParticle(x, y, emoji) {
    if (!dom.particles) return;
    const el = document.createElement('span');
    el.className = 'stage-particle';
    el.textContent = emoji;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    dom.particles.appendChild(el);
    setTimeout(() => el.remove(), 750);
  }

  function positionDragCursor(clientX, clientY) {
    if (!dom.stageScene || !dom.dragCursor) return null;
    const rect = dom.stageScene.getBoundingClientRect();
    const x = Math.max(16, Math.min(rect.width - 16, clientX - rect.left));
    const y = Math.max(16, Math.min(rect.height - 16, clientY - rect.top));
    dom.dragCursor.style.left = x + 'px';
    dom.dragCursor.style.top = y + 'px';
    return { x, y };
  }

  function isPointerNearPet(clientX, clientY) {
    if (!dom.petWrap) return true;
    const r = dom.petWrap.getBoundingClientRect();
    const pad = 36;
    return clientX >= r.left - pad && clientX <= r.right + pad && clientY >= r.top - pad && clientY <= r.bottom + pad;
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

    dom.stageScene.classList.add('is-interactive');

    if (step.type === 'gesture') {
      dom.gestureStep.hidden = false;
      dom.progressLabel.textContent = step.id === 'detangle' ? 'Gỡ rối' : 'Chà bọt';
      dom.gesturePadText.textContent = step.id === 'detangle'
        ? '🪮 Kéo lược trực tiếp trên người bé (hoặc kéo trên ô này)'
        : '🧼 Kéo xà phòng chà bọt trực tiếp trên người bé (hoặc kéo trên ô này)';
      const toolEl = step.id === 'detangle' ? dom.brushTool : dom.soapTool;
      if (toolEl) toolEl.classList.add('is-active-tool');
      return;
    }

    if (step.type === 'rinse') {
      dom.rinseStep.hidden = false;
      dom.rinseZone.hidden = false;
      if (dom.showerTool) dom.showerTool.classList.add('is-active-tool');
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
      if (dom.dryerTool) dom.dryerTool.classList.add('is-active-tool');
      dom.heatProgress.style.width = '0%';
      dom.progressLabel.textContent = 'Sấy khô';
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (step.type === 'timing') {
      dom.timingStep.hidden = false;
      if (dom.scissorsTool) dom.scissorsTool.classList.add('is-active-tool');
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
        particleCooldown -= dt;
        if (particleCooldown <= 0 && dom.petWrap && dom.stageScene) {
          const sr = dom.stageScene.getBoundingClientRect();
          const pr = dom.petWrap.getBoundingClientRect();
          const px = (pr.left - sr.left) + pr.width * (0.25 + Math.random() * 0.5);
          const py = (pr.top - sr.top) + pr.height * (0.2 + Math.random() * 0.4);
          spawnParticle(px, py, '💧');
          particleCooldown = 0.16;
        }
        if (progress >= 100) {
          stopRinseHold(true);
        }
      }
    } else if (step.type === 'dry') {
      const fast = window.GameState.hasUpgrade('eq_dryer');
      if (holding && !overheated) {
        setProgress(progress + dt * (fast ? 44 : 33));
        heat = Math.min(100, heat + dt * (fast ? 32 : 44));
        particleCooldown -= dt;
        if (particleCooldown <= 0 && dom.petWrap && dom.stageScene) {
          const sr = dom.stageScene.getBoundingClientRect();
          const pr = dom.petWrap.getBoundingClientRect();
          const px = (pr.left - sr.left) + pr.width * (0.2 + Math.random() * 0.6);
          const py = (pr.top - sr.top) + pr.height * (0.25 + Math.random() * 0.45);
          spawnParticle(px, py, '💨');
          particleCooldown = 0.18;
        }
        if (heat >= 98) {
          overheated = true;
          stopDryHold();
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
    clearActiveTools();
    active = null;
    if (cb) cb();
  }

  function beginRinseHold() {
    if (!active || active.step.type !== 'rinse') return;
    holding = true;
    dom.rinseHold.classList.add('is-holding');
    dom.showerTool.classList.add('is-flowing');
    window.SoundFX.bubble();
  }

  function stopRinseHold(overshot = false) {
    if (!active || active.step.type !== 'rinse' || !holding) return;
    holding = false;
    dom.rinseHold.classList.remove('is-holding');
    dom.showerTool.classList.remove('is-flowing', 'is-manual-pos');
    dom.showerTool.style.left = '';
    if (overshot) {
      window.SoundFX.warn();
      active.onMistake('Xả quá tay rồi! Thả đúng vùng xanh lá nhé.');
      setProgress(0);
      return;
    }
    if (progress >= zoneStart && progress <= zoneStart + zoneWidth) {
      dom.soapOverlay.hidden = true;
      finishStep();
    } else {
      window.SoundFX.warn();
      active.onMistake('Chưa vào vùng xanh lá! Thử xả lại nhé.');
      setProgress(0);
    }
  }

  function beginDryHold() {
    if (!active || active.step.type !== 'dry' || overheated) return;
    holding = true;
    dom.dryerHold.classList.add('is-holding');
    dom.petWrap.classList.add('is-drying');
  }

  function stopDryHold() {
    holding = false;
    if (dom.dryerHold) dom.dryerHold.classList.remove('is-holding');
    if (dom.petWrap) dom.petWrap.classList.remove('is-drying');
  }

  function handleTimingHit(clientX, clientY) {
    if (!active || active.step.type !== 'timing') return;
    const inZone = cursorPos >= zoneStart - 2 && cursorPos <= zoneStart + zoneWidth + 2;
    if (inZone) {
      hits++;
      window.SoundFX.snip();
      if (dom.stageScene && dom.petWrap) {
        const sr = dom.stageScene.getBoundingClientRect();
        const pr = dom.petWrap.getBoundingClientRect();
        const px = clientX ? (clientX - sr.left) : (pr.left - sr.left + pr.width / 2);
        const py = clientY ? (clientY - sr.top) : (pr.top - sr.top + pr.height / 2);
        spawnParticle(px, py, active.step.id === 'trim' ? '✂️' : '✨');
      }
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

  function applyGestureMove(dist, stagePt) {
    setProgress(progress + dist * 0.17);
    if (active.step.id === 'scrub' && progress > 12) {
      dom.soapOverlay.hidden = false;
    }
    bubbleCooldown -= dist;
    if (bubbleCooldown <= 0) {
      window.SoundFX.bubble();
      if (stagePt) {
        spawnParticle(stagePt.x, stagePt.y, active.step.id === 'scrub' ? '🫧' : '✨');
      }
      bubbleCooldown = 42;
    }
    if (progress >= 100) {
      finishStep();
    }
  }

  function init() {
    cacheDom();

    // 1. Direct Stage Interaction (kéo dụng cụ / chà bọt / xả nước / sấy / cắt trực tiếp trên bàn spa & thú cưng!)
    const stage = dom.stageScene;
    stage.addEventListener('pointerdown', e => {
      if (!active || !active.step || active.step.type === 'pick') return;
      const step = active.step;
      const pt = positionDragCursor(e.clientX, e.clientY);

      if (step.type === 'gesture') {
        stage.setPointerCapture(e.pointerId);
        stageDragging = true;
        lastPointer = { x: e.clientX, y: e.clientY };
        stage.classList.add('is-dragging-tool');
        dom.dragCursor.textContent = getToolEmoji(step);
        dom.dragCursor.hidden = false;
        dom.petWrap.classList.add('is-scrubbing');
        return;
      }

      if (step.type === 'rinse') {
        stage.setPointerCapture(e.pointerId);
        stageDragging = true;
        dom.dragCursor.textContent = '🚿';
        dom.dragCursor.hidden = false;
        beginRinseHold();
        return;
      }

      if (step.type === 'dry') {
        stage.setPointerCapture(e.pointerId);
        stageDragging = true;
        dom.dragCursor.textContent = '💨';
        dom.dragCursor.hidden = false;
        beginDryHold();
        return;
      }

      if (step.type === 'timing') {
        if (pt) {
          dom.dragCursor.textContent = getToolEmoji(step);
          dom.dragCursor.hidden = false;
          setTimeout(() => { if (!stageDragging && dom.dragCursor) dom.dragCursor.hidden = true; }, 220);
        }
        handleTimingHit(e.clientX, e.clientY);
      }
    });

    stage.addEventListener('pointermove', e => {
      if (!active || !stageDragging) return;
      const pt = positionDragCursor(e.clientX, e.clientY);
      if (active.step.type === 'rinse' && pt && dom.stageScene && dom.showerTool) {
        const sr = dom.stageScene.getBoundingClientRect();
        const clampedX = Math.max(sr.width * 0.28, Math.min(sr.width * 0.72, pt.x));
        dom.showerTool.classList.add('is-manual-pos');
        dom.showerTool.style.left = clampedX + 'px';
        return;
      }
      if (active.step.type === 'gesture' && lastPointer) {
        const dist = Math.hypot(e.clientX - lastPointer.x, e.clientY - lastPointer.y);
        lastPointer = { x: e.clientX, y: e.clientY };
        if (dist > 2 && isPointerNearPet(e.clientX, e.clientY)) {
          applyGestureMove(dist, pt);
        }
      }
    });

    const endStagePointer = () => {
      if (!stageDragging) return;
      stageDragging = false;
      lastPointer = null;
      stage.classList.remove('is-dragging-tool');
      if (dom.dragCursor) dom.dragCursor.hidden = true;
      if (dom.petWrap) dom.petWrap.classList.remove('is-scrubbing');
      if (active && active.step.type === 'rinse') stopRinseHold(false);
      if (active && active.step.type === 'dry') stopDryHold();
    };
    stage.addEventListener('pointerup', endStagePointer);
    stage.addEventListener('pointercancel', endStagePointer);

    // 2. Fallback Bottom Gesture Pad
    const pad = dom.gesturePad;
    pad.addEventListener('pointerdown', e => {
      if (!active || active.step.type !== 'gesture') return;
      pad.setPointerCapture(e.pointerId);
      lastPointer = { x: e.clientX, y: e.clientY };
      dom.petWrap.classList.add('is-scrubbing');
    });

    pad.addEventListener('pointermove', e => {
      if (!active || active.step.type !== 'gesture' || !lastPointer || stageDragging) return;
      const dist = Math.hypot(e.clientX - lastPointer.x, e.clientY - lastPointer.y);
      lastPointer = { x: e.clientX, y: e.clientY };
      if (dist > 2) {
        let pt = null;
        if (dom.stageScene && dom.petWrap) {
          const sr = dom.stageScene.getBoundingClientRect();
          const pr = dom.petWrap.getBoundingClientRect();
          pt = {
            x: (pr.left - sr.left) + pr.width * (0.25 + Math.random() * 0.5),
            y: (pr.top - sr.top) + pr.height * (0.25 + Math.random() * 0.5)
          };
        }
        applyGestureMove(dist, pt);
      }
    });

    const endPadGesture = () => {
      if (stageDragging) return;
      lastPointer = null;
      dom.petWrap.classList.remove('is-scrubbing');
    };
    pad.addEventListener('pointerup', endPadGesture);
    pad.addEventListener('pointercancel', endPadGesture);

    // 3. Fallback Hold Buttons (Rinse & Dry)
    dom.rinseHold.addEventListener('pointerdown', e => {
      e.preventDefault();
      beginRinseHold();
    });
    dom.dryerHold.addEventListener('pointerdown', e => {
      e.preventDefault();
      beginDryHold();
    });
    window.addEventListener('pointerup', () => {
      if (stageDragging) return;
      if (active && active.step.type === 'rinse' && holding) stopRinseHold(false);
      if (active && active.step.type === 'dry' && holding) stopDryHold();
    });

    // 4. Timing Hit Button + Spacebar
    dom.timingHitBtn.addEventListener('click', () => handleTimingHit());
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
    isHandlingStageAction() {
      return !!(active && active.step && active.step.type !== 'pick');
    },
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
