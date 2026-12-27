# Art guide

How to make images for The Moon Crystal, for people and for AI agents that can generate images. All paths are relative to the project folder.

## Generated or code-drawn?

| Generated images | Drawn in code (`js/art/`) |
| --- | --- |
| Portraits, monsters, hero battle sheets, battle backgrounds, title screen, buildings, trees, walking characters, items and furniture | Ground, room walls and floors, effects, message windows |

Tiles must join seamlessly, which image generators do poorly. Code-drawn versions of the generated images stay in the game as a fallback.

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

## Matching rules

Every new image must look like part of the same game as the finished ones. These rules apply to all images. If another section or a prompt seems to disagree, ask the user.

**1. Follow the approved image.** Open the reference for the type before starting, and compare with it before finishing:

| Making | Reference |
| --- | --- |
| Walking sheet of a hero | The hero's own battle sheet and portrait |
| Walking sheet of anyone else | `characters/arin.png`, `mira.png` and `elder.png` for size, build, steps and finish, and the character's portrait if there is one |
| Battle sheet | The hero's portrait, and `heroes/arin.png` |
| Portrait | `portraits/arin.png` and `portraits/mira.png` |
| Monster | `monsters/slime.png`, or `monsters/golem.png` for a boss |
| Building, item, furniture, plant | The approved design in `assets/scenery/`, and `scenery/house-elder.png` or `scenery/tree-1.png` for pixel size, outline and amount of detail |

**2. One size for people.** The same person has the same size and build everywhere they appear at full length:

| | Pixels |
| --- | --- |
| Adult, standing, from hair to soles | 60 (57 to 62 for different people) |
| Lily | About 48 |
| Adult head, from the top of the hair to the chin | About 18 tall and 21 to 23 wide, so a body is a little over three heads tall |

**3. Same pixels.** Draw at the final size in the table under "Files". One pixel of the drawing is one pixel of the file: no larger blocks, no half pixels, no smoothing. Only a large generated original is shrunk, once, and then cleaned up by hand. Never enlarge or shrink a finished sprite to make another image; redraw it.

**4. Same finish.**

- Outline: 1 pixel, dark purple-black (`#1c1628` or very close), around the whole shape. Never pure black.
- At most 32 colors for each image, or 64 for backgrounds and portraits.
- Each material has a shadow, a middle and a light tone, with the light from the upper left.
- Same amount of detail as the reference: not simpler, not busier.

**5. Same person, same design.** The portrait decides the face, hair and outfit, the battle sheet decides the size and build, and the walking sheet follows both. Reuse the exact colors of the earlier image.

**6. Only the user approves.** An image is finished when the user says so, not when it passes the checks. Until then it is a draft, and no other image may be based on it.

**7. Test one first.** For a new type, size or style, make one image and let the user approve it in the game before making the rest. Do not choose a new size yourself: if one does not work, stop and ask. An agreed change goes into this guide before any new image is made.

**8. Compare at game size.** Put the new image beside its reference at the size shown in the game, on grass (`#5ba84c`). If it is clear which one is new, it is not finished.

## Files

| Type | Final size | Shown at | Folder | Background |
| --- | --- | --- | --- | --- |
| Portrait | 96x96 | 192x192 | `assets/portraits/` | Transparent |
| Monster | 96x96 | 192x192 | `assets/monsters/` | Transparent |
| Boss | 160x160 | 320x320 | `assets/monsters/` | Transparent |
| House | 168x150 | 252x225 | `assets/scenery/` | Transparent |
| Shop | 204x150 | 306x225 | `assets/scenery/` | Transparent |
| Tree, pine | 72x84 | 108x126 | `assets/scenery/` | Transparent |
| Bush | 48x42 | 72x63 | `assets/scenery/` | Transparent |
| Item or furniture | See "Items and furniture" | 1.5 times its size | `assets/scenery/` | Transparent |
| Walking sheet | 192x256 (3x4 frames of 64x64) | 96x96 per frame | `assets/characters/` | Transparent |
| Hero battle sheet | 288x288 (3x3 poses of 96x96) | 192x192 per pose | `assets/heroes/` | Transparent |
| Battle background | 408x312 | 816x624 | `assets/backgrounds/` | Solid |
| Title screen | 408x312 | 816x624 | `assets/backgrounds/` | Solid |

