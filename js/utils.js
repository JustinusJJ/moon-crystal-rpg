export const W = 816, H = 624, T = 48;   // screen size and tile size in pixels
export const DIRS = { down:[0,1], left:[-1,0], right:[1,0], up:[0,-1] };
export const rnd = n => Math.floor(Math.random() * n);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
