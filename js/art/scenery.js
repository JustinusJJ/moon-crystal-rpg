// Things that stand on the map: houses, trees and props, drawn at 24 pixels per tile.
// An image assets/scenery/<kind>.png of the same size replaces the code-drawn one.
import { makeCanvas, outline, disc, hash } from './pixels.js';
import { getImage } from './images.js';

const INK = '#1c1628';
const line = (R, x0, y0, x1, y1, w, color) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) R(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, 1, color); };

const LEAVES = ['#1d4f3a', '#286b41', '#3a8a45', '#5fae44', '#a4d24c'];
// A ball of leaves, lit from the upper left
function leaves(R, cx, cy, r, seed) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const edge = r * (.9 + hash(Math.round(Math.atan2(y, x) * 4), seed, 2) * .16); if (x * x + y * y > edge * edge) continue;
    const light = (-x * .55 - y * .85) / r + (hash((cx + x) >> 1, (cy + y) >> 1, seed) - .5) * .7;
    R(cx + x, cy + y, 1, 1, LEAVES[light > .85 ? 4 : light > .4 ? 3 : light > -.1 ? 2 : light > -.6 ? 1 : 0]);
  }
}
const tree = seed => (R) => {
  R(20, 34, 8, 20, '#7a4a2a'); R(20, 34, 2, 20, '#a8683a'); R(25, 34, 3, 20, '#54301f'); R(17, 51, 5, 3, '#7a4a2a'); R(26, 51, 5, 3, '#54301f'); R(18, 34, 12, 5, '#3c2418');
  const lean = seed % 3 - 1;
  for (const [x, y, r] of [[13, 27, 10], [35, 27, 10], [24, 31, 10], [14 + lean, 17, 11], [34 + lean, 18, 11], [24 + lean, 13, 12], [24, 22, 10]]) leaves(R, x, y, r, seed + x);
};
const bush = R => { for (const [x, y, r] of [[8, 19, 7], [24, 19, 7], [16, 15, 9], [16, 20, 7]]) leaves(R, x, y, r, x); };

