// The ground of every map: 36 pixels per tile, which gives it the same pixel size as the characters. Outside and in the cave, edges are rounded.
import { MAPS } from '../maps/index.js';
import { makeCanvas, hash, smooth } from './pixels.js';
import { ROCK, rockColor } from './rock.js';

export const CELL = 36, FRAMES = 3;
const K = CELL / 24;   // shapes are laid out at 24 units per tile; small details are drawn pixel by pixel
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const palette = colors => Object.fromEntries(Object.entries(colors).map(([name, hex]) => [name, rgb(hex)]));
const GRASS = palette({ base:'#5ba84c', light:'#66b356', dark:'#529b45', blade:'#458c3b', tip:'#86cb62' });
const SHADE = palette({ base:'#4c9443', light:'#559d49', dark:'#42853c', blade:'#37753a', tip:'#6fb257' });   // under and around the trees of a forest
const PATH = palette({ rim:'#a27c50', edge:'#c19a66', base:'#d3b27a', light:'#e0c491', dark:'#c3a069', stone:'#aa9272' });
const WATER = palette({ bank:'#7a6a48', rim:'#27568f', foam:'#a9dcf4', shallow:'#549fe0', base:'#3d85d3', deep:'#3576c2' });

// How far inside a kind of terrain a point is, from 0 to 1. The edge is at 0.5, which rounds the corners.
const masks = new Map();   // for each map: which tiles are of a kind, with a border so that the edge tiles continue outwards
function maskOf(tiles, kinds) {
  if (!masks.has(tiles)) masks.set(tiles, {});
  return masks.get(tiles)[kinds] ||= Array.from({ length:tiles.length + 2 }, (_, y) => { const row = tiles[Math.min(tiles.length - 1, Math.max(0, y - 1))]; return Array.from({ length:row.length + 2 }, (_, x) => kinds.includes(row[Math.min(row.length - 1, Math.max(0, x - 1))]) ? 1 : 0); });
}
function depth(tiles, kinds, px, py) {
  const mask = maskOf(tiles, kinds), x = Math.max(0, (px + .5) / CELL + .5), y = Math.max(0, (py + .5) / CELL + .5), x0 = Math.min(Math.floor(x), mask[0].length - 2), y0 = Math.min(Math.floor(y), mask.length - 2), u = x - x0, v = y - y0, a = mask[y0], b = mask[y0 + 1];
  return (a[x0] * (1 - u) + a[x0 + 1] * u) * (1 - v) + (b[x0] * (1 - u) + b[x0 + 1] * u) * v;
}

function pathColor(d, x, y) {
  if (d < .55) return PATH.rim;
  if (d < .63) return PATH.edge;
  const pebble = hash(x >> 2, y >> 2, 5);
  if (pebble > .965) return (y & 3) === 3 || (x & 3) === 3 ? PATH.base : (y & 3) === 2 ? PATH.edge : PATH.stone;
  const n = hash(x >> 1, y, 6); return n > .95 ? PATH.light : n < .05 ? PATH.dark : smooth(x / 21, y / 14, 7) > .66 ? PATH.light : PATH.base;
}

function waterColor(d, x, y) {
  if (d < .53) return WATER.bank;
  if (d < .58) return WATER.rim;
  if (d < .62) return WATER.foam;
  return d < .8 ? WATER.shallow : smooth(x / 18, y / 10, 8) > .55 ? WATER.deep : WATER.base;
}

function grassColor(x, y, GRASS) {
  // Tufts: a few blades on a loose grid
  const gx = Math.floor(x / 9), gy = Math.floor(y / 8);
  if (hash(gx, gy, 1) > .62) {
    const dx = x - gx * 9 - 2 - Math.floor(hash(gx, gy, 2) * 3), dy = y - gy * 8 - 2 - Math.floor(hash(gx, gy, 3) * 3);
    if ((dx === 0 && (dy === 1 || dy === 2)) || (dx === 2 && dy >= 0 && dy <= 2) || (dx === 4 && (dy === 1 || dy === 2))) return dy === (dx === 2 ? 0 : 1) ? GRASS.tip : GRASS.blade;
  }
  const patch = smooth(x / 51, y / 36, 4) * .6 + smooth((x + y) / 25, (y - x) / 22, 10) * .4 + (hash(x >> 1, y >> 1, 9) - .5) * .08;
  return patch > .64 ? GRASS.light : patch < .34 ? GRASS.dark : GRASS.base;
}

