import { W, H, T, DIRS, clamp } from '../utils.js';
import { game } from '../state.js';
import { MAPS } from '../maps/index.js';
import { ctx, write, panel } from '../ui/draw.js';
import { SPR } from '../art/sprites.js';
import { layer } from '../art/tiles.js';
import { player, actors, banner } from './map.js';

export function drawMap() {
  const m = MAPS[game.state.map], mw = m.tiles[0].length * T, mh = m.tiles.length * T;
  const cam = (p, size, view) => Math.round(size <= view ? (size - view) / 2 : clamp(p * T + T / 2 - view / 2, 0, size - view));
  const cx = cam(player.rx, mw, W), cy = cam(player.ry, mh, H);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(layer(game.state.map)[Math.floor(game.ticks / 40) % 2], -cx, -cy, mw, mh);
  const list = actors.filter(a => a.ev.sprite && (!a.ev.when || a.ev.when())).map(a => ({ id:typeof a.ev.sprite === 'function' ? a.ev.sprite() : a.ev.sprite, x:a.rx, y:a.ry, dir:a.dir, walk:a.rx !== a.x || a.ry !== a.y }));
  list.push({ id:'arin', x:player.rx, y:player.ry, dir:game.state.dir, walk:player.moving });
  list.sort((a, b) => a.y - b.y).forEach(a => {
    const x = Math.round(a.x * T - cx), y = Math.round(a.y * T - cy);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x + 24, y + 42, 17, 6, 0, 0, 7); ctx.fill();
    if (a.id === 'golem') ctx.drawImage(SPR.golem, x - 24, y - 52, 96, 96);
    else if (SPR[a.id].width === 48) ctx.drawImage(SPR[a.id], a.walk ? [0, 1, 0, 2][Math.floor(game.ticks / 8) % 4] * 16 : 0, Object.keys(DIRS).indexOf(a.dir) * 20, 16, 20, x, y - 14, 48, 60);
    else ctx.drawImage(SPR[a.id], x, y - 14 + (a.id === 'crystal' ? Math.sin(game.ticks / 20) * 4 - 6 : 0), 48, 60);
  });
  if (m.dark && game.state.quest < 2) {
    const px = player.rx * T - cx + 24, py = player.ry * T - cy + 24, g = ctx.createRadialGradient(px, py, 90, px, py, 400);
    g.addColorStop(0, 'rgba(5,3,20,0)'); g.addColorStop(1, 'rgba(5,3,20,.8)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (banner > 0 && !game.busy) { ctx.globalAlpha = Math.min(1, banner / 30); panel(8, 8, 300, 52); write(m.name, 158, 41, { align:'center' }); ctx.globalAlpha = 1; }
}
