// Checks the maps, data, music, old saves and battle rules, then plays the game several times. Usage: node tests/run.js [games] [first game]
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { browserStubs, seededRandom } from './stubs.js';
import { playGame } from './bot.js';
import { checkSaves, oldSaves } from './saves.js';
import { checkJournal } from './journal.js';
import { checkBattles } from './battles.js';
import { FakeAudio, checkMusic } from './music.js';

const games = Number(process.argv[2]) || 10, first = Number(process.argv[3]) || 1;
Object.assign(globalThis, browserStubs(), { AudioContext:FakeAudio });
Math.random = seededRandom(1);
process.on('unhandledRejection', error => { console.error('FAILED:', error); process.exit(1); });

const { game } = await import('../js/state.js');
const { tick, draw } = await import('../js/main.js');
const { ui, msg } = await import('../js/ui/windows.js');
const { player, canWalk, run, enterMap } = await import('../js/scenes/map.js');
const { held, pressed } = await import('../js/input.js');
const { MAPS, WALKABLE, SOLID } = await import('../js/maps/index.js');
const { DIRS } = await import('../js/utils.js');
const { ITEMS } = await import('../js/data/items.js');
const { stat } = await import('../js/party.js');
const { questAt } = await import('../js/quests.js');
const { save, loadSave, latestSlot } = await import('../js/saves.js');
const { title } = await import('../js/scenes/title.js');
const { openMenu } = await import('../js/scenes/menu.js');
const { settings, changeSetting } = await import('../js/settings.js');
const { SECTIONS, hasNews } = await import('../js/journal.js');
const { PEOPLE } = await import('../js/data/journal.js');
const { TROOPS, ENEMIES } = await import('../js/data/enemies.js');
const { SKILLS } = await import('../js/data/skills.js');
const { HEROES } = await import('../js/data/heroes.js');
const { STATUSES } = await import('../js/data/statuses.js');
const { MON } = await import('../js/art/monsters.js');
const { BATTLERS } = await import('../js/art/battlers.js');
const { SCENERY } = await import('../js/art/scenery.js');
const { SPR, OBJECT } = await import('../js/art/sprites.js');
const { battle } = await import('../js/scenes/battle.js');
const { BACKDROPS } = await import('../js/art/backdrops.js');
const { IMAGES } = await import('../js/art/images.js');
const { SONGS } = await import('../js/data/songs.js');
const { updateMusic, parseNotes, noteFrequency } = await import('../js/music.js');
const { startAudio, toggleMute } = await import('../js/audio.js');

