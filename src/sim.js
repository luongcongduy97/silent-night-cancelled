// Game rules only: no rendering, no audio, no DOM. Runs in the browser and in Node (tools/balance.mjs plays it with bots).
export const NIGHT = 300;                       // seconds of play for 12:00 AM -> 6:00 AM
export const ROOM = { x0: -6.5, x1: 6.5, z0: -3.4, z1: 3.4, h: 4.4 };
const PR = 0.36;                                // player radius
export const BOXES = [                          // solid furniture on the floor (x0, x1, z0, z1)
  { id: 'bed', x0: -6.5, x1: -3.3, z0: 0.75, z1: 2.55 },
  { id: 'hearth', x0: -0.55, x1: 2.35, z0: -3.4, z1: -2.45 },
  { id: 'logs', x0: 2.45, x1: 3.35, z0: -3.4, z1: -2.6 },
  { id: 'tree', x0: 4.2, x1: 5.6, z0: -3.1, z1: -1.7 },
];
export const SPOTS = {                          // where to stand (x, z), reach (r), and where the thing itself is (ox, oy, oz)
  window: { x: -3.6, z: -2.75, r: 1.75, ox: -3.6, oy: 2.45, oz: -3.3 },
  fire: { x: 0.9, z: -1.85, r: 1.6, ox: 0.9, oy: 1.0, oz: -2.5 },
};
export const DOOR = { x: 6.5, z: 0.9 };
export const MAX_SANTAS = 10;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- path helper for click / tap: straight line, or around one or two furniture corners ----
const PAD = PR + 0.12;
const inside = (b, x, z, p) => x > b.x0 - p && x < b.x1 + p && z > b.z0 - p && z < b.z1 + p;
function segClear(ax, az, bx, bz) {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.12);
  for (let i = 1; i < n; i++) { const k = i / n, x = lerp(ax, bx, k), z = lerp(az, bz, k); for (const b of BOXES) if (inside(b, x, z, PR - 0.02)) return false; }
  return true;
}
export function findPath(ax, az, bx, bz) {
  if (segClear(ax, az, bx, bz)) return [[bx, bz]];
  const C = [];
  for (const b of BOXES) for (const [x, z] of [[b.x0 - PAD, b.z0 - PAD], [b.x1 + PAD, b.z0 - PAD], [b.x0 - PAD, b.z1 + PAD], [b.x1 + PAD, b.z1 + PAD]])
    if (x > ROOM.x0 + PR && x < ROOM.x1 - PR && z > ROOM.z0 + PR && z < ROOM.z1 - PR && !BOXES.some(q => inside(q, x, z, PR - 0.02))) C.push([x, z]);
  let best = null, bd = 1e9;
  const D = (a, b, c, d) => Math.hypot(a - c, b - d);
  for (const p of C) {
    if (!segClear(ax, az, p[0], p[1])) continue;
    if (segClear(p[0], p[1], bx, bz)) { const d = D(ax, az, ...p) + D(...p, bx, bz); if (d < bd) { bd = d; best = [p, [bx, bz]]; } }
    for (const q of C) if (q !== p && segClear(p[0], p[1], q[0], q[1]) && segClear(q[0], q[1], bx, bz)) { const d = D(ax, az, ...p) + D(...p, ...q) + D(...q, bx, bz); if (d < bd) { bd = d; best = [p, q, [bx, bz]]; } }
  }
  return best || [[bx, bz]];
}

