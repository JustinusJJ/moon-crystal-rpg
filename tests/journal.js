// Uses the Journal, the save slots and the settings with key presses, like a player would.
import assert from 'node:assert/strict';

export async function checkJournal({ game, ui, pressed, tick, draw, run, title, openMenu, enterMap, settings, changeSetting, loadSave, latestSlot, SECTIONS, hasNews, msg, storage, old, MAPS }) {
  const settle = async (frames = 1) => { for (let n = 0; n < frames; n++) { tick(); for (let i = 0; i < 8; i++) await 0; } draw(); };
  const top = () => ui[ui.length - 1];
  const press = async key => { pressed.add(key); await settle(3); };
  const pick = async label => {
    for (let n = 0; n < 20 && top()?.items?.[top().index].label !== label; n++) await press('down');
    assert.equal(top()?.items?.[top().index].label, label); await press('ok');
  };
  const reach = async test => { for (let n = 0; n < 600 && !test(); n++) await settle(); assert.ok(test()); };
  const start = quests => { game.state = { ...structuredClone(old), quests }; delete game.state.quest; delete game.state.journal; game.scene = 'map'; ui.length = 0; enterMap('village', 5, 12, 'down'); };

  // Two quest tabs, and pages stop being new once they have been read
  start({ crystal:'done', tide:'start' }); assert.ok(hasNews('Quests'));
  run(openMenu); await settle(3); await pick('Journal'); await pick('Quests');
  assert.deepEqual(top().items.map(q => q.name), ['The Broken Tide']);
  await press('right'); assert.deepEqual(top().items.map(q => q.name), ['The Stolen Light']);
  await press('cancel'); assert.ok(!hasNews('Quests'));
  game.state.quests.tide = 'done'; assert.ok(hasNews('Quests'), 'a changed page is new again'); game.state.quests.tide = 'start';

  // Save in slot 2, play on, and load it again
  game.state.gold = 77; await pick('Save'); await pick('Slot 2'); await reach(() => top()?.kind === 'msg'); await reach(() => { pressed.add('ok'); return top()?.tag === 'journal'; });
  assert.equal(loadSave(2).gold, 77);
  game.state.gold = 5; await pick('Load'); await pick('Slot 1');
  assert.equal(top().tag, 'slots', 'an empty slot cannot be loaded'); await pick('Slot 2'); await pick('Load');
  await reach(() => !game.busy); assert.equal(game.state.gold, 77); assert.equal(ui.length, 0);

  // Volume and autosave
  run(openMenu); await settle(3); await pick('Settings'); const { music } = settings;
  await press('left'); assert.equal(settings.music, music - 1); await press('right'); assert.equal(settings.music, music);
  await pick('Autosave'); assert.equal(settings.autosave, false); assert.equal(JSON.parse(storage.getItem('moon-crystal-settings')).autosave, false);
  await press('cancel'); await press('cancel'); await reach(() => !game.busy);
  const exit = MAPS.village.exits.find(e => e[2] === 'home'); storage.removeItem('moon-crystal-save');
  Object.assign(game.state, { x:exit[0], y:exit[1] + 1, dir:'up' }); enterMap('village', exit[0], exit[1] + 1, 'up');
  await press('up'); await reach(() => game.state.map === 'home' && !game.busy); assert.equal(loadSave(0), null, 'autosave is off');
  changeSetting('autosave', true); assert.equal(latestSlot(), 2);

  // The title screen can continue, load and open the settings
  run(title); await settle(3); assert.equal(top().items[top().index].label, 'Continue'); await pick('Settings'); await press('cancel');
  await pick('Continue'); await reach(() => !game.busy); assert.equal(game.state.gold, 77);

  // Every page can be drawn at every step of the story
  for (const crystal of ['start', 'find', 'return', 'done']) {
    start(crystal === 'done' ? { crystal, tide:'start' } : { crystal });
    game.state.journal = { people:['mira', 'elder', 'guard', 'lily', 'rosa', 'fisherman', 'merchant', 'messenger'], places:Object.keys(MAPS), monsters:Object.fromEntries(['slime', 'bat', 'mushroom', 'skeleton', 'ghost', 'golem'].map(id => [id, { beaten:9, tried:['fire', 'ice'] }])), read:{} };
    assert.equal(SECTIONS.Places().length, Object.keys(MAPS).length, 'every map has a page');
    for (const section of Object.keys(SECTIONS)) for (const page of SECTIONS[section]()) assert.ok(page.notes.length && page.notes.every(n => (n.text || n).length > 0), `${section}: ${page.id} is empty`);
    run(openMenu); await settle(3); await pick('Journal');
    for (const section of ['People', 'Places', 'Monsters']) { await pick(section); for (let i = top().items.length; i > 0; i--) await press('down'); await press('cancel'); assert.ok(!hasNews(section)); }
    await press('cancel'); await press('cancel'); await reach(() => !game.busy);
  }
  // Saves store the ids of people, not the names shown in messages
  start({ crystal:'start' }); game.state.journal.people = []; run(() => msg('Elder Oswin', 'Hello')); await settle(3);
  assert.deepEqual(game.state.journal.people, ['elder']); await reach(() => { pressed.add('ok'); return !game.busy; });
  for (const key of ['moon-crystal-save', 'moon-crystal-save-2', 'moon-crystal-settings']) storage.removeItem(key);
  ui.length = 0; game.state = null;
}
