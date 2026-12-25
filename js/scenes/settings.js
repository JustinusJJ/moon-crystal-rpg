import { clamp } from '../utils.js';
import { settings, changeSetting, MAX_VOLUME } from '../settings.js';
import { applyVolume, isMuted, sfx } from '../audio.js';
import { choose } from '../ui/windows.js';

const volume = (id, label) => ({ id, label, text:'Left and right: change the volume. M turns all sound on or off.',
  get right() { return isMuted() ? 'Muted' : '■'.repeat(settings[id]) + '□'.repeat(MAX_VOLUME - settings[id]); } });
const autosave = { id:'autosave', label:'Autosave', get right() { return settings.autosave ? 'On' : 'Off'; },
  get text() { return settings.autosave ? 'The game saves by itself when you change maps.' : 'Only you save, in the Journal. Unsaved progress is lost.'; } };

export async function openSettings() {
  const items = [volume('music', 'Music'), volume('sound', 'Sound'), autosave, { label:'Back', text:'Changes are kept right away.' }];
  const change = (index, step) => {
    const { id } = items[index]; if (!id) return;
    changeSetting(id, id === 'autosave' ? !settings.autosave : clamp(settings[id] + step, 0, MAX_VOLUME)); applyVolume(); sfx('cursor');
  };
  let index = 0;
  // Confirm flips the autosave, and does nothing on a volume
  while ((index = await choose(items, { x:180, y:220, w:456, help:true, tag:'settings', index, onSide:change })) >= 0 && items[index].id) if (items[index] === autosave) change(index);
}
