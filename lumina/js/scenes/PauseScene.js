// PauseScene — the pause menu. Opens on top of a battle and freezes it.
// Opened by the Pause button, Esc or P in BattleUIScene (see openPause there).
//
//   Resume        → carry on exactly where the battle stopped (also Esc or P)
//   Restart       → start this stage again from the beginning
//   Quit to title → leave the battle (no stars and no rewards)
//
// While paused, the HUD is hidden. That also hides an open quiz question,
// so pausing can't be used to get extra time to think.

const FONT = 'Segoe UI, sans-serif';
const BLUE = 0x4fd1ff;
const PANEL = 0x1e2633;

export default class PauseScene extends Phaser.Scene {
  constructor() {
    super('PauseScene');
  }

  create() {
    this.battle = this.scene.get('BattleScene');

    // Freeze the battle and the HUD: units, spawns, cooldowns, the quiz timer and all taps stop.
    this.scene.pause('BattleScene');
    this.scene.pause('BattleUIScene');
    this.scene.setVisible(false, 'BattleUIScene');
    this.battle.music.pause();

    const { width, height } = this.scale;
    const cx = width / 2;
    this.add.rectangle(cx, height / 2, width, height, 0x000000, 0.6);
    this.add.rectangle(cx, 350, 460, 430, 0x0e131b, 0.95).setStrokeStyle(2, BLUE);
    this.text(cx, 190, 'PAUSED', 40, '#e6e6e6');
    this.text(cx, 235, `Stage ${this.battle.stage.id} — ${this.battle.stage.name}`, 18, '#8a94a6');

    this.button(cx, 305, 'Resume', () => this.resumeBattle());
    this.button(cx, 385, 'Restart', () => this.restartBattle());
    this.button(cx, 465, 'Quit to title', () => this.quitBattle());
    this.text(cx, 528, 'Restarting or quitting loses this battle\'s progress.', 15, '#8a94a6');

    this.input.keyboard.on('keydown-ESC', () => this.resumeBattle());
    this.input.keyboard.on('keydown-P', () => this.resumeBattle());
  }

  text(x, y, value, size, color) {
    return this.add.text(x, y, value, { fontFamily: FONT, fontSize: `${size}px`, color }).setOrigin(0.5);
  }

  button(x, y, label, onClick) {
    const bg = this.add.rectangle(x, y, 300, 62, PANEL)
      .setStrokeStyle(2, BLUE)
      .setInteractive({ useHandCursor: true });
    this.text(x, y, label, 22, '#e6e6e6');
    bg.on('pointerdown', onClick);
  }

  resumeBattle() {
    this.scene.setVisible(true, 'BattleUIScene');
    this.scene.resume('BattleScene');
    this.scene.resume('BattleUIScene');
    this.battle.music.resume();
    this.scene.stop();
  }

  restartBattle() {
    this.scene.stop('BattleUIScene');
    this.battle.scene.restart({ stageId: this.battle.stage.id });
    this.scene.stop();
  }

  quitBattle() {
    this.scene.stop('BattleUIScene');
    this.scene.stop('BattleScene');   // also throws the battle music away (see BattleScene 'shutdown')
    this.scene.start('TitleScene');   // "start" closes this menu too
  }
}
