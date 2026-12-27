// Things that stand on the map: houses, trees, furniture and props, drawn at 24 pixels per tile.
// An image assets/scenery/<kind>.png of the same size replaces the code-drawn one.
import { makeCanvas, outline, disc, hash, smooth } from './pixels.js';
import { getImage } from './images.js';
import { ROCK, rockColor } from './rock.js';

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

// A cliff with a cave mouth in the middle, and grass on top
const caveCliff = (R, g) => {
  const W = 216, H = 66, middle = W / 2;
  for (let x = 1; x < W - 1; x++) {
    const near = Math.max(0, 1 - Math.abs(x - middle) / 46), top = Math.round(20 - near * 14 + smooth(x / 11, 1, 30) * 8 + Math.max(0, 8 - Math.min(x, W - x)) * 1.6);
    for (let y = top; y < H; y++) R(x, y, 1, 1, y > H - 5 && hash(x >> 1, y, 34) > .5 ? ROCK[0] : rockColor(x + smooth(y / 7, 0, 35) * 8, y * .5, 17, 31));   // tall, uneven slabs
    const moss = 3 + Math.floor(hash(x >> 1, 2, 32) * 4); R(x, top, 1, moss, '#4c9443'); R(x, top, 1, 1, '#86cb62'); R(x, top + moss, 1, 1, '#2c5a34');
    if (hash(x >> 2, 3, 33) > .8) R(x, top + moss, 1, 5, '#3a8a45');   // hanging grass
  }
  for (let y = 26; y < H; y++) { const half = (y < 38 ? Math.round(13 * Math.sqrt(1 - ((38 - y) / 12.5) ** 2)) : 13) + Math.floor(hash(y >> 2, 0, 36) * 3); R(middle - half - 2, y, half * 2 + 4, 1, INK); R(middle - half, y, half * 2, 1, y > 58 ? '#221c34' : '#0d0a14'); if (y > 34) R(middle - half, y, 2, 1, '#2c2838'); }
  for (const [x, h, w] of [[middle - 27, 13, 5], [middle - 22, 8, 4], [middle + 20, 9, 4], [middle + 25, 15, 5]]) for (let i = 0; i < h; i++) { const half = Math.min(i + 1, w) / 2; R(Math.round(x - half) - 1, H - 2 - h + i, Math.round(half * 2) + 2, 1, INK); R(Math.round(x - half), H - 2 - h + i, Math.round(half * 2), 1, '#6fb8f0'); R(Math.round(x - half), H - 2 - h + i, 1, 1, '#ffffff'); R(Math.round(x), H - 2 - h + i, 1, 1, '#bff0ff'); }
  outline(g, W, H);
};
const NEEDLES = ['#143f38', '#1d5744', '#2a7350', '#459058', '#7cbb5c'];
const pine = R => {
  R(21, 44, 6, 10, '#6b4526'); R(21, 44, 2, 10, '#94602f');
  for (const [top, height, half] of [[25, 22, 17], [13, 20, 14], [2, 18, 10]]) for (let y = 0; y < height; y++) { const w = Math.round(half * (y + 1) / height) + (y % 4 === 3 ? 1 : 0); for (let x = -w; x <= w; x++) { if (y > height - 3 && hash(x >> 1, top, 40) > .55) continue; const light = -x / half * .7 + (hash((x + 40) >> 1, (top + y) >> 1, 41) - .5) * .8 - (y < 4 ? .5 : 0); R(24 + x, top + y, 1, 1, NEEDLES[light > .7 ? 4 : light > .3 ? 3 : light > -.15 ? 2 : light > -.6 ? 1 : 0]); } }
};

const bed = (base, light, dark) => ({ ...small(24, 40, R => { R(1, 2, 22, 8, '#7a4a2a'); R(1, 2, 22, 2, '#a8683a'); R(1, 10, 22, 28, '#54301f'); R(3, 8, 18, 9, '#f5f0fa'); R(3, 15, 18, 2, '#cfc6dc'); R(2, 17, 20, 18, base); R(2, 17, 20, 4, light); R(2, 21, 20, 1, dark); for (let i = 0; i < 5; i++) R(5 + i * 3, 25 + (i % 2) * 5, 2, 2, '#f0e0b0'); R(1, 35, 22, 3, '#7a4a2a'); }), flat:true });

