import { placed, shade } from './match.js';
// Pictures: green screen, backdrops, drawings, stickers and title cards.
const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const rng = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
export function fit(g, img, W, H, cover) {
  const w = img.width, h = img.height, k = (cover ? Math.max : Math.min)(W / w, H / h);
  g.drawImage(img, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k);
}

export const SCENES = {
  space: ['Space', (g, W, H) => {
    g.fillStyle = '#10143a'; g.fillRect(0, 0, W, H); const r = rng(4);
    g.fillStyle = '#23205c'; circ(g, W * .2, H * 1.1, H * .7); g.fillStyle = '#fff';
    for (let i = 0; i < 150; i++) { g.globalAlpha = .35 + r() * .65; circ(g, r() * W, r() * H, H * (.001 + r() * r() * .005)); } g.globalAlpha = 1;
    g.fillStyle = '#f08a4b'; circ(g, W * .78, H * .3, H * .16); g.save(); g.beginPath(); g.arc(W * .78, H * .3, H * .16, 0, TAU); g.clip();
    g.fillStyle = '#d96a35'; g.fillRect(0, H * .27, W, H * .035); g.fillRect(0, H * .37, W, H * .05); g.restore();
    g.strokeStyle = '#ffd9a0'; g.lineWidth = H * .016; g.beginPath(); g.ellipse(W * .78, H * .3, H * .27, H * .055, -.3, -.35, Math.PI + .35); g.stroke();
    g.fillStyle = '#b9bdd8'; g.beginPath(); g.ellipse(W * .5, H * 1.12, W * .8, H * .34, 0, 0, TAU); g.fill();
    g.fillStyle = '#9599bd'; for (const [x, y, s] of [[.2, .9, .05], [.42, .86, .03], [.63, .93, .06], [.85, .92, .035]]) { g.beginPath(); g.ellipse(W * x, H * y, W * s, H * s * .5, 0, 0, TAU); g.fill(); }
  }],
  sea: ['Under the sea', (g, W, H) => {
    const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#4fc6d9'); s.addColorStop(1, '#0c4a78'); g.fillStyle = s; g.fillRect(0, 0, W, H); const r = rng(9);
    g.fillStyle = 'rgba(255,255,255,.09)'; for (let i = 0; i < 5; i++) { const x = W * (.05 + i * .22); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + W * .08, 0); g.lineTo(x + W * .02, H); g.lineTo(x - W * .16, H); g.fill(); }
    g.fillStyle = '#0a3c63'; g.beginPath(); g.moveTo(0, H * .8); for (let x = 0; x <= 10; x++) g.lineTo(W * x / 10, H * (.68 + .12 * Math.sin(x * 1.9))); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    g.fillStyle = '#e8cf92'; g.beginPath(); g.moveTo(0, H * .88); g.quadraticCurveTo(W * .3, H * .8, W * .55, H * .88); g.quadraticCurveTo(W * .8, H * .95, W, H * .86); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    g.lineCap = 'round'; for (const [x, h, c] of [[.07, .5, '#2f9e6b'], [.11, .35, '#46b87f'], [.9, .45, '#2f9e6b'], [.94, .6, '#46b87f']]) { g.strokeStyle = c; g.lineWidth = H * .025; g.beginPath(); for (let k = 0; k <= 20; k++) g.lineTo(W * x + Math.sin(k * .8) * H * .02, H * (.92 - h * k / 20)); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = H * .004; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(r() * W, r() * H * .8, H * (.005 + r() * .014), 0, TAU); g.stroke(); }
  }],
  jungle: ['Jungle', (g, W, H) => {
    g.fillStyle = '#bfe3a0'; g.fillRect(0, 0, W, H); g.fillStyle = '#e7f3b2'; circ(g, W * .5, H * .4, H * .42);
    const leaf = (x, y, l, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .32, l, 0); g.quadraticCurveTo(l * .5, l * .32, 0, 0); g.fill(); g.strokeStyle = 'rgba(0,40,20,.25)'; g.lineWidth = l * .015; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .92, 0); g.stroke(); g.restore(); };
    g.fillStyle = '#7fbf73'; for (let i = 0; i < 8; i++) g.fillRect(W * (.03 + i * .135), 0, W * .022, H);
    g.fillStyle = '#6a4a2c'; g.fillRect(W * .1, 0, W * .05, H); g.fillRect(W * .85, 0, W * .06, H);
    g.fillStyle = '#4c8f45'; g.beginPath(); g.ellipse(W * .5, H * 1.05, W * .75, H * .25, 0, 0, TAU); g.fill();
    for (let i = 0; i < 11; i++) { const c = ['#1f6b3c', '#2d8a4e', '#3da35d'][i % 3]; leaf(0, H * (i * .11 - .05), H * .42, -.6 + i * .13, c); leaf(W, H * (i * .11 - .05), H * .42, Math.PI + .6 - i * .13, c); leaf(W * i / 10, 0, H * .3, 1.2 + (i % 3) * .4, c); }
  }],
  city: ['City', (g, W, H) => {
    const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#ffb35c'); s.addColorStop(.7, '#ff7a6b'); g.fillStyle = s; g.fillRect(0, 0, W, H); g.fillStyle = '#ffe9a8'; circ(g, W * .68, H * .45, H * .15);
    const r = rng(21);
    for (const [c, base, lit] of [['#b9506e', .62, 0], ['#5a2c5e', .78, 1]]) for (let x = -W * .02; x < W;) {
      const w = W * (.06 + r() * .07), top = H * (base - r() * .36); g.fillStyle = c; g.fillRect(x, top, w + 1, H); if (r() > .6) g.fillRect(x + w * .45, top - H * .07, w * .08, H * .08);
      if (lit) { g.fillStyle = '#ffd66b'; for (let y = top + H * .03; y < H * .84; y += H * .05) for (let k = 0; k < 3; k++) if (r() > .4) g.fillRect(x + w * (.16 + k * .26), y, w * .14, H * .024); } x += w;
    }
    g.fillStyle = '#33203f'; g.fillRect(0, H * .86, W, H); g.fillStyle = '#ffe9a8'; for (let i = 0; i < 9; i++) g.fillRect(W * (i / 9 + .02), H * .925, W * .06, H * .012);
  }],
};
const sceneCache = {};
export function scene(id, W, H) {
  const k = id + W + 'x' + H; if (sceneCache[k]) return sceneCache[k];
  const c = canvas(W, H); (SCENES[id] || SCENES.space)[1](c.getContext('2d'), W, H);
  if (Object.keys(sceneCache).length > 12) for (const x in sceneCache) delete sceneCache[x];
  return sceneCache[k] = c;
}

