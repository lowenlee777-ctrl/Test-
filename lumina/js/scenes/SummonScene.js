// SummonScene — the Genesis Pod (GAME_DESIGN.md §7). Spend Signal Shards to rebuild a random Echo.
//
// The dice rolls live in js/gacha.js. This scene only SHOWS the results, in 6 steps:
//   1. Insert Shards   glowing shards fly into the Pod, which glows brighter
//   2. Signal Search   a radar sweeps the dead world; the sweep's COLOR hints the rarity
//                      (grey Common, blue Rare, purple Epic, gold Legendary, rainbow Ancient)
//   3. Lock-On         the radar locks on. Legendary and up: the screen shakes and the music stops
//   4. Reconstruction  a silhouette is built inside the Pod, layer by layer (more layers = rarer)
//   5. Breakthrough    Legendary and Ancient only: the glass cracks, a white flash, a short intro
//   6. Reveal Card     picture, name, rarity, role, and the Echo's first words
//
// Skip: skips the animation of Commons, Rares and Epics (and of Legendaries you already had).
// The first time you get a Legendary or Ancient, the full sequence always plays.
//
// Tutorial: if the player has just finished the tutorial battle, the first pull is free
// (at least Rare) and tips explain the Pod.

import { loadPlayer, hasFreePull } from '../player.js';
import { pull, canPull, podPool, RARITIES } from '../gacha.js';
import { playMenuMusic, stopMenuMusic } from '../music.js';
import { burst } from '../battle/unitMotion.js';

const FONT = 'Segoe UI, sans-serif';
const BLUE = 0x4fd1ff;
const PANEL = 0x1e2633;
const POD_X = 640;
const POD_Y = 300;
// Frame color for each rarity (same as the Deck and battle cards). Ancient cycles through colors.
const RARITY_COLORS = { common: 0x9aa4b1, rare: 0x4f8fff, epic: 0xa774ff, legendary: 0xf2b84b, ancient: 0xff7ad9 };
// What gets built inside the Pod, one layer per step. Common builds 1 layer, Ancient all 5.
const LAYERS = ['Skeleton', 'Body', 'Armor', 'Signal core', 'Memories'];

export default class SummonScene extends Phaser.Scene {
  constructor() {
    super('SummonScene');
  }

  create() {
    playMenuMusic(this);
    this.rules = this.cache.json.get('gacha');
    this.busy = false;          // true while a pull is playing (buttons do nothing)
    this.skipRequested = false;
    this.rainbow = [];          // objects whose color cycles (Ancient)

    this.drawRoom();
    this.drawPod();
    this.createTopBar();
    this.createButtons();
    this.createTip();
    this.createRatesWindow();
    this.refresh();
  }

  // ---------------------------------------------------------------------------
  // Small helpers
  // ---------------------------------------------------------------------------

  text(x, y, value, size, color = '#e6e6e6', wrapWidth = 0) {
    const style = { fontFamily: FONT, fontSize: `${size}px`, color, align: 'center' };
    if (wrapWidth) style.wordWrap = { width: wrapWidth };
    return this.add.text(x, y, value, style).setOrigin(0.5);
  }

  button(x, y, width, height, value, onClick) {
    const bg = this.add.rectangle(x, y, width, height, PANEL)
      .setStrokeStyle(2, BLUE)
      .setInteractive({ useHandCursor: true });
    const label = this.text(x, y, value, 19, '#e6e6e6', width - 16);
    bg.on('pointerdown', onClick);
    return { bg, label };
  }

  // Wait "ms" milliseconds (use with await).
  wait(ms) {
    return new Promise((resolve) => this.time.delayedCall(ms, resolve));
  }

  // Wait until the player taps anywhere (use with await).
  waitForTap() {
    return new Promise((resolve) => {
      // A short delay so the tap that started this step doesn't count.
      this.time.delayedCall(250, () => this.input.once('pointerdown', () => resolve()));
    });
  }

  rank(rarity) {
    return RARITIES.indexOf(rarity);   // 0 = common ... 4 = ancient
  }

  // ---------------------------------------------------------------------------
  // The room and the Pod
  // ---------------------------------------------------------------------------

