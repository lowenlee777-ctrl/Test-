// Unit — one fighter on the lane: an Echo (player) or a Nullborn (enemy).
// Its stats come from echoes.json or enemies.json.
// Echoes and enemies are drawn with their picture (or a colored box if they have none), with a name and an HP bar.
//
// A unit is always in one of four states (a "state machine"):
//   WALK      → moves forward until an enemy is in range
//   ATTACK    → stands still and hits the target every atkSpeed seconds
//   KNOCKBACK → pushed back down the lane for a moment (can't attack)
//   DIE       → fades out and is removed

const WIDTH = 40;
const HEIGHT = 56;
const KNOCKBACK_DISTANCE = 60;  // pixels pushed back
const KNOCKBACK_TIME = 0.35;    // seconds the push lasts
const WIND_UP = 0.3;            // seconds before the first hit after stopping
const FLY_HEIGHT = 45;          // AERIAL units are drawn this many pixels above the ground

export default class Unit {
  constructor(scene, stats, side, x, groundY) {
    this.scene = scene;
    this.stats = stats;
    this.side = side;                         // 'player' or 'enemy'
    this.dir = side === 'player' ? 1 : -1;    // player walks right (+1), enemies walk left (-1)
    this.trait = stats.trait || null;         // e.g. 'MECH' (enemies only for now)
    // AERIAL: flies above the lane. Only Echoes with "hitsAir" can attack it (see BattleScene.findTarget).
    this.isFlying = this.trait === 'AERIAL';
    // VOID: ignores its first knockback (see takeDamage).
    this.voidShield = this.trait === 'VOID';
    this.x = x;
    this.halfWidth = WIDTH / 2;
    this.maxHp = stats.hp;
    this.hp = stats.hp;

    this.state = 'WALK';
    this.attackTimer = WIND_UP;
    this.knockbackTimer = 0;
    this.flashTimer = 0;

    // HP values where a knockback happens.
    // Example: knockbacks = 3 → pushed back at 2/3 HP and 1/3 HP (the 3rd "knockback" is death).
    this.knockbackPoints = [];
    for (let k = stats.knockbacks - 1; k >= 1; k--) {
      this.knockbackPoints.push((this.maxHp * k) / stats.knockbacks);
    }

    // Small random height so units standing in the same spot don't hide each other.
    let y = groundY - HEIGHT / 2 + Phaser.Math.Between(-10, 10);
    if (this.isFlying) y -= FLY_HEIGHT;
    this.color = side === 'player' ? 0x4fd1ff : 0xff5a5a;
    // Units with a drawing show their picture: Echoes from js/art/echoArt.js ("echo-<id>"),
    // enemies from js/art/enemyArt.js ("enemy-<id>"). A unit without a drawing is a colored box.
    const textureKey = side === 'player' ? `echo-${stats.id}` : `enemy-${stats.id}`;
    this.hasArt = scene.textures.exists(textureKey);
    if (this.hasArt) {
      this.body = scene.add.image(x, y + 1, textureKey).setDisplaySize(64, 64);
    } else {
      this.body = scene.add.rectangle(x, y, WIDTH, HEIGHT, this.color);
    }
    this.label = scene.add.text(x, y - 46, stats.name, {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '12px',
      color: '#e6e6e6',
    }).setOrigin(0.5);
    this.hpBarBack = scene.add.rectangle(x, y - 36, WIDTH, 5, 0x333333);
    this.hpBar = scene.add.rectangle(x - WIDTH / 2, y - 36, WIDTH, 5, 0x6bff6b).setOrigin(0, 0.5);
    this.parts = [this.body, this.label, this.hpBarBack, this.hpBar];
    this.parts.forEach((part) => part.setDepth(y)); // lower units are drawn in front
  }

  isAlive() {
    return this.state !== 'DIE';
  }

  // Called every frame by BattleScene.
  // dt = seconds since last frame. target/distance = the closest enemy ahead and how far it is.
  update(dt, target, distance) {
    if (!this.isAlive()) return;

    if (this.flashTimer > 0) this.flashTimer -= dt;

    // MUTANT enemies heal a little every second.
    if (this.stats.regen) {
      this.hp = Math.min(this.maxHp, this.hp + this.stats.regen * dt);
    }

    if (this.state === 'KNOCKBACK') {
      // Slide backwards (opposite to the walking direction).
      this.x -= this.dir * (KNOCKBACK_DISTANCE / KNOCKBACK_TIME) * dt;
      this.knockbackTimer -= dt;
      if (this.knockbackTimer <= 0) this.state = 'WALK';
    } else if (target && distance <= this.stats.range) {
      // An enemy is in range: stop and attack.
      this.state = 'ATTACK';
      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        this.hit(target);
        this.attackTimer = this.stats.atkSpeed;
      }
    } else {
      // Nothing in range: keep walking.
      this.state = 'WALK';
      this.x += this.dir * this.stats.moveSpeed * dt;
      this.attackTimer = WIND_UP;
    }

    this.draw();
  }

  hit(target) {
    let damage = this.stats.atk;
    // Trait bonus, e.g. Volt Boxer does 1.5x damage to MECH enemies.
    const bonus = this.stats.traitBonus;
    if (bonus && target.trait === bonus.trait) {
      damage *= bonus.damage;
    }
    target.takeDamage(damage);
  }

  takeDamage(amount) {
    if (!this.isAlive()) return;
    this.hp -= amount;
    this.flashTimer = 0.08;

    if (this.hp <= 0) {
      this.die();
      return;
    }

    // Passed one (or more) knockback points? Get pushed back once.
    let knockedBack = false;
    while (this.knockbackPoints.length > 0 && this.hp <= this.knockbackPoints[0]) {
      this.knockbackPoints.shift();
      knockedBack = true;
    }
    // VOID: the first knockback does nothing. The shield is then gone, so later ones work.
    if (knockedBack && this.voidShield) {
      this.voidShield = false;
      knockedBack = false;
    }
    if (knockedBack) {
      this.state = 'KNOCKBACK';
      this.knockbackTimer = KNOCKBACK_TIME;
      this.scene.cameras.main.shake(60, 0.002);
    }
  }

  die() {
    this.state = 'DIE';
    this.hp = 0;
    this.draw();
    // Fade out, then remove the shapes from the game.
    this.scene.tweens.add({
      targets: this.parts,
      alpha: 0,
      duration: 400,
      onComplete: () => this.parts.forEach((part) => part.destroy()),
    });
  }

  // Copy the current values onto the shapes on screen.
  draw() {
    this.body.x = this.x;
    this.label.x = this.x;
    this.hpBarBack.x = this.x;
    this.hpBar.x = this.x - WIDTH / 2;
    this.hpBar.width = WIDTH * Math.max(0, this.hp / this.maxHp);
    // Flash white for a moment when hit.
    const flashing = this.flashTimer > 0;
    if (this.hasArt) {
      if (flashing) this.body.setTintFill(0xffffff);
      else this.body.clearTint();
    } else {
      this.body.setFillStyle(flashing ? 0xffffff : this.color);
    }
  }
}
