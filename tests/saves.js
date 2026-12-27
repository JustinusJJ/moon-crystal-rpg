// Checks that saves from older releases still load. old-saves.json holds real version 1 saves.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const KEY = 'moon-crystal-save';
export const oldSaves = JSON.parse(readFileSync(new URL('./old-saves.json', import.meta.url), 'utf8'));

export function checkSaves({ game, save, loadSave, latestSlot, storage }) {
  const load = data => { storage.setItem(KEY, typeof data === 'string' ? data : JSON.stringify(data)); return loadSave(); };
  for (const [step, old] of Object.entries(oldSaves)) {
    const { quest, ...rest } = old, { quests, version, journal, ...loaded } = load(old);
    assert.ok(journal.people.includes('elder') === (step !== 'start') && journal.places.includes(old.map), 'the Journal knows what already happened');
    assert.deepEqual(quests, { crystal:step });
    assert.deepEqual(loaded, rest, 'an upgrade must not lose or change other progress');
    // Saving and loading again keeps everything
    game.state = loadSave(); assert.equal(save(), true); assert.deepEqual(loadSave(), game.state);
  }
  assert.equal(load('not json'), null);
  assert.equal(load({ ...oldSaves.start, version:999 }), null, 'saves from a newer release must not load');
  // A version 2 save from the end of the old story, which stopped at a cliffhanger: the player can now see the real ending
  const { quest, ...two } = oldSaves.return, after = load({ ...two, version:2, quests:{ crystal:'done', tide:'start' } });
  assert.ok(!after.journal.people.includes('messenger') && after.journal.people.includes('elder') && after.journal.monsters.golem.beaten === 1);

  assert.deepEqual(after.quests, { crystal:'return' });

  // Slots do not touch each other, and Continue uses the newest
  const now = Date.now; let time = 1000; Date.now = () => time++;
  storage.removeItem(KEY); assert.equal(loadSave(), null); assert.equal(latestSlot(), -1);
  game.state = { ...after, gold:1 }; save(2); game.state = { ...after, gold:2 }; save(3); game.state = { ...after, gold:3 }; save(0);
  assert.deepEqual([0, 1, 2, 3].map(slot => loadSave(slot)?.gold), [3, undefined, 1, 2]); assert.equal(latestSlot(), 0);
  save(2); assert.equal(latestSlot(), 2);
  Date.now = now; for (const slot of ['', '-2', '-3']) storage.removeItem(KEY + slot);
  game.state = null;
}
