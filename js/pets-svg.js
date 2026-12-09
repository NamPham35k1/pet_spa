/* ==========================================================================
   PEACH PAW SPA — ANIMATED SVG PET RENDERER
   Vẽ 12 giống thú cưng SVG dễ thương, hỗ trợ biểu cảm & phụ kiện động.
   ========================================================================== */

window.PetSVG = {
  render(petId, opts = {}) {
    const pet = (window.GAME_DATA.PETS.find(p => p.id === petId)) || window.GAME_DATA.PETS[0];
    const mood = opts.mood || 'normal'; // normal | happy | wet | impatient | sparkle
    const accessory = opts.accessory || null; // acc_ribbon | acc_scarf | acc_glasses | acc_crown
    const isCat = pet.species === 'cat';
    const isFox = pet.species === 'fox';
    const isFluffy = ['poodle', 'pom', 'samoyed', 'cloudcat'].includes(pet.id);
    const isFold = pet.id === 'scottish';
    const isFloppy = ['golden', 'poodle'].includes(pet.id);

    const stroke = '#5c433e';
    const fur = pet.fur;
    const accent = pet.accent;
    const ear = pet.ear;

    // Ears
    let earsSvg = '';
    if (isFox) {
      earsSvg = `
        <path d="M40 62 L14 18 L66 42 Z" fill="${fur}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M41 54 L25 28 L57 44 Z" fill="${ear}" opacity="0.7"/>
        <path d="M120 62 L146 18 L94 42 Z" fill="${fur}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M119 54 L135 28 L103 44 Z" fill="${ear}" opacity="0.7"/>
      `;
    } else if (isCat && !isFold) {
      earsSvg = `
        <path d="M44 64 L36 26 L70 46 Z" fill="${fur}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M46 56 L42 35 L62 47 Z" fill="#f7b7c2"/>
        <path d="M116 64 L124 26 L90 46 Z" fill="${pet.id === 'calico' ? ear : fur}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M114 56 L118 35 L98 47 Z" fill="#f7b7c2"/>
      `;
    } else if (isFold) {
      earsSvg = `
        <path d="M44 58 Q32 42 52 38 Q62 40 62 52 Z" fill="${ear}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M116 58 Q128 42 108 38 Q98 40 98 52 Z" fill="${ear}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
      `;
    } else if (isFloppy) {
      earsSvg = `
        <ellipse cx="38" cy="76" rx="16" ry="26" transform="rotate(14 38 76)" fill="${ear}" stroke="${stroke}" stroke-width="3.2"/>
        <ellipse cx="122" cy="76" rx="16" ry="26" transform="rotate(-14 122 76)" fill="${ear}" stroke="${stroke}" stroke-width="3.2"/>
      `;
    } else {
      // Pointy dog ears (Corgi, Shiba, Samoyed, Alaskan, Pom)
      earsSvg = `
        <path d="M42 64 Q30 24 56 32 Q66 36 68 52 Z" fill="${ear}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M46 56 Q39 36 55 40 Z" fill="#f7c4c9"/>
        <path d="M118 64 Q130 24 104 32 Q94 36 92 52 Z" fill="${ear}" stroke="${stroke}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M114 56 Q121 36 105 40 Z" fill="#f7c4c9"/>
      `;
    }

    // Fluffy cloud tuft
    const fluffSvg = isFluffy ? `
      <circle cx="80" cy="40" r="14" fill="${fur}" stroke="${stroke}" stroke-width="2.5"/>
      <circle cx="64" cy="44" r="11" fill="${fur}"/>
      <circle cx="96" cy="44" r="11" fill="${fur}"/>
    ` : '';

    // Markings
    let markingsSvg = '';
    if (pet.id === 'calico') {
      markingsSvg = `
        <ellipse cx="55" cy="60" rx="16" ry="13" fill="${accent}" opacity="0.9"/>
        <ellipse cx="106" cy="58" rx="14" ry="12" fill="${ear}" opacity="0.75"/>
      `;
    } else if (pet.id === 'ragdoll') {
      markingsSvg = `<ellipse cx="80" cy="80" rx="26" ry="18" fill="${accent}" opacity="0.28"/>`;
    } else if (pet.id === 'alaskan' || pet.id === 'shiba' || pet.id === 'corgi') {
      markingsSvg = `<ellipse cx="80" cy="86" rx="28" ry="20" fill="${accent}"/>`;
    }

    // Eyes based on mood
    let eyesSvg = '';
    const eyeColor = pet.id === 'ragdoll' ? '#4f8fd4' : '#3d2c29';
    if (mood === 'happy' || mood === 'sparkle') {
      eyesSvg = `
        <path d="M56 76 Q63 68 70 76" fill="none" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M90 76 Q97 68 104 76" fill="none" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round"/>
      `;
    } else if (mood === 'impatient') {
      eyesSvg = `
        <circle cx="63" cy="76" r="5" fill="${eyeColor}"/>
        <circle cx="97" cy="76" r="5" fill="${eyeColor}"/>
        <path d="M55 67 L70 71" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M105 67 L90 71" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/>
      `;
    } else {
      eyesSvg = `
        <circle cx="63" cy="76" r="5.5" fill="${eyeColor}"/>
        <circle cx="65" cy="74" r="2" fill="#fff"/>
        <circle cx="97" cy="76" r="5.5" fill="${eyeColor}"/>
        <circle cx="99" cy="74" r="2" fill="#fff"/>
      `;
    }

    // Mouth & Nose
    const mouthSvg = mood === 'impatient'
      ? `<path d="M74 92 Q80 87 86 92" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>`
      : `<path d="M73 89 Q77 94 80 89 Q83 94 87 89" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>`;

    const whiskersSvg = isCat ? `
      <path d="M40 82 L54 84 M39 89 L53 89 M120 82 L106 84 M121 89 L107 89" stroke="${stroke}" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
    ` : '';

    // Wet droplets
    const wetSvg = mood === 'wet' ? `
      <path d="M46 42 Q42 50 46 53 Q50 50 46 42 Z" fill="#82cdf7"/>
      <path d="M116 48 Q112 56 116 59 Q120 56 116 48 Z" fill="#82cdf7"/>
    ` : '';

    // Accessories
    let accSvg = '';
    if (accessory === 'acc_ribbon') {
      accSvg = `
        <g transform="translate(80, 42)">
          <path d="M0 0 L-16 -9 L-14 9 Z" fill="#ff7d8d" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M0 0 L16 -9 L14 9 Z" fill="#ff7d8d" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="0" cy="0" r="5" fill="#ffd2d8" stroke="${stroke}" stroke-width="2"/>
        </g>
      `;
    } else if (accessory === 'acc_scarf') {
      accSvg = `
        <path d="M52 106 Q80 118 108 106 L104 118 Q80 128 56 118 Z" fill="#f2847d" stroke="${stroke}" stroke-width="2.4"/>
        <path d="M90 114 L98 134 L84 134 Z" fill="#f2847d" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
      `;
    } else if (accessory === 'acc_glasses') {
      accSvg = `
        <rect x="49" y="68" width="26" height="15" rx="7" fill="#3a2f3d" opacity="0.88" stroke="#f7c873" stroke-width="2.4"/>
        <rect x="85" y="68" width="26" height="15" rx="7" fill="#3a2f3d" opacity="0.88" stroke="#f7c873" stroke-width="2.4"/>
        <line x1="75" y1="74" x2="85" y2="74" stroke="#f7c873" stroke-width="2.6"/>
      `;
    } else if (accessory === 'acc_crown') {
      accSvg = `
        <path d="M60 44 L65 24 L74 35 L80 20 L86 35 L95 24 L100 44 Z" fill="#ffd466" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="80" cy="36" r="3" fill="#ff7d8d"/>
      `;
    }

    return `
      <svg viewBox="0 0 160 160" width="100%" height="100%" aria-label="${pet.name}" role="img">
        <!-- Tail -->
        <path d="M116 128 Q140 116 134 98" fill="none" stroke="${fur}" stroke-width="12" stroke-linecap="round"/>
        <path d="M116 128 Q140 116 134 98" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round" opacity="0.25"/>
        <!-- Body -->
        <ellipse cx="80" cy="126" rx="36" ry="26" fill="${fur}" stroke="${stroke}" stroke-width="3.2"/>
        <ellipse cx="80" cy="128" rx="20" ry="15" fill="${accent}" opacity="0.85"/>
        <!-- Paws -->
        <ellipse cx="62" cy="144" rx="11" ry="8" fill="${accent}" stroke="${stroke}" stroke-width="2.8"/>
        <ellipse cx="98" cy="144" rx="11" ry="8" fill="${accent}" stroke="${stroke}" stroke-width="2.8"/>
        <!-- Ears -->
        ${earsSvg}
        <!-- Head -->
        <ellipse cx="80" cy="76" rx="42" ry="36" fill="${fur}" stroke="${stroke}" stroke-width="3.2"/>
        ${fluffSvg}
        ${markingsSvg}
        <!-- Cheeks -->
        <ellipse cx="52" cy="86" rx="7" ry="4" fill="#ff9ca8" opacity="0.5"/>
        <ellipse cx="108" cy="86" rx="7" ry="4" fill="#ff9ca8" opacity="0.5"/>
        <!-- Face -->
        ${eyesSvg}
        <ellipse cx="80" cy="83" rx="5" ry="3.8" fill="${isCat ? '#f08b9a' : '#4a3531'}"/>
        ${mouthSvg}
        ${whiskersSvg}
        ${wetSvg}
        ${accSvg}
      </svg>
    `;
  }
};
