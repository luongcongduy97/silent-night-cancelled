// Sky, snow, firs, fire and fairy lights: everything around the house, and every soft glow. Looked at, never played with.
import * as THREE from 'three';
import { M, TAU, as, ball, cyl, grain, merge, put, rr, smooth, tint, wash } from './kit.js';
import { Needles, chain, egg, hug, lathe, lump, melt, noise, rand, reach, rod, rough, shade, skin, strap, tube } from './sculpt.js';
import { MAT, mesh } from './people.js';
import { WX } from './house.js';
import { Spring } from './physics.js';
const V3 = THREE.Vector3, H = Math.PI / 2;
export function glowTexture() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(0.6, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
let GT; const glowMap = () => GT || (GT = glowTexture()); export function glow(color, size, x, y, z, o = 0.5) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap(), color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(x, y, z); s.scale.setScalar(size); s.renderOrder = 6; return s; }

export function sky(morning) {   // painted backdrop: deep blue with a faint aurora, or the first light of the 25th
  const c = document.createElement('canvas'); c.width = 512; c.height = 288; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 288); g.addColorStop(0, '#0a1233'); g.addColorStop(0.35, '#1b2c61'); g.addColorStop(1, '#4a62a6'); x.fillStyle = g; x.fillRect(0, 0, 512, 288);
  if (morning) { const m = x.createLinearGradient(0, 0, 0, 288); for (const [k, q] of [[0, '#5f8fd0'], [0.3, '#9dbde6'], [0.5, '#f3cfc0'], [0.62, '#ffdf9f'], [1, '#fff1d6']]) m.addColorStop(k, q); x.fillStyle = m; x.fillRect(0, 0, 512, 288); }
  else for (let b = 0; b < 3; b++) for (let i = 0; i < 512; i += 2) { const y = 18 + b * 13 + 9 * Math.sin(i * 0.016 + b * 1.7) + 5 * Math.sin(i * 0.041 + b), h = 26 + 9 * Math.sin(i * 0.03 + b * 2), a = 0.1 * (0.55 + 0.45 * Math.sin(i * 0.02 + b * 2.4)), q = x.createLinearGradient(0, y - h, 0, y + 7); q.addColorStop(0, 'rgba(120,120,255,0)'); q.addColorStop(0.75, `rgba(90,230,190,${a})`); q.addColorStop(1, 'rgba(90,230,190,0)'); x.fillStyle = q; x.fillRect(i, y - h, 2, h + 7); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export class Flames {   // three sheets of fire, one behind the other: rising noise bends the tongues, heat decides the colour (dark red, orange, yellow, nearly white)
  constructor(S, x, z) {
    this.u = { t: { value: 0 }, p: { value: 1 }, roar: { value: 0 } };
    const mat = (ph, k) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { ...this.u, ph: { value: ph }, k: { value: k } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform float t,p,ph,k,roar;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){float y=v.y/(.24+.76*p),x=(v.x-.5)*2.,w=t*(1.55+.5*roar)+ph*7.;
        float bend=(n(vec2(y*1.6-w*1.1,ph*3.1))-.5)*.62*y+(n(vec2(y*4.2-w*2.3,ph+8.))-.5)*.24*y;x+=bend;                                                // the whole flame leans and curls more the higher it gets
        float a=n(vec2(x*2.3+ph*5.,y*1.7-w*1.25)),b=n(vec2(x*5.1-ph*3.,y*3.5-w*2.3+a*1.4)),c=n(vec2(x*10.5+ph,y*7.-w*3.7+b*1.6)),f=a*.5+b*.33+c*.17;
        float tongue=.62+.42*n(vec2(x*2.7+ph*11.,w*.42)),body=tongue*(1.-pow(min(abs(x)*1.02,1.),2.2)),e=body-y*.98+(f-.5)*(.45+1.25*smoothstep(.05,.8,y));
        float o=smoothstep(.0,.13,e)*smoothstep(.0,.05,p);if(o<.01)discard;float q=clamp(e*1.15+(f-.45)*.35+.1*roar,0.,1.);
        vec3 C=mix(vec3(.42,.020,.002),vec3(.98,.105,.006),smoothstep(.0,.22,q));C=mix(C,vec3(1.25,.33,.018),smoothstep(.18,.44,q));C=mix(C,vec3(1.42,.72,.075),smoothstep(.42,.70,q));C=mix(C,vec3(1.6,1.18,.36),smoothstep(.74,1.,q));
        C=mix(C,vec3(.22,.30,.9),.55*smoothstep(.10,.0,v.y)*smoothstep(.2,.7,abs(x)));gl_FragColor=vec4(C*o*k,o*(.55+.4*q));
        #include <colorspace_fragment>
        }` });
    [[1.36, 1.3, -0.16, 0.31, 0.62], [1.42, 1.2, 0, 2.7, 0.85], [1.16, 0.92, 0.17, 4.4, 1]].forEach(([w, h, dz, ph, k]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(ph, k)); m.position.set(x, 0.17 + h / 2, z + dz); m.renderOrder = 3; S.add(m); });
  }
}

export class Bulbs {    // fairy lights: glass drops in brass sockets, one soft halo each, four slow twinkle groups (all well under one blink per second)
  constructor(S, strings) {
    const P = [], W = []; for (const s of strings) { for (let i = 0; i < s.n; i++) { const k = (i + 0.5) / s.n, [x, y, z] = s.at(k); P.push([x, y - 0.035, z]); W.push(as(M.gloss, cyl(0.026, 0.03, 0.055, '#2c4a38', x, y - 0.025, z, 0, 0, 0, 8))); } const pts = []; for (let i = 0; i <= s.n * 2; i++) pts.push(new V3(...s.at(i / (s.n * 2)))); const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), s.n * 3, 0.013, 5); t.deleteAttribute('uv'); W.push(tint(t, '#1d3a2c', M.matte)); }
    S.add(mesh(W, MAT.toy, false)); this.n = P.length; const drop = lathe([[0, 0.0], [0.032, -0.005], [0.052, -0.04], [0.055, -0.07], [0.04, -0.11], [0.016, -0.138], [0, -0.145]], 10); drop.deleteAttribute('aQ'); this.m = new THREE.InstancedMesh(drop, new THREE.MeshBasicMaterial({ fog: false }), this.n); const X = new THREE.Matrix4(); this.C = ['#ff5a4a', '#ffcf5a', '#5ad0ff', '#7dee8c'].map(c => new THREE.Color(c)); this.q = new THREE.Color();
    this.P = P; this.X = X; this.E = new THREE.Euler(); this.sw = strings.flatMap((s, j) => Array.from({ length: s.n }, () => j)); this.lean = strings.map(() => [new Spring(70, 2.2), new Spring(55, 2.0)]);
    P.forEach((p, i) => { this.m.setMatrixAt(i, X.makeRotationZ(0.25 * Math.sin(i * 7)).setPosition(...p)); this.m.setColorAt(i, this.C[i % 4]); }); this.m.frustumCulled = false; S.add(this.m);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.map(p => [p[0], p[1] - 0.06, p[2] + 0.05]).flat(), 3)); g.setAttribute('color', this.h = new THREE.BufferAttribute(new Float32Array(this.n * 3), 3).setUsage(THREE.DynamicDrawUsage)); this.halo = new THREE.Points(g, new THREE.PointsMaterial({ map: glowMap(), size: 0.62, vertexColors: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); this.halo.renderOrder = 6; this.halo.frustumCulled = false; S.add(this.halo);
  }
  kick(k) { for (const [a, b] of this.lean) { a.kick(rr(-1, 1) * k); b.kick(rr(0.5, 1) * k); } }
  // every bulb hangs from its socket: a knock sets the whole string swinging, each one a little out of step
  update(T, rush, dt, wind) {
    const L = this.lean.map(([a, b], j) => [a.step(dt, wind * 0.1 * Math.sin(T * 1.3 + j), 0.9), b.step(dt, wind * 0.16, 0.9), a.v * 0.06, b.v * 0.06]);
    for (let i = 0; i < this.n; i++) {
      const g = i % 4, w = T * (rush ? 4.2 : 1.6) + g * 1.57, k = 0.55 + 0.5 * Math.sin(w), l = L[this.sw[i]], q = 0.75 + 0.5 * Math.sin(i * 4.1), s = Math.sin(i * 2.3), p = this.P[i];
      this.E.set(l[1] * q + l[3] * s, 0, 0.25 * Math.sin(i * 7) + l[0] * q + l[2] * s); this.m.setMatrixAt(i, this.X.makeRotationFromEuler(this.E).setPosition(p[0], p[1], p[2]));
      this.m.setColorAt(i, this.q.copy(this.C[g]).multiplyScalar(0.55 + 2.3 * k * k)); this.q.copy(this.C[g]).multiplyScalar(0.10 + 0.62 * k).toArray(this.h.array, i * 3);
    }
    this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = this.h.needsUpdate = true;
  }
}

export class Contact {   // soft dark pools where things touch the floor: a fixed set under the furniture, a moving set under the cast
  constructor(S, still, n) {
    const q = new THREE.PlaneGeometry(1, 1); q.rotateX(-H); const mat = o => new THREE.MeshBasicMaterial({ map: glowMap(), color: '#1a0806', transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), X = new THREE.Matrix4(), put1 = (m, i, x, y, z, w, d) => m.setMatrixAt(i, X.makeScale(w, 1, d).setPosition(x, y, z));
    const a = new THREE.InstancedMesh(q, mat(0.93), still.length); still.forEach((p, i) => put1(a, i, ...p)); this.m = new THREE.InstancedMesh(q, mat(0.76), n); for (const m of [a, this.m]) { m.frustumCulled = false; m.renderOrder = 1; S.add(m); } this.put = put1; this.i = 0;
  }
  begin() { this.i = 0; }
  add(x, y, z, w, d = w) { if (this.i < this.m.instanceMatrix.count) this.put(this.m, this.i++, x, y, z, w, d); }
  end() { this.m.count = this.i; this.m.instanceMatrix.needsUpdate = true; }
}

// ---- outside ----
const SNOW = '#eef4ff', Y0 = -0.55, land = (x, z) => Y0 + smooth(-9, -30, z) * (3 + 2.2 * Math.sin(x * 0.16 + 1) + 1.2 * Math.sin(x * 0.37)) + 0.08 * Math.sin(x * 1.3) * Math.cos(z * 1.1) + 0.05 * noise(x * 0.8, 0, z * 0.8);
const drift = (x, z) => 0.28 * Math.exp(-Math.max(0, Math.abs(x) - 6.9) * 1.6) * (z > -4 && z < 3.6 ? 1 : 0.3) * (Math.abs(x) > 6.4 ? 1 : 0);
export const track = (k, d = 0) => [7.4 + k * 2.6 + d, 0.95 + k * k * 1.6];      // from the door towards the corner with the lamp
export const groundOut = (x, z) => land(x, z) + drift(x, z);   // the snow around the house, for everything that lands on it
function firs(S, list, near) {   // one snow-laden fir, planted many times; the ones far away get fewer boughs
  const N = new Needles(33, near ? 0.07 : 0.12), T = near ? 7 : 5, dy = 3.64 / T, y0 = i => 0.95 + i * dy, rad = i => 1.55 * Math.pow(1 - i / (T + 0.35), 0.85), R = rand(12);
  for (let i = 0; i < T; i++) { const c = new THREE.ConeGeometry(rad(i) * 0.7, 1.05, 10, 1, true); c.deleteAttribute('uv'); N.add(c.translate(0, y0(i) + 0.28, 0), '#0b2624'); }   // dark hearts first: they hide the boughs on the far side
  for (let i = 0; i < T; i++) { const r = rad(i), n = Math.round((near ? 8 : 6) + r * (near ? 5 : 4)), h = 0.85; N.tier(y0(i), r, h, n, '#0e3130', '#2a6a58', '#9cc4c4', { a0: i * 0.9, w: near ? 0.11 : 0.17, twigs: near ? [0.42, 0.66, 0.88] : [0.5, 0.82], S: near ? 4 : 2, K: near ? 6 : 3 });
    for (let q = 0; q < n; q++) { const a = (q + 0.25 + R() * 0.2) / n * TAU + i * 0.9, f = 0.5 + R() * 0.32, l = r * f, y = y0(i) + h * (0.62 - 0.72 * f - 0.28 * f * f + 0.16 * Math.sin(Math.PI * f)) + 0.05, s = 0.16 + 0.12 * R(), e = new THREE.SphereGeometry(1, 8, 3, 0, TAU, 0, H * 1.2); e.deleteAttribute('uv'); N.add(put(e, Math.cos(a) * l, y, Math.sin(a) * l, 0, -a, -0.5, s * 1.55, s * 0.36, s * 0.95), '#f0f6ff'); } }
  const tip = new THREE.ConeGeometry(0.13, 0.62, 8); tip.deleteAttribute('uv'); N.add(tip.translate(0, y0(T - 1) + 0.72, 0), '#eaf2ff');
  for (const [x, z, r] of [[0, 0, 0.85], [0.5, 0.35, 0.5], [-0.45, 0.4, 0.45]]) { const e = new THREE.SphereGeometry(1, 12, 5, 0, TAU, 0, H); e.deleteAttribute('uv'); N.add(put(e, x, 0.0, z, 0, 0, 0, r, 0.26, r), '#dfe9fb'); }
  const g = N.build((x, y, z) => { const l = Math.hypot(x, z); return [x, 0.6 * l + 0.12, z]; }), t = as(M.bark, tint(grain(lathe([[0.26, -0.5], [0.2, 0.3], [0.15, 1.2]], 10), 1), '#4a3226')), all = merge([g, t]), m = new THREE.InstancedMesh(all, MAT.grove, list.length), X = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V3(0, 1, 0);
  list.forEach(([x, z, s], i) => m.setMatrixAt(i, X.compose(new V3(x, land(x, z) - 0.1, z), q.setFromAxisAngle(up, i * 1.7), new V3(s, s * (0.95 + 0.12 * Math.sin(i * 5)), s)))); m.frustumCulled = false; m.receiveShadow = false; S.add(m);
}
function snowman(L) {   // three rolled balls packed together, coal, a carrot, twigs, a knitted scarf and a hat that has seen some winters
  const F = [], B = rough(melt(0.13, egg(0, 0.5, 0, 0.66, 0.57, 0.64), egg(0.015, 1.24, -0.01, 0.47, 0.43, 0.46), egg(0.01, 1.85, 0.02, 0.35, 0.335, 0.34)), 0.022, (x, y, z) => noise(x * 3.2, y * 3.2, z * 3.2) * 2 - 1), b = tint(skin(B, 0.07), '#f3f8ff', M.snow); shade(b, B.f, 0.5, [0.08, 0.2]); F.push(b);
  const on = (a, y, d = 0) => { const r = reach(B, a, y, 0, 0, 1.4) + d; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, coal = (a, y, r, s) => F.push(as(M.satin, tint(put(lump(r, s, 0.3), ...on(a, y, r * 0.15), 0, a, s), '#1d1a22'))); coal(-0.36, 1.95, 0.048, 1); coal(0.36, 1.955, 0.052, 2); [-0.62, -0.38, -0.13, 0.13, 0.38, 0.62].forEach((a, i) => coal(a, 1.74 + 0.16 * a * a, 0.026, i + 3)); [1.42, 1.23, 1.04].forEach((y, i) => coal(0.02, y, 0.042, i + 11));
  const n = on(0.02, 1.86, -0.05); F.push(as(M.satin, wash(tint(tube([n, [n[0] + 0.02, n[1] + 0.005, n[2] + 0.18], [n[0] + 0.06, n[1] - 0.02, n[2] + 0.4]], (v, a) => 0.062 * Math.pow(1 - v * 0.98, 0.75) * (1 + 0.05 * Math.sin(v * 50)), 22, 10), '#ff8420'), (c, x, y, z) => c.multiplyScalar(0.9 + 0.12 * Math.sin(z * 90)))));
  const S1 = hug(B, a => 1.6 + 0.02 * Math.sin(a), 0.085, 0.05, { gap: 0.02, seg: 48, qu: 7, qv: 48 }), S2 = hug(B, a => 1.63 + 0.05 * Math.sin(a + 1.3), 0.05, 0.035, { gap: 0.07, seg: 48, qu: 5, qv: 50 }); F.push(as(M.knitUV, tint(S1, '#c9303a')), as(M.knitUV, tint(S2, '#d8434a'))); for (const [a0, l, k] of [[0.5, 0.62, 0], [0.78, 0.46, 1]]) { const p = []; for (let i = 0; i <= 6; i++) p.push(on(a0 + i * 0.012, 1.58 - i / 6 * l, 0.075 + k * 0.03)); F.push(as(M.knitUV, tint(strap(p, [Math.cos(a0), 0, -Math.sin(a0)], v => 0.075 + 0.02 * v, 0.024, 16, { qu: 48, qv: 26 }), '#c9303a'))); const e = p[6]; for (let i = 0; i < 6; i++) { const u = (i - 2.5) * 0.034, x = e[0] + Math.cos(a0) * u, z = e[2] - Math.sin(a0) * u; F.push(as(M.knitUV, tint(tube([[x, e[1] + 0.02, z], [x + 0.01 * Math.sin(i * 3), e[1] - 0.08, z + 0.01]], 0.014, 3, 5), i % 2 ? '#fff3dc' : '#c9303a'))); } }
  for (const s of [-1, 1]) { const T = rough(melt(0.03, chain(0.02, [s * 0.38, 1.36, 0.02, 0.036], [s * 0.72, 1.52, 0.08, 0.03], [s * 1.02, s > 0 ? 1.62 : 1.86, 0.1, 0.024]), rod(s * 0.98, s > 0 ? 1.6 : 1.83, 0.1, s * 1.18, s > 0 ? 1.78 : 1.9, 0.16, 0.021, 0.01), rod(s * 0.96, s > 0 ? 1.6 : 1.8, 0.1, s * 1.04, s > 0 ? 1.84 : 2.04, 0.06, 0.02, 0.01), rod(s * 1.0, s > 0 ? 1.61 : 1.84, 0.1, s * 1.2, s > 0 ? 1.62 : 1.76, 0.1, 0.02, 0.01), rod(s * 0.7, 1.51, 0.08, s * 0.78, 1.72, 0.1, 0.02, 0.01)), 0.005, (x, y) => Math.sin(x * 70 + y * 40)); F.push(tint(grain(skin(T, 0.026), 0), '#5f4130', M.bark)); }
  const hat = [tint(lathe([[0, 0.4], [0.2, 0.41], [0.245, 0.395], [0.25, 0.36], [0.232, 0.2], [0.236, 0.06], [0.26, 0.03], [0.34, 0.018], [0.4, 0.04], [0.415, 0.05], [0.41, 0.022], [0.34, -0.012], [0.22, -0.02], [0, -0.02]], 36, { warp: (a, y, r) => 1 + 0.02 * Math.sin(a * 3 + y * 6) }), '#2d2833', M.cloth), tint(lathe([[0.236, 0.05], [0.25, 0.055], [0.246, 0.13], [0.235, 0.135]], 36), '#c9303a', M.satin), as(M.snow, tint(put(new THREE.SphereGeometry(1, 16, 7, 0, TAU, 0, H), 0, 0.395, 0, 0, 0, 0, 0.21, 0.06, 0.21), SNOW)), as(M.snow, tint(put(new THREE.TorusGeometry(0.33, 0.045, 7, 26, 3.6), 0, 0.045, 0, H, 0, 2.2, 1, 1, 0.55), SNOW)), ...[0, 1, 2].map(i => as(M.gloss, ball(0.026, '#e02a38', 0.1 + 0.035 * (i % 2), 0.1 + 0.03 * (i > 1), 0.235))), ...[[0.7, 0.4], [-0.9, 0.2]].map(([r, d]) => as(M.satin, tint(put(new THREE.SphereGeometry(1, 10, 6), 0.1 - Math.sin(r) * 0.09, 0.1 + Math.cos(r) * 0.07, 0.235, 0, d, r, 0.035, 0.085, 0.012), '#2f7a46')))];
  F.push(put(merge(hat), 0.02, 2.11, 0.0, -0.1, 0.35, -0.13)); L.push(put(merge(F), -8.0, Y0 - 0.02, 2.5, 0, 0.3, 0));
}
function lamppost(S, L, x, z) {
  const c = '#2c3440', g = []; g.push(tint(lathe([[0, 0], [0.24, 0], [0.26, 0.05], [0.19, 0.1], [0.17, 0.24], [0.1, 0.32], [0.085, 0.4], [0.11, 0.44], [0.07, 0.5], [0.052, 1.0], [0.045, 1.95], [0.08, 2.0], [0.09, 2.04], [0.05, 2.08], [0.055, 2.16], [0.12, 2.2], [0, 2.2]], 20), c, M.iron)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.push(as(M.iron, tint(tube([[Math.sin(a) * 0.12, 2.2, Math.cos(a) * 0.12], [Math.sin(a) * 0.2, 2.62, Math.cos(a) * 0.2]], 0.013, 3, 6), c))); }
  g.push(tint(lathe([[0.24, 2.6], [0.25, 2.63], [0.16, 2.74], [0.07, 2.8], [0.06, 2.86], [0.03, 2.9], [0.045, 2.94], [0, 2.98]], 6), c, M.iron), as(M.snow, tint(put(new THREE.SphereGeometry(1, 14, 6, 0, TAU, 0, H), 0, 2.67, 0, 0, 0, 0, 0.2, 0.15, 0.2), SNOW))); const bow = []; for (const s of [-1, 1]) bow.push(as(M.satin, tint(strap([[0, 0, 0], [s * 0.13, 0.03, 0.06], [s * 0.21, 0.05, 0], [s * 0.1, 0.02, -0.03], [0, 0, -0.01]], [0, 1, 0.2], v => 0.03 + 0.05 * Math.sin(Math.PI * v), 0.008, 14), '#d8303c')), as(M.satin, tint(strap([[0, 0, 0], [s * 0.06, -0.14, 0.02], [s * 0.11, -0.3, 0]], [1, 0.3 * s, 0], v => 0.03 + 0.02 * v, 0.007, 8), '#d8303c'))); bow.push(as(M.satin, ball(0.04, '#d8303c', 0, 0, 0.02))); for (const q of bow) g.push(put(q, 0, 1.98, 0.08));
  L.push(put(merge(g), x, Y0, z, 0, 0.3, 0)); S.add(mesh([put(wash(tint(lathe([[0.1, 2.22], [0.18, 2.6]], 6), '#ffd27a'), (q, X, y) => q.multiplyScalar(0.85 + 0.5 * (1 - Math.abs(y - 2.42) * 4))), x, Y0, z, 0, 0.3, 0)], MAT.glow, false)); S.add(glow('#ffc46a', 2.6, x, Y0 + 2.42, z + 0.2, 0.55)); const m = new THREE.Mesh(new THREE.CircleGeometry(2.1, 40), new THREE.MeshBasicMaterial({ map: glowMap(), color: '#ffb866', transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -H; m.position.set(x, Y0 + 0.13, z); m.renderOrder = 2; S.add(m);
}
export function outside(S) {
  const g = new THREE.PlaneGeometry(90, 60, 66, 44); put(g, 0, 0, -14, -H); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, groundOut(x, z)); } g.deleteAttribute('uv'); g.computeVertexNormals(); wash(tint(g, '#b6caf0', M.snow), (c, x, y, z) => c.lerp(new THREE.Color('#dbe6fb'), 0.35 * smooth(-3, 3, z) + 0.12 * noise(x * 0.5, 0, z * 0.5)));
  const L = [g], bank = rough(melt(0.5, egg(WX, -0.95, -5.25, 2.9, 1.2, 1.55), egg(WX - 2.2, -0.8, -5.0, 1.2, 0.6, 1.0), egg(WX + 2.4, -0.8, -5.1, 1.3, 0.7, 1.0)), 0.06, (x, y, z) => noise(x * 2, y * 2, z * 2) * 2 - 1); L.push(tint(skin(bank, 0.17), '#c3d4f4', M.snow));   // what the carolers stand on
  const T = []; for (let i = 0; i < 9; i++) { const [x, z] = track(i / 8, i % 2 ? 0.09 : -0.09); T.push(put(new THREE.CircleGeometry(1, 12), x, land(x, z) + 0.1, z, -H, 0, 0.5, 0.17, 0.09, 1)); }   // tracks from the door. One way only
  const tracks = new THREE.Mesh(merge(T), new THREE.MeshLambertMaterial({ color: '#8fa8dc', transparent: true, depthWrite: false })); S.add(tracks);
  L.push(tint(skin(rough(rod(-7.3, Y0 - 0.12, 3.56, 7.3, Y0 - 0.12, 3.56, 0.36), 0.07, (x, y, z) => noise(x * 1.3, y * 2, z * 2) * 2 - 1), 0.15), '#c6d6f5', M.snow));   // drift along the front of the house
  snowman(L); lamppost(S, L, 9.35, -0.3); const m = mesh(L); m.castShadow = false; S.add(m);
  firs(S, [[-9.6, -5, 1], [-11.5, -8, 1.4], [9.8, -6, 1.15], [12.2, -9, 1.5], [-12.4, -3.2, 0.8], [12.6, -3.6, 0.85]], true); firs(S, [[8.4, -12, 1.3], [-15, -13, 1.6], [16, -14, 1.7], [-8.3, -11, 1.2], [-20, -20, 1.6], [20, -21, 1.7], [-5, -19, 1.2], [4, -20, 1.3], [-1, -24, 1.4], [11, -24, 1.5], [-13, -25, 1.5]]);
  const st = new Float32Array(260 * 3); for (let i = 0; i < 260; i++) st.set([rr(-34, 34), rr(6, 26), rr(-44, -40)], i * 3); const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(st, 3)); const stars = new THREE.Points(sg, new THREE.PointsMaterial({ map: glowMap(), color: '#eaf1ff', size: 0.42, fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  const mg = new THREE.SphereGeometry(1.7, 36, 24); wash(tint(mg, '#fff3cf'), (c, x, y, z) => c.multiplyScalar(0.8 + 0.25 * noise(x * 1.5, y * 1.5, z * 1.5 + 3))); const moon = new THREE.Mesh(mg, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); moon.position.set(-12.5, 13.2, -36); const halo = glow('#ffeec0', 11, -12.5, 13.2, -35.5, 0.4), night = [stars, moon, halo]; S.add(...night); return { tracks, night };
}
