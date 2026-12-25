// element: 'fire' or 'ice', checked against an enemy's weak and resist lists
// cover: the hero guards and takes the hits aimed at one ally
export const SKILLS = {
  slash:    { name:'Power Slash', mp:5, mult:1.7, text:'Strong attack on one enemy' },
  cover:    { name:'Cover', mp:3, cover:true, text:'Guard, and take the hits aimed at one ally' },
  cleave:   { name:'Cleave', mp:8, mult:1.15, all:true, text:'Attacks all enemies' },
  heal:     { name:'Heal', mp:4, heal:true, text:'Restores HP to one ally' },
  fire:     { name:'Fire', mp:5, mult:1.3, magic:true, element:'fire', text:'Fire magic on one enemy' },
  blizzard: { name:'Blizzard', mp:10, mult:1, magic:true, all:true, element:'ice', text:'Ice magic on all enemies' },
};
