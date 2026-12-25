import { makeCanvas, disc, outline } from './pixels.js';
import { getImage } from './images.js';

// Character sheets: 3 walking frames across (standing, one foot forward, the other); rows are down, left, right, up
export const PERSON = { w:32, h:36 };
const SKIN = ['#c98d68', '#f2c49b', '#ffdcb8'], EYE = '#2b2333';

function drawPerson(g, p, dir, step) {
  const side = dir === 'left', up = dir === 'up', bob = step ? 1 : 0, swing = step === 1 ? 1 : step === 2 ? -1 : 0;
  const part = draw => g.drawImage(makeCanvas(PERSON.w, PERSON.h, (R, own) => { draw((x, y, w, h, c) => R(x, y, w, h, c)); outline(own, PERSON.w, PERSON.h); }), 0, 0);
  const [dark, base, light] = p.shirt, [hairDark, hair, hairLight] = p.hair, top = 20 + bob;
  const leg = (x, lift) => part(R => { R(x, 27, 4, 6 - lift, p.pants); R(x, 31 - lift, 4, 3, p.boots || '#5a3a20'); if (side) R(x - 1, 32 - lift, 1, 2, p.boots || '#5a3a20'); });
  const arm = (x, move) => part(R => { R(x, top + 1, 3, 6 + move, base); R(x + 2, top + 1, 1, 6 + move, dark); R(x, top + 6 + move, 3, 2, SKIN[1]); });
  const cape = () => part(R => { for (let y = top; y < 32; y++) { const k = Math.floor((y - top) / 4); if (side) R(18, y, 3 + k, 1, p.cape[1]); else R(10 - Math.min(k, 2), y, 12 + Math.min(k, 2) * 2, 1, p.cape[y > 29 ? 0 : 1]); } });

  if (p.cape && !up) cape();
  if (p.long && !up) part(R => side ? R(17, 12 + bob, 6, 13, hairDark) : (R(8, 12 + bob, 16, 13, hairDark)));
  if (side) { leg(14 + swing * 3, swing < 0 ? 1 : 0); leg(14 - swing * 3, swing > 0 ? 1 : 0); }
  else { leg(12, swing > 0 ? 2 : 0); leg(17, swing < 0 ? 2 : 0); }
  if (!side) { arm(8, swing); arm(22, -swing); }
  part(R => {   // body
    const x = side ? 12 : 11, w = side ? 8 : 11, end = p.robe ? 32 : 28;
    for (let y = top; y < end; y++) { const flare = p.robe && y > 27 ? 1 : 0; R(x - flare, y, w + flare * 2, 1, base); R(x - flare, y, 1, 1, light); R(x + w + flare - 3, y, 3, 1, dark); }
    R(x, p.robe ? end - 1 : 26, w, 1, p.trim); if (p.robe) R(x, 26, w, 1, p.trim);
    if (!side && !up) { R(14, top, 5, 1, p.trim); R(15, top + 1, 3, 1, p.trim); }
    if (p.apron && !up) R(side ? 12 : 13, 23, side ? 4 : 7, 7, p.apron);
  });
  if (p.cape && up) cape();
  if (side) arm(15 - swing * 2, 0);
  part(R => {   // head
    const y = 12 + bob;
    disc(R, 16, y, 8, 8, hair); R(21, y - 3, 3, 8, hairDark);
    if (up) { R(9, y, 15, 6, hair); for (const x of [11, 15, 19]) R(x, y - 2, 1, 7, hairDark); if (p.long) { R(9, y + 4, 15, 9, hair); for (const x of [11, 15, 19]) R(x, y + 4, 1, 9, hairDark); } }
    else {
      const f = side ? 13 : 16; disc(R, f, y + 3, side ? 5 : 6, 5, SKIN[1]); R(f - (side ? 5 : 6), y + 2, 1, 3, SKIN[2]); R(f - 2, y + 8, 5, 1, SKIN[0]);
      for (const x of side ? [10] : [12, 18]) { R(x, y + 2, 2, 4, EYE); R(x, y + 2, 1, 1, '#fff'); }
      R(f - (side ? 6 : 7), y - 3, side ? 12 : 15, 4, hair); for (const x of side ? [8, 12, 16] : [9, 13, 17, 21]) R(x, y, 2, 2 + (x % 3 ? 1 : 0), hair);
      if (p.beard) { R(f - (side ? 5 : 5), y + 6, side ? 8 : 11, p.robe ? 6 : 3, p.beard); R(f - 2, y + 6, 4, 1, SKIN[0]); }
      if (!side && p.long) { R(8, y, 2, 12, hair); R(23, y, 2, 12, hairDark); }
    }
    R(11, y - 6, 7, 2, hairLight); R(10, y - 4, 3, 1, hairLight);
    if (p.spiky) for (const [x, dy, w] of [[9, -8, 4], [14, -9, 5], [20, -7, 3], [23, -3, 2], [23, 1, 2]]) R(x, y + dy, w, 2, dy > -4 ? hairDark : hair);
    if (p.helmet) { R(8, y - 8, 17, 9, p.helmet[1]); R(10, y - 9, 13, 1, p.helmet[1]); R(9, y - 7, 5, 2, p.helmet[2]); R(21, y - 8, 4, 9, p.helmet[0]); R(8, y, 17, 1, p.helmet[0]); R(15, y - 11, 3, 6, '#a33d3d'); }
    if (p.hat) { R(6, y - 3, 21, 2, p.hat[1]); R(10, y - 9, 13, 6, p.hat[1]); R(10, y - 5, 13, 1, p.hat[0]); R(11, y - 9, 4, 1, p.hat[2]); }
  });
}

