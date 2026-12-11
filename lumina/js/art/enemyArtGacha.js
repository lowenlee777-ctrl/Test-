// enemyArtGacha — drawings for 40 more Nullborn enemies.
// They are not in any stage yet (stages.json is unchanged), but BootScene loads their
// pictures so they are ready for later stages. Same 120 x 120 grid and style as enemyArt.js:
// dark outline, facing LEFT, red glowing eyes.
//
// enemyArt.js imports GACHA_ENEMY_ART and ENEMY_DEFS from here.

const O = 'stroke="#0b0f14" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const EYE = '#ff4f5e';
const SHADOW = '<ellipse cx="60" cy="110" rx="32" ry="5" fill="#000" opacity=".35"/>';
const BIG_SHADOW = '<ellipse cx="60" cy="111" rx="46" ry="6" fill="#000" opacity=".4"/>';
// Flyers cast a small faint shadow far below them.
const SKY_SHADOW = '<ellipse cx="60" cy="110" rx="16" ry="3" fill="#000" opacity=".25"/>';

// A red glowing eye: dark socket, red pupil, small highlight.
const eye = (cx, cy, r = 4) =>
  `<circle cx="${cx}" cy="${cy}" r="${r + 2}" fill="#1a1012"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${EYE}" stroke="none"/><circle cx="${cx - r / 3}" cy="${cy - r / 3}" r="${r / 3}" fill="#ffd0d4" stroke="none"/>`;

// A plain red dot eye (no socket), for small faces.
const dot = (cx, cy, r = 2.6) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${EYE}" stroke="none"/>`;

// Thick two-tone leg lines (outline + color), like the existing enemies.
const limbs = (d, color, width = 6) =>
  `<path d="${d}" fill="none" stroke-width="${width}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width - 3}"/>`;

// Color gradients for these drawings.
export const ENEMY_DEFS = `<defs>
  <radialGradient id="n-void" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#000000"/><stop offset=".6" stop-color="#2a1840"/><stop offset="1" stop-color="#6a3fb0" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="n-ember" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#ff7a3a"/><stop offset="1" stop-color="#b5262a"/>
  </radialGradient>
  <linearGradient id="n-jelly" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ff9ad0"/><stop offset="1" stop-color="#8a3a9a"/>
  </linearGradient>
</defs>`;

