import * as store from './store.js';
import { makeMovie } from './movie.js';
import * as P from './paint.js';
import { align } from './match.js';
import * as C from './color.js';
import { tidy, prune } from './shapes.js';
import { FX, GROUPS, SR, buffer, decode, findSound, got, heard, lasts, wav, schedule, shape, STEP } from './sound.js';
import { TOPICS } from './help.js';
import { NEWS, later } from './news.js';
import { cam, LS, toy } from './camera.js';

const $ = id => document.getElementById(id), stage = $('stage'), sg = stage.getContext('2d', { alpha: false });
const CW = 104, uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8), mod = e => e.metaKey || e.ctrlKey, mac = /Mac/.test(navigator.platform);
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props) { const v = props[k]; if (v == null) continue; if (k in e && k !== 'list' && !k.startsWith('aria')) e[k] = v; else e.setAttribute(k, v); }
  e.append(...kids.flat().filter(k => k != null && k !== false)); return e;
}
const PATHS = { rub: '<path d="M14 4l6 6-9 9H7l-4-4z"/><path d="M8.500 9.500l6 6M11 20h9"/>', warn: '<path d="M12 3l10 17H2z"/><path d="M12 10v4M12 17v.1"/>', ghost: '<path d="M5 21V11a7 7 0 0114 0v10l-3-2-2 2-2-2-2 2-2-2z"/><path d="M9.500 11v1M14.500 11v1"/>', speed: '<path d="M4 18a9 9 0 1116 0"/><path d="M12 15l4-5"/>', check: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>', select: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M11 4h2M11 20h2M4 11v2M20 11v2"/>', laser: '<path d="M4 20L16 8"/><path d="M19 2v3M22 5h-3M15 3l1 2M21 9l-2-1"/>', mouse: '<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/>', name: '<path d="M9 5h6M9 19h6M12 5v14"/>', keys: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h1M10 10h1M14 10h1M18 10h0M7 14h10"/>', bucket: '<path d="M10 3l9 9-7 7a2 2 0 01-3 0l-6-6a2 2 0 010-3z"/><path d="M3 12h16M8 5L6 3"/><path d="M21 16c1 2 1 4 0 4s-1-2 0-4z"/>', flag: '<path d="M6 21V4h12l-3 4 3 4H6"/>', camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l2-3h4l2 3"/><circle cx="12" cy="13" r="4"/>', play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>', stop: '<rect x="6" y="6" width="12" height="12" fill="currentColor"/>', title: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 9h8M12 9v6"/>', pen: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', screen: '<rect x="3" y="4" width="18" height="13" rx="1"/><path d="M8 21l2-4M16 21l-2-4M7 14l4-5 3 3 2-2 2 4"/>', star: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"/>', dropper: '<path d="M4 20l1-4 9-9 3 3-9 9z"/><path d="M13 6l5 5M15 8l3-3a2 2 0 013 3l-3 3"/>', undo: '<path d="M9 5L4 10l5 5"/><path d="M4 10h10a5 5 0 010 10h-3"/>', redo: '<path d="M15 5l5 5-5 5"/><path d="M20 10H10a5 5 0 000 10h3"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>', left: '<path d="M14 5l-7 7 7 7"/>', right: '<path d="M10 5l7 7-7 7"/>', film: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M8 5v14M16 5v14M3 12h5M16 12h5"/>', folder: '<path d="M3 6h6l2 3h10v11H3z"/>', loop: '<path d="M17 2l4 4-4 4"/><path d="M3 12v-2a4 4 0 014-4h14M7 22l-4-4 4-4"/><path d="M21 12v2a4 4 0 01-4 4H3"/>', more: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', wipe: '<path d="M12 21V11"/><path d="M9 21h6"/><circle cx="12" cy="6" r="3"/><path d="M4 13l3 3M4 16l3-3M17 13l3 3M17 16l3-3"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', sound: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 010 6M19 6a8 8 0 010 12"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>', unlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 017.5-2"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>', down: '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>' };
const ic = n => { const s = document.createElement('span'); s.innerHTML = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`; return s.firstChild; };
const btn = (label, onclick, icon, props) => h('button', { type: 'button', onclick, ...props }, icon && ic(icon), h('span', {}, label));
const set = (id, icon, label) => $(id).replaceChildren(ic(icon), h('span', { className: 'l' }, label));

// ---------- The movie and its history ----------
let p, sel = null, undo = [], redo = [], last = '', dirty = true, tab = null, busy = false, playing = null, dead = false;
const newName = async () => { let n = []; try { n = (await store.list()).map(m => m.name); } catch (e) { } let i = 1; while (n.includes('My movie' + (i > 1 ? ' ' + i : ''))) i++; return 'My movie' + (i > 1 ? ' ' + i : ''); };
const isTitle = f => f.kind === 'title' || f.kind === 'credits', flip = () => p && p.mode === 'flip', page = () => ({ id: uid(), kind: 'page', paper: p.paper || '#ffffff', strokes: [] });
const fresh = async mode => ({ ...(mode ? { mode, w: 1920, h: 1080 } : { w: 1280, h: 720 }), id: uid(), name: await newName(), created: Date.now(), modified: Date.now(), fps: 8, frames: [], clips: [], insertAt: null });
const snap = () => JSON.stringify([p.frames, p.fps, p.insertAt, p.w, p.h, p.plate, p.smart, p.paper, p.clips, p.line || null]);
const at = () => p.insertAt == null ? p.frames.length : Math.min(p.insertAt, p.frames.length);
const cur = () => stk ? stk.page : p.frames.find(f => f.id === sel);
// ---------- Stickers ----------
// `shelf` is the person's own stickers. While one is being drawn, `stk` holds it and the picture area becomes a clear sheet with its own undo.
let shelf = [], stk = null;
const known = list => (list || []).forEach(d => P.art.set(d.id, d));
function openSticker(d) {
  const a = p.w / p.h, list = d ? JSON.parse(JSON.stringify(d.strokes)).map(function fitIn(s) { s.p = s.p.map((v, i) => i % 2 ? v : .5 + (v - .5) * d.a / a); if (s.t === 'fill') s.r = s.r.map(q => q.map((v, i) => i % 2 ? v : Math.round(5000 + (v - 5000) * d.a / a))); if (s.x) s.x = s.x.map(fitIn); return s; }) : [];
  dropPick(); stopPlay(); drawing.cur = drawing.hover = null; drawing.t = 'pen'; stk = { of: d || null, page: { id: 'sticker', kind: 'page', sticker: true, strokes: list }, last: JSON.stringify(list), undo: [], redo: [] }; tab = 'draw'; sheet();
  tip(d ? '' : 'Draw your sticker. The checkered part stays see-through.', null, 8000);
}
function sheet() { ['bMore', 'bMovies', 'bExport', 'bSave', 'saves', 'name', 'dock'].forEach(i => $(i).inert = !!stk); document.querySelector('footer').inert = !!stk; document.body.classList.toggle('stk', !!stk); dirty = true; panel(); refresh(); }
async function keepSticker() {
  dropPick();
  const a = p.w / p.h, list = stk.page.strokes, box = P.artBox(list, a); if (!box) return tip('Draw something first.');
  const d = { id: 'my' + uid(), a, strokes: prune(list, a), box }, i = stk.of ? shelf.findIndex(x => x.id === stk.of.id) : -1; known([d]); i < 0 ? shelf.push(d) : shelf[i] = d; // stickers already placed keep their old look
  stk = null; drawing.t = 'stamp'; drawing.id = d.id; drawing.scale = 100; drawing.turn = 0; sheet(); tip('Sticker saved. Click the picture to place it.');
  try { await store.saveShelf(shelf); } catch (e) { console.error(e); tip('This sticker could not be saved for next time.'); }
}
// Saves run one at a time. Edits made while one is running are saved together in the next, so the newest version is always on its way.
let saving = Promise.resolve(true), waiting = null;
function save(blobs) {
  p.modified = Date.now(); const copy = JSON.parse(JSON.stringify(p)); if (dead) say('Saving');
  if (waiting && waiting.copy.id === copy.id) { waiting.copy = copy; Object.assign(waiting.blobs, blobs); return waiting.done; }
  const job = waiting = { copy, blobs: { ...blobs } };
  return job.done = saving = saving.then(() => { if (waiting === job) waiting = null; return store.save(job.copy, job.blobs); }).then(() => { dead = false; say('Saved on this computer'); return true; }, e => { console.error(e); dead = true; say(e && e.name === 'QuotaExceededError' ? 'Not saved: this computer is out of space' : 'Not saved: storage is turned off here', true); return false; });
}
const say = (t, bad) => { $('saved').textContent = t; $('saved').className = bad ? 'bad' : ''; };
function commit(blobs) {
  if (stk) { const now = JSON.stringify(stk.page.strokes); if (now !== stk.last) { stk.undo.push(stk.last); stk.redo = []; stk.last = now; } dirty = true; refresh(); return Promise.resolve(true); }
  const now = snap(); if (now !== last) { undo.push(last); for (let n = undo.reduce((a, s) => a + s.length, 0); undo.length > 150 || n > 3e7 && undo.length > 10;) n -= undo.shift().length; // keeps long flipbooks from filling memory
    redo = []; last = now; }
  const r = save(blobs); refresh(); return r;
}
function travel(from, to) {
  dropPick();
  if (stk) { const [a, b] = from === undo ? [stk.undo, stk.redo] : [stk.redo, stk.undo]; if (!a.length) return; b.push(stk.last); stk.last = a.pop(); stk.page.strokes = JSON.parse(stk.last); dirty = true; panel(); return refresh(); }
  if (!from.length || playing) return; to.push(last); last = from.pop(); const was = p.frames.indexOf(cur());
  [p.frames, p.fps, p.insertAt, p.w, p.h, p.plate, p.smart, p.paper, p.clips, p.line] = JSON.parse(last); if (!clip()) clipId = null;
  if (!cur()) sel = flip() ? p.frames[Math.max(0, Math.min(was, p.frames.length - 1))].id : null; layout(); save(); refresh(); panel();
}
async function load(q) {
  if (p) dropPick(); stopPlay(); p = q; const all = p.clips || [], fits_ = all.filter(c => c.key || FX[c.fx]), lost = all.length - fits_.length; p.clips = fits_; p.saves = p.saves || []; clipId = null; fits_.forEach(c => { if (c.fx === 'fart' && c.name === 'Reverb fart') c.name = FX.fart[0]; }); /* its name before there were three */ known(Object.values(p.art || {})); toy.green = !!p.gs; sel = null; undo = []; redo = []; LS.set('last', p.id); drawing.cur = null; tip('');
  if (flip()) { cam.off(); if (!p.frames.length) p.frames.push(page()); sel = p.frames[p.frames.length - 1].id; tab = 'draw'; drawing.t = 'pen'; drawing.c = '#111111'; if (p.frames.length === 1) tip('Draw something, then press the red button for a new page.', null, 9000); }
  else { if (tab === 'draw') tab = null; if (cam.state === 'off' && LS.get('camOn') && !__PREVIEW__) cam.start(undefined, true); }
  document.body.classList.toggle('flip', flip()); last = snap(); $('name').value = p.name; pics.clear(); layout(); refresh(); panel();
  try { const u = store.used(p), junk = (await store.blobKeys(p.id)).filter(k => !u.has(k)); if (junk.length) await store.removeBlobs(junk); } catch (e) { }
  readyClips(); if (lost) tip(`${lost} sound${lost > 1 ? 's' : ''} in this movie ${lost > 1 ? 'are' : 'is'} no longer in the app, so ${lost > 1 ? 'they were' : 'it was'} taken off the timeline.`, null, 9000);
}

// ---------- Save states ----------
// Each save is the whole movie at one moment. p.saves lists them: { n: '5.1', k: where it is stored, t: when, h: a fingerprint of the content, l: the line it belongs to }.
// p.line is the run of saves being added to: pre is the start of their names ('' or '5.') and from is the save it grew out of. Going back starts a new line, and no save is ever replaced.
const ROOT = { id: '', pre: '', from: '' }, line = () => p.line || ROOT;
const print = () => { const s = last.slice(0, -JSON.stringify(p.line || null).length - 2).split(p.id).join(''); let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) + c | 0; } return s.length + '.' + (a >>> 0) + '.' + (b >>> 0); };
const inLine = pre => p.saves.filter(v => v.n.startsWith(pre) && !v.n.slice(pre.length).includes('.')).map(v => +v.n.slice(pre.length));
const byName = (a, b) => { const x = a.n.split('.'), y = b.n.split('.'); for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i]; return x.length - y.length; };
async function makeSave() {
  if (stk || busy || drawing.cur) return; settle(); if (playing) { const v = playing.voice; stopPlay(); if (v) await v.done; } if (!p.frames.length) return tip('Add something to your movie first, then save it.');
  commit(); const l = line(), n = l.pre + (Math.max(0, ...inLine(l.pre)) + 1), k = p.id + '/' + uid(), blob = new Blob([JSON.stringify({ s: JSON.parse(last), gs: p.gs || null })]);
  const keep_ = new Set(p.kept || []), all = store.used({ ...p, saves: [], kept: [] }); all.forEach(x => { if (!x.endsWith('~')) keep_.add(x); }); p.kept = [...keep_];
  p.saves.push({ n, k, t: Date.now(), h: print(), l: l.id }); mem.set(k, blob); savesUI(); const ok = await save({ [k]: blob }); if (ok) mem.delete(k);
  tip(ok ? `Save ${n} made.` : `Save ${n} could not be stored on this computer, so it will be gone when the app closes.`, null, ok ? 2500 : 9000);
}
async function goTo(n) {
  const v = p.saves.find(x => x.n === n), q = p; if (!v || stk || busy || drawing.cur) return; if (playing) { const r = playing.voice; stopPlay(); if (r) await r.done; } hush();
  let d; try { d = JSON.parse(await (await getBlob(v.k)).text()); } catch (e) { console.error(e); return tip(`Save ${n} could not be opened.`); } if (p !== q) return;
  const was = p.frames.indexOf(cur()), cut = n.lastIndexOf('.') + 1, pre = n.slice(0, cut), newest = Math.max(...inLine(pre)) === +n.slice(cut) && !p.saves.some(x => x.n.startsWith(n + '.'));
  commit(); [p.frames, p.fps, p.insertAt, p.w, p.h, p.plate, p.smart, p.paper, p.clips] = d.s; p.gs = d.gs; toy.green = tab === 'green' || !!p.gs;
  p.line = { id: uid(), pre: newest ? pre : n + '.', from: n }; picks.clear(); clipId = null; if (!cur()) sel = flip() ? p.frames[P.clamp(was, 0, p.frames.length - 1)].id : null; anchor = sel;
  commit(); layout(); panel(); readyClips(); tip(`Back at Save ${n}. ${mac ? '⌘Z' : 'Ctrl+Z'} returns to where you were.`, null, 5000);
}
// The list in the top bar. Its closed label says where the movie is now.
let savesSig = ''; function savesUI() {
  const el = $('saves'), now = print(), same = p.saves.filter(v => v.h === now).pop(), l = line(), base = same || p.saves.filter(v => v.l === l.id).pop(), from = base ? base.n : l.from, sig = p.id + p.saves.length + (same ? 'at' : 'after') + from; if (sig === savesSig) return; savesSig = sig;
  const today = new Date().toDateString(), when = t => { const d = new Date(t); return d.toDateString() === today ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString([], { month: 'short', day: 'numeric' }); };
  el.replaceChildren(h('option', { value: '', hidden: true }, !p.saves.length ? 'No saves yet' : same ? `At Save ${from}` : from ? `Changed since Save ${from}` : 'Before the first save'), ...[...p.saves].sort(byName).map(v => h('option', { value: v.n }, '\u2003'.repeat(v.n.split('.').length - 1) + `Save ${v.n} (${when(v.t)})`))); el.value = ''; el.disabled = !p.saves.length;
}

// ---------- Picture cache ----------
const pics = new Map(), MAXPICS = 60, mem = new Map(); // mem keeps photos usable even when storage is off
const getBlob = async k => mem.get(k) || store.blob(k).catch(() => null);
function pic(k) {
  if (!k) return null; let e = pics.get(k);
  if (e) { pics.delete(k); pics.set(k, e); return e.img; }
  pics.set(k, e = { img: null }); e.wait = getBlob(k).then(b => b && createImageBitmap(b)).then(i => { e.img = i || null; dirty = true; }).catch(() => { });
  if (pics.size > MAXPICS) { const [ok, ov] = pics.entries().next().value; pics.delete(ok); ov.wait.then(() => { if (!pics.has(ok) && ov.img) { ov.img.close(); ov.img = null; } }); }
  return null;
}
const need = async f => { const ks = [f.img && f.img + '~', f.out && f.out.length && f.plate && f.plate + '~', f.gs && f.gs.bg.key].filter(Boolean); ks.forEach(pic); await Promise.all(ks.map(k => pics.get(k) && pics.get(k).wait)); };
const smart = f => p.smart === false || !f.plate ? { ...f, fit: null } : f;
// How each photo lines up with its empty set, worked out once per photo.
const fits = new Map(), fitKey = f => f.img + '|' + (f.plate || p.plate);
async function matchUp(f) {
  const k = fitKey(f), plate = f.plate || p.plate; if (f.fit && f.plate) return; if (!fits.has(k)) { const ks = [f.img + '~', plate + '~']; ks.forEach(pic); await Promise.all(ks.map(x => pics.get(x) && pics.get(x).wait)); const a = pic(ks[0]), b = pic(ks[1]); if (!a || !b) return; try { fits.set(k, align(a, b, p.w / p.h)); } catch (e) { console.error(e); return; } }
  if ((f.out || []).length && !f.fit && fitKey(f) === k && p.frames.includes(f)) { f.fit = fits.get(k); last = snap(); save(); timeline(); } dirty = true;
}
const paintFrame = (g, W, H, f, u) => P.frame(g, W, H, smart(f), f.img ? pic(f.img + '~') : null, f.gs && f.gs.bg.key ? pic(f.gs.bg.key) : null, u, f.plate && (f.out && f.out.length || f.outNow) ? pic(f.plate + '~') : null);

// ---------- Stage ----------
function layout() {
  const k = Math.min(1, 1280 / p.w); const W = Math.round(p.w * k), H = Math.round(p.h * k); if (stage.width !== W || stage.height !== H) { stage.width = W; stage.height = H; }
  const b = $('box').getBoundingClientRect(), s = Math.min((b.width - 8) / W, (b.height - 8) / H); $('wrap').style.width = Math.max(80, W * s) + 'px'; $('wrap').style.height = Math.max(45, H * s) + 'px'; dirty = true;
}
new ResizeObserver(() => p && layout()).observe($('box'));
let ghostC, liveC, ghostKey = '';
function loop() { requestAnimationFrame(loop); if (!p || document.hidden) return; const fresh_ = dirty; scene_(); if (fresh_ && !playing && cur()) showPick(stage.width, stage.height); }
function scene_() {
  const W = stage.width, H = stage.height;
  if (playing) return playTick(W, H);
  const f = cur();
  if (stk) { if (!dirty) return; dirty = false; const n = H / 24; for (let y = 0; y < 24; y++) for (let x = 0; x * n < W; x++) { sg.fillStyle = (x + y) % 2 ? '#d2d2d2' : '#e6e6e6'; sg.fillRect(x * n, y * n, n + 1, n + 1); } const l = drawing.cur ? [...f.strokes, drawing.cur] : f.strokes; P.strokes(sg, l, W, H); return rubTint(W, H, l); }
  if (f && f.kind === 'page') { if (!dirty) return; dirty = false; paintFrame(sg, W, H, { ...f, strokes: [] }); const list = drawing.cur ? [...f.strokes, drawing.cur] : f.strokes; pageGhost(W, H, f, list); P.strokes(sg, list, W, H); stampLeft(W, H, list); carrying(W, H, f); return rubTint(W, H, list); }
  if (f) { if (!dirty) return; dirty = false; const d = drawing.cur; paintFrame(sg, W, H, !d ? f : tab === 'out' ? { ...f, plate: f.plate || p.plate, fit: f.fit || fits.get(fitKey(f)), outNow: d } : { ...f, strokes: [...(f.strokes || []), d] }); if (tab === 'out' && drawing.tint && (f.out || []).length) tint(W, H, f); if (tab === 'draw' && drawing.trace) trace(W, H, f); if (tab === 'draw') { stampLeft(W, H, drawing.cur ? [...(f.strokes || []), drawing.cur] : f.strokes || []); carrying(W, H, f); } if (d ? d.f == null || d.t === 'erase' || d.t === 'mend' : true) rubTint(W, H, d && d.t !== 'out' && d.t !== 'back' ? [...(f.strokes || []), d] : f.strokes || []); return; }
  if (cam.state !== 'on' || !cam.source) return;
  if (p.gs && !picking) {
    // The live green screen works on a half-size picture so slower computers keep up.
    const w = Math.round(W / 2), hh = Math.round(H / 2); if (!liveC || liveC.width !== w || liveC.height !== hh) liveC = P.canvas(w, hh);
    cam.draw(liveC.getContext('2d'), w, hh); const bg = p.gs.bg.key ? pic(p.gs.bg.key) : P.scene(p.gs.bg.scene, W, H); sg.fillStyle = '#000'; sg.fillRect(0, 0, W, H); if (bg) P.fit(sg, bg, W, H, true); sg.drawImage(P.cutout(liveC, w, hh, p.gs), 0, 0, W, H);
  } else cam.draw(sg, W, H);
  if (!picking) ghost(W, H);
  if (LS_.grid) { sg.strokeStyle = 'rgba(255,255,255,.55)'; sg.lineWidth = 1.5; sg.beginPath(); for (const k of [1 / 3, 2 / 3]) { sg.moveTo(W * k, 0); sg.lineTo(W * k, H); sg.moveTo(0, H * k); sg.lineTo(W, H * k); } sg.stroke(); }
}
function ghost(W, H) {
  const o = LS_.ghost / 100; if (!o) return;
  const prev = p.frames.slice(0, at()).filter(f => f.kind === 'photo').slice(-LS_.ghostN); if (!prev.length) return;
  const key = W + JSON.stringify(prev) + prev.map(f => pic(f.img + '~') ? 1 : 0) + o;
  if (key !== ghostKey) {
    ghostKey = key; if (!ghostC || ghostC.width !== W || ghostC.height !== H) ghostC = [0, 1, 2].map(() => P.canvas(W, H)), ghostC.width = W, ghostC.height = H;
    prev.forEach((f, i) => paintFrame(ghostC[i].getContext('2d'), W, H, f));
  }
  prev.forEach((f, i) => { if (!pic(f.img + '~')) return; sg.globalAlpha = o * [1, .45, .25][prev.length - 1 - i]; sg.drawImage(ghostC[i], 0, 0); }); sg.globalAlpha = 1;
}
// Shows in red what has been erased on this page.
function rubTint(W, H, list) { if (tab === 'out' || !drawing.tint || drawing.t !== 'erase') return; const out = list.slice(list.map(s => s.t).lastIndexOf('page') + 1).filter(s => s.t === 'erase' || s.t === 'mend').map(s => ({ ...s, t: s.t === 'erase' ? 'out' : 'back' })); if (out.length) tint(W, H, { out }); }
let tintC; function tint(W, H, f) { tintC = tintC && tintC.width === W && tintC.height === H ? tintC : P.canvas(W, H); const c = tintC.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.drawImage(P.mask(f, W, H), 0, 0, W, H); c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(229,55,43,.45)'; c.fillRect(0, 0, W, H); sg.drawImage(tintC, 0, 0); }
// The remnant of the last page. It is cut away wherever this page has a line, so a kept line looks exactly as solid as on
// the page before, and the remnant appears only where something was erased or moved.
let remC, inkC;
function pageGhost(W, H, f, list) {
  if (!LS_.ghost) return; const i = p.frames.indexOf(f); if (!remC || remC.width !== W || remC.height !== H) { remC = P.canvas(W, H); inkC = P.canvas(W, H); }
  const g = remC.getContext('2d'), k = inkC.getContext('2d'); k.clearRect(0, 0, W, H); P.strokes(k, P.solid(list), W, H); for (let x = 0; x < 7; x++) k.drawImage(inkC, 0, 0); // makes the soft edges of the lines count fully
  for (let n = LS_.carry ? 1 : +LS_.ghostN; n > 0; n--) {
    const q = p.frames[i - n]; if (!q || q.kind !== 'page') continue; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); P.strokes(g, q.strokes, W, H);
    g.globalCompositeOperation = 'destination-out'; g.drawImage(inkC, 0, 0);
    sg.globalAlpha = LS_.ghost / 100 * [1, .5, .28][n - 1]; sg.drawImage(remC, 0, 0);
  }
  sg.globalAlpha = 1;
}
// Parts erased from a sticker placed on this very picture also stay faintly visible, as a guide.
function stampLeft(W, H, list) {
  const own = list.slice(list.map(s => s.t).lastIndexOf('page') + 1), st = own.filter(s => s.t === 'stamp'); if (!LS_.ghost || !st.length || !own.some(s => s.t === 'erase')) return;
  if (!remC || remC.width !== W || remC.height !== H) { remC = P.canvas(W, H); inkC = P.canvas(W, H); }
  const g = remC.getContext('2d'), k = inkC.getContext('2d'); k.clearRect(0, 0, W, H); P.strokes(k, P.solid(list), W, H); for (let x = 0; x < 7; x++) k.drawImage(inkC, 0, 0);
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); P.strokes(g, st, W, H); g.globalCompositeOperation = 'destination-out'; g.drawImage(inkC, 0, 0); sg.globalAlpha = LS_.ghost / 100; sg.drawImage(remC, 0, 0); sg.globalAlpha = 1;
}
// The chosen sticker follows the pointer until it is placed.
const seeThrough = () => { const v = drawing.clear[drawing.t] / 100; return v < 1 ? { al: v } : {}; };
const stampOf = (x, y) => { const d = P.art.get(drawing.id); return d && { t: 'stamp', id: d.id, s: +(P.artSize(d) * drawing.scale / 100).toFixed(5), ...(drawing.turn ? { r: drawing.turn } : {}), ...seeThrough(), p: [x, y] }; };
// Size and turn of the sticker under the pointer. Works before it is placed and while the button is held down.
const aiming = () => !stk && !playing && drawing.t === 'stamp' && !!drawing.hover && canDraw(cur()) && P.art.has(drawing.id);
function aim(scale, turn) {
  drawing.scale = P.clamp(scale, 5, 300); drawing.turn = ((Math.round(turn) + 180) % 360 + 360) % 360 - 180;
  if (drawing.cur && drawing.cur.t === 'stamp') drawing.cur = stampOf(...drawing.cur.p); dirty = true;
  if ($('stSize')) { $('stSize').value = drawing.scale; $('stTurn').value = drawing.turn; $('stSizeV').textContent = Math.round(drawing.scale) + '%'; $('stTurnV').textContent = drawing.turn + '°'; }
}
// One tap turns one degree. Holding the key starts slowly, then speeds up over about two seconds.
let spin = null;
function startSpin(dir, key) {
  stopSpin(); spinBy(dir); const me = spin = { key, t0: performance.now() + 280, last: 0, part: 0 };
  const go = now => {
    if (spin !== me) return; if (!aiming() && !picked()) return stopSpin();
    const held = (now - me.t0) / 1000; if (held > 0) { me.part += (20 + 200 * Math.min(1, held / 2) ** 2) * Math.min(.05, held - me.last); me.last = held; const n = Math.floor(me.part); if (n) { me.part -= n; spinBy(dir * n); } }
    requestAnimationFrame(go);
  }; requestAnimationFrame(go);
}
const stopSpin = () => { spin = null; };
const spinBy = n => picked() ? shape_({ deg: pick.deg + n }) : aim(drawing.scale, drawing.turn + n);
addEventListener('keyup', e => { if (spin && e.key === spin.key) stopSpin(); }); addEventListener('blur', stopSpin);
stage.addEventListener('wheel', e => { const on = picked(); if (!aiming() && !on) return; e.preventDefault(); const d = P.clamp(e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 100 : 1) * (e.ctrlKey ? 8 : 1), -240, 240); if (on) shape_({ k: pick.k * Math.exp(-d * .001) }); else aim(drawing.scale * Math.exp(-d * .001), drawing.turn); }, { passive: false });
function carrying(W, H, f) { if (dropper || drawing.t !== 'stamp' || !drawing.hover || drawing.cur || !canDraw(f)) return; const s = stampOf(...drawing.hover); if (s) { sg.globalAlpha = .55; P.strokes(sg, [s], W, H); sg.globalAlpha = 1; } }
// Copies the last page's drawing onto a page nobody has drawn on yet.
function fill(f) {
  if (!f || f.kind !== 'page' || !LS_.carry || f.strokes.length || f.blank) return false; const q = p.frames[p.frames.indexOf(f) - 1];
  if (!q || q.kind !== 'page' || !q.strokes.length) return false; f.strokes = [...JSON.parse(JSON.stringify(prune(q.strokes, p.w / p.h))), { t: 'page', p: [] }]; return true;
}
function trace(W, H, f) { // never over this picture's own drawing, so its colors stay true
  const q = p.frames[p.frames.indexOf(f) - 1]; if (!q || !q.strokes || !q.strokes.length) return; if (!remC || remC.width !== W || remC.height !== H) { remC = P.canvas(W, H); inkC = P.canvas(W, H); }
  const g = remC.getContext('2d'), k = inkC.getContext('2d'); k.clearRect(0, 0, W, H); P.strokes(k, P.solid(drawing.cur ? [...(f.strokes || []), drawing.cur] : f.strokes), W, H); for (let x = 0; x < 7; x++) k.drawImage(inkC, 0, 0);
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); P.strokes(g, q.strokes, W, H); g.globalCompositeOperation = 'destination-out'; g.drawImage(inkC, 0, 0); sg.globalAlpha = .28; sg.drawImage(remC, 0, 0); sg.globalAlpha = 1;
}

// ---------- Settings kept on this computer ----------
const LS_ = Object.assign({ tidyOut: false, carry: true, spill: true, hear: false, recHere: false, tidy: true, shapes: true, smooth: 1, ghost: 35, ghostN: 1, grid: false, steady: true, more: false, click: true }, LS.get('set', {}));
const setting = (k, v) => { LS_[k] = v; LS.set('set', LS_); };

// ---------- Taking photos ----------
const toBlob = (c, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('photo')), 'image/jpeg', q));
// Takes one picture and gets it ready to store. Used for photos and for the empty set.
async function grab(paintTo, w, hh, steady) {
  if (!p.plate && !p.frames.some(f => f.kind === 'photo')) { const k = Math.min(1, 1920 / Math.max(w, hh)); p.w = Math.round(w * k / 2) * 2; p.h = Math.round(hh * k / 2) * 2; layout(); }
  const c = P.canvas(p.w, p.h); paintTo(c.getContext('2d', { willReadFrequently: true }), p.w, p.h);
  const i = at(), before = p.frames.slice(0, i).reverse().find(f => f.kind === 'photo');
  const ref = before ? before.img : p.plate;
  if (steady && ref) { pic(ref + '~'); await pics.get(ref + '~').wait; const im = pic(ref + '~'), g = im && P.drift(im, c); if (g) P.applyGain(c, g); }
  const k = Math.min(1, 960 / p.w), s = P.canvas(p.w * k, p.h * k), g = s.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, s.width, s.height);
  const [big, small] = await Promise.all([toBlob(c, .93), toBlob(s, .85)]), key = p.id + '/' + uid();
  mem.set(key, big); mem.set(key + '~', small); pic(key + '~');
  return { key, blobs: { [key]: big, [key + '~']: small } };
}
// Photos leave memory once they are safely stored.
const keep = ({ key, blobs }) => commit(blobs).then(ok => { if (ok) { mem.delete(key); mem.delete(key + '~'); } });
async function addPhoto(...a) {
  const got = await grab(...a), i = at(), id = uid(), key = got.key;
  p.frames.splice(i, 0, { id, kind: 'photo', img: key, strokes: [], gs: p.gs ? JSON.parse(JSON.stringify(p.gs)) : null }); if (p.insertAt != null) p.insertAt = i + 1;
  keep(got);
}
async function shootPlate() {
  const size = cam.size(); if (busy || !size) return; if (sel) select(null, true); busy = true;
  try { shutter(); const got = await grab((g, W, H) => cam.draw(g, W, H), ...size, LS_.steady); p.plate = got.key; toy.hide = false; keep(got); await pics.get(got.key + '~').wait; tip('Empty set saved. Now add your figure and its support, and take photos.'); }
  catch (e) { console.error(e); tip('That photo did not work. Try again.'); }
  busy = false; panel();
}
async function shoot() {
  if (stk) return;
  if (busy || document.querySelector('dialog[open]')) return;
  if (playing) return halt();
  if (flip()) return newPage();
  if (sel) { select(null); return tip('Back at the camera. Press again to take a photo.'); }
  if (cam.state === 'off') return cam.start();
  const size = cam.size(); if (!size) return;
  busy = true;
  try { shutter(); await addPhoto((g, W, H) => cam.draw(g, W, H), ...size, LS_.steady); guide(); scrollTo(at()); }
  catch (e) { console.error(e); tip('That photo did not work. Try again.'); }
  busy = false;
}
function newPage(end) { if (drawing.cur || stk) return; dropPick(); picks.clear(); flick(); const i = end || !cur() ? p.frames.length : p.frames.indexOf(cur()) + 1, n = page();
  // A new page starts with everything from the page before it. Rub out what moves: the ghost still shows where it was.
  p.frames.splice(i, 0, n); if (!LS_.carry) n.blank = true; else fill(n); sel = n.id; commit(); dirty = true; panel(); scrollTo(i); tip(p.frames.length === 2 ? LS_.carry ? 'Your drawing is copied over. Erase the part that moves and draw it in its new place.' : 'The faded ghost shows your last page. Draw it again, moved a little.' : '', null, 8000); }
async function importPhotos(files) {
  if (stk) return;
  if (flip()) return tip('Pictures can only be added to camera movies.');
  busy = true; const list = [...files].filter(f => /^image\//.test(f.type)).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })); let bad = 0;
  for (const f of list) { try { const im = await createImageBitmap(f); await addPhoto((g, W, H) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); P.fit(g, im, W, H); }, im.width, im.height, false); im.close(); } catch (e) { bad++; } }
  busy = false; tip(bad ? `${bad} pictures could not be opened. Use JPG or PNG.` : `Added ${list.length} pictures.`);
}
function guide() {
  const n = p.frames.filter(f => f.kind === 'photo').length;
  tip(n === 1 ? 'First photo done. Now move your toy a tiny bit and press again.' : n === 2 ? 'See the ghost? It shows where your toy was before.' : n === 6 ? 'Press Play to watch it move.' : n === 3 && !cam.locked && !cam.practice ? ['Lock the camera so the light and focus stay the same.', ['Lock camera', () => { cam.lock(true); guideDone(); }, 'lock']] : '');
}
const guideDone = () => tip('Camera locked.');
let tipT; // messages clear themselves; 0 keeps one up until the next
function tip(t, b, ms) { if (Array.isArray(t)) [t, b] = t; clearTimeout(tipT); if (t && ms !== 0) tipT = setTimeout(() => tip(''), ms || (b ? 8000 : 5000)); $('tip').className = t ? '' : 'off'; $('tip').replaceChildren(h('span', {}, t || ''), ...(b ? [btn(...b)] : [])); }

// ---------- Editing ----------
// ---------- Highlighting several frames ----------
// `picks` holds the highlighted frames and `sel` the one on show. Every tool works on group().
const picks = new Set(); let anchor = null;
const group = () => { if (stk || !sel) return []; const l = picks.has(sel) ? p.frames.filter(f => picks.has(f.id)) : []; return l.length > 1 ? l : cur() ? [cur()] : []; };
const each = kind => group().filter(f => !kind || f.kind === kind);
function pickFrame(id, e) {
  const a = p.frames.findIndex(f => f.id === anchor), b = p.frames.findIndex(f => f.id === id);
  if (e.shiftKey && a >= 0) { picks.clear(); p.frames.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(f => picks.add(f.id)); return select(id, false, true); } // everything from the first to the last
  if (!mod(e)) return select(id);
  if (!group().length || !picks.has(sel)) { picks.clear(); if (sel) picks.add(sel); }
  if (picks.has(id) && picks.size > 1) { picks.delete(id); if (sel === id) id = [...picks].pop(); else id = sel; } else picks.add(id);
  anchor = id; select(id, false, true);
}
function pickAll() { if (!p.frames.length || stk) return; if (!sel) sel = p.frames[p.frames.length - 1].id; picks.clear(); p.frames.forEach(f => picks.add(f.id)); select(sel, false, true); }
function select(id, keepPanel, keepPicks) { if (id == null && flip()) return; dropPick(); if (playing) stopPlay(); if (!keepPicks) { picks.clear(); anchor = id; } sel = id; clipId = null; dirty = true; drawing.cur = null; tip(''); if (flip() && fill(cur())) commit(); refresh(); if (!keepPanel && tab && tab !== 'camera') panel(); $('ring').hidden = true; }
function step(d) { if (flip() && d > 0 && cur() === p.frames[p.frames.length - 1]) return newPage(); const order = p.frames.map(f => f.id); if (!flip()) order.splice(at(), 0, null); const i = order.indexOf(sel) + d; if (i >= 0 && i < order.length) { select(order[i]); scrollTo(i); } }
const putBack = n => `Deleted${n > 1 ? ` ${n} frames` : ''}. ${mac ? '⌘Z' : 'Ctrl+Z'} brings ${n > 1 ? 'them' : 'it'} back.`;
function removeFrame() {
  if (clip() && !playing && !stk) return removeClip(); if (playing || stk) return; const list = sel ? group() : at() ? [p.frames[at() - 1]] : []; if (!list.length) return;
  const i = p.frames.indexOf(list[0]); if (p.insertAt != null) p.insertAt -= list.filter(f => p.frames.indexOf(f) < p.insertAt).length;
  reanchor(list); p.frames = p.frames.filter(f => !list.includes(f)); if (p.insertAt != null && p.insertAt >= p.frames.length) p.insertAt = null;
  if (flip() && !p.frames.length) p.frames.push(page());
  if (sel) { const next = p.frames[i] || (flip() || list.length > 1 ? p.frames[p.frames.length - 1] : null); sel = next ? next.id : null; } picks.clear(); anchor = sel;
  commit(); dirty = true; panel(); tip(putBack(list.length), null, 2500);
}
function copyFrame() {
  const list = group(); if (!list.length) return; const i = p.frames.indexOf(list[list.length - 1]) + 1, made = list.map(f => ({ ...JSON.parse(JSON.stringify(f)), id: uid() })), main = made[Math.max(0, list.indexOf(cur()))];
  p.frames.splice(i, 0, ...made); if (p.insertAt != null && i <= p.insertAt) p.insertAt += made.length; picks.clear(); if (made.length > 1) made.forEach(f => picks.add(f.id)); sel = anchor = main.id; commit(); dirty = true; panel(); scrollTo(i);
}
// Moves frames together to a gap in the timeline, counted before they are lifted out.
function moveBlock(list, gap) { const before = p.frames.slice(0, gap).filter(f => !list.includes(f)).length, rest = p.frames.filter(f => !list.includes(f)); rest.splice(before, 0, ...list); if (rest.every((f, i) => f === p.frames[i])) return; p.frames = rest; commit(); dirty = true; }
// One step left or right. Frames that are apart keep their spacing until they reach the end.
function nudge(d) {
  const list = group(), a = p.frames.slice(), has = f => list.includes(f), n = a.length; if (!list.length) return;
  if (d < 0) { for (let i = 1; i < n; i++) if (has(a[i]) && !has(a[i - 1])) [a[i - 1], a[i]] = [a[i], a[i - 1]]; } else for (let i = n - 2; i >= 0; i--) if (has(a[i]) && !has(a[i + 1])) [a[i + 1], a[i]] = [a[i], a[i + 1]];
  if (a.every((f, i) => f === p.frames[i])) return; p.frames = a; commit(); dirty = true; scrollTo(a.indexOf(d < 0 ? list[0] : list[list.length - 1]));
}
// No upper limit. Very slow speeds stop at one photo every 10 seconds.
function setFps(n) {
  n = parseFloat(n); if (!isFinite(n) || n <= 0) { sideUI(); return tip('Type a number bigger than 0.'); }
  p.fps = Math.max(.1, n); commit(); tip(p.fps > 60 ? 'Most screens show about 60 pictures a second, so some photos will be skipped.' : '');
}
function cameraHere() { const l = group(), i = p.frames.indexOf(l[l.length - 1]) + 1; p.insertAt = i >= p.frames.length ? null : i; sel = null; commit(); dirty = true; tip('New photos go here now.'); }

// ---------- Timeline ----------
const secsOf = f => !isTitle(f) ? 1 / p.fps : f.secs, total = () => p.frames.reduce((a, f) => a + secsOf(f), 0);
const cellX = i => (i + (i >= at() ? 1 : 0)) * CW; // the camera takes one place
const cells = new Map();
const see = new IntersectionObserver(es => es.forEach(e => { e.target.seen = e.isIntersecting; if (e.isIntersecting) thumb(e.target); }), { root: $('scroll'), rootMargin: '0px 500px' });
async function thumb(li) {
  const f = li.frame, sig = JSON.stringify([f.img, f.out, f.plate, f.fit, p.smart, f.paper, f.gs, f.strokes, f.text, f.sub, f.look, p.w, p.h]); if (li.sig === sig || !li.seen) return; li.sig = sig;
  await need(f); if (li.sig !== sig) return; const c = li.querySelector('canvas'), H = 112, W = Math.round(H * p.w / p.h); c.width = W; c.height = H; paintFrame(c.getContext('2d'), W, H, f, .45);
}
const camCell = h('li', {}, h('span', { className: 'n' }, ''), h('button', { type: 'button', className: 'cam', onclick: () => flip() ? newPage(true) : select(null) }));
function timeline() {
  const ol = $('cells'), keep = new Set(p.frames.map(f => f.id));
  for (const [id, li] of cells) if (!keep.has(id)) { see.unobserve(li); li.remove(); cells.delete(id); }
  const lit = new Set(group().map(f => f.id)), many = lit.size > 1;
  const order = p.frames.map((f, i) => {
    let li = cells.get(f.id);
    if (!li) { li = h('li', {}, h('span', { className: 'n' }), h('button', { type: 'button' }, h('canvas', { width: 1, height: 1 }))); li.children[1].onclick = e => { if (!li.moved) pickFrame(li.frame.id, e); }; dragCell(li); cells.set(f.id, li); see.observe(li); }
    li.frame = f; li.firstChild.textContent = !isTitle(f) ? (f.img && f.img === p.plate ? `${i + 1} (empty set)` : i + 1) : `${i + 1} (${f.secs} sec)`; const b = li.children[1]; b.setAttribute('aria-pressed', lit.has(f.id) && !playing); li.classList.toggle('main', many && f.id === sel && !playing); b.setAttribute('aria-label', (isTitle(f) ? 'Title ' : flip() ? 'Page ' : 'Photo ') + (i + 1)); if (li.seen) thumb(li); return li;
  });
  camCell.children[1].replaceChildren(ic(flip() ? 'plus' : 'camera'), flip() ? 'New page' : 'Camera');
  order.splice(at(), 0, camCell); camCell.children[1].setAttribute('aria-pressed', !sel && !flip() && !playing);
  order.forEach((li, i) => { if (ol.children[i] !== li) ol.insertBefore(li, ol.children[i] || null); });
  $('track').style.width = (p.frames.length + 1) * CW + 'px'; lines();
}
function scrollTo(i) { const s = $('scroll'), x = i * CW; if (x < s.scrollLeft + 20) s.scrollLeft = x - 60; else if (x + CW > s.scrollLeft + s.clientWidth - 20) s.scrollLeft = x + CW - s.clientWidth + 60; }
// Works for a mouse or pen. On a touch screen a swipe scrolls instead, and the arrow buttons move photos.
function drag(el, { start, move, end }) {
  el.addEventListener('pointerdown', e => {
    if (e.button || e.pointerType === 'touch') return; const x0 = e.clientX, y0 = e.clientY; let on = false, lastX = x0, timer;
    const mv = e => { lastX = e.clientX; if (!on && Math.hypot(e.clientX - x0, e.clientY - y0) > 6) { on = true; start(); timer = setInterval(() => { const s = $('scroll'), r = s.getBoundingClientRect(), d = lastX < r.left + 50 ? -14 : lastX > r.right - 50 ? 14 : 0; if (d) { s.scrollLeft += d; move(lastX); } }, 30); } if (on) move(lastX, x0); };
    const up = e => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); clearInterval(timer); if (on) { end(e.type === 'pointerup'); el.moved = true; setTimeout(() => el.moved = false); } };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
}
const slotAt = x => (x - $('cells').getBoundingClientRect().left) / CW;
function dragCell(li) {
  let to, list; drag(li, {
    start: () => { list = group().includes(li.frame) ? group() : [li.frame]; list.forEach(f => cells.get(f.id).classList.add('drag')); $('drop').hidden = false; to = null; },
    move: x => { const n = P.clamp(Math.round(slotAt(x)), 0, p.frames.length + 1); $('drop').style.left = Math.max(0, n * CW - 2) + 'px'; to = n > at() ? n - 1 : n; },
    end: ok => { cells.forEach(l => l.classList.remove('drag')); $('drop').hidden = true; if (ok && to != null) moveBlock(list, to); },
  });
}
// ---------- Sound lines ----------
// p.clips holds every sound: { id, line: 'fx' or 'vo', fx or key, name, at, u, vol, speed, pitch, spill, n, skip, locked }. speed 2 is twice as fast; pitch is in half steps, 12 to an octave.
// A sound belongs to a frame (`at`) and starts `u` of the way through it, so it stays with its picture when frames are added, moved or deleted, or the speed changes.
let clipId = null; const clip = () => clipId && p.clips.find(c => c.id === clipId) || null;
const linesOn = () => !stk && (tab === 'sound' || p.clips.length > 0);
function starts() { const s = []; let now = 0; p.frames.forEach(f => { s.push(now); now += secsOf(f); }); s.push(now); return s; }
const frameOf = c => Math.max(0, p.frames.findIndex(f => f.id === c.at));
const startOf = (c, s = starts()) => { const i = frameOf(c); return p.frames.length ? s[i] + (c.u || 0) * (s[i + 1] - s[i]) : 0; };
// How long a sound plays: to its own end, or until its frames are over. The end of the movie always stops it.
function lengthOf(c, s = starts()) { const a = startOf(c, s); let d = Math.max(.02, lasts(c)); if (c.line === 'fx' && !c.spill) d = Math.min(d, s[Math.min(frameOf(c) + (c.n || 1), p.frames.length)] - a); return d; }
// Seconds to a place on the timeline and back. `end` keeps the end of a frame on that frame when the camera sits after it.
function xOf(t, end, s = starts()) { const n = p.frames.length; if (!n) return 0; let i = 0; while (i < n - 1 && (end ? s[i + 1] < t - 1e-6 : s[i + 1] <= t + 1e-6)) i++; return cellX(i) + P.clamp((t - s[i]) / (s[i + 1] - s[i]), 0, 1) * CW; }
function spotAt(x) { const n = p.frames.length, c = at(), k = P.clamp(x / CW, 0, n + 1), i = Math.floor(k); if (i === c) return c < n ? [c, 0] : [n - 1, .999]; const j = i > c ? i - 1 : i; return j >= n ? [n - 1, .999] : [j, k - i]; }
const chips = new Map();
function lines() {
  const on = linesOn(); $('fxLine').hidden = $('voLine').hidden = !on; for (const [id, c] of chips) if (!on || !p.clips.some(x => x.id === id)) { c.remove(); chips.delete(id); } if (!on) return;
  const s = starts(), total = s[s.length - 1];
  for (const [line, el, words] of [['fx', $('fxLine'), 'Sound effects'], ['vo', $('voLine'), 'Voice-over']]) {
    const rows = [];
    if (!el.firstChild) el.append(h('span', { className: 'hint' }, words)); const list = p.clips.filter(c => c.line === line).map(c => { const a = startOf(c, s); return { c, a, b: Math.min(total, a + lengthOf(c, s)) }; }).sort((x, y) => x.a - y.a); el.firstChild.hidden = list.length > 0;
    list.forEach(({ c, a, b }) => {
      let el2 = chips.get(c.id); if (!el2) { el2 = h('button', { type: 'button', onclick: () => { if (!el2.moved) pickClip(c.id); } }, h('canvas', {}), h('span', {})); dragClip(el2, c.id); chips.set(c.id, el2); } if (el2.parentNode !== el) el.append(el2);
      const x = xOf(a, false, s) + 2, w = Math.max(28, xOf(b, true, s) - x - 2); let row = 0;
      while (rows[row] > x) row++; rows[row] = x + w + 2; // sounds that overlap play together, each on a row of its own so all can be seen and grabbed
      el2.style.cssText = `left:${x}px;width:${w}px;top:${4 + row * 32}px`; el2.className = 'chip ' + (line === 'vo' ? 'voice ' : '') + (c.locked ? 'locked' : ''); el2.setAttribute('aria-pressed', c.id === clipId);
      el2.lastChild.replaceChildren(...(c.locked ? [ic('lock'), ' '] : []), c.name); el2.title = c.locked ? c.name + ' (locked)' : c.name; el2.setAttribute('aria-label', `${c.name}, starts at ${flip() ? 'page' : 'frame'} ${frameOf(c) + 1}${c.locked ? ', locked' : ''}`); wave(el2, c, a, w, s);
    });
    el.rows = rows.length; el.style.height = 4 + Math.max(1, rows.length) * 32 + 'px';
  }
}
// The shape of the sound, stretched the same way as the frames above it.
function wave(el, c, a, w, s) {
  const q = shape(c), v = el.firstChild, W = Math.min(6000, Math.ceil(w / 2)), r = c.speed || 1, sig = JSON.stringify([!!q, a, w, c.skip, r]); if (v.sig === sig) return; v.sig = sig; v.width = W; v.height = 28; if (!q) return;
  const g = v.getContext('2d'), n = p.frames.length, x0 = parseFloat(el.style.left) - 2; g.fillStyle = '#fff'; let was = 0;
  for (let i = 0; i < W; i++) { const [j, u] = spotAt(x0 + (i + 1) / W * (w + 4)), t = Math.max(was, s[j] + u * (s[j + 1] - s[j]) - a); let m = 0; for (let k = Math.floor((was * r + (c.skip || 0)) / STEP), e = Math.max(k + 1, (t * r + (c.skip || 0)) / STEP); k < e; k++) if (q[k] > m) m = q[k]; was = t; const hh = Math.max(1, m * 24); g.fillRect(i, 14 - hh / 2, 1, hh); }
}
async function readyClips() { const q = p; await Promise.all(p.clips.filter(c => !got(c)).map(c => buffer(c, getBlob).catch(e => console.warn('sound', c.name, e)))); if (p === q && !playing) lines(); }
async function clipItems() { await readyClips(); const s = starts(), l = await Promise.all(p.clips.filter(got).map(async c => { try { return { ...await heard(c, getBlob), at: startOf(c, s), len: lengthOf(c, s), vol: c.vol }; } catch (e) { console.warn('sound', c.name, e); } })); return l.filter(Boolean); }
function pickClip(id) { hush(); if (playing) stopPlay(); if (stk) return; clipId = id; tab = 'sound'; panel(); refresh(); if (id) tip(''); }
function place(c, i, u) { c.at = p.frames[i].id; c.u = c.line === 'fx' ? 0 : +u.toFixed(4); }
const held = c => c.locked && (tip(`${c.name} is locked in place. Unlock it to move or delete it.`, ['Unlock', () => { c.locked = false; commit(); clipId = c.id; panel(); tip(''); }, 'unlock']), true);
// Effects step from frame to frame. Voice-overs slide freely.
function dragClip(el, id) {
  let grab = 0, to; const get = () => p.clips.find(c => c.id === id); el.addEventListener('pointerdown', e => { grab = e.clientX - el.getBoundingClientRect().left; });
  drag(el, {
    start: () => { to = null; const c = get(); if (playing) stopPlay(); if (held(c)) return; to = [frameOf(c), c.u || 0]; el.classList.add('drag'); },
    move: x => { if (!to) return; const c = get(), left = x - grab - $('cells').getBoundingClientRect().left; let [i, u] = spotAt(Math.max(0, left)); if (c.line === 'fx') { if (u > .5 && i < p.frames.length - 1) i++; u = 0; } to = [i, u]; el.style.left = cellX(i) + u * CW + 2 + 'px'; },
    end: ok => { el.classList.remove('drag'); if (!to) return; const c = get(); if (ok) { place(c, ...to); clipId = id; tab = 'sound'; commit(); panel(); } else lines(); },
  });
}
function moveClip(d) {
  const c = clip(); if (!c || playing || held(c)) return; let i = frameOf(c), u = c.u || 0;
  if (c.line === 'fx') i = P.clamp(i + d, 0, p.frames.length - 1); else { const s = starts(), t = P.clamp(startOf(c, s) + d * .05, 0, s[s.length - 1] - .01); i = 0; while (i < p.frames.length - 1 && s[i + 1] <= t + 1e-6) i++; u = P.clamp((t - s[i]) / (s[i + 1] - s[i]), 0, .999); }
  place(c, i, u); commit(); panel(); scrollTo(i + (i >= at() ? 1 : 0));
}
function removeClip() { const c = clip(); if (!c || held(c)) return; p.clips = p.clips.filter(x => x !== c); clipId = null; commit(); panel(); tip(`Deleted ${c.name}. ${mac ? '⌘Z' : 'Ctrl+Z'} brings it back.`, null, 2500); }
// When a frame goes, its sounds move to the next frame that stays.
function reanchor(gone) { p.clips.forEach(c => { const i = p.frames.findIndex(f => f.id === c.at); if (i < 0 || !gone.includes(p.frames[i])) return; const stays = f => !gone.includes(f), next = p.frames.slice(i).find(stays) || p.frames.slice(0, i).reverse().find(stays); c.at = next ? next.id : null; c.u = 0; }); }
function addClip(o, blobs, key) {
  if (playing) stopPlay(); const f = group()[0] || cur() || p.frames[p.frames.length - 1]; if (!f) return; const i = p.frames.indexOf(f); p.clips.push({ id: uid(), line: 'fx', at: f.id, u: 0, vol: 1, spill: LS_.spill, n: 1, ...o });
  if (key) keep({ key, blobs }); else commit(); readyClips(); scrollTo(i + (i >= at() ? 1 : 0)); tip(`${o.name} added to ${flip() ? 'page' : 'frame'} ${i + 1}.`, null, 2500);
}
async function addFile(file) {
  try { await decode(await file.arrayBuffer()); } catch (e) { return tip('That sound file could not be opened. Try an MP3 or WAV.'); }
  const s = await keepSound(file.name.replace(/\.\w+$/, '').slice(0, 40) || 'My sound', new Blob([file], { type: file.type })); if (s && p.frames.length) addMine(s);
}
// ---------- The person's own sounds ----------
// `mine` is kept for every movie. Adding one to a movie gives that movie its own copy, so the movie still works if the sound is deleted here.
let mine = [], mineId = '', sureSound = '';
const mineKey = s => 'mine/' + s.id, knowSounds = l => l.forEach(s => mem.set(mineKey(s), s.blob));
const saveMine = () => store.saveSounds(mine).then(() => true, e => { console.error(e); tip('My sounds could not be saved for next time. This computer may be out of space.'); return false; });
async function keepSound(name, blob) { const s = { id: uid(), name, blob }; mine.push(s); knowSounds([s]); mineId = s.id; if (tab === 'sound') panel(); if (await saveMine()) tip(`${name} saved to My sounds.`, null, 3000); return s; }
function addMine(s) { const same = p.clips.find(c => c.from === s.id && c.key), key = same ? same.key : p.id + '/' + uid(), o = { key, from: s.id, name: s.name }; if (same) return addClip(o); mem.set(key, s.blob); addClip(o, { [key]: s.blob }, key); }
function mineUI(has, n, word) {
  const s = mine.find(x => x.id === mineId);
  return [h('p', { className: 's' }, 'My sounds'), mine.length > 0 && h('div', { className: 'fx' }, mine.map(x => h('div', {}, h('button', { type: 'button', 'aria-label': 'Hear ' + x.name, 'aria-pressed': x.id === mineId, onclick: () => { mineId = x.id; sureSound = ''; panel(); hear({ key: mineKey(x) }); } }, x.name), h('button', { type: 'button', 'aria-label': `Add ${x.name} to ${word} ${n}`, title: `Add to ${word} ${n}`, disabled: !has, onclick: () => addMine(x) }, ic('plus'))))),
    s && h('div', { className: 'row' }, h('div', { className: 'w' }, h('input', { type: 'text', maxLength: 40, value: s.name, 'aria-label': 'Name of this sound', onchange: e => { s.name = e.target.value.trim() || s.name; saveMine(); panel(); }, onkeydown: e => { if (e.key === 'Enter') e.target.blur(); } })), btn(sureSound === s.id ? 'Yes, delete' : 'Delete', () => { if (sureSound !== s.id) { sureSound = s.id; return panel(); } hush(); mine = mine.filter(x => x !== s); mem.delete(mineKey(s)); mineId = sureSound = ''; saveMine(); panel(); tip('Sound deleted. Movies that use it keep their copy.'); }, 'trash', { className: sureSound === s.id ? 'go' : '' })),
    h('div', { className: 'row' }, btn('Record a sound', recordSound, 'mic', { disabled: !navigator.mediaDevices || !window.MediaRecorder }), btn('Add a file', () => pickFile('audio/*,.mp3,.wav,.m4a,.ogg', false, fs => addFile(fs[0])), 'folder'))];
}
const micTrouble = e => /NotFound/.test(e.name) ? 'No microphone found. Plug one in and try again.' : /NotAllowed|Security/.test(e.name) ? __PREVIEW__ ? 'The microphone isn’t allowed here. If the page just asked and reloaded, press Record again.' : 'The microphone isn’t allowed. Ask a grown-up to allow it for this app in the computer’s privacy settings.' : 'The microphone didn’t start. Check that it’s plugged in, then try again.';
// Records from the microphone, then lets the person trim, hear, name and keep it.
async function recordSound() {
  if (playing) stopPlay(); hush(); let stream, mr, over = false, ear, timer; const bits = [], title = dhead('Record a sound');
  const free = () => { over = true; clearTimeout(timer); if (ear) ear.disconnect(); if (stream) stream.getTracks().forEach(t => t.stop()); }, fail = t => { free(); dialog([dhead('Record a sound'), h('p', {}, t), btn('Try again', recordSound, 'mic', { className: 'go' })]); };
  dialog([title, h('p', { role: 'status' }, 'Starting the microphone. If you’re asked, choose Allow.')], free);
  try { // the clean-up meant for voices would swallow claps and crashes, so it is off
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); if (over) return free(); mr = new MediaRecorder(stream); await wake(); if (over) return;
  } catch (e) { console.warn('microphone', e.name, e.message); return over ? free() : fail(micTrouble(e)); }
  ear = actx.createMediaStreamSource(stream); const an = actx.createAnalyser(), a = new Float32Array(an.fftSize = 1024), fill = h('i', {}), time = h('b', {}, '0.0'), t0 = clock(); ear.connect(an);
  const watch = () => { if (over) return; an.getFloatTimeDomainData(a); fill.style.width = Math.min(100, Math.sqrt(a.reduce((x, v) => Math.max(x, Math.abs(v)), 0)) * 100) + '%'; time.textContent = (clock() - t0).toFixed(1); requestAnimationFrame(watch); };
  const done = () => { if (mr.state !== 'inactive') mr.stop(); };
  mr.ondataavailable = e => e.data.size && bits.push(e.data); mr.onstop = async () => { const closed = over; free(); if (closed) return; try { trimSound(await decode(await new Blob(bits, { type: mr.mimeType }).arrayBuffer()), fail); } catch (e) { console.error(e); fail('That recording did not work. Try again.'); } };
  mr.start(); timer = setTimeout(done, 60000); watch();
  dialog([dhead('Recording'), h('p', {}, 'Make your sound now, then press Stop.'), h('div', { className: 'meter' }, fill), h('p', { className: 's' }, time, ' seconds'), btn('Stop', done, 'stop', { className: 'go', id: 'recStop' })], free);
}
function trimSound(buf, fail) {
  const d = new Float32Array(buf.length); for (let c = 0; c < buf.numberOfChannels; c++) { const x = buf.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] += x[i] / buf.numberOfChannels; }
  const sr = buf.sampleRate, all = d.length / sr, found = findSound(d, sr); if (!found) return fail('That was too quiet to hear. Move closer to the microphone and try again.'); let [a, b] = found;
  const top = () => { let m = .001; for (let i = Math.floor(a * sr), e = Math.min(d.length, b * sr); i < e; i++) m = Math.max(m, Math.abs(d[i])); return m; }, gain = () => Math.min(20, .85 / top()); // quiet sounds are made louder, to match the built-in ones
  const c = P.canvas(1056, 192), long = h('b', {}), draw = () => {
    const g = c.getContext('2d'), m = top(); g.clearRect(0, 0, 1056, 192); for (let x = 0; x < 1056; x += 4) { let v = 0; for (let i = Math.floor(x / 1056 * d.length), e = Math.floor((x + 4) / 1056 * d.length); i < e; i++) v = Math.max(v, Math.abs(d[i])); const t = x / 1056 * all, hh = Math.max(2, Math.min(1, v / m) * 176); g.fillStyle = t >= a && t <= b ? '#e5372b' : '#5c5c5c'; g.fillRect(x, 96 - hh / 2, 3, hh); } long.textContent = (b - a).toFixed(2) + ' seconds';
  };
  const slide = (label, get, set) => { const el = h('input', { type: 'range', min: 0, max: all, step: .005, value: get(), oninput: () => { set(+el.value); el.value = get(); hush(); draw(); } }); return field(label, el); };
  const used = mine.map(s => s.name); let n = 1; while (used.includes('My sound ' + n)) n++; const name = h('input', { type: 'text', maxLength: 40, value: 'My sound ' + n, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); keepIt(); } } });
  const keepIt = async () => { const i = Math.floor(a * sr), k = gain(), x = d.slice(i, Math.max(i + 1, Math.floor(b * sr))).map(v => v * k), f = Math.min(Math.round(sr * .005), x.length >> 1); for (let j = 0; j < f; j++) { x[j] *= j / f; x[x.length - 1 - j] *= j / f; } const title = name.value.trim() || 'My sound ' + n; dlg.close(); tab = 'sound'; clipId = null; await keepSound(title, wav(x, sr)); refresh(); };
  c.className = 'plate'; draw();
  dialog([dhead('Your sound'), c, slide('Start', () => a, v => a = P.clamp(v, 0, b - .02)), slide('End', () => b, v => b = P.clamp(v, a + .02, all)), h('p', { className: 's' }, 'The red part is what gets saved: ', long), field('Name', name),
    h('div', { className: 'row' }, btn('Save sound', keepIt, 'star', { className: 'go' }), btn('Hear it', async () => { hush(); const me = hearT; await wake(); if (me !== hearT) return; quiet = schedule(actx, [{ buf, skip: a, at: 0, len: b - a, vol: gain() }], actx.currentTime + .02, b - a + 1); }, 'sound'), btn('Record again', recordSound, 'mic'))], hush);
}
const wake = async () => { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state !== 'running') await Promise.race([actx.resume(), new Promise(r => setTimeout(r, 600))]); };
// Plays one sound by itself. `hearing` is the timeline sound being heard, if any.
let quiet = null, hearing = null, hearT = 0;
function hush() { hearT++; if (quiet) quiet(); quiet = null; hearing = null; hearLabel(); }
function hearLabel() { const b = $('hearB'); if (b) b.replaceChildren(ic(hearing ? 'stop' : 'sound'), h('span', {}, hearing ? 'Stop' : 'Hear it')); }
async function hear(c) {
  if (playing) return; hush(); const me = hearT; hearing = c.id || null; hearLabel();
  try { const x = await heard(c, getBlob); await wake(); if (me !== hearT) return; const len = x.buf.duration - x.skip; quiet = schedule(actx, [{ ...x, at: 0, len, vol: c.vol == null ? 1 : c.vol }], actx.currentTime + .02, len + 1); setTimeout(() => { if (me === hearT) hush(); }, len * 1000 + 80); }
  catch (e) { console.error(e); if (me === hearT) hush(); tip('That sound could not be played.'); }
}
// A slider with a box for typing an exact number. The slider runs from -100 to 100 with normal in the middle; the box can go further.
function dial(label, unit, min, max, value, to, from, set, low, high) {
  const slide = h('input', { type: 'range', min: -100, max: 100, step: 'any', value: to(value), 'aria-label': `${label} slider`, oninput: e => { const v = from(+e.target.value); box.value = v; set(v); }, onchange: () => { hush(); commit(); panel(); } });
  const box = h('input', { type: 'number', className: 'num', min, max, step: 1, value, 'aria-label': `${label}, ${unit}`, onchange: e => { const v = parseFloat(e.target.value); if (isFinite(v)) { set(P.clamp(Math.round(v), min, max)); hush(); commit(); } panel(); }, onkeydown: e => { if (e.key === 'Enter') e.target.blur(); } });
  return h('div', { className: 'dial' }, h('div', { className: 'val' }, h('span', {}, label), h('b', {}, box, ' ' + unit)), slide, h('div', { className: 'val ends' }, h('span', {}, low), h('span', {}, high)));
}
function clipPanel(c, word) {
  const max = p.frames.length - frameOf(c), save = () => { commit(); panel(); }, text = h('span', { className: 'val' }, 'Volume', h('b', {}, Math.round(c.vol * 100) + '%'));
  return [head(c.line === 'vo' ? 'Voice-over' : 'Sound effect'), field('Name', h('input', { type: 'text', maxLength: 40, value: c.name, onchange: e => { c.name = e.target.value.trim() || c.name; save(); }, onkeydown: e => { if (e.key === 'Enter') e.target.blur(); } })),
    btn('Play from here', () => { if (playing) return halt(); play(startOf(c)); }, 'play', { className: 'go' }),
    btn(c.locked ? 'Unlock' : 'Lock in place', () => { c.locked = !c.locked; save(); }, c.locked ? 'unlock' : 'lock', { 'aria-pressed': !!c.locked }),
    c.locked ? h('p', { className: 's' }, `Locked to ${word} ${frameOf(c) + 1}. It can’t be moved or deleted, and it stays with that picture.`) : h('div', { className: 'row' }, btn('Earlier', () => moveClip(-1), 'left'), btn('Later', () => moveClip(1), 'right')),
    h('label', { className: 'f' }, text, h('input', { type: 'range', min: 0, max: 200, step: 5, value: c.vol * 100, 'aria-label': 'Volume', oninput: e => { c.vol = e.target.value / 100; text.lastChild.textContent = e.target.value + '%'; }, onchange: () => commit() })),
    dial('Speed', '%', 10, 1000, Math.round((c.speed || 1) * 100), v => Math.log2(v / 100) * 50, x => Math.round(100 * 2 ** (x / 50)), v => { c.speed = v / 100; lines(); }, 'Slower', 'Faster'),
    dial('Pitch', 'half steps', -24, 24, c.pitch || 0, v => v / 24 * 100, x => Math.round(x * .24), v => { c.pitch = v; }, 'Lower', 'Higher'),
    h('div', { className: 'row' }, btn('Hear it', () => hearing === c.id ? hush() : hear(c), 'sound', { id: 'hearB' }), btn('Reset', () => { c.speed = 1; c.pitch = 0; save(); }, 'undo', { disabled: (c.speed || 1) === 1 && !c.pitch, title: 'Back to normal speed and pitch' })),
    c.line === 'fx' && check('Keep playing into the next ' + word + 's', c.spill, v => { c.spill = v; save(); }),
    c.line === 'fx' && !c.spill && field(`Stop after how many ${word}s?`, h('input', { type: 'number', min: 1, max, step: 1, value: Math.min(c.n || 1, max), onchange: e => { c.n = P.clamp(Math.round(+e.target.value) || 1, 1, max); save(); }, onkeydown: e => { if (e.key === 'Enter') e.target.blur(); } })),
    startOf(c) + lasts(c) > total() + .05 && (c.line === 'vo' || c.spill) && h('p', { className: 's' }, 'This sound is longer than the movie, so its end is cut off.'),
    h('div', { className: 'row' }, c.line === 'fx' && btn('Copy', () => { const n = { ...c, id: uid(), locked: false }, i = Math.min(frameOf(c) + 1, p.frames.length - 1); place(n, i, 0); p.clips.push(n); clipId = n.id; save(); }, 'copy'), btn('Delete', removeClip, 'trash', { disabled: !!c.locked })),
    btn('All sounds', () => pickClip(null), 'left')];
}
// ---------- Voice-over recording ----------
// The microphone starts during the count, so the first word is never lost. The extra at the front is skipped when it plays.
async function record() {
  if (playing) stopPlay(); if (busy || stk || !p.frames.length) return; const proj = p, f = LS_.recHere && (group()[0] || cur()) || p.frames[0], from = starts()[p.frames.indexOf(f)];
  let stream, mr, bits = [], bar, over = false, ok; const v = { t0: 0, done: new Promise(r => ok = r) }, free = () => { over = true; $('count').hidden = true; if (bar) bar.remove(); if (stream) stream.getTracks().forEach(t => t.stop()); };
  v.countIn = async run => {
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !!LS_.hear, noiseSuppression: true, autoGainControl: true } }); if (over) { free(); return false; } mr = new MediaRecorder(stream); }
    catch (e) { console.warn('microphone', e.name, e.message); if (playing === run) stopPlay(); tip(micTrouble(e), null, 9000); return false; }
    tip('Get ready to talk.', null, 0); mr.ondataavailable = e => e.data.size && bits.push(e.data);
    for (const n of [3, 2, 1]) { $('count').textContent = n; $('count').hidden = false; if (n === 1) { v.on = clock(); mr.start(); } await new Promise(r => setTimeout(r, 800)); if (over || playing !== run) return false; }
    $('count').hidden = true; tip('Recording. Press Stop when you’re done.', null, 0); const vl = $('voLine'), row = vl.rows || 0; bar = h('span', { className: 'chip rec' }); bar.style.cssText = `left:${xOf(from) + 2}px;top:${4 + row * 32}px;width:4px;padding:0`; vl.style.height = 36 + row * 32 + 'px'; vl.append(bar); $('voLine').firstChild.hidden = true; return true;
  };
  v.grow = now => { if (bar) bar.style.width = Math.max(4, xOf(now, true) - xOf(from) - 4) + 'px'; };
  v.finish = () => {
    const long = v.t0 ? clock() - v.t0 : 0; if (!mr || mr.state === 'inactive' || long < .3) { free(); tip(''); return ok(); }
    mr.onstop = async () => {
      free(); try {
        const blob = new Blob(bits, { type: mr.mimeType || 'audio/webm' }), key = proj.id + '/' + uid(); mem.set(key, blob); const b = await buffer({ key }, getBlob), used = proj.clips.map(c => c.name); let n = 1; while (used.includes('Voice ' + n)) n++;
        const c = { id: uid(), line: 'vo', key, name: 'Voice ' + n, at: f.id, u: 0, vol: 1, skip: +P.clamp(v.t0 - v.on, 0, Math.max(0, b.duration - .1)).toFixed(3) }; // measured from the start, because recorders drop the last few hundredths of a second
        proj.clips.push(c); if (p !== proj) { await store.save(JSON.parse(JSON.stringify(proj)), { [key]: blob }); mem.delete(key); return; } // another movie was opened meanwhile
        const saved = keep({ key, blobs: { [key]: blob } }); clipId = c.id; tab = 'sound'; panel(); refresh(); scrollTo(cellX(frameOf(c)) / CW); tip('Voice-over saved. Slide it along its line to move it.', ['Play it', () => { tip(''); play(startOf(c)); }, 'play'], 8000); await saved;
      } catch (e) { console.error(e); tip('That recording did not work. Try again.'); } finally { ok(); }
    };
    mr.stop();
  };
  tip('Starting the microphone. If you’re asked, choose Allow.', null, 0); tab = 'sound'; const going = play(from, { voice: v }); panel(); await going;
}
// ---------- Playing ----------
// Two sounds the app makes itself: a camera click for a photo and a paper flip for a new page.
let actx;
function noise(play) { if (!LS_.click) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); play(actx, actx.currentTime + .005); window.__fbf.heard = (window.__fbf.heard || 0) + 1; } catch (e) { } }
const shutter = () => noise((a, t) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(240, t + .05); g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .07); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + .08); });
let paper;
const flick = () => noise((a, t) => {
  if (!paper) { const n = Math.round(a.sampleRate * .3), d = (paper = a.createBuffer(1, n, a.sampleRate)).getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = paper; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(5200, t + .13); f.frequency.exponentialRampToValueAtTime(2200, t + .24);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .09); g.gain.exponentialRampToValueAtTime(.05, t + .15); g.gain.exponentialRampToValueAtTime(.22, t + .17); g.gain.exponentialRampToValueAtTime(.0001, t + .27); s.connect(f); f.connect(g); g.connect(a.destination); s.start(t); s.stop(t + .28);
});
// The movie as a list of [picture, progress through it, start, seconds]. Titles use at most 30 steps a second, however fast the photos go.
function plan() {
  const t = [], first = {}; let now = 0;
  p.frames.forEach((f, i) => { first[f.id] = t.length; const n = !isTitle(f) ? 1 : Math.max(1, Math.round(f.secs * Math.min(p.fps, 30))), d = secsOf(f) / n; for (let k = 0; k < n; k++) { t.push([i, n > 1 ? k / (n - 1) : .5, now, d]); now += d; } });
  return { t, first, total: now, start: id => first[id] == null ? 0 : t[first[id]][2] };
}
const clock = () => performance.now() / 1000;
// from: seconds into the movie. o.voice holds a voice-over recording that runs alongside.
async function play(from = 0, o = {}) {
  if (playing) return halt(); if (!p.frames.length || busy) return;
  hush(); dropPick(); const pl = plan(), first = Math.max(0, pl.t.findIndex(x => x[2] + x[3] > from + 1e-6)), run = playing = { pl, i: -1, wait: true, base: from, ...o }; refresh(); if (!o.voice) tip('');
  const items = o.voice && !LS_.hear ? [] : await clipItems(); await Promise.all(pl.t.slice(first, first + 8).map(x => need(p.frames[x[0]]))); if (playing !== run) return;
  if (items.length) { try { await wake(); } catch (e) { console.warn('speakers', e); } if (playing !== run) return; }
  if (o.voice) { paintFrame(sg, stage.width, stage.height, p.frames[pl.t[first][0]], pl.t[first][1]); if (!await o.voice.countIn(run)) return; }
  // t0 is the moment the movie's very start would have been. Pictures and sounds are both placed from it, so they stay together.
  run.begin = again => { const now = clock(), next = again ? run.t0 + pl.total : 0; if (again) run.base = 0; run.t0 = again && now - next < pl.total ? next : now - run.base + (items.length ? .04 : 0); if (run.hush) run.hush(); if (items.length) run.hush = schedule(actx, items, actx.currentTime + run.t0 - clock(), pl.total); };
  run.wait = false; run.begin(); if (o.voice) o.voice.t0 = run.t0 + run.base; if (linesOn()) $('head').hidden = false;
}
function playTick(W, H) {
  const r = playing; if (r.wait) return; const now = clock() - r.t0, T = r.pl.t; if (!$('head').hidden) $('head').style.left = xOf(Math.min(now, r.pl.total), true) + 'px'; if (r.voice) r.voice.grow(Math.min(now, r.pl.total));
  let k = Math.max(0, r.i); while (k < T.length - 1 && T[k + 1][2] <= now + 1e-6) k++;
  if (now >= r.pl.total) { if (LS_.loop && !r.voice) { r.i = -1; return r.begin(true); } return stopPlay(); }
  if (k === r.i) return; r.i = k; const [fi, u] = r.pl.t[k], f = p.frames[fi];
  for (let j = 1; j < 10; j++) { const x = r.pl.t[k + j]; if (x) { const y = p.frames[x[0]]; if (y.img) pic(y.img + '~'); if (y.plate && y.out && y.out.length) pic(y.plate + '~'); } }
  if (f.img && !pic(f.img + '~')) { r.i = Math.max(-1, k - 1); return; } // not ready yet: the outline waits with the picture
  paintFrame(sg, W, H, f, u);
  // The red outline moves in the same step as the picture, so the two always agree.
  if (r.shown !== f.id) { r.shown = f.id; mark(r, cells.get(f.id)); $('info').textContent = `${r.voice ? 'Recording, frame' : 'Frame'} ${fi + 1} of ${p.frames.length}`; scrollTo(fi + (fi >= at() ? 1 : 0)); }
}
function mark(r, li) { if (r.li) r.li.classList.remove('now'); r.li = li; if (li) li.classList.add('now'); }
// Stopping by hand stays on the frame that was showing, ready to fix.
function halt() { if (playing && (playing.voice || clip())) return stopPlay(); const id = playing && playing.shown; stopPlay(); if (id && p.frames.some(f => f.id === id)) { select(id); scrollTo(p.frames.indexOf(cur()) + (p.frames.indexOf(cur()) >= at() ? 1 : 0)); } }
function stopPlay() { const r = playing; if (!r) return; playing = null; if (r.hush) r.hush(); $('head').hidden = true; mark(r, null); if (r.voice) r.voice.finish(); dirty = true; refresh(); if (r.voice && tab === 'sound') panel(); }

// ---------- Side controls ----------
const fpsText = n => String(+n.toFixed(3));
const SPEEDS = [['Slow', 5], ['Medium', 8], ['Fast', 12]];
const ghostN = h('select', { onchange: e => { setting('ghostN', +e.target.value); dirty = true; } }, [1, 2, 3].map(n => h('option', { value: n }, n === 1 ? 'Last photo' : `Last ${n} photos`)));
function sideUI() {
  if (document.activeElement !== $('fps')) $('fps').value = fpsText(p.fps); [...$('speeds').children].forEach((b, i) => b.setAttribute('aria-pressed', SPEEDS[i][1] === p.fps));
  $('ghost').value = LS_.ghost; $('ghostV').textContent = LS_.ghost ? LS_.ghost + '%' : 'Off'; ghostN.value = LS_.ghostN;
}
function refresh() {
  const f = cur(), i = f ? p.frames.indexOf(f) : -1, n = p.frames.length, has = n > 0; timeline(); sideUI();
  $('play').disabled = !has; $('play').replaceChildren(ic(playing ? 'stop' : 'play'), playing ? 'Stop' : 'Play'); $('loop').disabled = !has; $('loop').setAttribute('aria-pressed', !!LS_.loop); const isBlank = !!f && f.kind === 'photo' && f.img === p.plate; const g = group(), many = g.length > 1; blankB.hidden = !f || f.kind !== 'photo' || !!playing || many; blankB.setAttribute('aria-pressed', isBlank); blankB.lastChild.textContent = isBlank ? 'This is the empty set' : 'Use as empty set?'; $('ghostBox').hidden = flip() || !!f && !playing; acts.here.hidden = flip(); TABS.forEach(([id]) => $('tab-' + id).hidden = flip() && /camera|out|green/.test(id)); $('frameB').hidden = !f || !!playing; $('bExport').disabled = !has;
  const live = !f && !playing; $('empty').hidden = !live || cam.state === 'on'; $('badge').hidden = !(live && cam.state === 'on'); if (cam.state === 'on') { const s = cam.size(); $('badge').textContent = s ? `Live  ${s[0]} × ${s[1]}` + (cam.locked ? '  Locked' : '') : 'Starting'; }
  const sl = flip() ? 'New page' : f && !playing ? 'Back to camera' : cam.state === 'off' && !playing ? 'Turn on camera' : 'Take photo'; $('snap').replaceChildren(...(sl === 'Take photo' ? [] : [ic(flip() ? 'plus' : 'camera')])); $('snap').title = sl; $('snap').setAttribute('aria-label', sl); $('snap').className = sl === 'Take photo' || flip() ? '' : 'idle'; $('snap').disabled = live && cam.state !== 'on' && cam.state !== 'off';
  $('wrap').className = dropper ? 'pick' : f && !playing && (canDraw(f) || tab === 'out' && f.kind === 'photo' && (f.plate || p.plate)) ? 'draw' : picking ? 'pick' : live && cam.practice && cam.state === 'on' ? 'hand' : '';
  acts.undo.disabled = !undo.length; acts.redo.disabled = !redo.length; acts.del.disabled = f || clip() ? false : !at(); acts.del.title = clip() ? 'Delete this sound' : many ? `Delete ${g.length} highlighted frames` : f ? 'Delete this picture' : 'Delete the last picture'; acts.copy.disabled = !f; acts.left.disabled = !f || g.every((x, k) => p.frames[k] === x); acts.right.disabled = !f || g.every((x, k) => p.frames[n - g.length + k] === x); acts.here.disabled = !f; acts.end.hidden = p.insertAt == null;
  savesUI(); document.body.classList.toggle('pour', drawing.t === 'fill'); const secs = total(); if (!playing) { const pn = p.frames.filter(f => !isTitle(f)).length; $('info').textContent = many ? `${g.length} frames highlighted` : `${pn} ${flip() ? 'page' : 'photo'}${pn === 1 ? '' : 's'}, ${secs.toFixed(secs < 1 ? 2 : 1)} seconds`; }
}
const acts = {};
[['undo', 'Undo', () => travel(undo, redo), 'undo'], ['redo', 'Redo', () => travel(redo, undo), 'redo'], ['del', 'Delete', removeFrame, 'trash'], ['copy', 'Copy', copyFrame, 'copy'], ['left', 'Move', () => nudge(-1), 'left'], ['right', 'Move', () => nudge(1), 'right'], ['here', 'Add here', cameraHere, 'camera'], ['end', 'To end', () => { p.insertAt = null; sel = null; commit(); }, 'right']]
  .forEach(([k, l, fn, i]) => { acts[k] = btn(l, fn, i, k === 'here' || k === 'redo' ? { className: 'adv' } : {}); });
acts.left.setAttribute('aria-label', 'Move left'); acts.right.setAttribute('aria-label', 'Move right'); acts.here.title = 'Add new photos after this one'; acts.end.title = 'Put the camera back at the end';
$('mainB').append(acts.undo, acts.del); $('frameB').append(acts.left, acts.right, acts.copy, acts.here); $('side').prepend(acts.end); acts.redo.id = 'redo'; $('right').prepend(acts.redo);
$('loop').append(ic('loop'), 'Loop'); $('loop').title = 'Play the photos over and over';
// Loop starts playing straight away. Pressing it again lets the movie finish and stop.
function toggleLoop() { setting('loop', !LS_.loop); if (LS_.loop && !playing) play(); else refresh(); }
$('loop').onclick = toggleLoop;

// ---------- Tool panels ----------
const TABS = [['camera', 'Camera', 'camera'], ['title', 'Titles', 'title'], ['draw', 'Draw', 'pen'], ['out', 'Paint out', 'wipe'], ['sound', 'Sound', 'sound'], ['green', 'Backdrop', 'screen']];
TABS.forEach(([id, l, i]) => $('nav').append(btn(l, () => { if (id !== 'green') picking = false; if (id === 'sound') clipId = null; dropper = null; $('loupe').hidden = true; tab = tab === id ? null : id; toy.green = tab === 'green' || !!p.gs; if ((tab === 'draw' || tab === 'out' && p.plate) && !cur()) { const f = p.frames[at() - 1]; if (f) { sel = f.id; dirty = true; } } dirty = true; $('ring').hidden = true; panel(); refresh(); }, i, { id: 'tab-' + id, className: id === 'green' ? 'adv' : '' })));
// Next to Paint out, because the empty set is what Paint out shows through.
const blankB = btn('Use as empty set?', () => {
  const f = cur(); if (!f || f.kind !== 'photo') return;
  if (f.img === p.plate) { p.plate = null; commit(); dirty = true; panel(); return tip('No empty set now. Photos you already painted keep theirs.'); }
  p.plate = f.img; commit(); dirty = true; panel();
  tip('Empty set chosen. Now select a photo and use Paint out.', p.frames.length > 1 ? ['Take it out of the movie', () => { if (cur() === f) removeFrame(); }, 'trash'] : null, 9000); // the picture is kept for painting even when its frame is gone
}, 'film', { id: 'blankB', hidden: true });
$('nav').append(blankB);
let picking = false;
function panel() {
  const el = $('panel'), key = (tab || '') + (tab === 'sound' && clipId || ''), y = el.dataset.tab === key ? el.scrollTop : 0; el.dataset.tab = key;
  TABS.forEach(([id]) => $('tab-' + id).setAttribute('aria-pressed', tab === id)); el.hidden = !tab; if (tab !== 'green') picking = false; if (tab) { el.replaceChildren(...PANELS[tab]().flat().filter(Boolean)); if (!/camera|sound/.test(tab) && group().length > 1) el.firstElementChild.after(h('p', { className: 'many' }, `Working on ${group().length} highlighted frames`)); el.scrollTop = y; } requestAnimationFrame(layout);
}
const head = t => h('div', { className: 'top' }, h('h2', {}, t), h('button', { type: 'button', className: 'x', 'aria-label': 'Close ' + t, onclick: () => { hush(); tab = null; clipId = null; panel(); refresh(); } }, ic('x')));
const check = (label, val, fn, cls) => h('label', { className: 'c ' + (cls || '') }, h('input', { type: 'checkbox', checked: val, onchange: e => fn(e.target.checked) }), label);
const field = (label, el, cls) => h('label', { className: 'f ' + (cls || '') }, label, el);
const pickFile = (accept, multiple, fn) => { const i = h('input', { type: 'file', accept, multiple }); i.onchange = () => i.files.length && fn(i.files); i.click(); };
const choose = (list, val, fn, cls) => h('div', { className: 'grid ' + (cls || '') }, list.map(([id, label, el]) => { const b = h('button', { type: 'button', 'aria-pressed': id === val, onclick: () => { [...b.parentNode.children].forEach(x => x.setAttribute('aria-pressed', x === b)); fn(id); } }, el, h('span', {}, label)); return b; }));
// ---------- Colors ----------
// Every place that offers a color uses this: a few ready dots, the person's saved colors, and a rainbow dot that opens the full wheel.
let wheelFor = '', grow = false, dropper = null;
const saved = () => LS.get('colors', []);
function colorUI(key, value, base, apply, drop) {
  const mine = saved().filter(c => !base.some(b => b[0] === c)), open = wheelFor === key, dots = []; let hsv = C.toHsv(C.unhex(value)), show = () => { };
  const mark = () => dots.forEach(([b, c]) => b.setAttribute('aria-pressed', c === value));
  const set = (c, done, keep) => { value = c; if (!keep) hsv = C.toHsv(C.unhex(c)); mark(); show(); apply(c, done); };
  const dot = (c, label) => { const b = h('button', { type: 'button', 'aria-label': label, title: label, onclick: () => set(c, true) }); b.style.background = c; dots.push([b, c]); return b; };
  const rainbow = h('button', { type: 'button', className: 'rainbow', 'aria-label': 'More colors', title: 'More colors', 'aria-expanded': open, onclick: () => { wheelFor = open ? '' : key; grow = !open; stopDrop(); panel(); } });
  const row = h('div', { className: 'cols' }, base.map(([c, l]) => dot(c, l)), mine.map(c => dot(c, 'Saved color ' + c)), rainbow); mark(); if (!open) return row;
  const wheel = P.canvas(480, 480), pin = h('span', { className: 'pin' }), face = h('div', { className: 'wheel', tabIndex: 0, role: 'group', 'aria-label': 'Color wheel. Arrow keys change the color.' }, wheel, pin), now = h('span', { className: 'now' });
  const light = h('input', { type: 'range', min: 0, max: 100, step: 1, oninput: e => { hsv[2] = +e.target.value / 100; set(C.hex(C.toRgb(hsv)), false, true); }, onchange: () => set(value, true, true) }), code = h('input', { type: 'text', maxLength: 7, spellcheck: false, 'aria-label': 'Color code', onchange: e => { const c = C.unhex(e.target.value); c ? set(C.hex(c), true) : show(); }, onkeydown: e => { if (e.key === 'Enter') e.target.blur(); } });
  const keepB = btn('', () => { const l = saved(); LS.set('colors', l.includes(value) ? l.filter(c => c !== value) : [...l, value].slice(-24)); panel(); }, 'star'), dropB = btn('Dropper', () => { if (drop) return drop(); if (dropper) return stopDrop(); if (!cur() && (cam.state !== 'on')) return tip('Turn on the camera or choose a picture first.'); dropper = c => { set(c, true); panel(); }; drawing.hover = null; dirty = true; dropB.setAttribute('aria-pressed', true); refresh(); tip('Click a color in the picture.'); }, 'dropper', { 'aria-pressed': !!dropper });
  let drawn = -1; show = () => { const [x, y] = C.spotOf(hsv); pin.style.left = x * 100 + '%'; pin.style.top = y * 100 + '%'; pin.style.background = now.style.background = value; if (drawn !== hsv[2]) C.paintWheel(wheel, Math.max(.15, drawn = hsv[2])); light.value = hsv[2] * 100; if (document.activeElement !== code) code.value = value; const own = saved().includes(value), std = base.some(b => b[0] === value); keepB.lastChild.textContent = own ? 'Remove saved' : 'Save color'; keepB.disabled = std && !own; };
  const aimAt = e => { const q = face.getBoundingClientRect(); hsv = C.atSpot((e.clientX - q.left) / q.width, (e.clientY - q.top) / q.height, hsv[2] || 1); set(C.hex(C.toRgb(hsv)), false, true); };
  face.onpointerdown = e => { if (e.button) return; e.preventDefault(); face.setPointerCapture(e.pointerId); aimAt(e); face.onpointermove = aimAt; }; face.onpointerup = face.onpointercancel = () => { face.onpointermove = null; set(value, true, true); };
  face.onkeydown = e => { const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, .04], ArrowDown: [0, -.04] }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); hsv = [(hsv[0] + d[0] + 360) % 360, P.clamp(hsv[1] + d[1], 0, 1), hsv[2]]; set(C.hex(C.toRgb(hsv)), true, true); };
  const box = h('div', { className: 'mixer' + (grow ? ' grow' : '') }, face, field('Brightness', light), h('div', { className: 'row' }, now, h('div', { className: 'w' }, code), dropB), keepB); grow = false; show(); return h('div', { className: 'color' }, row, box);
}
function stopDrop() { if (!dropper) return; dropper = null; $('loupe').hidden = true; tip(''); refresh(); panel(); }
const swatches = () => colorUI('pen', drawing.c, [['#111111', 'Black'], ['#ffffff', 'White'], ['#e5432a', 'Red'], ['#ff9d1e', 'Orange'], ['#ffd23f', 'Yellow'], ['#37c24f', 'Green'], ['#2d8cff', 'Blue'], ['#a95cff', 'Purple'], ['#ff6fb1', 'Pink'], ['#7a4a22', 'Brown']], c => drawing.c = c);
const smoothing = () => [check('Smooth shaky lines', LS_.tidy, v => { setting('tidy', v); panel(); }), LS_.tidy && check('Straighten lines and shapes', LS_.shapes, v => setting('shapes', v)), LS_.tidy && field('Smoothing', h('input', { type: 'range', min: .4, max: 2.5, step: .1, value: LS_.smooth, oninput: e => setting('smooth', +e.target.value) }), 'adv')];
let sure = '';
function stickerUI() {
  const D = drawing, i = shelf.findIndex(d => d.id === D.id), at = i >= 0 ? shelf[i] : null;
  return [shelf.length ? h('div', { className: 'grid stamps' }, shelf.map((d, n) => h('button', { type: 'button', 'aria-label': 'Sticker ' + (n + 1), 'aria-pressed': d.id === D.id, onclick: () => { D.id = d.id; D.scale = 100; D.turn = 0; sure = ''; dirty = true; panel(); } }, small(144, 112, (g, w, hh) => { const b = d.box; P.drawArt(g, d.id, w / 2, hh / 2, P.artSize(d) * Math.min((w - 16) / ((b[2] - b[0]) * d.a), (hh - 16) / (b[3] - b[1]))); })))) : h('p', { className: 's' }, 'Draw something you use a lot, like a car or a tree. Then place it anywhere without drawing it again.'),
    btn('Make a sticker', () => openSticker(null), 'plus', { className: shelf.length ? '' : 'go' }),
    at && [h('p', { className: 's' }, 'Over the picture, scroll to change the size and press the left or right arrow to turn it. Click to place it.'),
      ...[['Sticker size', 'stSize', 5, 300, D.scale, Math.round(D.scale) + '%', v => aim(v, D.turn)], ['Turn', 'stTurn', -180, 180, D.turn, D.turn + '°', v => aim(D.scale, v)]].map(([l, id, min, max, value, text, fn]) => h('label', { className: 'f' }, h('span', { className: 'val' }, l, h('b', { id: id + 'V' }, text)), h('input', { type: 'range', id, min, max, step: id === 'stSize' ? 'any' : 1, value, oninput: e => fn(+e.target.value) }))),
      opacity(), h('div', { className: 'row' }, btn('Change', () => openSticker(at), 'pen'), btn(sure === at.id ? 'Yes, delete it' : 'Delete', () => { if (sure !== at.id) { sure = at.id; return panel(); } shelf.splice(i, 1); D.id = ''; sure = ''; store.saveShelf(shelf).catch(() => { }); dirty = true; panel(); tip('Sticker deleted. Ones you already placed stay.'); }, 'trash', { className: sure === at.id ? 'go' : '' }))]].flat().filter(Boolean);
}
const small = (w, hh, fn) => { const c = P.canvas(w, hh); fn(c.getContext('2d'), w, hh); return c; };

// A slider with its number beside it. The number can be typed, and the round arrow puts the usual amount back.
function amount(label, id, usual, unit, value, set, hint) {
  const put = v => { v = P.clamp(Math.round(v) || 1, 1, 100); set(v); dirty = true; showAmount(id, v); if (ringAt) ringTo(ringAt); };
  const box = h('input', { type: 'number', className: 'num', id: id + 'N', min: 1, max: 100, step: 1, value, 'aria-label': `${label}, 1 to 100`, onchange: e => { const v = parseFloat(e.target.value); put(isFinite(v) ? v : value); }, onkeydown: e => { if (e.key === 'Enter') e.target.blur(); } });
  const back = h('button', { type: 'button', className: 'usual', id: id + 'R', title: `Back to ${usual}${unit}`, 'aria-label': `${label} back to ${usual}${unit}`, onclick: () => put(usual) }, ic('undo')); back.usual = usual; back.disabled = value === usual;
  return h('div', { className: 'dial' }, h('div', { className: 'val' }, h('span', {}, label), h('b', {}, back, box, unit)), h('input', { type: 'range', id, min: 1, max: 100, step: 1, value, 'aria-label': label, oninput: e => put(+e.target.value) }), hint && h('p', { className: 's' }, hint));
}
function showAmount(id, v) { if (!$(id)) return; $(id).value = v; if ($(id + 'N')) { $(id + 'N').value = v; $(id + 'R').disabled = v === $(id + 'R').usual; } }
const opacity = () => amount('Opacity', 'clear', 100, '%', drawing.clear[drawing.t], v => drawing.clear[drawing.t] = v);
// The same brush options for erasing a drawing and for painting out a support.
const brushUI = (modes, mode, size, area) => { const D = drawing; return [choose(modes, D[mode], v => D[mode] = v),
  h('b', {}, 'Brush'), choose([['round', 'Round'], ['square', 'Square']], D.shape, v => { D.shape = v; panel(); }),
  D.shape === 'square' && h('label', { className: 'f' }, h('span', { className: 'val' }, tab === 'out' ? 'Turn (scroll over the picture)' : 'Turn (Shift and scroll)', h('b', { id: 'sqV' }, D.angle + '°')), h('input', { type: 'range', id: 'sqTurn', min: -45, max: 45, step: 1, value: D.angle, oninput: e => turnSquare(+e.target.value) })),
  amount('Brush size', size, size === 'outSize' ? 30 : 25, '', D[size], v => D[size] = v, tab === 'out' && D.shape === 'square' ? 'Hold Shift and scroll to change it.' : 'Scroll over the picture to change it.'),
  field('Soft edge', h('input', { type: 'range', min: 0, max: 100, value: D.soft, oninput: e => D.soft = +e.target.value }), 'adv'),
  check(area, D.tint, v => { D.tint = v; dirty = true; })].filter(Boolean); };
const PANELS = {
  camera() {
    const s = h('select', { id: 'camPick', onchange: e => cam.start(e.target.value) }, (cam.list.length ? cam.list : []).map((d, i) => h('option', { value: d.deviceId, selected: d.deviceId === cam.id }, d.label || 'Camera ' + (i + 1))), !cam.list.length && !cam.practice && h('option', { value: '' }, 'No camera yet'), h('option', { value: 'practice', selected: cam.practice }, 'Practice camera'));
    const res = LS.get('res', [1920, 1080]).join('x'), on = cam.state === 'on';
    return [head('Camera'), field('Which camera?', s), cam.state === 'off' && btn('Turn on camera', () => cam.start(), 'camera', { className: 'go' }), h('div', { className: 'row' }, btn('Look again', async () => { await cam.refresh(); panel(); if (cam.state !== 'on') cam.start(); else tip(cam.list.length === 1 ? 'Found 1 camera.' : `Found ${cam.list.length} cameras.`); }, 'redo'), btn('Details', cameraDetails)),
      on && [btn(cam.locked ? 'Unlock camera' : 'Lock camera', () => cam.lock(!cam.locked), 'lock', { 'aria-pressed': cam.locked, id: 'lockB' }),
      cam.practice ? h('p', { className: 's' }, 'Drag the clay figure around the picture. Its wall turns green when you open Backdrop.') : h('ul', { className: 'locks' }, cam.lockInfo.map(l => h('li', {}, l.name, h('b', {}, !l.can ? 'Camera decides' : l.on ? 'Locked' : 'Automatic')))),
      cam.locked && cam.lockInfo.some(l => !l.can) && h('p', { className: 's' }, 'This camera won’t let the app hold everything still. Steady light evens out brightness and color. Focus has to be set on the camera itself.'),
      cam.locked && h('div', { className: 'adv' }, cam.lockInfo.filter(l => l.can && l.range && l.range.max > l.range.min && l.val).map(l => { const { min, max } = l.range, lo = Math.max(min, 1e-6), log = max / lo > 200 && min > 0, to = v => log ? Math.log(v / lo) / Math.log(max / lo) * 100 : (v - min) / (max - min) * 100, fr = x => { let v = log ? lo * (max / lo) ** (x / 100) : min + (max - min) * x / 100; const st = l.range.step; if (st) v = min + Math.round((v - min) / st) * st; return P.clamp(v, min, max); }; return field(l.name, h('input', { type: 'range', min: 0, max: 100, step: 'any', value: to(l.value == null ? min : l.value), oninput: e => cam.setLockValue(l, fr(+e.target.value)) })); }))],
      on && h('div', { className: 'row' }, btn('Turn', () => cam.setLook({ rot: (cam.look.rot + 90) % 360 }), 'redo'), btn('Flip', () => cam.setLook({ mirror: !cam.look.mirror }), 'left', { 'aria-pressed': cam.look.mirror })),
      check('Steady light', LS_.steady, v => setting('steady', v)), check('Camera click sound', LS_.click, v => setting('click', v)), check('Show grid lines', LS_.grid, v => setting('grid', v), 'adv'),
      field('Ghost shows', ghostN, 'adv'),
      field('Photo size', h('select', { onchange: e => { LS.set('res', e.target.value.split('x').map(Number)); if (cam.stream) cam.start(cam.id, true); } }, [['1920x1080', 'Big (1080p)'], ['1280x720', 'Medium (720p)'], ['640x480', 'Small, for slow computers']].map(([v, l]) => h('option', { value: v, selected: v === res }, l))), 'adv'),
      btn('Add pictures from files', () => pickFile('image/*', true, importPhotos), 'plus', { className: 'adv' })];
  },
  title() {
    const f = cur(), editing = f && isTitle(f), d = editing ? f : { kind: 'title', text: '', sub: '', look: 'plain', secs: 2 };
    let t; const upd = () => { if (!editing) return; clearTimeout(t); t = setTimeout(() => commit(), 350); dirty = true; };
    const cards = h('div', {}); cards.style.cssText = 'display:grid;gap:13px';
    const make = kind => { const n = { ...(kind === 'title' ? { kind, text: p.name, sub: '', look: 'plain', secs: 2 } : { kind, text: 'The end\n\nMade by\n\n\nAnimation\n', look: 'night', secs: 6 }), id: uid(), strokes: [] }; if (kind === 'title') { p.frames.unshift(n); if (p.insertAt != null) p.insertAt++; } else p.frames.push(n); if (kind === 'credits' && p.insertAt == null && !flip()) p.insertAt = p.frames.length - 1; sel = n.id; commit(); dirty = true; panel(); scrollTo(p.frames.indexOf(n)); };
    if (!editing) cards.append(h('p', { className: 's' }, 'Add words to the start or the end. Click a title below to change it.'), btn('Add a title', () => make('title'), 'title'), btn('Add rolling credits', () => make('credits'), 'film'));
    else cards.append(field(d.kind === 'title' ? 'Title' : 'Credits', h(d.kind === 'title' ? 'input' : 'textarea', { ...(d.kind === 'title' ? { type: 'text', maxLength: 80 } : { rows: 9, maxLength: 900 }), value: d.text, oninput: e => { d.text = e.target.value; upd(); } })), d.kind === 'title' ? field('Small words', h('input', { type: 'text', maxLength: 80, value: d.sub || '', placeholder: 'by…', oninput: e => { d.sub = e.target.value; upd(); } })) : '',
      choose(Object.keys(P.LOOKS).map(k => [k, P.LOOKS[k][0], small(256, 144, P.LOOKS[k][2])]), d.look, v => { (editing ? group().filter(isTitle) : [d]).forEach(x => x.look = v); dirty = true; commit(); }, 'pics'),
      field('How long?', h('select', { onchange: e => { (editing ? group().filter(isTitle) : [d]).forEach(x => x.secs = +e.target.value); commit(); } }, [1, 2, 3, 4, 6, 8, 12, 20].map(n => h('option', { value: n, selected: n === d.secs }, n + (n > 1 ? ' seconds' : ' second'))))));
    return [head(editing ? (d.kind === 'title' ? 'Title' : 'Credits') : 'Titles'), cards];
  },
  draw() {
    const f = cur(), D = drawing; if (!f) return [head('Draw'), h('p', {}, 'Take a photo first, or click one below. Then draw right on it.')]; const pg = f.kind === 'page', tools = [['pen', 'Pen'], ['laser', 'Laser'], ['fill', 'Fill'], ...(stk ? [] : [['stamp', 'Stickers']]), ['erase', 'Eraser'], ['select', 'Select']];
    const kit = [choose(tools, D.t, v => { dropPick(); D.t = v; sure = ''; dirty = true; panel(); refresh(); }), D.t === 'select' ? pickUI() : D.t === 'stamp' ? stickerUI() : D.t === 'fill' ? [swatches(), opacity(), h('p', { className: 's' }, 'Click inside a closed shape to fill it. If the color spills out, undo it and close the gap in the line.')] : D.t === 'erase' ? brushUI([['erase', 'Erase'], ['mend', 'Bring back']], 'rub', 'rubSize', 'Show erased area in red')
      : [swatches(), amount('Size', 'size', 25, '', D.size, v => D.size = v, 'Scroll over the picture to change it.'), opacity(), ...smoothing()]].flat();
    if (stk) return [h('h2', {}, stk.of ? 'Change sticker' : 'New sticker'), h('div', { className: 'row' }, btn('Save sticker', keepSticker, 'star', { className: 'go' }), btn('Cancel', () => { stk = null; drawing.t = 'stamp'; sheet(); tip(''); }, 'x')), ...kit, h('div', { className: 'row' }, btn('Undo', () => travel(undo, redo), 'undo'), btn('Clear drawing', () => { f.strokes = []; commit(); panel(); }, 'trash', { disabled: !f.strokes.length }))];
    return [head('Draw'), ...kit,
      pg ? [check('Page flip sound', LS_.click, v => setting('click', v)), check('New pages keep the drawing', LS_.carry, v => { setting('carry', v); dirty = true; panel(); }), field('Faded remnant of the last page', h('input', { type: 'range', min: 0, max: 90, step: 5, value: LS_.ghost, oninput: e => { setting('ghost', +e.target.value); dirty = true; } })), !LS_.carry && field('Ghost shows', ghostN, 'adv'),
        h('b', {}, 'Paper'), colorUI('paper', p.paper || '#ffffff', [['#ffffff', 'White paper'], ['#f3ead6', 'Cream paper'], ['#cfe3f2', 'Sky blue paper'], ['#1b1b1b', 'Black paper']], (c, done) => { p.paper = c; p.frames.forEach(x => { if (x.kind === 'page') x.paper = c; }); dirty = true; if (done) commit(); })]
        : check('Show the drawing from the picture before', D.trace, v => { D.trace = v; dirty = true; }),
      h('div', { className: 'row' }, btn('Undo', () => travel(undo, redo), 'undo'), btn('Clear drawing', () => { each().forEach(x => { x.strokes = []; if (x.kind === 'page') x.blank = true; }); commit(); dirty = true; panel(); }, 'trash', { disabled: !each().some(x => (x.strokes || []).length) })),
      h('div', { className: 'row' }, btn('Before', () => step(-1), 'left'), btn('Next', () => step(1), 'right'))];
  },
  out() {
    const f = cur(), D = drawing, photo = f && f.kind === 'photo', plate = photo && f.plate || p.plate, live = cam.state === 'on' && !f; let see;
    if (plate) { see = P.canvas(544, Math.round(544 * p.h / p.w)); see.className = 'plate'; const k = plate + '~'; pic(k); pics.get(k).wait.then(() => { const im = pic(k); if (im) P.fit(see.getContext('2d'), im, see.width, see.height); }); }
    const old = photo && f.plate && f.plate !== p.plate && p.plate, prev = photo && p.frames.slice(0, p.frames.indexOf(each('photo')[0] || f)).reverse().find(x => x.kind === 'photo');
    const blank = [h('b', {}, 'Empty set'), see, !p.plate && h('p', { className: 's' }, 'Take your figure and its support out of the picture, then capture the empty set. Keep the camera and lights still after that.'),
      cam.practice && live && check('Take the clay figure away', !!toy.hide, v => { toy.hide = v; }),
      f ? btn(p.plate ? 'Back to camera to capture it again' : 'Back to camera', () => select(null), 'camera') : btn(p.plate ? 'Capture it again' : 'Capture empty set', shootPlate, 'camera', { className: p.plate ? '' : 'go', disabled: !live })];
    if (!plate) return [head('Paint out'), blank];
    if (!photo) return [head('Paint out'), h('p', { className: 's' }, p.frames.some(x => x.kind === 'photo') ? 'Click a photo below, then paint over the support to hide it.' : 'Now add your figure and its support, and take photos. Then come back here to hide the support.'), blank];
    const has = each('photo').some(x => (x.out || []).length); if (p.smart !== false) setTimeout(() => matchUp(f), 30);
    return [head('Paint out'), h('p', { className: 's' }, 'Paint over the support. The empty set shows through.'),
      ...brushUI([['out', 'Paint out'], ['back', 'Bring back']], 'mode', 'outSize', 'Show painted area in red'),
      check('Smooth shaky strokes', LS_.tidyOut, v => setting('tidyOut', v)),
      check('Smart match', p.smart !== false, v => { p.smart = v; commit(); dirty = true; panel(); }), h('p', { className: 's' }, 'Lines the empty set up if the camera moved a little, and matches its color to this photo.'),
      h('div', { className: 'row' }, btn('Before', () => step(-1), 'left'), btn('Next', () => step(1), 'right')),
      prev && (prev.out || []).length ? btn('Copy painting from photo before', () => { const l = each('photo'); l.forEach(x => { x.out = JSON.parse(JSON.stringify(prev.out)); x.plate = prev.plate; delete x.fit; }); commit(); dirty = true; panel(); if (p.smart !== false) (async () => { for (const x of l) await matchUp(x); })(); }, 'copy') : null,
      btn('Clear painting', () => { each('photo').forEach(x => x.out = []); commit(); dirty = true; panel(); }, 'trash', { disabled: !has }),
      old && btn('Use the newest empty set here', () => { each('photo').forEach(x => { x.plate = p.plate; delete x.fit; }); commit(); dirty = true; panel(); }, 'film'), blank];
  },
  sound() {
    const c = clip(), f = cur(), g = group(), n = f ? p.frames.indexOf(g[0] || f) + 1 : p.frames.length, word = flip() ? 'page' : 'frame', has = p.frames.length > 0;
    if (c) return clipPanel(c, word);
    const recording = playing && playing.voice, mics = navigator.mediaDevices && window.MediaRecorder;
    return [head('Sound'), h('b', {}, 'Sound effects'), h('p', { className: 's' }, has ? `Click a name to hear it. Press + to add it to ${word} ${n}.` : 'Click a name to hear it. Take some photos first, then you can add sounds to them.'),
      ...mineUI(has, n, word),
      ...GROUPS.flatMap(([title, list]) => [h('p', { className: 's' }, title), h('div', { className: 'fx' }, list.map(([k, short]) => h('div', {}, h('button', { type: 'button', 'aria-label': 'Hear ' + FX[k][0], onclick: () => hear({ fx: k }) }, short), h('button', { type: 'button', 'aria-label': `Add ${FX[k][0]} to ${word} ${n}`, title: `Add to ${word} ${n}`, disabled: !has, onclick: () => addClip({ fx: k, name: FX[k][0] }) }, ic('plus')))))]),
      check('Keep playing into the next ' + word + 's', LS_.spill, v => setting('spill', v)),
      h('b', {}, 'Voice-over'), h('p', { className: 's' }, 'Your movie plays while you talk. Do this when all your ' + word + 's are in.'),
      f && n > 1 && choose([['start', 'From the start'], ['here', `From ${word} ${n}`]], LS_.recHere ? 'here' : 'start', v => setting('recHere', v === 'here')),
      recording ? btn('Stop recording', () => halt(), 'stop', { className: 'go' }) : btn('Record voice-over', record, 'mic', { className: 'go', disabled: !has || !mics }),
      check('Play the other sounds while recording', LS_.hear, v => { setting('hear', v); panel(); }), LS_.hear && h('p', { className: 's' }, 'Wear headphones, or the microphone will hear them too.'),
      p.clips.length > 0 && h('p', { className: 's' }, 'Drag a sound along its line to move it. Click it to change, lock or delete it.')];
  },
  green() {
    const gs = p.gs, f = cur(), on1 = each('photo'), some = on1.length ? on1 : p.frames.filter(x => x.kind === 'photo'), which = on1.length > 1 ? `these ${on1.length} photos` : on1.length ? 'this photo' : 'every photo', upd = () => { save(); dirty = true; };
    const on = v => { p.gs = v ? { key: [53, 178, 74], tol: 40, bg: { scene: 'space' } } : null; sel = null; save(); picking = !!v; panel(); refresh(); };
    return [head('Backdrop'), h('p', { className: 's' }, 'Put a plain green or blue sheet behind your toy. The app swaps it for another place.'), check('Use green screen', !!gs, on),
      gs && [btn(picking ? 'Now click the sheet in the picture' : 'Pick the sheet’s color', () => { picking = !picking; sel = null; panel(); refresh(); }, 'dropper', { 'aria-pressed': picking }),
      colorUI('sheet', C.hex(gs.key), [['#35b24a', 'Green sheet'], ['#2d6fd6', 'Blue sheet']], (c, done) => { gs.key = C.unhex(c); dirty = true; if (done) save(); }, () => { picking = !picking; sel = null; panel(); refresh(); }),
      field('How much to remove', h('input', { type: 'range', min: 0, max: 100, value: gs.tol, oninput: e => { gs.tol = +e.target.value; dirty = true; }, onchange: upd })),
      choose([...Object.keys(P.SCENES).map(k => [k, P.SCENES[k][0], small(256, 144, P.SCENES[k][1])]), ...(gs.bg.key ? [['own', 'Your picture', h('span', {}, ic('screen'))]] : [])], gs.bg.key ? 'own' : gs.bg.scene, v => { if (v !== 'own') { gs.bg = { scene: v }; upd(); } }, 'pics'),
      btn('Use your own picture', () => pickFile('image/*', false, async fs => { try { const im = await createImageBitmap(fs[0]), k = Math.min(1, 1920 / im.width), c = P.canvas(im.width * k, im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const b = await toBlob(c, .9), key = p.id + '/' + uid(); mem.set(key, b); gs.bg = { key }; await save({ [key]: b }) && mem.delete(key); panel(); } catch (e) { tip('That picture could not be opened. Use JPG or PNG.'); } }), 'plus'),
      h('p', { className: 's' }, 'This works on new photos. You can also use it on ones you took already.'), btn('Use on ' + which, () => { some.forEach(x => x.gs = JSON.parse(JSON.stringify(gs))); commit(); dirty = true; tip('Green screen added.'); }, 'screen', { disabled: !p.frames.length })],
      some.some(x => x.gs) && btn('Take it off ' + which, () => { some.forEach(x => { if (x.gs) x.gs = null; }); commit(); dirty = true; panel(); }, 'x')];
  },
};
// ---------- Drawing and picking on the stage ----------
const drawing = { t: 'pen', pick: 'box', clear: { pen: 100, laser: 100, fill: 100, stamp: 100 }, c: '#e5432a', size: 25, id: '', scale: 100, turn: 0, hover: null, trace: true, cur: null, mode: 'out', rub: 'erase', rubSize: 25, outSize: 30, soft: 0, shape: 'round', angle: 0, tint: false };
const canDraw = f => !!f && tab !== 'out' && (tab === 'draw' || f.kind === 'page');
const rubbing = () => tab === 'out' || drawing.t === 'erase';
const brushOf = () => rubbing() ? .008 + ((tab === 'out' ? drawing.outSize : drawing.rubSize) / 100) ** 1.6 * .3 : .004 + (drawing.size / 100) ** 1.6 * .12;
// A ring under the pointer shows how big the brush is.
let ringAt = null; function ringTo(e) { ringAt = e; const r = $('ring'), on = $('wrap').className === 'draw' && !(tab !== 'out' && /stamp|fill|select/.test(drawing.t)) && !playing; r.hidden = !on; if (on) { const b = stage.getBoundingClientRect(), d = Math.max(4, brushOf() * b.height); r.className = rubbing() && drawing.shape === 'square' ? 'sq' : ''; r.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - b.left - d / 2}px;top:${e.clientY - b.top - d / 2}px;transform:rotate(${r.className ? drawing.angle : 0}deg)`; } }
stage.addEventListener('pointermove', ringTo);
// A square looks the same every quarter turn, so its angle runs from -45 to 45.
function turnSquare(a) { drawing.angle = ((Math.round(a) + 45) % 90 + 90) % 90 - 45; if ($('sqTurn')) { $('sqTurn').value = drawing.angle; $('sqV').textContent = drawing.angle + '°'; } if ($('ring').className) $('ring').style.transform = `rotate(${drawing.angle}deg)`; }
// Scrolling over the picture changes the size of the pen, laser, eraser or paint-out brush: up is bigger.
// With the square brush, Shift and scroll turns it. Paint out is the other way round: there, scrolling turns the square and Shift changes its size.
let grown = 0, scrolled = 0; // about 5 degrees a notch; a slow trackpad scroll adds up to single degrees
stage.addEventListener('wheel', e => {
  const out = tab === 'out'; if (playing || dropper || $('wrap').className !== 'draw' || !out && !/^(pen|laser|erase)$/.test(drawing.t)) return; e.preventDefault(); if (drawing.cur) return; // a stroke keeps the size and angle it started with
  const d = P.clamp((e.deltaY || e.deltaX) * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 100 : 1) * (e.ctrlKey ? 8 : 1), -240, 240); // Shift makes some computers scroll sideways
  if (rubbing() && drawing.shape === 'square' && e.shiftKey !== out) { scrolled += d * .05; const n = Math.trunc(scrolled); if (n) { scrolled -= n; turnSquare(drawing.angle + n); } return; }
  const k = out ? 'outSize' : drawing.t === 'erase' ? 'rubSize' : 'size'; grown -= d * .04; const n = Math.trunc(grown); if (!n) return; grown -= n; drawing[k] = P.clamp(drawing[k] + n, 1, 100); showAmount(k, drawing[k]); if (ringAt) ringTo(ringAt);
}, { passive: false });
stage.addEventListener('pointerleave', () => { $('ring').hidden = $('loupe').hidden = true; if (drawing.hover) { drawing.hover = null; dirty = true; } });
const spot = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map(v => +P.clamp(v, 0, 1).toFixed(4)); };
stage.addEventListener('pointerdown', e => {
  if (e.button || playing) return; const f = cur(), [x, y] = spot(e);
  if (dropper) { const done = dropper, c = seen(x, y); dropper = null; $('loupe').hidden = true; tip(''); done(c); return refresh(); }
  if (picking && !f && cam.state === 'on') { const c = P.canvas(stage.width, stage.height), g = c.getContext('2d'); cam.draw(g, c.width, c.height); const d = g.getImageData(P.clamp(Math.round(x * c.width) - 3, 0, c.width - 7), P.clamp(Math.round(y * c.height) - 3, 0, c.height - 7), 7, 7).data, a = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) a[k] += d[i + k] / 49; const key = a.map(Math.round); picking = false; if (Math.max(...key) - Math.min(...key) < 25) tip('That spot is nearly grey. A bright green or blue sheet works best.'); p.gs.key = key; save(); panel(); return refresh(); }
  if (f && tab === 'out' && f.kind === 'photo' && (f.plate || p.plate)) {
    e.preventDefault(); stage.setPointerCapture(e.pointerId); pic((f.plate || p.plate) + '~'); drawing.cur = { t: drawing.mode, s: +brushOf().toFixed(5), f: drawing.soft / 100, ...(drawing.shape === 'square' ? { q: 1, a: drawing.angle } : {}), p: [x, y] }; dirty = true;
  } else if (canDraw(f)) { tip(''); if (drawing.t === 'stamp' && !P.art.has(drawing.id)) return tip(shelf.length ? 'Choose a sticker first.' : 'Make a sticker first.');
    if (drawing.t === 'select') { e.preventDefault(); stage.setPointerCapture(e.pointerId); return startPick(e, x, y); }
    if (drawing.t === 'fill') { e.preventDefault(); const n = (stk ? [f] : each()).filter(q => P.bucket(q.strokes = q.strokes || [], x, y, p.w / p.h, drawing.c, drawing.clear.fill / 100)).length; if (n) { commit(); dirty = true; if (tab === 'draw') panel(); } return; } // every highlighted frame is filled by its own drawing
    e.preventDefault(); stage.setPointerCapture(e.pointerId); const D = drawing, s = brushOf();
    if (D.t === 'stamp') { p.art = p.art || {}; p.art[D.id] = P.art.get(D.id); D.cur = stampOf(x, y); return dirty = true; } // the movie keeps its own copy, so it still works if the sticker is deleted
    D.cur = { t: D.t === 'erase' ? D.rub : D.t, s: +s.toFixed(5), p: [x, y], ...(D.t === 'erase' ? { ...(D.soft ? { f: D.soft / 100 } : {}), ...(D.shape === 'square' ? { q: 1, a: D.angle } : {}) } : { c: D.c, ...seeThrough() }) }; dirty = true;
  } else if (!f && cam.practice) { stage.setPointerCapture(e.pointerId); toy.grab = [toy.x - x, toy.y - y]; }
});
// The color under the dropper, averaged over a few pixels so camera speckle doesn't matter.
function seen(x, y) { const n = 5, X = P.clamp(Math.round(x * stage.width) - 2, 0, stage.width - n), Y = P.clamp(Math.round(y * stage.height) - 2, 0, stage.height - n), d = sg.getImageData(X, Y, n, n).data, a = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) a[k] += d[i + k] / (n * n); return C.hex(a); }
stage.addEventListener('pointermove', e => {
  if (dropper) { const l = $('loupe'), q = stage.getBoundingClientRect(); l.hidden = false; l.style.cssText = `left:${e.clientX - q.left}px;top:${e.clientY - q.top}px;background:${seen(...spot(e))}`; return; }
  if (drawing.t === 'stamp' && canDraw(cur())) { drawing.hover = spot(e); dirty = true; }
  if (toy.grab) { const [x, y] = spot(e); toy.x = P.clamp(x + toy.grab[0], 0, 1); toy.y = P.clamp(y + toy.grab[1], .15, .92); return; }
  if (drawing.cur) (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(e => follow(e, .0015));
});
function follow(e, least) { const c = drawing.cur, [x, y] = spot(e), n = c.p.length; if (c.t === 'stamp') c.p = [x, y]; else if (Math.hypot(x - c.p[n - 2], y - c.p[n - 1]) > least) c.p.push(x, y); dirty = true; }
// Cleans up a finished pen line. Works in units of picture height so circles stay round.
function clean(c) { const a = p.w / p.h, q = []; for (let i = 0; i < c.p.length; i += 2) q.push([c.p[i] * a, c.p[i + 1]]); try { const r = tidy(q, LS_.smooth, LS_.shapes); if (r.pts.every(v => isFinite(v[0]) && isFinite(v[1]))) c.p = r.pts.flatMap(([x, y]) => [+(x / a).toFixed(5), +y.toFixed(5)]); } catch (e) { console.error(e); } }
const lift = e => { toy.grab = null; const f = cur(), c = drawing.cur; if (!c) return; if (e.type === 'pointerup' && c.t !== 'stamp') follow(e, 0); if (c.t === 'out' || c.t === 'back' ? LS_.tidyOut : LS_.tidy && (c.t === 'pen' || c.t === 'laser')) clean(c); drawing.cur = null; if (!f) return;
  const own = () => JSON.parse(JSON.stringify(c)); // each frame gets its own copy of the stroke
  if (c.t === 'out' || c.t === 'back') { const l = each('photo'); l.forEach(x => { x.plate = x.plate || p.plate; x.fit = x.fit || fits.get(fitKey(x)); (x.out = x.out || []).push(own()); }); commit(); dirty = true; if (p.smart !== false) (async () => { for (const x of l) if (!x.fit) await matchUp(x); })(); if (f.out.length === 1) panel(); }
  else { (stk ? [f] : each()).forEach(x => (x.strokes = x.strokes || []).push(own())); commit(); dirty = true; if (tab === 'draw' && f.strokes.length === 1) panel(); } };
stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);