const problems = [];
for (const [id, map] of Object.entries(MAPS)) {
  if (new Set(map.tiles.map(row => row.length)).size > 1) problems.push(`${id}: rows have different lengths`);
  for (const tile of new Set(map.tiles.join('') + map.out)) if (!(WALKABLE + SOLID).includes(tile)) problems.push(`${id}: unknown tile "${tile}"`);
  if (map.troop && !TROOPS[map.troop]) problems.push(`${id}: unknown troop "${map.troop}"`);
  if (!SONGS[map.music]) problems.push(`${id}: unknown song "${map.music}"`);
  if (map.troop && !BACKDROPS[map.backdrop]) problems.push(`${id}: unknown backdrop "${map.backdrop}"`);
  // Every prop needs a solid tile under it, and every p tile needs something to show
  if (!map.scenery) problems.push(`${id}: no scenery list`);
  else {
    for (const [kind, x, y] of map.scenery) if (!SCENERY[kind] || WALKABLE.includes(map.tiles[y]?.[x] || '.')) problems.push(`${id}: bad scenery "${kind}" at ${x},${y}`);
    map.tiles.forEach((row, y) => [...row].forEach((tile, x) => { if (tile === 'p' && !map.scenery.some(([kind, left, bottom]) => bottom === y && x >= left && x < left + (SCENERY[kind]?.tiles || 1))) problems.push(`${id}: nothing shown at ${x},${y}`); }));
  }
  if (map.floor === 'room') {   // everyone can walk everywhere, so nobody is stuck behind furniture
    const free = new Set(map.tiles.flatMap((row, y) => [...row].flatMap((tile, x) => WALKABLE.includes(tile) ? [`${x},${y}`] : []))), queue = [map.exits[0].slice(0, 2)];
    while (queue.length) { const [x, y] = queue.pop(); if (free.delete(`${x},${y}`)) for (const [dx, dy] of Object.values(DIRS)) queue.push([x + dx, y + dy]); }
    if (free.size) problems.push(`${id}: cannot walk to ${[...free].join(' ')}`);
  }
  for (const [x, y, to, tx, ty] of map.exits) {
    if (!WALKABLE.includes(map.tiles[y]?.[x] || '?')) problems.push(`${id}: exit at ${x},${y} cannot be reached`);
    if (!MAPS[to]) problems.push(`${id}: exit leads to unknown map "${to}"`);
    else if (!WALKABLE.includes(MAPS[to].tiles[ty]?.[tx] || '?')) problems.push(`${id}: exit to ${to} lands on a blocked tile`);
  }
}
for (const [id, it] of [...Object.entries(ENEMIES), ...Object.entries(SKILLS)]) if (it.status && !STATUSES[it.status.id]) problems.push(`${id}: unknown status "${it.status.id}"`);
for (const path of IMAGES) {
  const file = new URL(`../assets/${path}.png`, import.meta.url), [folder, id] = path.split('/');
  if (!existsSync(file)) { problems.push(`assets/${path}.png is missing`); continue; }
  const png = readFileSync(file), size = `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
  const { w, h } = SCENERY[id] || (SPR[id] ? OBJECT : {});
  const fine = `${Math.ceil(w * 1.5)}x${Math.ceil(h * 1.5)}`;   // scenery at 36 pixels per tile; older images have 24
  const wanted = { portraits:size === '192x192' ? size : '96x96', backgrounds:'408x312', heroes:'288x288', characters:['96x144', '120x176'].includes(size) ? size : '192x256', scenery:size === fine ? fine : `${w}x${h}`, monsters:ENEMIES[id]?.boss ? '160x160' : '96x96' }[folder];
  if (size !== wanted) problems.push(`assets/${path}.png is ${size}, but should be ${wanted}`);
}
for (const id of Object.keys(ENEMIES)) if (!MON[id]) problems.push(`${id}: no art in js/art/monsters.js`);
for (const id of Object.keys(HEROES)) if (!BATTLERS[id]) problems.push(`${id}: no battle poses in js/art/battlers.js`);
const speakers = [...Object.values(PEOPLE), ...Object.values(ENEMIES)].map(it => it.name);
for (const folder of ['maps', 'scenes']) for (const file of readdirSync(new URL(`../js/${folder}/`, import.meta.url)))
  for (const [, name] of readFileSync(new URL(`../js/${folder}/${file}`, import.meta.url), 'utf8').matchAll(/\b(?:msg|talk)\('([^']+)'/g))
    if (!speakers.includes(name)) problems.push(`${file}: "${name}" speaks, but has no page in js/data/journal.js`);
for (const [area, troops] of Object.entries(TROOPS)) for (const troop of troops)
  if (troop.length > 4 || troop.some(id => !ENEMIES[id])) problems.push(`${area}: bad troop [${troop}]`);
if (problems.length) { console.error('FAILED: bad maps or data\n  ' + problems.join('\n  ')); process.exit(1); }
console.log(`Maps and data OK (${Object.keys(MAPS).length})`);

checkMusic({ game, SONGS, updateMusic, parseNotes, noteFrequency, startAudio, toggleMute });
console.log('Music OK');
checkSaves({ game, save, loadSave, latestSlot, storage:localStorage });
console.log('Saves OK');

await checkBattles({ game, ui, pressed, held, tick, draw, run, battle, ENEMIES, SKILLS, HEROES, MON, party:oldSaves.find.party, map:oldSaves.find });
console.log('Battle rules OK');

await checkJournal({ game, ui, pressed, tick, draw, run, title, openMenu, enterMap, settings, changeSetting, loadSave, latestSlot, SECTIONS, hasNews, msg, storage:localStorage, old:oldSaves.find, MAPS });
console.log('Journal, save slots and settings OK');

const api = { game, ui, player, held, pressed, MAPS, DIRS, ITEMS, canWalk, stat, tick, draw, storage:localStorage, questAt, title:() => run(title) };
for (const [step, startFrom] of Object.entries(oldSaves)) {
  await playGame(api, { startFrom });
  console.log(`Old save at "${step}" played to the end`);
}
// After the ending the player can keep exploring: the save loads, the forest is calm, and only the cave has monsters
const afterEnding = JSON.parse(localStorage.getItem('moon-crystal-save'));
assert.deepEqual(afterEnding.quests, { crystal:'done' }); assert.ok(afterEnding.flags.moon && afterEnding.flags.lamps === 4 && MAPS.forest.safe());
const roaming = await playGame(api, { startFrom:afterEnding, goal:() => ['cave', 19, 5], until:r => r.fights > 0 });
assert.ok(roaming.fights > 0 && game.state.map === 'cave');
console.log('Free play after the ending OK');
// A copy of Mira stands in as a third hero, to test the screens with a full party
const mira = oldSaves.find.party[1];
await playGame(api, { startFrom:{ ...oldSaves.find, party:[...oldSaves.find.party, { ...mira }] } });
console.log('Three-hero party played to the end');
for (let n = first; n < first + games; n++) {
  Math.random = seededRandom(n);
  const buysGear = n % 2 === 1, careless = n % 4 > 1, r = await playGame(api, { buysGear, careless });
  console.log(`Game ${n} finished (${careless ? 'careless' : 'careful'}, ${buysGear ? 'buys gear' : 'no shopping'}): ${r.fights} fights, boss at level ${r.bossLevel}, ${r.bossHealth}% HP left, ${r.knockouts} knockouts, ${r.gameOvers} game overs`);
}
console.log('All tests passed');
