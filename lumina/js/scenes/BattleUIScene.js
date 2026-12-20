// BattleUIScene — the battle HUD. Runs on top of BattleScene (started with scene.launch).
// Shows: the ENERGY bar, one card per Echo in the deck, and the Quiz button + quiz window.

import { CARD_KEYS } from './BattleScene.js';
//
// The battle state (energy, cooldowns, units) lives in BattleScene.
// This scene reads it every frame to draw the HUD, and calls BattleScene to change it.
//
// Quiz flow (GAME_DESIGN.md §5):
//   closed → pick (choose Easy / Normal / Hard) → question (10 s timer) → feedback → closed
//   While the quiz is open the battle runs at half speed.
//   Correct: +energy (with streak bonus). Wrong or time out: no energy, Quiz button locked 5 s.
//
// Tutorial stage (stage type 'tutorial' in stages.json): a tip box and an arrow walk the player
// through deploying, the quiz and the goal. Each tip waits until the player has done that thing.

const FONT = 'Segoe UI, sans-serif';
const BLUE = 0x4fd1ff;
const PANEL = 0x1e2633;
const GREEN = 0x2f9e5a;
const RED = 0xb83a3a;
const DIFFICULTIES = ['easy', 'normal', 'hard'];
// Card frame color for each rarity (GAME_DESIGN.md §6). Ancient cycles through rainbow colors instead.
const RARITY_COLORS = { common: 0x9aa4b1, rare: 0x4f8fff, epic: 0xa774ff, legendary: 0xf2b84b };

export default class BattleUIScene extends Phaser.Scene {
  constructor() {
    super('BattleUIScene');
  }

  create() {
    this.battle = this.scene.get('BattleScene');
    this.rules = this.cache.json.get('battle').quiz;

    // Only this chapter's questions, and none repeat within the stage.
    const chapter = this.battle.stage.chapter;
    this.questions = this.cache.json.get('quiz').questions.filter((q) => q.chapter === chapter);
    this.usedIds = new Set();

    this.quizState = 'closed';  // 'closed' | 'pick' | 'question' | 'feedback'
    this.streak = 0;            // correct answers in a row
    this.lockTimer = 0;         // seconds the Quiz button stays locked
    this.timeLeft = 0;          // seconds left to answer the current question

    // Stage title (top left). It lives in the HUD so the lane zoom never changes its size.
    this.add.text(20, 16, `Stage ${this.battle.stage.id} — ${this.battle.stage.name}`, {
      fontFamily: FONT, fontSize: '22px', color: '#e6e6e6',
    });

    this.createZoomButtons();
    this.createPauseButton();
    this.createEnergyBar();
    this.createCards();
    this.createQuizButton();
    this.createPickWindow();
    this.createQuestionWindow();
    if (this.battle.stage.type === 'tutorial') this.createTutorialGuide();
  }

  // ---------------------------------------------------------------------------
  // Small helpers
  // ---------------------------------------------------------------------------

  text(x, y, value, size, color = '#e6e6e6', wrapWidth = 0) {
    const style = { fontFamily: FONT, fontSize: `${size}px`, color, align: 'center' };
    if (wrapWidth) style.wordWrap = { width: wrapWidth };
    return this.add.text(x, y, value, style).setOrigin(0.5);
  }

  // A clickable box with a label. Returns { bg, label }.
  button(x, y, width, height, value, size, onClick) {
    const bg = this.add.rectangle(x, y, width, height, PANEL)
      .setStrokeStyle(2, BLUE)
      .setInteractive({ useHandCursor: true });
    const label = this.text(x, y, value, size, '#e6e6e6', width - 24);
    bg.on('pointerdown', onClick);
    return { bg, label };
  }

  // ---------------------------------------------------------------------------
  // Zoom buttons (top left, under the stage title): [−] [100%] [+]
  // The mouse wheel also zooms (see BattleScene.zoomBy). Tap the % to go back to 100%.
  // ---------------------------------------------------------------------------

