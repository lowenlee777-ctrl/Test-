// baseArt — drawings for the two bases and the battle background, written as SVG.
// BootScene turns them into Phaser textures:
//   "base-ark"         → P's Ark (the player's base, left side)
//   "base-spire"       → Dr. Null's Entropy Spire (the enemy base, right side)
//   "bg-frozen-harbor" → the background for Chapter 1 (Frozen Harbor)
//
// Colors follow the units: the Echoes' side is cyan (the "signal"),
// the Nullborn side is red and purple.

// Dark outline used by every drawing. outline(4) gives a thicker one.
// (An SVG tag may only set stroke-width once, so use outline() instead of adding a second stroke-width.)
const outline = (width) => `stroke="#0b0f14" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
const O = outline(3);

// ---------------------------------------------------------------------------
// The Ark: a sealed research vault half buried in snow. 200 x 220, ground at y = 212.
// ---------------------------------------------------------------------------
export const ARK_SIZE = { width: 200, height: 220 };

const ARK = `
<defs>
  <radialGradient id="ark-glow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#7fe3ff" stop-opacity=".9"/><stop offset="1" stop-color="#7fe3ff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="ark-wall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7d8a99"/><stop offset="1" stop-color="#4a5563"/>
  </linearGradient>
</defs>
<ellipse cx="100" cy="212" rx="96" ry="7" fill="#000" opacity=".4"/>
<!-- antenna mast with a dish and a signal light -->
<g ${O}>
  <path d="M38 96 L44 22" fill="none" stroke-width="5"/>
  <path d="M38 96 L44 22" fill="none" stroke="#8796a8" stroke-width="2.5"/>
  <path d="M30 40 Q40 52 56 46 Q46 32 30 40Z" fill="#c9d3dd"/>
</g>
<circle cx="44" cy="20" r="14" fill="url(#ark-glow)"/>
<circle cx="44" cy="20" r="4" fill="#dff8ff"/>
<path d="M58 14 q8 6 0 12 M64 9 q13 11 0 22" fill="none" stroke="#7fe3ff" stroke-width="2" opacity=".8"/>
<g ${O}>
  <!-- main vault: a low concrete dome -->
  <path d="M8 212 L14 110 Q100 56 186 110 L192 212Z" fill="url(#ark-wall)"/>
  <path d="M18 140 Q100 100 182 140" fill="none" stroke="#3b4552" stroke-width="2.5"/>
  <path d="M14 176 H186" fill="none" stroke="#3b4552" stroke-width="2.5"/>
  <!-- snow on the roof -->
  <path d="M14 112 Q100 56 186 112 Q170 104 156 110 Q140 96 118 102 Q100 90 80 100 Q60 94 46 106 Q30 102 14 112Z" fill="#eef6ff"/>
  <!-- glowing windows -->
  <rect x="22" y="150" width="22" height="12" rx="3" fill="#1b4a5e"/>
  <rect x="156" y="150" width="22" height="12" rx="3" fill="#1b4a5e"/>
  <!-- the big round vault door -->
  <circle cx="100" cy="160" r="46" fill="#5c6977"/>
  <circle cx="100" cy="160" r="36" fill="#8a96a3"/>
  <circle cx="100" cy="160" r="12" fill="#3b4552"/>
  <path d="M100 124 V148 M100 172 V196 M64 160 H88 M112 160 H136 M75 135 L91 151 M109 169 L125 185 M125 135 L109 151 M91 169 L75 185" fill="none" stroke="#3b4552" stroke-width="4"/>
  <!-- hazard stripes along the bottom -->
  <path d="M8 212 L10 198 H190 L192 212Z" fill="#3a3f47"/>
