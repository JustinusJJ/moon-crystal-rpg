export const ITEMS = {
  potion: { name:'Potion', type:'use', hp:70, cost:20, text:'Restores 70 HP' },
  ether:  { name:'Ether', type:'use', mp:30, cost:40, text:'Restores 30 MP' },
  herb:   { name:'Revive Herb', type:'use', revive:.5, cost:60, text:'Revives a fallen ally' },
  sword1: { name:'Worn Sword', type:'weapon', who:'arin', atk:4, text:'ATK +4' },
  sword2: { name:'Iron Sword', type:'weapon', who:'arin', atk:8, cost:90, text:'ATK +8 (Arin)' },
  sword3: { name:'Silver Sword', type:'weapon', who:'arin', atk:13, text:'ATK +13 (Arin)' },
  staff1: { name:'Twig Staff', type:'weapon', who:'mira', mat:3, text:'MAT +3' },
  staff2: { name:'Oak Staff', type:'weapon', who:'mira', mat:8, cost:80, text:'MAT +8 (Mira)' },
  vest1:  { name:'Cloth Shirt', type:'armor', who:'arin', def:2, text:'DEF +2' },
  vest2:  { name:'Chain Vest', type:'armor', who:'arin', def:8, cost:80, text:'DEF +8 (Arin)' },
  robe1:  { name:'Plain Robe', type:'armor', who:'mira', def:2, text:'DEF +2' },
  robe2:  { name:'Silk Robe', type:'armor', who:'mira', def:8, cost:70, text:'DEF +8 (Mira)' },
};

export const SHOP = ['potion', 'ether', 'herb', 'sword2', 'staff2', 'vest2', 'robe2'];
