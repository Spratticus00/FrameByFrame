// Built-in sound effects, and putting sounds on a clock for playing and for the finished movie.
import { tune, plain } from './tune.js';
import on1 from './sounds/on-1.mp3'; import on2 from './sounds/on-2.mp3'; import off1 from './sounds/off-1.mp3'; import off2 from './sounds/off-2.mp3'; import hum1 from './sounds/hum-1.mp3'; import hum2 from './sounds/hum-2.mp3'; import whoosh1 from './sounds/whoosh-1.mp3'; import whoosh2 from './sounds/whoosh-2.mp3'; import sparks from './sounds/sparks.mp3';
import blaster1 from './sounds/blaster-1.mp3'; import blaster2 from './sounds/blaster-2.mp3'; import blaster3 from './sounds/blaster-3.mp3';
import bassDrop from './sounds/bass-drop.mp3'; import pluck from './sounds/cartoon-pluck.mp3'; import exclaim from './sounds/exclamation.mp3'; import huh from './sounds/huh.mp3'; import nope from './sounds/nope.mp3'; import scratch from './sounds/record-scratch.mp3'; import fart from './sounds/fart-1.mp3'; import fart2 from './sounds/fart-2.mp3'; import fart3 from './sounds/fart-3.mp3'; import scream from './sounds/fading-scream.mp3'; import glass from './sounds/glass-breaking.mp3'; import gibberish from './sounds/gibberish.mp3'; import bone from './sounds/bone-crack.mp3'; import wilhelm from './sounds/wilhelm.mp3'; import sheesh from './sounds/sheesh.mp3'; import boom from './sounds/vine-boom.mp3';
export const SR = 44100;
// Each group: heading, then [id, name on the button, name on the timeline, file].
export const GROUPS = [
  ['Lightsaber', [['on1', 'On 1', 'Lightsaber on 1', on1], ['on2', 'On 2', 'Lightsaber on 2', on2], ['off1', 'Off 1', 'Lightsaber off 1', off1], ['off2', 'Off 2', 'Lightsaber off 2', off2], ['hum1', 'Hum 1', 'Lightsaber hum 1', hum1], ['hum2', 'Hum 2', 'Lightsaber hum 2', hum2], ['whoosh1', 'Whoosh 1', 'Whoosh 1', whoosh1], ['whoosh2', 'Whoosh 2', 'Whoosh 2', whoosh2], ['sparks', 'Sparks', 'Sparks', sparks]]],
  ['Blasters', [['blaster1', 'Blaster 1', 'Blaster 1', blaster1], ['blaster2', 'Blaster 2', 'Blaster 2', blaster2], ['blaster3', 'Blaster 3', 'Blaster 3', blaster3]]],
  ['Breaking', [['glass', 'Glass breaking', 'Glass breaking', glass], ['bone', 'Bone crack', 'Bone crack', bone]]],
  ['Funny', [['bassDrop', 'Bass drop', 'Bass drop', bassDrop], ['pluck', 'Cartoon pluck', 'Cartoon pluck', pluck], ['exclaim', 'Exclamation', 'Exclamation', exclaim], ['gibberish', 'Gibberish', 'Gibberish', gibberish], ['huh', 'Huh', 'Huh', huh], ['nope', 'Nope', 'Nope', nope], ['scratch', 'Record scratch', 'Record scratch', scratch], ['fart', 'Fart 1', 'Fart 1', fart], ['fart2', 'Fart 2', 'Fart 2', fart2], ['fart3', 'Fart 3', 'Fart 3', fart3], ['scream', 'Fading scream', 'Fading scream', scream], ['wilhelm', 'Wilhelm', 'Wilhelm', wilhelm], ['sheesh', 'Sheesh', 'Sheesh', sheesh], ['boom', 'Vine boom', 'Vine boom', boom]]],
];
export const FX = Object.fromEntries(GROUPS.flatMap(g => g[1]).map(([id, , name, file]) => [id, [name, file]]));

