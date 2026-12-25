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
export function smooth(x, y, seed = 0) {
  const x0 = Math.floor(x), y0 = Math.floor(y), ease = t => t * t * (3 - 2 * t), u = ease(x - x0), v = ease(y - y0), at = (i, j) => hash(x0 + i, y0 + j, seed);
  return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v;
}
