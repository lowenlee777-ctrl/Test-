// game.js — starts the Phaser game.
// Phaser itself is loaded in index.html, so the global "Phaser" is ready here.

import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import DeckScene from './scenes/DeckScene.js';
import BattleScene from './scenes/BattleScene.js';
import BattleUIScene from './scenes/BattleUIScene.js';
import ResultScene from './scenes/ResultScene.js';
import PauseScene from './scenes/PauseScene.js';
import SummonScene from './scenes/SummonScene.js';

const config = {
  // WebGL is needed for the glow/bloom effects in the summon scene.
  type: Phaser.WEBGL,
  parent: 'game',            // the <div id="game"> in index.html
  backgroundColor: '#0a0c10',

  // The game is designed at 1280 x 720 (16:9).
  // FIT mode scales it up or down to fit desktop and phone screens.
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720,
  },

  // The first scene in this list starts automatically.
  scene: [BootScene, TitleScene, DeckScene, BattleScene, BattleUIScene, ResultScene, PauseScene, SummonScene],
};

const game = new Phaser.Game(config);

// Handy for testing: type "game" in the browser console to inspect the running game.
window.game = game;

// ----- Landscape only -----
// On a phone held upright, style.css shows the "Turn your phone sideways" screen.
// Here we pause the whole game while that screen is showing, so a battle doesn't keep
// running behind it, and start it again when the phone is turned sideways.
const uprightPhone = window.matchMedia('(orientation: portrait) and (pointer: coarse)');

function checkOrientation() {
  if (uprightPhone.matches) {
    game.loop.sleep();
  } else {
    game.loop.wake();
  }
}

// Wait for the game's first frame (the frame loop must be running before it can be paused),
// then check now and every time the phone is turned.
game.events.once('poststep', () => {
  checkOrientation();
  uprightPhone.addEventListener('change', checkOrientation);
});
