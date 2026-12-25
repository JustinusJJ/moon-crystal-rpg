import { game } from './state.js';

const SAVE_KEY = 'moon-crystal-save';
const SAVE_VERSION = 2;

// UPGRADES[n] turns a version n save into version n + 1. When the save format changes,
// raise SAVE_VERSION and add an upgrade here. Never edit an upgrade that has been released.
const UPGRADES = {
  1:({ quest, ...save }) => ({ ...save, quests:{ crystal:['start', 'find', 'return'][quest] } }),
};

export function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...game.state, version:SAVE_VERSION })); return true; } catch { return false; }
}

// Returns the saved state, or null if there is none or it cannot be read
export function loadSave() {
  try {
    let data = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!data) return null;
    let version = data.version ?? 1;   // the first release did not store a version
    if (version > SAVE_VERSION) return null;
    while (version < SAVE_VERSION) data = UPGRADES[version++](data);
    return { ...data, version };
  } catch { return null; }
}
