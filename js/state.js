/* ==========================================================================
   PEACH PAW SPA — STATE MANAGEMENT, STORAGE & ECONOMY HELPERS
   ========================================================================== */

window.GameState = (() => {
  const STORAGE_KEY = 'peach_paw_spa_save_v1';

  function createDefaultState() {
    const stock = {};
    const unlockedSupplies = [];
    window.GAME_DATA.SUPPLIES.forEach(s => {
      if (s.unlocked) {
        unlockedSupplies.push(s.id);
        stock[s.id] = s.id === 'towel' ? 8 : 5;
      } else {
        stock[s.id] = 0;
      }
    });

    return {
      version: 1,
      shopName: '',
      avatar: '🐾',
      theme: 'peach-minimal',
      tutorialDone: false,
      day: 1,
      money: 500000,
      fame: 300,
      stock,
      unlockedSupplies,
      upgrades: ['th_peach'],
      dailyCampaign: false,
      prices: {
        bath: 85000,
        trim: 45000,
        care: 35000,
        largePetSurcharge: 30000
      },
      petdex: {}, // { petId: { seen: number, fiveStars: number, regular: boolean } }
      reviews: [], // { id, day, petName, ownerName, stars, text, reply, replied }
      history: [], // { day, served, revenue, expenses, profit, avgStars }
      replyFameToday: 0,
      todayEventId: 'sunny',
      tomorrowEventId: 'weekend',
      ticketSeq: 1,
      bgmTrack: 'peach',
      dailyQuests: generateDailyQuests(1),
      updatedAt: 0
    };
  }

  function generateDailyQuests(day) {
    const scale = 1 + Math.min(day - 1, 10) * 0.08;
    const pool = [
      { id: 'q_serve',  type: 'serve',    title: 'Phục vụ 3 bé thú cưng hôm nay', target: 3, rewardMoney: Math.round(45000 * scale / 5000) * 5000, rewardFame: 10 },
      { id: 'q_5star',  type: 'fiveStar', title: 'Đạt 2 đánh giá 5★ hoàn hảo',    target: 2, rewardMoney: Math.round(55000 * scale / 5000) * 5000, rewardFame: 15 },
      { id: 'q_fur',    type: 'cleanFur', title: 'Dọn sạch lông bàn spa 2 lần',   target: 2, rewardMoney: Math.round(35000 * scale / 5000) * 5000, rewardFame: 8 },
      { id: 'q_extra',  type: 'useExtra', title: 'Dùng tinh dầu / phụ kiện 2 lần',target: 2, rewardMoney: Math.round(40000 * scale / 5000) * 5000, rewardFame: 10 },
      { id: 'q_pet',    type: 'petting',  title: 'Vuốt ve dỗ dành bé 3 lần',      target: 3, rewardMoney: Math.round(30000 * scale / 5000) * 5000, rewardFame: 8 }
    ];
    // Always include serve + 5star + 1 rotating quest
    const rotating = pool.slice(2);
    const pick3 = rotating[(day - 1) % rotating.length];
    return [pool[0], pool[1], pick3].map(q => ({ ...q, progress: 0, claimed: false }));
  }

  function recordQuest(type, amount = 1) {
    if (!Array.isArray(state.dailyQuests) || !state.dailyQuests.length) {
      state.dailyQuests = generateDailyQuests(state.day);
    }
    let newlyReady = false;
    state.dailyQuests.forEach(q => {
      if (q.type === type && !q.claimed && q.progress < q.target) {
        q.progress = Math.min(q.target, q.progress + amount);
        if (q.progress >= q.target) newlyReady = true;
      }
    });
    return newlyReady;
  }

  function claimQuest(questId) {
    const q = (state.dailyQuests || []).find(x => x.id === questId);
    if (!q || q.claimed || q.progress < q.target) return null;
    q.claimed = true;
    state.money += q.rewardMoney;
    state.fame += q.rewardFame;
    save();
    return q;
  }

  function hasClaimableQuest() {
    return (state.dailyQuests || []).some(q => !q.claimed && q.progress >= q.target);
  }

  let state = createDefaultState();

  function formatVND(amount) {
    const sign = amount < 0 ? '−' : '';
    return sign + Math.abs(Math.round(amount)).toLocaleString('vi-VN') + 'đ';
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.shopName) return false;
      state = Object.assign(createDefaultState(), parsed);
      state.prices = Object.assign(createDefaultState().prices, parsed.prices || {});
      state.stock = Object.assign(createDefaultState().stock, parsed.stock || {});
      return true;
    } catch (e) {
      return false;
    }
  }

  function save(skipCloud = false) {
    try {
      state.updatedAt = Date.now();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (!skipCloud && window.CloudSync) {
        window.CloudSync.schedulePush(state);
      }
    } catch (e) {
      console.warn('Save failed:', e);
    }
  }

  function applyCloudSave(cloudData) {
    if (!cloudData || !cloudData.shopName) return false;
    state = Object.assign(createDefaultState(), cloudData);
    state.prices = Object.assign(createDefaultState().prices, cloudData.prices || {});
    state.stock = Object.assign(createDefaultState().stock, cloudData.stock || {});
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  }

  function reset() {
    state = createDefaultState();
    localStorage.removeItem(STORAGE_KEY);
    if (window.CloudSync) {
      window.CloudSync.clearCloudSave();
    }
    return state;
  }

  function importJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !parsed.shopName || typeof parsed.day !== 'number') {
      throw new Error('Tệp lưu không hợp lệ.');
    }
    state = Object.assign(createDefaultState(), parsed);
    save();
    return state;
  }

  function hasUpgrade(id) {
    return state.upgrades.includes(id);
  }

  function getStaffLevel() {
    if (hasUpgrade('st_helper2')) return 2;
    if (hasUpgrade('st_helper1')) return 1;
    return 0;
  }

  function getTodayEvent() {
    return window.GAME_DATA.DAILY_EVENTS.find(e => e.id === state.todayEventId) || window.GAME_DATA.DAILY_EVENTS[0];
  }

  function getTomorrowEvent() {
    return window.GAME_DATA.DAILY_EVENTS.find(e => e.id === state.tomorrowEventId) || window.GAME_DATA.DAILY_EVENTS[0];
  }

  function getFixedCost() {
    const base = 90000 + Math.min(state.day - 1, 15) * 10000;
    const staffCost = getStaffLevel() * 45000;
    return base + staffCost;
  }

  function getForecastCustomers() {
    const ev = getTodayEvent();
    let count = 4 + Math.min(Math.floor(state.day / 2), 4);
    if (state.fame >= 350) count += 1;
    if (state.fame >= 650) count += 1;
    if (state.dailyCampaign) count += 2;
    count += ev.customerMod;
    // Price sensitivity
    if (state.prices.bath > 115000) count -= 1;
    return Math.max(3, Math.min(12, count));
  }

  function pickRandomEventId(excludeId) {
    const list = window.GAME_DATA.DAILY_EVENTS.filter(e => e.id !== excludeId);
    return list[Math.floor(Math.random() * list.length)].id;
  }

  function pickPetForCustomer() {
    const ev = getTodayEvent();
    const rareBoost = ev.rareBoost || state.dailyCampaign || hasUpgrade('dec_frame') || state.fame >= 750;
    const available = window.GAME_DATA.PETS.filter(p => p.unlockDay <= state.day);
    const weights = available.map(p => {
      let w = 10;
      if (p.rarity === 'common') w = 42;
      else if (p.rarity === 'uncommon') w = 26;
      else if (p.rarity === 'rare') w = rareBoost ? 22 : 12;
      else if (p.rarity === 'epic') w = rareBoost ? 14 : 6;
      else if (p.rarity === 'mythic') w = rareBoost ? 9 : 3;
      return w;
    });
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < available.length; i++) {
      r -= weights[i];
      if (r <= 0) return available[i];
    }
    return available[0];
  }

  function generateOrder() {
    const pet = pickPetForCustomer();
    const nickname = window.GAME_DATA.PET_NICKNAMES[Math.floor(Math.random() * window.GAME_DATA.PET_NICKNAMES.length)];
    const ownerName = window.GAME_DATA.OWNER_NAMES[Math.floor(Math.random() * window.GAME_DATA.OWNER_NAMES.length)];
    const dex = state.petdex[pet.id];
    const isRegular = !!(dex && dex.regular);
    const isVip = state.day >= 3 && state.fame >= 450 && Math.random() < (getTodayEvent().rareBoost ? 0.34 : 0.2);

    const unlockedShampoos = window.GAME_DATA.SUPPLIES.filter(s => s.cat === 'shampoo' && state.unlockedSupplies.includes(s.id));
    const unlockedScents = window.GAME_DATA.SUPPLIES.filter(s => s.cat === 'scent' && state.unlockedSupplies.includes(s.id));
    const unlockedAccs = window.GAME_DATA.SUPPLIES.filter(s => s.cat === 'accessory' && state.unlockedSupplies.includes(s.id));

    const shampoo = unlockedShampoos[Math.floor(Math.random() * unlockedShampoos.length)];
    const temp = getTodayEvent().id === 'rainy' ? 'warm' : (Math.random() < 0.65 ? 'warm' : 'cool');

    const wantTrim = state.day >= 2 && Math.random() < 0.55;
    const wantCare = state.day >= 2 && Math.random() < 0.45;
    const wantScent = unlockedScents.length > 0 && Math.random() < (getTodayEvent().id === 'bloom' ? 0.85 : 0.55);
    const wantAcc = unlockedAccs.length > 0 && Math.random() < (isVip ? 0.9 : 0.6);

    const scent = wantScent ? unlockedScents[Math.floor(Math.random() * unlockedScents.length)] : null;
    const accessory = wantAcc ? unlockedAccs[Math.floor(Math.random() * unlockedAccs.length)] : null;

    // Build ordered steps
    const steps = [];
    if (['poodle', 'pom', 'samoyed', 'alaskan', 'ragdoll'].includes(pet.id)) {
      steps.push({ id: 'detangle', type: 'gesture', label: 'Gỡ rối lông trước khi tắm' });
    }
    steps.push({ id: 'pick_shampoo', type: 'pick', cat: 'shampoo', targetId: shampoo.id, label: `Chọn ${shampoo.name}` });
    steps.push({ id: 'scrub', type: 'gesture', label: 'Chà bọt massage sạch sẽ' });
    steps.push({ id: 'rinse', type: 'rinse', temp, label: `Xả sạch bằng ${temp === 'warm' ? '☀️ Nước ấm' : '❄️ Nước mát'}` });
    steps.push({ id: 'dry', type: 'dry', label: 'Sấy khô lông (canh nhiệt độ)' });
    if (wantTrim) steps.push({ id: 'trim', type: 'timing', hitsNeeded: 3, label: 'Cắt tỉa gọn gàng' });
    if (wantCare) steps.push({ id: 'care', type: 'timing', hitsNeeded: 2, label: 'Cắt móng & vệ sinh tai' });
    if (scent) steps.push({ id: 'pick_scent', type: 'pick', cat: 'scent', targetId: scent.id, label: `Xịt ${scent.name}` });
    if (accessory) steps.push({ id: 'pick_acc', type: 'pick', cat: 'accessory', targetId: accessory.id, label: `Đeo ${accessory.name}` });

    // Price calculation
    let basePrice = state.prices.bath + shampoo.price;
    if (wantTrim) basePrice += state.prices.trim;
    if (wantCare) basePrice += state.prices.care;
    if (pet.size === 'L') basePrice += state.prices.largePetSurcharge;
    if (scent) basePrice += scent.price;
    if (accessory) basePrice += accessory.price;
    if (isVip) basePrice = Math.round(basePrice * 1.25);

    // Patience
    let patience = pet.patience + (hasUpgrade('eq_table') ? 15 : 0) + (hasUpgrade('dec_diffuser') ? 8 : 0);
    if (isRegular) patience += 10;

    const tempWord = temp === 'warm' ? 'nước ấm' : 'nước mát';
    const extraBits = [];
    if (wantTrim) extraBits.push('tỉa gọn lông');
    if (scent) extraBits.push(`thêm ${scent.name.toLowerCase()}`);
    if (accessory) extraBits.push(`đeo ${accessory.name.toLowerCase()}`);
    const quote = `"Cho bé ${nickname} tắm ${shampoo.name.toLowerCase()} với ${tempWord}${extraBits.length ? ', ' + extraBits.join(' và ') : ''} giúp mình nhé!"`;

    const ticketId = '#' + String(state.ticketSeq++).padStart(3, '0');
    return {
      ticketId,
      pet,
      nickname,
      ownerName,
      isVip,
      isRegular,
      temp,
      shampoo,
      scent,
      accessory,
      steps,
      stepIndex: 0,
      basePrice,
      maxPatience: patience,
      patience,
      waitLeft: 70,
      mistakes: 0,
      pettedAt: 0,
      wornAccessory: null,
      quote
    };
  }

  return {
    get: () => state,
    load,
    save,
    applyCloudSave,
    reset,
    importJson,
    formatVND,
    hasUpgrade,
    getStaffLevel,
    getTodayEvent,
    getTomorrowEvent,
    getFixedCost,
    getForecastCustomers,
    pickRandomEventId,
    generateOrder,
    generateDailyQuests,
    recordQuest,
    claimQuest,
    hasClaimableQuest
  };
})();
