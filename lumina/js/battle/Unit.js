// Unit — one fighter on the lane: an Echo (player) or a Nullborn (enemy).
// Its stats come from echoes.json or enemies.json.
// Echoes and enemies are drawn with their picture (or a colored box if they have none), with a name and an HP bar.
//
// A unit is always in one of four states (a "state machine"):
//   WALK      → moves forward until an enemy is in range
//   ATTACK    → stands still and hits the target every atkSpeed seconds
//   KNOCKBACK → pushed back down the lane for a moment (can't attack)
//   DIE       → fades out and is removed
//
// Animations (same for both armies; each side faces its own way):
//   spawn      → pops up out of the ground
//   WALK       → bounces and rocks from foot to foot
//   ATTACK     → leans back, then lunges forward (melee) or kicks back while firing a shot (ranged)
//   hit        → white flash + a small spark where the blow lands
//   KNOCKBACK  → hops backwards, tilted back
//   DIE        → topples over, sinks and fades
// They only move the picture (body). The name and HP bar stay still so they are easy to read.

const WIDTH = 40;
const HEIGHT = 56;
const KNOCKBACK_DISTANCE = 60;  // pixels pushed back
const KNOCKBACK_TIME = 0.35;    // seconds the push lasts
const WIND_UP = 0.3;            // seconds before the first hit after stopping
const FLY_HEIGHT = 45;          // AERIAL units are drawn this many pixels above the ground
const ATTACK_ANIM_TIME = 0.25;  // seconds the lunge / recoil lasts
const RANGED = 130;             // units with range at least this far shoot instead of lunging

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
    this.animTime = Math.random() * 10; // random start so units don't all step in sync
    this.attackAnim = 0;                // > 0 while the attack lunge / recoil plays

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
    // Remember the picture's normal position and size; the animations move around these.
    this.baseY = this.body.y;
    this.baseScaleX = this.body.scaleX;
    this.baseScaleY = this.body.scaleY;
    // Turn and squash around the feet, not the middle (so a bounce looks like a step).
    this.body.setOrigin(0.5, 0.9);
    this.baseY += this.body.displayHeight * 0.4;
    this.body.y = this.baseY;
    this.spawnTimer = 0.3;              // spawn pop-in: grows from the ground for this long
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

    this.animTime += dt;
    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.attackAnim > 0) this.attackAnim -= dt;
    if (this.spawnTimer > 0) this.spawnTimer -= dt;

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
    this.attackAnim = ATTACK_ANIM_TIME;
    this.showHitEffect(target);
  }

  // Draw the attack on screen: a shot flying to the target (ranged) and a spark where it lands.
  // This is only for looks; the damage above already happened.
  showHitEffect(target) {
    const scene = this.scene;
    // Where the blow lands: the middle of the target's picture (bases use their box).
    const targetBody = target.body || target.box;
    const sparkX = target.x - this.dir * 12;
    const sparkY = targetBody.getCenter().y;
    const sparkColor = this.side === 'player' ? 0x7fe3ff : 0xff4f5e; // cyan Echoes, red Nullborn

    const makeSpark = () => {
      const spark = scene.add.circle(sparkX, sparkY, 6, sparkColor).setDepth(10000);
      scene.tweens.add({
        targets: spark,
        scale: 2.4,
        alpha: 0,
        duration: 180,
        onComplete: () => spark.destroy(),
      });
    };

    if (this.stats.range >= RANGED) {
      // Ranged: a small glowing shot flies from the unit to the target.
      const startY = this.body.getCenter().y;
      const shot = scene.add.circle(this.x + this.dir * 20, startY, 4, sparkColor).setDepth(10000);
      scene.tweens.add({
        targets: shot,
        x: sparkX,
        y: sparkY,
        duration: 150,
        onComplete: () => {
          shot.destroy();
          makeSpark();
        },
      });
    } else {
      makeSpark();
    }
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
    // Topple over backwards and sink a little...
    this.scene.tweens.add({
      targets: this.body,
      angle: -this.dir * 80,
      y: this.baseY + 8,
      duration: 400,
      ease: 'Quad.easeIn',
    });
    // ...while everything fades out, then remove the shapes from the game.
    this.scene.tweens.add({
      targets: this.parts,
      alpha: 0,
      duration: 400,
      onComplete: () => this.parts.forEach((part) => part.destroy()),
    });
  }

  // Copy the current values onto the shapes on screen.
  draw() {
    this.animate();
    this.label.x = this.x;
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

  // Work out where the picture should be this frame: offset, tilt and squash.
  animate() {
    if (!this.isAlive()) {
      // Dead: the death tween in die() moves the picture now.
      this.body.x = this.x;
      return;
    }
    const t = this.animTime;
    let offsetX = 0;
    let offsetY = 0;
    let angle = 0;     // degrees; positive leans forward for the player, so multiply by dir
    let squash = 0;    // > 0 = shorter and wider, < 0 = taller and thinner

    if (this.state === 'WALK') {
      // Faster walkers take faster steps.
      const stepSpeed = 6 + this.stats.moveSpeed * 0.08;
      const step = Math.sin(t * stepSpeed);
      offsetY = -Math.abs(step) * 4;       // a little hop on every step
      angle = step * 6;                    // rock from one foot to the other
      squash = (1 - Math.abs(step)) * 0.06; // squash when the foot lands
    } else if (this.state === 'ATTACK') {
      // Breathe while waiting between hits.
      squash = Math.sin(t * 4) * 0.03;
      if (this.attackAnim > 0) {
        // 0 → 1 → 0 over the attack: the hit is at the start, so it snaps out and eases back.
        const p = this.attackAnim / ATTACK_ANIM_TIME;
        const push = Math.sin(p * Math.PI * 0.5);
        if (this.stats.range >= RANGED) {
          offsetX = -this.dir * 6 * push;  // ranged: kick back from the shot
          angle = -this.dir * 6 * push;
        } else {
          offsetX = this.dir * 14 * push;  // melee: lunge into the target
          angle = this.dir * 12 * push;
          squash = -0.08 * push;
        }
      } else if (this.attackTimer < 0.15) {
        // Wind-up: lean back just before the next hit.
        offsetX = -this.dir * 4;
        angle = -this.dir * 6;
        squash = 0.05;
      }
    } else if (this.state === 'KNOCKBACK') {
      // Hop backwards in an arc, tilted back.
      const p = 1 - this.knockbackTimer / KNOCKBACK_TIME; // 0 → 1
      offsetY = -Math.sin(p * Math.PI) * 18;
      angle = -this.dir * 20 * Math.sin(p * Math.PI);
    }

    // AERIAL units float up and down.
    if (this.isFlying) offsetY += Math.sin(t * 3) * 4;

    // Spawn pop-in: grow up out of the ground.
    let grow = 1;
    if (this.spawnTimer > 0) {
      const p = 1 - this.spawnTimer / 0.3;   // 0 → 1
      grow = Phaser.Math.Easing.Back.Out(p);
    }

    this.body.x = this.x + offsetX;
    this.body.y = this.baseY + offsetY;
    this.body.angle = angle;
    this.body.scaleX = this.baseScaleX * (1 + squash) * grow;
    this.body.scaleY = this.baseScaleY * (1 - squash) * grow;
  }
}
