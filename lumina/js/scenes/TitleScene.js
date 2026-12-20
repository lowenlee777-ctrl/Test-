// TitleScene — the first screen the player sees.
// The player must sign in before they can play, so it shows one of these:
//   loading  → checking who is signed in and getting their save
//   sign in  → the Sign in with Google button (also makes a new account), nothing else
//   problem  → the account could not be reached: Try again
//   choice   → this browser and the account both have progress: which one to keep?
//   menu     → Start, Deck, Genesis Pod, the current deck and the account box
//
// Start follows the new-player tutorial (js/player.js → tutorial):
//   'battle' → the guided tutorial battle (Stage 0-1)
//   'summon' → the guided first Genesis Pod pull
//   'done'   → Stage 1-1

import { loadDeck } from '../deck.js';
import { loadPlayer, completePlayer } from '../player.js';
import { playMenuMusic } from '../music.js';
import { getUser, signInWithGoogle, signOut, takeSignInError } from '../auth.js';
import { readyUser, loadAccountSave, isSaved, finishAndClear } from '../cloudSave.js';

const FONT = 'Segoe UI, sans-serif';
const BLUE = 0x4fd1ff;
const PANEL = 0x1e2633;

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create() {
    const cx = this.scale.width / 2;
    this.accountText = null;   // only the menu has an account box
    this.signingOut = false;
    this.page = null;          // everything that belongs to the page showing now (see newPage)
    this.visit = (this.visit || 0) + 1;  // which visit to this screen this is (see stillHere)

    // Menu music (keeps playing if it was already on, e.g. coming back from the Deck screen).
    playMenuMusic(this);

    // Game title
    this.add.text(cx, 180, 'LAST SIGNAL', { fontFamily: FONT, fontSize: '72px', color: '#e6e6e6' }).setOrigin(0.5);

    this.createFullscreenButton();

    // Coming back from another screen, the save is already loaded: straight to the menu.
    if (readyUser()) this.showMenu();
    else this.connect(takeSignInError() ? 'Sign-in did not finish. Please try again.' : '');
  }

  // ---------------------------------------------------------------------------
  // Before the menu: sign in and load the save
  // ---------------------------------------------------------------------------

  // Remove the page that is showing, and start an empty one.
  newPage() {
    if (this.page) this.page.forEach((part) => part.destroy());
    this.page = [];
  }

  pageText(y, value, size, color) {
    const text = this.add.text(this.scale.width / 2, y, value, {
      fontFamily: FONT, fontSize: `${size}px`, color, align: 'center', wordWrap: { width: 900 },
    }).setOrigin(0.5);
    this.page.push(text);
    return text;
  }

  pageButton(x, y, width, height, value, onClick) {
    const bg = this.add.rectangle(x, y, width, height, PANEL)
      .setStrokeStyle(2, BLUE)
      .setInteractive({ useHandCursor: true });
    bg.on('pointerup', onClick);
    const label = this.add.text(x, y, value, { fontFamily: FONT, fontSize: '22px', color: '#4fd1ff', align: 'center' })
      .setOrigin(0.5);
    this.page.push(bg, label);
  }

  showLoading(value) {
    this.newPage();
    this.pageText(380, value, 22, '#8a94a6');
  }

  // After waiting for the internet: is the player still on this same visit to the title screen?
  stillHere(visit) {
    return this.visit === visit && this.sys.isActive();
  }

  // Who is signed in? Load their save and open the menu, or ask them to sign in.
  async connect(message = '') {
    const visit = this.visit;
    this.showLoading('Connecting...');
    try {
      const user = await getUser();
      if (!this.stillHere(visit)) return;
      if (!user) {
        this.showSignIn(message);
        return;
      }
      this.showLoading('Loading your progress...');
      const choice = await loadAccountSave(this, user);
      if (!this.stillHere(visit)) return;
      if (choice) this.showChoice(choice);
      else this.showMenu();
    } catch (error) {
      console.warn('Could not load the account:', error);
      if (this.stillHere(visit)) this.showProblem();
    }
  }

  showSignIn(message) {
    this.newPage();
    this.pageText(290, 'Sign in to start playing', 26, '#e6e6e6');
    this.pageButton(640, 375, 340, 66, 'Sign in with Google', () => this.openGoogle());
    this.pageText(440, 'New here? The same button creates your account.', 18, '#8a94a6');
    this.pageText(470, 'Your progress is saved to your account.', 18, '#8a94a6');
    if (message) this.pageText(530, message, 18, '#ffb3b3');
  }

  async openGoogle() {
    const visit = this.visit;
    this.showLoading('Opening Google...');
    try {
      await signInWithGoogle();   // the browser now leaves for Google's page
    } catch (error) {
      console.warn('Could not open Google sign-in:', error);
      if (this.stillHere(visit)) this.showSignIn('That did not work. Please try again.');
    }
  }

  showProblem() {
    this.newPage();
    this.pageText(310, 'Your account could not be reached.\nCheck your internet connection.', 22, '#ffb3b3');
    this.pageButton(640, 410, 260, 60, 'Try again', () => this.connect());
  }

  // This browser and the account both have progress. Show both, and let the player pick.
  showChoice(choice) {
    this.newPage();
    this.pageText(270, 'Two different saves were found. Which one do you want to keep?', 24, '#e6e6e6');
    const card = (x, title, save, onPick) => {
      const player = completePlayer(this, save.player);
      const value = `${title}\n\n${player.owned.length} Echoes\n${player.shards} Signal Shards`;
      this.pageButton(x, 400, 340, 180, value, () => {
        onPick();
        this.showMenu();
      });
    };
    card(450, 'This browser', choice.local, choice.keepLocal);
    card(830, 'Your account', choice.account, choice.keepAccount);
    this.pageText(530, 'The other one will be replaced. This can\'t be undone.', 18, '#ffb3b3');
  }

  // ---------------------------------------------------------------------------
  // The menu (only after signing in)
  // ---------------------------------------------------------------------------

  showMenu() {
    this.newPage();
    const cx = this.scale.width / 2;
    const player = loadPlayer(this);
    const tutorialStage = this.cache.json.get('tutorial').stageId;

    // Start: the tutorial first, then Stage 1-1. Later it will go to the WorldMapScene.
    let startLabel = 'Start';
    let startAction = () => this.scene.start('BattleScene', { stageId: '1-1' });
    if (player.tutorial === 'battle') {
      startLabel = 'Start tutorial';
      startAction = () => this.scene.start('BattleScene', { stageId: tutorialStage });
    } else if (player.tutorial === 'summon') {
      startLabel = 'Continue tutorial';
      startAction = () => this.scene.start('SummonScene');
    }
    const start = this.button(cx, 310, startLabel, startAction);
    this.button(cx, 385, 'Deck', () => this.scene.start('DeckScene'));

    // The Genesis Pod opens after the tutorial battle.
    const podOpen = player.tutorial !== 'battle';
    const pod = this.button(cx, 460, podOpen ? 'Genesis Pod' : 'Genesis Pod (after tutorial)', () => {
      if (podOpen) this.scene.start('SummonScene');
    });
    if (!podOpen) pod.setAlpha(0.4).setFontSize(18);

    // Signal Shards (top left).
    this.add.rectangle(36, 50, 16, 16, 0x7fe3ff).setAngle(45);
    this.add.text(56, 50, `${player.shards} Signal Shards`, { fontFamily: FONT, fontSize: '20px', color: '#7fe3ff' })
      .setOrigin(0, 0.5);

    // Tween = a smooth animation. This makes the Start label fade in and out forever.
    this.tweens.add({ targets: start, alpha: 0.4, duration: 800, yoyo: true, repeat: -1 });

    this.showDeck(cx);
    this.createAccountBox();
  }

  // ---------------------------------------------------------------------------
  // Account box (top left, under the Signal Shards): [Sign out], the player's name,
  // and whether their progress has reached the account yet.
  // ---------------------------------------------------------------------------

  createAccountBox() {
    const bg = this.add.rectangle(146, 104, 240, 52, PANEL)
      .setStrokeStyle(2, BLUE)
      .setInteractive({ useHandCursor: true });
    this.add.text(146, 104, 'Sign out', { fontFamily: FONT, fontSize: '18px', color: '#4fd1ff' }).setOrigin(0.5);
    bg.on('pointerup', () => this.leaveAccount());

    const { name } = readyUser();
    const shortName = name.length > 24 ? `${name.slice(0, 23)}…` : name;
    this.add.text(28, 150, `Signed in as ${shortName}`, { fontFamily: FONT, fontSize: '16px', color: '#7dff9a' })
      .setOrigin(0, 0.5);
    this.accountText = this.add.text(28, 174, '', { fontFamily: FONT, fontSize: '14px', color: '#8a94a6' })
      .setOrigin(0, 0.5);
    this.accountBusy = '';   // what the box is doing right now, e.g. 'Signing out...'
  }

  update() {
    if (!this.accountText) return;
    this.accountText.setText(this.accountBusy || (isSaved() ? 'Progress saved' : 'Saving progress...'));
  }

  async leaveAccount() {
    if (this.signingOut) return;  // ignore double taps
    const visit = this.visit;
    this.accountBusy = 'Signing out...';
    this.signingOut = true;
    let message = '';
    try {
      // Upload the last changes first, so signing out never loses progress.
      if (await finishAndClear()) await signOut();
      else message = 'Not signed out: progress is not saved yet';
    } catch (error) {
      console.warn('Could not sign out:', error);
    }
    if (!this.stillHere(visit)) return;
    if (message && readyUser()) {
      this.accountBusy = message;
      this.signingOut = false;
      this.time.delayedCall(4000, () => { this.accountBusy = ''; });
    } else {
      this.scene.restart();
    }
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
    bg.on('pointerdown', () => {
      if (!this.signingOut) onClick();   // the save is being put away: don't start anything new
    });
    return this.add.text(x, y, value, { fontFamily: FONT, fontSize: '24px', color: '#4fd1ff' }).setOrigin(0.5);
  }

  // Show the pictures of the Echoes in the current deck, in a row.
  showDeck(cx) {
    const deck = loadDeck(this);
    const deckSize = this.cache.json.get('battle').deckSize;
    this.add.text(cx, 535, `Your deck (${deck.length} / ${deckSize})`, { fontFamily: FONT, fontSize: '16px', color: '#8a94a6' })
      .setOrigin(0.5);

    const size = 64;
    const gap = 12;
    deck.forEach((id, i) => {
      const x = cx + (i - (deck.length - 1) / 2) * (size + gap);
      this.add.rectangle(x, 600, size, size, PANEL).setStrokeStyle(1, 0x3a4250);
      if (this.textures.exists(`echo-${id}`)) {
        this.add.image(x, 600, `echo-${id}`).setDisplaySize(size - 6, size - 6);
      }
    });
  }
}