const person = p => makeCanvas(PERSON.w * 3, PERSON.h * 4, (_, g) => ['down', 'left', 'right', 'up'].forEach((dir, row) => [0, 1, 2].forEach(step => {
  g.save(); g.translate(step * PERSON.w, row * PERSON.h);
  if (dir === 'right') { g.translate(PERSON.w, 0); g.scale(-1, 1); drawPerson(g, p, 'left', step); } else drawPerson(g, p, dir, step);
  g.restore();
})));

// Colors are [shade, main, light]
const PEOPLE = {
  arin:{ hair:['#5f3218', '#8a4b23', '#b06a35'], shirt:['#1f4488', '#2f62b8', '#5488d8'], trim:'#e0b64a', pants:'#4a3a52', cape:['#1b3a78', '#2a56a4'], spiky:true },
  mira:{ hair:['#8f3357', '#c94f7c', '#e57ba2'], shirt:['#bfaed0', '#f0e6f5', '#ffffff'], trim:'#8a5fc0', pants:'#6a4a86', boots:'#6a4a86', long:true, robe:true },
  elder:{ hair:['#b4b4c0', '#e3e3e8', '#ffffff'], shirt:['#573675', '#7a4fa0', '#9b72c0'], trim:'#e0b64a', pants:'#4a3a52', beard:'#e3e3e8', robe:true },
  guard:{ hair:['#3d2b20', '#5a4030', '#7a5a44'], shirt:['#69768c', '#8e9bb0', '#b9c4d4'], trim:'#a33d3d', pants:'#5a6070', boots:'#3a3548', helmet:['#7f8ea6', '#aab6c8', '#e8edf5'] },
  merchant:{ hair:['#281b14', '#3c2a20', '#5a4030'], shirt:['#2a6b42', '#3f8f5a', '#64b27c'], trim:'#f0e0b0', pants:'#5a4030', beard:'#3c2a20', apron:'#f0e0b0' },
  girl:{ hair:['#c08a28', '#f0c24a', '#ffe28a'], shirt:['#b8543a', '#e87a5a', '#ffa184'], trim:'#ffffff', pants:'#f2c49b', long:true, robe:true },
  man:{ hair:['#1d2530', '#2f3a4a', '#4a586c'], shirt:['#8a6030', '#b8864a', '#d6a868'], trim:'#5a4030', pants:'#3f5a7a', hat:['#a8843c', '#dcbc6a', '#f5dc94'] },
  messenger:{ hair:['#84431e', '#b5622e', '#d98a4c'], shirt:['#1f5a60', '#2f7f86', '#50a3a8'], trim:'#e8dcc0', pants:'#4a4a5a', spiky:true },
  woman:{ hair:['#47261c', '#6a3a2a', '#8c5440'], shirt:['#317676', '#4aa0a0', '#74c2c0'], trim:'#f0e0b0', pants:'#2f6a6a', long:true, robe:true, apron:'#f5ecd8' },
};