</g>
<path d="M20 205 l8 -6 M40 205 l8 -6 M60 205 l8 -6 M132 205 l8 -6 M152 205 l8 -6 M172 205 l8 -6" stroke="#ffd23a" stroke-width="3"/>
<rect x="25" y="153" width="16" height="6" rx="2" fill="#7fe3ff" opacity=".85"/>
<rect x="159" y="153" width="16" height="6" rx="2" fill="#7fe3ff" opacity=".85"/>
<circle cx="100" cy="160" r="40" fill="none" stroke="#7fe3ff" stroke-width="2.5" opacity=".9"/>
<circle cx="100" cy="160" r="5" fill="#7fe3ff"/>
<!-- icicles under the roof edge -->
<path d="M30 110 l3 10 l3 -10 M150 98 l3 9 l3 -9 M168 106 l2 8 l2 -8" fill="#dff3ff" stroke="none"/>
`;

// ---------------------------------------------------------------------------
// The Entropy Spire: a jagged black tower with a red core. 200 x 340, ground at y = 332.
// ---------------------------------------------------------------------------
export const SPIRE_SIZE = { width: 200, height: 340 };

const SPIRE = `
<defs>
  <radialGradient id="spire-glow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ff4f5e" stop-opacity=".95"/><stop offset="1" stop-color="#ff4f5e" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="spire-body" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#3a2040"/><stop offset=".55" stop-color="#1e1324"/><stop offset="1" stop-color="#120b16"/>
  </linearGradient>
</defs>
<ellipse cx="100" cy="332" rx="96" ry="8" fill="#000" opacity=".45"/>
<!-- red glow behind the tower -->
<ellipse cx="100" cy="150" rx="80" ry="120" fill="url(#spire-glow)" opacity=".35"/>
<!-- floating shards around the tip -->
<g ${outline(2.5)}>
  <path d="M40 40 L48 24 L54 44Z" fill="#2a1830"/>
  <path d="M150 58 L162 40 L164 66Z" fill="#2a1830"/>
  <path d="M30 120 L36 106 L42 124Z" fill="#2a1830"/>
  <path d="M166 140 L176 126 L178 148Z" fill="#2a1830"/>
