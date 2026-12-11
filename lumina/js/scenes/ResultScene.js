// ResultScene — the win / lose screen. Launched on top of BattleScene when a base falls.
// It receives a "result" object from BattleScene.buildResult():
//   { stageId, stageName, won, stars: [{ label, earned }], stats, rewards, tips }
//
// Win:  title → 3 stars pop in one by one → battle stats → rewards
// Loss: title → empty stars → battle stats → tips (what to change next time)
//
// On a win, Signal Shards are saved (in the browser, js/player.js) and the next starter Echoes join
// (data/tutorial.json → starterUnlocks). The other rewards are only SHOWN until Supabase is added.
// After the tutorial battle (stage type 'tutorial') the only button is Continue → the Genesis Pod.

import { loadPlayer, savePlayer, unlockNextStarters } from '../player.js';

const FONT = 'Segoe UI, sans-serif';
const BLUE = 0x4fd1ff;
const GOLD = 0xffd84f;
const GREY = 0x3a4250;

const REWARD_NAMES = {
  signalShards: 'Signal Shards',
  dataCores: 'Data Cores',
  echoXp: 'XP for each Echo',
};

export default class ResultScene extends Phaser.Scene {
  constructor() {
    super('ResultScene');
  }

  create(result) {
    this.result = result;
    this.isTutorial = this.scene.get('BattleScene').stage.type === 'tutorial';
    this.joined = result.won ? this.saveWin() : [];
    const { width, height } = this.scale;
    const cx = width / 2;

    // Dark cover over the battle, fading in.
    const cover = this.add.rectangle(cx, height / 2, width, height, 0x000000, 0.7).setAlpha(0);
    this.tweens.add({ targets: cover, alpha: 1, duration: 300 });

    // Main panel
    this.add.rectangle(cx, height / 2, 860, 640, 0x0e131b, 0.96).setStrokeStyle(2, result.won ? BLUE : 0xb83a3a);

    // Title: drops in from above.
    const title = this.text(cx, 90, result.won ? 'STAGE CLEAR' : 'ARK DESTROYED', 56, result.won ? '#4fd1ff' : '#ff5a5a');
    title.setAlpha(0).setY(60);
    this.tweens.add({ targets: title, alpha: 1, y: 90, duration: 400, ease: 'Back.Out' });
    this.text(cx, 140, `Stage ${result.stageId} — ${result.stageName}`, 18, '#8a94a6');

    this.createStars(cx, 205);
    this.createStats(cx, 305);

    if (result.won) {
      this.createRewards(cx, 395, 'REWARDS', result.rewards);
    } else {
      this.createTips(cx, 385);
    }

    this.createButtons(cx, 635);
  }

  // Save what a win gives: Signal Shards, the next starter Echoes, and tutorial progress.
  // Returns the Echoes that joined.
  saveWin() {
    const player = loadPlayer(this);
    player.shards += this.result.rewards.signalShards || 0;
    if (this.isTutorial && player.tutorial === 'battle') player.tutorial = 'summon';
    savePlayer(this, player);
    const echoes = this.cache.json.get('echoes').echoes;
    return unlockNextStarters(this, player).map((id) => echoes.find((echo) => echo.id === id));
  }

  text(x, y, value, size, color = '#e6e6e6', wrapWidth = 0) {
    const style = { fontFamily: FONT, fontSize: `${size}px`, color, align: 'center' };
    if (wrapWidth) style.wordWrap = { width: wrapWidth };
    return this.add.text(x, y, value, style).setOrigin(0.5);
  }

