// Detailed ground for maps with a "scenery" list: 24 pixels per tile, shown at twice that size, with rounded edges.
import { MAPS } from '../maps/index.js';
import { makeCanvas, hash, smooth } from './pixels.js';

export const CELL = 24, FRAMES = 3;
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const palette = colors => Object.fromEntries(Object.entries(colors).map(([name, hex]) => [name, rgb(hex)]));
const GRASS = palette({ base:'#5ba84c', light:'#66b356', dark:'#529b45', blade:'#458c3b', tip:'#86cb62' });
const SHADE = palette({ base:'#4c9443', light:'#559d49', dark:'#42853c', blade:'#37753a', tip:'#6fb257' });   // under and around the trees of a forest
const PATH = palette({ rim:'#a27c50', edge:'#c19a66', base:'#d3b27a', light:'#e0c491', dark:'#c3a069', stone:'#aa9272' });
const WATER = palette({ bank:'#7a6a48', rim:'#27568f', foam:'#a9dcf4', shallow:'#549fe0', base:'#3d85d3', deep:'#3576c2' });

// How far inside a kind of terrain a point is, from 0 to 1. The edge is at 0.5, which rounds the corners.
function depth(tiles, kinds, px, py) {
  const x = (px + .5) / CELL - .5, y = (py + .5) / CELL - .5, x0 = Math.floor(x), y0 = Math.floor(y), u = x - x0, v = y - y0;
  const at = (i, j) => { const row = tiles[Math.min(tiles.length - 1, Math.max(0, y0 + j))]; return kinds.includes(row[Math.min(row.length - 1, Math.max(0, x0 + i))]) ? 1 : 0; };
  return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v;
}

function pathColor(d, x, y) {
  if (d < .55) return PATH.rim;
  if (d < .63) return PATH.edge;
  const pebble = hash(x >> 2, y >> 2, 5);
  if (pebble > .965) return (y & 3) === 3 || (x & 3) === 3 ? PATH.base : (y & 3) === 2 ? PATH.edge : PATH.stone;
  const n = hash(x >> 1, y, 6); return n > .95 ? PATH.light : n < .05 ? PATH.dark : smooth(x / 14, y / 9, 7) > .66 ? PATH.light : PATH.base;
}

function waterColor(d, x, y) {
  if (d < .53) return WATER.bank;
  if (d < .58) return WATER.rim;
  if (d < .62) return WATER.foam;
  return d < .8 ? WATER.shallow : smooth(x / 12, y / 7, 8) > .55 ? WATER.deep : WATER.base;
}

function grassColor(x, y, GRASS) {
  // Tufts: a few blades on a loose grid
  const gx = Math.floor(x / 9), gy = Math.floor(y / 8);
  if (hash(gx, gy, 1) > .62) {
    const dx = x - gx * 9 - 2 - Math.floor(hash(gx, gy, 2) * 3), dy = y - gy * 8 - 2 - Math.floor(hash(gx, gy, 3) * 3);
    if ((dx === 0 && (dy === 1 || dy === 2)) || (dx === 2 && dy >= 0 && dy <= 2) || (dx === 4 && (dy === 1 || dy === 2))) return dy === (dx === 2 ? 0 : 1) ? GRASS.tip : GRASS.blade;
  }
  const patch = smooth(x / 34, y / 24, 4) * .6 + smooth((x + y) / 17, (y - x) / 15, 10) * .4 + (hash(x >> 1, y >> 1, 9) - .5) * .08;
  return patch > .64 ? GRASS.light : patch < .34 ? GRASS.dark : GRASS.base;
}

