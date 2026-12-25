import { game } from './state.js';
import { STATUSES } from './data/statuses.js';

// A target is a hero or an enemy. Statuses live in the battle, so they are never saved.
export const statusesOf = target => Object.keys(game.battle.statuses.get(target) || {});
export const hasStatus = (target, id) => statusesOf(target).includes(id);

// Rolls the chance on a skill or enemy. Returns the new status, or null.
export function tryInflict(source, target) {
  if (!source.status || target.hp <= 0 || Math.random() >= source.status.chance) return null;
  const { id } = source.status;
  game.battle.statuses.set(target, { ...game.battle.statuses.get(target), [id]:STATUSES[id].turns });
  return STATUSES[id];
}

// Counts one round down and drops the statuses that have run out
export function countDown(target) {
  const left = Object.entries(game.battle.statuses.get(target) || {}).map(([id, turns]) => [id, turns - 1]).filter(([, turns]) => turns > 0);
  game.battle.statuses.set(target, Object.fromEntries(left));
}
