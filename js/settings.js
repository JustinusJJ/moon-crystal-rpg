// Player settings. They belong to the browser, not to a save.
const KEY = 'moon-crystal-settings';
export const MAX_VOLUME = 10;
export const settings = { music:7, sound:7, autosave:true };

try {
  const stored = JSON.parse(localStorage.getItem(KEY)) || {};
  for (const id of ['music', 'sound']) if (Number.isInteger(stored[id]) && stored[id] >= 0 && stored[id] <= MAX_VOLUME) settings[id] = stored[id];
  if (typeof stored.autosave === 'boolean') settings.autosave = stored.autosave;
} catch { /* unreadable settings: keep the defaults */ }

export function changeSetting(id, value) {
  settings[id] = value;
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* storage is blocked: the change lasts until the page closes */ }
}

// 7 is the volume the game was mixed at
export const loudness = id => (settings[id] / 7) ** 1.5;
