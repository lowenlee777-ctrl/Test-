# CLAUDE.md — LAST SIGNAL

Guidance for Claude when working in this project. Read this first in every session.

---

## 1. Project Overview

**LAST SIGNAL** (working title) is a web-based, side-scrolling **lane-push tower defense** science game.
The last living human, **P**, rebuilds a team of **Echoes** from the data of the dead and fights the villain **Dr. Vael Null** stage by stage.

- **Battles** work like The Battle Cats: the player's **Ark** on the left, the enemy **Spire** on the right, units walk down one lane.
- **Science is the energy source:** `ENERGY` (in-stage money) refills **only by answering science quizzes** during battle.
- **Echoes** are collected through a cinematic gacha (the **Genesis Pod**) and arranged into a deck of up to 8.
- Core loop: **battle → earn → summon → grow → battle harder**.

> **For full details — world, stages, battle rules, roles, rarities, gacha rates, economy, Phaser scene map and Supabase tables — read [`../GAME_DESIGN.md`](../GAME_DESIGN.md).** Always read the relevant section before starting work on a feature.

---

## 2. Tech Stack

- **Phaser 3** game framework on top of plain **HTML, CSS and JavaScript**.
  - Loaded from a CDN with a pinned version — no npm, no build tools, no bundlers:
    ```html
    <script src="https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js"></script>
    ```
  - Use the **WebGL** renderer (needed for glow/bloom FX in the summon scene).
  - Every screen is a Phaser **Scene** (see the scene map below).
  - Game code uses **ES modules** (`<script type="module">`, `import` / `export`).
- Run locally with **VS Code Live Server** at `http://127.0.0.1:5500` (ES modules and JSON loading do not work from `file://`).
- **Vercel** hosts the game as a static site (preview deployment per branch).
- **Supabase** for accounts and all player data (added later).
  - Load `supabase-js v2` from jsDelivr as an ES module:
    ```js
    import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
    ```
  - Use only the **Project URL** and the **publishable (anon) key** in the client.
  - **Never** put the Supabase service role / secret key in the code.
  - The browser **never writes currencies or the roster directly**: summons, stage rewards and upgrades go through Supabase RPC / Edge Functions (GAME_DESIGN.md §12).
- **Balance numbers live in JSON files** in `data/`, not in code.

### Scene map

| Scene | Covers | Status |
| --- | --- | --- |
| `BootScene` | Loads assets and JSON data, loading bar | Started (placeholder) |
| `TitleScene` | Title screen, save check | Start (follows the tutorial), Deck and Genesis Pod buttons, shards, current deck |
| `WorldMapScene` | Chapters, stage select, stars, enemy scouting | Not started |
| `DeckScene` | Roster, deck slots, Bonds, Deck Power | Pick up to 5 owned Echoes, 18 per page (no Bonds or Deck Power yet) |
| `BattleScene` | Lane, bases, units, combat, P Cannon | Basics working (no P Cannon) |
| `BattleUIScene` | Energy bar, quiz overlay, unit cards; runs on top of `BattleScene` | Working (no Reactor Upgrade yet) |
| `PauseScene` | Pause menu over the battle: resume, restart, quit (extra, not in the GAME_DESIGN scene map) | Working |
| `ResultScene` | Win / lose screen: stars, stats, rewards or tips (extra, not in the GAME_DESIGN scene map) | Working (rewards not saved) |
| `SummonScene` | Genesis Pod reveal sequence | Working: 6-step reveal, ×1 / ×10 / daily free pull, skip, pity (saved in the browser until Supabase) |
| `GrowthScene` | Level, Ascension, Skill, Memory Files, Ark Research | Not started |

---

## 3. Rules for Working With Me

1. **One step at a time.** Only do what I ask in the current message. Do not add extra features, refactors, or files I did not ask for.
2. **Plan before editing.** Before changing files, tell me which files you will change and why. Wait if the change is large.
3. **Keep code student-friendly.** Write simple, readable code. Avoid clever tricks. When you add new code, explain in plain language what each part does.
4. **Never leak secrets.** The Supabase secret key never goes in client code. Only the Project URL and the publishable (anon) key are allowed in the browser.
5. **Commit and push every change.** Every time something is added or deleted in the project, finish the change, test it, update this file's progress section, then commit with a clear message and push to `main` (GitHub: `origin`). No need to ask first.

---

## 4. Folder Structure

