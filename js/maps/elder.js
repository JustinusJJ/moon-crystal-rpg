import { game, gain } from '../state.js';
import { questAt, setQuest } from '../quests.js';
import { newHero } from '../party.js';
import { sfx } from '../audio.js';
import { fade } from '../timing.js';
import { untilOk, msg, choose } from '../ui/windows.js';
import { title } from '../scenes/title.js';

export const elderMap = { name:'Elder\'s House', music:'village', out:' ', tiles:['WWWWWWWWW','WKKiiiKKW','WiiiiiiiW','WitiiiiiW','WiiiiiiiW','WWWWxWWWW'],
  exits:[ [4,5,'village',5,5,'down'] ],
  events:[ { x:4, y:2, sprite:'elder', dir:'down', act:talkElder },
           { x:6, y:2, sprite:'mira', dir:'down', when:() => questAt('crystal', 'start'), act:() => msg('Mira', 'The Elder has been worried sick. Please, hear what he has to say.') } ] };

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
  } else {
    await msg('Elder', 'The Moon Crystal! I can feel its warmth again. You two have saved us all.');
    await msg('Mira', 'We make a good team, Arin. Where shall we go next?');
    await fade(1, 50); game.scene = 'end'; await fade(0, 50);
    await untilOk(); await fade(1, 30); await title();
  }
}
