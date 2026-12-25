// Where everyone stands in a battle, how they move, and the effects around them. Positions are where the feet touch the ground.
import { game } from '../state.js';
import { stat } from '../party.js';
import { tween, wait } from '../timing.js';
import { getTop } from '../art/images.js';

const FOE_SPOTS = [[[240, 420]], [[165, 385], [335, 452]], [[118, 372], [262, 412], [406, 452]], [[104, 362], [304, 350], [220, 466], [400, 446]]];
const HERO_SPOTS = [[[650, 420]], [[620, 392], [706, 456]], [[596, 372], [664, 418], [732, 464]]];

export const foeSpots = (count, boss) => boss && count === 1 ? [[250, 468]] : FOE_SPOTS[count - 1];
const isFoe = who => game.battle.foes.includes(who);
export const homeOf = who => isFoe(who) ? [who.x, who.y] : HERO_SPOTS[game.state.party.length - 1][game.state.party.indexOf(who)];

// Movement of one fighter: distance from home along the ground, height above it, and a pose that replaces the usual one
export function actorOf(who) {
  const { actors } = game.battle;
  if (!actors.has(who)) actors.set(who, { dx:0, dy:0, lift:0, pose:null, flip:false });
  return actors.get(who);
}
export function groundOf(who) { const [x, y] = homeOf(who), a = actorOf(who); return [x + a.dx, y + a.dy]; }   // where the shadow falls
export function spotOf(who) { const [x, y] = groundOf(who); return [x, y - actorOf(who).lift]; }
export const heightOf = who => isFoe(who) ? who.size * (1 - getTop('monsters/' + who.id)) : who.hp > 0 ? 122 : 60;
export const isWeak = h => h.hp > 0 && h.hp <= stat(h, 'hp') / 4;

export function poseOf(h) {
  if (h.hp <= 0) return 'down';
  return actorOf(h).pose || (game.battle.guard.has(h) ? 'guard' : isWeak(h) ? 'weak' : game.battle.active === h ? 'ready' : 'idle');
}

export function moveBy(who, dx, dy, frames, hop = 0) {
  const a = actorOf(who), from = [a.dx, a.dy];
  return tween(frames, k => { a.dx = from[0] + (dx - from[0]) * k; a.dy = from[1] + (dy - from[1]) * k; a.lift = Math.abs(Math.sin(k * Math.PI * 2)) * hop; });
}
export async function jump(who, height) { const a = actorOf(who); await tween(20, k => { a.lift = height * k; }); await tween(8, k => { a.lift = height * (1 - k); }); }

// Runs up to an opponent, stopping just in front of them
export async function approach(who, target, delay = 6) {
  const [x, y] = homeOf(who), [tx, ty] = homeOf(target), foe = isFoe(who) ? who : target, side = isFoe(who) ? -1 : 1;
  await wait(delay);
  if (who.boss) return moveBy(who, 70, 0, 16);
  await moveBy(who, tx + side * (foe.size * .28 + 46) - x, ty + 2 - y, 16, 8);
}
export async function goHome(who, delay = 0) { await wait(delay); actorOf(who).pose = null; await moveBy(who, 0, 0, 14, 8); }

// A short jolt after being hit
export async function jolt(who, distance) {
  const a = actorOf(who), from = a.dx;
  await tween(18, k => { a.dx = from + distance * Math.sin(k * Math.PI); });
}

export const effect = (kind, who) => { const [x, y] = spotOf(who); game.battle.effects.push({ kind, x, y:y - heightOf(who) / 2, scale:who.boss ? 1.7 : 1, t:0 }); };
export function pop(text, who, color) { const [x, y] = spotOf(who); game.battle.pops.push({ text, x, y:y - heightOf(who) * .92, color, t:0 }); }