// Front view of a house. "front" has one letter per tile: w wall, o window, d door.
function house(front, { roof, emblem, awning }) {
  const W = front.length * 24 + 16, eaves = 68, ridge = 18, [dark, base, light, shine] = roof;
  return (R, g) => {
    const door = 8 + front.indexOf('d') * 24;
    // Walls, with timber frame and stone base
    R(8, 60, W - 16, 40, '#ead9b5'); R(W - 18, 60, 10, 40, '#d4bd94');
    for (let i = 0; i < 40; i++) R(10 + Math.floor(hash(i, W, 1) * (W - 22)), 70 + Math.floor(hash(i, W, 2) * 22), 3, 1, '#dcc89f');
    R(8, 68, W - 16, 4, '#b79f78');
    for (const x of [8, door - 3, door + 23, W - 12]) { R(x, 60, 4, 40, '#7a5230'); R(x, 60, 1, 40, '#9c6c40'); R(x + 3, 60, 1, 40, '#5a3a20'); }
    for (let x = 8; x < W - 8; x += 8) if (x + 8 <= door || x >= door + 24) { R(x, 94, 8, 6, '#8a8794'); R(x, 94, 7, 1, '#aeabb8'); R(x + 7, 94, 1, 6, '#5f5c6c'); R(x, 99, 8, 1, '#5f5c6c'); }
    [...front].forEach((c, i) => {
      if (c !== 'o') return; const x = 8 + i * 24 + (front.length === 4 ? -2 : 3);
      R(x, 73, 18, 15, INK); R(x + 1, 74, 16, 13, '#7a5230'); R(x + 2, 75, 14, 11, '#6fb0dc'); R(x + 2, 75, 14, 4, '#bfe6f5'); line(R, x + 11, 76, x + 5, 85, 2, '#d9f2fb'); R(x + 8, 75, 2, 11, '#7a5230'); R(x + 2, 80, 14, 1, '#7a5230');
      R(x - 1, 87, 20, 5, '#5a3a20'); R(x - 1, 87, 20, 1, '#9c6c40'); for (let f = 0; f < 6; f++) { R(x + f * 3, 85, 3, 3, '#3a8a45'); R(x + 1 + f * 3, 84 + f % 2, 2, 2, ['#ff9ab0', '#ffe07a', '#ffffff'][f % 3]); }
    });
    R(door + 1, 73, 22, 27, '#5a3a20'); R(door + 3, 75, 18, 25, INK); R(door + 4, 76, 16, 24, '#94602f');
    for (let x = door + 7; x < door + 20; x += 4) R(x, 76, 1, 24, '#6b4526'); R(door + 4, 76, 1, 24, '#b98652');
    R(door + 4, 80, 16, 1, '#4f4962'); R(door + 4, 93, 16, 1, '#4f4962'); R(door + 16, 87, 2, 3, '#ffe07a'); R(door + 1, 98, 22, 2, '#aeabb8');
    // Chimney behind the roof
    const cx = W - 34; R(cx - 1, 3, 14, 28, INK); R(cx, 4, 12, 26, '#8a8794'); R(cx, 4, 12, 3, '#aeabb8'); R(cx + 9, 7, 3, 24, '#6b687a'); for (let y = 10; y < 28; y += 5) R(cx + (y % 2) * 4, y, 7, 1, '#5f5c6c');
    // Roof: rows of rounded shingles, wider towards the eaves
    for (let y = ridge; y <= eaves; y++) {
      const inset = Math.round((eaves - y) / (eaves - ridge) * 11), row = Math.floor((y - ridge) / 6), step = (y - ridge) % 6;
      R(inset, y, W - inset * 2, 1, INK);
      for (let x = inset + 1; x < W - inset - 1; x++) {
        const column = Math.floor((x + (row % 2) * 4) / 8), across = (x + (row % 2) * 4) % 8, tone = hash(column, row, W);
        const color = step === 5 ? dark : (across === 0 || (step === 4 && (across === 1 || across === 7))) ? dark : step === 0 ? (tone > .5 ? shine : light) : tone > .8 ? light : tone < .15 ? dark : x > W * .82 ? dark : base;
        R(x, y, 1, 1, color);
      }
    }
    R(10, ridge - 3, W - 20, 5, INK); R(11, ridge - 2, W - 22, 3, light); R(11, ridge - 2, W - 22, 1, shine); for (let x = 18; x < W - 14; x += 9) R(x, ridge - 2, 1, 3, dark);
    R(0, eaves, W, 4, INK); R(1, eaves, W - 2, 3, '#9c6c40'); R(1, eaves + 2, W - 2, 1, '#5a3a20');
    if (emblem) {   // a small gable over the door, with the village's moon sign
      const m = door + 12; for (let i = 0; i < 20; i++) { R(m - i - 1, 44 + i, i * 2 + 2, 1, INK); if (i > 2) R(m - i + 2, 44 + i, i * 2 - 4, 1, '#ead9b5'); R(m - i, 44 + i, 3, 1, light); R(m + i - 3, 44 + i, 3, 1, dark); } R(m - 20, 64, 40, 2, INK);
      disc(R, m, 57, 4, 4, '#ffd86b'); disc(R, m + 2, 56, 3, 3, '#ead9b5');
    }
    if (awning) for (let i = 0; i < 40; i++) { const x = door - 8 + i, c = Math.floor(i / 5) % 2 ? '#f5ecd8' : '#c8443c'; R(x, 67, 1, 10, c); R(x, 77, 1, i % 5 && i % 5 < 4 ? 2 : 1, c); R(x, 67, 1, 1, i % 10 < 5 ? '#e8736a' : '#ffffff'); }
    if (awning) { const m = W / 2; R(m - 13, 44, 26, 15, INK); R(m - 12, 45, 24, 13, '#b98652'); R(m - 12, 45, 24, 1, '#d9a86e'); R(m - 12, 57, 24, 1, '#7a5230'); R(m - 2, 47, 4, 2, '#e8edf5'); disc(R, m, 53, 4, 3, '#c94f7c'); R(m - 2, 51, 1, 2, '#ffc2d6'); }
    outline(g, W, 100);
  };
}

