/* ==========================================================================
   PEACH PAW SPA — MAIN APPLICATION CONTROLLER
   ========================================================================== */

(() => {
  const D = window.GAME_DATA;
  const GS = window.GameState;
  const $ = id => document.getElementById(id);

  // Runtime shift state
  let screen = 'welcome'; // welcome | tutorial | prep | shift | summary
  let tutIndex = 0;
  let stockFilter = 'all';
  let upgradeTab = 'shampoo';
  let toolCat = 'shampoo';
  let lbTab = 'fame';
  let cart = {}; // { supplyId: qty }
  let replyingReviewId = null;

  // Active shift variables
  let shiftTimer = null;
  let paused = false;
  let shopMinutes = 8 * 60; // 08:00 to 19:00 (1140)
  let plannedCustomers = 5;
  let spawnedCount = 0;
  let nextSpawnAt = 8 * 60 + 15;
  let queue = [];
  let selectedQueueId = null;
  let currentOrder = null;
  let selectedTemp = 'warm';
  let staffTimerSec = 0;
  let choreBuffActive = false;
  let furRemaining = 0;
  let fiveStarCombo = 0;
  let feverSeconds = 0;
  let dayStats = null;

  /* ---------------- Utility ---------------- */
  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function formatClock(mins) {
    const h = Math.floor(mins / 60);
    const m = Math.floor(mins % 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  function applyTheme(themeId) {
    document.body.setAttribute('data-theme', themeId || 'peach-minimal');
  }

  function updateTopbar() {
    const s = GS.get();
    $('shop-name-display').textContent = s.shopName || 'Thương Pet Spa';
    $('footer-shop-name').textContent = s.shopName || 'Thương Pet Spa';
    $('day').textContent = s.day;
    $('money').textContent = GS.formatVND(s.money);
    $('rating').textContent = `🐾 ${s.fame}`;
    $('clock').textContent = formatClock(shopMinutes);
    $('pause-game').hidden = screen !== 'shift';
    const dot = $('quest-dot');
    if (dot) dot.hidden = !GS.hasClaimableQuest();
  }

  function switchScreen(next) {
    screen = next;
    $('welcome-panel').hidden = next !== 'welcome';
    $('tutorial-panel').hidden = next !== 'tutorial';
    $('prep-panel').hidden = next !== 'prep';
    $('workspace').hidden = next !== 'shift';
    $('summary').hidden = next !== 'summary';
    updateTopbar();
  }

  /* ---------------- Splash Screen ---------------- */
  function runSplash() {
    const splash = $('app-splash');
    const host = $('splash-pet-host');
    const fill = $('splash-progress-fill');
    const status = $('splash-status');
    const petIds = ['corgi', 'calico', 'poodle'];
    const msgs = [
      '🛁 Đang hâm ấm nước tắm...',
      '🧼 Đang pha sữa tắm hoa đào...',
      '💨 Đang chuẩn bị khăn bông mềm...',
      '✨ Sẵn sàng mở cửa tiệm!'
    ];
    let idx = 0;
    let pct = 20;
    host.innerHTML = window.PetSVG.render(petIds[0], { mood: 'happy' });

    const timer = setInterval(() => {
      pct = Math.min(100, pct + 22);
      fill.style.width = pct + '%';
      idx = Math.min(msgs.length - 1, idx + 1);
      status.textContent = msgs[idx];
      host.innerHTML = window.PetSVG.render(petIds[idx % petIds.length], { mood: 'happy' });
      if (pct >= 100) {
        clearInterval(timer);
        setTimeout(() => {
          splash.classList.add('is-leaving');
          setTimeout(() => splash.remove(), 460);
        }, 260);
      }
    }, 340);
  }

  /* ---------------- Welcome & Tutorial ---------------- */
  function renderWelcome() {
    const trio = $('welcome-pet-trio');
    trio.innerHTML = `
      <div class="wp-slot">${window.PetSVG.render('calico', { mood: 'happy' })}</div>
      <div class="wp-slot center">${window.PetSVG.render('corgi', { mood: 'happy', accessory: 'acc_ribbon' })}</div>
      <div class="wp-slot">${window.PetSVG.render('poodle', { mood: 'happy' })}</div>
    `;
    const hasSave = !!GS.get().shopName;
    if (hasSave) {
      $('welcome-eyebrow').textContent = 'CHÀO MỪNG TRỞ LẠI!';
      $('welcome-title').textContent = GS.get().shopName;
      $('welcome-description').textContent = `Ngày ${GS.get().day} · Vốn ${GS.formatVND(GS.get().money)} · Danh tiếng ${GS.get().fame}🐾`;
      $('welcome-input-area').hidden = true;
      $('welcome-resume-actions').hidden = false;
    } else {
      $('welcome-eyebrow').textContent = 'XIN CHÀO, CHỦ TIỆM MỚI!';
      $('welcome-title').textContent = 'Đặt tên cho tiệm spa của bạn';
      $('welcome-description').textContent = 'Tiệm sẽ mang tên bạn chọn và tự động lưu ngay trên trình duyệt. Bạn có thể đổi tên bất kỳ lúc nào.';
      $('welcome-input-area').hidden = false;
      $('welcome-resume-actions').hidden = true;
    }
    switchScreen('welcome');
  }

  function renderTutorial() {
    const slide = D.TUTORIAL_SLIDES[tutIndex];
    $('tut-step-eyebrow').textContent = `HƯỚNG DẪN · BƯỚC ${tutIndex + 1} / ${D.TUTORIAL_SLIDES.length}`;
    $('tutorial-dots').innerHTML = D.TUTORIAL_SLIDES.map((_, i) => `<i class="${i === tutIndex ? 'active' : ''}"></i>`).join('');
    $('tutorial-slide-host').innerHTML = `
      <div class="tut-slide">
        <div class="tut-slide-icon">${slide.icon}</div>
        <h2>${slide.title}</h2>
        <p>${slide.text}</p>
        <div class="tut-tips">
          ${slide.tips.map(t => `<div class="tut-tip-card">${t}</div>`).join('')}
        </div>
      </div>
    `;
    $('tutorial-prev').hidden = tutIndex === 0;
    $('tutorial-continue').innerHTML = tutIndex === D.TUTORIAL_SLIDES.length - 1
      ? 'Vào chuẩn bị tiệm <span>→</span>'
      : 'Tiếp theo <span>→</span>';
    switchScreen('tutorial');
  }

  /* ---------------- Prep Phase ---------------- */
  function openPrep() {
    shopMinutes = 8 * 60;
    cart = {};
    GS.get().unlockedSupplies.forEach(id => {
      cart[id] = 1;
    });
    switchScreen('prep');
    renderPrepAll();
  }

  function renderPrepAll() {
    const s = GS.get();
    const ev = GS.getTodayEvent();
    $('prep-money').textContent = GS.formatVND(s.money);
    $('fixed-cost-display').textContent = GS.formatVND(GS.getFixedCost());
    $('forecast-customers').textContent = `~${GS.getForecastCustomers()} khách`;
    $('bgm-toggle-prep').textContent = `🎵 Nhạc nền: ${window.SoundFX.isBgmOn() ? 'Bật' : 'Tắt'}`;
    $('bgm-track-prep').textContent = `🎶 ${window.SoundFX.getTrackName()}`;

    $('daily-event').innerHTML = `
      <span class="daily-event-icon">${ev.icon}</span>
      <div><strong>${ev.title}</strong><small>${ev.desc}</small></div>
    `;
    renderQuests();

    const menuItems = ['🛁 Tắm sấy'];
    if (s.day >= 2) menuItems.push('✂️ Cắt tỉa', '💅 Cắt móng');
    menuItems.push('🪻 Tinh dầu', '🎀 Phụ kiện');
    $('menu-today').innerHTML = menuItems.map(m => `<span class="menu-pill">${m}</span>`).join('');

    renderStockGrid();
    renderUpgrades();
    renderPricing();
    renderReviewsInto('prep-review-overview', 'prep-review-feed');
    renderAnalytics();
    renderStockWarning();
    updateTopbar();
  }

  function renderStockWarning() {
    const s = GS.get();
    const warns = [];
    if ((s.stock.towel || 0) < 3) warns.push('Khăn bông đang rất ít (< 3)');
    const anyShampoo = D.SUPPLIES.some(x => x.cat === 'shampoo' && s.unlockedSupplies.includes(x.id) && (s.stock[x.id] || 0) > 0);
    if (!anyShampoo) warns.push('Hết sạch sữa tắm trong kho!');
    const el = $('stock-warning');
    if (warns.length) {
      el.hidden = false;
      el.textContent = '⚠️ Lưu ý trước khi mở cửa: ' + warns.join(' · ');
    } else {
      el.hidden = true;
    }
  }

  function renderStockGrid() {
    const s = GS.get();
    const list = D.SUPPLIES.filter(item =>
      s.unlockedSupplies.includes(item.id) &&
      (stockFilter === 'all' || item.cat === stockFilter)
    );

    $('supply-grid').innerHTML = list.map(item => {
      const owned = s.stock[item.id] || 0;
      const inCart = cart[item.id] || 0;
      const isLow = owned <= 2;
      return `
        <div class="supply-item ${isLow ? 'low-stock' : ''}">
          <div class="supply-item-top">
            <div>
              <div class="supply-item-name">${item.icon} ${item.name}</div>
              <div class="supply-item-meta">${item.desc}</div>
            </div>
            <strong>${GS.formatVND(item.cost)}</strong>
          </div>
          <div class="supply-qty-controls">
            <span class="supply-item-meta">Tồn kho: <b>${owned}</b></span>
            <div class="qty-stepper">
              <button type="button" data-cart-id="${item.id}" data-delta="-1">−</button>
              <span>${inCart}</span>
              <button type="button" data-cart-id="${item.id}" data-delta="1">+</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    updateCartButton();
  }

  function updateCartButton() {
    let total = 0;
    let count = 0;
    Object.entries(cart).forEach(([id, qty]) => {
      const item = D.SUPPLIES.find(x => x.id === id);
      if (item && qty > 0) {
        total += item.cost * qty;
        count += qty;
      }
    });
    const btn = $('commit-restock');
    btn.disabled = count === 0 || total > GS.get().money;
    btn.textContent = count > 0
      ? `Nhập ${count} món · ${GS.formatVND(total)}`
      : 'Nhập hàng · 0đ';
  }

  function renderUpgrades() {
    const s = GS.get();
    const items = D.UPGRADES.filter(u => u.tab === upgradeTab);
    $('upgrade-list').innerHTML = items.map(u => {
      const owned = u.daily ? s.dailyCampaign : GS.hasUpgrade(u.id);
      const isActiveTheme = u.themeId && s.theme === u.themeId;
      let actionHtml = '';
      if (u.themeId && owned) {
        actionHtml = isActiveTheme
          ? `<button class="secondary-button" disabled>✓ Đang dùng</button>`
          : `<button class="primary-button" data-apply-theme="${u.themeId}">Áp dụng</button>`;
      } else if (owned) {
        actionHtml = `<button class="secondary-button" disabled>✓ Đã sở hữu</button>`;
      } else {
        const canAfford = s.money >= u.cost;
        actionHtml = `<button class="primary-button" data-buy-upgrade="${u.id}" ${canAfford ? '' : 'disabled'}>Mua ngay</button>`;
      }
      return `
        <div class="upgrade-card ${owned ? 'owned' : ''}">
          <div>
            <h3>${u.name}</h3>
            <p>${u.desc}</p>
          </div>
          <div class="upgrade-footer">
            <span class="upgrade-price">${u.cost === 0 ? 'Miễn phí' : GS.formatVND(u.cost)}</span>
            ${actionHtml}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderPricing() {
    const p = GS.get().prices;
    $('bath-price').textContent = GS.formatVND(p.bath);
    $('trim-price').textContent = GS.formatVND(p.trim);
    $('care-price').textContent = GS.formatVND(p.care);
    $('large-surcharge-price').textContent = GS.formatVND(p.largePetSurcharge);
  }

  function renderAnalytics() {
    const hist = GS.get().history;
    if (!hist.length) {
      $('analytics-report').innerHTML = '<p class="modal-subtitle">Chưa có dữ liệu doanh thu. Hãy mở cửa ngày đầu tiên để xem báo cáo chi tiết!</p>';
      return;
    }
    const totalRev = hist.reduce((a, b) => a + b.revenue, 0);
    const totalProfit = hist.reduce((a, b) => a + b.profit, 0);
    const totalServed = hist.reduce((a, b) => a + b.served, 0);
    $('analytics-report').innerHTML = `
      <div class="summary-stats">
        <div class="summary-stat-box"><small>Tổng lượt khách</small><strong>${totalServed} bé</strong></div>
        <div class="summary-stat-box"><small>Tổng doanh thu</small><strong>${GS.formatVND(totalRev)}</strong></div>
        <div class="summary-stat-box"><small>Lợi nhuận ròng</small><strong>${GS.formatVND(totalProfit)}</strong></div>
      </div>
      <div class="summary-ledger">
        ${hist.slice(-7).reverse().map(h => `
          <div class="ledger-row">
            <span>Ngày ${h.day} · ${h.served} bé · ${h.avgStars.toFixed(1)}★</span>
            <strong>${GS.formatVND(h.profit)}</strong>
          </div>
        `).join('')}
      </div>
    `;
  }

  /* ---------------- Active Shift ---------------- */
  function startShift() {
    const s = GS.get();
    paused = false;
    shopMinutes = 8 * 60;
    plannedCustomers = GS.getForecastCustomers();
    spawnedCount = 0;
    nextSpawnAt = 8 * 60 + 8;
    queue = [];
    selectedQueueId = null;
    currentOrder = null;
    selectedTemp = 'warm';
    staffTimerSec = 0;
    choreBuffActive = false;
    furRemaining = 0;
    fiveStarCombo = 0;
    feverSeconds = 0;
    $('fur-mess-layer').hidden = true;
    $('fur-mess-layer').innerHTML = '';
    $('fever-banner').hidden = true;
    $('combo-pill').hidden = true;
    $('stage-scene').classList.remove('is-fever');

    dayStats = {
      served: 0,
      refused: 0,
      revenue: 0,
      tips: 0,
      fixedCost: GS.getFixedCost(),
      starsSum: 0,
      fameDelta: 0
    };

    switchScreen('shift');
    renderStageDecor();
    renderStageWeather();
    const ev = GS.getTodayEvent();
    $('event-ribbon').hidden = false;
    $('event-ribbon').textContent = `${ev.icon} ${ev.title}`;
    $('closing-banner').hidden = true;
    $('finish-day').hidden = true;
    $('chore-button').hidden = false;

    // Spawn first customer right away so the player doesn't wait!
    spawnCustomer();
    renderShiftUI();

    clearInterval(shiftTimer);
    shiftTimer = setInterval(shiftTick, 1000);
  }

  function renderStageDecor() {
    const host = $('stage-decor');
    const decors = D.UPGRADES.filter(u => u.tab === 'decor' && GS.hasUpgrade(u.id));
    host.innerHTML = decors.map(d => `<span class="decor-item" style="${d.pos}">${d.decorIcon}</span>`).join('');
  }

  function renderStageWeather() {
    const host = $('stage-weather');
    if (!host) return;
    const evId = GS.get().todayEventId;
    if (feverSeconds > 0 || evId === 'bloom') {
      const petals = Array.from({ length: 10 }, (_, i) => {
        const left = 5 + i * 9;
        const dur = (3.6 + (i % 4) * 0.6).toFixed(1);
        const del = ((i % 5) * 0.65).toFixed(2);
        return `<span class="weather-petal" style="left:${left}%;--dur:${dur}s;--del:${del}s">🌸</span>`;
      }).join('');
      host.innerHTML = petals;
    } else if (evId === 'rainy') {
      const drops = Array.from({ length: 14 }, (_, i) => {
        const left = 4 + i * 7;
        const dur = (0.85 + (i % 3) * 0.22).toFixed(2);
        const del = ((i % 6) * 0.2).toFixed(2);
        return `<span class="weather-raindrop" style="left:${left}%;--dur:${dur}s;--del:${del}s"></span>`;
      }).join('');
      host.innerHTML = drops;
    } else if (evId === 'sunny') {
      host.innerHTML = '<div class="weather-sunbeam"></div>';
    } else {
      const stars = Array.from({ length: 7 }, (_, i) => {
        const left = 10 + i * 13;
        const dur = (4.2 + (i % 3) * 0.7).toFixed(1);
        const del = ((i % 4) * 0.8).toFixed(2);
        return `<span class="weather-petal" style="left:${left}%;--dur:${dur}s;--del:${del}s">✨</span>`;
      }).join('');
      host.innerHTML = stars;
    }
  }

  function renderQuests() {
    const quests = GS.get().dailyQuests || [];
    const buildRows = () => quests.map(q => {
      const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
      const ready = !q.claimed && q.progress >= q.target;
      const cls = q.claimed ? 'is-claimed' : ready ? 'is-ready' : '';
      const btnHtml = q.claimed
        ? '<span class="badge-pill">✓ Đã nhận</span>'
        : ready
          ? `<button type="button" class="primary-button" style="padding:6px 12px;font-size:12px" data-claim-quest="${q.id}">Nhận thưởng</button>`
          : `<span class="badge-pill">${q.progress}/${q.target}</span>`;
      return `
        <div class="quest-row ${cls}">
          <div class="quest-info">
            <strong>${q.title}</strong>
            <small>Thưởng: +${GS.formatVND(q.rewardMoney)} · +${q.rewardFame}🐾</small>
            <div class="quest-bar"><i style="width:${pct}%"></i></div>
          </div>
          ${btnHtml}
        </div>
      `;
    }).join('');

    const prepHost = $('prep-quests-card');
    if (prepHost) {
      prepHost.innerHTML = `
        <div class="prep-quests-head">
          <span class="eyebrow">🎯 NHIỆM VỤ HÔM NAY</span>
          <small style="color:var(--text-muted)">Hoàn thành để nhận thêm vốn &amp; danh tiếng</small>
        </div>
        <div class="quests-list">${buildRows()}</div>
      `;
    }
    const modalHost = $('quests-modal-list');
    if (modalHost) modalHost.innerHTML = buildRows();
    updateTopbar();
  }

  function trackQuest(type, amount = 1) {
    if (GS.recordQuest(type, amount)) {
      showToast('🎯 Bạn đã hoàn thành 1 Nhiệm vụ Ngày! Mở mục Nhiệm vụ để nhận thưởng nhé.');
    }
    updateTopbar();
  }

  function spawnCustomer() {
    if (spawnedCount >= plannedCustomers || queue.length >= 4) return;
    const order = GS.generateOrder();
    queue.push(order);
    spawnedCount++;
    window.SoundFX.click();
    if (!currentOrder && !selectedQueueId) {
      selectedQueueId = order.ticketId;
    }
    renderQueue();
    renderTicket();
  }

  function shiftTick() {
    if (paused || screen !== 'shift') return;

    // Advance shop clock: 1 real second = 3.5 game minutes
    if (shopMinutes < 19 * 60) {
      shopMinutes = Math.min(19 * 60, shopMinutes + 3.5);
      $('clock').textContent = formatClock(shopMinutes);
      const win = $('stage-window');
      if (shopMinutes >= 17 * 60) {
        win.classList.add('is-evening');
        $('window-celestial').textContent = '🌙';
      } else {
        win.classList.remove('is-evening');
        $('window-celestial').textContent = '☀';
      }
      if (shopMinutes >= nextSpawnAt && spawnedCount < plannedCustomers) {
        spawnCustomer();
        const interval = Math.max(40, Math.floor((10.5 * 60) / Math.max(1, plannedCustomers)));
        nextSpawnAt = shopMinutes + interval;
      }
      if (shopMinutes >= 19 * 60) {
        $('closing-banner').hidden = false;
      }
    }

    // Queue waiting patience
    for (let i = queue.length - 1; i >= 0; i--) {
      queue[i].waitLeft -= 1;
      if (queue[i].waitLeft <= 0) {
        const leftOrder = queue.splice(i, 1)[0];
        if (selectedQueueId === leftOrder.ticketId) selectedQueueId = queue[0]?.ticketId || null;
        penalizeCustomerLeave(leftOrder, 'Đợi ở sảnh quá lâu nên khách đành đưa bé về.');
      }
    }

    // Active customer patience
    if (currentOrder) {
      currentOrder.patience -= 1;
      updatePatienceUI();
      if (currentOrder.patience <= 0) {
        const timedOut = currentOrder;
        currentOrder = null;
        window.MiniGames.stop();
        penalizeCustomerLeave(timedOut, 'Hết thời gian phục vụ trên bàn spa.');
        showTimeoutModal(timedOut);
      }
    }

    // Fever Mode countdown
    if (feverSeconds > 0) {
      feverSeconds--;
      $('fever-timer').textContent = `${feverSeconds}s`;
      if (feverSeconds === 0) {
        $('fever-banner').hidden = true;
        $('stage-scene').classList.remove('is-fever');
        renderStageWeather();
        showToast('🌸 Giờ Vàng Hoa Đào đã kết thúc!');
      }
    }

    // Staff parallel helper
    const staffLv = GS.getStaffLevel();
    if (staffLv > 0 && queue.length > 0) {
      const interval = staffLv === 2 ? 26 : 38;
      staffTimerSec++;
      $('staff-parallel-status').hidden = false;
      $('staff-parallel-status').textContent = `🧑‍🔧 Nhân viên Lv.${staffLv} đang phụ chăm khách (${Math.min(100, Math.round((staffTimerSec / interval) * 100))}%)`;
      if (staffTimerSec >= interval) {
        staffTimerSec = 0;
        const autoOrder = queue.shift();
        if (selectedQueueId === autoOrder.ticketId) selectedQueueId = queue[0]?.ticketId || null;
        completeOrderData(autoOrder, staffLv === 2 ? 5 : 4, true);
        showToast(`🧑‍🔧 Nhân viên đã chăm xong bé ${autoOrder.nickname}!`);
      }
    } else {
      $('staff-parallel-status').hidden = true;
    }

    renderQueue();
    checkCanFinishDay();
  }

  function checkCanFinishDay() {
    const done = (shopMinutes >= 19 * 60 || spawnedCount >= plannedCustomers) && queue.length === 0 && !currentOrder;
    $('finish-day').hidden = !done;
    if (done) {
      $('stage-status').textContent = 'Hết khách hôm nay';
      $('stage-caption').textContent = 'Bạn đã phục vụ xong! Bấm "Tổng kết ngày" ở góc phải nhé.';
    }
  }

  function penalizeCustomerLeave(order, reason) {
    const s = GS.get();
    s.fame = Math.max(0, s.fame - 15);
    dayStats.fameDelta -= 15;
    dayStats.refused++;
    addReview(order, 2, reason);
    window.SoundFX.warn();
    GS.save();
    updateTopbar();
    renderTicket();
  }

  function showTimeoutModal(order) {
    $('timeout-modal-title').textContent = `Bé ${order.nickname} đã rời tiệm`;
    $('timeout-modal-pet').innerHTML = window.PetSVG.render(order.pet.id, { mood: 'impatient' });
    $('timeout-modal-penalty').textContent = '2★ · −15🐾 danh tiếng';
    $('timeout-modal').hidden = false;
    paused = true;
  }

  function renderShiftUI() {
    renderQueue();
    renderTicket();
    renderStagePet();
    renderSupplyPalette();
    renderInventoryQuick();
    updateTempButtons();
  }

  function renderQueue() {
    $('queue-count').textContent = `${queue.length} đang chờ`;
    if (!queue.length) {
      $('queue-list').innerHTML = '<div class="modal-hint" style="text-align:center;padding:12px 0">Sảnh chờ đang trống...</div>';
      return;
    }
    $('queue-list').innerHTML = queue.map(o => {
      const pct = Math.max(0, Math.round((o.waitLeft / 70) * 100));
      const isSel = !currentOrder && selectedQueueId === o.ticketId;
      return `
        <button type="button" class="queue-item ${isSel ? 'selected' : ''}" data-select-queue="${o.ticketId}">
          <div class="queue-pet-mini">${window.PetSVG.render(o.pet.id, { mood: 'normal' })}</div>
          <div class="queue-meta">
            <strong>${o.nickname} ${o.isVip ? '👑' : ''}${o.isRegular ? '💛' : ''}</strong>
            <small>${o.pet.name} · ${GS.formatVND(o.basePrice)}</small>
            <div class="queue-wait-bar"><i style="width:${pct}%"></i></div>
          </div>
        </button>
      `;
    }).join('');
  }

  function renderTicket() {
    const order = currentOrder || queue.find(q => q.ticketId === selectedQueueId) || queue[0] || null;
    if (!order) {
      $('ticket-id').textContent = '#---';
      $('ticket-badges').hidden = true;
      $('pet-name').textContent = 'Đang chờ khách...';
      $('owner-name').textContent = 'Sảnh đang yên ắng';
      $('customer-quote').textContent = 'Khi có khách mới đến, bạn hãy bấm chọn ở sảnh chờ nhé.';
      $('order-keywords').innerHTML = '';
      $('ticket-controls').hidden = true;
      $('order-steps').innerHTML = '';
      $('service-price').textContent = '0đ';
      $('pet-countdown').textContent = '—';
      $('inline-refuse').hidden = true;
      return;
    }

    $('ticket-id').textContent = order.ticketId;
    const badges = [];
    if (order.isVip) badges.push('<span class="badge-pill vip">👑 Khách VIP</span>');
    if (order.isRegular) badges.push('<span class="badge-pill regular">💛 Khách quen</span>');
    if (order.pet.size === 'L') badges.push('<span class="badge-pill large">Bé lớn (L)</span>');
    const rMeta = D.RARITY_META[order.pet.rarity];
    badges.push(`<span class="rarity-tag ${rMeta.className}">${rMeta.label}</span>`);
    $('ticket-badges').hidden = false;
    $('ticket-badges').innerHTML = badges.join('');

    $('pet-name').textContent = `${order.nickname} (${order.pet.name})`;
    $('owner-name').textContent = `Chủ nuôi: ${order.ownerName}`;
    $('customer-quote').textContent = order.quote;

    const tags = [
      order.temp === 'warm' ? '☀️ Nước ấm' : '❄️ Nước mát',
      `${order.shampoo.icon} ${order.shampoo.name}`
    ];
    if (order.scent) tags.push(`${order.scent.icon} ${order.scent.name}`);
    if (order.accessory) tags.push(`${order.accessory.icon} ${order.accessory.name}`);
    $('order-keywords').innerHTML = tags.map(t => `<span class="keyword-tag">${t}</span>`).join('');

    $('ticket-controls').hidden = !!currentOrder;
    $('inline-refuse').hidden = !currentOrder;

    $('order-steps').innerHTML = order.steps.map((st, idx) => {
      let cls = '';
      if (currentOrder) {
        if (idx < order.stepIndex) cls = 'step-done';
        else if (idx === order.stepIndex) cls = 'step-active';
      }
      return `<li class="${cls}">${st.label}</li>`;
    }).join('');

    $('service-price').textContent = GS.formatVND(order.basePrice);
    updatePatienceUI();
  }

  function updatePatienceUI() {
    const badge = $('pet-timer-badge');
    if (!currentOrder) {
      $('pet-countdown').textContent = '—';
      badge.hidden = true;
      return;
    }
    const sec = Math.max(0, Math.ceil(currentOrder.patience));
    $('pet-countdown').textContent = `${sec} giây`;
    badge.hidden = false;
    $('pet-timer-stage').textContent = `${sec}s`;
    badge.classList.toggle('is-urgent', sec <= 18);
  }

  function renderStagePet() {
    const art = $('pet-art');
    const soap = $('soap-overlay');
    const sparkles = $('pet-sparkles');
    if (!currentOrder) {
      art.innerHTML = '';
      soap.hidden = true;
      sparkles.textContent = '';
      $('emotion').textContent = furRemaining > 0 ? '🧹' : '✿';
      $('stage-status').textContent = furRemaining > 0 ? `Còn ${furRemaining} cụm lông` : 'Bàn trống';
      $('stage-caption').textContent = furRemaining > 0
        ? '🧹 Chạm hoặc kéo quét sạch các cụm lông rụng trên bàn spa nhé!'
        : 'Chọn bé ở sảnh chờ và bấm "Đưa bé lên bàn"!';
      $('redo-step').hidden = true;
      $('chore-button').hidden = furRemaining === 0 && choreBuffActive;
      $('chore-button').textContent = furRemaining > 0 ? `🧹 Quét sạch lông (${furRemaining})` : '🧹 Lau bàn (+Buff)';
      updateTableTools(null);
      return;
    }

    $('chore-button').hidden = true;
    const step = currentOrder.steps[currentOrder.stepIndex] || null;
    const mood = currentOrder.patience <= 18 ? 'impatient'
      : !step ? 'sparkle'
      : step.id === 'rinse' ? 'wet'
      : 'happy';

    // Show cute dirt smudges until the rinse step is completed!
    const rinseIdx = currentOrder.steps.findIndex(st => st.id === 'rinse');
    const isStillDirty = rinseIdx !== -1 && currentOrder.stepIndex <= rinseIdx;

    art.innerHTML = window.PetSVG.render(currentOrder.pet.id, {
      mood,
      dirty: isStillDirty,
      accessory: currentOrder.wornAccessory
    });

    sparkles.textContent = !step ? '✨ ✨' : '';
    $('emotion').textContent = !step ? '💖' : mood === 'impatient' ? '💢' : '♡';
    $('stage-status').textContent = step ? `Bước ${currentOrder.stepIndex + 1}/${currentOrder.steps.length}` : 'Hoàn thành!';
    const captionMap = {
      detangle: '🪮 Kéo lược chải trực tiếp trên người bé!',
      scrub: '🧼 Kéo xà phòng chà bọt trực tiếp trên người bé!',
      rinse: '🚿 Nhấn giữ lên bé hoặc Vòi sen, thả đúng vùng xanh lá!',
      dry: '💨 Nhấn giữ lên bé hoặc Máy sấy (nhả khi gần vạch đỏ)!',
      trim: '✂️ Chạm lên bé / bấm Space khi kim vào vùng xanh lá!',
      care: '💅 Chạm lên bé / bấm Space khi kim vào vùng xanh lá!'
    };
    $('stage-caption').textContent = step ? (captionMap[step.id] || step.label) : `Bé ${currentOrder.nickname} đã sẵn sàng tỏa sáng!`;
    $('redo-step').hidden = !step || step.type === 'pick';
    updateTableTools(step);
  }

  function updateTableTools(step) {
    $('brush-tool').hidden = !(step && step.id === 'detangle');
    $('soap-tool').hidden = !(step && step.id === 'scrub');
    $('dryer-tool').hidden = !(step && step.id === 'dry');
    $('scissors-tool').hidden = !(step && (step.id === 'trim' || step.id === 'care'));
  }

  function spawnFurMess(furColor) {
    const layer = $('fur-mess-layer');
    const positions = [
      { left: '14%', bottom: '8px', rot: -12 },
      { left: '34%', bottom: '16px', rot: 8 },
      { left: '54%', bottom: '10px', rot: -6 },
      { left: '72%', bottom: '15px', rot: 14 }
    ];
    furRemaining = positions.length;
    const fill = furColor || '#e8a86b';
    layer.innerHTML = positions.map((p, i) => `
      <button type="button" class="fur-clump" data-fur-idx="${i}" style="left:${p.left};bottom:${p.bottom};transform:rotate(${p.rot}deg)" aria-label="Quét cụm lông ${i + 1}">
        <svg viewBox="0 0 60 38" width="44" height="30" aria-hidden="true">
          <path d="M12 28 C4 26, 4 14, 14 14 C16 6, 28 4, 34 10 C44 6, 54 14, 50 22 C54 28, 44 34, 34 31 C26 35, 16 33, 12 28 Z" fill="${fill}" stroke="#5a3e3a" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M18 18 Q24 14 28 19 M34 17 Q40 14 43 19" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
        </svg>
      </button>
    `).join('');
    layer.hidden = false;
  }

  function sweepFurClump(el) {
    if (!el || el.classList.contains('is-swept')) return;
    el.classList.add('is-swept');
    furRemaining = Math.max(0, furRemaining - 1);
    window.SoundFX.bubble();

    // Spawn sparkle particle where clump was swept
    const scene = $('stage-scene');
    const particles = $('stage-particles');
    if (scene && particles) {
      const sr = scene.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      const sp = document.createElement('span');
      sp.className = 'stage-particle';
      sp.textContent = '✨';
      sp.style.left = (er.left - sr.left + er.width / 2) + 'px';
      sp.style.top = (er.top - sr.top + er.height / 2) + 'px';
      particles.appendChild(sp);
      setTimeout(() => sp.remove(), 750);
    }

    if (furRemaining === 0) {
      setTimeout(() => {
        $('fur-mess-layer').hidden = true;
        $('fur-mess-layer').innerHTML = '';
      }, 240);
      choreBuffActive = true;
      GS.get().fame += 4;
      dayStats.fameDelta += 4;
      trackQuest('cleanFur', 1);
      GS.save();
      updateTopbar();
      window.SoundFX.success();
      showToast('🧹 Bàn spa sạch bóng lông! (+4🐾 danh tiếng · +12s kiên nhẫn bé tiếp theo)');
    }
    renderStagePet();
  }

  function spawnPetTapParticles(clientX, clientY) {
    const scene = $('stage-scene');
    const particles = $('stage-particles');
    const petWrap = $('pet-wrap');
    if (!scene || !particles || !petWrap) return;
    const sr = scene.getBoundingClientRect();
    const pr = petWrap.getBoundingClientRect();
    const baseX = clientX ? (clientX - sr.left) : (pr.left - sr.left + pr.width / 2);
    const baseY = clientY ? (clientY - sr.top) : (pr.top - sr.top + pr.height * 0.35);
    const icons = ['💖', '✨', '🐾', '♡'];
    for (let i = 0; i < 3; i++) {
      const sp = document.createElement('span');
      sp.className = 'stage-particle';
      sp.textContent = icons[Math.floor(Math.random() * icons.length)];
      sp.style.left = (baseX + (Math.random() * 54 - 27)) + 'px';
      sp.style.top = (baseY + (Math.random() * 30 - 20)) + 'px';
      particles.appendChild(sp);
      setTimeout(() => sp.remove(), 750);
    }
  }

  function acceptSelectedCustomer() {
    if (currentOrder || !queue.length) return;
    if (furRemaining > 0) {
      showToast('🧹 Quét sạch lông rụng trên bàn spa trước khi đón bé mới nhé!');
      window.SoundFX.warn();
      return;
    }
    const s = GS.get();
    if ((s.stock.towel || 0) <= 0) {
      showToast('⚠️ Hết khăn bông rồi! Bấm "+ Nhập gấp" bên phải để mua thêm nhé.');
      window.SoundFX.warn();
      return;
    }
    const idx = Math.max(0, queue.findIndex(q => q.ticketId === selectedQueueId));
    const order = queue.splice(idx, 1)[0];
    s.stock.towel -= 1;
    if (choreBuffActive) {
      order.patience += 12;
      choreBuffActive = false;
      showToast('✨ Buff bàn sạch sẽ: +12 giây kiên nhẫn cho bé!');
    }
    currentOrder = order;
    selectedQueueId = queue[0]?.ticketId || null;
    GS.save();
    window.SoundFX.click();
    renderShiftUI();
    beginCurrentStep();
  }

  function beginCurrentStep() {
    if (!currentOrder) return;
    const step = currentOrder.steps[currentOrder.stepIndex] || null;
    $('station-state').textContent = step ? step.label : 'Hoàn tất dịch vụ!';

    // Auto-switch right supply tab if picking
    if (step && step.type === 'pick') {
      toolCat = step.cat;
      document.querySelectorAll('.tool-cat-tab').forEach(b => b.classList.toggle('active', b.dataset.toolCat === toolCat));
    }

    renderTicket();
    renderStagePet();
    renderSupplyPalette();

    window.MiniGames.start(step, {
      onComplete() {
        // Check water temperature on rinse step
        if (step && step.id === 'rinse' && selectedTemp !== step.temp) {
          currentOrder.mistakes++;
          showToast(`⚠️ Bé thích ${step.temp === 'warm' ? 'Nước ấm' : 'Nước mát'} hơn! (-1 điểm tỉ mỉ)`);
        } else {
          window.SoundFX.success();
        }
        currentOrder.stepIndex++;
        beginCurrentStep();
      },
      onMistake(msg) {
        if (currentOrder) currentOrder.mistakes++;
        showToast('⚠️ ' + msg);
      }
    });
  }

  function renderSupplyPalette() {
    const s = GS.get();
    const activeStep = currentOrder ? currentOrder.steps[currentOrder.stepIndex] : null;
    const items = D.SUPPLIES.filter(x => x.cat === toolCat && s.unlockedSupplies.includes(x.id));
    $('extra-grid').innerHTML = items.map(item => {
      const qty = s.stock[item.id] || 0;
      const isNeeded = activeStep && activeStep.type === 'pick' && activeStep.targetId === item.id;
      return `
        <button type="button" class="supply-btn ${isNeeded ? 'is-needed' : ''}" data-use-supply="${item.id}" ${qty <= 0 ? 'disabled' : ''}>
          <span class="s-icon">${item.icon}</span>
          <strong>${item.name}</strong>
          <small>Còn: ${qty}</small>
        </button>
      `;
    }).join('');
  }

  function renderInventoryQuick() {
    const s = GS.get();
    const list = D.SUPPLIES.filter(x => s.unlockedSupplies.includes(x.id));
    $('inventory-list').innerHTML = list.map(item => {
      const qty = s.stock[item.id] || 0;
      return `
        <div class="inv-row ${qty <= 1 ? 'is-low' : ''}">
          <span>${item.icon} ${item.name}</span>
          <strong>${qty}</strong>
        </div>
      `;
    }).join('');
  }

  function handleUseSupply(supplyId) {
    if (!currentOrder) {
      showToast('Hãy đưa bé lên bàn spa trước nhé!');
      return;
    }
    const step = currentOrder.steps[currentOrder.stepIndex];
    if (!step || step.type !== 'pick') {
      showToast('Bước hiện tại không cần chọn vật tư này.');
      return;
    }
    const s = GS.get();
    if ((s.stock[supplyId] || 0) <= 0) {
      showToast('Món này đã hết hàng! Bấm "+ Nhập gấp" nhé.');
      return;
    }
    s.stock[supplyId] -= 1;
    if (supplyId !== step.targetId) {
      currentOrder.mistakes++;
      window.SoundFX.warn();
      showToast('⚠️ Chọn nhầm loại khách yêu cầu! Bé hơi thắc mắc một chút.');
    } else {
      window.SoundFX.success();
    }
    if (step.cat === 'accessory') {
      currentOrder.wornAccessory = supplyId;
      trackQuest('useExtra', 1);
    } else if (step.cat === 'scent') {
      trackQuest('useExtra', 1);
    }
    currentOrder.stepIndex++;
    GS.save();
    renderInventoryQuick();
    beginCurrentStep();
  }

  function updateTempButtons() {
    $('warm-water').classList.toggle('active', selectedTemp === 'warm');
    $('cool-water').classList.toggle('active', selectedTemp === 'cool');
  }

  function completeCurrentOrder() {
    if (!currentOrder) return;
    const order = currentOrder;
    let stars = 5;
    if (order.mistakes >= 3) stars = 3;
    else if (order.mistakes >= 1) stars = 4;
    if (order.patience <= 12) stars = Math.max(3, stars - 1);

    currentOrder = null;
    window.MiniGames.stop();
    completeOrderData(order, stars, false);
    spawnFurMess(order.pet.fur);
    renderShiftUI();
    checkCanFinishDay();
  }

  function completeOrderData(order, stars, byStaff) {
    const s = GS.get();
    const ev = GS.getTodayEvent();
    const rMeta = D.RARITY_META[order.pet.rarity];

    let tip = 0;
    if (stars === 5) {
      tip = Math.round(order.basePrice * 0.22 * ev.tipMod * rMeta.tipBonus);
      if (GS.hasUpgrade('dec_plant')) tip = Math.round(tip * 1.1);
      if (order.isRegular) tip += 15000;
      if (feverSeconds > 0) tip = Math.round(tip * 1.5);
    } else if (stars === 4) {
      tip = Math.round(order.basePrice * 0.08);
    }

    // Combo 5★ & Fever Mode trigger (only for player-served orders)
    if (!byStaff) {
      if (stars === 5) {
        fiveStarCombo++;
        $('combo-pill').hidden = false;
        $('combo-count').textContent = Math.min(3, fiveStarCombo);
        if (fiveStarCombo >= 3) {
          fiveStarCombo = 0;
          feverSeconds = 45;
          $('combo-pill').hidden = true;
          $('fever-banner').hidden = false;
          $('fever-timer').textContent = '45s';
          $('stage-scene').classList.add('is-fever');
          renderStageWeather();
          window.SoundFX.fever();
          showToast('🌸 COMBO 3x 5★! Kích hoạt GIỜ VÀNG HOA ĐÀO (x1.5 tiền tip trong 45s)!');
        }
      } else {
        fiveStarCombo = 0;
        $('combo-pill').hidden = true;
      }
    }

    trackQuest('serve', 1);
    if (stars === 5) trackQuest('fiveStar', 1);

    const earned = order.basePrice + tip;
    s.money += earned;

    let fameGain = stars === 5 ? 16 : stars === 4 ? 7 : -6;
    if (order.isVip && stars >= 4) fameGain += 12;
    if (ev.id === 'bloom' && fameGain > 0) fameGain = Math.round(fameGain * 1.2);
    fameGain = Math.round(fameGain * rMeta.fameBonus);
    s.fame = Math.max(0, s.fame + fameGain);

    // Petdex update
    if (!s.petdex[order.pet.id]) {
      s.petdex[order.pet.id] = { seen: 0, fiveStars: 0, regular: false };
    }
    const dex = s.petdex[order.pet.id];
    dex.seen += 1;
    if (stars === 5) {
      dex.fiveStars += 1;
      if (dex.fiveStars >= 3 && !dex.regular) {
        dex.regular = true;
        showToast(`💛 ${order.pet.name} đã trở thành Khách Quen của tiệm!`);
      }
    }

    dayStats.served += 1;
    dayStats.revenue += earned;
    dayStats.tips += tip;
    dayStats.starsSum += stars;
    dayStats.fameDelta += fameGain;

    const reviewTexts = {
      5: [
        `Bé ${order.nickname} thơm phức và vui vẻ lắm, 10 điểm dịu dàng!`,
        `Tiệm chăm cực kỳ cẩn thận, lông bé mượt như mây luôn!`,
        `Nhất định sẽ giới thiệu bạn bè ghé ${s.shopName}!`
      ],
      4: [
        `Bé sạch sẽ dễ thương, chỉ hơi chờ một chút thôi.`,
        `Dịch vụ ổn áp, lần sau sẽ ghé tiếp nhé!`
      ],
      3: [
        `Tiệm làm hơi vội một chút, mong lần sau chu đáo hơn.`
      ]
    };
    const pool = reviewTexts[stars] || reviewTexts[3];
    addReview(order, stars, pool[Math.floor(Math.random() * pool.length)]);

    if (!byStaff) {
      window.SoundFX.cash();
      showToast(`✨ +${GS.formatVND(earned)} (${stars}★ · ${fameGain >= 0 ? '+' : ''}${fameGain}🐾)`);
    }
    GS.save();
    updateTopbar();
  }

  function addReview(order, stars, text) {
    const s = GS.get();
    s.reviews.unshift({
      id: 'rev_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      day: s.day,
      petName: `${order.nickname} (${order.pet.name})`,
      ownerName: order.ownerName,
      stars,
      text,
      reply: '',
      replied: false
    });
    if (s.reviews.length > 40) s.reviews.length = 40;
  }

  /* ---------------- Day Summary ---------------- */
  function finishDay() {
    clearInterval(shiftTimer);
    window.MiniGames.stop();
    const s = GS.get();
    const profit = dayStats.revenue - dayStats.fixedCost;
    s.money -= dayStats.fixedCost;
    const avgStars = dayStats.served > 0 ? dayStats.starsSum / dayStats.served : 0;

    s.history.push({
      day: s.day,
      served: dayStats.served,
      revenue: dayStats.revenue,
      expenses: dayStats.fixedCost,
      profit,
      avgStars
    });

    $('summary-eyebrow').textContent = `TỔNG KẾT NGÀY ${s.day}`;
    $('summary-title').textContent = profit >= 0 ? 'Một ngày thật thành công!' : 'Hôm nay hơi vất vả một chút!';
    $('summary-subtitle').textContent = `Bạn đã chăm sóc ${dayStats.served} bé thú cưng với điểm trung bình ${avgStars.toFixed(1)}★.`;

    $('summary-stats').innerHTML = `
      <div class="summary-stat-box"><small>Khách phục vụ</small><strong>${dayStats.served} bé</strong></div>
      <div class="summary-stat-box"><small>Đánh giá TB</small><strong>${avgStars.toFixed(1)} ★</strong></div>
      <div class="summary-stat-box"><small>Danh tiếng</small><strong>${dayStats.fameDelta >= 0 ? '+' : ''}${dayStats.fameDelta} 🐾</strong></div>
    `;

    $('summary-ledger').innerHTML = `
      <div class="ledger-row"><span>Doanh thu dịch vụ &amp; tip</span><strong>+${GS.formatVND(dayStats.revenue)}</strong></div>
      <div class="ledger-row"><span>Chi phí cố định (mặt bằng, điện nước, NV)</span><strong>−${GS.formatVND(dayStats.fixedCost)}</strong></div>
      <div class="ledger-row total"><span>Lợi nhuận ngày ${s.day}</span><strong>${GS.formatVND(profit)}</strong></div>
    `;

    const nextEv = GS.getTomorrowEvent();
    $('summary-event-forecast').hidden = false;
    $('summary-event-forecast').innerHTML = `🔮 <strong>Dự báo ngày mai:</strong> ${nextEv.icon} ${nextEv.title} — ${nextEv.desc}`;

    const bankrupt = s.money < -200000;
    $('next-day').hidden = bankrupt;
    $('restart-game').hidden = !bankrupt;

    GS.save();
    switchScreen('summary');
  }

  function advanceToNextDay() {
    const s = GS.get();
    s.day += 1;
    s.dailyCampaign = false;
    s.replyFameToday = 0;
    s.todayEventId = s.tomorrowEventId;
    s.tomorrowEventId = GS.pickRandomEventId(s.todayEventId);
    s.dailyQuests = GS.generateDailyQuests(s.day);
    GS.save();
    openPrep();
  }

  /* ---------------- Modals ---------------- */
  function renderReviewsInto(overviewId, feedId) {
    const reviews = GS.get().reviews;
    const avg = reviews.length ? (reviews.reduce((a, r) => a + r.stars, 0) / reviews.length).toFixed(1) : '5.0';
    $(overviewId).innerHTML = `
      <span>⭐ Trung bình: <strong>${avg}★</strong></span>
      <span>📝 Tổng cộng: <strong>${reviews.length} đánh giá</strong></span>
    `;
    if (!reviews.length) {
      $(feedId).innerHTML = '<p class="modal-subtitle">Chưa có đánh giá nào từ khách hàng.</p>';
      return;
    }
    $(feedId).innerHTML = reviews.map(r => `
      <div class="review-card">
        <div class="review-head">
          <strong>${r.ownerName} · ${r.petName} (Ngày ${r.day})</strong>
          <span class="review-stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</span>
        </div>
        <div>${r.text}</div>
        ${r.replied
          ? `<div class="review-reply-box"><strong>Phản hồi của tiệm:</strong> ${r.reply}</div>`
          : `<div style="margin-top:8px"><button class="chip-button" data-reply-id="${r.id}">💬 Trả lời khách</button></div>`}
      </div>
    `).join('');
  }

  function renderPetdex() {
    const dex = GS.get().petdex;
    const seenCount = Object.keys(dex).length;
    $('petdex-modal-body').innerHTML = `
      <p class="modal-subtitle">Đã gặp <strong>${seenCount} / ${D.PETS.length}</strong> giống thú cưng.</p>
      <div class="petdex-grid">
        ${D.PETS.map(p => {
          const rec = dex[p.id];
          const rMeta = D.RARITY_META[p.rarity];
          return `
            <div class="petdex-card ${rec ? '' : 'locked'}">
              <div class="petdex-art">${window.PetSVG.render(p.id, { mood: rec ? 'happy' : 'normal' })}</div>
              <span class="rarity-tag ${rMeta.className}">${rMeta.label}</span>
              <div><strong>${rec ? p.name : '???'}</strong></div>
              <small style="color:var(--text-muted)">${rec ? `Đã gặp: ${rec.seen} · 5★: ${rec.fiveStars}${rec.regular ? ' 💛' : ''}` : `Mở từ Ngày ${p.unlockDay}`}</small>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderFameModal() {
    const fame = GS.get().fame;
    $('fame-modal-body').innerHTML = D.FAME_TIERS.map(t => `
      <div class="fame-tier-row ${fame >= t.fame ? 'is-reached' : ''}">
        <div>
          <strong>${t.title}</strong>
          <div style="font-size:12px;color:var(--text-muted)">${t.perk}</div>
        </div>
        <strong>${fame >= t.fame ? '✓ ' : ''}${t.fame}🐾</strong>
      </div>
    `).join('');
  }

  async function renderLeaderboard() {
    const s = GS.get();
    const noteEl = $('lb-mode-note');
    $('lb-list').innerHTML = '<p class="modal-subtitle" style="text-align:center;padding:12px 0">⏳ Đang tải Bảng Xếp Hạng...</p>';

    let entries = D.NPC_SHOPS.map(n => ({ ...n, isSelf: false, isOnline: false }));
    let onlinePlayers = null;
    if (window.CloudSync && window.CloudSync.isConfigured()) {
      onlinePlayers = await window.CloudSync.fetchLeaderboard(lbTab);
    }

    const myUser = window.CloudSync ? window.CloudSync.getUser() : null;
    let selfIncluded = false;

    if (onlinePlayers && onlinePlayers.length > 0) {
      if (noteEl) noteEl.textContent = `🌐 Bảng Xếp Hạng Online trực tuyến (${onlinePlayers.length} chủ tiệm thật + các tiệm NPC)`;
      onlinePlayers.forEach(p => {
        const isSelf = Boolean(myUser && p.user_id === myUser.id);
        if (isSelf) selfIncluded = true;
        entries.push({
          name: isSelf ? (s.shopName || p.shop_name) : p.shop_name,
          avatar: isSelf ? (s.avatar || p.avatar || '🐾') : (p.avatar || '🐾'),
          fame: isSelf ? Math.max(s.fame, p.fame) : p.fame,
          money: isSelf ? Math.max(s.money, p.money) : p.money,
          day: isSelf ? Math.max(s.day, p.day) : p.day,
          isSelf,
          isOnline: true
        });
      });
    } else {
      if (noteEl) noteEl.textContent = '🏆 Đang hiển thị BXH cùng các tiệm đối thủ NPC (chạy hàm get_leaderboard trong supabase-setup.sql để bật BXH Online thật).';
    }

    if (!selfIncluded) {
      entries.push({
        name: s.shopName || 'Tiệm của bạn',
        avatar: s.avatar || '🐾',
        fame: s.fame,
        money: s.money,
        day: s.day,
        isSelf: true,
        isOnline: Boolean(myUser)
      });
    }

    entries.sort((a, b) => b[lbTab] - a[lbTab]);
    const selfRank = entries.findIndex(e => e.isSelf) + 1;
    $('lb-self-banner').textContent = `🏅 Hạng hiện tại của ${s.shopName || 'bạn'}: #${selfRank} / ${entries.length}`;

    $('lb-list').innerHTML = entries.map((e, i) => {
      const val = lbTab === 'money' ? GS.formatVND(e.money)
        : lbTab === 'day' ? `Ngày ${e.day}`
        : `${e.fame}🐾`;
      const tag = e.isSelf ? ' (Bạn)' : e.isOnline ? ' 🌐' : ' · NPC';
      return `
        <div class="lb-row ${e.isSelf ? 'is-self' : ''}">
          <span class="lb-rank">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#' + (i + 1)}</span>
          <span class="lb-avatar">${e.avatar}</span>
          <div class="lb-name">
            <strong>${e.name}${tag}</strong>
            <small>Ngày ${e.day} · ${e.fame}🐾</small>
          </div>
          <span class="lb-score">${val}</span>
        </div>
      `;
    }).join('');
  }

  function renderAvatarPicker() {
    const cur = GS.get().avatar;
    $('avatar-picker-grid').innerHTML = D.AVATARS.map(av => `
      <button type="button" class="avatar-opt ${av === cur ? 'active' : ''}" data-pick-avatar="${av}">${av}</button>
    `).join('');
  }

  /* ---------------- Google Cloud Sync UI ---------------- */
  function renderCloudUI() {
    if (!window.CloudSync) return;
    const user = window.CloudSync.getUser();
    const configured = window.CloudSync.isConfigured();

    // Welcome screen Google box
    const wBtn = $('welcome-google-btn');
    const wPill = $('welcome-cloud-pill');
    const wNote = $('welcome-cloud-note');
    if (user) {
      const displayName = user.user_metadata?.full_name || user.email || 'Tài khoản Google';
      if (wBtn) wBtn.hidden = true;
      if (wNote) wNote.hidden = true;
      if (wPill) {
        wPill.hidden = false;
        wPill.textContent = `☁️ Đã đăng nhập: ${displayName}`;
      }
    } else {
      if (wBtn) wBtn.hidden = false;
      if (wNote) wNote.hidden = false;
      if (wPill) wPill.hidden = true;
    }

    // Account modal Google card
    const guestEl = $('cloud-sync-guest');
    const userEl = $('cloud-sync-user');
    const cfgHint = $('cloud-config-hint');
    if (user) {
      guestEl.hidden = true;
      userEl.hidden = false;
      const displayName = user.user_metadata?.full_name || user.email || 'Tài khoản Google';
      const avatarUrl = user.user_metadata?.avatar_url || '';
      $('cloud-user-name').textContent = displayName;
      $('cloud-sync-status').textContent = window.CloudSync.getStatus();
      if (avatarUrl) {
        $('cloud-user-avatar').src = avatarUrl;
        $('cloud-user-avatar').hidden = false;
        $('cloud-user-fallback').hidden = true;
      } else {
        $('cloud-user-avatar').hidden = true;
        $('cloud-user-fallback').hidden = false;
        $('cloud-user-fallback').textContent = displayName.charAt(0).toUpperCase();
      }
    } else {
      guestEl.hidden = false;
      userEl.hidden = true;
      if (cfgHint) cfgHint.hidden = configured;
    }

    // Topbar button label
    $('backup-open').textContent = user ? '☁️ Tài khoản' : 'Tài khoản';
  }

  async function syncWithCloudOnAuth(user) {
    renderCloudUI();
    if (!user) return;
    const remote = await window.CloudSync.pullSave();
    const local = GS.get();
    const localHasSave = Boolean(local && local.shopName);
    const localTs = local.updatedAt || 0;

    if (remote && remote.saveData && remote.saveData.shopName) {
      if (!localHasSave || remote.updatedAt > localTs) {
        GS.applyCloudSave(remote.saveData);
        applyTheme(GS.get().theme);
        updateTopbar();
        if (screen === 'welcome') renderWelcome();
        else if (screen === 'prep') renderPrepAll();
        showToast('☁️ Đã khôi phục tiến trình đang chơi dở từ Google!');
      } else if (localHasSave) {
        await window.CloudSync.pushSaveNow(local);
      }
    } else if (localHasSave) {
      await window.CloudSync.pushSaveNow(local);
    }
    renderCloudUI();
  }

  async function triggerGoogleLogin() {
    if (!window.CloudSync) return;
    const res = await window.CloudSync.signInWithGoogle();
    if (!res.ok) {
      showToast(res.message || 'Không thể đăng nhập Google lúc này.');
      if (res.reason === 'not_configured') {
        renderCloudUI();
        $('backup-modal').hidden = false;
      }
    }
  }

  /* ---------------- Event Bindings ---------------- */
  function bindEvents() {
    // Unlock Web Audio on first gesture
    window.addEventListener('pointerdown', () => window.SoundFX.unlock(), { once: true });

    // Welcome form
    $('welcome-form').addEventListener('submit', e => {
      e.preventDefault();
      const val = $('shop-name-input').value.trim();
      if (val.length < 2 || val.length > 28) {
        showToast('Tên tiệm cần dài từ 2 đến 28 ký tự nhé!');
        return;
      }
      GS.get().shopName = val;
      GS.save();
      window.SoundFX.success();
      if (!GS.get().tutorialDone) {
        tutIndex = 0;
        renderTutorial();
      } else {
        openPrep();
      }
    });

    $('welcome-continue').addEventListener('click', () => {
      window.SoundFX.click();
      openPrep();
    });

    $('welcome-new-game').addEventListener('click', () => {
      if (confirm('Bạn có chắc muốn xóa dữ liệu cũ và bắt đầu lại từ Ngày 1?')) {
        GS.reset();
        applyTheme('peach-minimal');
        renderWelcome();
      }
    });

    // Tutorial
    $('tutorial-prev').addEventListener('click', () => {
      if (tutIndex > 0) { tutIndex--; renderTutorial(); }
    });
    $('skip-tutorial').addEventListener('click', () => {
      GS.get().tutorialDone = true;
      GS.save();
      openPrep();
    });
    $('tutorial-continue').addEventListener('click', () => {
      if (tutIndex < D.TUTORIAL_SLIDES.length - 1) {
        tutIndex++;
        renderTutorial();
      } else {
        GS.get().tutorialDone = true;
        GS.save();
        openPrep();
      }
    });

    // Prep Tabs
    document.querySelectorAll('.prep-tab[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll('.prep-tab[data-tab]').forEach(b => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-selected', b === btn);
        });
        document.querySelectorAll('.prep-tab-panel').forEach(p => {
          p.hidden = p.id !== `prep-panel-${tab}`;
        });
      });
    });

    // Stock filters
    document.querySelectorAll('.stock-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        stockFilter = btn.dataset.stockFilter;
        document.querySelectorAll('.stock-filter').forEach(b => b.classList.toggle('active', b === btn));
        renderStockGrid();
      });
    });

    // Stock stepper clicks
    $('supply-grid').addEventListener('click', e => {
      const btn = e.target.closest('button[data-cart-id]');
      if (!btn) return;
      const id = btn.dataset.cartId;
      const delta = Number(btn.dataset.delta);
      cart[id] = Math.max(0, (cart[id] || 0) + delta);
      window.SoundFX.click();
      renderStockGrid();
    });

    // Quick restock suggestion
    $('quick-restock').addEventListener('click', () => {
      const s = GS.get();
      const forecast = GS.getForecastCustomers();
      cart = {};
      D.SUPPLIES.filter(x => s.unlockedSupplies.includes(x.id)).forEach(item => {
        const target = item.id === 'towel' ? forecast + 2 : Math.max(3, Math.ceil(forecast / 2));
        const need = Math.max(0, target - (s.stock[item.id] || 0));
        if (need > 0) cart[item.id] = need;
      });
      renderStockGrid();
      showToast('⚡ Đã gợi ý số lượng nhập vừa đủ cho hôm nay!');
    });

    // Commit restock
    $('commit-restock').addEventListener('click', () => {
      const s = GS.get();
      let total = 0;
      Object.entries(cart).forEach(([id, qty]) => {
        const item = D.SUPPLIES.find(x => x.id === id);
        if (item && qty > 0) total += item.cost * qty;
      });
      if (total <= 0 || total > s.money) return;
      s.money -= total;
      Object.entries(cart).forEach(([id, qty]) => {
        if (qty > 0) s.stock[id] = (s.stock[id] || 0) + qty;
      });
      cart = {};
      GS.save();
      window.SoundFX.cash();
      showToast(`✅ Đã nhập hàng thành công (−${GS.formatVND(total)})`);
      renderPrepAll();
    });

    // Upgrade subtabs
    document.querySelectorAll('.upgrade-subtab').forEach(btn => {
      btn.addEventListener('click', () => {
        upgradeTab = btn.dataset.upgradeTab;
        document.querySelectorAll('.upgrade-subtab').forEach(b => b.classList.toggle('active', b === btn));
        renderUpgrades();
      });
    });

    // Buy Upgrade / Apply Theme
    $('upgrade-list').addEventListener('click', e => {
      const themeBtn = e.target.closest('button[data-apply-theme]');
      if (themeBtn) {
        GS.get().theme = themeBtn.dataset.applyTheme;
        applyTheme(GS.get().theme);
        GS.save();
        renderUpgrades();
        showToast('🎨 Đã đổi giao diện tiệm!');
        return;
      }
      const buyBtn = e.target.closest('button[data-buy-upgrade]');
      if (!buyBtn) return;
      const u = D.UPGRADES.find(x => x.id === buyBtn.dataset.buyUpgrade);
      const s = GS.get();
      if (!u || s.money < u.cost) return;
      s.money -= u.cost;
      if (u.daily) {
        s.dailyCampaign = true;
      } else {
        if (!s.upgrades.includes(u.id)) s.upgrades.push(u.id);
        if (u.unlockSupply && !s.unlockedSupplies.includes(u.unlockSupply)) {
          s.unlockedSupplies.push(u.unlockSupply);
          s.stock[u.unlockSupply] = 3;
        }
        if (u.themeId) {
          s.theme = u.themeId;
          applyTheme(u.themeId);
        }
      }
      GS.save();
      window.SoundFX.success();
      showToast(`🎉 Đã mở khóa: ${u.name}!`);
      renderPrepAll();
    });

    // Pricing steppers
    document.querySelector('.pricing-panel').addEventListener('click', e => {
      const btn = e.target.closest('button[data-price]');
      if (!btn) return;
      const key = btn.dataset.price;
      const delta = Number(btn.dataset.change);
      const p = GS.get().prices;
      p[key] = Math.max(15000, Math.min(200000, p[key] + delta));
      GS.save();
      window.SoundFX.click();
      renderPrepAll();
    });

    // Prep Links
    $('rename-shop').addEventListener('click', () => {
      const name = prompt('Nhập tên mới cho tiệm của bạn (2-28 ký tự):', GS.get().shopName);
      if (name && name.trim().length >= 2 && name.trim().length <= 28) {
        GS.get().shopName = name.trim();
        GS.save();
        updateTopbar();
        showToast('✏️ Đã đổi tên tiệm!');
      }
    });
    $('open-petdex').addEventListener('click', () => {
      renderPetdex();
      $('petdex-modal').hidden = false;
    });
    $('bgm-toggle-prep').addEventListener('click', () => {
      const on = window.SoundFX.toggleBgm();
      $('bgm-toggle-prep').textContent = `🎵 Nhạc nền: ${on ? 'Bật' : 'Tắt'}`;
    });
    $('bgm-track-prep').addEventListener('click', () => {
      const tr = window.SoundFX.cycleTrack();
      GS.get().bgmTrack = tr;
      GS.save();
      $('bgm-track-prep').textContent = `🎶 ${window.SoundFX.getTrackName()}`;
      showToast(`🎶 Đã đổi nhạc nền: ${window.SoundFX.getTrackName()}`);
    });

    // Open shop confirmation
    $('open-shop').addEventListener('click', () => {
      const s = GS.get();
      $('open-shop-confirm-summary').textContent = `Ngày ${s.day} · Dự báo ~${GS.getForecastCustomers()} khách · Chi phí cố định ${GS.formatVND(GS.getFixedCost())}.`;
      const warn = $('open-shop-confirm-warn');
      if ((s.stock.towel || 0) < 3) {
        warn.hidden = false;
        warn.textContent = `⚠️ Bạn chỉ còn ${s.stock.towel || 0} khăn bông. Nên nhập thêm để tránh thiếu lúc đông khách!`;
      } else {
        warn.hidden = true;
      }
      $('open-shop-confirm-modal').hidden = false;
    });
    $('open-shop-confirm-yes').addEventListener('click', () => {
      $('open-shop-confirm-modal').hidden = true;
      startShift();
    });

    // Shift interactions
    $('queue-list').addEventListener('click', e => {
      const btn = e.target.closest('button[data-select-queue]');
      if (!btn || currentOrder) return;
      selectedQueueId = btn.dataset.selectQueue;
      window.SoundFX.click();
      renderQueue();
      renderTicket();
    });

    $('accept-customer').addEventListener('click', acceptSelectedCustomer);

    $('refuse-customer').addEventListener('click', () => {
      if (!queue.length) return;
      const idx = Math.max(0, queue.findIndex(q => q.ticketId === selectedQueueId));
      const order = queue.splice(idx, 1)[0];
      selectedQueueId = queue[0]?.ticketId || null;
      const s = GS.get();
      s.fame = Math.max(0, s.fame - 8);
      dayStats.fameDelta -= 8;
      addReview(order, 3, 'Tiệm từ chối nhận bé vì kín lịch.');
      GS.save();
      updateTopbar();
      renderShiftUI();
      checkCanFinishDay();
    });

    $('inline-refuse').addEventListener('click', () => {
      if (!currentOrder) return;
      const order = currentOrder;
      currentOrder = null;
      window.MiniGames.stop();
      penalizeCustomerLeave(order, 'Đơn bị hủy giữa chừng.');
      renderShiftUI();
      checkCanFinishDay();
    });

    // Temperature picker
    $('warm-water').addEventListener('click', () => { selectedTemp = 'warm'; updateTempButtons(); window.SoundFX.click(); });
    $('cool-water').addEventListener('click', () => { selectedTemp = 'cool'; updateTempButtons(); window.SoundFX.click(); });

    // Redo step
    $('redo-step').addEventListener('click', () => {
      window.MiniGames.redo();
      showToast('↺ Đã làm mới bước hiện tại!');
    });

    // Click / tap on pet -> ALWAYS play cute squish-bounce + floating hearts; +4s patience every 8s!
    $('pet-wrap').addEventListener('click', e => {
      if (!currentOrder) return;
      const pw = $('pet-wrap');
      pw.classList.remove('is-tapped', 'is-petted');
      void pw.offsetWidth;
      pw.classList.add('is-tapped');
      spawnPetTapParticles(e.clientX, e.clientY);

      if (window.MiniGames.isHandlingStageAction()) return;

      window.SoundFX.pet();
      $('emotion').textContent = '🥰';
      const now = Date.now();
      if (now - currentOrder.pettedAt >= 8000) {
        currentOrder.pettedAt = now;
        currentOrder.patience = Math.min(currentOrder.maxPatience, currentOrder.patience + 4);
        trackQuest('petting', 1);
        updatePatienceUI();
        showToast('💛 Vuốt ve bé (+4 giây kiên nhẫn)');
      }
    });

    // Sweep fur clumps on spa table (click OR drag-swipe over clumps!)
    const furLayer = $('fur-mess-layer');
    furLayer.addEventListener('click', e => {
      const clump = e.target.closest('.fur-clump');
      if (clump) sweepFurClump(clump);
    });
    furLayer.addEventListener('pointermove', e => {
      if (e.buttons !== 1 && e.pointerType === 'mouse') return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const clump = el && el.closest ? el.closest('.fur-clump') : null;
      if (clump) sweepFurClump(clump);
    });

    // Side chore / quick sweep fur button
    $('chore-button').addEventListener('click', () => {
      if (currentOrder) return;
      if (furRemaining > 0) {
        document.querySelectorAll('#fur-mess-layer .fur-clump:not(.is-swept)').forEach(clump => sweepFurClump(clump));
        return;
      }
      if (choreBuffActive) return;
      choreBuffActive = true;
      $('chore-button').hidden = true;
      window.SoundFX.success();
      showToast('🧹 Bàn spa sạch bóng! Bé tiếp theo sẽ có +12s kiên nhẫn.');
    });

    // Supply tabs & use
    document.querySelectorAll('.tool-cat-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        toolCat = btn.dataset.toolCat;
        document.querySelectorAll('.tool-cat-tab').forEach(b => b.classList.toggle('active', b === btn));
        renderSupplyPalette();
      });
    });

    $('extra-grid').addEventListener('click', e => {
      const btn = e.target.closest('button[data-use-supply]');
      if (!btn) return;
      handleUseSupply(btn.dataset.useSupply);
    });

    // Quick emergency restock during shift (+30% rush fee)
    $('restock-shortcut').addEventListener('click', () => {
      const s = GS.get();
      let spent = 0;
      D.SUPPLIES.filter(x => s.unlockedSupplies.includes(x.id)).forEach(item => {
        if ((s.stock[item.id] || 0) <= 1) {
          const rushCost = Math.round(item.cost * 1.3);
          if (s.money >= rushCost) {
            s.money -= rushCost;
            s.stock[item.id] = (s.stock[item.id] || 0) + 2;
            spent += rushCost;
          }
        }
      });
      if (spent > 0) {
        GS.save();
        window.SoundFX.cash();
        updateTopbar();
        renderSupplyPalette();
        renderInventoryQuick();
        showToast(`🚚 Đã nhập gấp các món sắp hết (−${GS.formatVND(spent)})`);
      } else {
        showToast('Kho vật tư vẫn đang ổn định!');
      }
    });

    $('complete-order').addEventListener('click', completeCurrentOrder);
    $('finish-day').addEventListener('click', finishDay);
    $('next-day').addEventListener('click', advanceToNextDay);
    $('restart-game').addEventListener('click', () => {
      GS.reset();
      applyTheme('peach-minimal');
      renderWelcome();
    });

    // Topbar modals & controls
    $('reviews-button').addEventListener('click', () => {
      renderReviewsInto('modal-review-overview', 'review-feed');
      $('reviews-modal').hidden = false;
    });
    $('quests-open').addEventListener('click', () => {
      renderQuests();
      $('quests-modal').hidden = false;
    });
    document.addEventListener('click', e => {
      const btn = e.target.closest('button[data-claim-quest]');
      if (!btn) return;
      const q = GS.claimQuest(btn.dataset.claimQuest);
      if (q) {
        window.SoundFX.cash();
        renderQuests();
        if (screen === 'prep') $('prep-money').textContent = GS.formatVND(GS.get().money);
        showToast(`🎁 Đã nhận thưởng: +${GS.formatVND(q.rewardMoney)} & +${q.rewardFame}🐾!`);
      }
    });
    $('fame-stat').addEventListener('click', () => {
      renderFameModal();
      $('fame-modal').hidden = false;
    });
    $('leaderboard-open').addEventListener('click', () => {
      renderLeaderboard();
      $('leaderboard-modal').hidden = false;
    });
    document.querySelectorAll('.lb-tabs button').forEach(btn => {
      btn.addEventListener('click', () => {
        lbTab = btn.dataset.lbTab;
        document.querySelectorAll('.lb-tabs button').forEach(b => b.classList.toggle('active', b === btn));
        renderLeaderboard();
      });
    });

    $('header-help').addEventListener('click', () => { $('help-modal').hidden = false; });
    $('help-open-tutorial').addEventListener('click', () => {
      $('help-modal').hidden = true;
      tutIndex = 0;
      renderTutorial();
    });

    $('pause-game').addEventListener('click', () => {
      paused = true;
      $('pause-bgm').textContent = `🎵 Nhạc nền Lofi: ${window.SoundFX.isBgmOn() ? 'Đang bật' : 'Đang tắt'}`;
      $('pause-track').textContent = `🎶 Bản nhạc: ${window.SoundFX.getTrackName()}`;
      $('pause-sfx').textContent = `🔊 Hiệu ứng âm thanh: ${window.SoundFX.isSfxOn() ? 'Đang bật' : 'Đang tắt'}`;
      $('pause-modal').hidden = false;
    });
    $('pause-resume').addEventListener('click', () => {
      paused = false;
      $('pause-modal').hidden = true;
    });
    $('pause-bgm').addEventListener('click', () => {
      const on = window.SoundFX.toggleBgm();
      $('pause-bgm').textContent = `🎵 Nhạc nền Lofi: ${on ? 'Đang bật' : 'Đang tắt'}`;
    });
    $('pause-track').addEventListener('click', () => {
      const tr = window.SoundFX.cycleTrack();
      GS.get().bgmTrack = tr;
      GS.save();
      $('pause-track').textContent = `🎶 Bản nhạc: ${window.SoundFX.getTrackName()}`;
    });
    $('pause-sfx').addEventListener('click', () => {
      const on = window.SoundFX.toggleSfx();
      $('pause-sfx').textContent = `🔊 Hiệu ứng âm thanh: ${on ? 'Đang bật' : 'Đang tắt'}`;
    });

    $('sound-toggle').addEventListener('click', () => {
      const on = window.SoundFX.toggleSfx();
      window.SoundFX.toggleBgm();
      $('sound-toggle').classList.toggle('is-muted', !on);
      showToast(on ? '🔊 Đã bật âm thanh' : '🔇 Đã tắt âm thanh');
    });

    $('timeout-modal-ok').addEventListener('click', () => {
      $('timeout-modal').hidden = true;
      paused = false;
      renderShiftUI();
      checkCanFinishDay();
    });

    // Reply to review delegation
    document.addEventListener('click', e => {
      const btn = e.target.closest('button[data-reply-id]');
      if (!btn) return;
      const rev = GS.get().reviews.find(r => r.id === btn.dataset.replyId);
      if (!rev) return;
      replyingReviewId = rev.id;
      $('reply-modal-title').textContent = `Phản hồi ${rev.ownerName}`;
      $('reply-modal-quote').textContent = `"${rev.text}" (${rev.stars}★)`;
      $('reply-input').value = '';
      $('reply-modal').hidden = false;
    });

    $('reply-submit').addEventListener('click', () => {
      const text = $('reply-input').value.trim();
      if (text.length < 4) {
        showToast('Hãy nhập lời phản hồi lịch sự hơn một chút nhé!');
        return;
      }
      const s = GS.get();
      const rev = s.reviews.find(r => r.id === replyingReviewId);
      if (rev && !rev.replied) {
        rev.reply = text;
        rev.replied = true;
        if (rev.stars <= 3 && text.length >= 8 && s.replyFameToday < 12) {
          s.fame += 3;
          s.replyFameToday += 3;
          showToast('💬 Đã gửi phản hồi! Hồi phục +3🐾 danh tiếng.');
        } else {
          showToast('💬 Đã gửi phản hồi cảm ơn khách!');
        }
        GS.save();
        updateTopbar();
        renderReviewsInto('modal-review-overview', 'review-feed');
        renderReviewsInto('prep-review-overview', 'prep-review-feed');
      }
      $('reply-modal').hidden = true;
    });

    // Save / Export / Import / Avatar / Google Cloud
    $('backup-open').addEventListener('click', () => {
      renderAvatarPicker();
      renderCloudUI();
      $('backup-modal').hidden = false;
    });
    $('welcome-google-btn').addEventListener('click', triggerGoogleLogin);
    $('cloud-google-btn').addEventListener('click', triggerGoogleLogin);
    $('cloud-sync-now-btn').addEventListener('click', async () => {
      const ok = await window.CloudSync.pushSaveNow(GS.get());
      renderCloudUI();
      showToast(ok ? '☁️ Đã đồng bộ tiến trình lên đám mây!' : '⚠️ Chưa có dữ liệu tiệm để đồng bộ.');
    });
    $('cloud-signout-btn').addEventListener('click', async () => {
      await window.CloudSync.signOut();
      renderCloudUI();
      showToast('Đã đăng xuất tài khoản Google.');
    });
    $('avatar-picker-grid').addEventListener('click', e => {
      const btn = e.target.closest('button[data-pick-avatar]');
      if (!btn) return;
      GS.get().avatar = btn.dataset.pickAvatar;
      GS.save();
      renderAvatarPicker();
      showToast('✨ Đã cập nhật biểu tượng tiệm!');
    });
    $('export-save-btn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(GS.get(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `thuong-pet-spa-save-day${GS.get().day}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('⬇️ Đã tải tệp sao lưu!');
    });
    $('import-save-input').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          GS.importJson(reader.result);
          applyTheme(GS.get().theme);
          $('backup-modal').hidden = true;
          openPrep();
          showToast('⬆️ Đã khôi phục tiến trình thành công!');
        } catch (err) {
          showToast('❌ Tệp lưu không hợp lệ!');
        }
      };
      reader.readAsText(file);
    });
    $('account-restart-btn').addEventListener('click', () => {
      if (confirm('Xóa toàn bộ tiến trình và chơi lại từ Ngày 1?')) {
        clearInterval(shiftTimer);
        window.MiniGames.stop();
        GS.reset();
        applyTheme('peach-minimal');
        $('backup-modal').hidden = true;
        renderWelcome();
      }
    });

    // Generic modal close buttons
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = $(btn.dataset.close);
        if (target) target.hidden = true;
      });
    });
  }

  /* ---------------- Boot ---------------- */
  function init() {
    GS.load();
    applyTheme(GS.get().theme);
    if (GS.get().bgmTrack) window.SoundFX.setTrack(GS.get().bgmTrack);
    window.MiniGames.init();
    bindEvents();
    renderWelcome();
    renderCloudUI();
    if (window.CloudSync) {
      window.CloudSync.init((user) => {
        syncWithCloudOnAuth(user);
      }).then((user) => {
        if (user) syncWithCloudOnAuth(user);
        else renderCloudUI();
      });
    }
    runSplash();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
