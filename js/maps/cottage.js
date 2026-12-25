import { msg } from '../ui/windows.js';
import { bathroomScenery, bathroomEvents } from './bathroom.js';

// Home of Rosa, the Fisherman and Lily
export const cottageMap = { name:'Rosa\'s House', music:'village', out:' ', tiles:[
  'WWWWWWWWWWWWWWWWWW',
  'WKiiiippWpipipWppW',
  'WiiiiiiiWiiiiiWiiW',
  'WiitiiiiiiiiiiiiiW',
  'WiiiiiipWiiiipWppW',
  'WWWWxWWWWWWWWWWWWW'],
  floor:'room', rug:['green', 4, 2, 3, 2], bath:[15, 1, 2, 4],
  scenery:[['window', 2, 0], ['fireplace', 4, 0], ['stove', 6, 1], ['cupboard', 7, 1], ['candle', 3, 3], ['plant', 7, 4], ['bed', 9, 1], ['window', 10, 0], ['bed-rose', 11, 1], ['window', 12, 0], ['bed-gold', 13, 1], ['toys', 13, 4], ...bathroomScenery(15)],
  exits:[ [4,5,'village',5,17,'down'] ],
  events:[
    { x:1, y:1, act:() => msg('', 'Recipes for fish soup, fish pie and fish cake.') },
    { x:9, y:1, act:() => msg('', 'The Fisherman\'s bed. It smells faintly of fish.') },
    { x:11, y:1, act:() => msg('', 'Rosa\'s bed, neatly made. Better not touch it.') },
    { x:13, y:1, act:() => msg('', 'Lily\'s bed. Someone has been jumping on it.') },
    { x:13, y:4, act:() => msg('', 'A box of toys. A wooden knight guards the lid.') },
    ...bathroomEvents(15),
  ] };