```
Science game project/
├── GAME_DESIGN.md             ← full game design doc (read first)
├── supabase/saves.sql         ← the saves table and its security rules (already run in Supabase)
└── lumina/                    ← game folder (old name, kept for now)
    ├── CLAUDE.md              ← this file
    ├── index.html             ← loads Phaser + js/game.js, phone meta tags, "turn your phone" screen
    ├── style.css              ← page styles, phone touch settings, landscape-only overlay
    ├── js/
    │   ├── game.js            ← Phaser config, starts the game
    │   ├── deck.js            ← loadDeck / saveDeck (registry + localStorage), playableEchoes (owned only)
    │   ├── auth.js            ← Sign in with Google (Supabase): getUser, signInWithGoogle, signOut
    │   ├── cloudSave.js       ← keeps the save in the player's account (Supabase table "saves")
    │   ├── player.js          ← player save: shards, owned Echoes, fragments, pity, tutorial step, starter unlocks
    │   ├── gacha.js           ← Genesis Pod rolls: rates, pity, 10-pull guarantee, duplicates → fragments
    │   ├── music.js           ← playMenuMusic / stopMenuMusic (Title and Deck background music)
    │   ├── art/
    │   │   ├── echoArt.js     ← SVG drawing for every Echo (loaded as "echo-<id>" textures)
    │   │   ├── echoArtGacha.js ← drawings for the 40 Genesis Pod Echoes (not playable yet)
    │   │   ├── enemyArt.js    ← SVG drawing for every enemy, facing left with red eyes ("enemy-<id>")
    │   │   ├── enemyArtGacha.js ← drawings for the 40 newer Nullborn (not in a stage yet)
    │   │   └── baseArt.js     ← SVG for the Ark, the Spire and the Frozen Harbor battle background
    │   ├── battle/
    │   │   ├── Base.js        ← Ark / Spire: picture + HP
    │   │   ├── Unit.js        ← one fighter: WALK → ATTACK → KNOCKBACK → DIE, plays its animations
    │   │   └── unitMotion.js  ← personal animations: walk / idle / attack / shot / death per character
    │   └── scenes/
    │       ├── BootScene.js   ← loading
    │       ├── TitleScene.js  ← title screen: Start (→ Stage 1-1) and Deck buttons
    │       ├── DeckScene.js   ← pick which Echoes go into the deck
    │       ├── BattleScene.js ← lane battle + battle state (energy, cooldowns)
    │       ├── BattleUIScene.js ← HUD: energy bar, unit cards, quiz, tutorial tips
    │       ├── PauseScene.js  ← pause menu: resume, restart, quit
    │       ├── ResultScene.js ← win / lose screen, saves shards and starter unlocks
    │       └── SummonScene.js ← Genesis Pod: shards in, radar, lock-on, build, breakthrough, reveal card
    ├── data/
    │   ├── battle.json         ← energy and quiz rules (rewards, timer, lockout, streak), deck size
    │   ├── gacha.json          ← Genesis Pod costs, rates, pity, fragments, starting shards
    │   ├── tutorial.json       ← new-player starters, tutorial stage, starter unlock order
    │   ├── stages.json         ← stage HP values and enemy spawn schedule
    │   ├── echoes.json         ← Echo stats (player units)
    │   ├── enemies.json        ← Nullborn enemy stats and traits
    │   ├── quiz_questions.json ← quiz refill questions (new format, used by the game)
    │   └── questions.json      ← old question bank (old island format, not loaded)
    └── assets/                ← sprites, atlases, audio
```

`questions.json` is kept as a source of more questions. Convert questions from it into `quiz_questions.json` (`chapter`, `topic`, `difficulty`: easy/normal/hard) when a chapter needs them.

---

## 5. Current Progress

