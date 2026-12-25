// Optional: weak and resist are lists of elements; status is an effect its normal attack can cause
export const ENEMIES = {
  slime:    { name:'Slime', hp:45, atk:13, def:8, agi:6, exp:14, gold:14 },
  bat:      { name:'Bat', hp:38, atk:15, def:6, agi:16, exp:15, gold:14 },
  mushroom: { name:'Grumpshroom', hp:62, atk:16, def:10, agi:5, exp:20, gold:18, weak:['fire'] },
  skeleton: { name:'Skeleton', hp:105, atk:24, def:16, agi:10, exp:38, gold:28 },
  ghost:    { name:'Ghost', hp:85, atk:25, def:10, agi:15, exp:38, gold:30 },
  golem:    { name:'Shadow Golem', hp:900, atk:36, def:22, agi:9, exp:0, gold:0, boss:true },
};

// Up to four enemies per battle
export const TROOPS = {
  forest: [['slime'], ['slime','slime'], ['bat'], ['bat','slime'], ['mushroom']],
  cave:   [['skeleton'], ['ghost'], ['skeleton','bat'], ['ghost','bat']],
};
