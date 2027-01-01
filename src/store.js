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
  return s;
}

// Backup file: 6-byte tag, 4-byte length, JSON, then the raw photos one after another.
export async function pack(p) {
  const parts = [], index = [];
  for (const k of used(p)) { const b = await blob(k); if (b) { index.push([k, b.type, b.size]); parts.push(b); } }
  const head = new TextEncoder().encode(JSON.stringify({ p, index }));
  const len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, head.length);
  return new Blob(['FRAME1', len, head, ...parts], { type: 'application/octet-stream' });
}
export async function unpack(file, id) {
  const top = await file.slice(0, 10).arrayBuffer();
  const tag = new TextDecoder().decode(top.slice(0, 6)); if (tag !== 'FRAME1' && tag !== 'NUDGE1') throw new Error('not a backup');
  const n = new DataView(top).getUint32(6);
  const { p, index } = JSON.parse(await file.slice(10, 10 + n).text());
  if (!Array.isArray(p.frames)) throw new Error('not a backup');
  const old = p.id, blobs = {}; let at = 10 + n;
  const fix = k => k && k.startsWith(old + '/') ? id + k.slice(old.length) : k;
  for (const [k, type, size] of index) {
    if (at + size > file.size) throw new Error('cut short');
    blobs[fix(k)] = new Blob([await file.slice(at, at + size).arrayBuffer()], { type }); at += size;
  }
  p.id = id;
  for (const f of p.frames) { if (f.img) f.img = fix(f.img); if (f.plate) f.plate = fix(f.plate); if (f.gs && f.gs.bg.key) f.gs.bg.key = fix(f.gs.bg.key); }
  if (p.plate) p.plate = fix(p.plate);
  if (p.gs && p.gs.bg.key) p.gs.bg.key = fix(p.gs.bg.key);
  for (const a of [...(p.clips || []), ...(p.sounds || [])]) if (a.key) a.key = fix(a.key);
  await save(p, blobs);
  return p;
}
