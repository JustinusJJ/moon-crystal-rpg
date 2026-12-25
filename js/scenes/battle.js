import { rnd } from '../utils.js';
import { game, gain } from '../state.js';
import { stat, heroName, skillsOf, expNeed, healHero, healPower, canUse, useItem } from '../party.js';
import { sfx } from '../audio.js';
import { tween, wait, fade } from '../timing.js';
import { ITEMS } from '../data/items.js';
import { HEROES } from '../data/heroes.js';
import { SKILLS } from '../data/skills.js';
import { ENEMIES } from '../data/enemies.js';
import { untilOk, msg, choose } from '../ui/windows.js';
import { title } from './title.js';
import { bagList, pickHero } from './menu.js';
import { foeSpots, homeOf, actorOf, moveBy, jump, approach, goHome, jolt, effect, pop } from './battle-stage.js';
import { EFFECT_FRAMES } from './battle-effects.js';
import { STATUSES } from '../data/statuses.js';
import { BACKDROPS } from '../art/backdrops.js';
import { MAPS } from '../maps/index.js';
import { sawMonster, beatMonster, triedElement } from '../journal.js';
import { heatPower, heatUp, coolDown, skillText } from '../heat.js';
import { hasStatus, tryInflict, countDown } from '../statuses.js';

// Menus open in the upper left corner, and explain the chosen line at the bottom
const MENU = { x:0, y:8, battle:true, help:true };

// Places up to four enemies on the left side
function lineUp(ids) {
  const spots = foeSpots(ids.length, ENEMIES[ids[0]].boss);
  return ids.map((id, i) => {
    const size = ENEMIES[id].boss ? 320 : 192, [x, y] = spots[i];
    const same = ids.filter(other => other === id).length > 1, letter = 'ABCD'[ids.slice(0, i).filter(other => other === id).length];
    return { ...ENEMIES[id], id, name:ENEMIES[id].name + (same ? ' ' + letter : ''), max:ENEMIES[id].hp, x, y, size, flash:0, alpha:1, charge:false };
  });
}
const listNames = names => names.length < 2 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

export async function battle(ids) {
  sfx('encounter');
  for (let i = 0; i < 2; i++) { await fade(.8, 7); await fade(0, 7); }
  await fade(1, 14);
  game.battle = { log:'', pops:[], guard:new Set(), covers:new Map(), heat:new Map(), active:null, target:-1, ally:-1, shake:0, actors:new Map(), effects:[], statuses:new Map(), foes:lineUp(ids),
    backdrop:BACKDROPS[MAPS[game.state.map].backdrop || 'forest'], song:ids.some(id => ENEMIES[id].boss) ? 'boss' : 'battle' };
  game.scene = 'battle'; ids.forEach(sawMonster);
  const arriving = game.state.party.map((h, i) => { actorOf(h).dx = 300; return moveBy(h, 0, 0, 26 + i * 6, 8); });
  await Promise.all([fade(0, 16), ...arriving]);
  await note(`${listNames(game.battle.foes.map(f => f.name))} appeared!`);
  let result = null;
  const outcome = () => game.battle.foes.every(f => f.hp <= 0) ? 'win' : game.state.party.every(h => h.hp <= 0) ? 'lose' : null;
  while (!result) {
    game.battle.guard.clear(); game.battle.covers.clear(); game.battle.log = '';
    let acts = await inputCommands();
    if (acts === 'escape') {
      if (Math.random() < .7) { await Promise.all([note('The party got away safely!'), ...game.state.party.filter(h => h.hp > 0).map(h => { actorOf(h).flip = true; return moveBy(h, 330, 0, 40, 8); })]); result = 'escape'; break; }
      await note('Could not escape!'); acts = [];
    }
    acts.forEach(a => { if (isGuarding(a)) game.battle.guard.add(a.by); if (a.type === 'cover') game.battle.covers.set(a.target, a.by); });
    acts.push(...game.battle.foes.filter(f => f.hp > 0).map(f => ({ foe:f })));
    const speed = a => (a.foe ? a.foe.agi : stat(a.by, 'agi')) * (.8 + Math.random() * .4) * (hasStatus(a.foe || a.by, 'slow') ? STATUSES.slow.speed : 1) + (isGuarding(a) ? 999 : 0);
    acts = acts.map(a => [speed(a), a]).sort((a, b) => b[0] - a[0]).map(a => a[1]);
    for (const a of acts) {
      if ((a.foe || a.by).hp <= 0) continue;
      if (!isGuarding(a) && hasStatus(a.foe || a.by, 'slow') && Math.random() < STATUSES.slow.skip) await note(`${a.foe ? a.foe.name : heroName(a.by)} is too slow to act!`);
      else if (a.foe) await foeAct(a.foe); else await heroAct(a);
      result = outcome(); if (result) break;
    }
    if (!result) { await endRound(); result = outcome(); }
  }
  if (result !== 'escape') game.battle.song = null;
  if (result === 'win') await victory();
  if (result === 'lose') { sfx('lose'); await note('The party has fallen...'); }
  await fade(1, 20);
  if (result === 'lose') { game.battle = null; game.scene = 'over'; await fade(0, 40); await untilOk(); await fade(1, 30); await title(); return 'lose'; }
  game.state.party.forEach(h => { h.hp = Math.max(1, h.hp); });
  game.battle = null; game.scene = 'map'; await fade(0, 20);
  return result;
}

