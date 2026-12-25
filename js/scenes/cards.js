import { W, H } from '../utils.js';
import { game } from '../state.js';
import { ctx, write } from '../ui/draw.js';
import { getImage } from '../art/images.js';

// Full-screen text: the title, the end of a chapter and game over
export function drawCard(lines) {
  const scenery = game.scene !== 'over' && getImage('backgrounds/title');
  if (scenery) {
    ctx.drawImage(scenery, 0, 0, W, H);
    if (game.scene === 'end') { ctx.fillStyle = 'rgba(8,8,34,.62)'; ctx.fillRect(0, 0, W, H); }   // the moon is fading at the end of the prologue
  } else drawSky();
  lines.forEach(([text, y, size, color]) => write(text, W / 2, y, { size, color, align:'center' }));
}

// Drawn when the title image is missing, and for game over
function drawSky() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0d2b'); g.addColorStop(1, game.scene === 'over' ? '#2a0d18' : '#3b3f86'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (game.scene !== 'over') {
    for (let i = 0; i < 60; i++) { ctx.globalAlpha = .4 + .4 * Math.sin(game.ticks / 30 + i); ctx.fillStyle = '#fff'; ctx.fillRect(i * 137 % W, i * 71 % 330, 3, 3); } ctx.globalAlpha = 1;
    ctx.fillStyle = game.scene === 'end' ? '#565a86' : '#fdf3cf';   // the moon is fading at the end of the prologue
    ctx.beginPath(); ctx.arc(640, 120, 52, 0, 7); ctx.fill();
    ctx.fillStyle = '#191b45'; ctx.beginPath(); ctx.moveTo(0, H); [[0, 460], [130, 350], [240, 440], [400, 320], [560, 450], [690, 370], [W, 470], [W, H]].forEach(p => ctx.lineTo(...p)); ctx.fill();
  }
}
