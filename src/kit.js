// Geometry, particle and performance helpers.
import * as THREE from 'three';
export const TAU = Math.PI * 2, rr = (a, b) => a + (b - a) * Math.random(), cl = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const backOut = k => { const c = 1.9; k = cl(k, 0, 1) - 1; return 1 + (c + 1) * k * k * k + c * k * k; };

// Surface recipes: [roughness, metalness, rim fuzz, pattern id]. The patterns themselves are painted per pixel in skins.js.
export const M = {
  matte: [0.82, 0, 0.2, 0], cloth: [0.88, 0, 0.55, 1], knit: [0.95, 0, 0.8, 2], knitUV: [0.95, 0, 0.8, 3], fur: [1, 0, 1, 4], wood: [0.62, 0, 0.12, 5], snow: [0.85, 0, 0.7, 6],
  pyjama: [0.88, 0, 0.55, 7], stripe: [0.8, 0, 0.35, 8], dots: [0.8, 0, 0.35, 9], candy: [0.8, 0, 0.35, 10], plaid: [0.8, 0, 0.35, 11], stars: [0.8, 0, 0.35, 12], stone: [0.92, 0, 0.1, 13], skin: [0.58, 0, 0.5, 14], glow: [0.6, 0, 0, 15], bark: [0.95, 0, 0.15, 16],
  gloss: [0.16, 0, 0.1, 0], satin: [0.36, 0.05, 0.45, 0], leather: [0.5, 0, 0.25, 0], paint: [0.4, 0, 0.12, 0], gold: [0.24, 0.92, 0, 0], iron: [0.55, 0.6, 0.1, 0], glass: [0.1, 0.75, 0.1, 0], ice: [0.08, 0.1, 0.9, 0], hide: [0.8, 0, 0.7, 17],
};
const setM = (g, m) => { const n = g.attributes.position.count, A = new Uint8Array(n * 4), v = [m[0] * 255, m[1] * 255, m[2] * 255, m[3]]; for (let i = 0; i < n; i++) A.set(v, i * 4); g.setAttribute('aM', new THREE.BufferAttribute(A, 4, true)); return g; };
export const as = (m, g) => Array.isArray(g) ? g.map(q => as(m, q)) : setM(g, m);
export function tint(g, c, m) { c = new THREE.Color(c); const n = g.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return m ? setM(g, m) : g; }
export function wash(g, fn) { const a = g.attributes, p = a.position, n = a.normal, C = a.color, c = new THREE.Color(); for (let i = 0; i < p.count; i++) { c.setRGB(C.getX(i), C.getY(i), C.getZ(i), THREE.LinearSRGBColorSpace); fn(c, p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)); C.setXYZ(i, c.r, c.g, c.b); } return g; }   // repaint vertex by vertex
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export function put(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)); g.applyMatrix4(_m); return g; }
let seed = 0; const jump = () => { seed = (seed * 137 + 71) % 1009; return seed / 97; };
export function grain(g, ax) { const p = g.attributes.position, n = p.count, Q = new Float32Array(n * 2), a = p.array, b = (ax + 1) % 3, c = (ax + 2) % 3, u = jump(), v = jump(); for (let i = 0; i < n; i++) { Q[i * 2] = a[i * 3 + ax] + u; Q[i * 2 + 1] = a[i * 3 + b] + a[i * 3 + c] * 0.8 + v; } g.setAttribute('aQ', new THREE.BufferAttribute(Q, 2)); return g; }   // pattern coordinates that run along one axis of the piece
export function merge(list) {            // -> one indexed geometry (position / normal / colour / surface recipe / pattern coordinates)
  list = list.flat(9); let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), A = new Uint8Array(nv * 4), Q = new Float32Array(nv * 2), I = new Uint32Array(ni); let o = 0, oi = 0;
  for (const g of list) {
    const a = g.attributes, n = a.position.count; if (!a.normal) g.computeVertexNormals(); if (!a.aM) setM(g, M.matte); P.set(a.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); A.set(g.attributes.aM.array, o * 4); if (a.aQ) Q.set(a.aQ.array, o * 2);
    if (a.color) C.set(a.color.array, o * 3); else C.fill(1, o * 3, (o + n) * 3);
    if (g.index) { const x = g.index.array; for (let i = 0; i < x.length; i++) I[oi++] = x[i] + o; } else for (let i = 0; i < n; i++) I[oi++] = o + i;
    o += n; g.dispose();
  }
  const r = new THREE.BufferGeometry(); for (const [k, v, s, u] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aM', A, 4, true], ['aQ', Q, 2]]) r.setAttribute(k, new THREE.BufferAttribute(v, s, u));
  r.setIndex(new THREE.BufferAttribute(I, 1)); r.computeBoundingSphere(); return r;
}
export function rbox(w, h, d, b = 0.05, n = 1) {   // box with rounded edges: n steps of rounding, flat faces stay two triangles wide
  const S = 2 * n + 1, g = new THREE.BoxGeometry(w, h, d, S, S, S), p = g.attributes.position, H = [w / 2, h / 2, d / 2]; b = Math.min(b, H[0] * 0.95, H[1] * 0.95, H[2] * 0.95);
  const rm = (c, Hh) => { const i = Math.round((c / Hh * 0.5 + 0.5) * S); return i <= n ? -Hh + b * i / n : Hh - b * (S - i) / n; }, v = new THREE.Vector3(), q = new THREE.Vector3(), N = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    v.set(rm(p.getX(i), H[0]), rm(p.getY(i), H[1]), rm(p.getZ(i), H[2])); q.set(cl(v.x, -H[0] + b, H[0] - b), cl(v.y, -H[1] + b, H[1] - b), cl(v.z, -H[2] + b, H[2] - b));
    v.sub(q); const l = v.length(); if (l > 1e-6) { v.multiplyScalar(1 / l); N.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(b).add(q); } else v.add(q); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.deleteAttribute('uv'); return g;
}
const long = (w, h, d) => w >= h && w >= d ? 0 : h >= d ? 1 : 2;
export const box = (w, h, d, c, x, y, z, b, rx, ry, rz, n) => tint(put(grain(b ? rbox(w, h, d, b, n) : new THREE.BoxGeometry(w, h, d), long(w, h, d)), x, y, z, rx, ry, rz), c);
export const cyl = (rt, rb, h, c, x, y, z, rx, ry, rz, s = 18) => tint(put(grain(new THREE.CylinderGeometry(rt, rb, h, s), 1), x, y, z, rx, ry, rz), c);
export const ball = (r, c, x, y, z, sx = 1, sy = sx, sz = sx, a = r < 0.07 ? 10 : r < 0.15 ? 14 : 20, b = r < 0.07 ? 7 : r < 0.15 ? 10 : 14) => tint(put(new THREE.SphereGeometry(r, a, b), x, y, z, 0, 0, 0, sx, sy, sz), c);
export const cap = (r, l, c, x, y, z, rx, ry, rz) => tint(put(grain(new THREE.CapsuleGeometry(r, l, 5, 14), 1), x, y, z, rx, ry, rz), c);
export const ring = (R, r, c, x, y, z, rx, ry, rz, arc = TAU, sx, sy, sz) => tint(put(new THREE.TorusGeometry(R, r, 8, arc < 4 ? 14 : 28, arc), x, y, z, rx, ry, rz, sx, sy, sz), c);

