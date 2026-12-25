import { msg } from '../ui/windows.js';

// The bathroom at the right end of every house: its furniture and what the player reads there. x is its left column.
export const bathroomScenery = x => [['toilet', x, 1], ['basin', x + 1, 1], ['tub', x, 4]];
export const bathroomEvents = x => [
  { x, y:1, act:() => msg('', 'A flushing toilet. The village is very proud of these.') },
  { x:x + 1, y:1, act:() => msg('', 'Arin washes his hands. Heroes should set a good example.') },
  ...[x, x + 1].map(tub => ({ x:tub, y:4, act:() => msg('', 'The bathwater is still warm.') })),
];