// ---------- Selecting drawings and stickers ----------
// `pick` is the selection: for each highlighted frame, the drawings taken out of it and the ones left. The middle is cx, cy; dx, dy, k (size) and deg (turn) say how it has been changed.
// Nothing in the drawing changes until the selection is first moved, resized or turned. After that the drawings are ordinary strokes again, on top of the rest.
let pick = null, rope = null; // rope is the box or line being drawn
const pickKey = () => group().map(f => f.id).join(), picked = () => pick && !playing && drawing.t === 'select' && pick.f === cur() && canDraw(pick.f) && pick.key === pickKey() && pick.sets.every(s => s.f.strokes === s.now) ? pick : null;
function settle() { if (pick && pick.wait) { clearTimeout(pick.wait); pick.wait = 0; commit(); } }
function dropPick() { settle(); rope = null; if (pick) { pick = null; dirty = true; } stage.style.cursor = ''; }
function shape_(v) {
  const o = picked(), a = p.w / p.h; if (!o) return; Object.assign(o, v); o.k = P.clamp(o.k, .05, 10); o.deg = ((Math.round(o.deg) + 180) % 360 + 360) % 360 - 180; o.dx = P.clamp(o.dx, -o.cx, a - o.cx); o.dy = P.clamp(o.dy, -o.cy, 1 - o.cy); // the middle stays in the picture, so it can't get lost
  o.sets.forEach(s => s.f.strokes = s.now = [...s.rest, ...s.items.map(x => P.carry(x, a, o))]); dirty = true; clearTimeout(o.wait); o.wait = setTimeout(() => { if (rope || o.held) { o.wait = setTimeout(settle, 400); return; } settle(); }, 400);
  if ($('pkSize')) { $('pkSize').value = Math.log2(o.k); $('pkTurn').value = o.deg; $('pkSizeV').textContent = Math.round(o.k * 100) + '%'; $('pkTurnV').textContent = o.deg + '°'; }
}
function inPick(x, y) { const o = picked(); if (!o) return false; const t = -o.deg * Math.PI / 180, u = x * p.w / p.h - o.cx - o.dx, v = y - o.cy - o.dy; return Math.abs(u * Math.cos(t) - v * Math.sin(t)) < o.hw * o.k + .02 && Math.abs(u * Math.sin(t) + v * Math.cos(t)) < o.hh * o.k + .02; }
function startPick(e, x, y) { tip(''); if (inPick(x, y)) pick.held = [x, y, pick.dx, pick.dy]; else { const had = pick; dropPick(); rope = { free: drawing.pick === 'free', p: [[x, y]] }; if (had) panel(); } dirty = true; }
stage.addEventListener('pointermove', e => {
  if (drawing.t !== 'select') return; const [x, y] = spot(e), o = picked(); if (o && o.held) return shape_({ dx: o.held[2] + (x - o.held[0]) * p.w / p.h, dy: o.held[3] + y - o.held[1] });
  if (rope) { if (rope.free) (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(v => { const q = spot(v), l = rope.p[rope.p.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > .002) rope.p.push(q); }); else { let X = x, Y = y; if (e.shiftKey) { const a = p.w / p.h, [u, v] = rope.p[0], n = Math.min(Math.max(Math.abs(x - u) * a, Math.abs(y - v)), (x < u ? u : 1 - u) * a, y < v ? v : 1 - v); X = u + Math.sign(x - u || 1) * n / a; Y = v + Math.sign(y - v || 1) * n; } rope.p[1] = [X, Y]; } dirty = true; return; } // Shift makes a square
  stage.style.cursor = inPick(x, y) ? 'move' : '';
});
// The closed parts of a freeform line: the whole of it if its ends nearly meet, and every loop where it crosses itself.
function loops(l, a) {
  const q = l.map(([x, y]) => [x * a, y]), n = q.length, out = [], far = Math.hypot(Math.max(...q.map(v => v[0])) - Math.min(...q.map(v => v[0])), Math.max(...q.map(v => v[1])) - Math.min(...q.map(v => v[1]))), turn = (o, b, c) => (b[0] - o[0]) * (c[1] - o[1]) - (b[1] - o[1]) * (c[0] - o[0]);
  if (n > 2 && Math.hypot(q[0][0] - q[n - 1][0], q[0][1] - q[n - 1][1]) < Math.max(.03, far * .15)) out.push(l);
  for (let i = 0; i < n - 3; i++) for (let j = i + 2; j < n - 1; j++) if (turn(q[i], q[i + 1], q[j]) * turn(q[i], q[i + 1], q[j + 1]) < 0 && turn(q[j], q[j + 1], q[i]) * turn(q[j], q[j + 1], q[i + 1]) < 0) out.push(l.slice(i + 1, j + 1)); return out;
}
const endPick = e => {
  if (pick && pick.held) { pick.held = null; return settle(); } if (!rope) return; const r = rope; rope = null; dirty = true; if (e.type !== 'pointerup' || r.p.length < 2) return;
  const f = cur(), a = p.w / p.h, area = (g, W, H) => { const path = l => { g.beginPath(); l.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * W, y * H)); }; if (!r.free) { const [[x, y], [u, v]] = r.p; path([[x, y], [u, y], [u, v], [x, v], [x, y]]); g.fill(); g.stroke(); return; } path(r.p); g.stroke(); loops(r.p, a).slice(0, 200).forEach(l => { path(l); g.fill(); }); };
  if (!canDraw(f)) return; const sets = [], all = stk ? [f] : each(); let box; for (const x of all) { const t = x.strokes && x.strokes.length && P.gather(x.strokes, a, area); if (t) { sets.push({ f: x, rest: t.rest, items: t.items, now: x.strokes }); if (!box || x === f) box = t.box; } }
  if (!sets.length) { tip('No drawings or stickers there.', null, 2500); return; }
  pick = { f, key: pickKey(), sets, cx: (box[0] + box[2]) / 2, cy: (box[1] + box[3]) / 2, hw: (box[2] - box[0]) / 2, hh: (box[3] - box[1]) / 2, dx: 0, dy: 0, k: 1, deg: 0, held: null, wait: 0 }; stage.style.cursor = 'move'; panel();
};
stage.addEventListener('pointerup', endPick); stage.addEventListener('pointercancel', endPick);
function erasePick() { const o = picked(); if (!o) return; clearTimeout(o.wait); o.sets.forEach(s => { s.f.strokes = s.rest; if (s.f.kind === 'page' && !s.rest.length) s.f.blank = true; }); pick = null; stage.style.cursor = ''; commit(); dirty = true; panel(); tip(`Deleted. ${mac ? '⌘Z' : 'Ctrl+Z'} brings it back.`, null, 2500); }
// The dashed outline is only on the screen, never in the movie.
function showPick(W, H) {
  const o = picked(); if (!o && !rope) return; sg.save(); sg.lineJoin = 'round'; sg.beginPath();
  if (rope) { const l = rope.p; if (rope.free) l.forEach(([x, y], i) => sg[i ? 'lineTo' : 'moveTo'](x * W, y * H)); else if (l[1]) sg.rect(l[0][0] * W, l[0][1] * H, (l[1][0] - l[0][0]) * W, (l[1][1] - l[0][1]) * H); }
  else { const g = 6, t = o.deg * Math.PI / 180; sg.translate((o.cx + o.dx) * H, (o.cy + o.dy) * H); sg.rotate(t); sg.rect(-o.hw * o.k * H - g, -o.hh * o.k * H - g, o.hw * o.k * H * 2 + g * 2, o.hh * o.k * H * 2 + g * 2); }
  const w = W / stage.getBoundingClientRect().width || 1; sg.lineWidth = 3 * w; sg.strokeStyle = '#000'; sg.stroke(); sg.lineWidth = 1.5 * w; sg.strokeStyle = '#fff'; sg.setLineDash([7 * w, 5 * w]); sg.stroke(); sg.restore();
}
function pickUI() {
  const o = picked(), D = drawing; return [choose([['box', 'Box'], ['free', 'Freeform']], D.pick, v => { D.pick = v; dropPick(); panel(); }),
    !o ? h('p', { className: 's' }, D.pick === 'free' ? 'Draw a line through the drawings or stickers you want, or draw a loop around them.' : 'Drag a box over the drawings or stickers you want. Touching them is enough. Hold Shift for a square.')
      : [h('p', { className: 's' }, 'Drag it to move it. Scroll to change the size and press the left or right arrow to turn it.'),
        ...[['Size', 'pkSize', Math.log2(.05), Math.log2(10), Math.log2(o.k), Math.round(o.k * 100) + '%', v => shape_({ k: 2 ** v })], ['Turn', 'pkTurn', -180, 180, o.deg, o.deg + '°', v => shape_({ deg: v })]].map(([l, id, min, max, value, text, fn]) => h('label', { className: 'f' }, h('span', { className: 'val' }, l, h('b', { id: id + 'V' }, text)), h('input', { type: 'range', id, min, max, step: id === 'pkSize' ? 'any' : 1, value, oninput: e => fn(+e.target.value) }))),
        h('div', { className: 'row' }, btn('Done', () => { dropPick(); panel(); }, 'x'), btn('Delete', erasePick, 'trash'))]].flat();
}