// The walking sheet of a person and the size of one frame: the image if there is one, or the smaller code-drawn sheet
export const isPerson = id => id in PEOPLE;
export function personSheet(id) {
  const sheet = getImage('characters/' + id) || SPR[id];
  return { sheet, w:sheet.width / 3, h:sheet.height / 4 };
}

// Things on the map that are events, not scenery. An image assets/scenery/<id>.png of this size replaces the code-drawn one.
export const OBJECT = { w:24, h:30 };
export const objectImage = id => getImage('scenery/' + id) || SPR[id];

export const SPR = {
  ...Object.fromEntries(Object.entries(PEOPLE).map(([id, look]) => [id, person(look)])),
  sign:makeCanvas(24, 30, (R, g) => { R(10, 18, 4, 11, '#7a5230'); R(13, 18, 1, 11, '#5a3a20'); R(2, 4, 20, 15, '#b98652'); R(2, 4, 20, 1, '#d9a86e'); R(2, 18, 20, 1, '#7a5230'); R(5, 8, 13, 1, '#5a3a20'); R(5, 11, 10, 1, '#5a3a20'); R(5, 14, 12, 1, '#5a3a20'); outline(g, 24, 30); }),
  chest:makeCanvas(24, 30, (R, g) => { R(2, 8, 20, 9, '#a5662c'); R(3, 7, 18, 2, '#c98a4a'); R(2, 14, 20, 2, '#7a4a20'); R(2, 17, 20, 11, '#94582a'); R(2, 17, 20, 1, '#c98a4a'); R(2, 22, 20, 1, '#6b4020'); R(2, 27, 20, 1, '#6b4020'); for (const x of [2, 19]) { R(x, 7, 3, 21, '#e0b64a'); R(x + 2, 7, 1, 21, '#a87f2a'); } R(10, 14, 5, 6, '#ffe07a'); R(12, 16, 1, 2, '#5a3417'); outline(g, 24, 30); }),
  'chest-open':makeCanvas(24, 30, (R, g) => { R(2, 4, 20, 9, '#6b4526'); R(3, 5, 18, 6, '#3a2413'); R(2, 4, 20, 2, '#a5662c'); R(2, 13, 20, 5, '#1c1628'); R(4, 14, 16, 2, '#2e2038'); R(2, 17, 20, 11, '#94582a'); R(2, 17, 20, 1, '#c98a4a'); R(2, 22, 20, 1, '#6b4020'); R(2, 27, 20, 1, '#6b4020'); for (const x of [2, 19]) { R(x, 4, 3, 24, '#e0b64a'); R(x + 2, 4, 1, 24, '#a87f2a'); } outline(g, 24, 30); }),
  spring:makeCanvas(24, 30, (R, g) => { disc(R, 12, 21, 10, 6, '#7b7492'); disc(R, 12, 20, 10, 6, '#9d96b2'); disc(R, 12, 20, 7, 4, '#2d7cb0'); disc(R, 12, 20, 5, 2, '#6fe3ff'); R(8, 19, 4, 1, '#ffffff'); R(14, 21, 3, 1, '#ffffff'); for (const [x, y] of [[3, 17], [20, 18], [6, 25], [17, 25]]) R(x, y, 2, 1, '#cfc9de'); outline(g, 24, 30); }),
  crystal:makeCanvas(24, 30, (R, g) => { for (let y = 0; y < 24; y++) { const half = y < 9 ? y + 1 : y < 13 ? 9 : 22 - y; if (half < 1) continue; R(12 - half, 3 + y, half * 2, 1, '#6fb8f0'); R(12 - half, 3 + y, half, 1, '#bff0ff'); R(12 - (half >> 1), 3 + y, half, 1, y < 11 ? '#fdf3cf' : '#8fd8ff'); R(12 + half - 1, 3 + y, 1, 1, '#4a86d0'); } R(9, 7, 2, 7, '#ffffff'); outline(g, 24, 30); }),
};
