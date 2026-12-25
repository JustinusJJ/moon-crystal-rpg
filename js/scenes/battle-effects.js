import { ctx } from '../ui/draw.js';

export const EFFECT_FRAMES = 34;
const dot = (x, y, size, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, size, size); };
const scatter = n => Math.abs(Math.sin(n * 12.9898 + 4) * 43758.5453) % 1;   // looks random, but is the same every time

// Each effect gets its age from 0 to 1, and draws around 0, 0
const EFFECTS = {
  slash(k) { for (let i = 0; i < 34; i++) { const p = i / 33; if (p > k * 3 || p < k * 3 - 1.2) continue; const width = Math.sin(p * Math.PI) * 10; dot(62 - p * 124, -58 + p * 110 + Math.sin(p * Math.PI) * 22, 4 + Math.round(width / 2) * 2, p > k * 3 - .3 ? '#fff' : '#bff0ff'); } },
  smash(k) { for (let i = 0; i < 14; i++) { const angle = i / 14 * Math.PI * 2, d = 14 + k * 60 * (.6 + scatter(i) * .6); if (k < .7) dot(Math.cos(angle) * d, Math.sin(angle) * d, k < .35 ? 8 : 4, i % 2 ? '#fff' : '#ffd86b'); } },
  fire(k) { for (let i = 0; i < 46; i++) { const age = k * 1.7 - scatter(i) * .7; if (age < 0 || age > 1) continue; dot((scatter(i + 50) - .5) * 100 * (1 - age * .6) + Math.sin(age * 9 + i) * 5, 56 - age * 130, age < .5 ? 12 : 8, age < .25 ? '#fff2a8' : age < .5 ? '#ffc04a' : age < .75 ? '#f0702f' : '#a33d3d'); } },
  ice(k) { for (let i = 0; i < 9; i++) { const age = k * 1.6 - i * .06; if (age < 0 || age > 1) continue; const x = (scatter(i + 9) - .5) * 116, height = Math.min(1, age * 4) * (34 + scatter(i) * 46); for (let y = 0; y < height; y += 4) { const w = Math.max(4, Math.round((1 - y / height) * 5) * 4); ctx.globalAlpha = Math.min(1, (1 - age) * 3); dot(x - w / 2, 56 - y, 4, '#fff'); ctx.fillStyle = '#8fd8ff'; ctx.fillRect(Math.round(x - w / 2) + 4, Math.round((56 - y) / 2) * 2, w - 4, 4); } } ctx.globalAlpha = 1; },
  heal(k) { for (let i = 0; i < 20; i++) { const age = k * 1.6 - scatter(i) * .6; if (age < 0 || age > 1) continue; const x = (scatter(i + 30) - .5) * 90, y = 56 - age * 110, c = i % 3 ? '#a5f0b0' : '#fdf3cf'; dot(x, y, 4, '#fff'); if (age < .7) { dot(x - 4, y, 4, c); dot(x + 4, y, 4, c); dot(x, y - 4, 4, c); dot(x, y + 4, 4, c); } } },
  cast(k) { for (let i = 0; i < 16; i++) { const angle = i / 16 * Math.PI * 2 + k * 4, d = 76 * (1 - k) + 14; dot(Math.cos(angle) * d, 40 + Math.sin(angle) * d * .35 - k * 40, 6, i % 2 ? '#cfa6ff' : '#bff0ff'); } },
  gather(k) { for (let i = 0; i < 26; i++) { const angle = scatter(i) * Math.PI * 2, d = (1 - (k + scatter(i + 7)) % 1) * 150; dot(Math.cos(angle) * d, Math.sin(angle) * d, 6, i % 2 ? '#b06aff' : '#ff5a4a'); } },
};

export function drawEffect({ kind, x, y, scale, t }) { ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); EFFECTS[kind](t / EFFECT_FRAMES); ctx.restore(); }