export class Sim {
  constructor(opts = {}) { this.opts = opts; this.reset(opts.seed); }
  reset(seed) {
    this.R = rng(seed ?? (Math.random() * 1e9) | 0);
    this.night = this.opts.night || NIGHT;
    this.t = 0; this.noise = 0; this.rate = 0; this.phase = 'play'; this.events = []; this.sources = {}; this.damage = {}; this.seen = {};
    this.player = { x: -2.75, z: 1.65, vx: 0, vz: 0, face: 0, inBed: true, act: 0, path: null, goal: null, stuck: 0 };
    this.win = { state: 'quiet', t: 2.2, n: 2, visits: 0 };
    this.fire = { fuel: 0.9, hot: 1 };
    this.santas = []; this.nextId = 1; this.drop = { t: 30, warn: 0, n: 0 }; this.santasMet = 0;
  }
  get k() { return clamp(this.t / this.night, 0, 1); }            // progress of the night 0..1
  get tt() { return this.t * NIGHT / this.night; }                // schedule time, so a shortened test night keeps the same script
  get santasIn() { let n = 0; for (const s of this.santas) if (s.st === 'in') n++; return n; }
  emit(type, d) { this.events.push(Object.assign({ type }, d)); }
  rr(a, b) { return a + (b - a) * this.R(); }

  clock() { const m = Math.floor(this.k * 360), h = Math.floor(m / 60); return `${h || 12}:${String(m % 60).padStart(2, '0')} AM`; }

  // ---- player ----
  context() {                                                     // what the action button would do right now
    const p = this.player; let best = null, bd = 1e9;
    for (const id in SPOTS) {
      if (!this.usable(id)) continue;
      const s = SPOTS[id], d = Math.hypot(p.x - s.x, p.z - s.z);
      if (d < s.r && d < bd) { bd = d; best = id; }
    }
    return best;
  }
  usable(id) {
    if (id === 'window') return this.win.state === 'open' || this.win.state === 'knock';
    if (id === 'fire') return this.fire.fuel < 0.72;
    return false;
  }
  act() {
    if (this.phase !== 'play') return;
    const p = this.player, id = this.context(); p.inBed = false;
    if (!id) { this.emit('noop'); return; }
    p.act = 0.35; p.face = Math.atan2(SPOTS[id].ox - p.x, SPOTS[id].oz - p.z);
    if (id === 'window') { this.emit('close', { early: this.win.state === 'knock', n: this.win.n }); this.win.state = 'muffled'; this.win.t = 3.2; }
    else if (id === 'fire') { const was = this.fire.fuel; this.fire.fuel = Math.min(1, was + 0.5); this.emit('log', { lit: was <= 0 }); }
    this.seen[id] = 2;
  }
  goTo(x, z, spot) { const p = this.player; if (this.phase !== 'play') return; p.path = findPath(p.x, p.z, x, z); p.goal = spot || null; p.stuck = 0; }
  goSpot(id) { const s = SPOTS[id]; if (this.context() === id) { this.act(); return; } this.goTo(s.x, s.z, id); }

  movePlayer(dt, inp) {
    const p = this.player; let mx = inp.mx || 0, mz = inp.mz || 0;
    if (mx || mz) { p.path = null; p.goal = null; }
    else if (p.path) {
      if (p.goal && this.context() === p.goal) { p.path = null; p.goal = null; this.act(); }
      else {
        const [tx, tz] = p.path[0], d = Math.hypot(tx - p.x, tz - p.z);
        if (d < 0.14) { p.path.shift(); if (!p.path.length) { p.path = null; p.goal = null; } }
        else { mx = (tx - p.x) / d; mz = (tz - p.z) / d; if (Math.hypot(p.vx, p.vz) < 0.4) { p.stuck += dt; if (p.stuck > 0.7) { p.path = null; p.goal = null; } } else p.stuck = 0; }
      }
    }
    const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
    if (l > 0.05 && p.inBed) { p.inBed = false; this.emit('rise'); }
    const a = 1 - Math.exp(-14 * dt), SP = 4.7;
    p.vx += (mx * SP - p.vx) * a; p.vz += (mz * SP - p.vz) * a;
    if (p.inBed) return;
    p.x += p.vx * dt; p.z += p.vz * dt; this.collide(p, PR);
    if (l > 0.05) p.face = Math.atan2(mx, mz);
    p.act = Math.max(0, p.act - dt);
  }
  collide(o, r) {
    o.x = clamp(o.x, ROOM.x0 + r, ROOM.x1 - r); o.z = clamp(o.z, ROOM.z0 + r, ROOM.z1 - r);
    for (const b of BOXES) if (inside(b, o.x, o.z, r)) {
      const L = o.x - (b.x0 - r), Rr = b.x1 + r - o.x, U = o.z - (b.z0 - r), D = b.z1 + r - o.z, m = Math.min(L, Rr, U, D);
      if (m === L && b.x0 - r > ROOM.x0 + r) o.x = b.x0 - r; else if (m === Rr) o.x = b.x1 + r; else if (m === U && b.z0 - r > ROOM.z0 + r) o.z = b.z0 - r; else o.z = b.z1 + r;
    }
  }

