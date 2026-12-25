// Minimal stand-ins for the browser, so the game can run in Node.
// The fake canvas rejects bad drawing calls such as NaN positions or "undefined" in text.
function fakeContext() {
  const real = {
    measureText:text => ({ width:text.length * 11 }),
    getImageData:(x, y, w, h) => ({ data:new Uint8ClampedArray(w * h * 4) }),
    createLinearGradient:() => ({ addColorStop() {} }),
    createRadialGradient:() => ({ addColorStop() {} }),
  };
  return new Proxy(real, { get:(target, key) => key in target ? target[key] : (...args) => {
    const bad = args.some(a => a === undefined || (typeof a === 'number' && !Number.isFinite(a)) || /NaN|undefined/.test(String(a)));
    if (bad) throw new Error(`Bad drawing call: ${String(key)}(${args.map(String).join(', ')})`);
  } });
}

export function browserStubs() {
  const store = {}, canvas = () => ({ getContext:fakeContext, style:{}, width:0, clientWidth:0 });
  return {
    addEventListener() {}, devicePixelRatio:1, requestAnimationFrame() {},
    Image:class { width = 96; height = 96; set src(path) { this.path = path; queueMicrotask(() => this.onload()); } },
    document:{ getElementById:canvas, createElement:canvas },
    localStorage:{ getItem:key => store[key] ?? null, setItem:(key, value) => { store[key] = String(value); }, removeItem:key => { delete store[key]; } },
  };
}

// Repeatable random numbers
export function seededRandom(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
