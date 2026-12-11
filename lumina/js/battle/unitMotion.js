// unitMotion — a personal animation for every Echo and every Nullborn.
//
// How it works:
//   1. MOTIONS (at the bottom) says which moves each character uses, by name:
//        walk   → how it moves down the lane          (e.g. 'stomp', 'roll', 'gallop')
//        idle   → what it does between hits           (e.g. 'breathe', 'jiggle')
//        attack → the move it makes when it hits      (e.g. 'punch', 'throw', 'slam')
//        shot   → what ranged units fire              (e.g. 'laser', 'arc', 'ring')
//        death  → how it dies                         (e.g. 'crumble', 'melt', 'explode')
//      plus a few extras: spark color, footstep screen shake, afterimage trail.
//   2. WALKS, IDLES and ATTACKS are small functions that return a "pose":
//        { x, y, angle, squash, alpha }
//        x      → pixels forward (+) or back (−)       (Unit flips it for enemies)
//        y      → pixels down (+) or up (−)
//        angle  → degrees, + leans forward              (Unit flips it for enemies)
//        squash → + = short and wide, − = tall and thin
//        alpha  → 1 = solid, 0 = invisible
//   3. SHOTS and DEATHS draw effects in the scene (shots, particles, tweens).
//
// Everything here is only for looks. Damage, range and timing stay in Unit.js.

// A pose where nothing moves. Every pose function starts from this.
export function restPose() {
  return { x: 0, y: 0, angle: 0, squash: 0, alpha: 1 };
}

// ---------------------------------------------------------------------------
// WALKS: t = time in seconds, s = step speed (faster walkers step faster)
// ---------------------------------------------------------------------------
export const WALKS = {
  // Normal steps: a little hop and a rock from foot to foot.
  march(t, s) {
    const step = Math.sin(t * s);
    return { ...restPose(), y: -Math.abs(step) * 4, angle: step * 6, squash: (1 - Math.abs(step)) * 0.06 };
  },
  // Heavy, slow steps that squash hard when the foot lands.
  stomp(t, s) {
    const step = Math.sin(t * s * 0.7);
    const landing = Math.pow(1 - Math.abs(step), 4);
    return { ...restPose(), y: -Math.abs(step) * 3, angle: step * 3, squash: landing * 0.12 };
  },
  // A boxer bouncing on their toes, leaning in.
  skip(t, s) {
    const bounce = Math.abs(Math.sin(t * s * 1.3));
    return { ...restPose(), y: -bounce * 7, angle: 5, squash: (1 - bounce) * 0.08 };
  },
  // A rock tumbling forward from side to side.
  roll(t, s) {
    const step = Math.sin(t * s);
    return { ...restPose(), y: -Math.abs(step) * 2, angle: step * 20 };
  },
  // Jelly: no steps, just squash and stretch.
  wobble(t, s) {
    return { ...restPose(), squash: Math.sin(t * s * 1.2) * 0.12, angle: Math.sin(t * s * 0.6) * 3 };
  },
  // Running fast, leaning forward.
  run(t, s) {
    const step = Math.sin(t * s * 1.4);
    return { ...restPose(), y: -Math.abs(step) * 5, angle: 8 + step * 4 };
  },
  // Super speed: leaning far forward, almost no bounce (plus the afterimage trail, see MOTIONS).
  dash(t, s) {
    return { ...restPose(), y: -Math.abs(Math.sin(t * s * 2)) * 1.5, angle: 14, squash: 0.06 };
  },
  // Smooth glide, like sliding on ice.
  glide(t) {
    return { ...restPose(), y: Math.sin(t * 2) * 2, angle: 2 };
  },
  // Floating in the air, swaying gently.
  float(t) {
    return { ...restPose(), y: -6 + Math.sin(t * 2.2) * 5, angle: Math.sin(t * 1.5) * 4 };
  },
  // Slow waddle, rocking a lot from side to side.
  waddle(t, s) {
    const step = Math.sin(t * s * 0.8);
    return { ...restPose(), y: -Math.abs(step) * 2, angle: step * 10 };
  },
  // Stiff robot steps: the movement jumps in small blocks instead of being smooth.
  clank(t, s) {
    const step = Math.sin(t * s);
    return { ...restPose(), y: -Math.round(Math.abs(step) * 2) * 2, angle: Math.round(step * 2) * 2 };
  },
  // Hunched lurching run of a beast.
  lope(t, s) {
    const step = Math.sin(t * s * 0.8);
    return { ...restPose(), y: -Math.abs(step) * 7, angle: 10 + step * 8, squash: (1 - Math.abs(step)) * 0.08 };
  },
  // A dog galloping: bounding up, nose dipping down.
  gallop(t, s) {
    const phase = t * s * 1.5;
    return { ...restPose(), y: -Math.max(0, Math.sin(phase)) * 8, angle: Math.cos(phase) * 10 };
  },
  // A slug inching forward: stretch out, then pull together.
  slither(t, s) {
    const wave = Math.sin(t * s);
    return { ...restPose(), x: wave * 3, squash: wave * 0.15 };
  },
  // A crab scuttling: fast little jitters.
  scuttle(t, s) {
    const fast = Math.sin(t * s * 3);
    return { ...restPose(), x: fast * 2, y: -Math.abs(fast) * 2, angle: Math.sin(t * s * 1.5) * 4 };
  },
  // Broken data: floats, and now and then jumps sideways and flickers.
  glitch(t) {
    const pose = { ...restPose(), y: Math.sin(t * 3) * 3 };
    if (Math.sin(t * 7.3) * Math.sin(t * 3.1) > 0.75) {
      pose.x = Math.sin(t * 50) > 0 ? 6 : -6;
      pose.alpha = 0.45;
    }
    return pose;
  },
  // A ghost drifting, leaning back, glitching a little now and then.
  drift(t) {
    const pose = { ...restPose(), y: Math.sin(t * 1.8) * 2, angle: -4 };
    if (Math.sin(t * 5.1) * Math.sin(t * 2.3) > 0.85) {
      pose.x = 4;
      pose.alpha = 0.6;
    }
    return pose;
  },
  // A flying drone swooping up and down.
  swoop(t) {
    return { ...restPose(), y: Math.sin(t * 1.6) * 10, angle: Math.cos(t * 1.6) * 10 };
  },
  // A moth: bobbing in the air and flapping its wings very fast.
  flutter(t) {
    return { ...restPose(), y: Math.sin(t * 2) * 6, angle: Math.sin(t * 1.3) * 5, squash: Math.sin(t * 18) * 0.12 };
  },
};

