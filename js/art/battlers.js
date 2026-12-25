import { makeCanvas, disc, outline } from './pixels.js';

// Battle sheets of the heroes: 3x3 poses of 96x96 each, in this order. They face left, with their feet at the bottom center.
// An image in assets/heroes/ with the same layout replaces the code-drawn sheet.
export const POSES = ['idle', 'ready', 'attack', 'cast', 'guard', 'hurt', 'weak', 'down', 'win'];
export const CELL = 96;

// Points of the body in each pose: feet, hip, neck, head, hands, and the end of the weapon. Front is the side nearest the enemy.
const BODY = {
  idle:   { feet:[[42, 90], [56, 90]], hip:[50, 74], neck:[48, 58], head:[46, 46], hands:[[37, 69], [59, 69]], tip:[20, 56] },
  ready:  { feet:[[37, 90], [59, 90]], hip:[50, 76], neck:[46, 60], head:[43, 48], hands:[[55, 57], [60, 66]], tip:[72, 36] },
  attack: { feet:[[32, 90], [62, 90]], hip:[48, 77], neck:[42, 62], head:[38, 50], hands:[[27, 68], [55, 70]], tip:[5, 76] },
  cast:   { feet:[[42, 90], [56, 90]], hip:[50, 74], neck:[49, 57], head:[48, 45], hands:[[33, 50], [59, 52]], tip:[30, 26], shut:true },
  guard:  { feet:[[40, 90], [59, 90]], hip:[52, 77], neck:[50, 62], head:[49, 51], hands:[[35, 66], [40, 72]], tip:[33, 40] },
  hurt:   { feet:[[40, 90], [57, 90]], hip:[52, 75], neck:[56, 60], head:[59, 49], hands:[[40, 60], [67, 66]], tip:[24, 70], shut:true },
  weak:   { feet:[[38, 90], [64, 90]], hip:[54, 82], neck:[47, 69], head:[41, 60], hands:[[33, 77], [52, 82]], tip:[27, 91], kneel:true, shut:true },
  win:    { feet:[[43, 90], [56, 90]], hip:[50, 74], neck:[50, 58], head:[49, 46], hands:[[37, 42], [60, 70]], tip:[34, 14] },
};

const LOOKS = {
  arin: { hair:['#5f3218', '#8a4b23', '#b06a35'], top:['#1f4488', '#2f62b8', '#5488d8'], trim:'#e0b64a', legs:['#352a3c', '#4a3a52'], boots:['#5a3a20', '#7f5530'], cape:['#1b3a78', '#2a56a4'], weapon:'sword' },
  mira: { hair:['#8f3357', '#c94f7c', '#e57ba2'], top:['#bfaed0', '#f0e6f5', '#ffffff'], trim:'#8a5fc0', legs:['#4d3566', '#6a4a86'], boots:['#4d3566', '#6a4a86'], long:true, robe:true, weapon:'staff' },
};
const SKIN = ['#c98d68', '#f2c49b', '#ffdcb8'];

function limb(R, [x0, y0], [x1, y1], width, [dark, light]) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), half = width >> 1;
  for (const [color, w] of [[dark, width], [light, width - 2]]) for (let i = 0; i <= steps; i++)
    R(Math.round(x0 + (x1 - x0) * i / steps) - half, Math.round(y0 + (y1 - y0) * i / steps) - half, w, w, color);
}