  createZoomButtons() {
    // Big enough to tap with a finger on a phone (the whole game is shrunk to fit a small screen).
    const y = 84;
    this.button(52, y, 64, 52, '−', 30, () => this.battle.zoomBy(1 / 1.15));
    this.zoomLabel = this.button(136, y, 88, 52, '100%', 18, () => this.battle.resetZoom()).label;
    this.button(220, y, 64, 52, '+', 30, () => this.battle.zoomBy(1.15));
  }

  drawZoomLabel() {
    this.zoomLabel.setText(`${Math.round(this.battle.zoom * 100)}%`);
  }

  // ---------------------------------------------------------------------------
  // Pause button (top right, under the ENERGY bar). Esc and P do the same.
  // ---------------------------------------------------------------------------

  createPauseButton() {
    this.button(1195, 86, 90, 52, 'Pause', 18, () => this.openPause());
    this.input.keyboard.on('keydown-ESC', () => this.openPause());
    this.input.keyboard.on('keydown-P', () => this.openPause());
  }

  // PauseScene freezes the battle and this HUD, and shows Resume / Restart / Quit.
  openPause() {
    if (this.battle.over) return;
    this.scene.launch('PauseScene');
  }

  // ---------------------------------------------------------------------------
  // ENERGY bar (top right)
  // ---------------------------------------------------------------------------

  createEnergyBar() {
    this.energyBarX = 880;
    this.energyBarWidth = 360;
    this.add.rectangle(this.energyBarX, 40, this.energyBarWidth, 22, 0x222a36).setOrigin(0, 0.5);
    this.energyFill = this.add.rectangle(this.energyBarX, 40, 0, 22, 0xffd84f).setOrigin(0, 0.5);
    this.energyText = this.add.text(this.energyBarX, 14, '', { fontFamily: FONT, fontSize: '16px', color: '#ffd84f' });
  }

  drawEnergyBar() {
    const { energy, maxEnergy } = this.battle;
    this.energyFill.width = this.energyBarWidth * (energy / maxEnergy);
    this.energyText.setText(`ENERGY  ${energy} / ${maxEnergy}`);
  }

  // ---------------------------------------------------------------------------
  // Unit cards (bottom left)
  // ---------------------------------------------------------------------------

  // One row of cards, one per Echo in the deck. Each card: the Echo's picture on the left,
  // its name and energy cost on the right, and a frame colored by rarity.
  createCards() {
    const gap = 12;
    const height = 92;
    const y = 664;
    // Cards share the space left of the Quiz button (x 30 to 1030), but are never wider than 150.
    const count = this.battle.deck.length;
    const width = Math.min(150, (1000 - gap * (count - 1)) / count);

    this.cards = this.battle.deck.map((echo, i) => {
      const x = 30 + i * (width + gap) + width / 2;

      const bg = this.add.rectangle(x, y, width, height, PANEL)
        .setStrokeStyle(2, RARITY_COLORS[echo.rarity] || BLUE)
        .setInteractive({ useHandCursor: true });
      bg.on('pointerdown', () => this.battle.deployEcho(echo.id));

      const parts = [bg];
      // Picture (made in BootScene from js/art/echoArt.js). Skipped if an Echo has no drawing.
      const textureKey = `echo-${echo.id}`;
      if (this.textures.exists(textureKey)) {
        parts.push(this.add.image(x - width / 2 + 36, y, textureKey).setDisplaySize(64, 64));
      }
      const textX = x + 30;
      parts.push(this.text(textX, y - 14, echo.name, 14, '#e6e6e6', width - 70));
      parts.push(this.text(textX, y + 20, `${echo.cost}`, 16, '#ffd84f'));
      // Keyboard key in the top-left corner.
      parts.push(this.text(x - width / 2 + 10, y - height / 2 + 10, CARD_KEYS[i] || '', 12, '#8a94a6'));

      // Dark cover that shrinks as the cooldown runs out.
      const cover = this.add.rectangle(x - width / 2, y - height / 2, width, height, 0x000000, 0.6).setOrigin(0, 0);
      const cooldownText = this.text(x, y, '', 24);

      return { echo, height, bg, parts, cover, cooldownText };
    });
  }