const isGuarding = a => a.type === 'guard' || a.type === 'cover';

// Battle text; hold the confirm key to speed it up
async function note(text, frames = 45) { game.battle.log = text; await wait(frames); }

async function inputCommands() {
  const alive = game.state.party.filter(h => h.hp > 0), acts = [];
  while (acts.length < alive.length) {
    game.battle.active = alive[acts.length];
    const a = await heroCommand(game.battle.active, acts);
    if (a === 'escape') { game.battle.active = null; return a; }
    if (a === 'back') acts.pop(); else acts.push(a);
  }
  game.battle.active = null; return acts;
}

async function heroCommand(h, acts) {
  const boss = game.battle.foes.some(f => f.boss); let index = 0;
  while (true) {
    const reserved = id => acts.filter(a => a.item === id).length;
    const items = bagList(it => it.type === 'use').filter(id => game.state.bag[id] > reserved(id));
    index = await choose([
      { label:'Attack', text:`${heroName(h)} attacks one enemy with a weapon` }, { label:'Skill', text:'Use a skill or magic, which costs MP' }, { label:'Guard', text:'Take half the damage this round' },
      { label:'Item', text:'Use an item from the bag', off:!items.length }, { label:'Escape', text:boss ? 'There is no escape from this battle' : 'Try to run away with the whole party', off:boss },
    ], { ...MENU, w:210, tag:'cmd', index });
    if (index < 0) { if (acts.length) return 'back'; index = 0; continue; }
    if (index === 4) return 'escape';
    if (index === 2) return { by:h, type:'guard' };
    if (index === 0) { const target = await pickFoe(); if (target) return { by:h, type:'attack', target }; continue; }
    if (index === 1) {
      const ids = skillsOf(h);
      const others = game.state.party.filter(ally => ally !== h && ally.hp > 0);
      const i = await choose(ids.map(id => ({ label:SKILLS[id].name, right:SKILLS[id].mp + ' MP', text:skillText(SKILLS[id], h), off:h.mp < SKILLS[id].mp || (SKILLS[id].cover && !others.length) })), { ...MENU, w:340, tag:'skill' });
      if (i < 0) continue;
      const skill = SKILLS[ids[i]];
      if (skill.all) return { by:h, type:'skill', skill };
      if (skill.cover) { const target = others.length > 1 ? await pickAlly(others) : others[0]; if (target) return { by:h, type:'cover', skill, target }; continue; }
      const target = skill.heal ? await pickAlly() : await pickFoe();
      if (target) return { by:h, type:'skill', skill, target }; continue;
    }
    const i = await choose(items.map(id => ({ label:ITEMS[id].name, right:'x' + (game.state.bag[id] - reserved(id)), text:ITEMS[id].text })), { ...MENU, w:340, rows:5, tag:'item' });
    if (i < 0) continue;
    const target = await pickAlly();
    if (target) return { by:h, type:'item', item:items[i], target };
  }
}

async function pickFoe() {
  const foes = game.battle.foes.filter(f => f.hp > 0);
  const i = await choose(foes.map(f => ({ label:f.name, text:'Choose an enemy' })), { ...MENU, w:270, tag:'foe', onMove:n => { game.battle.target = game.battle.foes.indexOf(foes[n]); } });
  game.battle.target = -1; return foes[i];
}

async function pickAlly(allies = game.state.party) {
  game.battle.log = 'Choose an ally';
  const i = await pickHero({ ...MENU, help:false, w:270, onMove:n => { game.battle.ally = game.state.party.indexOf(allies[n]); } }, allies);
  game.battle.ally = -1; game.battle.log = ''; return allies[i];
}

