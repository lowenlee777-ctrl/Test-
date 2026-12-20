// deck.js — remembers which Echoes the player picked on the Deck screen.
//
// The deck is kept in two places:
//   1. Phaser's "registry" — memory shared by all scenes while the game is running.
//   2. The browser's localStorage — so the deck is still there after a page reload.
// js/cloudSave.js then copies it to the player's account.
//
// Rules:
//   deckSize (battle.json) = the most Echoes you can bring into a stage (5 for now)
//   Only Echoes the player owns (js/player.js) can be in the deck.
//   Until the player saves a deck, the deck is their owned Echoes in the order they got them.

import { loadPlayer } from './player.js';
import { saveChanged } from './cloudSave.js';

const STORAGE_KEY = 'lastSignal.deck';

// The Echoes the player can use right now: the ones they own (starters + Genesis Pod pulls).
export function playableEchoes(scene) {
  const echoes = scene.cache.json.get('echoes').echoes;
  const owned = loadPlayer(scene).owned;
  // Keep the order the player got them in.
  return owned.map((id) => echoes.find((echo) => echo.id === id)).filter(Boolean);
}

// Returns the deck as a list of Echo ids, e.g. ['pebble', 'lens', ...].
export function loadDeck(scene) {
  const deckSize = scene.cache.json.get('battle').deckSize;
  const playableIds = playableEchoes(scene).map((echo) => echo.id);

  // First look in the registry, then in localStorage (which can be blocked, so try/catch).
  let ids = scene.registry.get('deck');
  if (!Array.isArray(ids)) {
    try {
      ids = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (error) {
      ids = null;
    }
  }
  if (!Array.isArray(ids)) ids = playableIds;

  // Clean it up: only owned Echo ids, no duplicates, and no more than deckSize.
  const unique = [...new Set(ids)];
  const valid = unique.filter((id) => playableIds.includes(id));
  const deck = valid.slice(0, deckSize);

  return deck.length > 0 ? deck : playableIds.slice(0, deckSize);
}

// Saves a list of Echo ids as the player's deck.
export function saveDeck(scene, ids) {
  scene.registry.set('deck', ids);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch (error) {
    // Saving is blocked in this browser. The registry still keeps the deck until the page reloads.
  }
  saveChanged();
}
