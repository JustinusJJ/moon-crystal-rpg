import { W, H, T, DIRS, clamp } from '../utils.js';
import { game } from '../state.js';
import { MAPS } from '../maps/index.js';
import { ctx, write, DENSITY } from '../ui/draw.js';
import { ui } from '../ui/windows.js';
import { questAt, questReached } from '../quests.js';
import { OBJECT, isPerson, personSheet, objectImage } from '../art/sprites.js';
import { ground, FRAMES } from '../art/ground.js';
import { SCENERY, sceneryImage, sceneryOf } from '../art/scenery.js';
import { MON } from '../art/monsters.js';
import { getImage } from '../art/images.js';
import { makeCanvas } from '../art/pixels.js';
import { player, actors, timeOnMap } from './map.js';

// How close the camera is. Maps are laid out at 48 pixels per tile and enlarged by this; VW and VH are the part that fits on the screen.
const ZOOM = 1.125, VW = W / ZOOM, VH = H / ZOOM;
const ART = T / 36;   // size of one pixel of the art, which has 36 pixels per tile. ART * ZOOM * DENSITY must be a whole number (now 3).
const snap = n => Math.round(n * ZOOM * DENSITY) / (ZOOM * DENSITY);   // whole pixels on the screen, so that nothing shimmers

export function drawMap() {
  const m = MAPS[game.state.map], mw = m.tiles[0].length * T, mh = m.tiles.length * T;
  const cam = (p, size, view) => snap(size <= view ? (size - view) / 2 : clamp(p * T + T / 2 - view / 2, 0, size - view));
  const cx = cam(player.rx, mw, VW), cy = cam(player.ry, mh, VH);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.scale(ZOOM, ZOOM);
  ctx.drawImage(ground(game.state.map)[Math.floor(game.ticks / 30) % FRAMES], -cx, -cy, mw, mh);
  const list = actors.filter(a => a.ev.sprite && (!a.ev.when || a.ev.when())).map(a => ({ id:typeof a.ev.sprite === 'function' ? a.ev.sprite() : a.ev.sprite, x:a.rx, y:a.ry, dir:a.dir, walk:a.rx !== a.x || a.ry !== a.y, floats:a.floats }));
  list.push({ id:'arin', x:player.rx, y:player.ry, dir:game.state.dir, walk:player.moving });
  list.unshift(...sceneryOf(game.state.map, m));   // first, so that people are drawn in front of things in the same row
  list.sort((a, b) => a.y - b.y).forEach(a => {
    if (a.kind) return drawScenery(a, cx, cy);
    const x = snap(a.x * T - cx), y = snap(a.y * T - cy);
    if (a.id === 'golem') return drawGolem(x, y);
    if (!a.floats) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x + 24, y + 42, 18, 6, 0, 0, 7); ctx.fill(); }
    if (isPerson(a.id)) {
      const { sheet, w, h } = personSheet(a.id), size = h === 64 ? ART : 2, step = a.walk ? [0, 1, 0, 2][Math.floor(game.ticks / 8) % 4] : 0;
      ctx.drawImage(sheet, step * w, Object.keys(DIRS).indexOf(a.dir) * h, w, h, x + 24 - w * size / 2, y + 46 - h * size, w * size, h * size);   // sheets with 64x64 frames have the same pixel size as the other map art
    } else {
      const image = objectImage(a.id), size = scaleOf(image, OBJECT.w), w = image.width * size, h = image.height * size;
      ctx.drawImage(image, x + 24 - w / 2, y + 46 - h + (a.id === 'crystal' ? Math.sin(game.ticks / 20) * 4 - 6 : 0), w, h);
    }
  });
  if (m.leaves) drawLeaves(cx, cy);
  if (m.dark && !m.safe?.()) {
    const px = player.rx * T - cx + 24, py = player.ry * T - cy + 24, g = ctx.createRadialGradient(px, py, 60, px, py, 267);
    g.addColorStop(0, 'rgba(5,3,20,0)'); g.addColorStop(1, 'rgba(5,3,20,.8)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  }
  if (m.night?.()) drawNight(player.rx * T - cx + 24, player.ry * T - cy + 24);
  if (m.moon) drawMoonOnWater(m.moon[0] * T - cx, m.moon[1] * T - cy);
  if (m.mist) drawMist(cx, cy);
  ctx.save(); ctx.beginPath(); ctx.rect(-cx, -cy, mw, mh); ctx.clip();   // no light outside the map
  for (const a of list) if (LIGHTS[a.id] || SCENERY[a.kind]?.glow || (a.kind === 'lamp' && m.lit?.(a.x, a.y))) drawGlow(a, cx, cy);
  ctx.restore();
  ctx.restore();
  if (ui.every(w => w.kind === 'msg')) drawMapName(m.name);
}

// The name of the place, for about three seconds after arriving. Messages do not cover it, so a scene can start meanwhile.
function drawMapName(name) {
  const age = timeOnMap() - 14, length = 190;   // starts when the screen is no longer black
  if (age < 0 || age > length) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, age / 25, (length - age) / 40);
  const across = (r, g, b, alpha) => { const fill = ctx.createLinearGradient(W / 2 - 300, 0, W / 2 + 300, 0); for (const [at, a] of [[0, 0], [.3, alpha], [.7, alpha], [1, 0]]) fill.addColorStop(at, `rgba(${r},${g},${b},${a})`); return fill; };
  ctx.fillStyle = across(8, 10, 30, .78); ctx.fillRect(W / 2 - 300, 64, 600, 68);
  ctx.fillStyle = across(224, 182, 74, 1); ctx.fillRect(W / 2 - 300, 64, 600, 2); ctx.fillRect(W / 2 - 300, 130, 600, 2);
  write(name, W / 2, 109, { size:34, align:'center', color:'#ffe9a8' });
  ctx.restore();
}