export const GACHA_ENEMY_ART = {
  // ===================== MECH =====================

  // A beetle-shaped tank. Riveted shell, horn in front.
  'bolt-beetle': `${SHADOW}<g ${O}>
    ${limbs('M40 84 L30 104 M56 88 L52 106 M72 88 L76 106 M88 84 L98 104', '#4a4f57')}
    <path d="M26 84 Q26 46 64 42 Q100 44 102 84Z" fill="#5a6a7a"/>
    <path d="M64 42 L64 84" fill="none" stroke="#3a4552" stroke-width="2.5"/>
    <g fill="#c9d3dd" stroke="none"><circle cx="42" cy="62" r="2.4"/><circle cx="52" cy="52" r="2.4"/><circle cx="78" cy="52" r="2.4"/><circle cx="88" cy="64" r="2.4"/><circle cx="46" cy="76" r="2.4"/><circle cx="84" cy="76" r="2.4"/></g>
    <path d="M28 72 L12 70 L18 84 L30 84Z" fill="#3a4552"/>
    <path d="M14 72 L4 52 L18 64Z" fill="#9aa6b2"/>
    ${eye(22, 76, 3)}</g>`,

  // A drill-nosed digging machine with tracks.
  'drill-mole': `${SHADOW}<g ${O}>
    <rect x="34" y="92" width="64" height="16" rx="8" fill="#3a3f47"/>
    <circle cx="44" cy="100" r="4" fill="#6b7480"/><circle cx="66" cy="100" r="4" fill="#6b7480"/><circle cx="88" cy="100" r="4" fill="#6b7480"/>
    <path d="M36 92 Q34 56 66 52 Q100 54 100 92Z" fill="#c49a3a"/>
    <path d="M50 60 h32 M44 72 h48" fill="none" stroke="#8a6a2a" stroke-width="2"/>
    <path d="M38 64 L4 76 L38 88Z" fill="#b7c0ca"/>
    <path d="M30 67 L32 85 M20 71 L22 81 M12 74 L13 78" fill="none" stroke="#6b7480" stroke-width="2"/>
    <rect x="60" y="40" width="16" height="14" rx="3" fill="#3a3f47"/>
    ${eye(68, 47, 3.4)}
    <path d="M94 60 L104 52 L108 58" fill="none" stroke="#6b7480" stroke-width="3"/></g>`,

  // A buzzsaw on one wheel, with a little engine on top.
  'saw-wheel': `${SHADOW}
    <path d="M86 70 h20 M90 82 h22 M88 94 h16" stroke="#c8d4e0" stroke-width="2" opacity=".5"/>
    <g ${O}>
    <path d="M58 46 l6 -8 l4 9 l9 -4 l-1 10 l10 1 l-6 8 l8 6 l-9 4 l4 9 l-10 -1 l-1 10 l-8 -6 l-6 8 l-4 -9 l-9 4 l1 -10 l-10 -1 l6 -8 l-8 -6 l9 -4 l-4 -9 l10 1Z" fill="#c9d3dd" transform="translate(-4 24)"/>
    <circle cx="58" cy="84" r="12" fill="#6b7480"/>
    <circle cx="58" cy="84" r="4" fill="#3a3f47"/>
    <path d="M58 84 L72 52" fill="none" stroke-width="5"/><path d="M58 84 L72 52" fill="none" stroke="#8a2f2f" stroke-width="2.5"/>
    <rect x="58" y="36" width="30" height="18" rx="4" fill="#8a2f2f"/>
    <path d="M88 40 h8 M88 46 h10" fill="none" stroke="#3a3f47" stroke-width="3"/>
    ${eye(64, 44, 3.4)}</g>`,

  // A goat-shaped machine with two piston horns.
  'piston-ram': `${SHADOW}<g ${O}>
    ${limbs('M44 80 L40 106 M56 82 L56 106 M82 80 L84 106 M94 78 L98 104', '#5a4a40')}
    <rect x="40" y="56" width="60" height="28" rx="10" fill="#8a7a6a"/>
    <path d="M60 58 v24 M76 58 v24" fill="none" stroke="#6a5a4a" stroke-width="2"/>
    <path d="M18 52 L42 50 L46 72 L22 76 L14 66Z" fill="#9a8a7a"/>
    <rect x="18" y="34" width="22" height="8" rx="2" fill="#c9d3dd" transform="rotate(-20 29 38)"/>
    <rect x="6" y="38" width="16" height="6" rx="2" fill="#6b7480" transform="rotate(-20 14 41)"/>
    <path d="M30 48 Q36 32 46 36" fill="none" stroke="#c9d3dd" stroke-width="4"/>
    ${eye(26, 60, 3)}
    <path d="M16 72 l2 4 M22 74 l1 5" fill="none" stroke-width="2"/>
    <path d="M100 62 L110 54" fill="none" stroke-width="3"/></g>`,

  // A slow tortoise with a gun turret on its shell.
  'tank-tortoise': `${BIG_SHADOW}<g ${O}>
    ${limbs('M34 90 L30 108 M54 94 L52 108 M76 94 L78 108 M94 90 L98 108', '#5a6a4a', 9)}
    <path d="M24 92 Q24 52 62 48 Q100 52 102 92Z" fill="#6a7a4a"/>
    <path d="M40 60 L52 76 L72 76 L84 60 M52 76 L46 92 M72 76 L78 92 M30 78 L52 76 M72 76 L96 78" fill="none" stroke="#4a5a32" stroke-width="2"/>
    <rect x="46" y="32" width="32" height="18" rx="5" fill="#4a4f57"/>
    <rect x="8" y="36" width="40" height="8" rx="2" fill="#3a3f47"/>
    <rect x="4" y="34" width="6" height="12" rx="2" fill="#2c3036"/>
    <path d="M24 82 Q8 82 8 72 Q10 62 24 66Z" fill="#7a8a5a"/>
    ${eye(14, 71, 3)}
    <path d="M102 86 L112 90" fill="none" stroke-width="3"/></g>`,

  // A segmented robot snake with sparking fangs.
  'coil-serpent': `${SHADOW}<g ${O}>
    <circle cx="100" cy="96" r="8" fill="#5a6a7a"/><circle cx="86" cy="98" r="9" fill="#6a7a8a"/><circle cx="70" cy="96" r="10" fill="#5a6a7a"/>
    <circle cx="56" cy="88" r="10" fill="#6a7a8a"/><circle cx="48" cy="74" r="10" fill="#5a6a7a"/>
    <path d="M70 90 v12 M86 92 v12" fill="none" stroke="#ffd23a" stroke-width="2"/>
    <path d="M18 54 Q20 40 38 40 Q56 42 56 56 Q54 68 38 68 Q24 68 18 54Z" fill="#7a8a9a"/>
    <path d="M18 58 L34 60" fill="none"/>
    <path d="M22 60 l2 6 M28 60 l2 6" fill="none" stroke="#e6edf3" stroke-width="2"/>
    ${eye(30, 50, 3)}
    <path d="M14 64 l-6 4 l4 2 l-6 4" fill="none" stroke="#ffe066" stroke-width="2.5"/>
    <path d="M46 40 L50 30" fill="none" stroke-width="2"/><circle cx="50" cy="28" r="2.5" fill="${EYE}"/></g>`,

  // A walking furnace with a glowing grate for a mouth.
  'forge-golem': `${SHADOW}
    <path d="M58 20 q-6 -8 0 -16 M70 22 q-4 -6 2 -12" fill="none" stroke="#8a8f96" stroke-width="3" opacity=".6"/>
    <g ${O}>
    ${limbs('M48 90 L44 108 M76 90 L80 108', '#3a3036', 10)}
    <path d="M30 40 h60 l4 54 h-68Z" fill="#4a3f3a"/>
    <rect x="34" y="54" width="34" height="28" rx="4" fill="url(#n-ember)"/>
    <path d="M34 62 h34 M34 70 h34 M34 78 h34 M42 54 v28 M51 54 v28 M60 54 v28" fill="none" stroke="#2a2022" stroke-width="2"/>
    <rect x="52" y="24" width="14" height="18" fill="#3a3036"/>
    <rect x="36" y="42" width="30" height="8" rx="3" fill="#1a1012"/>
    <rect x="40" y="44" width="8" height="4" rx="1" fill="${EYE}" stroke="none"/><rect x="54" y="44" width="8" height="4" rx="1" fill="${EYE}" stroke="none"/>
    <path d="M30 56 L16 76 L22 84" fill="none" stroke-width="9"/><path d="M30 56 L16 76 L22 84" fill="none" stroke="#5a4f4a" stroke-width="6"/>
    <path d="M90 56 L102 76" fill="none" stroke-width="9"/><path d="M90 56 L102 76" fill="none" stroke="#5a4f4a" stroke-width="6"/></g>`,

  // A broken harbor crane on legs, swinging a hook.
  'crane-claw': `${BIG_SHADOW}<g ${O}>
    ${limbs('M70 76 L62 108 M88 76 L96 108', '#c49a1a', 8)}
    <rect x="60" y="58" width="36" height="22" rx="3" fill="#d9a81e"/>
    <rect x="64" y="62" width="14" height="10" rx="2" fill="#1a1012"/>
    <rect x="67" y="65" width="8" height="4" fill="${EYE}" stroke="none"/>
    <path d="M78 58 L28 14 M84 58 L34 14" fill="none" stroke-width="5"/><path d="M78 58 L28 14 M84 58 L34 14" fill="none" stroke="#e0b030" stroke-width="2.5"/>
    <path d="M36 28 L42 22 M48 38 L54 32 M60 48 L66 42" fill="none" stroke="#c49a1a" stroke-width="2"/>
    <path d="M30 14 V64" fill="none" stroke="#3a3f47" stroke-width="1.8"/>
    <path d="M30 64 q-10 2 -8 12 q2 8 10 6" fill="none" stroke="#6b7480" stroke-width="5"/>
    <path d="M96 64 h10 v12 h-10" fill="#6b7480"/></g>`,

  // An eight-legged robot spider made of gears.
  'gear-spider': `${SHADOW}<g ${O}>
    ${limbs('M50 72 L30 56 L18 104 M56 76 L40 70 L34 106 M70 76 L82 70 L88 106 M76 72 L94 56 L104 104', '#4a4f57', 5)}
    ${limbs('M52 74 L24 80 L12 102 M74 74 L100 80 L112 102', '#4a4f57', 5)}
    <circle cx="66" cy="70" r="16" fill="#8a7a5a"/>
    <path d="M66 50 v4 M66 86 v4 M46 70 h4 M82 70 h4 M52 56 l3 3 M80 56 l-3 3 M52 84 l3 -3 M80 84 l-3 -3" fill="none" stroke="#8a7a5a" stroke-width="5"/>
    <circle cx="66" cy="70" r="6" fill="#4a4f57"/>
    <circle cx="44" cy="70" r="10" fill="#9aa4b0"/>
    ${dot(40, 67, 2.2)}${dot(46, 66, 2.2)}${dot(38, 73, 1.8)}${dot(44, 73, 1.8)}</g>`,

  // Three camera heads stacked on a pole, firing lasers.
  'sentry-totem': `${SHADOW}
    <path d="M18 34 L0 34 M16 58 L0 60" stroke="${EYE}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <g ${O}>
    <path d="M46 108 L60 90 L74 108Z" fill="#4a4f57"/>
    <rect x="56" y="20" width="8" height="74" fill="#6b7480"/>
    <rect x="24" y="24" width="38" height="20" rx="5" fill="#9aa6b2"/>
    <rect x="30" y="48" width="38" height="20" rx="5" fill="#8a96a3"/>
    <rect x="26" y="72" width="38" height="20" rx="5" fill="#9aa6b2"/>
    ${eye(30, 34, 4)}${eye(36, 58, 4)}${eye(32, 82, 4)}
    <path d="M60 20 V8 M54 8 h12" fill="none" stroke-width="2.5"/><circle cx="60" cy="6" r="2.4" fill="${EYE}"/></g>`,

  // ===================== MUTANT =====================

  // A puffed-up toad covered in glowing blisters.
  'blister-toad': `${SHADOW}<g ${O}>
    <path d="M86 92 Q104 96 104 108 H80Z M44 96 Q30 100 30 108 H52Z" fill="#6a8a3a"/>
    <path d="M24 82 Q22 48 60 46 Q100 48 98 86 Q96 104 60 104 Q26 104 24 82Z" fill="#8aaa4a"/>
    <circle cx="70" cy="62" r="6" fill="#d8ff6b"/><circle cx="84" cy="76" r="5" fill="#d8ff6b"/><circle cx="58" cy="80" r="4" fill="#d8ff6b"/><circle cx="80" cy="56" r="3" fill="#d8ff6b"/>
    <path d="M24 78 Q40 90 58 80" fill="none"/>
    <path d="M24 80 Q36 98 54 88" fill="#e0d070"/>
    <circle cx="32" cy="50" r="9" fill="#8aaa4a"/><circle cx="50" cy="46" r="9" fill="#8aaa4a"/>
    ${dot(31, 49, 4)}${dot(49, 45, 4)}
    <path d="M20 80 q-6 2 -10 8" fill="none" stroke="#b8e04a" stroke-width="3"/></g>`,

  // A fat leech, swollen with stolen blood.
  'bile-leech': `${SHADOW}<g ${O}>
    <path d="M18 70 Q20 52 42 52 Q70 48 92 66 Q108 80 102 96 Q90 108 60 104 Q26 102 18 84Z" fill="#6a3a4a"/>
    <path d="M40 54 Q38 80 44 104 M60 50 Q58 78 64 104 M80 56 Q78 80 84 100" fill="none" stroke="#4a2232" stroke-width="2"/>
    <path d="M60 72 q8 -4 14 2" fill="none" stroke="#d8ff6b" stroke-width="2" opacity=".8"/>
    <ellipse cx="18" cy="76" rx="8" ry="11" fill="#8a4a5a"/>
    <circle cx="15" cy="76" r="5" fill="#1a1012"/>
    <path d="M12 72 l2 2 M12 80 l2 -2 M18 72 l-1 2 M18 80 l-1 -2" fill="none" stroke="#e6dccb" stroke-width="1.4"/>
    ${dot(26, 62, 2.6)}${dot(32, 58, 2)}</g>`,

  // A walking mushroom that sheds spores.
  'spore-puff': `${SHADOW}
    <circle cx="20" cy="30" r="2.4" fill="#d8c0ff" opacity=".8"/><circle cx="12" cy="44" r="1.8" fill="#d8c0ff" opacity=".7"/><circle cx="28" cy="18" r="1.6" fill="#d8c0ff" opacity=".6"/><circle cx="100" cy="26" r="2" fill="#d8c0ff" opacity=".6"/>
    <g ${O}>
    ${limbs('M52 92 L48 108 M68 92 L72 108', '#c9b8a0')}
    <path d="M46 62 h28 l4 34 h-36Z" fill="#e6dccb"/>
    <path d="M18 64 Q18 28 60 24 Q102 28 102 64 Q60 74 18 64Z" fill="#8a4ab0"/>
    <circle cx="40" cy="44" r="6" fill="#d8c0ff"/><circle cx="64" cy="36" r="5" fill="#d8c0ff"/><circle cx="84" cy="48" r="5" fill="#d8c0ff"/><circle cx="56" cy="56" r="3.5" fill="#d8c0ff"/>
    <path d="M26 64 v4 M38 66 v4 M82 66 v4 M94 64 v4" fill="none" stroke="#5a2a7a" stroke-width="2"/>
    ${dot(52, 76)}${dot(62, 76)}
    <path d="M52 86 q6 -4 12 0" fill="none"/></g>`,

  // A mutant walrus with cracked tusks, sliding on its belly.
  'tusk-seal': `${BIG_SHADOW}<g ${O}>
    <path d="M100 96 L118 84 L114 104Z" fill="#7a5a4a"/>
    <path d="M24 72 Q24 44 50 42 Q84 42 100 70 Q110 100 80 106 Q40 108 26 96Z" fill="#9a7a62"/>
    <path d="M44 56 q8 -4 14 2 M70 60 q8 -4 14 2" fill="none" stroke="#6bffb0" stroke-width="1.8" opacity=".7"/>
    <path d="M50 96 Q44 108 30 108 Q40 100 40 92Z" fill="#7a5a4a"/>
    <ellipse cx="28" cy="70" rx="14" ry="12" fill="#b08a70"/>
    <path d="M20 76 L16 100 L24 80 M32 78 L30 104 L36 80" fill="#f0e6d0"/>
    <path d="M18 92 l4 -2" fill="none" stroke-width="1.6"/>
    <path d="M14 70 h6 M14 74 h6" fill="none" stroke="#5a3a2a" stroke-width="1.4"/>
    ${dot(24, 62, 3)}${dot(34, 62, 3)}</g>`,

  // A wriggling ball of thousands of mutant krill.
  'krill-knot': `${SHADOW}<g ${O}>
    <circle cx="60" cy="76" r="28" fill="#e86a5a"/>
    <g fill="none" stroke="#b8402e" stroke-width="2">
      <path d="M40 66 q6 -6 12 0 M60 58 q6 -6 12 0 M70 76 q6 -6 12 0 M44 84 q6 -6 12 0 M58 94 q6 -6 12 0 M36 76 q4 -4 8 0"/>
    </g>
    <path d="M32 64 l-10 -6 M30 82 l-12 2 M48 50 l-6 -10 M84 56 l6 -8 M88 80 l12 2 M74 100 l6 8 M44 100 l-6 8" fill="none" stroke="#e86a5a" stroke-width="3"/>
    ${dot(42, 70, 2)}${dot(52, 64, 2)}${dot(46, 78, 2)}${dot(64, 70, 2)}${dot(58, 82, 2)}${dot(74, 66, 2)}${dot(36, 74, 2)}</g>`,

  // A rolling sea urchin with poison spines.
  'thorn-urchin': `${SHADOW}<g ${O}>
    <g fill="none" stroke="#3a1a4a" stroke-width="3">
      <path d="M60 78 L60 30 M60 78 L28 44 M60 78 L18 78 M60 78 L28 108 M60 78 L92 44 M60 78 L102 78 M60 78 L92 108 M60 78 L44 34 M60 78 L76 34 M60 78 L20 60 M60 78 L100 60"/>
    </g>
    <circle cx="28" cy="44" r="2.4" fill="#d8ff6b"/><circle cx="60" cy="30" r="2.4" fill="#d8ff6b"/><circle cx="92" cy="44" r="2.4" fill="#d8ff6b"/><circle cx="18" cy="78" r="2.4" fill="#d8ff6b"/><circle cx="102" cy="78" r="2.4" fill="#d8ff6b"/>
    <circle cx="60" cy="78" r="22" fill="#6a2a7a"/>
    <path d="M44 70 q16 -12 32 0" fill="none" stroke="#8a4a9a" stroke-width="2"/>
    ${eye(50, 80, 3.4)}${eye(66, 80, 3)}</g>`,

  // A three-headed swamp beast. Heads on long necks.
  'mire-hydra': `${BIG_SHADOW}<g ${O}>
    ${limbs('M54 92 L48 108 M84 92 L90 108', '#3a5a3a', 10)}
    <path d="M40 92 Q36 64 64 60 Q100 60 104 88 Q100 100 70 100 Q44 100 40 92Z" fill="#4a7a4a"/>
    <path d="M104 84 Q116 88 116 100" fill="none" stroke-width="6"/><path d="M104 84 Q116 88 116 100" fill="none" stroke="#4a7a4a" stroke-width="3"/>
    ${limbs('M52 66 Q34 50 26 28 M60 62 Q52 44 54 18 M72 62 Q80 46 82 30', '#5a8a5a', 9)}
    <ellipse cx="22" cy="28" rx="12" ry="8" fill="#6a9a5a"/><ellipse cx="48" cy="16" rx="12" ry="8" fill="#6a9a5a"/><ellipse cx="80" cy="28" rx="11" ry="7" fill="#6a9a5a"/>
    ${dot(18, 25)}${dot(44, 13)}${dot(76, 25)}
    <path d="M10 30 h8 M36 18 h8 M69 30 h7" fill="none" stroke="#e6dccb" stroke-width="1.6"/>
    <path d="M58 76 q6 -4 12 0 M76 80 q6 -4 12 0" fill="none" stroke="#6bffb0" stroke-width="1.8" opacity=".7"/></g>`,

  // A long worm with a round mouth full of teeth.
  'lamprey-worm': `${SHADOW}<g ${O}>
    <path d="M28 66 Q40 50 60 60 Q80 72 92 62 Q108 52 112 70 Q114 90 96 98 Q78 104 64 92 Q48 80 34 92 Q22 90 28 66Z" fill="#7a6a8a"/>
    <path d="M50 58 v28 M66 64 v28 M82 68 v28 M98 60 v34" fill="none" stroke="#5a4a6a" stroke-width="2"/>
    <circle cx="22" cy="74" r="16" fill="#9a8aaa"/>
    <circle cx="18" cy="76" r="10" fill="#3a1020"/>
    <path d="M18 66 l1 4 M10 70 l3 3 M8 78 l4 0 M12 85 l3 -3 M18 86 l1 -4 M26 82 l-3 -2 M27 72 l-3 2" fill="none" stroke="#f0e6d0" stroke-width="2"/>
    ${dot(30, 62, 2.4)}${dot(36, 66, 2)}</g>`,

  // A bear grown over with green mold.
  'mold-bear': `${BIG_SHADOW}<g ${O}>
    ${limbs('M44 88 L40 108 M62 92 L60 108 M84 90 L86 108 M98 86 L102 108', '#4a3a2a', 11)}
    <path d="M30 72 Q30 44 64 42 Q102 44 104 76 Q104 96 70 96 Q34 96 30 72Z" fill="#6a4a32"/>
    <path d="M50 46 Q60 40 70 48 Q80 40 92 50 Q98 62 86 62 Q76 70 64 60 Q52 66 46 56Z" fill="#7aaa4a"/>
    <path d="M70 80 q8 -6 18 0 q-6 8 -18 0Z" fill="#7aaa4a"/>
    <circle cx="58" cy="54" r="2" fill="#d8ff6b" stroke="none"/><circle cx="84" cy="56" r="1.6" fill="#d8ff6b" stroke="none"/>
    <ellipse cx="24" cy="60" rx="16" ry="14" fill="#7a5a3a"/>
    <circle cx="30" cy="46" r="5" fill="#6a4a32"/>
    <path d="M10 64 Q14 72 22 70" fill="none"/>
    <circle cx="10" cy="62" r="3" fill="#1a1012"/>
    ${dot(22, 56, 3)}
    <path d="M14 70 l2 3 l2 -3 l2 3" fill="none" stroke="#f0e6d0" stroke-width="1.4"/></g>`,

  // A huge jellyfish dragging itself along on stinging arms.
  'jelly-tyrant': `${BIG_SHADOW}
    <g fill="none" stroke="#c94a9a" stroke-width="3" opacity=".8">
      <path d="M36 66 Q30 88 18 108 M48 70 Q46 90 40 108 M60 70 Q62 90 60 108 M72 70 Q78 90 84 108 M84 66 Q94 88 104 108"/>
    </g>
    <g ${O}>
    <path d="M20 66 Q18 22 60 20 Q102 22 100 66 Q90 72 80 66 Q70 74 60 66 Q50 74 40 66 Q30 72 20 66Z" fill="url(#n-jelly)" opacity=".92"/>
    <path d="M36 34 Q48 26 60 26" fill="none" stroke="#ffe0f0" stroke-width="3"/>
    <circle cx="70" cy="44" r="6" fill="#ffd0ea" opacity=".7"/><circle cx="82" cy="52" r="4" fill="#ffd0ea" opacity=".7"/>
    ${eye(40, 46, 4)}${eye(56, 48, 3)}
    <path d="M40 58 q8 4 16 0" fill="none"/></g>`,

  // ===================== VOID =====================

  // A floating mask with nothing behind it.
  'blank-mask': `<ellipse cx="60" cy="110" rx="16" ry="3" fill="#000" opacity=".3"/>
    <path d="M60 24 Q92 26 90 60 Q88 92 60 100 Q32 92 30 60 Q28 26 60 24Z" fill="url(#n-void)" opacity=".9"/>
    <g ${O}>
    <path d="M60 30 Q84 32 82 58 Q80 84 60 90 Q40 84 38 58 Q36 32 60 30Z" fill="#e6e2ea"/>
    <path d="M42 54 q8 -6 14 0 q-6 6 -14 0Z M64 54 q8 -6 14 0 q-6 6 -14 0Z" fill="#0b0f14"/>
    ${dot(48, 54, 2.4)}${dot(70, 54, 2.4)}
    <path d="M52 76 h16" fill="none"/>
    <path d="M60 30 v-6 M56 92 l-4 8 M66 92 l2 10" fill="none" stroke="#c9a2ff" stroke-width="2"/></g>
    <rect x="20" y="50" width="10" height="4" fill="#6a3fb0"/><rect x="90" y="70" width="12" height="4" fill="#6a3fb0"/><rect x="14" y="70" width="6" height="3" fill="#c9a2ff"/>`,

  // A rat made of blocky broken pixels.
  'pixel-rat': `${SHADOW}
    <g stroke="#0b0f14" stroke-width="1.5">
    <rect x="40" y="70" width="40" height="24" fill="#5a4a7a"/><rect x="48" y="62" width="28" height="8" fill="#5a4a7a"/>
    <rect x="24" y="74" width="16" height="16" fill="#6a5a8a"/><rect x="16" y="80" width="8" height="8" fill="#6a5a8a"/>
    <rect x="12" y="82" width="4" height="4" fill="#ff9ad0"/>
    <rect x="28" y="66" width="8" height="8" fill="#8a7aaa"/>
    <rect x="28" y="78" width="4" height="4" fill="${EYE}"/>
    <rect x="44" y="94" width="6" height="10" fill="#4a3a6a"/><rect x="70" y="94" width="6" height="10" fill="#4a3a6a"/>
    <rect x="80" y="82" width="8" height="4" fill="#ff9ad0"/><rect x="88" y="78" width="8" height="4" fill="#ff9ad0"/><rect x="96" y="74" width="8" height="4" fill="#ff9ad0"/>
    </g>
    <rect x="84" y="62" width="10" height="5" fill="#c9a2ff"/><rect x="56" y="54" width="6" height="4" fill="#6a3fb0"/><rect x="34" y="96" width="8" height="3" fill="#c9a2ff"/>
    <rect x="44" y="76" width="30" height="3" fill="#0b1016"/>`,

  // A big mouth with an antenna that eats radio signals.
  'signal-eater': `${SHADOW}
    <path d="M14 30 q6 -6 12 0 M8 24 q12 -12 24 0" fill="none" stroke="#7fe3ff" stroke-width="2" opacity=".5" stroke-dasharray="3 3"/>
    <g ${O}>
    ${limbs('M52 88 L46 108 M74 88 L80 108', '#2a1f42', 8)}
    <path d="M24 64 Q24 34 62 32 Q98 34 98 66 Q98 92 62 94 Q26 92 24 64Z" fill="#3a2a5a"/>
    <path d="M24 62 Q40 84 72 78 L72 66 Q44 70 24 62Z" fill="#1a0a20"/>
    <path d="M30 66 l4 6 l4 -6 l4 7 l4 -7 l4 7 l4 -7 l4 6 l4 -6 l4 6" fill="#f0e6d0" stroke-width="1.4"/>
    ${eye(50, 46, 4)}
    <path d="M78 34 L84 12" fill="none" stroke-width="3"/>
    <path d="M76 12 h16 M78 6 h12" fill="none" stroke-width="2.5"/>
    <circle cx="84" cy="12" r="2.4" fill="${EYE}"/></g>`,

  // An empty suit of armor still standing guard. Nothing inside the helmet but two red eyes.
  'husk-warden': `${SHADOW}<g ${O}>
    ${limbs('M50 88 L46 108 M72 88 L76 108', '#3a3a4a', 10)}
    <path d="M38 54 h46 l4 38 h-54Z" fill="#4a4a5a"/>
    <path d="M38 66 h50 M40 78 h48" fill="none" stroke="#2a2a3a" stroke-width="2"/>
    <path d="M30 54 Q34 44 44 48 L44 60 L30 62Z M84 48 Q94 44 96 54 L94 62 L84 60Z" fill="#5a5a6a"/>
    <path d="M44 22 Q44 14 60 14 Q76 14 76 22 V48 H44Z" fill="#5a5a6a"/>
    <rect x="44" y="30" width="32" height="6" fill="#0b0f14"/>
    ${dot(52, 33, 2)}${dot(62, 33, 2)}
    <path d="M60 14 Q66 4 76 8" fill="none" stroke="#6a3fb0" stroke-width="3"/>
    <path d="M28 60 L22 24" fill="none" stroke-width="4"/><path d="M28 60 L22 24" fill="none" stroke="#8a8a9a" stroke-width="2"/>
    <path d="M18 26 L22 12 L26 26Z" fill="#9a9aaa"/></g>
    <rect x="86" y="80" width="14" height="5" fill="#6a3fb0"/><rect x="20" y="92" width="10" height="4" fill="#c9a2ff"/>`,

  // A floating cube that only says ERROR.
  'error-cube': `<ellipse cx="60" cy="110" rx="18" ry="4" fill="#000" opacity=".3"/>
    <g ${O}>
    <path d="M32 40 L62 28 L92 40 L92 78 L62 92 L32 78Z" fill="#3a2a5a"/>
    <path d="M32 40 L62 52 L92 40 M62 52 V92" fill="none" stroke="#1a0a30"/>
    <path d="M32 40 L62 28 L92 40 L62 52Z" fill="#5a3f8a"/>
    <path d="M36 46 L58 55 L58 82 L36 74Z" fill="#1a0a20"/>
    <text x="47" y="66" font-family="Consolas, monospace" font-size="6.5" fill="${EYE}" stroke="none" text-anchor="middle" transform="skewY(22) translate(0 -18)">ERROR</text>
    ${dot(42, 54, 2.4)}${dot(52, 58, 2.4)}
    <path d="M78 54 v10 M78 68 v2" fill="none" stroke="#ffd23a" stroke-width="3"/></g>
    <rect x="96" y="50" width="10" height="5" fill="#6a3fb0"/><rect x="14" y="62" width="12" height="4" fill="#c9a2ff"/><rect x="70" y="98" width="8" height="4" fill="#6a3fb0"/>`,

  // A giant hand reaching out of a crack in the world.
  'rift-hand': `<path d="M78 108 L84 80 L96 70 L92 50 L104 30 L98 12" fill="none" stroke="#c9a2ff" stroke-width="3"/>
    <path d="M78 108 L84 80 L96 70 L92 50 L104 30 L98 12 L112 30 L106 52 L110 72 L96 84 L92 108Z" fill="#0b0412"/>
    ${SHADOW}<g ${O}>
    <path d="M98 66 Q80 62 66 66 L60 74" fill="none" stroke-width="16"/><path d="M98 66 Q80 62 66 66 L60 74" fill="none" stroke="#2a1f42" stroke-width="12"/>
    <path d="M64 56 Q44 52 30 56 Q22 60 26 66 L40 66 Q30 72 34 78 L48 76 Q40 84 46 88 L60 84 Q56 92 62 94 L70 88 Q78 80 74 68Z" fill="#3a2a5a"/>
    <path d="M30 56 L18 58 M26 66 L14 68 M34 78 L22 82 M46 88 L38 96" fill="none" stroke-width="6"/>
    <path d="M30 56 L18 58 M26 66 L14 68 M34 78 L22 82 M46 88 L38 96" fill="none" stroke="#3a2a5a" stroke-width="3"/>
    ${eye(54, 68, 4)}</g>`,

  // A dark mirror copy of an Echo: same shape as a person, but reversed and with red eyes.
  'mirror-twin': `${SHADOW}
    <rect x="70" y="20" width="40" height="88" rx="4" fill="none" stroke="#c9a2ff" stroke-width="2" opacity=".6"/>
    <path d="M78 28 L102 52 M80 60 L104 84" stroke="#c9a2ff" stroke-width="1.4" opacity=".5"/>
    <g ${O}>
    ${limbs('M54 90 L52 108 M68 90 L70 108', '#1d1530', 9)}
    <path d="M42 62 h36 l4 32 h-44Z" fill="#2a1f42"/>
    <path d="M42 62 L78 94 M78 62 L42 94" fill="none" stroke="#6a3fb0" stroke-width="1.6"/>
    <circle cx="61" cy="46" r="14" fill="#3a2f52"/>
    <path d="M47 42 Q48 28 61 28 Q74 28 75 42 Q66 36 47 42Z" fill="#1d1530"/>
    ${dot(55, 48)}${dot(66, 48)}
    <path d="M56 55 q5 -3 10 0" fill="none"/>
    <path d="M42 68 L26 76" fill="none" stroke-width="7"/><path d="M42 68 L26 76" fill="none" stroke="#2a1f42" stroke-width="4"/>
    <circle cx="22" cy="78" r="6" fill="#3a2f52"/></g>`,

  // A snake made of scrolling ones and zeros.
  'cipher-snake': `${SHADOW}
    <path d="M22 54 Q40 40 50 60 Q60 82 78 74 Q96 66 100 86 Q102 102 82 104" fill="none" stroke="#0b0f14" stroke-width="16" stroke-linecap="round"/>
    <path d="M22 54 Q40 40 50 60 Q60 82 78 74 Q96 66 100 86 Q102 102 82 104" fill="none" stroke="#2a1840" stroke-width="12" stroke-linecap="round"/>
    <text font-family="Consolas, monospace" font-size="8" fill="#6bff9a">
      <tspan x="34" y="52">1</tspan><tspan x="44" y="58">0</tspan><tspan x="50" y="70">1</tspan><tspan x="60" y="78">1</tspan><tspan x="72" y="78">0</tspan><tspan x="84" y="74">1</tspan><tspan x="94" y="82">0</tspan><tspan x="96" y="96">1</tspan><tspan x="86" y="106">0</tspan>
    </text>
    <g ${O}>
    <path d="M6 56 Q8 42 24 42 Q36 44 36 54 Q34 64 22 64 Q10 64 6 56Z" fill="#3a2a5a"/>
    <path d="M6 58 h12" fill="none"/>
    <path d="M6 58 L0 62 M6 58 L0 56" fill="none" stroke="#6bff9a" stroke-width="1.6"/>
    ${dot(18, 50, 3)}</g>`,

  // A lantern that shines darkness instead of light.
  'gloom-lantern': `<ellipse cx="60" cy="110" rx="18" ry="4" fill="#000" opacity=".3"/>
    <circle cx="56" cy="64" r="40" fill="url(#n-void)" opacity=".8"/>
    <g ${O}>
    <path d="M56 18 V8 M46 8 Q56 0 66 8" fill="none" stroke-width="3"/>
    <path d="M40 22 h32 l-4 10 h-24Z" fill="#3a3046"/>
    <path d="M42 32 h28 l6 50 h-40Z" fill="#1a1020" opacity=".9"/>
    <path d="M42 32 L36 82 M70 32 L76 82 M56 32 V82" fill="none" stroke="#5a4a6a" stroke-width="2.5"/>
    <path d="M56 46 Q46 58 50 68 Q56 76 62 68 Q66 58 56 46Z" fill="#000" stroke="#c9a2ff" stroke-width="1.6"/>
    ${dot(52, 64, 2.4)}${dot(60, 64, 2.4)}
    <path d="M34 82 h44 l-4 10 h-36Z" fill="#3a3046"/>
    <path d="M40 92 L46 100 M72 92 L66 100" fill="none" stroke="#6a3fb0" stroke-width="2"/></g>`,

  // A giant made of erased space. Its body is a hole full of stars.
  'null-colossus': `${BIG_SHADOW}<g ${O}>
    ${limbs('M44 86 L36 108 M80 86 L88 108', '#1a1028', 14)}
    <path d="M24 30 L46 20 L78 20 L100 32 L104 72 L88 92 L34 92 L18 70Z" fill="#1a1028"/>
    <path d="M34 36 L50 28 L76 28 L90 38 L92 68 L80 84 L42 84 L30 68Z" fill="#000"/>
    <circle cx="48" cy="46" r="1.2" fill="#ffffff" stroke="none"/><circle cx="70" cy="66" r="1.6" fill="#ffffff" stroke="none"/><circle cx="80" cy="44" r="1" fill="#ffffff" stroke="none"/><circle cx="54" cy="74" r="1" fill="#ffffff" stroke="none"/><circle cx="62" cy="54" r="1.2" fill="#c9a2ff" stroke="none"/>
    <path d="M24 30 L10 60 L8 84 M100 32 L114 60 L112 84" fill="none" stroke-width="10"/>
    <path d="M24 30 L10 60 L8 84 M100 32 L114 60 L112 84" fill="none" stroke="#1a1028" stroke-width="6"/>
    <path d="M40 4 L48 20 M84 4 L76 20 M60 0 V20" fill="none" stroke="#6a3fb0" stroke-width="3"/>
    ${eye(46, 40, 4)}${eye(64, 40, 4)}</g>
    <rect x="100" y="94" width="14" height="5" fill="#6a3fb0"/><rect x="2" y="44" width="10" height="4" fill="#c9a2ff"/><rect x="96" y="12" width="8" height="4" fill="#6a3fb0"/>`,

  // ===================== AERIAL =====================

  // A bat with frozen, icicle-tipped wings.
  'frost-bat': `${SKY_SHADOW}<g ${O}>
    <path d="M56 52 Q36 26 8 32 Q16 40 14 48 Q24 46 28 56 Q36 52 44 62Z" fill="#5a6a9a"/>
    <path d="M66 52 Q86 26 114 32 Q106 40 108 48 Q98 46 94 56 Q86 52 78 62Z" fill="#4a5a8a"/>
    <path d="M14 48 l-2 8 l4 -4 M28 56 l-1 8 l4 -5 M108 48 l2 8 l-4 -4 M94 56 l1 8 l-4 -5" fill="#d8f3ff" stroke-width="1.4"/>
    <ellipse cx="61" cy="60" rx="12" ry="14" fill="#6a7aaa"/>
    <path d="M50 44 L48 32 L56 42 M72 44 L74 32 L66 42" fill="#6a7aaa"/>
    ${dot(55, 52, 2.8)}${dot(66, 52, 2.4)}
    <path d="M54 62 l2 4 l2 -4 M62 62 l2 4 l2 -4" fill="#ffffff" stroke-width="1.2"/></g>`,

  // A manta ray that glides on the wind.
  'sky-ray': `${SKY_SHADOW}<g ${O}>
    <path d="M60 36 Q30 36 6 62 Q36 60 50 72 Q60 78 70 72 Q84 60 114 62 Q90 36 60 36Z" fill="#3a5a7a"/>
    <path d="M60 40 Q46 50 50 72 M60 40 Q74 50 70 72" fill="none" stroke="#2a4058" stroke-width="2"/>
    <path d="M70 72 Q92 84 112 82" fill="none" stroke-width="3"/>
    <path d="M44 38 L38 26 L50 36 M54 36 L52 24 L58 36" fill="#3a5a7a"/>
    <path d="M44 60 q4 -2 8 0 M68 60 q4 -2 8 0" fill="none" stroke="#7fb8e6" stroke-width="1.6"/>
    ${dot(40, 46, 3)}${dot(52, 42, 2.6)}</g>`,

  // A mechanical wasp with rotor wings and a drill stinger.
  'rotor-wasp': `${SKY_SHADOW}
    <ellipse cx="60" cy="24" rx="30" ry="4" fill="#c9d3dd" opacity=".5"/>
    <g ${O}>
    <path d="M60 30 v8" fill="none" stroke-width="3"/>
    <ellipse cx="82" cy="60" rx="20" ry="13" fill="#ffd23a"/>
    <path d="M74 48 v24 M84 47 v26 M94 52 v16" fill="none" stroke="#0b0f14" stroke-width="4"/>
    <path d="M100 60 L116 64 L100 66Z" fill="#b7c0ca"/>
    <ellipse cx="56" cy="56" rx="10" ry="9" fill="#4a4f57"/>
    <circle cx="38" cy="54" r="11" fill="#5a6070"/>
    ${eye(32, 52, 3.4)}
    <path d="M30 44 L22 34 M38 44 L36 32" fill="none" stroke-width="2"/>
    <path d="M52 64 L46 78 M58 64 L58 80 M64 64 L68 78" fill="none" stroke-width="2"/></g>`,

  // A diamond-shaped kite drone dropping lightning.
  'storm-kite': `${SKY_SHADOW}
    <path d="M58 76 l-6 10 h6 l-6 12" fill="none" stroke="#ffe066" stroke-width="2.5"/>
    <g ${O}>
    <path d="M60 14 L88 44 L60 80 L32 44Z" fill="#3a3f5a"/>
    <path d="M60 14 V80 M32 44 H88" fill="none" stroke="#6a7090" stroke-width="2"/>
    <path d="M60 14 L88 44 L60 44Z" fill="#4a5070"/>
    <path d="M88 44 Q100 54 96 66 Q104 74 98 86 Q106 92 104 102" fill="none" stroke="#9aa6b8" stroke-width="2"/>
    <path d="M96 66 l4 -2 l-2 4Z M98 86 l4 -2 l-2 4Z" fill="#ff4f5e" stroke-width="1"/>
    ${eye(50, 38, 3.4)}
    <circle cx="60" cy="58" r="4" fill="#ffe066"/></g>`,

  // A patched balloon carrying a bomb.
  'bomb-balloon': `${SKY_SHADOW}<g ${O}>
    <ellipse cx="60" cy="38" rx="28" ry="32" fill="#8a2f3a"/>
    <path d="M60 6 Q44 38 60 70 M60 6 Q76 38 60 70" fill="none" stroke="#6a1f2a" stroke-width="2"/>
    <rect x="72" y="22" width="10" height="8" fill="#c9b070" transform="rotate(20 77 26)"/>
    <path d="M72 23 l8 6 M74 30 l6 -4" fill="none" stroke-width="1"/>
    ${eye(46, 36, 4)}${eye(62, 34, 3.4)}
    <path d="M44 50 q10 -4 18 2" fill="none"/>
    <path d="M52 68 L52 80 M68 68 L68 80" fill="none" stroke="#6b5a4a" stroke-width="1.8"/>
    <rect x="48" y="80" width="24" height="6" rx="2" fill="#6b5a4a"/>
    <circle cx="60" cy="96" r="10" fill="#2a2f36"/>
    <path d="M60 86 V82 M60 82 q4 -4 8 -2" fill="none" stroke-width="2"/>
    <circle cx="69" cy="79" r="2.4" fill="#ffb347" stroke="none"/>
    <path d="M54 92 q2 -3 5 -3" fill="none" stroke="#6b7480" stroke-width="1.6"/></g>`,

  // A hawk diving with ice-hard talons.
  'hail-hawk': `${SKY_SHADOW}<g ${O}>
    <path d="M60 50 Q74 18 106 14 Q98 30 100 40 Q88 40 84 52Z" fill="#8a7a6a"/>
    <path d="M58 54 Q40 30 20 34 Q34 44 38 60Z" fill="#7a6a5a"/>
    <path d="M100 40 l6 2 M96 30 l8 -2" fill="none" stroke="#d8f3ff" stroke-width="2"/>
    <path d="M86 64 Q60 76 38 66 Q30 56 40 50 Q66 46 90 58 L108 54 L104 70Z" fill="#a8988a"/>
    <path d="M44 62 q16 6 40 0" fill="none" stroke="#e6dccb" stroke-width="2"/>
    <circle cx="32" cy="52" r="10" fill="#e6dccb"/>
    <path d="M22 52 L12 58 L22 58Z" fill="#ffc23a"/>
    ${dot(30, 49, 2.8)}
    <path d="M52 70 L46 84 M46 84 l-4 2 M46 84 l0 4 M64 72 L62 86 M62 86 l-4 2 M62 86 l2 4" fill="none" stroke="#bfeaff" stroke-width="2.5"/></g>`,

  // A crow made of soot and embers.
  'ash-crow': `${SKY_SHADOW}
    <circle cx="96" cy="78" r="2" fill="#ff7a3a" opacity=".8"/><circle cx="106" cy="70" r="1.6" fill="#ff7a3a" opacity=".6"/><circle cx="100" cy="88" r="1.2" fill="#ffb347" opacity=".6"/>
    <path d="M86 66 q10 4 22 2" stroke="#4a4048" stroke-width="3" opacity=".5"/>
    <g ${O}>
    <path d="M56 54 Q50 24 74 12 Q76 28 84 34 Q72 42 70 56Z" fill="#2a2228"/>
    <path d="M86 70 Q60 78 40 66 Q34 56 46 52 Q70 48 88 62 L100 58 L98 74Z" fill="#3a3038"/>
    <path d="M58 26 l4 6 M66 20 l3 6" fill="none" stroke="#ff7a3a" stroke-width="2"/>
    <circle cx="38" cy="54" r="10" fill="#3a3038"/>
    <path d="M28 52 L14 56 L28 60Z" fill="#5a4a50"/>
    ${dot(36, 51, 2.8)}
    <path d="M58 72 L56 82 M68 72 L68 82" fill="none" stroke="#ff7a3a" stroke-width="2"/></g>`,

  // A squid that swims through the air and squirts ink.
  'aero-squid': `${SKY_SHADOW}
    <circle cx="10" cy="60" r="6" fill="#1a1020" opacity=".8"/><circle cx="4" cy="70" r="4" fill="#1a1020" opacity=".6"/>
    <g ${O}>
    <path d="M84 30 L112 22 L104 46 Q96 64 76 64 Q60 62 58 50 Q60 34 84 30Z" fill="#c94a5a"/>
    <path d="M100 28 L110 24 M98 40 L106 44" fill="none" stroke="#8a2a3a" stroke-width="2"/>
    <circle cx="78" cy="44" r="3" fill="#ff9ab0" opacity=".8"/><circle cx="90" cy="40" r="2" fill="#ff9ab0" opacity=".8"/>
    ${eye(64, 48, 4)}
    <g fill="none" stroke-width="5">
      <path d="M60 56 Q40 64 22 58 M60 60 Q42 74 26 74 M64 62 Q48 84 32 88 M70 64 Q60 86 46 98"/>
    </g>
    <g fill="none" stroke="#c94a5a" stroke-width="2.5">
      <path d="M60 56 Q40 64 22 58 M60 60 Q42 74 26 74 M64 62 Q48 84 32 88 M70 64 Q60 86 46 98"/>
    </g></g>`,

  // A rusty blimp full of humming drones.
  'blimp-hive': `${SKY_SHADOW}<g ${O}>
    <path d="M100 40 L116 26 L114 54Z M100 48 L116 70 L102 62Z" fill="#6a5a4a"/>
    <ellipse cx="60" cy="44" rx="48" ry="24" fill="#9a7a5a"/>
    <path d="M14 44 h92 M20 32 Q60 24 100 32 M20 56 Q60 64 100 56" fill="none" stroke="#7a5a3a" stroke-width="2"/>
    <path d="M36 28 q6 -2 10 4 q-6 4 -10 0Z M74 52 q8 -4 14 2 q-6 6 -14 2Z" fill="#c4632c" stroke="none"/>
    ${eye(22, 42, 4)}
    <rect x="44" y="66" width="32" height="14" rx="3" fill="#4a4f57"/>
    <rect x="48" y="70" width="6" height="6" fill="#ffd23a"/><rect x="58" y="70" width="6" height="6" fill="#ffd23a"/><rect x="68" y="70" width="4" height="6" fill="#ffd23a"/>
    <circle cx="40" cy="92" r="4" fill="#4a4f57"/><circle cx="76" cy="96" r="3.4" fill="#4a4f57"/>
    <path d="M36 88 h8 M72 92 h8" fill="none" stroke="#c9d3dd" stroke-width="1.4"/>
    ${dot(39, 92, 1.4)}${dot(75, 96, 1.2)}</g>`,

  // A long sky serpent coiling through storm clouds.
  'cloud-wyrm': `${SKY_SHADOW}
    <path d="M70 96 q-10 -10 4 -16 q4 -12 18 -6 q12 -6 18 6 q10 4 4 14Z" fill="#6a7088" opacity=".6"/>
    <g ${O}>
    <path d="M28 40 Q50 24 66 40 Q80 56 96 44 Q114 30 112 56 Q108 76 88 74 Q70 72 62 86 Q56 98 72 104" fill="none" stroke-width="16"/>
    <path d="M28 40 Q50 24 66 40 Q80 56 96 44 Q114 30 112 56 Q108 76 88 74 Q70 72 62 86 Q56 98 72 104" fill="none" stroke="#4a8a8a" stroke-width="12"/>
    <path d="M50 30 l4 -8 l4 8 M80 50 l6 -8 l2 9 M106 40 l8 -4 l-2 8" fill="#d8f3ff"/>
    <path d="M6 44 Q10 26 30 26 Q44 28 42 42 Q38 54 22 52 Q10 52 6 44Z" fill="#5a9a9a"/>
    <path d="M6 46 L22 46" fill="none"/>
    <path d="M10 46 l2 4 l2 -4 l2 4" fill="none" stroke="#ffffff" stroke-width="1.4"/>
    <path d="M28 26 L36 12 L36 28 M20 28 L22 14 L28 28" fill="#d8f3ff"/>
    ${eye(22, 36, 3.4)}
    <path d="M6 40 Q0 32 4 26" fill="none" stroke="#d8f3ff" stroke-width="1.6"/></g>`,
};