// Clears only the picked color. Each pixel's tint is measured relative to its own brightness, so what counts is which color it is
// and how strong that color is, not how bright it is. White, gray and black have almost no color of their own and always stay.
let kc;
export function cutout(img, W, H, gs) {
  if (!kc || kc.width !== W || kc.height !== H) kc = canvas(W, H);
  const g = kc.getContext('2d', { willReadFrequently: true }); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); fit(g, img, W, H);
  const d = g.getImageData(0, 0, W, H), a = d.data, [kr, kg, kb] = gs.key, t = gs.tol / 100;
  const CB = (r, g, b) => -.169 * r - .331 * g + .5 * b, CR = (r, g, b) => .5 * r - .419 * g - .081 * b, floor = Math.max(36, Math.max(kr, kg, kb) * .48), light = (r, g, b) => Math.max(r, g, b, floor); // very dark pixels have unreliable color, so they count as less colorful
  const kl = light(kr, kg, kb), X = CB(kr, kg, kb) / kl, Y = CR(kr, kg, kb) / kl, len = X * X + Y * Y || 1e-6, m = kg >= kb && kg >= kr ? 1 : kb >= kr ? 2 : 0, m1 = (m + 1) % 3, m2 = (m + 2) % 3;
  // Strength 1 means as colorful as the sheet, 0 means no color. The slider lowers the strength needed and widens the range of similar colors, but never reaches down to white.
  const full = .8 - .48 * t, none = full - .15, a0 = Math.tan((14 + 24 * t) * Math.PI / 180), a1 = Math.tan((25 + 27 * t) * Math.PI / 180);
  for (let i = 0; i < a.length; i += 4) {
    const r = a[i], gg = a[i + 1], b = a[i + 2], l = light(r, gg, b), x = CB(r, gg, b) / l, y = CR(r, gg, b) / l, s = (x * X + y * Y) / len; if (s <= .02) continue;
    const off = Math.abs(x * Y - y * X) / len / s; let clear = 0; // `off` is how far the hue is from the sheet's
    if (s > none && off < a1) { clear = Math.min(1, (s - none) / .15) * Math.min(1, (a1 - off) / (a1 - a0)); if (clear >= 1) { a[i + 3] = 0; continue; } a[i + 3] = 255 * (1 - clear); }
    // Takes the sheet's reflected tint off edges and off nearly colorless things. Clearly colored things keep their color.
    const wash = clear > 0 ? 1 : off < a1 ? clamp((.24 - s) / .08, 0, 1) : 0, o = a[i + m1] > a[i + m2] ? a[i + m1] : a[i + m2]; if (wash && a[i + m] > o) a[i + m] += (o - a[i + m]) * wash;
  }
  g.putImageData(d, 0, 0); return kc;
}