  // ---- 1. carolers ----
  stepWindow(dt) {
    const w = this.win; w.t -= dt; w.age = (w.age || 0) + dt;
    if (w.state === 'quiet' && w.t <= 0) { w.state = 'knock'; w.t = 1.5; w.visits++; w.n = Math.min(7, 2 + Math.floor((w.visits - 1) * 0.4 + this.k * 1.5)); this.emit('knock', { n: w.n }); if (!this.seen.window) this.seen.window = 1; }
    else if (w.state === 'knock' && w.t <= 0) { w.state = 'open'; w.age = 0; this.emit('sing', { n: w.n }); }
    else if (w.state === 'muffled' && w.t <= 0) { w.state = 'quiet'; w.t = lerp(11, 2.5, this.k) * this.rr(0.8, 1.2); this.emit('carolersLeave'); }
  }
  // ---- 2. Santas ----
  stepSantas(dt) {
    const f = this.fire, was = f.fuel; f.fuel = Math.max(0, f.fuel - dt / lerp(30, 11, this.k));
    if (was > 0 && f.fuel <= 0) this.emit('fireOut');
    f.hot = f.fuel > 0 ? Math.min(1, f.hot + dt / 0.8) : 0;
    const d = this.drop;
    if (d.warn > 0) { d.warn -= dt; if (d.warn <= 0) this.arrive(d.n); }
    else if (this.tt > 28) {
      d.t -= dt; if (f.fuel <= 0 && d.t > 3) d.t = 3;               // a cold chimney is an open invitation
      if (d.t <= 0) {
        const cold = f.fuel <= 0; if (cold && this.santas.length >= MAX_SANTAS) { d.t = 2; }
        else { d.n = this.santasMet === 0 ? 1 : 1 + Math.floor(this.k * 2.2 + this.R() * 0.9); d.warn = 1.25; d.t = (cold ? lerp(6, 2.6, this.k) : lerp(12, 5, this.k)) * this.rr(0.85, 1.15); this.emit('chimney', { n: d.n }); }
      }
    }
    for (let i = this.santas.length - 1; i >= 0; i--) {
      const s = this.santas[i]; s.t += dt;
      if (s.st === 'up') { if (s.t > 1.6) this.santas.splice(i, 1); continue; }
      if (s.st === 'pop') { s.x += s.vx * dt; s.z += s.vz * dt; if (s.t > 0.5) { s.st = 'in'; s.t = 0; } continue; }
      if (s.st === 'in' && f.fuel > 0) { s.heat -= dt; if (s.heat <= 0) { s.st = 'leave'; s.tx = DOOR.x - 1; s.tz = DOOR.z; this.emit('hot', { id: s.id, x: s.x, z: s.z }); } }
      const dx = s.tx - s.x, dz = s.tz - s.z, l = Math.hypot(dx, dz), sp = s.st === 'leave' ? 3.4 : 1.35;
      if (l < 0.25) {
        if (s.st === 'leave') { if (s.x > DOOR.x + 2.6) { this.santas.splice(i, 1); continue; } if (s.tx < DOOR.x) this.emit('door'); s.tx = DOOR.x + 3; s.tz = DOOR.z + 0.3; }
        else { s.wait = (s.wait || 0) - dt; if (s.wait <= 0) { s.wait = this.rr(0.4, 1.8); s.tx = this.rr(-5.6, 5.6); s.tz = this.rr(-1.6, 2.9); } }
      } else { s.x += dx / l * sp * dt; s.z += dz / l * sp * dt; s.face = Math.atan2(dx, dz); }
      if (s.x < DOOR.x - 0.7) this.collide(s, 0.42);
      if (s.st === 'in') {
        s.ho -= dt; if (s.ho <= 0) { s.ho = this.rr(3.5, 7); this.emit('ho', { id: s.id, x: s.x, z: s.z }); }
        for (const o of this.santas) if (o !== s && o.st === 'in') { const ex = s.x - o.x, ez = s.z - o.z, e = Math.hypot(ex, ez); if (e < 0.85 && e > 1e-3) { s.x += ex / e * (0.85 - e) * 0.5; s.z += ez / e * (0.85 - e) * 0.5; } }
      }
    }
  }
  arrive(n) {
    this.santasMet += n; if (!this.seen.fire) this.seen.fire = 1;
    const hot = this.fire.fuel > 0;
    if (hot) this.fire.fuel = Math.max(0.02, this.fire.fuel - 0.07 * n);   // singed boots stamp the fire down a little
    for (let i = 0; i < n; i++) {
      if (!hot && this.santas.length >= MAX_SANTAS) break;
      const a = this.rr(-0.9, 0.9) + (i - (n - 1) / 2) * 0.6;
      this.santas.push({ id: this.nextId++, st: hot ? 'up' : 'pop', t: -i * 0.18, x: 0.9 + (i - (n - 1) / 2) * 0.1, z: -2.35, vx: Math.sin(a) * 2.4, vz: 2.6, tx: this.rr(-4, 5), tz: this.rr(-0.8, 2.8), face: 0, heat: this.rr(1.2, 3.6), ho: this.rr(0.5, 1.6) });
      this.bump(hot ? 0.8 : 2.5, 'fire');
    }
    this.emit(hot ? 'bounce' : 'land', { n });
  }

