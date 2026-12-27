import { game } from '../state.js';
import { questAt, questReached } from '../quests.js';
import { talk } from './talk.js';
import { letItGo } from '../scenes/ending.js';
import { msg } from '../ui/windows.js';

// In the order in which they are lit at the end
const LAMPS = [[11, 8], [13, 5], [2, 5], [9, 16]];
// Every water tile that can be reached from the shore
const SHORE = [[17, 8], [18, 8], [19, 8], [20, 8], [16, 9], [21, 9], [16, 10], [21, 10], [17, 11], [18, 11], [19, 11], [20, 11]];

export const villageMap = { name:'Hearthwick Village', music:'village', out:'#', night:() => true, lit:(x, y) => LAMPS.findIndex(([lx, ly]) => lx === x && ly === y) < (game.state.flags.lamps || 0), tiles:[
  '########################',
  '#......................#',
  '#..rrrr..pppp..rrrrr...#',
  '#..rrrr..pppp..rrrrr...#',
  '#..wodw...,...pwodowp..#',
  '#.p..=.......p...=..,.pp',
  '#....===================',
  '#.,.........=.........pp',
  '#..........p=....~~~~..#',
  '#..rrrr.....=...~~~~~~.#',
  '#..rrrr..p..=...~~~~~~.#',
  '#..wodwp....=....~~~~..#',
  '#....========..........#',
  '#..,.....,..=..,..,....#',
  '#..rrrr.....=..rrrr....#',
  '#..rrrr.....=..rrrr....#',
  '#..wodwp.p..=.pwodwp...#',
  '#....=============..,..#',
  '#.,......,......,......#',
  '########################'],
  scenery:[
    ['house-elder', 3, 4], ['shop', 15, 4], ['house-arin', 3, 11], ['barrels', 14, 4], ['crates', 20, 4], ['logs', 7, 11], ['well', 9, 10], ['lamp', 2, 5], ['lamp', 13, 5], ['lamp', 11, 8],
    ['house-rosa', 3, 16], ['guard-post', 15, 16], ['logs', 7, 16], ['lamp', 9, 16], ['barrels', 14, 16], ['crates', 19, 16],
    ['gate-post', 23, 5], ['gate-door', 22, 5], ['gate-post', 23, 7], ['gate-door', 22, 7],   // the east gate, open
    ...[9, 10, 11, 12].flatMap(x => [['crops', x, 2], ['fence', x, 3]]),
  ],
  moon:[19, 10],   // the middle of the pond
  exits:[ [5,4,'elder',4,4,'up'], [17,4,'shop',4,4,'up'], [5,11,'home',4,4,'up'], [5,16,'cottage',4,4,'up'], [17,16,'guardpost',4,4,'up'], [23,6,'forest',1,8,'right'] ],
  events:[
    { x:22, y:6, sprite:'guard', dir:'left', when:() => questAt('crystal', 'start'), act:talk('Bram', () => ['Nobody leaves without the Elder\'s word. Not even you, Arin. The house to the northwest.', 'Look at you, eyes up and sword low. She taught us both well.']) },
    { x:21, y:5, sprite:'guard', dir:'down', when:() => questReached('crystal', 'find'), act:() => msg('Bram', questReached('crystal', 'done') ? 'All quiet. I keep checking, and it keeps being quiet.' : questAt('crystal', 'release') ? 'If it goes dark again, I will be at this gate. I have a spear, and a bowl of soup.' : questAt('crystal', 'return') ? 'The monsters just turned and fled! Hurry, tell the Elder!' : 'The Elder sent word. The cave lies past the forest, to the northeast. Stock up at the shop first!') },
    { x:9, y:7, sprite:'girl', dir:'down', wander:true, act:talk('Lily', lilyLines) },
    { x:14, y:9, sprite:'man', dir:'right', wander:true, act:talk('Wade', fishermanLines) },
    { x:19, y:12, sprite:'woman', dir:'left', wander:true, act:talk('Rosa', rosaLines) },
    { x:18, y:5, sprite:'sign', act:() => msg('', 'SHOP: potions, weapons and armor') },
    { x:21, y:7, sprite:'sign', act:readEastSign },
    { x:22, y:7, act:lookAtGate },
    { x:9, y:10, act:lookAtWell },
    ...LAMPS.map(([x, y]) => ({ x, y, act:() => msg('', questReached('crystal', 'done') ? 'The lamp is burning. There is already a fingerprint on the glass, about as high as Lily can jump.' : 'A handsome street lamp. The glass is as good as new, because nobody has ever needed to light it.') })),
    ...SHORE.map(([x, y]) => ({ x, y, when:() => questAt('crystal', 'release'), act:letItGo })),
  ] };

