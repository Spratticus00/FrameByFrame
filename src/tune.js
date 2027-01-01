// Changes how fast a sound plays and how high it sounds, each without affecting the other.
// Stretching overlaps short slices of the sound (WSOLA), sliding each one a little so its waves line up with the slice before it. Pitch is then changed by resampling.
const rest = () => new Promise(r => setTimeout(r));
export const plain = c => (c.speed || 1) === 1 && !c.pitch;
export async function tune(chans, sr, speed, semis) {
  const rate = 2 ** (semis / 12), long = await stretch(chans, sr, rate / speed);
  return Math.abs(rate - 1) < 1e-6 ? long : resample(long, rate);
}
async function stretch(chans, sr, a) {
  if (Math.abs(a - 1) < 1e-6) return chans;
  const n = chans[0].length, H = Math.round(sr * .02), N = 2 * H, S = Math.round(sr * .012), len = Math.max(1, Math.round(n * a)), win = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N));
  const mono = new Float32Array(n + 2 * N + 2 * S); for (const c of chans) for (let i = 0; i < n; i++) mono[i] += c[i];
  const out = chans.map(() => new Float32Array(len + N)); let prev = 0, t0 = performance.now();
  // How well the slice at q continues from the slice at r. `skip` samples are left out for speed.
  const match = (q, r, skip) => { let s = 0, e = 1e-9; for (let i = 0; i < N; i += skip) { const v = mono[q + i]; s += v * mono[r + i]; e += v * v; } return s / Math.sqrt(e); };
  for (let k = 0; k * H < len; k++) {
    let at = Math.min(n, Math.round(k * H / a));
    if (k) {
      const r = Math.min(n, prev + H), lo = Math.max(0, at - S), hi = Math.min(n, at + S); let best = at, top = -Infinity;
      for (let q = lo; q <= hi; q += 6) { const m = match(q, r, 8); if (m > top) { top = m; best = q; } }
      const mid = best; top = -Infinity; for (let q = Math.max(lo, mid - 6); q <= Math.min(hi, mid + 6); q++) { const m = match(q, r, 3); if (m > top) { top = m; best = q; } } at = best;
    }
    prev = at; chans.forEach((c, j) => { const o = out[j], b = k * H; for (let i = 0; i < N && at + i < n; i++) o[b + i] += c[at + i] * (!k && i < H ? 1 : win[i]); }); // the first slice starts at full strength, so a bang keeps its bang
    if (performance.now() - t0 > 30) { await rest(); t0 = performance.now(); }
  }
  return out.map(o => o.subarray(0, len));
}
async function resample(chans, rate) {
  const n = chans[0].length, len = Math.max(1, Math.round(n / rate)), cut = Math.min(1, 1 / rate) * .96, half = Math.ceil(12 / cut), R = 512, tab = new Float32Array(half * R + 2);
  for (let i = 0; i < tab.length; i++) { const x = i / R, y = Math.PI * x * cut; tab[i] = x >= half ? 0 : cut * (y ? Math.sin(y) / y : 1) * (.5 + .5 * Math.cos(Math.PI * x / half)); }
  const out = [];
  for (const c of chans) {
    const o = new Float32Array(len); let t0 = performance.now();
    for (let i = 0; i < len; i++) { const x = i * rate, a = Math.max(0, Math.ceil(x - half)), b = Math.min(n - 1, Math.floor(x + half)); let s = 0; for (let k = a; k <= b; k++) s += c[k] * tab[(Math.abs(k - x) * R + .5) | 0]; o[i] = s; if (!(i & 8191) && performance.now() - t0 > 30) { await rest(); t0 = performance.now(); } }
    out.push(o);
  }
  return out;
}
