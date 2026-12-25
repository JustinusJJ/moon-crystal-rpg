import { hash, smooth } from './pixels.js';

// Rock faces: a grid of uneven stones, each lit from the upper left
export const ROCK = ['#2c2838', '#474159', '#5f5875', '#7b7492', '#9d96b2'];
export function rockColor(x, y, size, seed) {
  let near = [99, 0, 0], second = 99; const gx = Math.floor(x / size), gy = Math.floor(y / size);
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = (gx + i + .2 + hash(gx + i, gy + j, seed) * .6) * size, cy = (gy + j + .2 + hash(gx + i, gy + j, seed + 1) * .6) * size, d = Math.hypot(x - cx, y - cy);
    if (d < near[0]) { second = near[0]; near = [d, x - cx, y - cy]; } else if (d < second) second = d;
  }
  // Smaller cracks and chips keep the stones from looking like bricks
  const light = (-near[1] * .9 - near[2] * .5) / size + (smooth(x / 4, y / 6, seed + 2) - .5) * .8;
  if (second - near[0] < 1.1) return ROCK[light > .1 ? 1 : 0];
  return ROCK[light > .5 ? 4 : light > .16 ? 3 : light > -.2 ? 2 : light > -.5 ? 1 : 0];
}
