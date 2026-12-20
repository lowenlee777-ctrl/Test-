// BattleScene — the lane battle.
// The Ark (player) is on the left, the Spire (enemy) on the right.
// Enemies spawn from the Spire on a schedule from stages.json.
//
// This scene holds the battle state: units, bases, ENERGY and card cooldowns.
// BattleUIScene runs on top of it and shows the energy bar, unit cards and quiz.
//
// Controls: tap a unit card (or press its number key) to deploy · drag to scroll the lane

import Base from '../battle/Base.js';
import Unit from '../battle/Unit.js';
import { loadDeck } from '../deck.js';
import { BG_SIZE } from '../art/baseArt.js';
import { stopMenuMusic } from '../music.js';

const GROUND_Y = 600;
const FIELD_CAP = 50;          // max units on the lane (both sides together)
const MAX_ZOOM = 2;            // closest zoom (2 = everything twice as big)
const ZOOM_STEP = 1.15;        // each wheel click or +/− button zooms by 15%
// Keyboard key for each card, in deck order (a deck has at most 8 Echoes).
export const CARD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8'];

export default class BattleScene extends Phaser.Scene {
  constructor() {
    super('BattleScene');
  }

  create(data) {
    // ----- Read the data loaded in BootScene -----
    const stageId = data.stageId || '1-1';
    this.stage = this.cache.json.get('stages').stages.find((s) => s.id === stageId);
    this.echoes = this.cache.json.get('echoes').echoes;
    this.enemies = this.cache.json.get('enemies').enemies;
    this.traits = this.cache.json.get('enemies').traits;

    // Numbers for the result screen. BattleUIScene adds the quiz numbers.
    this.stats = {
      time: 0,               // battle seconds (slower while the quiz is open)
      enemiesDefeated: 0,
      echoesDeployed: 0,
      quizAnswered: 0,
      quizCorrect: 0,
      quizEnergy: 0,
    };
    this.enemiesSeen = new Set(); // enemy ids that spawned, for the loss tips

    this.playerUnits = [];
    this.enemyUnits = [];
    this.over = false;
    this.setSpeed(1);

    // ENERGY: the in-stage money. Starts small; refilled only by the quiz.
    const rules = this.cache.json.get('battle');
    this.energy = rules.startEnergy;
    this.maxEnergy = rules.maxEnergy;

    // The Echoes you can deploy this battle: the deck picked on the Deck screen (see deck.js).
    this.deck = loadDeck(this).map((id) => this.echoes.find((echo) => echo.id === id));

    // Seconds left before each Echo card can be used again (0 = ready).
    this.cooldowns = {};
    this.deck.forEach((echo) => { this.cooldowns[echo.id] = 0; });

    const laneWidth = this.stage.laneWidth;

    // ----- Draw the lane -----
    // The ground is extra tall so zooming out never shows empty space under it.
    // Plain ground and ground line: only seen if the background picture is missing (depth -2 = behind it).
    this.add.rectangle(laneWidth / 2, GROUND_Y + 300, laneWidth, 600, 0x1c2128).setDepth(-2); // ground
    this.add.rectangle(laneWidth / 2, GROUND_Y, laneWidth, 2, 0x3a4250).setDepth(-2);        // ground line

    // Background picture (js/art/baseArt.js): Echo side on the left, Nullborn side on the right.
    // It is scaled to the lane's width (same scale up and down, so nothing looks squashed),
    // and its ground line is lined up with GROUND_Y.
    // Depth -1 puts it behind everything else.
    if (this.textures.exists('bg-frozen-harbor')) {
      const scale = laneWidth / BG_SIZE.width;
      this.add.image(0, GROUND_Y - BG_SIZE.groundY * scale, 'bg-frozen-harbor')
        .setOrigin(0, 0)
        .setScale(scale)
        .setDepth(-1);
    }

    // ----- Bases -----
    this.ark = new Base(this, 'player', 150, GROUND_Y, this.stage.arkHp, 'Ark');
    this.spire = new Base(this, 'enemy', laneWidth - 150, GROUND_Y, this.stage.spireHp, 'Spire');

    // ----- Camera: drag to scroll, mouse wheel or two-finger pinch to zoom -----
    // (The stage title, cards and energy bar live in BattleUIScene, so zooming never changes their size.)
    this.zoom = 1;
    this.minZoom = this.scale.width / laneWidth;  // zoomed all the way out = the whole lane fits on screen
    this.updateCamera();

    // Phaser tracks one touch by default. Add one more so it can see two fingers at once.
    this.input.addPointer(1);
    this.pinchDistance = 0;  // distance between the two fingers last frame (0 = not pinching)

    this.input.on('pointermove', (pointer) => {
      const finger1 = this.input.pointer1;
      const finger2 = this.input.pointer2;

      // Two fingers down: pinch zoom. Fingers moving apart = zoom in, together = zoom out.
      if (finger1.isDown && finger2.isDown) {
        const distance = Phaser.Math.Distance.Between(finger1.x, finger1.y, finger2.x, finger2.y);
        if (this.pinchDistance > 0) {
          const middleX = (finger1.x + finger2.x) / 2;
          this.zoomBy(distance / this.pinchDistance, middleX);
        }
        this.pinchDistance = distance;
        return;  // no drag-scrolling while pinching
      }
      this.pinchDistance = 0;

      // One finger (or the mouse) down: drag to scroll.
      if (pointer.isDown) {
        // Divide by zoom so the lane moves exactly with the finger/mouse at any zoom level.
        this.cameras.main.scrollX -= (pointer.x - pointer.prevPosition.x) / this.zoom;
        this.updateCamera();
      }
    });
    this.input.on('wheel', (pointer, objects, deltaX, deltaY) => {
      // Wheel up = zoom in, wheel down = zoom out, centered on the mouse.
      this.zoomBy(deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP, pointer.x);
    });

    // ----- Enemy spawns from the stage data -----
    this.stage.spawns.forEach((wave) => this.scheduleWave(wave));

    // ----- Keyboard shortcut: each card's key (see CARD_KEYS) deploys it -----
    this.input.keyboard.on('keydown', (event) => {
      const index = CARD_KEYS.indexOf(event.key.toUpperCase());
      if (index >= 0 && index < this.deck.length) {
        this.deployEcho(this.deck[index].id);
      }
    });

    // ----- Battle music: loops until the battle ends -----
    stopMenuMusic(this);   // the menu song stops; the battle has its own
    this.music = this.sound.add('bgm-battle', { loop: true, volume: 0.5 });
    this.music.play();
    // When this scene stops or restarts (Retry, Title), throw the music away.
    this.events.once('shutdown', () => this.music.destroy());

    // ----- Start the HUD on top of this scene -----
    this.scene.launch('BattleUIScene');
  }

