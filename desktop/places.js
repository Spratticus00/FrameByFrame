// Where finished files go: the Movies folder, any plugged-in drive, or a folder the person picked.
// The page can only ask for a place from this list, and can only write movie and project files.
const path = require('path'), fs = require('fs'), os = require('os'), fsp = fs.promises;
module.exports = ({ app, dialog, shell, ipcMain, home, win }) => {
  const note = path.join(app.getPath('userData'), 'save-place.json'); let kept = { dir: '', picked: [] };
  try { const k = JSON.parse(fs.readFileSync(note, 'utf8')); kept = { dir: String(k.dir || ''), picked: (k.picked || []).map(String).slice(-5) }; } catch (e) { }
  const keep = () => { try { fs.writeFileSync(note, JSON.stringify(kept)); } catch (e) { } };
  const soon = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 1500))]); // a sleeping or lost network drive must not hold things up
  const usable = async d => { try { await soon(fsp.access(d, fs.constants.W_OK)); return (await soon(fsp.stat(d))).isDirectory(); } catch (e) { return false; } };
  const free = async d => { try { const s = await soon(fsp.statfs(d)); return s.bavail * s.bsize; } catch (e) { return null; } };
  const names = async d => { try { return (await soon(fsp.readdir(d))).filter(n => !n.startsWith('.')).map(n => path.join(d, n)); } catch (e) { return []; } };
  async function drives() {
    let all = [];
    if (process.platform === 'win32') { const own = (process.env.SystemDrive || 'C:')[0].toUpperCase(); all = [...'ABDEFGHIJKLMNOPQRSTUVWXYZC'].filter(l => l !== own).map(l => l + ':\\'); }
    else if (process.platform === 'darwin') { for (const d of await names('/Volumes')) try { if (await soon(fsp.realpath(d)) !== '/') all.push(d); } catch (e) { } }
    else { const me = os.userInfo().username; for (const top of [`/media/${me}`, `/run/media/${me}`, '/media', '/mnt']) for (const d of await names(top)) try { if ((await soon(fsp.stat(d))).dev !== (await soon(fsp.stat(top))).dev && !all.includes(d)) all.push(d); } catch (e) { } }
    const ok = await Promise.all(all.map(usable)); return all.filter((d, i) => ok[i]).map(d => ({ dir: d, name: process.platform === 'win32' ? `Drive ${d.slice(0, 2)}` : path.basename(d), drive: true }));
  }
  async function places() {
    const movies = app.getPath('videos'), list = [{ dir: movies, name: process.platform === 'darwin' ? 'Movies folder' : 'Videos folder' }, { dir: app.getPath('desktop'), name: 'Desktop' }, ...await drives()];
    for (const d of [...kept.picked].reverse()) if (!list.some(x => x.dir === d) && await usable(d)) list.push({ dir: d, name: path.basename(d) || d });
    await Promise.all(list.map(async x => x.free = await free(x.dir)));
    const here = list.some(x => x.dir === kept.dir); return { list, now: here ? kept.dir : movies, gone: kept.dir && !here ? path.basename(kept.dir) || kept.dir : '' };
  }
  const allowed = async d => (await places()).list.some(x => x.dir === d);
  const jobs = new Map(); let count = 0;
  const unused = async (dir, name) => { const { name: n, ext } = path.parse(name); for (let i = 1; ; i++) { const f = path.join(dir, i > 1 ? `${n} ${i}${ext}` : name); try { await fsp.access(f); } catch (e) { return f; } } };
  const drop = async id => { const j = jobs.get(id); if (!j) return; jobs.delete(id); try { await j.file.close(); } catch (e) { } try { await fsp.unlink(j.part); } catch (e) { } };
  const made = new Set(), api = {
    places,
    async use(dir) { if (!await allowed(dir)) return false; kept.dir = dir; keep(); return true; },
    async choose() {
      const r = await dialog.showOpenDialog(win(), { title: 'Where should it be saved?', buttonLabel: 'Save here', defaultPath: (await places()).now, properties: ['openDirectory', 'createDirectory'] }); if (r.canceled || !r.filePaths[0]) return null;
      const d = r.filePaths[0]; if (!await usable(d)) return { error: 'EACCES' }; kept.picked = [...kept.picked.filter(x => x !== d), d].slice(-5); kept.dir = d; keep(); return { dir: d };
    },
    async begin(dir, name, size) {
      name = path.basename(String(name)).replace(/[<>:"/\\|?*\u0000-\u001f]/g, ''); if (!/^[^.].*\.(mp4|framebyframe)$/.test(name)) return { error: 'EINVAL' };
      if (!await allowed(dir)) return { error: 'ENOENT' }; const room = await free(dir); if (room != null && room < size) return { error: 'ENOSPC' };
      const id = ++count, part = path.join(dir, `.${name}.${Date.now()}.part`), file = await fsp.open(part, 'wx'); jobs.set(id, { dir, name, part, file }); return { id };
    },
    async write(id, bytes) { const j = jobs.get(id), b = Buffer.from(bytes); let n = 0; while (n < b.length) n += (await j.file.write(b, n, b.length - n)).bytesWritten; return {}; },
    // Everything is on the drive before this answers, so it is safe to eject afterwards.
    async end(id) { const j = jobs.get(id); await j.file.sync(); await j.file.close(); const f = await unused(j.dir, j.name); await fsp.rename(j.part, f); jobs.delete(id); made.add(f); return { file: f }; },
    async cancel(id) { await drop(id); return {}; },
    async show(f) { if (made.has(f)) shell.showItemInFolder(f); },
  };
  for (const k in api) ipcMain.handle('desk-' + k, async (e, ...a) => {
    if (!e.senderFrame || e.senderFrame.url !== home) return { error: 'EPERM' };
    try { return await api[k](...a); } catch (x) { console.error(k, x); if (k === 'write' || k === 'end') await drop(a[0]); return { error: x.code || 'EIO' }; }
  });
  app.on('will-quit', () => jobs.forEach(j => { try { fs.unlinkSync(j.part); } catch (e) { } }));
};
