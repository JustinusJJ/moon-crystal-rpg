import { game, gain } from '../state.js';
import { questAt, questReached, setQuest } from '../quests.js';
import { newHero, healAll } from '../party.js';
import { autosave } from '../saves.js';
import { sfx } from '../audio.js';
import { fade, wait } from '../timing.js';
import { bathroomScenery, bathroomEvents } from './bathroom.js';
import { personOnMap, appear, leave, walkTo, faceArin } from '../scenes/staging.js';
import { untilOk, msg, choose } from '../ui/windows.js';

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
           { x:6, y:1, act:() => msg('', 'One book has been pushed in backwards. Its title is scratched out.') },
           { x:2.3, y:2.5, sprite:'crystal', when:() => questAt('crystal', 'done'), act() {} },   // only seen; the table's own event has the text
           { x:2, y:3, act:lookAtTable },
           { x:4, y:2, sprite:'elder', dir:'down', act:talkElder },
           { x:6, y:2, sprite:'mira', dir:'down', when:() => questAt('crystal', 'start'), act:() => msg('Mira', 'I have made tea twice. Both times it went cold. Please, go and talk to him.') },
           { x:5, y:4, sprite:'messenger', dir:'up', when:() => questReached('tide', 'start'), act:() => msg('Messenger', 'My feet are finished, but I will show you the road to Tidefall as soon as you are ready.') } ] };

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
    await endPrologue();
  } else {
    await msg('Elder Oswin', 'The crystal only needs rest. Please, think of the people of Tidefall instead. They need you now.');
  }
}

async function endPrologue() {
  const elder = personOnMap('elder');
  await msg('Elder Oswin', 'You are back. Both of you.');
  await wait(30);
  await msg('Elder Oswin', 'And the crystal. Yes. Put it there, by the candle.');
  const crystal = appear('crystal', 2.3, 2.5, 'down'); sfx('level'); await wait(70);
  await fade(.75, 12); await fade(.2, 8); await fade(.85, 20); setQuest('crystal', 'done'); leave(crystal);   // the one that stays on the table is weaker
  await wait(30); await fade(0, 40);
  await msg('', 'The Moon Crystal flickers. Its light comes back, but weaker than before.');
  await msg('Mira', 'Elder, it dimmed. Is it supposed to do that?');
  elder.dir = game.state.dir; await wait(60);   // turns away from the question
  await msg('Elder Oswin', 'It... it is only tired, child. Let it rest, and ask no more about it tonight.');
  sfx('door'); setQuest('tide', 'start');
  const messenger = personOnMap('messenger'); Object.assign(messenger, { x:4, y:5, rx:4, ry:5 });
  await walkTo(messenger, 5, 4, 1 / 24); faceArin(messenger); faceArin(elder); game.state.dir = 'down'; await wait(20);
  await msg('Messenger', 'Is this Hearthwick? I have walked two days from Tidefall, the harbor town. We need help!');
  await msg('Messenger', 'The sea has stopped moving. There is no tide, our boats are stuck in the mud, and food is running out.');
  await msg('Mira', 'First the moon disappears, and now the tide. Arin, this cannot be chance.');
  await msg('Arin', 'Then we go to Tidefall. But first, we rest.');
  healAll(); autosave();
  await fade(1, 50); game.scene = 'end'; await fade(0, 50);
  await untilOk(); await fade(1, 30); game.scene = 'map'; await fade(0, 30);
}

async function readMiraBed() {
  await msg('', 'Mira\'s bed. There is a spell book under the pillow, and a scorch mark on the blanket.');
  if (game.state.party.length > 1) await msg('Mira', 'That was already there.');
}

async function lookAtTable() {
  if (!questAt('crystal', 'done')) return msg('', 'A candle, burned almost to the end. Next to it is a cushion with a round hollow in the middle.');
  await msg('', 'The Moon Crystal. The light inside keeps drifting to one side, towards the window.');
}
