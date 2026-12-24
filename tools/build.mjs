// Bundles everything (three.js, fonts, code) into one dist/index.html that runs offline.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false, outdir: 'dist', loader: { '.woff2': 'dataurl' }, legalComments: 'none', logLevel: 'warning' });
const get = x => r.outputFiles.find(f => f.path.endsWith(x)).text;
const js = get('.js').replace(/<\/script/gi, '<\\/script'), css = get('.css');
const html = readFileSync('src/index.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
mkdirSync('dist', { recursive: true }); writeFileSync('dist/index.html', html); // private playtest page: the same build plus the search blurb that host asks for
writeFileSync('dist/preview.html', html.replace('</title>', () => '</title>\n<meta name="claude:search" content="Silent Night (Cancelled), a playable 3D Christmas comedy game in the browser. You sleepwalk around a doll\'s-house bedroom, closing the window on carolers and feeding the fire to keep Santas out, so the noise meter never wakes you before 6 AM. Cosy low-poly look, keyboard, mouse or touch.">'));
console.log('dist/index.html', (html.length / 1024).toFixed(0) + ' KB');
