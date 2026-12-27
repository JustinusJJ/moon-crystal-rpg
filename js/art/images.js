// Every image the game loads, as a path inside assets/ without ".png". Sizes and style: docs/ART_GUIDE.md
export const IMAGES = [
  'portraits/arin', 'portraits/mira', 'portraits/elder',
  'heroes/arin', 'heroes/mira',
  'characters/arin', 'characters/mira', 'characters/elder', 'characters/guard', 'characters/merchant',
  'characters/girl', 'characters/man', 'characters/woman', 'characters/messenger',
  'scenery/house-elder', 'scenery/house-arin', 'scenery/house-rosa', 'scenery/guard-post', 'scenery/shop',
  'scenery/lamp', 'scenery/well', 'scenery/barrels', 'scenery/crates', 'scenery/logs', 'scenery/crops', 'scenery/fence', 'scenery/sign', 'scenery/gate-post', 'scenery/gate-door',
  'scenery/rock', 'scenery/stump', 'scenery/log', 'scenery/toadstools', 'scenery/cave-cliff',
  'scenery/chest', 'scenery/chest-open', 'scenery/spring', 'scenery/crystal', 'scenery/crystals', 'scenery/stalagmites',
  'scenery/bed', 'scenery/bed-violet', 'scenery/bed-rose', 'scenery/bed-green', 'scenery/bed-grey', 'scenery/bed-gold', 'scenery/bookcase', 'scenery/ware-shelf',
  'scenery/dresser', 'scenery/stove', 'scenery/cupboard', 'scenery/table', 'scenery/fireplace', 'scenery/weapon-rack',
  'scenery/toys', 'scenery/plant', 'scenery/toilet', 'scenery/basin', 'scenery/tub', 'scenery/counter', 'scenery/candle', 'scenery/potions', 'scenery/window', 'scenery/window-night', 'scenery/banner',
  'scenery/tree-1', 'scenery/tree-2', 'scenery/tree-3', 'scenery/pine', 'scenery/bush',
  'monsters/slime', 'monsters/bat', 'monsters/mushroom', 'monsters/skeleton', 'monsters/ghost', 'monsters/golem',
  'backgrounds/forest', 'backgrounds/cave', 'backgrounds/title',
];

const loaded = {}, tops = {};
if (typeof Image !== 'undefined') for (const path of IMAGES) {
  const image = new Image(); image.onload = () => { loaded[path] = image; if (path.startsWith('monsters/')) tops[path] = emptyTop(image); }; image.src = `assets/${path}.png`;
}

// Returns null if there is no such image, or it has not loaded. Callers then draw the code-made art instead.
export const getImage = path => loaded[path] || null;

// How much of an image is empty above the drawing, from 0 to 1. Used to place the arrow over short monsters.
export const getTop = path => tops[path] || 0;
function emptyTop(image) {
  const { width, height } = image, canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  const g = canvas.getContext('2d'); g.drawImage(image, 0, 0);
  const { data } = g.getImageData(0, 0, width, height);
  for (let i = 3; i < data.length; i += 4) if (data[i]) return Math.floor(i / 4 / width) / height;
  return 0;
}

// Where a picture touches the ground, in its own pixels: the row below the feet, and the middle and half width of its lowest part
const footings = new Map();
export function footing(image, sx, sy, cell) {
  if (!footings.has(image)) footings.set(image, {});
  return footings.get(image)[sx + ',' + sy] ||= measureFeet(image, sx, sy, cell);
}
function measureFeet(image, sx, sy, cell) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = cell;
  const g = canvas.getContext('2d'); g.drawImage(image, sx, sy, cell, cell, 0, 0, cell, cell);
  const { data } = g.getImageData(0, 0, cell, cell), solid = (x, y) => data[(y * cell + x) * 4 + 3] > 0;
  let bottom = cell; const rowEmpty = y => { for (let x = 0; x < cell; x++) if (solid(x, y)) return false; return true; };
  while (bottom > 0 && rowEmpty(bottom - 1)) bottom--;
  if (!bottom) return { bottom:cell, middle:cell / 2, half:cell * .3 };
  let left = cell, right = 0;
  for (let y = Math.max(0, bottom - Math.round(cell * .06)); y < bottom; y++) for (let x = 0; x < cell; x++) if (solid(x, y)) { left = Math.min(left, x); right = Math.max(right, x + 1); }
  return { bottom, middle:(left + right) / 2, half:(right - left) / 2 };
}
