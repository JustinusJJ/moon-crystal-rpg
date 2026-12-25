import { W, H } from '../utils.js';

export const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');

// The canvas has two real pixels for every pixel of the 816x624 screen, so text is sharp and maps can be shown at in-between sizes
export const DENSITY = 2;
ctx.scale(DENSITY, DENSITY);
export const font = size => `${size}px "Trebuchet MS", "Segoe UI", sans-serif`;

export function write(text, x, y, { color = '#fff', size = 22, align = 'left' } = {}) {
  ctx.font = font(size); ctx.textAlign = align; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 4; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.textAlign = 'left';
}

export function wrap(text, width, style = font(22)) {
  ctx.font = style; const lines = ['']; 
  for (const word of text.split(' ')) { const next = lines.at(-1) ? lines.at(-1) + ' ' + word : word; if (ctx.measureText(next).width > width) lines.push(word); else lines[lines.length - 1] = next; }
  return lines;
}

export function panel(x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(34,44,98,.94)'); g.addColorStop(1, 'rgba(12,15,42,.94)');
  ctx.beginPath(); ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 7); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#e6eaff'; ctx.lineWidth = 3; ctx.stroke();
}

export function gauge(label, v, max, x, y, w, [a, b]) {
  ctx.fillStyle = '#10122a'; ctx.fillRect(x, y - 6, w, 8); const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, a); g.addColorStop(1, b);
  ctx.fillStyle = g; ctx.fillRect(x, y - 6, w * v / max, 8);
  write(label, x, y - 2, { size:17, color:'#a9c8ff' }); write(`${v}/${max}`, x + w, y - 2, { size:17, align:'right', color:v <= max / 4 ? '#ff8f80' : '#fff' });
}

// One line of text along the bottom of the screen, used in battles
export function caption(text) {
  ctx.fillStyle = 'rgba(8,10,30,.86)'; ctx.fillRect(0, H - 46, W, 46); ctx.fillStyle = '#e0b64a'; ctx.fillRect(0, H - 46, W, 2);
  write(text, 24, H - 15);
}

// Background of a battle menu: open on the right, with a gold bar behind the chosen line
export function sideMenu(x, y, w, h, barY) {
  let g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(8,10,30,.88)'); g.addColorStop(.7, 'rgba(8,10,30,.7)'); g.addColorStop(1, 'rgba(8,10,30,0)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#b8892c'); g.addColorStop(.6, 'rgba(184,137,44,.75)'); g.addColorStop(1, 'rgba(184,137,44,0)');
  ctx.fillStyle = g; ctx.fillRect(x, barY, w, 34);
}
