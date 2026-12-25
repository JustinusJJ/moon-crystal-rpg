import { makeCanvas, disc, outline } from './pixels.js';
import { MON } from './monsters.js';

// Character sheet: 3 walking frames across; rows are down, left, right, up
function person(p) {
  return makeCanvas(48, 80, (R0, g) => {
    const skin = '#f2c49b', dark = '#2b2333';
    ['down', 'left', 'right', 'up'].forEach((dir, row) => [0, 1, 2].forEach(f => {
      const R = (x, y, w, h, c) => R0(f * 16 + (dir === 'right' ? 16 - x - w : x), row * 20 + y, w, h, c), side = dir === 'left' || dir === 'right';
      R(5, 15, 2, f === 1 ? 2 : 3, p.pants); R(9, 15, 2, f === 2 ? 2 : 3, p.pants);
      R(4, 9, 8, 6, p.shirt); if (p.robe) R(4, 14, 8, 3, p.shirt);
      R(4, 13, 8, 1, p.trim);
      if (side) R(7, 10, 2, 4, skin); else { R(3, 10, 1, 4, skin); R(12, 10, 1, 4, skin); }
      R(4, 1, 8, 1, p.hair); R(3, 2, 10, 6, p.hair);
      if (dir === 'down') { R(4, 5, 8, 4, skin); R(5, 6, 1, 2, dark); R(10, 6, 1, 2, dark); if (p.beard) { R(4, 8, 8, 3, p.beard); } }
      if (side) { R(3, 5, 6, 4, skin); R(4, 6, 1, 2, dark); if (p.beard) R(3, 8, 5, 3, p.beard); }
      if (dir === 'up') R(4, 7, 8, 2, p.hair);
      if (p.long) { if (dir === 'up') R(3, 6, 10, 6, p.hair); else if (side) R(9, 6, 4, 6, p.hair); else { R(3, 6, 1, 6, p.hair); R(12, 6, 1, 6, p.hair); } }
      if (p.helmet) { R(3, 1, 10, 4, p.helmet); R(7, 1, 2, 4, '#e8edf5'); }
    }));
    outline(g, 48, 80);
  });
}

export const SPR = {
  arin:person({ hair:'#8a4b23', shirt:'#2f62b8', trim:'#e0b64a', pants:'#4a3a52' }),
  mira:person({ hair:'#c94f7c', shirt:'#f0e6f5', trim:'#8a5fc0', pants:'#6a4a86', long:true, robe:true }),
  elder:person({ hair:'#e3e3e8', shirt:'#7a4fa0', trim:'#e0b64a', pants:'#4a3a52', beard:'#e3e3e8', robe:true }),
  guard:person({ hair:'#5a4030', shirt:'#8e9bb0', trim:'#a33d3d', pants:'#5a6070', helmet:'#aab6c8' }),
  merchant:person({ hair:'#3c2a20', shirt:'#3f8f5a', trim:'#f0e0b0', pants:'#5a4030', beard:'#3c2a20' }),
  girl:person({ hair:'#f0c24a', shirt:'#e87a5a', trim:'#fff', pants:'#e87a5a', long:true, robe:true }),
  man:person({ hair:'#2f3a4a', shirt:'#b8864a', trim:'#5a4030', pants:'#3f5a7a' }),
  messenger:person({ hair:'#b5622e', shirt:'#2f7f86', trim:'#e8dcc0', pants:'#4a4a5a' }),
  woman:person({ hair:'#6a3a2a', shirt:'#4aa0a0', trim:'#f0e0b0', pants:'#2f6a6a', long:true, robe:true }),
  sign:makeCanvas(16, 20, (R, g) => { R(7, 12, 2, 7, '#7a5230'); R(2, 4, 12, 9, '#b98a50'); R(4, 6, 8, 1, '#5a3a20'); R(4, 9, 6, 1, '#5a3a20'); outline(g, 16, 20); }),
  chest:makeCanvas(16, 20, (R, g) => { R(2, 7, 12, 11, '#a5662c'); R(2, 11, 12, 1, '#5a3417'); R(2, 7, 1, 11, '#e0b64a'); R(13, 7, 1, 11, '#e0b64a'); R(7, 10, 2, 4, '#ffe07a'); outline(g, 16, 20); }),
  chestOpen:makeCanvas(16, 20, (R, g) => { R(2, 4, 12, 5, '#8a5324'); R(2, 9, 12, 3, '#2a1a10'); R(2, 12, 12, 6, '#a5662c'); R(2, 4, 1, 14, '#e0b64a'); R(13, 4, 1, 14, '#e0b64a'); outline(g, 16, 20); }),
  spring:makeCanvas(16, 20, (R, g) => { disc(R, 8, 13, 6, 4, '#8a8fa5'); disc(R, 8, 13, 4, 2, '#6fe3ff'); R(6, 12, 2, 1, '#fff'); outline(g, 16, 20); }),
  crystal:makeCanvas(16, 20, (R, g) => { for (let i = 0; i < 7; i++) { R(8 - i, 3 + i, i * 2, 1, '#bff0ff'); R(8 - i, 16 - i, i * 2, 1, '#6fb8f0'); } R(6, 6, 2, 6, '#fff'); outline(g, 16, 20); }),
};

SPR.golem = MON.golem;
