# The Moon Crystal: guide for AI agents

A short RPG Maker-style browser game: top-down maps, villagers, message windows, random encounters and front-view party battles. Plain JavaScript modules on a canvas, with no framework, dependencies, build step or image files. "RPG Maker-style" describes the look and feel; the project does not use RPG Maker.

See `README.md` for the controls and folder overview.

- `docs/ROADMAP.md`: planned work and the full story. Read it before adding features, areas or dialogue, and tick off finished items.
- `docs/ART_GUIDE.md`: style, image sizes and prompts. Read it before making or changing art.

## Commands

| Task | Command | Notes |
| --- | --- | --- |
| Play | `python3 -m http.server`, then open http://localhost:8000 | Opening `index.html` directly does not work: browsers block modules on `file://` |
| Test | `node tests/run.js [games]` | Node 18+. Checks the maps, then a bot plays full games (default 10) |

Run the tests after every change to `js/`. They use a fake canvas and no sound, so also look at visual changes in a browser.

## Working rules

- Do not add `Co-Authored-By` lines to commit messages.
- Commit or push only when the user asks.
- Keep the project free of dependencies and build steps unless the user agrees to add one.
- Update this file and `README.md` when a change makes them wrong.

## How the code works

- **State:** `game` in `js/state.js` holds everything shared. Only `game.state` is saved, as JSON in `localStorage` under `moon-crystal-save`, so keep it plain data. Saves have no version number: give new fields a fallback for older saves.
- **Loop:** `js/main.js` calls `tick()` 60 times a second and `draw()` every frame. Durations are counted in ticks.
- **Events are async functions:** story code reads top to bottom, for example `await msg('Elder', 'Hello')`, then `await choose([...], { tag })`, `await fade(1, 14)` or `await battle(['slime'])`. `msg` with an empty name shows no name box. `choose` returns the index, or -1 if cancelled. `battle` returns `'win'`, `'escape'` or `'lose'`; after `'lose'` the player is already back at the title screen, so stop the event.
- **Windows:** `ui` in `js/ui/windows.js` is a stack. The top window gets the input, and the map does not accept input while a window is open or `game.busy` is true. Start events with `run(fn)`, which sets `busy`.
- **Screen:** 816x624, with 48px tiles drawn from 16px art scaled up 3 times.
- **Circular imports:** modules import each other in circles (maps, battle, title). This is safe only while top-level code avoids using imported `const` values across a circle. Event handlers used in map objects must therefore be `function` declarations, not `const` arrow functions.

## Story state

`game.state.quest`: 0 = start, 1 = quest accepted and Mira has joined, 2 = crystal recovered. Random encounters happen only while it is 1. `game.state.flags` records opened chests (`f1`-`f3`, `c1`, `c2`) and the defeated golem (`boss`).

Route: home -> elder -> (shop) -> forest -> cave -> golem -> crystal -> elder -> ending.

## Adding content

**Area:** create `js/maps/<name>.js`, list it in `js/maps/index.js`, and add exits in both directions.

- `tiles`: strings of equal length. The legend and the walkable tiles are in `js/maps/index.js`; the tile art is in `js/art/tiles.js`.
- `out`: the tile assumed beyond the map's edges.
- `exits`: `[x, y, targetMap, targetX, targetY, direction]`. Do not land the player on another exit.
- `events`: `{ x, y, sprite, dir, wander, when, act }`. All but `x`, `y` and `act` are optional. An event blocks its tile while `when()` is true or missing. `sprite` is a key of `SPR` in `js/art/sprites.js`, or a function returning one.
- `troop`: optional key of `TROOPS`, which turns on random encounters. `dark: true` limits the player's view until the quest reaches 2.
- `chest(id, x, y, item, count)`: use a new `id` for every chest, because it is the save flag.

**Enemy:** add stats to `ENEMIES`, art with the same key to `MON` in `js/art/monsters.js`, and use it in `TROOPS`.

**Item or skill:** add it to `js/data/`. Goods for sale are listed in `SHOP`. Heroes learn the skills listed in `js/data/heroes.js`, as `[skill, level]`.

**Main story or route:** update `goal()` and `CHESTS` in `tests/bot.js`, or the bot will get stuck. New `choose` menus need a `tag` and a case in the bot's `useMenu()`; it cancels menus it does not know.

## Current limits

These are hardcoded and need changing before the game can grow past them:

- The battle and menu layouts fit two heroes, and battles are designed for one or two enemies.
- The cave's battle background and exit tile are tied to the map id `cave` (`js/scenes/battle.js`, `js/art/tiles.js`).
- `quest` is a single number, so side quests need their own flags or a proper quest structure.
- There is one save slot, no background music, and no touch or gamepad controls.
- Balance is on the easy side: the test bot rarely loses.
