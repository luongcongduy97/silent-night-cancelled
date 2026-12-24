import './style.css';
import { Sim, SPOTS } from './sim.js';
import { View } from './view.js';
import { UI } from './ui.js';
import { Audio } from './audio.js';
const audio = new Audio(), ui = new UI(document.getElementById('ui')), DBG = /[?&]debug\b/.test(location.search);
let sim = new Sim(), view, mode = 'menu', endT = 0, nights = 0, quick = false, acc = 0, last = 0; const keys = new Set(); let actQ = false;
try { await Promise.race([Promise.all([document.fonts.load('700 40px Quicksand'), document.fonts.load('700 40px Xmas')]), new Promise(r => setTimeout(r, 1500))]); } catch (e) { }
await Promise.race([new Promise(r => requestAnimationFrame(() => setTimeout(r))), new Promise(r => setTimeout(r, 250))]);   // let the loading line appear: sculpting everybody takes a moment
try { view = new View(document.getElementById('c')); }
catch (e) { console.error(e); document.getElementById('nogl').hidden = false; throw e; }

const at = id => { const v = view.anchor(id, sim); return view.project(v.x, v.y, v.z); };
let losses = 0;   // every lost night makes the next one a little gentler (up to three steps), a win resets it
function start(q = quick) { quick = q; sim = new Sim({ night: q ? 90 : undefined, mercy: losses }); view.reset(); ui.show(null); ui.lids(false); ui.clearMarks(); document.getElementById('hud').classList.remove('rush'); mode = 'play'; acc = 0; actQ = false; nights++; audio.unlock(); audio.suspend(false); ui.caption('All was calm...', '', 2.2); view.intro(); }
function go(a) {
  audio.unlock(); audio.play('click');
  if (a === 'play') start(false); else if (a === 'quick') start(true); else if (a === 'restart') start();
  else if (a === 'pause') { if (mode === 'play') { mode = 'pause'; ui.show('pause'); audio.suspend(true); } }
  else if (a === 'resume') { mode = 'play'; ui.show(null); audio.suspend(false); }
  else if (a === 'menu') { mode = 'menu'; audio.suspend(false); ui.lids(false); sim = new Sim(); view.reset(); ui.show('menu'); ui.hush(); }
  else if (a === 'ai' || a === 'credits') ui.show(a);
}
let wins = 0; try { wins = Math.max(0, parseInt(localStorage.getItem('snc_nights')) || 0); } catch (e) { }
const about = () => ['ai', 'credits'].some(i => !document.getElementById(i).hidden);
ui.onGo(go); ui.bindVolumes(audio); ui.record(wins); ui.show('menu');

