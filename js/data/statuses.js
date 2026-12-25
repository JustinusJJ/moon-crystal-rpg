// Status effects last for a number of rounds and end with the battle.
// To inflict one, give a skill or an enemy  status:{ id:'poison', chance:.5 }
export const STATUSES = {
  poison: { label:'Poison', turns:3, damage:.08, bossDamage:.02, text:'was poisoned!', color:'#c79bff' },   // share of max HP each round
  slow:   { label:'Slow', turns:3, speed:.5, skip:1 / 3, text:'was slowed!', color:'#8fd8ff' },             // skip = chance to lose a turn
};
