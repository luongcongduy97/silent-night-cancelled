// Records the shots from the running game, one frame at a time, so the picture is smooth on any machine.
//   node capture.mjs --preview [--only C04,C05]   four small frames of every shot, tiled into preview.jpg
//   node capture.mjs [--only C04] [--jobs 4]      1920x1080, 60 fps, into clips/<id>.mp4
//   --split 4   cuts every shot into parts recorded side by side: quicker when only one or two shots are missing
import { createRequire } from 'node:module'; import { spawn, execFileSync } from 'node:child_process'; import { mkdirSync, writeFileSync, rmSync } from 'node:fs'; import { dirname, join, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
import { CLOCK } from './clock.mjs'; import { STAGE, ACT } from './acts.mjs'; import { SEGMENTS, W, H, FPS } from './shots.mjs';
const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../..'), { chromium } = createRequire(join(root, 'package.json'))('playwright');
const arg = k => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : process.argv[i + 1] ?? true; }, preview = process.argv.includes('--preview'), only = arg('only')?.split(','), jobs = +(arg('jobs') || 4), at = [0.06, 0.36, 0.66, 0.96];
const PW = 480, PH = 270, tmp = join(here, 'clips'); mkdirSync(tmp, { recursive: true });
let todo = SEGMENTS.filter(s => s.kind !== 'thumb').map(s => ({ id: s.id, dur: s.dur })); if (only) todo = [...todo, { id: 'TH', dur: 0.1, still: true }].filter(s => only.includes(s.id)); else todo.push({ id: 'TH', dur: 0.1, still: true });
const order = todo.map(s => s.id), tiles = {}, split = preview ? 1 : +(arg('split') || 1); if (split > 1) todo = todo.flatMap(s => s.still ? [s] : Array.from({ length: split }, (_, i) => ({ ...s, part: i }))); todo.sort((a, b) => b.dur - a.dur);
async function shoot(q) { let b; try { b = await chromium.launch(); await film(q, b); } finally { await b?.close(); } }
async function film(q, b) {
  const big = !preview, still = q.still && big, c = await b.newContext({ viewport: big ? { width: W, height: H } : { width: 1280, height: 720 }, deviceScaleFactor: big ? 1 : PW / 1280 }), p = await c.newPage(); p.setDefaultTimeout(180000);
  p.on('pageerror', e => console.log(q.id, 'ERROR', e.message)); await p.addInitScript(CLOCK); await p.goto('file://' + join(root, 'dist/index.html') + '?debug'); await p.waitForFunction(() => window.__sn);
  await p.evaluate(STAGE); const A = ACT[q.id]; await p.evaluate(`(()=>{ window.B=4/3; const A=window.__A={cues:[${(A.cues || []).map(([t, f]) => `[${t},${f}]`).join(',')}],each:${A.each || 'null'},noise:${A.noise || 'null'}}; __clock.seed(${[...q.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) | 0}); __clock.engage(); (${A.pre})(); A.cues.sort((a,b)=>a[0]-b[0]);
    const V=__sn.view, draw=V.render.bind(V); let i=0, t=-${A.settle || 1}; V.render=()=>{};
    window.__step=(show)=>{ const dt=1/${FPS}; while(i<A.cues.length&&A.cues[i][0]<=t+1e-6) A.cues[i++][1](); if(A.each) A.each(t, Math.max(0, t/${q.dur})); const s=__sn.sim; if(__S.keep) s.noise=A.noise?A.noise(t):Math.min(s.noise,40); V.render=show?draw:()=>{}; __clock.tick(1000/${FPS}); t+=dt; };
    for(let k=0;k<${Math.round((A.settle || 1) * FPS)};k++) __step(false); })()`);
  const cdp = await c.newCDPSession(p), shot = async (o = { format: 'jpeg', quality: 97 }) => Buffer.from((await cdp.send('Page.captureScreenshot', o)).data, 'base64'), n = Math.round(q.dur * FPS);
  if (still) { await p.evaluate(() => __step(true)); writeFileSync(join(tmp, q.id + '.png'), await shot({ format: 'png' })); console.log(q.id, 'still'); }
  else if (preview) { const T = at.map(k => Math.floor(k * (n - 1))), L = []; let i = 0; for (const k of T) { await p.evaluate(m => { while (m-- > 0) __step(false); __step(true); }, k - i); i = k + 1; L.push(await shot({ format: 'jpeg', quality: 88 })); } tiles[q.id] = L; }
  else {
    const f = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', '-colorspace', 'smpte170m', join(tmp, q.id + (q.part == null ? '' : '.part' + q.part) + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }), t0 = Date.now();
    const [i0, i1] = q.part == null ? [0, n] : [Math.round(n * q.part / split), Math.round(n * (q.part + 1) / split)]; await p.evaluate(k => { while (k-- > 0) __step(false); }, i0);
    for (let i = i0; i < i1; i++) { await p.evaluate(() => __step(true)); const d = await shot(); if (!f.stdin.write(d)) await new Promise(r => f.stdin.once('drain', r)); }
    f.stdin.end(); await new Promise(r => f.on('close', r)); console.log(q.id, i1 - i0, 'frames', Math.round((Date.now() - t0) / 1000) + ' s');
  }
}
await Promise.all(Array.from({ length: jobs }, async () => { for (let q; (q = todo.shift());) await shoot(q).catch(e => console.log(q.id, 'FAILED', e.message.split('\n')[0])); }));
if (split > 1) for (const id of order) if (id !== 'TH') { const L = Array.from({ length: split }, (_, i) => `${id}.part${i}.mp4`), l = join(tmp, id + '.txt'); writeFileSync(l, L.map(f => `file '${f}'`).join('\n')); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', l, '-c', 'copy', join(tmp, id + '.mp4')]); for (const f of [...L, id + '.txt']) rmSync(join(tmp, f)); }
if (preview) {
  const d = join(tmp, 'pv'); rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); let k = 0; const L = order.filter(i => tiles[i]); for (const id of L) tiles[id].forEach((b, i) => writeFileSync(join(d, `${String(k++).padStart(3, '0')}.jpg`), b));
  const cols = 8, rows = Math.ceil(k / cols), lab = L.flatMap(id => at.map((a, i) => `drawtext=text='${id}${i ? '' : ''}':x=${(L.indexOf(id) * 4 + i) % cols * PW + 8}:y=${Math.floor((L.indexOf(id) * 4 + i) / cols) * PH + 6}:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=4`));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '1', '-i', join(d, '%03d.jpg'), '-vf', `scale=${PW}:${PH},tile=${cols}x${rows},${lab.filter((_, i) => i % 4 === 0).join(',')},scale=1920:-2`, '-frames:v', '1', '-q:v', '4', join(here, 'preview.jpg')]); rmSync(d, { recursive: true }); console.log('preview.jpg:', L.join(' '));
}
