// Used by the build on GitHub. Picks the next version number, or writes the notes for a release.
// node release.mjs version   -> prints the version to build
// node release.mjs notes 0.5.0 -> prints the notes
import fs from 'fs'; import { execFileSync } from 'child_process';
const [, , job, arg] = process.argv, parts = v => v.split('.').map(Number), later = (a, b) => { const x = parts(a), y = parts(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
if (job === 'version') {
  const ref = process.env.GITHUB_REF || '', tag = /^refs\/tags\/v(\d+\.\d+\.\d+)$/.exec(ref); if (tag) { console.log(tag[1]); process.exit(); }
  // The number in desktop/package.json is used if it is new. Otherwise the last number goes up by one: 0.5.0, 0.5.1, 0.5.2.
  const mine = JSON.parse(fs.readFileSync('desktop/package.json', 'utf8')).version, names = execFileSync('git', ['ls-remote', '--tags', 'origin'], { encoding: 'utf8' }), had = [...names.matchAll(/refs\/tags\/v(\d+\.\d+\.\d+)$/gm)].map(m => m[1]), top = had.reduce((a, b) => later(b, a) ? b : a, '0.0.0');
  const [a, b, c] = parts(top); console.log(later(mine, top) ? mine : `${a}.${b}.${c + 1}`);
} else {
  const { NEWS } = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync('src/news.js', 'utf8'))), mine = NEWS.find(n => n[0] === arg);
  console.log(`${mine ? '## What’s new\n\n' + mine[1].map(([, n, t]) => `- **${n}:** ${t}`).join('\n') : 'Small fixes and improvements.'}

## Which file do I need?

| Your computer | File |
|---|---|
| Older Mac (macOS 10.13 to 12) | \`FrameByFrame-${arg}-older-Mac.dmg\` |
| Intel Mac (macOS 13 or newer) | \`FrameByFrame-${arg}-mac-x64.dmg\` |
| Apple silicon Mac | \`FrameByFrame-${arg}-mac-arm64.dmg\` |
| Windows 10 or 11 | \`FrameByFrame-${arg}-win-x64.exe\` |
| Linux | the \`.AppImage\`, or the \`.deb\` for Ubuntu, Debian and Mint |

Already have version 0.5.0 or newer? Press **Update** in the app instead.`);
}
