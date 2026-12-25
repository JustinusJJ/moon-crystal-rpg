// Optional: weak and resist are lists of elements; status is an effect its normal attack can cause
export const ENEMIES = {
  slime:    { name:'Slime', hp:48, atk:14, def:8, agi:6, exp:14, gold:14 },
  bat:      { name:'Bat', hp:41, atk:16, def:6, agi:16, exp:15, gold:14 },
  mushroom: { name:'Grumpshroom', hp:68, atk:18, def:10, agi:5, exp:20, gold:18, weak:['fire'] },
  skeleton: { name:'Skeleton', hp:130, atk:31, def:16, agi:10, exp:38, gold:28 },
  ghost:    { name:'Ghost', hp:104, atk:32, def:10, agi:15, exp:38, gold:30 },
  golem:    { name:'Shadow Golem', hp:1300, atk:49, def:22, agi:9, exp:0, gold:0, boss:true },
};

// Up to four enemies per battle
export const TROOPS = {
  forest: [['slime'], ['slime','slime'], ['bat'], ['bat','slime'], ['mushroom']],
  cave:   [['skeleton'], ['ghost'], ['skeleton','bat'], ['ghost','bat']],
};
