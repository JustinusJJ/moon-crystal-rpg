import { DIRS } from './utils.js';
import { startAudio, toggleMute } from './audio.js';

const KEYS = { ArrowUp:'up', KeyW:'up', ArrowDown:'down', KeyS:'down', ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right',
  KeyZ:'ok', Enter:'ok', Space:'ok', KeyX:'cancel', Escape:'cancel', ShiftLeft:'dash', ShiftRight:'dash' };
export const held = new Set(), pressed = new Set();
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'KeyM' && !e.repeat) toggleMute();
  const k = KEYS[e.code]; if (!k) return;
  e.preventDefault(); startAudio();
  if (!e.repeat || DIRS[k]) pressed.add(k);
  held.add(k);
});
addEventListener('keyup', e => held.delete(KEYS[e.code]));
addEventListener('blur', () => held.clear());
