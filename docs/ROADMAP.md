# Roadmap

Plan for growing The Moon Crystal from its prologue into a full game with three more chapters, about four times its current length. **Contains story spoilers.**

Tick items off as they are finished. Names marked (working name) can still change. Image work follows `docs/ART_GUIDE.md`.

## Where things stand

Phases 1 and 2 are finished: the prologue is complete, with all its art. Chapter 1 is next.

## Order of work

1. Art trial: five generated images, to settle the style
2. Phase 1: foundations
3. Phase 2: art upgrade for the prologue
4. Phase 3: Chapters 1, 2 and 3, finished and released one at a time
5. Phase 4: more portraits and expressions, alongside the chapters

The game must stay playable from start to finish after every step, and `node tests/run.js` must pass.

## Art trial

- [x] Generate the five trial images in `docs/ART_GUIDE.md`
- [x] Load images from `assets/`, falling back to the code-drawn art when one is missing
- [x] Show portraits in message windows; characters without one keep today's window
- [x] Compare with the current art and agree on the style before making more

## Phase 1: Foundations

- [x] **Quests:** replace the single `quest` number with named quests and steps, so side quests are possible
- [x] **Saves:** add a version number and convert prologue saves
- [x] **Party:** fit three heroes in the menu and battle screens, and add a Quests page to the menu
- [x] **Battles:** support up to four enemies, status effects and elemental weaknesses
- [x] **Areas:** let each map choose its battle background and music, removing the special cases for `cave`
- [x] **Chapters:** continue the story after the prologue instead of returning to the title
- [x] **Tests:** teach the bot to follow quests, and test each chapter separately so runs stay short

## Phase 2: Art upgrade

- [x] **Village (code-drawn):** smooth edges for paths and water, a different house for each owner, larger trees, props such as fences and lamps
- [x] **Forest (code-drawn):** the same upgrade, with pines, rocks, a cliff around the cave mouth and drifting leaves
- [x] **Cave and house interiors (code-drawn):** the same upgrade, with rock walls, glowing crystals, furniture and candlelight
- [x] **Homes for everyone:** bedrooms and bathrooms in every house, plus Rosa's house and the guard post
- [x] **Buildings (generated):** all five in the village
- [x] **Trees (generated):** three trees, a pine and a bush
- [x] **Walking characters (generated):** first version of all nine prologue characters
- [x] **Walking characters, second version:** 60 pixels tall, the same size and look as the battle sprites
- [x] **One pixel size:** the ground and all scenery images at 36 pixels per tile, to match the characters
- [x] **Camera:** maps show about 15 by 11 tiles, with every person drawn at three quarters of their battle size
- [x] **Village and forest items (generated)**
- [x] **Cave items (generated)**
- [x] **Beds, shelves, kitchen and fireplace (generated)**
- [x] **Bathroom, shop counter, windows and small furniture (generated)**
- [x] **Map golem:** uses the battle image
- [x] **Monsters (generated):** all six prologue enemies
- [x] **Battle backgrounds (generated):** forest and cave
- [x] **Title screen (generated)**
- [x] **Battle scene (code-drawn):** side view with animated heroes, a low-health pose, portraits next to HP and MP, menus in the corner
- [x] **Hero battle sheets (generated):** Arin and Mira
- [x] **Battle effects (code-drawn):** slashes, fire, ice, healing
- [x] **Map effects (code-drawn):** drifting leaves, cave mist, light from crystals, candles and the fireplace

## Phase 3: New chapters

Each chapter needs its maps, enemies, boss, equipment, one or two side quests, music and a full test playthrough.

- [x] Prologue changes (see below)
- [x] Give Arin and Mira their own battle mechanics, Cover and Heat (see `docs/CHARACTERS.md`), and rebalance the prologue
- [x] Journal with quests, people, places and monsters; three save slots; volume and autosave settings
- [ ] Chapter 1: The Broken Tide
- [ ] Chapter title cards: "Chapter 1: The Broken Tide" appears when Arin first leaves for the coast, and later chapters open the same way
- [ ] Chapter 2: The Silent Mountain
- [ ] Chapter 3: The Moon Temple
- [ ] Difficulty setting; the current game is on the easy side

## Phase 4: Portraits

- [x] Arin, Mira and the Elder (part of the art trial)
- [ ] The ranger, the Keeper and other main characters
- [ ] Expressions for the heroes: happy, worried, angry

---

# Story

## Maybe later

Do not start on these unless the user asks.

- **Animations:** flickering fire in fireplaces, stoves and candles, and building doors that open and close (generated images, then playing them in the game). The rules are in `docs/ART_GUIDE.md`.

## The secret behind the game

Long ago, monsters came out of the dark, and the villages begged for protection. The Keepers of the Moon Temple drew light out of the moon and sealed it in the **Moon Crystal**, then split it into three shards so that three villages would be safe. Each village came to believe that its shard was the only Moon Crystal.

