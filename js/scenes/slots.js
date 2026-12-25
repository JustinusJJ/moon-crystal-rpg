import { game } from '../state.js';
import { save, loadSave, savedAt, slotName, SLOTS } from '../saves.js';
import { questLog } from '../quests.js';
import { heroName } from '../party.js';
import { fade } from '../timing.js';
import { sfx } from '../audio.js';
import { MAPS } from '../maps/index.js';
import { ui, msg, choose } from '../ui/windows.js';
import { openBook, ink, inkNotes, PAGE, FADED, RED } from '../ui/book.js';
import { enterMap } from './map.js';

const pageOf = slot => ({ slot, label:slotName(slot), state:loadSave(slot), time:savedAt(slot) });

function drawSlot({ label, state, time, slot }) {
  ink(label, PAGE.right, PAGE.top + 6, { size:25, style:'bold' });
  if (!state) return ink('An empty page.', PAGE.right, PAGE.top + 56, { style:'italic', color:FADED });
  ink(time ? new Date(time).toLocaleString([], { dateStyle:'medium', timeStyle:'short' }) : 'From an earlier version', PAGE.right, PAGE.top + 34, { size:16, style:'italic', color:RED });
  const quest = questLog(state).find(q => !q.done);
  inkNotes([MAPS[state.map].name, state.party.map(h => `${heroName(h)}, level ${h.lv}`).join('. '), `${state.gold} G`, quest ? `Quest: ${quest.name}` : 'No open quests'], PAGE.top + 82);
  if (!slot) inkNotes(['Written by the game itself when you change maps.'], PAGE.top + 300);
}

const confirm = (question, yes) => {
  const asked = choose([{ label:yes }, { label:'Cancel' }], { x:268, y:290, w:280, tag:'confirm', title:question });
  return asked.then(i => i === 0);
};

// The player's own slots; only the game writes the autosave
export async function saveToSlot() {
  const picked = await openBook({ tag:'slots', title:'Save', tabs:[{ items:SLOTS.filter(slot => slot).map(pageOf) }], canPick:true, draw:drawSlot });
  if (!picked || (picked.state && !await confirm(`Replace ${picked.label}?`, 'Replace'))) return;
  const ok = save(picked.slot); sfx(ok ? 'item' : 'buzz'); await msg('', ok ? `Saved in ${picked.label}.` : 'This browser blocked saving.');
}

// Returns the chosen save, or null. While playing, it asks first, because progress may be lost.
export async function chooseSave(playing) {
  const picked = await openBook({ tag:'slots', title:'Load', tabs:[{ items:SLOTS.map(pageOf).map(p => ({ ...p, off:!p.state })) }], canPick:true, draw:drawSlot });
  if (!picked || (playing && !await confirm('Leave this game as it is now?', 'Load'))) return null;
  return picked.state;
}

// Continues from a save
export async function resume(state) {
  await fade(1, 25); ui.length = 0;
  game.state = state; enterMap(state.map, state.x, state.y, state.dir); game.scene = 'map';
  await fade(0, 25);
}
