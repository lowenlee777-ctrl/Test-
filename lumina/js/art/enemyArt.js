// enemyArt — a drawing for every Nullborn enemy, written as SVG (a picture made of shapes).
// Same 120 x 120 grid as echoArt.js. The keys are the enemy ids from enemies.json.
// BootScene turns each drawing into a Phaser texture called "enemy-<id>".
//
// Enemies face LEFT (they walk toward the Ark) and have red glowing eyes,
// the opposite of the Echoes' cyan "signal" eyes.
//
// 40 more Nullborn (not in any stage yet) are drawn in enemyArtGacha.js to keep this file short.

import { GACHA_ENEMY_ART, ENEMY_DEFS } from './enemyArtGacha.js';

const O = 'stroke="#0b0f14" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const EYE = '#ff4f5e';
const SHADOW = '<ellipse cx="60" cy="110" rx="32" ry="5" fill="#000" opacity=".35"/>';

const ART = {
  // MECH: a slow walking drone. Rusty metal box on thin legs, one red camera eye.
  'rust-drone': `${SHADOW}<g ${O}>
    <path d="M44 78 L34 96 L40 108 M76 78 L86 96 L80 108 M54 80 L50 108 M68 80 L72 108" fill="none" stroke-width="6"/>
    <path d="M44 78 L34 96 L40 108 M76 78 L86 96 L80 108 M54 80 L50 108 M68 80 L72 108" fill="none" stroke="#5a4a40" stroke-width="3"/>
    <rect x="28" y="40" width="66" height="42" rx="8" fill="#9a6a45"/>
    <path d="M34 48 q10 -4 16 4 q-6 8 -16 2Z M70 70 q8 -6 16 0 q-6 8 -16 4Z" fill="#c4632c" stroke="none"/>
    <path d="M60 46 q6 6 2 12 M84 50 l4 6" fill="none" stroke="#6e4a30" stroke-width="2"/>
    <circle cx="80" cy="48" r="2" fill="#0b0f14" stroke="none"/><circle cx="80" cy="76" r="2" fill="#0b0f14" stroke="none"/>
    <rect x="14" y="52" width="24" height="20" rx="6" fill="#5a4a40"/>
    <circle cx="22" cy="62" r="7" fill="#1a1012"/>
    <circle cx="22" cy="62" r="4" fill="${EYE}" stroke="none"/>
    <circle cx="21" cy="61" r="1.4" fill="#ffd0d4" stroke="none"/>
    <path d="M52 40 L50 28 M70 40 L74 26" fill="none"/>
    <path d="M40 26 h22 M62 26 h22" fill="none" stroke="#5a4a40" stroke-width="3"/>
    <rect x="94" y="56" width="10" height="12" rx="2" fill="#5a4a40"/>
    <path d="M104 58 l6 -2 M104 66 l6 2" fill="none" stroke="#8796a8" stroke-width="2"/></g>`,

  // MUTANT: a hunched frozen creature with ice spikes on its back. Fast, heals over time.
  'frost-mutant': `${SHADOW}
    <path d="M14 64 q-6 -4 -10 2 M16 70 q-8 0 -10 6" fill="none" stroke="#bfe9ff" stroke-width="2" opacity=".7"/>
    <g ${O}>
    <path d="M70 84 L80 108 M50 86 L44 108" fill="none" stroke-width="8"/>
    <path d="M70 84 L80 108 M50 86 L44 108" fill="none" stroke="#7d8fc4" stroke-width="5"/>
    <path d="M30 70 Q30 46 56 42 Q90 40 96 66 Q96 88 70 92 Q40 92 30 70Z" fill="#8fa3d9"/>
    <path d="M58 44 L62 22 L70 42 Z M72 44 L82 24 L84 48 Z M84 52 L100 38 L94 60 Z" fill="#d8f3ff"/>
    <path d="M44 74 q10 6 22 2" fill="none" stroke="#6d7fb6" stroke-width="2"/>
    <path d="M38 76 Q26 84 22 98 L16 100 M22 98 L22 104 M22 98 L28 102" fill="none" stroke-width="6"/>
    <path d="M38 76 Q26 84 22 98" fill="none" stroke="#8fa3d9" stroke-width="3.5"/>
    <path d="M16 100 L22 98 L22 104 M22 98 L28 102" fill="none" stroke="#e6f7ff" stroke-width="2"/>
    <ellipse cx="30" cy="60" rx="16" ry="13" fill="#9db0e3"/>
    <path d="M16 64 q8 6 18 2" fill="none"/>
    <path d="M18 66 l2 4 l2 -4 l2 4 l2 -4" fill="#ffffff" stroke-width="1.2"/>
    <circle cx="24" cy="56" r="3" fill="${EYE}" stroke="none"/><circle cx="34" cy="55" r="2.4" fill="${EYE}" stroke="none"/>
    <path d="M40 50 l6 -6" fill="none"/>
    <path d="M52 62 q4 -3 8 0 M60 70 q4 -3 8 0" fill="none" stroke="#6bffb0" stroke-width="1.6" opacity=".8"/></g>`,

  // MECH: a small, fast robot dog. Low to the ground, antenna tail.
  'scrap-hound': `${SHADOW}<g ${O}>
    <path d="M40 80 L34 106 M52 82 L50 106 M76 80 L80 106 M88 78 L94 104" fill="none" stroke-width="6"/>
    <path d="M40 80 L34 106 M52 82 L50 106 M76 80 L80 106 M88 78 L94 104" fill="none" stroke="#6b7480" stroke-width="3"/>
    <rect x="34" y="60" width="64" height="24" rx="10" fill="#8a94a0"/>
    <path d="M60 62 v20 M74 62 v20" fill="none" stroke="#6b7480" stroke-width="2"/>
    <path d="M44 66 q6 -2 10 4 q-6 4 -10 0Z" fill="#c4632c" stroke="none"/>
    <path d="M98 64 L112 44" fill="none" stroke-width="3"/><circle cx="112" cy="42" r="3" fill="${EYE}"/>
    <path d="M14 58 L36 50 L44 66 L38 78 L16 74Z" fill="#9aa4b0"/>
    <path d="M16 74 L34 72 L30 80 L18 80Z" fill="#6b7480"/>
    <path d="M20 74 l3 4 l3 -4 l3 4" fill="none" stroke="#e6edf3" stroke-width="1.4"/>
    <path d="M36 50 L40 38 L46 52Z" fill="#6b7480"/>
    <circle cx="26" cy="61" r="3.5" fill="${EYE}" stroke="none"/></g>`,

  // MECH: a huge two-legged walker with a cannon. Fills most of the frame.
  'siege-walker': `<ellipse cx="62" cy="111" rx="44" ry="6" fill="#000" opacity=".4"/><g ${O}>
    <path d="M44 74 L36 92 L44 108 M80 74 L90 92 L84 108" fill="none" stroke-width="10"/>
    <path d="M44 74 L36 92 L44 108 M80 74 L90 92 L84 108" fill="none" stroke="#4a4f57" stroke-width="6"/>
    <rect x="30" y="104" width="22" height="7" rx="2" fill="#3a3f47"/><rect x="74" y="104" width="22" height="7" rx="2" fill="#3a3f47"/>
    <path d="M28 34 L96 30 L104 56 L94 78 L32 80 L22 58Z" fill="#7a6a5a"/>
    <path d="M32 44 L98 40 M30 66 L98 64" fill="none" stroke="#5c4f43" stroke-width="2.5"/>
    <path d="M70 46 q10 -4 18 2 q-6 10 -18 4Z" fill="#b5592a" stroke="none"/>
    <rect x="2" y="44" width="30" height="12" rx="3" fill="#4a4f57"/>
    <rect x="0" y="42" width="6" height="16" rx="2" fill="#2c3036"/>
    <rect x="36" y="38" width="22" height="12" rx="3" fill="#1a1012"/>
    <rect x="40" y="41" width="14" height="6" rx="2" fill="${EYE}" stroke="none"/>
    <path d="M88 30 L92 14 M96 32 L104 20" fill="none"/>
    <circle cx="104" cy="18" r="3" fill="${EYE}"/>
    <circle cx="40" cy="70" r="2" fill="#0b0f14" stroke="none"/><circle cx="88" cy="70" r="2" fill="#0b0f14" stroke="none"/></g>`,

  // MUTANT: a swollen slug with eye stalks. Heals fast (green glow spots).
  'rot-crawler': `${SHADOW}<g ${O}>
    <path d="M18 98 Q16 70 44 62 Q80 52 104 74 Q114 90 104 102 Q60 108 18 98Z" fill="#7d8f62"/>
    <path d="M24 100 Q60 94 104 100" fill="none" stroke="#5d6e47" stroke-width="2"/>
    <circle cx="62" cy="72" r="7" fill="#a3b56e"/><circle cx="80" cy="80" r="5" fill="#a3b56e"/><circle cx="50" cy="86" r="4" fill="#a3b56e"/>
    <circle cx="62" cy="72" r="2.4" fill="#6bffb0" stroke="none"/><circle cx="80" cy="80" r="1.8" fill="#6bffb0" stroke="none"/>
    <path d="M26 72 L16 46 M34 66 L32 40" fill="none" stroke-width="4"/>
    <path d="M26 72 L16 46 M34 66 L32 40" fill="none" stroke="#7d8f62" stroke-width="2"/>
    <circle cx="16" cy="44" r="6" fill="#d9e3c0"/><circle cx="32" cy="38" r="6" fill="#d9e3c0"/>
    <circle cx="15" cy="44" r="3" fill="${EYE}" stroke="none"/><circle cx="31" cy="38" r="3" fill="${EYE}" stroke="none"/>
    <path d="M14 90 q6 4 12 0" fill="none"/>
    <path d="M12 102 q-4 4 0 6 M30 104 q-2 4 2 5" fill="none" stroke="#a3b56e" stroke-width="2"/></g>`,

  // MUTANT: a crab-like brute with one giant claw and barnacles.
  'brine-brute': `${SHADOW}<g ${O}>
    <path d="M60 86 L52 108 M80 86 L88 108" fill="none" stroke-width="9"/>
    <path d="M60 86 L52 108 M80 86 L88 108" fill="none" stroke="#a5553f" stroke-width="5.5"/>
    <path d="M44 50 Q50 30 76 30 Q102 32 104 60 Q104 88 78 90 Q50 90 44 70Z" fill="#c4674a"/>
    <path d="M56 40 Q76 34 96 44" fill="none" stroke="#9c4b35" stroke-width="2"/>
    <circle cx="90" cy="54" r="4" fill="#e6dccb"/><circle cx="96" cy="66" r="3" fill="#e6dccb"/><circle cx="84" cy="74" r="3.5" fill="#e6dccb"/>
    <path d="M48 58 Q30 54 22 62" fill="none" stroke-width="8"/>
    <path d="M48 58 Q30 54 22 62" fill="none" stroke="#c4674a" stroke-width="5"/>
    <path d="M24 62 Q4 50 6 30 Q20 34 26 46 Q30 36 40 34 Q40 56 24 62Z" fill="#d97a5a"/>
    <path d="M10 34 l4 4 M36 38 l-3 5" fill="none" stroke="#9c4b35" stroke-width="2"/>
    <path d="M56 32 L52 18 M66 30 L66 16" fill="none" stroke-width="3"/>
    <circle cx="52" cy="16" r="4" fill="${EYE}"/><circle cx="66" cy="14" r="4" fill="${EYE}"/>
    <path d="M46 74 q-6 6 -12 6" fill="none" stroke-width="3"/>
    <path d="M50 66 l-3 3 l3 3 l-3 3" fill="none" stroke="#e6dccb" stroke-width="1.6"/></g>`,

  // VOID: a flickering wisp of erased data, made of broken pixel blocks.
  'static-wisp': `<ellipse cx="60" cy="110" rx="18" ry="4" fill="#000" opacity=".3"/>
    <path d="M60 22 Q86 40 82 68 Q80 90 60 98 Q40 90 38 68 Q34 40 60 22Z" fill="#2a1840" opacity=".9"/>
    <path d="M60 34 Q76 48 74 68 Q72 84 60 90 Q48 84 46 68 Q44 48 60 34Z" fill="#6a3fb0" opacity=".8"/>
    <rect x="84" y="44" width="12" height="6" fill="#6a3fb0"/><rect x="92" y="58" width="8" height="4" fill="#c9a2ff"/>
    <rect x="24" y="52" width="14" height="5" fill="#6a3fb0"/><rect x="18" y="70" width="8" height="4" fill="#c9a2ff"/>
    <rect x="70" y="96" width="10" height="5" fill="#2a1840"/><rect x="40" y="100" width="6" height="4" fill="#6a3fb0"/>
    <path d="M30 62 L8 58 M30 66 L10 70" stroke="#c9a2ff" stroke-width="1.5" stroke-dasharray="3 3"/>
    <circle cx="54" cy="60" r="8" fill="#0b0f14"/>
    <circle cx="54" cy="60" r="4.5" fill="${EYE}"/>
    <circle cx="53" cy="59" r="1.5" fill="#ffd0d4"/>`,

  // VOID: a half-erased person. Parts of the body are shifted sideways like a glitch.
  'null-shade': `${SHADOW}<g ${O}>
    <path d="M50 88 L44 108 M70 88 L74 108" fill="none" stroke-width="7"/>
    <path d="M50 88 L44 108 M70 88 L74 108" fill="none" stroke="#1d1530" stroke-width="4"/>
    <path d="M42 58 h36 l4 32 h-44Z" fill="#1d1530"/>
    <path d="M42 66 L24 80 L18 78 M24 80 L20 86" fill="none" stroke-width="5"/>
    <path d="M42 66 L24 80" fill="none" stroke="#1d1530" stroke-width="2.5"/>
    <path d="M18 78 l-4 -2 M20 86 l-4 2 M22 84 l-5 0" fill="none" stroke="#c9a2ff" stroke-width="1.6"/>
    <circle cx="58" cy="42" r="14" fill="#2a1f42"/>
    <circle cx="52" cy="42" r="2.8" fill="${EYE}" stroke="none"/><circle cx="62" cy="42" r="2.8" fill="${EYE}" stroke="none"/></g>
    <rect x="66" y="34" width="22" height="7" fill="#2a1f42"/><rect x="78" y="70" width="18" height="8" fill="#1d1530"/>
    <rect x="30" y="56" width="12" height="5" fill="#6a3fb0"/><rect x="82" y="50" width="10" height="4" fill="#6a3fb0"/>
    <rect x="44" y="76" width="34" height="4" fill="#0b1016"/>
    <rect x="96" y="40" width="6" height="4" fill="#c9a2ff"/><rect x="24" y="92" width="8" height="3" fill="#c9a2ff"/>`,

  // AERIAL: a spy drone shaped like a seagull, flying high with a propeller.
  'gull-drone': `<ellipse cx="60" cy="110" rx="16" ry="3" fill="#000" opacity=".25"/>
    <path d="M60 96 L60 104" stroke="#8796a8" stroke-width="1.5" stroke-dasharray="2 3"/>
    <g ${O}>
    <path d="M58 46 Q38 24 8 30 Q30 38 40 52Z" fill="#dfe6ec"/>
    <path d="M62 46 Q82 24 112 32 Q90 40 80 52Z" fill="#c9d3dd"/>
    <path d="M14 32 L22 34 M104 33 L96 35" fill="none" stroke="#3a3f47" stroke-width="3"/>
    <path d="M34 54 Q46 40 70 42 Q92 44 96 54 Q90 64 70 66 Q46 66 34 54Z" fill="#eef2f6"/>
    <path d="M96 54 L108 48 L106 60Z" fill="#9aa6b2"/>
    <path d="M34 54 L18 52 L22 58Z" fill="#ffb347"/>
    <circle cx="42" cy="52" r="3.2" fill="${EYE}" stroke="none"/>
    <path d="M60 66 v8" fill="none"/>
    <rect x="52" y="74" width="16" height="10" rx="3" fill="#4a4f57"/>
    <circle cx="56" cy="79" r="2" fill="${EYE}" stroke="none"/>
    <path d="M60 42 v-10 M48 30 h24" fill="none" stroke="#3a3f47" stroke-width="2.5"/></g>`,

  // AERIAL: a giant frost moth with patterned wings and frosty dust.
  'snow-moth': `<ellipse cx="60" cy="110" rx="16" ry="3" fill="#000" opacity=".25"/>
    <circle cx="40" cy="96" r="1.6" fill="#d8f3ff"/><circle cx="56" cy="100" r="1.2" fill="#d8f3ff"/><circle cx="72" cy="94" r="1.4" fill="#d8f3ff"/><circle cx="86" cy="102" r="1" fill="#d8f3ff"/>
    <g ${O}>
    <path d="M60 50 Q44 14 14 18 Q6 40 30 58 Q16 70 22 86 Q42 86 58 64Z" fill="#cfdcef"/>
    <path d="M60 50 Q76 14 106 18 Q114 40 90 58 Q104 70 98 86 Q78 86 62 64Z" fill="#bccbe3"/>
    <circle cx="32" cy="36" r="7" fill="#7d8fc4"/><circle cx="88" cy="36" r="7" fill="#7d8fc4"/>
    <circle cx="32" cy="36" r="3" fill="${EYE}" stroke="none"/><circle cx="88" cy="36" r="3" fill="${EYE}" stroke="none"/>
    <path d="M24 72 l6 -4 l4 6 M96 72 l-6 -4 l-4 6" fill="none" stroke="#7d8fc4" stroke-width="2"/>
    <ellipse cx="60" cy="62" rx="7" ry="20" fill="#e9eef6"/>
    <path d="M54 58 h12 M54 66 h12 M55 74 h10" fill="none" stroke="#9db0e3" stroke-width="1.6"/>
    <circle cx="60" cy="42" r="7" fill="#e9eef6"/>
    <circle cx="57" cy="42" r="2.2" fill="${EYE}" stroke="none"/><circle cx="63" cy="42" r="2.2" fill="${EYE}" stroke="none"/>
    <path d="M57 36 Q50 26 44 26 M63 36 Q70 26 76 26" fill="none" stroke-width="2"/></g>`,
};

// Returns the full SVG file text for one enemy, or null if it has no drawing yet.
export function enemySvg(id) {
  const art = ART[id] || GACHA_ENEMY_ART[id];
  if (!art) return null;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120">${ENEMY_DEFS}${art}</svg>`;
}
