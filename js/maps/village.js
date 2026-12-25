import { questAt, questReached } from '../quests.js';
import { msg } from '../ui/windows.js';

export const villageMap = { name:'Hearthwick Village', music:'village', out:'#', tiles:[
  '########################',
  '#......................#',
  '#..rrrr........rrrrr...#',
  '#..rrrr........rrrrr...#',
  '#..wodw...,....wodow...#',
  '#....=...........=..,..#',
  '#....===================',
  '#.,.........=..........#',
  '#...........=....~~~~..#',
  '#..rrrr.....=...~~~~~~.#',
  '#..rrrr.....=...~~~~~~.#',
  '#..wodw.....=....~~~~..#',
  '#....========..........#',
  '#..,.....,.....,..,....#',
  '########################'],
  exits:[ [5,4,'elder',4,4,'up'], [17,4,'shop',4,4,'up'], [5,11,'home',4,4,'up'], [23,6,'forest',1,8,'right'] ],
  events:[
    { x:22, y:6, sprite:'guard', dir:'left', when:() => questAt('crystal', 'start'), act:() => msg('Guard', 'The forest is crawling with monsters. Nobody leaves without the Elder\'s word. The Elder lives in the house to the northwest.') },
    { x:22, y:5, sprite:'guard', dir:'down', when:() => questReached('crystal', 'find'), act:() => msg('Guard', questReached('crystal', 'done') ? 'The monsters are back in the forest. I thought the crystal would keep them away...' : questAt('crystal', 'return') ? 'The monsters just turned and fled! Hurry, tell the Elder!' : 'The Elder sent word. The cave lies past the forest, to the northeast. Stock up at the shop first!') },
    { x:9, y:7, sprite:'girl', dir:'down', wander:true, act:() => msg('Lily', 'Hold Shift to dash! I always win races that way.') },
    { x:14, y:9, sprite:'man', dir:'right', wander:true, act:() => msg('Fisherman', questReached('crystal', 'done') ? 'Look at the pond. Not one ripple since last night. I have never seen water this still.' : 'When a big foe gathers its power, choose Guard. That halves the damage you take.') },
    { x:19, y:12, sprite:'woman', dir:'left', wander:true, act:() => msg('Rosa', 'There is a healing spring inside the old cave. My grandmother swore by it.') },
    { x:18, y:5, sprite:'sign', act:() => msg('', 'SHOP: potions, weapons and armor') },
    { x:21, y:7, sprite:'sign', act:() => msg('', 'EAST: Whisper Forest. Beware of monsters!') },
  ] };
