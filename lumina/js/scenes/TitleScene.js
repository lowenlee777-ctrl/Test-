// TitleScene — the first screen the player sees (placeholder for now).
// Two buttons: Start (goes to Stage 1-1) and Deck (opens DeckScene to pick your Echoes).
// Below them, the pictures of the Echoes in your current deck.

import { loadDeck } from '../deck.js';
import { playMenuMusic } from '../music.js';

const FONT = 'Segoe UI, sans-serif';
const BLUE = 0x4fd1ff;
const PANEL = 0x1e2633;

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create() {
    const { width } = this.scale;
    const cx = width / 2;

    // Menu music (keeps playing if it was already on, e.g. coming back from the Deck screen).
    playMenuMusic(this);

    // Game title
    this.add.text(cx, 200, 'LAST SIGNAL', { fontFamily: FONT, fontSize: '72px', color: '#e6e6e6' }).setOrigin(0.5);

    // For now Start goes straight to Stage 1-1. Later it will go to the WorldMapScene.
    const start = this.button(cx, 340, 'Start', () => this.scene.start('BattleScene', { stageId: '1-1' }));
    this.button(cx, 420, 'Deck', () => this.scene.start('DeckScene'));

    // Tween = a smooth animation. This makes the Start label fade in and out forever.
    this.tweens.add({ targets: start, alpha: 0.4, duration: 800, yoyo: true, repeat: -1 });

    this.showDeck(cx);
    this.createFullscreenButton();
  }

  // Top-right button: full screen on/off. Only shown if this browser supports it
  // (most Android phones and computers do; iPhone Safari does not).
  createFullscreenButton() {
    if (!this.sys.game.device.fullscreen.available) return;

    const bg = this.add.rectangle(1150, 50, 200, 52, PANEL)
      .setStrokeStyle(2, BLUE)
      .setInteractive({ useHandCursor: true });
    const label = this.add.text(1150, 50, '', { fontFamily: FONT, fontSize: '18px', color: '#4fd1ff' }).setOrigin(0.5);
    const updateLabel = () => label.setText(this.scale.isFullscreen ? 'Exit full screen' : 'Full screen');
    updateLabel();

    // Browsers only allow full screen right after a tap, so use "pointerup" (the end of the tap).
    bg.on('pointerup', () => {
      if (this.scale.isFullscreen) {
        this.scale.stopFullscreen();
      } else {
        this.scale.startFullscreen();
        // The game is landscape only: ask the phone to stay sideways.
        // Not every browser allows this, so ignore it if it fails.
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(() => {});
        }
      }
    });
    this.scale.on('enterfullscreen', updateLabel);
    this.scale.on('leavefullscreen', updateLabel);
    // Stop listening when we leave the title screen.
    this.events.once('shutdown', () => {
      this.scale.off('enterfullscreen', updateLabel);
      this.scale.off('leavefullscreen', updateLabel);
    });
  }

  // A clickable box with a label. Returns the label so it can be animated.
  button(x, y, value, onClick) {
    const bg = this.add.rectangle(x, y, 260, 58, PANEL)
      .setStrokeStyle(2, BLUE)
      .setInteractive({ useHandCursor: true });
    bg.on('pointerdown', onClick);
    return this.add.text(x, y, value, { fontFamily: FONT, fontSize: '24px', color: '#4fd1ff' }).setOrigin(0.5);
  }

  // Show the pictures of the Echoes in the current deck, in a row.
  showDeck(cx) {
    const deck = loadDeck(this);
    const deckSize = this.cache.json.get('battle').deckSize;
    this.add.text(cx, 520, `Your deck (${deck.length} / ${deckSize})`, { fontFamily: FONT, fontSize: '16px', color: '#8a94a6' })
      .setOrigin(0.5);

    const size = 64;
    const gap = 12;
    deck.forEach((id, i) => {
      const x = cx + (i - (deck.length - 1) / 2) * (size + gap);
      this.add.rectangle(x, 585, size, size, PANEL).setStrokeStyle(1, 0x3a4250);
      if (this.textures.exists(`echo-${id}`)) {
        this.add.image(x, 585, `echo-${id}`).setDisplaySize(size - 6, size - 6);
      }
    });
  }
}