  drawRoom() {
    const g = this.add.graphics();
    g.fillGradientStyle(0x0d1626, 0x0d1626, 0x05070b, 0x05070b, 1);
    g.fillRect(0, 0, 1280, 720);
    // Floor lines that meet in the middle, like a lab floor.
    g.lineStyle(1, 0x1c2a3c, 1);
    for (let i = -8; i <= 8; i++) g.lineBetween(POD_X + i * 30, 470, POD_X + i * 160, 720);
    for (let y = 490; y < 720; y += 40) g.lineBetween(0, y, 1280, y);
    // Cables running into the Pod.
    g.lineStyle(6, 0x1c2a3c, 1);
    g.lineBetween(0, 200, POD_X - 130, 260);
    g.lineBetween(1280, 220, POD_X + 130, 270);
  }

  drawPod() {
    // Glow under the Pod (pulses brighter when shards go in).
    this.podGlow = this.add.ellipse(POD_X, 470, 360, 70, 0x7fe3ff, 0.18);
    this.tweens.add({ targets: this.podGlow, alpha: 0.3, duration: 1400, yoyo: true, repeat: -1 });

    const g = this.add.graphics();
    // Base and top cap (metal).
    g.fillStyle(0x2c3644, 1).fillRoundedRect(POD_X - 140, 440, 280, 40, 12);
    g.fillStyle(0x3a4656, 1).fillRoundedRect(POD_X - 120, 120, 240, 34, 12);
    // Glass tube.
    g.fillStyle(0x7fe3ff, 0.07).fillRoundedRect(POD_X - 110, 150, 220, 292, 40);
    g.lineStyle(3, 0x7fe3ff, 0.8).strokeRoundedRect(POD_X - 110, 150, 220, 292, 40);
    // Shine on the glass.
    g.lineStyle(4, 0xffffff, 0.18).lineBetween(POD_X - 80, 180, POD_X - 80, 400);
    // Lights on the base.
    for (let i = 0; i < 5; i++) g.fillStyle(0x7fe3ff, 0.9).fillCircle(POD_X - 80 + i * 40, 460, 4);
    this.podGraphics = g;
    // Glow effect (WebGL only).
    if (g.postFX) g.postFX.addGlow(0x7fe3ff, 2, 0, false, 0.1, 12);

    // The "waiting" hum: a small light floating up and down inside the Pod.
    this.idleCore = this.add.circle(POD_X, POD_Y, 10, 0x7fe3ff, 0.6);
    this.tweens.add({ targets: this.idleCore, y: POD_Y - 20, scale: 1.4, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  // ---------------------------------------------------------------------------
  // Top bar: title, shards, pity, rates
  // ---------------------------------------------------------------------------

  createTopBar() {
    this.add.text(30, 20, 'Genesis Pod', { fontFamily: FONT, fontSize: '34px', color: '#e6e6e6' });
    this.add.text(32, 64, `${this.rules.banner.name} · ${podPool(this).length} Echoes in the Pod`, {
      fontFamily: FONT, fontSize: '16px', color: '#8a94a6',
    });
    this.pityText = this.add.text(32, 88, '', { fontFamily: FONT, fontSize: '16px', color: '#f2b84b' });

    this.add.rectangle(1240, 38, 18, 18, 0x7fe3ff).setAngle(45);
    this.shardText = this.add.text(1222, 38, '', { fontFamily: FONT, fontSize: '24px', color: '#7fe3ff' }).setOrigin(1, 0.5);
    const rates = this.button(1160, 92, 150, 40, 'Rates', () => { if (!this.busy) this.ratesWindow.setVisible(true); });
    this.topButtons = [rates.bg, rates.label];
  }

  createRatesWindow() {
    const parts = [this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.7).setInteractive()];
    parts.push(this.add.rectangle(640, 360, 560, 440, 0x0e131b).setStrokeStyle(2, BLUE));
    parts.push(this.text(640, 180, 'Rates per pull', 28));
    RARITIES.forEach((rarity, i) => {
      const y = 240 + i * 40;
      parts.push(this.add.rectangle(470, y, 18, 18, RARITY_COLORS[rarity]));
      parts.push(this.add.text(495, y, rarity[0].toUpperCase() + rarity.slice(1), { fontFamily: FONT, fontSize: '20px', color: '#e6e6e6' }).setOrigin(0, 0.5));
      parts.push(this.add.text(810, y, `${this.rules.rates[rarity]}%`, { fontFamily: FONT, fontSize: '20px', color: '#e6e6e6' }).setOrigin(1, 0.5));
    });
    parts.push(this.text(640, 470,
      `Every 10-pull has at least one ${this.rules.tenPullMinimum[0].toUpperCase() + this.rules.tenPullMinimum.slice(1)} or better.\n`
      + `No Legendary in ${this.rules.pity} pulls? The ${this.rules.pity}th is a Legendary.\n`
      + 'Duplicates turn into Echo Fragments.', 16, '#8a94a6', 500));
    parts.push(this.text(640, 548, 'Tap anywhere to close', 14, '#5a6474'));
    parts[0].on('pointerdown', () => this.ratesWindow.setVisible(false));
    this.ratesWindow = this.add.container(0, 0, parts).setDepth(50).setVisible(false);
  }

  // ---------------------------------------------------------------------------
  // Bottom buttons: Back, Free pull, Pull ×1, Pull ×10
  // ---------------------------------------------------------------------------

  createButtons() {
    const y = 650;
    const back = this.button(130, y, 200, 64, 'Back', () => { if (!this.busy) this.scene.start('TitleScene'); });
    this.freeButton = this.button(450, y, 250, 64, '', () => this.startPull(this.isTutorial() ? 'tutorial' : 'free'));
    this.singleButton = this.button(720, y, 250, 64, `Pull ×1\n${this.rules.banner.cost} shards`, () => this.startPull('single'));
    this.tenButton = this.button(990, y, 250, 64, `Pull ×10\n${this.rules.banner.cost10} shards`, () => this.startPull('ten'));
    const all = [back, this.freeButton, this.singleButton, this.tenButton];
    this.bottomBar = this.add.container(0, 0, all.flatMap((b) => [b.bg, b.label]));

    // Skip button: only shown while a pull is playing.
    const skip = this.button(1170, y, 160, 56, 'Skip ▸▸', () => { this.skipRequested = true; });
    this.skipButton = this.add.container(0, 0, [skip.bg, skip.label]).setDepth(40).setVisible(false);
  }

  isTutorial() {
    return loadPlayer(this).tutorial === 'summon';
  }

  // Update the shards, pity and button states.
  refresh() {
    const player = loadPlayer(this);
    this.shardText.setText(`${player.shards}`);
    this.pityText.setText(`Legendary guaranteed within ${this.rules.pity - player.pity} pulls`);

    const tutorial = this.isTutorial();
    let freeLabel = hasFreePull(player) ? 'Free pull\n(1 per day)' : 'Free pull\nback tomorrow';
    if (tutorial) freeLabel = 'First pull\nFREE';
    this.freeButton.label.setText(freeLabel);

    const setEnabled = (btn, on) => {
      btn.bg.setAlpha(on ? 1 : 0.4);
      btn.label.setAlpha(on ? 1 : 0.4);
    };
    setEnabled(this.freeButton, canPull(this, tutorial ? 'tutorial' : 'free'));
    setEnabled(this.singleButton, !tutorial && canPull(this, 'single'));
    setEnabled(this.tenButton, !tutorial && canPull(this, 'ten'));
    this.freeButton.bg.setStrokeStyle(2, tutorial ? 0xffd84f : BLUE);
  }

  // ---------------------------------------------------------------------------
  // Tutorial tip box
  // ---------------------------------------------------------------------------

  createTip() {
    this.tipBox = this.add.rectangle(640, 560, 900, 76, 0x0e131b, 0.92).setStrokeStyle(2, 0xffd84f);
    this.tipText = this.text(640, 560, '', 17, '#ffe8a0', 860);
    this.tip = this.add.container(0, 0, [this.tipBox, this.tipText]).setDepth(30);
    if (this.isTutorial()) {
      this.showTip('This is the Genesis Pod. It rebuilds Echoes from Signal Shards. '
        + 'Your first pull is free, and it is at least Rare. Tap FIRST PULL.');
    } else {
      this.tip.setVisible(false);
    }
  }

  showTip(value) {
    this.tipText.setText(value);
    this.tip.setVisible(true);
  }

  // ---------------------------------------------------------------------------
  // A pull from start to finish
  // ---------------------------------------------------------------------------

  async startPull(kind) {
    if (this.busy) return;
    if (this.isTutorial() && kind !== 'tutorial') return;
    const results = pull(this, kind);   // pays, rolls and SAVES (js/gacha.js)
    if (results.length === 0) return;   // not enough shards, or the free pull is used up

    this.busy = true;
    this.skipRequested = false;
    this.bottomBar.setVisible(false);
    this.tip.setVisible(false);
    this.idleCore.setVisible(false);
    this.skipButton.setVisible(true);

    for (const result of results) {
      // After Skip, only a NEW Legendary or Ancient still plays (the first time must always be seen).
      if (this.skipRequested && this.canSkip(result)) continue;
      await this.playSequence(result);
      // A single pull always shows its card. In a 10-pull, cards are shown one by one until Skip.
      if (results.length === 1 || !(this.skipRequested && this.canSkip(result))) await this.showRevealCard(result);
    }
    this.skipButton.setVisible(false);
    if (results.length > 1) await this.showSummary(results);

    this.busy = false;
    playMenuMusic(this);   // in case a Legendary stopped it
    this.bottomBar.setVisible(true);
    this.idleCore.setVisible(true);
    this.refresh();
    if (kind === 'tutorial') {
      this.showTip('Your new Echo joined your deck! Each pull costs 300 shards: win stages to earn more. '
        + 'Tap Back, then Start to fight Stage 1-1.');
    }
  }

  canSkip(result) {
    return !(this.rank(result.echo.rarity) >= this.rank('legendary') && result.isNew);
  }

  // Steps 1-5. Stops early if the player taps Skip (and this result may be skipped).
  async playSequence(result) {
    const rarity = result.echo.rarity;
    const color = RARITY_COLORS[rarity];
    const big = this.rank(rarity) >= this.rank('legendary');
    const steps = [
      () => this.stepInsertShards(),
      () => this.stepSignalSearch(color, rarity),
      () => this.stepLockOn(color, big),
      () => this.stepReconstruct(result, color),
    ];
    if (big) steps.push(() => this.stepBreakthrough(result, color));

    for (const step of steps) {
      if (this.skipRequested && this.canSkip(result)) break;
      await step();
    }
  }

  // Step 1: shards fly from the bottom of the screen into the Pod.
  async stepInsertShards() {
    for (let i = 0; i < 12; i++) {
      const shard = this.add.rectangle(Phaser.Math.Between(300, 980), 760, 14, 14, 0x7fe3ff).setAngle(45).setDepth(20);
      this.tweens.add({
        targets: shard,
        x: POD_X,
        y: POD_Y,
        angle: 405,
        duration: 500 + i * 45,
        ease: 'Cubic.In',
        onComplete: () => {
          shard.destroy();
          burst(this, POD_X, POD_Y, 0x7fe3ff, 4, 3, 30);
        },
      });
    }
    this.tweens.add({ targets: this.podGlow, alpha: 0.6, scaleX: 1.2, duration: 500, yoyo: true });
    await this.wait(1100);
  }

  // Step 2: the radar. The sweep's color is the first hint of the rarity.
  async stepSignalSearch(color, rarity) {
    const parts = [];
    parts.push(this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.6));
    const radar = this.add.graphics({ x: POD_X, y: POD_Y });
    radar.fillStyle(0x081420, 0.95).fillCircle(0, 0, 190);
    radar.lineStyle(2, 0x2a4a5e, 1);
    [60, 120, 180].forEach((r) => radar.strokeCircle(0, 0, r));
    radar.lineBetween(-190, 0, 190, 0).lineBetween(0, -190, 0, 190);
    // The "dead world": land dots (same pattern every time).
    let seed = 11;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    radar.fillStyle(0x3a5a6e, 1);
    for (let i = 0; i < 140; i++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * 175;
      radar.fillCircle(Math.cos(angle) * distance, Math.sin(angle) * distance, 2);
    }
    parts.push(radar);

    // The sweep: a slice of the circle that spins.
    const sweep = this.add.graphics({ x: POD_X, y: POD_Y });
    const drawSweep = (c) => {
      sweep.clear();
      sweep.fillStyle(c, 0.35).slice(0, 0, 185, Phaser.Math.DegToRad(-40), 0).fillPath();
      sweep.lineStyle(3, c, 1).lineBetween(0, 0, 185, 0);
    };
    drawSweep(color);
    parts.push(sweep);
    if (rarity === 'ancient') this.rainbow.push({ redraw: drawSweep });
    parts.push(this.text(POD_X, POD_Y - 220, 'SIGNAL SEARCH', 22, '#8a94a6'));

    const turns = this.rank(rarity) >= this.rank('legendary') ? 3 : 2;
    this.tweens.add({ targets: sweep, angle: 360 * turns, duration: 700 * turns, ease: 'Sine.InOut' });
    await this.wait(700 * turns + 100);
    this.stepParts = parts;   // kept until Lock-On is done
  }

  // Step 3: a target box snaps onto one spot on the radar.
  async stepLockOn(color, big) {
    const angle = Math.random() * Math.PI * 2;
    const x = POD_X + Math.cos(angle) * 110;
    const y = POD_Y + Math.sin(angle) * 110;
    const box = this.add.rectangle(POD_X, POD_Y, 300, 300).setStrokeStyle(3, color);
    const label = this.text(POD_X, POD_Y + 220, 'LOCK-ON', 22, '#e6e6e6');
    this.tweens.add({ targets: box, x, y, width: 40, height: 40, duration: 450, ease: 'Cubic.Out' });
    await this.wait(450);
    burst(this, x, y, color, 14, 4, 60);
    if (big) {
      this.cameras.main.shake(600, 0.012);
      stopMenuMusic(this);   // the music cuts out
    }
    await this.wait(big ? 900 : 500);
    [...(this.stepParts || []), box, label].forEach((part) => part.destroy());
    this.stepParts = null;
    this.rainbow = [];
  }

  // Step 4: the silhouette is built inside the Pod, one layer at a time.
  async stepReconstruct(result, color) {
    const layers = this.rank(result.echo.rarity) + 1;
    const key = `echo-${result.echo.id}`;
    const figure = this.add.image(POD_X, POD_Y + 10, key).setDisplaySize(210, 210).setTintFill(color).setAlpha(0);
    const label = this.text(POD_X, 110, '', 20, '#e6e6e6');
    const scan = this.add.rectangle(POD_X, 160, 210, 4, color, 0.9);

    for (let i = 0; i < layers; i++) {
      label.setText(`RECONSTRUCTING · ${LAYERS[i]}`);
      scan.y = 160;
      this.tweens.add({ targets: scan, y: 440, duration: 420 });
      this.tweens.add({ targets: figure, alpha: 0.25 + 0.6 * ((i + 1) / layers), duration: 420 });
      burst(this, POD_X, POD_Y, color, 8 + i * 6, 4, 80 + i * 20);
      await this.wait(480 + i * 60);
    }
    // The finished body: the color drains away and the real picture shows through.
    figure.clearTint().setAlpha(0.2);
    this.tweens.add({ targets: figure, alpha: 1, duration: 300 });
    await this.wait(400);
    [figure, label, scan].forEach((part) => part.destroy());
  }

  // Step 5 (Legendary and Ancient): cracks, white flash, then a short intro with the Echo's name.
  async stepBreakthrough(result, color) {
    const cracks = this.add.graphics().setDepth(25);
    cracks.lineStyle(3, 0xffffff, 0.9);
    for (let i = 0; i < 6; i++) {
      let x = POD_X + Phaser.Math.Between(-90, 90);
      let y = Phaser.Math.Between(170, 420);
      cracks.beginPath().moveTo(x, y);
      for (let j = 0; j < 4; j++) {
        x += Phaser.Math.Between(-30, 30);
        y += Phaser.Math.Between(-30, 30);
        cracks.lineTo(x, y);
      }
      cracks.strokePath();
    }
    this.cameras.main.shake(500, 0.02);
    await this.wait(600);
    this.cameras.main.flash(700, 255, 255, 255);
    cracks.destroy();

    // The intro: a colored band across the screen, the Echo slides in, its name slides the other way.
    const band = this.add.rectangle(640, 360, 1280, 260, color, 0.85).setDepth(26);
    const figure = this.add.image(-200, 360, `echo-${result.echo.id}`).setDisplaySize(300, 300).setDepth(27);
    const name = this.add.text(1500, 340, result.echo.name, { fontFamily: FONT, fontSize: '64px', color: '#0b0f14', fontStyle: 'bold' })
      .setOrigin(0.5).setDepth(27);
    const rarity = this.add.text(1500, 400, result.echo.rarity.toUpperCase(), { fontFamily: FONT, fontSize: '24px', color: '#0b0f14' })
      .setOrigin(0.5).setDepth(27);
    if (result.echo.rarity === 'ancient') this.rainbow.push({ target: band });
    this.tweens.add({ targets: figure, x: 380, duration: 600, ease: 'Back.Out' });
    this.tweens.add({ targets: [name, rarity], x: 820, duration: 600, ease: 'Back.Out', delay: 150 });
    await this.wait(2200);
    [band, figure, name, rarity].forEach((part) => part.destroy());
    this.rainbow = [];
  }

  // Step 6: the reveal card. Waits for a tap.
  async showRevealCard(result) {
    const { echo, isNew, fragments } = result;
    const color = RARITY_COLORS[echo.rarity];
    const parts = [];
    parts.push(this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.55));
    const card = this.add.rectangle(0, 0, 440, 560, 0x0e131b).setStrokeStyle(5, color);
    if (card.postFX) card.postFX.addGlow(color, 4, 0, false, 0.1, 10);
    const role = echo.role[0].toUpperCase() + echo.role.slice(1);
    const rarity = echo.rarity[0].toUpperCase() + echo.rarity.slice(1);
    const cardParts = [
      card,
      this.add.image(0, -130, `echo-${echo.id}`).setDisplaySize(240, 240),
      this.text(0, 20, echo.name, 36),
      this.text(0, 60, `${rarity} · ${role}`, 18, Phaser.Display.Color.IntegerToColor(color).rgba),
      this.text(0, 92, echo.science || '', 15, '#7fe3ff', 400),
      this.text(0, 160, echo.firstWords ? `"${echo.firstWords}"` : '', 17, '#e6e6e6', 380).setFontStyle('italic'),
      this.text(0, 248, isNew ? 'NEW! Joined your Echoes' : `Already owned · +${fragments} Echo Fragments`, 17, isNew ? '#ffd84f' : '#8a94a6'),
    ];
    const container = this.add.container(640, 350, cardParts).setDepth(35).setScale(0.6).setAlpha(0);
    parts.push(container);
    if (echo.rarity === 'ancient') this.rainbow.push({ stroke: card });
    parts.push(this.text(640, 690, 'Tap to continue', 15, '#8a94a6').setDepth(35));
    this.tweens.add({ targets: container, scale: 1, alpha: 1, duration: 350, ease: 'Back.Out' });
    burst(this, 640, 350, color, 24, 5, 260);

    await this.waitForTap();
    parts.forEach((part) => part.destroy());
    this.rainbow = [];
  }

