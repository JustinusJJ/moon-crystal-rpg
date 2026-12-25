import { msg } from '../ui/windows.js';
import { bathroomScenery, bathroomEvents } from './bathroom.js';

export const guardPostMap = { name:'Guard Post', music:'village', out:' ', tiles:[
  'WWWWWWWWWWWWWWWW',
  'WppiiippWipiWppW',
  'WiiiiiiiWiiiWiiW',
  'WiitiiiiiiiiiiiW',
  'WpiiiiipWiipWppW',
  'WWWWxWWWWWWWWWWW'],
  floor:'room', rug:['red', 4, 2, 3, 2], bath:[13, 1, 2, 4],
  scenery:[['weapon-rack', 1, 1], ['weapon-rack', 2, 1], ['fireplace', 4, 0], ['stove', 6, 1], ['cupboard', 7, 1], ['candle', 3, 3], ['barrels', 1, 4], ['crates', 7, 4], ['window', 9, 0], ['bed-grey', 10, 1], ['dresser', 11, 4], ...bathroomScenery(13)],
  exits:[ [4,5,'village',17,17,'down'] ],
  events:[
    ...[1, 2].map(x => ({ x, y:1, act:() => msg('', 'Swords and spears, all polished. The guard takes this job seriously.') })),
    { x:10, y:1, act:() => msg('', 'The guard\'s bed. The blanket is folded into a perfect square.') },
    ...bathroomEvents(13),
  ] };
