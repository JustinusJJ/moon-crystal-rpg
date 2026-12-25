import { W, H, rnd } from '../utils.js';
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
import { heroRowY } from './battle-view.js';
import { STATUSES } from '../data/statuses.js';
import { BACKDROPS } from '../art/backdrops.js';
import { MAPS } from '../maps/index.js';
import { hasStatus, tryInflict, countDown } from '../statuses.js';

// Places up to four enemies side by side, shrinking them if they would not fit
function lineUp(ids) {
  const sizes = ids.map(id => ENEMIES[id].boss ? 320 : 192), gap = 38;
  const total = sizes.reduce((a, b) => a + b) + gap * (ids.length - 1), scale = Math.min(1, (W - 40) / total);
  let left = (W - total * scale) / 2;
  return ids.map((id, i) => {
    const size = sizes[i] * scale, x = left + size / 2; left += size + gap * scale;
    const same = ids.filter(other => other === id).length > 1, letter = 'ABCD'[ids.slice(0, i).filter(other => other === id).length];
    return { ...ENEMIES[id], id, name:ENEMIES[id].name + (same ? ' ' + letter : ''), max:ENEMIES[id].hp, x, size, flash:0, alpha:1, charge:false };
  });
}
const listNames = names => names.length < 2 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

export async function battle(ids) {
  sfx('encounter');
  for (let i = 0; i < 2; i++) { await fade(.8, 7); await fade(0, 7); }
  await fade(1, 14);
  game.battle = { log:'', pops:[], guard:new Set(), active:null, target:-1, shake:0, statuses:new Map(), foes:lineUp(ids),
    backdrop:BACKDROPS[MAPS[game.state.map].backdrop || 'forest'], song:ids.some(id => ENEMIES[id].boss) ? 'boss' : 'battle' };
  game.scene = 'battle'; await fade(0, 16);
  await note(`${listNames(game.battle.foes.map(f => f.name))} appeared!`);
  let result = null;
  const outcome = () => game.battle.foes.every(f => f.hp <= 0) ? 'win' : game.state.party.every(h => h.hp <= 0) ? 'lose' : null;
  while (!result) {
    game.battle.guard.clear(); game.battle.log = '';
    let acts = await inputCommands();
    if (acts === 'escape') {
      if (Math.random() < .7) { await note('The party got away safely!'); result = 'escape'; break; }
      await note('Could not escape!'); acts = [];
    }
    acts.forEach(a => { if (a.type === 'guard') game.battle.guard.add(a.by); });
    acts.push(...game.battle.foes.filter(f => f.hp > 0).map(f => ({ foe:f })));
    const speed = a => (a.foe ? a.foe.agi : stat(a.by, 'agi')) * (.8 + Math.random() * .4) * (hasStatus(a.foe || a.by, 'slow') ? STATUSES.slow.speed : 1) + (a.type === 'guard' ? 999 : 0);
    acts = acts.map(a => [speed(a), a]).sort((a, b) => b[0] - a[0]).map(a => a[1]);
    for (const a of acts) {
      if ((a.foe || a.by).hp <= 0) continue;
      if (a.type !== 'guard' && hasStatus(a.foe || a.by, 'slow') && Math.random() < STATUSES.slow.skip) await note(`${a.foe ? a.foe.name : heroName(a.by)} is too slow to act!`);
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
    index = await choose([{ label:'Attack' }, { label:'Skill' }, { label:'Guard' }, { label:'Item', off:!items.length }, { label:'Escape', off:boss }], { x:8, y:H - 212, w:200, tag:'cmd', index });
    if (index < 0) { if (acts.length) return 'back'; index = 0; continue; }
    if (index === 4) return 'escape';
    if (index === 2) return { by:h, type:'guard' };
    if (index === 0) { const target = await pickFoe(); if (target) return { by:h, type:'attack', target }; continue; }
    if (index === 1) {
      const ids = skillsOf(h);
      const i = await choose(ids.map(id => ({ label:SKILLS[id].name, right:SKILLS[id].mp + ' MP', text:SKILLS[id].text, off:h.mp < SKILLS[id].mp })), { x:216, y:H - 212, w:360, help:true, tag:'skill' });
      if (i < 0) continue;
      const skill = SKILLS[ids[i]];
      if (skill.all) return { by:h, type:'skill', skill };
      const target = skill.heal ? game.state.party[await pickHero({ x:216, y:H - 212 })] : await pickFoe();
      if (target) return { by:h, type:'skill', skill, target }; continue;
    }
    const i = await choose(items.map(id => ({ label:ITEMS[id].name, right:'x' + (game.state.bag[id] - reserved(id)), text:ITEMS[id].text })), { x:216, y:H - 212, w:360, help:true, tag:'item' });
    if (i < 0) continue;
    const target = game.state.party[await pickHero({ x:216, y:H - 212 })];
    if (target) return { by:h, type:'item', item:items[i], target };
  }
}

async function pickFoe() {
  const foes = game.battle.foes.filter(f => f.hp > 0);
  const i = await choose(foes.map(f => ({ label:f.name })), { x:216, y:H - 212, w:300, tag:'foe', onMove:n => { game.battle.target = game.battle.foes.indexOf(foes[n]); } });
  game.battle.target = -1; return foes[i];
}

const vary = n => Math.max(1, Math.round(n * (.88 + Math.random() * .24)));

// Weak enemies take 1.5 times the damage of an element, resistant ones take half
function elementEffect(skill, f) {
  if (f.weak?.includes(skill.element)) return { mult:1.5, text:`${f.name} is weak to ${skill.element}!` };
  if (f.resist?.includes(skill.element)) return { mult:.5, text:`${f.name} resists ${skill.element}.` };
  return { mult:1 };
}
async function defeat(f) { tween(20, k => { f.alpha = 1 - k; }); await note(`${f.name} was defeated!`, 32); }

// Poison hurts at the end of each round. It can defeat enemies, but leaves heroes with 1 HP.
async function endRound() {
  const { foes } = game.battle, { party } = game.state;
  for (const target of [...party, ...foes]) {
    if (target.hp <= 0) continue;
    if (hasStatus(target, 'poison')) {
      const isFoe = foes.includes(target), max = isFoe ? target.max : stat(target, 'hp');
      const dmg = Math.max(1, Math.round(max * (target.boss ? STATUSES.poison.bossDamage : STATUSES.poison.damage)));
      target.hp = Math.max(isFoe ? 0 : 1, target.hp - dmg);
      pop(dmg, isFoe ? target.x : 660, isFoe ? 250 : heroRowY(party.indexOf(target)) + 18, STATUSES.poison.color); sfx('hurt');
      await note(`${isFoe ? target.name : heroName(target)} is hurt by poison.`, 35);
      if (target.hp <= 0) await defeat(target);
    }
    countDown(target);
  }
}

async function heroAct(a) {
  const h = a.by, name = heroName(h);
  if (a.type === 'guard') return note(`${name} is guarding.`, 25);
  if (a.type === 'item') {
    if (!canUse(a.item, a.target)) return note(`${name} had no need for the ${ITEMS[a.item].name}.`);
    sfx('heal'); return note(useItem(a.item, a.target));
  }
  const skill = a.skill || { mult:1 };
  if (a.skill) h.mp -= skill.mp;
  await note(a.skill ? `${name} uses ${skill.name}!` : `${name} attacks!`, 25);
  if (skill.heal) {
    if (a.target.hp <= 0) return note('But it had no effect.');
    sfx('heal'); return note(`${heroName(a.target)} recovered ${healHero(a.target, healPower(h))} HP.`);
  }
  const alive = game.battle.foes.filter(f => f.hp > 0), targets = skill.all ? alive : [a.target.hp > 0 ? a.target : alive[0]];
  let elementHit = false;
  for (const f of targets) {
    const element = elementEffect(skill, f);
    const crit = !skill.magic && Math.random() < .08;
    const base = skill.magic ? stat(h, 'mat') * 2.4 - f.def / 2 : stat(h, 'atk') * 2 - f.def;
    const dmg = vary(Math.max(1, base) * skill.mult * element.mult * (crit ? 2 : 1));
    f.hp = Math.max(0, f.hp - dmg); f.flash = 12; pop(dmg, f.x, 250, crit || element.mult > 1 ? '#ffd86b' : '#fff'); sfx(skill.magic ? 'magic' : 'hit');
    if (crit) game.battle.log = 'Critical hit!';
    if (element.text) { game.battle.log = element.text; elementHit = true; }
  }
  await wait(elementHit ? 50 : 32);
  for (const f of targets) {
    if (f.hp <= 0) { await defeat(f); continue; }
    const status = tryInflict(skill, f); if (status) await note(`${f.name} ${status.text}`, 35);
  }
}

async function foeAct(f) {
  const alive = game.state.party.filter(h => h.hp > 0); let mult = 1, normal = false, targets = [alive[rnd(alive.length)]];
  if (f.charge) { f.charge = false; mult = 1.7; await note(`${f.name} unleashes a crushing blow!`, 30); }
  else if (f.boss && Math.random() < .25) { f.charge = true; return note(`${f.name} is gathering its power... Guard!`, 60); }
  else if (f.boss && Math.random() < .3) { mult = .75; targets = alive; await note(`${f.name} shakes the earth!`, 30); }
  else { normal = true; await note(`${f.name} attacks!`, 25); }
  for (const h of targets) {
    const dmg = Math.ceil(vary(Math.max(4, f.atk * 2 - stat(h, 'def')) * mult) / (game.battle.guard.has(h) ? 2 : 1));
    h.hp = Math.max(0, h.hp - dmg); game.battle.shake = 12; sfx('hurt');
    pop(dmg, 660, heroRowY(game.state.party.indexOf(h)) + 18, '#ff8f80');
    await note(h.hp ? `${heroName(h)} took ${dmg} damage.` : `${heroName(h)} was knocked out!`, 35);
    if (h.hp <= 0) game.battle.statuses.delete(h);
    const status = normal && tryInflict(f, h); if (status) await note(`${heroName(h)} ${status.text}`, 35);
  }
}

function pop(text, x, y, color) { const p = { text, x, y, color, t:0 }; game.battle.pops.push(p); }

async function victory() {
  sfx('win');
  const exp = game.battle.foes.reduce((n, f) => n + f.exp, 0), gold = game.battle.foes.reduce((n, f) => n + f.gold, 0);
  game.state.gold += gold; game.battle.log = '';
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
}
