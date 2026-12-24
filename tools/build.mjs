// Bundles everything (three.js, fonts, code) into one dist/index.html that runs offline, writes the itch page and credits from src/about.js, and zips the upload.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { AI_DISCLOSURE, CREDITS } from '../src/about.js';
const read = f => readFileSync(f, 'utf8');
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false, outdir: 'dist', loader: { '.woff2': 'dataurl' }, legalComments: 'none', logLevel: 'warning' });
const get = x => r.outputFiles.find(f => f.path.endsWith(x)).text;
const js = get('.js').replace(/<\/script/gi, '<\\/script'), css = get('.css');
const html = read('src/index.html').replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
mkdirSync('dist', { recursive: true }); writeFileSync('dist/index.html', html);
// private playtest page: the same build plus the search blurb that host asks for
writeFileSync('dist/preview.html', html.replace('</title>', () => '</title>\n<meta name="claude:search" content="Silent Night (Cancelled), a playable 3D Christmas comedy game in the browser. You sleepwalk around a doll\'s-house bedroom, keeping carolers, Santas, multiplying presents, a growing tree and reindeer quiet so the noise meter never wakes you before 6 AM. Cosy low-poly look, keyboard, mouse or touch.">'));
const lic = [['three.js', 'three'], ['Quicksand', '@fontsource-variable/quicksand'], ['Mountains of Christmas', '@fontsource/mountains-of-christmas']];
writeFileSync('dist/LICENSES.txt', lic.map(([n, p]) => `${'='.repeat(78)}\n${n}\n${'='.repeat(78)}\n\n${read(`node_modules/${p}/LICENSE`).trim()}\n`).join('\n\n'));
const list = rows => rows.map(([h, t]) => `- **${h}:** ${t}`).join('\n'), ver = p => JSON.parse(read(`node_modules/${p}/package.json`)).version;
for (const f of ['ITCH_PAGE.md', 'CREDITS.md']) writeFileSync(f, read(`tools/templates/${f}`).replace('{{AI}}', () => list(AI_DISCLOSURE)).replace('{{CREDITS}}', () => list(CREDITS)).replace(/\{\{V:(.+?)\}\}/g, (_, p) => ver(p)));
const zip = 'dist/silent-night-cancelled-web.zip'; if (existsSync(zip)) unlinkSync(zip); execFileSync('zip', ['-q', '-j', '-X', '-9', zip, 'dist/index.html', 'dist/LICENSES.txt']);
console.log('dist/index.html', (html.length / 1024).toFixed(0) + ' KB,', 'zip', (readFileSync(zip).length / 1024).toFixed(0) + ' KB');
