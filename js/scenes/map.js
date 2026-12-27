import { DIRS, rnd, clamp } from '../utils.js';
import { game } from '../state.js';
import { visit } from '../journal.js';
import { autosave } from '../saves.js';
import { held, pressed } from '../input.js';
import { sfx } from '../audio.js';
import { fade } from '../timing.js';
import { TROOPS } from '../data/enemies.js';
import { WALKABLE, MAPS } from '../maps/index.js';
import { ui } from '../ui/windows.js';
import { openMenu } from './menu.js';
import { battle } from './battle.js';

export const player = { rx:0, ry:0, moving:false };   // on-screen position, between tiles while walking
export let actors = [];        // live events on the current map
let entered = 0;               // when the player came to this map
export const timeOnMap = () => game.ticks - entered;
let encounter = 12;     // steps until the next random battle
const tileAt = (x, y) => MAPS[game.state.map].tiles[y]?.[x] ?? MAPS[game.state.map].out;
const actorAt = (x, y) => actors.find(a => a.x === x && a.y === y && (!a.ev.when || a.ev.when()));
export const canWalk = (x, y) => WALKABLE.includes(tileAt(x, y)) && !actorAt(x, y);

// quiet: do not show the name of the place, for scenes
export function enterMap(id, x, y, dir, quiet) {
  Object.assign(game.state, { map:id, x, y, dir }); player.rx = x; player.ry = y; player.moving = false; entered = quiet ? -Infinity : game.ticks;
  visit(id);
  actors = MAPS[id].events.map(ev => ({ ev, x:ev.x, y:ev.y, rx:ev.x, ry:ev.y, dir:ev.dir || 'down', t:60 + rnd(120) }));
}

export async function run(fn) { game.busy = true; try { await fn(); } finally { game.busy = false; } }

export function updateMap() {
  const speed = held.has('dash') ? 1 / 8 : 1 / 14;
  for (const a of actors) {
    const pace = a.speed || 1 / 20; a.rx += clamp(a.x - a.rx, -pace, pace); a.ry += clamp(a.y - a.ry, -pace, pace);
    if (!a.ev.wander || game.busy || --a.t > 0) continue;
    a.t = 80 + rnd(140); a.dir = Object.keys(DIRS)[rnd(4)];
    const nx = a.x + DIRS[a.dir][0], ny = a.y + DIRS[a.dir][1];
    if (canWalk(nx, ny) && tileAt(nx, ny) !== 'd' && !(nx === game.state.x && ny === game.state.y) && Math.abs(nx - a.ev.x) + Math.abs(ny - a.ev.y) <= 2) { a.x = nx; a.y = ny; }
  }
  if (player.moving) {
    player.rx += clamp(game.state.x - player.rx, -speed, speed); player.ry += clamp(game.state.y - player.ry, -speed, speed);
    if (Math.abs(player.rx - game.state.x) + Math.abs(player.ry - game.state.y) > .001) return;
    player.rx = game.state.x; player.ry = game.state.y; player.moving = false; if (arrive()) return;
  }
  if (game.busy || ui.length) return;
  if (pressed.has('cancel')) return void run(openMenu);
  if (pressed.has('ok')) {
    const [dx, dy] = DIRS[game.state.dir]; let x = game.state.x + dx, y = game.state.y + dy;
    if (tileAt(x, y) === 'c') { x += dx; y += dy; }        // talk across counters
    const a = actorAt(x, y);
    if (a) { if (a.ev.dir) a.dir = { up:'down', down:'up', left:'right', right:'left' }[game.state.dir]; return void run(a.ev.act); }
  }
  const dir = Object.keys(DIRS).find(d => held.has(d) || pressed.has(d));
  if (!dir) return;
  game.state.dir = dir; const x = game.state.x + DIRS[dir][0], y = game.state.y + DIRS[dir][1];
  if (canWalk(x, y)) { game.state.x = x; game.state.y = y; player.moving = true; }
}

function arrive() {
  const exit = MAPS[game.state.map].exits.find(e => e[0] === game.state.x && e[1] === game.state.y);
  if (exit) {
    run(async () => { sfx('door'); await fade(1, 14); enterMap(...exit.slice(2)); autosave(); await fade(0, 14);
      const scene = MAPS[game.state.map].onArrive; if (scene) { await scene(); autosave(); } });
    return true;
  }
  const map = MAPS[game.state.map], troops = TROOPS[map.troop];
  if (troops && !map.safe?.() && --encounter <= 0) {
    encounter = 9 + rnd(12); run(() => battle(troops[rnd(troops.length)])); return true;
  }
}