const HEARD = { knock: -3.6, sing: -3.6, close: -3.6, chimney: 0.9, land: 0.9, bounce: 0.9, log: 0.9, fireOut: 0.9, door: 6.5, gift: 4.2, snip: 4.8, treeWakes: 4.8, creak: 4.8, throw: 6.5, feed: 6.5, carrot: 5.9, deerCome: 2, deerLand: 1, deerGone: 7 };
const SFX = { knock: 'knock', sing: 'burst', close: 'close', chimney: 'chimney', land: 'land', bounce: 'bounce', log: 'log', fireOut: 'fireOut', door: 'door', noop: 'noop', ho: 'ho', hot: 'hot', lost: 'lost', gift: 'gift', split: 'split', grab: 'grab', throw: 'throw', feed: 'feed', carrot: 'grab', snip: 'snip', treeWakes: 'creak', creak: 'creak', deerCome: 'bells', deerLand: 'deerLand', deerGone: 'bells' };
function onEvent(e) {
  view.onEvent(e, sim); if (SFX[e.type]) audio.play(SFX[e.type], { x: e.x ?? HEARD[e.type] ?? sim.player.x });
  if (e.type === 'sing' && sim.win.visits === 1) ui.caption('(cancelled.)', 'stamp', 1.7);
  if (e.type === 'close') ui.float(e.early ? 'NOPE.' : 'SLAM!', at('window'), 'hot');
  if (e.type === 'land') { ui.float(e.n > 1 ? `THUD ×${e.n}` : 'THUD!', view.project(0.9, 1.6, -2.2), 'ho'); if (sim.santasMet === 1) ui.caption('That was not the wind.', '', 2.4); }
  if (e.type === 'bounce') ui.float('HOT HOT HOT!', view.project(0.9, 1.5, -2.2), 'hot');
  if (e.type === 'split') ui.float('+1', view.project(e.x, 1.1, e.z), 'note');
  if (e.type === 'gift' && sim.seen.gift === 1 && sim.giftsIn <= 2) ui.caption('Did that present just... move?', '', 2.6);
  if (e.type === 'snip') ui.float('SNIP!', at('tree'), 'note');
  if (e.type === 'treeWakes') ui.caption('The tree is having a growth spurt.', '', 2.6);
  if (e.type === 'throw') ui.float(e.n > 1 ? `YEET ×${e.n}` : 'YEET!', at('door'), 'hot');
  if (e.type === 'feed') ui.float(e.n ? 'CARROT!' : '...okay?', at('door'), 'hot');
  if (e.type === 'deerLand') { ui.float('CLOMP CLOMP', at('roof'), 'ho'); if (sim.deer.visits === 1) ui.caption('Something is tap dancing on the roof.', '', 2.6); }
  if (e.type === 'rush') { ui.caption('5 AM. Everybody is here.', 'stamp', 2.4); document.getElementById('hud').classList.add('rush'); }
  if (e.type === 'hot') ui.float('Too warm!', view.project(e.x, 1.7, e.z), 'ho');
  if (e.type === 'ho') { ui.float('HO HO HO!', view.project(e.x, 1.8, e.z), 'ho'); const r = view.san.find(s => s.id === e.id); if (r) r.hoT = 0.75; }
  if (e.type === 'noop') ui.float('...mumble...', view.project(sim.player.x, 1.8, sim.player.z), 'z');
  if (e.type === 'lost') { mode = 'lost'; endT = 0; ui.clearMarks(); ui.hush(); const w = { window: 'The carolers did it. They are very proud.', fire: sim.santasIn > 1 ? `Santa did it. All ${sim.santasIn} of him.` : 'Santa did it. He is not even sorry.', gift: 'The presents did it. They started a family.', tree: 'The tree did it. It has outgrown the house.', roof: 'The reindeer did it. Eight hooves would have been plenty.' }; losses++; ui.text('#lost .when', `It is ${sim.clock()}. Morning is a long way off.`); ui.text('#lost .why', w[sim.culprit()]); setTimeout(() => { if (mode === 'lost') for (const s of sim.santas.slice(0, 4)) if (s.st === 'in') ui.float('...', view.project(s.x, 1.9, s.z), 'ho'); }, 900); }
  if (e.type === 'won') { ui.hush(); losses = 0; wins++; try { localStorage.setItem('snc_nights', wins); } catch (x) { } ui.record(wins); ui.text('#won .twist', wins === 1 ? 'It is still December 24.' : `It is still December 24. That makes ${wins} of them.`); mode = 'won'; endT = 0; ui.clearMarks(); audio.play('alarm', { x: -5.8 }); }
}
// ---- input ----
const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', e => {
  if (e.target.matches && e.target.matches('input') && MOVE[e.code]) return; if (MOVE[e.code] || e.code === 'Space') e.preventDefault(); if (e.repeat) return; keys.add(e.code);
  const act = ['Space', 'Enter', 'KeyE'].includes(e.code);
  if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') go('pause'); else if (mode === 'pause') go('resume'); else if (about()) go('menu'); return; }
  if (!act || (e.code === 'Enter' && document.activeElement instanceof HTMLButtonElement)) return;
  if (mode === 'play') actQ = true; else if (mode === 'pause') go('resume'); else if (mode === 'menu') { if (about()) go('menu'); else go('play'); } else if ((mode === 'lost' && endT > 0.7) || (mode === 'won' && !document.getElementById('won').hidden)) start();
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); if (mode === 'play' && !DBG) go('pause'); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') go('pause'); audio.suspend(true); } else if (mode !== 'pause') audio.suspend(false); });
view.el.addEventListener('pointerdown', e => { audio.unlock(); if (mode !== 'play') return; const p = view.pick(e.clientX, e.clientY); const g = sim.gifts.find(q => q.st === 'in' && Math.hypot(q.x - p.x, q.z - p.z) < 0.6); if (p.id) press(p.id); else if (g && sim.usable('gift')) sim.goTo(g.x, g.z, 'gift'); else sim.goTo(p.x, p.z); });
function press(id) { if (mode !== 'play') return; const q = sim.spotOf(id); if (!q) return; if (sim.usable(q.id)) sim.goSpot(id); else sim.goTo(q.x, q.z); }
addEventListener('contextmenu', e => e.preventDefault()); addEventListener('resize', () => view.resize());