// ---------------------------------------------------------------------------
// IDLES: what a unit does while it waits between hits. t = time in seconds.
// A name that is not here falls back to the walk with the same name (used for flyers).
// ---------------------------------------------------------------------------
export const IDLES = {
  breathe(t) {
    return { ...restPose(), squash: Math.sin(t * 4) * 0.03 };
  },
  jiggle(t) {
    return { ...restPose(), squash: Math.sin(t * 9) * 0.07 };
  },
  // Boxer stance: bouncing on the spot.
  bounce(t) {
    return { ...restPose(), y: -Math.abs(Math.sin(t * 6)) * 4, angle: 4 };
  },
  // Electric twitching.
  jitter(t) {
    return { ...restPose(), x: Math.sin(t * 61) * 1, angle: Math.sin(t * 47) * 2 };
  },
  // A flame flickering.
  flicker(t) {
    return { ...restPose(), squash: Math.sin(t * 12) * 0.04 + Math.sin(t * 7) * 0.02 };
  },
  // Holding very still (a sniper aiming).
  still(t) {
    return { ...restPose(), angle: Math.sin(t * 0.8) * 1 };
  },
  // Slowly swaying.
  sway(t) {
    return { ...restPose(), angle: Math.sin(t * 1.6) * 4 };
  },
};

// ---------------------------------------------------------------------------
// ATTACKS: each has
//   windUp()  → the pose just before the hit (getting ready)
//   hit(p)    → the pose right after the hit. p goes from 1 (the hit) down to 0 (back to normal).
// k = how far "out" the move is: it snaps out at the hit and eases back.
// ---------------------------------------------------------------------------
const out = (p) => Math.sin(p * Math.PI * 0.5);
const twice = (p) => Math.abs(Math.sin(p * Math.PI * 2)); // two pushes in one attack

