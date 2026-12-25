import { game } from './state.js';
import { QUESTS } from './data/quests.js';

function stepIndex(id, step) {
  const index = QUESTS[id] ? QUESTS[id].indexOf(step) : -1;
  if (index < 0) throw new Error(`Unknown quest step: ${id}/${step}`);
  return index;
}

export function setQuest(id, step) { stepIndex(id, step); game.state.quests[id] = step; }

// True while the quest is exactly at this step
export function questAt(id, step) { stepIndex(id, step); return game.state.quests[id] === step; }

// True once the quest has got to this step, or past it. False if the quest has not started.
export function questReached(id, step) { return QUESTS[id].indexOf(game.state.quests[id]) >= stepIndex(id, step); }