// ---- loop ----
const STEP = 1 / 60;
function advance(dt) {
  if (mode !== 'play') return; acc = Math.min(acc + dt, 0.12);
  while (acc >= STEP && mode === 'play') {
    acc -= STEP; let mx = 0, mz = 0; for (const k of keys) if (MOVE[k]) { mx += MOVE[k][0]; mz += MOVE[k][1]; }
    sim.step(STEP, { mx: Math.sign(mx), mz: Math.sign(mz), act: actQ }); actQ = false; const E = sim.events; sim.events = []; for (const e of E) onEvent(e);
  }
}
function ending(dt) {
  const was = endT, pass = t => was < t && endT >= t; endT += dt;
  if (mode === 'lost') { if (pass(0.05)) view.lookAtMe(); if (pass(0.6)) ui.show('lost'); }
  if (mode === 'won') { if (pass(0.05)) { ui.show('none'); ui.caption('6:00 AM', '', 1.8); } if (pass(1.6)) ui.lids(true); if (pass(2.4)) { view.lookAtCalendar(true); audio.play('win'); } if (pass(2.9)) { ui.lids(false); ui.caption('Finally. Christmas Day!', '', 1.5); } if (pass(4.3)) { view.tear(); audio.play('rip'); } if (pass(5.3)) audio.play('womp'); if (pass(5.5)) ui.show('won'); }
}
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, 0.1); view.ad.tick(raw * 1000);
  if (mode === 'pause') { view.render(); return; }
  if (mode === 'play' && view.focus && (sim.t > 0.9 || !sim.player.inBed)) view.focus = null;
  advance(dt); if (mode === 'lost' || mode === 'won') ending(dt);
  audio.update(sim, mode === 'play'); view.update(sim, dt, mode === 'play', audio); ui.tick(dt);
  if (mode === 'play') { ui.hud(sim); ui.markers(sim.alerts(), sim.context(), at, press); if (view.note) { ui.float(Math.random() < 0.5 ? '♪' : '♫', view.project(view.note.x, view.note.y, view.note.z), 'note'); view.note = null; } if (view.zzz) { view.zzz = false; if (sim.noise < 70) ui.float('z', view.project(view.me.pos.x + 0.3, view.me.pos.y + 1.7, view.me.pos.z), 'z'); } }
  view.render();
}
requestAnimationFrame(t => { last = t; document.getElementById('load').remove(); frame(t); });
if (DBG) window.__sn = { get sim() { return sim; }, get mode() { return mode; }, view, audio, ui, go, start, warp(sec) { for (let i = 0; i < sec * 60 && mode === 'play'; i++) { sim.step(STEP, {}); const E = sim.events; sim.events = []; for (const e of E) if (e.type === 'lost' || e.type === 'won') onEvent(e); } } };