export const ATTACKS = {
  // Lunge forward (the default for melee).
  punch: {
    windUp: () => ({ ...restPose(), x: -4, angle: -6, squash: 0.05 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 14 * k, angle: 12 * k, squash: -0.08 * k }; },
  },
  // Two quick jabs (a boxer's one-two).
  combo: {
    windUp: () => ({ ...restPose(), y: -2, angle: -4 }),
    hit: (p) => { const k = twice(p); return { ...restPose(), x: 12 * k, angle: 8 * k }; },
  },
  // Shield shove: pushes forward while staying upright.
  bash: {
    windUp: () => ({ ...restPose(), x: -6, squash: 0.06 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 10 * k, angle: -4 * k, squash: 0.1 * k }; },
  },
  // Rears back, then headbutts.
  headbutt: {
    windUp: () => ({ ...restPose(), y: -3, angle: -15 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 10 * k, y: -4 * k, angle: 25 * k }; },
  },
  // Jelly: squishes down, then springs forward tall.
  spring: {
    windUp: () => ({ ...restPose(), squash: 0.2 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 10 * k, squash: -0.2 * k }; },
  },
  // Stands still and buzzes (a magnetic or sound pulse).
  pulse: {
    windUp: () => ({ ...restPose(), squash: -0.05 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: Math.sin(p * 60) * 3 * k, squash: 0.06 * k }; },
  },
  // A very fast short jab.
  jab: {
    windUp: () => ({ ...restPose(), x: -2 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 16 * k, angle: 10 * k }; },
  },
  // A big overhead swing.
  swing: {
    windUp: () => ({ ...restPose(), angle: -25 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 8 * k, angle: 30 * k }; },
  },
  // A super-fast slash that dashes through.
  slash: {
    windUp: () => ({ ...restPose(), x: -6, squash: 0.1 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 28 * k, angle: 18 * k, squash: 0.1 * k }; },
  },
  // Holds still and only kicks back a little when firing (the default for ranged).
  aim: {
    windUp: () => restPose(),
    hit: (p) => { const k = out(p); return { ...restPose(), x: -6 * k, angle: -4 * k }; },
  },
  // Arm back, then throw.
  throw: {
    windUp: () => ({ ...restPose(), x: -5, angle: -18 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 6 * k, angle: 16 * k }; },
  },
  // Rises up, then sends out power.
  cast: {
    windUp: () => ({ ...restPose(), y: -6, squash: -0.06 }),
    hit: (p) => { const k = out(p); return { ...restPose(), y: -8 * k, squash: -0.08 * k }; },
  },
  // A gentle poke (the medic).
  poke: {
    windUp: () => ({ ...restPose(), x: -3 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 8 * k, angle: 6 * k }; },
  },
  // Lifts up high, then slams down (screen shake is set in MOTIONS).
  slam: {
    windUp: () => ({ ...restPose(), y: -14, angle: -8, squash: -0.08 }),
    hit: (p) => { const k = out(p); return { ...restPose(), squash: 0.18 * k }; },
  },
  // A downward claw swipe.
  claw: {
    windUp: () => ({ ...restPose(), y: -4, angle: -12 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 12 * k, y: 4 * k, angle: 18 * k }; },
  },
  // Two quick snapping bites.
  bite: {
    windUp: () => ({ ...restPose(), squash: 0.12 }),
    hit: (p) => { const k = twice(p); return { ...restPose(), x: 14 * k, angle: 6 * k }; },
  },
  // A heavy claw pinch: lifts the claw, then crushes down.
  pinch: {
    windUp: () => ({ ...restPose(), y: -6, angle: -10 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 10 * k, y: 4 * k, squash: 0.12 * k }; },
  },
  // Electric zap: thins out to charge, then flickers.
  zap: {
    windUp: () => ({ ...restPose(), squash: -0.1 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 6 * k, alpha: k > 0.5 ? 0.4 : 1 }; },
  },
  // Teleports forward for a moment, then snaps back.
  blink: {
    windUp: () => ({ ...restPose(), alpha: 0.6 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: k > 0.3 ? 20 : 0, alpha: k > 0.3 ? 0.55 : 1 }; },
  },
  // Flies up, then dives down at the target.
  dive: {
    windUp: () => ({ ...restPose(), y: -8, angle: -10 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 10 * k, y: 14 * k, angle: 25 * k }; },
  },
  // A wing beat that throws frost dust.
  beat: {
    windUp: () => ({ ...restPose(), y: -4, squash: -0.15 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: 6 * k, squash: 0.2 * k }; },
  },
  // A heavy cannon blast with a big kick back.
  cannon: {
    windUp: () => ({ ...restPose(), squash: -0.04 }),
    hit: (p) => { const k = out(p); return { ...restPose(), x: -12 * k, angle: -8 * k, squash: 0.1 * k }; },
  },
};

// ---------------------------------------------------------------------------
// Small helpers for effects
// ---------------------------------------------------------------------------

// A burst of small dots flying out from (x, y). Used for sparks, rubble and explosions.
export function burst(scene, x, y, color, count, size, distance) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dot = scene.add.circle(x, y, size, color).setDepth(10000);
    scene.tweens.add({
      targets: dot,
      x: x + Math.cos(angle) * distance,
      y: y + Math.sin(angle) * distance,
      alpha: 0,
      scale: 0.3,
      duration: 300 + Math.random() * 150,
      onComplete: () => dot.destroy(),
    });
  }
}

