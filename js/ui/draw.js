export const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
export const font = size => `${size}px "Trebuchet MS", "Segoe UI", sans-serif`;

export function write(text, x, y, { color = '#fff', size = 22, align = 'left' } = {}) {
  ctx.font = font(size); ctx.textAlign = align; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 4; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.textAlign = 'left';
}

export function wrap(text, width) {
  ctx.font = font(22); const lines = ['']; 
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
