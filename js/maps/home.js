import { healAll } from '../party.js';
import { sfx } from '../audio.js';
import { wait, fade } from '../timing.js';
import { bathroomScenery, bathroomEvents } from './bathroom.js';
import { msg, choose } from '../ui/windows.js';

export const homeMap = { name:'Arin\'s House', music:'village', out:' ', tiles:[
  'WWWWWWWWWWWWWWWW',
  'WKiiiippWiBpWppW',
  'WiiiiiiiWiiiWiiW',
  'WiitiiiiiiiiiiiW',
  'WiiiiiipWiiiWppW',
  'WWWWxWWWWWWWWWWW'],
  floor:'room', rug:['red', 4, 2, 3, 2], bath:[13, 1, 2, 4],
  scenery:[['window', 2, 0], ['fireplace', 4, 0], ['stove', 6, 1], ['cupboard', 7, 1], ['candle', 3, 3], ['plant', 7, 4], ['window', 9, 0], ['dresser', 11, 1], ...bathroomScenery(13)],
  exits:[ [4,5,'village',5,12,'down'] ],
  events:[ { x:10, y:1, act:rest }, ...bathroomEvents(13), { x:1, y:1, act:() => msg('', 'A well-worn book: "Heroes Who Remembered to Save Their Game".') },
    { x:3, y:3, act:() => msg('', 'The old gate log lies open by the candle. The first forty pages are in a different hand.') },
    { x:4, y:0, act:() => msg('', 'Two sword hooks above the fire. The lower one is at a child\'s height.') },
    { x:7, y:1, act:() => msg('', 'Two cups. Only one of them has been used lately.') },
    { x:11, y:1, act:() => msg('', 'A guard\'s cloak, folded with care. A small wooden sword is wrapped inside.') } ] };

async function rest() {
  if (await choose([{ label:'Sleep' }, { label:'Not now' }], { x:560, y:330, w:200, tag:'rest' }) !== 0) return;
  await fade(1, 30); healAll(); sfx('heal'); await wait(30); await fade(0, 30);
  await msg('', 'HP and MP fully restored!');
}
