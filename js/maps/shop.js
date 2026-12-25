import { openShop } from '../scenes/shop.js';

export const shopMap = { name:'Village Shop', music:'village', out:' ', tiles:['WWWWWWWWW','WKKiiiKKW','WcccccccW','WiiiiiiiW','WpiiiiipW','WWWWxWWWW'],
  floor:'room', rug:['green', 3, 3, 3, 2], furniture:{ K:'ware-shelf' }, scenery:[['window', 3, 0], ['window', 5, 0], ['potions', 2, 2], ['potions', 6, 2], ['barrels', 1, 4], ['crates', 7, 4]],
  exits:[ [4,5,'village',17,5,'down'] ],
  events:[ { x:4, y:1, sprite:'merchant', dir:'down', act:openShop } ] };
