import { game } from '../state.js';
import { questAt, setQuest } from '../quests.js';
import { healAll } from '../party.js';
import { sfx } from '../audio.js';
import { chest } from './chest.js';
import { msg } from '../ui/windows.js';
import { battle } from '../scenes/battle.js';

export const caveMap = { name:'Moonless Cave', out:'^', troop:'cave', music:'cave', backdrop:'cave', floor:'cave', mist:true, dark:true, onArrive:enterCave, safe:() => questAt('crystal', 'return') || questAt('crystal', 'release'), tiles:[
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
  scenery:[
    ['crystals', 9, 0], ['crystals', 13, 0], ['crystals', 3, 4], ['stalagmites', 5, 4], ['crystals', 19, 4],
    ['stalagmites', 14, 1], ['stalagmites', 8, 1], ['crystals', 9, 6], ['stalagmites', 14, 6], ['crystals', 10, 11],
    ['crystals', 12, 12],
  ],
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

async function enterCave() {
  const { flags, party } = game.state;
  if (flags.caveSeen || party.length < 2 || !questAt('crystal', 'find')) return;
  flags.caveSeen = true;
  await msg('Mira', 'I asked the Elder about this cave once. Suddenly it was bedtime.');
  await msg('Arin', 'How old were you?');
  await msg('Mira', 'That was last week.');
}
