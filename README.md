# The Moon Crystal

A short RPG Maker-style adventure that runs in your browser. Explore the village, forest and cave, team up with Mira the mage, and win back the stolen Moon Crystal in turn-based battles.

The prologue is complete, and you can keep exploring after it ends. More chapters are planned.

![Arin walking through Hearthwick Village](screenshot.png)

## Play

There is nothing to install or build, but the game has to be served by a local web server, because browsers block JavaScript modules in files opened directly.

1. In the project folder, run:
   ```bash
   python3 -m http.server
   ```
2. Open <http://localhost:8000> in a modern browser.

## Controls

The game is played with the keyboard.

| Key | Action |
| --- | --- |
| Arrow keys / WASD | Move |
| Z / Enter / Space | Talk, confirm (hold to speed up battles) |
| X / Esc | Open menu, go back |
| Shift | Dash |
| M | Mute |

The menu holds Arin's Journal: quests (active and completed), and notes on people, places and monsters that change with the story. Save and load there too, in three slots. The game also autosaves when you move between maps. Settings has the music and sound volume, and can turn the autosave off. Saves and settings are stored in your browser.

## Project structure

The game is plain JavaScript. Its music, sound effects and part of its art are made in code; the images were generated with Codex.

| Path | Contents |
| --- | --- |
| `js/main.js` | Startup and game loop |
| `js/state.js`, `js/saves.js` | Current progress; saving and loading |
| `js/party.js`, `js/quests.js`, `js/statuses.js` | Hero stats, healing and equipment; quest progress; poison and slow |
| `js/input.js`, `js/timing.js` | Keyboard; waiting and fading |
| `js/audio.js`, `js/music.js` | Sound effects; background music |
| `js/data/` | Items, heroes, skills, enemies, statuses, quests and songs |
| `js/maps/` | One file per area: tiles, exits, characters and story events |
| `js/scenes/` | Title, map, battle, menu, Journal, settings and shop |
| `js/ui/`, `js/art/` | Windows and text; tiles, characters, monsters, backgrounds and image loading |
| `assets/` | Portraits, walking characters, buildings, trees, monsters, hero battle poses, battle backgrounds and the title screen |
| `tests/` | Map, image, music, save and battle checks, and a bot that plays the prologue |

To add areas, enemies, quests or art, see `AGENTS.md`. Planned work is in `docs/ROADMAP.md` and the heroes are described in `docs/CHARACTERS.md`; both contain story spoilers.

It is not made with RPG Maker and does not open in its editor.

## Test

With Node.js 18 or newer:

```bash
node tests/run.js
```

The bot follows the story chapter by chapter. If you change the main quest, update `GOALS` in `tests/bot.js` to match.
