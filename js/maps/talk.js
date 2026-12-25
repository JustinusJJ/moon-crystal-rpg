import { msg } from '../ui/windows.js';

// A villager with several things to say. lines() returns what fits the story now; each talk gives the next line.
export function talk(name, lines) {
  let first = null, next = 0;
  return async () => {
    const now = lines();
    if (now[0] !== first) { first = now[0]; next = 0; }
    await msg(name, now[next++ % now.length]);
  };
}