const small = (w, h, draw) => ({ w, h, draw:(R, g) => { draw(R, g); outline(g, w, h); } });
// Size in pixels, and width in tiles if it is more than one. The bottom center stands on the middle of its tiles.
export const SCENERY = {
  'tree-1':small(48, 56, tree(1)), 'tree-2':small(48, 56, tree(2)), 'tree-3':small(48, 56, tree(3)), bush:small(32, 28, bush),
  'house-elder':{ w:112, h:100, tiles:4, draw:house('wodw', { roof:['#4a3270', '#6d4a9c', '#8a63bb', '#ad8bd8'], emblem:true }) },
  'house-arin':{ w:112, h:100, tiles:4, draw:house('wodw', { roof:['#7f2f2c', '#b0463c', '#c95f4c', '#e58a68'] }) },
  shop:{ w:136, h:100, tiles:5, draw:house('wodow', { roof:['#1f5560', '#2f7f86', '#46a09f', '#7accc0'], awning:true }) },
  lamp:small(16, 44, R => { R(7, 14, 3, 28, '#4f4962'); R(7, 14, 1, 28, '#7a7492'); R(4, 40, 9, 3, '#4f4962'); R(4, 40, 9, 1, '#7a7492'); R(4, 4, 9, 11, '#3a3548'); R(5, 5, 7, 9, '#ffd86b'); R(6, 6, 3, 5, '#fff6cf'); R(8, 5, 1, 9, '#3a3548'); R(5, 2, 7, 2, '#4f4962'); }),
  well:small(36, 46, R => {
    R(5, 8, 3, 26, '#7a5230'); R(28, 8, 3, 26, '#5a3a20'); for (let i = 0; i < 10; i++) R(17 - i * 1.6 | 0, 2 + i, 3 + (i * 3.2 | 0), 1, i % 3 === 2 ? '#7f2f2c' : '#b0463c');
    R(8, 17, 20, 2, '#94602f'); R(17, 19, 1, 7, '#d3b27a'); disc(R, 18, 31, 14, 5, '#aeabb8'); disc(R, 18, 31, 10, 3, '#1d2b52'); R(14, 26, 8, 6, '#94602f'); R(14, 28, 8, 1, '#4f4962');
    for (let y = 33; y < 44; y++) { const half = 14 - Math.max(0, y - 40); R(18 - half, y, half * 2 + 1, 1, (y - 33) % 5 === 4 ? '#5f5c6c' : '#8a8794'); for (let x = 18 - half; x < 18 + half; x += 7) R(x + (Math.floor((y - 33) / 5) % 2) * 3, y, 1, 1, '#5f5c6c'); } for (let x = 6; x < 31; x += 2) if (x < 10 || x > 26) R(x, 31, 1, 1, '#c9c6d2');
  }),
  barrels:small(26, 32, R => { for (const [x, y] of [[8, 9], [2, 16], [13, 17]]) { R(x, y, 11, 14, '#94602f'); R(x, y, 3, 14, '#b98652'); R(x + 8, y, 3, 14, '#6b4526'); R(x, y + 3, 11, 1, '#4f4962'); R(x, y + 10, 11, 1, '#4f4962'); R(x + 1, y, 9, 2, '#d9a86e'); R(x, y + 13, 11, 1, INK); } }),
  crates:small(26, 32, R => { for (const [x, y] of [[6, 3], [1, 17], [14, 17]]) { R(x, y, 12, 13, '#b98652'); R(x + 1, y + 1, 10, 11, '#94602f'); line(R, x + 1, y + 1, x + 9, y + 11, 2, '#c89a60'); R(x, y, 12, 1, '#d9a86e'); R(x, y + 13, 12, 1, INK); } R(8, 1, 3, 3, '#c8443c'); R(12, 1, 3, 3, '#e0b64a'); }),
  logs:small(26, 24, R => { for (const [x, y] of [[8, 5], [2, 13], [14, 13]]) { disc(R, x + 4, y + 4, 5, 5, '#7a4a2a'); disc(R, x + 4, y + 4, 3, 3, '#d9a86e'); disc(R, x + 4, y + 4, 1, 1, '#a8683a'); } }),
  crops:small(24, 26, R => { R(0, 10, 24, 15, '#7a5230'); for (const y of [13, 19]) R(0, y, 24, 2, '#5a3a20'); for (const y of [9, 16]) for (const x of [3, 11, 19]) { disc(R, x + 1, y + 1, 3, 3, '#3a8a45'); disc(R, x, y, 1, 1, '#a4d24c'); R(x, y + 4, 2, 2, '#f0903a'); } }),
  fence:small(24, 22, R => { R(0, 8, 24, 3, '#b98652'); R(0, 10, 24, 1, '#7a5230'); R(0, 14, 24, 3, '#b98652'); R(0, 16, 24, 1, '#7a5230'); for (const x of [3, 15]) { R(x, 4, 5, 17, '#c89a60'); R(x + 4, 4, 1, 17, '#7a5230'); R(x + 1, 3, 3, 1, '#d9a86e'); } }),
};

const drawn = {};
export const sceneryImage = kind => getImage('scenery/' + kind) || (drawn[kind] ||= makeCanvas(SCENERY[kind].w, SCENERY[kind].h, SCENERY[kind].draw));

// Everything standing on a map: its own list, plus a tree on every # tile. Bushes stand where a tree would hide someone, or be cut off by the top of the map.
const placed = {};
export function sceneryOf(id, map) {
  return placed[id] ||= [
    ...map.scenery.map(([kind, x, y]) => ({ kind, x, y })),
    ...map.tiles.flatMap((row, y) => [...row].flatMap((c, x) => c !== '#' ? [] : [{ x, y, kind:map.tiles[y - 1]?.[x] !== '#' ? 'bush' : 'tree-' + (1 + Math.floor(hash(x, y) * 3)) }])),
  ];
}
