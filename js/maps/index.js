import { villageMap } from './village.js';
import { homeMap } from './home.js';
import { elderMap } from './elder.js';
import { shopMap } from './shop.js';
import { cottageMap } from './cottage.js';
import { guardPostMap } from './guard-post.js';
import { forestMap } from './forest.js';
import { caveMap } from './cave.js';

// . , grass  = path  # tree  ~ water  r roof  w wall  o window  d door  ^ rock  _ cave floor
// C cave mouth  x exit  W inner wall  i floor  B bed  K bookshelf  t table  c counter  p prop (see the map's scenery list)
export const WALKABLE = '.,=dxCi_', SOLID = '#~rwo^WBKtcp ';

// To add an area: create its file in this folder, then list it here.
export const MAPS = {
  village:villageMap, home:homeMap, elder:elderMap, shop:shopMap, cottage:cottageMap, guardpost:guardPostMap, forest:forestMap, cave:caveMap,
};
