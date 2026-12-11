// DeckScene — pick which Echoes you bring into a stage (GAME_DESIGN.md §8).
// You can bring at most "deckSize" Echoes (battle.json, 5 for now). Only these can be deployed in battle.
//
// Top:    the deck slots. Tap a filled slot to take that Echo out.
// Middle: every Echo you own, 18 per page. Tap one to add it to the deck (or take it out again).
// Bottom: details of the Echo under the mouse, and the Back / Save buttons.

import { loadDeck, saveDeck, playableEchoes } from '../deck.js';
import { playMenuMusic } from '../music.js';

const FONT = 'Segoe UI, sans-serif';
const BLUE = 0x4fd1ff;
const PANEL = 0x1e2633;
const PICKED = 0x24405a;
const PAGE_SIZE = 18;      // Echoes per roster page (2 rows of 9)  // card background when the Echo is in the deck
// Card frame color for each rarity (same as the battle cards). Ancient cycles through colors.
const RARITY_COLORS = { common: 0x9aa4b1, rare: 0x4f8fff, epic: 0xa774ff, legendary: 0xf2b84b };

export default class DeckScene extends Phaser.Scene {
  constructor() {
    super('DeckScene');
  }

  create() {
    playMenuMusic(this);   // same song as the title screen, it just keeps going

    // Only the Echoes the player owns (tutorial starters, stage unlocks and Genesis Pod pulls).
    this.echoes = playableEchoes(this);
    this.page = 0;   // which page of the roster is showing (18 Echoes per page)
    this.deckSize = this.cache.json.get('battle').deckSize;
    this.picked = loadDeck(this);   // Echo ids in the deck, in order

    this.text(640, 40, 'Deck', 36);
    this.text(640, 78, `Pick up to ${this.deckSize} Echoes. Only these can be deployed in a stage.`, 16, '#8a94a6');
    this.counter = this.text(640, 228, '', 16, '#ffd84f');

    this.createSlots();
    this.createRoster();
    this.createPager();

    // Details of the Echo under the mouse.
    this.info = this.text(640, 602, 'Point at an Echo to see its stats.', 15, '#c9d3dd', 1100);

    // Short message for mistakes, e.g. "Deck is full".
    this.message = this.text(640, 662, '', 16, '#ff7a7a');

    this.button(150, 662, 180, 56, 'Back', () => this.scene.start('TitleScene'));
    this.button(1130, 662, 180, 56, 'Save deck', () => this.save());

    this.refresh();
  }

  // ---------------------------------------------------------------------------
  // Small helpers
  // ---------------------------------------------------------------------------

  text(x, y, value, size, color = '#e6e6e6', wrapWidth = 0) {
    const style = { fontFamily: FONT, fontSize: `${size}px`, color, align: 'center' };
    if (wrapWidth) style.wordWrap = { width: wrapWidth };
    return this.add.text(x, y, value, style).setOrigin(0.5);
  }

  button(x, y, width, height, value, onClick) {
    const bg = this.add.rectangle(x, y, width, height, PANEL)
      .setStrokeStyle(2, BLUE)
      .setInteractive({ useHandCursor: true });
    this.text(x, y, value, 20);
    bg.on('pointerdown', onClick);
  }

  findEcho(id) {
    return this.echoes.find((echo) => echo.id === id);
  }

  // ---------------------------------------------------------------------------
  // Deck slots (top)
  // ---------------------------------------------------------------------------

  createSlots() {
    const size = 112;
    const gap = 16;
    this.slots = [];
    for (let i = 0; i < this.deckSize; i++) {
      const x = 640 + (i - (this.deckSize - 1) / 2) * (size + gap);
      const y = 150;
      const bg = this.add.rectangle(x, y, size, size, PANEL)
        .setStrokeStyle(2, 0x3a4250)
        .setInteractive({ useHandCursor: true });
      const empty = this.text(x, y, 'Empty', 14, '#5a6474');
      const image = this.add.image(x, y - 10, '__DEFAULT').setDisplaySize(72, 72).setVisible(false);
      const name = this.text(x, y + 40, '', 12);

      // Tap a filled slot to take that Echo out of the deck.
      bg.on('pointerdown', () => {
        const id = this.picked[i];
        if (id) this.toggle(id);
      });
      bg.on('pointerover', () => { if (this.picked[i]) this.showInfo(this.findEcho(this.picked[i])); });

      this.slots.push({ bg, empty, image, name });
    }
  }

  // ---------------------------------------------------------------------------
  // Owned Echoes (middle): one page = 2 rows of 9 cards
  // ---------------------------------------------------------------------------

