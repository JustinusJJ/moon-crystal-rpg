import { W } from '../utils.js';
import { game } from '../state.js';
import { loadSave } from '../saves.js';
import { newHero } from '../party.js';
import { fade, wait } from '../timing.js';
import { sfx } from '../audio.js';
import { ui, msg, choose } from '../ui/windows.js';
import { enterMap } from './map.js';
import { appear, leave, walkTo, faceArin } from './staging.js';

export async function title() {
  game.scene = 'title'; ui.length = 0; game.state = null; game.fade = 0; const saved = loadSave();
  const i = await choose([{ label:'New Game' }, { label:'Continue', off:!saved }], { x:W / 2 - 110, y:440, w:220, tag:'title', cancel:false, index:saved ? 1 : 0 });
  await fade(1, 25);
  if (i === 1) { game.state = saved; enterMap(game.state.map, game.state.x, game.state.y, game.state.dir); game.scene = 'map'; await fade(0, 25); return; }
  game.state = { party:[newHero('arin')], bag:{ potion:1 }, gold:50, quests:{ crystal:'start' }, flags:{} };
  enterMap('home', 10, 2, 'down'); game.scene = 'map'; await fade(0, 25);
  await wakeUp();
}

// Mira runs in, shows Arin the dark window and runs out again
async function wakeUp() {
  sfx('door'); const mira = appear('mira', 4, 4, 'up'); await wait(20);
  await msg('Mira', 'Arin! Arin, wake up!');
  await walkTo(mira, 9, 1, 1 / 9); mira.dir = 'up'; game.state.dir = 'left'; await wait(30);
  await msg('Mira', 'Look out of the window. What do you see?');
  game.state.dir = 'up'; await wait(40);
  await msg('Arin', 'Nothing. It is dark.');
  faceArin(mira); game.state.dir = 'left'; await wait(20);
  await msg('Mira', 'Yes. In Hearthwick!');
  await wait(40);
  await msg('Mira', 'The Elder is asking for you. Our house, at the top of the path. And Arin... bring your sword.');
  await walkTo(mira, 4, 4, 1 / 9); sfx('door'); leave(mira);
}