// The night. Mira's small light keeps some of it away, and the crystal much more. At the end the full moon makes all of it brighter.
let light = 0, lightTick = 0, asideX = 0, asideY = 0, moon = 0;   // aside: distance from Arin to the light, in tiles; moon: 0 is thin, 1 is full
function drawNight(px, py) {
  const goal = questAt('crystal', 'done') ? 0 : questReached('crystal', 'return') ? 300 : game.state.flags.light ? 150 : 0, full = game.state.flags.moon ? 1 : 0;
  // The light is around Arin, unless somebody in a scene holds it. It glides over when it changes hands.
  const holder = actors.find(a => a.holdsLight), x = holder ? holder.rx - player.rx : 0, y = holder ? holder.ry - player.ry : 0;
  const passed = game.ticks - lightTick, glide = light < 2 ? 0 : .88 ** passed;
  asideX = x + (asideX - x) * glide; asideY = y + (asideY - y) * glide; px += asideX * T; py += asideY * T;
  light = goal + (light - goal) * .96 ** passed; moon = passed > 60 ? full : full + (moon - full) * .985 ** passed; lightTick = game.ticks;
  const dark = .58 - .18 * moon;
  if (light < 2) ctx.fillStyle = `rgba(8,10,48,${dark})`;
  else {
    const g = ctx.createRadialGradient(px, py, light * .25, px, py, light);
    g.addColorStop(0, 'rgba(8,10,48,0)'); g.addColorStop(1, `rgba(8,10,48,${dark})`); ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, VW, VH);
}

// The moon and a few stars, mirrored in the pond. x and y are the middle of the water.
const STARS = [[-54, -22], [-38, 20], [44, -30], [58, 12], [-20, -36], [30, 34]];
function drawMoonOnWater(x, y) {
  if (x < -200 || x > VW + 200 || y < -200 || y > VH + 200) return;
  const dot = (dx, dy, w, color) => { ctx.fillStyle = color; ctx.fillRect(snap(x + dx * ART), snap(y + dy * ART), w * ART, ART); };
  STARS.forEach(([sx, sy], i) => { if (Math.sin(game.ticks / 40 + i * 2) > -.6) dot(sx, sy, 1, '#cfd6ff'); });
  if (moon > .02) {
    const g = ctx.createRadialGradient(x, y, 10, x, y, 190); g.addColorStop(0, `rgba(253,243,207,${.34 * moon})`); g.addColorStop(1, 'rgba(253,243,207,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - 190, y - 190, 380, 380); ctx.restore();
  }
  const r = Math.round(9 + 11 * moon);
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.sqrt(r * r - dy * dy) - ((dy + Math.floor(game.ticks / 24)) % 7 ? 0 : 2 * moon), width = Math.round(half * 2 * (.3 + .7 * moon));   // every seventh row is a ripple
    if (width > 0) dot(Math.round(half + Math.sin(game.ticks / 26 + dy * .8) * .9) - width, dy, width, dy > r * .55 ? '#e6d8a6' : '#fdf3cf');
  }
}

