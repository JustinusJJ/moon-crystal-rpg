// Fights short test battles with fixed "random" numbers, so damage can be checked exactly.
import assert from 'node:assert/strict';

export async function checkBattles(api) {
  const { game, ui, pressed, held, tick, draw, run, battle, ENEMIES, SKILLS, HEROES, MON, map } = api;
  const random = Math.random, arinSkills = HEROES.arin.skills;
  const [arin, mira] = [{ id:'arin', weapon:'sword1', armor:'vest1', hp:110, mp:20 }, { id:'mira', weapon:'staff1', armor:'robe1', hp:80, mp:40 }].map(h => ({ lv:1, exp:0, ...h }));

  // Fights to the end, always using the same command, or one for each hero: { arin:'Cover', mira:'Fire' }. Returns every message and damage number shown.
  async function fight(foes, party, commands, luck = .5) {
    Math.random = () => luck;
    game.state = { ...structuredClone(map), quests:{ crystal:'find' }, party:structuredClone(party) }; game.scene = 'map'; ui.length = 0; held.clear();
    const logs = [], numbers = []; let result, start = null;
    run(async () => { result = await battle(foes); });
    for (let frame = 0; result === undefined; frame++) {
      assert.ok(frame < 20000, `battle never ended: ${foes}`);
      const top = ui[ui.length - 1];
      if (top?.kind === 'choose') {
        const command = commands[game.battle.active?.id] || commands;
        const wanted = { cmd:command === 'Attack' ? 'Attack' : 'Skill', skill:command }[top.tag];
        pressed.add(!wanted || top.items[top.index].label === wanted ? 'ok' : 'down');
      } else if (top) pressed.add('ok');
      tick(); for (let i = 0; i < 8; i++) await 0;
      if (frame % 10 === 0) { draw(); await new Promise(setImmediate); }
      const b = game.battle; if (!b) continue;
      start ||= b.foes.map(f => ({ ...f }));
      if (b.log && b.log !== logs[logs.length - 1]) logs.push(b.log);
      for (const p of b.pops) if (p.t === 0 || !p.seen) { if (!p.seen) numbers.push(p.text); p.seen = true; }
    }
    return { result, logs, numbers, start, party:game.state.party };
  }

  const dummy = { name:'Dummy', hp:200, atk:1, def:8, agi:5, exp:0, gold:0 };
  Object.assign(ENEMIES, { testResist:{ ...dummy, hp:62, def:10, resist:['fire'] }, testDummy:dummy, testVenomous:{ ...dummy, hp:45, status:{ id:'poison', chance:1 } } });
  for (const id of ['testResist', 'testDummy', 'testVenomous']) MON[id] = MON.slime;
  Object.assign(SKILLS, { testPoison:{ name:'Test Poison', mp:0, mult:.1, status:{ id:'poison', chance:1 } }, testSlow:{ name:'Test Slow', mp:0, mult:.5, status:{ id:'slow', chance:1 } } });
  HEROES.arin.skills = [...arinSkills, ['testPoison', 1], ['testSlow', 1]];
  try {
    // Fire does 56 damage to an enemy with this defense, before the element
    let f = await fight(['mushroom'], [mira], 'Fire');
    assert.ok(f.numbers.includes(84) && f.logs.includes('Grumpshroom is weak to fire!'), 'weakness');
    f = await fight(['testResist'], [mira], 'Fire');
    assert.ok(f.numbers.includes(28) && f.logs.includes('Dummy resists fire.'), 'resistance');

    f = await fight(['slime', 'mushroom', 'slime', 'bat'], api.party, 'Attack');
    assert.equal(f.result, 'win');
    assert.deepEqual(f.start.map(e => e.name), ['Slime A', 'Grumpshroom', 'Slime B', 'Bat']);
    assert.ok(f.logs.includes('Slime A, Grumpshroom, Slime B and Bat appeared!'));
    for (const e of f.start) {
      assert.ok(e.x - e.size / 2 >= 0 && e.x + e.size / 2 <= 500, 'enemies stand on the left side');
      for (const other of f.start) assert.ok(e === other || Math.hypot(e.x - other.x, e.y - other.y) > 90, 'enemies do not cover each other');
    }

    // 8% of 200 HP each round, until the poison wins the fight
    f = await fight(['testDummy'], [arin], 'Test Poison');
    assert.ok(f.result === 'win' && f.logs.includes('Dummy was poisoned!') && f.numbers.filter(n => n === 16).length >= 3, 'poison on an enemy');

    // Poison cannot knock out a hero, and is gone after the battle
    f = await fight(['testVenomous'], [{ ...arin, hp:10 }], 'Attack');
    assert.ok(f.result === 'win' && f.logs.includes('Arin is hurt by poison.'), 'poison on a hero');
    assert.equal(f.party[0].hp, 1);
    assert.ok(!/poison|status/.test(JSON.stringify(f.party)), 'statuses are not saved');

    // Arin takes the hits aimed at Mira. Heat makes each Fire 15% stronger, and the fourth one burns Mira for 10% of 80 HP.
    f = await fight(['testDummy'], [{ ...arin, lv:2 }, mira], { arin:'Cover', mira:'Fire' });
    assert.ok(f.result === 'win' && f.logs.includes('Arin steps in front of Mira!') && f.logs.includes('Mira got burned by too much Heat!'), 'cover and heat');
    assert.deepEqual(f.numbers.filter(n => n > 50), [57, 66, 74, 83]);
    assert.ok(f.party[1].hp === 72 && f.party[0].hp < 110, 'only the burn hurts Mira');
    assert.ok(!/heat|cover/i.test(JSON.stringify(f.party)), 'heat and cover are not saved');

    f = await fight(['testDummy'], [arin], 'Test Slow', .2);
    assert.ok(f.logs.includes('Dummy was slowed!') && f.logs.includes('Dummy is too slow to act!'), 'slow');
  } finally {
    Math.random = random; HEROES.arin.skills = arinSkills;
    for (const id of ['testResist', 'testDummy', 'testVenomous']) { delete ENEMIES[id]; delete MON[id]; }
    delete SKILLS.testPoison; delete SKILLS.testSlow;
  }
  // Back to a fresh title screen for the playthroughs
  ui.length = 0; game.state = null; game.battle = null;
}