// ---------- Dialogs ----------
const dlg = $('dlg'); let dlgClosed = null;
function dialog(kids, onclose) { dlg.firstElementChild.replaceChildren(...kids.flat().filter(Boolean)); dlgClosed = onclose || null; if (!dlg.open) dlg.showModal(); }
dlg.addEventListener('close', () => { const f = dlgClosed; dlgClosed = null; dlg.firstElementChild.replaceChildren(); f && f(); });
const dhead = t => h('div', { className: 'top' }, h('h2', {}, t), h('button', { type: 'button', className: 'x', 'aria-label': 'Close', onclick: () => dlg.close() }, ic('x')));
const safeName = s => (s.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'My movie').slice(0, 60);
let claudeSave; // only exists in the preview on claude.ai
if (__PREVIEW__) (async () => { for (let i = 0; i < 40 && !window.claude; i++) await new Promise(r => setTimeout(r, 250)); claudeSave = window.claude && await window.claude.use('downloads'); })().catch(() => { });
async function saveFile(name, blob) {
  if (__PREVIEW__) { if (!claudeSave) return tip('Saving files is not available in this preview.'), false; try { await claudeSave.save({ filename: name, data: blob }); return true; } catch (e) { return false; } }
  const u = URL.createObjectURL(blob); h('a', { href: u, download: name }).click(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true;
}
// ---------- Where files are saved ----------
// The installed app offers folders and plugged-in drives. In a browser, the browser decides.
const desk = !__PREVIEW__ && window.desk || null;
const roomy = n => n == null ? '' : n > 1e9 ? ` (${(n / 1e9).toFixed(n > 1e10 ? 0 : 1)} GB free)` : ` (${Math.round(n / 1e6)} MB free)`;
const WHY = { ENOSPC: 'There isn’t enough space there. Choose another place, or free up some space.', ENOENT: 'That place isn’t there any more. If it’s a drive, plug it back in or choose another place.', EIO: 'The drive stopped answering. Plug it in again and try once more.', EFBIG: 'This file is too big for that drive. Drives set up as FAT32 can’t hold files over 4 GB.', EACCES: 'This computer doesn’t allow saving there. Choose another place.', EPERM: 'This computer doesn’t allow saving there. Choose another place.', EROFS: 'That drive can’t be written to. Choose another place.' };
// A "Save to" menu with a save button. file() gives [name, blob] when it is time to save.
function saveUI(label, file) {
  const word = h('p', { className: 's', role: 'status' }), line = (...k) => word.replaceChildren(...k), go = btn(label, save_, 'down', { className: 'go' }); let busy_ = false, sig = '';
  if (!desk) return [h('div', { className: 'row' }, go), __PREVIEW__ && h('p', { className: 's' }, 'In the installed app, you can choose the folder or drive here.'), word];
  const pick = h('select', { onchange: async () => { const d = pick.value; if (d) await desk.use(d); else { const r = await desk.choose(); if (r && r.error) line(WHY[r.error] || WHY.EACCES); } sig = ''; look(); } });
  // Looks again every two seconds, so a drive shows up when it is plugged in.
  async function look() {
    if (busy_) return; const r = await desk.places(), s = JSON.stringify(r.list.map(x => [x.dir, roomy(x.free)])) + r.now + r.gone; if (s === sig || document.activeElement === pick && sig) return; sig = s;
    pick.replaceChildren(...r.list.map(x => h('option', { value: x.dir, title: x.dir }, x.name + roomy(x.free))), h('option', { value: '' }, 'Another folder or drive…')); pick.value = r.now; if (r.gone) line(`${r.gone} isn’t plugged in right now, so another place is chosen.`);
  }
  look(); const t = setInterval(() => pick.isConnected ? look() : clearInterval(t), 2000); async function save_() {
    if (!desk) { go.disabled = true; line('Getting it ready'); try { const [name, blob] = await file(); line(await saveFile(name, blob) ? 'Saved.' : ''); } catch (e) { console.error(e); line('It could not be saved. Try again.'); } go.disabled = false; return; }
    if (busy_) return; busy_ = true; go.disabled = pick.disabled = true; line('Getting it ready'); let id, r;
    try {
      const [name, blob] = await file(), dir = pick.value, say_ = (r = await desk.begin(dir, name, blob.size)).error; if (say_) throw r; id = r.id;
      for (let at = 0, n = 8e6; at < blob.size; at += n) { if (!go.isConnected) { await desk.cancel(id); return; } r = await desk.write(id, await blob.slice(at, at + n).arrayBuffer()); if (r.error) throw r; line(`Saving ${Math.min(100, Math.round((at + n) / blob.size * 100))}%`); }
      r = await desk.end(id); if (r.error) throw r; const f = r.file; line('Saved as ', h('b', {}, f.split(/[\\/]/).pop()), ` in ${pick.selectedOptions[0].textContent.replace(/ \([\d.]+ [GM]B free\)$/, '')}. `, btn('Show it', () => desk.show(f), 'folder'));
    } catch (e) { console.warn('save', e); if (id) desk.cancel(id); line(WHY[e.error] || 'It could not be saved there. Choose another place and try again.'); }
    busy_ = false; go.disabled = pick.disabled = false; sig = ''; look();
  }
  return [field('Save to', pick), h('div', { className: 'row' }, go), word];
}
// Opens a project from a video saved with its project, or from a project file, as a new movie here.
async function loadProject(file) {
  const end = t => { if (dlg.open) dlg.close(); tip(t, null, 9000); }; if (dlg.open) dialog([dhead('Loading'), h('p', { role: 'status' }, 'Bringing in the project.')]);
  try { const inside = await store.findProject(file); if (!inside) return end('There is no project inside that file. When you save the video, tick “Include the whole project”.'); await saving; const q = await store.unpack(inside, uid()); await load(q); end(`${q.name} is loaded and ready to edit.`); }
  catch (e) { console.error(e); end(e && e.name === 'QuotaExceededError' ? 'This computer doesn’t have enough space for that project.' : 'That project could not be opened. The file may be damaged or only partly copied.'); }
}
function exportCard() {
  stopPlay(); if (!p.frames.length) return; let size = 1080; const secs = total();
  dialog([dhead('Make movie'), h('p', {}, `“${p.name}” is ${secs.toFixed(1)} seconds long. It will be an MP4 you can send to family.`), choose([[1080, 'Big (best for TV)'], [720, 'Medium (easy to send)']], size, v => size = v),
    btn('Make movie', () => render(size), 'film', { className: 'go' })]);
}
async function render(size) {
  let stop = false; const bar = h('progress', { max: 1, value: 0 }), word = h('p', { role: 'status' }, 'Getting your photos ready');
  dialog([dhead('Making your movie'), bar, word, btn('Cancel', () => dlg.close(), 'x')], () => stop = true);
  try {
    const long = Math.min(size * 16 / 9, Math.max(1280, p.w, p.h * 16 / 9)), k = Math.min(size / p.h, long / p.w), W = Math.round(p.w * k / 2) * 2, H = Math.round(p.h * k / 2) * 2, pl = plan(), n = pl.t.length;
    let had, im = null, bg = null, bgk, plate = null, plk; const lost = new Set();
    const items = await clipItems(); let audio = null; if (items.length) { const o = new OfflineAudioContext(2, Math.ceil(pl.total * SR), SR); schedule(o, items, 0, pl.total); audio = await o.startRendering(); } if (stop) return;
    const movie = await makeMovie({ audio,
      width: W, height: H, fps: p.fps, times: pl.t.map(x => x[3]), stopped: () => stop, progress: v => { bar.value = v; word.textContent = `Picture ${Math.min(n, Math.ceil(v / .97 * n))} of ${n}`; },
      draw: async (i, c) => {
        const [fi, u] = pl.t[i], f = p.frames[fi];
        if (f.img !== had) { im && im.close(); im = null; had = f.img; if (f.img) { const b = await getBlob(f.img); if (b) im = await createImageBitmap(b); else lost.add(fi); } }
        const bk = f.gs && f.gs.bg.key; if (bk && bk !== bgk) { const b = await getBlob(bk); bg = b && await createImageBitmap(b); bgk = bk; }
        const pk = f.out && f.out.length && f.plate; if (pk && pk !== plk) { const b = await getBlob(pk); plate = b && await createImageBitmap(b); plk = pk; }
        const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; P.frame(g, W, H, smart(f), im, bk ? bg : null, u, pk ? plate : null);
      },
    });
    if (stop || !movie) return; const url = URL.createObjectURL(movie), name = safeName(p.name) + '.mp4';
    let whole = false; const more_ = h('p', { className: 's', hidden: true }, 'It plays like any video, and FrameByFrame on another computer can load it and change everything: photos, drawings, sounds and saves. The file is bigger. Copy it with a drive or send the file itself, because apps that shrink videos take the project out.');
    dialog([dhead('Your movie is ready'), h('video', { src: url, controls: true, autoplay: true, loop: true, playsInline: true }), lost.size && h('p', {}, `${lost.size} photos could not be found and are black.`), h('p', { className: 's' }, `${W} × ${H}, ${Math.max(.1, movie.size / 1e6).toFixed(1)} MB`), check('Include the whole project', whole, v => { whole = v; more_.hidden = !v; }), more_,
      ...saveUI('Save movie', async () => whole ? [safeName(p.name) + ' with project.mp4', await store.withProject(movie, JSON.parse(JSON.stringify(p)), getBlob)] : [name, movie])], () => URL.revokeObjectURL(url));
    window.__movie = movie;
  } catch (e) { console.error(e); if (!stop) dialog([dhead('The movie did not finish'), h('p', {}, 'Your photos are safe. Try the Medium size, or close other programs and try again.'), btn('Try again', exportCard, 'film')]); }
}
async function moviesCard() {
  dropPick(); stopPlay(); await saving; let all = []; try { all = (await store.list()).sort((a, b) => b.modified - a.modified); } catch (e) { }
  const rows = all.map(m => {
    const c = P.canvas(192, 108), f = m.frames.find(x => x.kind === 'photo') || m.frames[0]; if (f) (async () => { const b = f.img && await getBlob(f.img + '~'), im = b && await createImageBitmap(b); P.frame(c.getContext('2d'), 192, 108, { ...f, gs: null, out: [], strokes: f.kind === 'page' ? f.strokes : [] }, im); })().catch(() => { });
    const row = h('div', {}, c, h('span', { className: 'w' }, h('b', {}, m.name), h('small', {}, `${m.mode === 'flip' ? 'Flipbook, ' : ''}${m.frames.length} ${m.mode === 'flip' ? 'page' : 'picture'}${m.frames.length === 1 ? '' : 's'}, ${new Date(m.modified).toLocaleDateString()}`)), m.id === p.id ? h('span', {}, 'Open now') : btn('Open', () => { load(m); dlg.close(); }),
      btn('Duplicate', async e => { const b = e.target.closest('button'); b.disabled = true; b.lastChild.textContent = 'Copying'; const names = all.map(x => x.name), root = m.name.replace(/ copy( \d+)?$/, ''); let i = 1, name; do name = root.slice(0, 52) + ' copy' + (i > 1 ? ' ' + i : ''); while (names.includes(name) && i++); try { await store.duplicate(JSON.parse(JSON.stringify(m.id === p.id ? p : m)), uid(), getBlob, { name, created: Date.now(), modified: Date.now() }); moviesCard(); } catch (x) { console.error(x); dialog([dhead('The copy was not made'), h('p', {}, 'This computer may be out of space. Your movie is safe.'), btn('My movies', moviesCard, 'folder')]); } }, null, { 'aria-label': 'Duplicate ' + m.name, title: 'Make a complete copy' }),
      h('button', { type: 'button', className: 'adv', 'aria-label': 'Back up ' + m.name, title: 'Back up to a file', onclick: () => dialog([dhead('Back up ' + m.name), h('p', {}, 'This file holds the whole project, without a video. FrameByFrame on any computer can load it.'), ...saveUI('Save project file', async () => [safeName(m.name) + '.framebyframe', await store.pack(m, getBlob)]), btn('My movies', moviesCard, 'left')]) }, ic('down')),
      h('button', { type: 'button', 'aria-label': 'Delete ' + m.name, onclick: () => row.replaceChildren(h('span', { className: 'w' }, `Delete “${m.name}” forever?`), btn('Keep', moviesCard), btn('Delete', async () => { await store.remove(m.id); if (m.id === p.id) await load(await fresh()); moviesCard(); }, 'trash', { className: 'go' })) }, ic('trash')));
    return row;
  });
  dialog([dhead('My movies'), h('div', { className: 'row' }, btn('New movie', async () => { await load(await fresh()); dlg.close(); }, 'camera', { className: 'go' }), btn('New flipbook', async () => { await load(await fresh('flip')); dlg.close(); }, 'pen'), btn('Load a project', () => pickFile('.mp4,.framebyframe,.nudge', false, fs => loadProject(fs[0])), 'folder', { title: 'Load a video that was saved with its project, or a project file' })), rows.length ? h('div', { className: 'movies' }, rows) : h('p', {}, 'No saved movies yet.'), h('p', { className: 's' }, 'Movies stay on this computer. Nothing is sent anywhere.')]);
}

// ---------- The guide ----------
const guide_ = $('help'); let topic = '';
const TAB_TOPIC = { camera: 'camera', title: 'titles', draw: 'draw', out: 'paint', sound: 'sound', green: 'backdrop' };
// Opens on the topic for the tool in use. The movie underneath stays exactly as it was.
function openHelp() {
  if (document.querySelector('dialog[open]') || busy) return; stopPlay(); hush(); stopSpin();
  showTopic(tab === 'draw' && drawing.t === 'stamp' || stk ? 'stickers' : tab === 'draw' && drawing.t === 'select' ? 'select' : TAB_TOPIC[tab] || topic || 'start'); guide_.showModal(); $('helpBody').focus();
}
function showTopic(id) {
  topic = id; const i = Math.max(0, TOPICS.findIndex(t => t[0] === id)), [, icon, name, about, list] = TOPICS[i], put = t => t.replaceAll('{ctrl}', mac ? '⌘' : 'Ctrl'), body = $('helpBody');
  const tile = (k, n) => h('span', { className: 'tile ' + (/^(snap|rainbow|dot|key)$/.test(k) ? k : '') }, k === 'help' ? '?' : k === 'key' ? put(n) : PATHS[k] ? ic(k) : '');
  $('helpNav').replaceChildren(...TOPICS.map(([t, k, n]) => { const b = btn(n, () => showTopic(t), k); if (t === id) b.setAttribute('aria-current', 'page'); return b; }));
  const go = (n, label, k) => TOPICS[n] ? btn(`${label}: ${TOPICS[n][2]}`, () => showTopic(TOPICS[n][0]), k, { className: label === 'Next' ? 'go' : '' }) : h('span', {});
  body.replaceChildren(h('h2', {}, ic(icon), name), h('p', { className: 'about' }, about), ...list.map(x => typeof x === 'string' ? h('h3', {}, x) : x.steps ? h('ol', {}, x.steps.map(s => h('li', {}, h('span', {}, put(s))))) : x.text ? h('p', {}, put(x.text)) : x.buttons ? h('div', { className: 'row' }, btn('See what’s new', () => { guide_.close(); showNews(); }, 'star'), desk && btn('Look for an update', () => { guide_.close(); lookForUpdate(true); }, 'redo'), h('span', { className: 'ver' }, 'This is version ' + __VERSION__ + '.'))
    : h('div', { className: 'item' }, tile(x[0], x[1]), h('div', {}, x[0] === 'key' ? null : h('b', {}, x[1]), x[3] ? h('small', {}, 'Press More tools to see it') : null, h('p', {}, put(x[2]))))), h('div', { className: 'turn' }, go(i - 1, 'Back', 'left'), go(i + 1, 'Next', 'right')));
  body.scrollTop = 0; const on = $('helpNav').querySelector('[aria-current]'); on && on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
$('bHelp').onclick = openHelp; $('helpX').append(ic('x')); $('helpX').onclick = () => guide_.close();

// ---------- Updates and what's new ----------
const newsRow = ([k, n, t]) => h('div', { className: 'item' }, h('span', { className: 'tile' }, k === 'help' ? '?' : ic(k)), h('div', {}, h('b', {}, n), h('p', {}, t)));
function showNews(since) {
  const list = NEWS.filter(([v]) => !since || later(v, since)); if (!list.length) return; stopPlay();
  dialog([dhead('What’s new'), h('div', { className: 'news', tabIndex: 0 }, list.map(([v, items], i) => [i || list.length > 1 ? h('h3', {}, 'Version ' + v) : null, ...items.map(newsRow)]).flat().filter(Boolean)), h('div', { className: 'row' }, btn('Got it', () => dlg.close(), 'star', { className: 'go' }))]);
}
// Once per version, and never to someone opening the app for the very first time.
function greet(used) { const had = LS.get('version', used ? '0.1.0' : __VERSION__); LS.set('version', __VERSION__); if (later(__VERSION__, had)) showNews(had); }
let ready = null; // the newer version that was found
const OOPS = { NET: 'The new version could not be downloaded. Check the internet connection and try again.', ENOSPC: 'This computer doesn’t have enough space for the new version.', MOVE: 'First quit FrameByFrame and drag it into the Applications folder. Open it from there, then press Update again.', MANUAL: 'This computer wants a person to finish the last step. Press the button below, then follow what it says.' };
async function lookForUpdate(asked) {
  if (!desk || !desk['update-check']) return; if (asked) dialog([dhead('Updates'), h('p', { role: 'status' }, 'Looking for a new version.')]);
  const r = await desk['update-check'](); if (r.version) { ready = r; $('bUpdate').hidden = false; $('bUpdate').title = 'Version ' + r.version + ' is ready'; }
  if (asked) { if (!dlg.open) return; r.version ? offer() : dialog([dhead('Updates'), h('p', {}, r.error ? 'FrameByFrame could not look for updates. Check the internet connection and try again.' : `You have the newest version, ${__VERSION__}.`)]); }
  else if (r.version && !document.querySelector('dialog[open]') && !playing && !stk && !busy && !drawing.cur) offer();
}
function offer() {
  stopPlay(); dialog([dhead('A new version is ready'), h('p', {}, `FrameByFrame ${ready.version} is here. You have ${__VERSION__}.`), h('p', { className: 's' }, `The download is ${Math.round(ready.size / 1e6)} MB. Your movies stay safe, and the app opens again by itself when it’s done.`), h('div', { className: 'row' }, btn('Update', update, 'redo', { className: 'go' }), btn('Later', () => dlg.close(), 'x'))]);
}
async function update() {
  let here = true; const bar = h('progress', { max: 1, value: 0 }), word = h('p', { role: 'status' }, 'Downloading'), on = () => here && dlg.open;
  const oops = (e, k) => { if (on()) dialog([dhead('The update didn’t finish'), h('p', {}, OOPS[e] || OOPS.NET), k === 'open' ? btn('Finish it', () => desk['update-open'](), 'folder', { className: 'go' }) : e === 'MOVE' ? null : btn('Try again', update, 'redo', { className: 'go' })]); };
  dialog([dhead('Updating'), bar, word, h('p', { className: 's' }, 'You can close this and keep working. The Update button brings it back.')], () => here = false); $('bUpdate').hidden = false;
  const r = await desk['update-get'](); if (r.error) return oops('NET');
  for (; ;) { const s = await desk['update-state'](); if (!on()) return; if (s.phase === 'failed') return oops(s.error); if (s.phase === 'ready') break; bar.value = s.part || 0; word.textContent = `Downloading, ${Math.round((s.part || 0) * 100)}%`; await new Promise(x => setTimeout(x, 250)); }
  bar.removeAttribute('value'); word.textContent = 'Putting it in. FrameByFrame will close and open again.'; await window.__fbf.flush(); if (!on()) return; const d = await desk['update-install'](); if (d.error) oops(d.error, d.error === 'MANUAL' ? 'open' : '');
}
$('bUpdate').append(ic('redo'), h('span', {}, 'Update')); $('bUpdate').onclick = () => ready && offer(); setInterval(() => !ready && lookForUpdate(), 6 * 36e5);

// ---------- Camera messages ----------
const HERE = __PREVIEW__ ? 'browser' : 'app';
async function cameraDetails() {
  const text = await cam.report(), box = h('textarea', { readOnly: true, rows: 9, value: text });
  dialog([dhead('Camera details'), h('p', {}, `This is what the ${HERE} can see. No pictures are included.`), box, h('div', { className: 'row' }, btn('Copy', async e => { const l = e.currentTarget.lastChild; try { await navigator.clipboard.writeText(text); } catch (x) { box.select(); document.execCommand('copy'); } l.textContent = 'Copied'; }, 'copy', { className: 'go' }), btn('Look again', cameraDetails, 'redo'))]);
}
function emptyUI() {
  const go = (l = 'Try again') => btn(l, () => cam.start(), 'camera', { className: 'go' }), pr = btn('Use the practice camera', () => cam.usePractice(), null, {});
  const M = {
    off: ['Let’s make a movie', 'Plug in your camera and point it at your toys. If you’re asked about the camera, choose Allow. Your pictures stay on this computer.', [go('Turn on camera'), pr, btn('Draw a flipbook', async () => load(await fresh('flip')), 'pen')]],
    wait: ['Starting the camera', 'If a message asks about the camera, choose Allow. Some cameras take a few seconds.', [pr]],
    blocked: ['The camera isn’t allowed', __PREVIEW__ ? 'If you’re asked about the camera, choose Allow and the page will reload. If nothing asks, open this preview in its own tab in Chrome or Edge.' : mac ? 'Ask a grown-up to open the Mac’s privacy settings, find Camera, and turn it on for this app.' : 'Ask a grown-up to allow the camera for this app in the computer’s privacy settings.', [go(), pr]],
    none: [`This ${HERE} can’t see a camera`, `Quit OBS and any video call apps first, because they can hide the camera from everything else. Then unplug the camera, plug it back in, and try again.`, [go(), pr]],
    failed: ['The camera didn’t start', `Quit OBS and any video call apps, even if they’re only in the background. If that doesn’t help, unplug the camera, wait a few seconds, and plug it back in.`, [go(), pr]],
    gone: ['The camera was unplugged', 'Plug it back in and it will start again. Your photos are safe.', [go(), pr]],
  }[cam.state === 'error' ? cam.why : cam.state] || ['', '', []];
  $('empty').replaceChildren(h('h2', {}, M[0]), h('p', {}, M[1]), h('div', { className: 'row' }, M[2]),
    ...(cam.state === 'error' ? [cam.list.some(d => d.label) ? h('div', { className: 'row' }, h('small', {}, 'Or choose one:'), cam.list.filter(d => d.label).map(d => btn(d.label, () => cam.start(d.deviceId)))) : '', btn('Show camera details', cameraDetails, null, { className: 'plain' })] : []));
  if (cam.state === 'on' && !cam.practice && !cam.note && cam.told !== cam.label && cam.list.length > 1) { cam.told = cam.label; tip(`Using “${cam.label}”.`, ['Change camera', () => { tab = 'camera'; panel(); refresh(); tip(''); }, 'camera'], 9000); }
  if (cam.state === 'on' && cam.note) { tip(`“${cam.note}” didn’t start, so this is a different camera. To try again, choose it in the Camera panel.`, null, 10000); cam.note = ''; }
}
cam.onchange = () => { emptyUI(); if (p) { refresh(); if (tab === 'camera') panel(); } };
cam.video.addEventListener('resize', () => p && refresh()); cam.video.addEventListener('loadeddata', () => p && refresh());

// ---------- Buttons and keys ----------
set('bMovies', 'folder', 'My movies'); set('bMore', 'more', 'More tools'); set('bExport', 'film', 'Make movie');
set('bSave', 'flag', 'Save'); $('bSave').title = `Make a save you can come back to (${mac ? '⌘S' : 'Ctrl+S'})`; $('bSave').onclick = makeSave; $('saves').onchange = e => { const n = e.target.value; e.target.value = ''; if (n) goTo(n); };
$('bMovies').onclick = moviesCard; $('bExport').onclick = exportCard; $('snap').onclick = shoot; $('play').onclick = () => play();
const more = v => { document.body.classList.toggle('more', v); $('bMore').setAttribute('aria-pressed', v); if (!v && tab === 'green') { tab = null; p && panel(); } };
$('bMore').onclick = () => { setting('more', !LS_.more); more(LS_.more); requestAnimationFrame(layout); }; 
SPEEDS.forEach(([l, n]) => $('speeds').append(h('button', { type: 'button', onclick: () => setFps(n), 'aria-label': `${l}, ${n} photos a second` }, l, h('span', {}, String(n)))));
$('fps').onchange = e => { const v = e.target.value; e.target.blur(); setFps(v); }; $('fps').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
$('ghost').oninput = e => { setting('ghost', +e.target.value); sideUI(); };
$('name').onchange = () => { p.name = $('name').value.trim() || 'My movie'; $('name').value = p.name; save(); }; $('name').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
// After a mouse click, buttons and sliders let go of the keyboard, so Space always takes a photo.
const resize = d => { const k = tab === 'out' ? 'outSize' : drawing.t === 'erase' ? 'rubSize' : drawing.t === 'stamp' ? 'scale' : 'size'; drawing[k] = P.clamp(drawing[k] + d, k === 'scale' ? 5 : 1, k === 'scale' ? 300 : 100); dirty = true; panel(); };
// A menu lets go of the keyboard once something is picked, so Space and Ctrl+Z keep working.
addEventListener('change', e => { if (e.target.tagName === 'SELECT' && !dlg.open) e.target.blur(); });
let keys = false; addEventListener('pointerdown', () => keys = false, true); addEventListener('keydown', e => { if (e.key === 'Tab') keys = true; }, true);
addEventListener('click', e => { if (!keys && e.detail && !dlg.open) { const t = e.target.closest('button,input[type=range],input[type=checkbox]'); t && t.blur(); } });
addEventListener('keydown', e => {
  const t = e.target; if (dlg.open || guide_.open || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' && !mod(e) || t.tagName === 'INPUT' && /text|number/.test(t.type)) return;
  const k = e.key; if (mod(e)) { if (k.toLowerCase() === 's') { e.preventDefault(); if (!e.repeat) makeSave(); } else if (k.toLowerCase() === 'a' && !stk) { e.preventDefault(); pickAll(); } else if (k.toLowerCase() === 'z' || e.code === 'KeyZ' && !/^[a-z]$/i.test(k)) { e.preventDefault(); e.shiftKey ? travel(redo, undo) : travel(undo, redo); } else if (k.toLowerCase() === 'y') { e.preventDefault(); travel(redo, undo); } return; }
  if (e.altKey) return; if (k === '?') { e.preventDefault(); openHelp(); return; } if (picked() && t.type !== 'range') { const turn = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0; if (turn || /^(Escape|Delete|Backspace)$/.test(k)) { e.preventDefault(); if (e.repeat) return; if (turn) startSpin(turn, k); else if (k === 'Escape') { dropPick(); panel(); } else erasePick(); return; } }
  if (stk && !/^[[\]]$/.test(k) && !(keys && /BUTTON|INPUT/.test(t.tagName))) { if (k === ' ') e.preventDefault(); return; }
  if (k === ' ' || k === 'Enter') { if (keys && /BUTTON|INPUT/.test(t.tagName)) return; e.preventDefault(); if (!e.repeat) shoot(); return; }
  if ((k === 'ArrowLeft' || k === 'ArrowRight') && !e.shiftKey && aiming()) { e.preventDefault(); if (!e.repeat) startSpin(k === 'ArrowRight' ? 1 : -1, k); return; }
  if (t.type === 'range' && k.startsWith('Arrow')) return;
  const go = { ArrowLeft: () => clip() ? moveClip(-1) : e.shiftKey ? nudge(-1) : step(-1), ArrowRight: () => clip() ? moveClip(1) : e.shiftKey ? nudge(1) : step(1), Backspace: () => !e.repeat && removeFrame(), Delete: () => !e.repeat && removeFrame(), p: () => !e.repeat && play(), l: () => !e.repeat && p.frames.length && toggleLoop(), d: () => copyFrame(), Escape: () => dropper ? stopDrop() : playing ? halt() : clip() ? pickClip(null) : picks.size && select(sel), '[': () => resize(-5), ']': () => resize(5) }[k.length === 1 ? k.toLowerCase() : k];
  if (go) { e.preventDefault(); go(); }
});
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); const f = [...e.dataTransfer.files], pr = f.find(x => /\.(mp4|framebyframe|nudge)$/i.test(x.name)); if (pr) { if (!playing && !stk && !busy && !dlg.open && !guide_.open) loadProject(pr); } else if (f.some(x => /^image/.test(x.type))) importPhotos(f); else if (f.some(x => /^audio/.test(x.type)) && !playing && !stk) addFile(f.find(x => /^audio/.test(x.type))); });
addEventListener('beforeunload', e => { if (dead && p.frames.length) e.preventDefault(); });
document.fonts && document.fonts.ready.then(() => { cells.forEach(li => li.sig = ''); if (p) refresh(); dirty = true; });

(async () => {
  more(LS_.more); emptyUI(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  let q; try { const all = await store.list(); q = all.find(x => x.id === LS.get('last')) || all.sort((a, b) => b.modified - a.modified)[0]; } catch (e) { say('Not saved: storage is turned off here', true); dead = true; }
  try { shelf = await store.shelf(); known(shelf); } catch (e) { }
  try { mine = await store.sounds(); knowSounds(mine); } catch (e) { }
  await load(q || await fresh()); greet(!!q); setTimeout(lookForUpdate, 2500); if (q) say('Saved on this computer');
  if (document.fonts) ['700 20px "Shantell Sans"', '800 20px "Shantell Sans"'].forEach(f => document.fonts.load(f).then(() => dirty = true).catch(() => { }));
  loop();
})();
window.__fbf = { flush: async () => { settle(); if (playing && playing.voice) { const v = playing.voice; stopPlay(); await v.done; } await saving; }, clipItems, mask: P.mask, get p() { return p; }, cam, toy, art: P.art, get stk() { return stk; }, get picks() { return group().map(f => p.frames.indexOf(f)); }, get color() { return drawing.c; }, get shelf() { return shelf; } };
