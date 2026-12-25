import { questAt } from '../quests.js';
import { chest } from './chest.js';

export const forestMap = { name:'Whisper Forest', out:'#', troop:'forest', music:'forest', backdrop:'forest', safe:() => questAt('crystal', 'return'), tiles:[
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
