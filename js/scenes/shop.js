import { game, gain } from '../state.js';
import { questReached } from '../quests.js';
import { sfx } from '../audio.js';
import { ITEMS, SHOP } from '../data/items.js';
import { msg, choose, withPanel } from '../ui/windows.js';
import { write, panel } from '../ui/draw.js';
import { offerEquip } from './menu.js';

export async function openShop() {
  await msg('Merchant', questReached('crystal', 'return') ? 'Welcome! Fresh potions, sharp blades. What will it be?' : 'Welcome! No, I have no lanterns. In Hearthwick, who would have bought one? But I have potions and sharp blades.');
  await withPanel(() => { panel(560, 72, 248, 66); write(`${game.state.gold} G`, 784, 114, { align:'right', color:'#ffd86b' }); }, async () => {
    let i = 0;
    while ((i = await choose(SHOP.map(id => ({ label:ITEMS[id].name, right:ITEMS[id].cost + ' G', text:`${ITEMS[id].text}.  You have ${(game.state.bag[id] || 0) + game.state.party.filter(h => h.weapon === id || h.armor === id).length}.`, off:game.state.gold < ITEMS[id].cost })), { x:8, y:72, w:540, help:true, tag:'shop', index:i })) >= 0) {
      const id = SHOP[i]; game.state.gold -= ITEMS[id].cost; gain(id); sfx('item');
      if (ITEMS[id].who) await offerEquip(id);
    }
  });
  await msg('Merchant', 'Come back in one piece!');
}