  createRoster() {
    const width = 120;
    const height = 128;
    const gap = 12;
    const perRow = 9;
    const startX = (1280 - (perRow * width + (perRow - 1) * gap)) / 2 + width / 2;

    // Remove the cards of the page we were on before.
    if (this.cards) {
      this.cards.forEach((card) => {
        card.parts.forEach((part) => part.destroy());
        card.badge.destroy();
      });
    }

    const pageEchoes = this.echoes.slice(this.page * PAGE_SIZE, (this.page + 1) * PAGE_SIZE);
    this.cards = pageEchoes.map((echo, i) => {
      const x = startX + (i % perRow) * (width + gap);
      const y = 320 + Math.floor(i / perRow) * (height + 12);

      const bg = this.add.rectangle(x, y, width, height, PANEL)
        .setStrokeStyle(2, RARITY_COLORS[echo.rarity] || 0xffffff)
        .setInteractive({ useHandCursor: true });
      const parts = [bg];
      const textureKey = `echo-${echo.id}`;
      if (this.textures.exists(textureKey)) {
        parts.push(this.add.image(x, y - 18, textureKey).setDisplaySize(72, 72));
      }
      parts.push(this.text(x, y + 30, echo.name, 13));
      parts.push(this.text(x, y + 50, `${echo.cost} energy`, 12, '#ffd84f'));
      // Number badge in the corner: its place in the deck (1–5). Hidden when not picked.
      const badge = this.text(x - width / 2 + 14, y - height / 2 + 14, '', 14, '#4fd1ff');

      bg.on('pointerdown', () => this.toggle(echo.id));
      bg.on('pointerover', () => this.showInfo(echo));

      return { echo, bg, parts, badge };
    });
  }

  // Page buttons under the roster (only when there is more than one page).
  createPager() {
    const pages = Math.ceil(this.echoes.length / PAGE_SIZE);
    if (pages <= 1) return;
    const pageText = this.text(640, 548, '', 16, '#8a94a6');
    const show = () => pageText.setText(`Page ${this.page + 1} / ${pages}   (${this.echoes.length} Echoes)`);
    const turn = (step) => {
      this.page = (this.page + step + pages) % pages;
      this.createRoster();
      this.refresh();
      show();
    };
    this.button(470, 548, 90, 44, '◀', () => turn(-1));
    this.button(810, 548, 90, 44, '▶', () => turn(1));
    show();
  }

  // ---------------------------------------------------------------------------
  // Picking
  // ---------------------------------------------------------------------------

  // Add the Echo to the deck, or take it out if it is already in.
  toggle(id) {
    this.message.setText('');
    if (this.picked.includes(id)) {
      this.picked = this.picked.filter((pickedId) => pickedId !== id);
    } else if (this.picked.length >= this.deckSize) {
      this.message.setText(`The deck is full (${this.deckSize}/${this.deckSize}). Tap an Echo in the deck to take it out first.`);
      return;
    } else {
      this.picked.push(id);
    }
    this.refresh();
  }

  save() {
    if (this.picked.length === 0) {
      this.message.setText('Pick at least 1 Echo.');
      return;
    }
    saveDeck(this, this.picked);
    this.scene.start('TitleScene');
  }

  // Redraw the slots and cards to match this.picked.
  refresh() {
    this.counter.setText(`Deck ${this.picked.length} / ${this.deckSize}`);
    const full = this.picked.length >= this.deckSize;

    this.slots.forEach((slot, i) => {
      const echo = this.findEcho(this.picked[i]);
      slot.empty.setVisible(!echo);
      slot.image.setVisible(!!echo);
      slot.name.setText(echo ? echo.name : '');
      slot.bg.setStrokeStyle(2, echo ? BLUE : 0x3a4250);
      if (echo && this.textures.exists(`echo-${echo.id}`)) {
        slot.image.setTexture(`echo-${echo.id}`).setDisplaySize(72, 72);
      }
    });

    for (const card of this.cards) {
      const place = this.picked.indexOf(card.echo.id);   // -1 = not in the deck
      card.bg.setFillStyle(place >= 0 ? PICKED : PANEL);
      card.badge.setText(place >= 0 ? `${place + 1}` : '');
      // When the deck is full, Echoes that are not in it fade out.
      card.parts.forEach((part) => part.setAlpha(full && place < 0 ? 0.4 : 1));
    }
  }

  showInfo(echo) {
    if (!echo) return;
    const role = echo.role[0].toUpperCase() + echo.role.slice(1);
    const extras = [];
    if (echo.traitBonus) extras.push(`×${echo.traitBonus.damage} damage vs ${echo.traitBonus.trait}`);
    if (echo.hitsAir) extras.push('Can hit AERIAL');
    const line1 = `${echo.name} · ${role} · ${echo.rarity}   HP ${echo.hp} · ATK ${echo.atk} · Range ${echo.range} · Cost ${echo.cost}`;
    const line2 = [echo.description, ...extras].join('  ·  ');
    this.info.setText(`${line1}\n${line2}`);
  }

  update() {
    // Ancient frame: the color slowly moves around the color wheel.
    const hue = (this.time.now / 3000) % 1;
    const color = Phaser.Display.Color.HSVToRGB(hue, 0.6, 1).color;
    for (const card of this.cards) {
      if (card.echo.rarity === 'ancient') card.bg.setStrokeStyle(2, color);
    }
  }
}
