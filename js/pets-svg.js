/* ==========================================================================
   THƯƠNG PET SPA — WATERCOLOR PET SPRITE & ANIMATION RENDERER
   Hiển thị 12 thú cưng màu nước chibi kèm hiệu ứng động, vết bẩn mờ dần & phụ kiện.
   ========================================================================== */

window.PetSVG = {
  render(petId, opts = {}) {
    const pet = (window.GAME_DATA.PETS.find(p => p.id === petId)) || window.GAME_DATA.PETS[0];
    const mood = opts.mood || 'normal'; // normal | happy | wet | impatient | sparkle
    const accessory = opts.accessory || null; // acc_ribbon | acc_scarf | acc_glasses | acc_crown
    const dirty = Boolean(opts.dirty);
    const animate = opts.animate !== false;

    const src = `assets/pets/${pet.id}.png`;

    // Dirty watercolor smudge overlay (before bath/rinse — fades away when clean!)
    const dirtHtml = dirty ? `
      <div class="pet-dirt-overlay" aria-hidden="true">
        <span class="dirt-spot d1"></span>
        <span class="dirt-spot d2"></span>
        <span class="dirt-spot d3"></span>
      </div>
    ` : '';

    // Wet droplets / Impatient sweat / Sparkle aura overlays
    let fxHtml = '';
    if (mood === 'wet') {
      fxHtml = `
        <div class="pet-fx-overlay" aria-hidden="true">
          <span class="fx-drop dr1">💧</span>
          <span class="fx-drop dr2">💧</span>
        </div>
      `;
    } else if (mood === 'impatient') {
      fxHtml = `
        <div class="pet-fx-overlay" aria-hidden="true">
          <span class="fx-sweat">💦</span>
        </div>
      `;
    } else if (mood === 'sparkle') {
      fxHtml = `
        <div class="pet-fx-overlay" aria-hidden="true">
          <span class="fx-star st1">✨</span>
          <span class="fx-star st2">✦</span>
          <span class="fx-star st3">✨</span>
        </div>
      `;
    }

    // Crisp cute SVG accessory overlay positioned on the watercolor pet
    let accHtml = '';
    if (accessory === 'acc_ribbon') {
      accHtml = `
        <svg class="pet-acc-overlay acc-ribbon" viewBox="0 0 100 60" aria-hidden="true">
          <path d="M47 32 L36 52 L48 44 Z" fill="#ff7d8e" stroke="#5a3e3a" stroke-width="3" stroke-linejoin="round"/>
          <path d="M53 32 L64 52 L52 44 Z" fill="#ff7d8e" stroke="#5a3e3a" stroke-width="3" stroke-linejoin="round"/>
          <path d="M50 28 C30 8, 12 18, 22 36 C30 46, 44 36, 50 30 Z" fill="#ff94a4" stroke="#5a3e3a" stroke-width="3.2"/>
          <path d="M50 28 C70 8, 88 18, 78 36 C70 46, 56 36, 50 30 Z" fill="#ff94a4" stroke="#5a3e3a" stroke-width="3.2"/>
          <circle cx="50" cy="29" r="8" fill="#ffe0e6" stroke="#5a3e3a" stroke-width="3"/>
        </svg>
      `;
    } else if (accessory === 'acc_scarf') {
      accHtml = `
        <svg class="pet-acc-overlay acc-scarf" viewBox="0 0 120 70" aria-hidden="true">
          <path d="M18 16 Q60 36 102 16 L96 34 Q60 52 24 34 Z" fill="#f2847d" stroke="#5a3e3a" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M32 27 Q60 40 88 27" fill="none" stroke="#ffe7df" stroke-width="3.2" stroke-dasharray="7 5" stroke-linecap="round"/>
          <path d="M76 30 L88 62 L68 60 Z" fill="#f2847d" stroke="#5a3e3a" stroke-width="3" stroke-linejoin="round"/>
        </svg>
      `;
    } else if (accessory === 'acc_glasses') {
      accHtml = `
        <svg class="pet-acc-overlay acc-glasses" viewBox="0 0 120 46" aria-hidden="true">
          <rect x="12" y="10" width="40" height="24" rx="12" fill="#3a2c3d" fill-opacity="0.88" stroke="#f7c96d" stroke-width="3.6"/>
          <rect x="68" y="10" width="40" height="24" rx="12" fill="#3a2c3d" fill-opacity="0.88" stroke="#f7c96d" stroke-width="3.6"/>
          <path d="M22 17 L30 14" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity="0.7"/>
          <path d="M78 17 L86 14" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity="0.7"/>
          <line x1="52" y1="20" x2="68" y2="20" stroke="#f7c96d" stroke-width="3.8"/>
        </svg>
      `;
    } else if (accessory === 'acc_crown') {
      accHtml = `
        <svg class="pet-acc-overlay acc-crown" viewBox="0 0 100 60" aria-hidden="true">
          <path d="M18 50 L24 18 L40 34 L50 10 L60 34 L76 18 L82 50 Z" fill="#ffd966" stroke="#5a3e3a" stroke-width="3.2" stroke-linejoin="round"/>
          <circle cx="50" cy="36" r="4.8" fill="#ff778c"/>
          <circle cx="32" cy="40" r="3.4" fill="#7dc9f7"/>
          <circle cx="68" cy="40" r="3.4" fill="#7dc9f7"/>
        </svg>
      `;
    }

    return `
      <div class="pet-sprite-wrap ${animate ? 'is-animated' : ''} mood-${mood}">
        <img class="pet-sprite-img" src="${src}" alt="${pet.name}" draggable="false" loading="eager">
        ${dirtHtml}
        ${accHtml}
        ${fxHtml}
      </div>
    `;
  }
};
