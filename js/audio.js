import { loudness } from './settings.js';

export let audio = null, musicOutput = null;
let output = null, soundOutput = null;   // music and sounds have their own volume, and go through output, so mute works on both
let muted = false;

// Browsers only allow sound after a key press, so this runs on the first one
export function startAudio() {
  if (audio || typeof AudioContext === 'undefined') return;
  audio = new AudioContext(); output = audio.createGain(); output.connect(audio.destination); output.gain.value = muted ? 0 : 1;
  musicOutput = audio.createGain(); musicOutput.connect(output); soundOutput = audio.createGain(); soundOutput.connect(output); applyVolume();
}
export function applyVolume() { if (audio) { musicOutput.gain.value = loudness('music'); soundOutput.gain.value = loudness('sound'); } }
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; if (output) output.gain.value = muted ? 0 : 1; }

const SOUNDS = { cursor:[[660],.04], ok:[[660,880],.05], cancel:[[440,330],.05], buzz:[[140,140],.07], hit:[[220,110],.06,'sawtooth'],
  hurt:[[160,90],.08,'sawtooth'], magic:[[500,750,1000,1300],.05,'triangle'], heal:[[523,659,784,1047],.08,'sine'], item:[[659,784,1047],.08],
  level:[[523,523,659,784,1047],.1], encounter:[[300,450,300,600],.07,'sawtooth'], door:[[200,260],.06], win:[[523,659,784,659,1047],.12], lose:[[392,330,262,196],.2] };

export function sfx(id) {
  if (!audio) return;
  const [notes, len, type = 'square'] = SOUNDS[id];
  notes.forEach((f, i) => {
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + i * len;
    o.type = type; o.frequency.value = f; v.gain.setValueAtTime(.05, t); v.gain.exponentialRampToValueAtTime(.001, t + len * 1.6);
    o.connect(v).connect(soundOutput); o.start(t); o.stop(t + len * 1.7);
  });
}
