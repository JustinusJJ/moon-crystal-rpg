import { game, gain } from '../state.js';
import { questAt, setQuest } from '../quests.js';
import { newHero } from '../party.js';
import { autosave } from '../saves.js';
import { sfx } from '../audio.js';
import { wait } from '../timing.js';
import { bathroomScenery, bathroomEvents } from './bathroom.js';
import { personOnMap, appear, leave, walkTo, faceArin } from '../scenes/staging.js';
import { msg, choose } from '../ui/windows.js';

export const elderMap = { name:'Elder\'s House', music:'village', out:' ', tiles:[
  'WWWWWWWWWWWWWWWW',
  'WKKiiiKpWpipWppW',
  'WiiiiiiiWiiiWiiW',
  'WitiiiiiiiiiiiiW',
  'WpiiiiipWiipWppW',
  'WWWWxWWWWWWWWWWW'],
  floor:'room', rug:['violet', 3, 2, 3, 2], bath:[13, 1, 2, 4],
  scenery:[['window', 3, 0], ['banner', 4, 0], ['window', 5, 0], ['candle', 2, 3], ['plant', 1, 4], ['plant', 7, 4], ['bed-violet', 9, 1], ['window', 10, 0], ['bed-rose', 11, 1], ['stove', 7, 1], ['dresser', 11, 4], ...bathroomScenery(13)],
  exits:[ [4,5,'village',5,5,'down'] ],
  events:[ ...bathroomEvents(13),
           { x:9, y:1, act:() => msg('', 'The Elder\'s bed. It looks as if nobody has slept in it for days.') },
           { x:11, y:1, act:readMiraBed },
           { x:1, y:1, act:() => msg('', 'Old stories about the moon. Somebody very young has drawn stars in all the margins.') },
           { x:2, y:1, act:() => msg('', 'The village records. The first page says: "We came for the light, and we stayed."') },
           { x:6, y:1, act:() => msg('', questAt('crystal', 'done') ? 'There is a gap between the books. Mira is reading that one.' : 'One book has been pushed in backwards. Its title is scratched out.') },
           { x:2, y:3, act:lookAtTable },
           { x:4, y:2, sprite:'elder', dir:'down', act:talkElder },
           { x:6, y:2, sprite:'mira', dir:'down', when:() => questAt('crystal', 'start'), act:() => msg('Mira', 'I have made tea twice. Both times it went cold. Please, go and talk to him.') } ] };

async function talkElder() {
  if (questAt('crystal', 'start')) {
    const elder = personOnMap('elder'), mira = personOnMap('mira');
    await msg('Elder Oswin', 'Arin. The Moon Crystal has been stolen.');
    await wait(30); sfx('encounter'); await wait(50);
    await msg('Elder Oswin', 'Did you hear that? They have never come so close to the houses before.');
    while (await choose([{ label:'I will get it back' }, { label:'Who took it?' }], { x:500, y:330, w:300, tag:'quest', cancel:false }) === 1)
      await msg('Elder Oswin', 'A Shadow Golem. It dragged the crystal into the Moonless Cave, beyond the forest.');
    await walkTo(mira, game.state.x, game.state.y); mira.dir = elder.dir === 'down' ? 'up' : 'left';
    await msg('Mira', 'I have already packed.');
    await msg('Elder Oswin', 'Mira. No.');
    await msg('Mira', 'You told me stories about that crystal every night until I fell asleep. You cannot send me to bed for this one.');
    elder.dir = game.state.dir; await wait(70); faceArin(elder); await wait(20);   // looks away before giving in
    await msg('Elder Oswin', '... Take these, then. Both of you.');
    game.state.party.push(newHero('mira')); setQuest('crystal', 'find'); sfx('level');
    await msg('', 'Mira joined the party!');
    gain('potion', 3); game.state.gold += 80; sfx('item');
    await msg('', 'Received 3 Potions and 80 gold!');
    await msg('Mira', 'If something hurts you, I heal you. If something annoys me, I burn it. Shall we see Tuck at the shop in the northeast first?');
    await msg('Elder Oswin', 'Arin... when you find the crystal, do not look into it for long. Just bring it home.');
  } else if (questAt('crystal', 'find')) {
    await msg('Elder Oswin', 'The Moonless Cave lies beyond the forest, to the northeast. Rest in your own bed whenever you need to.');
  } else if (questAt('crystal', 'return')) {
    await tellTheTruth();
  } else if (questAt('crystal', 'release')) {
    await msg('Elder Oswin', 'Go on. I will come after you. I only need a moment.');
  } else {
    await msg('Elder Oswin', 'Mira has questions. They are written down, and they are numbered.');
  }
}

// The crystal shows that it wants to leave, and the Elder runs out of excuses
async function tellTheTruth() {
  const elder = personOnMap('elder'), { x, y } = game.state;
  await msg('Elder Oswin', 'You are back. Both of you.');
  await wait(30);
  await msg('Elder Oswin', 'And the crystal. Yes. Put it there, by the candle.');
  const crystal = appear('crystal', 2.3, 2.5, 'down'), mira = appear('mira', x, y, 'left'); crystal.floats = true; sfx('level');
  await walkTo(mira, 3, 3); mira.dir = 'up'; game.state.dir = 'left'; await wait(40);
  Object.assign(crystal, { x:3, y:.9, speed:1 / 60 }); await wait(130);   // towards the window
  await msg('Mira', 'It is trying to get out. Elder, why is it trying to get out?');
  elder.dir = 'right'; await wait(70);   // looks away
  await msg('Mira', 'If you say that it is bedtime, I will scream.');
  await wait(60);
  await msg('Arin', 'The golem kept saying that the light was its own.');
  await wait(50); elder.dir = 'down'; await wait(30);
  await msg('Elder Oswin', 'It was not stealing, Arin. It was sent to bring back what we stole.');
  await msg('Elder Oswin', 'Our people were afraid of the dark. So one night, when the moon lay in the pond, they took some of it home.');
  await msg('Elder Oswin', 'And every year there is a little less moon, and a little more in the forest.');
  await wait(50); mira.dir = 'right'; await wait(20);
  await msg('Mira', 'You told me every story about the moon. Every single one.');
  await msg('Elder Oswin', 'All but one.');
  await wait(70);
  await msg('Arin', 'Then we take it back to the pond.');
  await msg('Elder Oswin', 'It will be dark here. Not for one night. Every night.');
  await msg('Arin', 'We have lamps. Nobody has ever used them.');
  await walkTo(mira, 3, 2); mira.dir = 'up'; await wait(20); leave(crystal); sfx('item'); setQuest('crystal', 'release');
  await msg('', 'Mira takes the Moon Crystal from the window, and puts it in Arin\'s hands without a word.');
  await walkTo(mira, x, y); leave(mira); autosave();
}

async function readMiraBed() {
  await msg('', 'Mira\'s bed. There is a spell book under the pillow, and a scorch mark on the blanket.');
  if (game.state.party.length > 1) await msg('Mira', 'That was already there.');
}

async function lookAtTable() {
  await msg('', questAt('crystal', 'done') ? 'A new candle. The cushion is back on a chair, where cushions belong.' : 'A candle, burned almost to the end. Next to it is a cushion with a round hollow in the middle.');
}