### Done
- Game design rewritten as **LAST SIGNAL** in `GAME_DESIGN.md`.
- Phaser 3 added: `index.html` → `js/game.js` → `BootScene` → `TitleScene` (placeholder title screen).
- First data files (draft numbers), loaded in `BootScene`:
  - `echoes.json`: 18 Echoes. The first 3 were Scrap Sentinel, Volt Boxer and Lens. 15 more were added from the Echo concept roster: Pebble, Gel Guard, Ferra, Kit Ampere, Torch Rhee, Sable Mach, Parabola, Prism, Doppler, Thermite Maru, Aurora, Medic Osmo, Catalyst, Tectonic, Wren Halley (Ancient). Each has a `skill` (text only, not in the battle code yet).
  - `enemies.json`: 10 Nullborn. `MECH`: Rust Drone, Scrap Hound, Siege Walker. `MUTANT` (regenerates): Frost Mutant, Rot Crawler, Brine Brute. `VOID`: Static Wisp, Null Shade. `AERIAL`: Gull Drone, Snow Moth. All 10 spawn in Stage 1-1.
  - **Genesis Pod roster (for the future gacha, not playable yet):** 40 more Echoes in `echoes.json` (14 Common, 12 Rare, 9 Epic, 4 Legendary, 1 Ancient: Cosma) across all 6 roles, each built on a different science idea (buoyancy, honeycomb hexagons, cavitation, polarization, half-life, the expanding universe, ...). They have `"unlocked": false` (= Genesis Pod only), a `science` field and `firstWords` (shown on the reveal card). 40 more Nullborn in `enemies.json` (10 each of `MECH`, `MUTANT`, `VOID`, `AERIAL`), not in `stages.json` yet. All 80 have their own drawing (`echoArtGacha.js`, `enemyArtGacha.js`) and their own `MOTIONS` entry; BootScene loads all 108 textures.
  - `quiz_questions.json`: 15 Chapter 1 (Frozen Harbor) questions, 5 per difficulty, answers checked.