// Ready-made stickers from an early version. They can't be placed any more, but movies that already have one still show it.
const OLD = {
  eyes: ['Googly eyes', (g, s) => { for (const x of [-.55, .55]) { g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = s * .06; g.beginPath(); g.arc(x * s, 0, s * .5, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#111'; circ(g, x * s + s * .12, s * .14, s * .24); g.fillStyle = '#fff'; circ(g, x * s + s * .05, s * .06, s * .07); } }],
  smile: ['Smile', (g, s) => { g.fillStyle = '#7a1626'; g.strokeStyle = '#111'; g.lineWidth = s * .07; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-s, -s * .2); g.quadraticCurveTo(0, s * 1.4, s, -s * .2); g.closePath(); g.save(); g.fill(); g.clip(); g.fillStyle = '#fff'; g.fillRect(-s, -s * .3, s * 2, s * .32); g.fillStyle = '#ff7e8c'; circ(g, 0, s * .72, s * .36); g.restore(); g.stroke(); }],
  angry: ['Angry brows', (g, s) => { g.strokeStyle = '#111'; g.lineWidth = s * .24; g.lineCap = 'round'; for (const x of [-1, 1]) { g.beginPath(); g.moveTo(x * s, -s * .32); g.lineTo(x * s * .25, s * .2); g.stroke(); } }],
  tash: ['Moustache', (g, s) => { g.fillStyle = '#3b2416'; for (const x of [-1, 1]) { g.beginPath(); g.moveTo(0, -s * .12); g.bezierCurveTo(x * s * .5, -s * .5, x * s * .8, s * .2, x * s * 1.2, -s * .25); g.bezierCurveTo(x * s * 1.05, s * .55, x * s * .3, s * .5, 0, s * .2); g.fill(); } }],
  boom: ['Boom', (g, s) => { for (const [k, c] of [[1.25, '#e23d1f'], [.9, '#ff9d1e'], [.5, '#fff3a6']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 24; i++) { const r = s * k * (i % 2 ? .62 : .86 + .22 * Math.sin(i * 2.3)); g.lineTo(Math.cos(i * TAU / 24) * r, Math.sin(i * TAU / 24) * r); } g.fill(); } }],
  star: ['Star', (g, s) => { g.fillStyle = '#ffd23f'; g.strokeStyle = '#b97700'; g.lineWidth = s * .08; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .45 : s; g.lineTo(Math.sin(i * TAU / 10) * r, -Math.cos(i * TAU / 10) * r); } g.closePath(); g.fill(); g.stroke(); }],
};
// Pen lines, stickers, erasing and bringing back, in the order they were made. `whole` is the drawing without this page's erasing,
// which is what "bring back" restores. A 'page' mark means: everything so far came from the page before.
const main = {}, inner = {};
// The same drawing with nothing see-through (`al` is how solid a stroke is, left out when it is fully solid). Used wherever the shape matters and not the look.
export const solid = list => (list || []).some(s => s.al || s.x) ? list.map(({ al, ...s }) => s.x ? { ...s, x: solid(s.x) } : s) : list || [];
export function strokes(g, list, W, H) { if (list && list.length) g.drawImage(layer(list, W, H, main), 0, 0); }
// `u` holds the working canvases. A sticker is drawn with its own set, because it is drawn while a page is being drawn.
function layer(list, W, H, u) {
  const c = (u.ink = sized(u.ink, W, H)).getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
  const mends = list.some(s => s.t === 'mend'); let w; if (mends) { u.whole = sized(u.whole, W, H); u.patch = sized(u.patch, W, H); w = u.whole.getContext('2d'); w.globalCompositeOperation = 'source-over'; w.clearRect(0, 0, W, H); }
  for (const s of list) {
    if (s.x || s.al && s.t !== 'fill') { // drawn by itself first: a moved drawing brings its own erasing along, and a see-through line must not darken where it crosses itself
      const { x = [], al = 1, ...bare } = s, put = (to, l) => { to.globalAlpha = al; to.drawImage(layer(l, W, H, own), 0, 0); to.globalAlpha = 1; }, own = u.own = u.own || {}; if (mends) { const k = x.map(v => v.t).lastIndexOf('page'); put(w, [bare, ...x.filter((v, i) => i < k || v.t !== 'erase' && v.t !== 'mend')]); } put(c, [bare, ...x]);
    } else if (s.t === 'page') { if (mends) { w.clearRect(0, 0, W, H); w.drawImage(u.ink, 0, 0); } }
    else if (s.t === 'erase') brush(c, { ...s, t: 'back' }, W, H);
    else if (s.t === 'mend') {
      const m = u.patch.getContext('2d'); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, W, H); brush(m, { ...s, t: 'out' }, W, H); m.globalCompositeOperation = 'source-in'; m.drawImage(u.whole, 0, 0);
      brush(c, { ...s, t: 'back' }, W, H); c.globalCompositeOperation = 'lighter'; c.drawImage(u.patch, 0, 0); c.globalCompositeOperation = 'source-over';
    } else { const put = s.t === 'fill' ? pour : line; put(c, s, W, H); if (mends) put(w, s, W, H); }
  }
  return u.ink;
}

// The fill bucket. A fill is kept as the outline of its area (s.r, in ten-thousandths of the picture), worked out once when it is made,
// so it looks the same at every size. It goes behind the lines around it and reaches a little under them, so no gap shows at their soft edges.
// Fills marked `m` change the color of what is already there instead.
function pour(c, s, W, H) {
  c.save(); c.globalAlpha = s.al || 1; c.globalCompositeOperation = s.m ? 'source-atop' : s.o ? 'source-over' : 'destination-over'; c.fillStyle = s.c; c.beginPath();
  for (const r of s.r) { for (let i = 0; i < r.length; i += 2) c[i ? 'lineTo' : 'moveTo'](r[i] * W / 1e4, r[i + 1] * H / 1e4); c.closePath(); } c.fill('evenodd'); c.restore();
}
const pail = {};
// Fills the area at x, y in a drawing, like a paint program: everything joined to that spot that has the same color. Only the drawing counts, never the photo or paper.
// Changes `list` and returns true, or returns false when there is nothing to change.
export function bucket(list, x, y, a, color, al) {
  const H = 1080, W = Math.round(H * a); if (!pail.ink || pail.ink.width !== W) { pail.ink = canvas(W, H); pail.ink.getContext('2d', { willReadFrequently: true }); }
  const read = l => layer(solid(l), W, H, pail).getContext('2d').getImageData(0, 0, W, H).data, d = read(list), X = clamp(Math.floor(x * W), 0, W - 1), Y = clamp(Math.floor(y * H), 0, H - 1), at = Y * W + X, k = at * 4;
  const clear = d[k + 3] < 128, [r0, g0, b0] = [d[k], d[k + 1], d[k + 2]], same = i => { i *= 4; return clear ? d[i + 3] < 128 : d[i + 3] >= 128 && Math.abs(d[i] - r0) < 32 && Math.abs(d[i + 1] - g0) < 32 && Math.abs(d[i + 2] - b0) < 32; };
  const n = parseInt(color.slice(1), 16), look = { c: color, ...(al < 1 ? { al } : {}) }, alike = !clear && d[k + 3] > 250 && Math.max(Math.abs(r0 - (n >> 16)), Math.abs(g0 - (n >> 8 & 255)), Math.abs(b0 - (n & 255))) < 2; if (alike && !list.some(s => s.t === 'fill' && (s.al || 1) !== al)) return false; // already this color
  let m = new Uint8Array(W * H), size = 0; const todo = [at];
  while (todo.length) {
    const i = todo.pop(); if (m[i]) continue; const row = i - i % W; let l = i, r = i; while (l > row && !m[l - 1] && same(l - 1)) l--; while (r < row + W - 1 && !m[r + 1] && same(r + 1)) r++;
    for (let j = l; j <= r; j++) { m[j] = 1; size++; } for (const o of [-W, W]) for (let j = l + o, on = false; j <= r + o && j >= 0 && j < W * H; j++) { const v = !m[j] && same(j); if (v && !on) todo.push(j); on = v; }
  }
  // Filling something that is already a fill: change that fill's color, or slip the new one in front of it but still behind the lines.
  let spot = list.length, top = !clear, over = false;
  if (!clear) for (let i = list.length - 1; i >= 0; i--) {
    const f = list[i]; if (f.t !== 'fill') continue; const e = read(list.map((s, j) => j === i ? { ...s, c: r0 + g0 + b0 > 380 ? '#000000' : '#ffffff' } : s)), moved = j => Math.abs(e[j] - d[j]) + Math.abs(e[j + 1] - d[j + 1]) + Math.abs(e[j + 2] - d[j + 2]) > 200; if (!moved(k)) continue;
    let both = 0, all = 0; for (let j = 0; j < m.length; j++) if (moved(j * 4)) { all++; if (m[j]) both++; }
    if (both > size * .97) { if (both > all * .97) { if (alike && (f.al || 1) === al) return false; delete f.al; Object.assign(f, look); return true; } top = !!f.m; over = !!f.o; spot = top || over ? i + 1 : i; } break;
  }
  if (alike) return false;
  for (let t = 0; t < (top ? 1 : 2); t++) { const q = m.slice(); for (let j = 0; j < m.length; j++) if (!m[j]) { const u = j % W; if (u && m[j - 1] || u < W - 1 && m[j + 1] || j >= W && m[j - W] || j < m.length - W && m[j + W]) q[j] = 1; } m = q; }
  const r = outline(m, W, H).map(q => q.flatMap(v => [Math.round(v[0] / W * 1e4), Math.round(v[1] / H * 1e4)])); if (!r.length) return false;
  list.splice(spot, 0, { t: 'fill', ...look, s: 0, p: [x, y], r, ...(top ? { m: 1 } : over ? { o: 1 } : {}) }); return true;
}
// ---------- Selecting drawings ----------
// Lines, stickers and fills are things that can be picked. Erasing, bringing back and recoloring are changes made to the things before them.
const change = s => s.t === 'erase' || s.t === 'mend' || s.t === 'fill' && s.m, thing = s => s.t !== 'page' && !change(s), chosen = {};
function reach(s, a) { // the box around a stroke, in picture heights
  const b = [1e9, 1e9, -1e9, -1e9], add = (x, y, r) => { b[0] = Math.min(b[0], x - r); b[1] = Math.min(b[1], y - r); b[2] = Math.max(b[2], x + r); b[3] = Math.max(b[3], y + r); };
  if (s.t === 'fill') s.r.forEach(r => { for (let i = 0; i < r.length; i += 2) add(r[i] * a / 1e4, r[i + 1] / 1e4, .004); }); else { const r = s.s * (s.t === 'laser' ? 3 : s.t === 'stamp' ? 1.5 : .8) + .004; for (let i = 0; i < s.p.length; i += 2) add(s.p[i] * a, s.p[i + 1], r); } return b;
}
// Finds everything in a drawing that the area touches or holds, going by what can be seen. area(g, W, H) paints the area.
// Returns null or { rest, items, box }. items are ordered from back to front, each with the changes made to it since.
export function gather(list, a, area) {
  const H = 360, W = Math.round(H * a), k = canvas(W, H), g = k.getContext('2d', { willReadFrequently: true }); g.fillStyle = g.strokeStyle = '#000'; g.lineWidth = 2; g.lineJoin = g.lineCap = 'round'; area(g, W, H); const m = g.getImageData(0, 0, W, H).data;
  if (!chosen.ink || chosen.ink.width !== W) { chosen.ink = canvas(W, H); chosen.ink.getContext('2d', { willReadFrequently: true }); }
  const items = [], got = new Set(), box = [W, H, -1, -1];
  list.forEach((s, i) => {
    if (!thing(s)) return; const { x = [], ...bare } = s, later = list.slice(i + 1).filter(v => v.t === 'page' || change(v)), d = layer(solid([bare, ...x, ...later]), W, H, chosen).getContext('2d').getImageData(0, 0, W, H).data, b = [W, H, -1, -1]; let hit = 0, all = 0;
    for (let y = 0, j = 3; y < H; y++) for (let q = 0; q < W; q++, j += 4) if (d[j] > 24) { all++; if (m[j] > 24) hit++; if (q < b[0]) b[0] = q; if (q > b[2]) b[2] = q; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; }
    if (!hit) return; if (s.t === 'fill' && hit < all * .99 && s.r.some(r => r.some(v => v < 8 || v > 9992))) return; // a fill that runs to the edge of the picture is a backdrop, so touching it is not enough
    const e = reach(bare, a), near = later.filter(v => { if (v.t === 'page') return true; const o = reach(v, a); return o[0] < e[2] && o[2] > e[0] && o[1] < e[3] && o[3] > e[1]; }), own = [...x, ...near], one = { ...bare, ...(own.some(v => v.t !== 'page') ? { x: own } : {}) };
    got.add(s); if (s.t === 'fill' && !s.o) items.unshift({ ...one, o: 1 }); else items.push(one); // ordinary fills lie behind the lines
    box[0] = Math.min(box[0], b[0]); box[1] = Math.min(box[1], b[1]); box[2] = Math.max(box[2], b[2] + 1); box[3] = Math.max(box[3], b[3] + 1);
  });
  return items.length ? { rest: list.filter(s => !got.has(s)), items: JSON.parse(JSON.stringify(items)), box: box.map(v => v / H) } : null;
}
// A stroke moved by dx, dy, made k times as big and turned by `deg`, all around the point cx, cy. Measured in picture heights.
export function carry(s, a, { cx, cy, dx, dy, k, deg }) {
  const t = deg * Math.PI / 180, c = Math.cos(t) * k, n = Math.sin(t) * k, go = (v, unit) => v.map((_, i) => { if (i % 2) return 0; const x = v[i] / unit * a - cx, y = v[i + 1] / unit - cy; return [(cx + dx + x * c - y * n) / a * unit, (cy + dy + x * n + y * c) * unit]; }).filter(Boolean).flat().map(x => unit > 1 ? Math.round(x) : +x.toFixed(5));
  const o = { ...s, p: go(s.p, 1), s: +((s.s || 0) * k).toFixed(5) }; if (s.r && s.t === 'fill') o.r = s.r.map(r => go(r, 1e4)); if (s.t === 'stamp') { const r = ((Math.round((s.r || 0) + deg) + 180) % 360 + 360) % 360 - 180; if (r) o.r = r; else delete o.r; }
  if (s.q) o.a = (((s.a || 0) + deg + 45) % 90 + 90) % 90 - 45; if (s.x) o.x = s.x.map(v => carry(v, a, { cx, cy, dx, dy, k, deg })); return o;
}
// Walks around the edges of a yes/no picture and returns loops with as few corners as still follow it closely.
function outline(m, W, H) {
  const V = W + 1, next = new Map(), add = (a, b) => { const v = next.get(a); v === undefined ? next.set(a, b) : next.set(a, Array.isArray(v) ? [...v, b] : [v, b]); }, out = [];
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (m[i]) { const a = y * V + x; if (!y || !m[i - W]) add(a, a + 1); if (x === W - 1 || !m[i + 1]) add(a + 1, a + 1 + V); if (y === H - 1 || !m[i + W]) add(a + 1 + V, a + V); if (!x || !m[i - 1]) add(a + V, a); }
  const take = a => { const v = next.get(a); if (!Array.isArray(v)) { next.delete(a); return v; } const b = v.pop(); if (v.length === 1) next.set(a, v[0]); return b; };
  while (next.size) {
    const s = next.keys().next().value, q = []; let a = s, area = 0; do { const b = take(a), x = a % V, y = (a - x) / V, u = b % V, w = (b - u) / V; q.push([x, y]); area += x * w - u * y; a = b; } while (a !== s);
    if (Math.abs(area) < 24) continue; // specks
    let far = 0, top = 0; q.forEach((v, i) => { const l = (v[0] - q[0][0]) ** 2 + (v[1] - q[0][1]) ** 2; if (l > top) { top = l; far = i; } }); q.push(q[0]);
    const keep = new Uint8Array(q.length), todo = [[0, far], [far, q.length - 1]]; keep[0] = keep[far] = 1;
    while (todo.length) { const [i, j] = todo.pop(), [x, y] = q[i], dx = q[j][0] - x, dy = q[j][1] - y, l = Math.hypot(dx, dy) || 1; let best = .75, at = 0; for (let t = i + 1; t < j; t++) { const e = Math.abs((q[t][0] - x) * dy - (q[t][1] - y) * dx) / l; if (e > best) { best = e; at = t; } } if (at) { keep[at] = 1; todo.push([i, at], [at, j]); } }
    out.push(q.filter((_, i) => keep[i]));
  }
  return out;
}

// Stickers the person drew: { id, a: shape of the drawing area, strokes, box: the part with something in it }.
export const art = new Map();
const pressed = new Map();
export const artSize = d => Math.hypot((d.box[2] - d.box[0]) * d.a, d.box[3] - d.box[1]) / 2; // half its diagonal, in picture heights
export function artBox(list, a) {
  const H = 480, W = Math.round(H * a), d = layer(list, W, H, inner).getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[4 * (y * W + x) + 3] > 3) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : [Math.max(0, x0 - 2) / W, Math.max(0, y0 - 2) / H, Math.min(W, x1 + 3) / W, Math.min(H, y1 + 3) / H];
}
export function drawArt(c, id, x, y, half, turn) {
  const d = art.get(id); if (!d) return; const h = half / artSize(d), H = Math.round(Math.min(2160, Math.max(64, 2 ** (Math.ceil(Math.log2(h) * 2) / 2)))), W = Math.round(H * d.a), k = id + H; let im = pressed.get(k);
  if (!im) { const b = [Math.floor(d.box[0] * W), Math.floor(d.box[1] * H), Math.ceil(d.box[2] * W), Math.ceil(d.box[3] * H)]; im = canvas(b[2] - b[0], b[3] - b[1]); im.getContext('2d').drawImage(layer(d.strokes, W, H, inner), -b[0], -b[1]); }
  pressed.delete(k); pressed.set(k, im); if (pressed.size > 30) pressed.delete(pressed.keys().next().value);
  const w = im.width * h / H, t = im.height * h / H; c.save(); c.translate(x, y); if (turn) c.rotate(turn * Math.PI / 180); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, -w / 2, -t / 2, w, t); c.restore();
}
function line(c, s, W, H) {
    const size = s.s * H;
    if (s.t === 'stamp' && !OLD[s.id]) return drawArt(c, s.id, s.p[0] * W, s.p[1] * H, size, s.r);
    if (s.t === 'stamp') { c.save(); c.translate(s.p[0] * W, s.p[1] * H); OLD[s.id][1](c, size); c.restore(); return; }
    const path = () => { c.beginPath(); c.moveTo(s.p[0] * W, s.p[1] * H); if (s.p.length < 4) c.lineTo(s.p[0] * W + .1, s.p[1] * H); for (let i = 2; i < s.p.length; i += 2) c.lineTo(s.p[i] * W, s.p[i + 1] * H); c.stroke(); };
    c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = s.c || '#000'; c.lineWidth = size;
    if (s.t === 'laser') { c.shadowColor = s.c; c.shadowBlur = size * 2.2; path(); path(); c.shadowBlur = 0; c.strokeStyle = '#fff'; c.lineWidth = size * .42; path(); }
    else path();
    c.restore();
}

