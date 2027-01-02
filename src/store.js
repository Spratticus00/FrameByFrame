// Saves everything on this computer, inside the browser's own database.
let dbp;
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const done = t => new Promise((ok, no) => { t.oncomplete = () => ok(); t.onabort = t.onerror = () => no(t.error || new Error('Storage failed')); });
export function open() {
  return dbp || (dbp = new Promise((ok, no) => {
    const r = indexedDB.open('nudge', 2); // the first working name; changing it would hide movies already saved;
    r.onupgradeneeded = () => { const d = r.result, has = n => d.objectStoreNames.contains(n); if (!has('projects')) { d.createObjectStore('projects', { keyPath: 'id' }); d.createObjectStore('blobs'); } if (!has('shelf')) d.createObjectStore('shelf'); };
    r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); }; r.onerror = () => no(r.error);
  }));
}
// Blobs and the movie that points at them are written together, so a crash can't leave half a photo.
export async function save(project, blobs = {}) {
  const t = (await open()).transaction(['projects', 'blobs'], 'readwrite');
  for (const k in blobs) t.objectStore('blobs').put(blobs[k], k);
  if (project) t.objectStore('projects').put(project);
  return done(t);
}
// The person's own stickers, shared by all their movies.
export const shelf = async () => await req((await open()).transaction('shelf').objectStore('shelf').get('all')) || [];
export async function saveShelf(v) { const t = (await open()).transaction('shelf', 'readwrite'); t.objectStore('shelf').put(v, 'all'); return done(t); }
// Sounds the person recorded or added themselves, shared by all their movies.
export const sounds = async () => await req((await open()).transaction('shelf').objectStore('shelf').get('sounds')) || [];
export async function saveSounds(v) { const t = (await open()).transaction('shelf', 'readwrite'); t.objectStore('shelf').put(v, 'sounds'); return done(t); }
export const list = async () => req((await open()).transaction('projects').objectStore('projects').getAll());
export const blob = async k => req((await open()).transaction('blobs').objectStore('blobs').get(k));
const range = id => IDBKeyRange.bound(id + '/', id + '/\uffff');
export const blobKeys = async id => req((await open()).transaction('blobs').objectStore('blobs').getAllKeys(range(id)));
export async function remove(id) {
  const t = (await open()).transaction(['projects', 'blobs'], 'readwrite');
  t.objectStore('projects').delete(id); t.objectStore('blobs').delete(range(id));
  return done(t);
}
export async function removeBlobs(keys) {
  const t = (await open()).transaction('blobs', 'readwrite');
  keys.forEach(k => t.objectStore('blobs').delete(k));
  return done(t);
}

// Which stored blobs a movie uses.
export function used(p) {
  const s = new Set();
  for (const f of p.frames) { if (f.img) { s.add(f.img); s.add(f.img + '~'); } if (f.plate) { s.add(f.plate); s.add(f.plate + '~'); } if (f.gs && f.gs.bg.key) s.add(f.gs.bg.key); }
  if (p.plate) { s.add(p.plate); s.add(p.plate + '~'); }
  if (p.gs && p.gs.bg.key) s.add(p.gs.bg.key);
  for (const a of [...(p.clips || []), ...(p.sounds || [])]) if (a.key) s.add(a.key); // p.sounds only exists in movies from an early test version
  // Save states: each one is a small file (`k`), and p.kept lists every photo and recording any of them needs.
  for (const v of p.saves || []) s.add(v.k); for (const k of p.kept || []) { s.add(k); s.add(k + '~'); }
  return s;
}
// Every photo and sound is stored under its movie's id. This gives a movie, or the text of one, a new id throughout.
const moved = (text, from, to) => text.split(`"${from}/`).join(`"${to}/`);
async function settle(p, id, blobs) {
  const from = p.id, q = JSON.parse(moved(JSON.stringify(p), from, id)), out = {}, states = new Set((p.saves || []).map(v => v.k)); q.id = id;
  for (const k in blobs) out[k.startsWith(from + '/') ? id + k.slice(from.length) : k] = states.has(k) ? new Blob([moved(await blobs[k].text(), from, id)]) : blobs[k];
  await save(q, out); return q;
}
// A complete second copy: pictures, drawings, sounds, recordings and save states.
export async function duplicate(p, id, get, change) {
  const blobs = {}; for (const k of used(p)) { const b = await get(k); if (b) blobs[k] = b; } return settle({ ...p, ...change }, id, blobs);
}

// Backup file: 6-byte tag, 4-byte length, JSON, then the raw photos one after another.
export async function pack(p, get = blob) {
  const parts = [], index = [];
  for (const k of used(p)) { const b = await get(k); if (b) { index.push([k, b.type, b.size]); parts.push(b); } }
  const head = new TextEncoder().encode(JSON.stringify({ p, index }));
  const len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, head.length);
  return new Blob(['FRAME1', len, head, ...parts], { type: 'application/octet-stream' });
}
// A video can carry its whole project. MP4 files are made of boxes, and players skip a box of a kind they don't know,
// so the project goes in a box of its own after the video.
const MARK = [0x46, 0x72, 0x61, 0x6d, 0x65, 0x42, 0x79, 0x46, 0x72, 0x61, 0x6d, 0x65, 0x50, 0x72, 0x6a, 0x31]; // "FrameByFramePrj1"
export async function withProject(movie, p, get) {
  const inside = await pack(p, get), head = new DataView(new ArrayBuffer(32)), n = 32 + inside.size;
  head.setUint32(0, 1); [0x75, 0x75, 0x69, 0x64].forEach((v, i) => head.setUint8(4 + i, v)); head.setUint32(8, Math.floor(n / 2 ** 32)); head.setUint32(12, n % 2 ** 32); MARK.forEach((v, i) => head.setUint8(16 + i, v));
  return new Blob([movie, head.buffer, inside], { type: 'video/mp4' });
}
// The project in a video or a project file, or null if there is none.
export async function findProject(file) {
  const tag = new TextDecoder().decode(await file.slice(0, 6).arrayBuffer()); if (tag === 'FRAME1' || tag === 'NUDGE1') return file;
  for (let at = 0, n = 0; at + 8 <= file.size && n < 1e4; n++) {
    const v = new DataView(await file.slice(at, at + 32).arrayBuffer()), kind = v.getUint32(4); let size = v.getUint32(0); if (size === 1 && v.byteLength >= 16) size = v.getUint32(8) * 2 ** 32 + v.getUint32(12); else if (!size) size = file.size - at; if (size < 8) return null;
    if (kind === 0x75756964 && v.byteLength === 32 && MARK.every((m, i) => v.getUint8(16 + i) === m)) { if (at + size > file.size) throw new Error('cut short'); return file.slice(at + 32, at + size); } at += size;
  }
  return null;
}
export async function unpack(file, id) {
  const top = await file.slice(0, 10).arrayBuffer();
  const tag = new TextDecoder().decode(top.slice(0, 6)); if (tag !== 'FRAME1' && tag !== 'NUDGE1') throw new Error('not a backup');
  const n = new DataView(top).getUint32(6);
  const { p, index } = JSON.parse(await file.slice(10, 10 + n).text());
  if (!Array.isArray(p.frames)) throw new Error('not a backup');
  const blobs = {}; let at = 10 + n;
  for (const [k, type, size] of index) {
    if (at + size > file.size) throw new Error('cut short');
    blobs[k] = new Blob([await file.slice(at, at + size).arrayBuffer()], { type }); at += size;
  }
  return settle(p, id, blobs);
}