- `BattleScene` basics (Stage 1-1 in `stages.json`):
  - Lane 1600px wide (`laneWidth` in `stages.json`; shortened from 2400), camera drag-scroll, Ark and Spire with HP.
  - Zoom: mouse wheel (centered on the mouse) or the −/+ buttons under the stage title (tap the % to go back to 100%). From 80% (whole lane fits) to 200%. The ground line stays at the same height on screen and the camera never scrolls past the lane ends (`BattleScene.zoomBy` / `updateCamera`). The stage title moved into `BattleUIScene` so zoom doesn't scale it. Phones: two-finger pinch zooms (centered between the fingers); one finger drags.
  - Echoes and enemies are drawn with their pictures from `js/art/` (a unit without a drawing falls back to a colored box). All have a name and HP bar. They walk, stop when a foe is in range, attack, get knocked back at HP thresholds and fade out on death.
  - Animations (code-only, no sprite sheets). Every one of the 108 characters has its own set in `js/battle/unitMotion.js` (`MOTIONS` table → named moves in `WALKS`, `IDLES`, `ATTACKS`, `SHOTS`, `DEATHS`); a character left out of the table uses `DEFAULT_MOTION`. Examples: Pebble tumbles and headbutts, Gel Guard wobbles and melts, Sable Mach dashes with an afterimage trail, Lens fires a laser, Prism a rainbow beam, Parabola a real parabola lob, Doppler sound rings, Thermite a spinning flask, Tectonic and Siege Walker shake the screen on steps and hits, Static Wisp glitches and fires zig-zag bolts, Gull Drone swoops and dives, machines explode and flyers fall when they die. Each character can have its own spark color. Shared by everyone: spawn pop-in, white hit flash, knockback hop. Poses are written facing right and mirrored for enemies. Only the picture moves; the name and HP bar stay still. Damage timing is unchanged (shots are for looks; damage lands at the hit).
  - Bases and background (`js/art/baseArt.js`, loaded in `BootScene` as `base-ark`, `base-spire`, `bg-frozen-harbor`): the Ark is a snowy research vault with a round vault door and a cyan signal antenna; the Spire is a jagged black tower with a red core and floating shards. Both flash white when hit. The background is one 2400×1380 picture scaled evenly to the lane width, lined up with the ground line: the Echo (left) side has aurora, a working crane and cyan lamps; the middle has a frozen ship; the Nullborn (right) side has a red storm sky, a broken crane, red lights, crystals and cracked ice. The old plain ground stays behind it as a fallback.
  - Range is checked along the x axis only. Trait bonus (Volt Boxer vs `MECH`), `MUTANT` regen and the 50-unit field cap all work.
  - `VOID` enemies ignore their first knockback (later ones work).
  - `AERIAL` enemies are drawn 45 px above the lane. Only Echoes with `hitsAir: true` in `echoes.json` (Rangers, Blasters, Wren Halley) can target them; other Echoes walk under them. AERIAL enemies still attack ground Echoes and the Ark.
  - Loss tips count `AERIAL` as countered if the deck has any `hitsAir` Echo.
  - Enemies spawn on the timer from `stages.json`. Stage 1-1: Rust Drone and Frost Mutant keep coming; the 8 newer enemies arrive one type at a time from 0:25 (limited counts), ending with one Siege Walker at 1:40. Draft timing, not playtested. `setSpeed()` scales movement, timers and tweens (for 2× speed and the quiz's half speed later).
- `PauseScene` (pause menu): the Pause button (top right), Esc or P freezes the battle, HUD, quiz timer and music. Resume (also Esc/P) carries on, Restart starts the stage again, Quit to title leaves with no rewards. The HUD is hidden while paused, so an open quiz question can't be read for free.
- `BattleUIScene` (rules in `battle.json`):
  - ENERGY starts at 100 (max 500) and resets to 0 when the battle ends.
  - Cards come from the player's deck (`deck.js`). One row of cards (up to 150 px wide) with the Echo's picture, name, cost and a rarity-colored frame (Ancient cycles through colors). Tap a card (or press 1–8) to pay the cost and deploy. The card fades when you can't afford it, and a cover shrinks during the cooldown. Cooldowns live in `BattleScene`, so they slow down with the battle.
  - Quiz: pick Easy/Normal/Hard (+50/+100/+200), then answer within 10 s (real time). The battle runs at half speed while the quiz is open. 3 correct in a row gives +20% until a miss. A wrong answer or timeout shows the explanation for 2 s and locks the button for 5 s. Questions come from the stage's chapter and never repeat within a stage.

- Phones (landscape only):
  - On a touch screen held upright, a "Turn your phone sideways to play" screen covers the game (`style.css`) and `game.js` pauses the game loop until the phone is turned.
  - `index.html`: no browser pinch-zoom of the page, full screen around the notch, home-screen app meta tags. `style.css`: no pull-to-refresh or text selection, `touch-action: none` on the game, game box kept clear of the notch.
  - Title page: Full screen button (only where the browser supports it, so not on iPhone Safari). It also asks the phone to lock to landscape.
  - Battle zoom buttons are bigger (64×52) so they are easy to tap.

- Accounts (`js/auth.js`) and account saves (`js/cloudSave.js`):
  - The player must sign in with Google before playing. Until then `TitleScene` shows only the sign-in button (the same button creates a new account). Needs internet at the title screen; a battle keeps working if the connection drops.
  - Only the Project URL and publishable key are in the code. The Google Client Secret lives only in the Supabase dashboard (project `last-signal`, Seoul).
  - Allowed return addresses (Supabase → Authentication → URL Configuration): `127.0.0.1:5500`, `localhost:5500` and `test-lumina-theta.vercel.app`. A new web address must be added there.
  - Table `saves` (`supabase/saves.sql`): one row per player, `data` = `{ player, deck }`. Row Level Security: players only reach their own row.
  - `savePlayer` / `saveDeck` save in the browser first, then call `saveChanged()`, which uploads half a second later and retries every 10 s. New saved data must go through these two functions, or be added to `PARTS` in `cloudSave.js`.
  - Each upload raises `version`. If another device saved in between, uploading stops and the title screen asks which save to keep. Progress made before accounts existed moves into the account at the first sign-in.
  - Sign out uploads what is left first, then clears the browser's copy. It refuses if the upload fails.
  - **Temporary exception to the rule in §2:** the browser still writes shards and the roster itself, so a player could cheat. Move summons and rewards to server functions before a wide release.

- New-player tutorial and ownership (`js/player.js`, `data/tutorial.json`, saved in `localStorage` as `lastSignal.player` and copied to the account):
  - A new player owns only **Pebble and Kit Ampere** and starts with 3,000 Signal Shards (`gacha.json` → `startShards`).
  - Title → **Start tutorial** = Stage 0-1 "First Signal" (`type: "tutorial"` in `stages.json`: Spire 600 HP, 4 Rust Drones and 1 Frost Mutant). `BattleUIScene` shows a yellow tip box and a bobbing arrow; each tip waits for the action: welcome → ENERGY bar → deploy Pebble → open QUIZ → pick → answer → deploy Kit Ampere → destroy the Spire.
  - Winning it → **Continue: Genesis Pod** → a guided free first pull (at least Rare) → tutorial done; Start now opens Stage 1-1. The Genesis Pod button is greyed out until the tutorial battle is won.
  - Every stage win (tutorial included) adds the next 2 of the other 16 starters (`starterUnlocks` order: Volt Boxer, Parabola, Torch Rhee, ...) and saves the stage's Signal Shards. The result screen shows who joined. A new Echo goes straight into the deck if there is a free slot.
  - Start over as a new player: in the browser console, `['player', 'deck', 'sync'].forEach((part) => localStorage.removeItem('lastSignal.' + part))`, then reload (delete your row in the Supabase `saves` table first).

- Genesis Pod (`SummonScene`, `js/gacha.js`, `data/gacha.json`, GAME_DESIGN.md §7):
  - Pool: only the 40 Echoes with `"unlocked": false`. Rates 52 / 33 / 12 / 2.7 / 0.3 %, Legendary guaranteed on the 80th pull without one (Legendary or Ancient resets it), every 10-pull has an Epic or better, duplicates give Echo Fragments (5 / 10 / 20 / 50 / 80). Rates window on the screen.
  - Buttons: Free pull (1 per day), Pull ×1 (300 shards), Pull ×10 (3,000). The pull is paid, rolled and saved before the animation starts.
  - Reveal, per pull: shards fly into the Pod → radar sweep in the rarity's color (grey, blue, purple, gold, rainbow) → lock-on (Legendary+: screen shake, menu music stops) → the silhouette is built in 1–5 layers → Legendary/Ancient: glass cracks, white flash and a name banner → reveal card (picture, rarity, role, science idea, first words, NEW or +fragments). 10-pulls end with a summary of all 10.
  - Skip skips everything except a NEW Legendary or Ancient (the first one always plays in full).
  - No sound effects or intro videos yet; the Pod and effects are drawn with Phaser shapes, particles, tweens, camera shake/flash and WebGL glow.

- Deck (`TitleScene` → `DeckScene`):
  - `battle.json`: `deckSize` = 5 (GAME_DESIGN.md §8 starts at 5, later up to 8). Until the player saves a deck, the deck is their owned Echoes in the order they got them.
  - Deck screen: 5 slots on top and the Echoes the player owns below, 18 per page (◀ ▶ under the cards when there is more than one page). Tap an Echo to add or remove it (tap a slot to remove). A full deck shows a message; at least 1 Echo is needed to save. Pointing at an Echo shows its stats, trait bonus and whether it can hit AERIAL.
  - The deck is saved in the registry and `localStorage` (`lastSignal.deck`), and copied to the account. `loadDeck()` drops Echoes the player doesn't own and duplicates, and cuts it to `deckSize`.
  - The title page shows the current deck's pictures.

- `ResultScene` (launched by `BattleScene.endBattle()` over the frozen battle):
  - Stars: clear · Ark above 50% HP · stage challenge (`challenge` in `stages.json`, now "clear in under 2:00"). Earned stars pop in one by one.
  - Stats: time, enemies defeated, Echoes deployed, quiz correct/answered and energy earned.
  - Win shows `rewards` and a loss shows `lossRewards`. Only Signal Shards are saved; the rest is display only for now.
  - A loss shows up to 3 tips: enemy traits no deck Echo counters (`traits` in `enemies.json`), low quiz accuracy, too few deploys.
  - Retry restarts the stage, and Title goes back to the title screen.

- Music (`assets/audio/`, loaded in `BootScene`):
  - Battle: `battle_theme.wav` (`bgm-battle`, made by `tools/make_battle_theme.py`) loops in `BattleScene` and fades out when the battle ends.
  - Menus: `menu_theme.mp3` (`bgm-menu`) plays on the Title and Deck screens and keeps going between them (`js/music.js`); it stops when a battle starts. Made with ACE-Step 1.5 (`tools/make_ost_acestep.py`, seed 7); `ost_science_march_seed7.wav` is the full-quality original.

### Next Up
- Move summons and rewards to Supabase server functions (the save itself is already there) (GAME_DESIGN.md §12). Featured banners, Echo Fragments use (Ascension), sound effects and Legendary intro clips for the Pod.
- Put the 40 new Nullborn into new stages. Stage 1-1 may be hard with only the first few starters: playtest.
- Playtest Stage 1-1 now that it has 10 enemy types; it may be too hard for a first stage. Later, move some enemies to new stages once a stage select exists.
- Echo skills, `area` attacks and healing (the new Echoes' skills are text only for now; Medic Osmo has 0 ATK until healing exists).
- More Chapter 1 questions: there are only 15, so a long stage can run out (shown as "0 left").
- Later: Reactor Upgrade (spend energy to raise max energy and quiz rewards).

> **Update this section every time we finish something.**