export const LOOKS = {
  curtain: ['Curtain', '#fff3d0', (g, W, H) => { g.fillStyle = '#a3182c'; g.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { const x = W * i / 16, s = g.createLinearGradient(x, 0, x + W / 16, 0); s.addColorStop(0, 'rgba(50,0,12,.5)'); s.addColorStop(.5, 'rgba(255,90,90,.18)'); s.addColorStop(1, 'rgba(50,0,12,.5)'); g.fillStyle = s; g.fillRect(x, 0, W / 16 + 1, H); } g.fillStyle = '#f2b632'; g.fillRect(0, H * .955, W, H * .045); }],
  night: ['Starry', '#ffffff', (g, W, H) => { g.fillStyle = '#152152'; g.fillRect(0, 0, W, H); const r = rng(8); g.fillStyle = '#ffe28a'; for (let i = 0; i < 90; i++) circ(g, r() * W, r() * H, H * (.002 + r() * r() * .007)); }],
  comic: ['Comic', '#1b1b1b', (g, W, H) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffb700'; for (let i = 0; i < 24; i += 2) { g.beginPath(); g.moveTo(W / 2, H / 2); g.arc(W / 2, H / 2, W, i * TAU / 24, (i + 1) * TAU / 24); g.fill(); } }],
  plain: ['Black', '#ffffff', (g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }],
};
const FONT = '"Shantell Sans","Arial Rounded MT Bold","Comic Sans MS",sans-serif';
function wrap(g, text, max) {
  const out = [];
  for (const para of String(text || '').split('\n')) { let line = ''; for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (line && g.measureText(t).width > max) { out.push(line); line = w; } else line = t; } out.push(line); }
  return out;
}
export function titleCard(g, f, W, H, u = .5) {
  const L = LOOKS[f.look] || LOOKS.curtain; L[2](g, W, H); g.fillStyle = L[1]; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (f.kind === 'credits') {
    const s = H * .075; g.font = `700 ${s}px ${FONT}`; const lines = wrap(g, f.text, W * .8), all = lines.length * s * 1.45;
    const y0 = H + s - u * (all + H + s); lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * s * 1.45)); return;
  }
  let s = H * .2, lines; for (; s > H * .05; s *= .92) { g.font = `800 ${s}px ${FONT}`; lines = wrap(g, f.text, W * .84); if (lines.length * s * 1.15 < H * .58 && lines.every(l => g.measureText(l).width < W * .86)) break; }
  const sub = f.sub ? H * .07 : 0, top = H / 2 - (lines.length - 1) * s * 1.15 / 2 - (sub ? sub * .9 : 0);
  lines.forEach((l, i) => g.fillText(l, W / 2, top + i * s * 1.15));
  if (sub) { let z = sub; g.font = `700 ${z}px ${FONT}`; const w = g.measureText(f.sub).width; if (w > W * .86) { z *= W * .86 / w; g.font = `700 ${z}px ${FONT}`; } g.fillText(f.sub, W / 2, top + (lines.length - .5) * s * 1.15 + sub * 1.1); }
}

