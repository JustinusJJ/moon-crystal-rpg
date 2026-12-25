import { MAPS } from '../maps/index.js';
import { makeCanvas, disc } from './pixels.js';

export const TILE = {};

function buildTiles() {
  let seed = 7; const r = n => (seed = (seed * 16807) % 2147483647) % n;
  const speck = (R, base, colors, n) => { R(0, 0, 16, 16, base); for (let i = 0; i < n; i++) R(r(15), r(15), 1 + r(2), 1, colors[r(colors.length)]); };
  const make = (key, draw) => { TILE[key] = [0, 1].map(f => makeCanvas(16, 16, R => draw(R, f))); };
  const grass = R => speck(R, '#5ba84c', ['#4c9640', '#6dbb5a'], 14), wood = R => { for (let y = 0; y < 16; y += 4) { R(0, y, 16, 4, '#b98652'); R(0, y + 3, 16, 1, '#8f6238'); R((y * 5) % 16, y, 1, 3, '#8f6238'); } };
  const cave = R => speck(R, '#5a5468', ['#4d4759', '#686178'], 12);
  make('.', grass);
  make(',', R => { grass(R); for (const [x, y, c] of [[3, 4, '#ffe07a'], [10, 9, '#ff9ab0'], [5, 12, '#fff']]) { R(x - 1, y, 3, 1, c); R(x, y - 1, 1, 3, c); } });
  make('=', R => speck(R, '#d3b27a', ['#c19f68', '#e2c48f'], 14));
  make('#', R => { grass(R); R(6, 11, 4, 5, '#6b4526'); disc(R, 8, 6, 7, 6, '#23603a'); disc(R, 7, 5, 5, 4, '#2f7d4a'); disc(R, 6, 3, 2, 1, '#4a9e62'); });
  make('~', (R, f) => { R(0, 0, 16, 16, '#3a7fd0'); for (const [x, y] of [[2, 3], [9, 7], [4, 12]]) R((x + f * 3) % 12, y, 4, 1, '#8cc4f5'); });
  make('r', R => { for (let y = 0; y < 16; y += 4) { R(0, y, 16, 4, '#b8473f'); R(0, y + 3, 16, 1, '#8a2f2c'); for (let x = (y / 4 % 2) * 4; x < 16; x += 8) R(x, y, 1, 3, '#8a2f2c'); } });
  const wall = R => { R(0, 0, 16, 16, '#ead9b5'); R(0, 0, 16, 2, '#8a6a48'); R(0, 14, 16, 2, '#9a8f86'); };
  make('w', wall);
  make('o', R => { wall(R); R(4, 4, 8, 8, '#6b4526'); R(5, 5, 6, 6, '#8fd0f0'); R(7, 5, 1, 6, '#6b4526'); R(5, 8, 6, 1, '#6b4526'); });
  make('d', R => { wall(R); R(3, 2, 10, 14, '#6b4526'); R(4, 3, 8, 13, '#94602f'); R(10, 9, 1, 2, '#ffe07a'); });
  make('^', R => { R(0, 0, 16, 16, '#3a3548'); R(1, 1, 14, 10, '#4f4962'); R(2, 1, 11, 3, '#665f7c'); R(r(8) + 2, 6, 4, 1, '#3a3548'); R(r(8) + 2, 9, 3, 1, '#3a3548'); });
  make('_', cave);
  make('C', R => { R(0, 0, 16, 16, '#4f4962'); disc(R, 8, 9, 6, 7, '#0d0a14'); R(2, 9, 13, 7, '#0d0a14'); });
  make('x', R => { wood(R); R(1, 3, 14, 10, '#a33d3d'); R(2, 4, 12, 8, '#c8574f'); });
  make('i', wood);
  make('W', R => { R(0, 0, 16, 16, '#d9c39a'); R(0, 0, 16, 3, '#6b4526'); R(0, 13, 16, 3, '#8f6238'); });
  make('B', R => { wood(R); R(1, 0, 14, 16, '#7a5230'); R(2, 1, 12, 5, '#fff'); R(2, 6, 12, 9, '#4a78c8'); R(2, 6, 12, 2, '#7aa5ea'); });
  make('K', R => { R(0, 0, 16, 16, '#6b4526'); for (const y of [2, 9]) { R(1, y, 14, 5, '#3a2413'); for (let x = 1; x < 14; x += 2) R(x, y + r(2), 2, 5 - r(1), ['#c8443c', '#4a78c8', '#4fb86a', '#e0b64a', '#8a5fc0'][r(5)]); } });
  make('t', R => { wood(R); R(1, 3, 14, 9, '#7a5230'); R(2, 4, 12, 6, '#a5723f'); R(2, 12, 2, 3, '#5a3a20'); R(12, 12, 2, 3, '#5a3a20'); });
  make('c', R => { wood(R); R(0, 2, 16, 13, '#7a5230'); R(0, 2, 16, 5, '#c89a60'); });
  make(' ', R => R(0, 0, 16, 16, '#000'));
}

buildTiles();
const layers = {};

export function layer(id) {
  return layers[id] ||= [0, 1].map(f => makeCanvas(MAPS[id].tiles[0].length * 16, MAPS[id].tiles.length * 16, (R, g) =>
    MAPS[id].tiles.forEach((row, y) => [...row].forEach((c, x) => g.drawImage(id === 'cave' && c === 'x' ? TILE['.'][f] : TILE[c][f], x * 16, y * 16)))));
}
