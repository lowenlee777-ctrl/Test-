// Base — the Ark (player, left side) or the Spire (enemy, right side).
// A base does not move or attack. It only has HP: when HP reaches 0, that side loses.
// For now it is drawn as a tall box with an HP number above it.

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
    this.box = scene.add.rectangle(x, groundY - 100, this.halfWidth * 2, 200, this.color);
    this.hpText = scene.add.text(x, groundY - 225, '', {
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
    this.box.setFillStyle(this.flashTimer > 0 ? 0xffffff : this.color);
    this.hpText.setText(`${this.name}  ${Math.ceil(this.hp)} / ${this.maxHp}`);
  }
}