// One draw call for every small effect. The CPU writes a slot when something spawns; the vertex shader moves it: p0 + v (1 - e^-kt) / k + g t^2 / 2.
export class Particles {
  constructor(n = 700) {
    this.n = n; this.i = 0; const g = new THREE.BufferGeometry();
    const mk = (k, f) => { const a = new THREE.BufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); if (f) for (let i = 0; i < n; i++) a.array[i * 4 + 3] = f; g.setAttribute(k, a); return a; };
    this.a = mk('aP', -1e6); this.v = mk('aV', 1); this.c = mk('aC'); this.d = mk('aD'); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.u = { t: { value: 0 }, px: { value: 600 } };
    this.obj = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 aP,aV,aC,aD;uniform float t,px;varying vec4 vC;varying float vK;
        void main(){float a=t-aP.w,k=clamp(a/aV.w,0.,1.),dr=max(aD.z,.001);vec3 p=aP.xyz+aV.xyz*(1.-exp(-dr*a))/dr+vec3(0.,.5*aD.y*a*a,0.);
        float on=step(0.,a)*step(a,aV.w);vK=floor(aD.w);float sz=aD.x*(vK<.5?mix(.6,1.6,k):1.-.6*k);vC=vec4(aC.rgb,aC.a*on*(vK<.5?(1.-k)*smoothstep(0.,.12,k+.03):1.-k*k));
        vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=on*sz*px/-m.z;if(on<.5)gl_Position=vec4(2.,2.,2.,1.);}`,
      fragmentShader: `varying vec4 vC;varying float vK;void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q),a;
        if(vK<.5)a=smoothstep(1.,.1,d);else if(vK<1.5){a=smoothstep(1.,.35,d);}else{float s=max(1.-abs(q.x)*4.,0.)*(1.-abs(q.y))+max(1.-abs(q.y)*4.,0.)*(1.-abs(q.x));a=clamp(s*1.6,0.,1.);}
        gl_FragColor=vec4(vC.rgb,vC.a*a);if(gl_FragColor.a<.01)discard;
        #include <colorspace_fragment>
        }` }));
    this.obj.frustumCulled = false; this.obj.renderOrder = 8;
  }
  // kind: 0 puff, 1 dot, 2 sparkle
  add(x, y, z, vx, vy, vz, life, color, size, kind = 0, o = {}) {
    const i = this.i++ % this.n, k = i * 4, c = Particles.col.set(color);
    this.a.array.set([x, y, z, this.u.t.value + (o.delay || 0)], k); this.v.array.set([vx, vy, vz, life], k); this.c.array.set([c.r, c.g, c.b, o.alpha ?? 1], k); this.d.array.set([size, o.g || 0, o.drag ?? 1, kind + 0.1], k);
    for (const b of [this.a, this.v, this.c, this.d]) { b.addUpdateRange(k, 4); b.needsUpdate = true; }
  }
  burst(n, x, y, z, spd, life, color, size, kind, o = {}) { for (let i = 0; i < n; i++) { const a = rr(0, TAU), u = rr(o.up ?? -0.3, 1), s = spd * rr(0.4, 1); this.add(x + rr(-1, 1) * (o.r || 0), y, z + rr(-1, 1) * (o.r || 0), Math.cos(a) * s, u * s, Math.sin(a) * s, life * rr(0.6, 1.1), Array.isArray(color) ? color[i % color.length] : color, size * rr(0.6, 1.2), kind, o); } }
}
Particles.col = new THREE.Color();

// Lowers the drawing resolution in steps when 30 frames in a row average above 20 ms.
export class AdaptiveRes {
  constructor(renderer, max = 2) { this.r = renderer; this.base = Math.min(window.devicePixelRatio || 1, max); this.L = [1, 0.8, 0.65, 0.5]; this.s = 0; this.n = 0; this.sum = 0; this.cool = 90; }
  apply() { this.r.setPixelRatio(Math.max(0.6, this.base * this.L[this.s])); }
  tick(ms) {
    if (document.hidden || ms > 500) { this.n = this.sum = 0; return; } if (this.cool > 0) { this.cool--; return; }
    this.sum += ms; if (++this.n < 30) return; const a = this.sum / this.n; this.n = this.sum = 0;
    if (a > 20) { if (this.s < this.L.length - 1) { this.s++; this.apply(); this.cool = 40; } else this.lazy = true; }   // still slow at the lowest step: redraw shadows less often
  }
}
