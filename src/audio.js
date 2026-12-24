// 100% synthesised with the Web Audio API: no audio files.
const rr = (a, b) => a + (b - a) * Math.random(), cl = (v, a, b) => Math.min(b, Math.max(a, v)), mtof = m => 440 * 2 ** ((m - 69) / 12);
// Public-domain melodies as [midi, beats]. 0 = rest.
const J = [[64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, .5], [64, 4], [65, 1], [65, 1], [65, 1.5], [65, .5], [65, 1], [64, 1], [64, 1], [64, .5], [64, .5], [64, 1], [62, 1], [62, 1], [64, 1], [62, 2], [67, 2],
  [64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, .5], [64, 4], [65, 1], [65, 1], [65, 1.5], [65, .5], [65, 1], [64, 1], [64, 1], [64, .5], [64, .5], [67, 1], [67, 1], [65, 1], [62, 1], [60, 4]];
const S = [[67, 1.5], [69, .5], [67, 1], [64, 3], [67, 1.5], [69, .5], [67, 1], [64, 3], [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3], [69, 2], [69, 1], [72, 1.5], [71, .5], [69, 1], [67, 1.5], [69, .5], [67, 1], [64, 3],
  [69, 2], [69, 1], [72, 1.5], [71, .5], [69, 1], [67, 1.5], [69, .5], [67, 1], [64, 3], [74, 2], [74, 1], [77, 1.5], [74, .5], [71, 1], [72, 3], [76, 3], [72, 1], [67, 1], [64, 1], [67, 1.5], [65, .5], [62, 1], [60, 6]];