// What people say changes with the story. The first line is always the most useful one.
function lilyLines() {
  if (questReached('crystal', 'done')) return ['I have a new shadow! It is much fatter than the old one.', 'There are still tiny lights up there. I am going to count them. One.', 'Hold Shift to dash! I always win races that way.'];
  if (questAt('crystal', 'release')) return ['The Elder lives over there, Arin. You are carrying it the wrong way!'];
  if (questAt('crystal', 'return')) return ['Arin! Mira! You are glowing!'];
  return ['Hold Shift to dash! I ran all the way here, and the dark could not catch me.', 'There are tiny lights in the sky, Arin! Who put them there?', 'Wade says the fish are asleep. I think Wade is asleep.', 'Mira lit the candles on my birthday cake once. And the tablecloth.'];
}

function fishermanLines() {
  if (questReached('crystal', 'done')) return ['Same size as in the painting. Same place, too. He even got the ripples right.', 'The fish are awake. I liked them better asleep.'];
  if (questAt('crystal', 'release')) return ['The pond? Mind the edge. My father sat there every night, painting what he saw. That is what he told me, anyway.'];
  if (questAt('crystal', 'return')) return ['Well, look at that. I can see my own hands again.'];
  return ['When a big foe gathers its power, choose Guard. That halves the damage you take.', 'See the moon? That thin little thing? My father painted it over this pond, twice as wide. I always said he could not paint.'];
}

function rosaLines() {
  if (questReached('crystal', 'done')) return ['Sixty years, and I have never seen the moon from my own fence. I am going to stand here a while.', 'Lily wants the curtains open tonight.', 'Oswin finished his soup. Two bowls.'];
  if (questAt('crystal', 'release')) return ['You look like somebody who is about to do something sensible and sad. Eat first.'];
  if (questAt('crystal', 'return')) return ['Oh! There it is. Go on, dear, the Elder is waiting.'];
  const spring = 'There is a healing spring inside the old cave. My grandmother swore by it.';
  const bram = 'Bram has not left the gate all night. I brought him soup. He saluted it.';
  return questAt('crystal', 'start') ? ['Is that you, Arin? Sixty years I have lived here, and tonight I walked into my own fence.', bram, spring] : [spring, bram, 'Sixty years I have lived here, and tonight I walked into my own fence.'];
}

async function readEastSign() {
  await msg('', 'EAST: Whisper Forest. Beware of monsters!');
  await msg('', 'On the back, for travelers coming in: "HEARTHWICK. You can put out your lantern now."');
  if (questReached('crystal', 'done')) await msg('', 'Underneath, in crooked letters: "BRING IT ANYWAY. WE HAVE SOUP."');
}

async function lookAtWell() {
  await msg('', 'Two names are scratched into the rim of the well: "MIRA" and "ARRIN".');
  if (game.state.party.length < 2) return;
  await msg('Mira', 'You spelled your own name wrong.');
  await msg('Arin', 'I was five. And you were holding my feet.');
}

async function lookAtGate() {
  await msg('', 'The east gate. Notches are cut into the post, one above the other. The lowest one says "A", and is no higher than Arin\'s knee.');
  await msg('', 'A single "M" is far above all the others, and crooked, as if somebody had jumped.');
}
