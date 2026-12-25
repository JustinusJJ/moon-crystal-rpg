// heat: attack spells build up Heat (see js/heat.js)
// level: where they start. Both have trained for years, but never fought anything serious.
// Stats are [value at level 1, gain per level]
export const HEROES = {
  arin: { name:'Arin', role:'Swordsman', level:3, hp:[110,22], mp:[20,4], atk:[16,3], def:[10,2], mat:[6,1], agi:[12,2],
    skills:[['slash',1],['cover',2],['cleave',4]], weapon:'sword1', armor:'vest1' },
  mira: { name:'Mira', role:'Mage', level:3, heat:true, hp:[80,16], mp:[40,8], atk:[9,2], def:[8,2], mat:[17,3], agi:[10,2],
    skills:[['heal',1],['fire',1],['blizzard',4]], weapon:'staff1', armor:'robe1' },
};
