import { game } from '../state.js';
import { setQuest } from '../quests.js';
import { healAll } from '../party.js';
import { autosave } from '../saves.js';
import { sfx } from '../audio.js';
import { wait, fade } from '../timing.js';
import { msg, choose, untilOk } from '../ui/windows.js';
import { enterMap } from './map.js';
import { appear, leave, walkTo, personOnMap } from './staging.js';

// The last scene: Arin lets the light go at the pond. Runs on the village map.
export async function letItGo() {
  await msg('', 'The thin moon lies on the water. The crystal pulls towards it, like a dog that has seen its own front door.');
  if (await choose([{ label:'Let it go' }, { label:'Not yet' }], { x:40, y:330, w:200, tag:'release' }) !== 0) return;
  await fade(1, 30);
  const { flags } = game.state;
  enterMap('village', 15, 9, 'right', true);
  const put = (person, x, y, dir) => Object.assign(person, { x, y, rx:x, ry:y, dir });
  const mira = appear('mira', 15, 10, 'right'), tuck = appear('merchant', 17, 5, 'down');
  const lily = put(personOnMap('girl'), 14, 8, 'right'), wade = put(personOnMap('man'), 13, 11, 'right'), rosa = put(personOnMap('woman'), 13, 9, 'right');
  await fade(0, 30); await wait(30);

  // The light goes home, and takes its circle of light along
  const crystal = appear('crystal', 15.6, 9, 'down'); crystal.floats = crystal.holdsLight = true; sfx('magic');
  const glide = async (x, y, speed) => { Object.assign(crystal, { x, y, speed }); while (crystal.rx !== x || crystal.ry !== y) await wait(1); };
  await glide(18.5, 9.3, 1 / 45); await wait(60);
  sfx('level'); await glide(18.5, 1, 1 / 32);
  setQuest('crystal', 'done'); await wait(100); leave(crystal);
  await wait(60);

  // Hearthwick has never had to do this before
  await msg('Lily', 'It is dark again.');
  await wait(40);
  await msg('Rosa', 'So it is. Tuck! Matches!');
  await walkTo(rosa, 11, 9); rosa.dir = 'up'; await wait(20); sfx('item'); flags.lamps = 1; await wait(50);
  await walkTo(tuck, 14, 5); tuck.dir = 'left'; await wait(20); sfx('item'); flags.lamps = 2; await wait(40);
  await msg('Tuck', 'Lamp oil, half price! ... Fine. Free. But only tonight.');
  flags.lamps = 4; await wait(50);
  lily.dir = 'right'; await msg('Lily', 'Look at the water!');
  sfx('heal'); flags.moon = true; await wait(260);
  wade.dir = 'right'; await msg('Wade', 'Huh. I owe my father an apology.');

  const elder = appear('elder', 8, 7, 'right'); await walkTo(elder, 14, 10, 1 / 24); elder.dir = 'right'; await wait(50);
  await msg('Elder Oswin', 'Mira. I should have told you.');
  await wait(90);   // she does not turn around yet
  mira.dir = 'left'; await wait(30);
  await msg('Mira', 'Tell me now. All of it. Even the parts you scratched out.');
  await msg('Elder Oswin', 'It is a long story.');
  await msg('Mira', 'It is a long night.');
  await wait(30);
  game.state.dir = 'up'; await msg('Bram', 'EAST GATE! ALL QUIET!');
  await wait(50); game.state.dir = 'right'; await wait(60);

  healAll(); leave(mira); autosave();
  await fade(1, 60); game.scene = 'end'; await fade(0, 60);
  await untilOk(); await fade(1, 30); enterMap('village', 15, 9, 'right', true); game.scene = 'map'; await fade(0, 30);
}
