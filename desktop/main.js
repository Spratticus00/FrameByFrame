// The desktop window around the app. The page loads only the bundled files and can't reach the internet. Only update.js goes online, to look for a new version.
const { app, BrowserWindow, Menu, dialog, ipcMain, net, protocol, session, shell, systemPreferences } = require('electron');
const path = require('path'), fs = require('fs');
const HOME = 'app://framebyframe/index.html', mac = process.platform === 'darwin';
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
let win, quitting = false;
app.on('before-quit', () => quitting = true);
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

function open() {
  win = new BrowserWindow({ width: 1320, height: 840, minWidth: 900, minHeight: 600, backgroundColor: '#000000', title: 'FrameByFrame', icon: path.join(__dirname, 'build', 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false } });
  const w = win.webContents;
  w.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.on('will-navigate', e => e.preventDefault());
  // Asked only when photos could not be saved, so closing never loses work silently.
  w.on('will-prevent-unload', e => { if (dialog.showMessageBoxSync(win, { type: 'warning', buttons: ['Stay', 'Close anyway'], defaultId: 0, cancelId: 0, message: 'This movie is not saved', detail: 'The computer may be out of space. If you close now, new photos will be lost.' }) === 1) e.preventDefault(); else quitting = false; });
  // Finish the last save before the window goes away.
  let saved = false;
  win.on('close', e => {
    if (saved) return; e.preventDefault();
    Promise.race([w.executeJavaScript('window.__fbf && window.__fbf.flush().then(() => 1)').catch(() => 0), new Promise(r => setTimeout(r, 3000))]).then(() => { saved = true; if (quitting) app.quit(); else if (win) win.close(); });
  });
  w.on('will-prevent-unload', () => { saved = false; });
  win.on('closed', () => win = null);
  win.loadURL(HOME);
}
app.whenReady().then(() => {
  require('./places.js')({ app, dialog, shell, ipcMain, home: HOME, win: () => win });
  require('./update.js')({ app, net, session, shell, ipcMain, home: HOME });
  const s = session.defaultSession, page = fs.readFileSync(path.join(__dirname, 'app', 'index.html'));
  s.protocol.registerBufferProtocol('app', (req, done) => done(req.url === HOME ? { data: page, mimeType: 'text/html', charset: 'utf-8' } : { error: -6 }));
  s.webRequest.onBeforeRequest((d, done) => done({ cancel: !/^(app|blob|data|devtools):/.test(d.url) }));
  s.setPermissionCheckHandler((w, kind, origin) => ['media', 'clipboard-sanitized-write', 'fullscreen'].includes(kind) && /^app:\/\/framebyframe/.test(origin));
  s.setPermissionRequestHandler(async (w, kind, done, d) => {
    if (kind === 'fullscreen') return done(true);
    if (kind !== 'media') return done(false);
    let ok = true; // the microphone is asked for only when a voice-over recording starts
    if (mac && systemPreferences.askForMediaAccess) ok = await systemPreferences.askForMediaAccess((d.mediaTypes || []).includes('audio') ? 'microphone' : 'camera');
    done(ok);
  });
  s.on('will-download', (e, item) => { const name = item.getFilename(); item.setSaveDialogOptions({ defaultPath: path.join(app.getPath(/\.mp4$/.test(name) ? 'videos' : 'documents'), name) }); });
  Menu.setApplicationMenu(Menu.buildFromTemplate([...(mac ? [{ role: 'appMenu' }] : []), { role: 'editMenu' }, { label: 'View', submenu: [{ role: 'zoomIn' }, { role: 'zoomOut' }, { role: 'resetZoom' }, { type: 'separator' }, { role: 'togglefullscreen' }] }, ...(mac ? [{ role: 'windowMenu' }] : [])]));
  open(); app.on('activate', () => { if (!win) open(); });
});
app.on('window-all-closed', () => app.quit());