// Decoding needs no speakers, so it can happen before anything is clicked.
export const decode = async bytes => new OfflineAudioContext(1, 1, SR).decodeAudioData(bytes);
const ready = new Map(), jobs = new Map();
export const idOf = c => c.key || c.fx;
export const got = c => ready.get(idOf(c));
export function buffer(c, getBlob) {
  const id = idOf(c); if (jobs.has(id)) return jobs.get(id);
  const job = (async () => { const b = c.key ? await getBlob(c.key) : FX[c.fx] && new Blob([FX[c.fx][1]]); if (!b) throw new Error('missing sound'); const a = await decode(await b.arrayBuffer()); ready.set(id, a); return a; })();
  jobs.set(id, job); job.catch(() => jobs.delete(id)); return job;
}
// How long a sound lasts at its chosen speed.
export const lasts = c => { const b = got(c); return ((b ? b.duration : .5) - (c.skip || 0)) / (c.speed || 1); };
// The sound as it should be heard, with its speed and pitch applied. Worked out once per setting.
const tuned = new Map();
export function heard(c, getBlob) {
  if (plain(c)) return buffer(c, getBlob).then(buf => ({ buf, skip: c.skip || 0 }));
  const id = [idOf(c), c.skip || 0, c.speed || 1, c.pitch || 0].join('|'); let job = tuned.get(id); if (job) { tuned.delete(id); tuned.set(id, job); return job; }
  job = buffer(c, getBlob).then(async b => {
    const from = Math.round((c.skip || 0) * b.sampleRate), chans = Array.from({ length: b.numberOfChannels }, (_, i) => b.getChannelData(i).subarray(from)), out = await tune(chans, b.sampleRate, c.speed || 1, c.pitch || 0);
    const buf = new OfflineAudioContext(out.length, 1, b.sampleRate).createBuffer(out.length, out[0].length, b.sampleRate); out.forEach((o, i) => buf.copyToChannel(o, i)); return { buf, skip: 0 };
  });
  tuned.set(id, job); job.catch(() => tuned.delete(id)); if (tuned.size > 60) tuned.delete(tuned.keys().next().value); return job;
}
// Where the sound itself starts and ends in a recording, in seconds, or null when there is only quiet.
export function findSound(d, sr) {
  const n = Math.round(sr * STEP), a = []; for (let i = 0; i < d.length; i += n) { let m = 0; for (let j = i; j < Math.min(d.length, i + n); j++) m = Math.max(m, Math.abs(d[j])); a.push(m); }
  const top = a.reduce((x, y) => Math.max(x, y), 0); if (top < .004) return null;
  const hiss = [...a].sort((x, y) => x - y)[Math.floor(a.length * .2)], least = Math.max(top * .05, Math.min(hiss * 2.5, top * .4)); let i = 0, j = a.length - 1; while (a[i] < least) i++; while (a[j] < least) j--;
  return [Math.max(0, i * STEP - .01), Math.min(d.length / sr, (j + 1) * STEP + .08)];
}
// A plain WAV file, which every computer can open.
export function wav(d, sr) {
  const v = new DataView(new ArrayBuffer(44 + d.length * 2)), put = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  put(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, 'data'); v.setUint32(40, d.length * 2, true);
  for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true); return new Blob([v.buffer], { type: 'audio/wav' });
}
// How loud each 5 ms is, for drawing the shape of a sound.
const shapes = new Map(); export const STEP = .005;
export function shape(c) {
  const id = idOf(c), b = got(c); if (!b || shapes.has(id)) return shapes.get(id);
  const n = Math.round(b.sampleRate * STEP), d = b.getChannelData(0), a = new Float32Array(Math.ceil(d.length / n)); let top = .05;
  for (let i = 0; i < a.length; i++) { let m = 0; for (let j = i * n, e = Math.min(d.length, j + n); j < e; j += 2) { const v = Math.abs(d[j]); if (v > m) m = v; } a[i] = m; if (m > top) top = m; }
  for (let i = 0; i < a.length; i++) a[i] /= top; shapes.set(id, a); return a;
}
const CURVE = Float32Array.from({ length: 2049 }, (_, i) => { const x = i / 1024 - 1, a = Math.abs(x); return Math.sign(x) * (a < .7 ? a : .7 + .24 * Math.tanh((a - .7) / .24)); });
// Puts sounds on a live or an offline audio clock. items: [{ buf, skip, at, len, vol }] in seconds; t0 is when the movie's first moment falls on that clock.
// Sounds already under way join in at the right place, so playing can start in the middle.
export function schedule(ctx, items, t0, total) {
  const out = ctx.createDynamicsCompressor(); out.threshold.value = -4; out.knee.value = 2; out.ratio.value = 20; out.attack.value = .002; out.release.value = .15;
  const level = ctx.createGain(), soft = ctx.createWaveShaper(); level.gain.value = .74; soft.curve = CURVE; out.connect(level); level.connect(soft); soft.connect(ctx.destination); // several loud sounds at once are rounded off instead of crackling
  const src = []; const now = ctx.currentTime;
  for (const x of items) {
    const end = Math.min(total, x.at + x.len), full = x.buf.duration - x.skip, late = Math.max(0, now - (t0 + x.at)), left = end - x.at - late; if (left <= .002) continue;
    const s = ctx.createBufferSource(), g = ctx.createGain(), from = t0 + x.at + late, fade = Math.min(.03, left / 2); s.buffer = x.buf; s.connect(g); g.connect(out);
    g.gain.setValueAtTime(x.vol, from); if (end - x.at < full - .001) { g.gain.setValueAtTime(x.vol, from + left - fade); g.gain.linearRampToValueAtTime(0, from + left); } // cut short: a tiny fade avoids a click
    s.start(from, x.skip + late, left); src.push(s);
  }
  return () => { src.forEach(s => { try { s.stop(); } catch (e) { } }); setTimeout(() => soft.disconnect(), 50); };
}
