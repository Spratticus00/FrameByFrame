// Turns a shaky mouse stroke into what the person meant: a straight line, a smooth curve, a circle, a square and so on.
// Points are [x, y] in units of the picture's height, so shapes keep their proportions.
const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), TAU = Math.PI * 2, deg = r => r * 180 / Math.PI;
const length = p => { let n = 0; for (let i = 1; i < p.length; i++) n += D(p[i - 1], p[i]); return n; };
function even(p, n) {
  const step = length(p) / (n - 1), out = [p[0]]; let left = step, a = p[0], i = 1; if (!(step > 0)) return p.slice();
  while (i < p.length && out.length < n - 1) { const d = D(a, p[i]); if (d >= left) { const t = left / d; a = [a[0] + (p[i][0] - a[0]) * t, a[1] + (p[i][1] - a[1]) * t]; out.push(a); left = step; } else { left -= d; a = p[i++]; } }
  out.push(p[p.length - 1]); return out;
}
const box = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
// Distance from a point to a line segment.
function toSeg(q, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l)) : 0; return Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dy * t); }
const rms = (p, f) => Math.sqrt(p.reduce((s, q) => s + f(q) ** 2, 0) / p.length);
const polyErr = (p, v) => rms(p, q => { let m = 1e9; for (let i = 0; i < v.length; i++) m = Math.min(m, toSeg(q, v[i], v[(i + 1) % v.length])); return m; });

// Best straight line through points: centre and direction.
function lineFit(p) {
  let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } x /= p.length; y /= p.length; let a = 0, b = 0, c = 0;
  for (const q of p) { const u = q[0] - x, v = q[1] - y; a += u * u; b += u * v; c += v * v; }
  const t = .5 * Math.atan2(2 * b, a - c); return { c: [x, y], d: [Math.cos(t), Math.sin(t)] };
}
const snapAngle = (t, step, within) => { const n = Math.round(t / step) * step; return Math.abs(t - n) < within ? n : t; };
function isLine(p, whole) {
  const L = length(p), a = p[0], b = p[p.length - 1], c = D(a, b); if (!c || L / c > 1.3) return null;
  const { c: m, d } = lineFit(p), off = p.map(q => -(q[0] - m[0]) * d[1] + (q[1] - m[1]) * d[0]), big = Math.max(...off.map(Math.abs));
  // Bow: how far a steady bend carries the middle away. A wobble averages out; a real curve does not.
  const n = p.length, w = (i, j) => { let s = 0, k = 0; for (let x = Math.floor(n * i); x < n * j; x++) { s += off[x]; k++; } return s / k; }, bow = Math.abs(w(.35, .65) - (w(0, .15) + w(.85, 1)) / 2);
  if (big > Math.max(.055 * c, .006) || bow > Math.max(.036 * c, .004)) return null;
  // A long shallow wave is meant too, if one gentle curve explains the stroke far better than a line does.
  if (whole && p.length > 30) { const f = fit(p, 7, false), far = Math.max(...Array.from({ length: 21 }, (_, i) => { const q = f.at(i / 20); return Math.abs(-(q[0] - m[0]) * d[1] + (q[1] - m[1]) * d[0]); })); if (far > Math.max(.014, .012 * c) && f.err < .4 * rms(off, v => v)) return null; }
  let t = Math.atan2(d[1], d[0]); if ((b[0] - a[0]) * d[0] + (b[1] - a[1]) * d[1] < 0) t += Math.PI; if (whole) t = snapAngle(t, Math.PI / 2, .06);
  const u = [Math.cos(t), Math.sin(t)], at = q => (q[0] - m[0]) * u[0] + (q[1] - m[1]) * u[1], s = at(a), e = at(b); return [[m[0] + u[0] * s, m[1] + u[1] * s], [m[0] + u[0] * e, m[1] + u[1] * e]];
}

