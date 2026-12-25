import { W, H, T, DIRS, clamp } from '../utils.js';
import { game } from '../state.js';
import { MAPS } from '../maps/index.js';
import { ctx, write, panel } from '../ui/draw.js';
import { SPR, PERSON } from '../art/sprites.js';
import { ground, FRAMES } from '../art/ground.js';
import { SCENERY, sceneryImage, sceneryOf } from '../art/scenery.js';
import { layer } from '../art/tiles.js';
import { player, actors, banner } from './map.js';

export function drawMap() {
  const m = MAPS[game.state.map], mw = m.tiles[0].length * T, mh = m.tiles.length * T;
  const cam = (p, size, view) => Math.round(size <= view ? (size - view) / 2 : clamp(p * T + T / 2 - view / 2, 0, size - view));
  const cx = cam(player.rx, mw, W), cy = cam(player.ry, mh, H);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(m.scenery ? ground(game.state.map)[Math.floor(game.ticks / 30) % FRAMES] : layer(game.state.map)[Math.floor(game.ticks / 40) % 2], -cx, -cy, mw, mh);
  const list = actors.filter(a => a.ev.sprite && (!a.ev.when || a.ev.when())).map(a => ({ id:typeof a.ev.sprite === 'function' ? a.ev.sprite() : a.ev.sprite, x:a.rx, y:a.ry, dir:a.dir, walk:a.rx !== a.x || a.ry !== a.y }));
  list.push({ id:'arin', x:player.rx, y:player.ry, dir:game.state.dir, walk:player.moving });
  if (m.scenery) list.unshift(...sceneryOf(game.state.map, m));   // first, so that people are drawn in front of things in the same row
  list.sort((a, b) => a.y - b.y).forEach(a => {
    if (a.kind) return drawScenery(a, cx, cy);
    const x = Math.round(a.x * T - cx), y = Math.round(a.y * T - cy);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x + 24, y + 42, 18, 6, 0, 0, 7); ctx.fill();
    if (a.id === 'golem') ctx.drawImage(SPR.golem, x - 24, y - 52, 96, 96);
    else if (SPR[a.id].width === PERSON.w * 3) ctx.drawImage(SPR[a.id], a.walk ? [0, 1, 0, 2][Math.floor(game.ticks / 8) % 4] * PERSON.w : 0, Object.keys(DIRS).indexOf(a.dir) * PERSON.h, PERSON.w, PERSON.h, x - 8, y - 26, PERSON.w * 2, PERSON.h * 2);
    else ctx.drawImage(SPR[a.id], x, y - 14 + (a.id === 'crystal' ? Math.sin(game.ticks / 20) * 4 - 6 : 0), 48, 60);
  });
  if (m.leaves) drawLeaves(cx, cy);
  if (m.dark && !m.safe?.()) {
    const px = player.rx * T - cx + 24, py = player.ry * T - cy + 24, g = ctx.createRadialGradient(px, py, 90, px, py, 400);
    g.addColorStop(0, 'rgba(5,3,20,0)'); g.addColorStop(1, 'rgba(5,3,20,.8)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (banner > 0 && !game.busy) { ctx.globalAlpha = Math.min(1, banner / 30); panel(8, 8, 300, 52); write(m.name, 158, 41, { align:'center' }); ctx.globalAlpha = 1; }
}

function drawScenery({ kind, x, y }, cx, cy) {
  const { w, h, tiles = 1 } = SCENERY[kind], left = Math.round((x + tiles / 2) * T - w) - cx, top = (y + 1) * T - h * 2 - cy;
  if (left > W || left + w * 2 < 0 || top > H || top + h * 2 < 0) return;
  if (tiles === 1) { ctx.fillStyle = 'rgba(20,50,30,.28)'; ctx.beginPath(); ctx.ellipse(left + w, top + h * 2 - 4, w * .8, 7, 0, 0, 7); ctx.fill(); }
  ctx.drawImage(sceneryImage(kind), left, top, w * 2, h * 2);
}

// Leaves drifting down. They move with the map, and wrap around at the edges of the screen.
function drawLeaves(cx, cy) {
  const wrap = (n, size) => ((n % size) + size) % size - 20;
  for (let i = 0; i < 14; i++) {
    const t = game.ticks * (.5 + i % 4 * .12), x = wrap(i * 173 - t * .6 + Math.sin(t / 34 + i) * 26 - cx, W + 40), y = wrap(i * 97 + t - cy, H + 40), flat = Math.sin(t / 17 + i) > 0;
    ctx.fillStyle = ['#d9b04a', '#c98a3a', '#86cb62'][i % 3]; ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, flat ? 8 : 4, flat ? 4 : 6);
  }
}
