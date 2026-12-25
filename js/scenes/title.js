import { W } from '../utils.js';
import { game } from '../state.js';
import { loadSave } from '../saves.js';
import { newHero } from '../party.js';
import { fade } from '../timing.js';
import { ui, msg, choose } from '../ui/windows.js';
import { enterMap } from './map.js';

export async function title() {
  game.scene = 'title'; ui.length = 0; game.state = null; game.fade = 0; const saved = loadSave();
  const i = await choose([{ label:'New Game' }, { label:'Continue', off:!saved }], { x:W / 2 - 110, y:440, w:220, tag:'title', cancel:false, index:saved ? 1 : 0 });
  await fade(1, 25);
  if (i === 1) { game.state = saved; enterMap(game.state.map, game.state.x, game.state.y, game.state.dir); game.scene = 'map'; await fade(0, 25); return; }
  game.state = { party:[newHero('arin')], bag:{ potion:1 }, gold:50, quests:{ crystal:'start' }, flags:{} };
  enterMap('home', 4, 2, 'down'); game.scene = 'map'; await fade(0, 25);
  await msg('', 'A strange, moonless morning in Hearthwick...');
  await msg('Arin', 'The Elder asked to see me. His house is the one to the north.');
}