  drawCards() {
    for (const card of this.cards) {
      const cooldown = this.battle.cooldowns[card.echo.id];
      const canAfford = this.battle.energy >= card.echo.cost;

      // Faded when you can't afford it.
      card.parts.forEach((part) => part.setAlpha(canAfford ? 1 : 0.45));

      // Cooldown cover: full height right after deploying, shrinking to 0.
      card.cover.height = card.height * (cooldown / card.echo.cooldown);
      card.cover.setVisible(cooldown > 0);
      card.cooldownText.setText(cooldown > 0 ? cooldown.toFixed(1) : '');

      // Ancient frame: the color slowly moves around the color wheel (hue 0 → 1).
      if (card.echo.rarity === 'ancient') {
        const hue = (this.time.now / 3000) % 1;
        card.bg.setStrokeStyle(2, Phaser.Display.Color.HSVToRGB(hue, 0.6, 1).color);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Quiz button (bottom right)
  // ---------------------------------------------------------------------------

  createQuizButton() {
    this.quizButton = this.button(1150, 664, 200, 92, '', 22, () => this.openQuiz());
    this.streakText = this.add.text(1250, 604, '', { fontFamily: FONT, fontSize: '15px', color: '#7dff9a' })
      .setOrigin(1, 0.5);
  }

  drawQuizButton() {
    const { bg, label } = this.quizButton;
    if (this.lockTimer > 0) {
      label.setText(`LOCKED\n${Math.ceil(this.lockTimer)}s`);
      bg.setStrokeStyle(2, RED);
    } else if (this.quizState !== 'closed') {
      label.setText('QUIZ\n(open)');
      bg.setStrokeStyle(2, BLUE);
    } else {
      label.setText('QUIZ\n+ ENERGY');
      bg.setStrokeStyle(2, BLUE);
    }

    const bonusOn = this.streak >= this.rules.streakNeeded;
    const bonusText = bonusOn ? `  +${Math.round(this.rules.streakBonus * 100)}%` : '';
    this.streakText.setText(this.streak > 0 ? `Streak ${this.streak}${bonusText}` : '');
  }

  // ---------------------------------------------------------------------------
  // Quiz window, part 1: pick a difficulty
  // ---------------------------------------------------------------------------

  createPickWindow() {
    const parts = [];
    parts.push(this.add.rectangle(640, 330, 900, 400, 0x0e131b, 0.95).setStrokeStyle(2, BLUE));
    parts.push(this.text(640, 180, 'Choose a question', 30));
    parts.push(this.text(640, 220, 'The battle keeps running at half speed while you answer.', 16, '#8a94a6'));

    this.difficultyButtons = DIFFICULTIES.map((difficulty, i) => {
      const x = 360 + i * 280;
      const btn = this.button(x, 330, 240, 120, '', 22, () => this.askQuestion(difficulty));
      parts.push(btn.bg, btn.label);
      return { difficulty, ...btn };
    });

    const cancel = this.button(640, 470, 200, 50, 'Cancel', 18, () => this.closeQuiz());
    parts.push(cancel.bg, cancel.label);

    this.pickWindow = this.add.container(0, 0, parts).setVisible(false);
  }

  questionsLeft(difficulty) {
    return this.questions.filter((q) => q.difficulty === difficulty && !this.usedIds.has(q.id));
  }

  openQuiz() {
    if (this.quizState !== 'closed' || this.lockTimer > 0) return;
    this.quizState = 'pick';
    this.battle.setSpeed(this.rules.battleSpeedWhileOpen);

    // Show each difficulty's reward and how many questions are left.
    for (const btn of this.difficultyButtons) {
      const left = this.questionsLeft(btn.difficulty).length;
      const name = btn.difficulty.toUpperCase();
      btn.label.setText(`${name}\n+${this.rules.rewards[btn.difficulty]} energy\n(${left} left)`);
      btn.bg.setAlpha(left > 0 ? 1 : 0.35);
      btn.label.setAlpha(left > 0 ? 1 : 0.35);
    }
    this.pickWindow.setVisible(true);
  }

  closeQuiz() {
    this.quizState = 'closed';
    this.pickWindow.setVisible(false);
    this.questionWindow.setVisible(false);
    this.battle.setSpeed(1);
  }

  // ---------------------------------------------------------------------------
  // Quiz window, part 2: the question
  // ---------------------------------------------------------------------------

  createQuestionWindow() {
    const parts = [];
    parts.push(this.add.rectangle(640, 340, 1000, 520, 0x0e131b, 0.95).setStrokeStyle(2, BLUE));

    this.questionText = this.text(640, 150, '', 24, '#e6e6e6', 920);
    parts.push(this.questionText);

    // Timer bar: shrinks from full to empty over timeLimit seconds.
    this.timerBarWidth = 920;
    parts.push(this.add.rectangle(180, 215, this.timerBarWidth, 8, 0x222a36).setOrigin(0, 0.5));
    this.timerBar = this.add.rectangle(180, 215, this.timerBarWidth, 8, BLUE).setOrigin(0, 0.5);
    parts.push(this.timerBar);

    // Four answer buttons in a 2 x 2 grid.
    this.choiceButtons = [0, 1, 2, 3].map((i) => {
      const x = i % 2 === 0 ? 410 : 870;
      const y = i < 2 ? 300 : 410;
      const btn = this.button(x, y, 440, 96, '', 18, () => this.answer(i));
      parts.push(btn.bg, btn.label);
      return btn;
    });

    this.feedbackText = this.text(640, 530, '', 18, '#e6e6e6', 920);
    parts.push(this.feedbackText);

    this.questionWindow = this.add.container(0, 0, parts).setVisible(false);
  }

  askQuestion(difficulty) {
    if (this.quizState !== 'pick') return;
    const pool = this.questionsLeft(difficulty);
    if (pool.length === 0) return;

    this.question = Phaser.Utils.Array.GetRandom(pool);
    this.usedIds.add(this.question.id);
    this.timeLeft = this.rules.timeLimit;
    this.quizState = 'question';

    this.questionText.setText(this.question.question);
    this.choiceButtons.forEach((btn, i) => {
      btn.label.setText(this.question.choices[i]);
      btn.bg.setFillStyle(PANEL);
    });
    this.feedbackText.setText('');

    this.pickWindow.setVisible(false);
    this.questionWindow.setVisible(true);
  }

  // choice = index 0-3, or -1 when time ran out.
  answer(choice) {
    if (this.quizState !== 'question') return;
    this.quizState = 'feedback';

    const q = this.question;
    this.choiceButtons[q.answer].bg.setFillStyle(GREEN);
    this.battle.stats.quizAnswered += 1;

    if (choice === q.answer) {
      // Correct: add energy, with the streak bonus once the streak is long enough.
      this.streak += 1;
      let reward = this.rules.rewards[q.difficulty];
      const bonusOn = this.streak >= this.rules.streakNeeded;
      if (bonusOn) reward = Math.round(reward * (1 + this.rules.streakBonus));
      this.battle.addEnergy(reward);
      this.battle.stats.quizCorrect += 1;
      this.battle.stats.quizEnergy += reward;

      this.feedbackText.setColor('#7dff9a');
      this.feedbackText.setText(`Correct!  +${reward} energy${bonusOn ? '  (streak bonus)' : ''}`);
      this.time.delayedCall(this.rules.correctShowTime * 1000, () => this.closeQuiz());
    } else {
      // Wrong or time out: no energy, streak resets, Quiz button locks.
      this.streak = 0;
      this.lockTimer = this.rules.lockout;
      if (choice >= 0) this.choiceButtons[choice].bg.setFillStyle(RED);

      const reason = choice === -1 ? "Time's up!" : 'Not quite.';
      this.feedbackText.setColor('#ffb3b3');
      this.feedbackText.setText(`${reason}  ${q.explanation}`);
      this.time.delayedCall(this.rules.explanationShowTime * 1000, () => this.closeQuiz());
    }
  }

  // ---------------------------------------------------------------------------
  // Tutorial guide (only in the tutorial stage)
  // ---------------------------------------------------------------------------

  createTutorialGuide() {
    const card = (i) => this.cards[i] ? { x: this.cards[i].bg.x, y: 600 } : null;
    const stats = this.battle.stats;
    // Each tip: the text, where the arrow points (null = no arrow; up = arrow under the target,
    // pointing up), where the box sits (top, or low while the quiz window is open),
    // and when it is done. "t" = seconds this tip has been showing.
    this.tutorialSteps = [
      { text: 'Welcome, P. Your Ark (left) sends out Echoes. Knock down the enemy Spire (right) to win.',
        done: (t) => t > 5 },
      { text: 'This is ENERGY. Sending out an Echo costs energy.',
        target: { x: 1060, y: 80, up: true }, done: (t) => t > 4 },
      { text: 'Tap the Pebble card to send it out. Walls are cheap and tough.',
        target: card(0), done: () => stats.echoesDeployed >= 1 },
      { text: 'Energy only refills with science! Tap QUIZ.',
        target: { x: 1150, y: 600 }, done: () => this.quizState !== 'closed' },
      { text: 'Pick a question. Harder questions give more energy.',
        low: true, done: () => this.quizState === 'question' || stats.quizAnswered >= 1 },
      { text: 'Answer before the timer runs out. A right answer gives energy.',
        low: true, done: () => stats.quizAnswered >= 1 && this.quizState === 'closed' },
      { text: 'Now send Kit Ampere. Strikers hit hard but break easily.',
        target: card(1), done: () => stats.echoesDeployed >= 2 },
      { text: 'Keep answering and sending Echoes. Knock down the Spire!',
        done: (t) => t > 6 },
    ];
    this.tutorialIndex = -1;
    this.tutorialTime = 0;

    const box = this.add.rectangle(0, 0, 820, 64, 0x0e131b, 0.92).setStrokeStyle(2, 0xffd84f);
    this.tutorialText = this.text(0, 0, '', 18, '#ffe8a0', 790);
    this.tutorialBox = this.add.container(640, 170, [box, this.tutorialText]).setDepth(20);
    // The arrow: a yellow triangle that bobs up and down.
    this.tutorialArrow = this.add.triangle(0, 0, 0, 0, 36, 0, 18, 28, 0xffd84f).setDepth(20);
    this.nextTutorialStep();
  }

  nextTutorialStep() {
    this.tutorialIndex += 1;
    this.tutorialTime = 0;
    const step = this.tutorialSteps[this.tutorialIndex];
    if (!step) {
      this.tutorialBox.setVisible(false);
      this.tutorialArrow.setVisible(false);
      return;
    }
    this.tutorialText.setText(step.text);
    this.tutorialBox.setY(step.low ? 575 : 170);
    this.tutorialArrow.setVisible(!!step.target);
  }

  updateTutorial(dt) {
    const step = this.tutorialSteps && this.tutorialSteps[this.tutorialIndex];
    if (!step) return;
    this.tutorialTime += dt;
    if (step.target) {
      const bob = Math.sin(this.time.now / 150) * 6;
      const { x, y, up } = step.target;
      // The arrow's center sits just above the target pointing down, or just below it pointing up.
      this.tutorialArrow.setPosition(x, (up ? y + 14 : y - 14) + bob).setAngle(up ? 180 : 0);
    }
    if (step.done(this.tutorialTime)) this.nextTutorialStep();
  }

  // ---------------------------------------------------------------------------
  // Every frame
  // ---------------------------------------------------------------------------

  update(time, delta) {
    const dt = delta / 1000;  // real seconds: the quiz timer is NOT slowed with the battle

    if (this.lockTimer > 0) this.lockTimer = Math.max(0, this.lockTimer - dt);

    if (this.quizState === 'question') {
      this.timeLeft -= dt;
      this.timerBar.width = this.timerBarWidth * Math.max(0, this.timeLeft / this.rules.timeLimit);
      if (this.timeLeft <= 0) this.answer(-1);
    }

    this.updateTutorial(dt);
    this.drawZoomLabel();
    this.drawEnergyBar();
    this.drawCards();
    this.drawQuizButton();
  }
}
