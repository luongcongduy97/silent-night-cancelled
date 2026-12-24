// Small physics for the view: springs, hinges, tumbling boxes and rolling balls. No three.js in here, so Node can check it (tools/physics.mjs).
// Everything is integrated in steps of at most 1/120 s (semi-implicit Euler), so 60 Hz, 144 Hz and a slow 10 fps frame all move the same way. The rules of the game never read any of this.
export const H = 1 / 120;
export const steps = dt => Math.max(1, Math.min(14, Math.ceil(dt / H - 1e-6)));
const cl = (v, a, b) => v < a ? a : v > b ? b : v;

export class Spring {   // k stiffness, c damping (critical at 2 sqrt k); kick() is an impulse
  constructor(k = 160, c = 12, x = 0) { this.k = k; this.c = c; this.x = x; this.v = 0; this.to = x; }
  kick(v) { this.v += v; return this; }
  set(x) { this.x = this.to = x; this.v = 0; return this; }
  step(dt, to = this.to, lim = 1e9) { this.to = to; const n = steps(dt), h = Math.min(dt, 0.12) / n; for (let i = 0; i < n; i++) { this.v += (-(this.x - to) * this.k - this.v * this.c) * h; this.x += this.v * h; } if (this.x > lim) { this.x = lim; this.v = Math.min(0, this.v); } else if (this.x < -lim) { this.x = -lim; this.v = Math.max(0, this.v); } return this.x; }
}

export class Hinge {   // a door or a sash: pushed by a torque, bounces off its frame (0) and off its stop (max)
  constructor(max, o = {}) { this.max = max; this.a = 0; this.v = 0; this.k = o.k ?? 60; this.c = o.c ?? 5; this.e = o.e ?? 0.3; this.hit = 0; }
  step(dt, to, push = 0) { this.hit = 0; const n = steps(dt), h = Math.min(dt, 0.12) / n; for (let i = 0; i < n; i++) { this.v += ((to - this.a) * this.k - this.v * this.c + push) * h; this.a += this.v * h; if (this.a < 0) { this.a = 0; if (this.v < 0) { this.hit = Math.max(this.hit, -this.v); this.v *= -this.e; if (this.v < 0.12) this.v = 0; } } else if (this.a > this.max) { this.a = this.max; if (this.v > 0) this.v *= -this.e; } } return this.a; }
}

export class Drag {   // something soft on top of something that moves (a hat, a tower of presents): lags behind, overshoots, settles. World-space input, answer in world x / z
  constructor(k = 90, c = 7, gain = 0.05) { this.k = k; this.c = c; this.g = gain; this.x = this.z = this.vx = this.vz = 0; this.p = null; this.ux = this.uz = 0; }
  clear() { this.p = null; this.x = this.z = this.vx = this.vz = this.ux = this.uz = 0; }
  kick(x, z) { this.vx += x; this.vz += z; }
  step(dt, px, pz, lim = 0.5) {
    if (dt <= 0) return; if (!this.p) { this.p = [px, pz]; return; }
    let ux = (px - this.p[0]) / dt, uz = (pz - this.p[1]) / dt; this.p[0] = px; this.p[1] = pz; const s = Math.hypot(ux, uz); if (s > 14) { ux = this.ux; uz = this.uz; }   // a jump cut is not a movement
    const w = 1 - Math.exp(-dt * 22), ox = this.ux, oz = this.uz; this.ux += (ux - ox) * w; this.uz += (uz - oz) * w;
    this.vx -= (this.ux - ox) * this.g * 26; this.vz -= (this.uz - oz) * this.g * 26;     // change of speed: a push the other way
    const tx = -this.ux * this.g, tz = -this.uz * this.g, n = steps(dt), h = Math.min(dt, 0.12) / n;       // steady speed: trails behind
    for (let i = 0; i < n; i++) { this.vx += ((tx - this.x) * this.k - this.vx * this.c) * h; this.vz += ((tz - this.z) * this.k - this.vz * this.c) * h; this.x += this.vx * h; this.z += this.vz * h; }
    const l = Math.hypot(this.x, this.z); if (l > lim) { this.x *= lim / l; this.z *= lim / l; this.vx *= 0.6; this.vz *= 0.6; }
  }
}