const D1 = [[67, 1.5], [65, .5], [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [60, 1], [62, .5], [64, .5], [65, .5], [62, .5], [64, 1.5], [62, .5], [60, 1], [59, 1], [60, 2]];
const D = [...D1, ...D1, [62, 1.5], [64, .5], [65, 1], [62, 1], [64, 1.5], [65, .5], [67, 1], [62, 1], [64, .5], [66, .5], [67, 1], [69, .5], [71, .5], [72, 1], [71, 1], [69, 1], [67, 2], [67, 1.5], [65, .5], [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [60, 1], [69, .5], [69, .5], [69, .5], [69, .5], [67, 1.5], [65, .5], [64, 1], [62, 1], [60, 2]];
// accompaniment, one chord per bar: root, third, fifth
const CH = { C: [48, 52, 55], F: [53, 57, 60], G: [43, 47, 50], D: [50, 54, 57] }, bars = t => t.split(' ').map(c => CH[c]);
const JB = bars('C C C C F C D G C C C C F C G C'), SB = bars('C C C C G G C C F F C C F F C C G G C C C G C C'), DB = bars('C C G C C C G C G C G G C C F C');
// the second singer: a third below, inside the key
const STEP = [0, 2, 4, 5, 7, 9, 11], third = m => { const o = Math.floor(m / 12), d = STEP.indexOf(m % 12); return d < 0 ? m - 3 : d < 2 ? (o - 1) * 12 + STEP[d + 5] : o * 12 + STEP[d - 2]; };
const SONGS = { jingle: { n: J, bpm: 176, c: JB, m: 4 }, silent: { n: S, bpm: 92, c: SB, m: 3 }, deck: { n: D, bpm: 168, c: DB, m: 4 } };

export class Audio {
  constructor() { this.C = null; this.vol = 0.7; this.mus = 0.7; this.last = {}; this.voices = 0; this.tempo = 1; this.duck = 0; this.sing = { on: false, n: 0, open: 0 }; this.mouth = 0; this.still = this.hymn = false;     // still: the music box has stopped; hymn: for once the carolers sing the right song
    try { const q = JSON.parse(localStorage.getItem('snc_audio') || '{}'); if (isFinite(q.vol)) this.vol = cl(q.vol, 0, 1); if (isFinite(q.mus)) this.mus = cl(q.mus, 0, 1); } catch (e) { } }
  save() { try { localStorage.setItem('snc_audio', JSON.stringify({ vol: this.vol, mus: this.mus })); } catch (e) { } }
  setVol(v) { this.vol = cl(v, 0, 1); if (this.C) this.master.gain.setTargetAtTime(1.7 * this.vol, this.C.currentTime, 0.04); this.save(); }
  setMus(v) { this.mus = cl(v, 0, 1); if (this.C) this.box.gain.setTargetAtTime(0.5 * this.mus, this.C.currentTime, 0.04); this.save(); }
  unlock() {
    if (this.C) { if (this.C.state === 'suspended' && !document.hidden) this.C.resume().catch(() => { }); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try {
      const C = this.C = new A(), L = C.createDynamicsCompressor(); L.threshold.value = -6; L.knee.value = 6; L.ratio.value = 10; L.attack.value = 0.003; L.release.value = 0.2;
      const G = (v, to) => { const g = C.createGain(); g.gain.value = v; g.connect(to); return g; };
      this.master = G(0, L); L.connect(C.destination); this.out = L; this.master.gain.setTargetAtTime(1.7 * this.vol, C.currentTime, 0.15);
      this.fx = G(1, this.master); this.box = G(0.5 * this.mus, this.master); this.boxDuck = G(1, this.box);
      this.white = this.noise(1, false); this.brown = this.noise(4, true);
      this.carLP = C.createBiquadFilter(); this.carLP.type = 'lowpass'; this.carLP.frequency.value = 6000; this.carG = G(0, this.pan(-3.6)); this.carLP.connect(this.carG);
      const bed = (f, x) => { const s = C.createBufferSource(), lp = C.createBiquadFilter(), g = G(0, x == null ? this.master : this.pan(x)); s.buffer = this.brown; s.loop = true; lp.type = 'lowpass'; lp.frequency.value = f; s.connect(lp); lp.connect(g); s.start(0, Math.random() * 3); return g; };
      this.wind = bed(320); this.fireBed = bed(700, 0.9); this.next = { box: C.currentTime + 0.3, acc: C.currentTime + 0.3, car: 0 }; this.beat = 0; this.idx = { box: 0, car: 0 };
    } catch (e) { this.C = null; }
  }
  noise(sec, brown) { const sr = this.C.sampleRate, n = sr * sec, b = this.C.createBuffer(1, n, sr), d = b.getChannelData(0); let l = 0, m = 1e-6; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; d[i] = brown ? (l = (l + 0.02 * w) / 1.02) : w; m = Math.max(m, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] *= 0.85 / m; const F = 2048; if (brown) for (let i = 0; i < F; i++) { const k = i / F; d[i] = d[i] * k + d[n - F + i] * (1 - k); } return b; }
  pan(x) { const p = this.C.createStereoPanner ? this.C.createStereoPanner() : this.C.createGain(); if (p.pan) p.pan.value = cl(x / 8, -0.85, 0.85); p.connect(this.fx || this.master); return p; }
  suspend(b) { if (this.C) (b ? this.C.suspend() : this.C.resume()).catch(() => { }); }
  ok(k, ms) { if (!this.C || this.C.state !== 'running') return false; const n = performance.now(); if (n - (this.last[k] || 0) < ms || this.voices > 28) return false; this.last[k] = n; return true; }
  // building blocks: every one-shot has a soft attack and cleans up after itself
  tone(type, f0, f1, t, dur, peak, out, att = 0.012) { const C = this.C, o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.9); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02); this.voices++; o.onended = () => { this.voices--; o.disconnect(); g.disconnect(); }; return o; }
  hiss(f0, f1, q, t, dur, peak, out, att = 0.01) { const C = this.C, n = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); n.buffer = this.white; n.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(b); b.connect(g); g.connect(out); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.02); this.voices++; n.onended = () => { this.voices--; n.disconnect(); b.disconnect(); g.disconnect(); }; }
  sung(f, t, dur, peak, vowel, out, o = {}) {     // a voice: saw through three formants, with vibrato and a lazy scoop into the note
    const C = this.C, s = C.createOscillator(), g = C.createGain(), vb = C.createOscillator(), vg = C.createGain(); s.type = 'sawtooth'; s.frequency.setValueAtTime(f * (o.scoop || 0.96), t); s.frequency.exponentialRampToValueAtTime(f, t + 0.07); if (o.fall) s.frequency.exponentialRampToValueAtTime(f * o.fall, t + dur);
    vb.frequency.value = rr(4.8, 6); vg.gain.value = f * 0.012; vb.connect(vg); vg.connect(s.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.03); g.gain.setValueAtTime(peak, t + Math.max(0.04, dur - 0.08)); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    const fs = []; for (const [fr, q, a] of vowel) { const b = C.createBiquadFilter(), k = C.createGain(); b.type = 'bandpass'; b.frequency.value = fr * (o.size || 1); b.Q.value = q; k.gain.value = a; s.connect(b); b.connect(k); k.connect(g); fs.push(b, k); }
    g.connect(out); s.start(t); vb.start(t); s.stop(t + dur + 0.02); vb.stop(t + dur + 0.02); this.voices++; s.onended = () => { this.voices--; [s, g, vb, vg, ...fs].forEach(n => n.disconnect()); };
  }
  // ---- music: a music box that keeps trying to play Silent Night, and carolers who do not ----
  update(sim, playing) {
    const C = this.C; if (!C || C.state !== 'running') { this.mouth = Math.abs(Math.sin(performance.now() / 170)); return; }
    const t = C.currentTime, set = (p, v, k = 0.12) => p.setTargetAtTime(v, t, k), w = sim.win, open = w.state === 'open', muf = w.state === 'muffled' || w.state === 'knock', sing = playing && (open || w.state === 'muffled');
    set(this.carG.gain, sing ? (open ? 0.5 + 0.05 * w.n : 0.3) : 0, open ? 0.25 : 0.08); set(this.carLP.frequency, open ? 5200 : 420, 0.05);
    set(this.boxDuck.gain, this.still ? 0 : sing && open ? 0.18 : muf ? 0.6 : 1, this.still ? 0.12 : 0.3); set(this.wind.gain, open ? 0.12 : 0.05, 0.4); set(this.fireBed.gain, playing ? 0.16 * Math.min(1, sim.fire.fuel * 2) : 0.08, 0.3);
    if (playing && sim.fire.fuel > 0 && Math.random() < 0.05) this.hiss(rr(1500, 3800), 900, 2, t, rr(0.02, 0.05), rr(0.02, 0.06), this.pan(0.9), 0.003);
    // hooves: a lazy clip-clop that gets busier with every reindeer
    if (playing && sim.deer.st === 'stomp') { if (!(this.hoof > t - 0.4)) this.hoof = t + 0.02; while (this.hoof < t + 0.12) { const a = rr(0.09, 0.16); this.tone('sine', rr(105, 150), 60, this.hoof, 0.09, a, this.deerP || (this.deerP = this.pan(1)), 0.005); this.tone('triangle', rr(420, 560), 300, this.hoof, 0.035, a * 0.25, this.deerP, 0.003); this.hoof += (this.hi = !this.hi) ? 0.12 : 0.34 - 0.035 * sim.deer.n; } }
    // snoring: slow and content while it is quiet, short and worried when it is not
    if (playing && t > (this.snore || 0)) { const w = sim.noise / 100, L = 1.5 - 0.7 * w, P = this.pan(sim.player.x); this.hiss(190 + 90 * w, 330 + 160 * w, 2.2, t + 0.02, L, 0.085, P, L * 0.5); this.hiss(520, 260, 1.6, t + L + 0.15, L * 0.9, 0.035, P, L * 0.3); this.snore = t + L * 2.5; }
    if (playing && sim.giftsIn && Math.random() < 0.016 * sim.giftsIn) this.play('rattle', { x: rr(-2, 4) });
    const last = playing && sim.rush ? (sim.tt - 250) / 50 : 0; this.tempo = 1 + 0.6 * Math.min(1, last * 1.2);
    const bs = SONGS[last > 0 ? 'jingle' : 'silent'];
    if (this.song !== bs) { this.song = bs; this.idx.box = 0; this.beat = 0; this.next.acc = this.next.box = Math.max(this.next.box, t + 0.05); }
    if (this.next.box < t - 0.5) { this.next.acc += t + 0.05 - this.next.box; this.next.box = t + 0.05; }
    // the accompaniment: a slow broken chord at night, oom-pah and sleigh bells after five
    while (this.next.acc < t + 0.3) {
      const b = this.beat++, q = 60 / (bs.bpm * this.tempo), tt = this.next.acc, c = bs.c[Math.floor(b / bs.m) % bs.c.length], i = b % bs.m;
      if (bs.m === 3) { const f = mtof(c[[0, 2, 1][i]] + 12); this.tone('sine', f, f, tt, 1.1, i ? 0.028 : 0.045, this.boxDuck, 0.01); }
      else { if (i % 2 === 0) { const f = mtof(c[i ? 2 : 0]); this.tone('triangle', f, f, tt, q * 0.85, 0.15, this.boxDuck, 0.01); } else for (const n of c) { const f = mtof(n + 12); this.tone('triangle', f, f, tt, q * 0.4, 0.035, this.boxDuck, 0.006); } for (const h of [0, 0.5]) this.hiss(7200, 6800, 3, tt + h * q, 0.05, h ? 0.03 : 0.055, this.boxDuck, 0.004); }
      this.next.acc += q;
    }
    while (this.next.box < t + 0.3) {
      const [m, b] = bs.n[this.idx.box++ % bs.n.length], d = b * 60 / (bs.bpm * this.tempo), tt = this.next.box, off = sim.noise > 45 && Math.random() < 0.25 ? -1 : 0;
      if (m) { const f = mtof(m + 12 + off); this.tone('sine', f, f, tt, Math.min(1.6, d + 0.7), 0.14, this.boxDuck, 0.004); this.tone('sine', f * 3.01, f * 3.01, tt, 0.25, 0.02, this.boxDuck, 0.003); }
      this.next.box += d;
    }
    if (sing) {
      if (!this.wasSing) { this.idx.car = 0; this.mq = []; this.next.car = t + 0.05; this.csong = SONGS[this.hymn ? 'silent' : (w.visits % 3 === 0) ? 'deck' : 'jingle']; }
      while (this.next.car < t + 0.25) {
        const [m, b] = this.csong.n[this.idx.car++ % this.csong.n.length], d = b * 60 / (this.csong.bpm * this.tempo), tt = this.next.car, AH = [[730, 6, 1], [1150, 8, 0.55], [2500, 9, 0.25]], OH = [[480, 6, 1], [880, 8, 0.5], [2400, 9, 0.18]];
        const V = Math.min(4, Math.ceil(w.n / 2) + 1), H = [m, m - 12, third(m), m + 12]; for (let i = 0; i < V; i++) this.sung(mtof(H[i]) * (i === 1 ? 0.985 : i === 2 ? 1.012 : 1), tt + (i === 2 ? 0.05 : i * 0.012), d * 0.93, 0.3 / Math.sqrt(V), b >= 2 ? OH : AH, this.carLP, { size: i === 1 ? 0.88 : 1.05 });
        (this.mq || (this.mq = [])).push([tt, tt + d * 0.8]); this.next.car += d;
      }
      while (this.mq && this.mq.length && this.mq[0][1] < t) this.mq.shift(); this.mouth = this.mq && this.mq.length && this.mq[0][0] <= t ? 1 : 0.15;
    } else this.mouth = 0;
    this.wasSing = sing;
  }
  // ---- sound effects ----
  play(k, o = {}) {
    if (!this.ok(k, { step: 200, ho: 160, door: 300 }[k] || 60)) return; const t = this.C.currentTime + 0.005, x = o.x ?? 0, P = this.pan(x);
    const HO = [[430, 5, 1], [800, 7, 0.6], [2300, 8, 0.12]];
    switch (k) {
      case 'phone': for (const d of [0, 0.55, 1.5, 2.05]) for (let i = 0; i < 2; i++) this.tone('square', 172 + i * 3, 168, t + d, 0.36, 0.035, P, 0.02); break;                       // buzzing on a wooden table
      case 'crayon': for (let i = 0; i < 3; i++) this.hiss(2100 + i * 300, 1500, 1.6, t + i * 0.1, 0.1, 0.09, P, 0.02); break;
      case 'boots': for (let i = 0; i < 2; i++) { this.tone('sine', 150, 90, t + i * 0.26, 0.09, 0.16, P, 0.005); this.hiss(700, 400, 1.4, t + i * 0.26, 0.09, 0.08, P, 0.006); } break;
      case 'hush': this.tone('sine', 392, 389, t, 2.6, 0.05, P, 0.4); this.hiss(900, 260, 0.7, t, 1.6, 0.09, P, 0.1); break;
      case 'stir': [[392, 0], [523, .16], [659, .32]].forEach(([f, d], i) => this.tone('sine', f * (1 + (o.n || 0) * 0.06), f * (1 + (o.n || 0) * 0.06), t + d, 0.9, 0.1, P)); break;
      case 'click': this.tone('sine', 700, 480, t, 0.07, 0.12, P); break;
      case 'step': this.tone('sine', 120, 80, t, 0.07, 0.05, P); break;
      case 'noop': this.hiss(500, 300, 1.5, t, 0.5, 0.05, P, 0.15); break;                                     // a sleepy sigh
      case 'knock': for (let i = 0; i < 3; i++) { this.tone('triangle', 210, 140, t + i * 0.17, 0.1, 0.3, P, 0.004); this.hiss(900, 500, 2, t + i * 0.17, 0.05, 0.1, P, 0.003); } break;
      case 'burst': this.hiss(400, 1600, 0.8, t, 0.35, 0.3, P, 0.03); this.tone('triangle', 160, 90, t, 0.2, 0.3, P); break;
      case 'close': this.tone('sine', 150, 60, t, 0.22, 0.38, P, 0.01); this.hiss(2600, 1500, 3, t + 0.01, 0.12, 0.14, P, 0.004); this.tone('sine', 1900, 1850, t + 0.02, 0.18, 0.05, P); break;
      case 'chimney': this.tone('sine', 1250, 330, t, 1.15, 0.12, P, 0.05); break;                              // slide whistle, going down
      case 'land': this.tone('sine', 130, 45, t, 0.35, 0.4, P, 0.012); this.hiss(500, 160, 0.8, t, 0.3, 0.22, P, 0.015); break;
      case 'bounce': this.hiss(1800, 5000, 1, t, 0.3, 0.12, P); this.sung(330, t + 0.02, 0.45, 0.5, [[800, 5, 1], [1300, 7, 0.6], [2700, 8, 0.2]], P, { fall: 1.7 }); this.tone('sine', 380, 1500, t + 0.35, 0.8, 0.1, P, 0.05); break;
      case 'ho': for (let i = 0; i < 3; i++) this.sung(rr(125, 150) * (1 - i * 0.07), t + i * 0.24, 0.19, 0.62, HO, P, { fall: 0.85 }); break;
      case 'log': this.tone('triangle', 190, 110, t, 0.12, 0.3, P); this.tone('triangle', 240, 130, t + 0.09, 0.1, 0.2, P); this.hiss(500, 1500, 0.7, t + 0.08, 0.7, 0.2, P, 0.12); break;
      case 'fireOut': this.hiss(4200, 1200, 0.9, t, 0.9, 0.14, P, 0.05); break;
      case 'hot': this.sung(260, t, 0.3, 0.32, [[600, 5, 1], [1000, 7, 0.6], [2500, 8, 0.2]], P, { fall: 1.25 }); break;
      case 'door': this.tone('sawtooth', 95, 140, t, 0.4, 0.035, P, 0.08); this.tone('sine', 140, 70, t + 0.42, 0.15, 0.25, P); break;
      case 'gift': case 'split': { const o = this.tone('triangle', 190, 520, t, 0.32, 0.22, P, 0.01); o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(430, t + 0.08); o.frequency.exponentialRampToValueAtTime(260, t + 0.16); o.frequency.exponentialRampToValueAtTime(640, t + 0.3); break; }
      case 'rattle': for (let i = 0; i < 3; i++) this.tone('triangle', rr(700, 1000), 500, t + i * 0.06, 0.04, 0.05, P, 0.003); break;
      case 'grab': this.tone('sine', 300, 520, t, 0.1, 0.16, P); break;
      case 'throw': case 'feed': this.hiss(500, 2200, 1, t, 0.3, 0.2, P, 0.08); this.tone('sine', 300, 700, t, 0.25, 0.1, P, 0.03); this.tone('sine', 120, 55, t + 0.62, 0.2, 0.3, P, 0.006); if (k === 'feed') for (let i = 0; i < 4; i++) this.hiss(1500, 700, 2.5, t + 0.9 + i * 0.16, 0.07, 0.14, P, 0.004); break;
      case 'snip': for (const d of [0, 0.13]) { this.hiss(3200, 5200, 4, t + d, 0.06, 0.45, P, 0.004); this.tone('triangle', 2100, 1500, t + d, 0.05, 0.11, P, 0.003); } this.hiss(900, 400, 0.8, t + 0.12, 0.3, 0.1, P, 0.04); break;
      case 'creak': for (let i = 0; i < 5; i++) this.tone('sawtooth', 70 + i * 14, 90 + i * 16, t + i * 0.11, 0.1, 0.14, P, 0.02); break;
      case 'bells': for (let i = 0; i < 7; i++) { const f = rr(2300, 3300); this.tone('sine', f, f, t + i * 0.1, 0.16, 0.06, P, 0.004); } break;
      case 'deerLand': for (let i = 0; i < 4; i++) this.tone('sine', 120, 50, t + i * 0.07, 0.18, 0.26, P, 0.01); break;
      case 'lost': [[392, 0], [370, .22], [349, .44], [311, .7]].forEach(([f, d], i) => this.sung(f / 2, t + d, i === 3 ? 0.9 : 0.2, 0.3, HO, P, i === 3 ? { fall: 0.8 } : {})); break;
      case 'alarm': for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) this.tone('triangle', 1318, 1318, t + r * 0.75 + i * 0.1, 0.09, 0.06 + 0.04 * r, P, 0.01); break;
      case 'win': [[523, 0], [659, .12], [784, .24], [1047, .4]].forEach(([f, d]) => this.tone('sine', f, f, t + d, 0.8, 0.12, P)); break;
      case 'rip': this.hiss(2400, 5200, 1.2, t, 0.42, 0.2, P, 0.06); this.hiss(900, 500, 0.8, t + 0.75, 0.5, 0.05, P, 0.12); break;
      case 'womp': this.tone('triangle', 220, 208, t, 0.4, 0.2, P, 0.03); this.tone('triangle', 196, 150, t + 0.42, 0.9, 0.22, P, 0.03); break;
    }
  }
}