  // ---------------------------------------------------------------------------
  // Camera zoom
  // ---------------------------------------------------------------------------

  // Zoom in (factor > 1) or out (factor < 1). screenX = the point on screen that should stay still
  // (the mouse for the wheel, the middle of the screen for the buttons).
  zoomBy(factor, screenX = this.scale.width / 2) {
    const camera = this.cameras.main;
    const half = this.scale.width / 2;

    // Which lane x is under screenX right now?
    const laneX = camera.scrollX + half + (screenX - half) / this.zoom;

    this.zoom = Phaser.Math.Clamp(this.zoom * factor, this.minZoom, MAX_ZOOM);

    // Scroll so the same lane x is under screenX after zooming.
    camera.scrollX = laneX - half - (screenX - half) / this.zoom;
    this.updateCamera();
  }

  // Back to normal size (zoom 1).
  resetZoom() {
    this.zoomBy(1 / this.zoom);
  }

  // Apply the zoom and keep the camera inside the lane.
  updateCamera() {
    const camera = this.cameras.main;
    const halfW = this.scale.width / 2;
    const halfH = this.scale.height / 2;
    const laneWidth = this.stage.laneWidth;
    camera.setZoom(this.zoom);

    // Phaser zooms around the middle of the screen. To keep the ground line at the same
    // height on screen (just above the cards), move the camera up or down to match.
    // Screen y = (world y - scrollY - halfH) * zoom + halfH. We want GROUND_Y to stay at GROUND_Y.
    camera.scrollY = (GROUND_Y - halfH) - (GROUND_Y - halfH) / this.zoom;

    // Left and right: don't scroll past the ends of the lane.
    const minScroll = halfW / this.zoom - halfW;               // left edge of the view at lane x 0
    const maxScroll = laneWidth - halfW - halfW / this.zoom;   // right edge of the view at the lane end
    camera.scrollX = Phaser.Math.Clamp(camera.scrollX, minScroll, maxScroll);
  }

