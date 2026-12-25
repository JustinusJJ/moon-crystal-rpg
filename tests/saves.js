// Checks that saves from older releases still load. old-saves.json holds real version 1 saves.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const KEY = 'moon-crystal-save';
export const oldSaves = JSON.parse(readFileSync(new URL('./old-saves.json', import.meta.url), 'utf8'));

export function checkSaves({ game, save, loadSave, storage }) {
  const load = data => { storage.setItem(KEY, typeof data === 'string' ? data : JSON.stringify(data)); return loadSave(); };
  for (const [step, old] of Object.entries(oldSaves)) {
    const { quest, ...rest } = old, { quests, version, ...loaded } = load(old);
    assert.deepEqual(quests, { crystal:step });
    assert.deepEqual(loaded, rest, 'an upgrade must not lose or change other progress');
    // Saving and loading again keeps everything
    game.state = loadSave(); assert.equal(save(), true); assert.deepEqual(loadSave(), game.state);
  }
  assert.equal(load('not json'), null);
  assert.equal(load({ ...oldSaves.start, version:999 }), null, 'saves from a newer release must not load');
  storage.removeItem(KEY); assert.equal(loadSave(), null);
  game.state = null;
}