function paintGround({ tiles, floor }, w, h) {
  return makeCanvas(w, h, (R, g) => {
    const image = g.getImageData(0, 0, w, h), data = image.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const wobble = (smooth(x / 7, y / 7, 3) - .5) * .2, path = depth(tiles, '=dC', x, y) + wobble, water = depth(tiles, '~', x, y) + wobble;
      let color = water >= .5 ? waterColor(water, x, y) : path >= .5 ? pathColor(path, x, y) : grassColor(x, y, floor === 'forest' && depth(tiles, '#p^', x, y) + wobble * 1.6 > .22 ? SHADE : GRASS);
      if (path < .5 && water < .5 && (path > .44 || water > .43)) color = GRASS.blade;   // longer grass along the edges
      const i = (y * w + x) * 4; data[i] = color[0]; data[i + 1] = color[1]; data[i + 2] = color[2]; data[i + 3] = 255;
    }
    g.putImageData(image, 0, 0);
    tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === ',') flowers(R, tx * CELL, ty * CELL, tx + ty); }));
    if (floor === 'forest') tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === '.' || c === '=') litter(R, tx * CELL, ty * CELL, tx * 31 + ty, c === '='); }));
  });
}

function flowers(R, x, y, seed) {
  for (let i = 0; i < 6; i++) {
    const fx = x + 4 + i % 3 * 11 + Math.floor(hash(i, seed, 1) * 6), fy = y + 5 + Math.floor(i / 3) * 14 + Math.floor(hash(i, seed, 2) * 9), color = ['#ffe07a', '#ff9ab0', '#ffffff', '#c9a6ff'][(i + seed) % 4];
    R(fx, fy + 2, 1, 5, '#3a7d34'); R(fx + 1, fy + 4, 2, 1, '#3a7d34'); R(fx - 2, fy, 5, 1, color); R(fx, fy - 2, 1, 5, color); R(fx - 1, fy - 1, 3, 3, color); R(fx, fy, 1, 1, '#f0a030');
  }
}

// Fallen leaves, pebbles and small mushrooms on a forest floor
function litter(R, x, y, seed, onPath) {
  for (let i = 0; i < 3; i++) if (hash(seed, i, 21) > .55) R(x + 2 + Math.floor(hash(seed, i, 22) * 30), y + 2 + Math.floor(hash(seed, i, 23) * 30), 3, 1, ['#c98a3a', '#a4622e', '#d9b04a'][i]);
  if (onPath) return;   // only leaves
  const kind = hash(seed, 9, 24), px = x + 6 + Math.floor(hash(seed, 9, 25) * 22), py = y + 7 + Math.floor(hash(seed, 9, 26) * 20);
  if (kind > .93) { R(px, py + 2, 2, 3, '#f0dcb8'); R(px - 2, py, 6, 2, '#c8443c'); R(px - 1, py - 1, 4, 1, '#e8736a'); R(px, py, 1, 1, '#ffffff'); }
  else if (kind > .84) { R(px - 2, py, 5, 3, '#8a8794'); R(px - 1, py - 1, 3, 1, '#aeabb8'); R(px - 2, py + 3, 5, 1, '#37753a'); }
}

const CAVE = palette({ base:'#75668a', light:'#82729a', dark:'#695b7d', crack:'#51466a', shadow:'#463c5c', top:'#1d182b', grain:'#272038', lip:'#8d84a8', side:'#4f4766', day:'#b8b0a0', sun:'#dcd6b4' });
const POOL = palette({ bank:'#463c5c', rim:'#1f4a78', foam:'#8fe0f0', shallow:'#3f9cc8', base:'#2d7cb0', deep:'#27699c' });
const FACE = 28;   // height of the rock walls that face the player

