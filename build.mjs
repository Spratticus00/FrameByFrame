// Bundles everything into one HTML file that needs no internet.
import { build } from 'esbuild'; import fs from 'fs';
const preview = process.argv.includes('--preview'), out = preview ? 'preview' : 'app';
// The sound encoder's file mixes two module styles; this makes its export plain.
const aac = { name: 'aac', setup(b) { b.onLoad({ filter: /aac-encoder[\\/]dist[\\/]modules[\\/]build[\\/]aac\.js$/ }, a => ({ contents: fs.readFileSync(a.path, 'utf8').replace(/^Object\.defineProperty\(exports.*$/m, '').replace(/^exports\.default = Module;/m, 'export default Module;'), loader: 'js' })); } };
const r = await build({ plugins: [aac], entryPoints: ['src/main.js'], bundle: true, minify: true, write: false, format: 'iife', target: ['chrome94', 'firefox100', 'safari15'], loader: { '.wasm': 'binary', '.mp3': 'binary' }, legalComments: 'none', logLevel: 'error', external: ['module', 'fs', 'path', 'url', 'worker_threads'], define: { 'import.meta.url': '""', __PREVIEW__: String(preview), __VERSION__: JSON.stringify(JSON.parse(fs.readFileSync('desktop/package.json', 'utf8')).version) } });
const b64 = f => fs.readFileSync(f).toString('base64'), F = 'node_modules/@fontsource/';
const face = (n, w, f) => `@font-face{font-family:"${n}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64(F + f)}) format("woff2")}`;
const fonts = [face('Shantell Sans', 700, 'shantell-sans/files/shantell-sans-latin-700-normal.woff2'), face('Shantell Sans', 800, 'shantell-sans/files/shantell-sans-latin-800-normal.woff2'), face('Atkinson Hyperlegible', 400, 'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2'), face('Atkinson Hyperlegible', 700, 'atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2')].join('\n');
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + '/index.html', fs.readFileSync('src/index.html', 'utf8').replace('/*FONTS*/', () => fonts).replace('/*APP*/', () => js));
console.log(out, (fs.statSync(out + '/index.html').size / 1e6).toFixed(2), 'MB');
