import { game } from './state.js';
import { stat, heroName } from './party.js';
import { HEROES } from './data/heroes.js';

// Heat belongs to heroes with `heat: true`. Attack spells build it up and healing uses it. It lasts for one battle, so it is never saved.
export const MAX_HEAT = 3;
const BONUS = .15, BURN = .1;   // extra power for each point, and the share of max HP lost by casting at full Heat

export const hasHeat = h => !!HEROES[h.id].heat;
export const heatOf = h => game.battle.heat.get(h) || 0;
export const heatPower = h => 1 + heatOf(h) * BONUS;
export const coolDown = h => game.battle.heat.set(h, 0);

// After an attack spell. Returns the damage if the hero got burned, which leaves at least 1 HP.
export function heatUp(h) {
  if (!hasHeat(h)) return 0;
  if (heatOf(h) < MAX_HEAT) { game.battle.heat.set(h, heatOf(h) + 1); return 0; }
  const burn = Math.min(h.hp - 1, Math.round(stat(h, 'hp') * BURN));
  coolDown(h); h.hp -= burn; return burn;
}

// What the skill menu says about a skill right now
export function skillText(skill, h) {
  const heat = heatOf(h), bonus = Math.round(heat * BONUS * 100);
  if (!heat || !(skill.magic || skill.heal)) return skill.text;
  if (skill.heal) return `${skill.text}. Uses the Heat: +${bonus}%`;
  return `${skill.text}. Heat: +${bonus}%${heat === MAX_HEAT ? `, but it will burn ${heroName(h)}!` : ''}`;
}
