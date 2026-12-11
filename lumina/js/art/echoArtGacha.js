// echoArtGacha — drawings for the 40 Echoes that are saved for the Genesis Pod (gacha).
// They are not playable yet ("unlocked": false in echoes.json), but BootScene still
// loads their pictures so they are ready. Same 120 x 120 grid and style as echoArt.js:
// dark outline, facing right, cyan "signal" eyes.
//
// echoArt.js imports GACHA_ECHO_ART and GACHA_DEFS from here.

const O = 'stroke="#0b0f14" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const EYE = '#7fe3ff';
const SHADOW = '<ellipse cx="60" cy="110" rx="32" ry="5" fill="#000" opacity=".35"/>';
const BIG_SHADOW = '<ellipse cx="60" cy="111" rx="48" ry="6" fill="#000" opacity=".4"/>';

// --- Small shared pieces (used by the people-shaped Echoes) -----------------

// Two legs. "color" = trousers / boots.
const legs = (color) =>
  `<rect x="46" y="90" width="11" height="18" rx="3" fill="${color}"/><rect x="62" y="90" width="11" height="18" rx="3" fill="${color}"/>`;

// A simple body (trapezoid) from the shoulders to the hips.
const torso = (color) => `<path d="M41 62 h36 l4 32 h-44Z" fill="${color}"/>`;

// A round head.
const head = (skin, cx = 59, cy = 46, r = 14) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${skin}"/>`;

// Two cyan eyes, centered on cx.
const eyes = (cx = 59, cy = 48, r = 2.4) =>
  `<circle cx="${cx - 5}" cy="${cy}" r="${r}" fill="${EYE}" stroke="none"/><circle cx="${cx + 6}" cy="${cy}" r="${r}" fill="${EYE}" stroke="none"/>`;