All art on the maps is shown at 1.5 times its size, and all art in battles at twice its size, so within each scene every pixel is equally large. On the maps, one tile is 36x36 pixels.

Portraits are 96x96 and shown at twice their size, like the art in battles. A finer 192x192 version is possible later, and the game already accepts it, but do not make one unless the user asks.

The first images in `assets/scenery/` were made for 24 pixels per tile (a house was 112x100) and look coarser than the characters. They have all been replaced. The game still accepts both sizes. Always use the sizes in this guide, not the size of an older file.

- PNG files with lowercase names that match the game's ids, such as `golem.png`. Expressions add a suffix: `mira-happy.png`.
- Generators usually produce large images. Save the originals in `assets/raw/` and do not commit them.
- To finish an image: crop it, remove the background, shrink it to the final size with nearest-neighbor scaling, and reduce it to at most 32 colors (64 for backgrounds and portraits). Edges must be fully solid or fully transparent.
- If the tool cannot make transparent images, ask for a flat `#ff00ff` background and remove it afterwards. The prompts below assume this.

## Adding an image to the game

List it in `js/art/images.js`. The tests check that listed files exist and have the right size.

## Prompts

Add this to the start of every prompt, and give the generator one or two finished images from `assets/` as a style reference:

> 16-bit era pixel art for a fantasy role-playing game. Crisp square pixels, limited color palette, clean dark purple outlines, light from the upper left. Original design. No text, no border, no watermark.

The prompts below describe the first five images, which set the approved style. They are finished: use them as examples for new prompts, and do not generate them again unless the user asks. Portraits show no weapons, and Arin and Mira wear no long capes.

**1. Arin:** `assets/portraits/arin.png`