  // Three stars with their condition underneath. Earned stars pop in one after another.
  createStars(cx, y) {
    this.result.stars.forEach((star, i) => {
      const x = cx + (i - 1) * 220;

      // Empty grey star always shown underneath.
      this.add.star(x, y, 5, 16, 36, GREY);
      this.text(x, y + 56, star.label, 15, star.earned ? '#e6e6e6' : '#6b7383', 200);

      if (star.earned) {
        const gold = this.add.star(x, y, 5, 16, 36, GOLD).setScale(0);
        this.tweens.add({
          targets: gold,
          scale: 1,
          duration: 350,
          delay: 500 + i * 350,   // one after another
          ease: 'Back.Out',
          onStart: () => this.cameras.main.shake(80, 0.002),
        });
      }
    });
  }

  createStats(cx, y) {
    const s = this.result.stats;
    const minutes = Math.floor(s.time / 60);
    const seconds = String(Math.floor(s.time % 60)).padStart(2, '0');
    const lines = [
      `Time ${minutes}:${seconds}`,
      `Enemies defeated ${s.enemiesDefeated}`,
      `Echoes deployed ${s.echoesDeployed}`,
      `Quiz ${s.quizCorrect} / ${s.quizAnswered} correct  (+${s.quizEnergy} energy)`,
    ];
    this.text(cx, y, lines.slice(0, 3).join('      '), 18);
    this.text(cx, y + 30, lines[3], 18, '#ffd84f');
  }

  createRewards(cx, y, heading, rewards) {
    this.text(cx, y, heading, 20, '#8a94a6');
    const items = Object.entries(rewards).map(([key, amount]) => `+${amount}  ${REWARD_NAMES[key] || key}`);
    this.text(cx, y + 50, items.join('        '), 22);
    this.text(cx, y + 88, '(Signal Shards are saved. The other rewards come with Supabase.)', 14, '#6b7383');
    if (this.joined.length > 0) {
      const names = this.joined.map((echo) => echo.name).join(' and ');
      this.text(cx, y + 130, `New Echoes joined: ${names}!`, 20, '#ffd84f');
      this.joined.forEach((echo, i) => {
        const x = cx + (i - (this.joined.length - 1) / 2) * 80;
        if (this.textures.exists(`echo-${echo.id}`)) this.add.image(x, y + 172, `echo-${echo.id}`).setDisplaySize(60, 60);
      });
    }
  }

  createTips(cx, y) {
    const consolation = Object.entries(this.result.rewards)
      .map(([key, amount]) => `+${amount} ${REWARD_NAMES[key] || key}`)
      .join('   ');
    this.text(cx, y, `Consolation: ${consolation}  (not saved yet)`, 14, '#6b7383');

    this.text(cx, y + 34, 'TIPS FOR NEXT TIME', 20, '#8a94a6');
    const tips = this.result.tips.length > 0
      ? this.result.tips
      : ['Try a different mix of Echoes, and keep the quiz going so energy never runs dry.'];
    this.tipsText = this.text(cx, y + 56, tips.map((tip) => `• ${tip}`).join('\n'), 16, '#e6e6e6', 780)
      .setOrigin(0.5, 0)
      .setAlign('left')
      .setLineSpacing(6);
  }

  createButtons(cx, y) {
    // After winning the tutorial battle: on to the guided first summon.
    if (this.isTutorial && this.result.won) {
      this.button(cx, y, 300, 56, 'Continue: Genesis Pod', () => {
        this.scene.stop('BattleScene');
        this.scene.start('SummonScene');
      });
      return;
    }
    this.button(cx - 130, y, 220, 56, 'Retry', () => {
      // Restart the same stage from scratch.
      this.scene.stop();
      this.scene.get('BattleScene').scene.restart({ stageId: this.result.stageId });
    });
    this.button(cx + 130, y, 220, 56, 'Title', () => {
      this.scene.stop('BattleScene');
      this.scene.start('TitleScene');
    });
  }

  button(x, y, width, height, label, onClick) {
    const bg = this.add.rectangle(x, y, width, height, 0x1e2633)
      .setStrokeStyle(2, BLUE)
      .setInteractive({ useHandCursor: true });
    this.text(x, y, label, 22);
    bg.on('pointerdown', onClick);
  }
}