// A hexagon (6 corners) around cx, cy with "radius" r. "attrs" = fill, stroke, ...
function hex(cx, cy, r, attrs) {
  const points = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    points.push(`${(cx + r * Math.cos(angle)).toFixed(1)} ${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return `<path d="M${points.join(' L')}Z" ${attrs}/>`;
}

// Color gradients for these drawings (added to the <defs> of every Echo picture).
export const GACHA_DEFS = `<defs>
  <radialGradient id="g-glow-green" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#d8ffb0"/><stop offset=".5" stop-color="#7dff6b" stop-opacity=".6"/><stop offset="1" stop-color="#7dff6b" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="g-plasma" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#ff8af0"/><stop offset="1" stop-color="#8a5cff"/>
  </linearGradient>
  <linearGradient id="g-ice" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f2fbff"/><stop offset=".6" stop-color="#9fd8f5"/><stop offset="1" stop-color="#4f9fd0"/>
  </linearGradient>
  <linearGradient id="g-sea" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7fe3ff"/><stop offset=".5" stop-color="#2f8fd6"/><stop offset="1" stop-color="#173f7a"/>
  </linearGradient>
  <linearGradient id="g-storm" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9aa6b8"/><stop offset="1" stop-color="#4a5468"/>
  </linearGradient>
  <radialGradient id="g-galaxy" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#fff6d8"/><stop offset=".35" stop-color="#c9a2ff"/><stop offset="1" stop-color="#3a2a7a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="g-diamond" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#bfeaff"/><stop offset="1" stop-color="#7fb8e6"/>
  </linearGradient>
</defs>`;

export const GACHA_ECHO_ART = {
  // ===================== WALL =====================

  // Buoyancy: an orange float suit with a life ring and a beacon on the helmet.
  buoy: `${SHADOW}
    <path d="M10 104 q6 -4 12 0 q6 4 12 0 M86 104 q6 -4 12 0 q6 4 12 0" fill="none" stroke="#5fd0ff" stroke-width="2" opacity=".7"/>
    <g ${O}>
    ${legs('#e8eef3')}
    <ellipse cx="59" cy="74" rx="25" ry="22" fill="#ff7a2e"/>
    <path d="M36 66 Q59 74 82 66" fill="none" stroke="#ffffff" stroke-width="4"/>
    <ellipse cx="59" cy="86" rx="31" ry="9" fill="#ff4a3a"/>
    <path d="M38 82 l3 10 M80 82 l-3 10 M59 77 v18" fill="none" stroke="#ffffff" stroke-width="4"/>
    <circle cx="59" cy="42" r="17" fill="#cfe6f2"/>
    ${head('#e0b896', 59, 43, 11)}
    ${eyes(59, 44)}
    <path d="M44 34 Q50 28 56 28" fill="none" stroke="#ffffff" stroke-width="2"/>
    <path d="M59 25 v-6" fill="none"/><circle cx="59" cy="17" r="3.5" fill="#ffd23a"/></g>`,

  // Arches: a stone arch with a wedge-shaped keystone for a head.
  keystone: `${SHADOW}<g ${O}>
    <rect x="30" y="70" width="18" height="38" rx="2" fill="#a89a88"/><rect x="72" y="70" width="18" height="38" rx="2" fill="#a89a88"/>
    <path d="M30 84 h18 M72 84 h18 M30 97 h18 M72 97 h18" fill="none" stroke="#7f725f" stroke-width="2"/>
    <path d="M28 74 Q28 34 60 34 Q92 34 92 74 h-20 Q72 54 60 54 Q48 54 48 74Z" fill="#c2b49e"/>
    <path d="M30 60 l18 3 M38 42 l12 13 M82 42 l-12 13 M90 60 l-18 3" fill="none" stroke="#8a7c6a" stroke-width="2"/>
    <path d="M60 54 v20" fill="none" stroke="#8a7c6a" stroke-width="1.5" stroke-dasharray="3 3"/>
    <path d="M47 16 h26 l-6 26 h-14Z" fill="#e2d3b6"/>
    ${eyes(59, 27, 2.6)}
    <path d="M55 35 h9" fill="none"/>
    <path d="M60 102 l-6 -6 h12Z" fill="#ffd23a"/></g>`,

  // Impulse: a crash-test dummy with an airbag puffing out in front.
  cushion: `${SHADOW}<g ${O}>
    ${legs('#d9a81e')}
    ${torso('#f2c230')}
    <circle cx="58" cy="76" r="7" fill="#ffffff"/>
    <path d="M58 69 v7 h7 a7 7 0 0 0 -7 -7Z M58 83 v-7 h-7 a7 7 0 0 0 7 7Z" fill="#0b0f14" stroke="none"/>
    ${head('#f2c230')}
    <path d="M45 40 h28" fill="none" stroke="#0b0f14" stroke-width="2"/>
    <circle cx="50" cy="38" r="3" fill="#ffffff"/>
    <path d="M50 35 v3 h3 a3 3 0 0 0 -3 -3Z" fill="#0b0f14" stroke="none"/>
    ${eyes(59, 49)}
    <ellipse cx="94" cy="68" rx="16" ry="21" fill="#f4f6f8"/>
    <path d="M84 58 q6 4 4 12 M98 52 q-4 8 2 16 M88 80 q6 -2 12 2" fill="none" stroke="#c2ccd6" stroke-width="2"/>
    <path d="M77 70 h4" fill="none" stroke-width="5"/></g>`,

  // Honeycomb: a beekeeper with a hexagon shield and hexagon plates.
  hexa: `${SHADOW}<g ${O}>
    ${legs('#d8d0b0')}
    ${torso('#f2b33a')}
    ${hex(50, 74, 6, 'fill="#ffd166" stroke-width="1.6"')}${hex(61, 80, 6, 'fill="#ffd166" stroke-width="1.6"')}${hex(50, 86, 6, 'fill="#ffd166" stroke-width="1.6"')}
    ${head('#e8c3a0')}
    <path d="M38 36 h42 l-6 -8 h-30Z" fill="#efe8cf"/>
    <path d="M44 36 v18 M50 36 v20 M56 36 v20 M62 36 v20 M68 36 v20 M74 36 v18" fill="none" stroke="#5a5040" stroke-width="1" opacity=".6"/>
    ${eyes(59, 47)}
    ${hex(90, 70, 17, 'fill="#ffc23a"')}
    ${hex(90, 70, 10, 'fill="#ffe08a" stroke-width="1.6"')}
    <circle cx="104" cy="38" r="3" fill="#ffd23a"/><path d="M101 36 l-3 -3 M107 36 l3 -3" fill="none" stroke-width="1.4"/></g>`,

  // Van der Waals: a climber with big sticky gecko-pad gloves and a rope.
  'gecko-grip': `${SHADOW}<g ${O}>
    ${legs('#3f5a3a')}
    ${torso('#5fbf6a')}
    <path d="M41 70 L77 86 M41 84 L77 70" fill="none" stroke="#ff8a3d" stroke-width="3"/>
    <circle cx="30" cy="84" r="9" fill="#c9a26a"/><path d="M24 84 a6 4 0 1 0 12 0" fill="none" stroke="#8a6a3a" stroke-width="1.6"/>
    ${head('#d9b08c')}
    <path d="M43 44 Q44 26 59 26 Q75 26 75 44 Q66 36 43 44Z" fill="#4fa85a"/>
    <circle cx="49" cy="30" r="4" fill="#4fa85a"/><circle cx="69" cy="30" r="4" fill="#4fa85a"/>
    ${eyes(59, 48)}
    <path d="M77 66 L90 60" fill="none" stroke-width="5"/>
    <path d="M88 52 q4 -6 8 0 q6 -4 8 2 q4 4 -2 8 q2 6 -4 6 q-4 4 -8 0 q-6 0 -4 -6 q-4 -6 2 -10Z" fill="#7ad86a"/>
    <path d="M92 56 h8 M90 61 h12 M92 66 h8" fill="none" stroke="#3f8a3a" stroke-width="1.4"/></g>`,

  // Graphene: a dark figure covered in a glowing one-atom hexagon net.
  lattice: `${SHADOW}
    <g fill="none" stroke="#7fe3ff" stroke-width="1" opacity=".35">
      ${hex(14, 40, 7, '')}${hex(14, 56, 7, '')}${hex(106, 30, 7, '')}${hex(106, 46, 7, '')}
    </g>
    <g ${O}>
    ${legs('#2a2f36')}
    <path d="M36 60 h46 l4 36 h-54Z" fill="#30363f"/>
    <g fill="none" stroke="#7fe3ff" stroke-width="1.4">
      ${hex(48, 70, 6, '')}${hex(58, 76, 6, '')}${hex(68, 70, 6, '')}${hex(48, 82, 6, '')}${hex(68, 82, 6, '')}${hex(58, 88, 6, '')}
    </g>
    ${hex(59, 42, 16, 'fill="#3a414b"')}
    ${hex(59, 42, 10, 'fill="#1a1f26" stroke="#7fe3ff" stroke-width="1.4"')}
    ${eyes(59, 43)}
    <path d="M82 66 L100 58 L104 66 L86 74Z" fill="#46505c"/>
    ${hex(102, 62, 5, 'fill="#7fe3ff" stroke-width="1.4"')}</g>`,

  // Mohs scale: a living diamond with a gem-cutter's chisel. "10" on its chest.
  mohs: `${SHADOW}<g ${O}>
    <path d="M44 92 L40 108 h14 l2 -16 M66 92 L68 108 h14 l-6 -16" fill="#9fc6e0"/>
    <path d="M30 58 L44 40 H76 L90 58 L60 98Z" fill="url(#g-diamond)"/>
    <path d="M30 58 H90 M44 40 L52 58 L60 40 L68 58 L76 40 M52 58 L60 98 L68 58" fill="none" stroke="#5f8fb8" stroke-width="1.6"/>
    <path d="M47 22 L53 14 H67 L73 22 L60 38Z" fill="url(#g-diamond)"/>
    <path d="M47 22 H73 M53 14 L57 22 L60 38 M67 14 L63 22" fill="none" stroke="#5f8fb8" stroke-width="1.2"/>
    ${eyes(59, 24, 2)}
    <text x="60" y="76" font-family="Consolas, monospace" font-size="10" fill="#2f5f88" stroke="none" text-anchor="middle">10</text>
    <path d="M88 62 L104 44" fill="none" stroke-width="5"/><path d="M88 62 L104 44" fill="none" stroke="#c9a26a" stroke-width="2.5"/>
    <path d="M102 46 l6 -10 l2 8Z" fill="#cfd8e2"/>
    <path d="M18 40 l4 -4 M14 50 h6 M22 30 l-2 -5" fill="none" stroke="#ffffff" stroke-width="2"/></g>`,

  // ===================== STRIKER =====================

  // Levers: a dockworker with a giant crowbar resting on a wedge.
  fulcrum: `${SHADOW}<g ${O}>
    ${legs('#3a4a5a')}
    ${torso('#2f7a8a')}
    <path d="M47 62 v32 M71 62 v32" fill="none" stroke="#e0a93a" stroke-width="3"/>
    ${head('#b98564')}
    <path d="M44 40 Q46 28 59 28 Q72 28 74 40Z" fill="#d44a3a"/>
    <path d="M70 38 h10" fill="none" stroke="#d44a3a" stroke-width="4"/>
    ${eyes(59, 47)}
    <path d="M54 55 h10" fill="none"/>
    <path d="M90 108 L104 108 L97 92Z" fill="#8a96a3"/>
    <path d="M34 70 L110 98" fill="none" stroke-width="7"/><path d="M34 70 L110 98" fill="none" stroke="#9aa6b2" stroke-width="4"/>
    <path d="M110 98 l6 -6" fill="none" stroke-width="4"/>
    <circle cx="38" cy="72" r="6" fill="#b98564"/></g>`,

  // Gyroscope: a spinning top inside two gimbal rings.
  gyro: `<ellipse cx="60" cy="110" rx="20" ry="4" fill="#000" opacity=".35"/>
    <path d="M14 60 h12 M10 72 h14 M16 84 h10" stroke="#c8d4e0" stroke-width="2" opacity=".5"/>
    <g ${O}>
    <ellipse cx="60" cy="62" rx="40" ry="14" fill="none" stroke="#ffd23a" stroke-width="3"/>
    <path d="M38 56 Q60 18 82 56 L60 108Z" fill="#e2564a"/>
    <path d="M44 58 Q60 50 76 58" fill="none" stroke="#ffffff" stroke-width="4"/>
    <path d="M50 76 Q60 72 70 76" fill="none" stroke="#ffd23a" stroke-width="4"/>
    <ellipse cx="60" cy="56" rx="22" ry="40" fill="none" stroke="#c9d3dd" stroke-width="2.5"/>
    <path d="M60 16 v-8" fill="none" stroke-width="4"/>
    <circle cx="54" cy="44" r="3" fill="${EYE}" stroke="none"/><circle cx="66" cy="44" r="3" fill="${EYE}" stroke="none"/>
    <path d="M24 50 q-4 6 0 12 M96 50 q4 6 0 12" fill="none" stroke="#c9d3dd" stroke-width="2"/></g>`,

  // Friction: a carpenter with rough sandpaper gauntlets and heat lines.
  grit: `${SHADOW}<g ${O}>
    ${legs('#4a3a2c')}
    ${torso('#7a8a5a')}
    <path d="M45 66 h28 l2 28 h-32Z" fill="#a86a3a"/>
    <path d="M52 74 h14" fill="none" stroke="#e0c090" stroke-width="3"/>
    ${head('#c99472')}
    <path d="M44 42 Q44 28 59 28 Q74 28 74 42 L70 36 L64 40 L58 34 L52 40 L48 36Z" fill="#6a4228"/>
    ${eyes(59, 47)}
    <rect x="22" y="70" width="18" height="16" rx="4" fill="#d9b070"/>
    <rect x="80" y="58" width="18" height="16" rx="4" fill="#d9b070"/>
    <g fill="#8a6a3a" stroke="none"><circle cx="27" cy="75" r="1"/><circle cx="33" cy="79" r="1"/><circle cx="28" cy="82" r="1"/><circle cx="85" cy="63" r="1"/><circle cx="91" cy="67" r="1"/><circle cx="86" cy="70" r="1"/><circle cx="93" cy="62" r="1"/></g>
    <path d="M104 52 q4 -6 0 -12 M110 56 q4 -6 0 -12" fill="none" stroke="#ff7a3a" stroke-width="2"/></g>`,

  // Newton's third law: a cannon on her back blasts BACKWARD, pushing her forward.
  recoil: `${SHADOW}
    <circle cx="12" cy="44" r="9" fill="#c9cdd2" opacity=".7"/><circle cx="6" cy="56" r="6" fill="#c9cdd2" opacity=".5"/><circle cx="20" cy="32" r="5" fill="#c9cdd2" opacity=".5"/>
    <path d="M70 70 h30 M74 80 h26" stroke="#ffd23a" stroke-width="2" opacity=".6"/>
    <g ${O}>
    ${legs('#3a2f2a')}
    ${torso('#8a2f3a')}
    <path d="M46 70 h26" fill="none" stroke="#ffd23a" stroke-width="3"/>
    <path d="M24 34 L56 52 L52 60 L20 44Z" fill="#4a4f57"/>
    <ellipse cx="22" cy="39" rx="4" ry="6" fill="#1a1012" transform="rotate(30 22 39)"/>
    <path d="M16 36 l-6 -4 M14 42 l-8 0" fill="none" stroke="#ff8a3d" stroke-width="3"/>
    ${head('#e0b48e', 62, 46)}
    <path d="M48 42 Q50 28 62 28 Q76 28 76 42 Q66 34 48 42Z" fill="#2a1d18"/>
    <path d="M50 30 Q40 32 34 26" fill="none" stroke="#2a1d18" stroke-width="5"/>
    ${eyes(62, 48)}
    <circle cx="86" cy="70" r="8" fill="#e0b48e"/></g>`,

  // Hydraulics: a mechanic with a big hydraulic-press fist.
  pascal: `${SHADOW}<g ${O}>
    ${legs('#2a3a5a')}
    ${torso('#3f6fb0')}
    <path d="M47 62 v10 M71 62 v10 M45 72 h28" fill="none" stroke="#2a3a5a" stroke-width="3"/>
    ${head('#c08a68')}
    <path d="M44 40 Q46 28 59 28 Q72 28 74 40Z" fill="#ff8a3d"/><path d="M72 38 l10 2" fill="none" stroke="#ff8a3d" stroke-width="4"/>
    ${eyes(59, 47)}
    <rect x="76" y="62" width="14" height="22" rx="2" fill="#9aa6b2"/>
    <rect x="80" y="54" width="6" height="10" fill="#cfd8e2"/>
    <rect x="88" y="66" width="20" height="16" rx="3" fill="#ffd23a"/>
    <path d="M90 70 h16 M90 74 h16 M90 78 h16" fill="none" stroke="#c49a1a" stroke-width="1.4"/>
    <path d="M68 86 q-6 8 -16 6" fill="none" stroke="#e04848" stroke-width="3"/>
    <rect x="24" y="72" width="16" height="12" rx="3" fill="#9aa6b2"/></g>`,

  // Cavitation: a reef diver with mantis-shrimp club arms and a popping bubble.
  snap: `${SHADOW}
    <circle cx="104" cy="56" r="10" fill="#e6fbff" opacity=".6" stroke="#7fe3ff" stroke-width="2"/>
    <path d="M100 42 l2 -6 M114 50 l6 -2 M112 66 l6 4" stroke="#ffffff" stroke-width="2"/>
    <g ${O}>
    ${legs('#1f5a6a')}
    <path d="M41 62 h36 l4 32 h-44Z" fill="#2aa79a"/>
    <path d="M43 72 h34 M42 82 h37" fill="none" stroke="#ff8a3d" stroke-width="3"/>
    ${head('#d6a888')}
    <rect x="46" y="40" width="28" height="13" rx="5" fill="#bfeaff"/>
    ${eyes(60, 46)}
    <path d="M44 44 Q40 30 52 28 L54 34" fill="none" stroke="#ffd23a" stroke-width="3"/>
    <path d="M76 66 Q86 58 90 50" fill="none" stroke-width="7"/><path d="M76 66 Q86 58 90 50" fill="none" stroke="#3fd0b0" stroke-width="4"/>
    <path d="M86 48 q4 -10 12 -4 q2 8 -6 10Z" fill="#ff5d7a"/>
    <path d="M40 70 Q30 76 28 86" fill="none" stroke-width="7"/><path d="M40 70 Q30 76 28 86" fill="none" stroke="#3fd0b0" stroke-width="4"/>
    <circle cx="27" cy="89" r="5" fill="#ff5d7a"/></g>`,

  // Centripetal force: a hammer thrower with the hammer whirling on its orbit.
  'vela-swing': `${SHADOW}
    <ellipse cx="60" cy="66" rx="50" ry="20" fill="none" stroke="#ffd166" stroke-width="2" stroke-dasharray="5 5" opacity=".7"/>
    <path d="M100 74 l8 -8 M104 80 l10 -6" stroke="#ffd166" stroke-width="2" opacity=".7"/>
    <g ${O}>
    ${legs('#26304a')}
    ${torso('#7a3fd6')}
    <path d="M44 66 h30 l-4 10 h-22Z" fill="#ffd166"/>
    ${head('#a66c4c')}
    <path d="M44 44 Q42 26 59 26 Q76 26 74 44 L70 36 Q60 40 48 36Z" fill="#1a1a1a"/>
    <path d="M74 36 q8 2 10 10" fill="none" stroke="#1a1a1a" stroke-width="4"/>
    ${eyes(59, 47)}
    <path d="M74 70 L104 80" fill="none" stroke="#9aa6b2" stroke-width="2"/>
    <circle cx="106" cy="81" r="9" fill="#4a4f57"/>
    <path d="M102 77 q3 -2 6 0" fill="none" stroke="#9aa6b2" stroke-width="1.6"/></g>`,

  // Plasma: a fencer in white with a glowing plasma blade.
  'ion-blade': `${SHADOW}
    <path d="M70 60 L118 22" stroke="#ff8af0" stroke-width="10" opacity=".25" stroke-linecap="round"/>
    <g ${O}>
    ${legs('#e6edf3')}
    <path d="M41 62 h36 l4 32 h-44Z" fill="#f4f6f8"/>
    <path d="M58 62 v32" fill="none" stroke="#c2ccd6" stroke-width="1.5"/>
    <path d="M48 72 l20 0" fill="none" stroke="#8a5cff" stroke-width="3"/>
    ${head('#2a2f36')}
    <path d="M47 38 h24 v18 h-24Z" fill="#1a1f26"/>
    <path d="M49 42 h20 M49 46 h20 M49 50 h20 M53 38 v18 M59 38 v18 M65 38 v18" fill="none" stroke="#4a5462" stroke-width="1"/>
    ${eyes(59, 47)}
    <path d="M76 66 L84 62" fill="none" stroke-width="5"/>
    <rect x="80" y="58" width="9" height="7" rx="2" fill="#c9a2ff" transform="rotate(-38 84 62)"/>
    <path d="M86 58 L116 24" fill="none" stroke="url(#g-plasma)" stroke-width="5"/></g>`,

  // ===================== RANGER =====================

  // Echolocation: a cave guide with bat-ear helmet, headlamp and "click" waves.
  chirp: `${SHADOW}
    <path d="M84 30 l6 4 l-6 4 M92 28 l8 6 l-8 6 M100 26 l10 8 l-10 8" fill="none" stroke="#c9a2ff" stroke-width="2"/>
    <g ${O}>
    ${legs('#3a3046')}
    <path d="M41 62 L26 92 L44 86 L58 96 L72 86 L92 92 L77 62Z" fill="#4a3a5e"/>
    ${torso('#6a5a7e')}
    ${head('#e0b896')}
    <path d="M44 42 Q44 28 59 28 Q74 28 74 42Z" fill="#5a4a6e"/>
    <path d="M46 34 L40 14 L54 28Z M72 34 L80 14 L66 28Z" fill="#5a4a6e"/>
    <circle cx="74" cy="36" r="4" fill="#ffe066"/>
    ${eyes(59, 47)}
    <path d="M54 55 q4 3 8 0" fill="none"/></g>`,

  // Converging lens: a kid with a giant magnifying glass focusing sunlight to a hot dot.
  focal: `${SHADOW}
    <circle cx="104" cy="14" r="8" fill="#ffd23a" opacity=".9"/>
    <path d="M100 20 L84 46 M108 22 L96 50" stroke="#ffe066" stroke-width="2" opacity=".6"/>
    <path d="M80 56 L104 96 M98 54 L104 96" stroke="#ffe066" stroke-width="2"/>
    <circle cx="104" cy="98" r="4" fill="#fff6c0" stroke="#ff7a3a" stroke-width="2"/>
    <g ${O}>
    ${legs('#2a4a6a')}
    <rect x="42" y="64" width="34" height="28" rx="8" fill="#ffb347"/>
    ${head('#f0c8a6', 58, 48, 15)}
    <path d="M43 46 Q42 30 58 30 Q74 30 73 46 Q66 38 58 42 Q50 38 43 46Z" fill="#c9502a"/>
    ${eyes(58, 50)}
    <path d="M54 57 q4 3 8 0" fill="none"/>
    <path d="M74 72 L82 62" fill="none" stroke-width="5"/><path d="M74 72 L82 62" fill="none" stroke="#8a5a36" stroke-width="3"/>
    <circle cx="89" cy="52" r="13" fill="#cfefff" opacity=".85" stroke-width="4"/>
    <path d="M82 46 q4 -4 9 -3" fill="none" stroke="#ffffff" stroke-width="2"/></g>`,

  // Elastic energy: a slingshot champion pulling the band all the way back.
  elastica: `${SHADOW}<g ${O}>
    ${legs('#2a2f36')}
    ${torso('#e04848')}
    <path d="M48 70 h22" fill="none" stroke="#ffffff" stroke-width="3"/>
    ${head('#b07a58')}
    <path d="M44 42 Q46 30 59 30 Q72 30 74 42Z" fill="#e04848"/><path d="M70 40 h12" fill="none" stroke="#e04848" stroke-width="4"/>
    ${eyes(59, 48)}
    <path d="M92 86 V70 M92 72 L84 56 M92 72 L100 56" fill="none" stroke="#8a5a36" stroke-width="4"/>
    <path d="M84 56 L40 66 L100 56" fill="none" stroke="#ffd23a" stroke-width="2"/>
    <circle cx="40" cy="66" r="5" fill="#9aa6b2"/>
    <circle cx="36" cy="70" r="6" fill="#b07a58"/>
    <circle cx="92" cy="86" r="5" fill="#b07a58"/></g>`,

  // Refraction: a fisher in waders. The rod looks bent where it goes under the water.
  refract: `${SHADOW}<g ${O}>
    <path d="M44 92 h32 v16 h-32Z" fill="#3a5a3a"/>
    <path d="M41 62 h36 l3 32 h-42Z" fill="#5a7a4a"/>
    <path d="M48 62 v-2 M70 62 v-2 M48 62 L48 92 M70 62 L70 92" fill="none" stroke="#3a5a3a" stroke-width="3"/>
    ${head('#d6a888')}
    <path d="M38 40 h42 l-8 -10 h-26Z" fill="#c9b070"/>
    <path d="M70 32 q8 -8 14 -4 q-2 6 -10 6Z" fill="#7fb8e6"/><circle cx="80" cy="29" r="1.2" fill="#0b0f14" stroke="none"/>
    ${eyes(59, 47)}
    <path d="M76 70 L98 68" fill="none" stroke-width="3"/>
    <path d="M98 68 L114 78" fill="none" stroke="#8a5a36" stroke-width="3"/>
    </g>
    <rect x="0" y="80" width="120" height="30" fill="#2f8fd6" opacity=".35"/>
    <path d="M0 80 q10 -3 20 0 q10 3 20 0 q10 -3 20 0 q10 3 20 0 q10 -3 20 0 q10 3 20 0" fill="none" stroke="#bfeaff" stroke-width="2"/>
    <path d="M114 78 L118 96" stroke="#8a5a36" stroke-width="3" stroke-dasharray="3 3"/>`,

  // Pendulum: a clockmaker with a gear monocle and a swinging pendulum blade.
  pendula: `${SHADOW}
    <path d="M80 44 A44 44 0 0 1 100 94" fill="none" stroke="#ffd166" stroke-width="2" stroke-dasharray="3 4" opacity=".7"/>
    <g ${O}>
    ${legs('#3a2f28')}
    <path d="M41 62 h36 l6 34 h-48Z" fill="#6a3f2a"/>
    <path d="M58 64 v30" fill="none" stroke="#c9a26a" stroke-width="2"/>
    <circle cx="50" cy="74" r="2" fill="#c9a26a"/><circle cx="50" cy="84" r="2" fill="#c9a26a"/>
    ${head('#e6c0a0')}
    <path d="M45 40 Q44 26 59 26 Q74 26 73 40Z" fill="#9aa0a8"/>
    <circle cx="65" cy="47" r="6" fill="none" stroke="#c9a26a" stroke-width="2.5"/>
    ${eyes(59, 47)}
    <path d="M76 68 L82 56" fill="none" stroke-width="5"/>
    <path d="M82 56 L90 92" fill="none" stroke="#c9a26a" stroke-width="2"/>
    <circle cx="91" cy="96" r="7" fill="#ffd166"/>
    <path d="M86 98 L96 94" fill="none" stroke="#c49a1a" stroke-width="1.6"/></g>`,

  // Bioluminescence: a firefly scout with see-through wings and a glowing lantern tail.
  lumen: `${SHADOW}
    <circle cx="28" cy="80" r="22" fill="url(#g-glow-green)"/>
    <g ${O}>
    <path d="M52 62 Q30 30 12 40 Q20 60 48 70Z" fill="#e6fbff" opacity=".7"/>
    <path d="M56 60 Q48 24 28 22 Q26 46 50 66Z" fill="#e6fbff" opacity=".55"/>
    ${legs('#2a2a3a')}
    ${torso('#3a3a52')}
    <ellipse cx="32" cy="82" rx="11" ry="9" fill="#d8ff6b"/>
    <path d="M42 78 L40 82" fill="none"/>
    ${head('#e6c0a0')}
    <path d="M45 42 Q44 28 59 28 Q74 28 73 42 Q66 36 45 42Z" fill="#2a2a3a"/>
    <path d="M52 30 Q48 18 40 14 M66 30 Q72 18 80 14" fill="none" stroke-width="2"/>
    <circle cx="40" cy="14" r="2.5" fill="#d8ff6b"/><circle cx="80" cy="14" r="2.5" fill="#d8ff6b"/>
    ${eyes(59, 47)}
    <path d="M77 68 L92 62" fill="none" stroke-width="5"/>
    <circle cx="96" cy="60" r="5" fill="#d8ff6b"/></g>`,

  // Polarization: a sniper with a slotted visor. Wavy light goes in, only one direction comes out.
  polar: `${SHADOW}
    <path d="M4 30 q4 -6 8 0 q4 6 8 0 q4 -6 8 0" fill="none" stroke="#ffe066" stroke-width="2"/>
    <path d="M10 22 l4 16 M16 22 l4 16" stroke="#ff8af0" stroke-width="1.5" opacity=".7"/>
    <path d="M92 52 L120 52" stroke="#7fe3ff" stroke-width="2" stroke-dasharray="4 3"/>
    <g ${O}>
    ${legs('#1f2a3a')}
    ${torso('#2a3f5a')}
    <path d="M41 62 L58 94 M77 62 L60 94" fill="none" stroke="#7fe3ff" stroke-width="1.6"/>
    ${head('#c99877')}
    <path d="M44 42 Q44 28 59 28 Q74 28 74 42Z" fill="#1f2a3a"/>
    <rect x="46" y="42" width="30" height="10" rx="3" fill="#0e1822"/>
    <path d="M50 42 v10 M54 42 v10 M58 42 v10 M62 42 v10 M66 42 v10 M70 42 v10" fill="none" stroke="${EYE}" stroke-width="1.4"/>
    <path d="M38 68 L92 52" fill="none" stroke-width="7"/><path d="M38 68 L92 52" fill="none" stroke="#5a6a7e" stroke-width="4"/>
    <rect x="58" y="52" width="16" height="8" rx="2" fill="#2c3a4c" transform="rotate(-16 66 56)"/>
    <circle cx="66" cy="56" r="2" fill="#ff8af0" stroke="none"/></g>`,

  // ===================== BLASTER =====================

  // Acid + base: a little volcano on legs, foaming over the top.
  fizz: `${SHADOW}
    <circle cx="84" cy="14" r="4" fill="#ff8a6a" opacity=".7"/><circle cx="96" cy="24" r="3" fill="#ff8a6a" opacity=".6"/><circle cx="74" cy="8" r="2.5" fill="#ff8a6a" opacity=".5"/>
    <g ${O}>
    ${legs('#5a3f2a')}
    <path d="M24 96 L46 34 H74 L96 96Z" fill="#9a6a45"/>
    <path d="M34 80 Q60 86 86 80" fill="none" stroke="#7a4f30" stroke-width="2"/>
    <path d="M42 36 Q38 20 50 22 Q54 10 64 18 Q76 12 78 26 Q86 34 74 40 Q70 52 64 44 Q60 56 54 44 Q44 50 42 36Z" fill="#ff5d4a"/>
    <path d="M52 30 q4 -4 8 0 M64 28 q3 -3 6 0" fill="none" stroke="#ffd0c0" stroke-width="2"/>
    ${eyes(59, 62, 3)}
    <path d="M54 72 q6 4 12 0" fill="none"/>
    <rect x="96" y="70" width="10" height="16" rx="2" fill="#e6edf3"/><rect x="96" y="78" width="10" height="8" fill="#f2e08a" stroke="none"/>
    <text x="101" y="66" font-family="Consolas, monospace" font-size="6" fill="#e6edf3" stroke="none" text-anchor="middle">CO2</text></g>`,

  // Static electricity: a kid in a wool sweater with balloons and hair standing on end.
  tribo: `${SHADOW}<g ${O}>
    ${legs('#2a3a5a')}
    ${torso('#c94a6a')}
    <path d="M42 72 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 M42 82 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4" fill="none" stroke="#ffd0e0" stroke-width="1.8"/>
    ${head('#f0c8a6', 58, 48, 14)}
    <path d="M46 38 L40 20 M52 35 L50 14 M58 34 V12 M64 35 L68 14 M70 38 L78 20" fill="none" stroke="#e0a93a" stroke-width="4"/>
    ${eyes(58, 50)}
    <path d="M54 56 q4 3 8 0" fill="none"/>
    <path d="M78 70 L90 46 M78 70 L102 56" fill="none" stroke="#c2ccd6" stroke-width="1.5"/>
    <ellipse cx="90" cy="38" rx="9" ry="11" fill="#4fd1ff"/><ellipse cx="104" cy="50" rx="8" ry="10" fill="#ffd23a"/>
    <path d="M86 32 q2 -3 5 -3" fill="none" stroke="#ffffff" stroke-width="2"/>
    <path d="M80 30 l-4 -4 M98 28 l2 -6 M112 42 l5 -3" fill="none" stroke="#ffe066" stroke-width="2"/>
    <path d="M16 46 l-5 7 h5 l-5 7" fill="none" stroke="#ffe066" stroke-width="2.5"/></g>`,

  // Microwaves: a cafeteria cook carrying a humming microwave.
  mira: `${SHADOW}<g ${O}>
    ${legs('#3a3f47')}
    ${torso('#f4f6f8')}
    <path d="M58 62 v32" fill="none" stroke="#c2ccd6" stroke-width="1.5"/><circle cx="52" cy="72" r="1.6" fill="#0b0f14" stroke="none"/><circle cx="52" cy="82" r="1.6" fill="#0b0f14" stroke="none"/>
    ${head('#c08a68', 58, 46)}
    <path d="M44 38 h28 v-6 q4 -12 -6 -12 q-4 -6 -10 0 q-8 -6 -12 6 q-6 4 0 12Z" fill="#ffffff"/>
    ${eyes(58, 48)}
    <path d="M54 55 q4 3 8 0" fill="none"/>
    <rect x="70" y="60" width="40" height="28" rx="4" fill="#9aa6b2"/>
    <rect x="74" y="64" width="24" height="20" rx="2" fill="#1a2430"/>
    <path d="M77 74 q3 -4 6 0 q3 4 6 0 q3 -4 6 0" fill="none" stroke="#ffb347" stroke-width="2"/>
    <circle cx="104" cy="68" r="2" fill="#6bff9a" stroke="none"/><rect x="101" y="74" width="6" height="2" fill="#0b0f14" stroke="none"/><rect x="101" y="79" width="6" height="2" fill="#0b0f14" stroke="none"/>
    <path d="M110 58 q4 -6 0 -12" fill="none" stroke="#ffb347" stroke-width="2" opacity=".7"/></g>`,

  // Resonance: an opera singer hitting the note that cracks a wine glass.
  aria: `${SHADOW}
    <path d="M78 46 q4 -4 0 -8 M84 50 q6 -6 0 -14" fill="none" stroke="#ff8af0" stroke-width="2"/>
    <text x="86" y="26" font-family="Georgia, serif" font-size="14" fill="#ff8af0">&#9834;</text>
    <g ${O}>
    <path d="M44 62 h30 l14 46 h-58Z" fill="#a2264a"/>
    <path d="M38 96 Q59 90 82 96" fill="none" stroke="#ffd166" stroke-width="2"/>
    ${head('#e8c0a0', 59, 46)}
    <path d="M44 48 Q40 26 59 26 Q78 26 74 44 Q70 30 58 32 Q48 34 50 52 Q44 56 44 48Z" fill="#3a1d28"/>
    <circle cx="59" cy="24" r="5" fill="#3a1d28"/>
    ${eyes(60, 44, 2.2)}
    <ellipse cx="66" cy="53" rx="3" ry="4" fill="#5a1020"/>
    <path d="M100 74 h12 l-2 10 q-4 4 -8 0Z" fill="#e6fbff" opacity=".85"/>
    <path d="M106 86 v12 M100 98 h12" fill="none" stroke="#c2ccd6" stroke-width="2"/>
    <path d="M104 74 l2 5 l-2 3" fill="none" stroke="#ff5d5d" stroke-width="1.4"/>
    <path d="M74 68 L88 60" fill="none" stroke-width="5"/><path d="M74 68 L88 60" fill="none" stroke="#e8c0a0" stroke-width="3"/></g>`,

  // Liquid nitrogen: a lab tech pouring from a dewar flask; cold fog and ice.
  'cryo-vex': `${SHADOW}
    <path d="M86 96 q8 -8 16 0 q8 -6 14 2 q-14 8 -30 -2Z" fill="#e6f7ff" opacity=".8"/>
    <path d="M20 22 l4 4 m0 -4 l-4 4 M100 18 l4 4 m0 -4 l-4 4" stroke="#bfeaff" stroke-width="1.6"/>
    <g ${O}>
    ${legs('#2f3a4a')}
    ${torso('#e6f2fa')}
    <path d="M58 62 v32" fill="none" stroke="#b7c8d6" stroke-width="1.5"/>
    <rect x="46" y="68" width="8" height="10" rx="2" fill="#4fd1ff"/>
    ${head('#d0a888')}
    <path d="M44 42 Q44 26 59 26 Q74 26 74 42 L70 34 L64 38 L58 30 L52 38 L46 34Z" fill="#e6edf3"/>
    <rect x="44" y="40" width="30" height="9" rx="4" fill="#3a4250"/>
    <circle cx="52" cy="44" r="4" fill="#bfeaff"/><circle cx="66" cy="44" r="4" fill="#bfeaff"/>
    <circle cx="52" cy="44" r="1.8" fill="${EYE}" stroke="none"/><circle cx="66" cy="44" r="1.8" fill="${EYE}" stroke="none"/>
    <path d="M78 58 h14 v6 l4 4 v20 h-22 v-20 l4 -4Z" fill="#c9d3dd" transform="rotate(30 86 72)"/>
    <path d="M94 64 q6 8 4 18" fill="none" stroke="#bfeaff" stroke-width="3"/>
    <path d="M90 60 q4 -8 0 -14 M98 64 q6 -8 2 -16" fill="none" stroke="#ffffff" stroke-width="2" opacity=".8"/></g>`,

  // Radioactive decay: a glowing physicist in a lead coat with the radiation sign.
  isotope: `<circle cx="60" cy="68" r="52" fill="url(#g-glow-green)" opacity=".7"/>
    <circle cx="16" cy="30" r="2" fill="#d8ff6b"/><circle cx="104" cy="24" r="2.5" fill="#d8ff6b"/><circle cx="100" cy="94" r="1.6" fill="#d8ff6b"/><circle cx="18" cy="92" r="1.6" fill="#d8ff6b"/>
    <path d="M100 24 L112 14 M16 30 L6 22" stroke="#d8ff6b" stroke-width="1.2" stroke-dasharray="2 2"/>
    ${SHADOW}<g ${O}>
    ${legs('#3a3f47')}
    <path d="M38 60 h42 l8 48 h-58Z" fill="#6a717a"/>
    <path d="M59 60 v48" fill="none" stroke="#4a4f57" stroke-width="2"/>
    <circle cx="59" cy="80" r="10" fill="#ffd23a"/>
    <path d="M59 80 L53 70 A11 11 0 0 1 65 70Z M59 80 L70 81 A11 11 0 0 1 64 90Z M59 80 L54 90 A11 11 0 0 1 48 81Z" fill="#0b0f14" stroke="none"/>
    <circle cx="59" cy="80" r="2.4" fill="#ffd23a" stroke="none"/>
    ${head('#e8d0b8', 59, 44)}
    <path d="M44 46 Q40 24 59 24 Q78 24 74 46 L72 36 Q60 40 46 36Z" fill="#d8ff6b"/>
    <rect x="44" y="40" width="30" height="10" rx="4" fill="#1a2a1a" opacity=".85"/>
    ${eyes(59, 45)}
    <path d="M84 70 L96 60" fill="none" stroke-width="5"/>
    <circle cx="100" cy="56" r="7" fill="#d8ff6b"/><circle cx="100" cy="56" r="3" fill="#ffffff" stroke="none"/></g>`,

  // ===================== SUPPORT =====================

  // Photosynthesis: a gardener with leaf wings soaking up sunlight.
  chloro: `${SHADOW}
    <circle cx="100" cy="16" r="9" fill="#ffd23a"/>
    <path d="M92 24 L80 36 M98 28 L94 40" stroke="#ffe066" stroke-width="2"/>
    <g ${O}>
    <path d="M46 66 Q20 50 14 26 Q36 30 50 58Z" fill="#4fbf5a"/>
    <path d="M44 74 Q14 74 6 56 Q28 52 46 70Z" fill="#6ad86a"/>
    <path d="M46 64 L22 36 M44 72 L14 60" fill="none" stroke="#2f8a3a" stroke-width="1.6"/>
    ${legs('#5a4a2c')}
    ${torso('#8acb6a')}
    <path d="M46 70 h26 v24 h-26Z" fill="#c9a26a"/><path d="M50 76 h18" fill="none" stroke="#8a6a3a" stroke-width="2"/>
    ${head('#d9b08c')}
    <path d="M38 40 h42 l-6 -8 q-15 -6 -30 0Z" fill="#e0c88a"/>
    <path d="M60 24 q6 -10 14 -8 q-2 8 -14 8Z" fill="#4fbf5a"/>
    ${eyes(59, 47)}
    <path d="M54 55 q4 3 8 0" fill="none"/>
    <path d="M78 70 L90 84" fill="none" stroke="#9aa6b2" stroke-width="3"/>
    <path d="M86 84 h12 l-2 14 h-8Z" fill="#c4632c"/><path d="M92 84 q-4 -10 2 -14 q4 6 -2 14" fill="#4fbf5a"/></g>`,

  // Insulation: a counselor whose body is a vacuum flask. Steam from the cup-hat.
  thermos: `${SHADOW}
    <path d="M52 12 q-4 -6 0 -10 M62 14 q-4 -6 0 -12 M72 12 q-4 -6 0 -10" fill="none" stroke="#e6edf3" stroke-width="2" opacity=".7"/>
    <g ${O}>
    <rect x="42" y="96" width="12" height="12" rx="3" fill="#2a3a5a"/><rect x="64" y="96" width="12" height="12" rx="3" fill="#2a3a5a"/>
    <rect x="36" y="36" width="46" height="64" rx="12" fill="#d44a3a"/>
    <rect x="40" y="52" width="38" height="36" rx="6" fill="#c9d3dd"/>
    <path d="M44 52 v36" fill="none" stroke="#ffffff" stroke-width="3"/>
    <rect x="42" y="22" width="34" height="16" rx="4" fill="#9aa6b2"/>
    <path d="M42 30 h34" fill="none" stroke="#6b7c8f" stroke-width="2"/>
    <circle cx="52" cy="66" r="3" fill="${EYE}" stroke="none"/><circle cx="66" cy="66" r="3" fill="${EYE}" stroke="none"/>
    <path d="M54 76 q5 4 10 0" fill="none"/>
    <path d="M82 52 q14 0 14 14 q0 14 -14 14" fill="none" stroke-width="5"/><path d="M82 52 q14 0 14 14 q0 14 -14 14" fill="none" stroke="#d44a3a" stroke-width="2.5"/>
    <path d="M36 66 L24 78" fill="none" stroke-width="5"/><circle cx="22" cy="80" r="5" fill="#f0c8a6"/></g>`,

  // Symbiosis: a fungus (orange cap) and an alga (green dots) sharing one rocky body.
  lichen: `${SHADOW}<g ${O}>
    <path d="M24 104 Q18 76 34 64 Q50 54 68 58 Q92 60 98 82 Q102 100 88 106Z" fill="#8a8f84"/>
    <path d="M30 90 Q28 72 44 66 Q56 64 60 74 Q50 76 46 88Z" fill="#c9d65a"/>
    <path d="M60 66 Q72 58 86 66 Q94 74 92 88 Q80 80 66 82Z" fill="#a8c84a"/>
    <circle cx="40" cy="80" r="3" fill="#6aa83a"/><circle cx="48" cy="72" r="2.4" fill="#6aa83a"/><circle cx="80" cy="72" r="2.6" fill="#6aa83a"/><circle cx="72" cy="78" r="2" fill="#6aa83a"/>
    <path d="M52 58 Q50 34 66 30 Q84 30 84 46 Q76 42 66 46 Q60 50 60 58Z" fill="#ff9a3a"/>
    <path d="M62 46 Q64 54 62 60" fill="none" stroke="#c96a1a" stroke-width="2"/>
    <circle cx="68" cy="38" r="2" fill="#ffe0b0" stroke="none"/><circle cx="76" cy="36" r="1.6" fill="#ffe0b0" stroke="none"/>
    <circle cx="52" cy="88" r="4" fill="#0b0f14" stroke="none"/><circle cx="70" cy="88" r="4" fill="#0b0f14" stroke="none"/>
    <circle cx="53" cy="87" r="2" fill="${EYE}" stroke="none"/><circle cx="71" cy="87" r="2" fill="${EYE}" stroke="none"/>
    <path d="M58 96 q4 3 8 0" fill="none"/>
    <path d="M28 70 L20 60 M96 76 L106 68" fill="none" stroke-width="4"/></g>`,

  // Mitochondria: a bean-shaped cell part with folded insides, carrying an ATP battery.
  mito: `${SHADOW}<g ${O}>
    <rect x="44" y="92" width="10" height="16" rx="3" fill="#8a3a4a"/><rect x="66" y="92" width="10" height="16" rx="3" fill="#8a3a4a"/>
    <ellipse cx="60" cy="64" rx="34" ry="30" fill="#ff8a6a" transform="rotate(-12 60 64)"/>
    <ellipse cx="60" cy="64" rx="27" ry="23" fill="#ffc0a0" transform="rotate(-12 60 64)"/>
    <path d="M36 70 Q40 52 44 70 Q48 86 52 64 Q56 44 60 66 Q64 86 68 60 Q72 44 76 62 Q80 76 84 56" fill="none" stroke="#e05a4a" stroke-width="3"/>
    <circle cx="50" cy="48" r="4" fill="#0b0f14" stroke="none"/><circle cx="66" cy="45" r="4" fill="#0b0f14" stroke="none"/>
    <circle cx="51" cy="47" r="2" fill="${EYE}" stroke="none"/><circle cx="67" cy="44" r="2" fill="${EYE}" stroke="none"/>
    <rect x="92" y="58" width="16" height="26" rx="3" fill="#3fbf6b"/>
    <rect x="96" y="54" width="8" height="4" fill="#c9d3dd"/>
    <text x="100" y="74" font-family="Consolas, monospace" font-size="6" fill="#0b0f14" stroke="none" text-anchor="middle">ATP</text>
    <path d="M90 66 L86 66" fill="none" stroke-width="4"/></g>`,

  // Antibodies: a Y-shaped immune protein in a medic band, gripping a germ.
  'anti-b': `${SHADOW}<g ${O}>
    <rect x="48" y="92" width="10" height="16" rx="3" fill="#3a4a8a"/><rect x="64" y="92" width="10" height="16" rx="3" fill="#3a4a8a"/>
    <path d="M52 96 V58 L30 30 L38 22 L61 50 L84 22 L92 30 L70 58 V96Z" fill="#6a8aff"/>
    <path d="M56 96 V60 M66 96 V60" fill="none" stroke="#4a6ae0" stroke-width="2"/>
    <path d="M34 26 L26 18 M88 26 L96 18" fill="none" stroke="#ffd23a" stroke-width="4"/>
    <rect x="50" y="64" width="22" height="8" rx="2" fill="#ffffff"/>
    <path d="M58 66 h6 M61 64 v8" fill="none" stroke="#ff5d5d" stroke-width="2"/>
    <circle cx="56" cy="80" r="3" fill="${EYE}" stroke="none"/><circle cx="66" cy="80" r="3" fill="${EYE}" stroke="none"/>
    <circle cx="100" cy="14" r="7" fill="#9ad86a"/>
    <path d="M100 7 v-3 M107 14 h3 M105 9 l2 -2 M95 9 l-2 -2" fill="none" stroke-width="1.6"/>
    <circle cx="98" cy="13" r="1.4" fill="#ff4f5e" stroke="none"/></g>`,

  // Capacitor: an electrician with two charged metal plates and a spark between them.
  cap: `${SHADOW}<g ${O}>
    ${legs('#2a3040')}
    ${torso('#3a4a6a')}
    <path d="M44 72 h30" fill="none" stroke="#ffe066" stroke-width="3"/>
    ${head('#b98a6a', 58, 46)}
    <path d="M43 42 Q44 26 58 26 Q73 26 73 42Z" fill="#ffe066"/>
    <path d="M40 42 h36" fill="none" stroke="#c49a1a" stroke-width="3"/>
    ${eyes(58, 48)}
    <rect x="80" y="38" width="7" height="50" rx="2" fill="#c9d3dd"/>
    <rect x="100" y="38" width="7" height="50" rx="2" fill="#c9d3dd"/>
    <text x="83" y="34" font-family="Consolas, monospace" font-size="10" fill="#ff5d5d" stroke="none" text-anchor="middle">+</text>
    <text x="104" y="34" font-family="Consolas, monospace" font-size="10" fill="#5fb8ff" stroke="none" text-anchor="middle">−</text>
    <path d="M89 52 l6 4 l-4 4 l6 4 l-4 4 l6 4" fill="none" stroke="#ffe066" stroke-width="2.5"/>
    <path d="M76 70 L80 70" fill="none" stroke-width="5"/></g>`,

  // Geodynamo: a geophysicist carrying a spinning iron core, with magnetic field loops.
  dynamo: `${SHADOW}
    <g fill="none" stroke="#ff6b6b" stroke-width="1.6" opacity=".6">
      <path d="M92 50 Q120 20 92 14 Q70 14 92 50"/><path d="M92 74 Q120 104 92 110"/>
      <path d="M92 50 Q130 60 92 74"/>
    </g>
    <g ${O}>
    ${legs('#3a2f28')}
    ${torso('#7a5a3a')}
    <path d="M44 66 L74 90" fill="none" stroke="#c9a26a" stroke-width="3"/>
    ${head('#d0a080')}
    <path d="M44 42 Q42 26 59 26 Q76 26 74 42 Q68 34 58 36 Q50 34 44 42Z" fill="#b0b8c0"/>
    ${eyes(59, 47)}
    <circle cx="92" cy="62" r="16" fill="#8a6a5a"/>
    <circle cx="92" cy="62" r="9" fill="#ffb347"/>
    <circle cx="92" cy="62" r="4" fill="#fff0c0" stroke="none"/>
    <path d="M78 54 Q92 46 106 54" fill="none" stroke="#5a4a3a" stroke-width="2"/>
    <path d="M76 68 L78 66" fill="none" stroke-width="5"/>
    <text x="92" y="40" font-family="Consolas, monospace" font-size="8" fill="#ff6b6b" stroke="none" text-anchor="middle">N</text></g>`,

  // ===================== TITAN =====================

  // Filter feeding: a blue whale swimming through the air.
  baleen: `${BIG_SHADOW}
    <path d="M16 18 q4 -10 8 0 M20 10 v-6" fill="none" stroke="#bfeaff" stroke-width="2" opacity=".7"/>
    <g ${O}>
    <path d="M6 60 L0 38 L18 52 L4 72Z" fill="#3a6ab0"/>
    <path d="M10 58 Q22 30 64 30 Q104 32 116 60 Q112 80 88 86 Q50 92 22 78 Q12 70 10 58Z" fill="#4a7ac8"/>
    <path d="M24 74 Q60 90 112 66 Q110 80 88 86 Q50 92 24 74Z" fill="#c9dcf0"/>
    <path d="M40 80 v6 M50 82 v7 M60 83 v7 M70 82 v7 M80 80 v7 M90 78 v6" fill="none" stroke="#7f9cbf" stroke-width="1.6"/>
    <path d="M96 66 Q108 64 116 60" fill="none" stroke-width="2"/>
    <path d="M52 76 Q40 96 30 100 Q46 100 60 82Z" fill="#3a6ab0"/>
    <circle cx="98" cy="54" r="3.4" fill="${EYE}" stroke="none"/>
    <path d="M30 44 q4 -2 8 0 M44 38 q4 -2 8 0 M60 36 q4 -2 8 0" fill="none" stroke="#7fa6dd" stroke-width="2"/>
    <path d="M86 30 Q82 18 88 10" fill="none" stroke="#bfeaff" stroke-width="2.5"/></g>`,

  // Tsunami: a giant wave of harbor water with a foaming crest.
  undertow: `${BIG_SHADOW}<g ${O}>
    <path d="M6 108 Q4 60 30 34 Q56 10 88 18 Q114 26 112 50 Q100 38 86 42 Q70 48 76 64 Q84 78 102 74 Q100 96 112 108Z" fill="url(#g-sea)"/>
    <path d="M86 42 Q70 48 76 64 Q84 78 102 74" fill="none" stroke="#173f7a" stroke-width="2"/>
    <path d="M30 34 Q56 10 88 18 Q114 26 112 50 Q104 44 96 44 Q100 34 88 30 Q66 26 48 40Z" fill="#e6fbff"/>
    <circle cx="100" cy="24" r="3" fill="#ffffff"/><circle cx="110" cy="34" r="2.4" fill="#ffffff"/><circle cx="92" cy="16" r="2" fill="#ffffff"/>
    <path d="M18 84 q8 -6 16 0 M24 96 q8 -6 16 0 M40 74 q8 -6 16 0" fill="none" stroke="#7fe3ff" stroke-width="2"/>
    <circle cx="44" cy="58" r="4.5" fill="#0b0f14" stroke="none"/><circle cx="60" cy="56" r="4.5" fill="#0b0f14" stroke="none"/>
    <circle cx="45" cy="57" r="2.4" fill="${EYE}" stroke="none"/><circle cx="61" cy="55" r="2.4" fill="${EYE}" stroke="none"/>
    <path d="M46 70 q8 4 16 0" fill="none"/></g>`,

  // Glacier: a huge ice sheet giant with layers, cracks and rocks frozen in its feet.
  glacier: `${BIG_SHADOW}<g ${O}>
    <path d="M24 108 v-18 h24 v18Z M72 108 v-18 h24 v18Z" fill="#9fc6e0"/>
    <circle cx="32" cy="104" r="4" fill="#7a7068"/><circle cx="86" cy="102" r="5" fill="#8a8078"/><circle cx="44" cy="100" r="3" fill="#6a625a"/>
    <path d="M14 92 Q8 56 26 40 L44 26 L60 14 L76 26 L94 40 Q112 56 106 92Z" fill="url(#g-ice)"/>
    <path d="M14 66 Q60 58 106 66 M14 80 Q60 72 106 80 M24 50 Q60 42 96 50" fill="none" stroke="#6fb0dc" stroke-width="2"/>
    <path d="M46 30 l4 14 l-6 10 l6 12 M78 44 l-4 10 l6 10" fill="none" stroke="#4f8fc0" stroke-width="2.5"/>
    <path d="M50 22 L60 14 L70 22 L64 20 L60 24 L56 20Z" fill="#ffffff"/>
    <rect x="48" y="30" width="24" height="7" rx="3" fill="#1a3a5a"/>
    <circle cx="54" cy="33.5" r="2.4" fill="${EYE}" stroke="none"/><circle cx="66" cy="33.5" r="2.4" fill="${EYE}" stroke="none"/>
    <path d="M14 60 L2 84 L12 88 M106 60 L118 84 L108 88" fill="#bfe0f5"/></g>`,

  // Tornado: a spinning storm funnel with debris and lightning.
  vortex: `<ellipse cx="60" cy="111" rx="22" ry="5" fill="#000" opacity=".4"/>
    <path d="M100 20 l-6 10 h6 l-6 10" fill="none" stroke="#ffe066" stroke-width="2.5"/>
    <g ${O}>
    <path d="M8 14 Q60 2 112 14 Q104 34 88 46 Q80 62 72 76 Q68 92 62 108 Q54 92 52 76 Q42 60 32 46 Q14 34 8 14Z" fill="url(#g-storm)"/>
    <path d="M14 22 Q60 34 106 22 M26 40 Q60 50 92 40 M40 58 Q62 66 80 58 M50 76 Q62 82 72 76 M56 92 Q62 96 66 92" fill="none" stroke="#c9d3e0" stroke-width="2.5"/>
    <circle cx="48" cy="30" r="4.5" fill="#0b0f14" stroke="none"/><circle cx="72" cy="30" r="4.5" fill="#0b0f14" stroke="none"/>
    <circle cx="49" cy="29" r="2.4" fill="${EYE}" stroke="none"/><circle cx="73" cy="29" r="2.4" fill="${EYE}" stroke="none"/>
    <rect x="16" y="64" width="10" height="6" rx="1" fill="#8a6a4a" transform="rotate(-30 21 67)"/>
    <rect x="94" y="74" width="8" height="8" rx="1" fill="#9aa6b2" transform="rotate(20 98 78)"/>
    <path d="M30 90 l6 -4 M86 56 l8 -2" fill="none" stroke="#6a5a4a" stroke-width="3"/></g>`,

  // Expanding universe (Ancient): an astronomer in a star-field robe with galaxies flying apart.
  cosma: `
    <circle cx="18" cy="22" r="12" fill="url(#g-galaxy)"/><circle cx="102" cy="18" r="10" fill="url(#g-galaxy)"/><circle cx="104" cy="92" r="9" fill="url(#g-galaxy)"/><circle cx="14" cy="88" r="8" fill="url(#g-galaxy)"/>
    <path d="M28 30 L8 10 M92 24 L114 6 M96 86 L116 102 M22 82 L4 96" stroke="#c9a2ff" stroke-width="1.4" stroke-dasharray="3 3"/>
    <path d="M8 10 l1 5 M8 10 l5 1 M114 6 l-5 1 M114 6 l-1 5 M116 102 l-1 -5 M116 102 l-5 -1 M4 96 l5 -1 M4 96 l1 5" stroke="#c9a2ff" stroke-width="1.4"/>
    ${SHADOW}<g ${O}>
    <path d="M60 60 Q34 64 30 108 h60 Q86 64 60 60Z" fill="#1a1a4a"/>
    <path d="M60 60 Q40 70 40 108 M60 60 Q80 70 80 108" fill="none" stroke="#ffd166" stroke-width="2"/>
    <circle cx="48" cy="84" r="1.6" fill="#ffffff" stroke="none"/><circle cx="70" cy="92" r="1.4" fill="#ffffff" stroke="none"/><circle cx="58" cy="100" r="1.2" fill="#ffffff" stroke="none"/><circle cx="66" cy="76" r="1.2" fill="#ffffff" stroke="none"/>
    ${head('#d8b090', 60, 48, 13)}
    <path d="M46 50 Q42 30 60 30 Q78 30 74 50 Q72 40 60 40 Q50 40 46 50Z" fill="#6a4a8a"/>
    <path d="M44 34 Q60 18 76 34 L72 30 L60 22 L48 30Z" fill="#ffd166"/>
    <circle cx="60" cy="24" r="3" fill="#ffffff"/>
    ${eyes(60, 50)}
    <path d="M78 74 L104 52" fill="none" stroke-width="8"/><path d="M78 74 L104 52" fill="none" stroke="#c9a26a" stroke-width="5"/>
    <circle cx="106" cy="50" r="4" fill="#bfeaff"/>
    <path d="M80 82 L72 108 M80 82 L88 108" fill="none" stroke="#5a4a3a" stroke-width="2.5"/></g>`,
};