function paintCave({ tiles }, w, h) {
  return makeCanvas(w, h, (R, g) => {
    const image = g.getImageData(0, 0, w, h), data = image.data, wobble = (x, y) => (smooth(x / 9, y / 9, 3) - .5) * .28, solid = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) solid[y * w + x] = depth(tiles, '^', x, y) + wobble(x, y) >= .5 ? 1 : 0;
    const isRock = (x, y) => x < 0 || y < 0 || x >= w || y >= h || solid[y * w + x] === 1;
    for (let x = 0; x < w; x++) {
      let above = FACE + 14;   // rock between this point and the floor below it
      for (let y = h - 1; y >= 0; y--) {
        let color; const water = depth(tiles, '~', x, y) + wobble(x, y);
        if (isRock(x, y)) {
          above++;
          if (above <= FACE) color = above < 3 ? rgb(ROCK[0]) : rgb(rockColor(x + smooth(y / 10, 0, 35) * 9, y * .55, 21, 71));
          else if (above <= FACE + 3) color = CAVE.lip;
          else if (!isRock(x - 2, y) || !isRock(x + 2, y) || !isRock(x, y - 2)) color = CAVE.side;
          else color = hash(x >> 1, y >> 1, 72) > .9 ? CAVE.grain : CAVE.top;
        } else {
          above = 0;
          const day = depth(tiles, 'x', x, y), patch = smooth(x / 39, y / 27, 73), noise = hash(x >> 1, y >> 1, 74);
          if (water >= .5) color = water < .53 ? POOL.bank : water < .58 ? POOL.rim : water < .62 ? POOL.foam : water < .8 ? POOL.shallow : smooth(x / 18, y / 10, 8) > .55 ? POOL.deep : POOL.base;
          else if (isRock(x, y - 6)) color = CAVE.shadow;
          else if (day > .1 && day + noise * .3 > .35) color = day + noise * .3 > .8 ? CAVE.sun : CAVE.day;
          else if (Math.abs(smooth(x / 22, y / 16, 75) - .5) < .011 && patch > .4) color = CAVE.crack;
          else color = noise < .03 ? CAVE.dark : patch > .64 ? CAVE.light : patch < .34 ? CAVE.dark : CAVE.base;
        }
        const i = (y * w + x) * 4; data[i] = color[0]; data[i + 1] = color[1]; data[i + 2] = color[2]; data[i + 3] = 255;
      }
    }
    g.putImageData(image, 0, 0);
    tiles.forEach((row, ty) => [...row].forEach((c, tx) => {   // pebbles and glowing mushrooms
      const kind = hash(tx, ty, 76), x = tx * CELL + 7 + Math.floor(hash(tx, ty, 77) * 20), y = ty * CELL + 10 + Math.floor(hash(tx, ty, 78) * 18);
      if (c !== '_' || kind < .72) return;
      if (kind > .92) { R(x, y + 2, 1, 3, '#cfe8f0'); R(x - 1, y, 3, 2, '#6fe3ff'); R(x + 4, y + 3, 1, 2, '#cfe8f0'); R(x + 3, y + 2, 3, 1, '#6fe3ff'); }
      else { R(x - 2, y, 5, 3, ROCK[2]); R(x - 1, y - 1, 3, 1, ROCK[4]); R(x - 2, y + 3, 5, 1, '#51466a'); }
    }));
  });
}

const RUGS = { red:['#8f2e2c', '#b0463c', '#e0b64a'], violet:['#573675', '#7a4fa0', '#e0b64a'], green:['#2a6b42', '#3f8f5a', '#f0e0b0'] };