// A spark where a hit lands: a circle that grows and fades.
export function spark(scene, x, y, color, size = 6) {
  const ring = scene.add.circle(x, y, size, color).setDepth(10000);
  scene.tweens.add({
    targets: ring,
    scale: 2.4,
    alpha: 0,
    duration: 180,
    onComplete: () => ring.destroy(),
  });
}

// Moves an object from (fromX, fromY) to (toX, toY) in a curve that goes "height" pixels up.
// Used for lobbed shots (Parabola's arc, Thermite's flask, Catalyst's drop).
function lob(scene, object, fromX, fromY, toX, toY, height, duration, onLand, spin = 0) {
  const progress = { p: 0 };
  scene.tweens.add({
    targets: progress,
    p: 1,
    duration,
    onUpdate: () => {
      const p = progress.p;
      object.x = fromX + (toX - fromX) * p;
      // A parabola: 0 at the start and end, highest in the middle (4p(1−p) is 1 at p = 0.5).
      object.y = fromY + (toY - fromY) * p - height * 4 * p * (1 - p);
      object.angle = spin * p;
    },
    onComplete: () => {
      object.destroy();
      onLand();
    },
  });
}

// ---------------------------------------------------------------------------
// SHOTS: what ranged units fire. Each gets the scene, start point, end point,
// the color and a function to call when the shot lands (draws the spark).
// ---------------------------------------------------------------------------
export const SHOTS = {
  // A small glowing dot (the default).
  dot(scene, from, to, color, land) {
    const shot = scene.add.circle(from.x, from.y, 4, color).setDepth(10000);
    scene.tweens.add({ targets: shot, x: to.x, y: to.y, duration: 150, onComplete: () => { shot.destroy(); land(); } });
  },
  // A thin laser line that appears all at once and fades (Lens).
  laser(scene, from, to, color, land) {
    const line = scene.add.line(0, 0, from.x, from.y, to.x, to.y, color).setOrigin(0, 0).setLineWidth(2).setDepth(10000);
    scene.tweens.add({ targets: line, alpha: 0, duration: 160, onComplete: () => line.destroy() });
    land();
  },
  // Three colored beams side by side (Prism splitting light).
  rainbow(scene, from, to, color, land) {
    [0xff5d5d, 0xffe066, 0x6bff9a, 0x5fd0ff].forEach((beamColor, i) => {
      const offset = (i - 1.5) * 3;
      const line = scene.add.line(0, 0, from.x, from.y + offset, to.x, to.y + offset, beamColor)
        .setOrigin(0, 0).setLineWidth(2).setDepth(10000);
      scene.tweens.add({ targets: line, alpha: 0, duration: 200, onComplete: () => line.destroy() });
    });
    land();
  },
  // A ball thrown in a high curve: a real parabola (Parabola).
  arc(scene, from, to, color, land) {
    const ball = scene.add.circle(from.x, from.y, 5, color).setDepth(10000);
    lob(scene, ball, from.x, from.y, to.x, to.y, 70, 320, land);
  },
  // A spinning flask thrown in a curve (Thermite Maru).
  flask(scene, from, to, color, land) {
    const flask = scene.add.rectangle(from.x, from.y, 7, 10, color).setStrokeStyle(1.5, 0x0b0f14).setDepth(10000);
    lob(scene, flask, from.x, from.y, to.x, to.y, 50, 300, land, 540);
  },
  // A green drop that falls on the target (Catalyst).
  bubble(scene, from, to, color, land) {
    const drop = scene.add.circle(from.x, from.y, 5, color, 0.85).setStrokeStyle(1.5, 0xe6fff0).setDepth(10000);
    lob(scene, drop, from.x, from.y, to.x, to.y, 40, 260, land);
  },
  // Sound rings that grow as they travel (Doppler).
  ring(scene, from, to, color, land) {
    for (let i = 0; i < 3; i++) {
      const ring = scene.add.circle(from.x, from.y, 4).setStrokeStyle(2, color).setDepth(10000);
      scene.tweens.add({
        targets: ring,
        x: to.x,
        y: to.y,
        scale: 3,
        alpha: 0.2,
        delay: i * 50,
        duration: 220,
        onComplete: () => { ring.destroy(); if (i === 0) land(); },
      });
    }
  },
  // A soft wavy ribbon of light (Aurora).
  ribbon(scene, from, to, color, land) {
    const colors = [0x6bffb8, 0x5fd0ff, 0xff7ad9];
    colors.forEach((orbColor, i) => {
      const orb = scene.add.circle(from.x, from.y, 4, orbColor, 0.9).setDepth(10000);
      const progress = { p: 0 };
      scene.tweens.add({
        targets: progress,
        p: 1,
        delay: i * 40,
        duration: 300,
        onUpdate: () => {
          orb.x = from.x + (to.x - from.x) * progress.p;
          orb.y = from.y + (to.y - from.y) * progress.p + Math.sin(progress.p * Math.PI * 3 + i) * 10;
        },
        onComplete: () => { orb.destroy(); if (i === 0) land(); },
      });
    });
  },
  // A slow dark orb with a purple glow (Wren Halley's black hole).
  void(scene, from, to, color, land) {
    const orb = scene.add.circle(from.x, from.y, 7, 0x000000).setStrokeStyle(2.5, color).setDepth(10000);
    scene.tweens.add({ targets: orb, x: to.x, y: to.y, angle: 360, duration: 380, onComplete: () => { orb.destroy(); land(); } });
  },
  // A crackling bolt that jumps in zig-zags (Static Wisp).
  bolt(scene, from, to, color, land) {
    const graphics = scene.add.graphics().setDepth(10000);
    graphics.lineStyle(2, color);
    graphics.beginPath();
    graphics.moveTo(from.x, from.y);
    for (let i = 1; i < 6; i++) {
      const p = i / 6;
      graphics.lineTo(from.x + (to.x - from.x) * p, from.y + (to.y - from.y) * p + (Math.random() - 0.5) * 16);
    }
    graphics.lineTo(to.x, to.y);
    graphics.strokePath();
    scene.tweens.add({ targets: graphics, alpha: 0, duration: 150, onComplete: () => graphics.destroy() });
    land();
  },
};