// Images drawn at 36 pixels per tile are 1.5 times as wide as their size in the code. They have the same pixel size as the characters.
const scaleOf = (image, w) => image.width > w ? ART : 2;

function drawScenery({ kind, x, y }, cx, cy) {
  if (kind === 'window' && !questAt('crystal', 'done')) kind = 'window-night';   // moonlight in the glass at the end
  const { w, h, tiles = 1, flat } = SCENERY[kind], left = (x + tiles / 2) * T - w - cx, top = (y + 1) * T - h * 2 - cy, image = sceneryImage(kind), size = scaleOf(image, w);
  if (left > VW || left + w * 2 < 0 || top > VH || top + h * 2 < 0) return;
  if (tiles === 1 && !flat) { ctx.fillStyle = 'rgba(20,20,30,.28)'; ctx.beginPath(); ctx.ellipse(left + w, top + h * 2 - 4, w * .8, 7, 0, 0, 7); ctx.fill(); }
  ctx.drawImage(image, snap(left + w - image.width * size / 2), snap(top + h * 2 - image.height * size), image.width * size, image.height * size);
}

// Leaves drifting down. They move with the map, and wrap around at the edges of the screen.
function drawLeaves(cx, cy) {
  const wrap = (n, size) => ((n % size) + size) % size - 20;
  for (let i = 0; i < 14; i++) {
    const t = game.ticks * (.5 + i % 4 * .12), x = wrap(i * 173 - t * .6 + Math.sin(t / 34 + i) * 26 - cx, VW + 40), y = wrap(i * 97 + t - cy, VH + 40), flat = Math.sin(t / 17 + i) > 0;
    ctx.fillStyle = ['#d9b04a', '#c98a3a', '#86cb62'][i % 3]; ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, flat ? 8 : 4, flat ? 4 : 6);
  }
}

// The golem on the map is its battle image at half size
let golem = null;
function drawGolem(x, y) {
  const image = getImage('monsters/golem');
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 24, y + 40, 52, 12, 0, 0, 7); ctx.fill();
  if (!image) return ctx.drawImage(MON.golem, x - 24, y - 52, 96, 96);
  golem ||= makeCanvas(80, 80, (R, g) => { g.imageSmoothingEnabled = false; g.drawImage(image, 0, 0, 80, 80); });
  ctx.drawImage(golem, x - 56, y - 114, 160, 160);
}

const LIGHTS = { crystal:'#bff0ff', spring:'#6fe3ff' };
function drawGlow({ id, kind, x, y }, cx, cy) {
  const lamp = kind === 'lamp', color = LIGHTS[id] || SCENERY[kind].glow || '#ffb84a', px = x * T - cx + 24, py = y * T - cy + (lamp ? -20 : 12), flicker = 1 + Math.sin(game.ticks / 24 + x * 2) * .08, radius = (lamp ? 150 : 110) * flicker;
  if (px < -radius || px > VW + radius || py < -radius || py > VH + radius) return;
  const g = ctx.createRadialGradient(px, py, 4, px, py, radius); g.addColorStop(0, color + '66'); g.addColorStop(.5, color + '22'); g.addColorStop(1, color + '00');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2); ctx.restore();
}

function drawMist(cx, cy) {
  for (let i = 0; i < 7; i++) {
    const width = 420, x = (((i * 271 + game.ticks * (.25 + i % 3 * .1) - cx) % (VW + width)) + VW + width) % (VW + width) - width / 2, y = (((i * 157 - cy) % (VH + 120)) + VH + 120) % (VH + 120) - 60;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, width / 2); g.addColorStop(0, 'rgba(170,180,230,.13)'); g.addColorStop(1, 'rgba(170,180,230,0)');
    ctx.save(); ctx.translate(x, y); ctx.scale(1, .22); ctx.fillStyle = g; ctx.fillRect(-width / 2, -width / 2, width, width); ctx.restore();
  }
}
