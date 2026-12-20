// player.js — the player's saved progress:
//   shards        Signal Shards (the Genesis Pod currency)
//   owned         ids of every Echo the player has, in the order they got them
//   fragments     Echo Fragments from duplicate pulls (Echo id → amount)
//   pity          Genesis Pod pulls since the last Legendary or Ancient
//   lastFreePull  date of the last daily free pull, e.g. '2026-12-11'
//   tutorial      'battle' → 'summon' → 'done' (where the new-player tutorial is up to)
//   nextUnlock    how many of tutorial.json's starterUnlocks have joined so far
//
// Like deck.js, it is kept in Phaser's registry (shared by all scenes) and in the
// browser's localStorage (so it survives a reload). js/cloudSave.js then copies it to the
// player's account. Later, summons and rewards move to the server (GAME_DESIGN.md §12).
//
// To start over as a new player: delete your row in the Supabase "saves" table, then type
// this in the browser console and reload:
//   ['player', 'deck', 'sync'].forEach((part) => localStorage.removeItem('lastSignal.' + part))

import { loadDeck, saveDeck } from './deck.js';
import { saveChanged } from './cloudSave.js';

const STORAGE_KEY = 'lastSignal.player';

// A brand-new player: only the tutorial's starter Echoes.
function newPlayer(scene) {
  const tutorial = scene.cache.json.get('tutorial');
  return {
    shards: scene.cache.json.get('gacha').startShards,
    owned: [...tutorial.starters],
    fragments: {},
    pity: 0,
    lastFreePull: '',
    tutorial: 'battle',
    nextUnlock: 0,
  };
}

// Returns the player's progress (always a full object).
export function loadPlayer(scene) {
  let player = scene.registry.get('player');
  if (!player) {
    try {
      player = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (error) {
      player = null;
    }
  }
  return completePlayer(scene, player);
}

// Fill in anything missing (for example, an older save without "fragments").
// player = null gives a brand-new player.
export function completePlayer(scene, player) {
  return { ...newPlayer(scene), ...(player || {}) };
}

export function savePlayer(scene, player) {
  scene.registry.set('player', player);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(player));
  } catch (error) {
    // Saving is blocked in this browser. The registry still keeps it until the page reloads.
  }
  saveChanged();
}

// Give the player an Echo. If the deck still has an empty slot, the Echo goes straight in.
// Saves both the player and the deck. Returns true if it was new.
export function grantEcho(scene, player, id) {
  if (player.owned.includes(id)) return false;
  player.owned.push(id);
  savePlayer(scene, player);

  const deck = loadDeck(scene);
  const deckSize = scene.cache.json.get('battle').deckSize;
  if (deck.length < deckSize && !deck.includes(id)) {
    saveDeck(scene, [...deck, id]);
  }
  return true;
}

// After a stage win: the next starter Echoes join (tutorial.json → starterUnlocks).
// Returns the ids that joined (empty once all of them have joined).
export function unlockNextStarters(scene, player) {
  const tutorial = scene.cache.json.get('tutorial');
  const joined = [];
  while (joined.length < tutorial.unlocksPerWin && player.nextUnlock < tutorial.starterUnlocks.length) {
    const id = tutorial.starterUnlocks[player.nextUnlock];
    player.nextUnlock += 1;
    if (grantEcho(scene, player, id)) joined.push(id);
  }
  savePlayer(scene, player);
  return joined;
}

// Today's date in the player's own time zone, e.g. '2026-12-11'.
export function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function hasFreePull(player) {
  return player.lastFreePull !== today();
}
