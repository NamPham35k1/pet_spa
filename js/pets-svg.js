/* ==========================================================================
   THƯƠNG PET SPA — KAWAII CHIBI SVG PET RENDERER
   12 giống thú cưng chibi má phính siêu dễ thương, có biểu cảm & phụ kiện động.
   ========================================================================== */

window.PetSVG = {
  render(petId, opts = {}) {
    const pet = (window.GAME_DATA.PETS.find(p => p.id === petId)) || window.GAME_DATA.PETS[0];
    const mood = opts.mood || 'normal'; // normal | happy | wet | impatient | sparkle
    const accessory = opts.accessory || null; // acc_ribbon | acc_scarf | acc_glasses | acc_crown
    const uid = `${pet.id}_${Math.floor(Math.random() * 100000)}`;

    const isCat = pet.species === 'cat';
    const isFox = pet.species === 'fox';
    const isPoodle = pet.id === 'poodle';
    const isPom = pet.id === 'pom';
    const isSamoyed = pet.id === 'samoyed';
    const isCloudCat = pet.id === 'cloudcat';
    const isFold = pet.id === 'scottish';
    const isGolden = pet.id === 'golden';
    const isCorgi = pet.id === 'corgi';
    const isShiba = pet.id === 'shiba';
    const isAlaskan = pet.id === 'alaskan';
    const isRagdoll = pet.id === 'ragdoll';
    const isCalico = pet.id === 'calico';

    const stroke = '#5a3e3a';
    const fur = pet.fur;
    const accent = pet.accent;
    const ear = pet.ear;

    // 1. Tail (behind body)
    let tailSvg = '';
    if (isShiba || isSamoyed || isAlaskan) {
      // Curled cinnamon-roll tail
      tailSvg = `
        <path d="M110 128 C134 128, 144 102, 128 92 C116 86, 108 100, 118 108" fill="${fur}" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="127" cy="100" r="6" fill="${accent}" opacity="0.8"/>
      `;
    } else if (isFox) {
      // Big fluffy fox tail
      tailSvg = `
        <path d="M108 132 Q146 122 142 86 Q128 92 118 110 Z" fill="${fur}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M138 96 Q143 88 142 86 Q134 90 130 96 Z" fill="${accent}"/>
      `;
    } else if (isPoodle) {
      // Fluffy pom-pom tail
      tailSvg = `
        <circle cx="124" cy="122" r="13" fill="${fur}" stroke="${stroke}" stroke-width="2.8"/>
        <circle cx="131" cy="116" r="7" fill="${fur}"/>
      `;
    } else if (isCat) {
      // Graceful curved cat tail
      tailSvg = `
        <path d="M110 132 Q136 126 135 102 Q134 92 126 95" fill="none" stroke="${stroke}" stroke-width="11" stroke-linecap="round"/>
        <path d="M110 132 Q136 126 135 102 Q134 92 126 95" fill="none" stroke="${isCalico ? ear : fur}" stroke-width="6.5" stroke-linecap="round"/>
      `;
    } else {
      // Happy wagging stubby tail
      tailSvg = `
        <path d="M110 130 Q132 122 130 108" fill="none" stroke="${stroke}" stroke-width="11" stroke-linecap="round"/>
        <path d="M110 130 Q132 122 130 108" fill="none" stroke="${fur}" stroke-width="6.5" stroke-linecap="round"/>
      `;
    }

    // 2. Ears
    let earsSvg = '';
    if (isFox) {
      earsSvg = `
        <path d="M44 64 C24 44, 14 22, 22 16 C32 10, 56 26, 68 46 Z" fill="${fur}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M44 56 C30 42, 24 27, 28 24 C36 22, 50 32, 60 46 Z" fill="#f9c2b8"/>
        <path d="M116 64 C136 44, 146 22, 138 16 C128 10, 104 26, 92 46 Z" fill="${fur}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M116 56 C130 42, 136 27, 132 24 C124 22, 110 32, 100 46 Z" fill="#f9c2b8"/>
      `;
    } else if (isPoodle) {
      // Fluffy cloud ear puffs
      earsSvg = `
        <g fill="${ear}" stroke="${stroke}" stroke-width="2.8">
          <circle cx="33" cy="68" r="14"/>
          <circle cx="30" cy="82" r="13"/>
          <circle cx="38" cy="92" r="11"/>
          <circle cx="127" cy="68" r="14"/>
          <circle cx="130" cy="82" r="13"/>
          <circle cx="122" cy="92" r="11"/>
        </g>
        <g fill="${ear}">
          <circle cx="34" cy="75" r="11"/>
          <circle cx="126" cy="75" r="11"/>
        </g>
      `;
    } else if (isGolden) {
      // Soft wavy floppy ears
      earsSvg = `
        <path d="M44 54 C24 56, 20 86, 30 98 C38 106, 48 96, 48 80 Z" fill="${ear}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M116 54 C136 56, 140 86, 130 98 C122 106, 112 96, 112 80 Z" fill="${ear}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
      `;
    } else if (isFold) {
      // Cute folded ears
      earsSvg = `
        <path d="M40 62 C30 46, 42 36, 58 42 C64 44, 64 54, 56 58 Z" fill="${ear}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M120 62 C130 46, 118 36, 102 42 C96 44, 96 54, 104 58 Z" fill="${ear}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
      `;
    } else if (isCat) {
      // Soft rounded-tip cat ears
      earsSvg = `
        <path d="M42 64 C34 40, 36 24, 44 24 C52 24, 64 36, 70 48 Z" fill="${isRagdoll ? ear : fur}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M46 56 C42 42, 43 33, 47 33 C52 33, 59 41, 63 49 Z" fill="#fbbec8"/>
        <path d="M118 64 C126 40, 124 24, 116 24 C108 24, 96 36, 90 48 Z" fill="${isCalico || isRagdoll ? ear : fur}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M114 56 C118 42, 117 33, 113 33 C108 33, 101 41, 97 49 Z" fill="#fbbec8"/>
      `;
    } else if (isCorgi) {
      // Big adorable rounded Corgi ears
      earsSvg = `
        <path d="M42 66 C26 36, 30 16, 46 20 C58 22, 66 38, 68 50 Z" fill="${ear}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M45 58 C36 40, 38 28, 46 30 C54 32, 59 42, 61 50 Z" fill="#fac3ca"/>
        <path d="M118 66 C134 36, 130 16, 114 20 C102 22, 94 38, 92 50 Z" fill="${ear}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M115 58 C124 40, 122 28, 114 30 C106 32, 101 42, 99 50 Z" fill="#fac3ca"/>
      `;
    } else {
      // Cute triangle dog ears (Shiba, Pom, Samoyed, Alaskan)
      earsSvg = `
        <path d="M44 62 C34 36, 40 22, 50 25 C60 28, 66 40, 68 50 Z" fill="${ear}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M47 55 C42 40, 45 32, 51 34 C56 36, 60 44, 62 50 Z" fill="#fac6ce"/>
        <path d="M116 62 C126 36, 120 22, 110 25 C100 28, 94 40, 92 50 Z" fill="${ear}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M113 55 C118 40, 115 32, 109 34 C104 36, 100 44, 98 50 Z" fill="#fac6ce"/>
      `;
    }

    // 3. Fluffy Neck Ruff / Top Tuft
    let fluffBackSvg = '';
    let fluffTopSvg = '';
    if (isPom || isSamoyed || isRagdoll) {
      fluffBackSvg = `
        <g fill="${accent}" stroke="${stroke}" stroke-width="2.6">
          <circle cx="58" cy="112" r="13"/>
          <circle cx="80" cy="116" r="15"/>
          <circle cx="102" cy="112" r="13"/>
        </g>
        <g fill="${accent}">
          <circle cx="62" cy="111" r="11"/>
          <circle cx="80" cy="113" r="13"/>
          <circle cx="98" cy="111" r="11"/>
        </g>
      `;
    }
    if (isPoodle) {
      fluffTopSvg = `
        <g fill="${fur}" stroke="${stroke}" stroke-width="2.6">
          <circle cx="64" cy="40" r="12"/>
          <circle cx="80" cy="35" r="15"/>
          <circle cx="96" cy="40" r="12"/>
        </g>
        <ellipse cx="80" cy="45" rx="25" ry="11" fill="${fur}"/>
      `;
    } else if (isSamoyed || isCloudCat) {
      fluffTopSvg = `
        <path d="M72 42 Q76 30 82 38 Q88 30 90 42" fill="${fur}" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    }

    // 4. Breed Face Markings (clipped cleanly inside the chubby mochi head)
    let markingsSvg = '';
    if (isCorgi) {
      markingsSvg = `
        <path d="M74 42 Q80 42 86 42 L84 74 Q106 76 116 94 Q102 114 80 114 Q58 114 44 94 Q54 76 76 74 Z" fill="${accent}"/>
      `;
    } else if (isShiba || isAlaskan) {
      markingsSvg = `
        <path d="M40 84 Q56 72 80 78 Q104 72 120 84 Q118 114 80 114 Q42 114 40 84 Z" fill="${accent}"/>
        ${isShiba ? `<ellipse cx="62" cy="62" rx="4.8" ry="3.2" fill="${accent}"/><ellipse cx="98" cy="62" rx="4.8" ry="3.2" fill="${accent}"/>` : ''}
        ${isAlaskan ? `<path d="M54 44 Q66 56 80 48 Q94 56 106 44 L106 74 Q80 62 54 74 Z" fill="${fur}"/>` : ''}
      `;
    } else if (isCalico) {
      markingsSvg = `
        <ellipse cx="52" cy="56" rx="22" ry="18" fill="${accent}"/>
        <ellipse cx="110" cy="56" rx="19" ry="16" fill="${ear}" opacity="0.82"/>
      `;
    } else if (isRagdoll) {
      markingsSvg = `
        <ellipse cx="80" cy="80" rx="30" ry="20" fill="${accent}" opacity="0.32"/>
      `;
    } else if (isCloudCat) {
      markingsSvg = `
        <path d="M80 48 L82.5 54 L89 54.5 L84 58.5 L85.5 64.5 L80 61 L74.5 64.5 L76 58.5 L71 54.5 L77.5 54 Z" fill="#ffe17d" stroke="#d99a38" stroke-width="1.2"/>
      `;
    }

    // 5. Expressive Kawaii Eyes
    const eyeFill = isRagdoll ? '#4287d6' : isFold ? '#b57435' : isCloudCat ? '#8b5ea8' : '#3a2725';
    let eyesSvg = '';
    if (mood === 'happy' || mood === 'sparkle') {
      eyesSvg = `
        <path d="M53 79 Q61 68 69 79" fill="none" stroke="${stroke}" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M91 79 Q99 68 107 79" fill="none" stroke="${stroke}" stroke-width="3.6" stroke-linecap="round"/>
      `;
    } else if (mood === 'impatient') {
      eyesSvg = `
        <circle cx="61" cy="78" r="6.5" fill="${eyeFill}"/>
        <circle cx="63.5" cy="75.5" r="2.2" fill="#fff"/>
        <circle cx="99" cy="78" r="6.5" fill="${eyeFill}"/>
        <circle cx="101.5" cy="75.5" r="2.2" fill="#fff"/>
        <path d="M52 67 L70 72" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>
        <path d="M108 67 L90 72" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>
        <path d="M116 56 Q121 64 116 68 Q111 64 116 56 Z" fill="#8ad2fa" stroke="#539ac4" stroke-width="1.3"/>
      `;
    } else {
      // Big glossy kawaii eyes with double catchlights!
      eyesSvg = `
        <g>
          <circle cx="61" cy="78" r="7.4" fill="${eyeFill}"/>
          <circle cx="63.6" cy="75.2" r="2.9" fill="#ffffff"/>
          <circle cx="58.2" cy="81.2" r="1.4" fill="#ffffff" opacity="0.85"/>
          <circle cx="99" cy="78" r="7.4" fill="${eyeFill}"/>
          <circle cx="101.6" cy="75.2" r="2.9" fill="#ffffff"/>
          <circle cx="96.2" cy="81.2" r="1.4" fill="#ffffff" opacity="0.85"/>
        </g>
      `;
    }

    // 6. Nose & Cute Mouth (with happy little pink tongue on dogs!)
    const showTongue = !isCat && mood !== 'impatient' && (isCorgi || isGolden || isPom || isSamoyed || mood === 'happy' || mood === 'sparkle');
    const noseSvg = isCat
      ? `<path d="M76 83 Q80 81 84 83 L80 87 Z" fill="#f38b9c"/>`
      : `<ellipse cx="80" cy="84" rx="5.2" ry="3.8" fill="#46312e"/><ellipse cx="78.8" cy="82.8" rx="1.6" ry="0.9" fill="#fff" opacity="0.45"/>`;

    const mouthSvg = mood === 'impatient'
      ? `<path d="M74 94 Q80 89 86 94" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>`
      : `
        ${showTongue ? `<path d="M76 92 Q80 101 84 92 Z" fill="#ff8ea0" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>` : ''}
        <path d="M72 90 Q76 95 80 90 Q84 95 88 90" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      `;

    const whiskersSvg = isCat ? `
      <g stroke="${stroke}" stroke-width="1.9" stroke-linecap="round" opacity="0.48">
        <path d="M36 83 L49 85 M35 90 L48 90"/>
        <path d="M124 83 L111 85 M125 90 L112 90"/>
      </g>
    ` : '';

    // 7. Wet Droplets
    const wetSvg = mood === 'wet' ? `
      <path d="M43 44 Q38 53 43 57 Q48 53 43 44 Z" fill="#82d2fc" stroke="#4f99c4" stroke-width="1.3"/>
      <path d="M118 48 Q113 57 118 61 Q123 57 118 48 Z" fill="#82d2fc" stroke="#4f99c4" stroke-width="1.3"/>
      <path d="M80 34 Q77 40 80 43 Q83 40 80 34 Z" fill="#82d2fc" stroke="#4f99c4" stroke-width="1.1"/>
    ` : '';

    // 8. Sparkles for happy/finished
    const sparkleSvg = mood === 'sparkle' ? `
      <text x="18" y="42" font-size="16">✨</text>
      <text x="128" y="38" font-size="14">✦</text>
    ` : '';

    // 9. Cute Accessories
    let accSvg = '';
    if (accessory === 'acc_ribbon') {
      accSvg = `
        <g transform="translate(80, 42)">
          <path d="M-3 3 L-10 15 L-2 11 Z" fill="#ff7b8d" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M3 3 L10 15 L2 11 Z" fill="#ff7b8d" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M0 0 C-14 -12, -22 -4, -17 7 C-12 13, -4 6, 0 2 Z" fill="#ff8fa0" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M0 0 C14 -12, 22 -4, 17 7 C12 13, 4 6, 0 2 Z" fill="#ff8fa0" stroke="${stroke}" stroke-width="2.2"/>
          <circle cx="0" cy="1" r="5.2" fill="#ffd9df" stroke="${stroke}" stroke-width="2"/>
        </g>
      `;
    } else if (accessory === 'acc_scarf') {
      accSvg = `
        <path d="M50 107 Q80 120 110 107 L106 120 Q80 131 54 120 Z" fill="#f3827a" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M62 114 Q80 122 98 114" fill="none" stroke="#ffe4dc" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round"/>
        <path d="M88 116 L97 137 L82 136 Z" fill="#f3827a" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
      `;
    } else if (accessory === 'acc_glasses') {
      accSvg = `
        <g>
          <rect x="46" y="69" width="29" height="17" rx="8.5" fill="#3a2c3d" opacity="0.9" stroke="#f7c86f" stroke-width="2.6"/>
          <rect x="85" y="69" width="29" height="17" rx="8.5" fill="#3a2c3d" opacity="0.9" stroke="#f7c86f" stroke-width="2.6"/>
          <path d="M52 74 L58 72" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
          <path d="M91 74 L97 72" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
          <line x1="75" y1="76" x2="85" y2="76" stroke="#f7c86f" stroke-width="2.8"/>
        </g>
      `;
    } else if (accessory === 'acc_crown') {
      accSvg = `
        <g transform="translate(0, -2)">
          <path d="M58 45 L63 23 L73 35 L80 19 L87 35 L97 23 L102 45 Z" fill="#ffd966" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
          <circle cx="80" cy="36" r="3.4" fill="#ff778c"/>
          <circle cx="67" cy="38" r="2.2" fill="#7dc9f7"/>
          <circle cx="93" cy="38" r="2.2" fill="#7dc9f7"/>
        </g>
      `;
    }

    // Mochi chubby head path (wider squishy cheeks!)
    const headPath = 'M80 42 C108 42, 124 58, 124 80 C124 102, 106 114, 80 114 C54 114, 36 102, 36 80 C36 58, 52 42, 80 42 Z';

    return `
      <svg viewBox="0 0 160 160" width="100%" height="100%" aria-label="${pet.name}" role="img">
        <defs>
          <clipPath id="headClip_${uid}">
            <path d="${headPath}"/>
          </clipPath>
          <radialGradient id="headGlow_${uid}" cx="35%" cy="28%" r="70%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Ground shadow -->
        <ellipse cx="80" cy="148" rx="44" ry="8" fill="#c99e97" opacity="0.26"/>

        <!-- Tail -->
        ${tailSvg}

        <!-- Chibi sitting body -->
        <path d="M50 114 C46 134, 54 146, 80 146 C106 146, 114 134, 110 114 Z" fill="${fur}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="80" cy="130" rx="18" ry="13" fill="${accent}" opacity="0.9"/>

        <!-- Fluffy neck ruff (if any) -->
        ${fluffBackSvg}

        <!-- Cute stubby paws with little toe lines -->
        <g>
          <ellipse cx="63" cy="143" rx="11.5" ry="8" fill="${accent}" stroke="${stroke}" stroke-width="2.8"/>
          <path d="M60 143 L60 148 M65 143 L65 148" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
          <ellipse cx="97" cy="143" rx="11.5" ry="8" fill="${accent}" stroke="${stroke}" stroke-width="2.8"/>
          <path d="M95 143 L95 148 M100 143 L100 148" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
        </g>

        <!-- Ears -->
        ${earsSvg}

        <!-- Chubby Mochi Head -->
        <path d="${headPath}" fill="${fur}"/>
        <g clip-path="url(#headClip_${uid})">
          ${markingsSvg}
          <path d="${headPath}" fill="url(#headGlow_${uid})"/>
        </g>
        <path d="${headPath}" fill="none" stroke="${stroke}" stroke-width="3.1" stroke-linejoin="round"/>

        <!-- Top fluff -->
        ${fluffTopSvg}

        <!-- Rosy Kawaii Blush Cheeks -->
        <ellipse cx="49" cy="89" rx="8.5" ry="4.8" fill="#ff96a8" opacity="0.58"/>
        <ellipse cx="111" cy="89" rx="8.5" ry="4.8" fill="#ff96a8" opacity="0.58"/>
        <path d="M46 89 L48 86 M50 89 L52 86 M108 89 L110 86 M112 89 L114 86" stroke="#f06e84" stroke-width="1.2" stroke-linecap="round" opacity="0.5"/>

        <!-- Face -->
        ${eyesSvg}
        ${noseSvg}
        ${mouthSvg}
        ${whiskersSvg}
        ${wetSvg}
        ${sparkleSvg}
        ${accSvg}
      </svg>
    `;
  }
};