  // After a 10-pull: all 10 results at once.
  async showSummary(results) {
    const parts = [this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.75)];
    parts.push(this.text(640, 80, 'Reconstruction complete', 30));
    results.forEach((result, i) => {
      const x = 240 + (i % 5) * 200;
      const y = 250 + Math.floor(i / 5) * 230;
      const color = RARITY_COLORS[result.echo.rarity];
      parts.push(this.add.rectangle(x, y, 180, 210, 0x0e131b).setStrokeStyle(3, color));
      parts.push(this.add.image(x, y - 30, `echo-${result.echo.id}`).setDisplaySize(120, 120));
      parts.push(this.text(x, y + 50, result.echo.name, 16));
      parts.push(this.text(x, y + 78, result.isNew ? 'NEW!' : `+${result.fragments} fragments`, 14, result.isNew ? '#ffd84f' : '#8a94a6'));
    });
    parts.push(this.text(640, 690, 'Tap to continue', 15, '#8a94a6'));
    parts.forEach((part) => part.setDepth(36));
    await this.waitForTap();
    parts.forEach((part) => part.destroy());
  }

  update() {
    // Ancient: everything in this.rainbow slowly cycles through the colors.
    if (this.rainbow.length === 0) return;
    const hue = (this.time.now / 1200) % 1;
    const color = Phaser.Display.Color.HSVToRGB(hue, 0.6, 1).color;
    for (const item of this.rainbow) {
      if (item.redraw) item.redraw(color);
      if (item.target) item.target.setFillStyle(color, 0.85);
      if (item.stroke) item.stroke.setStrokeStyle(5, color);
    }
  }
}
