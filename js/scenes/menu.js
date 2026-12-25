import { W, H } from '../utils.js';
import { game } from '../state.js';
import { questLog } from '../quests.js';
import { save } from '../saves.js';
import { stat, heroName, skillsOf, expNeed, healHero, healPower, canUse, useItem, equip } from '../party.js';
import { sfx } from '../audio.js';
import { ITEMS } from '../data/items.js';
import { HEROES } from '../data/heroes.js';
import { SKILLS } from '../data/skills.js';
import { msg, choose, withPanel } from '../ui/windows.js';
import { ctx, write, wrap, panel, gauge } from '../ui/draw.js';
import { personSheet } from '../art/sprites.js';

function drawParty() {
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H);
  panel(8, H - 74, 232, 66); write(`${game.state.gold} G`, 216, H - 32, { align:'right', color:'#ffd86b' });
  panel(248, 72, W - 256, H - 80);
  game.state.party.forEach((h, i) => {
    const y = 88 + i * 176;   // room for three heroes
    const { sheet, w, h:tall } = personSheet(h.id), size = tall > 36 ? 2 : 3;
    ctx.drawImage(sheet, 0, 0, w, tall, 316 - w * size / 2, y + (tall > 36 ? 120 : 110) - tall * size, w * size, tall * size);
    write(heroName(h), 400, y + 20, { size:26 }); write(HEROES[h.id].role, 784, y + 20, { align:'right', color:'#a9c8ff' });
    write(`Level ${h.lv}`, 400, y + 48); write(`Next level: ${expNeed(h.lv) - h.exp} EXP`, 784, y + 48, { align:'right', size:18 });
    gauge('HP', h.hp, stat(h, 'hp'), 400, y + 80, 384, ['#e0702f', '#f5c542']); gauge('MP', h.mp, stat(h, 'mp'), 400, y + 110, 384, ['#3f7fe0', '#62d0f5']);
    write(`ATK ${stat(h, 'atk')}   DEF ${stat(h, 'def')}   MAT ${stat(h, 'mat')}   AGI ${stat(h, 'agi')}`, 784, y + 136, { size:18, align:'right' });
    write(`${ITEMS[h.weapon].name}, ${ITEMS[h.armor].name}`, 272, y + 136, { size:18, color:'#c9cbe0' });
  });
}

export const bagList = filter => Object.keys(game.state.bag).filter(id => filter(ITEMS[id]));
export const pickHero = (o = {}, heroes = game.state.party) => choose(heroes.map(h => ({ label:heroName(h), right:`HP ${h.hp}` })), { x:248, y:300, w:280, tag:'ally', ...o });

export async function openMenu() {
  sfx('ok');
  await withPanel(drawParty, async () => {
    let index = 0;
    while (true) {
      index = await choose(['Items', 'Skills', 'Equip', 'Quests', 'Save', 'Close'].map(label => ({ label })), { x:8, y:72, w:232, tag:'menu', index });
      if (index === 0) await menuItems();
      else if (index === 1) await menuSkills();
      else if (index === 2) await menuEquip();
      else if (index === 3) await menuQuests();
      else if (index === 4) { const ok = save(); sfx(ok ? 'item' : 'buzz'); await msg('', ok ? 'Game saved.' : 'This browser blocked saving.'); }
      else return;
    }
  });
}

async function menuItems() {
  let i = 0;
  while (true) {
    const ids = bagList(() => true);
    if (!ids.length) return msg('', 'Your bag is empty.');
    i = await choose(ids.map(id => ({ label:ITEMS[id].name, right:'x' + game.state.bag[id], text:ITEMS[id].text, off:ITEMS[id].type !== 'use' })), { x:248, y:72, w:380, help:true, tag:'items', index:i });
    if (i < 0) return;
    const t = await pickHero(); if (t < 0) continue;
    if (!canUse(ids[i], game.state.party[t])) { sfx('buzz'); await msg('', 'It would have no effect.'); continue; }
    sfx('heal'); await msg('', useItem(ids[i], game.state.party[t]));
  }
}

async function menuSkills() {
  const who = await pickHero({ y:72 }); if (who < 0) return;
  const h = game.state.party[who]; let i = 0;
  while (true) {
    const ids = skillsOf(h);
    i = await choose(ids.map(id => ({ label:SKILLS[id].name, right:SKILLS[id].mp + ' MP', text:SKILLS[id].text, off:!SKILLS[id].heal || h.mp < SKILLS[id].mp || h.hp <= 0 })), { x:248, y:72, w:340, help:true, tag:'skills', index:i });
    if (i < 0) return;
    const t = await pickHero(); if (t < 0) continue;
    const ally = game.state.party[t];
    if (ally.hp <= 0 || ally.hp === stat(ally, 'hp')) { sfx('buzz'); await msg('', 'It would have no effect.'); continue; }
    h.mp -= SKILLS[ids[i]].mp; sfx('heal'); await msg('', `${heroName(ally)} recovered ${healHero(ally, healPower(h))} HP.`);
  }
}

async function menuEquip() {
  const who = await pickHero({ y:72 }); if (who < 0) return;
  const h = game.state.party[who];
  while (true) {
    const slot = ['weapon', 'armor'][await choose([{ label:'Weapon', right:ITEMS[h.weapon].name }, { label:'Armor', right:ITEMS[h.armor].name }], { x:248, y:72, w:400, tag:'slot' })];
    if (!slot) return;
    const ids = bagList(it => it.type === slot && it.who === h.id);
    if (!ids.length) { await msg('', 'Nothing else to equip.'); continue; }
    const i = await choose(ids.map(id => ({ label:ITEMS[id].name, text:ITEMS[id].text })), { x:248, y:180, w:400, help:true, tag:'gear' });
    if (i >= 0) equip(h, ids[i]);
  }
}

export async function offerEquip(id) {
  const h = game.state.party.find(p => p.id === ITEMS[id].who); if (!h) return;
  if (await choose([{ label:`Equip on ${heroName(h)}` }, { label:'Keep in bag' }], { x:270, y:250, w:280, tag:'equipnow' }) === 0) equip(h, id);
}

async function menuQuests() {
  const quests = questLog(); let index = 0;
  const drawDetails = () => {
    const quest = quests[index];
    ctx.fillStyle = '#0b0d2b'; ctx.fillRect(252, 76, W - 264, H - 88);   // hides the party behind this page
    panel(248, 72, W - 256, H - 80);
    write(quest.name, 272, 366, { size:26, color:'#ffd86b' });
    write(quest.done ? 'Completed' : quest.main ? 'Main story' : 'Side quest', 784, 366, { size:18, align:'right', color:'#a9c8ff' });
    if (!quest.done) wrap(quest.text, 512).forEach((line, i) => write(line, 272, 408 + i * 34));
  };
  await withPanel(drawDetails, async () => {
    const items = quests.map(q => ({ label:q.name, right:q.done ? 'Done' : '' }));
    while (await choose(items, { x:248, y:72, w:W - 256, rows:6, tag:'quests', index, onMove:i => { index = i; } }) >= 0);
  });
}
