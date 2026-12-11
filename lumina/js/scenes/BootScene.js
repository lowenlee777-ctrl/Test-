// BootScene — loads files before the game starts and shows a loading bar.

import { echoSvg } from '../art/echoArt.js';
import { enemySvg } from '../art/enemyArt.js';
import { arkSvg, spireSvg, backgroundSvg, ARK_SIZE, SPIRE_SIZE, BG_SIZE } from '../art/baseArt.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Draw a simple loading bar in the middle of the screen.
    const { width, height } = this.scale;
    const barWidth = 400;
    const bar = this.add.rectangle(width / 2 - barWidth / 2, height / 2, 0, 12, 0x4fd1ff).setOrigin(0, 0.5);
    this.add.rectangle(width / 2, height / 2, barWidth, 12).setStrokeStyle(1, 0x4fd1ff);

    // Phaser calls this while files load. "value" goes from 0 to 1.
    this.load.on('progress', (value) => {
      bar.width = barWidth * value;
    });

    // Load the game data. Later we add sprites and audio here too.
    this.load.json('echoes', 'data/echoes.json');
    this.load.json('enemies', 'data/enemies.json');
    this.load.json('quiz', 'data/quiz_questions.json');
    this.load.json('stages', 'data/stages.json');
    this.load.json('battle', 'data/battle.json');
    this.load.json('gacha', 'data/gacha.json');        // Genesis Pod rates and costs
    this.load.json('tutorial', 'data/tutorial.json');  // new-player starters and tutorial

    // Battle music (made by tools/make_battle_theme.py).
    this.load.audio('bgm-battle', 'assets/audio/battle_theme.wav');
    // Menu music for the Title and Deck screens (made with ACE-Step by tools/make_ost_acestep.py).
    this.load.audio('bgm-menu', 'assets/audio/menu_theme.mp3');

    // The two bases and the battle background (js/art/baseArt.js), loaded the same way as the units.
    // The bases are loaded at twice their size so they stay sharp when the battle is zoomed in.
    this.loadSvg('base-ark', arkSvg(), ARK_SIZE.width * 2, ARK_SIZE.height * 2);
    this.loadSvg('base-spire', spireSvg(), SPIRE_SIZE.width * 2, SPIRE_SIZE.height * 2);
    this.loadSvg('bg-frozen-harbor', backgroundSvg(), BG_SIZE.width, BG_SIZE.height);

    // When echoes.json has finished loading, queue one picture per Echo.
    // The drawings live in js/art/echoArt.js as SVG text. We wrap each one in a
    // "blob" (a file that only exists in memory) so Phaser can load it like any image file.
    // Texture names: "echo-pebble", "echo-lens", ...
    this.load.once('filecomplete-json-echoes', (key, type, data) => {
      for (const echo of data.echoes) {
        const svg = echoSvg(echo.id);
        if (!svg) continue;
        const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        this.load.svg(`echo-${echo.id}`, url, { width: 240, height: 240 });
      }
    });

    // Same for the enemies (js/art/enemyArt.js). Texture names: "enemy-rust-drone", ...
    this.load.once('filecomplete-json-enemies', (key, type, data) => {
      for (const enemy of data.enemies) {
        const svg = enemySvg(enemy.id);
        if (!svg) continue;
        const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        this.load.svg(`enemy-${enemy.id}`, url, { width: 240, height: 240 });
      }
    });
  }

  // Load an SVG drawing (text) as a Phaser texture called "key", drawn at width x height pixels.
  loadSvg(key, svg, width, height) {
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    this.load.svg(key, url, { width, height });
  }

  create() {
    // Everything is loaded — go to the title screen.
    this.scene.start('TitleScene');
  }
}
