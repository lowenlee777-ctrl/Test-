// cloudSave.js — keeps the player's progress in their account (Supabase table "saves").
//
// The game always saves in the browser first (js/player.js and js/deck.js), so playing never
// has to wait for the internet. This file copies that save to the account:
//   loadAccountSave()  at sign-in: compare the browser's save with the account's and pick one
//   saveChanged()      after every change: upload it half a second later (retries if it fails)
//
// Every save in the account has a version number that goes up by 1 with each upload. An upload
// only works if the account still has the version we last saw. If it doesn't, the player also
// played on another device, and we ask which save to keep instead of silently losing one.
//
// The table and its safety rules are in supabase/saves.sql.

import { getClient } from './auth.js';

// The parts of the save: the same names in Phaser's registry and in localStorage ("lastSignal.<name>").
const PARTS = ['player', 'deck'];
const SYNC_KEY = 'lastSignal.sync';
const UPLOAD_DELAY = 500;     // ms to wait after a change, so several changes go in one upload
const RETRY_DELAY = 10000;    // ms to wait after a failed upload

// What we know about the browser's save (also kept in localStorage):
//   userId   whose save it is (null = made before accounts existed)
//   version  the account version it was last in step with (0 = never uploaded)
//   unsaved  true = it has changes the account doesn't have yet
let sync = readStorage(SYNC_KEY) || { userId: null, version: 0, unsaved: false };
let registry = null;
let user = null;          // the signed-in player once their save is loaded, otherwise null
let changes = 0;          // goes up with every change, to notice changes made during an upload
let timer = null;
let uploading = null;     // the upload running right now, if any

// ---------------------------------------------------------------------------
// The browser's copy
// ---------------------------------------------------------------------------

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return null;
  }
}

// value = null removes it.
function writeStorage(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Saving is blocked in this browser. The account still gets the save.
  }
}

function setSync(values) {
  sync = { ...sync, ...values };
  writeStorage(SYNC_KEY, sync);
}

// The browser's save as one object: { player, deck }. A part that was never saved is null.
function readLocal() {
  const save = {};
  PARTS.forEach((part) => {
    save[part] = registry.get(part) || readStorage(`lastSignal.${part}`);
  });
  return save;
}

function writeLocal(save) {
  PARTS.forEach((part) => {
    const value = save[part] || null;
    if (value) registry.set(part, value);
    else registry.remove(part);
    writeStorage(`lastSignal.${part}`, value);
  });
}

// Are two saves the same? Supabase may return the fields in another order, so sort them first.
function sameSave(a, b) {
  const sorted = (value) => {
    if (Array.isArray(value)) return value.map(sorted);
    if (value === null || typeof value !== 'object') return value;
    return Object.keys(value).sort().map((key) => [key, sorted(value[key])]);
  };
  return JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
}

// ---------------------------------------------------------------------------
// Signing in
// ---------------------------------------------------------------------------

// The signed-in player if their save is loaded and the game may be played, otherwise null.
export function readyUser() {
  return user;
}

// Get the right save ready for this player. Returns null when the game can be played, or,
// if the browser and the account BOTH have progress, a choice for the player to make:
//   { local, account, keepLocal(), keepAccount() }
// Throws an error if the account can't be reached.
export async function loadAccountSave(scene, newUser) {
  registry = scene.registry;
  user = null;
  const supabase = await getClient();
  const { data: row, error } = await supabase
    .from('saves').select('data, version').eq('user_id', newUser.id).maybeSingle();
  if (error) throw error;

  const local = readLocal();
  const isMine = sync.userId === null || sync.userId === newUser.id;
  const hasLocal = isMine && PARTS.some((part) => local[part]);

  const start = (version, unsaved) => {
    setSync({ userId: newUser.id, version, unsaved });
    user = newUser;
    if (unsaved) upload();
  };
  const keepLocal = () => start(row ? row.version : 0, true);
  const keepAccount = () => {
    writeLocal(row ? row.data : {});   // no save anywhere = a brand-new player
    start(row ? row.version : 0, false);
  };

  // Does the browser have progress that the account doesn't?
  const localIsNew = hasLocal && (sync.userId === null || sync.unsaved);

  if (!row) {
    if (hasLocal) keepLocal();         // first sign-in: the browser's progress moves into the account
    else keepAccount();
  } else if (!localIsNew || sameSave(local, row.data)) {
    keepAccount();
  } else if (sync.userId === newUser.id && sync.version === row.version) {
    keepLocal();                       // the last upload didn't make it (for example, no internet)
  } else {
    return { local, account: row.data, keepLocal, keepAccount };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Uploading
// ---------------------------------------------------------------------------

// player.js and deck.js call this after every change.
export function saveChanged() {
  changes += 1;
  setSync({ unsaved: true });
  uploadLater(UPLOAD_DELAY);
}

function uploadLater(delay) {
  clearTimeout(timer);
  timer = setTimeout(upload, delay);
}

// Upload now. If an upload is already running, returns that one.
function upload() {
  clearTimeout(timer);
  if (!uploading) {
    uploading = runUpload().finally(() => { uploading = null; });
  }
  return uploading;
}

async function runUpload() {
  if (!user || !sync.unsaved) return;
  const owner = user;
  const changesBefore = changes;
  try {
    const supabase = await getClient();
    const version = sync.version + 1;
    const values = { data: readLocal(), version, updated_at: new Date().toISOString() };
    const saves = supabase.from('saves');
    const { data: rows, error } = sync.version === 0
      ? await saves.insert({ user_id: owner.id, ...values }).select('version')
      : await saves.update(values).eq('user_id', owner.id).eq('version', sync.version).select('version');

    if (user !== owner) return;        // signed out or reloaded the save while we waited
    const alreadyThere = error && error.code === '23505';  // another device made the first save
    if (error && !alreadyThere) throw error;
    if (alreadyThere || rows.length === 0) {
      // Another device saved first. Stop uploading; the title screen will load the account
      // again and ask which save to keep. Until then, changes stay safe in this browser.
      user = null;
      return;
    }
    const changedMeanwhile = changes !== changesBefore;
    setSync({ version, unsaved: changedMeanwhile });
    if (changedMeanwhile) uploadLater(UPLOAD_DELAY);
  } catch (error) {
    console.warn('Could not save to the account, trying again soon:', error);
    uploadLater(RETRY_DELAY);
  }
}

// True when everything is in the account.
export function isSaved() {
  return !sync.unsaved;
}

// Before signing out: upload what is left, then clear this browser's copy so the next person
// starts with their own save. Returns false, and clears nothing, if the upload failed.
export async function finishAndClear() {
  if (!user) return true;              // no save was loaded, so there is nothing to put away
  for (let tries = 0; tries < 3 && user && sync.unsaved; tries += 1) await upload();
  if (!user || sync.unsaved) return false;
  user = null;
  writeLocal({});
  setSync({ userId: null, version: 0, unsaved: false });
  return true;
}

// Upload right away when the internet comes back, or when the player leaves or hides the page.
window.addEventListener('online', () => upload());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) upload();
});