  // Can this Echo be deployed right now? Returns a reason, or 'ok'.
  canDeploy(id) {
    const stats = this.echoes.find((echo) => echo.id === id);
    if (this.over) return 'over';
    if (this.cooldowns[id] > 0) return 'cooldown';
    if (this.energy < stats.cost) return 'energy';
    if (this.fieldIsFull()) return 'full';
    return 'ok';
  }

  // Pay the energy cost, start the cooldown and spawn the Echo.
  deployEcho(id) {
    if (this.canDeploy(id) !== 'ok') return false;
    const stats = this.echoes.find((echo) => echo.id === id);
    this.energy -= stats.cost;
    this.cooldowns[id] = stats.cooldown;
    this.spawnEcho(id);
    this.stats.echoesDeployed += 1;
    return true;
  }

  addEnergy(amount) {
    this.energy = Math.min(this.maxEnergy, this.energy + amount);
  }

  // Spawn one enemy type on a timer: first after "firstAt" seconds, then every "every" seconds.
  scheduleWave(wave) {
    this.time.delayedCall(wave.firstAt * 1000, () => {
      this.spawnEnemy(wave.enemy);
      if (wave.count === 1) return;
      this.time.addEvent({
        delay: wave.every * 1000,
        repeat: wave.count === -1 ? -1 : wave.count - 2, // -1 = forever
        callback: () => this.spawnEnemy(wave.enemy),
      });
    });
  }

  fieldIsFull() {
    return this.playerUnits.length + this.enemyUnits.length >= FIELD_CAP;
  }

  spawnEcho(id) {
    if (this.over || this.fieldIsFull()) return;
    const stats = this.echoes.find((echo) => echo.id === id);
    const x = this.ark.x + this.ark.halfWidth;
    this.playerUnits.push(new Unit(this, stats, 'player', x, GROUND_Y));
  }

  spawnEnemy(id) {
    if (this.over || this.fieldIsFull()) return;
    const stats = this.enemies.find((enemy) => enemy.id === id);
    const x = this.spire.x - this.spire.halfWidth;
    this.enemyUnits.push(new Unit(this, stats, 'enemy', x, GROUND_Y));
    this.enemiesSeen.add(id);
  }

  // Battle speed: 1 = normal, 2 = double speed, 0.5 = half speed (used by the quiz later).
  // Changes our own movement math, timers (spawns) and tweens all at once.
  setSpeed(speed) {
    this.speed = speed;
    this.time.timeScale = speed;
    this.tweens.timeScale = speed;
  }

  // Find the closest living foe in front of a unit (or the enemy base if none).
  // Range is measured along the lane only (x axis), from the unit's center to the foe's front edge.
  findTarget(unit) {
    const foes = unit.side === 'player' ? this.enemyUnits : this.playerUnits;
    const base = unit.side === 'player' ? this.spire : this.ark;

    let target = base;
    let distance = (base.x - unit.x) * unit.dir - base.halfWidth;
    // Only Echoes with "hitsAir" (Rangers, Blasters, ...) can attack AERIAL enemies.
    // The others ignore flying foes and keep walking under them.
    const canHitAir = unit.side === 'enemy' || unit.stats.hitsAir;

    for (const foe of foes) {
      if (!foe.isAlive()) continue;
      if (foe.isFlying && !canHitAir) continue;
      const ahead = (foe.x - unit.x) * unit.dir;    // positive = in front of the unit
      if (ahead < -foe.halfWidth) continue;          // foe is behind: ignore it
      const gap = ahead - foe.halfWidth;
      if (gap < distance) {
        target = foe;
        distance = gap;
      }
    }
    return { target, distance: Math.max(0, distance) };
  }

