// Turns frames and sound into an MP4 file, entirely on this computer.
import { createH264MP4WorkerEncoder, createH264MP4Encoder } from 'h264-mp4-encoder';
import AAC from '../node_modules/@mediabunny/aac-encoder/dist/modules/build/aac.js';
import { SR } from './sound.js';
import scalar from '../node_modules/h264-mp4-encoder/dist/scalar.wasm';

const SIMD = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]);
async function videoEncoder(o) {
  const mod = WebAssembly.validate(SIMD) ? {} : { wasm: scalar };
  try { return await createH264MP4WorkerEncoder({ ...o, ...mod, gpu: false, workers: Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 1)) }); }
  catch (err) {
    const e = Object.assign(await createH264MP4Encoder(mod), o); e.initialize();
    return { addFrame: async (c, o) => { e.addFrameCanvas(c, o); await new Promise(r => setTimeout(r)); }, addAudioTrack: t => e.addAudioTrack(t), addAudioChunk: c => e.addAudioChunk(c), finalize: async () => e.finalize(), delete: () => e.delete() };
  }
}
// Adds a stereo sound track.
async function addSound(enc, buf, stopped) {
  const m = await AAC(), w = (n, r, a) => m.cwrap(n, r, a), N = 'number';
  const ctx = w('init_encoder', N, [N, N, N])(2, SR, 160000);
  if (!ctx) throw new Error('sound encoder');
  const size = w('get_encoder_frame_size', N, [N])(ctx), xp = w('get_encoder_extradata', N, [N])(ctx), xn = w('get_encoder_extradata_size', N, [N])(ctx);
  const inp = w('get_encode_input_ptr', N, [N, N]), send = w('send_frame', N, [N, N]), recv = w('receive_packet', N, [N]), flush = w('flush_encoder_start', null, [N]), data = w('get_encoded_data', N, [N]);
  enc.addAudioTrack({ codec: 'aac', sampleRate: SR, numberOfChannels: 2, description: m.HEAPU8.slice(xp, xp + xn) });
  // The encoder starts with one block of lead-in silence; dropping it keeps sound in step with the picture.
  let first = true;
  const drain = () => { let n; while ((n = recv(ctx)) > 0) { const p = data(ctx); if (!first) enc.addAudioChunk(m.HEAPU8.slice(p, p + n)); first = false; } };
  const L = buf.getChannelData(0), R = buf.getChannelData(1);
  for (let i = 0, k = 0; i < L.length; i += size, k++) {
    const f = new Float32Array(size * 2);
    for (let j = 0; j < size && i + j < L.length; j++) { f[2 * j] = L[i + j]; f[2 * j + 1] = R[i + j]; }
    const p = inp(ctx, f.byteLength); m.HEAPU8.set(new Uint8Array(f.buffer), p);
    if (send(ctx, BigInt(i)) < 0) throw new Error('sound encoder'); drain();
    if (k % 200 === 199) { await new Promise(r => setTimeout(r)); if (stopped()) return; }
  }
  flush(ctx); drain();
}
// draw(i, canvas) paints movie frame i, which stays up for times[i] seconds.
export async function makeMovie({ width, height, fps, times, draw, audio, progress, stopped }) {
  const enc = await videoEncoder({ width, height, frameRate: fps, quantizationParameter: 21, speed: 3 });
  const c = document.createElement('canvas'); c.width = width; c.height = height;
  c.getContext('2d', { alpha: false, willReadFrequently: true });
  try {
    for (let i = 0; i < times.length; i++) { if (stopped()) return null; await draw(i, c); await enc.addFrame(c, { duration: times[i] }); progress((i + 1) / times.length * .97); }
    if (audio) await addSound(enc, audio, stopped); if (stopped()) return null;
    const bytes = await enc.finalize(); progress(1);
    return new Blob([bytes], { type: 'video/mp4' });
  } finally { enc.delete(); }
}
