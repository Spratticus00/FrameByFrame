// Color math and the wheel picture. Hue runs around the wheel, strength runs from the middle outwards, and brightness has its own slider.
export function toRgb([h, s, v]) { const f = n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); }; return [f(5), f(3), f(1)]; }
export function toHsv([r, g, b]) { r /= 255; g /= 255; b /= 255; const v = Math.max(r, g, b), d = v - Math.min(r, g, b), h = !d ? 0 : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, v ? d / v : 0, v]; }
export const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export function unhex(t) { let s = String(t).trim().replace(/^#/, ''); if (/^[0-9a-f]{3}$/i.test(s)) s = s.replace(/./g, '$&$&'); return /^[0-9a-f]{6}$/i.test(s) ? [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)) : null; }
export function paintWheel(c, v) {
  const n = c.width, g = c.getContext('2d'), I = g.createImageData(n, n), a = I.data, m = (n - 1) / 2, R = n / 2 - 1;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = x - m, dy = y - m, r = Math.hypot(dx, dy); if (r > R + 1) continue; const [q, w, e] = toRgb([(Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, Math.min(1, r / R), v]), i = 4 * (y * n + x);
    a[i] = q; a[i + 1] = w; a[i + 2] = e; a[i + 3] = 255 * Math.max(0, Math.min(1, R + 1 - r));
  }
  g.putImageData(I, 0, 0);
}
// Where a color sits on the wheel, as fractions of its width, and the other way round.
export const spotOf = ([h, s]) => [.5 + Math.cos(h * Math.PI / 180) * s / 2, .5 + Math.sin(h * Math.PI / 180) * s / 2];
export const atSpot = (x, y, v) => [(Math.atan2(y - .5, x - .5) * 180 / Math.PI + 360) % 360, Math.min(1, Math.hypot(x - .5, y - .5) * 2), v];
