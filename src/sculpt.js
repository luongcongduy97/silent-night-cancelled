// Sculpting kit. Soft bodies are signed distance fields: lumps melt into each other, then get one smooth skin (surface nets + a few Newton steps onto the exact surface).
// Everything that is sewn, turned or bent (belts, ribbons, scarves, candlesticks, antlers) is a grid swept along a path. Crevices are darkened from the same fields.
import * as THREE from 'three';
import { TAU, cl, lerp, put, smooth, tint } from './kit.js';
const V3 = THREE.Vector3, { abs, atan2, ceil, cos, exp, floor, hypot, max, min, pow, round, sign, sin, sqrt, PI } = Math;
export const spow = (v, p) => sign(v) * pow(abs(v), p);
const hs = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); const q = (u, v) => lerp(hs(i, j + u, k + v), hs(i + 1, j + u, k + v), a); return lerp(lerp(q(0, 0), q(1, 0), b), lerp(q(0, 1), q(1, 1), b), c); };
export const rand = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };   // repeatable dice for set dressing

// ---- fields: { f(x, y, z) -> distance, b: [x0, y0, z0, x1, y1, z1] } ----
const inv = (x, y, z) => x || y || z ? new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x, y, z)).elements : null;
const around = (x, y, z, r) => [x - r, y - r, z - r, x + r, y + r, z + r];
const local = (cx, cy, cz, m, f) => m ? (x, y, z) => { x -= cx; y -= cy; z -= cz; return f(m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z); } : (x, y, z) => f(x - cx, y - cy, z - cz);
export const egg = (cx, cy, cz, rx, ry = rx, rz = rx, ax = 0, ay = 0, az = 0) => { const m = inv(ax, ay, az), lo = min(rx, ry, rz), R = max(rx, ry, rz); return { f: local(cx, cy, cz, m, (x, y, z) => { x /= rx; y /= ry; z /= rz; const k = sqrt(x * x + y * y + z * z); x /= rx; y /= ry; z /= rz; const q = sqrt(x * x + y * y + z * z); return q < 1e-6 ? -lo : k * (k - 1) / q; }), b: m ? around(cx, cy, cz, R) : [cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz] }; };
export const rod = (ax, ay, az, bx, by, bz, ra, rb = ra) => { const dx = bx - ax, dy = by - ay, dz = bz - az, L = dx * dx + dy * dy + dz * dz || 1e-9; return { f: (x, y, z) => { x -= ax; y -= ay; z -= az; const t = cl((x * dx + y * dy + z * dz) / L, 0, 1); x -= dx * t; y -= dy * t; z -= dz * t; return sqrt(x * x + y * y + z * z) - ra - (rb - ra) * t; }, b: [min(ax - ra, bx - rb), min(ay - ra, by - rb), min(az - ra, bz - rb), max(ax + ra, bx + rb), max(ay + ra, by + rb), max(az + ra, bz + rb)] }; };
export const chain = (k, ...p) => melt(k, ...p.slice(1).map((q, i) => rod(...p[i].slice(0, 3), ...q.slice(0, 3), p[i][3], q[3])));   // bent limb through [x, y, z, r] points
export const hoop = (cx, cy, cz, R, r, ax = 0, ay = 0, az = 0, ex = 1, ez = 1, sy = 1) => { const O = R * max(ex, ez) + r * max(1, sy); return { f: local(cx, cy, cz, inv(ax, ay, az), (x, y, z) => { const q = (sqrt(x * x / (ex * ex) + z * z / (ez * ez)) - R) * min(ex, ez); y /= sy; return (sqrt(q * q + y * y) - r) * min(1, sy); }), b: around(cx, cy, cz, O) }; };
export const slab = (cx, cy, cz, hx, hy, hz, r = 0.02, ax = 0, ay = 0, az = 0) => { const m = inv(ax, ay, az); return { f: local(cx, cy, cz, m, (x, y, z) => { x = abs(x) - hx + r; y = abs(y) - hy + r; z = abs(z) - hz + r; const a = max(x, 0), b = max(y, 0), c = max(z, 0); return sqrt(a * a + b * b + c * c) + min(max(x, y, z), 0) - r; }), b: m ? around(cx, cy, cz, hypot(hx, hy, hz)) : [cx - hx, cy - hy, cz - hz, cx + hx, cy + hy, cz + hz] }; };
const smin = (a, b, k) => { const h = cl(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); };
export const melt = (k, ...n) => { const F = n.map(q => q.f), g = k * 0.25; return { f: (x, y, z) => { let d = F[0](x, y, z); for (let i = 1; i < F.length; i++) d = smin(d, F[i](x, y, z), k); return d; }, b: [0, 1, 2, 3, 4, 5].map(i => i < 3 ? min(...n.map(q => q.b[i])) - g : max(...n.map(q => q.b[i])) + g) }; };
export const carve = (k, a, ...n) => ({ f: (x, y, z) => { let d = a.f(x, y, z); for (const q of n) d = -smin(-d, q.f(x, y, z), k); return d; }, b: a.b });
export const clip = (k, a, q) => ({ f: (x, y, z) => -smin(-a.f(x, y, z), -q(x, y, z), k), b: a.b });       // keep where q(x, y, z) < 0
export const rough = (n, amp, fn) => ({ f: (x, y, z) => n.f(x, y, z) - amp * fn(x, y, z), b: n.b.map((v, i) => i < 3 ? v - amp : v + amp) });
export const mirror = n => ({ f: (x, y, z) => n.f(abs(x), y, z), b: [-n.b[3], n.b[1], n.b[2], n.b[3], n.b[4], n.b[5]] });
export const fluff = (s = 1, sd = 0) => (x, y, z) => { return sin(x * 47 * s + y * 13 + sd) * sin(y * 47 * s - z * 15 + sd * 2) * sin(z * 47 * s + x * 11) * 0.75 + 0.2 * sin((x + z) * 29 * s + sd); };

