import './style.css';
import { Sim, SPOTS } from './sim.js';
import { View } from './view.js';
import { UI } from './ui.js';
import { Audio } from './audio.js';
import { NIGHTS, TAGS, load, save } from './story.js';
import { scenes } from './scenes.js';
const audio = new Audio(), ui = new UI(document.getElementById('ui')), DBG = /[?&]debug\b/.test(location.search);
let sim = new Sim(), view, mode = 'menu', endT = 0, nights = 0, quick = false, acc = 0, last = 0; const keys = new Set(); let actQ = false;
try { await Promise.race([Promise.all([document.fonts.load('700 40px Quicksand'), document.fonts.load('700 40px Xmas')]), new Promise(r => setTimeout(r, 1500))]); } catch (e) { }
await Promise.race([new Promise(r => requestAnimationFrame(() => setTimeout(r))), new Promise(r => setTimeout(r, 250))]);   // let the loading line appear: sculpting everybody takes a moment
try { view = new View(document.getElementById('c')); }
catch (e) { console.error(e); document.getElementById('nogl').hidden = false; throw e; }

const at = id => { const v = view.anchor(id, sim); return view.project(v.x, v.y, v.z); };
// ---- how far the story has come ----
let wins = 0; try { wins = Math.max(0, parseInt(localStorage.getItem('snc_nights')) || 0); } catch (e) { }
const box = { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) }, story = load(box); let chapter = story.night, told = new Set(), year = 1999;
const remember = () => { save(box, story); ui.record(wins, story); }, act = scenes({ view, ui, audio, at });
// ---- a scene: beats of [second, what happens]. The rules stand still until it is over; live: the house may still be heard ----
let cut = null, live = false;
function play(beats, end, o = {}) { cut = { B: beats.slice().sort((a, b) => a[0] - b[0]), i: 0, t: 0, since: 0, end, hold: o.hold || 0.45 }; live = !!o.live; ui.scene(true); document.getElementById('ui').classList.toggle('over', !!o.over); }
function drop() { cut = null; live = false; ui.scene(false); }
function direct(dt) { const c = cut; c.t += dt; c.since += dt; while (c === cut && c.i < c.B.length && c.B[c.i][0] <= c.t) { c.since = 0; c.B[c.i++][1](); } if (c === cut && c.i >= c.B.length) { drop(); c.end && c.end(); } }
function hurry() { if (cut && cut.since > cut.hold && cut.i < cut.B.length) cut.t = Math.max(cut.t, cut.B[cut.i][0]); }        // on to the next moment, but never two at once
const tell = (k, L = NIGHTS[chapter - 1][k], again) => { if (!L || (told.has(k) && !again)) return false; told.add(k); ui.say(L); return true; };
let call = 0, next = 0, losses = 0;   // next: the night after this one. Every lost night makes the next one a little gentler (up to three steps), a night slept through takes one step back
function start(q = quick, n = chapter, fresh = n !== chapter) {
  quick = q; chapter = n; told = new Set(); year = 1999; sim = new Sim({ night: q ? 90 : undefined, mercy: losses, chapter, cot: chapter === 3 && story.loop }); drop(); audio.still = audio.hymn = false; view.reset({ chapter, cot: chapter === 3 && story.loop }); ui.hush(); ui.rousing(false); ui.show(null); ui.blink(); ui.clearMarks(); document.getElementById('hud').classList.remove('rush'); mode = 'play'; acc = 0; actQ = false; nights++; audio.unlock(); audio.suspend(false);
  if (fresh && !q) play(act.prologue(chapter, sim), null); else { view.intro(); tell('start'); }
}
function title() { mode = 'menu'; drop(); audio.still = audio.hymn = false; audio.suspend(false); ui.lids(false); ui.rousing(false); sim = new Sim(); chapter = story.night; view.reset({ cot: story.loop, morning: story.mornings > 0 && !story.loop && story.night === 1 }); sim.player.inBed = !view.risen; ui.record(wins, story); ui.show('menu'); ui.hush(); }
function go(a) {
  audio.unlock(); audio.play('click');
  if (a === 'play') start(false, story.night, true); else if (a === 'quick') start(true); else if (a === 'restart') { if (mode === 'won') start(quick, next, true); else start(quick, chapter, false); } else if (/^night[123]$/.test(a)) start(false, +a[5], true);
  else if (a === 'pause') { if (mode === 'play') { mode = 'pause'; ui.show('pause'); audio.suspend(true); } }
  else if (a === 'resume') { mode = 'play'; ui.show(null); audio.suspend(false); }
  else if (a === 'rise') { if (mode === 'awake') { mode = 'morning'; endT = 0; play(act.morning(sim), null, { over: false }); } }
  else if (a === 'menu') title();
  else if (a === 'ai' || a === 'credits') ui.show(a);
}
const about = () => ['ai', 'credits'].some(i => !document.getElementById(i).hidden);
ui.onGo(go); ui.bindVolumes(audio); title();