> Square head-and-shoulders portrait of a young adult swordsman, facing slightly to the right. Short chestnut-brown hair (#8a4b23), plain deep blue tunic (#262a73, shadows #221e51, highlights #2f62b8) with a high collar and gold trim (#e0b64a), no cape, no weapon. Determined, kind expression. Flat solid #ff00ff background.

**2. Mira:** `assets/portraits/mira.png`

> Square head-and-shoulders portrait of a young adult mage, facing slightly to the right. Long rose-pink hair (#c94f7c), pale lavender-white robe (#f0e6f5) with a short shoulder cape and violet trim (#8a5fc0), no weapon. Clever, warm expression. Flat solid #ff00ff background.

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

> Sprite sheet of one young adult swordsman for a side-view battle, nine poses in an even 3x3 grid, facing left in every pose. Compact heroic proportions, about three heads tall. Tousled chestnut-brown hair (#8a4b23), short-sleeved deep blue tunic (#262a73, highlights #2f62b8) with gold trim (#e0b64a), no cape, brown belt, bracers and boots, pale trousers, steel sword with a gold guard. Top row: relaxed with the sword low; sword drawn back, ready to strike; lunging forward with the sword extended. Middle row: sword raised and eyes closed; guarding with the sword upright in front; knocked backward in pain. Bottom row: exhausted on one knee, leaning on the sword; lying unconscious on the ground with the head to the left; victorious with the sword held high. Same character, size and clothing in every pose, generous empty space between poses, no grid lines, no ground, no shadow. Flat solid #ff00ff background.

**Mira:** `assets/heroes/mira.png`, with `assets/portraits/mira.png` and the finished Arin sheet as references

> Sprite sheet of one young adult mage for a side-view battle, nine poses in an even 3x3 grid, facing left in every pose. Compact heroic proportions, about three heads tall. Long rose-pink hair (#c94f7c), pale lavender-white robe (#f0e6f5) with a short shoulder cape and violet trim (#8a5fc0), simple wooden staff with a violet orb. Top row: relaxed with the staff low; staff drawn back, ready to strike; stepping forward and swinging the staff. Middle row: casting a spell with the staff raised and eyes closed; guarding with the staff upright in front; knocked backward in pain. Bottom row: exhausted on one knee, leaning on the staff; lying unconscious on the ground with the head to the left; victorious with the staff held high. Same character, size and clothing in every pose, generous empty space between poses, no grid lines, no ground, no shadow. Flat solid #ff00ff background.

## Walking characters

Each character has one image for the maps, with twelve frames of 64x64 pixels. On the map they must look like the same people as in battle: same size, build, face, hair, colors and outfit.

Two earlier versions have been replaced: 96x144 (two heads tall, with large black eyes) and 120x176 (too thin and narrow). The game still accepts those sizes, but do not make new sheets in them.

`assets/raw/walk-layout.png` shows the twelve frames, enlarged 4 times, with Arin's battle sprite at its original size in the left-facing row. The white line is the top of the head, the red line is the ground and the yellow line is the center. It shows size and build only: draw real walking steps, and leave out the sword. (The file is local only.)

**Start from the battle sheet.** For a hero, take the size, build, face, hair, outfit and colors from the idle battle pose (top left of the battle sheet), without the weapon. In battle the hero is turned slightly towards the viewer; on the map, the left and right rows are a full side view, in all three frames. Never resize a finished sprite to make a sheet.

**All nine prologue sheets are approved.** Those of Arin, Mira and the Elder are the references for new characters. Characters without a battle sheet should look like they belong beside these three, but each needs their own face, build and posture.

| Row | Standing | Step 1 | Step 2 |
| --- | --- | --- | --- |
| 1: facing the viewer | Feet together | One foot forward | The other foot forward |
| 2: facing left | same | same | same |
| 3: facing right | same | same | same |
| 4: facing away | same | same | same |

- Compact heroic proportions, about three heads tall like the battle sprites, with a visible neck, waist and legs. Seen from the front and slightly above.
- Eyes as in battle: small and natural, with some white or iris color. No large black blocks.
- Take the colors from the battle sheet, or from the portrait if there is no battle sheet. Characters with neither follow the table below, in the same muted, shaded style as Arin and Mira.
- Arin and Mira are 60 pixels tall, exactly as in battle. Other adults are 57 to 62 tall, and Lily about 48. The feet leave exactly 1 empty row at the bottom of the frame. The body, not the clothes or hair, is centered, and stays in the same place in all three frames of a row.
- Keep the sturdy build of the battle sprites: broad shoulders, a full torso and solid boots. From the side, the body is still about as wide as in battle. Long hair and loose clothes may reach out, but stay inside the frame.
- In the steps, the arms swing against the legs. In the side views, check the front arm in step 2: it needs a shoulder, a bent elbow and a hand as large as in step 1, not a straight tube across the body. Nothing may stick out behind the back except the other hand.
- In the steps, the body moves up or down by 1 pixel at most. The game plays: standing, step 1, standing, step 2.
- Keep the same hairstyle, outfit, colors and size across all twelve frames. Keep asymmetric details on the same side of the character's body as they turn.
- Hands are empty and weapons are not shown. Nothing crosses into another frame.
- Same level of detail, shading and dark outline as the battle sprites, with at most 32 colors.

How to make one:

1. Generate one large image with only the front, left and back views, three frames each, using the prompt below.
2. Mirror the left-facing row as a starting point for the right-facing poses. Match the stride, foot placement and timing. Redraw side-specific details in all three frames using the portrait, battle sheet and front and back views where available. Check the hair part, folds and clasps. A pouch on the near hip may be hidden when the character turns. Keep the light coming from the upper left.
3. Cut out the frames, shrink them with nearest-neighbor scaling, and line them up by their feet.
4. Clean up the small version by hand, pixel by pixel: eyes, outline and stray pixels.
5. Look at the four walking animations before finishing. Redo the sheet if the character jumps, changes size or looks like a different person.

> Sprite sheet of one character for the map of a top-down role-playing game, nine frames in an even grid of 3 columns and 3 rows. Compact heroic proportions, about three heads tall, exactly the same proportions, face, hair, outfit and colors as the reference battle sprite, small natural eyes, full body visible, seen from the front and slightly above. Top row: facing the viewer. Middle row: facing left. Bottom row: facing away. In each row: standing still, stepping with one foot forward, stepping with the other foot forward, arms swinging gently. Same character, size and clothing in every frame, empty hands, generous empty space between frames, no grid lines, no ground, no shadow. Flat solid #ff00ff background. The character: [description]

| File | Description |
| --- | --- |
| `arin.png` | Young adult swordsman. Tousled chestnut-brown hair, short-sleeved deep blue tunic with gold trim, no cape, brown belt, bracers and boots, pale trousers. References: battle sheet first, then portrait |
| `mira.png` | Young adult mage. Long wavy rose-pink hair, pale lavender-white robe with a short shoulder cape and violet trim, brown belt and boots. References: battle sheet first, then portrait |
| `elder.png` | Elder Oswin, the elderly village leader. White hair and full white beard (#e3e3e8), long deep purple robe (#7a4fa0) with gold trim. Reference: portrait |
| `guard.png` | Bram, the village guard, a young man. Dutiful and serious: upright posture, chest out, face visible under the helmet. Steel helmet (#aab6c8) with a red crest, steel breastplate (#8e9bb0) with red trim (#a33d3d), grey trousers |
| `merchant.png` | Tuck, a stout, cheerful shopkeeper: round belly, open smile. Dark brown hair and beard (#3c2a20), green shirt (#3f8f5a), cream apron (#f0e0b0) |
| `girl.png` | Lily, a lively child, shorter than the others. Long golden hair (#f0c24a), coral dress (#e87a5a) with white trim |
| `man.png` | Wade, a fisherman. Calm and in no hurry: relaxed shoulders, slow, easy steps. Wide straw hat (#dcbc6a), dark hair, tan shirt (#b8864a), blue trousers (#3f5a7a) |
| `woman.png` | Rosa, a kind villager of about sixty-five who has lived here for sixty years. Long brown hair (#6a3a2a) with a lot of gray (#a79c9c), a warm face with a few soft lines, upright and active. Teal dress (#4aa0a0), cream apron |
| `messenger.png` | Tired traveler from a harbor town. Tousled copper hair (#b5622e), teal coat (#2f7f86) with cream trim, grey trousers |

## Buildings and trees

The map is seen from the front and slightly above. `assets/raw/layouts/` shows the size and position of every building, plant and item.

**Making the finer version of an approved image:** keep the approved design. Start again from its large original in `assets/raw/` (such as `house-elder.png` or `tree-1.png`), shrink that once to the new size, and clean it up by hand. Do not enlarge the old small file, and do not generate a new design. Remove the magenta background completely, but keep the violet and pink parts of the picture: there must be no holes in a roof or in flowers. The bottom edge of the image is the ground line, and there is no shadow, because the game draws it.

Players walk into the doors, so the door must be in the right place:

| File in `assets/scenery/` | Door, measured from the left |
| --- | --- |
| `house-elder.png`, `house-arin.png`, `house-rosa.png` (straw-yellow roof, `#b98a34`), `guard-post.png` (slate-blue roof, `#566680`) | Center at 102 of 168 pixels, about 33 wide and 40 tall |
| `shop.png` | Center at 102 of 204 pixels, about 33 wide and 40 tall |
| `tree-1.png`, `tree-2.png`, `tree-3.png`, `pine.png`, `bush.png` | No door; the trunk or bush is centered |

**The Elder's house:** `house-elder.png`

> A small storybook village house for a top-down role-playing game map, seen straight from the front and slightly from above, so the large shingled roof fills the upper two thirds and the front wall the lower third. Violet roof (#6d4a9c), cream plaster walls (#ead9b5) with brown timber beams, grey stone base and chimney. One arched wooden door slightly right of the center, one flower-box window to its left, and a small gable with a golden crescent moon over the door. The home of a wise village leader. No ground, no shadow, no plants around it. Flat solid #ff00ff background.

The finished `house-elder.png` is the reference image for every other building. Match its pixel size, outline, light, timber, stonework, wall height and door. Change the roof color and the details that show who lives there, and leave out the moon gable.

**Arin's house:** `house-arin.png`

> The same kind of house, size and view as the reference image. Warm brick-red roof (#b0463c), cream plaster walls with brown timber beams, grey stone base and chimney. One plain wooden door slightly right of the center and one flower-box window to its left. Humble and cozy. No ground, no shadow, no plants around it. Flat solid #ff00ff background.

**Rosa's cottage:** `house-rosa.png`

> The same kind of house, size and view as the reference image. Straw-yellow roof (#b98a34), cream plaster walls with brown timber beams, grey stone base and chimney. One wooden door slightly right of the center and one window to its left with an overflowing flower box. Cheerful and well cared for. No ground, no shadow, no plants around it. Flat solid #ff00ff background.

**The guard post:** `guard-post.png`

> The same kind of house, size and view as the reference image. Slate-blue roof (#566680), cream plaster walls with brown timber beams, a sturdy grey stone base and chimney. One iron-banded wooden door slightly right of the center and one plain window to its left, without flowers. Simple and solid, the home of the village guard. No ground, no shadow, nothing around it. Flat solid #ff00ff background.

**The shop:** `shop.png`

> The same kind of house and view as the reference image, but wider. Teal roof (#2f7f86), a red and cream striped awning over a wooden door in the exact center, one flower-box window on each side, and a wooden sign with a picture of a pink potion bottle on the roof. No letters. No ground, no shadow, no goods around it. Flat solid #ff00ff background.

**Trees:** `tree-1.png`, `tree-2.png`, `tree-3.png`, with `assets/backgrounds/forest.png` as the reference for the leaves and `house-elder.png` for the outline and light

Trees and bushes stand 36 pixels apart, so neighbors overlap. The three trees are mixed at random: give them the same size and colors, and vary only the leaf clusters. No single tree should stand out when repeated.

> One full round leafy tree for a top-down role-playing game map, seen from the front and slightly above, with a lush green crown in the style of the reference image and a short brown trunk. Upright and symmetrical enough to stand in a tight row. No ground, no shadow. Flat solid #ff00ff background.

**Pine:** `pine.png`, mixed with the trees in the forest

> One full pine tree for a top-down role-playing game map, seen from the front and slightly above, with layered blue-green branches and a short brown trunk, in the style of the reference image. Upright and symmetrical enough to stand in a tight row. No ground, no shadow. Flat solid #ff00ff background.

**Bush:** `bush.png`, which stands in rows along the edges of the maps

> One low, round, dense leafy bush for a top-down role-playing game map, seen from the front and slightly above, with the same leaves and greens as the reference trees. No trunk, flowers or berries. Symmetrical enough to form a hedge when repeated. No ground, no shadow. Flat solid #ff00ff background.

## Items and furniture

These replace the last code-drawn objects. Use `house-elder.png` and `tree-1.png` as references: same pixel size, dark purple-black outline, light from the upper left, warm wood and purple-grey stone.

`assets/raw/layouts/` holds today's version of every item, enlarged to the new size. It looks rough because it is only a guide for size and position. (The folder is local only.) Improve the drawing, but keep:

- The image size, and roughly the space the item fills in it. The bottom of the item stays on the same row, because that is where it touches the floor.
- The view: straight from the front and slightly above, so tops are visible.
- What it is and its main colors, so the maps stay readable. No shadow, no light glow around it: the game draws both.
- No letters. Signs show simple marks only.

Generate related items together on one image so they match, then cut them out, shrink them and clean them up by hand. At this size, a few clear shapes work better than many details.

**Group 1: village and forest**

| File | Size | Description |
| --- | --- | --- |
| `lamp.png` | 24x66 | Iron street lamp with a warm lit lantern. The lantern stays at the top |
| `well.png` | 54x69 | Round stone well with a small red shingled roof and a bucket |
| `barrels.png` | 39x48 | Three stacked wooden barrels with iron bands |
| `crates.png` | 39x48 | Three stacked wooden crates, the top one with red apples |
| `logs.png` | 39x36 | Pile of three pieces of firewood, cut ends to the front |
| `crops.png` | 36x39 | Vegetable bed: leafy green rows in dark soil. Repeats sideways, so the left and right edges must join without a seam |
| `fence.png` | 36x33 | Wooden picket fence. Repeats sideways like `crops.png`: the rails run to both edges, and the boards are evenly spaced, also from one tile to the next |
| `sign.png` | 36x45 | Wooden signpost with a few plain marks |
| `rock.png` | 45x39 | Mossy boulder |
| `stump.png` | 42x36 | Tree stump with growth rings |
| `log.png` | 51x33 | Fallen mossy log, cut end to the left |
| `toadstools.png` | 42x39 | Three red toadstools with white dots |
| `cave-cliff.png` | 324x99 | Rocky purple-grey cliff with grass on top and a dark cave mouth. The mouth is exactly in the middle, about 40 wide, and reaches the bottom edge. Small ice-blue crystals on both sides of it |
| `gate-post.png` | 27x77 | Thick wooden post of the open east gate, with a flat cap, an iron band and a stone foot |
| `gate-door.png` | 41x53 | One door of that gate, swung open and seen from the front: tall planks, two rails, a diagonal brace and iron hinges on the right, next to the post |

**Group 2: cave and treasure**

| File | Size | Description |
| --- | --- | --- |
| `chest.png` | 36x45 | Closed wooden treasure chest with gold bands and lock |
| `chest-open.png` | 36x45 | The same chest, open and empty. The lower half stays in the same place |
| `spring.png` | 36x45 | Small round stone basin of glowing blue water, low in the image |
| `crystal.png` | 36x45 | The Moon Crystal: one large, finely cut pale blue gem with a moonlight-yellow heart. The most precious thing in the game. It floats, so nothing is under it |
| `crystals.png` | 45x51 | Cluster of three ice-blue crystals |
| `stalagmites.png` | 45x51 | Group of three dark purple-grey stalagmites |

**Group 3: houses**

| File | Size | Description |
| --- | --- | --- |
| `bed.png` | 36x60 | Wooden bed with a white pillow and a blue blanket, seen from above, head at the top |
| `bed-violet.png`, `bed-rose.png`, `bed-green.png`, `bed-grey.png`, `bed-gold.png` | 36x60 | Exactly `bed.png` with only the blanket recolored |
| `bookcase.png` | 36x63 | Tall bookcase with colorful books |
| `ware-shelf.png` | 36x63 | The same case, filled with potion bottles |
| `dresser.png` | 36x48 | Chest of drawers with small things on top |
| `stove.png` | 36x60 | Iron stove with a pipe, a copper pot and a visible fire |
| `cupboard.png` | 36x60 | Kitchen cupboard with cups on a shelf |
| `table.png` | 39x39 | Small wooden table. A candle is placed on it by the game |
| `fireplace.png` | 57x60 | Stone fireplace with a wooden mantel and a burning fire |
| `weapon-rack.png` | 36x63 | Wooden rack with a sword, a spear and a red shield |
| `toys.png` | 36x33 | Red toy box with toys sticking out |
| `plant.png` | 33x54 | Leafy plant in a clay pot |
| `toilet.png` | 30x51 | White toilet with a wooden seat |
| `basin.png` | 33x60 | White washbasin on a stand under a gold-framed mirror |
| `tub.png` | 69x45 | Wide wooden bathtub with water and foam |
| `counter.png` | 36x45 | Shop counter. Repeats sideways, so the edges must join without a seam. The front covers the bottom, with the last row empty as in the layout |
| `candle.png` | 18x54 | Lit candle on a gold holder. It stands on a table: only rows 5 to 26 are used, and everything below stays empty |
| `potions.png` | 33x51 | Pink, blue and green potion bottles. They stand on a counter: only rows 8 to 21 are used, and everything below stays empty |
| `window.png` | 33x33 | Window with red shutters, in a wall: only rows 3 to 27 are used |
| `window-night.png` | 33x33 | The same window with a dark night sky and two small stars. Shown until the crystal comes home, so make both together |
| `banner.png` | 27x35 | Violet wall banner with a golden crescent moon |

> A set of separate objects for a top-down role-playing game map, seen straight from the front and slightly from above, in the style of the reference images: [descriptions]. Each object complete, with generous empty space between them, all at the same pixel size. No ground, no shadow, no glow. Flat solid #ff00ff background.

## Animated items (planned)

Fire inside the houses flickers, and the doors of the buildings open when Arin goes in or comes out. The game cannot play these yet: finish the still images first, and add the animations in a separate step.

Each animation is one PNG with its frames side by side, all the same size and without gaps. Only the moving part changes. Every other pixel is identical in all frames and in the still image, or the object will seem to shake.

**Fire:** four frames that repeat without a visible jump. The flames change shape and height but stay in the same place, with the same colors. No glow or sparks outside the object: the game draws the light.

| File | Whole image | One frame | Moves |
| --- | --- | --- | --- |
| `fireplace-anim.png` | 228x60 | 57x60 | The flames. Logs and stone stay still |
| `stove-anim.png` | 144x60 | 36x60 | The fire behind the opening. Pot and pipe stay still |
| `candle-anim.png` | 72x54 | 18x54 | The flame only, inside rows 5 to 26 |

**Doors:** three frames: closed, half open, open. The door swings inward, away from the player, and shows a dark room with a little warm light. The game plays them forwards to open and backwards to close.

| File | Whole image | One frame |
| --- | --- | --- |
| `house-elder-door.png`, `house-arin-door.png`, `house-rosa-door.png`, `guard-post-door.png`, `shop-door.png` | 144x66 | 48x66 |

- Cut the frame out of the finished building at its new size, with the door in the middle and the bottom row of the building at the bottom. The first frame is therefore exactly the building's own door and the wall around it. If a door does not fit in 48x66, stop and ask.
- Make the doors only after the finer version of that building is approved.
- Doorways between rooms are open, so they need no animation.

Test one of each kind first: the fireplace, then the door of Arin's house.

> A sprite sheet of [three/four] frames in one row, all the same size, showing the same object as the reference image: [object]. Only [the flames/the door] change from frame to frame: [what each frame shows]. Everything else is identical and in exactly the same position. Same pixel size, colors and outline as the reference. No ground, no shadow, no glow. Flat solid #ff00ff background.

## Review checklist

- [ ] In an animation, only the moving part changes between frames, and a fire repeats without a jump
- [ ] On walking sheets, both profiles preserve asymmetric details and match in scale, foot baseline and rhythm.
- [ ] A walking character beside its battle sprite is clearly the same person, with the same proportions
- [ ] Items that repeat sideways join without a seam
- [ ] The character has the same hair and clothing colors in the portrait, in battle and on the map
- [ ] It follows all eight matching rules, and was compared with its reference at game size
- [ ] All images look as if one artist made them
- [ ] Pixels are square and even, with no blurry or half-transparent edges
- [ ] The image is clear at its size in the game, not just when enlarged
- [ ] No stray text, extra fingers or cut-off parts
- [ ] Size, file name and folder match the table above

## Finished and planned images

- **Finished:** the portraits of Arin, Mira and the Elder, all five village buildings, the trees, pine and bush, the village and forest items, the battle sheets of Arin and Mira, all nine walking sheets of the prologue, all six prologue monsters, the forest and cave backgrounds, and the title screen.
- **Title screen rule:** its middle and lower center stay calm, because the game's title and menu go there. The "End of the Prologue" card shows the same image, darkened.
- **Finer versions finished:** all five buildings, the three trees, the pine and the bush, groups 1 and 2 of the items, including the two parts of the east gate, and the first 14 images of group 3 (beds, shelves, kitchen, table, fireplace and weapon rack). `house-elder.png` and `tree-1.png` are the references for the rest.
- **Planned next:** the rest of group 3: `toys`, `plant`, `toilet`, `basin`, `tub`, `counter`, `candle`, `potions`, `window`, `window-night` and `banner`. Chapter 1 images follow once its plan is agreed.
- **Planned after that:** the animations of indoor fires and building doors (see "Animated items").
- **Chapters 1-3:** see the characters and places in `docs/ROADMAP.md`. Write each new character's description here before generating it, so every image of them matches.

## Instructions for the image agent

1. Read this file and `AGENTS.md`. The matching rules come first.
2. Say which reference images you used. Make only the images the user asks for, and save the finished files in the folders above. Do not replace finished images unless asked.
3. Do not change game code; adding images to the game is a separate step.
4. Go through the review checklist, and report anything that does not pass.
5. Do not commit until the user has approved the images.
