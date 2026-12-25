// Checks the song data and plays every song through a fake sound system with a clock we control.
import assert from 'node:assert/strict';

const clock = { now:0 };
let started = null, master = null;   // what the game has played, while recording

export class FakeAudio {
  constructor() { this.sampleRate = 8000; this.destination = {}; }
  get currentTime() { return clock.now; }
  createGain() {
    const check = (value, time = 0) => assert.ok(Number.isFinite(value) && Number.isFinite(time), 'bad volume change');
    const node = { gain:{ value:1, setValueAtTime:check, linearRampToValueAtTime:check, exponentialRampToValueAtTime:(v, t) => { check(v, t); assert.ok(v > 0); } }, connect:to => to };
    master ||= node; return node;
  }
  source() { const s = { frequency:{ value:0 }, connect:to => to, start:t => { s.from = t; started?.push(s); }, stop:t => { s.to = t; assert.ok(t > s.from, 'note has no length'); } }; return s; }
  createOscillator() { return this.source(); }
  createBufferSource() { return this.source(); }
  createBuffer(channels, length) { const data = new Float32Array(length); return { getChannelData:() => data }; }
}

export function checkMusic({ game, SONGS, updateMusic, parseNotes, noteFrequency, startAudio, toggleMute }) {
  assert.equal(noteFrequency('A4'), 440); assert.equal(Math.round(noteFrequency('C4')), 262); assert.equal(noteFrequency('A#3'), noteFrequency('Bb3'));
  startAudio();
  const before = { ...game };
  for (const [id, song] of Object.entries(SONGS)) {
    const parts = song.parts.map(p => parseNotes(p.notes)), lengths = parts.map(notes => notes.reduce((sum, n) => sum + n.steps, 0));
    const longest = Math.max(...lengths);
    assert.ok(longest % 8 === 0 && lengths.every(l => longest % l === 0), `${id}: parts do not line up (${lengths})`);
    // Each bar must be filled exactly, so a wrong note length is easy to find
    parts.forEach((notes, p) => { let at = 0; for (const n of notes) { assert.ok(at % 8 + n.steps <= 8, `${id}, part ${p + 1}: a note crosses the end of bar ${Math.floor(at / 8) + 1}`); at += n.steps; } });

    // Two full loops must play every note of every part
    game.scene = 'battle'; game.battle = { song:null }; updateMusic(); game.battle = { song:id }; started = [];
    const from = clock.now, end = from + .1 + 2 * longest * 30 / song.bpm;
    while (clock.now < end - .25) { updateMusic(); clock.now += 1 / 60; }
    const played = started.filter(s => s.from < end - 1e-6).length;
    const expected = parts.reduce((sum, notes, p) => sum + notes.filter(n => n.frequency || n.drum).length * 2 * longest / lengths[p], 0);
    assert.equal(played, expected, `${id}: wrong number of notes played`);
  }
  // Silence when no song is wanted, and no burst of notes after the tab was in the background
  game.battle = { song:null }; updateMusic(); started = []; clock.now += 5; updateMusic(); assert.equal(started.length, 0);
  game.battle = { song:'battle' }; updateMusic(); clock.now += 60; started = []; updateMusic(); assert.ok(started.length < 10, 'too many notes at once');
  toggleMute(); assert.equal(master.gain.value, 0); toggleMute(); assert.equal(master.gain.value, 1);
  started = null; Object.assign(game, before);
}
