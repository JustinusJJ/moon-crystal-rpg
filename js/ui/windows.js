import { W, H, clamp } from '../utils.js';
import { game } from '../state.js';
import { pressed } from '../input.js';
import { sfx } from '../audio.js';
import { ctx, font, write, wrap, panel, caption, sideMenu } from './draw.js';
import { meet } from '../journal.js';
import { getImage } from '../art/images.js';

export const ui = [];   // open windows; the last one receives input
export function untilOk() { return new Promise(done => { const w = { kind:'ok', draw() {}, update() { if (pressed.has('ok')) { close(w); done(); } } }; ui.push(w); }); }
const close = w => ui.splice(ui.indexOf(w), 1);

export function msg(name, text) {
  if (name) meet(name);
  return new Promise(done => {
    const lines = wrap(text, 740); let shown = 0, page = 0;
    const w = { kind:'msg', text,
      update() {
        const total = lines.slice(page, page + 3).join('').length;
        if (shown < total) { shown = pressed.has('ok') ? total : shown + 1; return; }
        if (!pressed.has('ok') && !pressed.has('cancel')) return;
        sfx('cursor');
        if (page + 3 < lines.length) { page += 3; shown = 0; } else { close(w); done(); }
      },
      draw() {
        const portrait = name && getImage('portraits/' + name.toLowerCase().replaceAll(' ', '-'));
        if (portrait) ctx.drawImage(portrait, 24, H - 341, 192, 192);   // stands on the window, behind the name
        panel(8, H - 152, W - 16, 144);
        if (name) { ctx.font = font(22); panel(8, H - 200, ctx.measureText(name).width + 48, 46); write(name, 32, H - 169, { color:'#ffd86b', size:22 }); }
        let left = Math.floor(shown);
        lines.slice(page, page + 3).forEach((l, i) => { write(l.slice(0, Math.max(0, left)), 32, H - 110 + i * 38); left -= l.length; });
        if (left >= 0 && game.ticks % 40 < 25) write('▼', W / 2, H - 14, { size:16, align:'center' });
      } };
    ui.push(w);
  });
}

export function choose(items, o = {}) {
  return new Promise(done => {
    const rows = Math.min(o.rows || 8, items.length), x = o.x ?? 200, y = o.y ?? 100, width = o.w ?? 300;
    const w = { kind:'choose', tag:o.tag, items, index:clamp(o.index || 0, 0, items.length - 1), top:0,
      update() {
        const side = pressed.has('right') - pressed.has('left');
        if (side && o.onSide) return o.onSide(w.index, side);
        const step = (pressed.has('down') || pressed.has('right')) - (pressed.has('up') || pressed.has('left'));
        if (step) { w.index = (w.index + step + items.length) % items.length; sfx('cursor'); }
        w.top = clamp(w.top, w.index - rows + 1, w.index); o.onMove?.(w.index);
        if (pressed.has('ok')) { if (items[w.index].off) sfx('buzz'); else { sfx('ok'); close(w); done(w.index); } }
        else if (pressed.has('cancel') && o.cancel !== false) { sfx('cancel'); close(w); done(-1); }
      },
      draw() {
        if (o.battle) sideMenu(x, y, width, rows * 36 + 24, y + 13 + (w.index - w.top) * 36); else panel(x, y, width, rows * 36 + 24);
        items.slice(w.top, w.top + rows).forEach((it, r) => {
          const i = r + w.top, ry = y + 12 + r * 36;
          if (i === w.index && !o.battle) { ctx.fillStyle = `rgba(150,190,255,${.25 + .12 * Math.sin(game.ticks / 10)})`; ctx.fillRect(x + 10, ry, width - 20, 36); }
          const color = it.off ? '#8a8ca5' : '#fff';
          write(it.label, x + 22, ry + 26, { color }); if (it.right != null) write(it.right, x + width - 22, ry + 26, { color, align:'right' });
        });
        if (o.title) { panel(x, y - 50, width, 48); write(o.title, x + width / 2, y - 18, { size:19, align:'center' }); }
        if (w.top > 0) write('▲', x + width / 2, y + 10, { size:12, align:'center' });
        if (w.top + rows < items.length) write('▼', x + width / 2, y + rows * 36 + 22, { size:12, align:'center' });
        if (o.help && o.battle) caption(items[w.index].text || '');
        else if (o.help) { panel(8, 8, W - 16, 56); write(items[w.index].text || '', 32, 44); }
      } };
    ui.push(w);
  });
}

// Shows a window behind menus while fn runs
export async function withPanel(draw, fn) { const w = { draw }; ui.push(w); try { return await fn(); } finally { close(w); } }
