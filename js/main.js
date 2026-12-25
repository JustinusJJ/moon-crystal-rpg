import { W, H } from './utils.js';
import { game } from './state.js';
import { pressed } from './input.js';
import { settings } from './settings.js';
import { runTasks } from './timing.js';
import { updateMusic } from './music.js';
import { ui } from './ui/windows.js';
import { ctx, canvas } from './ui/draw.js';
import { title } from './scenes/title.js';
import { drawCard } from './scenes/cards.js';
import { updateBattle } from './scenes/battle.js';
import { drawBattle } from './scenes/battle-view.js';
import { run, updateMap } from './scenes/map.js';
import { drawMap } from './scenes/map-view.js';

export function draw() {
  ctx.imageSmoothingEnabled = false;
  if (game.scene === 'map' && game.state) drawMap();
  else if (game.scene === 'battle' && game.battle) drawBattle();
  else if (game.scene === 'over') drawCard([['Game Over', 290, 60, '#ff8f80'], ['Press Z or Enter. You can continue from your last save.', 350, 20]]);
  else if (game.scene === 'end') drawCard([['End of the Prologue', 230, 54, '#ffd86b'], ['The Stolen Light', 280, 28], ['The Moon Crystal is home, but its light is fading.', 340, 20], ['Next: Chapter 1, The Broken Tide', 374, 20], [settings.autosave ? 'Your progress is saved. Press Z or Enter to keep exploring.' : 'Press Z or Enter to keep exploring. Remember to save.', 560, 18]]);
  else drawCard([['The Moon Crystal', 250, 68, '#ffe9a8'], ['A short role-playing adventure', 296, 22]]);
  ui.slice().forEach(w => w.draw());
  if (game.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${game.fade})`; ctx.fillRect(0, 0, W, H); }
}

// One 1/60 second step
export function tick() {
  game.ticks++;
  runTasks();
  updateMusic();
  if (game.battle) updateBattle();
  const top = ui.at(-1);
  if (top?.update) top.update(); else if (game.scene === 'map' && game.state) updateMap();
  pressed.clear();
}

let last = 0, lag = 0;

function frame(now) {
  lag = Math.min(100, lag + now - last); last = now;
  // One update per turn of the event loop keeps story scripts and input in step
  if (lag >= 1000 / 60 - 1) { lag = Math.max(0, lag - 1000 / 60); tick(); if (lag >= 1000 / 60) { lag -= 1000 / 60; Promise.resolve().then(tick); } }
  draw(); requestAnimationFrame(frame);
}

// Hard pixels when the canvas is enlarged; smooth when it is made smaller, because hard pixels would become uneven
function fitCanvas() { canvas.style.imageRendering = canvas.clientWidth * devicePixelRatio >= canvas.width ? 'pixelated' : 'auto'; }

function boot() { addEventListener('resize', fitCanvas); fitCanvas(); requestAnimationFrame(t => { last = t; frame(t); }); run(title); }
boot();