// Smooth curve: the simplest spline that stays within `tol` of the stroke. Fewer bends are always tried first.
function solve(A, B, n) { // Gaussian elimination, two right-hand sides
  for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; [B[i], B[m]] = [B[m], B[i]]; const v = A[i][i] || 1e-12; for (let r = i + 1; r < n; r++) { const f = A[r][i] / v; if (!f) continue; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; B[r][0] -= f * B[i][0]; B[r][1] -= f * B[i][1]; } }
  const X = []; for (let i = n - 1; i >= 0; i--) { const s = [B[i][0], B[i][1]]; for (let c = i + 1; c < n; c++) { s[0] -= A[i][c] * X[c][0]; s[1] -= A[i][c] * X[c][1]; } X[i] = [s[0] / (A[i][i] || 1e-12), s[1] / (A[i][i] || 1e-12)]; } return X;
}
function basis(t, K, closed) { // [control point, weight] pairs at position t of 0..1
  if (closed) { const u = t * K, i = Math.floor(u), f = u - i; return [[(i - 1 + K) % K, (1 - f) ** 3 / 6], [i % K, (3 * f ** 3 - 6 * f * f + 4) / 6], [(i + 1) % K, (-3 * f ** 3 + 3 * f * f + 3 * f + 1) / 6], [(i + 2) % K, f ** 3 / 6]]; }
  const knots = K - 3, u = Math.min(t * knots, knots - 1e-9), s = Math.floor(u), kn = i => Math.max(0, Math.min(knots, i - 3)), N = [1]; // de Boor
  const L = [], R = []; for (let j = 1; j <= 3; j++) { L[j] = u - kn(s + 3 + 1 - j); R[j] = kn(s + 3 + j) - u; let sv = 0; for (let r = 0; r < j; r++) { const x = N[r] / (R[r + 1] + L[j - r] || 1); N[r] = sv + R[r + 1] * x; sv = L[j - r] * x; } N[j] = sv; }
  return N.map((w, i) => [s + i, w]);
}
function fit(p, K, closed) {
  const n = p.length, A = Array.from({ length: K }, (_, i) => { const r = new Array(K).fill(0); r[i] = 1e-6; return r; }), B = Array.from({ length: K }, () => [0, 0]);
  p.forEach((q, i) => { const w = !closed && (i === 0 || i === n - 1) ? 60 : 1, b = basis(closed ? i / n : i / (n - 1), K, closed); for (const [r, x] of b) { for (const [c, y] of b) A[r][c] += w * x * y; B[r][0] += w * x * q[0]; B[r][1] += w * x * q[1]; } });
  const X = solve(A, B, K), at = t => basis(t, K, closed).reduce((s, [i, w]) => [s[0] + X[i][0] * w, s[1] + X[i][1] * w], [0, 0]); let e = 0; p.forEach((q, i) => e += D(q, at(closed ? i / n : i / (n - 1))) ** 2);
  return { at, err: Math.sqrt(e / n) };
}
function spline(p, tol, closed) {
  const most = Math.min(48, Math.floor(p.length / 2.5));
  for (let K = closed ? 5 : 4; ; K = Math.min(most, K + Math.max(1, Math.round(K * .25)))) {
    const { at, err } = fit(p, K, closed); if (err >= tol && K < most) continue;
    const m = Math.max(12, Math.min(400, Math.ceil(length(p) / .006))), out = []; for (let i = 0; i <= m; i++) out.push(at(closed ? (i % m) / m : i / m)); return out;
  }
}
// True when one gentle curve explains the stroke better than straight pieces do, so any "corner" is only shake.
function gentle(p, S, cs) {
  const e = p.length > 30 ? fit(p, 5, false).err : 9; if (e > Math.max(.0035, Math.min(.009, .028 * S))) return false;
  const at = [0, ...cs, p.length - 1], tidyV = pieces(p, at, .004, false), v = tidyV.length === at.length ? tidyV : at.map(i => p[i]); return rms(p, q => { let m = 1e9; for (let i = 1; i < v.length; i++) m = Math.min(m, toSeg(q, v[i - 1], v[i])); return m; }) > e * 1.02;
}

