import { W, H } from '../utils.js';
import { game } from '../state.js';
import { stat, heroName } from '../party.js';
import { STATUSES } from '../data/statuses.js';
import { statusesOf } from '../statuses.js';
import { hasHeat, heatOf, MAX_HEAT } from '../heat.js';
import { ctx, write, panel, gauge, caption } from '../ui/draw.js';
import { MON } from '../art/monsters.js';
import { BATTLERS, POSES, CELL } from '../art/battlers.js';
import { getImage, footing } from '../art/images.js';
import { personSheet } from '../art/sprites.js';
import { TILE } from '../art/tiles.js';
import { actorOf, spotOf, groundOf, heightOf, poseOf } from './battle-stage.js';
import { drawEffect } from './battle-effects.js';

const FLOATING = ['bat', 'ghost'];

function drawBackdrop({ backdrop }) {
  const scenery = backdrop.image && getImage(backdrop.image);
  if (scenery) return ctx.drawImage(scenery, 0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H); backdrop.sky.forEach((c, i) => g.addColorStop(i * .45, c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { ctx.drawImage(TILE[backdrop.horizon], i * 96 - 24, 176, 96, 96); }
  ctx.fillStyle = backdrop.ground; ctx.fillRect(0, 262, W, H);
}

// The feet stand inside the shadow, slightly in front of its middle
function shadow(x, y, width) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y, width, width * .25, 0, 0, 7); ctx.fill(); }

// Draws one picture of a sheet standing on x, y. When breathing out, the upper part sinks a little while the feet stay put.
function drawStanding(image, sx, sy, cell, x, y, size, out) {
  const waist = Math.round(cell * .72), k = size / cell, left = x - size / 2, top = y - size;
  ctx.drawImage(image, sx, sy + waist, cell, cell - waist, left, top + waist * k, size, (cell - waist) * k);
  ctx.drawImage(image, sx, sy, cell, waist, left, top + (out ? 2 : 0), size, waist * k);
}

function drawFoe(f, index) {
  if (f.alpha <= 0) return;
  const [x, ground] = groundOf(f), floating = FLOATING.includes(f.id), code = MON[f.id], image = getImage('monsters/' + f.id) || code, cell = image === code ? 48 : f.boss ? 160 : 96;
  const feet = footing(image, 0, 0, cell), scale = f.size / cell, lift = actorOf(f).lift - (floating ? Math.sin(game.ticks / 18 + index) * 8 - 20 : 0);
  const y = ground - lift + (floating ? 0 : (cell - feet.bottom) * scale);   // empty rows below the feet do not count
  ctx.globalAlpha = f.alpha; shadow(x + (floating ? 0 : (feet.middle - cell / 2) * scale), ground - 6, floating ? f.size * .24 : feet.half * scale * 1.08);
  if (f.flash % 4 > 1) ctx.globalAlpha = .3;
  drawStanding(image, 0, 0, cell, x, y, f.size, !floating && (game.ticks + index * 17) % 80 > 40);
  ctx.globalAlpha = 1;
  if (f.charge && game.ticks % 30 < 18) write('!', x, y - heightOf(f) + 4, { size:44, align:'center', color:'#ff8f80' });
  if (f.hp > 0) statusesOf(f).forEach((id, n, all) => write(STATUSES[id].label, x + (n - (all.length - 1) / 2) * 62, ground + 14, { size:16, align:'center', color:STATUSES[id].color }));
}

function drawHero(h, index) {
  const [x, ground] = groundOf(h), { lift, flip } = actorOf(h), pose = poseOf(h), cell = POSES.indexOf(pose), sheet = getImage('heroes/' + h.id) || BATTLERS[h.id];
  const sx = cell % 3 * CELL, sy = Math.floor(cell / 3) * CELL, pace = pose === 'weak' ? 44 : 64;
  const feet = footing(sheet, sx, sy, CELL), aside = (feet.middle - CELL / 2) * 2 * (flip ? -1 : 1);
  shadow(x + aside, ground - 4, Math.max(30, feet.half * 2 + 6));
  ctx.save(); ctx.translate(x, ground - lift + (CELL - feet.bottom) * 2); if (flip) ctx.scale(-1, 1);
  drawStanding(sheet, sx, sy, CELL, 0, 0, CELL * 2, pose !== 'down' && (game.ticks + index * 23) % pace > pace / 2);
  ctx.restore();
}

