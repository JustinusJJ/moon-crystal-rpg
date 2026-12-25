# Art guide

How to make images for The Moon Crystal, for people and for AI agents that can generate images. All paths are relative to the project folder.

## Generated or code-drawn?

| Generated images | Drawn in code (`js/art/`) |
| --- | --- |
| Portraits, monsters, battle backgrounds, title screen | Map tiles, walking characters, props, effects, windows |

Tiles must join seamlessly and walking characters must match in every frame, which image generators do poorly.

## Style

- 16-bit era pixel art: crisp square pixels, clear shapes, limited colors, no blur or smooth gradients.
- Light from the upper left. Dark purple-black outlines (`#1c1628`) instead of pure black.
- Warm, storybook fantasy: friendly villages, eerie but not gory monsters.
- No text, logos, borders, signatures or watermarks in an image.
- Original designs only. Do not imitate a named artist, game or existing character.

| Use | Colors |
| --- | --- |
| Grass and trees | `#5ba84c` `#6dbb5a` `#2f7d4a` `#23603a` |
| Paths and wood | `#d3b27a` `#b98652` `#6b4526` |
| Night and windows | `#0b0d2b` `#222c62` `#3b3f86` |
| Cave stone | `#3a3548` `#4f4962` `#665f7c` |
| Moonlight and crystal | `#fdf3cf` `#bff0ff` `#6fb8f0` |
| Shadow magic | `#4a4560` `#6a6388` `#b06aff` |

## Files

| Type | Final size | Shown at | Folder | Background |
| --- | --- | --- | --- | --- |
| Portrait | 96x96 | 192x192 | `assets/portraits/` | Transparent |
| Monster | 96x96 | 192x192 | `assets/monsters/` | Transparent |
| Boss | 160x160 | 320x320 | `assets/monsters/` | Transparent |
| Battle background | 408x312 | 816x624 | `assets/backgrounds/` | Solid |
| Title screen | 408x312 | 816x624 | `assets/backgrounds/` | Solid |

Everything is shown at exactly twice its size, so all generated art has the same pixel size on screen.

- PNG files with lowercase names that match the game's ids, such as `golem.png`. Expressions add a suffix: `mira-happy.png`.
- Generators usually produce large images. Save the originals in `assets/raw/` and do not commit them.
- To finish an image: crop it, remove the background, shrink it to the final size with nearest-neighbor scaling, and reduce it to about 32 colors (64 for backgrounds). Edges must be fully solid or fully transparent.
- If the tool cannot make transparent images, ask for a flat `#ff00ff` background and remove it afterwards. The prompts below assume this.

## Adding an image to the game

List it in `js/art/images.js`. The tests check that listed files exist and have the right size.

## Prompts

Add this to the start of every prompt, and give the generator one or two finished images from `assets/` as a style reference:

> 16-bit era pixel art for a fantasy role-playing game. Crisp square pixels, limited color palette, clean dark purple outlines, light from the upper left. Original design. No text, no border, no watermark.

The prompts below made the first five images, which set the approved style. They are finished: use them as examples for new prompts, and do not generate them again unless the user asks.

**1. Arin:** `assets/portraits/arin.png`

> Square head-and-shoulders portrait of a young adult swordsman, facing slightly to the right. Short chestnut-brown hair (#8a4b23), royal blue tunic (#2f62b8) with gold trim (#e0b64a), a sword hilt visible behind one shoulder. Determined, kind expression. Flat solid #ff00ff background.

**2. Mira:** `assets/portraits/mira.png`

> Square head-and-shoulders portrait of a young adult mage, facing slightly to the right. Long rose-pink hair (#c94f7c), pale lavender-white robe (#f0e6f5) with violet trim (#8a5fc0), a simple wooden staff beside one shoulder. Clever, warm expression. Flat solid #ff00ff background.

**3. The Elder:** `assets/portraits/elder.png`

> Square head-and-shoulders portrait of an elderly village leader, facing slightly to the right. White hair and a full white beard (#e3e3e8), deep purple robe (#7a4fa0) with gold trim (#e0b64a). Gentle, but tired, as if hiding a worry. Flat solid #ff00ff background.

**4. Shadow Golem:** `assets/monsters/golem.png` (boss size)

> Full-body front view of a huge stone golem, an ancient temple guardian corrupted by shadow. Cracked grey-violet stone (#4a4560, #6a6388), worn crescent moon carvings, massive fists, glowing red eyes, and a glowing violet core (#b06aff) in its chest. Imposing and a little sad. Whole body visible, feet at the bottom edge, no ground or shadow. Flat solid #ff00ff background.

**5. Whisper Forest:** `assets/backgrounds/forest.png`

> Wide 17:13 battle background of a forest clearing, seen from eye level. Pale blue sky at the top, a row of round deep-green trees across the middle, and an open, plain grassy clearing (#5ba84c) filling the lower 58 percent. Low detail in the center, where monsters will stand. No characters or animals.

The game covers the top 10 percent and the bottom 34 percent of a background with windows, and monsters stand with their feet about 62 percent of the way down. Keep important details out of the covered parts.

## Review checklist

- [ ] The character is recognizable next to their map sprite: same hair and clothing colors
- [ ] All images look as if one artist made them
- [ ] Pixels are square and even, with no blurry or half-transparent edges
- [ ] The image is clear at its size in the game, not just when enlarged
- [ ] No stray text, extra fingers or cut-off parts
- [ ] Size, file name and folder match the table above

## Finished and planned images

- **Finished:** the portraits of Arin, Mira and the Elder, all six Chapter 1 monsters, the forest and cave backgrounds, and the title screen.
- **Title screen rule:** its middle and lower center stay calm, because the game's title and menu go there. The "End of Chapter 1" card shows the same image, darkened.
- **Chapters 2-4:** see the characters and places in `docs/ROADMAP.md`. Write each new character's description here before generating it, so every image of them matches.

## Instructions for the image agent

1. Read this file and `AGENTS.md`.
2. Make only the images the user asks for, and save the finished files in the folders above. Do not replace finished images unless asked.
3. Do not change game code; adding images to the game is a separate step.
4. Go through the review checklist, and report anything that does not pass.
5. Do not commit until the user has approved the images.
