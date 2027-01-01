// Finds, opens and locks the camera.
import { canvas } from './paint.js';
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('nudge.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('nudge.' + k, JSON.stringify(v)); } catch (e) { } } };
export { LS };
// Plugged-in cameras first, then the computer's own, then made-up ones such as the OBS Virtual Camera. Whole words only: OBSBOT is a real camera.
const rank = n => /\bvirtual\b|\bvcam\b|obs-?camera|snap camera|manycam|droidcam source/i.test(n) ? 2 : /face ?time|\bbuilt-?in\b|\bintegrated\b|\binternal\b|\biphone\b|\bipad\b|desk view|continuity/i.test(n) ? 1 : 0;
export const cam = {
  state: 'off', why: '', detail: '', note: '', log: [], id: '', label: '', list: [], video: Object.assign(document.createElement('video'), { muted: true, playsInline: true }), stream: null, practice: false, look: { rot: 0, mirror: false }, locked: false, lockInfo: [], onchange() { },
  get track() { return this.stream && this.stream.getVideoTracks()[0]; },
  get source() { return this.state !== 'on' ? null : this.practice ? toy.paint() : this.video.readyState >= 2 && this.video.videoWidth ? this.video : null; },
  size() { const s = this.source; if (!s) return null; const w = s.videoWidth || s.width, h = s.videoHeight || s.height; return this.look.rot % 180 ? [h, w] : [w, h]; },
  // Draws the live picture, turned and flipped as chosen, filling W x H without cropping.
  draw(g, W, H) {
    const s = this.source; if (!s) return false;
    const w = s.videoWidth || s.width, h = s.videoHeight || s.height, side = this.look.rot % 180, k = Math.min(W / (side ? h : w), H / (side ? w : h));
    g.save(); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.translate(W / 2, H / 2); if (this.look.mirror) g.scale(-1, 1); g.rotate(this.look.rot * Math.PI / 180); g.drawImage(s, -w * k / 2, -h * k / 2, w * k, h * k); g.restore(); return true;
  },
  setLook(o) { Object.assign(this.look, o); LS.set('look.' + this.label, this.look); this.onchange(); },
  stop() { if (this.stream) this.stream.getTracks().forEach(t => { t.onended = null; t.stop(); }); this.stream = null; },
  async refresh() { try { this.list = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); } catch (e) { this.list = []; } },
  off() { this.turn = (this.turn || 0) + 1; this.stop(); this.state = 'off'; this.practice = false; },
  usePractice() { this.turn = (this.turn || 0) + 1; this.stop(); Object.assign(this, { state: 'on', practice: true, id: 'practice', label: 'Practice camera', locked: false, lockInfo: [], look: { rot: 0, mirror: false } }); this.onchange(); },
  // Only one start runs at a time. A newer one waits for the older one to let go of the camera first, so the app never competes with itself.
  start(id, auto) {
    if (id === 'practice') return this.usePractice();
    const turn = this.turn = (this.turn || 0) + 1, before = this.job; this.practice = false; this.detail = ''; this.log = [];
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { this.state = 'error'; this.why = 'blocked'; return this.onchange(); }
    this.stop(); this.state = 'wait'; this.onchange();
    return this.job = (async () => {
      try { await before; } catch (e) { }
      if (turn !== this.turn) return;
      try { await this.open(id, auto, turn); }
      catch (e) { if (turn !== this.turn) return; console.warn('camera', e.name, e.message); this.stop(); this.state = 'error'; this.why = /NotAllowed|Security/.test(e.name) ? 'blocked' : /NotFound/.test(e.name) ? 'none' : 'failed'; this.detail = `${e.name}: ${e.message || 'no more information'}`; }
      if (turn === this.turn) this.onchange();
    })();
  },
  async open(id, auto, turn) {
    const same = () => { if (turn !== this.turn) throw Object.assign(new Error('replaced'), { name: 'Replaced' }); }, rest = ms => new Promise(r => setTimeout(r, ms));
    const best = () => this.list.find(d => d.label && d.label === LS.get('camera')) || this.list.filter(d => d.label).sort((a, b) => rank(a.label) - rank(b.label))[0], nameOf = d => (this.list.find(x => x.deviceId === d) || {}).label || 'default camera';
    const free = s => { if (s) s.getTracks().forEach(t => t.stop()); };
    // Opens one camera. Drivers can need a moment after the last use, and some USB cameras can't start at full size, so it waits, tries again, then asks for less.
    const attempt = async d => {
      const want = LS.get('res', [1920, 1080]), sizes = [want, want, want, [1280, 720], [640, 480], null].filter((z, i, a) => !z || i < 3 || z[0] < want[0]); let last;
      for (let i = 0; i < sizes.length; i++) {
        const z = sizes[i], note = e => this.log.push(`${nameOf(d)} at ${z ? z.join('x') : 'any size'}: ${e}`), v = { ...(d ? { deviceId: { exact: d } } : {}), ...(z ? { width: { ideal: z[0] }, height: { ideal: z[1] }, frameRate: { ideal: 30 } } : {}) }; let s;
        try { same(); s = await navigator.mediaDevices.getUserMedia({ audio: false, video: Object.keys(v).length ? v : true }); same(); if (await this.shows(s)) { note('worked'); return s; } note('started but sent no picture'); free(s); s = null; last = Object.assign(new Error('The camera started but sent no picture'), { name: 'NoPicture' }); if (i < 2) i = 2; } // waiting won't help here: go straight to a smaller size
        catch (e) { free(s); if (e.name !== 'Replaced') note(`${e.name} (${e.message})`); if (/Replaced|NotAllowed|Security/.test(e.name) || e.name === 'NotFoundError' && (d || i > 1)) throw e; last = e; // the camera list can take a moment to fill, so "not found" gets two more tries
          if (e.name === 'OverconstrainedError' && i < 2) i = 2; }
        await rest([350, 900, 400, 400, 400, 0][i]);
      }
      throw last;
    };
    const idOf = s => { try { return s.getVideoTracks()[0].getSettings().deviceId; } catch (e) { return ''; } };
    await this.refresh(); same();
    // When the names are already known, go straight to the right camera instead of opening another one first.
    let first = id || (best() || {}).deviceId || '', s, trouble;
    try { s = await attempt(first); } catch (e) { if (/Replaced|NotAllowed|Security/.test(e.name) || !this.list.length) throw e; trouble = e; }
    await this.refresh(); same();
    if (s && !id && !first) { // names appear only after the first Allow, so the better camera may be a different one
      const usb = best(); if (usb && usb.deviceId && usb.deviceId !== idOf(s)) { const old = idOf(s); free(s); await rest(300); try { s = await attempt(usb.deviceId); } catch (e) { if (e.name === 'Replaced') throw e; this.note = usb.label; await rest(300); s = await attempt(old); } }
    }
    if (!s) { // the wanted camera won't start: any working camera is better than an error
      if (!id || trouble.name === 'NotFoundError') for (const d of this.list) if (d.deviceId !== first && !s) try { s = await attempt(d.deviceId); this.note = (this.list.find(x => x.deviceId === first) || {}).label || ''; } catch (e) { if (e.name === 'Replaced') throw e; }
      if (!s) throw trouble;
    }
    same(); const t = s.getVideoTracks()[0];
    Object.assign(this, { stream: s, id: idOf(s), label: t.label || 'Camera', state: 'on', locked: false }); this.look = LS.get('look.' + this.label, { rot: 0, mirror: false });
    t.onended = () => { this.state = 'error'; this.why = 'gone'; this.stop(); this.onchange(); };
    if (id || !auto && !this.note) LS.set('camera', this.label); LS.set('camOn', true);
    try { this.readLocks(); } catch (e) { this.caps = {}; this.lockInfo = []; } // some cameras can't describe themselves; the picture still works
    const saved = LS.get('lock.' + this.label); if (saved) setTimeout(() => turn === this.turn && this.lock(true, saved), 900);
  },
  // Plain facts about what this window can see, to show and to copy.
  async report() {
    await this.refresh(); const pol = document.permissionsPolicy || document.featurePolicy, ua = navigator.userAgent; let ask = 'unknown'; try { ask = (await navigator.permissions.query({ name: 'camera' })).state; } catch (e) { }
    const app = (ua.match(/(Claude|Electron|Edg|OPR|Firefox|Chrome|Version)\/[\d.]+/g) || []).slice(0, 4).join(' '), os = /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : 'other';
    return ['FrameByFrame camera details', `Running in: ${app} on ${os}`, `Page may use cameras: ${pol && pol.allowsFeature ? pol.allowsFeature('camera') ? 'yes' : 'no' : 'unknown'}`, `Permission: ${ask}`, `Cameras seen: ${this.list.length ? this.list.map(d => d.label || '(name hidden)').join('; ') : 'none'}`, `Now: ${this.state === 'on' ? 'using ' + this.label : this.state === 'error' ? this.why : this.state}`, ...(this.log.length ? ['Tries:', ...this.log.map(l => '  ' + l)] : [])].join('\n');
  },
  // True once a real picture arrives.
  async shows(s) {
    const v = this.video, t = s.getVideoTracks()[0]; v.srcObject = s; v.play().catch(() => { });
    for (let i = 0; i < 100; i++) { if (t.readyState === 'ended') return false; if (v.readyState >= 2 && v.videoWidth) return true; await new Promise(r => setTimeout(r, 50)); } return false;
  },
  // What this camera lets us hold still. Many simple webcams offer only some of these.
  readLocks() {
    const t = this.track, c = t && t.getCapabilities ? t.getCapabilities() : {}, s = t ? t.getSettings() : {};
    this.caps = c; this.lockInfo = [['Focus', 'focusMode', 'focusDistance'], ['Brightness', 'exposureMode', 'exposureTime'], ['Color', 'whiteBalanceMode', 'colorTemperature']].map(([name, mode, val]) => ({ name, mode, val, can: !!(c[mode] && c[mode].includes('manual')), on: s[mode] === 'manual', range: c[val], value: s[val] }));
  },
  async lock(on, values) {
    const t = this.track; if (!t) { this.locked = on; return this.onchange(); }
    this.readLocks(); const keep = {};
    for (const l of this.lockInfo) if (l.can) {
      const v = values && values[l.val] != null ? values[l.val] : l.value, a = on ? { [l.mode]: 'manual' } : { [l.mode]: this.caps[l.mode].includes('continuous') ? 'continuous' : this.caps[l.mode][0] };
      try { await t.applyConstraints({ advanced: [a] }); if (on && v != null && l.range) { await t.applyConstraints({ advanced: [{ ...a, [l.val]: v }] }); keep[l.val] = v; } } catch (e) { }
    }
    this.readLocks(); this.locked = on; LS.set('lock.' + this.label, on ? keep : null); this.onchange();
  },
  async setLockValue(l, v) { try { await this.track.applyConstraints({ advanced: [{ [l.mode]: 'manual', [l.val]: v }] }); const k = LS.get('lock.' + this.label) || {}; k[l.val] = v; LS.set('lock.' + this.label, k); } catch (e) { } },
};
// Let go of the camera when the page closes or reloads, so the next one can have it straight away.
addEventListener('pagehide', () => cam.stop());
addEventListener('pageshow', e => { if (e.persisted && cam.state === 'on' && !cam.practice) cam.start(cam.id, true); });
if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener('devicechange', async () => {
  if (cam.state === 'off' || cam.practice) return; await cam.refresh();
  const want = cam.list.find(d => d.label && d.label === LS.get('camera'));
  if (cam.state === 'error' && cam.why !== 'blocked' && cam.list.length) cam.start(want && want.deviceId, true); else cam.onchange();
});

