// Every image the game loads, as a path inside assets/ without ".png". Sizes and style: docs/ART_GUIDE.md
export const IMAGES = [
  'portraits/arin', 'portraits/mira', 'portraits/elder',
  'monsters/golem',
  'backgrounds/forest',
];

const loaded = {};
if (typeof Image !== 'undefined') for (const path of IMAGES) {
  const image = new Image(); image.onload = () => { loaded[path] = image; }; image.src = `assets/${path}.png`;
}

// Returns null if there is no such image, or it has not loaded. Callers then draw the code-made art instead.
export const getImage = path => loaded[path] || null;