// Paint-out: brush strokes that show the empty set through the photo. The photo itself is never changed.
// Strokes have hard edges exactly at the brush outline. A soft edge, if chosen, is the blurred shadow of a stroke drawn outside the canvas.
const FAR = 20000, masks = new Map(), shades = new Map();
function brush(c, s, W, H) {
  const w = s.s * H, soft = w * (s.f || 0), off = soft ? FAR : 0, P = []; for (let i = 0; i < s.p.length; i += 2) P.push([s.p[i] * W - off, s.p[i + 1] * H]);
  const turn = s.q && s.a ? s.a * Math.PI / 180 : 0; if (turn) { const k = Math.cos(turn), n = Math.sin(turn); P.forEach(v => { [v[0], v[1]] = [v[0] * k + v[1] * n, v[1] * k - v[0] * n]; }); } // a turned square is drawn as a straight one on turned paper
  c.save(); if (turn) c.rotate(turn); c.globalCompositeOperation = s.t === 'back' ? 'destination-out' : 'source-over'; c.fillStyle = c.strokeStyle = '#000'; if (soft) { c.shadowColor = '#000'; c.shadowBlur = soft * .5; c.shadowOffsetX = FAR; }
  const d = Math.max(1, w - soft * .5), r = d / 2; c.beginPath();
  if (s.q) { // square brush: the area a square covers as it slides from point to point
    P.forEach(([x, y], i) => {
      c.rect(x - r, y - r, d, d); if (!i) return; const [u, v] = P[i - 1], dx = x - u, dy = y - v; if (!dx && !dy) return;
      const e = dx * dy > 0 ? [r, -r] : [r, r], q = [[u - e[0], v - e[1]], [x - e[0], y - e[1]], [x + e[0], y + e[1]], [u + e[0], v + e[1]]]; if ((q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0) q.reverse(); // all pieces wind the same way, so overlaps stay filled
      q.forEach((k, j) => j ? c.lineTo(...k) : c.moveTo(...k)); c.closePath();
    }); c.fill();
  } else if (P.length === 1) { c.arc(P[0][0], P[0][1], r, 0, TAU); c.fill(); }
  else { c.lineCap = c.lineJoin = 'round'; c.lineWidth = d; P.forEach((k, i) => i ? c.lineTo(...k) : c.moveTo(...k)); c.stroke(); }
  c.restore();
}
// Finished strokes are kept ready, so only the stroke being painted is drawn again.
export function mask(f, w, h) {
  const list = f.out || [], id = w + 'x' + h + JSON.stringify(list); let m = masks.get(id);
  if (!m) { m = canvas(w, h); const c = m.getContext('2d'); list.forEach(s => brush(c, s, w, h)); }
  masks.delete(id); masks.set(id, m); if (masks.size > 14) masks.delete(masks.keys().next().value);
  if (!f.outNow) return m; const t = canvas(w, h), c = t.getContext('2d'); c.drawImage(m, 0, 0); brush(c, f.outNow, w, h); return t;
}
let hole, flat;
const sized = (c, W, H) => c && c.width === W && c.height === H ? c : canvas(W, H);
function paintedOut(f, img, plate, W, H) {
  hole = sized(hole, W, H); flat = sized(flat, W, H); const c = hole.getContext('2d'), g = flat.getContext('2d'), m = f.fit;
  c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); placed(c, plate, W, H, m, true);
  if (m) { // smart: add the light and color difference around the painted area
    const id = f.img + f.plate + JSON.stringify([m, f.out]); let s = shades.get(id); if (s === undefined) { s = shade(img, plate, mask({ out: f.out }, W, H), m, W / H); shades.set(id, s); if (shades.size > 80) shades.delete(shades.keys().next().value); }
    if (s) { c.imageSmoothingQuality = 'high'; c.globalCompositeOperation = 'lighter'; c.drawImage(s.add, 0, 0, W, H); c.globalCompositeOperation = 'difference'; c.drawImage(s.take, 0, 0, W, H); }
  }
  c.globalCompositeOperation = 'destination-in'; c.drawImage(mask(f, W, H), 0, 0);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); fit(g, img, W, H); g.drawImage(hole, 0, 0); return flat;
}

