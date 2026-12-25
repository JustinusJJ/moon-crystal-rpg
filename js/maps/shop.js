import { openShop } from '../scenes/shop.js';

export const shopMap = { name:'Village Shop', music:'village', out:' ', tiles:['WWWWWWWWW','WKKiiiKKW','WcccccccW','WiiiiiiiW','WiiiiiiiW','WWWWxWWWW'],
  exits:[ [4,5,'village',17,5,'down'] ],
  events:[ { x:4, y:1, sprite:'merchant', dir:'down', act:openShop } ] };
