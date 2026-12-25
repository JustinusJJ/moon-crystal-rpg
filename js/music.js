import { game } from './state.js';
import { audio, musicOutput } from './audio.js';
import { SONGS } from './data/songs.js';
import { MAPS } from './maps/index.js';

const LOOKAHEAD = .2;   // seconds of music handed to the browser in advance
const SEMITONES = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
let current = null, volume = null, noise = null;
let parts = [];         // the playing song: { notes, index, time, wave, volume, step }

export function noteFrequency(name) {
  const [, letter, sign, octave] = name.match(/^([A-G])([#b]?)(\d)$/);
  const semitone = SEMITONES[letter] + (sign === '#') - (sign === 'b') + (Number(octave) + 1) * 12;
  return 440 * 2 ** ((semitone - 69) / 12);
}

// 'C4/3' becomes { steps:3, frequency }. Rests have neither a frequency nor a drum.
export const parseNotes = text => text.trim().split(/\s+/).map(token => {
  const [name, steps = 1] = token.split('/');
  return { steps:Number(steps), drum:name === 'x', frequency:'-x'.includes(name) ? 0 : noteFrequency(name) };
});

function wantedSong() {
  if (game.battle && game.scene === 'battle') return game.battle.song;
  return game.scene === 'map' && game.state ? MAPS[game.state.map].music : null;
}

function startSong(id) {
  const now = audio.currentTime;
  if (volume) { volume.gain.setValueAtTime(1, now); volume.gain.linearRampToValueAtTime(0, now + .3); }   // fade out the old song
  current = id; parts = []; volume = null;
  if (!id) return;
  volume = audio.createGain(); volume.connect(musicOutput);
  parts = SONGS[id].parts.map(p => ({ ...p, notes:parseNotes(p.notes), index:0, time:now + .1, step:30 / SONGS[id].bpm }));
}

function playNote(part, note, start, length) {
  const gain = audio.createGain(), end = start + length * .95;
  let source;
  if (note.drum) {
    source = audio.createBufferSource(); source.buffer = noise ||= makeNoise();
    gain.gain.setValueAtTime(part.volume, start); gain.gain.exponentialRampToValueAtTime(.0001, start + .06);
  } else {
    source = audio.createOscillator(); source.type = part.wave; source.frequency.value = note.frequency;
    gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(part.volume, start + .015);
    gain.gain.linearRampToValueAtTime(part.volume * .5, Math.max(start + .02, end - .04)); gain.gain.linearRampToValueAtTime(0, end);
  }
  source.connect(gain).connect(volume); source.start(start); source.stop(note.drum ? start + .07 : end);
}

function makeNoise() {
  const buffer = audio.createBuffer(1, audio.sampleRate / 10, audio.sampleRate), data = buffer.getChannelData(0);
  let seed = 1; for (let i = 0; i < data.length; i++) { seed = seed * 16807 % 2147483647; data[i] = seed / 1073741824 - 1; }
  return buffer;
}

// Called every tick: switches songs when the scene changes, and schedules the next notes
export function updateMusic() {
  if (!audio) return;
  const wanted = wantedSong() || null;
  if (wanted !== current) startSong(wanted);
  const now = audio.currentTime;
  for (const part of parts) while (part.time < now + LOOKAHEAD) {
    const note = part.notes[part.index], length = note.steps * part.step;
    // Notes missed while the tab was in the background are skipped, which keeps the parts together
    if ((note.frequency || note.drum) && part.time >= now) playNote(part, note, part.time, length);
    part.time += length; part.index = (part.index + 1) % part.notes.length;
  }
}