// A room seen from above, with the back wall facing the player. It is laid out at 24 units per tile and enlarged; lines of 1 unit stay 1 pixel thin.
function paintRoom({ tiles, rug, bath }, width, height) {
  const CELL = 24, w = width / K, h = height / K;
  return makeCanvas(width, height, fill => {
    const R = (x, y, w, h, color) => { const left = Math.round(x * K), top = Math.round(y * K); fill(left, top, w === 1 ? 1 : Math.round((x + w) * K) - left, h === 1 ? 1 : Math.round((y + h) * K) - top, color); };
    for (let y = 0; y < h; y += 8) for (let i = -1; i < w / 48 + 1; i++) {   // floor boards
      const row = y / 8, x = i * 48 + row * 19 % 48; R(x, y, 48, 8, ['#b98652', '#b27f4c', '#c08d59'][Math.floor(hash(i, row, 81) * 3)]);
      R(x, y, 48, 1, '#c99a66'); R(x, y + 7, 48, 1, '#8f6238'); R(x + 47, y, 1, 8, '#8f6238'); R(x + 8 + Math.floor(hash(i, row, 82) * 20), y + 4, 9, 1, '#a57443'); R(x + 3 + Math.floor(hash(i, row, 83) * 32), y + 2 + row % 2 * 3, 6, 1, '#a57443');
    }
    if (bath) {   // stone tiles on the bathroom floor
      const [bx, by, bw, bh] = bath.map(n => n * CELL);
      for (let y = 0; y < bh; y += 8) for (let x = 0; x < bw; x += 8) { const light = (x + y) / 8 % 2 === 0; R(bx + x, by + y, 8, 8, light ? '#d5dde8' : '#a9bccf'); R(bx + x, by + y, 7, 1, light ? '#eef2f8' : '#bccbdb'); R(bx + x, by + y + 7, 8, 1, '#8c9fb4'); R(bx + x + 7, by + y, 1, 8, '#8c9fb4'); }
    }
    if (rug) {
      const [color, tx, ty, tw, th] = rug, [dark, base, trim] = RUGS[color], x = tx * CELL + 3, y = ty * CELL + 4, rw = tw * CELL - 6, rh = th * CELL - 6;
      R(x - 1, y, rw + 2, rh + 1, '#8f6238'); R(x, y, rw, rh, dark); R(x + 2, y + 2, rw - 4, rh - 4, trim); R(x + 3, y + 3, rw - 6, rh - 6, base);
      for (let i = 9; i < rw - 8; i += 8) for (let j = 8; j < rh - 6; j += 8) { R(x + i, y + j - 1, 1, 3, trim); R(x + i - 1, y + j, 3, 1, trim); }
      for (let j = 0; j < rh; j += 3) { R(x - 2, y + j, 2, 1, trim); R(x + rw, y + j, 2, 1, trim); }
    }
    const wall = (x, y) => (tiles[y]?.[x] ?? 'W') === 'W';
    tiles.forEach((row, ty) => [...row].forEach((c, tx) => {
      const x = tx * CELL, y = ty * CELL;
      if (c === 'x') { R(x + 2, y, 20, 18, '#8f2e2c'); R(x + 4, y + 2, 16, 14, '#c8574f'); R(x + 4, y + 4, 16, 1, '#e0b64a'); R(x + 4, y + 13, 16, 1, '#e0b64a'); R(x, y + 18, 24, 6, '#e8dcb4'); }
      if (c !== 'W') return;
      if (tx > 0 && tx < row.length - 1 && ty > 0 && ty < tiles.length - 1) {   // a wall between two rooms, seen from above
        R(x, y, 24, 24, '#5a3a20'); R(x, y, 4, 24, '#7a5230'); R(x + 20, y, 4, 24, '#7a5230'); R(x, y, 1, 24, '#a8683a'); R(x + 23, y, 1, 24, '#a8683a');
        if (!wall(tx, ty - 1)) { R(x, y, 24, 4, '#7a5230'); R(x, y, 24, 1, '#a8683a'); }
        if (!wall(tx, ty + 1)) { R(x, y + 5, 24, 19, '#7a5230'); R(x, y + 5, 24, 1, '#a8683a'); R(x + 4, y + 9, 16, 11, '#ead9b5'); R(x + 4, y + 9, 16, 2, '#c4ad82'); R(x, y + 24, 24, 3, 'rgba(50,25,15,.35)'); }
        return;
      }
      R(x, y, 24, 24, '#000000');
      if (!wall(tx, ty + 1) || (ty === 0 && tx > 0 && tx < row.length - 1)) {
        R(x, y, 24, 24, '#ead9b5'); R(x, y, 24, 5, '#7a5230'); R(x, y, 24, 1, '#a8683a'); R(x, y + 5, 24, 2, '#c4ad82'); R(x, y + 20, 24, 4, '#7a5230'); R(x, y + 20, 24, 1, '#a8683a');
        if (tx % 3 === 0) { R(x + 10, y + 5, 4, 15, '#7a5230'); R(x + 10, y + 5, 1, 15, '#a8683a'); } R(x, y + 24, 24, 3, 'rgba(50,25,15,.35)');
        return;
      }
      const post = ty === tiles.length - 1 && (tx === 0 || tx === row.length - 1) ? 6 : 24;   // the corners end with the front wall
      if (!wall(tx + 1, ty) || tx === 0) { R(x + 18, y, 6, post, '#7a5230'); R(x + 23, y, 1, post, '#a8683a'); }
      if (!wall(tx - 1, ty) || tx === row.length - 1) { R(x, y, 6, post, '#7a5230'); R(x, y, 1, post, '#a8683a'); }
      if (ty === tiles.length - 1 && tx > 0 && tx < row.length - 1) { R(x, y, 24, 6, '#7a5230'); R(x, y, 24, 1, '#a8683a'); }
    }));
  });
}

function ripples(R, tiles, frame) {
  tiles.forEach((row, ty) => [...row].forEach((c, tx) => {
    if (c !== '~') return;
    for (let i = 0; i < 2; i++) {
      if ((Math.floor(hash(tx, ty, i) * 9) + frame) % FRAMES === 0) continue;
      const x = tx * CELL + 6 + Math.floor(hash(tx, ty, i + 3) * 15) + frame, y = ty * CELL + 7 + i * 15 + Math.floor(hash(tx, ty, i + 6) * 8), length = 6 + Math.floor(hash(tx, ty, i + 9) * 7);
      if (depth(tiles, '~', x, y) > .78 && depth(tiles, '~', x + length, y) > .78) { R(x, y, length, 1, '#a9dcf4'); R(x + 1, y + 1, length - 2, 1, '#6fb4ea'); }
    }
  }));
}

const grounds = {};
export function ground(id) {
  if (grounds[id]) return grounds[id];
  const { tiles } = MAPS[id], w = tiles[0].length * CELL, h = tiles.length * CELL, paint = { cave:paintCave, room:paintRoom }[MAPS[id].floor] || paintGround, base = paint(MAPS[id], w, h);
  return grounds[id] = Array.from({ length:FRAMES }, (_, frame) => makeCanvas(w, h, (R, g) => { g.drawImage(base, 0, 0); ripples(R, tiles, frame); }));
}
