// Everything the game shares between modules. Only game.state is written to the save file:
// { party, bag, gold, quests, flags, map, x, y, dir }
export const game = {
  state:null,
  scene:'title',     // title | map | battle | over | end
  busy:false,        // true while a story event, menu or battle is running
  battle:null,       // the current battle, if any
  fade:0,            // 0 = visible, 1 = black screen
  ticks:0,
};

export const gain = (id, n = 1) => { game.state.bag[id] = (game.state.bag[id] || 0) + n; if (game.state.bag[id] <= 0) delete game.state.bag[id]; };