// Practice camera: a clay figure on a table, for trying the app with no camera.
export const toy = {
  x: .22, y: .72, c: canvas(1280, 720),
  paint() {
    const g = this.c.getContext('2d'), W = 1280, H = 720, x = this.x * W, y = this.y * H, TAU = Math.PI * 2;
    g.fillStyle = this.green ? '#35b24a' : '#8d8d8d'; g.fillRect(0, 0, W, H); g.fillStyle = '#c4c4c4'; g.fillRect(0, H * .66, W, H); g.strokeStyle = '#b0b0b0'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, H * (.73 + i * .075)); g.lineTo(W, H * (.73 + i * .075)); g.stroke(); }
    if (this.hide) return this.c;
    const lift = Math.max(0, H * .8 - y), foot = Math.max(y + 92, H * .8 + 70);
    if (lift > 30) { g.fillStyle = '#4a4a4a'; g.fillRect(x - 7, y + 80, 14, foot - y - 84); g.beginPath(); g.ellipse(x, foot - 2, 58, 12, 0, 0, TAU); g.fill(); } // the stand that holds the figure up g.fillStyle = `rgba(0,0,0,${.4 - Math.min(.28, lift / 1100)})`; g.beginPath(); g.ellipse(x, Math.max(y + 92, H * .8 + 70), 95, 17, 0, 0, TAU); g.fill();
    g.fillStyle = '#efece6'; g.beginPath(); g.moveTo(x - 90, y + 92); g.bezierCurveTo(x - 110, y - 40, x - 70, y - 115, x, y - 115); g.bezierCurveTo(x + 70, y - 115, x + 110, y - 40, x + 90, y + 92); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - 38, y - 62, 17, 28, .5, 0, TAU); g.fill();
    for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 30, y - 34, 23, 0, TAU); g.fill(); g.fillStyle = '#201510'; g.beginPath(); g.arc(x + s * 30 + 6, y - 31, 11, 0, TAU); g.fill(); }
    g.strokeStyle = '#3a3a3a'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(x, y + 6, 26, .25, Math.PI - .25); g.stroke();
    return this.c;
  },
};