const vary = n => Math.max(1, Math.round(n * (.88 + Math.random() * .24)));

// Weak enemies take 1.5 times the damage of an element, resistant ones take half
function elementEffect(skill, f) {
  if (f.weak?.includes(skill.element)) return { mult:1.5, text:`${f.name} is weak to ${skill.element}!` };
  if (f.resist?.includes(skill.element)) return { mult:.5, text:`${f.name} resists ${skill.element}.` };
  return { mult:1 };
}
async function defeat(f) { beatMonster(f.id); tween(20, k => { f.alpha = 1 - k; }); await note(`${f.name} was defeated!`, 32); }

// Poison hurts at the end of each round. It can defeat enemies, but leaves heroes with 1 HP.
async function endRound() {
  const { foes } = game.battle, { party } = game.state;
  for (const target of [...party, ...foes]) {
    if (target.hp <= 0) continue;
    if (hasStatus(target, 'poison')) {
      const isFoe = foes.includes(target), max = isFoe ? target.max : stat(target, 'hp');
      const dmg = Math.max(1, Math.round(max * (target.boss ? STATUSES.poison.bossDamage : STATUSES.poison.damage)));
      target.hp = Math.max(isFoe ? 0 : 1, target.hp - dmg);
      pop(dmg, target, STATUSES.poison.color); sfx('hurt');
      await note(`${isFoe ? target.name : heroName(target)} is hurt by poison.`, 35);
      if (target.hp <= 0) await defeat(target);
    }
    countDown(target);
  }
}

async function heroAct(a) {
  const h = a.by, name = heroName(h);
  if (a.type === 'guard') return note(`${name} is guarding.`, 25);
  if (a.type === 'cover') { h.mp -= a.skill.mp; return note(`${name} covers ${heroName(a.target)}.`, 35); }
  if (a.type === 'item') {
    if (!canUse(a.item, a.target)) return note(`${name} had no need for the ${ITEMS[a.item].name}.`);
    actorOf(h).pose = 'cast'; sfx('heal'); effect('heal', a.target);
    await note(useItem(a.item, a.target)); actorOf(h).pose = null; return;
  }
  const skill = a.skill || { mult:1 };
  if (a.skill) h.mp -= skill.mp;
  const alive = game.battle.foes.filter(f => f.hp > 0), targets = skill.heal ? [] : skill.all ? alive : [a.target.hp > 0 ? a.target : alive[0]];
  // Weapons are used up close, magic from a step forward
  const magic = skill.magic || skill.heal; actorOf(h).pose = magic ? 'cast' : 'ready'; if (magic) effect('cast', h);
  await Promise.all([note(a.skill ? `${name} uses ${skill.name}!` : `${name} attacks!`, 25), magic ? moveBy(h, -36, 0, 12) : approach(h, targets[Math.floor(targets.length / 2)])]);
  if (skill.heal) {
    const works = a.target.hp > 0; if (works) { sfx('heal'); effect('heal', a.target); }
    await Promise.all([note(works ? `${heroName(a.target)} recovered ${healHero(a.target, healPower(h) * heatPower(h))} HP.` : 'But it had no effect.'), goHome(h, 24)]); if (works) coolDown(h); return;
  }
  if (!magic) actorOf(h).pose = 'attack';
  let elementHit = false;
  for (const f of targets) {
    const element = elementEffect(skill, f); triedElement(f.id, skill.element);
    const crit = !skill.magic && Math.random() < .08;
    const base = skill.magic ? stat(h, 'mat') * 2.4 - f.def / 2 : stat(h, 'atk') * 2 - f.def;
    const dmg = vary(Math.max(1, base) * skill.mult * (skill.magic ? heatPower(h) : 1) * element.mult * (crit ? 2 : 1));
    f.hp = Math.max(0, f.hp - dmg); f.flash = 12; jolt(f, -14); effect({ fire:'fire', ice:'ice' }[skill.element] || 'slash', f); pop(dmg, f, crit || element.mult > 1 ? '#ffd86b' : '#fff'); sfx(skill.magic ? 'magic' : 'hit');
    if (crit) game.battle.log = 'Critical hit!';
    if (element.text) { game.battle.log = element.text; elementHit = true; }
  }
  await Promise.all([wait(elementHit ? 50 : 32), goHome(h, 18)]);
  if (skill.magic) await showHeat(h);
  for (const f of targets) {
    if (f.hp <= 0) { await defeat(f); continue; }
    const status = tryInflict(skill, f); if (status) await note(`${f.name} ${status.text}`, 35);
  }
}