const HEARD = { knock: -3.6, sing: -3.6, close: -3.6, chimney: 0.9, land: 0.9, bounce: 0.9, log: 0.9, fireOut: 0.9, door: 6.5, gift: 4.2, snip: 4.8, treeWakes: 4.8, creak: 4.8, throw: 6.5, feed: 6.5, carrot: 5.9, deerCome: 2, deerLand: 1, deerGone: 7 };
const SFX = { knock: 'knock', sing: 'burst', close: 'close', chimney: 'chimney', land: 'land', bounce: 'bounce', log: 'log', fireOut: 'fireOut', door: 'door', noop: 'noop', ho: 'ho', hot: 'hot', lost: 'lost', gift: 'gift', split: 'split', grab: 'grab', throw: 'throw', feed: 'feed', carrot: 'grab', snip: 'snip', treeWakes: 'creak', creak: 'creak', deerCome: 'bells', deerLand: 'deerLand', deerGone: 'bells' };
function onEvent(e) {
  view.onEvent(e, sim); if (SFX[e.type]) audio.play(SFX[e.type], { x: e.x ?? HEARD[e.type] ?? sim.player.x });
  if (e.type === 'sing') { tell('sing'); if (chapter === 3 && sim.win.visits === 1) audio.play('phone', { x: -3.6 }); }
  if (e.type === 'close') ui.float(e.early ? 'NOPE.' : 'SLAM!', at('window'), 'hot');
  if (e.type === 'land') { ui.float(e.n > 1 ? `THUD ×${e.n}` : 'THUD!', view.project(0.9, 1.6, -2.2), 'ho'); if (chapter === 2 && e.n > 3) tell('ten'); }
  if (e.type === 'land' || e.type === 'bounce') tell('santa');
  if (e.type === 'bounce') ui.float('HOT HOT HOT!', view.project(0.9, 1.5, -2.2), 'hot');
  if (e.type === 'split') ui.float(chapter === 2 && year < 2025 ? `${++year}` : '+1', view.project(e.x, 1.1, e.z), 'note');          // on the second night they count the years
  if (e.type === 'gift' && !told.has('gift')) { const L = NIGHTS[chapter - 1].gift, g = sim.gifts[sim.gifts.length - 1]; if (chapter === 2) { ui.label(TAGS.pip, 5, () => view.project(g.x, 2.0, g.z)); tell('gift', [['', '', 2.6], ...L]); } else tell('gift'); }
  if (e.type === 'green') { ui.label(TAGS.green, 5.5, act.green); audio.play('gift', { x: 2.9 }); }
  if (e.type === 'notYet') tell('notYet', undefined, true);
  if (e.type === 'snip') ui.float('SNIP!', at('tree'), 'note');
  if (e.type === 'treeWakes') tell('tree');
  if (e.type === 'throw') ui.float(e.n > 1 ? `YEET ×${e.n}` : 'YEET!', at('door'), 'hot');
  if (e.type === 'feed') { ui.float(e.n ? 'CARROT!' : '...okay?', at('door'), 'hot'); if (e.n) tell('fed'); }
  if (e.type === 'deerLand') { ui.float('CLOMP CLOMP', at('roof'), 'ho'); tell('deer'); }
  if (e.type === 'rush') { tell('rush'); document.getElementById('hud').classList.add('rush'); }
  if (e.type === 'hot') ui.float('Too warm!', view.project(e.x, 1.7, e.z), 'ho');
  if (e.type === 'ho') { ui.float('HO HO HO!', view.project(e.x, 1.8, e.z), 'ho'); const r = view.san.find(s => s.id === e.id); if (r) r.hoT = 0.75; }
  if (e.type === 'noop') ui.float('...mumble...', view.project(sim.player.x, 1.8, sim.player.z), 'z');
  if (e.type === 'hat') play(act.hat());
  if (e.type === 'corner') play(act.corner(sim), null, { hold: 0.95 });
  if (e.type === 'rouse') play(act.rouse(e.id, e.n, sim), null, { live: true });
  if (e.type === 'lost') {
    mode = 'lost'; endT = 0; ui.blink(); ui.clearMarks(); ui.hush(); losses = Math.min(3, losses + 1); const [why, seen] = act.glimpse(sim.culprit(), sim); ui.text('#lost .when', `It is ${sim.clock()}. Morning is a long way off.`); ui.text('#lost .why', why); ui.text('#lost .glimpse', seen);
    setTimeout(() => { if (mode === 'lost') for (const s of sim.santas.slice(0, 4)) if (s.st === 'in') ui.float('...', view.project(s.x, 1.9, s.z), 'ho'); }, 900); play(act.lost(sim), null, { over: true });
  }
  if (e.type === 'won') {   // the night has been slept through, and it is the same night again
    const n = chapter, W = NIGHTS[n - 1].won; ui.hush(); losses = Math.max(0, losses - 1); wins++; try { localStorage.setItem('snc_nights', wins); } catch (x) { } mode = 'won'; endT = 0; ui.clearMarks(); audio.play('alarm', { x: -5.8 });
    ui.text('#won h2', W[0]); ui.text('#won .twist', n === 1 && wins > 1 ? `It is still December 24. That makes ${wins} of them.` : W[1]); ui.text('#won .go', W[2]); play(n === 3 ? act.loop(sim) : act.won(sim, n), null, { over: true });
    if (n === 3) story.loop = true; story.night = Math.max(story.night, Math.min(3, n + 1)); remember(); next = Math.min(3, n + 1);
  }
  if (e.type === 'awake') {   // the bar is full, and this time that is the point
    mode = 'awake'; endT = 0; losses = 0; ui.text('#woke .when', `It is ${sim.clock()}. Morning is at the door.`); story.mornings++; story.night = 1; story.loop = false; remember(); ui.text('#end .twist', `Christmas mornings: ${story.mornings}`); play(act.awake(sim), null, { over: true });
  }
}
// ---- input ----
const MOVE = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', e => {
  if (e.target.matches && e.target.matches('input') && MOVE[e.code]) return; if (MOVE[e.code] || e.code === 'Space') e.preventDefault(); if (e.repeat) return; keys.add(e.code);
  const act = ['Space', 'Enter', 'KeyE'].includes(e.code);
  if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') go('pause'); else if (mode === 'pause') go('resume'); else if (about()) go('menu'); return; }
  if (!act || (e.code === 'Enter' && document.activeElement instanceof HTMLButtonElement)) return;
  const up = i => !document.getElementById(i).hidden;
  if (mode === 'play') { if (cut) hurry(); else actQ = true; } else if (mode === 'pause') go('resume'); else if (mode === 'menu') { if (about()) go('menu'); else go('play'); }
  else if (mode === 'lost') { if (endT > 0.7) go('restart'); } else if (mode === 'won') { if (up('won')) go('restart'); else hurry(); } else if (mode === 'awake') { if (up('woke') && endT > 1.4) go('rise'); } else if (mode === 'morning') { if (up('end') && endT > 1) go('menu'); else hurry(); }
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); if (mode === 'play' && !DBG) go('pause'); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') go('pause'); audio.suspend(true); } else if (mode !== 'pause') audio.suspend(false); });
view.el.addEventListener('pointerdown', e => { audio.unlock(); if (cut && mode !== 'lost') hurry(); if (mode !== 'play' || cut) return; const p = view.pick(e.clientX, e.clientY); const g = sim.gifts.find(q => q.st === 'in' && Math.hypot(q.x - p.x, q.z - p.z) < 0.6); if (p.id) press(p.id); else if (g && sim.usable('gift')) sim.goTo(g.x, g.z, 'gift'); else sim.goTo(p.x, p.z); });
function press(id) { if (mode !== 'play' || cut) return; const q = sim.spotOf(id); if (!q) return; if (sim.usable(q.id)) sim.goSpot(id); else sim.goTo(q.x, q.z); }
addEventListener('contextmenu', e => e.preventDefault()); addEventListener('resize', () => view.resize());

