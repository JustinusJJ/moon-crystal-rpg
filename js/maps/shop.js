import { openShop } from '../scenes/shop.js';
import { msg } from '../ui/windows.js';
import { bathroomScenery, bathroomEvents } from './bathroom.js';

export const shopMap = { name:'Village Shop', music:'village', out:' ', tiles:[
  'WWWWWWWWWWWWWWWW',
  'WKKiiiiiiipiWppW',   // the shopkeeper's own door is behind the counter
  'WcccccciWiiiWiiW',   // and the counter ends before the wall, so there is a way out
  'WiiiiiiiWiiiiiiW',
  'WpiiiiipWpiiWppW',
  'WWWWxWWWWWWWWWWW'],
  floor:'room', rug:['green', 3, 3, 3, 2], bath:[13, 1, 2, 4], furniture:{ K:'ware-shelf' },
  scenery:[['window', 3, 0], ['window', 5, 0], ['potions', 2, 2], ['potions', 6, 2], ['barrels', 1, 4], ['crates', 7, 4], ['bed-green', 10, 1], ['window', 9, 0], ['dresser', 9, 4], ...bathroomScenery(13)],
  exits:[ [4,5,'village',17,5,'down'] ],
  events:[ { x:4, y:1, sprite:'merchant', dir:'down', act:openShop },
    { x:10, y:1, act:() => msg('', 'The shopkeeper\'s bed. Arin should sleep in his own.') }, ...bathroomEvents(13) ] };