// Puts one whole frame on a canvas. img, bg and plate (the empty set) are already-loaded pictures.
export function frame(g, W, H, f, img, bg, u, plate) {
  if (img && plate && (f.out && f.out.length || f.outNow)) img = paintedOut(f, img, plate, W, H);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  if (f.kind === 'page') { g.fillStyle = f.paper || '#fff'; g.fillRect(0, 0, W, H); }
  else if (f.kind !== 'photo') titleCard(g, f, W, H, u);
  else if (img) {
    if (f.gs) { const c = cutout(img, W, H, f.gs); if (f.gs.bg.key) { if (bg) fit(g, bg, W, H, true); } else g.drawImage(scene(f.gs.bg.scene, W, H), 0, 0); g.drawImage(c, 0, 0); }
    else fit(g, img, W, H);
  }
  strokes(g, f.strokes, W, H);
}

// Steady light: works out how much the camera changed its own brightness and colour since the last photo.
// Most of a stop motion picture does not move, so the middle value of all the pixel changes is the camera's doing.
export function drift(prev, now) {
  const w = 96, h = 54, get = i => { const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); fit(g, i, w, h); return g.getImageData(0, 0, w, h).data; };
  const a = get(prev), b = get(now), out = [];
  for (let k = 0; k < 3; k++) {
    const r = []; for (let i = k; i < a.length; i += 4) if (b[i] > 18 && b[i] < 240 && a[i] > 18 && a[i] < 240) r.push(a[i] / b[i]);
    if (r.length < 900) return null; r.sort((x, y) => x - y);
    const q = p => r[Math.floor(r.length * p)]; if (q(.75) - q(.25) > .14) return null; // the whole scene changed: leave it alone
    out.push(q(.5));
  }
  if (out.some(v => v < .7 || v > 1.4) || out.every(v => Math.abs(v - 1) < .008)) return null;
  return out;
}
export function applyGain(c, gain) {
  const g = c.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, c.width, c.height), a = d.data, lut = gain.map(k => Uint8ClampedArray.from({ length: 256 }, (_, i) => i * k));
  for (let i = 0; i < a.length; i += 4) { a[i] = lut[0][a[i]]; a[i + 1] = lut[1][a[i + 1]]; a[i + 2] = lut[2][a[i + 2]]; }
  g.putImageData(d, 0, 0);
}
