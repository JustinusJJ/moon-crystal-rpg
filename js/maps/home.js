import { healAll } from '../party.js';
import { sfx } from '../audio.js';
import { wait, fade } from '../timing.js';
import { msg, choose } from '../ui/windows.js';

export const homeMap = { name:'Arin\'s House', music:'village', out:' ', tiles:['WWWWWWWWW','WKiiiiiBW','WiiiiiiiW','WiitiiiiW','WiiiiiipW','WWWWxWWWW'],
  floor:'room', rug:['red', 4, 2, 3, 2], scenery:[['window', 2, 0], ['fireplace', 4, 0], ['window', 6, 0], ['candle', 3, 3], ['plant', 7, 4]],
  exits:[ [4,5,'village',5,12,'down'] ],
  events:[ { x:7, y:1, act:rest }, { x:1, y:1, act:() => msg('', 'A well-worn book: "Heroes Who Remembered to Save Their Game".') } ] };

async function rest() {
  if (await choose([{ label:'Sleep' }, { label:'Not now' }], { x:560, y:330, w:200, tag:'rest' }) !== 0) return;
  await fade(1, 30); healAll(); sfx('heal'); await wait(30); await fade(0, 30);
  await msg('', 'HP and MP fully restored!');
}