// Places where the pen really turned a corner, not just a tight bend or a wobble.
function corners(p, closed, L) {
  const n = p.length, step = L / (n - 1), w = Math.max(3, Math.round(Math.min(.07 * L, .07) / step)), h = Math.max(2, Math.round(w / 2)), at = i => closed ? p[((i % n) + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  const turn = (i, k) => { const a = at(i - k), b = at(i), c = at(i + k), u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])); };
  const out = [], T = p.map((_, i) => !closed && (i < h || i > n - 1 - h) ? 0 : turn(i, w));
  for (let i = 0; i < n; i++) {
    if (T[i] < .87) continue; let top = true; for (let j = -w; j <= w; j++) { const k = closed ? ((i + j) % n + n) % n : i + j; if (T[k] > T[i] || T[k] === T[i] && j < 0) { top = false; break; } }
    if (top && turn(i, h) > .62 * T[i]) out.push(i);
  }
  return out;
}

function ellipse(p) {
  // Uses the enclosed area, which a wobble hardly changes.
  let A = 0, x = 0, y = 0; const n = p.length; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], c = a[0] * b[1] - b[0] * a[1]; A += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c; } A /= 2; if (Math.abs(A) < 1e-7) return null; x /= 6 * A; y /= 6 * A;
  let xx = 0, yy = 0, xy = 0; for (let i = 0; i < n; i++) { const a = [p[i][0] - x, p[i][1] - y], q = p[(i + 1) % n], b = [q[0] - x, q[1] - y], c = a[0] * b[1] - b[0] * a[1]; xx += (a[0] * a[0] + a[0] * b[0] + b[0] * b[0]) * c; yy += (a[1] * a[1] + a[1] * b[1] + b[1] * b[1]) * c; xy += (a[0] * b[1] + 2 * a[0] * a[1] + 2 * b[0] * b[1] + b[0] * a[1]) * c; }
  xx /= 12 * A; yy /= 12 * A; xy /= 24 * A; const m = (xx + yy) / 2, d = Math.hypot((xx - yy) / 2, xy); if (m - d <= 0) return null;
  let a = 2 * Math.sqrt(m + d), b = 2 * Math.sqrt(m - d), t = .5 * Math.atan2(2 * xy, xx - yy);
  if (b / a > .84) { a = b = Math.sqrt(a * b); t = 0; } else t = snapAngle(t, Math.PI / 2, .16);
  const c = Math.cos(t), s = Math.sin(t), err = rms(p, q => { const u = ((q[0] - x) * c + (q[1] - y) * s) / a, v = (-(q[0] - x) * s + (q[1] - y) * c) / b; return Math.hypot(u, v) - 1; });
  const N = Math.max(48, Math.min(240, Math.ceil(TAU * a / .006))), pts = []; for (let i = 0; i <= N; i++) { const k = (i % N) / N * TAU, u = a * Math.cos(k), v = b * Math.sin(k); pts.push([x + u * c - v * s, y + u * s + v * c]); }
  return { err, pts, name: a === b ? 'circle' : 'oval', size: Math.sqrt(a * b) };
}
// Corners of a closed stroke made of straight sides, or null.
function polygon(p, max) {
  const n = p.length, b = box(p), S = Math.hypot(b[2] - b[0], b[3] - b[1]); let best = null;
  for (const eps of [.05, .07, .09, .12]) {
    let i0 = 0, m = 0, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; p.forEach((q, i) => { const d = D(q, [cx, cy]); if (d > m) { m = d; i0 = i; } }); const q = p.slice(i0).concat(p.slice(0, i0)); let i1 = 0; m = 0; q.forEach((x, i) => { const d = D(x, q[0]); if (d > m) { m = d; i1 = i; } });
    const cut = (a, c) => { let k = -1, m = eps * S; for (let i = a + 1; i < c; i++) { const d = toSeg(q[i], q[a], q[c % n]); if (d > m) { m = d; k = i; } } return k < 0 ? [a] : [...cut(a, k), ...cut(k, c)]; };
    let v = [...cut(0, i1), ...cut(i1, n)];
    for (let go = true; go && v.length > 3;) { go = false; for (let i = 0; i < v.length; i++) { const A = q[v[(i + v.length - 1) % v.length]], B = q[v[i]], C = q[v[(i + 1) % v.length]], t = Math.abs(Math.atan2((B[0] - A[0]) * (C[1] - B[1]) - (B[1] - A[1]) * (C[0] - B[0]), (B[0] - A[0]) * (C[0] - B[0]) + (B[1] - A[1]) * (C[1] - B[1]))); if (t < .45 || D(A, B) < .1 * S) { v.splice(i, 1); go = true; break; } } }
    if (v.length < 3 || v.length > max) continue;
    // Refine: fit a line to the middle of each side and cross neighbouring sides.
    const k = v.length, sides = v.map((a, i) => { let c = v[(i + 1) % k]; if (c <= a) c += n; const s = [], g = (c - a) * .14; for (let j = Math.ceil(a + g); j <= c - g; j++) s.push(q[j % n]); return s.length > 2 ? lineFit(s) : lineFit([q[a], q[c % n]]); });
    let pts = sides.map((B, i) => { const A = sides[(i + k - 1) % k], z = A.d[0] * B.d[1] - A.d[1] * B.d[0]; if (Math.abs(z) < .2) return q[v[i]]; const t = ((B.c[0] - A.c[0]) * B.d[1] - (B.c[1] - A.c[1]) * B.d[0]) / z, r = [A.c[0] + A.d[0] * t, A.c[1] + A.d[1] * t]; return D(r, q[v[i]]) < .25 * S ? r : q[v[i]]; });
    let name = k === 3 ? 'triangle' : 'polygon';
    if (k === 4) {
      const ang = pts.map((B, i) => { const A = pts[(i + 3) % 4], C = pts[(i + 1) % 4]; return Math.abs(Math.atan2((B[0] - A[0]) * (C[1] - B[1]) - (B[1] - A[1]) * (C[0] - B[0]), (B[0] - A[0]) * (C[0] - B[0]) + (B[1] - A[1]) * (C[1] - B[1]))); });
      if (ang.every(a => Math.abs(deg(a) - 90) < 24)) {
        let sx = 0, sy = 0; pts.forEach((A, i) => { const B = pts[(i + 1) % 4], t = 4 * Math.atan2(B[1] - A[1], B[0] - A[0]), l = D(A, B); sx += l * Math.cos(t); sy += l * Math.sin(t); }); const t = snapAngle(Math.atan2(sy, sx) / 4, Math.PI / 4, .15), c = Math.cos(t), s = Math.sin(t), R = pts.map(([x, y]) => [x * c + y * s, -x * s + y * c]);
        const X = R.map(r => r[0]).sort((a, b) => a - b), Y = R.map(r => r[1]).sort((a, b) => a - b); let x0 = (X[0] + X[1]) / 2, x1 = (X[2] + X[3]) / 2, y0 = (Y[0] + Y[1]) / 2, y1 = (Y[2] + Y[3]) / 2; const w = x1 - x0, h = y1 - y0; name = 'rectangle';
        if (Math.min(w, h) / Math.max(w, h) > .84) { const e = Math.sqrt(w * h) / 2, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; x0 = mx - e; x1 = mx + e; y0 = my - e; y1 = my + e; name = 'square'; }
        pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => [x * c - y * s, x * s + y * c]);
      }
    }
    const err = polyErr(p, pts); if (!best || err < best.err * (pts.length > best.pts.length ? .7 : 1)) best = { err, pts, name, S };
  }
  return best;
}