// Shelves with a back; each item draws itself on a shelf and returns its width
function cabinet(R, item) {
  R(1, 1, 22, 40, '#7a4a2a'); R(1, 1, 22, 2, '#a8683a'); R(20, 3, 3, 38, '#54301f'); R(3, 4, 17, 34, '#2e1c14');
  for (const y of [14, 25, 36]) { for (let x = 4, i = 0; x < 17; i++) x += item(x, y, i); R(3, y, 17, 2, '#94602f'); }
}

function drawWindow(R, low, high) {
  R(1, 3, 20, 15, '#7a5230'); R(3, 5, 16, 11, low); R(3, 5, 16, 5, high); R(10, 5, 2, 11, '#7a5230'); R(3, 10, 16, 1, '#7a5230'); R(1, 3, 3, 15, '#b0463c'); R(18, 3, 3, 15, '#b0463c');
}

// The east gate stands open: a thick post at the hedge on each side of the path, and a door swung back along it
function drawGatepost(R) {
  R(4, 7, 10, 42, '#8a5a34'); R(4, 7, 3, 42, '#b98652'); R(11, 7, 3, 42, '#5a3a20'); for (const y of [15, 27, 36]) R(8, y, 1, 5, '#6b4020');
  R(2, 4, 14, 4, '#a87246'); R(2, 4, 14, 1, '#d9a86e'); R(5, 1, 8, 3, '#8a5a34'); R(5, 1, 8, 1, '#b98652');
  R(4, 21, 10, 3, '#5b5870'); R(4, 21, 10, 1, '#8f8aa0');
  R(1, 41, 16, 9, '#8f8aa0'); R(1, 41, 16, 2, '#b8b3c8'); R(12, 43, 5, 7, '#6a657e'); R(6, 45, 1, 5, '#6a657e');
}
function drawGateDoor(R) {
  for (let i = 0; i < 5; i++) { const x = 1 + i * 5, top = 5 - i; R(x, top, 5, 34 - top, i % 2 ? '#a5703f' : '#b07a46'); R(x, top, 1, 34 - top, '#d09a62'); R(x + 4, top, 1, 34 - top, '#6b4526'); }
  for (let x = 2; x < 25; x++) R(x, 28 - Math.round((x - 2) * .72), 1, 4, '#7a4e2b');   // the brace
  for (const y of [9, 27]) { R(1, y, 25, 4, '#8a5a34'); R(1, y, 25, 1, '#c08a55'); R(16, y + 1, 10, 2, '#4a4760'); R(16, y + 1, 1, 2, '#8f8aa0'); }   // rails and iron hinges
}

