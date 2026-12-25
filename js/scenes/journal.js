import { SECTIONS, hasNews, markRead } from '../journal.js';
import { FIRST_PAGE } from '../data/journal.js';
import { ENEMIES } from '../data/enemies.js';
import { ctx } from '../ui/draw.js';
import { openBook, ink, inkNotes, PAGE, FADED, RED } from '../ui/book.js';
import { getImage } from '../art/images.js';
import { MON } from '../art/monsters.js';
import { personSheet } from '../art/sprites.js';
import { saveToSlot, chooseSave } from './slots.js';

const HINTS = { Quests:'What has to be done, and what is done.', People:'Who I am standing in front of.', Places:'Where I have been.', Monsters:'What is out there.', Save:'Write everything down.', Load:'Turn back to an earlier page.' };

// Returns a save if the player chose to load one
export async function openJournal() {
  let index = 0;
  while (true) {
    const items = [...Object.keys(SECTIONS), 'Save', 'Load'].map(label => ({ label, isNew:!!SECTIONS[label] && hasNews(label) }));
    const picked = await openBook({ tag:'journal', title:'Journal', tabs:[{ items }], canPick:true, index, draw:item => {
      const y = inkNotes(FIRST_PAGE, PAGE.top + 48);
      ctx.fillStyle = FADED; ctx.fillRect(PAGE.right, y, PAGE.width, 1); ink(HINTS[item.label], PAGE.right, y + 32, { size:18, style:'italic', color:RED });
    } });
    if (!picked) return null;
    index = items.indexOf(picked);
    if (picked.label === 'Save') await saveToSlot();
    else if (picked.label === 'Load') { const state = await chooseSave(true); if (state) return state; }
    else await openSection(picked.label);
  }
}

function openSection(section) {
  const pages = SECTIONS[section]();
  const tabs = section === 'Quests' ? [{ label:'Active', items:pages.filter(p => !p.done) }, { label:'Completed', items:pages.filter(p => p.done) }] : [{ items:pages }];
  return openBook({ tag:'entries', title:section, tabs, onShow:markRead, draw:DRAW[section] });
}

const heading = (text, y) => ink(text, PAGE.right, y, { size:25, style:'bold' });
const DRAW = {
  Quests(q) {
    heading(q.name, PAGE.top + 6); ink(q.done ? 'Completed' : q.main ? 'Main story' : 'Side quest', PAGE.right, PAGE.top + 34, { size:16, style:'italic', color:RED });
    inkNotes(q.notes, PAGE.top + 76);
  },
  People(p) {
    const portrait = getImage('portraits/' + p.id);
    if (portrait) { ctx.fillStyle = '#c9b388'; ctx.fillRect(PAGE.right, 52, 112, 112); ctx.drawImage(portrait, PAGE.right + 8, 60, 96, 96); }
    else { const { sheet, w, h } = personSheet(p.sprite || p.id), k = h === 64 ? 1.5 : 2; ctx.fillStyle = '#c9b388'; ctx.fillRect(PAGE.right, 52, 112, 112); ctx.drawImage(sheet, 0, 0, w, h, PAGE.right + 56 - w * k / 2, 158 - h * k, w * k, h * k); }
    ink(p.name, PAGE.right + 130, 116, { size:25, style:'bold' });
    inkNotes(p.notes, 200);
  },
  Places(p) { heading(p.name, PAGE.top + 6); inkNotes(p.notes, PAGE.top + 56); },
  Monsters(m) {
    const image = getImage('monsters/' + m.id) || MON[m.id], size = ENEMIES[m.id].boss ? 160 : 144, foe = ENEMIES[m.id];
    ctx.drawImage(image, PAGE.right + PAGE.width / 2 - size / 2, 46, size, size);
    heading(m.name, 236); ink(`Defeated: ${m.record.beaten}`, PAGE.right + PAGE.width, 236, { size:16, align:'right', color:FADED });
    const effect = element => !m.record.tried.includes(element) ? '?' : foe.weak?.includes(element) ? 'hurts more' : foe.resist?.includes(element) ? 'hurts less' : 'nothing special';
    ink(`Fire: ${effect('fire')}`, PAGE.right, 266, { size:17, color:RED }); ink(`Ice: ${effect('ice')}`, PAGE.right + 168, 266, { size:17, color:RED });
    inkNotes(m.notes, 306);
  },
};
