// Smart paint-out: lines the empty set up with a photo, and matches its light and color around the painted area.
import { canvas, fit } from './paint.js';
const W0 = 640;
function grey(img, w, h) { const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; fit(g, img, w, h); const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = .3 * d[4 * i] + .59 * d[4 * i + 1] + .11 * d[4 * i + 2]; return { a, w, h }; }
function half({ a, w, h }) { const W = w >> 1, H = h >> 1, o = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = 2 * y * w + 2 * x; o[y * W + x] = (a[i] + a[i + 1] + a[i + w] + a[i + w + 1]) / 4; } return { a: o, w: W, h: H }; }
const median = v => { v.sort((a, b) => a - b); return v[v.length >> 1] || 0; };

// Camera movement between the two pictures as a small slide, turn and zoom. The figure is ignored, because it
// does not match the set. Works from small pictures up to larger ones, so it is quick.
// Result: { x, y, a, b } in units of picture width, or x = y = a = b = 0 when nothing better is found.
export function align(photo, plate, aspect) {
  const P = [grey(photo, W0, Math.round(W0 / aspect / 8) * 8)], Q = [grey(plate, W0, P[0].h)]; for (let i = 0; i < 3; i++) { P.push(half(P[i])); Q.push(half(Q[i])); }
  // First guess: try every small slide on the smallest picture.
  const p = P[3], q = Q[3]; let best = [1e9, 0, 0]; const R = Math.round(p.w * .06);
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { let s = 0, n = 0; for (let y = Math.max(0, -dy); y < Math.min(p.h, p.h - dy); y++) for (let x = Math.max(0, -dx); x < Math.min(p.w, p.w - dx); x++) { s += Math.min(18, Math.abs(p.a[(y + dy) * p.w + x + dx] - q.a[y * p.w + x])); n++; } s = s / n + .02 * Math.hypot(dx, dy); if (s < best[0]) best = [s, dx, dy]; }
  let t = [best[1] / p.w, best[2] / p.w, 0, 0]; // photo = plate moved by t
  // Light is worked out at the same time (level, contrast and a slope across the picture), or a brighter side could pass for movement.
  const zero = [0, 0, 0, 0], light = (T, L) => { let l = [0, 0, 0, 0]; for (let i = 0; i < 3; i++) { const s = stepTo(P[L], Q[L], T, l, true); if (s) l = l.map((v, i) => v + s[4 + i]); } return l; }, score = (T, L, l) => residual(P[L], Q[L], T, l || light(T, L)).score;
  if (score(t, 2) > score(zero, 2)) t = zero; let l = light(t, 3);
  for (let L = 3; L >= 0; L--) for (let it = 0; it < (L ? 12 : 5); it++) {
    const s = stepTo(P[L], Q[L], t, l); if (!s) break; t = t.map((v, i) => v + s[i]); l = l.map((v, i) => v + s[4 + i]); if (Math.hypot(s[0], s[1]) * W0 < .01 && Math.hypot(s[2], s[3]) * W0 < .01) break;
  }
  const ok = Math.hypot(t[0], t[1]) < .09 && Math.abs(t[2]) < .06 && Math.abs(t[3]) < .07 && score(t, 1) <= score(zero, 1) * .985;
  if (!ok) t = zero; return { x: t[0], y: t[1], a: t[2], b: t[3] };
}
// Plate point for a photo point, about the picture's centre.
function residual(P, Q, t, l, each) {
  const { w, h } = P, cx = w / 2, cy = h / 2, A = 1 + t[2], B = t[3], det = A * A + B * B, d = [], gw = [], stride = Math.max(1, Math.round(w / 170));
  const at = (x, y) => { const u = x - cx - t[0] * w, v = y - cy - t[1] * w; return [(A * u + B * v) / det + cx, (-B * u + A * v) / det + cy]; };
  const look = (a, x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, k = j * w + i; return (a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + w] * (1 - f) + a[k + w + 1] * f) * g; };
  const pts = []; for (let y = 2; y < h - 2; y += stride) for (let x = 2; x < w - 2; x += stride) { const [u, v] = at(x + .5, y + .5), X = u - .5, Y = v - .5; if (X < 2 || Y < 2 || X >= w - 3 || Y >= h - 3) continue; const m = look(Q.a, X, Y), r = P.a[y * w + x] - m - l[0] - l[1] * (x / w - .5) - l[2] * (y / w) - l[3] * (m / 128 - 1); d.push(r); const sx = look(Q.a, X + 1, Y) - look(Q.a, X - 1, Y), sy = look(Q.a, X, Y + 1) - look(Q.a, X, Y - 1); gw.push(sx * sx + sy * sy + .5); if (each) pts.push([x, y, X, Y, r, m]); }
  const mid = median(d.slice()), mad = median(d.map(v => Math.abs(v - mid))) * 1.48 + .8; let s = 0, sw = 1e-9; d.forEach((v, i) => { const k = Math.min(gw[i], 2500); s += k * Math.min(24, Math.abs(v - mid)); sw += k; }); return { score: s / sw, // edges count most: they show whether the two pictures line up
    mid, mad, pts, look };
}
function stepTo(P, Q, t, l, still) {
  const r = residual(P, Q, t, l, true), { w, h } = P, c = Math.min(30, 3.5 * r.mad + 3), M = Array.from({ length: 8 }, () => new Float64Array(9)); let n = 0;
  for (const [x, y, X, Y, e, m] of r.pts) {
    if (Math.abs(e) > c) continue; const k = (1 - (e / c) ** 2) ** 2, gx = (r.look(Q.a, X + .5, Y) - r.look(Q.a, X - .5, Y)), gy = (r.look(Q.a, X, Y + .5) - r.look(Q.a, X, Y - .5)); // slope of the set at this point
    const u = X - w / 2, v = Y - h / 2, j = [-gx * w, -gy * w, -(gx * u + gy * v), -(-gx * v + gy * u), 1, x / w - .5, y / w, m / 128 - 1]; for (let a = still ? 4 : 0; a < 8; a++) { for (let b = still ? 4 : 0; b < 8; b++) M[a][b] += k * j[a] * j[b]; M[a][8] += k * j[a] * e; } n++;
  }
  if (n < 60) return null;
  // Plain walls give no information in some directions. This holds those directions still instead of letting them drift.
  const hold = n * w * w * .002; for (let i = 0; i < 4; i++) M[i][i] += hold; for (let i = 4; i < 8; i++) M[i][i] += n * .001;
  for (let i = 0; i < 8; i++) { let m = i; for (let a = i + 1; a < 8; a++) if (Math.abs(M[a][i]) > Math.abs(M[m][i])) m = a; [M[i], M[m]] = [M[m], M[i]]; if (Math.abs(M[i][i]) < 1e-9) return null; for (let a = 0; a < 8; a++) if (a !== i) { const f = M[a][i] / M[i][i]; for (let b = i; b < 9; b++) M[a][b] -= f * M[i][b]; } }
  const s = M.map((r, i) => r[8] / r[i]), big = Math.hypot(s[0], s[1]) * w; if (big > 2) { s[0] *= 2 / big; s[1] *= 2 / big; } return s;
}
// Draws the empty set moved into the photo's position. `under` also fills the thin strip a move leaves bare at the edge.
export function placed(g, plate, W, H, m, under) { if (under) fit(g, plate, W, H); g.save(); if (m) g.transform(1 + m.a, m.b, -m.b, 1 + m.a, W / 2 + m.x * W - (1 + m.a) * W / 2 + m.b * H / 2, H / 2 + m.y * W - m.b * W / 2 - (1 + m.a) * H / 2); g.imageSmoothingQuality = 'high'; fit(g, plate, W, H); g.restore(); }

