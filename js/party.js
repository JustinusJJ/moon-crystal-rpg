import { game, gain } from './state.js';
import { sfx } from './audio.js';
import { ITEMS } from './data/items.js';
import { HEROES } from './data/heroes.js';

export function newHero(id) {
  const h = { id, lv:HEROES[id].level, exp:0, weapon:HEROES[id].weapon, armor:HEROES[id].armor };
  h.hp = stat(h, 'hp'); h.mp = stat(h, 'mp'); return h;
}

export function stat(h, key) {
  const [base, grow] = HEROES[h.id][key];
  return base + grow * (h.lv - 1) + (ITEMS[h.weapon][key] || 0) * (key !== 'hp' && key !== 'mp') + (ITEMS[h.armor][key] || 0) * (key !== 'hp' && key !== 'mp');
}

export const heroName = h => HEROES[h.id].name;
export const skillsOf = h => HEROES[h.id].skills.filter(([, lv]) => h.lv >= lv).map(([id]) => id);
export const expNeed = lv => 20 + lv * 25;
export const healAll = () => game.state.party.forEach(h => { h.hp = stat(h, 'hp'); h.mp = stat(h, 'mp'); });
export function healHero(h, amount) { const before = h.hp; h.hp = Math.min(stat(h, 'hp'), h.hp + Math.round(amount)); return h.hp - before; }
export const healPower = h => 30 + stat(h, 'mat') * 1.8;

export function canUse(id, h) {
  const it = ITEMS[id];
  if (it.revive) return h.hp <= 0;
  return h.hp > 0 && (it.hp ? h.hp < stat(h, 'hp') : h.mp < stat(h, 'mp'));
}

export function useItem(id, h) {
  const it = ITEMS[id]; gain(id, -1);
  if (it.revive) { h.hp = Math.round(stat(h, 'hp') * it.revive); return `${heroName(h)} is back on their feet!`; }
  if (it.hp) return `${heroName(h)} recovered ${healHero(h, it.hp)} HP.`;
  const before = h.mp; h.mp = Math.min(stat(h, 'mp'), h.mp + it.mp); return `${heroName(h)} recovered ${h.mp - before} MP.`;
}

export function equip(h, id) { const slot = ITEMS[id].type; gain(h[slot]); h[slot] = id; gain(id, -1); sfx('item'); }
