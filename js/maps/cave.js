import { game } from '../state.js';
import { questAt, questReached, setQuest } from '../quests.js';
import { healAll } from '../party.js';
import { sfx } from '../audio.js';
import { chest } from './chest.js';
import { msg } from '../ui/windows.js';
import { battle } from '../scenes/battle.js';

export const caveMap = { name:'Moonless Cave', out:'^', troop:'cave', music:'cave', backdrop:'cave', look:{ x:'.' }, dark:true, safe:() => questReached('crystal', 'return'), tiles:[
  '^^^^^^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^_____^^^^^^^^',
  '^^^^^^^^_______^^^^^^^',
  '^^^^^^^^_______^^^^^^^',
  '^^^^^^^^^^___^^^^^^^^^',
  '^^____^^^^^_^^^^^____^',
  '^______^^^^_^^^^_____^',
  '^__^^___________^^___^',
  '^__^^^__^^^^^__^^^^__^',
  '^__^^^__^~~^^__^^^^__^',
  '^___^^__^~~^^________^',
  '^____^__^^^^^__^^____^',
  '^^__________^____^^^^^',
  '^^^^___^^____^^^^^^^^^',
  '^^^^^^^^^____^^^^^^^^^',
  '^^^^^^^^^^_^^^^^^^^^^^',
  '^^^^^^^^^^x^^^^^^^^^^^'],
  exits:[ [10,16,'forest',19,2,'down'] ],
  events:[
    chest('c1', 3, 5, 'sword3'), chest('c2', 19, 5, 'potion', 3),
    { x:12, y:13, sprite:'spring', act:async () => { healAll(); sfx('heal'); await msg('', 'The spring water glows softly. The party is fully healed!'); } },
    { x:11, y:5, sprite:'golem', when:() => !game.state.flags.boss, act:fightGolem },
    { x:11, y:2, sprite:'crystal', when:() => questAt('crystal', 'find'), act:async () => {
        setQuest('crystal', 'return'); sfx('level');
        await msg('', 'You recovered the Moon Crystal!');
        await msg('Mira', 'Its light is driving the monsters away. Let\'s take it back to the Elder!'); } },
  ] };

async function fightGolem() {
  await msg('Shadow Golem', 'LIGHT... IS... MINE...');
  if (await battle(['golem']) === 'win') { game.state.flags.boss = true; await msg('Mira', 'We did it! The crystal must be just ahead.'); }
}