async function showHeat(h) {
  const burn = heatUp(h); if (!burn) return;
  effect('fire', h); pop(burn, h, '#ffb04a'); sfx('hurt'); flinch(h);
  await note(`${heroName(h)} got burned by too much Heat!`, 45);
}

// Somebody who covers this hero steps in front of them. Returns who will be hit.
async function stepIn(h) {
  const by = game.battle.covers.get(h);
  if (!by || by.hp <= 0) return h;
  const [x, y] = homeOf(by), [tx, ty] = homeOf(h);
  await Promise.all([note(`${heroName(by)} steps in front of ${heroName(h)}!`, 30), moveBy(by, tx - 44 - x, ty + 3 - y, 10, 6)]);
  return by;
}

async function foeAct(f) {
  const alive = game.state.party.filter(h => h.hp > 0); let mult = 1, normal = false, targets = [alive[rnd(alive.length)]];
  if (f.charge) { f.charge = false; mult = 1.7; await Promise.all([note(`${f.name} unleashes a crushing blow!`, 30), approach(f, targets[0], 12)]); }
  else if (f.boss && Math.random() < .25) { f.charge = true; effect('gather', f); return note(`${f.name} is gathering its power... Guard!`, 60); }
  else if (f.boss && Math.random() < .3) { mult = .75; targets = alive; await Promise.all([note(`${f.name} shakes the earth!`, 30), jump(f, 40)]); game.battle.shake = 24; }
  else { normal = true; await Promise.all([note(`${f.name} attacks!`, 25), approach(f, targets[0])]); }
  const aimed = targets[0]; if (targets !== alive) targets = [await stepIn(aimed)];
  for (const h of targets) {
    const dmg = Math.ceil(vary(Math.max(4, f.atk * 2 - stat(h, 'def')) * mult) / (game.battle.guard.has(h) ? 2 : 1));
    h.hp = Math.max(0, h.hp - dmg); if (f.boss) game.battle.shake = 12; sfx('hurt');
    if (!game.battle.guard.has(h)) flinch(h);
    jolt(h, game.battle.guard.has(h) ? 8 : 18); effect('smash', h); pop(dmg, h, '#ff8f80');
    await note(h.hp ? `${heroName(h)} took ${dmg} damage.` : `${heroName(h)} was knocked out!`, 35);
    if (h.hp <= 0) game.battle.statuses.delete(h);
    const status = normal && tryInflict(f, h); if (status) await note(`${heroName(h)} ${status.text}`, 35);
  }
  await Promise.all([goHome(f), targets[0] !== aimed && goHome(targets[0])]);
}

async function flinch(h) { const a = actorOf(h); a.pose = 'hurt'; await wait(24); a.pose = null; }

async function victory() {
  sfx('win');
  const exp = game.battle.foes.reduce((n, f) => n + f.exp, 0), gold = game.battle.foes.reduce((n, f) => n + f.gold, 0);
  game.state.gold += gold; game.battle.log = ''; game.battle.guard.clear();
  game.state.party.forEach(h => { actorOf(h).pose = 'win'; });
  await msg('', exp ? `Victory! Gained ${exp} EXP and ${gold} G.` : 'Victory! The Shadow Golem crumbles to dust.');
  if (exp && Math.random() < .2) { gain('potion'); await msg('', 'The enemy dropped a Potion!'); }
  for (const h of game.state.party) {
    if (h.hp <= 0) continue;
    h.exp += exp;
    while (h.exp >= expNeed(h.lv)) {
      h.exp -= expNeed(h.lv); const hp = stat(h, 'hp'), mp = stat(h, 'mp');
      h.lv++; h.hp += stat(h, 'hp') - hp; h.mp += stat(h, 'mp') - mp; sfx('level');
      const learned = HEROES[h.id].skills.filter(([, lv]) => lv === h.lv).map(([id]) => SKILLS[id].name);
      await msg('', `${heroName(h)} reached level ${h.lv}!${learned.length ? ` Learned ${learned.join(', ')}!` : ''}`);
    }
  }
}

export function updateBattle() {
  if (game.battle.shake > 0) game.battle.shake--;
  game.battle.foes.forEach(f => { if (f.flash > 0) f.flash--; });
  game.battle.pops = game.battle.pops.filter(p => ++p.t < 50);
  game.battle.effects = game.battle.effects.filter(e => ++e.t < EFFECT_FRAMES);
}