export const DETAIL = { k: 1.1 };      // size of the skin's cells: larger on phones
const _n = [0, 0, 0];
const grad = (f, x, y, z) => { const e = 0.004, a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = sqrt(a * a + b * b + c * c) || 1; _n[0] = a / l; _n[1] = b / l; _n[2] = c / l; return _n; };
const EDGE = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
export function skin(n, s = 0.035) {   // naive surface nets; blocks of cells far from the surface are skipped
  s *= DETAIL.k; const f = n.f, p = s * 1.7, x0 = n.b[0] - p, y0 = n.b[1] - p, z0 = n.b[2] - p, nx = ceil((n.b[3] + p - x0) / s) + 1, ny = ceil((n.b[4] + p - y0) / s) + 1, nz = ceil((n.b[5] + p - z0) / s) + 1, F = new Float32Array(nx * ny * nz), B = 5, hd = s * (B - 1) / 2, far = hd * 1.7321 * 1.4 + s;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const d = f(x0 + i * s + hd, y0 + j * s + hd, z0 + k * s + hd), K = min(nz, k + B), J = min(ny, j + B), I = min(nx, i + B), on = abs(d) < far;
    for (let c = k; c < K; c++) for (let b = j; b < J; b++) for (let a = i, q = i + nx * (b + ny * c); a < I; a++, q++) F[q] = on ? f(x0 + a * s, y0 + b * s, z0 + c * s) : d;
  }
  const V = new Int32Array(F.length).fill(-1), P = [], N = [], I = [], sy = nx, sz = nx * ny, O = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0, q = nx * (j + ny * k); i < nx - 1; i++, q++) {
    let m = 0; for (let e = 0; e < 8; e++) if (F[q + O[e]] < 0) m++; if (!m || m === 8) continue; let x = 0, y = 0, z = 0, c = 0;
    for (let e = 0; e < 24; e += 2) { const a = EDGE[e], b = EDGE[e + 1], u = F[q + O[a]], v = F[q + O[b]]; if (u < 0 === v < 0) continue; const t = u / (u - v); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++; }
    let X = x0 + (i + x / c) * s, Y = y0 + (j + y / c) * s, Z = z0 + (k + z / c) * s; for (let e = 0; e < 2; e++) { const d = cl(f(X, Y, Z), -s, s), g = grad(f, X, Y, Z); X -= g[0] * d; Y -= g[1] * d; Z -= g[2] * d; }
    const g = grad(f, X, Y, Z); V[q] = P.length / 3; P.push(X, Y, Z); N.push(g[0], g[1], g[2]);
  }
  const quad = (a, b, c, d) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; const D = (i, j) => (P[i * 3] - P[j * 3]) ** 2 + (P[i * 3 + 1] - P[j * 3 + 1]) ** 2 + (P[i * 3 + 2] - P[j * 3 + 2]) ** 2; if (D(a, c) < D(b, d)) I.push(a, b, c, a, c, d); else I.push(a, b, d, b, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1, q = 1 + nx * (j + ny * k); i < nx - 1; i++, q++) {
    const a = F[q] < 0; for (const [d, u, w] of [[1, sy, sz], [sy, sz, 1], [sz, 1, sy]]) { if (a === F[q + d] < 0) continue; const A = V[q], b = V[q - u], c = V[q - u - w], e = V[q - w]; if (a) quad(A, b, c, e); else quad(A, e, c, b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
// crevice shading: how much of the space just above the surface is taken up by f. Warm, so skin and cloth do not go grey.
export function shade(g, f, k = 1, R = [0.03, 0.08, 0.19]) {
  const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
  for (let i = 0; i < p.count; i++) { let o = 0; const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = n.getX(i), b = n.getY(i), e = n.getZ(i); for (const r of R) o += cl(1 - f(x + a * r, y + b * r, z + e * r) / r, 0, 1); o = min(1, o / R.length * k); c.setXYZ(i, c.getX(i) * (1 - 0.62 * o), c.getY(i) * (1 - 0.74 * o), c.getZ(i) * (1 - 0.72 * o)); }
  return g;
}

// ---- grids: swept, turned and wrapped surfaces; fn(u, v) -> [x, y, z, pattern u, pattern v] ----
export function grid(nu, nv, fn, wu = false, wv = false) {
  const P = [], Q = [], I = [], W = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = fn(i / nu, j / nv, i, j); P.push(q[0], q[1], q[2]); Q.push(q[3] || 0, q[4] || 0); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I); g.computeVertexNormals();
  const n = g.attributes.normal, sew = (a, b) => { const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); };
  if (wu) for (let j = 0; j <= nv; j++) sew(j * W, j * W + nu); if (wv) for (let i = 0; i <= nu; i++) sew(i, nv * W + i); return g;
}
export function out(g) { const p = g.attributes.position, I = g.index.array; let v = 0; const a = new V3(), b = new V3(), c = new V3(); for (let i = 0; i < I.length; i += 3) { a.fromBufferAttribute(p, I[i]); b.fromBufferAttribute(p, I[i + 1]); c.fromBufferAttribute(p, I[i + 2]); v += a.dot(b.cross(c)); } return v < 0 ? turn(g) : g; }   // closed shapes face outward
export function turn(g) { const I = g.index.array, n = g.attributes.normal.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } for (let i = 0; i < n.length; i++) n[i] = -n[i]; return g; }
export function facing(g, x, y, z) { const n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i++) s += n.getX(i) * x + n.getY(i) * y + n.getZ(i) * z; return s < 0 ? turn(g) : g; }      // open sheets look this way
const path = (p, closed) => p.getPointAt ? p : new THREE.CatmullRomCurve3(p.map(q => new V3(q[0], q[1], q[2])), closed);
export function tube(pts, r, nv = 16, nu = 8, o = {}) {   // r: number or (v, angle) -> radius; round ends unless closed or open
  const cv = path(pts, o.closed), T = [], E = o.closed || o.open ? 0 : 3, tn = new V3(), fr = cv.computeFrenetFrames(nv, !!o.closed), L = cv.getLength(), R = typeof r === 'function' ? r : () => r;
  for (let i = E; i > 0; i--) T.push([0, i / E]); for (let i = 0; i <= nv; i++) T.push([i / nv, 0]); for (let i = 1; i <= E; i++) T.push([1, -i / E]);
  return out(grid(nu, T.length - 1, (u, _, i, j) => { const [t, e] = T[j], a = u * TAU, h = abs(e) * PI / 2, q = R(t, a) * cos(h), k = min(nv, round(t * nv)), p = cv.getPointAt(t), N = fr.normals[k], B = fr.binormals[k]; cv.getTangentAt(t, tn); const c = cos(a) * q, s = sin(a) * q, d = -sign(e) * R(t, 0) * sin(h) * (o.end ?? 1); return [p.x + N.x * c + B.x * s + tn.x * d, p.y + N.y * c + B.y * s + tn.y * d, p.z + N.z * c + B.z * s + tn.z * d, (o.qu || 1) * (o.swap ? t * L : u), (o.qv || 1) * (o.swap ? u : t * L)]; }, true, !!o.closed));
}
export function strap(pts, side, w, th, nv = 14, o = {}) {   // flat ribbon with a little body; side: the direction of its width (vector or v -> vector)
  const cv = path(pts, o.closed), L = cv.getLength(), W = typeof w === 'function' ? w : () => w, S = typeof side === 'function' ? side : () => side, t = new V3(), s = new V3(), n = new V3(), E = o.closed ? 0 : 1, nu = o.nu || 8;
  return out(grid(nu, nv + 2 * E, (u, _, i, j) => { const v = cl((j - E) / nv, 0, 1), end = E && (j === 0 || j === nv + 2) ? 0 : 1, a = u * TAU, p = cv.getPointAt(v), d = S(v); cv.getTangentAt(v, t); s.set(d[0], d[1], d[2]).addScaledVector(t, -(d[0] * t.x + d[1] * t.y + d[2] * t.z)).normalize(); n.crossVectors(t, s); const q = spow(cos(a), 0.6) * W(v) * (end || 0.9), h = spow(sin(a), 0.7) * th * end; return [p.x + s.x * q + n.x * h, p.y + s.y * q + n.y * h, p.z + s.z * q + n.z * h, (o.qu || 1) * spow(cos(a), 0.6) * W(v), (o.qv || 1) * v * L]; }, true, !!o.closed));
}
export const lathe = (pf, seg = 28, o = {}) => out(grid(seg, pf.length - 1, (u, v, i, j) => { const a = u * TAU, [r, y] = pf[j], k = o.warp ? o.warp(a, y, r) : 1; return [sin(a) * r * k, y, cos(a) * r * k, u * (o.qu || 1), y * (o.qv || 1)]; }, true));   // repeat a profile point for a crisp edge
export const reach = (n, a, y, cx = 0, cz = 0, far = 1.6) => { let r = far; const x = sin(a), z = cos(a); for (let i = 0; i < 48; i++) { const d = n.f(cx + x * r, y, cz + z * r); if (d < 0.0008) break; r -= d * 0.85; if (r < 0) return 0; } return r; };   // how far out the skin is at a heading (0 = front) and height
export function hug(n, y, h, t, o = {}) {   // closed band that lies on a body: belts, collars, scarves
  const Y = typeof y === 'function' ? y : () => y, H = typeof h === 'function' ? h : () => h, { cx = 0, cz = 0, gap = 0, seg = 44, sec = 10, sq = 0.75 } = o;
  return out(grid(sec, seg, (u, v) => { const a = v * TAU, f = u * TAU, s = spow(sin(f), sq) * H(a), q = Y(a) + s, r = reach(n, a, q, cx, cz) * 0.85 + reach(n, a, Y(a), cx, cz) * 0.15 + gap + spow(cos(f), sq) * t + (o.fold ? o.fold(a, sin(f), cos(f)) : 0); return [cx + sin(a) * r, q, cz + cos(a) * r, u * (o.qu || 4), v * (o.qv || 40)]; }, true, true));
}
export function plate(pts, depth, bev = 0.02, hole, seg = 2) {   // cut-out with bevelled edges: stars, buckles, fretwork
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); if (hole) s.holes.push(new THREE.Path(hole.map(p => new THREE.Vector2(p[0], p[1])))); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: seg, curveSegments: 6 }); g.translate(0, 0, -depth / 2); g.deleteAttribute('uv'); return g;
}
export const starPts = (n, R, r, a0 = PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i / n * PI, q = i % 2 ? r : R; return [cos(a) * q, sin(a) * q]; });
export function lump(r, sd = 0, k = 0.17, d = 1) { const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, q = r * (1 + k * (noise(x * 1.6 + sd, y * 1.6, z * 1.6 + 5) * 2 - 1)); p.setXYZ(i, x * q, y * q, z * q); } g.deleteAttribute('uv'); g.computeVertexNormals(); return g; }   // chipped lump: coal, ember
// holly leaf, tip towards +y, lying in the xy plane
export const holly = (L, c = '#2f7a46') => { const g = grid(6, 12, (u, v) => { const t = u * 2 - 1, w = L * 0.34 * pow(sin(PI * pow(v, 0.85)), 0.7) * (1 + 0.42 * abs(sin(v * PI * 3.5))) + 0.002; return [t * w, v * L, L * (0.16 * t * t - 0.12 * v * v), u, v]; }); return tint(g, c); };

