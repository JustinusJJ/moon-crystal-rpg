import { game } from './state.js';
import { QUESTS } from './data/quests.js';

const stepsOf = id => QUESTS[id] ? [...Object.keys(QUESTS[id].steps), 'done'] : [];

function stepIndex(id, step) {
  const index = stepsOf(id).indexOf(step);
  if (index < 0) throw new Error(`Unknown quest step: ${id}/${step}`);
  return index;
}

export function setQuest(id, step) { stepIndex(id, step); game.state.quests[id] = step; }

// True while the quest is exactly at this step
export function questAt(id, step) { stepIndex(id, step); return game.state.quests[id] === step; }

// True once the quest has got to this step, or past it. False if the quest has not started.
export function questReached(id, step) { return stepsOf(id).indexOf(game.state.quests[id]) >= stepIndex(id, step); }

// Started quests for the quest log: the main story first, finished quests last
export function questLog(state = game.state) {
  return Object.entries(state.quests)
    .map(([id, step]) => ({ ...QUESTS[id], id, done:step === 'done', text:QUESTS[id].steps[step] || QUESTS[id].after }))
    .sort((a, b) => a.done - b.done || !!b.main - !!a.main);
}
