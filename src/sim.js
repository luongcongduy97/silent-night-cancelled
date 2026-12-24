// Game rules only: no rendering, no audio, no DOM. Runs in the browser and in Node (tools/balance.mjs plays it with bots).
export const NIGHT = 300;                       // seconds of play for 12:00 AM -> 6:00 AM
export const ROOM = { x0: -6.5, x1: 6.5, z0: -3.4, z1: 3.4, h: 4.4 };
const PR = 0.36;                                // player radius
export const BOXES = [                          // solid furniture on the floor (x0, x1, z0, z1)
  { id: 'bed', x0: -6.5, x1: -3.3, z0: 0.75, z1: 2.55 },
  { id: 'hearth', x0: -0.55, x1: 2.35, z0: -3.4, z1: -2.45 },
  { id: 'logs', x0: 2.45, x1: 3.35, z0: -3.4, z1: -2.6 },
  { id: 'tree', x0: 4.1, x1: 5.5, z0: -3.4, z1: -1.7 },
];
const BED = BOXES[0], TREE = BOXES[3], sizeTree = g => { const w = 0.62 + 0.5 * g; TREE.x0 = 4.8 - w; TREE.x1 = 4.8 + w; TREE.z1 = -1.75 + 0.75 * g; };
export const SPOTS = {                          // where to stand (x, z), reach (r), and where the thing itself is (ox, oy, oz)
  window: { x: -3.6, z: -2.75, r: 1.75, ox: -3.6, oy: 2.45, oz: -3.3 },
  fire: { x: 0.9, z: -1.85, r: 1.6, ox: 0.9, oy: 1.0, oz: -2.5 },
  tree: { x: 4.4, z: -0.75, r: 1.7, ox: 4.8, oy: 1.6, oz: -2.3 },
  door: { x: 5.75, z: 0.9, r: 1.35, ox: 7, oy: 1.5, oz: 0.9 },
  basket: { x: 5.35, z: 2.55, r: 1.2, ox: 5.95, oy: 0.5, oz: 2.95 },
};
// when each disturbance joins in (seconds of a full-length night), and when all of them arrive together: 5:00 AM
export const CUE = { santas: 28, gifts: 72, tree: 118, deer: 162, rush: 250, hat: 200, bare: 276, corner: 850 / 3 };   // the last three belong to the third night: 4:00, 5:31 and 5:40 AM
// The third night turns round at 5:40: five things to do, the opposite of everything so far, in any order. [spot, icon, words]
export const ROUSE = [['window', 'window', 'Open the window'], ['tree', 'snip', 'Drop the shears'], ['gift', 'gift', 'Open it'], ['fire', 'log', 'Put the fire out'], ['basket', 'deer', 'Call them']], ROUSE_SEC = 45;
export const GREEN = { x: 2.9, z: -1.95 };       // where the present from 1999 stands: it cannot be picked up
// Balance knobs in one place: [start of night, end of night] seconds, loudness per second, and what a scare costs. Tuned with tools/balance.mjs.
export const TUNE = { win: [10.5, 10.5], gift: [20, 17], tree: [36, 30], deer: [17, 15.5], fire: [26, 22], rush: 1.5, loud: 0.86, calm: 2.9, cap: 4.8, capRush: 3.2, scare: 2 };
export const DOOR = { x: 6.5, z: 0.9 };
export const MAX_SANTAS = 10, MAX_GIFTS = 12, HANDS = 3;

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
    this.santas = []; this.nextId = 1; this.drop = { t: 1.5, warn: 0, n: 0 }; this.santasMet = 0;
    this.gifts = []; this.giftT = CUE.gifts; this.hold = { kind: null, n: 0, ids: [] };
    this.tree = { g: 0, on: false }; sizeTree(0);
    this.deer = { st: 'none', t: CUE.deer, n: 1, visits: 0 }; this.rush = this.ten = false; this.mercy = clamp(this.opts.mercy || 0, 0, 3);
    this.chapter = this.opts.chapter || 1; this.stage = 'night'; this.woken = {}; this.hat = this.bare = this.green = false; BED.z1 = this.opts.cot ? 4.2 : 2.55;   // a small bed in front of the big one leaves no way round
  }
  get k() { return clamp(this.t / this.night, 0, 1); }            // progress of the night 0..1
  get tt() { return this.t * NIGHT / this.night; }                // schedule time, so a shortened test night keeps the same script
  get santasIn() { let n = 0; for (const s of this.santas) if (s.st === 'in') n++; return n; }
  emit(type, d) { this.events.push(Object.assign({ type }, d)); }
  rr(a, b) { return a + (b - a) * this.R(); }

  clock() { const m = Math.floor(this.k * 360), h = Math.floor(m / 60); return `${h || 12}:${String(m % 60).padStart(2, '0')} AM`; }

  // ---- player ----
  // everything the action button could do now: where to stand, how near is near enough (door wins ties while the hands are full)
  targets() {
    const T = [], h = this.hold, add = (id, x, z, r, bias = 0) => T.push({ id, x, z, r, bias });
    for (const id of ['window', 'fire', 'tree', 'door', 'basket']) if (this.usable(id)) add(id, SPOTS[id].x, SPOTS[id].z, SPOTS[id].r, id === 'door' ? 0.5 : 0);
    if (this.usable('gift')) { const g = this.nearGift(); if (g) add('gift', g.x, g.z, 1.15); }
    return T;
  }
  nearGift() { const p = this.player; let b = null, d = 1e9; for (const g of this.gifts) if (g.st === 'in') { const e = Math.hypot(g.x - p.x, g.z - p.z); if (e < d) { d = e; b = g; } } return b; }
  context() {
    const p = this.player; let best = null, bd = 1e9;
    for (const t of this.targets()) { const d = Math.hypot(p.x - t.x, p.z - t.z); if (d < t.r && d - t.bias < bd) { bd = d - t.bias; best = t.id; } }
    return best;
  }
  usable(id) {
    const h = this.hold; if (this.stage === 'wake') return ROUSE.some(q => q[0] === id) && !this.woken[id];
    if (id === 'window') return this.win.state === 'open' || this.win.state === 'knock';
    if (id === 'fire') return this.fire.fuel < 0.72;
    if (id === 'tree') return this.tree.g > 0.1;
    if (id === 'door') return h.n > 0;
    if (id === 'basket') return h.n === 0 && this.deer.st === 'stomp';
    if (id === 'gift') return h.kind !== 'carrot' && h.n < HANDS && this.gifts.some(g => g.st === 'in');
    return false;
  }
  act() {
    if (this.phase !== 'play') return;
    const p = this.player, id = this.context(), h = this.hold; p.inBed = false;
    if (!id) { this.emit(this.green && Math.hypot(p.x - GREEN.x, p.z - GREEN.z) < 1.4 ? 'notYet' : 'noop'); return; }
    const g = id === 'gift' ? this.nearGift() : null, o = g ? { ox: g.x, oz: g.z } : SPOTS[id];
    p.act = 0.3; p.face = Math.atan2(o.ox - p.x, o.oz - p.z);
    if (this.stage === 'wake') { this.rouse(id); return; } if (id === 'basket' && this.bare) { this.corner(); return; }
    if (id === 'window') { this.emit('close', { early: this.win.state === 'knock', n: this.win.n }); this.win.state = 'muffled'; this.win.t = 3.2; }
    else if (id === 'fire') { const was = this.fire.fuel; this.fire.fuel = Math.min(1, was + 0.5); this.emit('log', { lit: was <= 0 }); }
    else if (id === 'tree') { this.tree.g = Math.max(0, this.tree.g - 0.3); sizeTree(this.tree.g); this.emit('snip', { g: this.tree.g }); }
    else if (id === 'gift') {                                       // scoops up whatever is within reach, up to an armful
      const L = this.gifts.filter(q => q.st === 'in' && Math.hypot(q.x - p.x, q.z - p.z) < 1.35).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
      for (const q of L) if (h.n < HANDS) { h.kind = 'gift'; h.n++; h.ids.push(q.id); q.st = 'held'; }
      this.emit('grab', { n: h.n });
    }
    else if (id === 'basket') { h.kind = 'carrot'; h.n = 1; this.emit('carrot'); this.seen.roof = 2; }
    else if (id === 'door') {
      if (h.kind === 'gift') { const colors = h.ids.map(i => this.gifts.find(q => q.id === i).c); for (const q of this.gifts) if (q.st === 'held') { q.st = 'out'; q.t = 0; } this.emit('throw', { n: h.n, colors }); this.seen.gift = 2; }
      else { const D = this.deer; this.emit('feed', { n: D.st === 'stomp' ? D.n : 0 }); if (D.st === 'stomp') { D.st = 'lured'; D.t = 6; } }
      h.kind = null; h.n = 0; h.ids = [];
    }
    if (id !== 'gift' && id !== 'door') this.seen[id] = 2;
  }
  // click / tap / bot: go and deal with a marker, whatever that takes next
  spotOf(id) {
    if (id === 'roof') id = this.hold.n ? 'door' : 'basket';
    if (id === 'gift' && !this.usable('gift') && this.hold.n) id = 'door';
    if (id === 'gift') { const g = this.nearGift(); return g ? { id, x: clamp(g.x, -6, 6), z: clamp(g.z, -2.9, 2.9) } : null; }
    const q = SPOTS[id]; return q ? { id, x: q.x, z: q.z } : null;
  }
  goTo(x, z, spot) { const p = this.player; if (this.phase !== 'play') return; p.path = findPath(p.x, p.z, x, z); p.goal = spot || null; p.stuck = 0; }
  goSpot(id) { const q = this.spotOf(id); if (!q) return; if (this.context() === q.id) { this.act(); return; } this.goTo(q.x, q.z, q.id); }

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
    const h = this.hold;                                            // with one present in his arms he scoops up any other he bumps into
    if (h.kind === 'gift' && h.n < HANDS) for (const q of this.gifts) if (q.st === 'in' && h.n < HANDS && Math.hypot(q.x - p.x, q.z - p.z) < 0.8) { h.n++; h.ids.push(q.id); q.st = 'held'; this.emit('grab', { n: h.n }); }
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
    if (w.state === 'quiet' && w.t <= 0) { w.state = 'knock'; w.t = 1.5; w.visits++; w.n = this.rush ? 7 : Math.min(6, 2 + Math.floor((w.visits - 1) * 0.25 + this.k * 1.6)); this.emit('knock', { n: w.n }); if (!this.seen.window) this.seen.window = 1; }
    else if (w.state === 'knock' && w.t <= 0) { w.state = 'open'; w.age = 0; this.bump(2.5 * TUNE.scare, 'window'); this.emit('sing', { n: w.n }); }
    else if (w.state === 'muffled' && w.t <= 0) { w.state = 'quiet'; w.t = (this.rush ? 7.5 * TUNE.rush : lerp(...TUNE.win, this.k)) * this.rr(0.8, 1.2); this.emit('carolersLeave'); }
  }
  // ---- 2. Santas ----
  stepSantas(dt) {
    const f = this.fire, was = f.fuel; f.fuel = Math.max(0, f.fuel - dt / (this.rush ? 19 : lerp(...TUNE.fire, this.k)));
    if (was > 0 && f.fuel <= 0) this.emit('fireOut');
    f.hot = f.fuel > 0 ? Math.min(1, f.hot + dt / 0.8) : 0;
    const d = this.drop;
    if (d.warn > 0) { d.warn -= dt; if (d.warn <= 0) this.arrive(d.n); }
    else if (this.tt > CUE.santas) {
      d.t -= dt; if (f.fuel <= 0 && d.t > 3) d.t = 3;               // a cold chimney is an open invitation
      if (d.t <= 0) {
        const cold = f.fuel <= 0; if (cold && this.santas.length >= MAX_SANTAS) { d.t = 2; }
        else { if (this.tt > CUE.rush + 8 && !this.ten) { this.ten = true; d.n = 10; } else d.n = this.santasMet === 0 ? 1 : 1 + Math.floor(this.k * 1.7 + this.R() * 0.9); d.warn = 1.25; d.t = (this.rush ? 3.4 : cold ? lerp(6, 4.2, this.k) : lerp(13, 10, this.k)) * this.rr(0.85, 1.15); this.emit('chimney', { n: d.n }); }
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
    if (hot) this.fire.fuel = Math.max(0.02, this.fire.fuel - Math.min(0.2, 0.04 * n));   // singed boots stamp the fire down a little
    for (let i = 0; i < n; i++) {
      if (!hot && this.santas.length >= MAX_SANTAS) break;
      const a = this.rr(-0.9, 0.9) + (i - (n - 1) / 2) * 0.6;
      this.santas.push({ id: this.nextId++, st: hot ? 'up' : 'pop', t: -i * 0.18, x: 0.9 + (i - (n - 1) / 2) * 0.1, z: -2.35, vx: Math.sin(a) * 2.4, vz: 2.6, tx: this.rr(-4, 5), tz: this.rr(-0.8, 2.8), face: 0, heat: this.rr(1.2, 3.6), ho: this.rr(0.5, 1.6) });
    }
    this.bump(Math.min(4, (hot ? 0.8 : 2.5) * n) * TUNE.scare, 'fire');
    this.emit(hot ? 'bounce' : 'land', { n });
  }

  // ---- noise ----
  bump(v, src) { this.noise = clamp(this.noise + v, 0, 100); this.damage[src] = (this.damage[src] || 0) + v; }   // damage fades, so the culprit is whoever was loud lately
  stepNoise(dt) {
    const S = this.sources, w = this.win, D = this.deer, g = this.tree.g;
    S.window = w.state === 'open' ? (3.6 + 0.62 * w.n) * clamp(w.age / 2.5, 0.35, 1) * (w.visits === 1 ? 0.75 : 1) : w.state === 'muffled' ? 0.5 : w.state === 'knock' ? 0.6 : 0;
    S.fire = this.santasIn * 1.35;
    S.gift = this.giftsIn * 0.85;
    S.tree = g > 0.25 ? (g - 0.25) * 9 : 0;
    S.roof = D.st === 'stomp' ? (2.6 + 0.9 * D.n) * clamp(D.age / 2, 0.4, 1) : D.st === 'lured' ? 0.4 : 0;
    let sum = 0; for (const id in S) { sum += S[id]; this.damage[id] = (this.damage[id] || 0) * Math.exp(-dt / 14) + S[id] * dt; }
    const calm = (sum < 0.9 ? TUNE.calm * 1.4 : TUNE.calm) + this.mercy * 0.35, net = Math.min((this.rush ? TUNE.capRush : TUNE.cap) * (1 - 0.08 * this.mercy), sum * TUNE.loud * (1 - 0.07 * this.mercy) - calm);   // capped: even total mayhem leaves time to react
    this.rate = net; this.noise = clamp(this.noise + net * dt, 0, 100);
  }
  get giftsIn() { let n = 0; for (const g of this.gifts) if (g.st === 'in' || g.st === 'pop') n++; return n; }

  // ---- 3. presents that multiply ----
  addGift(x, z, fx, fz, c) { this.gifts.push({ id: this.nextId++, st: 'pop', t: 0, fx, fz, x: clamp(x, -5.9, 5.9), z: clamp(z, -1.5, 2.7), life: this.rr(8.5, 11) - 2 * this.k, c: c ?? Math.floor(this.R() * 5) }); }
  stepGifts(dt) {
    this.giftT -= dt * (this.tt / Math.max(1e-6, this.t));
    if (this.giftT <= 0) {
      const inRoom = this.giftsIn; this.giftT = (this.rush ? 10 * TUNE.rush : lerp(...TUNE.gift, this.k)) * this.rr(0.85, 1.15) * (inRoom ? 1.5 : 1);
      if (inRoom < 8) { const n = this.rush ? 2 : 1 + (this.k > 0.62 ? 1 : 0); for (let i = 0; i < n; i++) this.addGift(this.rr(0.5, 4), this.rr(-0.6, 2.4), 4.2, -1.6); this.emit('gift', { n }); if (this.chapter === 3 && !this.green) { this.green = true; this.emit('green'); } if (!this.seen.gift) this.seen.gift = 1; }
    }
    for (let i = this.gifts.length - 1; i >= 0; i--) {
      const g = this.gifts[i]; g.t += dt;
      if (g.st === 'pop' && g.t > 0.55) { g.st = 'in'; g.t = 0; }
      else if (g.st === 'out' && g.t > 1) this.gifts.splice(i, 1);
      else if (g.st === 'in' && g.t > g.life) {
        g.t = 0; g.life = this.rr(8.5, 11) - 2 * this.k;
        if (this.gifts.length < MAX_GIFTS) { for (let q = 0; q < 6; q++) { const a = this.rr(0, 6.28), x = g.x + Math.cos(a) * 1.15, z = g.z + Math.sin(a) * 1.15; if (q === 5 || (x > -5.9 && x < 5.9 && z > -1.5 && z < 2.7 && !BOXES.some(b => inside(b, x, z, 0.35)))) { this.addGift(x, z, g.x, g.z, g.c); break; } } this.bump(1.2 * TUNE.scare, 'gift'); this.emit('split', { x: g.x, z: g.z }); }
      }
    }
  }
  // ---- 4. the tree that will not stop ----
  stepTree(dt) {
    const T = this.tree; if (!T.on) { if (this.tt > CUE.tree) { T.on = true; T.g = 0.12; this.seen.tree = 1; this.emit('treeWakes'); } return; }
    const was = T.g; T.g = Math.min(1, T.g + dt / (this.rush ? 24 * TUNE.rush : lerp(...TUNE.tree, this.k))); sizeTree(T.g); if (was < 0.5 && T.g >= 0.5) this.emit('creak');
  }
  // ---- 5. reindeer on the roof ----
  stepDeer(dt) {
    const D = this.deer; D.t -= dt * (D.visits ? 1 : this.tt / Math.max(1e-6, this.t)); D.age = (D.age || 0) + dt;
    if (D.t > 0) return;
    if (D.st === 'none') { D.st = 'land'; D.t = 1.3; D.visits++; D.n = this.rush ? 5 : Math.min(4, D.visits); this.emit('deerCome', { n: D.n }); if (!this.seen.roof) this.seen.roof = 1; }
    else if (D.st === 'land') { D.st = 'stomp'; D.age = 0; this.bump((1.5 + D.n) * TUNE.scare, 'roof'); this.emit('deerLand', { n: D.n }); }
    else if (D.st === 'lured') { D.st = 'none'; D.t = (this.rush ? 11 * TUNE.rush : lerp(...TUNE.deer, this.k)) * this.rr(0.85, 1.15); this.emit('deerGone'); }
  }
  // ---- 5:00 AM ----
  stepRush() {
    if (this.rush || this.tt < CUE.rush) return; this.rush = true; this.emit('rush');
    if (this.win.state === 'quiet') this.win.t = Math.min(this.win.t, 0.8); this.drop.t = Math.min(this.drop.t, 2); this.giftT = Math.min(this.giftT, 3); this.tree.g = Math.min(1, this.tree.g + 0.12); if (this.deer.st === 'none') this.deer.t = Math.min(this.deer.t, 4.5);
  }

  // ---- the third night ----
  stepStory() {
    const t = this.tt, D = this.deer; if (!this.hat && t >= CUE.hat) { this.hat = true; this.emit('hat'); }
    if (t >= CUE.bare) { this.bare = true; if (D.st === 'none') D.t = Math.min(D.t, 0); }      // the last carrot is gone, and they are on their way
    if (t >= CUE.corner) this.corner();
  }
  corner() {   // 5:40. Everything the night was made of is gone at once; what is left are five things he has kept shut
    const p = this.player, at = L => L.map(o => ({ x: o.x, z: o.z })); this.emit('corner', { santas: at(this.santas), gifts: at(this.gifts) });
    this.stage = 'wake'; this.t = CUE.corner / NIGHT * this.night; this.noise = this.rate = 0; this.sources = {}; this.rush = false; this.bare = true; p.inBed = false; p.path = p.goal = null;
    this.santas = []; this.gifts = [{ id: this.nextId++, st: 'in', t: 0, fx: 0, fz: 0, x: -0.3, z: 1.9, life: 1e9, c: 5 }]; this.hold = { kind: null, n: 0, ids: [] };
    this.win = { state: 'quiet', t: 1e9, n: 7, visits: 9, age: 0 }; this.fire = { fuel: 1, hot: 1 }; this.drop = { t: 1e9, warn: 0, n: 0 }; this.tree.on = true; this.tree.g = clamp(this.tree.g, 0.3, 0.5); sizeTree(this.tree.g); Object.assign(this.deer, { st: 'none', t: 1e9 });
  }
  rouse(id) {
    this.woken[id] = true; const n = Object.keys(this.woken).length;
    if (id === 'window') Object.assign(this.win, { state: 'open', age: 0 }); else if (id === 'tree') { this.tree.g = 1; sizeTree(1); } else if (id === 'fire') this.fire.fuel = 0; else if (id === 'gift') this.gifts[0].open = true; else Object.assign(this.deer, { st: 'stomp', n: 5, age: 0 });
    this.noise = n * 100 / ROUSE.length; this.emit('rouse', { id, n });
  }
  stepWake(dt, inp) {   // the last twenty minutes last three quarters of a real minute
    if (this.noise >= 100) { this.phase = 'awake'; this.emit('awake'); return; }
    this.t += dt * this.night * (1 - CUE.corner / NIGHT) / ROUSE_SEC; this.win.age += dt; this.deer.age = (this.deer.age || 0) + dt; this.movePlayer(dt, inp); if (inp.act) this.act();
    if (this.t >= this.night && this.noise < 100) { this.phase = 'won'; this.emit('won', { loop: true }); }      // the fifth thing counts, even on the last stroke
  }

  // ---- what the HUD should point at: every active problem, always ----
  alerts() {
    if (this.stage === 'wake') return ROUSE.filter(q => !this.woken[q[0]]).map(([id, icon, text]) => ({ id, icon, text, first: true, aid: true }));
    const A = [], w = this.win;
    if (w.state === 'open' || w.state === 'knock') A.push({ id: 'window', icon: 'window', text: 'Close the window!', hot: w.state === 'open', first: this.seen.window === 1 });
    if (this.seen.fire && this.fire.fuel < 0.3) A.push({ id: 'fire', icon: 'log', text: 'Feed the fire!', hot: this.fire.fuel <= 0, first: this.seen.fire !== 2, fuel: this.fire.fuel });
    const g = this.giftsIn, h = this.hold, D = this.deer;
    if (g) A.push({ id: 'gift', icon: 'gift', text: 'Throw them out!', n: g, hot: g >= 3, first: this.seen.gift === 1 });
    if (this.tree.g > 0.25 || (this.seen.tree === 1 && this.tree.on)) A.push({ id: 'tree', icon: 'snip', text: 'Trim the tree!', hot: this.tree.g > 0.55, first: this.seen.tree === 1 });
    if (D.st === 'stomp' || D.st === 'land') { A.push({ id: 'roof', icon: 'deer', text: 'They want carrots!', n: D.n > 1 ? D.n : 0, hot: D.st === 'stomp', first: this.seen.roof === 1 }); if (!h.n) A.push({ id: 'basket', icon: 'carrot', text: 'Take a carrot', first: this.seen.roof === 1, aid: true }); }
    if (h.n) A.push({ id: 'door', icon: h.kind === 'gift' ? 'gift' : 'carrot', text: 'Throw it out!', n: h.n > 1 ? h.n : 0, first: true, aid: true });
    return A;
  }

  step(dt, inp = {}) {
    if (this.phase !== 'play') return;
    if (this.stage === 'wake') { this.stepWake(dt, inp); return; }
    this.t += dt;
    this.movePlayer(dt, inp); if (inp.act) this.act(); if (this.stage === 'wake') return;
    this.stepRush(); this.stepWindow(dt); this.stepSantas(dt); this.stepGifts(dt); this.stepTree(dt); this.stepDeer(dt); this.stepNoise(dt);
    if (this.noise >= 100) { this.phase = 'lost'; this.emit('lost'); return; }
    if (this.chapter === 3) this.stepStory();
    else if (this.t >= this.night) { this.phase = 'won'; this.emit('won'); }
  }
  culprit() { let b = 'window', v = -1; for (const id in this.damage) if (this.damage[id] > v) { v = this.damage[id]; b = id; } return b; }
}
