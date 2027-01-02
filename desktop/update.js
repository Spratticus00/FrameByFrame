// Looks for a newer release on GitHub, downloads it, makes sure it is exactly the file that was published, installs it and starts the app again.
// This is the app's only use of the internet. It sends nothing about the person or their movies.
const path = require('path'), fs = require('fs'), os = require('os'), crypto = require('crypto'), { spawn, execFile } = require('child_process');
const REPO = 'Spratticus00/FrameByFrame', BIG = 1e9;
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
const run = (cmd, args) => new Promise((ok, no) => execFile(cmd, args, { timeout: 180000 }, (e, out) => e ? no(e) : ok(String(out))));
module.exports = ({ app, net, session, shell, ipcMain, home }) => {
  // The build's own test serves a pretend release from this same computer. No other address is ever accepted.
  const test = /^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.FBF_TEST_FEED || '') ? process.env.FBF_TEST_FEED : '';
  const feed = test ? test + '/latest' : `https://api.github.com/repos/${REPO}/releases/latest`, from = test ? test + '/' : `https://github.com/${REPO}/releases/download/`;
  let found = null, file = '', state = { phase: 'idle' };
  const fetch_ = (url, most, chunk) => new Promise((ok, no) => {
    const r = net.request({ url, session: session.fromPartition('updates'), useSessionCookies: false }); let size = 0, last = Date.now(); r.setHeader('User-Agent', 'FrameByFrame/' + app.getVersion()); r.setHeader('Accept', url === feed ? 'application/vnd.github+json' : 'application/octet-stream');
    const watch = setInterval(() => { if (Date.now() - last > 30000) { r.abort(); end(no, new Error('stalled')); } }, 2000), end = (f, v) => { clearInterval(watch); f(v); };
    r.on('response', s => { if (s.statusCode !== 200) { r.abort(); return end(no, new Error('answer ' + s.statusCode)); } s.on('data', b => { last = Date.now(); size += b.length; if (size > most) { r.abort(); return end(no, new Error('too big')); } try { chunk(b); } catch (e) { r.abort(); end(no, e); } }); s.on('end', () => end(ok, size)); s.on('error', e => end(no, e)); s.on('aborted', () => end(no, new Error('cut off'))); });
    r.on('error', e => end(no, e)); r.end();
  });
  // Which of the release's files belongs on this computer.
  const older = +process.versions.electron.split('.')[0] < 30, kind = process.platform === 'win32' ? /-win-x64\.exe$/ : process.platform === 'darwin' ? older ? /-older-Mac\.dmg$/ : process.arch === 'arm64' || app.runningUnderARM64Translation ? /-mac-arm64\.dmg$/ : /-mac-x64\.dmg$/ : process.env.APPIMAGE ? /\.AppImage$/ : /\.deb$/;
  const api = {
    async check() {
      const bits = []; await fetch_(feed, 3e6, b => bits.push(b)); const d = JSON.parse(Buffer.concat(bits).toString()), v = /^v?(\d+\.\d+\.\d+)$/.exec(d.tag_name || ''); found = null; if (!v || d.draft || d.prerelease || !newer(v[1], app.getVersion())) return { version: '' };
      const a = (d.assets || []).find(x => kind.test(x.name)), sum = a && /^sha256:([0-9a-f]{64})$/.exec(a.digest || ''); if (!a || !sum || a.state && a.state !== 'uploaded' || !a.browser_download_url.startsWith(from) || !(a.size > 0 && a.size < BIG)) return { version: '' }; // still being built
      found = { version: v[1], url: a.browser_download_url, name: path.basename(a.name), size: a.size, sum: sum[1] }; return { version: found.version, size: found.size };
    },
    // Starts the download and answers at once. state() tells how far it is.
    async get() {
      if (!found) return { error: 'NONE' }; if (state.phase === 'getting' || state.phase === 'ready') return {}; state = { phase: 'getting', part: 0 };
      (async () => {
        const dir = fs.mkdtempSync(path.join(app.getPath('temp'), 'FrameByFrame-')), to = path.join(dir, found.name), out = fs.openSync(to, 'wx'), hash = crypto.createHash('sha256'); let n = 0;
        try { await fetch_(found.url, found.size, b => { fs.writeSync(out, b); hash.update(b); n += b.length; state.part = n / found.size; }); } finally { fs.closeSync(out); }
        if (n !== found.size || hash.digest('hex') !== found.sum) { fs.unlinkSync(to); throw new Error('the download does not match'); } file = to; state = { phase: 'ready' };
      })().catch(e => { console.error('update', e); state = { phase: 'failed', error: e.code === 'ENOSPC' ? 'ENOSPC' : 'NET' }; }); return {};
    },
    async state() { return state; },
    async install() {
      if (state.phase !== 'ready') return { error: 'NONE' }; state = { phase: 'installing' };
      try { await (process.platform === 'darwin' ? onMac() : process.platform === 'win32' ? onWindows() : onLinux()); return {}; } catch (e) { console.error('install', e); state = { phase: 'ready' }; return { error: e.why || 'MANUAL' }; }
    },
    // If it can't be done automatically: opens the downloaded installer for a person to finish.
    async open() { if (file) { if (process.platform === 'win32' || process.platform === 'darwin') await shell.openPath(file); else shell.showItemInFolder(file); } return {}; },
  };
  async function onWindows() { await new Promise((ok, no) => { const c = spawn(file, ['--updated', '/S', '--force-run'], { detached: true, stdio: 'ignore' }); c.on('error', no); c.on('spawn', ok); c.unref(); }); app.quit(); }
  async function onMac() {
    const old = path.resolve(app.getPath('exe'), '../../..'), dir = path.dirname(old); if (!old.endsWith('.app') || old.startsWith('/Volumes/') || old.includes('/AppTranslocation/')) throw Object.assign(new Error('not installed'), { why: 'MOVE' });
    const at = fs.mkdtempSync(path.join(os.tmpdir(), 'fbf-')), next = path.join(dir, '.FrameByFrame-new.app'), past = path.join(dir, '.FrameByFrame-old.app'); await run('/usr/bin/hdiutil', ['attach', '-nobrowse', '-readonly', '-noautoopen', '-mountpoint', at, file]);
    try { await run('/bin/rm', ['-rf', next, past]); await run('/usr/bin/ditto', [path.join(at, 'FrameByFrame.app'), next]); await run('/usr/bin/codesign', ['--verify', '--deep', next]); } finally { await run('/usr/bin/hdiutil', ['detach', '-force', at]).catch(() => { }); }
    fs.renameSync(old, past); try { fs.renameSync(next, old); } catch (e) { fs.renameSync(past, old); throw e; }
    spawn('/bin/sh', ['-c', 'while kill -0 "$0" 2>/dev/null; do sleep 0.2; done; rm -rf "$2"; open "$1"', String(process.pid), old, past], { detached: true, stdio: 'ignore' }).unref(); app.quit();
  }
  async function onLinux() {
    const own = process.env.APPIMAGE; if (own) { const next = own + '.new'; fs.copyFileSync(file, next); fs.chmodSync(next, 0o755); fs.renameSync(next, own); app.relaunch({ execPath: own, args: process.argv.slice(1).filter(a => a.startsWith('--')) }); return app.quit(); }
    await run('pkexec', ['dpkg', '-i', file]); app.relaunch(); app.quit(); // asks for the computer's password
  }
  for (const k in api) ipcMain.handle('desk-update-' + k, async e => { if (!e.senderFrame || e.senderFrame.url !== home) return { error: 'EPERM' }; try { return await api[k](); } catch (x) { console.error('update', k, String(x)); return { error: 'NET' }; } });
};
