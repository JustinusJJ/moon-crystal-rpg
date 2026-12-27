# The Moon Crystal: guide for AI agents

A short RPG Maker-style browser game: top-down maps, villagers, message windows, random encounters and side-view party battles. Plain JavaScript modules on a canvas, with no framework, dependencies or build step. The ground, room walls and floors, and effects are drawn in code; portraits, walking characters, village buildings, trees, items and furniture, monsters, heroes in battle, battle backgrounds and the title screen are images. "RPG Maker-style" describes the look and feel; the project does not use RPG Maker.

See `README.md` for the controls and folder overview.

- `docs/STORY.md`: the full story, its clues and the story rules. Read it before changing dialogue, scenes or the Journal.
- `docs/CHARACTERS.md`: each hero's archetype, skills, personality and voice. Read it before writing a hero's lines or changing skills, stats or equipment.
- `docs/ART_GUIDE.md`: matching rules, style, image sizes and prompts. Read it before making or changing art, and update it before changing how large images are shown.

## Commands

| Task | Command | Notes |
| --- | --- | --- |
| Play | `python3 -m http.server`, then open http://localhost:8000 | Opening `index.html` directly does not work: browsers block modules on `file://` |
| Test | `node tests/run.js [games] [first game]` | Node 18+. Checks the maps, data, images, music, old saves and battle rules, then a bot plays the game (default 10 games), both carefully and carelessly. To compare balance, run several processes with different first games at once |

Run the tests after every change to `js/`. They use a fake canvas and no sound, so also look at visual changes in a browser.

## Working rules

- Do not add `Co-Authored-By` lines to commit messages.
- Commit or push only when the user asks.
- Keep the project free of dependencies and build steps unless the user agrees to add one.
- Update this file and `README.md` when a change makes them wrong.

## How the code works

- **State:** `game` in `js/state.js` holds everything shared. Only `game.state` is saved, so keep it plain data.
- **Saves:** `js/saves.js` stores JSON in `localStorage` with a version number. When the shape of `game.state` changes, raise `SAVE_VERSION` and add an entry to `UPGRADES`. Slot 0 is the autosave, and 1 to 3 belong to the player. Story code calls `autosave()`, which respects the player's setting, never `save()`. Volume and autosave are in `js/settings.js`, outside the saves. `tests/old-saves.json` holds real saves from older releases: add to it, but never edit the existing ones.
- **Loop:** `js/main.js` calls `tick()` 60 times a second and `draw()` every frame. Durations are counted in ticks.
- **Events are async functions:** story code reads top to bottom, for example `await msg('Elder Oswin', 'Hello')`, then `await choose([...], { tag })`, `await fade(1, 14)` or `await battle(['slime'])`. `msg` with an empty name shows no name box. `choose` returns the index, or -1 if cancelled. `battle` returns `'win'`, `'escape'` or `'lose'`; after `'lose'` the player is already back at the title screen, so stop the event.
- **Windows:** `ui` in `js/ui/windows.js` is a stack. The top window gets the input, and the map does not accept input while a window is open or `game.busy` is true. Start events with `run(fn)`, which sets `busy`.
- **Journal:** `js/data/journal.js` holds Arin's notes, `js/journal.js` records what the player has seen (`game.state.journal`), and `js/ui/book.js` draws the book. `msg` adds a person when they first speak, `enterMap` a place and battles a monster. A page is marked "new" whenever its text has changed.
- **Staging:** `js/scenes/staging.js` moves people during a scene: `appear`, `leave`, `walkTo`, `faceArin` and `personOnMap`. `talk(name, lines)` in `js/maps/talk.js` gives a villager several lines that change with the story.
- **Screen:** 816x624, on a canvas with two real pixels for each of those (`DENSITY` in `js/ui/draw.js`), so all code keeps using 816x624. Maps are laid out in tiles of 48, which the camera (`ZOOM` in `js/scenes/map-view.js`) enlarges to 54. Map art has 36 pixels per tile, so each of its pixels covers exactly 3 real pixels; keep that a whole number when changing the zoom. Battle art is shown at twice its size. Sizes in `SCENERY` and the code-drawn scenery still use 24 pixels per tile; images may have that size or 1.5 times as much, which is the new standard.
- **Circular imports:** modules import each other in circles (maps, battle, title). This is safe only while top-level code avoids using imported `const` values across a circle. Event handlers used in map objects must therefore be `function` declarations, not `const` arrow functions.

## Story state

`js/data/quests.js` lists every quest and its steps, and `game.state.quests` stores the current step of each. Use `questAt`, `questReached` and `setQuest` from `js/quests.js`; they throw an error on a misspelled step.

The game is finished: one main quest, `crystal`, with the steps `start`, `find` (accepted, and Mira has joined), `return` (crystal recovered), `release` (the Elder has told the truth, and Arin carries the crystal to the pond) and `done` (the light is back in the moon). The ending is `js/scenes/ending.js`; afterwards players can keep exploring. The forest has no monsters from `return` on, and the cave has none while Arin carries the crystal. `game.state.flags` records opened chests (`f1`-`f3`, `c1`, `c2`), the defeated golem (`boss`), Mira's light (`light`), the scene at the cave entrance (`caveSeen`), the number of street lamps that are lit (`lamps`) and the full moon (`moon`).

It is always night in the village and forest. `drawNight` in `js/scenes/map-view.js` adds a circle of light around Arin: small with Mira's light, large while the party carries the crystal. In a scene, `holdsLight` on an actor puts it around them instead. The full moon makes the whole night brighter, and `drawMoonOnWater` mirrors it in the pond.

