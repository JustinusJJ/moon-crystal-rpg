// Checks the maps and old saves, then plays the game to the end several times. Usage: node tests/run.js [games]
import { browserStubs, seededRandom } from './stubs.js';
import { playGame } from './bot.js';
import { checkSaves, oldSaves } from './saves.js';

const games = Number(process.argv[2]) || 10;
Object.assign(globalThis, browserStubs());
Math.random = seededRandom(1);
process.on('unhandledRejection', error => { console.error('FAILED:', error); process.exit(1); });

const { game } = await import('../js/state.js');
const { tick, draw } = await import('../js/main.js');
const { ui } = await import('../js/ui/windows.js');
const { player, canWalk, run } = await import('../js/scenes/map.js');
const { held, pressed } = await import('../js/input.js');
const { MAPS, WALKABLE } = await import('../js/maps/index.js');
const { DIRS } = await import('../js/utils.js');
const { ITEMS } = await import('../js/data/items.js');
const { stat } = await import('../js/party.js');
const { questAt } = await import('../js/quests.js');
const { save, loadSave } = await import('../js/saves.js');
const { title } = await import('../js/scenes/title.js');
const { TILE } = await import('../js/art/tiles.js');
const { TROOPS } = await import('../js/data/enemies.js');

const problems = [];
for (const [id, map] of Object.entries(MAPS)) {
  if (new Set(map.tiles.map(row => row.length)).size > 1) problems.push(`${id}: rows have different lengths`);
  for (const tile of new Set(map.tiles.join('') + map.out)) if (!TILE[tile]) problems.push(`${id}: unknown tile "${tile}"`);
  if (map.troop && !TROOPS[map.troop]) problems.push(`${id}: unknown troop "${map.troop}"`);
  for (const [x, y, to, tx, ty] of map.exits) {
    if (!WALKABLE.includes(map.tiles[y]?.[x] || '?')) problems.push(`${id}: exit at ${x},${y} cannot be reached`);
    if (!MAPS[to]) problems.push(`${id}: exit leads to unknown map "${to}"`);
    else if (!WALKABLE.includes(MAPS[to].tiles[ty]?.[tx] || '?')) problems.push(`${id}: exit to ${to} lands on a blocked tile`);
  }
}
if (problems.length) { console.error('FAILED: map problems\n  ' + problems.join('\n  ')); process.exit(1); }
console.log(`Maps OK (${Object.keys(MAPS).length})`);

checkSaves({ game, save, loadSave, storage:localStorage });
console.log('Saves OK');

const api = { game, ui, player, held, pressed, MAPS, DIRS, ITEMS, canWalk, stat, tick, draw, storage:localStorage, questAt, title:() => run(title) };
for (const [step, startFrom] of Object.entries(oldSaves)) {
  await playGame(api, { startFrom });
  console.log(`Old save at "${step}" played to the end`);
}
// A copy of Mira stands in as a third hero, to test the screens with a full party
const mira = oldSaves.find.party[1];
await playGame(api, { startFrom:{ ...oldSaves.find, party:[...oldSaves.find.party, { ...mira }] } });
console.log('Three-hero party played to the end');
for (let n = 1; n <= games; n++) {
  Math.random = seededRandom(n);
  const buysGear = n % 2 === 1, r = await playGame(api, { buysGear });
  console.log(`Game ${n} finished (${buysGear ? 'buys gear' : 'no shopping'}): ${r.fights} fights, boss at level ${r.bossLevel}, ${r.gameOvers} game overs`);
}
console.log('All tests passed');
