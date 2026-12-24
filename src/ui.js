import { ICON } from './icons.js';
const $ = id => document.getElementById(id), ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }, esc = s => String(s).replace(/[&<>"]/g, c => ESC[c]);
import { AI_DISCLOSURE, CREDITS } from './about.js';
import { MENU, NIGHTS } from './story.js';
const letters = t => [...t].map((c, i) => c === ' ' ? ' ' : `<b style="--i:${i}">${esc(c)}</b>`).join('');   // each letter moves on its own
const card = (id, title, rows) => `<section id="${id}" class="screen dim about" hidden><div class="card" tabindex="0"><h2>${title}</h2><div class="cols">${rows.map(([h, t]) => `<div><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}</div></div><nav><button data-go="menu" class="big">Back</button></nav></section>`;
export class UI {
  constructor(root) {
    root.innerHTML = `
    <div id="hud" hidden>
      <div id="clock" class="pill"><b>12:00 AM</b><i><span></span>${'<s></s>'.repeat(5)}<u></u></i></div>
      <div id="noise"><span id="face"></span><div id="bar" role="meter" aria-label="Noise" aria-valuemin="0" aria-valuemax="100"><s></s><i></i><em>NOISE</em></div></div>
      <button id="pauseB" class="round" aria-label="Pause">${ICON.pause}</button>
    </div>
    <div id="marks"></div><div id="floats"></div><div id="cap" aria-live="polite"></div><div id="tag" hidden></div><div id="skip" aria-hidden="true"><kbd>Space</kbd> next</div><div id="wake"></div><div id="lids"><i></i><i></i></div>
    <section id="menu" class="screen"><h1 aria-label="Silent Night (cancelled)"><span aria-hidden="true">${letters('Silent Night')}</span><em aria-hidden="true">(cancelled)</em></h1><p class="tag"></p>
      <nav><button data-go="play" class="big">Go to sleep</button><div id="nights" role="group" aria-label="Choose a night" hidden>${[1, 2, 3].map(n => `<button data-go="night${n}">Night ${n}</button>`).join('')}</div><button data-go="ai">AI Disclosure</button><button data-go="credits">Credits</button></nav><div class="keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move <kbd>Space</kbd> do the thing <span>or just click or tap things</span></div><div class="vols"></div><p class="build" id="record"></p></section>
    <section id="pause" class="screen dim" hidden><h2>Paused</h2><nav><button data-go="resume" class="big">Keep sleeping</button><button data-go="restart">Restart the night</button><button data-go="menu">Main menu</button></nav><div class="vols"></div></section>
    <section id="lost" class="screen side" hidden><h2>Wide awake.</h2><p class="when"></p><p class="why"></p><p class="glimpse"></p><nav><button data-go="restart" class="big">Back to sleep <kbd>Space</kbd></button><button data-go="menu">Main menu</button></nav></section>
    <section id="woke" class="screen side" hidden><h2>Wide awake.</h2><p class="when"></p><p class="why">You did it. You are very proud.</p><nav><button data-go="rise" class="big">Open your eyes <kbd>Space</kbd></button></nav></section>
    <section id="end" class="screen low" hidden><h1 aria-label="Silent Night (cancelled)"><span aria-hidden="true">${letters('Silent Night')}</span><em aria-hidden="true">(cancelled)</em></h1><p class="twist"></p><nav><button data-go="menu" class="big">Good morning <kbd>Space</kbd></button></nav></section>
    <section id="won" class="screen low" hidden><h2>6:00 AM. You made it!</h2><p class="twist">It is still December 24.</p><nav><button data-go="restart" class="big"><span class="go">Sleep again</span> <kbd>Space</kbd></button><button data-go="menu">Main menu</button></nav></section>
    ${card('ai', 'AI Disclosure', AI_DISCLOSURE)}${card('credits', 'Credits', CREDITS)}`;
    this.marks = new Map(); this.last = {}; this.capT = 0; this.queue = []; this.tagT = 0;
  }
  bindVolumes(audio) { document.querySelectorAll('.vols').forEach(v => { v.innerHTML = `<label>${ICON.sound}<input type="range" min="0" max="100" aria-label="Volume" data-v="vol"></label><label>${ICON.music}<input type="range" min="0" max="100" aria-label="Music" data-v="mus"></label>`; });
    const all = [...document.querySelectorAll('.vols input')], sync = () => all.forEach(i => { i.value = Math.round(audio[i.dataset.v] * 100); }); all.forEach(i => i.oninput = () => { audio.unlock(); (i.dataset.v === 'vol' ? audio.setVol : audio.setMus).call(audio, i.value / 100); sync(); if (i.dataset.v === 'vol') audio.play('click'); }); sync(); }
  onGo(fn) { document.querySelectorAll('[data-go]').forEach(b => b.onclick = e => { e.stopPropagation(); fn(b.dataset.go); b.blur(); }); $('pauseB').onclick = e => { e.stopPropagation(); fn('pause'); }; }
  show(id) { document.querySelectorAll('.screen').forEach(s => s.hidden = s.id !== id); $('hud').hidden = !(id === null || id === 'pause'); if (id !== null) this.clearMarks(); }
  // the front page knows how far the story has come. s: what is remembered (story.js), n: nights slept through
  record(n, s = { night: 1, loop: false, mornings: 0 }) {
    const N = NIGHTS[s.night - 1]; $('record').textContent = s.mornings ? `Christmas mornings: ${s.mornings}` : n ? `Christmas Eves survived: ${n}` : 'One night is about five minutes.';
    this.text('#menu .tag', s.loop ? MENU.loop : s.mornings && s.night === 1 ? MENU.morning : N.tag); this.text('#menu [data-go=play]', N.go); const open = s.mornings ? 3 : s.night; $('nights').hidden = open < 2; [...$('nights').children].forEach((b, i) => { b.hidden = i >= open; b.classList.toggle('on', i + 1 === s.night); });
  }
  // several lines, one after the other. A line without words is a pause
  say(lines, heard) { this.queue = lines.slice(); this.heard = heard; this.next(); }
  next() { const l = this.queue.shift(); if (!l) return; if (l[0]) { this.caption(...l); this.heard && this.heard(l); } else { $('cap').classList.remove('on'); this.capT = l[2]; } }
  label(lines, sec, at) { const t = $('tag'); t.innerHTML = lines.map(l => `<b>${esc(l)}</b>`).join(''); t.hidden = false; this.tagT = sec; this.tagAt = at; this.replay(t, 'on'); this.place(); }      // a parcel label that hangs on a thing in the room
  place() { const p = this.tagAt(), t = $('tag'); t.style.translate = `calc(${p.x.toFixed(1)}px - 50%) calc(${p.y.toFixed(1)}px - 100%)`; }
  scene(on) { document.getElementById('ui').classList.toggle('scene', on); if (on) this.clearMarks(); }
  rousing(on) { $('noise').classList.toggle('good', on); $('wake').classList.toggle('good', on); $('bar').querySelector('em').textContent = on ? 'WAKE UP' : 'NOISE'; $('bar').setAttribute('aria-label', on ? 'Wake up' : 'Noise'); if (on) this.replay($('noise'), 'turn'); this.last.n = null; }
  replay(el, c) { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }
  clearMarks() { for (const m of this.marks.values()) m.remove(); this.marks.clear(); }
  set(k, v, f) { if (this.last[k] !== v) { this.last[k] = v; f(v); } }
  hud(sim) {
    this.set('clock', sim.clock(), v => $('clock').firstChild.textContent = v); this.set('ck', Math.round(sim.k * 200), v => $('clock').style.setProperty('--k', v / 2 + '%')); this.set('hour', Math.floor(sim.k * 6), v => { if (v) this.replay($('clock'), 'tick'); });
    const n = sim.noise; if (n - (this.was ?? n) > 2) this.replay($('noise'), 'hit'); this.was = n; this.set('n', Math.round(n * 2), v => { $('bar').style.setProperty('--n', v / 2 + '%'); $('bar').setAttribute('aria-valuenow', Math.round(n)); $('bar').style.setProperty('--h', sim.stage === 'wake' ? 44 : Math.round(150 - n * 1.5)); $('wake').style.opacity = Math.max(0, (n - 55) / 45) * 0.85; });
    const f = n > 80 ? 'awake' : n > 45 ? 'stirring' : 'asleep'; this.set('face', f, v => { $('face').innerHTML = ICON[v]; $('noise').dataset.s = v; this.replay($('face'), 'pop'); }); this.set('up', sim.rate > 0.3, v => $('noise').classList.toggle('up', v));
  }
  // one bubble per active problem, on the thing itself; the one in reach turns into the action button
  markers(alerts, ctx, at, press) {
    const live = new Set();
    for (const a of alerts) {
      live.add(a.id); let m = this.marks.get(a.id); if (!m) { m = document.createElement('button'); m.className = 'mark'; m.innerHTML = `<span class="ic">${ICON[a.icon]}</span><span class="tx"></span>`; m.setAttribute('aria-label', a.text); m.onpointerdown = e => { e.stopPropagation(); e.preventDefault(); press(a.id); }; m._n = a.n; $('marks').append(m); this.marks.set(a.id, m); }
      const p = at(a.id), near = ctx === a.id, k = (a.hot ? 'h' : '') + (near ? 'n' : '') + (a.first ? 'f' : '') + (a.n || '') + a.icon; m.style.translate = `calc(${p.x.toFixed(1)}px - 50%) calc(${p.y.toFixed(1)}px - 100%)`; if (a.fuel != null) m.style.setProperty('--f', Math.round(a.fuel / 0.3 * 100) + '%');
      if (m._k !== k) { m._k = k; m.classList.toggle('hot', !!a.hot); m.classList.toggle('near', near); m.classList.toggle('burn', a.fuel > 0); if (m._n !== a.n) { m._n = a.n; this.replay(m, 'more'); } m.classList.toggle('aid', !!a.aid); if (m._ic !== a.icon) { m._ic = a.icon; m.querySelector('.ic').innerHTML = ICON[a.icon]; } m.querySelector('.tx').innerHTML = (a.n > 1 ? `<b>×${a.n}</b> ` : '') + (near ? '<kbd>Space</kbd>' + (a.first ? ' ' + esc(a.text) : '') : a.first ? esc(a.text) : ''); }
    }
    for (const [id, m] of this.marks) if (!live.has(id)) { this.marks.delete(id); m.className = 'gone'; m.disabled = true; m.setAttribute('aria-hidden', 'true'); setTimeout(() => m.remove(), 260); }   // dealt with: it pops
  }
  float(text, p, cls = '') { const f = $('floats'); if (f.childElementCount > 26) return; const d = document.createElement('div'); d.className = 'fl ' + cls; d.textContent = text; d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; d.style.setProperty('--r', (Math.random() * 14 - 7).toFixed(1) + 'deg'); d.style.setProperty('--x', (Math.random() * 40 - 20).toFixed(0) + 'px'); f.append(d); d.onanimationend = () => d.remove(); }
  caption(text, cls = '', sec = 2.6) { const c = $('cap'); c.className = cls; c.innerHTML = `<span class="sr">${esc(text)}</span><span aria-hidden="true">${text.split(' ').map((w, k, W) => `<q>${letters(w).replace(/--i:(\d+)/g, (_, i) => '--i:' + (+i + W.slice(0, k).join(' ').length))}</q>`).join(' ')}</span>`; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); this.capT = sec; }
  hush() { this.queue = []; this.tagT = 0; $('tag').hidden = true; $('cap').className = ''; $('cap').textContent = ''; this.capT = 0; $('floats').textContent = ''; $('wake').style.opacity = 0; }
  tick(dt) { if (this.capT > 0) { this.capT -= dt; if (this.capT <= 0) { $('cap').classList.remove('on'); this.next(); } } if (this.tagT > 0) { this.tagT -= dt; if (this.tagT <= 0) $('tag').hidden = true; else this.place(); } }
  lids(on, sec) { const l = $('lids'); if (sec) l.style.setProperty('--lid', sec + 's'); else l.style.removeProperty('--lid'); l.classList.toggle('shut', on); }
  blink() { const l = $('lids'); l.style.setProperty('--lid', '0s'); l.classList.add('shut'); void l.offsetWidth; l.style.removeProperty('--lid'); l.classList.remove('shut'); }   // eyes that were closed, opening
  text(sel, t) { document.querySelector(sel).textContent = t; }
}