// ---- evergreens: branches are crossed strips of needles, lit like one soft volume ----
const UP = new V3(0, 1, 0);
export class Needles {   // every strip carries (needle count along, -1..1 across): the leaf material cuts it into needles
  constructor(sd = 7, pitch = 0.036) { this.P = []; this.C = []; this.I = []; this.Q = []; this.M = []; this.R = rand(sd); this.pitch = pitch; }
  strip(pts, side, ws, c0, c1, tip) { const b = this.P.length / 3, n = pts.length, c = new THREE.Color(); let u = this.R(); for (let k = 0; k < n; k++) { const w = ws[k]; if (k) u += pts[k].distanceTo(pts[k - 1]) / this.pitch; c.copy(c0).lerp(c1, k / (n - 1)); if (tip) c.lerp(tip, 0.6 * smooth(0.55, 1, k / (n - 1))); for (const s of [-1, 1]) { this.P.push(pts[k].x + side.x * s * w, pts[k].y + side.y * s * w, pts[k].z + side.z * s * w); this.C.push(c.r, c.g, c.b); this.Q.push(u, s); this.M.push(18); } } for (let k = 0; k < n - 1; k++) { const a = b + k * 2; this.I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  sprig(o, d, L, w, droop, c0, c1, tip, S = 6) { const p = [], ws = [], a = new V3().crossVectors(d, UP).normalize(), b = new V3().crossVectors(d, a).normalize(); for (let k = 0; k <= S; k++) { const t = k / S; p.push(o.clone().addScaledVector(d, L * t).add(new V3(0, -droop * t * t, 0))); ws.push(w * (1.05 - 0.75 * t * t)); } this.strip(p, a, ws, c0, c1, tip); this.strip(p, b.multiplyScalar(0.8).addScaledVector(a, 0.35).normalize(), ws, c0, c1, tip); }
  // one ring of drooping boughs around the trunk
  tier(y, r, h, n, dark, mid, tip, o = {}) {
    const R = this.R, cd = new THREE.Color(dark), cm = new THREE.Color(mid), ct = new THREE.Color(tip), w0 = o.w || 0.09;
    for (let q = 0; q < n; q++) {
      const a = (q + R() * 0.5) / n * TAU + (o.a0 || 0), f = new V3(cos(a), 0, sin(a)), s = new V3(-f.z, 0, f.x), l = r * (0.84 + 0.24 * R()), c1 = cm.clone().lerp(cd, R() * 0.45), at = t => new V3(f.x * l * t, y + h * (0.62 - 0.72 * t - 0.28 * t * t + 0.16 * sin(PI * t)), f.z * l * t), p = [], ws = [];
      const K = o.K || 7; for (let k = 0; k <= K; k++) { p.push(at(k / K)); ws.push(w0 * 1.5 * (1 - 0.55 * k / K)); } this.strip(p, s, ws, cd, c1, ct); this.strip(p, new V3(0, 1, 0).addScaledVector(s, 0.2).normalize(), ws, cd, c1, ct);
      for (const t of o.twigs || [0.35, 0.52, 0.68, 0.84]) for (const g of [-1, 1]) this.sprig(at(t), f.clone().multiplyScalar(0.78).addScaledVector(s, g * 0.66).add(new V3(0, -0.14, 0)).normalize(), (0.5 - 0.24 * t) * min(r, 0.95) + 0.05, w0, 0.05, cd.clone().lerp(cm, 0.35), c1, ct, o.S || 5);
      this.sprig(at(1), f.clone().add(new V3(0, -0.22, 0)).normalize(), w0 * 1.6, w0 * 0.8, 0.03, c1, c1, ct, 4);
    }
  }
  add(g, c) { const p = g.attributes.position, b = this.P.length / 3; c = new THREE.Color(c); for (let i = 0; i < p.count; i++) { this.P.push(p.getX(i), p.getY(i), p.getZ(i)); this.C.push(c.r, c.g, c.b); this.Q.push(0, 0); this.M.push(0); } for (const i of g.index.array) this.I.push(b + i); g.dispose(); }
  build(nrm, m) { const g = new THREE.BufferGeometry(), p = this.P, N = new Float32Array(p.length); for (let i = 0; i < p.length; i += 3) { const q = nrm(p[i], p[i + 1], p[i + 2]), l = hypot(...q) || 1; N[i] = q[0] / l; N[i + 1] = q[1] / l; N[i + 2] = q[2] / l; } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(this.Q, 2)); const A = new Uint8Array(this.M.length * 4); this.M.forEach((id, i) => A.set([204, 0, 115, id], i * 4)); g.setAttribute('aM', new THREE.BufferAttribute(A, 4, true)); g.setIndex(this.I); return g; }
}

function bury(g, solids) {   // throws away what can never be seen: triangles that lie inside another lump of the same part
  if (!g.index || !solids.length) return; const p = g.attributes.position, n = p.count, H = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); for (const { f, b } of solids) if (x > b[0] && x < b[3] && y > b[1] && y < b[4] && z > b[2] && z < b[5] && f(x, y, z) < -0.012) { H[i] = 1; break; } }
  const I = g.index.array, K = [], id = new Int32Array(n).fill(-1), keep = []; for (let i = 0; i < I.length; i += 3) if (!(H[I[i]] && H[I[i + 1]] && H[I[i + 2]])) for (let e = 0; e < 3; e++) { const v = I[i + e]; if (id[v] < 0) { id[v] = keep.length; keep.push(v); } K.push(id[v]); }
  if (keep.length === n) return; for (const k in g.attributes) { const a = g.attributes[k], S = a.itemSize, A = new a.array.constructor(keep.length * S); keep.forEach((v, i) => { for (let e = 0; e < S; e++) A[i * S + e] = a.array[v * S + e]; }); g.setAttribute(k, new THREE.BufferAttribute(A, S, a.normalized)); } g.setIndex(K);
}

