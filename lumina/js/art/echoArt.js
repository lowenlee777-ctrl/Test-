// echoArt — a drawing for every Echo, written as SVG (a picture made of shapes).
// Each drawing uses a 120 x 120 grid. The keys are the Echo ids from echoes.json.
// BootScene turns each drawing into a Phaser texture called "echo-<id>".
//
// Every Echo has cyan glowing eyes: the "signal" that rebuilt them.
//
// The 40 Genesis Pod (gacha) Echoes are drawn in echoArtGacha.js to keep this file short.

import { GACHA_ECHO_ART, GACHA_DEFS } from './echoArtGacha.js';

const O = 'stroke="#0b0f14" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const EYE = '#7fe3ff';
const SHADOW = '<ellipse cx="60" cy="110" rx="32" ry="5" fill="#000" opacity=".35"/>';

// Color gradients some drawings use (Aurora's ribbons, the black hole disk, ...).
const DEFS = `<defs>
  <linearGradient id="g-aurora" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#6bffb8"/><stop offset=".55" stop-color="#5fd0ff"/><stop offset="1" stop-color="#ff7ad9"/>
  </linearGradient>
  <radialGradient id="g-disk" cx=".5" cy=".5" r=".5">
    <stop offset=".45" stop-color="#ffffff"/><stop offset=".7" stop-color="#ffb347"/><stop offset="1" stop-color="#ff4f7a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="g-gel" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7ff5d6"/><stop offset="1" stop-color="#249a86"/>
  </linearGradient>
  <linearGradient id="g-flame" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#4fb6ff"/><stop offset=".45" stop-color="#ffd166"/><stop offset="1" stop-color="#ff5d3a"/>
  </linearGradient>
</defs>`;