function paintGround({ tiles, floor }, w, h) {
  return makeCanvas(w, h, (R, g) => {
    const image = g.getImageData(0, 0, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const wobble = (smooth(x / 5, y / 5, 3) - .5) * .2, path = depth(tiles, '=dC', x, y) + wobble, water = depth(tiles, '~', x, y) + wobble;
      let color = water >= .5 ? waterColor(water, x, y) : path >= .5 ? pathColor(path, x, y) : grassColor(x, y, floor === 'forest' && depth(tiles, '#p^', x, y) + wobble * 1.6 > .22 ? SHADE : GRASS);
      if (path < .5 && water < .5 && (path > .44 || water > .43)) color = GRASS.blade;   // longer grass along the edges
      image.data.set([...color, 255], (y * w + x) * 4);
    }
    g.putImageData(image, 0, 0);
    tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === ',') flowers(R, tx * CELL, ty * CELL, tx + ty); }));
    if (floor === 'forest') tiles.forEach((row, ty) => [...row].forEach((c, tx) => { if (c === '.' || c === '=') litter(R, tx * CELL, ty * CELL, tx * 31 + ty, c === '='); }));
  });
}

function flowers(R, x, y, seed) {
  for (let i = 0; i < 6; i++) {
    const fx = x + 2 + Math.floor(hash(i, seed, 1) * 18), fy = y + 3 + Math.floor(hash(i, seed, 2) * 15), color = ['#ffe07a', '#ff9ab0', '#ffffff', '#c9a6ff'][(i + seed) % 4];
    R(fx, fy + 1, 1, 4, '#3a7d34'); R(fx + 1, fy + 3, 1, 1, '#3a7d34'); R(fx - 1, fy, 3, 1, color); R(fx, fy - 1, 1, 3, color); R(fx, fy, 1, 1, '#f0a030');
  }
}

// Fallen leaves, pebbles and small mushrooms on a forest floor
function litter(R, x, y, seed, onPath) {
  for (let i = 0; i < 3; i++) if (hash(seed, i, 21) > .55) R(x + 2 + Math.floor(hash(seed, i, 22) * 19), y + 2 + Math.floor(hash(seed, i, 23) * 19), 2, 1, ['#c98a3a', '#a4622e', '#d9b04a'][i]);
  if (onPath) return;   // only leaves
  const kind = hash(seed, 9, 24), px = x + 4 + Math.floor(hash(seed, 9, 25) * 13), py = y + 5 + Math.floor(hash(seed, 9, 26) * 12);
  if (kind > .93) { R(px, py + 2, 2, 3, '#f0dcb8'); R(px - 2, py, 6, 2, '#c8443c'); R(px - 1, py - 1, 4, 1, '#e8736a'); R(px, py, 1, 1, '#ffffff'); }
  else if (kind > .84) { R(px - 2, py, 5, 3, '#8a8794'); R(px - 1, py - 1, 3, 1, '#aeabb8'); R(px - 2, py + 3, 5, 1, '#37753a'); }
}

function ripples(R, tiles, frame) {
  tiles.forEach((row, ty) => [...row].forEach((c, tx) => {
    if (c !== '~') return;
    for (let i = 0; i < 2; i++) {
      if ((Math.floor(hash(tx, ty, i) * 9) + frame) % FRAMES === 0) continue;
      const x = tx * CELL + 4 + Math.floor(hash(tx, ty, i + 3) * 10) + frame, y = ty * CELL + 5 + i * 10 + Math.floor(hash(tx, ty, i + 6) * 5), length = 4 + Math.floor(hash(tx, ty, i + 9) * 5);
      if (depth(tiles, '~', x, y) > .78 && depth(tiles, '~', x + length, y) > .78) { R(x, y, length, 1, '#a9dcf4'); R(x + 1, y + 1, length - 2, 1, '#6fb4ea'); }
    }
  }));
}

const grounds = {};
export function ground(id) {
  if (grounds[id]) return grounds[id];
  const { tiles } = MAPS[id], w = tiles[0].length * CELL, h = tiles.length * CELL, base = paintGround(MAPS[id], w, h);
  return grounds[id] = Array.from({ length:FRAMES }, (_, frame) => makeCanvas(w, h, (R, g) => { g.drawImage(base, 0, 0); ripples(R, tiles, frame); }));
}
