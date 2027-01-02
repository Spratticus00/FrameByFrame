// Used by the installer build: opens the finished app, then saves a file to a drive through it.
// node check.mjs <app> <drive folder> [extra arguments for the app]
import { spawn } from 'child_process'; import fs from 'fs'; import path from 'path'; import os from 'os';
const [, , exe, drive, ...extra] = process.argv, wait = t => new Promise(r => setTimeout(r, t)), data = fs.mkdtempSync(path.join(os.tmpdir(), 'fbf-'));
const app = spawn(exe, [...extra, '--remote-debugging-port=9345', '--user-data-dir=' + data], { stdio: 'inherit' }); let closed = false; app.on('exit', () => closed = true);
const fail = t => { console.log('FAILED: ' + t); app.kill(); process.exit(1); }; setTimeout(() => fail('took too long'), 90000);
let page; for (let i = 0; i < 120 && !page; i++) { if (closed) fail('the app closed by itself'); try { page = (await (await fetch('http://127.0.0.1:9345/json')).json()).find(x => x.type === 'page'); } catch (e) { } await wait(500); } if (!page) fail('no window');
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let n = 0; const jobs = {}; ws.onmessage = e => { const d = JSON.parse(e.data); jobs[d.id]?.(d.result); };
const ask = x => new Promise(r => { jobs[++n] = r; ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression: x, awaitPromise: true, returnByValue: true } })); }).then(r => r.exceptionDetails ? fail(JSON.stringify(r.exceptionDetails)) : r.result.value);
await wait(4000); if (!await ask('!!(window.__fbf && __fbf.p && document.getElementById("snap"))')) fail('the studio did not start'); console.log('The studio started');
const places = await ask('desk.places()'); console.log(JSON.stringify(places)); if (!places.list || !places.list.some(x => x.dir === drive)) fail('the drive is not in the list: ' + drive);
const done = await ask(`(async () => { const d = ${JSON.stringify(drive)}, j = await desk.begin(d, 'Test movie.mp4', 5); if (j.error) return j; const w = await desk.write(j.id, new Uint8Array([1, 2, 3, 4, 5]).buffer); return w.error ? w : desk.end(j.id); })()`); console.log(JSON.stringify(done));
if (!done.file || fs.readFileSync(path.join(drive, 'Test movie.mp4')).length !== 5) fail('the file was not saved'); fs.unlinkSync(path.join(drive, 'Test movie.mp4')); console.log('Saved a file to the drive'); await wait(3000); if (closed) fail('the app closed by itself'); app.kill(); await wait(1500); process.exit(0);