// ---------------------------------------------------------------------------
// DEATHS: each one animates unit.body. Unit.die() fades everything out at the same time.
// ---------------------------------------------------------------------------
export const DEATHS = {
  // Topples over backwards and sinks (the default).
  topple(scene, unit) {
    scene.tweens.add({ targets: unit.body, angle: -unit.dir * 80, y: unit.baseY + 8, duration: 400, ease: 'Quad.easeIn' });
  },
  // Falls apart into rubble.
  crumble(scene, unit) {
    const center = unit.body.getCenter();
    burst(scene, center.x, center.y, 0x8a8f96, 7, 4, 30);
    scene.tweens.add({ targets: unit.body, scaleY: unit.baseScaleY * 0.2, duration: 380, ease: 'Quad.easeIn' });
  },
  // Melts into a flat puddle.
  melt(scene, unit) {
    scene.tweens.add({
      targets: unit.body,
      scaleY: unit.baseScaleY * 0.1,
      scaleX: unit.baseScaleX * 1.6,
      duration: 450,
      ease: 'Quad.easeOut',
    });
  },
  // Machines blow up in sparks.
  explode(scene, unit) {
    const center = unit.body.getCenter();
    burst(scene, center.x, center.y, 0xffb347, 10, 4, 40);
    burst(scene, center.x, center.y, 0xff5d3a, 6, 3, 25);
    if (unit.hasArt) unit.body.setTintFill(0xffffff);
    scene.tweens.add({ targets: unit.body, scale: unit.baseScaleX * 0.6, duration: 250 });
  },
  // Broken data glitches out: flickers and jumps around, then is gone.
  glitchOut(scene, unit) {
    scene.tweens.add({
      targets: unit.body,
      x: unit.body.x + 6,
      alpha: 0.2,
      duration: 50,
      yoyo: true,
      repeat: 3,
    });
  },
  // Flyers drop out of the sky, spinning.
  fall(scene, unit) {
    scene.tweens.add({
      targets: unit.body,
      y: unit.groundY,
      angle: unit.dir * 200,
      duration: 400,
      ease: 'Quad.easeIn',
    });
  },
  // Sucked into itself, spinning (the black hole).
  implode(scene, unit) {
    scene.tweens.add({ targets: unit.body, scale: 0, angle: 360, duration: 420, ease: 'Back.easeIn' });
  },
  // Rises up and fades like light (Aurora).
  fadeUp(scene, unit) {
    scene.tweens.add({ targets: unit.body, y: unit.baseY - 30, scaleX: unit.baseScaleX * 0.6, duration: 450 });
  },
};

// ---------------------------------------------------------------------------
// MOTIONS: the moves each character uses.
// Anything left out uses DEFAULT_MOTION. "spark" is the hit spark color.
// footShake = small screen shake on every footstep, hitShake = screen shake on every hit,
// trail = leaves fading afterimages while walking.
// ---------------------------------------------------------------------------
export const DEFAULT_MOTION = {
  walk: 'march',
  idle: 'breathe',
  attack: 'punch',
  shot: 'dot',
  death: 'topple',
  spark: null,        // null = cyan for Echoes, red for Nullborn
  footShake: false,
  hitShake: false,
  trail: false,
};

