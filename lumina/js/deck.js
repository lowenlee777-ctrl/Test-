// deck.js — remembers which Echoes the player picked on the Deck screen.
//
// The deck is kept in two places:
//   1. Phaser's "registry" — memory shared by all scenes while the game is running.
//   2. The browser's localStorage — so the deck is still there after a page reload.
// (Later, when Supabase is added, the deck will be saved to the player's account instead.)
//
// Rules (from battle.json):
//   deckSize    = the most Echoes you can bring into a stage (5 for now)
//   defaultDeck = used until the player saves their own deck

const STORAGE_KEY = 'lastSignal.deck';

// Only Echoes the player can use right now.
// Echoes with "unlocked": false in echoes.json are saved for the Genesis Pod (gacha) and stay hidden for now.
export function playableEchoes(echoes) {
  return echoes.filter((echo) => echo.unlocked !== false);
}

// Returns the deck as a list of Echo ids, e.g. ['pebble', 'lens', ...].
export function loadDeck(scene) {
  const rules = scene.cache.json.get('battle');
  const echoes = scene.cache.json.get('echoes').echoes;

  // First look in the registry, then in localStorage (which can be blocked, so try/catch).
  let ids = scene.registry.get('deck');
  if (!Array.isArray(ids)) {
    try {
      ids = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (error) {
      ids = null;
    }
  }
  if (!Array.isArray(ids)) ids = rules.defaultDeck;

  // Clean it up: only real, unlocked Echo ids, no duplicates, and no more than deckSize.
  const unique = [...new Set(ids)];
  const valid = unique.filter((id) => playableEchoes(echoes).some((echo) => echo.id === id));
  const deck = valid.slice(0, rules.deckSize);

  return deck.length > 0 ? deck : rules.defaultDeck.slice(0, rules.deckSize);
}

// Saves a list of Echo ids as the player's deck.
export function saveDeck(scene, ids) {
  scene.registry.set('deck', ids);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch (error) {
    // Saving is blocked in this browser. The registry still keeps the deck until the page reloads.
  }
}
