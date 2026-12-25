import { W, H, clamp } from '../utils.js';
import { game } from '../state.js';
import { pressed } from '../input.js';
import { sfx } from '../audio.js';
import { ctx, wrap } from './draw.js';
import { ui } from './windows.js';

// The Journal's open book. The left page is a list, and the right page shows the chosen entry.
export const PAGE = { left:62, right:436, width:316, top:66 };
export const INK = '#3d2b20', FADED = '#8d7558', RED = '#a8402c', PURPLE = '#7a3f96';
const ROWS = 12, ROW = 34;
const inkFont = (size, style = '') => `${style} ${size}px Georgia, "Times New Roman", serif`;

export function ink(text, x, y, { color = INK, size = 20, style = '', align = 'left' } = {}) {
  ctx.font = inkFont(size, style); ctx.textAlign = align; ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.textAlign = 'left';
}

// Writes paragraphs down the right page and returns the y below them. A paragraph is a text, or { by:'mira', text }.
export function inkNotes(notes, y, x = PAGE.right) {
  for (const note of notes) {
    const scribble = note.by === 'mira', size = 18;
    for (const line of wrap(note.text || note, PAGE.width - (scribble ? 28 : 0), inkFont(size, scribble ? 'italic' : ''))) {
      ink(line, x + (scribble ? 28 : 0), y, { size, style:scribble ? 'italic' : '', color:scribble ? PURPLE : INK }); y += 25;
    }
    y += 12;
  }
  return y;
}

function drawBook() {
  ctx.fillStyle = 'rgba(4,5,20,.82)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#4a2a1c'; ctx.beginPath(); ctx.roundRect(24, 20, W - 48, H - 40, 10); ctx.fill(); ctx.strokeStyle = '#2a1610'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#d8c49a'; ctx.fillRect(38, 34, W - 76, H - 66);
  ctx.fillStyle = '#efe2c0'; ctx.fillRect(40, 30, W / 2 - 41, H - 66); ctx.fillRect(W / 2 + 1, 30, W / 2 - 41, H - 66);
  const g = ctx.createLinearGradient(W / 2 - 46, 0, W / 2 + 46, 0); g.addColorStop(0, 'rgba(90,60,30,0)'); g.addColorStop(.5, 'rgba(70,45,25,.5)'); g.addColorStop(1, 'rgba(90,60,30,0)');
  ctx.fillStyle = g; ctx.fillRect(W / 2 - 46, 30, 92, H - 66);
}

// tabs: [{ label, items }] with items { label, isNew, off }. draw(item) fills the right page. canPick: confirm returns the item.
// Returns the chosen item, or null when the book is closed.
export function openBook({ tag, title, tabs, draw, onShow, canPick, index = 0 }) {
  return new Promise(done => {
    const w = { kind:'choose', tag, tab:0, index, top:0, get items() { return tabs[w.tab].items; },
      update() {
        const down = pressed.has('down') - pressed.has('up'), side = pressed.has('right') - pressed.has('left');
        if (down && w.items.length > 1) { w.index = (w.index + down + w.items.length) % w.items.length; sfx('cursor'); show(); }
        else if (side && tabs.length > 1) { w.tab = (w.tab + side + tabs.length) % tabs.length; w.index = 0; sfx('cursor'); show(); }
        else if (pressed.has('ok') && canPick && w.items.length) { if (w.items[w.index].off) sfx('buzz'); else { sfx('ok'); close(w.items[w.index]); } }
        else if (pressed.has('cancel')) { sfx('cancel'); close(null); }
      },
      draw() {
        drawBook(); w.top = clamp(w.top, w.index - ROWS + 1, w.index);
        ink(title, PAGE.left, PAGE.top + 6, { size:28, style:'bold' });
        let y = PAGE.top + 48;
        if (tabs.length > 1) {
          let x = PAGE.left;
          tabs.forEach((t, i) => { const text = `${t.label} (${t.items.length})`; ink(text, x, y, { size:18, style:i === w.tab ? 'bold' : '', color:i === w.tab ? RED : FADED }); const width = ctx.measureText(text).width; if (i === w.tab) { ctx.fillStyle = RED; ctx.fillRect(x, y + 6, width, 2); } x += width + 26; });
          ink('◄ ►', PAGE.left + PAGE.width, y, { size:14, color:FADED, align:'right' }); y += 38;
        }
        if (!w.items.length) return ink('Nothing here yet.', PAGE.left, y, { color:FADED, style:'italic' });
        w.items.slice(w.top, w.top + ROWS).forEach((it, r) => {
          const chosen = r + w.top === w.index, ry = y + r * ROW;
          if (chosen) { ctx.fillStyle = `rgba(168,120,60,${.26 + .08 * Math.sin(game.ticks / 10)})`; ctx.fillRect(PAGE.left - 10, ry - 22, PAGE.width + 20, 31); }
          ink(it.label, PAGE.left, ry, { color:it.off ? FADED : INK, style:chosen ? 'bold' : '' });
          if (it.isNew) ink('new', PAGE.left + PAGE.width, ry, { size:15, color:RED, style:'italic', align:'right' });
        });
        draw(w.items[w.index]);
      } };
    const show = () => { if (w.items.length) onShow?.(w.items[w.index]); };
    const close = item => { ui.splice(ui.indexOf(w), 1); done(item); };
    ui.push(w); show();
  });
}