export const MOTIONS = {
  // ----- Echoes -----
  'scrap-sentinel': { walk: 'stomp', attack: 'bash', death: 'crumble' },
  'volt-boxer': { walk: 'skip', idle: 'bounce', attack: 'combo', spark: 0xffe066 },
  lens: { walk: 'march', idle: 'still', attack: 'aim', shot: 'laser' },
  pebble: { walk: 'roll', attack: 'headbutt', death: 'crumble' },
  'gel-guard': { walk: 'wobble', idle: 'jiggle', attack: 'spring', death: 'melt', spark: 0x7ff5d6 },
  ferra: { walk: 'march', idle: 'sway', attack: 'pulse', spark: 0xff6b6b },
  'kit-ampere': { walk: 'run', idle: 'jitter', attack: 'jab', spark: 0xffe066 },
  'torch-rhee': { walk: 'march', idle: 'flicker', attack: 'swing', spark: 0xff8a3d },
  'sable-mach': { walk: 'dash', attack: 'slash', trail: true },
  parabola: { walk: 'march', attack: 'throw', shot: 'arc', spark: 0xffb347 },
  prism: { walk: 'glide', idle: 'still', attack: 'aim', shot: 'rainbow', spark: 0xffffff },
  doppler: { walk: 'march', idle: 'sway', attack: 'pulse', shot: 'ring' },
  'thermite-maru': { walk: 'march', attack: 'throw', shot: 'flask', spark: 0xff5d3a },
  aurora: { walk: 'float', idle: 'float', attack: 'cast', shot: 'ribbon', death: 'fadeUp', spark: 0x6bffb8 },
  'medic-osmo': { walk: 'waddle', attack: 'poke', spark: 0x6fc6ff },
  catalyst: { walk: 'march', attack: 'throw', shot: 'bubble', spark: 0x6bff9a },
  tectonic: { walk: 'stomp', attack: 'slam', death: 'crumble', footShake: true, hitShake: true, spark: 0xff7a3a },
  'wren-halley': { walk: 'float', idle: 'float', attack: 'cast', shot: 'void', death: 'implode', spark: 0xc9a2ff },

  // ----- Genesis Pod Echoes (not playable yet: "unlocked": false in echoes.json) -----
  buoy: { walk: 'waddle', idle: 'sway', attack: 'bash', spark: 0xff7a2e },
  keystone: { walk: 'stomp', attack: 'headbutt', death: 'crumble', spark: 0xe2d3b6 },
  cushion: { walk: 'march', idle: 'breathe', attack: 'spring', spark: 0xf2c230 },
  hexa: { walk: 'march', attack: 'bash', spark: 0xffd166 },
  'gecko-grip': { walk: 'skip', idle: 'sway', attack: 'jab', spark: 0x7ad86a },
  lattice: { walk: 'glide', idle: 'still', attack: 'bash', death: 'glitchOut', spark: 0x7fe3ff },
  mohs: { walk: 'stomp', idle: 'still', attack: 'slam', death: 'crumble', spark: 0xbfeaff },
  fulcrum: { walk: 'march', attack: 'swing', spark: 0x9aa6b2 },
  gyro: { walk: 'roll', idle: 'jitter', attack: 'combo', trail: true, spark: 0xffd23a },
  grit: { walk: 'march', attack: 'combo', spark: 0xff7a3a },
  recoil: { walk: 'dash', idle: 'bounce', attack: 'punch', trail: true, spark: 0xffd23a },
  pascal: { walk: 'stomp', attack: 'slam', hitShake: true, spark: 0xffd23a },
  snap: { walk: 'skip', idle: 'bounce', attack: 'jab', spark: 0x7fe3ff },
  'vela-swing': { walk: 'march', idle: 'sway', attack: 'swing', trail: true, spark: 0xffd166 },
  'ion-blade': { walk: 'dash', idle: 'still', attack: 'slash', trail: true, spark: 0xff8af0 },
  chirp: { walk: 'march', idle: 'jitter', attack: 'pulse', shot: 'ring', spark: 0xc9a2ff },
  focal: { walk: 'run', idle: 'still', attack: 'aim', shot: 'laser', spark: 0xffe066 },
  elastica: { walk: 'skip', attack: 'throw', shot: 'arc', spark: 0xffd23a },
  refract: { walk: 'waddle', idle: 'still', attack: 'aim', shot: 'dot', spark: 0x7fb8e6 },
  pendula: { walk: 'march', idle: 'sway', attack: 'swing', shot: 'arc', spark: 0xffd166 },
  lumen: { walk: 'flutter', idle: 'flutter', attack: 'cast', shot: 'bubble', death: 'fadeUp', spark: 0xd8ff6b },
  polar: { walk: 'march', idle: 'still', attack: 'aim', shot: 'laser', spark: 0x7fe3ff },
  fizz: { walk: 'waddle', idle: 'jiggle', attack: 'throw', shot: 'bubble', death: 'melt', spark: 0xff5d4a },
  tribo: { walk: 'skip', idle: 'jitter', attack: 'zap', shot: 'bolt', spark: 0xffe066 },
  mira: { walk: 'march', idle: 'jitter', attack: 'pulse', shot: 'ring', spark: 0xffb347 },
  aria: { walk: 'glide', idle: 'sway', attack: 'cast', shot: 'ring', spark: 0xff8af0 },
  'cryo-vex': { walk: 'march', attack: 'throw', shot: 'flask', spark: 0xbfeaff },
  isotope: { walk: 'float', idle: 'flicker', attack: 'cast', shot: 'bubble', death: 'implode', spark: 0xd8ff6b },
  chloro: { walk: 'march', idle: 'sway', attack: 'poke', spark: 0x6ad86a },
  thermos: { walk: 'waddle', idle: 'breathe', attack: 'bash', spark: 0xd44a3a },
  lichen: { walk: 'slither', idle: 'jiggle', attack: 'spring', death: 'crumble', spark: 0xc9d65a },
  mito: { walk: 'wobble', idle: 'jiggle', attack: 'pulse', death: 'melt', spark: 0xff8a6a },
  'anti-b': { walk: 'skip', idle: 'bounce', attack: 'poke', spark: 0x6a8aff },
  cap: { walk: 'march', idle: 'jitter', attack: 'zap', spark: 0xffe066 },
  dynamo: { walk: 'march', idle: 'sway', attack: 'pulse', spark: 0xff6b6b },
  baleen: { walk: 'float', idle: 'float', attack: 'slam', death: 'fadeUp', hitShake: true, spark: 0x7fe3ff },
  undertow: { walk: 'wobble', idle: 'sway', attack: 'slam', death: 'melt', hitShake: true, spark: 0x7fe3ff },
  glacier: { walk: 'stomp', idle: 'still', attack: 'slam', death: 'crumble', footShake: true, hitShake: true, spark: 0xbfeaff },
  vortex: { walk: 'glitch', idle: 'jitter', attack: 'cast', shot: 'ring', death: 'fadeUp', trail: true, spark: 0xc9d3e0 },
  cosma: { walk: 'float', idle: 'float', attack: 'cast', shot: 'ribbon', death: 'implode', spark: 0xc9a2ff },

  // ----- Nullborn -----
  'rust-drone': { walk: 'clank', attack: 'bash', death: 'explode' },
  'frost-mutant': { walk: 'lope', attack: 'claw', death: 'melt', spark: 0xbfe9ff },
  'scrap-hound': { walk: 'gallop', attack: 'bite', death: 'explode' },
  'siege-walker': { walk: 'stomp', attack: 'cannon', death: 'explode', footShake: true, hitShake: true },
  'rot-crawler': { walk: 'slither', idle: 'jiggle', attack: 'spring', death: 'melt', spark: 0x6bffb0 },
  'brine-brute': { walk: 'scuttle', attack: 'pinch', death: 'crumble' },
  'static-wisp': { walk: 'glitch', idle: 'glitch', attack: 'zap', shot: 'bolt', death: 'glitchOut', spark: 0xffffff },
  'null-shade': { walk: 'drift', idle: 'drift', attack: 'blink', death: 'glitchOut', spark: 0x9a7cff },
  'gull-drone': { walk: 'swoop', idle: 'swoop', attack: 'dive', death: 'fall' },
  'snow-moth': { walk: 'flutter', idle: 'flutter', attack: 'beat', death: 'fall', spark: 0xeaf6ff },

  // ----- More Nullborn (not in any stage yet) -----
  'bolt-beetle': { walk: 'scuttle', attack: 'headbutt', death: 'explode' },
  'drill-mole': { walk: 'clank', idle: 'jitter', attack: 'jab', death: 'explode' },
  'saw-wheel': { walk: 'roll', idle: 'jitter', attack: 'combo', death: 'explode', trail: true },
  'piston-ram': { walk: 'gallop', attack: 'headbutt', death: 'explode' },
  'tank-tortoise': { walk: 'stomp', attack: 'cannon', death: 'explode', footShake: true, hitShake: true },
  'coil-serpent': { walk: 'slither', attack: 'bite', death: 'explode', spark: 0xffe066 },
  'forge-golem': { walk: 'stomp', idle: 'flicker', attack: 'slam', death: 'crumble', hitShake: true, spark: 0xff7a3a },
  'crane-claw': { walk: 'clank', attack: 'swing', death: 'topple', hitShake: true },
  'gear-spider': { walk: 'scuttle', idle: 'jitter', attack: 'bite', death: 'explode' },
  'sentry-totem': { walk: 'clank', idle: 'still', attack: 'aim', shot: 'laser', death: 'topple' },
  'blister-toad': { walk: 'skip', idle: 'breathe', attack: 'throw', shot: 'bubble', death: 'melt', spark: 0xd8ff6b },
  'bile-leech': { walk: 'slither', idle: 'jiggle', attack: 'bite', death: 'melt', spark: 0x6bffb0 },
  'spore-puff': { walk: 'waddle', idle: 'jiggle', attack: 'pulse', shot: 'bubble', death: 'melt', spark: 0xd8c0ff },
  'tusk-seal': { walk: 'slither', attack: 'headbutt', death: 'topple' },
  'krill-knot': { walk: 'wobble', idle: 'jitter', attack: 'spring', death: 'melt', spark: 0xe86a5a },
  'thorn-urchin': { walk: 'roll', attack: 'spring', death: 'crumble', spark: 0xd8ff6b },
  'mire-hydra': { walk: 'lope', idle: 'sway', attack: 'bite', death: 'melt', spark: 0x6bffb0 },
  'lamprey-worm': { walk: 'slither', attack: 'bite', death: 'melt' },
  'mold-bear': { walk: 'lope', attack: 'claw', death: 'topple', hitShake: true, spark: 0x7aaa4a },
  'jelly-tyrant': { walk: 'wobble', idle: 'jiggle', attack: 'zap', shot: 'bolt', death: 'melt', spark: 0xff9ad0 },
  'blank-mask': { walk: 'drift', idle: 'drift', attack: 'blink', death: 'glitchOut', spark: 0xffffff },
  'pixel-rat': { walk: 'glitch', idle: 'glitch', attack: 'bite', death: 'glitchOut', spark: 0xc9a2ff },
  'signal-eater': { walk: 'waddle', idle: 'jiggle', attack: 'bite', death: 'glitchOut', spark: 0x9a7cff },
  'husk-warden': { walk: 'stomp', idle: 'still', attack: 'slash', death: 'crumble', spark: 0x9a7cff },
  'error-cube': { walk: 'glitch', idle: 'glitch', attack: 'zap', shot: 'bolt', death: 'glitchOut', spark: 0xffffff },
  'rift-hand': { walk: 'drift', idle: 'sway', attack: 'slam', death: 'implode', spark: 0x9a7cff },
  'mirror-twin': { walk: 'march', idle: 'glitch', attack: 'punch', death: 'glitchOut', trail: true, spark: 0xc9a2ff },
  'cipher-snake': { walk: 'slither', attack: 'bite', death: 'glitchOut', spark: 0x6bff9a },
  'gloom-lantern': { walk: 'float', idle: 'float', attack: 'cast', shot: 'void', death: 'implode', spark: 0x9a7cff },
  'null-colossus': { walk: 'stomp', idle: 'glitch', attack: 'slam', death: 'implode', footShake: true, hitShake: true, spark: 0xc9a2ff },
  'frost-bat': { walk: 'flutter', idle: 'flutter', attack: 'dive', death: 'fall', spark: 0xd8f3ff },
  'sky-ray': { walk: 'swoop', idle: 'float', attack: 'dive', death: 'fall' },
  'rotor-wasp': { walk: 'flutter', idle: 'jitter', attack: 'jab', death: 'explode', spark: 0xffd23a },
  'storm-kite': { walk: 'swoop', idle: 'sway', attack: 'zap', shot: 'bolt', death: 'fall', spark: 0xffe066 },
  'bomb-balloon': { walk: 'float', idle: 'float', attack: 'dive', death: 'explode' },
  'hail-hawk': { walk: 'swoop', idle: 'swoop', attack: 'dive', death: 'fall', spark: 0xbfeaff },
  'ash-crow': { walk: 'flutter', idle: 'flutter', attack: 'dive', death: 'fadeUp', spark: 0xff7a3a },
  'aero-squid': { walk: 'float', idle: 'float', attack: 'throw', shot: 'bubble', death: 'fall', spark: 0x3a2030 },
  'blimp-hive': { walk: 'float', idle: 'float', attack: 'cannon', death: 'explode', hitShake: true },
  'cloud-wyrm': { walk: 'swoop', idle: 'float', attack: 'bite', death: 'fall', spark: 0xd8f3ff },
};

// The full set of moves for one character: its own choices on top of the defaults.
export function motionFor(id) {
  return { ...DEFAULT_MOTION, ...(MOTIONS[id] || {}) };
}