// Leaves out lines that are completely rubbed out, and rubbings with nothing left under them. The picture stays the same.
export function prune(all, aspect) {
  if (all.some(s => s.t === 'mend')) return all; const list = all.filter(s => s.t !== 'page');
  const pts = s => { const q = []; for (let i = 0; i < s.p.length; i += 2) q.push([s.p[i] * aspect, s.p[i + 1]]); return q; }, L = list.map(s => ({ s, q: pts(s), r: s.t === 'stamp' ? s.s * 1.3 : s.t === 'laser' ? s.s * 3 : s.s / 2, rub: s.t === 'erase', hard: !s.f, reach: s.t === 'erase' && s.q ? s.s * .71 : 0, area: s.t === 'fill' ? s.r.map(r => pts({ p: r.map(v => v / 1e4) })) : null }));
  const within = (k, area) => { let n = false; for (const r of area) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > k[1] !== r[j][1] > k[1] && k[0] < (r[j][0] - r[i][0]) * (k[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) n = !n; return n; };
  // A fill is gone only when its whole inside has been erased, checked on a fine grid with room to spare.
  const wiped = (a, rubs) => { const [x0, y0, x1, y1] = box(a.area.flat()), G = .008, hit = k => rubs.some(e => near(k, e.q) <= e.r - .006); if (!a.area.every(r => r.every(hit))) return false; for (let y = y0; y <= y1; y += G) for (let x = x0; x <= x1; x += G) if (within([x, y], a.area) && !hit([x, y])) return false; return true; };
  const touches = (e, b) => b.area ? dense(e.q).some(k => within(k, b.area) || b.area.some(r => near(k, r) < Math.max(e.r, e.reach) + .003)) : dense(b.q).some(k => near(k, e.q) < Math.max(e.r, e.reach) + b.r + .003);
  const near = (a, q) => { let m = 1e9; if (q.length === 1) return D(a, q[0]); for (let i = 1; i < q.length; i++) m = Math.min(m, toSeg(a, q[i - 1], q[i])); return m; };
  const dense = q => { const o = [q[0]]; for (let i = 1; i < q.length; i++) { const n = Math.min(400, Math.ceil(D(q[i - 1], q[i]) / .004)); for (let k = 1; k <= n; k++) o.push([q[i - 1][0] + (q[i][0] - q[i - 1][0]) * k / n, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * k / n]); } return o; };
  const gone = (a, i) => { const rubs = L.slice(i + 1).filter(e => e.rub && e.hard && e.r > a.r); return rubs.length > 0 && (a.area ? wiped(a, rubs) : dense(a.q).every(k => rubs.some(e => near(k, e.q) <= e.r - a.r - .0005))); };
  const left = L.map((a, i) => a.rub || !gone(a, i));
  return L.filter((a, i) => left[i] && (!a.rub || L.some((b, j) => j < i && left[j] && !b.rub && touches(a, b)))).map(a => a.s);
}

// strength: 0 keeps the hand-drawn line, 1 is normal, 2 is very smooth. shapes: also recognise lines and shapes.
export function tidy(raw, strength = 1, shapes = true) {
  let p = raw.filter((q, i) => !i || D(q, raw[i - 1]) > 1e-5); const L0 = length(p); if (p.length < 3 || L0 < .012 || !strength) return { pts: p, name: 'dot' };
  const b = box(p), S = Math.hypot(b[2] - b[0], b[3] - b[1]), n = Math.max(24, Math.min(260, Math.round(L0 / .006))); p = even(p, n);
  // Take the finest jitter off before judging the shape.
  const soft = p.map((q, i) => { let x = 0, y = 0, w = 0; for (let j = -2; j <= 2; j++) { const r = p[Math.max(0, Math.min(p.length - 1, i + j))], k = 3 - Math.abs(j); x += r[0] * k; y += r[1] * k; w += k; } return [x / w, y / w]; }); soft[0] = p[0]; soft[p.length - 1] = p[p.length - 1]; p = soft;
  const L = length(p), tol = strength * Math.min(.006, .022 * S), big = S > .035;
  if (shapes && big) { const l = isLine(p, true); if (l) return { pts: l, name: 'line' }; }
  // Closed, if the ends nearly meet or the line runs over its own start.
  let end = p.length - 1, gap = 1e9; for (let i = Math.floor(p.length * .8); i < p.length; i++) { const d = D(p[i], p[0]); if (d < gap - 1e-9) { gap = d; end = i; } }
  const closed = gap < Math.max(.2 * S, .012) && L > 1.7 * S;
  if (closed) {
    const ring = even(p.slice(0, end + 1), 120).slice(0, gap < .03 * S ? 119 : 120);
    if (shapes && big) {
      const e = ellipse(ring), g = polygon(ring, 4), ee = e ? e.err * e.size / S : 9, ge = g ? g.err / S : 9;
      if (g && ge < .03 && ge < ee * .8) return { pts: [...g.pts, g.pts[0]], name: g.name };
      if (e && e.err < .115 && ee < ge * 1.25) return { pts: e.pts, name: e.name };
      if (g && ge < .024) return { pts: [...g.pts, g.pts[0]], name: g.name };
      const more = polygon(ring, 12); if (more && more.err / S < .014) return { pts: [...more.pts, more.pts[0]], name: more.name };
    }
    // Blend the small gap away, then smooth.
    const q = p.slice(0, end + 1), dx = q[0][0] - q[end][0], dy = q[0][1] - q[end][1], m = Math.floor(end * .75); for (let i = m; i <= end; i++) { const t = (i - m) / (end - m || 1); q[i] = [q[i][0] + dx * t, q[i][1] + dy * t]; } q.pop();
    const cs = shapes ? corners(q, true, L) : []; if (!cs.length) return { pts: spline(q, tol, true), name: 'loop' };
    const r = q.slice(cs[0]).concat(q.slice(0, cs[0]), [q[cs[0]]]), at = cs.map(c => c - cs[0]).concat([q.length]); return { pts: pieces(r, at, tol, true), name: 'shape' };
  }
  const cs = shapes ? corners(p, false, L) : []; if (!cs.length || gentle(p, S, cs)) return { pts: spline(p, tol, false), name: 'curve' };
  return { pts: pieces(p, [0, ...cs, p.length - 1], tol, false), name: 'path' };
}
// Straight and curved pieces between corners, joined exactly where neighbouring straight pieces cross.
function pieces(p, at, tol, closed) {
  const seg = []; for (let i = 0; i < at.length - 1; i++) { const s = p.slice(at[i], at[i + 1] + 1); if (s.length < 3) { seg.push({ s, line: [s[0], s[s.length - 1]] }); continue; } const g = Math.floor(s.length * .1); seg.push({ s, line: isLine(s.slice(g, s.length - g), false) }); }
  const knot = at.map(i => p[i].slice()), k = seg.length, cross = (A, B, near) => { const a = A.line, b = B.line; if (!a || !b) return null; const u = [a[1][0] - a[0][0], a[1][1] - a[0][1]], v = [b[1][0] - b[0][0], b[1][1] - b[0][1]], z = u[0] * v[1] - u[1] * v[0]; if (Math.abs(z) < .3 * Math.hypot(...u) * Math.hypot(...v)) return null; const t = ((b[0][0] - a[0][0]) * v[1] - (b[0][1] - a[0][1]) * v[0]) / z, r = [a[0][0] + u[0] * t, a[0][1] + u[1] * t]; return D(r, near) < .04 ? r : null; };
  for (let i = 1; i < k; i++) knot[i] = cross(seg[i - 1], seg[i], knot[i]) || knot[i]; if (closed) knot[0] = knot[k] = cross(seg[k - 1], seg[0], knot[0]) || knot[0];
  const out = [knot[0]]; seg.forEach((g, i) => { const a = knot[i], b = knot[i + 1]; if (g.line) return out.push(b); const s = g.s.slice(); s[0] = a; s[s.length - 1] = b; const c = spline(even(s, Math.max(16, s.length)), tol, false); c[0] = a; c[c.length - 1] = b; out.push(...c.slice(1)); }); return out;
}
