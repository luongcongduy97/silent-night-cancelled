// Set dressing and light: everything here is looked at, never played with.
import * as THREE from 'three';
import { TAU, ball, box, cl, cone, cyl, lerp, merge, put, ring, rr, tint } from './kit.js';
import { MAT, carrot, mesh } from './people.js';
import { ROOM } from './sim.js';
const V3 = THREE.Vector3, BACK = ROOM.z0;

export function glowTexture() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(0.6, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
let GT; export function glow(color, size, x, y, z, o = 0.5) { GT = GT || glowTexture(); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GT, color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(x, y, z); s.scale.setScalar(size); s.renderOrder = 6; return s; }

export function sky() {   // painted backdrop: deep blue with a faint aurora
  const c = document.createElement('canvas'); c.width = 512; c.height = 288; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 288); g.addColorStop(0, '#0a1233'); g.addColorStop(0.35, '#1b2c61'); g.addColorStop(1, '#4a62a6'); x.fillStyle = g; x.fillRect(0, 0, 512, 288);
  for (let b = 0; b < 3; b++) for (let i = 0; i < 512; i += 2) { const y = 18 + b * 13 + 9 * Math.sin(i * 0.016 + b * 1.7) + 5 * Math.sin(i * 0.041 + b), h = 26 + 9 * Math.sin(i * 0.03 + b * 2), a = 0.1 * (0.55 + 0.45 * Math.sin(i * 0.02 + b * 2.4)), q = x.createLinearGradient(0, y - h, 0, y + 7); q.addColorStop(0, 'rgba(120,120,255,0)'); q.addColorStop(0.75, `rgba(90,230,190,${a})`); q.addColorStop(1, 'rgba(90,230,190,0)'); x.fillStyle = q; x.fillRect(i, y - h, 2, h + 7); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// one tier of fir: ragged hem, dark heart, bright tips, optional snow
export function tier(r, h, y, dark, tip, seed = 0, snow = 0, x0 = 0, z0 = 0) {
  const g = new THREE.ConeGeometry(r, h, 26, snow ? 7 : 4, true), p = g.attributes.position, n = p.count, C = new Float32Array(n * 3), a = new THREE.Color(dark), b = new THREE.Color(tip), w = new THREE.Color('#eaf2ff'), q = new THREE.Color();
  for (let i = 0; i < n; i++) { let X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); const k = 0.5 - Y / h, an = Math.atan2(Z, X), hem = Math.sin(an * 9 + seed) * 0.5 + Math.sin(an * 13 + seed * 2.1) * 0.5, f = 1 + 0.11 * hem * k * k; X *= f; Z *= f; Y += (hem * 0.16 - 0.05) * k * k * h * 0.55; p.setXYZ(i, X, Y, Z); q.copy(a).lerp(b, k * k * (0.72 + 0.28 * hem)); if (snow) q.lerp(w, cl((0.62 - k + 0.2 * hem) * 6, 0, 1) * snow); C.set([q.r, q.g, q.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); return put(g, x0, y, z0);
}
export function fir(x, y, z, s, i) { const L = [cyl(0.16 * s, 0.22 * s, 1.1 * s, '#4a3226', x, y + 0.4 * s, z, 0, 0, 0, 8)]; for (let k = 0; k < 5; k++) L.push(tier((1.45 - k * 0.27) * s, (1.25 - k * 0.06) * s, y + (1.2 + k * 0.62) * s, '#123a34', '#2c7a5c', i * 3 + k, 0.92, x, z)); return L; }

export class Flames {   // two layers of painted fire, drawn in the shader
  constructor(S, x, z) {
    this.u = { t: { value: 0 }, p: { value: 1 } };
    const mat = ph => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: this.u.t, p: this.u.p, ph: { value: ph } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 v;uniform float t,p,ph;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){float x=(v.x-.5)*2.,y=v.y/(.28+.72*p),w=t*1.7+ph;float a=n(vec2(x*2.6+ph,y*2.2-w))*.62+n(vec2(x*5.5-ph,y*4.6-w*1.9))*.38;
        float tongues=.72+.28*sin(x*7.+ph*3.+sin(t*1.3+ph)*.8);float e=tongues*(1.-pow(abs(x),2.6))-y*1.05+(a-.5)*.95*smoothstep(0.,.35,y+.12);
        float o=smoothstep(.0,.06,e)*p;if(o<.02)discard;vec3 c=mix(vec3(.93,.2,.05),vec3(1.,.48,.08),smoothstep(.06,.2,e));c=mix(c,vec3(1.,.76,.22),smoothstep(.24,.36,e));c=mix(c,vec3(1.,.95,.68),smoothstep(.5,.66,e));
        gl_FragColor=vec4(c,o*(ph>1.?.75:.95));}` });
    [[1.5, 1.2, 0, 2.7], [1.3, 1.02, 0.14, 0.4]].forEach(([w, h, dz, ph]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(ph)); m.position.set(x, 0.16 + h / 2, z + dz); m.renderOrder = 3; S.add(m); });
  }
}

export class Bulbs {    // fairy lights: one instanced draw, four slow twinkle groups (all well under one blink per second)
  constructor(S, strings) {
    const P = [], W = []; for (const s of strings) { for (let i = 0; i < s.n; i++) { const k = (i + 0.5) / s.n, [x, y, z] = s.at(k); P.push([x, y - 0.07, z]); } const pts = []; for (let i = 0; i <= s.n * 2; i++) pts.push(new V3(...s.at(i / (s.n * 2)))); const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), s.n * 3, 0.014, 4); t.deleteAttribute('uv'); W.push(tint(t, '#1d3a2c')); }
    S.add(mesh(W, MAT.soft, false)); this.n = P.length; this.m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.062, 8, 6), new THREE.MeshBasicMaterial({ fog: false }), this.n); const M = new THREE.Matrix4(); this.C = ['#ff5a4a', '#ffcf5a', '#5ad0ff', '#7dee8c'].map(c => new THREE.Color(c)); this.q = new THREE.Color();
    P.forEach((p, i) => { this.m.setMatrixAt(i, M.makeScale(1, 1.35, 1).setPosition(...p)); this.m.setColorAt(i, this.C[i % 4]); }); this.m.frustumCulled = false; S.add(this.m);
  }
  update(T, rush) { for (let i = 0; i < this.n; i++) { const g = i % 4, k = 0.55 + 0.5 * Math.sin(T * (rush ? 4.2 : 1.6) + g * 1.57); this.m.setColorAt(i, this.q.copy(this.C[g]).multiplyScalar(0.45 + 0.75 * k)); } this.m.instanceColor.needsUpdate = true; }
}

export function curtain(S, x, s) {
  const g = new THREE.PlaneGeometry(0.62, 2.45, 22, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.62 + 0.5, v = 0.5 - p.getY(i) / 2.45, tie = 1 - 0.34 * Math.exp(-(((v - 0.62) * 5) ** 2)); p.setX(i, s * (-0.31 + u * 0.62 * tie)); p.setZ(i, 0.07 * Math.sin(u * 19) * (0.6 + 0.5 * v)); } if (s < 0) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } } g.computeVertexNormals(); g.deleteAttribute('uv');
  const m = mesh([tint(g, '#b8323c')]); m.position.set(x, 2.32, BACK + 0.2); S.add(m); return m;
}

export function dress(S, FX, WX) {
  const g = [], gl = [], gold = '#d9ab4a', wood = '#6b3f28', leaf = '#2f6b45';
  // curtain rail, two pictures
  g.push(cyl(0.035, 0.035, 3.9, gold, WX, 3.6, BACK + 0.22, 0, 0, Math.PI / 2, 8), ball(0.08, gold, WX - 1.95, 3.6, BACK + 0.22), ball(0.08, gold, WX + 1.95, 3.6, BACK + 0.22));
  g.push(box(0.92, 0.72, 0.06, gold, 2.95, 3.05, BACK + 0.04, 0.02), box(0.78, 0.58, 0.05, '#9fc4e8', 2.95, 3.05, BACK + 0.055), box(0.78, 0.2, 0.05, '#f2f6ff', 2.95, 2.86, BACK + 0.06), cone(0.12, 0.3, leaf, 2.76, 3.05, BACK + 0.09, 0, 0, 0, 8), cone(0.09, 0.22, leaf, 3.1, 3.0, BACK + 0.09, 0, 0, 0, 8), ball(0.05, '#fff3cf', 3.2, 3.24, BACK + 0.085));
  // mantel: swag, candles, milk and cookies for whoever comes down
  for (let i = 0; i <= 34; i++) { const k = i / 34, x = FX - 1.5 + 3 * k, y = 1.99 - 0.13 * Math.abs(Math.sin(k * Math.PI * 3)); g.push(cone(0.085, 0.22, i % 2 ? leaf : '#3c7d52', x, y, -2.33 + (i % 3) * 0.02, 0.5, i * 1.3, (i % 2 ? 1 : -1) * 1.1, 6)); if (i % 5 === 2) g.push(ball(0.05, '#d8323a', x, y - 0.03, -2.24)); }
  for (const [x, h] of [[-0.42, 0.34], [-0.2, 0.22], [2.2, 0.3]]) { g.push(cyl(0.055, 0.06, h, '#f4e6cf', x, 2.17 + h / 2, -2.75, 0, 0, 0, 10), cyl(0.1, 0.11, 0.03, gold, x, 2.18, -2.75, 0, 0, 0, 12)); gl.push(ball(0.036, '#ffd36a', x, 2.24 + h, -2.75, 1, 1.9, 1)); }
  g.push(cyl(0.2, 0.15, 0.03, '#f1f1ee', 1.5, 2.19, -2.65), cyl(0.075, 0.075, 0.035, '#b9793f', 1.44, 2.22, -2.62, 0.1, 0, 0, 10), cyl(0.075, 0.075, 0.035, '#a86a35', 1.56, 2.23, -2.68, 0, 0, 0.12, 10), cyl(0.06, 0.05, 0.2, '#fbfbf6', 1.83, 2.27, -2.62, 0, 0, 0, 12));
  g.push(box(0.44, 0.42, 0.18, wood, FX, 2.39, -2.78, 0.05), cyl(0.15, 0.15, 0.03, '#fbf2dd', FX, 2.4, -2.68, Math.PI / 2, 0, 0, 20), box(0.018, 0.1, 0.02, '#2a2020', FX, 2.44, -2.655), box(0.07, 0.018, 0.02, '#2a2020', FX + 0.03, 2.4, -2.655));
  // small things on the floor: slippers, a mug, one lost sock
  g.push(ball(0.13, '#6fa5dc', -2.95, 0.06, 1.35, 1.5, 0.55, 0.8), ball(0.13, '#6fa5dc', -2.95, 0.06, 1.7, 1.5, 0.55, 0.8), ball(0.05, '#ffffff', -2.82, 0.1, 1.35), ball(0.05, '#ffffff', -2.82, 0.1, 1.7));
  // rug: gold diamonds and a fringe
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; g.push(tint(put(new THREE.CircleGeometry(0.085, 4), FX + Math.cos(a) * 2.03, 0.036, 0.75 + Math.sin(a) * 1.4, -Math.PI / 2, 0, 0, 1.25, 1, 1), '#b9474a')); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.push(tint(put(new THREE.PlaneGeometry(1.5, 0.09), FX + Math.cos(a) * 0.42, 0.045, 0.75 + Math.sin(a) * 0.42, -Math.PI / 2, 0, -a), '#e7cf9e'), tint(put(new THREE.PlaneGeometry(0.42, 0.075), FX + Math.cos(a + 0.24) * 0.85, 0.046, 0.75 + Math.sin(a + 0.24) * 0.85, -Math.PI / 2, 0, -a - 0.9), '#e7cf9e'), tint(put(new THREE.PlaneGeometry(0.42, 0.075), FX + Math.cos(a - 0.24) * 0.85, 0.046, 0.75 + Math.sin(a - 0.24) * 0.85, -Math.PI / 2, 0, -a + 0.9), '#e7cf9e')); }
  S.add(mesh(g), mesh(gl, MAT.glow, false));
  // outside: icicles, a snowman who sees everything, tracks to the door
  const o = [], w = '#f2f6ff'; for (let i = 0; i < 46; i++) { const l = rr(0.14, 0.5); o.push(cone(0.035 + l * 0.05, l, '#d5e7ff', -6.9 + i * 0.307 + rr(-0.08, 0.08), 4.42 - l / 2, -3.28, Math.PI, 0, 0, 6)); }
  const sx = -8.0, sz = 2.5, b = -0.55; o.push(ball(0.62, w, sx, b + 0.5, sz, 1, 0.92, 1), ball(0.45, w, sx, b + 1.28, sz), ball(0.33, w, sx, b + 1.88, sz), cyl(0.2, 0.2, 0.3, '#2b2733', sx, b + 2.3, sz), cyl(0.34, 0.34, 0.04, '#2b2733', sx, b + 2.16, sz), cyl(0.205, 0.205, 0.07, '#c8333a', sx, b + 2.21, sz), ball(0.04, '#1c1820', sx - 0.05, b + 1.96, sz + 0.31), ball(0.04, '#1c1820', sx + 0.2, b + 1.96, sz + 0.25), cone(0.05, 0.3, '#ff8a2b', sx + 0.12, b + 1.86, sz + 0.42, Math.PI / 2, 0, -0.3, 8), ring(0.3, 0.075, '#3f7d6b', sx, b + 1.62, sz, Math.PI / 2, 0, 0), box(0.13, 0.42, 0.06, '#3f7d6b', sx + 0.16, b + 1.4, sz + 0.37, 0.02, -0.2));
  for (const s of [-1, 1]) o.push(cyl(0.025, 0.035, 0.75, '#5b3d2b', sx + s * 0.62, b + 1.5, sz + 0.05, 0, 0, -s * 1.0, 6)); for (let i = 0; i < 3; i++) o.push(ball(0.042, '#1c1820', sx + 0.08, b + 1.1 + i * 0.17, sz + 0.43));
  const m = mesh(o); m.castShadow = false; S.add(m);
}
