import { game } from './state.js';
import { held } from './input.js';

const tasks = [];
export function tween(frames, step) { return new Promise(done => tasks.push({ n:0, frames, step, done })); }
export const wait = frames => tween(frames, () => {});
export const fade = (to, frames) => { const from = game.fade; return tween(frames, k => { game.fade = from + (to - from) * k; }); };

// Advances every running tween; holding confirm speeds up battles
export function runTasks() {
  for (const t of tasks.slice()) {
    t.n = Math.min(t.frames, t.n + (game.scene === 'battle' && held.has('ok') ? 3 : 1)); t.step(t.n / t.frames);
    if (t.n >= t.frames) { tasks.splice(tasks.indexOf(t), 1); t.done(); }
  }
}
