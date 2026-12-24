// Everyone in the house is built from the same few lumps. Each part is one merged mesh, so a crowd stays cheap.
import * as THREE from 'three';
import { ball, box, cap, cone, cyl, merge, ring, TAU } from './kit.js';
export const MAT = {
  soft: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }),
  gloss: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
};
export const SKIN = ['#f3c7a2', '#a86f47', '#e2a878', '#6e4630', '#f6d3b5', '#c98d5d', '#8a5a3c'];
export function mesh(list, mat = MAT.soft, sh = true) { const m = new THREE.Mesh(merge(list), mat); m.castShadow = sh; m.receiveShadow = sh; return m; }
const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p && p.add(g); return g; };

// Rig: root > body > head / arms, root > legs. Faces +z. o: {skin, coat, trim, legs, build(parts)}
export function person(o) {
  const root = new THREE.Group(), body = group(root, 0, 0.32, 0), W = o.wide || 1, r = { root, body };
  r.torso = mesh([ball(0.34, o.coat, 0, 0.3, 0, 1 * W, 1.02, 0.86 * W), ...(o.torso ? o.torso() : [])]); body.add(r.torso);
  r.head = group(body, 0, 0.72, 0.02);
  r.skull = mesh([ball(0.31, o.skin, 0, 0.18, 0), ball(0.055, o.nose || o.skin, 0, 0.15, 0.31), ball(0.06, o.skin, -0.3, 0.17, 0), ball(0.06, o.skin, 0.3, 0.17, 0), ...(o.head ? o.head() : [])]); r.head.add(r.skull);
  r.eyesShut = mesh([ring(0.052, 0.014, '#2b1d1a', -0.12, 0.22, 0.285, 0, -0.35, Math.PI, Math.PI), ring(0.052, 0.014, '#2b1d1a', 0.12, 0.22, 0.285, 0, 0.35, Math.PI, Math.PI)], MAT.soft, false);
  r.eyesOpen = mesh(o.wideEyes ? [ball(0.085, '#ffffff', -0.12, 0.22, 0.245), ball(0.085, '#ffffff', 0.12, 0.22, 0.245), ball(0.034, '#1c1412', -0.12, 0.22, 0.325), ball(0.034, '#1c1412', 0.12, 0.22, 0.325)] : [ball(0.042, '#1c1412', -0.115, 0.22, 0.275, 1, 1.25, 0.6), ball(0.042, '#1c1412', 0.115, 0.22, 0.275, 1, 1.25, 0.6)], MAT.gloss, false);
  r.head.add(r.eyesShut, r.eyesOpen); r.eyesShut.visible = false;
  r.mouth = mesh([ball(0.075, '#4a1518', 0, 0, 0, 1, 1, 0.45)], MAT.soft, false); r.mouth.position.set(0, 0.045, 0.285); r.head.add(r.mouth);
  const arm = s => { const g = group(body, s * 0.31 * W, 0.46, 0); g.add(mesh([cap(0.095, 0.24, o.coat, 0, -0.16, 0), ball(0.1, o.glove || o.skin, 0, -0.36, 0), ...(o.cuff ? [cyl(0.115, 0.115, 0.07, o.cuff, 0, -0.27, 0)] : [])])); return g; };
  r.armL = arm(-1); r.armR = arm(1);
  if (!o.bust) { const leg = s => { const g = group(root, s * 0.15 * W, 0.34, 0); g.add(mesh([cap(0.1, 0.12, o.legs || o.coat, 0, -0.13, 0), ball(0.12, o.shoe || '#2a2020', 0, -0.27, 0.05, 1, 0.62, 1.45)])); return g; }; r.legL = leg(-1); r.legR = leg(1); }
  return r;
}
export function sleeper() {
  const c = '#8fc4ec', w = '#eef6ff', r = person({ skin: SKIN[0], nose: '#eba98a', coat: c, legs: c, shoe: '#f4e9da', wideEyes: true,
    torso: () => [ring(0.325, 0.03, w, 0, 0.42, 0, Math.PI / 2, 0, 0, TAU, 1, 0.86, 1), ring(0.35, 0.03, w, 0, 0.27, 0, Math.PI / 2, 0, 0, TAU, 1, 0.86, 1), ring(0.31, 0.03, w, 0, 0.12, 0, Math.PI / 2, 0, 0, TAU, 1, 0.86, 1), ball(0.026, '#ffd34d', 0, 0.35, 0.3), ball(0.026, '#ffd34d', 0, 0.2, 0.3)],
    head: () => [ball(0.32, '#7a4a2b', 0, 0.22, -0.05, 1, 0.95, 0.96), ring(0.3, 0.06, w, 0, 0.36, -0.01, Math.PI / 2 - 0.12, 0, 0), ball(0.3, '#3f6fb5', 0, 0.39, -0.02, 1, 0.8, 1)] });
  // nightcap: three links that swing behind the head
  r.cap = []; let p = r.head, y = 0.58; for (let i = 0; i < 3; i++) { const g = group(p, 0, i ? 0.17 : y, i ? 0 : -0.04); g.add(mesh([cyl(0.2 - i * 0.055 - 0.05, 0.2 - i * 0.055, 0.22, i % 2 ? '#5f8fd4' : '#3f6fb5', 0, 0.06, 0), ...(i === 2 ? [ball(0.1, '#ffd34d', 0, 0.22, 0)] : [])])); r.cap.push(g); p = g; }
  return r;
}
export function santa(i) {
  const red = '#d4232b', w = '#fff7ee', r = person({ skin: SKIN[(i * 3) % SKIN.length], nose: '#e27a62', coat: red, legs: red, glove: '#2f6b3c', cuff: w, wide: 1.28,
    torso: () => [ring(0.4, 0.055, '#2a1b16', 0, 0.2, 0, Math.PI / 2, 0, 0, TAU, 1.02, 0.9, 1), box(0.15, 0.13, 0.05, '#f0c040', 0, 0.2, 0.4, 0.02), ring(0.33, 0.06, w, 0, 0.02, 0, Math.PI / 2, 0, 0, TAU, 1.1, 0.95, 1), ball(0.05, w, 0, 0.42, 0.31)],
    head: () => [ball(0.27, w, 0, 0.02, 0.12, 1.05, 0.9, 0.75), ball(0.16, w, 0, -0.14, 0.18, 1, 1.1, 0.7), ball(0.09, w, -0.09, 0.1, 0.29, 1.3, 0.6, 0.7), ball(0.09, w, 0.09, 0.1, 0.29, 1.3, 0.6, 0.7), ring(0.29, 0.075, w, 0, 0.35, 0, Math.PI / 2, 0, 0), cone(0.29, 0.5, red, 0.02, 0.6, -0.03, -0.15, 0, -0.18), ball(0.085, w, 0.12, 0.83, -0.08)] });
  r.mouth.position.set(0, 0.03, 0.345); r.mouth.scale.setScalar(0.8);
  const P = [() => [cyl(0.14, 0.14, 0.05, '#c08345', 0, -0.42, 0.14, Math.PI / 2, 0, 0, 14), ball(0.025, '#4a2b1a', 0.05, -0.38, 0.17), ball(0.025, '#4a2b1a', -0.05, -0.45, 0.17), ball(0.025, '#4a2b1a', 0.03, -0.49, 0.17)],
    () => [...Array(7)].map((_, k) => cyl(0.035, 0.035, 0.09, k % 2 ? '#d4232b' : '#ffffff', 0, -0.62 + k * 0.09, 0.12, 0, 0, 0, 8)).concat([ring(0.09, 0.035, '#ffffff', 0, 0.02, 0.21, 0, Math.PI / 2, 0, Math.PI)]),
    () => [cone(0.12, 0.2, '#f0c040', 0, -0.5, 0.12, 0, 0, 0, 14), cyl(0.03, 0.03, 0.12, '#6b3f28', 0, -0.38, 0.12), ball(0.04, '#c8962a', 0, -0.62, 0.12)]][i % 4]; if (P) r.armR.add(mesh(P()));
  if (i % 4 === 3) r.body.add(mesh([ball(0.36, '#8a5b3a', 0, 0.32, -0.42, 1, 1.1, 0.85), cyl(0.09, 0.14, 0.16, '#8a5b3a', 0.12, 0.72, -0.32, -0.4), ring(0.11, 0.03, '#e8d3a0', 0.12, 0.68, -0.33, Math.PI / 2 - 0.4)]));
  return r;
}
const COATS = [['#2f7d5b', '#e8b23a'], ['#8a4fa3', '#f2e2c4'], ['#c96a2b', '#2d5e8c'], ['#2f62a8', '#e05a4a'], ['#b23a5a', '#cfe3d0'], ['#4d7d2f', '#f0d9a0'], ['#7d5533', '#5fb3b0']];
export function caroler(i) {
  const [c, s] = COATS[i % COATS.length], w = '#fbf5e9';
  const hats = [() => [cyl(0.24, 0.24, 0.34, '#26232b', 0, 0.58, 0), cyl(0.4, 0.4, 0.04, '#26232b', 0, 0.42, 0), cyl(0.247, 0.247, 0.07, s, 0, 0.47, 0)], () => [ball(0.33, s, 0, 0.27, -0.03, 1, 0.92, 1), ring(0.31, 0.055, w, 0, 0.32, 0, Math.PI / 2 - 0.1, 0, 0), ball(0.1, w, 0, 0.6, -0.03)], () => [ring(0.3, 0.035, '#4a3a2c', 0, 0.2, 0, 0, 0, 0, Math.PI), ball(0.11, s, -0.32, 0.18, 0), ball(0.11, s, 0.32, 0.18, 0), ball(0.325, '#3a2418', 0, 0.24, -0.05, 1, 0.92, 0.95)]];
  const r = person({ skin: SKIN[(i * 2 + 1) % SKIN.length], nose: '#e58a72', coat: c, glove: s, bust: true,
    torso: () => [ring(0.23, 0.085, s, 0, 0.55, 0.02, Math.PI / 2, 0, 0), box(0.14, 0.36, 0.06, s, 0.13, 0.33, 0.3, 0.025, -0.1)], head: hats[i % 3] });
  r.book = mesh([box(0.36, 0.26, 0.03, w, 0, 0, 0, 0.01), box(0.4, 0.3, 0.02, '#8d2f2f', 0, 0, 0.02, 0.01)]); r.book.position.set(0, 0.16, 0.47); r.book.rotation.x = -0.5; r.body.add(r.book);
  r.armL.rotation.set(-1.05, 0, 0.42); r.armR.rotation.set(-1.05, 0, -0.42); return r;
}
export function reindeer(i) {
  const c = ['#8a5a38', '#7a4c2e', '#96653f'][i % 3], b = '#d9b48a', root = new THREE.Group(), body = group(root, 0, 0.62, 0), r = { root, body, legs: [] };
  body.add(mesh([cap(0.27, 0.52, c, 0, 0.1, 0, Math.PI / 2), ball(0.24, b, 0, 0.02, 0, 0.9, 0.9, 1.5), ball(0.11, '#f6ead6', 0, 0.28, -0.52), ring(0.29, 0.045, i % 2 ? '#c8333a' : '#2f7d4f', 0, 0.1, 0.12), ball(0.05, '#f0c040', 0, -0.2, 0.14)]));
  r.head = group(body, 0, 0.36, 0.42); r.head.add(mesh([cap(0.12, 0.3, c, 0, 0.02, 0.02, 0.45), ball(0.2, c, 0, 0.28, 0.12), ball(0.14, b, 0, 0.22, 0.32, 1, 0.85, 1.1), ball(0.075, i % 5 === 0 ? '#ff3b30' : '#2a1b16', 0, 0.27, 0.46), cone(0.06, 0.2, c, -0.2, 0.38, 0.05, 0, 0, 1.1), cone(0.06, 0.2, c, 0.2, 0.38, 0.05, 0, 0, -1.1),
    ...[-1, 1].flatMap(s => [cyl(0.028, 0.036, 0.42, '#e6cfa6', s * 0.17, 0.62, 0.04, 0, 0, -s * 0.38, 8), cyl(0.022, 0.028, 0.24, '#e6cfa6', s * 0.32, 0.7, 0.07, 0.2, 0, -s * 1.1, 8), cyl(0.02, 0.026, 0.2, '#e6cfa6', s * 0.18, 0.78, 0.12, 0.6, 0, s * 0.2, 8)])]));
  r.head.add(mesh([ball(0.05, '#ffffff', -0.1, 0.34, 0.27), ball(0.05, '#ffffff', 0.1, 0.34, 0.27), ball(0.028, '#1c1412', -0.1, 0.34, 0.315), ball(0.028, '#1c1412', 0.1, 0.34, 0.315)], MAT.gloss, false));
  for (const [x, z] of [[-0.15, 0.3], [0.15, 0.3], [-0.15, -0.3], [0.15, -0.3]]) { const g = group(body, x, -0.08, z); g.add(mesh([cyl(0.062, 0.048, 0.46, c, 0, -0.24, 0, 0, 0, 0, 10), cyl(0.065, 0.07, 0.1, '#2a1b16', 0, -0.49, 0.01, 0, 0, 0, 10)])); r.legs.push(g); }
  return r;
}
const WRAP = [['#d4353c', '#ffe08a'], ['#2f7d5b', '#f6ead6'], ['#3f6fb5', '#ffd34d'], ['#8a4fa3', '#9fe3d0'], ['#e2882d', '#fff3d6']];
const GG = [], giftGeo = i => GG[i %= WRAP.length] || (GG[i] = (([c, t]) => merge([box(0.62, 0.5, 0.62, c, 0, 0.25, 0, 0.05), box(0.68, 0.13, 0.68, c, 0, 0.5, 0, 0.04), box(0.14, 0.585, 0.7, t, 0, 0.285, 0), box(0.7, 0.585, 0.14, t, 0, 0.285, 0), ring(0.12, 0.045, t, -0.12, 0.66, 0, 0, 0.5, 0.5), ring(0.12, 0.045, t, 0.12, 0.66, 0, 0, -0.5, -0.5), ball(0.07, t, 0, 0.62, 0)]))(WRAP[i]));
let GE; const giftEyes = () => GE || (GE = merge([ball(0.07, '#ffffff', -0.13, 0.34, 0.33, 1, 1.1, 0.6), ball(0.07, '#ffffff', 0.13, 0.34, 0.33, 1, 1.1, 0.6), ball(0.035, '#1c1412', -0.12, 0.34, 0.37), ball(0.035, '#1c1412', 0.12, 0.34, 0.37), ball(0.05, '#3a1518', 0, 0.2, 0.355, 1.3, 0.6, 0.4)]));
export function gift() {          // a pooled present: call wrap(colour) whenever it starts standing in for another one
  const root = new THREE.Group(), body = group(root), m = new THREE.Mesh(giftGeo(0), MAT.soft), eyes = new THREE.Mesh(giftEyes(), MAT.gloss); m.castShadow = m.receiveShadow = true; body.add(m, eyes);
  return { root, body, eyes, id: 0, c: 0, wrap(c) { this.c = c; m.geometry = giftGeo(c); } };
}
export const carrot = () => mesh([cone(0.075, 0.42, '#ff8a2b', 0, 0, 0, Math.PI, 0, 0, 10), cone(0.05, 0.18, '#4fae4a', 0.03, 0.27, 0, 0, 0, -0.35, 6), cone(0.05, 0.18, '#5fc05a', -0.03, 0.27, 0, 0, 0, 0.35, 6)]);