const ART = {
  'scrap-sentinel': `${SHADOW}<g ${O}>
    <rect x="34" y="94" width="22" height="14" rx="5" fill="#3a3f47"/><rect x="64" y="94" width="22" height="14" rx="5" fill="#3a3f47"/>
    <rect x="30" y="52" width="60" height="44" rx="6" fill="#8a96a3"/>
    <rect x="62" y="56" width="24" height="18" rx="2" fill="#6f7b88"/>
    <path d="M30 86 h60" fill="none" stroke-width="2.5"/>
    <path d="M34 86 l6 10 M46 86 l6 10 M58 86 l6 10 M70 86 l6 10 M82 86 l6 10" fill="none" stroke="#ffd23a" stroke-width="3"/>
    <circle cx="40" cy="62" r="2" fill="#0b0f14" stroke="none"/><circle cx="80" cy="80" r="2" fill="#0b0f14" stroke="none"/>
    <rect x="38" y="24" width="44" height="28" rx="6" fill="#a3aeb9"/>
    <rect x="44" y="32" width="32" height="10" rx="4" fill="#0e1822"/>
    <circle cx="52" cy="37" r="3" fill="${EYE}" stroke="none"/><circle cx="68" cy="37" r="3" fill="${EYE}" stroke="none"/>
    <path d="M74 24 L80 10" fill="none"/><circle cx="80" cy="9" r="3" fill="#ff5d5d"/>
    <rect x="18" y="56" width="12" height="30" rx="5" fill="#6f7b88"/><rect x="90" y="56" width="12" height="30" rx="5" fill="#6f7b88"/></g>`,

  'volt-boxer': `${SHADOW}<g ${O}>
    <rect x="45" y="90" width="11" height="18" rx="3" fill="#1d2a44"/><rect x="62" y="90" width="11" height="18" rx="3" fill="#1d2a44"/>
    <path d="M42 62 h34 l2 30 h-38Z" fill="#2f6fd6"/>
    <path d="M42 80 h36" fill="none" stroke="#ffe066" stroke-width="3"/>
    <circle cx="59" cy="46" r="14" fill="#b07a58"/>
    <path d="M45 42 Q46 30 59 30 Q72 30 73 42Z" fill="#1a1a1a"/>
    <rect x="44" y="38" width="30" height="5" rx="2" fill="#ffe066"/>
    <circle cx="54" cy="48" r="2.4" fill="${EYE}" stroke="none"/><circle cx="65" cy="48" r="2.4" fill="${EYE}" stroke="none"/>
    <path d="M55 55 h8" fill="none"/>
    <circle cx="30" cy="66" r="11" fill="#e04848"/><circle cx="90" cy="58" r="11" fill="#e04848"/>
    <path d="M100 40 l-6 9 h6 l-6 9 M20 48 l-5 8 h5 l-5 8" fill="none" stroke="#ffe066" stroke-width="3"/></g>`,

  lens: `${SHADOW}
    <path d="M76 56 L120 52" stroke="#7fe3ff" stroke-width="1.5" stroke-dasharray="3 4"/>
    <g ${O}>
    <path d="M48 90 L44 108 M66 90 L70 108" fill="none" stroke-width="7"/>
    <path d="M48 90 L44 108 M66 90 L70 108" fill="none" stroke="#3a4a5c" stroke-width="4"/>
    <path d="M44 60 h28 l4 32 h-36Z" fill="#46607a"/>
    <path d="M44 62 Q30 80 34 100 M48 62 Q38 82 42 100" fill="none" stroke="#7fe3ff" stroke-width="2"/>
    <circle cx="58" cy="46" r="13" fill="#e3c6ae"/>
    <path d="M45 46 Q42 30 58 30 Q74 30 72 44 Q64 36 45 46Z" fill="#cfd8e2"/>
    <circle cx="65" cy="46" r="5" fill="#0e1822"/><circle cx="65" cy="46" r="2.6" fill="${EYE}" stroke="none"/>
    <circle cx="52" cy="48" r="2.2" fill="${EYE}" stroke="none"/>
    <path d="M40 66 L88 54" fill="none" stroke-width="6"/><path d="M40 66 L88 54" fill="none" stroke="#9aa6b2" stroke-width="3"/>
    <rect x="62" y="52" width="12" height="7" rx="2" fill="#2c3a4c" transform="rotate(-14 68 56)"/>
    <circle cx="90" cy="54" r="3.5" fill="${EYE}"/></g>`,

  pebble: `${SHADOW}<g ${O}>
    <rect x="40" y="94" width="15" height="13" rx="4" fill="#6f7378"/>
    <rect x="65" y="94" width="15" height="13" rx="4" fill="#6f7378"/>
    <path d="M27 92 Q22 58 46 45 Q64 35 85 47 Q100 62 93 92 Q60 102 27 92Z" fill="#90959b"/>
    <path d="M44 47 Q56 38 70 41 Q62 51 48 53Z" fill="#6aa85b"/>
    <path d="M76 70 l6 5 l-4 7 M38 78 l5 3" fill="none"/>
    <circle cx="50" cy="68" r="4.5" fill="${EYE}"/><circle cx="70" cy="68" r="4.5" fill="${EYE}"/>
    <path d="M54 80 q6 4 12 0" fill="none"/></g>`,

  'gel-guard': `${SHADOW}<g ${O}>
    <path d="M28 106 Q22 50 58 32 Q94 50 88 106Z" fill="url(#g-gel)" opacity=".92"/>
    <path d="M40 48 Q50 38 60 37" fill="none" stroke="#e6fff8" stroke-width="3"/>
    <circle cx="44" cy="84" r="2.5" fill="#d8fff4" stroke="none"/><circle cx="54" cy="96" r="2" fill="#d8fff4" stroke="none"/><circle cx="38" cy="96" r="1.6" fill="#d8fff4" stroke="none"/>
    <circle cx="48" cy="60" r="4.5" fill="#0b0f14" stroke="none"/><circle cx="66" cy="60" r="4.5" fill="#0b0f14" stroke="none"/>
    <circle cx="49" cy="59" r="1.6" fill="${EYE}" stroke="none"/><circle cx="67" cy="59" r="1.6" fill="${EYE}" stroke="none"/>
    <rect x="64" y="62" width="34" height="44" rx="10" fill="#1f8a78"/>
    <path d="M74 72 l7 -4 l7 4 v8 l-7 4 l-7 -4Z M74 88 l7 -4 l7 4 v8 l-7 4 l-7 -4Z" fill="#43c7aa"/></g>`,

  ferra: `${SHADOW}
    <path d="M14 62 Q60 0 106 62" fill="none" stroke="#ff6b6b" stroke-width="2" stroke-dasharray="4 5" opacity=".55"/>
    <path d="M22 70 Q60 22 98 70" fill="none" stroke="#ff6b6b" stroke-width="2" stroke-dasharray="4 5" opacity=".35"/>
    <g ${O}>
    <rect x="44" y="88" width="12" height="20" rx="3" fill="#5b6672"/><rect x="64" y="88" width="12" height="20" rx="3" fill="#5b6672"/>
    <path d="M40 60 L80 60 L86 92 L34 92Z" fill="#aab6c2"/>
    <path d="M50 66 h20 v16 l-10 6 l-10 -6Z" fill="#d14646"/>
    <circle cx="60" cy="44" r="14" fill="#d9b49a"/>
    <path d="M46 42 Q46 26 60 26 Q74 26 74 42 L74 38 L46 38Z" fill="#7d8894"/>
    <rect x="49" y="40" width="22" height="7" rx="3" fill="${EYE}"/>
    <path d="M22 66 v-14 a9 9 0 0 1 18 0 v14 h-6 v-14 a3 3 0 0 0 -6 0 v14Z" fill="#e04848"/>
    <rect x="22" y="62" width="6" height="5" fill="#e6edf3"/><rect x="34" y="62" width="6" height="5" fill="#e6edf3"/>
    <path d="M80 66 v-14 a9 9 0 0 1 18 0 v14 h-6 v-14 a3 3 0 0 0 -6 0 v14Z" fill="#e04848"/>
    <rect x="80" y="62" width="6" height="5" fill="#e6edf3"/><rect x="92" y="62" width="6" height="5" fill="#e6edf3"/></g>`,

  'kit-ampere': `${SHADOW}<g ${O}>
    <rect x="46" y="88" width="10" height="20" rx="3" fill="#2e3f55"/><rect x="62" y="88" width="10" height="20" rx="3" fill="#2e3f55"/>
    <rect x="42" y="62" width="34" height="30" rx="8" fill="#ff8a3d"/>
    <path d="M52 66 l6 8 h-5 l5 9" fill="none" stroke="#ffe066" stroke-width="3"/>
    <circle cx="58" cy="46" r="15" fill="#f0c8a6"/>
    <path d="M42 44 L44 26 L50 36 L54 22 L60 34 L66 21 L68 34 L76 26 L74 44 Q58 36 42 44Z" fill="#ffd23a"/>
    <circle cx="52" cy="48" r="2.6" fill="#0b0f14" stroke="none"/><circle cx="64" cy="48" r="2.6" fill="#0b0f14" stroke="none"/>
    <circle cx="52.6" cy="47.4" r="1" fill="${EYE}" stroke="none"/><circle cx="64.6" cy="47.4" r="1" fill="${EYE}" stroke="none"/>
    <path d="M54 55 q4 3 8 0" fill="none"/>
    <rect x="74" y="66" width="10" height="12" rx="2" fill="#3a8d4a"/>
    <rect x="76" y="63" width="6" height="3" fill="#c9d3dd"/>
    <circle cx="92" cy="74" r="12" fill="#3b4a5a"/>
    <path d="M86 70 h12 M86 76 h12" fill="none" stroke="#6b7c8f"/>
    <path d="M100 48 l-6 10 h6 l-6 10" fill="none" stroke="#ffe066" stroke-width="3"/></g>`,

  'torch-rhee': `${SHADOW}<g ${O}>
    <rect x="44" y="88" width="12" height="20" rx="3" fill="#3a3f47"/><rect x="62" y="88" width="12" height="20" rx="3" fill="#3a3f47"/>
    <path d="M40 60 h36 l4 32 h-44Z" fill="#4d6b8a"/>
    <path d="M46 64 h24 v30 h-24Z" fill="#8a5a36"/>
    <circle cx="58" cy="44" r="14" fill="#c99877"/>
    <path d="M43 40 Q44 24 58 24 Q72 24 73 40Z" fill="#2c3138"/>
    <rect x="44" y="18" width="28" height="14" rx="4" fill="#2c3138" transform="rotate(-18 58 25)"/>
    <rect x="50" y="20" width="16" height="6" rx="2" fill="#3fbf6b" transform="rotate(-18 58 25)"/>
    <circle cx="53" cy="46" r="2.4" fill="${EYE}" stroke="none"/><circle cx="64" cy="46" r="2.4" fill="${EYE}" stroke="none"/>
    <path d="M76 72 L96 62" fill="none" stroke-width="5"/><path d="M76 72 L96 62" fill="none" stroke="#9aa6b2" stroke-width="2.5"/>
    <path d="M96 62 Q104 50 112 46 Q106 58 108 66 Q102 66 96 62Z" fill="url(#g-flame)"/></g>`,

  'sable-mach': `${SHADOW}
    <path d="M6 58 h26 M2 70 h30 M10 82 h22" stroke="#c8d4e0" stroke-width="2" opacity=".5"/>
    <path d="M30 34 L62 60 L30 92" fill="none" stroke="#c8d4e0" stroke-width="2" opacity=".35"/>
    <g ${O}>
    <path d="M46 84 L36 106 M66 82 L86 100" fill="none" stroke-width="8"/>
    <path d="M46 84 L36 106 M66 82 L86 100" fill="none" stroke="#1d232b" stroke-width="5"/>
    <path d="M44 56 L76 46 L80 62 L66 86 L46 86Z" fill="#1d232b"/>
    <path d="M52 60 L78 52" fill="none" stroke="#e6edf3" stroke-width="2"/>
    <path d="M50 74 L72 66" fill="none" stroke="#e6edf3" stroke-width="2"/>
    <circle cx="82" cy="38" r="13" fill="#b58a6a"/>
    <path d="M70 34 Q74 22 88 24 Q96 26 96 34 Z" fill="#1d232b"/>
    <path d="M60 30 Q70 26 74 32" fill="none" stroke="#1d232b" stroke-width="4"/>
    <rect x="80" y="35" width="16" height="5" rx="2" fill="${EYE}"/>
    <path d="M76 52 L98 58" fill="none" stroke-width="6"/><path d="M76 52 L98 58" fill="none" stroke="#1d232b" stroke-width="3"/></g>`,

  parabola: `${SHADOW}
    <path d="M30 60 Q62 -4 100 40" fill="none" stroke="#ffe08a" stroke-width="2" stroke-dasharray="2 5"/>
    <circle cx="100" cy="40" r="4" fill="#c9cdd2" stroke="#0b0f14" stroke-width="2"/>
    <g ${O}>
    <rect x="46" y="90" width="10" height="18" rx="3" fill="#4b5a3a"/><rect x="62" y="90" width="10" height="18" rx="3" fill="#4b5a3a"/>
    <rect x="42" y="64" width="34" height="30" rx="8" fill="#5f8f5a"/>
    <path d="M42 70 L76 92" fill="none" stroke="#c49a5a" stroke-width="3"/>
    <circle cx="58" cy="48" r="14" fill="#8d5f45"/>
    <path d="M44 44 Q46 30 60 31 Q72 32 73 44Z" fill="#2a1d18"/>
    <rect x="42" y="40" width="32" height="5" rx="2" fill="#ff5d5d"/>
    <circle cx="53" cy="50" r="2.4" fill="${EYE}" stroke="none"/><circle cx="64" cy="50" r="2.4" fill="${EYE}" stroke="none"/>
    <path d="M30 76 L30 62 M30 66 L22 54 M30 66 L38 54" fill="none" stroke="#8a5a36" stroke-width="3.5"/>
    <path d="M22 54 Q30 64 38 54" fill="none" stroke="#e6edf3" stroke-width="1.5"/>
    <path d="M30 76 L42 74" fill="none"/></g>`,

  prism: `${SHADOW}
    <path d="M74 56 L120 38" stroke="#ff5d5d" stroke-width="3"/>
    <path d="M74 58 L120 46" stroke="#ffb347" stroke-width="3"/>
    <path d="M74 60 L120 54" stroke="#ffe066" stroke-width="3"/>
    <path d="M74 62 L120 62" stroke="#6bff9a" stroke-width="3"/>
    <path d="M74 64 L120 70" stroke="#5fb8ff" stroke-width="3"/>
    <path d="M74 66 L120 78" stroke="#a274ff" stroke-width="3"/>
    <path d="M0 64 L52 60" stroke="#ffffff" stroke-width="3" opacity=".8"/>
    <g ${O}>
    <path d="M46 90 L42 108 M66 90 L70 108" fill="none" stroke-width="7"/>
    <path d="M46 90 L42 108 M66 90 L70 108" fill="none" stroke="#bfe8ff" stroke-width="4"/>
    <path d="M40 58 L76 58 L68 92 L44 92Z" fill="#bfe8ff" opacity=".9"/>
    <path d="M40 58 L58 74 L76 58 M58 74 L56 92" fill="none" stroke="#7fb8d6" stroke-width="1.5"/>
    <path d="M58 20 L74 48 L42 48Z" fill="#e8f7ff"/>
    <path d="M58 20 L58 48" fill="none" stroke="#9fd0ea" stroke-width="1.5"/>
    <circle cx="52" cy="40" r="2.5" fill="${EYE}" stroke="none"/><circle cx="63" cy="40" r="2.5" fill="${EYE}" stroke="none"/>
    <path d="M62 54 L80 58 L74 66Z" fill="#ffffff"/></g>`,

  doppler: `${SHADOW}
    <g fill="none" stroke="#7fe3ff" stroke-width="2">
      <path d="M84 40 Q92 54 84 68" opacity=".9"/><path d="M90 36 Q100 54 90 72" opacity=".75"/><path d="M96 32 Q108 54 96 76" opacity=".6"/><path d="M102 28 Q116 54 102 80" opacity=".45"/>
      <path d="M30 40 Q20 54 30 68" opacity=".45"/><path d="M18 34 Q4 54 18 74" opacity=".3"/>
    </g>
    <g ${O}>
    <rect x="46" y="90" width="11" height="18" rx="3" fill="#2c3a4c"/><rect x="62" y="90" width="11" height="18" rx="3" fill="#2c3a4c"/>
    <path d="M40 62 h38 l3 32 h-44Z" fill="#46607a"/>
    <rect x="50" y="68" width="18" height="10" rx="2" fill="#0e1822"/>
    <path d="M52 74 l3 -3 l3 5 l3 -6 l3 4 l2 -1" fill="none" stroke="#6bff9a" stroke-width="1.5"/>
    <circle cx="59" cy="46" r="14" fill="#e3bfa0"/>
    <path d="M45 42 Q46 28 60 28 Q73 28 74 42 Q66 36 45 42Z" fill="#c6c9cf"/>
    <path d="M43 48 Q42 28 59 27 Q76 28 75 48" fill="none" stroke-width="4"/>
    <rect x="38" y="42" width="9" height="14" rx="4" fill="#ff8a3d"/><rect x="71" y="42" width="9" height="14" rx="4" fill="#ff8a3d"/>
    <circle cx="54" cy="48" r="2.4" fill="${EYE}" stroke="none"/><circle cx="64" cy="48" r="2.4" fill="${EYE}" stroke="none"/>
    <path d="M80 50 L84 26" fill="none"/><path d="M74 22 Q84 34 96 22" fill="#c6c9cf"/></g>`,

  'thermite-maru': `${SHADOW}<g ${O}>
    <rect x="46" y="92" width="10" height="16" rx="3" fill="#2f3540"/><rect x="62" y="92" width="10" height="16" rx="3" fill="#2f3540"/>
    <path d="M38 60 h40 l6 36 h-52Z" fill="#eef2f6"/>
    <path d="M58 60 v36" fill="none" stroke="#b7c0ca" stroke-width="1.5"/>
    <path d="M40 64 L76 88" fill="none" stroke="#6b4a2e" stroke-width="4"/>
    <rect x="48" y="70" width="5" height="8" rx="1.5" fill="#ff7a3a"/><rect x="58" y="76" width="5" height="8" rx="1.5" fill="#ffd23a"/><rect x="67" y="82" width="5" height="8" rx="1.5" fill="#6bff9a"/>
    <circle cx="58" cy="44" r="14" fill="#d9a77f"/>
    <path d="M44 40 Q44 26 58 26 Q72 26 72 40 L68 34 L62 38 L56 32 L50 38Z" fill="#1d2430"/>
    <rect x="44" y="40" width="28" height="8" rx="4" fill="#3a4250"/>
    <circle cx="51" cy="44" r="4" fill="#ffb347"/><circle cx="65" cy="44" r="4" fill="#ffb347"/>
    <circle cx="51" cy="44" r="1.6" fill="${EYE}" stroke="none"/><circle cx="65" cy="44" r="1.6" fill="${EYE}" stroke="none"/>
    <path d="M82 40 h8 v10 l8 18 h-24 l8 -18Z" fill="#ff7a3a"/>
    <path d="M78 62 h16" fill="none" stroke="#ffd166" stroke-width="2"/>
    <circle cx="88" cy="32" r="3" fill="#ffd166" stroke="none"/><circle cx="94" cy="24" r="2" fill="#ffd166" stroke="none"/></g>`,

  aurora: `
    <path d="M10 90 Q24 40 46 60 Q60 72 66 40 Q74 10 110 30" fill="none" stroke="url(#g-aurora)" stroke-width="10" opacity=".55"/>
    <path d="M14 104 Q34 70 52 82 Q70 94 80 62 Q90 34 114 54" fill="none" stroke="url(#g-aurora)" stroke-width="6" opacity=".45"/>
    <ellipse cx="60" cy="112" rx="22" ry="4" fill="#6bffb8" opacity=".25"/>
    <g ${O}>
    <path d="M60 58 Q40 76 34 104 Q60 96 86 104 Q80 76 60 58Z" fill="url(#g-aurora)"/>
    <path d="M46 62 h28 l-4 24 h-20Z" fill="#1b2b48"/>
    <circle cx="60" cy="44" r="14" fill="#f1d2bc"/>
    <path d="M44 46 Q40 22 60 22 Q82 22 76 46 Q86 60 92 58 Q80 36 60 30 Q42 36 30 60 Q38 58 44 46Z" fill="#6bffb8"/>
    <path d="M50 22 L54 12 L58 20 L62 8 L66 20 L70 12 L72 24Z" fill="#fff3b0"/>
    <circle cx="55" cy="46" r="2.4" fill="${EYE}" stroke="none"/><circle cx="66" cy="46" r="2.4" fill="${EYE}" stroke="none"/>
    </g>
    <circle cx="22" cy="22" r="1.6" fill="#fff"/><circle cx="98" cy="14" r="1.4" fill="#fff"/><circle cx="104" cy="88" r="1.2" fill="#fff"/>`,

  'medic-osmo': `${SHADOW}<g ${O}>
    <path d="M92 28 v80 M84 108 h16" fill="none" stroke="#9aa6b2" stroke-width="3"/>
    <path d="M84 30 h16 v22 q-8 6 -16 0Z" fill="#bfe9ff" opacity=".9"/>
    <path d="M84 42 h16 v10 q-8 6 -16 0Z" fill="#6fc6ff" stroke="none"/>
    <path d="M92 58 v10 Q86 72 80 70" fill="none" stroke="#6fc6ff" stroke-width="2"/>
    <rect x="44" y="90" width="11" height="18" rx="3" fill="#e6edf3"/><rect x="60" y="90" width="11" height="18" rx="3" fill="#e6edf3"/>
    <path d="M38 62 h38 l4 32 h-46Z" fill="#7dd3c0"/>
    <rect x="53" y="68" width="8" height="18" fill="#ffffff" stroke="none"/><rect x="48" y="73" width="18" height="8" fill="#ffffff" stroke="none"/>
    <circle cx="57" cy="46" r="14" fill="#f0c8a6"/>
    <path d="M43 44 Q42 28 57 28 Q72 28 71 44 Q64 38 43 44Z" fill="#6b3f2a"/>
    <path d="M46 30 h22 l-2 -8 h-18Z" fill="#ffffff"/>
    <path d="M55 26 h4 M57 24 v4" fill="none" stroke="#ff5d5d" stroke-width="2"/>
    <circle cx="52" cy="48" r="2.4" fill="${EYE}" stroke="none"/><circle cx="63" cy="48" r="2.4" fill="${EYE}" stroke="none"/>
    <path d="M54 55 q3 2 6 0" fill="none"/>
    <path d="M24 76 q-6 9 0 12 q6 -3 0 -12Z" fill="#6fc6ff"/>
    <path d="M30 60 q-4 6 0 8 q4 -2 0 -8Z" fill="#6fc6ff"/></g>`,

  catalyst: `
    <path d="M8 46 Q30 46 40 46 Q58 2 76 40 Q86 58 112 58" fill="none" stroke="#8796a8" stroke-width="2"/>
    <path d="M40 46 Q58 24 76 40" fill="none" stroke="#6bff9a" stroke-width="2.5" stroke-dasharray="4 4"/>
    <text x="56" y="14" font-family="Consolas, monospace" font-size="8" fill="#8796a8" text-anchor="middle">Ea</text>
    ${SHADOW}<g ${O}>
    <rect x="45" y="92" width="11" height="16" rx="3" fill="#30283a"/><rect x="62" y="92" width="11" height="16" rx="3" fill="#30283a"/>
    <path d="M38 64 h42 l6 32 h-54Z" fill="#5a3f7a"/>
    <path d="M59 64 v32" fill="none" stroke="#3d2a55" stroke-width="1.5"/>
    <circle cx="59" cy="50" r="13" fill="#c08a6a"/>
    <path d="M46 48 Q44 34 59 34 Q74 34 72 48 L70 42 Q60 46 48 42Z" fill="#e9e3d6"/>
    <circle cx="54" cy="51" r="4" fill="none" stroke-width="1.6"/><circle cx="65" cy="51" r="4" fill="none" stroke-width="1.6"/>
    <circle cx="54" cy="51" r="1.8" fill="${EYE}" stroke="none"/><circle cx="65" cy="51" r="1.8" fill="${EYE}" stroke="none"/>
    <path d="M24 72 h10 M26 72 v8 l-6 12 h18 l-6 -12 v-8" fill="#6bff9a"/>
    <path d="M38 76 L30 74" fill="none"/>
    <circle cx="28" cy="64" r="2" fill="#6bff9a" stroke="none"/><circle cx="33" cy="58" r="1.5" fill="#6bff9a" stroke="none"/></g>`,

  tectonic: `<ellipse cx="60" cy="111" rx="48" ry="6" fill="#000" opacity=".4"/>
    <path d="M8 110 l10 -6 l8 4 l10 -8" fill="none" stroke="#ff7a3a" stroke-width="2"/>
    <path d="M112 110 l-10 -6 l-8 4 l-10 -8" fill="none" stroke="#ff7a3a" stroke-width="2"/>
    <g ${O}>
    <path d="M30 108 v-18 h18 v18Z M72 108 v-18 h18 v18Z" fill="#5a4a3e"/>
    <path d="M18 92 Q12 54 30 40 L46 30 L76 28 L94 40 Q110 56 102 92Z" fill="#8a6f58"/>
    <path d="M16 70 Q60 62 104 70 M18 82 Q60 74 102 82 M22 56 Q60 48 98 56" fill="none" stroke="#6e5644" stroke-width="2.5"/>
    <path d="M48 40 l6 12 l-4 10 l8 12 M80 50 l-6 10 l6 10" fill="none" stroke="#ff7a3a" stroke-width="3"/>
    <path d="M44 30 Q48 14 60 14 Q72 14 76 28Z" fill="#a1866d"/>
    <rect x="50" y="20" width="20" height="6" rx="2" fill="${EYE}"/>
    <path d="M18 60 L4 82 L14 86 M102 60 L116 82 L106 86" fill="#8a6f58"/></g>`,

  'wren-halley': `
    <ellipse cx="60" cy="50" rx="56" ry="13" fill="url(#g-disk)" transform="rotate(-14 60 50)"/>
    <circle cx="60" cy="50" r="17" fill="#000"/>
    <circle cx="60" cy="50" r="19" fill="none" stroke="#ffd9a0" stroke-width="1.2" opacity=".8"/>
    <path d="M8 66 Q60 40 112 34" fill="none" stroke="#ffb347" stroke-width="1.2" opacity=".5"/>
    ${SHADOW}<g ${O}>
    <path d="M60 66 Q36 70 32 108 h56 Q84 70 60 66Z" fill="#141a2a"/>
    <path d="M60 66 L52 108 M60 66 L68 108" fill="none" stroke="#2e3a5a" stroke-width="2"/>
    <path d="M46 84 L60 96 L74 84" fill="none" stroke="#c9a2ff" stroke-width="2"/>
    <circle cx="60" cy="58" r="12" fill="#e2c3ad"/>
    <path d="M46 60 Q44 42 60 42 Q76 42 74 60 Q72 50 60 49 Q50 50 46 60Z" fill="#e8e8f0"/>
    <circle cx="55" cy="60" r="2.4" fill="${EYE}" stroke="none"/><circle cx="65" cy="60" r="2.4" fill="${EYE}" stroke="none"/>
    </g>
    <circle cx="16" cy="18" r="1.4" fill="#fff"/><circle cx="104" cy="96" r="1.4" fill="#fff"/><circle cx="96" cy="16" r="1" fill="#fff"/>`,
};

// Returns the full SVG file text for one Echo, or null if it has no drawing yet.
export function echoSvg(id) {
  const art = ART[id] || GACHA_ECHO_ART[id];
  if (!art) return null;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120">${DEFS}${GACHA_DEFS}${art}</svg>`;
}
