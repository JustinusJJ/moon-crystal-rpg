import { game } from './state.js';
import { settings } from './settings.js';

// Slot 0 is the autosave. It keeps the key of the days when there was only one save.
const SAVE_KEY = 'moon-crystal-save';
const SAVE_VERSION = 4;
export const SLOTS = [0, 1, 2, 3];
export const slotName = slot => slot ? `Slot ${slot}` : 'Autosave';
const keyOf = slot => slot ? `${SAVE_KEY}-${slot}` : SAVE_KEY;

// UPGRADES[n] turns a version n save into version n + 1. When the save format changes,
// raise SAVE_VERSION and add an upgrade here. Never edit an upgrade that has been released.
const UPGRADES = {
  1:({ quest, ...save }) => ({ ...save, quests:{ crystal:['start', 'find', 'return'][quest] } }),
  // The Journal: fill in what the player must have seen by now
  2:save => {
    const step = ['start', 'find', 'return', 'done'].indexOf(save.quests.crystal), { flags } = save;
    const places = { village:true, home:true, elder:step > 0, forest:step > 1 || flags.light || flags.f1 || flags.f2 || flags.f3, cave:step > 1 || flags.boss || flags.caveSeen || flags.c1 || flags.c2, [save.map]:true };
    return { ...save, journal:{ people:['mira', ...(step > 0 ? ['elder'] : []), ...(step > 2 ? ['messenger'] : [])], places:Object.keys(places).filter(id => places[id]), monsters:flags.boss ? { golem:{ beaten:1, tried:[] } } : {}, read:{} } };
  },
  // The story now ends in Hearthwick. Whoever had finished the old version, which stopped at a cliffhanger, is about to talk to the Elder and can see the ending
  3:save => {
    const { tide, ...quests } = save.quests, { journal } = save;
    return { ...save, quests:{ ...quests, crystal:quests.crystal === 'done' ? 'return' : quests.crystal }, journal:{ ...journal, people:journal.people.filter(id => id !== 'messenger') } };
  },
};

export function save(slot = 0) {
  try { localStorage.setItem(keyOf(slot), JSON.stringify({ ...game.state, version:SAVE_VERSION, savedAt:Date.now() })); return true; } catch { return false; }
}
export const autosave = () => settings.autosave && save();

function read(slot) {
  try {
    let data = JSON.parse(localStorage.getItem(keyOf(slot)));
    if (!data) return null;
    let version = data.version ?? 1;   // the first release did not store a version
    if (version > SAVE_VERSION) return null;
    while (version < SAVE_VERSION) data = UPGRADES[version++](data);
    const { savedAt = 0, ...state } = data;
    return { savedAt, state:{ ...state, version } };
  } catch { return null; }
}

// Returns the saved state, or null if there is none or it cannot be read
export const loadSave = (slot = 0) => read(slot)?.state ?? null;
export const savedAt = slot => read(slot)?.savedAt ?? 0;

// The slot saved last, or -1 if there are no saves
export function latestSlot() {
  const used = SLOTS.filter(slot => loadSave(slot));
  return used.length ? used.reduce((best, slot) => savedAt(slot) > savedAt(best) ? slot : best) : -1;
}
