// Three.js view of the simulation: the doll's-house set, the cast and the effects. Reads Sim, never changes it.
import * as THREE from 'three';
import { AdaptiveRes, Particles, TAU, backOut, ball, box, cl, cone, cyl, lerp, merge, ring, rr, smooth, tint, put } from './kit.js';
import { MAT, caroler, carrot, gift, mesh, reindeer, santa, sleeper } from './people.js';
import { Bulbs, Flames, curtain, dress, fir, glow, sky, tier } from './decor.js';
import { ROOM, SPOTS, DOOR, MAX_GIFTS, MAX_SANTAS } from './sim.js';
const V3 = THREE.Vector3, FOV = 30, WX = -3.6, WW = 2.6, WY0 = 1.35, WY1 = 3.35, FX = 0.9, BACK = ROOM.z0;
const BEDQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0, 0, -1), new V3(-1, 0, 0), new V3(0, 1, 0)));   // on his back, head on the pillow
export const CAL = new V3(-1.16, 2.72, BACK + 0.03);

let FR; function frost() {   // window glass: nearly clear, white creeping in from the corners
  if (FR) return FR; const c = document.createElement('canvas'); c.width = 128; c.height = 192; const x = c.getContext('2d'); x.fillStyle = 'rgba(190,215,255,.26)'; x.fillRect(0, 0, 128, 192);
  for (const [a, b] of [[0, 0], [128, 0], [0, 192], [128, 192], [0, 96], [128, 96], [64, 192]]) { const g = x.createRadialGradient(a, b, 0, a, b, 54); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 192); }
  return FR = Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace });
}
export class View {
  constructor(parent) {
    const R = this.R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.15;
    parent.appendChild(R.domElement); this.el = R.domElement; this.ad = new AdaptiveRes(R); this.ad.apply();
    this.S = new THREE.Scene(); this.S.background = sky(); this.S.fog = new THREE.Fog('#2a3d78', 27, 62);
    this.cam = new THREE.PerspectiveCamera(FOV, 1.78, 0.5, 90); this.camK = 0; this.shake = 0; this.T = 0; this.tmp = new V3(); this.ray = new THREE.Raycaster();
    this.lights(); this.house(); this.outside(); this.props(); this.cast();
    this.fx = new Particles(700); this.S.add(this.fx.obj); this.resize();
  }
  lights() {
    const S = this.S; S.add(new THREE.HemisphereLight('#b9ccff', '#6a4636', 1.35));
    const k = this.key = new THREE.DirectionalLight('#ffe9cf', 1.75); k.position.set(-6, 15, 13); k.target.position.set(0, 0, -1); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 4, far: 34 }); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.03; k.shadow.radius = 3; S.add(k, k.target);
    this.fireL = new THREE.PointLight('#ff8a3c', 20, 9, 1.8); this.fireL.position.set(FX, 1.0, -1.7); this.lamp = new THREE.PointLight('#ffc98a', 5, 5, 1.6); this.lamp.position.set(-5.5, 2.0, 0.2);
    this.moonL = new THREE.PointLight('#ffe0b8', 16, 2.75, 1.0); this.moonL.position.set(WX, 3.0, -3.75); S.add(this.fireL, this.lamp, this.moonL);
  }
  house() {
    const g = [], f0 = [], h = ROOM.h, T = 0.26, wall = '#5d8a86', wall2 = '#507c7b', wood = '#e6d3b1', trim = '#f3e7d0';
    // floor boards
    for (let i = 0; i < 16; i++) for (let z = -3.4, n = i; z < 3.38; n++) { const l = Math.min(3.4 - z, [2.3, 1.6, 2.9, 1.9][(n * 5 + i) % 4]); f0.push(box(0.797, 0.16, l - 0.018, ['#9a6440', '#8d5937', '#a56f48', '#955f3b', '#875434'][(n * 7 + i * 3) % 5], -6.095 + i * 0.8127, -0.08, z + l / 2)); z += l; }
    f0.push(box(13.5, 0.4, 7.2, '#5d3a28', 0, -0.37, -0.05));
    // back wall around the window, striped paper over panelling
    const bw = (x0, x1, y0, y1) => { const n = Math.max(1, Math.round((x1 - x0) / 0.5)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) f0.push(tint(put(new THREE.PlaneGeometry(w, y1 - y0), x0 + w * (i + 0.5), (y0 + y1) / 2, BACK), i % 2 ? wall : wall2)); if (y1 > 2) for (let i = 1; i < n; i += 2) for (let y = Math.max(y0, 1.3) + 0.22, r = 0; y < y1 - 0.3; y += 0.46, r++) f0.push(tint(put(new THREE.CircleGeometry(0.055, 4), x0 + w * (i + 0.5), y, BACK + 0.004), '#7ba79f')); };
    bw(-6.5, WX - WW / 2, 0, h); bw(WX + WW / 2, 6.5, 0, h); bw(WX - WW / 2, WX + WW / 2, 0, WY0); bw(WX - WW / 2, WX + WW / 2, WY1, h);
    f0.push(box(13, 1.05, 0.06, wood, 0, 0.52, BACK + 0.02), box(13, 0.1, 0.12, trim, 0, 1.08, BACK + 0.04), box(13, 0.18, 0.12, trim, 0, 0.09, BACK + 0.05), box(13, 0.16, 0.2, trim, 0, h - 0.08, BACK + 0.06));
    // side walls (the right one has the door)
    const sw = (x, z0, z1, y0, y1) => g.push(box(T, y1 - y0, z1 - z0, wall2, x, (y0 + y1) / 2, (z0 + z1) / 2)), xl = -6.5 - T / 2, xr = 6.5 + T / 2, d0 = DOOR.z - 0.8, d1 = DOOR.z + 0.8;
    sw(xl, BACK - T, 3.4, 0, h); sw(xr, BACK - T, d0, 0, h); sw(xr, d1, 3.4, 0, h); sw(xr, d0, d1, 2.75, h);
    g.push(box(0.06, 1.05, 6.8, wood, -6.48, 0.52, 0), box(0.12, 0.1, 6.8, trim, -6.46, 1.08, 0), box(0.06, 1.05, d0 + 3.4, wood, 6.48, 0.52, (d0 - 3.4) / 2), box(0.06, 1.05, 3.4 - d1, wood, 6.48, 0.52, (3.4 + d1) / 2));
    g.push(box(0.36, 2.85, 0.14, trim, xr, 1.42, d0 - 0.05), box(0.36, 2.85, 0.14, trim, xr, 1.42, d1 + 0.05), box(0.36, 0.16, 1.86, trim, xr, 2.83, DOOR.z));
    // window frame
    g.push(box(WW + 0.4, 0.14, 0.42, trim, WX, WY0 - 0.05, BACK + 0.08), box(WW + 0.34, 0.16, 0.36, trim, WX, WY1 + 0.06, BACK), box(0.16, WY1 - WY0, 0.36, trim, WX - WW / 2 - 0.06, (WY0 + WY1) / 2, BACK), box(0.16, WY1 - WY0, 0.36, trim, WX + WW / 2 + 0.06, (WY0 + WY1) / 2, BACK));
    // chimney breast with a real opening
    const br = ['#a4523c', '#97492f', '#b05c45', '#8d4431'], cz = -2.95, cd = 0.9; let q = 0;
    const brick = (x0, x1, y0, y1) => { for (let y = y0, r = 0; y < y1 - 0.01; y += 0.2, r++) for (let x = x0 - (r % 2 ? 0.2 : 0); x < x1 - 0.01; x += 0.4) { const a = Math.max(x, x0), b = Math.min(x + 0.4, x1); if (b - a > 0.05) g.push(box(b - a - 0.025, 0.175, cd, br[(q = q * 5 + 3 & 1023) % 4], (a + b) / 2, y + 0.1, cz)); } g.push(box(x1 - x0 - 0.02, y1 - y0, cd - 0.04, '#cdb7a2', (x0 + x1) / 2, (y0 + y1) / 2, cz)); };
    brick(-0.5, 0.15, 0, 1.6); brick(1.65, 2.3, 0, 1.6); brick(-0.5, 2.3, 1.6, 2);
    g.push(box(3.1, 0.18, 1.15, '#7a4a2e', FX, 2.08, -2.9, 0.04), box(2.9, 0.08, 1.3, '#7d7672', FX, 0.04, -2.75), box(1.5, 1.6, 0.1, '#1d1412', FX, 0.8, -3.36));
    const fm = mesh(f0); fm.castShadow = false; this.S.add(fm, mesh(g));
    const breast = []; for (let y = 2.2, r = 0; y < h; y += 0.2, r++) for (let x = -0.1 - (r % 2 ? 0.2 : 0); x < 1.9; x += 0.4) { const a = Math.max(x, -0.1), b = Math.min(x + 0.4, 1.9); if (b - a > 0.05) breast.push(box(b - a - 0.025, 0.175, 0.66, br[(q = q * 5 + 3 & 1023) % 4], (a + b) / 2, y + 0.1, -3.05)); }
    breast.push(tint(put(new THREE.BoxGeometry(1.98, h - 2.2, 0.62, 4, 16, 1), FX, (h + 2.2) / 2, -3.05), '#cdb7a2')); this.breast = mesh(breast);
    // the lump that travels down the chimney
    this.breast.material = MAT.soft.clone(); this.bulge = { value: new V3(FX, -9, 0) };
    this.breast.material.onBeforeCompile = s => { s.uniforms.uB = this.bulge; s.vertexShader = 'uniform vec3 uB;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      {float b=exp(-pow((position.y-uB.y)*2.6,2.))*uB.z;transformed.x+=(position.x-uB.x)*.38*b;transformed.z+=(position.z+3.4)*.75*b;}`); };
    this.S.add(this.breast);
    // roof (the slope facing us), snow on it, chimney stack
    const o = [], rl = 2.5, ra = 0.62, rx = (y, d) => [0, 4.55 + Math.sin(ra) * d + Math.cos(ra) * y, -3.55 - Math.cos(ra) * d + Math.sin(ra) * y];
    o.push(tint(put(new THREE.BoxGeometry(14.4, 0.22, rl), ...rx(0, rl / 2), ra), '#6d3b34')); this.roofAt = d => rx(0.42, d);
    const sn = put(new THREE.BoxGeometry(14.7, 0.34, rl + 0.15, 40, 3, 10), 0, 0, 0), p = sn.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), zz = p.getZ(i), y = p.getY(i); if (y > 0) p.setY(i, y + 0.08 * Math.sin(x * 1.7) * Math.cos(zz * 2) + 0.05 * Math.sin(x * 4.1 + zz)); else if (zz > rl / 2 - 0.2) p.setY(i, y - 0.12 - 0.14 * Math.abs(Math.sin(x * 2.3))); }
    sn.computeVertexNormals(); o.push(tint(put(sn, ...rx(0.26, rl / 2), ra), '#e9f1ff'));
    for (let y = 4.4, r = 0; y < 6.9; y += 0.22, r++) for (let x = 0.2 - (r % 2 ? 0.22 : 0); x < 1.6; x += 0.44) { const a = Math.max(x, 0.2), b = Math.min(x + 0.44, 1.6); if (b - a > 0.05) o.push(box(b - a - 0.03, 0.195, 1.2, br[(q = q * 5 + 3 & 1023) % 4], (a + b) / 2, y + 0.11, -4.7)); }
    o.push(box(1.36, 2.6, 1.16, '#cdb7a2', FX, 5.7, -4.7), box(1.66, 0.16, 1.46, '#8d4431', FX, 7.04, -4.7), ring(0.6, 0.12, '#eef4ff', FX, 7.16, -4.7, Math.PI / 2, 0, 0, TAU, 1.2, 1, 1), cyl(0.5, 0.5, 0.05, '#120c0a', FX, 7.13, -4.7));
    const om = mesh(o); om.castShadow = false; this.S.add(om);
    // window sashes + door leaf
    this.sash = [-1, 1].map(s => { const h = new THREE.Group(); h.position.set(WX + s * WW / 2, (WY0 + WY1) / 2, BACK - 0.1); const w = WW / 2 - 0.02, H = WY1 - WY0 - 0.04, f = []; for (const [a, b, c, d] of [[0.1, H, -s * 0.05, 0], [0.1, H, -s * (w - 0.05), 0], [w, 0.1, -s * w / 2, H / 2 - 0.05], [w, 0.1, -s * w / 2, -H / 2 + 0.05], [0.05, H, -s * w / 2, 0], [w, 0.05, -s * w / 2, 0]]) f.push(box(a, b, 0.09, '#f7eedd', c, d, 0)); h.add(mesh(f)); const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, H), new THREE.MeshStandardMaterial({ color: '#cfe2ff', map: frost(), transparent: true, opacity: 0.8, roughness: 0.2, side: THREE.DoubleSide })); gl.position.x = -s * w / 2; h.add(gl); this.S.add(h); return h; }); this.sashA = 0;
    this.door = new THREE.Group(); this.door.position.set(6.62, 0, d0); this.door.add(mesh([box(0.12, 2.72, 1.58, '#a2392f', 0, 1.36, 0.8, 0.03), box(0.16, 0.8, 1.1, '#8d2f27', 0, 0.65, 0.8, 0.02), box(0.16, 0.9, 1.1, '#8d2f27', 0, 1.85, 0.8, 0.02), ball(0.08, '#f0c040', -0.12, 1.25, 1.42), ring(0.3, 0.09, '#2f7d3f', -0.13, 1.9, 0.8, 0, Math.PI / 2, 0), ball(0.07, '#e0303a', -0.2, 1.62, 0.8)])); this.S.add(this.door); this.doorA = 0; this.doorT = 0;
  }
  outside() {
    const g = [], y = -0.55; g.push(tint(put(new THREE.PlaneGeometry(90, 60, 60, 40), 0, y, -14, -Math.PI / 2), '#a9bfe8'));
    const p = g[0].attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), far = smooth(-9, -30, z); p.setY(i, y + far * (3 + 2.2 * Math.sin(x * 0.16 + 1) + 1.2 * Math.sin(x * 0.37)) + 0.08 * Math.sin(x * 1.3) * Math.cos(z * 1.1)); } g[0].computeVertexNormals();
    g.push(ball(1.6, '#b9ccf2', WX, -0.9, -5.2, 1.8, 0.75, 1));                          // the snow bank the carolers stand on
    for (const [x, z, s] of [[-9.6, -5, 1], [-11.5, -8, 1.4], [9.8, -6, 1.15], [12.2, -9, 1.5], [-15, -13, 1.6], [16, -14, 1.7], [-8.3, -11, 1.2], [8.4, -12, 1.3]]) g.push(...fir(x, -0.6 + smooth(-9, -30, z) * 3, z, s, x));
    const m = mesh(g); m.castShadow = false; this.S.add(m);
    const st = new Float32Array(240 * 3); for (let i = 0; i < 240; i++) st.set([rr(-34, 34), rr(6, 26), rr(-44, -40)], i * 3); const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(st, 3)); this.S.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#dfe8ff', size: 0.16, fog: false })));
    const moon = new THREE.Mesh(new THREE.SphereGeometry(1.7, 28, 20), new THREE.MeshBasicMaterial({ color: '#fff3cf', fog: false })); moon.position.set(-12.5, 13.2, -36); this.S.add(moon);
    // snowfall: only where there is no room (left, right and behind the house)
    const N = 900, a = new Float32Array(N * 3), b = new Float32Array(N); for (let i = 0; i < N; i++) { const k = i % 3; a.set(k === 0 ? [rr(-14, -7.2), rr(0, 12), rr(-6, 4)] : k === 1 ? [rr(7.2, 14), rr(0, 12), rr(-6, 4)] : [rr(-14, 14), rr(0, 12), rr(-16, -7.4)], i * 3); b[i] = Math.random(); }
    const sf = new THREE.BufferGeometry(); sf.setAttribute('position', new THREE.BufferAttribute(a, 3)); sf.setAttribute('s', new THREE.BufferAttribute(b, 1)); this.snowU = { t: { value: 0 }, px: { value: 600 } };
    const sp = new THREE.Points(sf, new THREE.ShaderMaterial({ uniforms: this.snowU, transparent: true, depthWrite: false, vertexShader: 'attribute float s;uniform float t,px;void main(){vec3 p=position;p.y=mod(p.y-t*(.7+.6*s),12.)-.6;p.x+=.35*sin(t*.6+s*40.);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(.05+.06*s)/-m.z;}', fragmentShader: 'void main(){float d=length(gl_PointCoord*2.-1.);gl_FragColor=vec4(.92,.96,1.,.85*smoothstep(1.,.3,d));}' })); sp.frustumCulled = false; this.S.add(sp);
  }
  props() {
    const g = [], c = '#7a4a2e';
    // bed along the left wall
    g.push(box(0.16, 1.5, 1.95, c, -6.4, 0.75, 1.65, 0.05), box(0.14, 0.85, 1.95, c, -3.4, 0.42, 1.65, 0.05), box(2.95, 0.34, 1.8, '#8a5636', -4.9, 0.34, 1.65, 0.04), box(2.85, 0.3, 1.7, '#f4efe6', -4.9, 0.62, 1.65, 0.1), box(0.75, 0.24, 1.15, '#ffffff', -5.85, 0.86, 1.65, 0.11));
    this.S.add(mesh(g));
    const q = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) q.push(box(0.49, 0.13, 0.48, ['#c8433f', '#f2e3c8', '#3f7d6b', '#e2a33d'][(i + j * 3) % 4], -4.98 + i * 0.47, 0.83, 0.94 + j * 0.47, 0.05)); this.quilt = mesh(q); this.S.add(this.quilt);
    const lump = this.quilt.geometry.clone(), lp = lump.attributes.position; for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), z = (lp.getZ(i) - 1.65) / 0.46; lp.setY(i, lp.getY(i) + 0.5 * Math.exp(-z * z) * (1 - 0.35 * smooth(-4.4, -3.5, x)) + 0.05); } lump.computeVertexNormals(); this.quiltL = new THREE.Mesh(lump, MAT.soft); this.quiltL.castShadow = this.quiltL.receiveShadow = true; this.S.add(this.quiltL);
    const f = []; // nightstand, lamp, clock, rug, log pile, stockings
    f.push(box(0.8, 0.75, 0.7, c, -6.0, 0.38, 0.05, 0.05), cyl(0.05, 0.12, 0.4, '#c9a24a', -6.05, 0.95, -0.05), box(0.34, 0.2, 0.16, '#d8483f', -5.8, 0.86, 0.25, 0.05));
    f.push(tint(put(new THREE.CylinderGeometry(1.75, 1.75, 0.03, 40), 0.9, 0.015, 0.75, 0, 0, 0, 1.45, 1, 1), '#a83a3f'), tint(put(new THREE.CylinderGeometry(1.5, 1.5, 0.035, 40), 0.9, 0.018, 0.75, 0, 0, 0, 1.45, 1, 1), '#e7cf9e'), tint(put(new THREE.CylinderGeometry(1.3, 1.3, 0.04, 40), 0.9, 0.021, 0.75, 0, 0, 0, 1.45, 1, 1), '#35685c'));
    for (const [x, y] of [[2.6, 0.13], [2.88, 0.13], [3.16, 0.13], [2.74, 0.36], [3.02, 0.36], [2.88, 0.59]]) f.push(cyl(0.13, 0.13, 0.75, '#6e4529', x, y, -2.98, Math.PI / 2), cyl(0.1, 0.1, 0.77, '#d9ab74', x, y, -2.98, Math.PI / 2));
    [['#c8433f', -0.15], ['#3f7d6b', 0.5], ['#e2a33d', 1.3], ['#5a78b8', 1.95]].forEach(([k, x]) => f.push(cyl(0.1, 0.09, 0.34, k, x, 1.78, -2.28), ball(0.11, k, x + 0.06, 1.6, -2.26, 1.35, 0.85, 0.9), cyl(0.115, 0.115, 0.09, '#fff7ee', x, 1.93, -2.28)));
    this.S.add(mesh(f));
    const shade = mesh([cone(0.32, 0.36, '#ffdf9e', -6.05, 1.28, -0.05)], MAT.glow, false); this.S.add(shade);
    // Christmas tree (small and innocent, for now)
    this.tree = new THREE.Group(); this.tree.position.set(4.8, 0, -2.45); this.treeG = 0; this.treeV = 0; this.S.add(mesh([cyl(0.36, 0.28, 0.42, '#b5533c', 4.8, 0.21, -2.45)])); const t = [cyl(0.09, 0.12, 0.5, '#5d3a28', 0, 0.55, 0)];
    for (let i = 0; i < 5; i++) t.push(tier(0.92 - i * 0.16, 0.82, 0.92 + i * 0.33, '#143d2a', '#3f8a50', i * 2.3)); { const h = []; for (let i = 0; i <= 90; i++) { const k = i / 90, a = k * TAU * 4.2, r = 0.8 * (1 - k * 0.86); h.push(new V3(Math.cos(a) * r, 0.68 + k * 1.62, Math.sin(a) * r)); } const tb = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(h), 180, 0.022, 5); tb.deleteAttribute('uv'); t.push(tint(tb, '#f1cc62')); } this.tree.add(mesh(t)); { const o = []; for (let i = 0; i < 20; i++) { const a = i * 2.4 + 1, k = (i + 0.5) / 20, r = 0.84 * (1 - k * 0.8); o.push(ball(0.075, ['#d4353c', '#f0c040', '#3f7fd0', '#e8e8f2'][i % 4], Math.cos(a) * r, 0.62 + k * 1.45, Math.sin(a) * r)); } this.tree.add(mesh(o, MAT.gloss)); }
    this.star = mesh([ball(0.15, '#ffd86b', 0, 0, 0, 1, 1.2, 0.6)], MAT.glow, false); this.star.position.y = 2.5; this.tree.add(this.star); const b = []; for (let i = 0; i < 16; i++) { const a = i * 2.4, k = i / 16, r = 0.76 * (1 - k * 0.78); b.push(ball(0.055, ['#ff6b5a', '#ffd86b', '#7fd0ff', '#8ff0a0'][i % 4], Math.cos(a) * r, 0.75 + k * 1.45, Math.sin(a) * r)); } this.tree.add(mesh(b, MAT.glow, false)); this.S.add(this.tree);
    // carrot basket by the door
    const bk = [cyl(0.36, 0.28, 0.4, '#b98a4e', 5.95, 0.2, 2.9, 0, 0, 0, 20), ring(0.36, 0.045, '#a0723a', 5.95, 0.4, 2.9, Math.PI / 2, 0, 0), ring(0.31, 0.03, '#a0723a', 5.95, 0.2, 2.9, Math.PI / 2, 0, 0)];
    for (let i = 0; i < 8; i++) { const a = i * 2.4, q = 0.05 + 0.022 * i; bk.push(cone(0.07, 0.36, '#ff8a2b', 5.95 + Math.cos(a) * q, 0.42, 2.9 + Math.sin(a) * q, Math.PI + 0.25 * Math.sin(a), 0, 0.3 * Math.cos(a), 9), cone(0.055, 0.17, '#4fae4a', 5.95 + Math.cos(a) * q * 1.3, 0.62, 2.9 + Math.sin(a) * q * 1.3, 0.3 * Math.sin(a), 0, -0.3 * Math.cos(a), 6)); }
    this.S.add(mesh(bk));
    // calendar
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 448; const x = cv.getContext('2d'); x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 384, 448); x.fillStyle = '#c8333a'; x.fillRect(0, 0, 384, 112); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 62px Quicksand,system-ui,sans-serif'; x.fillText('DECEMBER', 192, 78); x.fillStyle = '#2a2430'; x.font = '700 250px Quicksand,system-ui,sans-serif'; x.fillText('24', 192, 350); x.font = '600 40px Quicksand,system-ui,sans-serif'; x.fillStyle = '#8a7d78'; x.fillText('Christmas Eve', 192, 418);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.91), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 })); cal.position.copy(CAL); this.page = cal.clone(); this.page.geometry = cal.geometry.clone().translate(0, -0.455, 0); this.page.position.set(CAL.x, CAL.y + 0.455, CAL.z + 0.012); this.tearT = -1; this.S.add(cal, this.page, mesh([box(0.86, 1.0, 0.04, '#7a4a2e', CAL.x, CAL.y, CAL.z - 0.03)]));
    // fire
    dress(this.S, FX, WX); this.cur = [curtain(this.S, WX - 1.62, 1), curtain(this.S, WX + 1.62, -1)]; this.flame = new Flames(this.S, FX, -2.9);
    this.gFire = glow('#ff8a3c', 4.6, FX, 0.8, -2.2, 0.4); this.gLamp = glow('#ffcf8a', 2.6, -6.0, 1.25, 0.05, 0.5); this.gStar = glow('#ffe08a', 1.3, 4.8, 2.5, -2.2, 0.55); this.S.add(this.gFire, this.gLamp, this.gStar);
    const sag = (x0, x1, y, z, n, d) => ({ n, at: k => { const q = k * Math.round((x1 - x0) / 2.1); return [lerp(x0, x1, k), y - d * Math.abs(Math.sin(q * Math.PI)), z]; } });
    this.bulbs = new Bulbs(this.S, [sag(-6.4, -0.12, 4.22, BACK + 0.2, 22, 0.24), sag(1.92, 6.4, 4.22, BACK + 0.2, 16, 0.24), sag(-7.1, 7.1, 4.5, -3.2, 40, 0.1)]);
    this.flames = []; const F = []; 
    this.fireLogs = mesh([cyl(0.1, 0.1, 1.05, '#5d3a26', FX, 0.17, -2.72, 0, 0, Math.PI / 2), cyl(0.1, 0.1, 1.0, '#6e4529', FX, 0.18, -2.98, 0, 0.12, Math.PI / 2), cyl(0.1, 0.1, 0.9, '#5d3a26', FX, 0.34, -2.85, 0, -0.15, Math.PI / 2)]); this.S.add(this.fireLogs);
    this.ember = mesh([ball(0.5, '#ff5a1a', FX, 0.12, -2.85, 1.1, 0.12, 0.5)], MAT.glow.clone(), false); this.S.add(this.ember);
    // clickable areas
    this.hits = []; const hit = (id, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial()); m.position.set(x, y, z); m.visible = false; m.userData.id = id; m.updateMatrixWorld(); this.hits.push(m); }; hit('window', 3.2, 2.7, 0.8, WX, 2.35, -3.4); hit('fire', 3.2, 4.4, 1.3, FX, 2.2, -2.9); hit('tree', 1.9, 3.2, 1.6, 4.8, 1.6, -2.4); hit('door', 0.5, 2.9, 1.9, 6.6, 1.4, 0.9); hit('basket', 1.1, 1, 1.1, 5.95, 0.45, 2.9); hit('roof', 14, 2.6, 0.6, 0, 6, -4.6);
  }
  cast() {
    this.me = sleeper(); this.S.add(this.me.root); this.me.pos = new V3(); this.mePh = 0; this.meFace = 0; this.rise = 0;
    this.car = []; for (let i = 0; i < 7; i++) { const c = caroler(i), front = i < 3; c.bx = WX + (front ? (i - 1) * 0.82 : (i - 4.5) * 0.68); c.by = front ? 0.42 : 0.92; c.root.position.set(c.bx, -2, front ? -4.35 : -5.0); c.k = 0; c.root.visible = false; this.S.add(c.root); this.car.push(c); }
    this.carOrder = [1, 4, 5, 0, 2, 3, 6];
    this.san = []; for (let i = 0; i < MAX_SANTAS + 3; i++) { const s = santa(i); s.root.visible = false; s.id = 0; this.S.add(s.root); this.san.push(s); }
    this.gf = []; for (let i = 0; i < MAX_GIFTS + 6; i++) { const g = gift(); g.root.visible = false; this.S.add(g.root); this.gf.push(g); }
    this.pile = []; for (let i = 0; i < 30; i++) { const g = gift(); g.root.visible = false; g.t = 9; this.S.add(g.root); this.pile.push(g); } this.pileN = 0;
    this.dr = []; const dx = [-2.2, 3.2, -5, 5.4, -0.6]; for (let i = 0; i < 5; i++) { const d = reindeer(i); d.root.scale.setScalar(1.15); d.root.visible = false; d.hx = dx[i]; d.hy = 0.4 + (i % 2) * 0.5; d.mode = 'off'; d.t = 0; d.ph = i * 1.3; d.root.rotation.order = 'YXZ'; this.S.add(d.root); this.dr.push(d); }
    this.carrotM = carrot(); this.carrotM.visible = false; this.S.add(this.carrotM); this.carrotF = carrot(); this.carrotF.visible = false; this.stare = 0; this.S.add(this.carrotF); this.carT = 9;
    this.faller = santa(1); this.faller.root.visible = false; this.S.add(this.faller.root); this.fall = null;
  }
  resize() {
    const w = innerWidth, h = innerHeight; this.R.setSize(w, h); const c = this.cam, a = w / h; c.aspect = a; const t = Math.tan(FOV / 2 * Math.PI / 180), d = Math.max(5.85 / t, 8.6 / (t * a)); c.updateProjectionMatrix();
    const pitch = 0.4; this.home = { p: new V3(0, 2.45 + Math.sin(pitch) * d, -0.7 + Math.cos(pitch) * d), t: new V3(0, 2.45, -0.7) };
  }
  project(x, y, z) { const v = this.tmp.set(x, y, z).project(this.cam); return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight }; }
  pick(px, py) {
    this.ray.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), this.cam); const h = this.ray.intersectObjects(this.hits)[0]; if (h) return { id: h.object.userData.id };
    const o = this.ray.ray.origin, d = this.ray.ray.direction, k = -o.y / d.y; return { x: o.x + d.x * k, z: o.z + d.z * k };
  }
  reset() { for (const g of this.gf) { g.id = 0; g.root.visible = false; } for (const g of this.pile) { g.root.visible = false; g.t = 9; } this.pileN = 0; for (const d of this.dr) { d.mode = 'off'; d.root.visible = false; } this.treeG = this.treeV = 0; this.carT = 9; for (const s of this.san) { s.id = 0; s.root.visible = false; } for (const c of this.car) c.k = 0; this.fall = null; this.faller.root.visible = false; this.tearT = -1; this.stare = 0; this.camK = 0; this.focus = null; this.rise = 0; this.bulge.value.z = 0; this.doorT = 0; this.kick = null; }
  onEvent(e, sim) {
    const fx = this.fx;
    if (e.type === 'close') { fx.burst(10, WX, 2.4, BACK + 0.3, 1.6, 0.6, '#eaf3ff', 0.16, 0); this.shake = 0.12; }
    if (e.type === 'sing') { fx.burst(26, WX, 2.2, BACK + 0.1, 2.6, 1.3, '#ffffff', 0.13, 1, { g: -2.5, r: 0.9 }); this.shake = 0.18; }
    if (e.type === 'chimney') this.fall = { t: 0, n: e.n };
    if (e.type === 'land') { fx.burst(24, FX, 0.5, -2.2, 2.4, 1.1, ['#4a4346', '#6a6266', '#2e292c'], 0.75, 0, { r: 0.4 }); this.shake = 0.3; }
    if (e.type === 'bounce') { fx.burst(22, FX, 0.7, -2.3, 3, 0.7, ['#ffb02e', '#ff7a1f', '#ffe27a'], 0.14, 2, { g: -3 }); fx.burst(10, FX, 0.8, -2.2, 1.5, 0.9, '#8a8286', 0.6, 0); this.shake = 0.2; for (let i = 0; i < 8; i++) fx.add(FX + rr(-0.3, 0.3), 7.25, -4.7, rr(-0.5, 0.5), rr(1, 2.6), 0, 1.4, '#b9b2b8', 0.7, 0, { delay: 0.5 + i * 0.05 }); }
    if (e.type === 'log') { fx.burst(16, FX, 0.6, -2.4, 2, 0.8, ['#ffb02e', '#ffe27a'], 0.12, 2, { g: -2, up: 0.2 }); this.kick = { t: 0 }; }
    if (e.type === 'fireOut') for (let i = 0; i < 10; i++) fx.add(FX + rr(-0.4, 0.4), 0.5, -2.6, rr(-0.1, 0.1), rr(0.5, 1), 0.5, 1.8, '#6d666b', 0.6, 0, { delay: i * 0.08, alpha: 0.7 });
    if (e.type === 'snip') { const h = 1 + this.treeG * 2.6; for (let i = 0; i < 3; i++) fx.burst(12, 4.8, h * (0.5 + i * 0.4), -1.6, 2.2, 1.2, ['#2f8a4e', '#3fae62', '#256b3d'], 0.17, 1, { g: -5, r: 0.7 }); this.treeV -= 3; this.shake = 0.12; }
    if (e.type === 'gift') fx.burst(14, 4.2, 0.8, -1.5, 2, 0.8, ['#ffe08a', '#ffffff'], 0.16, 2, { g: -2 });
    if (e.type === 'split') fx.burst(12, e.x, 0.6, e.z, 1.8, 0.7, ['#ffe08a', '#ff9fb0', '#9fe3ff'], 0.17, 2, { g: -2 });
    if (e.type === 'grab') this.grabT = 0.2;
    if (e.type === 'throw' || e.type === 'feed') { this.doorT = 0.9; if (e.type === 'feed') { this.carT = 0; if (e.n) for (const d of this.dr) if (d.mode === 'on') { d.mode = 'jump'; d.t = -this.dr.indexOf(d) * 0.12 - 0.25; d.from = d.root.position.clone(); } } }
    if (e.type === 'throw') for (let i = 0; i < e.n; i++) { const g = this.pile[this.pileN++ % this.pile.length]; g.wrap(e.colors[i]); g.t = -i * 0.1; g.a = this.me.pos.clone().add(new V3(0.5, 0.9 + i * 0.5, 0)); g.b = new V3(rr(7.4, 9.0), -0.5 + (this.pileN > 8 ? 0.42 : 0) + (this.pileN > 16 ? 0.4 : 0), rr(1.6, 3.4)); g.spin = rr(4, 8); g.ry = rr(0, 6); g.root.visible = true; }
    if (e.type === 'deerCome') this.dr.forEach((d, i) => { if (i < e.n) { d.mode = 'come'; d.t = -i * 0.13; } });
    if (e.type === 'deerLand') { this.shake = 0.32; for (let i = 0; i < e.n; i++) { const d = this.dr[i], q = this.roofAt(d.hy); fx.burst(9, d.hx, q[1], q[2], 2, 0.9, '#ffffff', 0.4, 0, { g: -2 }); } }
    if (e.type === 'treeWakes') { this.treeV = 5; fx.burst(18, 4.8, 1.6, -1.7, 2, 1, ['#ffe08a', '#8ff0a0'], 0.18, 2); }
    if (e.type === 'rush') this.shake = 0.5;
    if (e.type === 'door') this.doorT = 1;
    if (e.type === 'hot') fx.burst(6, e.x, 1.5, e.z, 1.2, 0.7, '#8fd4ff', 0.12, 1, { g: -5 });
  }
  update(sim, dt, playing, audio) {
    const T = this.T += dt, fx = this.fx; fx.u.t.value = T; this.snowU.t.value = T; const px = this.R.domElement.height / (2 * Math.tan(FOV / 2 * Math.PI / 180)); fx.u.px.value = this.snowU.px.value = px;
    const lost = sim.phase === 'lost', beat = T * (sim.k > 0.8 ? 9 : 6), mouth = audio.mouth;
    // window
    const w = sim.win, open = w.state === 'open', tgt = open ? 1.95 : w.state === 'knock' ? 0.1 + 0.08 * Math.sin(T * 34) : 0; this.sashA += (tgt - this.sashA) * (1 - Math.exp(-dt * (open ? 9 : 22))); this.sash[0].rotation.y = this.sashA; this.sash[1].rotation.y = -this.sashA;
    const here = w.state !== 'quiet';
    this.carOrder.forEach((ci, o) => {
      const c = this.car[ci], up = here && o < w.n; c.k = cl(c.k + (up ? dt / 0.38 : -dt / 0.5), 0, 1); c.root.visible = c.k > 0; if (!c.k) return;
      const e = up ? backOut(c.k) : c.k * c.k, bob = open && !lost ? Math.abs(Math.sin(beat + o)) * 0.09 : 0, press = w.state === 'muffled' ? 1 : 0;
      c.root.position.y = lerp(-1.6, c.by, e) + bob; c.root.rotation.z = open ? Math.sin(beat * 0.5 + o * 1.3) * 0.1 : 0; c.head.rotation.set(open ? -0.12 - 0.1 * mouth : 0.16 * press, Math.sin(T * 0.8 + o * 2) * 0.15, 0);
      const mo = lost ? 0.2 : open ? 0.35 + mouth * (1 + 0.25 * Math.sin(o * 3 + T * 7)) : press ? 0.25 : 0.4; c.mouth.scale.set(0.75 + mo * 0.35, Math.max(0.15, mo * 1.15), 1);
    });
    if (open && !lost && Math.random() < dt * (3 + w.n * 1.2)) this.note = { x: WX + rr(-1, 1), y: rr(1.9, 3), z: BACK + 0.4 };
    // fire
    const f = cl(sim.fire.fuel, 0, 1), on = f > 0 ? 0.35 + 0.65 * Math.min(1, f * 1.4) : 0; this.fs = lerp(this.fs ?? on, on, 1 - Math.exp(-dt * 6));
    this.flame.u.t.value = T; this.flame.u.p.value = this.fs; this.gFire.material.opacity = this.fs * (0.36 + 0.03 * Math.sin(T * 5.3)); this.bulbs.update(T, sim.rush);
    this.cur.forEach((c, i) => { const s = i ? -1 : 1, w = this.sashA / 1.95; c.rotation.y = s * w * (0.35 + 0.12 * Math.sin(T * 3 + i)); c.position.z = BACK + 0.2 + w * (0.16 + 0.05 * Math.sin(T * 3.7 + i)); });
    if (this.tearT >= 0) { const k = this.tearT += dt, p = this.page, r = cl(k / 0.45, 0, 1), f = Math.max(0, k - 0.4); p.visible = k < 2.2; p.rotation.set(-1.5 * r * r, 0, f * 1.6); p.position.set(CAL.x + f * 0.5 * Math.sin(k * 5), CAL.y + 0.455 - f * f * 1.6 - 0.05 * r, CAL.z + 0.02 + r * 0.25 + f * 0.3); } else { this.page.visible = true; this.page.rotation.set(0, 0, 0); this.page.position.set(CAL.x, CAL.y + 0.455, CAL.z + 0.012); }
    this.fireL.intensity = 2 + this.fs * (24 + 2.5 * Math.sin(T * 7.1) + 2 * Math.sin(T * 11.7)); this.ember.material.color.setScalar(0.12 + 0.9 * this.fs);
    if (this.fs > 0.1 && Math.random() < dt * 5) fx.add(FX + rr(-0.4, 0.4), 0.7, -2.6, rr(-0.2, 0.2), rr(0.8, 1.6), rr(0, 0.4), rr(0.6, 1.2), '#ffb84a', 0.07, 1);
    if (this.fs > 0.1 && Math.random() < dt * 4) fx.add(FX, 7.25, -4.7, rr(0, 0.5), rr(0.6, 1), 0, 2.6, '#8e93ab', 0.9, 0, { alpha: 0.5 });
    // a Santa going down: sky -> stack -> the lump in the chimney breast
    const F = this.fall; if (F) {
      F.t += dt; const r = this.faller; if (F.t < 0.5) { const k = F.t / 0.5; r.root.visible = true; r.root.position.set(FX + Math.sin(k * 9) * 0.06, 7.9 + (1 - k * k) * 1.6 - k * 0.95, -4.7); r.body.rotation.z = Math.sin(T * 30) * 0.15; r.armL.rotation.z = -2.4 + Math.sin(T * 28) * 0.5; r.armR.rotation.z = 2.4 - Math.sin(T * 28) * 0.5; } else r.root.visible = false;
      if (F.t > 0.45) { const k = cl((F.t - 0.45) / 0.8, 0, 1); this.bulge.value.set(FX, lerp(4.7, 1.9, k), 1.1 * smooth(0, 0.15, k)); } if (F.t > 1.3) { this.fall = null; this.bulge.value.z = 0; }
    }
    // Santas
    const live = new Set(); for (const s of sim.santas) {
      let r = this.san.find(q => q.id === s.id); if (!r) { r = this.san.find(q => !q.id); if (!r) continue; r.id = s.id; r.ph = rr(0, 6); r.yaw = 0; r.hoT = 0; r.land = 0; }
      live.add(s.id); const R = r.root; R.visible = s.t >= 0; if (!R.visible) continue; r.hoT = Math.max(0, r.hoT - dt); r.armL.rotation.set(0, 0, -0.35); r.armR.rotation.set(0, 0, 0.35); r.body.rotation.set(0, 0, 0); R.rotation.set(0, 0, 0); R.scale.setScalar(1);
      if (s.st === 'up') { const t = s.t; if (t < 0.42) { R.position.set(s.x, 0.15 + Math.max(0, t - 0.2) * 9, -2.35 - t * 0.6); R.scale.set(1.1, t < 0.2 ? 0.75 : 1.25, 1.1); } else { const k = t - 0.5; R.visible = k > 0; R.position.set(FX + k * 1.6 * Math.sin(s.id * 2.3), 7 + k * 8 - k * k * 1.5, -4.7); R.rotation.set(k * 5, 0, k * 7); if (Math.random() < 0.5) fx.add(R.position.x, R.position.y, R.position.z, 0, -0.5, 0, 0.7, '#cfc8cf', 0.5, 0); } r.armL.rotation.z = -2.7; r.armR.rotation.z = 2.7; r.mouth.scale.set(1, 1.5, 1); r.body.rotation.y = T * 6; continue; }
      if (lost) { s.face = Math.atan2(sim.player.x - s.x, sim.player.z - s.z); s.hoS = 1; r.hoT = 0; } const mv = lost ? 0 : s.st === 'leave' ? 1 : s.wait > 0 ? 0 : 0.6, sp = s.st === 'leave' ? 15 : 8; r.ph += dt * sp * (mv ? 1 : 0); let da = ((s.face || 0) - r.yaw + Math.PI) % TAU - Math.PI; if (da < -Math.PI) da += TAU; r.yaw += da * Math.min(1, dt * 8); if (s.st === 'pop') r.yaw = 0;
      const hop = s.st === 'pop' ? Math.sin(Math.min(1, s.t / 0.5) * Math.PI) * 0.9 : 0, sq = s.st === 'in' && s.t < 0.35 ? 1 - 0.35 * Math.sin(s.t / 0.35 * Math.PI) : 1; R.position.set(s.x, hop, s.z); R.rotation.y = r.yaw; R.scale.set(2 - sq, sq, 2 - sq);
      const sw = Math.sin(r.ph) * mv; r.legL.rotation.x = sw * 0.8; r.legR.rotation.x = -sw * 0.8; r.body.rotation.z = Math.cos(r.ph) * 0.1 * mv; r.body.position.y = 0.32 + Math.abs(Math.cos(r.ph)) * 0.05 * mv; r.armL.rotation.x = -sw * 0.7; r.armR.rotation.x = sw * 0.7;
      if (r.hoT > 0) { const j = Math.abs(Math.sin(r.hoT * 13)); r.body.scale.set(1 + 0.06 * j, 1 - 0.05 * j, 1 + 0.06 * j); r.mouth.scale.set(0.9, 0.4 + j, 1); r.head.rotation.x = -0.25; } else { r.body.scale.setScalar(1); r.mouth.scale.set(0.8, 0.3, 1); r.head.rotation.x = 0; }
      if (s.st === 'leave') { r.armL.rotation.set(-2.6, 0, -0.5); r.armR.rotation.set(-2.6, 0, 0.5); if (Math.random() < dt * 8) fx.add(s.x, 1.5, s.z, rr(-1, 1), 1.5, rr(-1, 1), 0.6, '#8fd4ff', 0.09, 1, { g: -6 }); if (s.x > DOOR.x - 1.6) this.doorT = 0.35; }
    }
    for (const r of this.san) if (r.id && !live.has(r.id)) { r.id = 0; r.root.visible = false; }
    this.doorT = Math.max(0, this.doorT - dt); this.doorA += ((this.doorT > 0 ? 1.75 : 0) - this.doorA) * (1 - Math.exp(-dt * 10)); this.door.rotation.y = this.doorA;
    // the tree: grows with a springy wobble, straight up through where the ceiling used to be
    this.treeV += ((sim.tree.g - this.treeG) * 90 - this.treeV * 11) * dt; this.treeG += this.treeV * dt; const tg = Math.max(0, this.treeG), ang = sim.tree.g > 0.55 ? 1 : 0.35; this.tree.scale.set(1 + tg * 0.62, 1 + tg * 1.45, 1 + tg * 0.62); this.gStar.position.set(this.tree.position.x - this.tree.rotation.z * 2.5 * this.tree.scale.y, 2.5 * this.tree.scale.y, this.tree.position.z + 0.25); this.star.scale.set(1.3 / this.tree.scale.x, 1.3 / this.tree.scale.y, 1.3 / this.tree.scale.z); this.tree.position.z = -2.45 + tg * 0.45; this.tree.rotation.z = Math.sin(T * 2.3) * 0.02 * ang * (1 + tg) + (sim.tree.g > 0.55 ? Math.sin(T * 9) * 0.008 : 0);
    // presents
    const gl = new Set(); for (const g of sim.gifts) {
      if (g.st === 'out') continue; let q = this.gf.find(o => o.id === g.id); if (!q) { q = this.gf.find(o => !o.id && o.skin !== -1); if (!q) continue; q.id = g.id; q.wrap(g.c); q.ph = rr(0, 6); } gl.add(g.id); const R = q.root; R.visible = true; R.scale.setScalar(1); R.rotation.set(0, 0, 0); q.body.rotation.set(0, 0, 0); q.body.scale.setScalar(1);
      if (g.st === 'pop') { const k = cl(g.t / 0.55, 0, 1); R.position.set(lerp(g.fx, g.x, k), Math.sin(k * Math.PI) * 1.3, lerp(g.fz, g.z, k)); R.scale.setScalar(0.35 + 0.65 * k); R.rotation.y = k * TAU; }
      else if (g.st === 'held') { const i = sim.hold.ids.indexOf(g.id), p = this.me.pos, f = this.meFace; R.position.set(p.x + Math.sin(f) * 0.56, p.y + 0.62 + i * 0.56 + Math.abs(Math.cos(this.mePh)) * 0.05, p.z + Math.cos(f) * 0.56); R.rotation.y = f; q.body.rotation.z = Math.sin(T * 5 + i) * 0.05 * (i + 1); }
      else { const left = g.life - g.t, urge = cl(1 - left / 2.6, 0, 1), hop = Math.abs(Math.sin(T * (3.2 + urge * 7) + q.ph)); R.position.set(g.x, lost ? 0 : hop * (0.1 + 0.14 * urge), g.z); R.rotation.y = lost ? Math.atan2(sim.player.x - g.x, sim.player.z - g.z) : Math.sin(T * 0.7 + q.ph) * 0.5; q.body.scale.set(1 + urge * 0.32 * (0.7 + 0.3 * hop) - hop * 0.05, 1 - urge * 0.12 + hop * 0.08, 1 + urge * 0.1 - hop * 0.05); q.body.rotation.z = Math.sin(T * (8 + urge * 14) + q.ph) * (0.05 + 0.1 * urge); }
    }
    for (const q of this.gf) if (q.id && !gl.has(q.id)) { q.id = 0; q.root.visible = false; }
    for (const g of this.pile) if (g.t < 1.2) { g.t += dt; const k = cl(g.t / 0.7, 0, 1); g.root.visible = true; g.root.position.lerpVectors(g.a, g.b, k); g.root.position.y += Math.sin(k * Math.PI) * 1.5; g.root.rotation.set(k < 1 ? k * g.spin : 0.12, g.ry, k < 1 ? k * 3 : 0.1); if (k >= 1 && !g.hit) { g.hit = 1; fx.burst(8, g.b.x, g.b.y + 0.2, g.b.z, 1.5, 0.7, '#ffffff', 0.35, 0, { g: -2 }); } if (k < 1) g.hit = 0; }
    // carrot: in the hand, then through the door
    this.carrotM.visible = sim.hold.kind === 'carrot'; if (this.carrotM.visible) { const p = this.me.pos, f = this.meFace; this.carrotM.position.set(p.x + Math.sin(f) * 0.62, p.y + 0.95, p.z + Math.cos(f) * 0.62); this.carrotM.rotation.set(0.3, f, 0.9); }
    this.carT += dt; { const k = this.carT / 0.6; this.carrotF.visible = k < 4; this.carrotF.position.set(lerp(6, 8, Math.min(1, k)), k < 1 ? 1 + Math.sin(k * Math.PI) * 1.2 - k * 1.3 : -0.3, lerp(0.9, 2.4, Math.min(1, k))); this.carrotF.rotation.z = Math.min(1, k) * 9; }
    // reindeer
    const D = sim.deer, tap = T * (sim.rush ? 13 : 10); this.dr.forEach((d, i) => {
      if (d.mode === 'off') return; d.t += dt; const R = d.root, q = this.roofAt(d.hy); R.visible = d.t > 0; d.body.rotation.set(0, 0, 0); d.head.rotation.set(0, 0, 0); let run = 0;
      if (d.mode === 'come') { const k = cl(d.t / 1.2, 0, 1); R.position.set(lerp(d.hx + 9, d.hx, k), q[1] + (1 - k) * (1 - k) * 3.2 + Math.sin(k * Math.PI) * 0.8, lerp(-10, q[2], k)); R.rotation.set(0, lerp(-1.3, 0.35 * Math.sin(i * 2), k), 0); run = 1; if (k >= 1) d.mode = 'on'; }
      else if (d.mode === 'on') { const s = lost ? 0 : tap + d.ph, j = Math.abs(Math.sin(s)); R.position.set(d.hx + Math.sin(T * 0.9 + d.ph) * 0.25, q[1] + j * 0.16, q[2]); R.rotation.set(0, Math.sin(T * 0.8 + d.ph) * 0.7, 0); d.body.rotation.z = Math.sin(s) * 0.09; d.head.rotation.set(Math.sin(s * 2) * 0.12, 0, Math.cos(s) * 0.12); d.legs.forEach((l, n) => { l.rotation.x = Math.max(0, Math.sin(s * 2 + (n === 0 || n === 3 ? 0 : Math.PI))) * -0.9; }); if (!lost && Math.random() < dt * 1.6) fx.add(rr(-5, 5.5), 4.25, rr(-3.2, 0.5), 0, -0.2, 0, 1.6, '#e8dcc0', 0.08, 1, { g: -2.4, alpha: 0.8 }); if (!lost && Math.random() < dt * 2.2) fx.add(R.position.x + rr(-0.3, 0.3), q[1], q[2] + 0.3, rr(-0.6, 0.6), rr(0.4, 1.2), 0.6, 0.8, '#ffffff', 0.3, 0, { g: -3 }); }
      else if (d.mode === 'jump') { if (d.t < 0) { R.visible = true; } else { const k = cl(d.t / 0.9, 0, 1), tx = 7.6 + (i % 3) * 0.75, tz = 2.1 + (i % 2) * 0.9 + (i % 3) * 0.2; d.to = [tx, tz]; R.position.set(lerp(d.from.x, tx, k), lerp(d.from.y, -0.5, k * k) + Math.sin(k * Math.PI) * 1.4, lerp(d.from.z, tz, k)); R.rotation.set(0, lerp(R.rotation.y, 1.2, 0.2), 0); run = 1; if (k >= 1) { d.mode = 'eat'; d.t = 0; } } }
      else if (d.mode === 'eat') { R.position.set(d.to[0], -0.5, d.to[1]); R.rotation.set(0, -2 + i * 0.5, 0); d.body.rotation.x = 0.16; d.head.rotation.x = 0.95 + Math.sin(T * 12 + i) * 0.1; if (D.st === 'none') { d.mode = 'go'; d.t = -i * 0.12; d.from = R.position.clone(); } }
      else if (d.mode === 'go') { const k = Math.max(0, d.t) / 1.5; R.visible = k < 1; R.position.set(d.from.x + k * k * 9, d.from.y + k * k * 9, d.from.z - k * 6); R.rotation.set(-0.35, 2, 0); run = 1; if (k >= 1) { d.mode = 'off'; R.visible = false; } }
      if (run) d.legs.forEach((l, n) => { l.rotation.x = Math.sin(T * 16 + n * 1.7 + i) * 0.8; }); else if (d.mode === 'eat') d.legs.forEach(l => { l.rotation.x = -0.16; });
    });
    // log being thrown in
    if (this.kick) { if (!this.logM) { this.logM = mesh([cyl(0.11, 0.11, 0.7, '#6e4529', 0, 0, 0, 0, 0, Math.PI / 2)]); this.S.add(this.logM); } const k = (this.kick.t += dt) / 0.32; this.logM.visible = k < 1; this.logM.position.set(lerp(this.me.pos.x, FX, k), 0.9 + Math.sin(k * Math.PI) * 0.7 - k * 0.6, lerp(this.me.pos.z - 0.3, -2.8, k)); this.logM.rotation.z = k * 8; if (k >= 1) this.kick = null; }
    // the sleepwalker
    const p = sim.player, m = this.me; if (p.inBed) { this.rise = 0; m.root.quaternion.copy(BEDQ); m.root.position.set(-4.4, 1.02, 1.65); m.pos.copy(m.root.position); this.meFace = 0; }
    else {
      this.rise = Math.min(1, this.rise + dt / 0.28); const e = smooth(0, 1, this.rise); let da = (p.face - this.meFace + Math.PI) % TAU - Math.PI; if (da < -Math.PI) da += TAU; this.meFace += da * Math.min(1, dt * 12);
      m.pos.set(lerp(-4.5, p.x, e), Math.sin(e * Math.PI) * 0.7, lerp(1.65, p.z, e)); m.root.position.copy(m.pos); m.root.rotation.set(0, this.meFace, 0);
      const v = Math.hypot(p.vx, p.vz) / 4.7; this.mePh += dt * (3 + v * 11); const s = Math.sin(this.mePh) * v; m.legL.rotation.x = s * 0.9; m.legR.rotation.x = -s * 0.9; m.body.position.y = 0.32 + Math.abs(Math.cos(this.mePh)) * 0.06 * v; m.body.rotation.set(0.06 + v * 0.12, 0, Math.sin(T * 1.6) * 0.06 * (1 - v) + s * 0.05);
      const a = p.act > 0 ? Math.sin((1 - p.act / 0.35) * Math.PI) : 0; const hh = sim.hold.kind === 'gift' ? 0.45 : 0; m.armL.rotation.set(-1.5 + hh - a * 0.9 + s * 0.12, 0, 0.12); m.armR.rotation.set(-1.5 + hh - a * 0.9 - s * 0.12, 0, -0.12);
      m.head.rotation.set(0.12 + Math.sin(T * 1.5) * 0.08, 0, Math.sin(T * 1.1) * 0.1);
    }
    if (p.inBed) { m.body.rotation.set(0, 0, 0); m.armL.rotation.set(0, 0, -0.1); m.armR.rotation.set(0, 0, 0.1); m.legL.rotation.x = m.legR.rotation.x = 0; m.head.rotation.set(0.1, -0.95, 0); }
    this.quilt.visible = !p.inBed; this.quiltL.visible = p.inBed; m.legL.visible = m.legR.visible = !p.inBed; if (p.inBed && lost) { m.root.rotation.set(0, 0.35, 0); m.root.position.set(-5.35, 0.62, 1.6); m.pos.copy(m.root.position); m.head.rotation.set(0, 0, 0); }
    m.eyesOpen.visible = lost; m.eyesShut.visible = !lost; const br = 0.5 + 0.5 * Math.sin(T * 2.2); m.mouth.scale.set(lost ? 0.9 : 0.35 + br * 0.25, lost ? 0.9 : 0.3 + br * 0.4, 1);
    m.cap.forEach((c, i) => { c.rotation.x = -0.55 + Math.sin(T * 2.1 - i * 0.7) * 0.08 - Math.hypot(p.vx, p.vz) * 0.05; c.rotation.z = Math.sin(T * 1.7 - i) * 0.1; });
    if (playing && Math.random() < dt * 0.6) this.zzz = true;
    // camera
    this.shake = Math.max(0, this.shake - dt * 0.9); const H = this.home, c = this.cam, foc = this.focus; this.camK = cl(this.camK + (foc ? dt / foc.d : -dt / 0.8), 0, 1); const k = smooth(0, 1, this.camK);
    c.position.copy(H.p); const at = this.at || (this.at = new V3()); at.copy(H.t); if (foc && k > 0) { c.position.lerp(foc.p, k); at.lerp(foc.t, k); }
    c.position.x += Math.sin(T * 0.25) * 0.12 * (1 - k); const sh = this.shake * this.shake * 0.9; c.position.x += Math.sin(T * 47) * sh; c.position.y += Math.sin(T * 39) * sh; c.lookAt(at);
  }
  // where a marker floats: always on the thing that is making the noise
  anchor(id, sim) {
    const T = this.tmp2 || (this.tmp2 = new V3());
    if (id === 'window') return T.set(SPOTS.window.ox, 3.55, -3.2); if (id === 'fire') return T.set(FX, 1.95, -2.3); if (id === 'door') return T.set(6.4, 2.95, 0.9); if (id === 'basket') return T.set(5.95, 0.85, 2.9);
    if (id === 'tree') return T.set(4.8, 1.5 + 1.3 * Math.max(0, this.treeG), -1.7); if (id === 'gift') { const g = sim.nearGift(); return g ? T.set(g.x, 0.95, g.z) : T.set(4.2, 1.2, -1.4); }
    return T.set(FX, 6.1, -4.0);
  }
  lookAtMe() { const p = this.me.pos; this.focus = { d: 0.55, p: new V3(cl(p.x * 0.9 + 0.9, -4.6, 5), p.y + 2.0, p.z + 5.2), t: new V3(p.x + 1.05, p.y + 1.0, p.z) }; }
  tear() { this.tearT = 0; }
  intro() { this.focus = { d: 1, p: new V3(-3.6, 2.55, 6.6), t: new V3(-4.75, 1.05, 1.5) }; this.camK = 1; }
  lookAtCalendar(now) { this.focus = { d: now ? 0.001 : 1.2, p: new V3(CAL.x + 0.05, CAL.y + 0.08, CAL.z + 3.1), t: new V3(CAL.x, CAL.y - 0.42, CAL.z) }; if (now) this.camK = 1; }
  render() { const M = this.R.shadowMap; if (this.ad.lazy) { M.autoUpdate = false; this.fr = (this.fr || 0) + 1; if (this.fr % 3 === 0) M.needsUpdate = true; } this.R.render(this.S, this.cam); }
}
