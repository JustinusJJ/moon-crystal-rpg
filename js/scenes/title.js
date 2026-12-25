import { W } from '../utils.js';
import { game } from '../state.js';
import { loadSave, latestSlot } from '../saves.js';
import { settings } from '../settings.js';
import { newJournal } from '../journal.js';
import { openSettings } from './settings.js';
import { chooseSave, resume } from './slots.js';
import { newHero } from '../party.js';
import { fade, wait } from '../timing.js';
import { sfx } from '../audio.js';
import { ui, msg, choose } from '../ui/windows.js';
import { enterMap } from './map.js';
import { appear, leave, walkTo, faceArin } from './staging.js';

export async function title() {
  game.scene = 'title'; ui.length = 0; game.state = null; game.fade = 0;
  const latest = latestSlot(), none = latest < 0; let index = none ? 0 : 1;
  while (true) {
    index = await choose([{ label:'New Game' }, { label:'Continue', off:none }, { label:'Load', off:none }, { label:'Settings' }], { x:W / 2 - 110, y:416, w:220, tag:'title', cancel:false, index });
    if (index === 1) return resume(loadSave(latest));
    if (index === 2) { const state = await chooseSave(false); if (state) return resume(state); }
    if (index === 3) await openSettings();
    if (index === 0 && (!settings.autosave || !loadSave(0) || await choose([{ label:'Start' }, { label:'Back' }], { x:W / 2 - 230, y:300, w:460, tag:'confirm', title:'A new game will replace the autosave.' }) === 0)) break;
  }
  await fade(1, 25);
  game.state = { party:[newHero('arin')], bag:{ potion:1 }, gold:50, quests:{ crystal:'start' }, flags:{}, journal:newJournal() };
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
