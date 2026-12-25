export function makeCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw((x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); }, g); return c; }
export function disc(R, cx, cy, rx, ry, color) { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y / (ry + .5)) ** 2)); R(cx - w, cy + y, w * 2 + 1, 1, color); } }

export function outline(g, w, h, color = [28, 22, 40]) {
  const img = g.getImageData(0, 0, w, h), src = img.data.slice(), solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) img.data.set([...color, 255], (y * w + x) * 4);
  g.putImageData(img, 0, 0);
}

// Repeatable "randomness" for textures: hash gives a separate value per point, smooth blends between points
export const hash = (x, y, seed = 0) => Math.abs(Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453) % 1;
// The corner points are remembered, because a map asks for the same ones many times. The pattern repeats every 256 points.
const corners = new Map();
export function smooth(x, y, seed = 0) {
  let known = corners.get(seed); if (!known) corners.set(seed, known = new Float64Array(65536).fill(-1));
  const x0 = Math.floor(x), y0 = Math.floor(y), dx = x - x0, dy = y - y0, u = dx * dx * (3 - 2 * dx), v = dy * dy * (3 - 2 * dy);
  const left = x0 & 255, right = x0 + 1 & 255, top = y0 & 255, bottom = y0 + 1 & 255;
  return (corner(known, left, top, seed) * (1 - u) + corner(known, right, top, seed) * u) * (1 - v) + (corner(known, left, bottom, seed) * (1 - u) + corner(known, right, bottom, seed) * u) * v;
}
function corner(known, x, y, seed) { const i = y << 8 | x; return known[i] < 0 ? known[i] = hash(x, y, seed) : known[i]; }