  update(time, delta) {
    if (this.over) return;
    const dt = (delta / 1000) * this.speed;  // seconds this frame, scaled by battle speed
    this.stats.time += dt;

    // Count down card cooldowns (they slow down too when the battle is slowed).
    for (const id in this.cooldowns) {
      this.cooldowns[id] = Math.max(0, this.cooldowns[id] - dt);
    }

    for (const unit of [...this.playerUnits, ...this.enemyUnits]) {
      const { target, distance } = this.findTarget(unit);
      unit.update(dt, target, distance);
    }

    // Forget units that died this frame (their fade-out keeps playing on its own).
    this.playerUnits = this.playerUnits.filter((unit) => unit.isAlive());
    const enemiesBefore = this.enemyUnits.length;
    this.enemyUnits = this.enemyUnits.filter((unit) => unit.isAlive());
    this.stats.enemiesDefeated += enemiesBefore - this.enemyUnits.length;

    this.ark.update(dt);
    this.spire.update(dt);

    if (!this.spire.isAlive()) this.endBattle(true);
    else if (!this.ark.isAlive()) this.endBattle(false);
  }

  endBattle(won) {
    this.over = true;
    this.time.removeAllEvents();          // stop enemy spawns
    this.scene.stop('BattleUIScene');     // hide the HUD (and close the quiz if it was open)
    this.setSpeed(1);                     // let death fade-outs finish at normal speed
    this.energy = 0;                      // ENERGY never carries over between stages

    // Fade the music out over 1.5 seconds, then stop it.
    this.tweens.add({
      targets: this.music,
      volume: 0,
      duration: 1500,
      onComplete: () => this.music.stop(),
    });

    // Show the result screen on top of the (now frozen) battle.
    this.scene.launch('ResultScene', this.buildResult(won));
  }

  // Everything the result screen needs: stars, stats, and rewards (win) or tips (loss).
  buildResult(won) {
    const challenge = this.stage.challenge;
    const challengeMet = challenge.type === 'time' && this.stats.time <= challenge.seconds;

    // Star rating (GAME_DESIGN.md §4). No stars at all on a loss.
    const stars = [
      { label: 'Clear the stage', earned: won },
      { label: 'Ark above 50% HP', earned: won && this.ark.hp > this.ark.maxHp / 2 },
      { label: challenge.text, earned: won && challengeMet },
    ];

    return {
      stageId: this.stage.id,
      stageName: this.stage.name,
      won,
      stars,
      stats: { ...this.stats },
      rewards: won ? this.stage.rewards : this.stage.lossRewards,
      tips: won ? [] : this.buildTips(),
    };
  }

  // After a loss: point at enemy traits that no Echo in the deck counters.
  buildTips() {
    const tips = [];
    const traitsSeen = new Set(
      [...this.enemiesSeen].map((id) => this.enemies.find((enemy) => enemy.id === id).trait),
    );

    for (const trait of traitsSeen) {
      // AERIAL also counts as countered if the deck has any Echo that can hit the air.
      const countered = this.deck.some((echo) => echo.traitBonus && echo.traitBonus.trait === trait)
        || (trait === 'AERIAL' && this.deck.some((echo) => echo.hitsAir));
      if (!countered && this.traits[trait]) {
        tips.push(`${trait}: ${this.traits[trait].tip}`);
      }
    }

    const { quizAnswered, quizCorrect } = this.stats;
    if (quizAnswered >= 3 && quizCorrect / quizAnswered < 0.5) {
      tips.push('QUIZ: A wrong answer locks the button for 5 s. When the front line is in trouble, an Easy question is the safer pick.');
    }
    if (this.stats.echoesDeployed < 5) {
      tips.push('DEPLOY: Use energy as soon as you have it. Cheap Walls buy time for your Strikers and Rangers.');
    }
    return tips.slice(0, 3);
  }
}