// ---- rigid bodies ----
const turn = (q, wx, wy, wz, h) => { const [x, y, z, w] = q, k = h * 0.5; q[0] = x + k * (wx * w + wy * z - wz * y); q[1] = y + k * (wy * w + wz * x - wx * z); q[2] = z + k * (wz * w + wx * y - wy * x); q[3] = w - k * (wx * x + wy * y + wz * z); const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; q[0] /= l; q[1] /= l; q[2] /= l; q[3] /= l; };
const CORNERS = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z])));
// One body: a ball (r) or a box (hx, hy, hz; r is then the size its neighbours feel). e bounce, mu grip, air drag, sink: how deep it settles into the snow
export const body = o => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, q: [0, 0, 0, 1], r: 0.1, box: null, m: 1, e: 0.4, mu: 0.5, air: 0.05, g: 13, sink: 0, t: 0, life: 1e9, rest: 0, sleep: false, hits: 0, ...o });
export class World {
  // ground(x, z) -> height; walls(b): pushes a body out of whatever stands around; onHit(body, speed): the first touch and every hard one after it
  constructor(ground, walls, onHit) { this.ground = ground; this.walls = walls || (() => { }); this.onHit = onHit || (() => { }); this.L = []; }
  add(o) { const b = body(o); this.L.push(b); return b; }
  clear() { this.L.length = 0; }
  drop(b) { const i = this.L.indexOf(b); if (i >= 0) this.L.splice(i, 1); }
  // actors: [{ x, y, z, r, h, vx, vz }], upright cylinders that shove bodies about
  step(dt, actors = []) {
    const n = steps(dt), h = Math.min(dt, 0.12) / n, L = this.L;
    for (const b of L) b.t += dt; for (let i = L.length - 1; i >= 0; i--) if (L[i].t > L[i].life) L.splice(i, 1);
    for (let s = 0; s < n; s++) { for (const b of L) if (!b.sleep && b.t >= 0) this.move(b, h); this.pairs(); for (const a of actors) this.shove(a); }
  }
  move(b, h) {
    b.vy -= b.g * h; const k = 1 / (1 + b.air * Math.hypot(b.vx, b.vy, b.vz) * h); b.vx *= k; b.vy *= k; b.vz *= k;        // quadratic drag, implicit: never overshoots
    b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; turn(b.q, b.wx, b.wy, b.wz, h); this.walls(b); const g = this.ground(b.x, b.z) - b.sink;
    const on = b.box ? this.boxFloor(b, g) : this.ballFloor(b, g, h);
    if (on && b.vx * b.vx + b.vy * b.vy + b.vz * b.vz < 0.03 && (b.wx * b.wx + b.wy * b.wy + b.wz * b.wz) * b.r * b.r < 0.03) { b.rest += h; if (b.rest > 0.35) { b.sleep = true; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; } } else b.rest = 0;
  }
  touch(b, v) { if (!b.hits || v > 1.6) { this.onHit(b, v); b.hits++; } }
  ballFloor(b, g, h) {
    if (b.y - b.r > g) return false; b.y = g + b.r; const v = -b.vy; if (v > 0) { if (v > 0.5) this.touch(b, v); b.vy = v > 0.55 ? v * b.e : 0; }
    const sx = b.vx + b.wz * b.r, sz = b.vz - b.wx * b.r, grip = Math.min(1, b.mu * 9 * h * (v > 0.55 ? 8 : 1));          // slip at the contact turns into roll
    b.vx -= sx * grip * 0.29; b.vz -= sz * grip * 0.29; b.wz -= sx * grip * 0.71 / b.r; b.wx += sz * grip * 0.71 / b.r; const roll = Math.exp(-b.mu * 1.5 * h); b.vx *= roll; b.vz *= roll; b.wx *= roll; b.wz *= roll; b.wy *= Math.exp(-3 * h); return true;
  }
  boxFloor(b, g) {   // each corner that is under the ground gets its own push and its own grip, so a present lands on an edge, topples and lies flat
    const [X, Y, Z, W] = b.q, [hx, hy, hz] = b.box, R = [1 - 2 * (Y * Y + Z * Z), 2 * (X * Y - Z * W), 2 * (X * Z + Y * W), 2 * (X * Y + Z * W), 1 - 2 * (X * X + Z * Z), 2 * (Y * Z - X * W), 2 * (X * Z - Y * W), 2 * (Y * Z + X * W), 1 - 2 * (X * X + Y * Y)], ii = 1 / (0.67 * (hx * hx + hy * hy + hz * hz) / 3 * b.m), im = 1 / b.m; let deep = 0, hit = 0;
    for (const [a, c, d] of CORNERS) {
      const lx = a * hx, ly = c * hy, lz = d * hz, px = R[0] * lx + R[1] * ly + R[2] * lz, py = R[3] * lx + R[4] * ly + R[5] * lz, pz = R[6] * lx + R[7] * ly + R[8] * lz, pen = g - (b.y + py); if (pen <= 0) continue; if (pen > deep) deep = pen;
      const ux = b.vx + b.wy * pz - b.wz * py, uy = b.vy + b.wz * px - b.wx * pz, uz = b.vz + b.wx * py - b.wy * px; if (uy >= 0) continue; if (-uy > hit) hit = -uy;
      const j = -uy * (1 + (uy < -1.2 ? b.e : 0)) / (im + ii * (px * px + pz * pz)), us = Math.hypot(ux, uz), f = us > 1e-5 ? Math.min(b.mu * j, us / (im + ii * (px * px + py * py + pz * pz))) / us : 0, jx = -ux * f, jz = -uz * f;
      b.vx += jx * im; b.vy += j * im; b.vz += jz * im; b.wx += ii * (py * jz - pz * j); b.wy += ii * (pz * jx - px * jz); b.wz += ii * (px * j - py * jx);
    }
    if (!deep) return false; if (hit > 0.5) this.touch(b, hit); b.y += Math.max(0, deep - 0.002) * 0.35; const s = 0.994; b.wx *= s; b.wy *= s * 0.99; b.wz *= s; b.vx *= s; b.vz *= s; return true;
  }
  pairs() {
    const L = this.L; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j]; if ((a.sleep && b.sleep) || a.t < 0 || b.t < 0) continue; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, R = a.r + b.r, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= R * R || d2 < 1e-9) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, t = a.m + b.m, push = (R - d) * 0.45, wa = b.m / t, wb = a.m / t; a.x -= nx * push * wa; a.y -= ny * push * wa; a.z -= nz * push * wa; b.x += nx * push * wb; b.y += ny * push * wb; b.z += nz * push * wb;
      const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny + (b.vz - a.vz) * nz; if (v < 0) { const q = -(1 + Math.min(a.e, b.e)) * v; a.vx -= nx * q * wa; a.vy -= ny * q * wa; a.vz -= nz * q * wa; b.vx += nx * q * wb; b.vy += ny * q * wb; b.vz += nz * q * wb; if (q > 0.6) { a.sleep = b.sleep = false; a.rest = b.rest = 0; a.wx += nz * q * 0.8; a.wz -= nx * q * 0.8; b.wx -= nz * q * 0.8; b.wz += nx * q * 0.8; } }
      if (push > 0.02) a.sleep = b.sleep = false; for (const c of [a, b]) if (c.sleep) c.vx = c.vy = c.vz = c.wx = c.wy = c.wz = 0;   // a gentle nudge does not wake a sleeper, and is not saved up for later
    }
  }
  shove(a) {
    for (const b of this.L) { if (b.t < 0 || b.y - b.r > a.y + a.h || b.y + b.r < a.y) continue; const dx = b.x - a.x, dz = b.z - a.z, R = a.r + b.r, d2 = dx * dx + dz * dz; if (d2 >= R * R || d2 < 1e-9) continue; const d = Math.sqrt(d2), nx = dx / d, nz = dz / d; b.x += nx * (R - d) * 0.6; b.z += nz * (R - d) * 0.6; b.sleep = false; b.rest = 0;
      const v = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; if (v < 0) { const q = -v * (1 + b.e); b.vx += nx * q; b.vz += nz * q; if (q > 1) b.vy += Math.min(2.4, q * 0.35); } }
  }
}
// pushes a body out of upright boxes { x0, x1, z0, z1, y1 } the short way
export function outOf(b, x0, x1, z0, z1, y1) {
  const r = b.r; if (b.x <= x0 - r || b.x >= x1 + r || b.z <= z0 - r || b.z >= z1 + r || b.y - r >= y1) return; const l = b.x - x0 + r, R = x1 + r - b.x, u = b.z - z0 + r, d = z1 + r - b.z, t = y1 + r - b.y, m = Math.min(l, R, u, d, t), e = -b.e;
  if (m === t) { b.y = y1 + r; if (b.vy < 0) b.vy *= e; } else if (m === l) { b.x = x0 - r; if (b.vx > 0) b.vx *= e; } else if (m === R) { b.x = x1 + r; if (b.vx < 0) b.vx *= e; } else if (m === u) { b.z = z0 - r; if (b.vz > 0) b.vz *= e; } else { b.z = z1 + r; if (b.vz < 0) b.vz *= e; }
}
// smooth random signal, -1..1: candle light, wind and camera shake (never a plain sine, so nothing pulses)
const h1 = n => { const s = Math.sin(n * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
export const wob = (t, seed = 0) => { const i = Math.floor(t), f = t - i, k = f * f * (3 - 2 * f), a = h1(i + seed * 57.3); return a + (h1(i + 1 + seed * 57.3) - a) * k; };
export const wob2 = (t, seed = 0) => wob(t, seed) * 0.65 + wob(t * 2.7 + 9, seed + 3) * 0.35;
export { cl };
