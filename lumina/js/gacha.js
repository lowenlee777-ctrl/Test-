// gacha.js — the Genesis Pod's dice rolls (GAME_DESIGN.md §7). No drawing here: SummonScene shows the results.
//
// One pull:
//   1. Roll a rarity using the rates in data/gacha.json (52% Common, 33% Rare, ...).
//   2. Pity: on the 80th pull without a Legendary or Ancient, the rarity becomes Legendary.
//   3. Pick a random Echo of that rarity from the pool (the Echoes with "unlocked": false).
//   4. New Echo → the player gets it. Duplicate → Echo Fragments instead.
// A 10-pull always has at least one Epic or better: if the first 9 had none, the 10th is rolled
// again among Epic, Legendary and Ancient only.
//
// Everything is saved BEFORE the reveal animation, so closing the page mid-animation never loses a pull.
// (Later this moves to a Supabase function so players can't change the results in the browser.)

import { loadPlayer, savePlayer, grantEcho, today } from './player.js';

export const RARITIES = ['common', 'rare', 'epic', 'legendary', 'ancient'];

// Roll a rarity. "minRarity" (optional) leaves out everything below it.
export function rollRarity(rates, minRarity = 'common') {
  const choices = RARITIES.slice(RARITIES.indexOf(minRarity));
  const total = choices.reduce((sum, rarity) => sum + rates[rarity], 0);
  let roll = Math.random() * total;
  for (const rarity of choices) {
    roll -= rates[rarity];
    if (roll < 0) return rarity;
  }
  return choices[choices.length - 1];
}

// The Echoes that can come out of the Pod.
export function podPool(scene) {
  return scene.cache.json.get('echoes').echoes.filter((echo) => echo.unlocked === false);
}

// Can the player pay for this kind of pull? kind = 'free' | 'single' | 'ten' | 'tutorial'
export function canPull(scene, kind) {
  const player = loadPlayer(scene);
  const banner = scene.cache.json.get('gacha').banner;
  if (kind === 'tutorial') return player.tutorial === 'summon';
  if (kind === 'free') return player.lastFreePull !== today();
  if (kind === 'single') return player.shards >= banner.cost;
  if (kind === 'ten') return player.shards >= banner.cost10;
  return false;
}

// Pay, roll, and save. Returns a list of results: { echo, isNew, fragments }.
export function pull(scene, kind) {
  if (!canPull(scene, kind)) return [];
  const rules = scene.cache.json.get('gacha');
  const tutorial = scene.cache.json.get('tutorial');
  const player = loadPlayer(scene);
  const pool = podPool(scene);

  // Pay.
  if (kind === 'free') player.lastFreePull = today();
  if (kind === 'single') player.shards -= rules.banner.cost;
  if (kind === 'ten') player.shards -= rules.banner.cost10;
  if (kind === 'tutorial') player.tutorial = 'done';

  const count = kind === 'ten' ? 10 : 1;
  const results = [];
  for (let i = 0; i < count; i++) {
    let minRarity = 'common';
    if (kind === 'tutorial') minRarity = tutorial.summonMinRarity;
    // Last pull of a 10-pull with no Epic or better yet: guarantee one.
    const hasEpic = results.some((r) => RARITIES.indexOf(r.echo.rarity) >= RARITIES.indexOf(rules.tenPullMinimum));
    if (kind === 'ten' && i === 9 && !hasEpic) minRarity = rules.tenPullMinimum;

    // Pity counter.
    player.pity += 1;
    let rarity = rollRarity(rules.rates, minRarity);
    if (player.pity >= rules.pity && RARITIES.indexOf(rarity) < RARITIES.indexOf('legendary')) {
      rarity = 'legendary';
    }
    if (rarity === 'legendary' || rarity === 'ancient') player.pity = 0;

    // Pick an Echo of that rarity.
    const ofRarity = pool.filter((echo) => echo.rarity === rarity);
    const echo = Phaser.Utils.Array.GetRandom(ofRarity.length > 0 ? ofRarity : pool);

    // New, or a duplicate that turns into fragments?
    const isNew = !player.owned.includes(echo.id);
    let fragments = 0;
    if (isNew) {
      grantEcho(scene, player, echo.id);
    } else {
      fragments = rules.fragments[echo.rarity];
      player.fragments[echo.id] = (player.fragments[echo.id] || 0) + fragments;
    }
    results.push({ echo, isNew, fragments });
  }

  savePlayer(scene, player);
  return results;
}
