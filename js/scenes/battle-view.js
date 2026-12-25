import { W, H } from '../utils.js';
import { game } from '../state.js';
import { stat, heroName } from '../party.js';
import { STATUSES } from '../data/statuses.js';
import { statusesOf } from '../statuses.js';
import { ctx, write, panel, gauge } from '../ui/draw.js';
import { MON } from '../art/monsters.js';
import { getImage, getTop } from '../art/images.js';
import { SPR } from '../art/sprites.js';
import { TILE } from '../art/tiles.js';

// Top of a hero's row in the status window, which holds up to three heroes
export const heroRowY = i => H - 158 + i * (game.state.party.length > 2 ? 51 : 70);

export function drawBattle() {
  const { backdrop } = game.battle;
  const scenery = backdrop.image && getImage(backdrop.image);
  if (scenery) ctx.drawImage(scenery, 0, 0, W, H);
  else {
    const g = ctx.createLinearGradient(0, 0, 0, H); backdrop.sky.forEach((c, i) => g.addColorStop(i * .45, c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { ctx.drawImage(TILE[backdrop.horizon][0], i * 96 - 24, 176, 96, 96); }
    ctx.fillStyle = backdrop.ground; ctx.fillRect(0, 262, W, H);
  }
  ctx.save(); if (game.battle.shake > 0) ctx.translate(Math.sin(game.battle.shake * 2) * 6, 0);
  game.battle.foes.forEach((f, i) => {
    if (f.alpha <= 0) return; const s = f.size, y = 396 - s + (f.id === 'bat' || f.id === 'ghost' ? Math.sin(game.ticks / 18) * 8 - 20 : 0);
    ctx.globalAlpha = f.alpha; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(f.x, 388, s * .36, 14, 0, 0, 7); ctx.fill();
    if (f.flash % 4 > 1) ctx.globalAlpha = .3;
    ctx.drawImage(getImage('monsters/' + f.id) || MON[f.id], f.x - s / 2, y, s, s); ctx.globalAlpha = 1;
    if (f.charge && game.ticks % 30 < 18) write('!', f.x, y + s * getTop('monsters/' + f.id) + 4, { size:44, align:'center', color:'#ff8f80' });
    if (f.hp > 0) statusesOf(f).forEach((id, n, all) => write(STATUSES[id].label, f.x + (n - (all.length - 1) / 2) * 62, 408, { size:16, align:'center', color:STATUSES[id].color }));
    if (game.battle.target === i) write('▼', f.x, y + s * getTop('monsters/' + f.id) - 6 + Math.sin(game.ticks / 6) * 5, { size:30, align:'center', color:'#ffd86b' });
  });
  ctx.restore();
  panel(216, H - 176, W - 224, 168);
  const small = game.state.party.length > 2;
  game.state.party.forEach((h, i) => {
    const y = heroRowY(i), height = small ? 50 : 68;
    if (game.battle.active === h) { ctx.fillStyle = 'rgba(150,190,255,.25)'; ctx.fillRect(228, y - 4, W - 248, height); }
    ctx.globalAlpha = h.hp > 0 ? 1 : .4;
    if (small) ctx.drawImage(SPR[h.id], 0, 0, 16, 14, 238, y, 48, 42);   // head and shoulders
    else ctx.drawImage(SPR[h.id], 0, 0, 16, 20, 238, y, 48, 60);
    ctx.globalAlpha = 1;
    write(heroName(h), 300, y + (small ? 19 : 26), { size:small ? 20 : 22 });
    const statuses = statusesOf(h).map(id => STATUSES[id].label).join(', ');
    write(h.hp <= 0 ? 'Knocked out' : game.battle.guard.has(h) ? 'Guarding' : statuses || `Lv ${h.lv}`, 300, y + (small ? 38 : 50), { size:small ? 15 : 16, color:h.hp > 0 && statuses ? '#c79bff' : '#a9c8ff' });
    const barY = y + (small ? 28 : 34);
    gauge('HP', h.hp, stat(h, 'hp'), 430, barY, 200, ['#e0702f', '#f5c542']); gauge('MP', h.mp, stat(h, 'mp'), 650, barY, 134, ['#3f7fe0', '#62d0f5']);
  });
  if (game.battle.log) { panel(8, 8, W - 16, 56); write(game.battle.log, 32, 44); }
  game.battle.pops.forEach(p => write(p.text, p.x, p.y - Math.min(p.t, 20) * 1.5, { size:36, color:p.color, align:'center' }));
}
