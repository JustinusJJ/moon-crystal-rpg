import { DIRS } from '../utils.js';
import { game } from '../state.js';
import { wait } from '../timing.js';
import { actors, canWalk } from './map.js';

// Helpers that let story events move people around, so that a scene can be shown instead of told

// The person with this sprite who is on the map now
export function personOnMap(id) { return actors.find(a => a.ev.sprite === id && (!a.ev.when || a.ev.when())); }

// Somebody who is only here for one scene. Remove them with leave().
export function appear(id, x, y, dir) {
  const actor = { ev:{ sprite:id, act() {} }, x, y, rx:x, ry:y, dir, t:0 };
  actors.push(actor); return actor;
}
export function leave(actor) { const i = actors.indexOf(actor); if (i >= 0) actors.splice(i, 1); }

// Walks around obstacles to a tile, or to the nearest tile beside it if somebody is standing there
export async function walkTo(actor, x, y, speed = 1 / 14) {
  actor.speed = speed;
  for (const [dir, nx, ny] of findPath(actor, x, y)) {
    actor.dir = dir; actor.x = nx; actor.y = ny;
    while (actor.rx !== nx || actor.ry !== ny) await wait(1);
  }
  delete actor.speed;
}

function findPath(actor, x, y) {
  const free = (tx, ty) => canWalk(tx, ty) && !(tx === game.state.x && ty === game.state.y), taken = !free(x, y);
  const queue = [[actor.x, actor.y, []]], seen = new Set([`${actor.x},${actor.y}`]);
  while (queue.length) {
    const [cx, cy, path] = queue.shift(), distance = Math.abs(cx - x) + Math.abs(cy - y);
    if (distance === 0 || (taken && distance === 1)) return path;
    for (const [dir, [dx, dy]] of Object.entries(DIRS)) {
      const nx = cx + dx, ny = cy + dy, key = `${nx},${ny}`;
      if (!seen.has(key) && free(nx, ny)) { seen.add(key); queue.push([nx, ny, [...path, [dir, nx, ny]]]); }
    }
  }
  return [];   // no way there: stay
}

// Turns somebody towards Arin
export function faceArin(actor) {
  const dx = game.state.x - actor.x, dy = game.state.y - actor.y;
  actor.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
}