  // ---- noise ----
  bump(v, src) { this.noise = clamp(this.noise + v, 0, 100); this.damage[src] = (this.damage[src] || 0) + v; }
  stepNoise(dt) {
    const S = this.sources, w = this.win;
    S.window = w.state === 'open' ? (4 + 1.6 * w.n) * clamp(w.age / 2.5, 0.35, 1) * (w.visits === 1 ? 0.6 : 1) : w.state === 'muffled' ? 0.6 : w.state === 'knock' ? 0.8 : 0;
    S.fire = this.santasIn * 1.7;
    let sum = 0; for (const id in S) { sum += S[id]; this.damage[id] = (this.damage[id] || 0) + S[id] * dt; }
    const net = Math.min(9, sum - (sum < 0.9 ? 3.4 : 2.4));            // capped: even total mayhem leaves about ten seconds to react
    this.rate = net; this.noise = clamp(this.noise + net * dt, 0, 100);
  }

  // ---- what the HUD should point at: every active problem, always ----
  alerts() {
    const A = [], w = this.win;
    if (w.state === 'open' || w.state === 'knock') A.push({ id: 'window', icon: 'window', text: 'Close the window!', hot: w.state === 'open', first: this.seen.window === 1 });
    if (this.seen.fire && this.fire.fuel < 0.3) A.push({ id: 'fire', icon: 'log', text: 'Feed the fire!', hot: this.fire.fuel <= 0, first: this.seen.fire !== 2, fuel: this.fire.fuel });
    return A;
  }

  step(dt, inp = {}) {
    if (this.phase !== 'play') return;
    this.t += dt;
    this.movePlayer(dt, inp); if (inp.act) this.act();
    this.stepWindow(dt); this.stepSantas(dt); this.stepNoise(dt);
    if (this.noise >= 100) { this.phase = 'lost'; this.emit('lost'); }
    else if (this.t >= this.night) { this.phase = 'won'; this.emit('won'); }
  }
  culprit() { let b = 'window', v = -1; for (const id in this.damage) if (this.damage[id] > v) { v = this.damage[id]; b = id; } return b; }
}