const small = (w, h, draw) => ({ w, h, draw:(R, g) => { draw(R, g); outline(g, w, h); } });
// Size in pixels, and width in tiles if it is more than one. The bottom center stands on the middle of its tiles. Flat things have no shadow, a glow is a light, and lower moves the picture down by a part of a tile.
export const SCENERY = {
  'tree-1':small(48, 56, tree(1)), 'tree-2':small(48, 56, tree(2)), 'tree-3':small(48, 56, tree(3)), bush:small(32, 28, bush), pine:small(48, 56, pine),
  'cave-cliff':{ w:216, h:66, tiles:9, draw:caveCliff },
  rock:small(30, 26, R => { for (let y = 3; y < 25; y++) for (let x = 1; x < 29; x++) if (((x - 14.5) / 13.5) ** 2 + ((y - 15) / (y < 15 ? 12 : 10)) ** 2 < 1) R(x, y, 1, 1, y < 6 + hash(x >> 1, 0, 51) * 3 ? (x < 16 ? '#6dbb5a' : '#3a8a45') : ROCK[Math.max(0, Math.min(4, Math.round(2.4 - (x - 14) / 9 - (y - 13) / 9 + (smooth(x / 4, y / 3, 50) - .5) * 2)))]); }),
  stump:small(28, 24, R => { R(7, 8, 14, 13, '#7a4a2a'); R(7, 8, 3, 13, '#a8683a'); R(17, 8, 4, 13, '#54301f'); R(4, 18, 5, 4, '#7a4a2a'); R(19, 18, 5, 4, '#54301f'); R(12, 12, 1, 7, '#54301f'); disc(R, 14, 8, 7, 3, '#d9a86e'); disc(R, 14, 8, 4, 2, '#b98652'); disc(R, 14, 8, 1, 0, '#7a4a2a'); R(5, 14, 4, 2, '#c8443c'); R(6, 16, 2, 2, '#f0dcb8'); }),
  log:small(34, 22, R => { R(6, 6, 24, 12, '#7a4a2a'); R(6, 6, 24, 3, '#a8683a'); R(6, 15, 24, 3, '#54301f'); for (const [x, y, w] of [[12, 10, 6], [20, 13, 7], [22, 9, 4]]) R(x, y, w, 1, '#54301f'); disc(R, 6, 12, 4, 6, '#d9a86e'); disc(R, 6, 12, 2, 3, '#a8683a'); R(14, 4, 11, 3, '#4c9443'); R(15, 4, 5, 1, '#86cb62'); R(17, 7, 3, 2, '#4c9443'); }),
  toadstools:small(28, 26, R => { for (const [x, y, s] of [[17, 8, 6], [7, 13, 5], [21, 17, 3]]) { R(x - 1, y, 4, 6 + s, '#f0dcb8'); R(x + 2, y, 1, 6 + s, '#cbb48c'); disc(R, x, y, s, s - 2, '#c8443c'); R(x - s, y + 1, s * 2 + 1, 2, '#8f2e2c'); R(x - 2, y - s + 3, 3, 1, '#e8736a'); R(x - s + 2, y - 1, 2, 2, '#ffffff'); if (s > 4) R(x + 2, y - 2, 2, 2, '#ffffff'); } }),
  'house-elder':{ w:112, h:100, tiles:4, draw:house('wodw', { roof:['#4a3270', '#6d4a9c', '#8a63bb', '#ad8bd8'], emblem:true }) },
  'house-arin':{ w:112, h:100, tiles:4, draw:house('wodw', { roof:['#7f2f2c', '#b0463c', '#c95f4c', '#e58a68'] }) },
  'house-rosa':{ w:112, h:100, tiles:4, draw:house('wodw', { roof:['#8a6420', '#b98a34', '#d4a850', '#efcf82'] }) },
  'guard-post':{ w:112, h:100, tiles:4, draw:house('wodw', { roof:['#3a465c', '#566680', '#74859f', '#a0b0c6'] }) },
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

Object.assign(SCENERY, {
  // Cave
  crystals:{ ...small(30, 34, R => { for (const [x, h, w] of [[8, 18, 6], [15, 29, 9], [23, 15, 6]]) for (let i = 0; i < h; i++) { const width = Math.min(i + 1, w, (h - i) + w / 2) | 0, left = x - (width >> 1), y = 32 - h + i; R(left, y, width, 1, '#5aa0e8'); R(left, y, Math.ceil(width / 3), 1, '#bff0ff'); R(left + width - 2, y, width > 3 ? 2 : 0, 1, '#3a68b8'); if (i > 3 && i < h * .6) R(left + 1, y, 1, 1, '#ffffff'); } }), glow:'#5ab4ff' },
  stalagmites:small(30, 34, R => { for (const [x, h, w] of [[7, 17, 9], [17, 30, 12], [25, 13, 7]]) for (let i = 0; i < h; i++) { const width = Math.max(1, Math.round(w * (i + 1) / h)), left = x - (width >> 1), y = 32 - h + i; for (let k = 0; k < width; k++) R(left + k, y, 1, 1, ROCK[Math.max(0, Math.min(4, Math.round(3.4 - k / width * 3 + (hash(i >> 1, k >> 1, x) - .5) * 1.6)))]); } }),
  // Furniture. Bookcases, beds, tables and counters are placed by their tiles.
  bookcase:{ ...small(24, 42, R => cabinet(R, (x, y, i) => { const h = 6 + Math.floor(hash(i, y, 61) * 3), c = ['#b0463c', '#3f6fb8', '#3f8f5a', '#c99a3a', '#7a4fa0'][Math.floor(hash(i, y, 62) * 5)]; R(x, y - h, 2, h, c); R(x, y - h + 1, 2, 1, '#f0e0b0'); return 2; })), flat:true },
  'ware-shelf':{ ...small(24, 42, R => cabinet(R, (x, y, i) => { const c = ['#c94f7c', '#3f8fd0', '#3f8f5a', '#e0b64a'][Math.floor(hash(i, y, 63) * 4)]; R(x, y - 5, 4, 5, c); R(x, y - 5, 1, 3, '#ffffff'); R(x + 1, y - 7, 2, 2, '#d9c39a'); return 5; })), flat:true },
  ...Object.fromEntries(Object.entries({ bed:['#3f6fb8', '#6f9be0', '#2a4f8c'], 'bed-violet':['#7a4fa0', '#a07cc8', '#573675'], 'bed-rose':['#c94f7c', '#e88fae', '#8f3357'], 'bed-green':['#3f8f5a', '#74bb8a', '#2a6b42'], 'bed-grey':['#69768c', '#9aa7bb', '#4a5568'], 'bed-gold':['#c99a3a', '#e8c878', '#94702a'] }).map(([kind, c]) => [kind, bed(...c)])),
  dresser:{ ...small(24, 32, R => { R(1, 6, 22, 25, '#94602f'); R(1, 5, 22, 3, '#d9a86e'); R(20, 8, 3, 23, '#6b4526'); for (const y of [10, 17, 24]) { R(3, y, 16, 5, '#a8683a'); R(3, y + 4, 16, 1, '#6b4526'); R(10, y + 1, 2, 2, '#ffe07a'); } R(4, 1, 4, 4, '#3f8fd0'); R(4, 1, 1, 2, '#bfe6f5'); R(13, 2, 6, 3, '#b0463c'); }), flat:true },
  stove:{ ...small(24, 40, R => { R(8, 1, 7, 14, '#4f4962'); R(8, 1, 2, 14, '#7a7492'); R(1, 14, 22, 25, '#4f4962'); R(1, 13, 22, 4, '#7a7492'); R(1, 13, 22, 1, '#9d96b2'); R(5, 22, 14, 10, INK); R(6, 26, 12, 5, '#f0702f'); R(8, 28, 8, 3, '#ffd86b'); R(5, 25, 14, 1, '#7a7492'); R(4, 8, 13, 6, '#8a4a2a'); R(4, 8, 13, 2, '#c97a4a'); R(17, 9, 3, 2, '#5a3a20'); }), flat:true, glow:'#ff9a3a' },
  cupboard:{ ...small(24, 40, R => { R(1, 2, 22, 13, '#7a4a2a'); R(3, 4, 18, 9, '#2e1c14'); for (const x of [4, 10, 16]) { R(x, 7, 4, 5, ['#f5ecd8', '#6fb0dc', '#e0b64a'][(x - 4) / 6]); } R(1, 20, 22, 19, '#94602f'); R(1, 19, 22, 3, '#d9a86e'); R(3, 25, 8, 12, '#a8683a'); R(13, 25, 8, 12, '#a8683a'); R(9, 30, 1, 2, '#ffe07a'); R(14, 30, 1, 2, '#ffe07a'); R(5, 16, 7, 3, '#d9a86e'); R(6, 15, 5, 1, '#e8c898'); }), flat:true },
  toilet:{ ...small(20, 34, R => { R(4, 3, 12, 12, '#b9c4d4'); R(4, 3, 12, 11, '#f0f4fa'); R(3, 2, 14, 3, '#ffffff'); R(14, 5, 2, 10, '#c5cede'); R(12, 7, 3, 1, '#e0b64a'); disc(R, 10, 20, 7, 5, '#a8683a'); disc(R, 10, 20, 4, 3, '#f0f4fa'); disc(R, 10, 20, 3, 2, '#6fb0dc'); R(6, 25, 9, 7, '#e0e6f0'); R(12, 25, 3, 7, '#b9c4d4'); }) },
  basin:{ ...small(22, 40, R => { R(5, 2, 12, 13, '#a87f2a'); R(6, 3, 10, 11, '#bfe6f5'); R(8, 4, 2, 6, '#ffffff'); disc(R, 11, 22, 9, 4, '#c5cede'); disc(R, 11, 21, 9, 4, '#f0f4fa'); disc(R, 11, 21, 6, 2, '#6fb0dc'); R(10, 17, 2, 3, '#e0b64a'); R(8, 26, 6, 12, '#e0e6f0'); R(12, 26, 2, 12, '#b9c4d4'); }) },
  tub:{ ...small(46, 30, R => { for (let y = 8; y < 28; y++) { const inset = y > 22 ? y - 22 : 0; R(2 + inset, y, 42 - inset * 2, 1, y % 4 ? '#a8683a' : '#94582a'); } for (let x = 8; x < 42; x += 7) R(x, 10, 1, 15, '#7a4a2a'); R(2, 14, 42, 2, '#7a7492'); disc(R, 22, 8, 20, 5, '#d9a86e'); disc(R, 22, 8, 17, 3, '#6fc0e8'); for (const [x, y, r] of [[12, 7, 3], [17, 6, 3], [24, 8, 2], [31, 7, 3]]) disc(R, x, y, r, r - 1, '#ffffff'); }), tiles:2, flat:true },
  'weapon-rack':{ ...small(24, 42, R => { R(1, 6, 22, 3, '#7a4a2a'); R(1, 28, 22, 3, '#7a4a2a'); R(1, 4, 2, 37, '#94602f'); R(21, 4, 2, 37, '#6b4526'); R(6, 4, 2, 30, '#c5cede'); R(5, 24, 4, 2, '#e0b64a'); R(6, 26, 2, 8, '#6b4526'); R(13, 2, 1, 37, '#94602f'); R(12, 1, 3, 6, '#c5cede'); disc(R, 18, 18, 2, 6, '#a33d3d'); R(18, 14, 1, 9, '#e0b64a'); }), flat:true },
  toys:small(24, 22, R => { R(2, 9, 20, 12, '#b0463c'); R(2, 9, 20, 2, '#e8736a'); R(2, 14, 20, 1, '#8f2e2c'); disc(R, 7, 6, 3, 3, '#3f8fd0'); R(12, 3, 7, 6, '#e0b64a'); R(14, 5, 3, 3, '#ffffff'); }),
  table:{ ...small(26, 26, R => { R(3, 14, 4, 11, '#6b4526'); R(19, 14, 4, 11, '#54301f'); R(1, 5, 24, 9, '#a8683a'); R(1, 5, 24, 1, '#d9a86e'); R(1, 13, 24, 3, '#7a4a2a'); R(4, 8, 9, 1, '#94582a'); R(13, 11, 8, 1, '#94582a'); }) },
  counter:{ w:24, h:30, flat:true, draw:R => { R(0, 5, 24, 25, INK); R(0, 6, 24, 8, '#b98652'); R(0, 6, 24, 1, '#e0b484'); R(0, 13, 24, 2, '#7a5230'); R(0, 15, 24, 14, '#94602f'); for (const x of [0, 12]) { R(x, 15, 1, 14, '#6b4526'); R(x + 3, 18, 6, 8, '#a8683a'); R(x + 3, 18, 6, 1, '#6b4526'); } } },
  candle:{ ...small(12, 36, R => { R(3, 15, 6, 2, '#a87f2a'); R(4, 8, 4, 7, '#f5ecd8'); R(5, 4, 2, 4, '#ffd86b'); R(5, 5, 1, 2, '#ffffff'); }), flat:true, glow:'#ffb84a' },
  potions:{ ...small(22, 34, R => { for (const [x, c] of [[2, '#c94f7c'], [9, '#3f8fd0'], [16, '#3f8f5a']]) { R(x, 9, 5, 5, c); R(x, 9, 1, 3, '#ffffff'); R(x + 1, 6, 3, 3, '#d9c39a'); } }), flat:true },
  window:{ ...small(22, 22, R => drawWindow(R, '#6fb0dc', '#bfe6f5')), flat:true },
  'window-night':{ ...small(22, 22, R => { drawWindow(R, '#0d1030', '#161a42'); R(6, 7, 1, 1, '#cfd6ff'); R(14, 8, 1, 1, '#8f98cf'); }), flat:true },   // replaces window while Hearthwick is dark
  'gate-post':{ ...small(18, 51, drawGatepost) },
  'gate-door':{ ...small(27, 35, drawGateDoor) },
  banner:{ ...small(18, 23, R => { R(1, 2, 16, 2, '#e0b64a'); for (let y = 4; y < 22; y++) { const cut = Math.max(0, y - 17); R(2, y, 14, 1, '#6d4a9c'); R(2, y, 2, 1, '#8a63bb'); if (cut) R(9 - cut, y, cut * 2, 1, '#ead9b5'); } disc(R, 9, 10, 4, 4, '#ffd86b'); disc(R, 11, 9, 3, 3, '#6d4a9c'); }), flat:true },
  fireplace:{ ...small(38, 40, R => { for (let y = 2; y < 39; y++) for (let x = 2; x < 36; x++) { const row = Math.floor(y / 5), k = (x + row % 2 * 5) % 10; R(x, y, 1, 1, y % 5 === 4 || k === 9 ? '#5f5c6c' : y % 5 === 0 ? '#aeabb8' : '#8a8794'); } R(0, 13, 38, 4, '#7a4a2a'); R(0, 13, 38, 1, '#a8683a'); R(8, 19, 22, 20, INK); for (let i = 0; i < 9; i++) { const h = 6 + Math.floor(hash(i, 1, 64) * 9); R(10 + i * 2, 36 - h, 2, h, '#f0702f'); R(10 + i * 2, 36 - Math.floor(h * .6), 2, Math.floor(h * .6), '#ffc04a'); } R(15, 31, 8, 5, '#fff2a8'); R(10, 35, 18, 3, '#54301f'); }), flat:true, lower:.6, glow:'#ff9a3a' },
  plant:small(22, 36, R => { R(6, 24, 11, 10, '#b0613c'); R(6, 24, 11, 2, '#d98a5c'); R(14, 26, 3, 8, '#84431e'); for (const [x, y, r] of [[6, 16, 5], [16, 15, 5], [11, 9, 7], [11, 19, 5]]) leaves(R, x, y, r, x + 70); }),
});

const drawn = {};
export const sceneryImage = kind => getImage('scenery/' + kind) || (drawn[kind] ||= makeCanvas(SCENERY[kind].w, SCENERY[kind].h, SCENERY[kind].draw));

const FURNITURE = { K:'bookcase', B:'bed', t:'table', c:'counter' };
// Everything standing on a map: furniture and trees from the tiles, then its own list, which can put things on tables. Bushes stand where a tree would hide someone, or be cut off by the top of the map.
const placed = {};
export function sceneryOf(id, map) {
  const trees = map.trees || ['tree-1', 'tree-2', 'tree-3'];
  return placed[id] ||= [
    ...map.tiles.flatMap((row, y) => [...row].flatMap((c, x) => FURNITURE[c] ? [{ x, y, kind:map.furniture?.[c] || FURNITURE[c] }] : c !== '#' ? [] : [{ x, y, kind:map.tiles[y - 1]?.[x] !== '#' ? 'bush' : trees[Math.floor(hash(x, y) * trees.length)] }])),
    ...map.scenery.map(([kind, x, y]) => ({ kind, x, y:y + (SCENERY[kind].lower || 0) })),
  ];
}
