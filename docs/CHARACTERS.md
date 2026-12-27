# Playable characters

Who the heroes are, how they fight and how they talk. Read it before writing dialogue for a hero or changing skills, stats or equipment. **Contains story spoilers.** The full story is in `docs/STORY.md`, and looks are in `docs/ART_GUIDE.md`.

## At a glance

| | Arin | Mira |
| --- | --- | --- |
| **Joins** | Start of the game | After the first talk with the Elder |
| **Archetype** | The protector | The firebrand |
| **Job in battle** | Keeps the others standing | Big magic, and healing |
| **Own mechanic** | **Cover:** takes hits for an ally | **Heat:** each spell makes the next one stronger, and riskier |
| **Strong** | HP, defense | Magic, MP |
| **Weak** | Magic; can only hit up close | HP, defense |
| **On the map** | Leads the way | Lights dark places |
| **In one line** | "Stay behind me." | "I have an idea." |

**Starting level:** Arin and Mira start at level 3, because both have trained for years. Arin therefore knows Cover from the first fight. The forest monsters are the ones they practiced on, and stay easy. The cave is the first real danger. The game ends around level 6. Skill levels in the tables below are when a skill is learned; anything up to the starting level is known from the beginning.

## Rules for every hero

1. **One job, one mechanic.** Each hero has a mechanic that nobody else has. A new skill should support it.
2. **A real weakness.** Another hero covers it, so the party is stronger than its parts.
3. **They fight the way they are.** Arin protects, Mira goes too far. If a skill does not fit the personality, it belongs to somebody else.
4. **No overlap.** Only Mira uses elements and healing magic. Only Arin protects others. Potions are there for when the right hero has fallen.
5. **Recognizable without a name.** Cover the name box: the player should still know who is talking.

## Arin, the protector

**Who:** a swordsman of Hearthwick, taught by a mother who was the village guard. Lives alone in a house with two cups.

**Keeps a Journal:** the gate log of the village guard. The first forty pages are his mother's, and the rest are his notes on whoever and whatever he stands in front of. Mira scribbles in the margins.

**Personality:** calm, dry and dependable. Says yes before hearing the whole question.

**Flaw:** never asks for help, and treats every problem as something to stand in front of.

**Wants:** to keep home exactly as it is. **Must learn:** that protecting people and protecting the crystal are not the same thing.

**Voice:** short sentences and plain words. Understates everything, and jokes without announcing it. Never makes speeches.

> "Nothing. It is dark."
>
> "I was five. And you were holding my feet."

**In battle:** Arin decides who gets hurt. Guard is the center of his play, not a wasted turn.

| Skill | Level | MP | Effect |
| --- | --- | --- | --- |
| Power Slash | 1 | 5 | Strong attack on one enemy |
| Cover | 2 | 3 | Guards, and takes every single-target hit aimed at one chosen ally this round |
| Cleave | 4 | 8 | Attacks all enemies |

**Equipment:** swords and mail. Best pieces add defense or HP as well as attack.

## Mira, the firebrand

**Who:** a mage of Hearthwick, raised by the Elder on stories about the moon. Arin's friend since childhood.

**Personality:** quick, curious, warm and stubborn. Tries it first and reads the instructions afterwards.

**Flaw:** goes too far, then blames the candle.

**Wants:** to see for real what the stories only describe. **Must learn:** that a loved one can lie out of care, and that a quarrel is not the end of it.

**Voice:** the fastest talker. Asks questions, teases, changes the subject when guilty. Gets quiet when something truly hurts, and that silence should be rare.

> "If something hurts you, I heal you. If something annoys me, I burn it."
>
> "That was already there."

**In battle:** Mira chooses between damage now and safety later.

**Heat:** each attack spell adds 1 Heat, up to 3. Each point makes Mira's attack spells 15% stronger. An attack spell cast at 3 Heat also burns Mira for 10% of max HP, and resets Heat to 0. Heal uses up all Heat and heals 15% more for each point. Going all out hurts, and healing at the right moment is rewarded.

| Skill | Level | MP | Effect |
| --- | --- | --- | --- |
| Heal | 1 | 4 | Restores HP to one ally |
| Fire | 1 | 5 | Fire magic on one enemy |
| Blizzard | 4 | 10 | Ice magic on all enemies |

**Equipment:** staffs and robes. Best pieces add MP or change how Heat works.

## How they work together

| Situation | How the party answers |
| --- | --- |
| One tough enemy | Mira builds Heat, and Arin covers Mira |
| Many weak enemies | Cleave and Blizzard |
| A boss gathering its power | Arin covers Mira, or both guard |
| Mira at 3 Heat | Risk one more spell, or turn the Heat into a strong Heal |
| Arin has fallen | A Revive Herb brings him back |

They are childhood friends who finish each other's jokes. Mira starts things, and Arin is standing in the way when they go wrong.

## How the story changes them

- **Arin** sets out to bring the crystal home so that everything can stay as it was, and ends up letting it go.
- **Mira** has believed every story the Elder told, and learns that he left one out. The two are talking again at the end, but Mira has a numbered list of questions.

## Changing skills or battles

- The rules for Cover are in `js/scenes/battle.js`, and those for Heat in `js/heat.js`.
- Up to three heroes fit in the party, menus and battles. A new hero needs an archetype, mechanic, weakness and voice that do not overlap with these two.
- The test bot must use a new skill before the balance can be measured. The aim: careful players almost never lose, and careless ones who skip the shop lose in about one game out of four or five.