// ---- loop ----
const STEP = 1 / 60;
function advance(dt) {
  if (mode !== 'play' || cut) return; acc = Math.min(acc + dt, 0.12);
  while (acc >= STEP && mode === 'play' && !cut) {
    acc -= STEP; let mx = 0, mz = 0; for (const k of keys) if (MOVE[k]) { mx += MOVE[k][0]; mz += MOVE[k][1]; }
    sim.step(STEP, { mx: Math.sign(mx), mz: Math.sign(mz), act: actQ }); actQ = false; const E = sim.events; sim.events = []; for (const e of E) onEvent(e);
  }
}
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, 0.1); view.ad.tick(raw * 1000);
  if (mode === 'pause') { view.render(); return; }
  if (mode === 'play' && !cut && view.focus && !view.focus.out && (sim.t > 0.9 || !sim.player.inBed)) view.release(0.6);
  if (mode !== 'play') endT += dt; if (cut) { const c = cut; direct(dt); if (cut === c && mode === 'play' && sim.player.path && !sim.player.goal) { sim.movePlayer(dt, {}); sim.events.length = 0; } } else advance(dt);
  if (mode === 'play' && !cut && chapter === 2 && sim.win.state === 'open' && sim.win.visits < 4 && (call -= dt) < 0) { call = 1.1; ui.float('Sam-my...', at('window'), 'note'); }       // it is a name they are singing
  view.menu = mode === 'menu'; audio.update(sim, mode === 'play' && (!cut || live)); view.update(sim, dt, mode === 'play', audio); ui.tick(dt);
  if (mode === 'play' && cut) ui.hud(sim);
  if (mode === 'play' && !cut) { ui.hud(sim); ui.markers(sim.alerts(), sim.context(), at, press); if (view.zzz) { view.zzz = false; if (sim.noise < 70) ui.float('z', view.project(view.me.pos.x + 0.3, view.me.pos.y + 1.7, view.me.pos.z), 'z'); } }
  view.render();
}
requestAnimationFrame(t => { last = t; document.getElementById('load').remove(); frame(t); });
if (DBG) window.__sn = { get sim() { return sim; }, get mode() { return mode; }, get cut() { return cut; }, get story() { return story; }, get chapter() { return chapter; }, hurry, direct, play, act, onEvent, view, audio, ui, go, start, warp(sec) { for (let i = 0; i < sec * 60 && mode === 'play'; i++) { sim.step(STEP, {}); const E = sim.events; sim.events = []; for (const e of E) if (e.type === 'lost' || e.type === 'won') onEvent(e); } } };
