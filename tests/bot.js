// A bot that plays the whole game by pressing keys, like a player would.
// GOALS, below, must follow any change to the route.
const MAX_FRAMES = 400000;
const GEAR = ['sword2', 'staff2', 'vest2', 'robe2'];
const CHESTS = [['f2', 'forest', 11, 3], ['f1', 'forest', 8, 1], ['f3', 'forest', 24, 2], ['c1', 'cave', 3, 5], ['c2', 'cave', 19, 5]];

// A careless player never guards, and heals late.
export async function playGame(api, { chapter = 'crystal', buysGear, careless, startFrom, onFrame, tour = ['Journal', 'Settings'], goal, until }) {
  const { game, ui, player, held, pressed, MAPS, DIRS, ITEMS, canWalk, stat, tick, draw, storage, questAt, title } = api;
  const press = key => pressed.add(key);
  const health = h => h.hp / stat(h, 'hp');
  const owns = id => game.state.party.some(h => h.weapon === id || h.armor === id);
  const result = { fights:0, gameOvers:0, bossLevel:0, bossHealth:0, knockouts:0, frames:0 };
  const unseen = [...tour];   // menu pages to open once
  const chapters = tour.includes('Journal') ? ['Quests', 'People', 'Places', 'Monsters', 'Save'] : [];   // and parts of the Journal
  let plan = {}, pickedCaster = false, noItemFor = null;   // noItemFor: the other hero already took the last one

  // Move the cursor to the first matching entry and confirm it, or back out
  function select(menu, match) {
    const i = menu.items.findIndex(match);
    if (i < 0 || menu.items[i].off) press('cancel');
    else press(menu.index === i ? 'ok' : 'down');
  }

  function nextMap(from, to) {
    const queue = [[from]], seen = new Set([from]);
    while (queue.length) {
      const path = queue.shift(), last = path[path.length - 1];
      if (last === to) return path[1];
      for (const [, , id] of MAPS[last].exits) if (!seen.has(id)) { seen.add(id); queue.push([...path, id]); }
    }
    throw new Error(`No route from ${from} to ${to}`);
  }

  // First step of the shortest walk. With "beside", the target itself may be solid.
  function firstStep(tx, ty, beside) {
    const { x:sx, y:sy, map } = game.state, queue = [[sx, sy, null]], seen = new Set([`${sx},${sy}`]);
    while (queue.length) {
      const [x, y, first] = queue.shift();
      for (const [dir, [dx, dy]] of Object.entries(DIRS)) {
        const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
        if (nx === tx && ny === ty && (beside || canWalk(nx, ny))) return { dir:first || dir, arrived:first === null };
        if (seen.has(key) || !canWalk(nx, ny) || MAPS[map].exits.some(e => e[0] === nx && e[1] === ny)) continue;
        seen.add(key); queue.push([nx, ny, first || dir]);
      }
    }
    return null;
  }

  // Where to go next in each chapter: [map, x, y]. A chapter is named after its main quest.
  const GOALS = { crystal() {
    const { party, bag, gold, flags, map } = game.state;
    if (questAt('crystal', 'release')) return ['village', 16, 9];
    if (!questAt('crystal', 'find')) return ['elder', 4, 2];
    const weak = party.some(h => health(h) < .5) || party[1].mp < 15;
    if (weak && map === 'cave') return ['cave', 12, 13];
    if (weak && !(bag.potion > 1)) return ['home', 10, 1];
    const wanted = GEAR.filter(id => !owns(id) && !(id === 'sword2' && party[0].weapon === 'sword3'));
    if (buysGear && map !== 'cave' && wanted.some(id => gold >= ITEMS[id].cost)) return ['shop', 4, 2];
    const chest = CHESTS.find(([id]) => !flags[id]);
    if (chest) return chest.slice(1);
    if (flags.boss) return ['cave', 11, 2];
    return party.some(h => health(h) < .95 || h.mp < stat(h, 'mp') * .8) ? ['cave', 12, 13] : ['cave', 11, 5];
  } };
  const nextGoal = goal || GOALS[chapter], finished = until || (() => questAt(chapter, 'done'));

  function planTurn() {
    const { party, bag } = game.state, { active:hero, foes } = game.battle, mira = hero.id === 'mira';
    const hurt = party.find(h => h.hp > 0 && health(h) < (careless ? .25 : .45)), fallen = party.find(h => h.hp <= 0);
    if (fallen && bag.herb && noItemFor !== hero) return { command:'Item', use:'Revive Herb', ally:fallen };
    // Arin covers Mira from big hits and when Mira is weak
    const ward = party.find(h => h !== hero && h.hp > 0 && h.id === 'mira'), covered = !careless && party.some(h => h.id === 'arin' && h.hp > 0 && h.lv >= 2 && h.mp >= 3);
    const charge = !careless && foes.some(f => f.charge);
    if (!mira && covered && ward && (charge || health(ward) < .45)) return { command:'Skill', use:'Cover', ally:ward };
    if (charge && !(mira && covered)) return { command:'Guard' };
    const hot = mira && game.battle.heat.get(hero) >= 3;   // time to turn the Heat into a strong Heal
    if (hot && !careless && hero.mp >= 4 && party.some(h => h.hp > 0 && health(h) < .75)) return { command:'Skill', use:'Heal', ally:party.filter(h => h.hp > 0).sort((a, b) => health(a) - health(b))[0] };
    if (hurt && mira && hero.mp >= 4) return { command:'Skill', use:'Heal', ally:hurt };
    if (hurt && bag.potion && noItemFor !== hero) return { command:'Item', use:'Potion', ally:hurt };
    if (hero.mp < (mira ? 9 : 5)) return { command:'Attack' };
    const group = foes.filter(f => f.hp > 0).length > 1 && hero.lv >= 4 && hero.mp > 14;
    return { command:'Skill', use:group ? (mira ? 'Blizzard' : 'Cleave') : (mira ? 'Fire' : 'Power Slash') };
  }

  function useMenu(menu) {
    const { party, bag } = game.state || {};
    const healable = () => party.find(h => health(h) < .7), canHeal = () => healable() && party[1]?.mp >= 4;
    switch (menu.tag) {
      case 'title': return select(menu, it => it.label === ((startFrom || result.gameOvers) && !menu.items[1].off ? 'Continue' : 'New Game'));
      case 'quest': case 'release': case 'rest': case 'equipnow': case 'foe': return select(menu, (it, i) => i === (menu.tag === 'foe' ? menu.index : 0));
      case 'shop': { const names = GEAR.filter(id => !owns(id)).map(id => ITEMS[id].name);
        return select(menu, it => !it.off && (names.includes(it.label) || (it.label === 'Potion' && (bag.potion || 0) < 5))); }
      case 'cmd': if (noItemFor !== game.battle.active) noItemFor = null;
        plan = planTurn(); if (plan.command === 'Item' && menu.items[3].off) plan = { command:'Attack' };
        return select(menu, it => it.label === plan.command);
      case 'skill': case 'item': if (menu.tag === 'item' && !menu.items.some(it => it.label === plan.use)) noItemFor = game.battle.active;
        return select(menu, it => it.label === plan.use);
      case 'menu': if (unseen.length) {
          const page = unseen[0];
          if (menu.items[menu.index].label === page) unseen.shift();
          return select(menu, it => it.label === page);
        }
        return canHeal() ? select(menu, it => it.label === 'Skills') : press('cancel');
      case 'journal': if (chapters.length) { const next = chapters[0]; if (menu.items[menu.index].label === next) chapters.shift(); return select(menu, it => it.label === next); } return press('cancel');
      case 'slots': return menu.items[0].state ? press('cancel') : press('ok');   // saves once
      case 'confirm': return press('ok');
      case 'skills': return canHeal() ? select(menu, it => it.label === 'Heal') : press('cancel');
      case 'ally': {
        if (!game.battle && !pickedCaster) { if (menu.index === 1) { pickedCaster = true; press('ok'); } else press('down'); return; }
        const ally = game.battle ? plan.ally : healable();
        return press(menu.index === Math.max(0, party.indexOf(ally)) ? 'ok' : 'down');
      }
      default: return press('cancel');
    }
  }

  function walk() {
    pickedCaster = false;
    const { state } = game;
    if (questAt('crystal', 'find') && state.party.some(h => health(h) < .6) && state.party[1].mp >= 8) return press('cancel');
    held.add('dash');
    const [map, x, y] = nextGoal(result);
    if (map !== state.map) {
      const next = nextMap(state.map, map), exit = MAPS[state.map].exits.find(e => e[2] === next), step = firstStep(exit[0], exit[1], false);
      if (step) held.add(step.dir);
      return;
    }
    const step = firstStep(x, y, true);
    if (!step) return;                               // someone is in the way; try again next frame
    if (step.arrived && state.dir === step.dir) press('ok'); else held.add(step.dir);
  }

  const settle = async () => { for (let i = 0; i < 8; i++) await 0; };
  for (const slot of ['', '-1', '-2', '-3']) storage.removeItem('moon-crystal-save' + slot);
  if (startFrom) storage.setItem('moon-crystal-save', JSON.stringify(startFrom));   // continue instead of starting a new game
  title();
  let lastScene = '', down = 0;
  // The run ends once the player can walk around again after the last goal
  while (!(game.state && game.scene === 'map' && !game.busy && !ui.length && finished(result))) {
    if (++result.frames > MAX_FRAMES) throw new Error(`Stuck: ${JSON.stringify({ scene:game.scene, busy:game.busy, window:ui[ui.length - 1], state:game.state })}`);
    held.clear();
    const top = ui[ui.length - 1];
    if (top) { if (top.kind === 'choose') useMenu(top); else press('ok'); }
    else if (game.scene === 'map' && !game.busy && !player.moving) walk();
    tick(); await settle();
    if (result.frames % 25 === 0) draw();
    if (result.frames % 500 === 0) await new Promise(setImmediate);   // lets Node report errors from game scripts
    onFrame?.();
    const { state, scene } = game;
    if (state && (state.gold < 0 || state.party.some(h => h.hp < 0 || h.mp < 0 || h.hp > stat(h, 'hp') || h.mp > stat(h, 'mp')))) throw new Error(`Bad state: ${JSON.stringify(state)}`);
    if (game.battle) {
      const fallen = state.party.filter(h => h.hp <= 0).length; result.knockouts += Math.max(0, fallen - down); down = fallen;
      if (game.battle.foes[0].boss) result.bossHealth = Math.round(100 * state.party.reduce((sum, h) => sum + health(h), 0) / state.party.length);   // how close the boss fight was
    } else down = 0;
    if (scene !== lastScene) {
      if (scene === 'battle') { result.fights++; if (game.battle.foes[0].boss) result.bossLevel = state.party[0].lv; }
      if (scene === 'over') result.gameOvers++;
      lastScene = scene;
    }
  }
  held.clear(); pressed.clear();
  return result;
}