The shards protect the villages, but the moon has been fading ever since. The darker the nights become, the more monsters appear. The crystals are slowly causing the danger they protect against.

What this explains from the prologue:

- **The dark night:** the crystal lit Hearthwick, so nobody there knows a real night. Without it, only a thin, failing moon is left.
- **Wade's painting, Lily's thin shadow, the still pond:** the moon used to be much larger.
- **The Elder's house:** a scratched-out book title, and an Elder who looks away and warns Arin not to look into the crystal for long.
- **The crystal on the table:** its light drifts towards the window, because it wants to go home.
- **Monsters flee the crystal:** its moonlight drives them off, but only nearby.
- **The golem's "LIGHT... IS... MINE...":** it was a temple guardian sent to bring the light home, and it had been corrupted.

## Characters

The heroes' archetypes, skills, personalities and voices are in `docs/CHARACTERS.md`.

| Character | Role |
| --- | --- |
| **Arin** | Swordsman of Hearthwick. Wants to protect home, and must accept that doing so means giving up the crystal. Learned the sword from a mother who was the village guard, and who also trained Bram, the present guard. Now lives alone. |
| **Mira** | Mage of Hearthwick, and Arin's friend since childhood. Raised by the Elder on stories about the moon. Quick, stubborn, and sets things on fire by accident. Hurt most by learning that the Elder hid the truth. |
| **Elder Oswin** | Raised Mira. People say "the Elder" when they talk about him; only his name tag and old friends say Oswin. Knows that the crystal harms the moon. Kept quiet out of fear for the village. |
| **Kestrel** (working name) | Ranger from the harbor who joins in Chapter 1. Fast, with poison and slowing arrows. Distrusts crystals after what happened to the tide. |
| **Veyra** (working name) | The last Keeper, and the final boss. Began by wanting to heal the moon, but now wants to hold all its light. |

The villagers of Hearthwick. Arin has known them all his life, so they never introduce themselves: players learn the names from the name tags and from what the neighbors say about each other.

| Villager | Who they are |
| --- | --- |
| **Bram** | Guards the east gate, and lives at the guard post. Trained by Arin's mother. Dutiful and tidy, and takes everything seriously. |
| **Wade** | Fisherman, in no hurry about anything. Shares a house with Rosa and Lily. Owns his father's painting of the big moon. |
| **Tuck** | Keeps the shop. Cheerful, and always selling something. |
| **Rosa** | Has lived here for sixty years. Makes soup for everyone and notices who does not eat it. |
| **Lily** | A child who runs everywhere and asks the questions nobody can answer. |

The **messenger** from Tidefall is a stranger, so the name tag stays "Messenger". A name can come up on the road in Chapter 1.

## Prologue: The Stolen Light

Finished. The original game, with this new ending:

- After the crystal is returned, it flickers and dims. The Elder is frightened but avoids Mira's questions.
- "The End" becomes "End of the Prologue". The closing text must no longer say that the monsters are gone for good.
- A messenger arrives from the harbor: the sea has stopped moving.
- Monsters return to the forest and cave, and players can keep exploring until Chapter 1 is ready.

## Chapter 1: The Broken Tide

- **Places:** coast road, Tidefall harbor (working name), stranded ships, sea cave.
- **Story:** without a strong moon there are no tides, so the harbor's boats are stuck and food is running out. Kestrel guides the party through the sea cave to the harbor's own "Moon Crystal", which should not exist if Hearthwick has the only one.
- **Boss:** a second corrupted guardian. Its last words are a plea: "Bring... it... home."
- **Ends with:** two shards that glow when brought together, and point toward the mountain.

## Chapter 2: The Silent Mountain

- **Places:** snowy pass, Frosthollow village (working name), frozen archive.
- **Story:** the villagers never leave their shard's light, and the night outside has become deadly. The archive reveals what the Keepers did, and holds a letter from the Elder proving that he knew.
- **Boss:** the Archive Warden, which guards the truth.
- **Ends with:** Mira's quarrel with the Elder, the third shard, and Veyra's arrival. Veyra takes all three shards.

## Chapter 3: The Moon Temple

- **Places:** darkened Hearthwick, temple road, Moon Temple.
- **Story:** with every shard gone, the villages must defend themselves. People helped in earlier chapters and side quests come to their aid. The Elder admits the truth.
- **Boss:** Veyra, first as a Keeper, then transformed by the joined Moon Crystal.
- **Ending:** the party returns the light to the moon. The crystal turns to clear glass, the tide comes in, and the full moon rises over Hearthwick.

## Story rules

- Give clues before the reveal, and never let a character explain something they could not know.
- Every chapter changes what the player believes about the Moon Crystal.
- Keep messages short: one or two sentences per window.
- Show, do not tell. Nobody explains what everybody in the scene already knows. Use what people do, what stands in their houses, jokes and silences, and let the player work out the rest.
