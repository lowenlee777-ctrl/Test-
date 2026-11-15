// BattleScene — the lane battle.
// The Ark (player) is on the left, the Spire (enemy) on the right.
// Enemies spawn from the Spire on a schedule from stages.json.
//
// TEMPORARY test controls (until BattleUIScene adds energy and unit cards):
//   keys 1, 2, 3 → spawn an Echo for free
//   drag the mouse / finger → scroll the lane

import Base from '../battle/Base.js';
import Unit from '../battle/Unit.js';

const GROUND_Y = 600;
const FIELD_CAP = 50;          // max units on the lane (both sides together)
const TEXT_STYLE = { fontFamily: 'Segoe UI, sans-serif', color: '#e6e6e6' };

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

    this.playerUnits = [];
    this.enemyUnits = [];
    this.over = false;
    this.speed = 1;

    const laneWidth = this.stage.laneWidth;

    // ----- Draw the lane -----
    this.add.rectangle(laneWidth / 2, GROUND_Y + 60, laneWidth, 120, 0x1c2128); // ground
    this.add.rectangle(laneWidth / 2, GROUND_Y, laneWidth, 2, 0x3a4250);        // ground line

    // ----- Bases -----
    this.ark = new Base(this, 'player', 150, GROUND_Y, this.stage.arkHp, 'Ark');
    this.spire = new Base(this, 'enemy', laneWidth - 150, GROUND_Y, this.stage.spireHp, 'Spire');

    // ----- Camera: limited to the lane, dragged to scroll -----
    const camera = this.cameras.main;
    camera.setBounds(0, 0, laneWidth, this.scale.height);
    this.input.on('pointermove', (pointer) => {
      if (pointer.isDown) {
        camera.scrollX -= pointer.x - pointer.prevPosition.x;
      }
    });

    // ----- Enemy spawns from the stage data -----
    this.stage.spawns.forEach((wave) => this.scheduleWave(wave));

    // ----- Text that stays on screen (scrollFactor 0 = ignores the camera) -----
    this.add.text(20, 16, `Stage ${this.stage.id} — ${this.stage.name}`, { ...TEXT_STYLE, fontSize: '22px' })
      .setScrollFactor(0);
    const help = this.echoes.map((echo, i) => `${i + 1}: ${echo.name}`).join('   ');
    this.add.text(20, 48, `TEST: ${help}   ·   drag to scroll`, { ...TEXT_STYLE, fontSize: '16px', color: '#8a94a6' })
      .setScrollFactor(0);

    // ----- TEMPORARY: number keys spawn Echoes -----
    this.input.keyboard.on('keydown', (event) => {
      const index = Number(event.key) - 1;
      if (index >= 0 && index < this.echoes.length) {
        this.spawnEcho(this.echoes[index].id);
      }
    });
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

    for (const foe of foes) {
      if (!foe.isAlive()) continue;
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

    for (const unit of [...this.playerUnits, ...this.enemyUnits]) {
      const { target, distance } = this.findTarget(unit);
      unit.update(dt, target, distance);
    }

    // Forget units that died this frame (their fade-out keeps playing on its own).
    this.playerUnits = this.playerUnits.filter((unit) => unit.isAlive());
    this.enemyUnits = this.enemyUnits.filter((unit) => unit.isAlive());

    this.ark.update(dt);
    this.spire.update(dt);

    if (!this.spire.isAlive()) this.endBattle(true);
    else if (!this.ark.isAlive()) this.endBattle(false);
  }

  // TEMPORARY simple result message. Proper win/lose screens come in a later step.
  endBattle(won) {
    this.over = true;
    this.time.removeAllEvents(); // stop enemy spawns

    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.6).setScrollFactor(0).setDepth(1000);
    this.add.text(width / 2, height / 2 - 30, won ? 'STAGE CLEAR' : 'ARK DESTROYED', {
      ...TEXT_STYLE,
      fontSize: '64px',
      color: won ? '#4fd1ff' : '#ff5a5a',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(1001);
    this.add.text(width / 2, height / 2 + 40, 'Tap to return to the title', { ...TEXT_STYLE, fontSize: '22px' })
      .setOrigin(0.5).setScrollFactor(0).setDepth(1001);

    this.input.once('pointerdown', () => this.scene.start('TitleScene'));
  }
}
