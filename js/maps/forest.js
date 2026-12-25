import { game } from '../state.js';
import { questAt, questReached } from '../quests.js';
import { sfx } from '../audio.js';
import { wait } from '../timing.js';
import { msg } from '../ui/windows.js';
import { appear, leave, walkTo, faceArin } from '../scenes/staging.js';
import { chest } from './chest.js';

export const forestMap = { name:'Whisper Forest', out:'#', troop:'forest', music:'forest', backdrop:'forest', night:() => !questReached('crystal', 'done'), onArrive:miraMakesLight, safe:() => questAt('crystal', 'return'), tiles:[
  '##########################',
  '#######....####^^^^C^^^^##',
  '###p.......####....=.....#',
  '###..,..p#..###..,.=..,..#',
  '##....#####....p...=.....#',
  '##...######..,.##..=...,.#',
  '##....####....###..=..p###',
  '##p.....,....####..=..####',
  '======......p####..=...###',
  '###..=....p#####...=....##',
  '###..=..~~~#####...=....##',
  '##...=..~~~~##p....=..,.##',
  '##.,.=...~~........=...###',
  '##...===============...###',
  '##p.....,......,......p###',
  '######..........##########',
  '##########################'],
  floor:'forest', leaves:true, trees:['tree-1', 'tree-2', 'tree-3', 'pine'],
  scenery:[
    ['cave-cliff', 15, 1],
    ['rock', 15, 4], ['stump', 8, 3], ['toadstools', 2, 7], ['rock', 22, 6], ['stump', 12, 8], ['log', 10, 9], ['toadstools', 14, 11], ['log', 2, 14], ['rock', 22, 14], ['stump', 3, 2],
  ],
  exits:[ [0,8,'village',22,6,'left'], [19,1,'cave',10,15,'up'] ],
  events:[ chest('f1', 8, 1, 'ether'), chest('f2', 11, 3, 'potion', 2), chest('f3', 24, 2, 'herb') ] };

// The first time in the dark forest. From here on, Mira's light surrounds the party.
async function miraMakesLight() {
  const { flags, party, x, y } = game.state;
  if (flags.light || party.length < 2 || !questAt('crystal', 'find')) return;
  const mira = appear('mira', x, y, 'right');
  await walkTo(mira, x + 2, y); await wait(20);
  await msg('Mira', 'Wait. I cannot even see my own feet.');
  await wait(20); sfx('magic'); mira.holdsLight = true; flags.light = true; await wait(80);
  faceArin(mira); await wait(20);
  await msg('Arin', 'Since when can you do that?');
  await msg('Mira', 'Since last winter. The Elder still thinks it was the candle that burned the curtains.');
  await walkTo(mira, x, y); leave(mira);
}
