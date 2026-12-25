# Art guide

How to make images for The Moon Crystal, for people and for AI agents that can generate images. All paths are relative to the project folder.

## Generated or code-drawn?

| Generated images | Drawn in code (`js/art/`) |
| --- | --- |
| Portraits, monsters, hero battle sheets, battle backgrounds, title screen, buildings, trees | Ground, walking characters, small props, effects, windows |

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
| House | 112x100 | 224x200 | `assets/scenery/` | Transparent |
| Shop | 136x100 | 272x200 | `assets/scenery/` | Transparent |
| Tree | 48x56 | 96x112 | `assets/scenery/` | Transparent |
| Hero battle sheet | 288x288 (3x3 poses of 96x96) | 192x192 per pose | `assets/heroes/` | Transparent |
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

In battle, enemies stand on the left and heroes on the right, with their feet between 56 and 76 percent of the way down, so that area must be open ground. Windows cover the two upper corners and the bottom 8 percent. Keep important details out of the covered parts.

## Hero battle sheets

Each hero has one image with nine poses. The code-drawn sheets in `js/art/battlers.js` show the expected layout.

| | Left | Middle | Right |
| --- | --- | --- | --- |
| Top | Idle: relaxed, weapon low | Ready: weapon drawn back | Attack: lunging, weapon forward |
| Middle | Cast: weapon raised, eyes closed | Guard: weapon held in front | Hurt: knocked backward |
| Bottom | Weak: on one knee, exhausted | Knocked out: lying down, head to the left | Victory: weapon held high |

- The hero faces **left** in every pose, seen from the side and slightly from the front.
- Standing heroes are about 60 pixels tall in their 96x96 cell. The feet touch the bottom of the cell, 5 pixels above its edge, and are centered. Nothing crosses into another cell.
- Size, hair, clothing and weapon are identical in all nine poses.
- Generate all nine poses in one image, so the hero stays the same. Then cut them out and place each one in its cell by its feet. Redo the whole sheet if one pose looks like a different person.

**Arin:** `assets/heroes/arin.png`, with `assets/portraits/arin.png` as the reference

> Sprite sheet of one young adult swordsman for a side-view battle, nine poses in an even 3x3 grid, facing left in every pose. Compact heroic proportions, about three heads tall. Tousled chestnut-brown hair (#8a4b23), royal blue tunic (#2f62b8) with gold trim (#e0b64a), blue cape, brown boots, steel sword with a gold guard. Top row: relaxed with the sword low; sword drawn back, ready to strike; lunging forward with the sword extended. Middle row: sword raised and eyes closed; guarding with the sword upright in front; knocked backward in pain. Bottom row: exhausted on one knee, leaning on the sword; lying unconscious on the ground with the head to the left; victorious with the sword held high. Same character, size and clothing in every pose, generous empty space between poses, no grid lines, no ground, no shadow. Flat solid #ff00ff background.

**Mira:** `assets/heroes/mira.png`, with `assets/portraits/mira.png` and the finished Arin sheet as references

> Sprite sheet of one young adult mage for a side-view battle, nine poses in an even 3x3 grid, facing left in every pose. Compact heroic proportions, about three heads tall. Long rose-pink hair (#c94f7c), pale lavender-white robe (#f0e6f5) with violet trim (#8a5fc0), simple wooden staff with a violet orb. Top row: relaxed with the staff low; staff drawn back, ready to strike; stepping forward and swinging the staff. Middle row: casting a spell with the staff raised and eyes closed; guarding with the staff upright in front; knocked backward in pain. Bottom row: exhausted on one knee, leaning on the staff; lying unconscious on the ground with the head to the left; victorious with the staff held high. Same character, size and clothing in every pose, generous empty space between poses, no grid lines, no ground, no shadow. Flat solid #ff00ff background.

## Buildings and trees

The map is seen from the front and slightly above. The code-drawn versions in `js/art/scenery.js` show the size and layout. The bottom edge of the image is the ground line, and there is no shadow, because the game draws it.

Players walk into the doors, so the door must be in the right place:

| File in `assets/scenery/` | Door, measured from the left |
| --- | --- |
| `house-elder.png`, `house-arin.png`, `house-rosa.png` (straw-yellow roof, `#b98a34`), `guard-post.png` (slate-blue roof, `#566680`) | Center at 68 of 112 pixels, about 22 wide and 27 tall |
| `shop.png` | Center at 68 of 136 pixels, about 22 wide and 27 tall |
| `tree-1.png`, `tree-2.png`, `tree-3.png` | No door; the trunk is centered |

**The Elder's house:** `house-elder.png`

> A small storybook village house for a top-down role-playing game map, seen straight from the front and slightly from above, so the large shingled roof fills the upper two thirds and the front wall the lower third. Violet roof (#6d4a9c), cream plaster walls (#ead9b5) with brown timber beams, grey stone base and chimney. One arched wooden door slightly right of the center, one flower-box window to its left, and a small gable with a golden crescent moon over the door. The home of a wise village leader. No ground, no shadow, no plants around it. Flat solid #ff00ff background.

**Arin's house:** `house-arin.png`

> The same kind of house, size and view as the reference image. Warm brick-red roof (#b0463c), cream plaster walls with brown timber beams, grey stone base and chimney. One plain wooden door slightly right of the center and one flower-box window to its left. Humble and cozy. No ground, no shadow, no plants around it. Flat solid #ff00ff background.

**The shop:** `shop.png`

> The same kind of house and view as the reference image, but wider. Teal roof (#2f7f86), a red and cream striped awning over a wooden door in the exact center, one flower-box window on each side, and a wooden sign with a picture of a pink potion bottle on the roof. No letters. No ground, no shadow, no goods around it. Flat solid #ff00ff background.

**Trees:** `tree-1.png`, `tree-2.png`, `tree-3.png`, with `assets/backgrounds/forest.png` as the reference

> One full round leafy tree for a top-down role-playing game map, seen from the front and slightly above, with a lush green crown in the style of the reference image and a short brown trunk. Upright and symmetrical enough to stand in a tight row. No ground, no shadow. Flat solid #ff00ff background.

## Review checklist

- [ ] The character is recognizable next to their map sprite: same hair and clothing colors
- [ ] All images look as if one artist made them
- [ ] Pixels are square and even, with no blurry or half-transparent edges
- [ ] The image is clear at its size in the game, not just when enlarged
- [ ] No stray text, extra fingers or cut-off parts
- [ ] Size, file name and folder match the table above

## Finished and planned images

- **Finished:** the portraits of Arin, Mira and the Elder, the battle sheets of Arin and Mira, all six Chapter 1 monsters, the forest and cave backgrounds, and the title screen.
- **Title screen rule:** its middle and lower center stay calm, because the game's title and menu go there. The "End of Chapter 1" card shows the same image, darkened.
- **Chapters 2-4:** see the characters and places in `docs/ROADMAP.md`. Write each new character's description here before generating it, so every image of them matches.

## Instructions for the image agent

1. Read this file and `AGENTS.md`.
2. Make only the images the user asks for, and save the finished files in the folders above. Do not replace finished images unless asked.
3. Do not change game code; adding images to the game is a separate step.
4. Go through the review checklist, and report anything that does not pass.
5. Do not commit until the user has approved the images.
