import { game } from './state.js';
import { questLog } from './quests.js';
import { ENEMIES } from './data/enemies.js';
import { PEOPLE, PLACES, MONSTERS } from './data/journal.js';

// Keeps track of what Arin has seen. Saved as game.state.journal:
// people and places: lists of ids; monsters: { id:{ beaten, tried:[elements] } }; read: what each page said when the player last saw it
export const newJournal = () => ({ people:[], places:[], monsters:{}, read:{} });
const journal = () => game.state.journal ||= newJournal();

// The id of a speaker: 'Elder Oswin' is 'elder'. Saves and portraits use ids, so names can change
export const personId = name => Object.keys(PEOPLE).find(id => PEOPLE[id].name === name) ?? name.toLowerCase().replaceAll(' ', '-');
export function meet(name) {
  const id = personId(name);
  if (game.state && PEOPLE[id] && !journal().people.includes(id)) journal().people.push(id);
}
export function visit(id) { if (PLACES[id] && !journal().places.includes(id)) journal().places.push(id); }
const recordOf = id => journal().monsters[id] ||= { beaten:0, tried:[] };
export const sawMonster = id => { if (MONSTERS[id]) recordOf(id); };
export const beatMonster = id => { if (MONSTERS[id]) recordOf(id).beaten++; };
export const triedElement = (id, element) => { if (MONSTERS[id] && element && !recordOf(id).tried.includes(element)) recordOf(id).tried.push(element); };

const page = (section, id, entry) => {
  const notes = entry.notes(), key = `${section}/${id}`, says = notes.map(n => n.text || n).join('|');
  return { ...entry, id, key, says, label:entry.name, notes, isNew:journal().read[key] !== hash(says) };
};
export const markRead = entry => { journal().read[entry.key] = hash(entry.says); };
// A short number that changes when the text does, so saves stay small
function hash(text) { let n = 7; for (const c of text) n = (n * 31 + c.charCodeAt(0)) | 0; return n; }

// The pages of a section, in the order of js/data/journal.js
export const SECTIONS = {
  Quests:() => questLog().map(q => page('quests', q.id, { ...q, notes:() => [q.text] })),
  People:() => Object.entries(PEOPLE).filter(([id, p]) => p.always || journal().people.includes(id)).map(([id, p]) => page('people', id, p)),
  Places:() => Object.entries(PLACES).filter(([id]) => journal().places.includes(id)).map(([id, p]) => page('places', id, p)),
  Monsters:() => Object.entries(MONSTERS).filter(([id]) => journal().monsters[id]).map(([id, m]) => page('monsters', id, { ...m, name:ENEMIES[id].name, record:journal().monsters[id] })),
};
export const hasNews = section => (section ? [section] : Object.keys(SECTIONS)).some(s => SECTIONS[s]().some(p => p.isNew));
