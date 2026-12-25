import { game, gain } from '../state.js';
import { sfx } from '../audio.js';
import { ITEMS } from '../data/items.js';
import { msg } from '../ui/windows.js';
import { offerEquip } from '../scenes/menu.js';

export function chest(id, x, y, item, count = 1) {
  return { x, y, sprite:() => game.state.flags[id] ? 'chest-open' : 'chest', act:async () => {
    if (game.state.flags[id]) return msg('', 'The chest is empty.');
    game.state.flags[id] = true; gain(item, count); sfx('item');
    await msg('', `Found ${ITEMS[item].name}${count > 1 ? ' x' + count : ''}!`);
    if (ITEMS[item].who) await offerEquip(item);
  } };
}
