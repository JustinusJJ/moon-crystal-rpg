import { game, gain } from '../state.js';
import { questAt, questReached, setQuest } from '../quests.js';
import { newHero, healAll } from '../party.js';
import { save } from '../saves.js';
import { sfx } from '../audio.js';
import { fade, wait } from '../timing.js';
import { bathroomScenery, bathroomEvents } from './bathroom.js';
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
           { x:11, y:1, act:() => msg('', 'Mira\'s bed. There is a spell book under the pillow.') },
           { x:4, y:2, sprite:'elder', dir:'down', act:talkElder },
           { x:6, y:2, sprite:'mira', dir:'down', when:() => questAt('crystal', 'start'), act:() => msg('Mira', 'The Elder has been worried sick. Please, hear what he has to say.') },
           { x:5, y:4, sprite:'messenger', dir:'up', when:() => questReached('tide', 'start'), act:() => msg('Messenger', 'My feet are finished, but I will show you the road to Tidefall as soon as you are ready.') } ] };

async function talkElder() {
  if (questAt('crystal', 'start')) {
    await msg('Elder', 'Arin, at last. The Moon Crystal has been stolen! Without its light, monsters grow bolder every night.');
    while (await choose([{ label:'I will get it back' }, { label:'Who took it?' }], { x:500, y:330, w:300, tag:'quest', cancel:false }) === 1)
      await msg('Elder', 'A Shadow Golem. It dragged the crystal into the Moonless Cave, beyond the forest.');
    await msg('Mira', 'You are not going alone. My magic can heal you, and burn whatever gets in our way.');
    game.state.party.push(newHero('mira')); setQuest('crystal', 'find'); sfx('level');
    await msg('', 'Mira joined the party!');
    gain('potion', 3); game.state.gold += 80;
    await msg('Elder', 'Take these 3 Potions and 80 gold. Visit the shop in the northeast before you leave. Good luck!');
  } else if (questAt('crystal', 'find')) {
    await msg('Elder', 'The Moonless Cave lies beyond the forest, to the northeast. Rest in your own bed whenever you need to.');
  } else if (questAt('crystal', 'return')) {
    await endPrologue();
  } else {
    await msg('Elder', 'The crystal only needs rest. Please, think of the people of Tidefall instead. They need you now.');
  }
}

async function endPrologue() {
  await msg('Elder', 'The Moon Crystal! I can feel its warmth again. You two have saved us all.');
  await fade(.75, 12); await fade(.2, 8); await fade(.85, 20); await wait(30); await fade(0, 40);
  await msg('', 'The Moon Crystal flickers. Its light comes back, but weaker than before.');
  await msg('Mira', 'Elder, it dimmed. Is it supposed to do that?');
  await msg('Elder', 'It... it is only tired, child. Let it rest, and ask no more about it tonight.');
  sfx('door'); setQuest('crystal', 'done'); setQuest('tide', 'start'); await wait(40);
  await msg('Messenger', 'Is this Hearthwick? I have walked two days from Tidefall, the harbor town. We need help!');
  await msg('Messenger', 'The sea has stopped moving. There is no tide, our boats are stuck in the mud, and food is running out.');
  await msg('Mira', 'First the moon disappears, and now the tide. Arin, this cannot be chance.');
  await msg('Arin', 'Then we go to Tidefall. But first, we rest.');
  healAll(); save();
  await fade(1, 50); game.scene = 'end'; await fade(0, 50);
  await untilOk(); await fade(1, 30); game.scene = 'map'; await fade(0, 30);
}