</g>
<g ${O}>
  <!-- wide rocky foot -->
  <path d="M4 332 L22 280 L50 262 L150 262 L178 280 L196 332Z" fill="#2a2230"/>
  <path d="M30 300 l14 -10 M160 296 l-12 -12 M90 280 l10 14" fill="none" stroke="#ff4f5e" stroke-width="2"/>
  <!-- side spikes leaning outward -->
  <path d="M52 270 L18 170 L66 236Z" fill="#24162b"/>
  <path d="M148 270 L184 160 L136 236Z" fill="#1a1020"/>
  <!-- the main tower -->
  <path d="M50 266 L72 120 L88 70 L100 6 L112 70 L128 120 L150 266Z" fill="url(#spire-body)"/>
  <path d="M100 6 L96 120 L80 266" fill="none" stroke="#5a3466" stroke-width="2"/>
  <!-- ring bands -->
  <path d="M66 160 Q100 172 134 160 M58 214 Q100 228 142 214" fill="none" stroke="#5a3466" stroke-width="3"/>
  <!-- the red core (Dr. Null's eye) -->
  <path d="M74 132 Q100 108 126 132 Q100 156 74 132Z" fill="#1a0a10"/>
</g>
<circle cx="100" cy="132" r="26" fill="url(#spire-glow)"/>
<circle cx="100" cy="132" r="9" fill="#ff4f5e"/>
<circle cx="100" cy="132" r="4" fill="#ffd0d4"/>
<!-- glowing red cracks -->
<path d="M90 80 l6 14 l-4 10 M112 180 l-8 12 l6 12 M78 230 l10 8 M122 240 l-6 10" fill="none" stroke="#ff4f5e" stroke-width="2.5"/>
<path d="M100 6 L100 0" stroke="#ff4f5e" stroke-width="3"/>
<circle cx="100" cy="6" r="5" fill="#ff4f5e"/>
`;

// ---------------------------------------------------------------------------
// Background: the Frozen Harbor, as wide as the lane.
// Left (Ark side) = calm, cyan aurora, harbor lights still working.
// Right (Spire side) = Dr. Null's land: red storm sky, broken cranes, cracked ice.
// Size 2400 x 1380. The lane's ground line is at y = 1140 in this picture.
// ---------------------------------------------------------------------------
export const BG_SIZE = { width: 2400, height: 1380, groundY: 1140 };

// A tiny "random" number maker that always gives the same numbers,
// so the stars and snow land in the same places every time.
function makeRandom(seed) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function buildBackground() {
  const random = makeRandom(7);
  const W = BG_SIZE.width;
  const G = BG_SIZE.groundY;

  // Stars: more on the calm left side, fewer in the stormy right side.
  let stars = '';
  for (let i = 0; i < 140; i++) {
    const x = Math.pow(random(), 1.6) * W;   // bunched toward the left
    const y = random() * 800;
    const r = 0.8 + random() * 1.8;
    stars += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#ffffff" opacity="${(0.3 + random() * 0.6).toFixed(2)}"/>`;
  }

  // Falling snow over the whole picture.
  let snow = '';
  for (let i = 0; i < 160; i++) {
    const x = random() * W;
    const y = random() * G;
    snow += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1 + random() * 2).toFixed(1)}" fill="#eaf6ff" opacity=".5"/>`;
  }

  // Ice floes floating on the sea.
  let floes = '';
  for (let i = 0; i < 26; i++) {
    const x = random() * W;
    const y = 1060 + random() * 60;
    const w = 20 + random() * 50;
    floes += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${w.toFixed(0)}" ry="${(w * 0.18).toFixed(0)}" fill="url(#bg-floe)"/>`;
  }

  return `
<defs>
  <!-- sky colors change from left (Echoes) to right (Nullborn) -->
  <linearGradient id="bg-sky" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#123a52"/><stop offset=".45" stop-color="#16243a"/>
    <stop offset=".7" stop-color="#28162e"/><stop offset="1" stop-color="#4a1020"/>
  </linearGradient>
  <linearGradient id="bg-top" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#04060a" stop-opacity=".85"/><stop offset=".7" stop-color="#04060a" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="bg-red-glow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ff3b4e" stop-opacity=".55"/><stop offset="1" stop-color="#ff3b4e" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="bg-cyan-glow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#7fe3ff" stop-opacity=".35"/><stop offset="1" stop-color="#7fe3ff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="bg-aurora" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#6bffb8"/><stop offset=".6" stop-color="#5fd0ff"/><stop offset="1" stop-color="#5fd0ff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="bg-far" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#2c4a60"/><stop offset=".5" stop-color="#262c40"/><stop offset="1" stop-color="#3a1a28"/>
  </linearGradient>
  <linearGradient id="bg-near" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#1c3346"/><stop offset=".5" stop-color="#1a1d2c"/><stop offset="1" stop-color="#26101a"/>
  </linearGradient>
  <linearGradient id="bg-sea" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#0f2c3e"/><stop offset=".5" stop-color="#0e1626"/><stop offset="1" stop-color="#200a14"/>
  </linearGradient>
  <linearGradient id="bg-floe" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d8ecf8" stop-opacity=".8"/><stop offset="1" stop-color="#8fb0c4" stop-opacity=".5"/>
  </linearGradient>
  <linearGradient id="bg-ground" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#3c5468"/><stop offset=".5" stop-color="#2a3040"/><stop offset="1" stop-color="#2a1620"/>
  </linearGradient>
  <linearGradient id="bg-snowline" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#e8f4ff"/><stop offset=".55" stop-color="#b8c4d4"/><stop offset="1" stop-color="#5a3a48"/>
  </linearGradient>
</defs>

<!-- sky -->
<rect width="${W}" height="${G}" fill="url(#bg-sky)"/>
<rect width="${W}" height="${G}" fill="url(#bg-top)"/>
${stars}

<!-- Echo side: aurora ribbons -->
<path d="M-50 300 Q250 160 520 280 T1050 240" fill="none" stroke="url(#bg-aurora)" stroke-width="60" opacity=".22"/>
<path d="M-50 380 Q300 250 600 360 T1150 320" fill="none" stroke="url(#bg-aurora)" stroke-width="34" opacity=".18"/>
<circle cx="260" cy="900" r="420" fill="url(#bg-cyan-glow)"/>

<!-- Nullborn side: red glow and storm clouds -->
<circle cx="2250" cy="820" r="620" fill="url(#bg-red-glow)"/>
<path d="M1500 260 Q1600 180 1720 230 Q1800 150 1920 210 Q2040 130 2160 200 Q2280 140 2420 190 V380 Q2300 340 2180 380 Q2060 330 1940 370 Q1820 320 1700 360 Q1600 330 1500 360Z" fill="#1a0c18" opacity=".85"/>
<path d="M1700 360 Q1820 320 1940 370 Q2060 330 2180 380 Q2300 340 2420 380" fill="none" stroke="#ff4f5e" stroke-width="4" opacity=".35"/>
<path d="M2050 380 l-30 90 l26 -6 l-40 110" fill="none" stroke="#ff9aa6" stroke-width="4" opacity=".55"/>

<!-- far ice cliffs -->
<path d="M0 960 L80 860 L170 900 L260 800 L380 880 L470 830 L600 910 L720 840 L860 900 L980 820 L1100 890
         L1240 830 L1380 900 L1500 820 L1620 880 L1740 780 L1860 870 L1980 760 L2100 850 L2220 740 L2320 830 L2400 790 V1040 H0Z"
      fill="url(#bg-far)"/>
<path d="M260 800 L240 840 L280 836Z M980 820 L962 852 L1000 850Z M1500 820 L1482 852 L1520 850Z" fill="#cfe4f2" opacity=".55"/>
<!-- nearer hills -->
<path d="M0 1010 Q160 950 320 990 Q520 940 700 1000 Q900 950 1100 995 Q1300 950 1500 1000 Q1700 940 1900 990 Q2100 930 2400 980 V1060 H0Z"
      fill="url(#bg-near)"/>

<!-- sea with ice floes -->
<rect y="1040" width="${W}" height="100" fill="url(#bg-sea)"/>
<path d="M0 1050 H${W}" stroke="#7fb8d6" stroke-width="2" opacity=".25"/>
${floes}

<!-- ===== Echo side harbor: working crane and lamps ===== -->
<g ${outline(4)}>
  <path d="M520 1140 V880 M560 1140 V880 M520 940 L560 980 M560 940 L520 980 M520 1020 L560 1060 M560 1020 L520 1060" fill="none" stroke="#4d6478"/>
  <path d="M500 880 H760 M500 880 L540 840 L560 880" fill="none" stroke="#4d6478"/>
  <path d="M740 880 V960" fill="none" stroke="#2a3a48" stroke-width="2"/>
  <rect x="726" y="960" width="28" height="22" fill="#3b5266"/>
</g>
<circle cx="540" cy="838" r="6" fill="#7fe3ff"/>
<circle cx="540" cy="838" r="24" fill="url(#bg-cyan-glow)"/>
<g>
  <path d="M900 1140 V1020 M1240 1140 V1030" stroke="#33485a" stroke-width="6"/>
  <circle cx="900" cy="1016" r="7" fill="#bff1ff"/><circle cx="900" cy="1016" r="40" fill="url(#bg-cyan-glow)"/>
  <circle cx="1240" cy="1026" r="6" fill="#bff1ff" opacity=".7"/><circle cx="1240" cy="1026" r="30" fill="url(#bg-cyan-glow)"/>
</g>

<!-- ===== middle: a ship frozen into the ice ===== -->
<g ${O}>
  <path d="M1080 1060 L1120 990 H1420 L1460 1040 L1440 1060Z" fill="#26303c"/>
  <path d="M1180 990 V940 H1300 V990 M1210 940 V900 H1260 V940" fill="#2e3846"/>
  <path d="M1320 990 L1360 900" fill="none" stroke-width="5"/>
</g>
<path d="M1120 990 Q1270 980 1420 990" fill="none" stroke="#dfeefa" stroke-width="5" opacity=".7"/>
<rect x="1196" y="954" width="14" height="10" fill="#7fe3ff" opacity=".4"/>
<rect x="1270" y="954" width="14" height="10" fill="#ff4f5e" opacity=".35"/>

<!-- ===== Nullborn side: broken crane, red warning lights ===== -->
<g ${outline(4)}>
  <path d="M1720 1140 V920 M1760 1140 V930 M1720 960 L1760 1000 M1760 960 L1720 1000 M1720 1040 L1760 1080 M1760 1040 L1720 1080" fill="none" stroke="#3a2430"/>
  <path d="M1700 920 L1800 900 L1880 980 L1920 1100" fill="none" stroke="#3a2430"/>
</g>
<circle cx="1880" cy="980" r="6" fill="#ff4f5e"/><circle cx="1880" cy="980" r="26" fill="url(#bg-red-glow)"/>
<g>
  <path d="M2000 1140 L2010 1030 M1600 1140 V1040" stroke="#2e1a24" stroke-width="6"/>
  <circle cx="2010" cy="1026" r="6" fill="#ff4f5e"/><circle cx="2010" cy="1026" r="34" fill="url(#bg-red-glow)"/>
  <circle cx="1600" cy="1036" r="5" fill="#ff7a86" opacity=".6"/>
</g>
<!-- Null crystals growing out of the ground near the Spire -->
<g ${outline(2.5)}>
  <path d="M2080 1140 L2100 1060 L2124 1140Z M2120 1140 L2150 1030 L2170 1140Z M1960 1140 L1974 1090 L1992 1140Z" fill="#2a1830"/>
</g>
<path d="M2150 1030 L2160 1140 M2100 1060 L2110 1140" stroke="#ff4f5e" stroke-width="2" opacity=".6"/>

<!-- ===== ground: snowy dock on the left, cracked dark ice on the right ===== -->
<rect y="${G}" width="${W}" height="${BG_SIZE.height - G}" fill="url(#bg-ground)"/>
<path d="M0 ${G} H${W} V${G + 14} Q${W * 0.75} ${G + 22} ${W / 2} ${G + 12} Q${W / 4} ${G + 22} 0 ${G + 16}Z" fill="url(#bg-snowline)"/>
<path d="M0 ${G + 60} H1300 M0 ${G + 120} H1100 M0 ${G + 180} H900" stroke="#2c4152" stroke-width="3"/>
<path d="M160 ${G + 20} V${G + 60} M420 ${G + 60} V${G + 120} M700 ${G + 20} V${G + 60} M300 ${G + 120} V${G + 180} M980 ${G + 60} V${G + 120}" stroke="#2c4152" stroke-width="3"/>
<path d="M1500 ${G + 30} l60 30 l-20 40 l70 30 M1900 ${G + 20} l-40 50 l50 30 l-10 60 M2200 ${G + 40} l50 40 l-30 50" fill="none" stroke="#ff4f5e" stroke-width="3" opacity=".45"/>

${snow}
`;
}

// Each function returns the full SVG file text.
export function arkSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ARK_SIZE.width}" height="${ARK_SIZE.height}" viewBox="0 0 ${ARK_SIZE.width} ${ARK_SIZE.height}">${ARK}</svg>`;
}

export function spireSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SPIRE_SIZE.width}" height="${SPIRE_SIZE.height}" viewBox="0 0 ${SPIRE_SIZE.width} ${SPIRE_SIZE.height}">${SPIRE}</svg>`;
}

export function backgroundSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${BG_SIZE.width}" height="${BG_SIZE.height}" viewBox="0 0 ${BG_SIZE.width} ${BG_SIZE.height}">${buildBackground()}</svg>`;
}
