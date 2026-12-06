// Base — the Ark (player, left side) or the Spire (enemy, right side).
// A base does not move or attack. It only has HP: when HP reaches 0, that side loses.
// It is drawn with its picture from js/art/baseArt.js ("base-ark" / "base-spire")
// and its HP above it. Without a picture it falls back to a tall box.

// Size on screen (pixels) of each base picture, and where its ground line is (0 = top, 1 = bottom).
const PICTURES = {
  player: { key: 'base-ark', width: 220, height: 242, groundAt: 212 / 220 },
  enemy: { key: 'base-spire', width: 220, height: 374, groundAt: 332 / 340 },
};

export default class Base {
  constructor(scene, side, x, groundY, hp, name) {
    this.scene = scene;
    this.side = side;          // 'player' or 'enemy'
    this.name = name;
    this.x = x;
    this.halfWidth = 50;       // half of the box width, used for range checks
    this.trait = null;         // bases have no trait
    this.maxHp = hp;
    this.hp = hp;
    this.flashTimer = 0;       // > 0 while the base flashes white after a hit

    this.color = side === 'player' ? 0x2a6f8f : 0x8f2a2a;
    const picture = PICTURES[side];
    this.hasArt = scene.textures.exists(picture.key);
    let top;  // y of the top of the base, so the HP text can sit just above it
    if (this.hasArt) {
      // "box" is the picture. Its origin is on its ground line, so it stands on the lane.
      this.box = scene.add.image(x, groundY, picture.key)
        .setDisplaySize(picture.width, picture.height)
        .setOrigin(0.5, picture.groundAt);
      top = groundY - picture.height * picture.groundAt;
    } else {
      this.box = scene.add.rectangle(x, groundY - 100, this.halfWidth * 2, 200, this.color);
      top = groundY - 200;
    }
    this.hpText = scene.add.text(x, top - 20, '', {
      fontFamily: 'Segoe UI, sans-serif',
      fontSize: '18px',
      color: '#e6e6e6',
    }).setOrigin(0.5);
    this.draw();
  }

  isAlive() {
    return this.hp > 0;
  }

  takeDamage(amount) {
    if (!this.isAlive()) return;
    this.hp = Math.max(0, this.hp - amount);
    this.flashTimer = 0.08;

    // Shake the screen a little when the player's Ark is hit.
    if (this.side === 'player') {
      this.scene.cameras.main.shake(100, 0.003);
    }
  }

  update(dt) {
    if (this.flashTimer > 0) this.flashTimer -= dt;
    this.draw();
  }

  // Copy the current values onto the shapes on screen.
  draw() {
    // Flash white for a moment when hit.
    const flashing = this.flashTimer > 0;
    if (this.hasArt) {
      if (flashing) this.box.setTintFill(0xffffff);
      else this.box.clearTint();
    } else {
      this.box.setFillStyle(flashing ? 0xffffff : this.color);
    }
    this.hpText.setText(`${this.name}  ${Math.ceil(this.hp)} / ${this.maxHp}`);
  }
}
