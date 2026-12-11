// music.js — background music for the menu screens (Title and Deck).
//
// Phaser's sound manager belongs to the whole game, not to one scene, so a sound
// keeps playing when we switch scenes. We look it up by its key ('bgm-menu'):
// if it is already playing (e.g. going from Title to Deck), we leave it alone,
// so the song carries on instead of starting over.

const KEY = 'bgm-menu';

// Start the menu music, unless it is already playing.
export function playMenuMusic(scene) {
  let music = scene.sound.get(KEY);
  if (!music) {
    music = scene.sound.add(KEY, { loop: true, volume: 0.4 });
  }
  if (!music.isPlaying) {
    music.play();
  }
}

// Stop the menu music (used when a battle starts, because battles have their own song).
export function stopMenuMusic(scene) {
  const music = scene.sound.get(KEY);
  if (music) {
    music.stop();
  }
}
