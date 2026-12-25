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

export async function battle(ids) {
  sfx('encounter');
  for (let i = 0; i < 2; i++) { await fade(.8, 7); await fade(0, 7); }
  await fade(1, 14);
  game.battle = { log:'', pops:[], guard:new Set(), active:null, target:-1, shake:0, cave:game.state.map === 'cave',
    foes:ids.map((id, i) => ({ ...ENEMIES[id], id, max:ENEMIES[id].hp, x:W / 2 + (i - (ids.length - 1) / 2) * 230, flash:0, alpha:1, charge:false })) };
  if (ids.length > 1 && ids[0] === ids[1]) game.battle.foes.forEach((f, i) => { f.name += ' ' + 'AB'[i]; });
  game.scene = 'battle'; await fade(0, 16);
  await note(`${game.battle.foes.map(f => f.name).join(' and ')} appeared!`);
  let result = null;
  while (!result) {
    game.battle.guard.clear(); game.battle.log = '';
    let acts = await inputCommands();
    if (acts === 'escape') {
      if (Math.random() < .7) { await note('The party got away safely!'); result = 'escape'; break; }
      await note('Could not escape!'); acts = [];
    }
    acts.forEach(a => { if (a.type === 'guard') game.battle.guard.add(a.by); });
    acts.push(...game.battle.foes.filter(f => f.hp > 0).map(f => ({ foe:f })));
    const speed = a => (a.foe ? a.foe.agi : stat(a.by, 'agi')) * (.8 + Math.random() * .4) + (a.type === 'guard' ? 999 : 0);
    acts = acts.map(a => [speed(a), a]).sort((a, b) => b[0] - a[0]).map(a => a[1]);
    for (const a of acts) {
      if ((a.foe || a.by).hp <= 0) continue;
      if (a.foe) await foeAct(a.foe); else await heroAct(a);
      if (game.battle.foes.every(f => f.hp <= 0)) result = 'win';
      else if (game.state.party.every(h => h.hp <= 0)) result = 'lose';
      if (result) break;
    }
  }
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
  for (const f of targets) {
    const crit = !skill.magic && Math.random() < .08;
    const base = skill.magic ? stat(h, 'mat') * 2.4 - f.def / 2 : stat(h, 'atk') * 2 - f.def;
    const dmg = vary(Math.max(1, base) * skill.mult * (crit ? 2 : 1));
    f.hp = Math.max(0, f.hp - dmg); f.flash = 12; pop(dmg, f.x, 250, crit ? '#ffd86b' : '#fff'); sfx(skill.magic ? 'magic' : 'hit');
    if (crit) game.battle.log = 'Critical hit!';
  }
  await wait(32);
  for (const f of targets) if (f.hp <= 0) { tween(20, k => { f.alpha = 1 - k; }); await note(`${f.name} was defeated!`, 32); }
}

async function foeAct(f) {
  const alive = game.state.party.filter(h => h.hp > 0); let mult = 1, targets = [alive[rnd(alive.length)]];
  if (f.charge) { f.charge = false; mult = 1.7; await note(`${f.name} unleashes a crushing blow!`, 30); }
  else if (f.boss && Math.random() < .25) { f.charge = true; return note(`${f.name} is gathering its power... Guard!`, 60); }
  else if (f.boss && Math.random() < .3) { mult = .75; targets = alive; await note(`${f.name} shakes the earth!`, 30); }
  else await note(`${f.name} attacks!`, 25);
  for (const h of targets) {
    const dmg = Math.ceil(vary(Math.max(4, f.atk * 2 - stat(h, 'def')) * mult) / (game.battle.guard.has(h) ? 2 : 1));
    h.hp = Math.max(0, h.hp - dmg); game.battle.shake = 12; sfx('hurt');
    pop(dmg, 660, heroRowY(game.state.party.indexOf(h)) + 18, '#ff8f80');
    await note(h.hp ? `${heroName(h)} took ${dmg} damage.` : `${heroName(h)} was knocked out!`, 35);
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