function drawPlate(h, i) {
  const active = game.battle.active === h, chosen = game.battle.ally === i, w = 316, x = W - w - 6 - (active ? 12 : 0), y = 8 + i * 62, portrait = getImage('portraits/' + h.id);
  panel(x, y, w, 60);
  if (active || chosen) { ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 3; ctx.strokeRect(x + 4, y + 4, w - 8, 52); }
  ctx.globalAlpha = h.hp > 0 ? 1 : .4;
  if (portrait) {   // the face; portraits are 96x96 or 192x192
    const k = portrait.width / 96; ctx.imageSmoothingEnabled = k > 1;
    ctx.drawImage(portrait, 26 * k, 8 * k, 50 * k, 50 * k, x + 7, y + 5, 50, 50); ctx.imageSmoothingEnabled = false;
  }
  else { const { sheet, w:frame } = personSheet(h.id); ctx.drawImage(sheet, (frame - 24) / 2, 0, 24, 24, x + 8, y + 5, 48, 48); }
  ctx.globalAlpha = 1;
  const statuses = statusesOf(h).map(id => STATUSES[id].label).join(', ');
  write(heroName(h), x + 66, y + 24, { size:19, color:active ? '#ffd86b' : '#fff' });
  write(h.hp <= 0 ? 'Knocked out' : [...game.battle.covers.values()].includes(h) ? 'Covering' : game.battle.guard.has(h) ? 'Guarding' : game.battle.covers.has(h) ? 'Covered' : statuses || `Lv ${h.lv}`, x + w - 14, y + 23, { size:15, align:'right', color:h.hp > 0 && statuses ? '#c79bff' : '#a9c8ff' });
  gauge('HP', h.hp, stat(h, 'hp'), x + 66, y + 49, 124, ['#e0702f', '#f5c542']); gauge('MP', h.mp, stat(h, 'mp'), x + 202, y + 49, 100, ['#3f7fe0', '#62d0f5']);
  if (hasHeat(h)) drawHeat(x + 122, y + 9, h.hp > 0 ? heatOf(h) : 0);
}

// One small flame for each point of Heat. All of them flicker when the next spell will burn.
const FLAME = ['..#...', '..##..', '.###..', '.####.', '##o##.', '#ooo##', '#ooo##', '.#oo#.'];
function drawHeat(x, y, heat) {
  for (let i = 0; i < MAX_HEAT; i++) {
    const lit = i < heat, hot = heat === MAX_HEAT && game.ticks % 20 < 10;
    FLAME.forEach((row, r) => [...row].forEach((c, n) => { if (c === '.') return; ctx.fillStyle = !lit ? '#39406e' : c === 'o' ? '#ffe9a8' : hot ? '#ff5a3a' : '#ff9a3c'; ctx.fillRect(x + i * 17 + n * 2, y + r * 2, 2, 2); }));
  }
}

const drawArrow = who => { const [x, y] = spotOf(who); write('▼', x, y - heightOf(who) - 8 + Math.sin(game.ticks / 6) * 5, { size:30, align:'center', color:'#ffd86b' }); };

export function drawBattle() {
  const b = game.battle, { party } = game.state;
  drawBackdrop(b);
  ctx.save(); if (b.shake > 0) ctx.translate(Math.sin(b.shake * 2) * 6, 0);
  // Whoever stands lower on the screen is nearer, and covers those behind
  [...b.foes.map((who, i) => [who, () => drawFoe(who, i)]), ...party.map((who, i) => [who, () => drawHero(who, i)])]
    .sort((p, q) => groundOf(p[0])[1] - groundOf(q[0])[1]).forEach(([, drawOne]) => drawOne());
  b.effects.forEach(drawEffect);
  ctx.restore();
  if (b.foes[b.target]) drawArrow(b.foes[b.target]);
  if (party[b.ally]) drawArrow(party[b.ally]);
  party.forEach(drawPlate);
  if (b.log) caption(b.log);
  b.pops.forEach(p => write(p.text, p.x, p.y - Math.min(p.t, 20) * 1.5, { size:36, color:p.color, align:'center' }));
}