// Every part gets its own outline, so arms and weapons stay readable in front of the body
function drawHero(g, look, b) {
  const part = draw => g.drawImage(makeCanvas(CELL, CELL, (R, own) => { draw(R); outline(own, CELL, CELL); }), 0, 0);
  const [hx, hy] = b.head, [nx, ny] = b.neck, [px, py] = b.hip, [front, back] = b.hands;
  if (look.cape) part(R => { for (let y = ny; y < 86; y++) { const k = (y - ny) / (86 - ny), x = Math.round(nx + 3 + (px - nx + 7) * k); R(x, y, 6 + Math.round(k * 5), 1, look.cape[1]); R(x + 4 + Math.round(k * 5), y, 2, 1, look.cape[0]); } });
  if (look.long) part(R => { for (let i = 0; i < 26; i++) { const w = i < 18 ? 9 : 9 - (i - 17); R(hx + 3 + Math.round(i / 6), hy - 2 + i, w, 1, look.hair[1]); R(hx + 1 + w + Math.round(i / 6), hy - 2 + i, 2, 1, look.hair[0]); } });
  part(R => limb(R, [nx + 5, ny + 4], back, 5, look.top));
  for (const i of [1, 0]) part(R => {
    const [fx, fy] = b.feet[i], knee = b.kneel ? (i ? [px + 3, 89] : [fx + 1, 78]) : [Math.round((px + fx) / 2) - 2, Math.round((py + fy) / 2)];
    limb(R, [px + (i ? 3 : -3), py], knee, 7, look.legs); limb(R, knee, [fx, fy - 5], 6, look.legs);
    limb(R, [fx, fy - 6], [fx, fy - 3], 7, look.boots); R(fx - 6, fy - 3, 10, 4, look.boots[1]); R(fx - 6, fy, 10, 1, look.boots[0]);
  });
  part(R => {   // body; robes reach down to the ankles
    const end = look.robe ? 86 : py + 5;
    for (let y = ny; y <= end; y++) {
      const k = (y - ny) / Math.max(1, py - ny), x = Math.round(nx + (px - nx) * Math.min(1, k)), half = 7 + Math.round(look.robe ? Math.max(0, k - .4) * 4 : Math.max(0, k - .7) * 4);
      R(x - half, y, half * 2, 1, look.top[1]); R(x - half, y, 2, 1, look.top[2]); R(x + half - 4, y, 4, 1, look.top[0]);
      if (look.robe && y > py && (y & 1)) R(x + 1, y, 2, 1, look.top[0]);
      if (y === py - 2 || y === py - 1 || y === ny + 1 || y >= end - 1) R(x - half, y, half * 2, 1, look.trim);
    }
  });
  part(R => {
    const [tx, ty] = b.tip, [x, y] = front, length = Math.hypot(tx - x, ty - y), dx = (tx - x) / length, dy = (ty - y) / length;
    const at = d => [Math.round(x + dx * d), Math.round(y + dy * d)];
    if (look.weapon === 'sword') {
      limb(R, at(-5), at(2), 3, ['#5a3417', '#8a5a2a']); limb(R, at(5), [tx, ty], 4, ['#7f8ea6', '#e8edf5']);
      const [cx, cy] = at(4); limb(R, [Math.round(cx - dy * 5), Math.round(cy + dx * 5)], [Math.round(cx + dy * 5), Math.round(cy - dx * 5)], 3, ['#a87f2a', '#e0b64a']);
    } else { limb(R, at(-16), [tx, ty], 3, ['#5a3417', '#94602f']); disc(R, tx, ty, 4, 4, '#8a5fc0'); disc(R, tx, ty, 2, 2, '#cfa6ff'); R(tx - 2, ty - 2, 2, 2, '#fff'); }
  });
  part(R => { limb(R, [nx - 4, ny + 5], front, 6, [look.top[0], look.top[1]]); disc(R, ...front, 3, 3, SKIN[1]); R(front[0] - 2, front[1] - 2, 2, 2, SKIN[2]); });
  part(R => {   // head
    disc(R, hx, hy, 10, 10, look.hair[1]); R(hx + 6, hy - 5, 4, 12, look.hair[0]);
    disc(R, hx - 3, hy + 3, 7, 6, SKIN[1]); R(hx - 9, hy + 1, 2, 4, SKIN[2]); R(hx - 4, hy + 8, 7, 2, SKIN[0]);
    if (b.shut) { R(hx - 8, hy + 4, 3, 1, '#2b2333'); R(hx - 2, hy + 4, 3, 1, '#2b2333'); }
    else for (const x of [hx - 8, hx - 2]) { R(x, hy + 1, 2, 5, '#2b2333'); R(x, hy + 1, 1, 2, '#fff'); }
    R(hx - 10, hy - 5, 17, 4, look.hair[1]); for (const [x, h] of [[-10, 6], [-6, 4], [-2, 6], [2, 5], [5, 9]]) R(hx + x, hy - 3, 3, h, look.hair[1]);
    R(hx - 6, hy - 8, 8, 2, look.hair[2]); R(hx - 8, hy - 5, 4, 1, look.hair[2]);
    if (!look.long) for (const [x, y, w, h, shade] of [[-9, -10, 5, 3, 1], [-7, -11, 4, 2, 1], [-3, -12, 6, 3, 1], [-2, -13, 3, 1, 1], [4, -10, 5, 3, 1], [10, -5, 3, 3, 0], [13, -4, 1, 2, 0], [10, 0, 3, 3, 0], [9, 5, 3, 3, 0]]) R(hx + x, hy + y, w, h, look.hair[shade]);
  });
}

const sheet = look => makeCanvas(CELL * 3, CELL * 3, (R, g) => POSES.forEach((pose, i) => {
  g.save(); g.translate(i % 3 * CELL, Math.floor(i / 3) * CELL);
  if (pose === 'down') { g.translate(-14, 128); g.rotate(-Math.PI / 2); drawHero(g, look, { ...BODY.idle, tip:[36, 44], hands:[[40, 74], [58, 72]], shut:true }); }   // lying on the ground
  else drawHero(g, look, BODY[pose]);
  g.restore();
}));

export const BATTLERS = Object.fromEntries(Object.entries(LOOKS).map(([id, look]) => [id, sheet(look)]));