// How much lighter, darker or tinted the photo is than the set, as a small smooth map. Painted areas and anything that
// is not part of the set are left out, then filled in from what surrounds them.
export function shade(photo, plate, maskCanvas, m, aspect) {
  const w = 128, h = Math.max(8, Math.round(w / aspect)), read = f => { const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; f(g); return g.getImageData(0, 0, w, h).data; };
  const A = read(g => fit(g, photo, w, h)), B = read(g => placed(g, plate, w, h, m)), K = read(g => g.drawImage(maskCanvas, 0, 0, w, h)), n = w * h, D = [0, 1, 2].map(() => new Float32Array(n)), wt = new Float32Array(n), cand = [[], [], []];
  for (let i = 0; i < n; i++) if (B[4 * i + 3] > 250 && K[4 * i + 3] < 6) { wt[i] = 1; for (let k = 0; k < 3; k++) { D[k][i] = A[4 * i + k] - B[4 * i + k]; cand[k].push(D[k][i]); } }
  if (cand[0].length < 40) return null; const mid = cand.map(c => median(c.slice())), mad = median(cand[1].map(v => Math.abs(v - mid[1]))) * 1.48, lim = Math.min(26, Math.max(9, 4 * mad));
  const keep = wt.map((v, i) => v && [0, 1, 2].every(k => Math.abs(D[k][i] - mid[k]) < lim) ? 1 : 0);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; wt[i] = keep[i] && (x < 1 || keep[i - 1]) && (x > w - 2 || keep[i + 1]) && (y < 1 || keep[i - w]) && (y > h - 2 || keep[i + w]) ? 1 : 0; } // stay one step away from the figure
  // Average outwards at growing sizes; each gap takes the finest size that has something to offer.
  let lv = { w, h, d: D.map((d, k) => d.map((v, i) => (v - mid[k]) * wt[i])), q: wt }; const all = [lv];
  while (lv.w > 2 && lv.h > 2) { const W = Math.ceil(lv.w / 2), H = Math.ceil(lv.h / 2), o = { w: W, h: H, d: [0, 1, 2].map(() => new Float32Array(W * H)), q: new Float32Array(W * H) }; for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) { const i = y * lv.w + x, j = (y >> 1) * W + (x >> 1); o.q[j] += lv.q[i]; for (let k = 0; k < 3; k++) o.d[k][j] += lv.d[k][i]; } all.push(lv = o); }
  let up = null; for (let L = all.length - 1; L >= 0; L--) {
    const l = all[L], r = [0, 1, 2].map(() => new Float32Array(l.w * l.h)), need = 3; // samples wanted before a cell is trusted fully
    for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) { const i = y * l.w + x; for (let k = 0; k < 3; k++) { let u = 0; if (up) { const X = Math.max(0, Math.min(up.w - 1, (x - .5) / 2)), Y = Math.max(0, Math.min(up.h - 1, (y - .5) / 2)), a = Math.floor(X), b = Math.floor(Y), a2 = Math.min(up.w - 1, a + 1), b2 = Math.min(up.h - 1, b + 1), f = X - a, g = Y - b, s = up.d[k]; u = (s[b * up.w + a] * (1 - f) + s[b * up.w + a2] * f) * (1 - g) + (s[b2 * up.w + a] * (1 - f) + s[b2 * up.w + a2] * f) * g; } r[k][i] = (l.d[k][i] + u * need) / (l.q[i] + need); } }
    up = { w: l.w, h: l.h, d: r };
  }
  const make = sign => { const c = canvas(w, h), g = c.getContext('2d'), I = g.createImageData(w, h); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) I.data[4 * i + k] = Math.max(0, sign * (up.d[k][i] + mid[k])); I.data[4 * i + 3] = 255; } g.putImageData(I, 0, 0); return c; };
  return { add: make(1), take: make(-1) };
}
