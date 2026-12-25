// Every image the game loads, as a path inside assets/ without ".png". Sizes and style: docs/ART_GUIDE.md
export const IMAGES = [
  'portraits/arin', 'portraits/mira', 'portraits/elder',
  'heroes/arin', 'heroes/mira',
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