Route: home -> elder -> (shop) -> forest -> cave -> golem -> crystal -> elder -> pond -> the end.

## Adding content

**Area:** create `js/maps/<name>.js`, list it in `js/maps/index.js`, and add exits in both directions.

- `tiles`: strings of equal length. The legend and the walkable tiles are in `js/maps/index.js`; the art is in `js/art/ground.js` and `js/art/scenery.js`.
- `out`: the tile assumed beyond the map's edges.
- `exits`: `[x, y, targetMap, targetX, targetY, direction]`. Do not land the player on another exit.
- `events`: `{ x, y, sprite, dir, wander, when, act }`. All but `x`, `y` and `act` are optional. An event blocks its tile while `when()` is true or missing. `sprite` is a key of `SPR` in `js/art/sprites.js`, or a function returning one.
- `troop`: optional key of `TROOPS`, which turns on random encounters. `dark: true` limits the player's view. `safe`: optional function; while it returns true, there are no encounters and no darkness.
- `night`: optional function; while it returns true, the map is dark as described above. `onArrive`: optional async function, run each time the player walks in, for scenes. Use a flag to show a scene only once.
- `name`: shown for about three seconds whenever the player arrives.
- `scenery`: list (it can be empty) of `[kind, x, y]`, where `x, y` is the lower left tile and `kind` a key of `SCENERY` in `js/art/scenery.js`. Trees (`#`), bookcases, beds, tables and counters are placed by their tiles, so the list is for everything else. Scenery is only what the player sees: `tiles` decide where they can walk, so put the solid tile `p` under props, and `r`, `w`, `o` and `d` under houses. A kind with a `glow` lights up its surroundings.
- Look, all optional: `floor` chooses how `js/art/ground.js` paints the ground: `forest`, `cave`, `room`, or a meadow by default. `trees` lists the kinds used for `#` tiles, `furniture: { K: 'ware-shelf' }` replaces the piece for a tile, `rug: [color, x, y, width, height]` lies on a room's floor, `bath: [x, y, width, height]` gives part of a room a tiled floor, and `leaves` and `mist` turn on those effects.
- Houses have a main room, a bedroom and a bathroom (`js/maps/bathroom.js`). Every villager has a bed; only Arin's own bed lets the player rest.
- `moon`: optional `[x, y]`, the middle of the water that mirrors the moon. `lit`: optional function `(x, y)`; whether the street lamp there is burning.
- `music`: a key of `SONGS` in `js/data/songs.js`, where the note format is explained. Battles choose `battle` or `boss` themselves.
- `backdrop`: the battle background, a key of `BACKDROPS` in `js/art/backdrops.js`.
- `chest(id, x, y, item, count)`: use a new `id` for every chest, because it is the save flag.

**Journal page:** every new person, map, enemy and quest needs one: `PEOPLE` (its `name` is the name used in `msg`; its key is the id in saves and portrait files, so never rename it), `PLACES` and `MONSTERS` in `js/data/journal.js`, and `after` in `js/data/quests.js`. Update older pages when the story changes what Arin knows. Arin writes them, so follow Arin's voice in `docs/CHARACTERS.md`, and leave clues instead of explanations.

**Enemy:** add stats to `ENEMIES`, art with the same key to `MON` in `js/art/monsters.js`, and use it in `TROOPS`.

**Battle scene:** `js/scenes/battle.js` holds the rules, `battle-stage.js` the positions, poses and movement, `battle-effects.js` the slashes and magic, and `battle-view.js` draws it all. Enemies stand on the left, heroes on the right. A hero with a quarter of their HP or less kneels. Every hero in `HEROES` needs a look in `js/art/battlers.js`; an image listed as `heroes/<id>` replaces it.

**Battle rules:** skills can have an `element` (`fire` or `ice`), and enemies can list elements under `weak` (1.5 times damage) and `resist` (half damage). Skills and enemies can cause a status with `status: { id, chance }`; the effects are in `js/data/statuses.js`. A skill with `cover: true` makes the hero guard and take the hits aimed at one ally. Heroes with `heat: true` build up Heat with attack spells and use it by healing (`js/heat.js`). No skill or enemy in the game causes a status, but the rules for poison and slow work and are tested.

**Image:** follow `docs/ART_GUIDE.md`, save it in `assets/` and list it in `js/art/images.js`. Portraits are matched to the speaker's id in `PEOPLE`, walking sheets (`characters/`) to the sprite, `scenery/` images to the kind in `SCENERY`, and monsters to the enemy id; backgrounds are set in `js/art/backdrops.js`. Code-drawn art is used when an image is missing, so every enemy still needs an entry in `MON`, and every person one in `PEOPLE` in `js/art/sprites.js`.

**Item or skill:** add it to `js/data/`. Goods for sale are listed in `SHOP`. Heroes learn the skills listed in `js/data/heroes.js`, as `[skill, level]`, and start at their `level` there.

**Quest:** add it to `js/data/quests.js` with a text for each step, which the player sees in the Journal, and `after`, shown once it is completed. Start it with `setQuest(id, firstStep)` and finish it with `setQuest(id, 'done')`. Do not rename released steps, because saves store the names.

**Main story or route:** update `GOALS` and `CHESTS` in `tests/bot.js`, or the bot will get stuck. New `choose` menus need a `tag` and a case in the bot's `useMenu()`; it cancels menus it does not know.

## Current limits

These are hardcoded and need changing before the game can grow past them:

- The menu and battle screens fit up to three heroes. Battles fit up to four enemies.
- There are no touch or gamepad controls.