// ---- figures: every lump belongs to a part (torso, head, arm...). finish() skins them, shades each part against its neighbours and returns one merged list per part ----
export class Figure {
  constructor(at) { this.at = at; this.L = []; }                      // at: { part: [x, y, z] rest place }
  add(part, n, c, m, o = {}) { this.L.push({ part, n, c, m, o }); return n; }       // n: a field (gets skinned) or a finished geometry
  finish(merge, near = {}) {
    const S = this.L.filter(q => q.n.f && q.o.solid !== false).map(q => ({ part: q.part, f: q.n.f, b: q.n.b, at: this.at[q.part] })), R = {};
    for (const part in this.at) {
      const A = this.at[part], N = S.filter(s => s.part === part || (near[part] || []).includes(s.part)).map(s => ({ f: s.f, b: s.b, x: A[0] - s.at[0], y: A[1] - s.at[1], z: A[2] - s.at[2] }));
      const f = (x, y, z) => { let d = 9; for (const s of N) { const a = x + s.x, b = y + s.y, c = z + s.z, B = s.b; if (max(B[0] - a, a - B[3], B[1] - b, b - B[4], B[2] - c, c - B[5]) < min(d, 0.2)) { const e = s.f(a, b, c); if (e < d) d = e; } } return d; };
      const own = this.L.filter(q => q.part === part && q.n.f && q.o.solid !== false).map(q => q.n);
      const G = this.L.filter(q => q.part === part).map(q => { const g = q.n.f ? skin(q.n, q.o.cell) : q.n; bury(g, own.filter(n => n !== q.n)); if (q.c !== null) tint(g, q.c, q.m); if (q.o.paint) q.o.paint(g); if (q.o.ao !== 0) shade(g, f, q.o.ao ?? 1); return g; }); if (G.length) R[part] = merge(G);
    }
    return R;
  }
}
