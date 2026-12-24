// Three.js view of the simulation: the doll's-house set, the cast, their physics and the effects. Reads Sim, never changes it.
import * as THREE from 'three';
import { AdaptiveRes, TAU, backOut, cl, lerp, rr, smooth } from './kit.js';
import { DETAIL } from './sculpt.js';
import { MAT, baubleGeo, caroler, carrot, clodGeo, cookieGeo, gift, mesh, musicBox, pip, reindeer, santa, shears, sleeper, twigGeo } from './people.js';
import { Bulbs, Contact, Flames, glow, groundOut, outside, sky, track } from './decor.js';
import { BACK, CAL, FX, WX, WW, WY0, WY1, breast, calendarFrame, calendarPage, cot, curtain, door, drawing, embers, fireLogs, furniture, logGeo, mantel, marks, note, pictures, quilt, roof, rug, sashes, shell, tag, tree } from './house.js';
import { M } from './kit.js';
import { CLOCK, WIND, reflections } from './skins.js';
import { DOT, FLAKE, Loose, Moonbeam, NEEDLE, NOTE, PAPER, PUFF, Particles, SPARK, SPLAT, STAR, STEP, Snowfall, bubble } from './fx.js';
import { Drag, Hinge, Spring, World, outOf, wob, wob2 } from './physics.js';
import { Post } from './post.js';
import { BOXES, CUE, GREEN, NIGHT, SPOTS, DOOR, MAX_GIFTS, MAX_SANTAS } from './sim.js';
import { NIGHTS, TAGS } from './story.js';
const V3 = THREE.Vector3, FOV = 30, H = Math.PI / 2, { abs, cos, exp, floor, hypot, max, min, sin, PI } = Math;
const BEDQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0, 0, -1), new V3(-1, 0, 0), new V3(0, 1, 0)));   // on his back, head on the pillow
const SOOT = ['#3a3437', '#57504f', '#241f22'], FIRE = ['#ffb02e', '#ff7a1f', '#ffe27a'], GOLDS = ['#ffe08a', '#fff4cf', '#ffc24a'], LEAVES = ['#2f8a4e', '#3fae62', '#256b3d', '#74b457'], GLASS = ['#d8232f', '#f2bd38', '#2f6fd0', '#e6e9f2', '#b02a86', '#2fa368'], NOTES = ['#ffd86b', '#8fe0ff', '#ff9fb0', '#a8f0b0'];
const angle = (a, b) => { let d = (a - b + PI) % TAU - PI; return d < -PI ? d + TAU : d; };       // the short way round
const keys = (k, K) => { for (let i = 1; i < K.length; i++) if (k <= K[i][0]) return lerp(K[i - 1][1], K[i][1], smooth(K[i - 1][0], K[i][0], k)); return K[K.length - 1][1]; };   // [moment, value] poses, eased
// what the arms and the back do for each action: [seconds, arm swing, lean], as offsets from the sleepwalking pose. First a wind-up, then the hit, then a slow way back
const ACTS = {
  close: [0.5, [[0, 0], [0.18, -1.0], [0.36, 0.35], [0.6, 0.2], [1, 0]], [[0, 0], [0.18, -0.3], [0.36, 0.42], [1, 0]]],
  throw: [0.5, [[0, -0.6], [0.16, -1.5], [0.34, 0.5], [0.6, 0.35], [1, 0]], [[0, -0.2], [0.16, -0.32], [0.34, 0.45], [1, 0]]],
  log: [0.45, [[0, 0], [0.22, 1.1], [0.5, -0.5], [1, 0]], [[0, 0], [0.22, 0.35], [0.5, -0.05], [1, 0]]],
  snip: [0.62, [[0, 0], [0.15, -0.3], [0.85, -0.3], [1, 0]], [[0, 0], [0.15, 0.14], [0.85, 0.14], [1, 0]]],
  grab: [0.36, [[0, 0.9], [0.35, 0.8], [1, 0]], [[0, 0.55], [0.35, 0.5], [1, 0]]],
  noop: [0.6, [[0, 0], [0.3, -0.45], [0.6, 0.2], [1, 0]], [[0, 0], [0.4, 0.12], [1, 0]]],
};
export { CAL };
const SHOTS = {   // [where the camera is, what it looks at]
  bed: [[-3.6, 2.55, 6.6], [-4.75, 1.05, 1.5]], mantel: [[1.05, 2.35, 1.1], [0.92, 2.02, -2.6]], clock: [[1.0, 2.62, -1.05], [0.92, 2.46, -2.74]], floor: [[-1.16, 3.6, 0.9], [-1.16, 0.05, -0.95]], santa: [[0.7, 1.75, 4.6], [1.05, 0.95, -0.9]],
  snowman: [[-10.4, 1.5, 7.9], [-8.55, 1.02, 2.5]], lamp: [[7.9, 1.55, 6.9], [9.05, 0.95, 0.2]], tracks: [[7.9, 1.75, 7.6], [8.85, 0.42, 0.8]], door: [[2.75, 1.55, 5.4], [5.85, 0.7, 1.05]],
  window: [[-3.0, 2.35, 2.4], [-3.55, 2.25, -3.6]], tree: [[1.7, 3.2, 10.4], [4.0, 2.75, -2.2]], marks: [[4.0, 1.4, 0.7], [6.4, 1.2, -0.36]], paper: [[-0.1, 1.8, 6.2], [-0.3, 1.33, 1.9]], hearth: [[1.9, 1.75, 3.0], [0.85, 0.95, -1.7]], face: [[1.25, 1.55, 1.15], [0.92, 1.28, -1.45]], roof: [[0.2, 5.6, 14.5], [0.4, 4.4, -4]],
  wake: [[-0.2, 3.4, 17.6], [-0.1, 1.75, -0.6]], sam: [[-3.2, 1.95, 6.7], [-4.85, 1.5, 1.65]], pair: [[-2.9, 2.0, 7.3], [-4.6, 1.42, 1.9]], cot: [[-3.9, 1.75, 6.3], [-5.0, 0.62, 2.9]], back: [[-1.3, 4.0, 15.4], [-1.5, 1.35, 0]], home: [[-1.6, 3.4, 13.4], [-1.9, 1.35, 0]],
};
export class View {
  constructor(parent) {
    const R = this.R = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.15;
    parent.appendChild(R.domElement); this.el = R.domElement; this.ad = new AdaptiveRes(R); this.ad.apply(); this.post = new Post(R); this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.2 : 1;
    this.S = new THREE.Scene(); this.S.background = sky(); this.S.fog = new THREE.Fog('#2a3d78', 27, 62); this.night = new THREE.Color('#2a3d78'); this.dawn = new THREE.Color('#86609a');
    this.cam = new THREE.PerspectiveCamera(FOV, 1.78, 0.5, 90); this.camK = 0; this.shake = 0; this.T = 0; this.tmp = new V3(); this.ray = new THREE.Raycaster(); this.punch = new Spring(150, 11); this.pan = new Spring(14, 7.5); this.menu = true; this.menuK = 1; this.mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    addEventListener('pointermove', e => { this.mouse.x = e.clientX / innerWidth * 2 - 1; this.mouse.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    if (matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) < 4) DETAIL.k = 1.45;   // phones get slightly coarser figures
    this.S.environment = reflections(R); this.S.environmentIntensity = 0.5; this.lights(); this.house(); this.out = outside(this.S); this.props(); this.cast(); this.physics();
    this.fx = new Particles(1500); this.S.add(this.fx.obj); this.snow = new Snowfall(this.S, DETAIL.k > 1.2 ? 900 : 1500); this.beam = new Moonbeam(this.S, { x: WX, z: BACK, w: WW, y0: WY0, y1: WY1 }, 130); this.gustT = 0; this.gust = 0; this.resize();
    if (this.post.ok) R.setRenderTarget(this.post.scene); R.compile(this.S, this.cam); R.setRenderTarget(null);        // everything that only shows up later is ready before the night begins
  }
  lights() {
    const S = this.S; S.add(this.hemi = new THREE.HemisphereLight('#b4c5f7', '#8a5f48', 1.18));
    const k = this.key = new THREE.DirectionalLight('#ffe6c8', 1.75); k.position.set(-6, 15, 13); k.target.position.set(0, 0, -1); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 4, far: 34 }); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.03; k.shadow.radius = 3; S.add(k, k.target);
    const m = this.moon = new THREE.DirectionalLight('#8fb2ff', 0.75); m.position.set(-9, 9, -22); S.add(m);                 // the moon from behind: a cool edge on everybody's shoulders
    this.fireL = new THREE.PointLight('#ff8a3c', 20, 9, 1.8); this.fireL.position.set(FX, 1.0, -1.7); this.lamp = new THREE.PointLight('#ffc98a', 6, 5, 1.6); this.lamp.position.set(-5.5, 2.0, 0.2);
    this.moonL = new THREE.PointLight('#ffe0b8', 16, 2.75, 1.0); this.moonL.position.set(WX, 3.0, -3.75); S.add(this.fireL, this.lamp, this.moonL);
  }
  house() {
    const S = this.S, ra = 0.62, rx = (y, d) => [0, 4.55 + sin(ra) * d + cos(ra) * y, -3.55 - cos(ra) * d + sin(ra) * y]; shell(S); this.bulge = { value: new V3(FX, -9, 0) }; this.breast = breast(S, this.bulge);   // the lump that travels down the chimney
    roof(S, rx, ra); this.roofAt = d => rx(0.42, d); this.sash = sashes(S); this.sashH = [new Hinge(1.95, { e: 0.32 }), new Hinge(1.95, { e: 0.32 })]; this.sashA = 0; this.door = door(S); this.doorH = new Hinge(1.8, { e: 0.34 }); this.doorT = 0;
  }
  props() {
    const S = this.S; this.carrots = furniture(S).carrots; this.quilt = quilt(false); this.quiltL = quilt(true); S.add(this.quilt, this.quiltL); rug(S); this.hang = [...mantel(S).map(o => ({ o, s: new Spring(46, 1.5), rest: o.lean })), ...pictures(S).map(o => ({ o, s: new Spring(30, 1.1), rest: 0 }))];
    const T = tree(S); this.tree = T.tree; this.star = T.star; this.treeW = T.sway; this.treeG = this.treeV = 0; this.lean = [new Spring(34, 2.6), new Spring(34, 2.6)];      // small and innocent, for now
    const day = d => { const t = new THREE.CanvasTexture(calendarPage(d)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, tx = day(24); this.days = { 24: tx, 25: day(25) }; const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.91), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9, side: THREE.DoubleSide })); cal.position.copy(CAL); this.page = cal.clone(); this.page.geometry = new THREE.PlaneGeometry(0.78, 0.91, 8, 14).translate(0, -0.455, 0); this.pageY = this.page.geometry.attributes.position.array.slice(); this.page.position.set(CAL.x, CAL.y + 0.455, CAL.z + 0.012); this.tearT = -1; S.add(cal, this.page, mesh(calendarFrame())); this.under = cal.material; this.page.material = cal.material.clone(); this.page.material.side = THREE.FrontSide; this.page.add(new THREE.Mesh(this.page.geometry, new THREE.MeshStandardMaterial({ color: '#f8eeda', roughness: 0.95, side: THREE.BackSide })));
    // what only the story needs: the backs of two pages, a drawing, a board of pencil marks, a second bed, the present from 1999, a music box
    this.notes = NIGHTS.filter(n => n.note).map((n, i) => note(n.note, i)); this.paper = drawing(); this.paperT = -1; this.hers = marks(S); this.cot = cot(); this.green = gift(); this.green.wrap(6); this.green.root.visible = false; this.greenT = -1; const lb = tag(TAGS.green); lb.position.set(0.12, 0.3, 0.36); lb.rotation.set(-0.12, 0, -0.1); this.green.body.add(lb); this.musicBox = musicBox(); this.musicBox.visible = false; S.add(...this.notes, this.paper, this.cot, this.green.root, this.musicBox);
    // fire
    this.cur = [curtain(S, WX - 1.62, 1), curtain(S, WX + 1.62, -1)]; this.billow = [new Spring(26, 3.4), new Spring(23, 3.0)]; this.flame = new Flames(this.S, FX, -2.9); this.roar = new Spring(40, 6); this.pop = 1;
    this.gFire = glow('#ff7a2c', 4.8, FX, 0.8, -2.2, 0.3); this.gLamp = glow('#ffc070', 2.7, -6.0, 1.25, 0.05, 0.42); this.gStar = glow('#ffd873', 1.5, 4.8, 2.5, -2.2, 0.5); this.gNose = glow('#ff2a18', 0.9, 0, -9, 0, 0); this.S.add(this.gFire, this.gLamp, this.gStar, this.gNose);
    const sag = (x0, x1, y, z, n, d) => ({ n, at: k => { const q = k * Math.round((x1 - x0) / 2.1); return [lerp(x0, x1, k), y - d * abs(sin(q * PI)), z]; } });
    this.bulbs = new Bulbs(this.S, [sag(-6.4, -0.12, 4.22, BACK + 0.2, 22, 0.24), sag(1.92, 6.4, 4.22, BACK + 0.2, 16, 0.24), sag(-7.1, 7.1, 4.5, -3.2, 40, 0.1)]);
    S.add(mesh(fireLogs())); this.ember = mesh(embers(), MAT.glow.clone(), false); S.add(this.ember); this.logM = mesh([logGeo(0.11, 0.7, 9).rotateZ(PI / 2)]); this.logM.visible = false; this.shears = shears(); S.add(this.logM, this.shears.root);
    this.pools = new Contact(S, [[-4.9, 0.004, 1.65, 4.6, 3.4], [-6.0, 0.004, 0.1, 1.7, 1.6], [4.8, 0.004, -2.4, 2.6, 2.4], [2.88, 0.004, -2.9, 1.8, 1.7], [5.95, 0.004, 2.9, 1.5, 1.4], [FX, 0.004, -2.2, 4.4, 1.5], [-2.72, 0.004, 1.32, 1.4, 1.0], [0, 0.003, -3.35, 15, 1.0], [-6.45, 0.003, 0, 1.0, 9], [6.45, 0.003, 0, 1.0, 9]], 72);
    // clickable areas
    this.hits = []; const hit = (id, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial()); m.position.set(x, y, z); m.visible = false; m.userData.id = id; m.updateMatrixWorld(); this.hits.push(m); }; hit('window', 3.2, 2.7, 0.8, WX, 2.35, -3.4); hit('fire', 3.2, 4.4, 1.3, FX, 2.2, -2.9); hit('tree', 1.9, 3.2, 1.6, 4.8, 1.6, -2.4); hit('door', 0.5, 2.9, 1.9, 6.6, 1.4, 0.9); hit('basket', 1.1, 1, 1.1, 5.95, 0.45, 2.9); hit('roof', 14, 2.6, 0.6, 0, 6, -4.6);
  }
  cast() {
    const soft = (r, k = 260, c = 13, g = 0.055) => Object.assign(r, { sq: new Spring(k, c), hat: new Drag(95, 6.5, g) });
    this.me = soft(sleeper(), 300, 15); this.S.add(this.me.root); this.me.pos = new V3(); this.mePh = 0; this.meFace = 0; this.rise = 0; this.me.bank = new Spring(60, 9); this.me.whip = [0, 1, 2].map(i => [new Spring(120 - i * 34, 9 - i * 2.3), new Spring(120 - i * 34, 9 - i * 2.3)]); this.me.nod = new Drag(70, 6, 0.05); this.acts = null; this.tower = [0, 1, 2].map(i => new Drag(150 - i * 38, 9 - i * 1.5, 0.014 + i * 0.013));
    this.bub = bubble(); this.bub.position.set(0.05, 0.12, 0.35); this.me.head.add(this.bub); this.bubT = 0; this.bubS = 0;
    this.car = []; for (let i = 0; i < 7; i++) { const c = soft(caroler(i)), front = i < 3; c.bx = WX + (front ? (i - 1) * 0.82 : (i - 4.5) * 0.68); c.by = front ? 0.42 : 0.92; c.bz = front ? -4.35 : -5.0; c.front = front; c.up = new Spring(105, 10.5, -1.7); c.wait = 0; c.near = 0; c.root.position.set(c.bx, -2, c.bz); c.root.visible = false; this.S.add(c.root); this.car.push(c); }
    this.carOrder = [1, 4, 5, 0, 2, 3, 6];
    this.san = []; for (let i = 0; i < MAX_SANTAS + 3; i++) { const s = soft(santa(i)); s.root.visible = false; s.id = 0; this.S.add(s.root); this.san.push(s); }
    this.gf = []; for (let i = 0; i < MAX_GIFTS + 6; i++) { const g = gift(); g.sq = new Spring(330, 13); g.lid = new Spring(210, 8); g.root.visible = false; this.S.add(g.root); this.gf.push(g); }
    this.pile = []; for (let i = 0; i < 30; i++) { const g = gift(); g.root.visible = false; g.b = null; this.S.add(g.root); this.pile.push(g); } this.pileN = 0;
    this.dr = []; const dx = [-2.2, 3.2, -5, 5.4, -0.6]; for (let i = 0; i < 5; i++) { const d = reindeer(i); d.sq = new Spring(300, 14); d.nod = new Drag(80, 6, 0.03); d.root.scale.setScalar(1.15); d.root.visible = false; d.hx = dx[i]; d.hy = 0.4 + (i % 2) * 0.5; d.mode = 'off'; d.t = 0; d.ph = i * 1.3; d.beat = 0; d.root.rotation.order = 'YXZ'; this.S.add(d.root); this.dr.push(d); }
    this.carrotM = carrot(); this.carrotM.visible = false; this.S.add(this.carrotM); this.carrotF = carrot(); this.carrotF.visible = false; this.S.add(this.carrotF); this.carB = null;
    this.faller = santa(1); this.faller.root.visible = false; this.S.add(this.faller.root); this.fall = null; this.A = {}; this.risen = false; this.morn = 0; this.mornTo = 0;
  }
  physics() {   // everything loose: thrown presents outside, glass balls, twigs, coal, snow and cookies inside
    const rug = (x, z) => ((x - FX) / 2.56) ** 2 + ((z - 0.75) / 1.77) ** 2 < 1; this.floorY = (x, z) => rug(x, z) ? 0.045 : 0.006; const ground = (x, z) => abs(x) < 6.72 && z > -3.4 && z < 3.5 ? (rug(x, z) ? 0.04 : 0) : groundOut(x, z);
    const walls = b => {
      if (b.g0 && !b.out) { if (b.x > 6.62 && b.aim != null) { b.vz = b.aim; b.aim = null; } b.out = b.x > 6.76 + b.r; return; }                                                                // on its way through the door: nothing stops it, then it turns towards its landing spot
      if (b.x > 6.76 && (b.out ||= b.x > 6.76 + b.r)) { if (b.x < 6.78 + b.r) { b.x = 6.78 + b.r; if (b.vx < 0) b.vx *= -b.e; } return; } if (b.z > 3.5) return;                         // out of the house: stays out
      const gap = b.z > DOOR.z - 0.72 && b.z < DOOR.z + 0.72 && b.y < 2.6 && this.doorH.a > 0.5; if (b.x > 6.5 - b.r && !gap) { b.x = 6.5 - b.r; if (b.vx > 0) b.vx *= -b.e; } if (b.x < -6.5 + b.r) { b.x = -6.5 + b.r; if (b.vx < 0) b.vx *= -b.e; } if (b.z < -3.4 + b.r) { b.z = -3.4 + b.r; if (b.vz < 0) b.vz *= -b.e; }
      if (b.y > 2.2) return; const B = BOXES; outOf(b, B[0].x0, B[0].x1, B[0].z0, B[0].z1, 0.9); if (b.x > -0.6 && b.x < 3.4) { if (!b.coal || b.z > -2.4) outOf(b, -0.55, 2.35, -3.4, -2.45, 2.1); outOf(b, 2.45, 3.35, -3.4, -2.6, 0.7); } outOf(b, 4.45, 5.15, -2.8, -2.1, 0.44); outOf(b, -6.44, -5.56, -0.35, 0.44, 0.78); outOf(b, 5.55, 6.35, 2.5, 3.3, 0.5);
    };
    this.world = new World(ground, walls, (b, v) => this.landed(b, v));
    this.loose = new Loose(this.S, this.world, {
      ball: { geo: baubleGeo(), mat: MAT.toy, n: 18, shadow: true, r: 0.095, e: 0.58, mu: 0.22, life: 11 }, twig: { geo: twigGeo(), mat: MAT.sheet, n: 40, r: 0.035, e: 0.12, mu: 1.4, air: 1.3, g: 9, life: 7 }, coal: { geo: clodGeo(0.055, 3, M.satin), mat: MAT.toy, n: 26, r: 0.045, e: 0.32, mu: 0.9, life: 6, coal: true },
      snow: { geo: clodGeo(0.075, 5), mat: MAT.toy, n: 44, r: 0.05, e: 0.04, mu: 2.2, life: 2.4 }, cookie: { geo: cookieGeo(), mat: MAT.toy, n: 6, shadow: true, r: 0.13, box: [0.13, 0.13, 0.03], e: 0.25, mu: 0.6, life: 14 },
    });
  }
  landed(b, v) {
    const fx = this.fx; if (b.kind === 'ball' && v > 1) fx.burst(3, b.x, b.y, b.z, 0.8, 0.4, '#ffffff', 0.12, STAR, { up: 0, hot: 1.6 });
    if (b.kind === 'snow') { fx.burst(3, b.x, b.y + 0.03, b.z, 0.9, 0.5, '#f2f7ff', 0.22, PUFF, { alpha: 0.6, up: 0, drag: 3 }); fx.add(b.x, this.floorY(b.x, b.z) + 0.004, b.z, 0, 0, 0, 5, '#33405a', rr(0.12, 0.24), SPLAT, { alpha: 0.32 }); }                        // melts into a wet spot
    if (b.g0) { fx.burst(12, b.x, b.y - 0.2, b.z, 1.9, 0.8, '#f4f8ff', 0.5, PUFF, { drag: 2.6, g: -1, up: 0, alpha: 0.8 }); fx.burst(8, b.x, b.y - 0.1, b.z, 2.4, 0.9, '#ffffff', 0.10, DOT, { g: -9, drag: 0.3, up: 0.3, floor: groundOut(b.x, b.z) }); fx.ring(b.x, groundOut(b.x, b.z) + 0.05, b.z, 1.7, 0.5, '#ffffff', { alpha: 0.5 }); this.bump(0.1); }
  }
  resize() {
    const w = innerWidth, h = innerHeight; this.R.setSize(w, h); const c = this.cam, a = w / h; c.aspect = a; const t = Math.tan(FOV / 2 * PI / 180), d = max(5.85 / t, 8.6 / (t * a)); c.updateProjectionMatrix();
    const pitch = 0.4; this.home = { p: new V3(0, 2.45 + sin(pitch) * d, -0.7 + cos(pitch) * d), t: new V3(0, 2.45, -0.7) };
  }
  project(x, y, z) { const v = this.tmp.set(x, y, z).project(this.cam); return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight }; }
  pick(px, py) {
    this.ray.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), this.cam); const h = this.ray.intersectObjects(this.hits)[0]; if (h) return { id: h.object.userData.id };
    const o = this.ray.ray.origin, d = this.ray.ray.direction, k = -o.y / d.y; return { x: o.x + d.x * k, z: o.z + d.z * k };
  }
  reset(o = {}) {   // o.chapter: which night; o.cot: is there a second bed; o.morning: it is the 25th
    this.restage(o); this.world.clear(); this.fx.clear(); for (const g of this.gf) { g.id = 0; g.root.visible = false; } for (const g of this.pile) { g.root.visible = false; g.b = null; } this.pileN = 0; for (const d of this.dr) { d.mode = 'off'; d.root.visible = false; } this.treeG = this.treeV = 0; this.carB = null; for (const s of this.san) { s.id = 0; s.root.visible = false; }
    for (const c of this.car) { c.up.set(-1.7); c.wait = 0; c.near = 0; } this.fall = null; this.faller.root.visible = false; this.tearT = -1; this.camK = 0; this.focus = null; this.rise = 0; this.bulge.value.z = 0; this.doorT = 0; this.kick = null; this.acts = null; this.logM.visible = false; this.shake = 0; this.bubT = 0; for (const d of this.tower) d.clear(); this.me.hat.clear(); this.me.nod.clear();
  }
  // ---- how the house takes a knock ----
  bump(k) { this.shake = min(0.75, max(this.shake, k)); }
  rattle(k, from) {   // lights swing, pictures tip, the tree shivers, loose things hop
    this.bump(k); this.punch.kick(-k * 2.6); this.bulbs.kick(k * 9); for (const h of this.hang) h.s.kick(rr(-1, 1) * k * 7); this.lean[0].kick(rr(-1, 1) * k * 1.6); this.lean[1].kick(rr(-1, 1) * k * 1.2);
    for (const b of this.world.L) if (!b.out && b.t > 0.2 && !b.g0) { b.vy += k * rr(2, 5); b.sleep = false; b.rest = 0; } if (from === 'roof') for (let i = 0; i < 10; i++) this.fx.add(rr(-6, 6), 4.3, rr(-3.2, 1.6), rr(-0.1, 0.1), 0, 0, rr(1.6, 2.6), '#eadfca', rr(0.05, 0.1), DOT, { g: -4.5, drag: 1.4, alpha: 0.85, floor: 0.02, delay: rr(0, 0.25) });
  }
  act(id, o = {}) { const A = ACTS[id]; this.acts = { id, t: 0, d: A[0], arm: A[1], lean: A[2], ...o }; this.me.sq.kick(-1.6); }
  onEvent(e, sim) {
    const fx = this.fx, me = this.me; if (this.tell(e, sim)) return;
    if (e.type === 'knock') { this.rattle(0.07); fx.burst(8, WX, 2.6, BACK + 0.25, 1.1, 0.7, '#f2f7ff', 0.2, PUFF, { r: 1, ry: 0.6, rz: 0.05, alpha: 0.6, g: -1 }); }
    if (e.type === 'close') {
      this.act('close'); for (const h of this.sashH) h.v = -max(9, h.a * 13); this.slam = 1; for (const c of this.car) { c.sq.kick(-4.5); c.hat.kick(rr(-2, 2), -3); }
    }
    if (e.type === 'sing') {   // the window flies open: a cold gust, snow off the sill, and everybody at full voice
      for (const h of this.sashH) h.v = rr(16, 20); this.rattle(0.2); this.billow[0].kick(9); this.billow[1].kick(8); fx.burst(34, WX, 2.3, BACK + 0.15, 3.4, 1.7, '#ffffff', 0.13, FLAKE, { g: -1.6, r: 1.1, ry: 0.7, rz: 0.1, vz: 2.6, drag: 1.1, sway: 0.9, floor: 0.03, whirl: 5 }); fx.burst(12, WX, 2.0, BACK + 0.3, 1.8, 1.0, '#eef4ff', 0.75, PUFF, { r: 1, ry: 0.5, vz: 1.6, drag: 1.8, alpha: 0.5 });
      for (let i = 0; i < 12; i++) this.loose.throw('snow', WX + rr(-1.2, 1.2), WY0 + 0.1, BACK + 0.25, rr(-0.8, 0.8), rr(0.8, 2.4), rr(1.2, 3.4), { sc: rr(0.6, 1.3) }); for (let i = 0; i < 3; i++) fx.ring(WX, 2.4, BACK + 0.5, 3.2 + i, 0.8, '#ffe9b0', { air: true, delay: i * 0.13, alpha: 0.28 });
    }
    if (e.type === 'chimney') this.fall = { t: 0, n: e.n };
    if (e.type === 'land') {   // boots first into cold ash
      fx.burst(26, FX, 0.5, -2.2, 2.7, 1.5, SOOT, 0.95, PUFF, { r: 0.5, vz: 1.2, drag: 1.7, alpha: 0.85, g: 0.5 }); fx.burst(16, FX, 0.35, -2.2, 3.4, 1.0, SOOT, 0.07, DOT, { g: -9, drag: 0.4, up: 0.2, r: 0.3, floor: 0.02 }); fx.thud(FX, 0.03, -1.5, 1.3, '#8d8078'); for (let i = 0; i < 7; i++) this.loose.throw('coal', FX + rr(-0.5, 0.5), 0.3, -2.1, rr(-2.4, 2.4), rr(1.4, 3.6), rr(1.2, 3.8), { color: '#3a3236' });
      this.rattle(0.3); fx.add(FX, 0.055, -1.75, 0, 0, 0, 9, '#1b1517', 2.1, SPLAT, { alpha: 0.5, spin: rr(0, 6) });
    }
    if (e.type === 'bounce') { this.roar.kick(9); fx.burst(34, FX, 0.7, -2.3, 4.2, 0.9, FIRE, 0.075, SPARK, { g: -5, drag: 0.8, hot: 4, vz: 1.4, floor: 0.03 }); fx.burst(12, FX, 0.8, -2.2, 1.7, 1.2, '#8a8286', 0.75, PUFF, { vz: 0.6, alpha: 0.7 }); this.rattle(0.2); for (let i = 0; i < 12; i++) fx.add(FX + rr(-0.3, 0.3), 7.25, -4.7, rr(-0.6, 0.6), rr(1.4, 3.4), rr(-0.2, 0.3), 1.8, '#c4bcc4', 0.9, PUFF, { delay: 0.5 + i * 0.05, drag: 1.5 }); if (Math.random() < 0.7) this.loose.throw('cookie', FX + rr(-0.3, 0.3), 1.2, -2.1, rr(-1, 1), 2.4, rr(1.4, 2.4), { t: -0.26 }); }
    if (e.type === 'log') { this.act('log'); this.kick = { t: 0, x: me.pos.x, z: me.pos.z, lit: e.lit }; }
    if (e.type === 'fireOut') for (let i = 0; i < 14; i++) fx.add(FX + rr(-0.45, 0.45), 0.4, -2.55, rr(-0.1, 0.1), rr(0.5, 1.1), rr(0.3, 0.6), 2.3, '#7a7278', 0.75, PUFF, { delay: i * 0.09, alpha: 0.6, drag: 0.5 });
    if (e.type === 'snip') {
      const h = 1 + this.treeG * 2.6; this.act('snip'); this.treeV -= 3.4; this.lean[0].kick(rr(1.4, 2.2) * (Math.random() < 0.5 ? -1 : 1)); this.lean[1].kick(1.6); this.bump(0.1);
      for (let i = 0; i < 3; i++) fx.burst(18, 4.8, h * (0.45 + i * 0.36), -1.6, 2.6, 2.8, LEAVES, 0.2, NEEDLE, { g: -5, drag: 1.7, r: 0.75, ry: 0.3, floor: 0.02, whirl: 9, sway: 0.5, delay: 0.1 + i * 0.12 }); for (let i = 0; i < 9; i++) this.loose.throw('twig', 4.8 + rr(-0.7, 0.7), h * rr(0.4, 1.1), -1.55 + rr(-0.2, 0.3), rr(-1.8, 1.8), rr(0.6, 2.4), rr(0.4, 2.4), { sc: rr(0.7, 1.35), t: -0.1 - i * 0.035 });
      for (let i = 0; i < 2 + (Math.random() < 0.5 ? 1 : 0); i++) this.loose.throw('ball', 4.8 + rr(-0.6, 0.6), h * rr(0.5, 0.9), -1.5, rr(-2.4, 1), rr(0.4, 1.6), rr(0.8, 2.4), { color: GLASS[floor(rr(0, 6))], sc: rr(0.8, 1.1), t: -0.2 });
      fx.burst(6, 4.8, h * 0.8, -1.4, 1.4, 0.6, GOLDS, 0.3, STAR, { hot: 2, r: 0.5 });
    }
    if (e.type === 'gift') { fx.burst(18, 4.2, 0.8, -1.5, 2.2, 0.9, GOLDS, 0.24, STAR, { g: -2, hot: 2.2 }); this.lean[1].kick(1.4); }
    if (e.type === 'split') { fx.burst(16, e.x, 0.75, e.z, 2.6, 1.7, ['#ff6b5a', '#ffd86b', '#7fd0ff', '#8ff0a0', '#ff9fd0'], 0.1, PAPER, { g: -5, drag: 1.6, up: 0.3, floor: 0.03, sway: 0.7, whirl: 8 }); fx.burst(9, e.x, 0.7, e.z, 1.9, 0.7, GOLDS, 0.3, STAR, { g: 0.5, hot: 2.6, up: 0.2 }); fx.ring(e.x, 0.06, e.z, 2.1, 0.5, '#ffe6a0', { alpha: 0.7 }); }
    if (e.type === 'grab') { this.act('grab'); fx.burst(5, me.pos.x + sin(this.meFace) * 0.5, 0.7, me.pos.z + cos(this.meFace) * 0.5, 1.1, 0.5, '#fff4cf', 0.2, STAR, { hot: 1.6 }); }
    if (e.type === 'carrot') { this.act('grab'); for (let i = 0; i < 3; i++) this.loose.throw('twig', 5.9, 0.75, 2.8, rr(-1, 0.4), rr(1.2, 2), rr(-0.8, 0.6), { sc: 0.7 }); }
    if (e.type === 'noop') { this.act('noop'); }
    if (e.type === 'hot') { fx.burst(10, e.x, 1.3, e.z, 1.9, 0.8, '#9fdcff', 0.10, SPARK, { g: -8, drag: 0.3, hot: 1.3, up: 0.3 }); const r = this.san.find(q => q.id === e.id); if (r) { r.heat = 1; r.sq.kick(5); r.hop = 0.4; r.hat.kick(rr(-3, 3), rr(-3, 3)); } fx.burst(6, e.x, 0.5, e.z, 1, 0.7, FIRE, 0.06, SPARK, { g: 2, hot: 4 }); }
    if (e.type === 'ho') { const r = this.san.find(q => q.id === e.id); if (r) { r.hoT = 0.8; for (let i = 0; i < 3; i++) fx.ring(e.x, 1.35, e.z + 0.3, 0.9 + i * 0.25, 0.5, '#fff2dc', { air: true, delay: i * 0.24, alpha: 0.32 }); } }
    if (e.type === 'throw' || e.type === 'feed') { this.doorT = 0.95; this.doorH.v = max(this.doorH.v, 13); this.act('throw'); if (e.type === 'feed') { this.carB = this.world.add({ x: me.pos.x + 0.5, y: 1.3, z: me.pos.z, vx: 4.2, vy: 3.4, vz: (DOOR.z - me.pos.z) * 4, aim: rr(1.4, 2.2), wz: -14, wx: 5, r: 0.12, box: [0.07, 0.2, 0.07], e: 0.2, mu: 0.9, sink: 0.03, life: 9, g0: 1 }); if (e.n) for (const d of this.dr) if (d.mode === 'on') { d.mode = 'jump'; d.t = -this.dr.indexOf(d) * 0.12 - 0.3; d.from = d.root.position.clone(); d.sq.kick(-4); } } }
    if (e.type === 'throw') for (let i = 0; i < e.n; i++) {   // aimed at a spot in the snow; what happens after that is up to the physics
      const g = this.pile[this.pileN++ % this.pile.length]; g.wrap(e.colors[i]); if (g.b) this.world.drop(g.b); const x = me.pos.x + 0.45, y = 0.95 + i * 0.55, z = me.pos.z, tx = rr(7.7, 9.1), tz = rr(1.5, 3.2), G = 13, t = rr(0.62, 0.76), ty = groundOut(tx, tz) + 0.4, f = cl((6.62 - x) / (tx - x), 0.05, 0.9), zd = cl(z, DOOR.z - 0.3, DOOR.z + 0.45);
      g.b = this.world.add({ x, y, z, vx: (tx - x) / t, vy: (ty - y + 0.5 * G * t * t) / t, vz: (zd - z) / (t * f), aim: (tz - zd) / (t * (1 - f)), wx: rr(-5, 7), wy: rr(-4, 4), wz: -rr(4, 9), r: 0.36, box: [0.32, 0.31, 0.32], m: 1, e: 0.16, mu: 0.75, g: G, sink: 0.07, t: -i * 0.09, g0: 1 }); g.root.visible = true; g.sq = 0; g.far = i;
    }
    if (e.type === 'deerCome') this.dr.forEach((d, i) => { if (i < e.n) { d.mode = 'come'; d.t = -i * 0.13; } });
    if (e.type === 'deerLand') { this.rattle(0.34, 'roof'); for (let i = 0; i < 14; i++) fx.add(rr(-7, 7), 4.62, -3.3, rr(-0.2, 0.2), 0, rr(0.1, 0.7), 1.5, '#ffffff', rr(0.2, 0.5), PUFF, { g: -5, drag: 1.2, delay: rr(0, 0.35), alpha: 0.9 }); }
    if (e.type === 'treeWakes') { this.treeV = 5; this.lean[0].kick(2); fx.burst(26, 4.8, 1.6, -1.7, 2.2, 1.3, ['#ffe08a', '#8ff0a0', '#ffffff'], 0.3, STAR, { hot: 2.4, r: 0.4, ry: 0.8 }); fx.ring(4.8, 0.05, -2.0, 3.4, 0.8, '#a8ffb8', { alpha: 0.7 }); }
    if (e.type === 'creak') { this.lean[0].kick(1.6); this.bump(0.08); }
    if (e.type === 'rush') { this.rattle(0.5, 'roof'); this.roar.kick(5); }
    if (e.type === 'door') { this.doorT = 1; this.doorH.v = max(this.doorH.v, 12); }
    if (e.type === 'lost') { me.sq.kick(9); this.bubPop(); this.bump(0.3); }
  }
  bubPop() { if (this.bubS < 0.03) return; const p = this.bub.getWorldPosition(this.tmp); this.fx.burst(9, p.x, p.y, p.z, 1.5, 0.45, '#d8f2ff', 0.05, DOT, { g: -5 }); this.fx.ring(p.x, p.y, p.z, 0.55, 0.3, '#d8f2ff', { air: true }); this.bubT = -2.4; this.bubS = 0; }
  // hats and hair: lag in the world, shown in the owner's own frame
  sway(r, dt, x, z, yaw, k = 1) { r.hat.step(dt, x, z, 0.55); const c = cos(yaw), s = sin(yaw), h = r.hat; r.J.x = (h.x * c - h.z * s) * k; r.J.y = (h.x * s + h.z * c) * k; }
  update(sim, dt, playing, audio) {
    const T = this.T += dt, fx = this.fx, p = sim.player; CLOCK.value = fx.u.t.value = T; const px = this.R.domElement.height / (2 * Math.tan(FOV / 2 * PI / 180));
    const lost = sim.phase === 'lost' || (sim.phase === 'awake' && !this.risen), rush = sim.rush ? 1 : 0, beat = T * (sim.k > 0.8 ? 9 : 6), mouth = audio.mouth;
    // wind: slow random gusts, stronger as the night goes on. Phases are added up, so a change of speed never makes anything jump
    const storm = 0.35 + 0.45 * sim.k + 0.4 * rush; this.gust = max(0, 0.55 + 0.55 * wob2(T * 0.33, 5)) * storm; const G = this.gust; this.gustT += dt * (0.7 + 1.5 * G); WIND.value.x = this.gustT; WIND.value.y = 0.5 + 1.3 * G; this.snow.update(T, dt, 0.5 + 2.6 * G, 0.25 + 0.5 * wob(T * 0.21, 2), 0.95 + 0.7 * G, px); fx.u.wind.value.set(0.4 + 1.6 * G, 0.2);
    this.updWindow(sim, dt, T, G, beat, mouth, lost); this.updFire(sim, dt, T, G); this.updHouse(sim, dt, T, G); this.updSantas(sim, dt, T, lost); this.updDeer(sim, dt, T, lost); this.updMe(sim, dt, T, lost); this.updGifts(sim, dt, T, lost); this.updStory(sim, dt, T);
    // loose things, and who kicks them
    const A = this.actors || (this.actors = []); A.length = 0; if (!p.inBed && !lost) A.push({ x: p.x, y: 0, z: p.z, r: 0.34, h: 1.4, vx: p.vx, vz: p.vz }); for (const s of sim.santas) if ((s.st === 'in' || s.st === 'leave') && s.t >= 0) { const l = hypot(s.tx - s.x, s.tz - s.z) || 1, v = s.st === 'leave' ? 3.4 : s.wait > 0 ? 0 : 1.35; A.push({ x: s.x, y: s.x > 6.7 ? -0.6 : 0, z: s.z, r: 0.42, h: 1.4, vx: (s.tx - s.x) / l * v, vz: (s.tz - s.z) / l * v }); } for (const d of this.dr) if (d.mode === 'eat') A.push({ x: d.root.position.x, y: -0.7, z: d.root.position.z, r: 0.42, h: 1.6, vx: 0, vz: 0 });
    this.world.step(dt, A); this.loose.draw();
    for (const g of this.pile) { const b = g.b; if (!b) continue; const R = g.root; if (b.t < 0) { R.position.set(p.x + 0.45, 0.62 + g.far * 0.56, p.z); R.quaternion.identity(); continue; } R.quaternion.set(b.q[0], b.q[1], b.q[2], b.q[3]); R.position.set(b.x, b.y, b.z).add(this.tmp.set(0, -0.31, 0).applyQuaternion(R.quaternion)); if (!b.hits && Math.random() < dt * 26) fx.add(b.x, b.y, b.z, 0, 0, 0, 0.5, GOLDS[floor(rr(0, 3))], 0.2, STAR, { hot: 1.8 }); }
    { const b = this.carB; this.carrotF.visible = !!b && b.t < b.life - 0.1; if (this.carrotF.visible) { this.carrotF.position.set(b.x, b.y, b.z); this.carrotF.quaternion.set(b.q[0], b.q[1], b.q[2], b.q[3]); } }
    // shade under everyone's feet, on the boards or on the rug
    const C = this.pools, fy = this.floorY, m = this.me; C.begin(); if (!p.inBed) C.add(m.pos.x, fy(m.pos.x, m.pos.z), m.pos.z, 1.15 / (1 + m.pos.y), 1.0 / (1 + m.pos.y));
    for (const r of this.san) if (r.root.visible && r.root.position.y < 1 && r.root.position.x < 6.4) C.add(r.root.position.x, fy(r.root.position.x, r.root.position.z), r.root.position.z, 1.45 - r.root.position.y * 0.7, 1.3 - r.root.position.y * 0.6); for (const a of Object.values(this.A)) if (a.on && !a.pose && a.r.root.position.x < 6.4) C.add(a.x, fy(a.x, a.z), a.z, 1.2, 1.05); for (const q of [...this.gf, this.green]) if (q.root.visible && q.root.position.y < 0.6) { const P = q.root.position; C.add(P.x, fy(P.x, P.z), P.z, 1.25 - P.y, 1.25 - P.y); } for (const b of this.world.L) if (b.kind === 'ball' && !b.out && b.t > 0 && b.y < 0.6 && b.z < 3.3) C.add(b.x, fy(b.x, b.z), b.z, 0.36 - b.y * 0.3); C.end();
    const wink = (r, i) => { const b = !lost && (T + i * 1.37) % (3.1 + i % 3) < 0.13; r.eyesShut.visible = b; r.eyesOpen.visible = !b; }; this.car.forEach(wink); this.san.forEach(wink); Object.values(this.A).forEach((a, i) => a.on && !a.shut ? wink(a.r, i + 2) : 0);
    if (playing && Math.random() < dt * 0.6) this.zzz = true;
    this.updLight(sim, dt, T); this.updCamera(sim, dt, T, playing, lost);
  }
  updWindow(sim, dt, T, G, beat, mouth, lost) {
    const fx = this.fx, w = sim.win, open = w.state === 'open', here = w.state !== 'quiet', press = w.state === 'muffled' ? 1 : 0; let hit = 0;
    this.sashH.forEach((h, i) => { h.k = open ? 46 : w.state === 'knock' ? 420 : 130; h.c = open ? 3.2 : 9; const a = h.step(dt, open ? 1.72 + 0.12 * wob(T * 0.9, i) : w.state === 'knock' ? 0.10 + 0.14 * wob(T * 13, i) : -0.25, open ? 26 * G * wob2(T * 1.6, i + 4) : 0); hit = max(hit, h.hit); this.sash[i].rotation.y = i ? -a : a; }); this.sashA = (this.sashH[0].a + this.sashH[1].a) / 2;
    if (hit > 4 && this.slam) { this.slam = 0; this.rattle(0.2); fx.burst(16, WX, 2.4, BACK + 0.3, 1.9, 0.9, '#f2f7ff', 0.4, PUFF, { r: 1.2, ry: 0.8, rz: 0.05, drag: 2.4, alpha: 0.7, g: -0.8 }); fx.ring(WX, 2.35, BACK + 0.35, 4.2, 0.45, '#ffffff', { air: true, alpha: 0.5 }); for (let i = 0; i < 5; i++) this.loose.throw('snow', WX + rr(-1.2, 1.2), WY0 + 0.1, BACK + 0.25, rr(-0.5, 0.5), rr(0.4, 1.2), rr(0.6, 1.6), { sc: rr(0.5, 1) }); }
    this.carOrder.forEach((ci, o) => {
      const c = this.car[ci], up = here && o < w.n; if (up !== c.want) { c.want = up; c.wait = up ? o * 0.07 : (6 - o) * 0.04; } c.wait = max(0, c.wait - dt); const y = c.up.step(dt, (c.wait > 0 ? !up : up) ? c.by : -1.75), R = c.root; R.visible = y > -1.6; if (!R.visible) return;
      const ph = beat + o * 0.9, hop = open && !lost ? abs(sin(ph)) : 0, dip = open && !lost ? max(0, 1 - hop * 3) * 0.05 : 0, sq = c.sq.step(dt, 0, 0.35) * 0.5 + c.up.v * 0.016 - dip; c.near += ((press && c.front ? 1 : 0) - c.near) * min(1, dt * 7);
      R.position.set(c.bx + (open ? sin(ph * 0.5) * 0.05 : 0), y + hop * 0.10, c.bz + c.near * 0.36); R.scale.set(1 - sq * 0.6, 1 + sq, (1 - sq * 0.6) * (1 - 0.1 * c.near)); R.rotation.z = open ? sin(beat * 0.5 + o * 1.3) * 0.11 : press * 0.02 * sin(T * 31 + o); c.body.rotation.y = open ? sin(beat * 0.25 + o) * 0.12 : 0;
      c.head.rotation.set(open ? -0.10 - 0.16 * mouth + 0.05 * sin(ph * 2) : 0.14 * press, sin(T * 0.8 + o * 2) * (press ? 0.32 : 0.15), open ? sin(ph) * 0.05 : 0); c.book.rotation.x = -0.5 + (open ? 0.07 * sin(ph * 2 + 1) : 0); c.armL.rotation.x = c.armR.rotation.x = -1.05 + (open ? 0.08 * sin(ph * 2 + 1) : 0);
      const mo = lost ? 0.2 : open ? 0.35 + mouth * (1 + 0.25 * sin(o * 3 + T * 7)) : press ? 0.25 + 0.12 * abs(sin(T * 9 + o)) : 0.4; c.mouth.scale.set(0.75 + mo * 0.35, max(0.15, mo * 1.15), 1); this.sway(c, dt, R.position.x + R.rotation.z * -0.9, R.position.z + c.head.rotation.x * 0.4, 0, 1.2);
      if (((open && mouth > 0.25) || press) && !lost && Math.random() < dt * (press ? 1.1 : 1.8)) fx.add(R.position.x, y + 1.1, R.position.z + 0.42, rr(-0.1, 0.25), rr(0.15, 0.35), press ? 0.1 : rr(0.5, 0.9), rr(0.9, 1.5), '#dfe9ff', rr(0.22, 0.36), PUFF, { alpha: 0.10, drag: 1.4, g: 0.15 });   // breath in the cold
    });
    if (open && !lost) {   // what the noise looks like
      if (Math.random() < dt * (3.2 + w.n * 1.1)) fx.add(WX + rr(-1.2, 1.3), rr(2.7, 3.3), BACK + 0.5, rr(-0.4, 1.8), rr(0.7, 1.5), rr(0.9, 2.2), rr(1.9, 2.8), NOTES[floor(rr(0, 4))], rr(0.34, 0.5), NOTE, { drag: 0.9, g: 0.35, sway: 1, hot: 1.25 }); this.wave = (this.wave || 0) + dt; if (this.wave > 0.62) { this.wave = 0; fx.ring(WX, 2.4, BACK + 0.6, 3.0 + w.n * 0.35, 1.0, '#ffe9b0', { air: true, alpha: 0.07 }); }
      if (Math.random() < dt * 24 * fx.k) fx.add(WX + rr(-1.2, 1.2), rr(1.5, 3.3), BACK + 0.1, rr(-0.4, 0.9), rr(-0.5, 0.3), rr(1.4, 3.4) * (0.7 + 0.6 * G), rr(2, 3.2), '#ffffff', rr(0.07, 0.14), FLAKE, { g: -1.3, drag: 0.9, sway: 1, floor: 0.03, spin: rr(-3, 3) });
    }
    const wd = this.sashA / 1.95; this.cwT = (this.cwT || 0) + dt * (0.35 + wd * (1.1 + 0.8 * G)); this.cur.forEach((c, i) => c.wind.set(this.billow[i].step(dt, wd * (0.62 + 0.5 * G + 0.16 * wob(T * 1.1, i)), 1.7), this.cwT + i * 2.1, 0.06 + wd * (0.75 + 0.5 * G), c.wind.w));
  }
  updFire(sim, dt, T, G) {
    const fx = this.fx, f = cl(sim.fire.fuel, 0, 1), on = f > 0 ? 0.35 + 0.65 * min(1, f * 1.4) : 0; this.fs = lerp(this.fs ?? on, on, 1 - exp(-dt * 6)); const fs = this.fs, U = this.flame.u, r = cl(this.roar.step(dt, 0, 1.6), 0, 1.6), fl = wob2(T * 4.4, 1);
    U.t.value = T; U.p.value = fs * (1 + 0.28 * r); U.roar.value = r; this.gFire.material.opacity = fs * (0.25 + 0.03 * fl + 0.18 * r); this.gFire.scale.setScalar(4.6 + 0.35 * fl + 1.5 * r);
    this.fireL.intensity = 1.6 + fs * (17 + 3.2 * fl + 10 * r); this.fireL.position.set(FX + 0.09 * wob(T * 3.1, 7), 1.0 + 0.08 * wob(T * 3.7, 8), -1.7); this.ember.material.color.setScalar(0.10 + fs * (1.5 + 0.35 * wob(T * 1.3, 3)));
    if (fs > 0.1) {
      if (Math.random() < dt * 9 * fx.k) fx.add(FX + rr(-0.45, 0.45), 0.55, -2.6, rr(-0.25, 0.25), rr(0.9, 1.9), rr(0, 0.35), rr(0.6, 1.3), '#ff9a3a', rr(0.028, 0.05), SPARK, { hot: 4, drag: 0.6, g: 0.4, sway: 0.4 });
      this.pop -= dt; if (this.pop < 0) { this.pop = rr(1.4, 4.5); fx.burst(6, FX + rr(-0.3, 0.3), 0.4, -2.45, 1.7, 0.9, FIRE, 0.045, SPARK, { hot: 4.5, g: -6, drag: 0.5, vz: 1.3, up: 0.35, floor: 0.09 }); this.roar.kick(0.9); }   // a log cracks
      if (Math.random() < dt * 5) fx.add(FX + rr(-0.15, 0.15), 7.25, -4.7, rr(0, 0.3), rr(0.7, 1.1), 0, rr(2.6, 3.8), '#8e93ab', rr(0.8, 1.2), PUFF, { alpha: 0.42, drag: 0.5, g: 0.05, sway: 0.55 });
    } else if (Math.random() < dt * 1.6) fx.add(FX + rr(-0.3, 0.3), 0.4, -2.6, 0, rr(0.3, 0.5), rr(0, 0.2), 2.2, '#77707a', 0.4, PUFF, { alpha: 0.3, drag: 0.4 });
    // a log on its way in
    const K = this.kick; if (K) { const k = (K.t += dt) / 0.4 - 0.22, L = this.logM; L.visible = k >= 0 && k < 1; const q = cl(k, 0, 1); L.position.set(lerp(K.x, FX, q), 0.95 + sin(q * PI) * 0.75 - q * 0.6, lerp(K.z - 0.3, -2.75, q)); L.rotation.set(q * 2.5, q * 0.8, q * 7); if (k >= 1) { this.kick = null; this.roar.kick(K.lit ? 15 : 10); this.bump(0.09); fx.burst(30, FX, 0.5, -2.5, 3.1, 1.2, FIRE, 0.05, SPARK, { hot: 4.5, g: -2.5, drag: 0.9, up: 0.25, r: 0.35, floor: 0.08, vz: 0.5 }); fx.burst(5, FX, 0.5, -2.3, 1.1, 1, '#8a8286', 0.55, PUFF, { alpha: 0.5 }); fx.ring(FX, 0.8, -2.2, 2.2, 0.4, '#ffb45a', { air: true, alpha: 0.45 }); } }
    // a Santa going down: sky -> stack -> the lump in the chimney breast
    const F = this.fall; if (F) {
      F.t += dt; const r = this.faller; if (F.t < 0.5) { const k = F.t / 0.5, sq = k > 0.72 ? (k - 0.72) * 1.4 : -0.12; r.root.visible = true; r.root.position.set(FX + sin(k * 9) * 0.06, 7.9 + (1 - k * k) * 2.4 - k * 0.95, -4.7); r.root.scale.set(1 - sq * 0.4, 1 + sq, 1 - sq * 0.4); r.body.rotation.z = sin(T * 30) * 0.15; r.armL.rotation.z = -2.4 + sin(T * 28) * 0.5; r.armR.rotation.z = 2.4 - sin(T * 28) * 0.5; r.J.x = 0.25 * sin(T * 17); r.J.y = -0.3; if (Math.random() < dt * 20) fx.add(FX + rr(-0.4, 0.4), 7.4, -4.3, rr(-0.8, 0.8), rr(0.2, 1), rr(0, 0.8), 0.9, '#ffffff', 0.4, PUFF, { g: -2 }); } else r.root.visible = false;
      if (F.t > 0.45) { const k = cl((F.t - 0.45) / 0.8, 0, 1), y = lerp(4.7, 1.9, k); this.bulge.value.set(FX, y + 0.05 * sin(T * 23), (1.1 + 0.1 * sin(T * 31)) * smooth(0, 0.15, k)); if (Math.random() < dt * 34 && k < 1) { fx.add(FX + rr(-1, 1), y + rr(-0.3, 0.3), -2.55, rr(-0.5, 0.5), 0, rr(0.2, 0.9), 1, '#b98a72', rr(0.05, 0.09), DOT, { g: -7, drag: 0.4, floor: 0.03 }); fx.add(FX + rr(-0.9, 0.9), y, -2.6, rr(-0.3, 0.3), -0.2, 0.4, 0.8, '#c9a692', 0.35, PUFF, { alpha: 0.4 }); } if (k < 1) this.bump(0.07); } if (F.t > 1.3) { this.fall = null; this.bulge.value.z = 0; }
    }
  }
  updHouse(sim, dt, T, G) {
    this.bulbs.update(T, sim.rush, dt, G); this.hang.forEach((h, i) => { h.o.rotation.z = h.rest + h.s.step(dt, i < 4 ? 0.035 * this.fs * wob(T * 0.9, i) : 0, 0.5); });
    // the page of the calendar: peels from the top, then sails down the way paper does
    { const k = this.tearT >= 0 ? this.tearT += dt : 0, P = this.page, A = P.geometry.attributes.position; if (k || this.torn) { this.torn = k > 0; const peel = smooth(0, 0.4, k), f = max(0, k - 0.36), curl = peel * (1.5 - min(0.9, f)); for (let i = 0; i < A.count; i++) { const y0 = this.pageY[i * 3 + 1], d = (0.455 * 2 + y0) / 0.91, a = curl * d; A.setY(i, y0 * (1 - 0.12 * a * d)); A.setZ(i, sin(a * 1.2) * 0.42 * d + 0.03 * f * sin(this.pageY[i * 3] * 7 + T * 9)); } A.needsUpdate = true; P.geometry.computeVertexNormals(); P.visible = k < 3; { const N = this.notes[this.chapter - 1]; if (N) N.visible = k >= 3; } const u = smooth(1.5, 2.6, f), q = max(0, f - 1.4); P.rotation.set(lerp(-0.5 * peel + (f ? 0.55 * sin(f * 4.1) : 0), 1.5, u), 0, f ? 0.65 * sin(f * 3.1) * (1 - u) : 0); P.position.set(CAL.x + 0.42 * sin(f * 3.1) * min(1, f * 1.5) * (1 - u), max(0.04, CAL.y + 0.455 + 0.1 * peel - f * 0.42 - 0.10 * (1 - cos(f * 6.2)) - f * f * 0.12 - 0.8 * q * q), CAL.z + 0.014 + peel * 0.12 + f * 0.22 + 1.25 * q);      // it lands face down, a step into the room
      } else { P.visible = true; P.rotation.set(0, 0, 0); P.position.set(CAL.x, CAL.y + 0.455, CAL.z + 0.012); } }
    // door
    this.doorT = max(0, this.doorT - dt); const o = this.doorT > 0 || this.ajar, H = this.doorH; H.k = o ? 90 : 26; H.c = o ? 8 : 2.6; this.door.rotation.y = H.step(dt, this.ajar || (o ? 1.72 : -0.5), o ? 14 * G * wob(T * 2, 6) : 0); if (H.hit > 1.6) { this.rattle(min(0.16, 0.03 * H.hit)); this.fx.burst(7, 6.4, 1.6, DOOR.z, 1, 0.8, '#f2f7ff', 0.3, PUFF, { r: 0.1, rz: 0.7, ry: 1.1, alpha: 0.6, g: -1 }); }
    if (H.a > 0.6 && Math.random() < dt * (this.ajar ? 7 : 22) * this.fx.k) this.fx.add(6.5, rr(0.4, 2.5), DOOR.z + rr(-0.6, 0.6), rr(-2.8, -1.2), rr(-0.4, 0.3), rr(-0.6, 0.8), rr(1.6, 2.6), '#ffffff', rr(0.07, 0.13), FLAKE, { g: -1.4, drag: 1.0, sway: 0.9, floor: 0.03, spin: rr(-3, 3) });
    // the tree: grows with a springy wobble, straight up through where the ceiling used to be, and bends like something with a trunk
    this.treeV += ((sim.tree.g - this.treeG) * 90 - this.treeV * 11) * dt; this.treeG += this.treeV * dt; const tg = max(0, this.treeG), wild = sim.tree.g > 0.55 ? 1 : 0, t = this.tree, W = this.treeW; t.scale.set(1 + tg * 0.62, 1 + tg * 1.45, 1 + tg * 0.62); t.position.z = -2.45 + tg * 0.45; t.rotation.z = sin(T * 2.3) * 0.012 * (1 + tg) + wild * wob(T * 6, 9) * 0.012;
    W.x = this.lean[0].step(dt, (0.03 + 0.05 * tg + 0.03 * wild) * wob(T * 0.8, 11), 0.5); W.y = this.lean[1].step(dt, 0.03 * wob(T * 0.7, 12) + 0.03 * tg, 0.5); W.z = T; W.w = 0.6 + 2.2 * wild + min(3, abs(this.treeV) * 1.5) + min(3, hypot(this.lean[0].v, this.lean[1].v) * 1.5);
    this.star.position.set(W.x * 1.12, 2.52, W.y * 1.12); this.star.rotation.z = -W.x * 0.9 + 0.08 * sin(T * 1.7); this.star.scale.set(1.3 / t.scale.x, 1.3 / t.scale.y, 1.3 / t.scale.z); const sy = 2.5 * t.scale.y; this.gStar.position.set(t.position.x - t.rotation.z * sy + W.x * 1.12 * t.scale.x, sy, t.position.z + 0.25 + W.y); this.gStar.material.opacity = 0.42 + 0.09 * wob(T * 1.2, 4); this.gStar.scale.setScalar(1.5 + tg * 0.5);
    if (Math.random() < dt * (0.5 + 3 * wild)) this.fx.add(4.8 + rr(-0.8, 0.8) * (1 + tg * 0.5), rr(0.8, 2.2) * (1 + tg), -1.8 + tg * 0.4, 0, 0, 0, rr(0.7, 1.2), wild ? '#c8ffb0' : '#ffe9a8', rr(0.16, 0.3), STAR, { hot: 2 }); if (abs(this.treeV) > 0.5 && Math.random() < dt * 14) this.fx.add(4.8 + rr(-0.9, 0.9), rr(0.7, 2) * (1 + tg), -1.7, rr(-0.4, 0.4), 0, rr(0, 0.5), 2.4, LEAVES[floor(rr(0, 4))], 0.12, NEEDLE, { g: -4, drag: 1.8, floor: 0.02, spin: rr(-8, 8), sway: 0.4 });
  }
  updSantas(sim, dt, T, lost) {
    const fx = this.fx, p = sim.player, live = new Set(); let rocket = 0;
    for (const s of sim.santas) {
      let r = this.san.find(q => q.id === s.id); if (!r) { r = this.san.find(q => !q.id); if (!r) continue; Object.assign(r, { id: s.id, ph: rr(0, 6), yaw: 0, hoT: 0, hop: 0, heat: 0, soot: 0, was: s.st, foot: 0, look: 0, star: 0 }); r.sq.set(0); r.hat.clear(); }
      live.add(s.id); const R = r.root, B = r.body; R.visible = s.t >= 0; if (!R.visible) continue; r.hoT = max(0, r.hoT - dt); r.hop = max(0, r.hop - dt); r.heat = max(0, r.heat - dt * 0.22); r.soot = max(0, r.soot - dt * 0.07); r.S.x = r.SA.x = r.soot * 0.8; r.S.y = r.heat; const br = sin(T * 2.1 + r.ph);
      r.armL.rotation.set(0, 0, -0.35 - 0.03 * br); r.armR.rotation.set(0, 0, 0.35 + 0.03 * br); B.rotation.set(0, 0, 0); B.position.y = 0.32; B.scale.setScalar(1); R.rotation.set(0, 0, 0); R.scale.setScalar(1); r.head.rotation.set(0, 0, 0);
      if (s.st === 'up') {   // sat down on a fire: crouch, then up the chimney like a cork
        const t = s.t; r.heat = 1; if (t < 0.42) { const c = smooth(0, 0.16, t) * (1 - smooth(0.16, 0.24, t)), z = max(0, t - 0.2); R.position.set(s.x + 0.03 * sin(T * 60) * c, 0.15 + z * z * 42, lerp(-2.3, -3.0, smooth(0.02, 0.2, t))); R.visible = R.position.y < 0.62;   // into the hearth, then up behind the bricks
          R.scale.set(1 + 0.22 * c - z * 0.7, 1 - 0.34 * c + z * 1.8, 1 + 0.22 * c - z * 0.7); if (Math.random() < 0.7) fx.add(R.position.x + rr(-0.2, 0.2), R.position.y + 0.1, R.position.z + 0.2, rr(-1, 1), rr(-1.5, 0.5), rr(0, 1), 0.5, FIRE[floor(rr(0, 3))], 0.06, SPARK, { hot: 4.5 }); }
        else { const k = t - 0.5, u = cl(k / 0.95, 0, 1), bx = FX + u * 5.5 * sin(s.id * 2.3), bz = -4.7 - 16 * u ** 1.2, by = 11.05 - (19.4 - bz) * 0.186 + sin(u * PI) * 0.2;   // always between the ridge of the roof and the top of the picture
          R.visible = k > 0 && k < 0.95; R.position.set(bx, by, bz); R.rotation.set(k * 6, 0, k * 8); R.scale.set(1, 1.12, 1); if (R.visible) { for (let i = 0; i < 2; i++) fx.add(bx + rr(-0.15, 0.15), by + rr(0, 0.6), bz + rr(0, 0.6), rr(-0.3, 0.3), rr(-0.5, 0.4), 0, rr(0.7, 1.3), '#d8d2da', rr(0.4, 0.8), PUFF, { alpha: 0.7, drag: 1 }); fx.add(bx, by + 0.3, bz + 0.3, rr(-1.4, 1.4), rr(-1.6, 0.6), rr(1, 3), 0.7, FIRE[floor(rr(0, 3))], 0.07, SPARK, { hot: 4, g: -4 }); } else if (k >= 0.95 && !r.star) { r.star = 1; fx.add(bx, by + 0.6, bz, 0, 0, 0, 0.8, '#fff4cf', 4.6, STAR, { hot: 7 }); fx.ring(bx, by + 0.6, bz, 3, 0.5, '#fff4cf', { air: true, hot: 3 }); } }   // ...and a twinkle, far away
        r.armL.rotation.z = -2.7 + 0.3 * sin(T * 26); r.armR.rotation.z = 2.7 - 0.3 * sin(T * 26); r.mouth.scale.set(1, 1.5, 1); r.J.x = 0; r.J.y = -0.4; if (t > 0.3 && t < 0.52) rocket = max(rocket, (t - 0.3) / 0.22); continue;
      }
      if (r.was === 'pop' && s.st === 'in') { r.sq.kick(-6.5); fx.thud(s.x, this.floorY(s.x, s.z), s.z, 0.8, '#9d8f86'); this.rattle(0.1); } if (s.st === 'pop') r.soot = 1; r.was = s.st;
      if (lost) { s.face = Math.atan2(p.x - s.x, p.z - s.z); s.hoS = 1; r.hoT = 0; } const run = s.st === 'leave', mv = lost ? 0 : run ? 1 : s.wait > 0 ? 0 : 0.6, ph0 = r.ph; r.ph += dt * (run ? 16 : 8) * (mv ? 1 : 0); r.yaw += angle(s.face || 0, r.yaw) * min(1, dt * 8); if (s.st === 'pop') r.yaw = 0;
      const k = s.st === 'pop' ? min(1, s.t / 0.5) : 0, hop = s.st === 'pop' ? sin(k * PI) * 0.95 : r.hop > 0 ? sin((1 - r.hop / 0.4) * PI) * 0.42 : 0, sq = cl(r.sq.step(dt, 0, 0.45) * 0.55 + (s.st === 'pop' ? 0.16 * cos(k * PI) ** 2 : 0), -0.32, 0.4); R.position.set(s.x, hop + (s.x > 6.7 ? groundOut(s.x, s.z) * smooth(6.7, 7.3, s.x) : 0), s.z); R.rotation.y = r.yaw; R.scale.set(1 - sq * 0.55, 1 + sq, 1 - sq * 0.55); if (s.st === 'pop') { B.rotation.x = 0.5 * (1 - k) - 0.15; r.armL.rotation.z = -1.9; r.armR.rotation.z = 1.9; }
      // waddle: hips roll over the standing foot, the belly follows, the head stays level and looks about
      const sw = sin(r.ph) * mv, cw = cos(r.ph) * mv; r.legL.rotation.x = sw * 0.85; r.legR.rotation.x = -sw * 0.85; r.legL.position.y = 0.34 + max(0, cw) * 0.05; r.legR.position.y = 0.34 + max(0, -cw) * 0.05; B.rotation.z += cw * 0.13; B.rotation.y += sw * 0.14; B.rotation.x += run ? 0.16 : 0.03 * mv; B.position.y = 0.32 + abs(cos(r.ph)) * 0.06 * mv; B.scale.set(1 + 0.012 * br, 1 - 0.01 * br, 1 + 0.018 * br); r.armL.rotation.x = -sw * 0.75; r.armR.rotation.x = sw * 0.75;
      const near = hypot(p.x - s.x, p.z - s.z) < 3.2 && sin(T * 0.7 + r.ph * 0.1 + s.id) > -0.2, want = lost || !mv || near ? cl(angle(Math.atan2(p.x - s.x, p.z - s.z), r.yaw), -0.9, 0.9) : 0.35 * sin(T * 0.9 + s.id * 2); r.look += (want - r.look) * min(1, dt * 5); r.head.rotation.set(lost ? 0.1 : 0, r.look, -cw * 0.09);
      if (r.hoT > 0) { const j = abs(sin(r.hoT * 12)); B.scale.set(1 + 0.09 * j, 1 - 0.06 * j, 1 + 0.12 * j); B.position.y += 0.05 * j; r.mouth.scale.set(0.95, 0.4 + j * 1.1, 1); r.head.rotation.x = -0.28 - 0.08 * j; B.rotation.x -= 0.1; r.armL.rotation.set(-0.75, 0, 0.75); r.armR.rotation.set(-0.75, 0, -0.75); } else r.mouth.scale.set(0.8, lost ? 0.15 : 0.3 + 0.05 * br, 1);
      if (run) { r.armL.rotation.set(-2.6 + 0.5 * sin(T * 21), 0, -0.6); r.armR.rotation.set(-2.6 - 0.5 * sin(T * 21), 0, 0.6); r.mouth.scale.set(1, 1.2, 1); if (Math.random() < dt * 9) fx.add(s.x, 1.5, s.z, rr(-1.2, 1.2), rr(1, 2), rr(-1, 1), 0.7, '#9fdcff', 0.07, SPARK, { g: -8, drag: 0.4, hot: 1.3 }); if (r.heat > 0.1 && Math.random() < dt * 14) fx.add(s.x - sin(r.yaw) * 0.35, 0.45, s.z - cos(r.yaw) * 0.35, rr(-0.2, 0.2), rr(0.6, 1.2), rr(-0.2, 0.2), rr(0.7, 1.2), '#e8e4ea', rr(0.25, 0.5), PUFF, { alpha: 0.45, drag: 0.8 }); if (s.x > DOOR.x - 1.6) this.doorT = max(this.doorT, 0.35); }
      if (mv && floor(ph0 / PI) !== floor(r.ph / PI)) { const q = floor(r.ph / PI) % 2 ? 1 : -1, x = s.x + cos(r.yaw) * 0.19 * q, z = s.z - sin(r.yaw) * 0.19 * q; if (s.x < 6.4) { if (r.soot > 0.12) fx.add(x, this.floorY(x, z) + 0.006, z, 0, 0, 0, 6, '#1a1416', 0.34, STEP, { alpha: 0.55 * r.soot, spin: r.yaw + PI }); if (run) fx.add(x, 0.08, z, 0, 0.3, 0, 0.5, '#cdb49a', 0.32, PUFF, { alpha: 0.35, drag: 2 }); } else fx.burst(3, x, groundOut(x, z) + 0.08, z, 1, 0.6, '#ffffff', 0.3, PUFF, { alpha: 0.7, g: -2 }); }
      if (r.soot > 0.35 && Math.random() < dt * 4 * r.soot) fx.add(s.x + rr(-0.3, 0.3), rr(0.4, 1.3), s.z + 0.2, rr(-0.2, 0.2), rr(-0.1, 0.2), rr(-0.1, 0.2), 1.1, '#3a3437', rr(0.2, 0.4), PUFF, { alpha: 0.4, g: -0.4 });
      this.sway(r, dt, R.position.x - B.rotation.z * 0.8 * cos(r.yaw), R.position.z + B.rotation.z * 0.8 * sin(r.yaw), r.yaw + r.look, 1.25);
    }
    if (!this.fall) this.bulge.value.set(FX, lerp(2.3, 5.2, rocket), rocket ? 1.05 : 0);         // the lump again, going the other way
    for (const r of this.san) if (r.id && !live.has(r.id)) { r.id = 0; r.root.visible = false; }
  }
  updGifts(sim, dt, T, lost) {
    const fx = this.fx, p = sim.player, gl = new Set(); let i0 = 0;
    for (const g of sim.gifts) {
      if (g.st === 'out') continue; let q = this.gf.find(o => o.id === g.id); if (!q) { q = this.gf.find(o => !o.id); if (!q) continue; q.id = g.id; q.wrap(g.c); q.ph = rr(0, 6); q.was = g.st; q.sq.set(0); q.lid.set(0); q.yaw = rr(-0.4, 0.4); } gl.add(g.id); const R = q.root, B = q.body; R.visible = true; R.scale.setScalar(1); R.rotation.set(0, 0, 0); B.rotation.set(0, 0, 0); let lid = 0, sq = q.sq.step(dt, 0, 0.45) * 0.55;
      if (g.st === 'pop') { const k = cl(g.t / 0.55, 0, 1); R.position.set(lerp(g.fx, g.x, k), sin(k * PI) * 1.35, lerp(g.fz, g.z, k)); const c = 0.35 + 0.65 * backOut(min(1, k * 1.25)), v = 0.22 * abs(cos(k * PI)); R.scale.set(c * (1 - v * 0.5), c * (1 + v), c * (1 - v * 0.5)); R.rotation.set(-k * TAU * (g.x > g.fx ? -1 : 1) * 0, q.yaw + k * TAU, sin(k * PI) * 0.35); lid = 0.25 * sin(k * PI); if (Math.random() < dt * 30) fx.add(R.position.x, R.position.y + 0.3, R.position.z, 0, 0, 0, 0.5, GOLDS[floor(rr(0, 3))], 0.2, STAR, { hot: 2 }); }
      else if (g.st === 'held') {   // a tower on two sleepy arms: every storey sways later and wider than the one below
        const i = sim.hold.ids.indexOf(g.id), P = this.me.pos, f = this.meFace, bx = P.x + sin(f) * 0.56, bz = P.z + cos(f) * 0.56, D = this.tower; if (i === 0) for (let j = 0; j < 3; j++) D[j].step(dt, bx, bz, 0.16 + 0.13 * j); let ox = 0, oz = 0; for (let j = 0; j <= i; j++) { ox += D[j].x; oz += D[j].z; } const h = 0.56, bob = abs(cos(this.mePh)) * 0.05 * (1 + i * 0.4);
        R.position.set(bx + ox, P.y + 0.62 + i * h + bob, bz + oz); R.rotation.set(D[i].z * 0.9, f + q.yaw * 0.3, -D[i].x * 0.9 + 0.02 * (i + 1) * sin(T * 3.1 + i)); lid = 0.04 + 0.08 * max(0, sin(T * 5 + i * 2)); if (q.was !== 'held') q.sq.kick(4); i0++;
      } else {
        if (q.was === 'pop') { q.sq.kick(-6); fx.burst(6, g.x, 0.1, g.z, 1.4, 0.6, '#d9c3a6', 0.3, PUFF, { up: 0, alpha: 0.4, drag: 3 }); this.bump(0.05); }
        const left = g.life - g.t, urge = lost ? 0 : cl(1 - left / 2.6, 0, 1); q.ph += dt * (3.2 + urge * 8); const h = abs(sin(q.ph)), c = max(0, 1 - h * 2.6); R.position.set(g.x + (urge > 0.6 ? 0.012 * sin(T * 47) * urge : 0), lost ? 0 : h * (0.10 + 0.16 * urge), g.z); sq += lost ? 0 : 0.07 * h - c * (0.07 + 0.10 * urge); R.rotation.y = lost ? Math.atan2(p.x - g.x, p.z - g.z) : sin(T * 0.7 + q.yaw * 5) * 0.5;
        const puff = urge * 0.26 * (0.75 + 0.25 * sin(T * 11)); B.rotation.z = (floor(q.ph / PI) % 2 ? 1 : -1) * h * (0.07 + 0.09 * urge); R.scale.set(1 + puff, 1, 1 + puff * 0.6); lid = g.open ? 1.5 : left < 0.32 && !lost ? 1.25 : urge > 0 ? 0.06 + (0.10 + 0.22 * urge) * max(0, sin(q.ph * 2 + 1)) : 0.02 * max(0, sin(T * 1.1 + q.yaw * 9) - 0.7); if (urge > 0.35 && Math.random() < dt * 9 * urge) fx.add(g.x + rr(-0.3, 0.3), 0.55, g.z + 0.1, rr(-0.3, 0.3), rr(0.6, 1.3), rr(-0.1, 0.4), 0.8, GOLDS[floor(rr(0, 3))], rr(0.14, 0.24), STAR, { hot: 2.2 });
      }
      q.was = g.st; q.lid.step(dt, lid); if (q.lid.x < 0) { q.lid.x = 0; q.lid.v *= -0.3; } const a = q.lid.x; q.L.set(a * 0.05, a, min(1.4, a * 1.6), 0); R.scale.x *= 1 - sq * 0.55; R.scale.z *= 1 - sq * 0.55; R.scale.y *= 1 + sq;
    }
    if (!i0) for (const d of this.tower) d.clear(); for (const q of this.gf) if (q.id && !gl.has(q.id)) { q.id = 0; q.root.visible = false; }
    // the carrot, in the hand
    this.carrotM.visible = sim.hold.kind === 'carrot'; if (this.carrotM.visible) { const P = this.me.pos, f = this.meFace; this.carrotM.position.set(P.x + sin(f) * 0.62, P.y + 0.95 + abs(cos(this.mePh)) * 0.04, P.z + cos(f) * 0.62); this.carrotM.rotation.set(0.3 + this.me.nod.z, f, 0.9 + 0.12 * sin(T * 4)); }
  }
  updDeer(sim, dt, T, lost) {
    const fx = this.fx, D = sim.deer, tap = T * (sim.rush ? 13 : 10); let nose = 0;
    this.dr.forEach((d, i) => {
      if (d.mode === 'off') return; d.t += dt; const R = d.root, B = d.body, q = this.roofAt(d.hy); R.visible = d.t > 0 || d.mode === 'jump'; B.rotation.set(0, 0, 0); B.position.set(0, 0.62, 0); d.head.rotation.set(0, 0, 0); let run = 0, sq = d.sq.step(dt, 0, 0.4) * 0.5;
      if (d.mode === 'come') {   // down from the sky at a gallop, magic dust behind
        const k = cl(d.t / 1.2, 0, 1), a = 1 - k; R.position.set(lerp(d.hx + 9, d.hx, k), q[1] + a * a * 3.2 + sin(k * PI) * 0.8, lerp(-10, q[2], k)); R.rotation.set(-0.25 * a + 0.22 * smooth(0.7, 1, k), lerp(-1.3, 0.35 * sin(i * 2), k), 0); run = 1; if (d.t > 0) this.magic(R.position, dt); sq += 0.08 * a;
        if (k >= 1) { d.mode = 'on'; d.sq.kick(-6.5); d.beat = 0; fx.burst(14, d.hx, q[1] - 0.05, q[2] + 0.2, 2.4, 1, '#ffffff', 0.6, PUFF, { g: -2.4, up: 0, drag: 1.8 }); fx.burst(10, d.hx, q[1], q[2] + 0.2, 3, 1.1, '#ffffff', 0.09, DOT, { g: -9, drag: 0.3, up: 0.3 }); fx.ring(d.hx, q[1] + 0.05, q[2] + 0.1, 2.2, 0.5, '#ffffff', { alpha: 0.6 }); }
      } else if (d.mode === 'on') {   // tap dance: a hop on every beat, hooves in pairs, weight on the landing
        const s = lost ? 0 : tap + d.ph, j = abs(sin(s)), c = max(0, 1 - j * 2.4), n = floor(s / PI); R.position.set(d.hx + sin(T * 0.9 + d.ph) * 0.3, q[1] + j * 0.2, q[2]); R.rotation.set(0, sin(T * 0.8 + d.ph) * 0.8, 0); sq += 0.05 * j - 0.09 * c; B.rotation.z = sin(s) * 0.1; B.rotation.x = 0.06 * sin(s * 0.5); d.head.rotation.set(sin(s * 2) * 0.13 - 0.05, 0.25 * sin(s * 0.5), cos(s) * 0.14); d.legs.forEach((l, m) => { l.rotation.x = max(0, sin(s * 2 + (m === 0 || m === 3 ? 0 : PI))) * -1.0 + (m < 2 ? -0.1 : 0.06); });
        if (!lost && n !== d.beat) { d.beat = n; const x = R.position.x + rr(-0.3, 0.3); fx.burst(2, x, q[1] - 0.02, q[2] + 0.25, 1.1, 0.7, '#ffffff', 0.32, PUFF, { g: -3, up: 0.1, vz: 0.4 }); if (i === 0 || n % 3 === 0) { this.bulbs.kick(0.35); for (const h of this.hang) h.s.kick(rr(-0.25, 0.25)); } if (Math.random() < 0.45) fx.add(x, 4.62, -3.28, rr(-0.2, 0.2), 0, rr(0.2, 0.6), 1.2, '#ffffff', rr(0.05, 0.12), DOT, { g: -7, drag: 0.5, floor: 0.02 }); }
        if (!lost && Math.random() < dt * 1.8) fx.add(rr(-5, 5.5), 4.25, rr(-3.2, 0.5), 0, -0.2, 0, 2, '#e8dcc0', 0.07, DOT, { g: -4, drag: 1.3, alpha: 0.8, floor: 0.02 });
      } else if (d.mode === 'jump') {
        if (d.t < 0) { sq -= 0.14 * smooth(-0.3, -0.08, d.t); d.head.rotation.x = 0.2; } else { const k = cl(d.t / 0.9, 0, 1), tx = 7.75 + (i % 3) * 0.75, tz = 2.1 + (i % 2) * 0.9 + (i % 3) * 0.2, gy = groundOut(tx, tz) - 0.02; d.to = [tx, gy, tz]; R.position.set(lerp(d.from.x, tx, k), lerp(d.from.y, gy, k * k) + sin(k * PI) * 1.5, lerp(d.from.z, tz, k)); R.rotation.set(lerp(-0.35, 0.3, k), lerp(R.rotation.y, 1.2, min(1, dt * 12)), 0); run = 1; sq += 0.12 * (1 - k); this.magic(R.position, dt); if (k >= 1) { d.mode = 'eat'; d.t = 0; d.sq.kick(-7); this.bump(0.12); fx.burst(16, tx, gy + 0.1, tz, 2.6, 1, '#ffffff', 0.6, PUFF, { g: -2, up: 0, drag: 2 }); fx.ring(tx, gy + 0.08, tz, 2.2, 0.5, '#ffffff', { alpha: 0.6 }); for (const b of this.world.L) if (b.g0 && hypot(b.x - tx, b.z - tz) < 1.5) { b.vy += rr(1.5, 3); b.sleep = false; } } }
      } else if (d.mode === 'eat') { const ch = sin(T * 12 + i); R.position.set(...d.to); R.rotation.set(0, -2 + i * 0.5, 0); B.rotation.x = 0.16; d.head.rotation.set(0.95 + ch * 0.08, 0, ch * 0.05); if (Math.random() < dt * 5) fx.add(d.to[0] + sin(-2 + i * 0.5) * 0.85, d.to[1] + 0.25, d.to[2] + cos(-2 + i * 0.5) * 0.85, rr(-0.8, 0.8), rr(0.6, 1.4), rr(-0.8, 0.8), 0.6, '#ff8a2b', 0.07, DOT, { g: -8 }); if (D.st === 'none') { d.mode = 'go'; d.t = -i * 0.12; d.from = R.position.clone(); d.sq.kick(-4); } }
      else if (d.mode === 'go') { const k = max(0, d.t) / 1.5; R.visible = k < 1; R.position.set(d.from.x + k * k * 9, d.from.y + k * k * 9, d.from.z - k * 6); R.rotation.set(-0.45 * smooth(0, 0.3, k), lerp(-2 + i * 0.5, 2, smooth(0, 0.25, k)), 0.12 * sin(T * 6 + i)); run = 1; sq += 0.06; if (d.t > 0) this.magic(R.position, dt); if (k >= 1) { d.mode = 'off'; R.visible = false; } }
      if (run) d.legs.forEach((l, n) => { l.rotation.x = sin(T * 16 + (n < 2 ? 0 : 2.4) + (n % 2) * 0.5 + i) * 0.85; }); else if (d.mode === 'eat') d.legs.forEach(l => { l.rotation.x = -0.16; });
      sq = cl(sq, -0.3, 0.3); R.scale.set(1.15 * (1 - sq * 0.5), 1.15 * (1 + sq), 1.15 * (1 - sq * 0.5)); if (d.mode !== 'eat' && !lost && Math.random() < dt * 0.7) { const f = R.rotation.y; fx.add(R.position.x + sin(f) * 0.95, R.position.y + 1.3, R.position.z + cos(f) * 0.95, sin(f) * 0.7, 0.2, cos(f) * 0.7, 1.1, '#e6eeff', 0.4, PUFF, { alpha: 0.35, drag: 1.4 }); }
      if (i === 0 && R.visible) { nose = 1; d.head.localToWorld(this.gNose.position.set(0, 0.268, 0.5)); }
    });
    this.gNose.material.opacity = nose * (0.75 + 0.12 * wob(T * 1.4, 6)); for (const d of this.dr) for (const l of d.legs) l.knee.rotation.x = max(0, -l.rotation.x) * 1.15 + max(0, l.rotation.x) * 0.25;
  }
  magic(p, dt) { const fx = this.fx; let n = dt * 40 * fx.k; while (n > 0) { if (Math.random() < n) fx.add(p.x + rr(-0.4, 0.4), p.y + rr(0.1, 0.8), p.z + rr(-0.4, 0.4), rr(-0.4, 0.4), rr(-0.5, 0.2), rr(-0.4, 0.4), rr(0.6, 1.4), ['#ffe08a', '#fff4cf', '#9fe3ff'][floor(rr(0, 3))], rr(0.14, 0.32), STAR, { hot: 2.4, g: -0.8 }); n--; } }
  updMe(sim, dt, T, lost) {
    const p = sim.player, m = this.me, v = hypot(p.vx, p.vz) / 4.7, sq = cl(m.sq.step(dt, 0, 0.5) * 0.5, -0.3, 0.4), sh = this.shears; sh.root.visible = false;
    m.root.visible = !this.risen; if (p.inBed) { this.rise = 0; m.root.quaternion.copy(BEDQ); m.root.scale.setScalar(1); m.root.position.set(-4.4, 1.02, 1.65); m.pos.copy(m.root.position); this.meFace = 0; m.body.rotation.set(0, 0, 0); m.body.position.y = 0.32; m.body.scale.setScalar(1 + 0.012 * sin(T * 2.2)); m.armL.rotation.set(0, 0, -0.1); m.armR.rotation.set(0, 0, 0.1); m.legL.rotation.x = m.legR.rotation.x = 0; m.head.rotation.set(0.1 + 0.03 * sin(T * 2.2), -0.95, 0); }
    else {
      this.rise = min(1, this.rise + dt / 0.34); const e = smooth(0, 1, this.rise), da = angle(p.face, this.meFace); this.meFace += da * min(1, dt * 12); const air = sin(e * PI);
      m.pos.set(lerp(-4.5, p.x, e), air * 0.8, lerp(1.65, p.z, e)); m.root.position.copy(m.pos); m.root.rotation.set(0, this.meFace, 0); if (this.rise >= 1 && this.up !== 1) { m.sq.kick(-4); this.fx.thud(m.pos.x, 0.03, m.pos.z, 0.5); } this.up = this.rise;
      const ph0 = this.mePh; this.mePh += dt * (3 + v * 11); const s = sin(this.mePh) * v, c = cos(this.mePh) * v, st = abs(cos(this.mePh)), stretch = sq + 0.14 * air + 0.045 * v * (st - 0.5); m.root.scale.set(1 - stretch * 0.5, 1 + stretch, 1 - stretch * 0.5);
      m.legL.rotation.x = s * 0.95; m.legR.rotation.x = -s * 0.95; m.legL.position.y = 0.34 + max(0, c) * 0.07; m.legR.position.y = 0.34 + max(0, -c) * 0.07; m.body.position.y = 0.32 + st * 0.07 * v; const bank = m.bank.step(dt, cl(-da * 0.5, -0.22, 0.22) * min(1, v * 1.4)); let arm = 0, lean = 0;
      const A = this.acts; if (A) { const k = (A.t += dt) / A.d; if (k >= 1) this.acts = null; else { arm = keys(k, A.arm); lean = keys(k, A.lean); if (A.id === 'snip') { const f = this.meFace; sh.root.visible = true; sh.root.position.set(m.pos.x + sin(f) * 0.72, 0.98, m.pos.z + cos(f) * 0.72); sh.root.rotation.set(1.15, f, 0, 'YXZ'); sh.set(0.38 * abs(cos(k * PI * 3))); } } }
      m.body.rotation.set(0.06 + v * 0.15 + lean, s * 0.10, sin(T * 1.6) * 0.06 * (1 - v) + c * 0.05 + bank); m.body.scale.setScalar(1 + 0.012 * sin(T * 2.2)); m.nod.step(dt, m.pos.x, m.pos.z, 0.3);
      const n = m.nod, cf = cos(this.meFace), sf = sin(this.meFace), nx = n.x * cf - n.z * sf, nz = n.x * sf + n.z * cf, hh = sim.hold.kind === 'gift' ? 0.45 : 0, fl = 0.07 * sin(T * 1.9) * (1 - v); m.armL.rotation.set(-1.5 + hh + arm + s * 0.12 + fl - nz * 0.8, 0, 0.12 - nx * 0.6); m.armR.rotation.set(-1.5 + hh + arm - s * 0.12 - fl - nz * 0.8, 0, -0.12 - nx * 0.6);
      m.head.rotation.set(0.12 + sin(T * 1.5) * 0.08 + nz * 1.1 - lean * 0.4, 0, sin(T * 1.1) * 0.1 - nx * 1.1 - bank * 0.6); if (v > 0.5 && floor(ph0 / PI) !== floor(this.mePh / PI)) this.fx.add(m.pos.x - sf * 0.15, 0.06, m.pos.z - cf * 0.15, -p.vx * 0.08, 0.25, -p.vz * 0.08, 0.5, '#dcc6a8', 0.26, PUFF, { alpha: 0.22, drag: 2 });
    }
    this.quilt.visible = !p.inBed; this.quiltL.visible = p.inBed; m.legL.visible = m.legR.visible = !p.inBed; if (p.inBed && lost) { m.root.rotation.set(0, 0.35, 0); m.root.position.set(-5.35, 0.62, 1.6); m.pos.copy(m.root.position); m.head.rotation.set(0, 0, 0); m.root.scale.set(1 - sq * 0.4, 1 + sq, 1 - sq * 0.4); }
    m.eyesOpen.visible = lost; m.eyesShut.visible = !lost; const br = 0.5 + 0.5 * sin(T * 2.2); m.mouth.scale.set(lost ? 0.9 : 0.35 + br * 0.25, lost ? 0.9 : 0.3 + br * 0.4, 1);
    // the nightcap: three springs in a row, each one softer than the last, so a turn runs along it like a whip
    m.hat.step(dt, m.pos.x, m.pos.z, 0.9); { const f = p.inBed ? 0 : this.meFace, c = cos(f), s = sin(f), h = m.hat; let x = -(h.x * c - h.z * s) * 2.0 + 0.05 * sin(T * 1.7), z = (h.x * s + h.z * c) * 1.9 - 0.04 * abs(cos(this.mePh)) * v * 4; m.whip.forEach(([a, b], i) => { z = a.step(dt, z * (i ? 1.05 : 1), 1.3); x = b.step(dt, x * (i ? 1.05 : 1), 1.3); m.cap[i].rotation.set(-0.5 + z * 0.62, 0, x * 0.62); }); }
    // the bubble at his nose swells while he breathes out, and bursts when it gets too loud
    this.bubT += dt; const want = lost || sim.hold.kind === 'gift' || this.bubT < 0 ? 0 : (0.04 + 0.085 * smooth(0.15, 1, br)) * min(1, this.bubT * 0.8); this.bubS += (want - this.bubS) * min(1, dt * 9); this.bub.visible = this.bubS > 0.012; this.bub.scale.setScalar(this.bubS); this.bub.position.set(0.05, 0.12 - this.bubS * 0.25, 0.35 + this.bubS * 0.85); this.bub.material.uniforms.t.value = T; const jump = sim.noise - (this.lastN ?? 0); this.lastN = sim.noise; if (jump > 2.5) this.bubPop();
  }
  updLight(sim, dt, T) {   // the night wears on: towards six the blue lets go
    const d = smooth(0.8, 1, sim.k) * (sim.phase === 'play' || sim.phase === 'won' ? 1 : 0.6); this.S.fog.color.copy(this.night).lerp(this.dawn, d * 0.75); this.S.backgroundIntensity = 1 + 0.7 * d; this.hemi.color.set('#b4c5f7').lerp(this.tc || (this.tc = new THREE.Color('#ffd0c4')), d * 0.5); this.moon.intensity = 0.75 * (1 - 0.5 * d);
    let crowd = 0; for (const c of this.car) if (c.root.visible) crowd += cl((c.up.x + 1) / 1.6, 0, 1); const B = this.beam.u; B.t.value = T; B.k.value += ((1 - 0.6 * d) * (0.9 + 0.16 * wob(T * 0.13, 3)) * (1 - 0.115 * crowd) - B.k.value) * min(1, dt * 5); B.open.value = cl(this.sashA / 1.4, 0, 1); B.fire.value.x = this.fs; B.px.value = this.R.domElement.height / (2 * Math.tan(FOV / 2 * PI / 180)); this.lamp.intensity = 6 + 0.3 * wob(T * 1.1, 2); if (this.mornTo) this.daylight(dt);
  }
  updCamera(sim, dt, T, playing, lost) {
    this.shake = max(0, this.shake - dt * 0.95); const H = this.home, c = this.cam, foc = this.focus, M = this.mouse, Q = this.calm; this.camK = cl(this.camK + (foc && !foc.out ? dt / foc.d : -dt / (foc?.out || 0.8)), 0, 1); if (foc?.out && !this.camK) this.focus = null; const k = smooth(0, 1, this.camK); this.menuK += ((this.menu ? 1 : 0) - this.menuK) * min(1, dt * 3.2); const m = this.menuK;
    const pan = this.pan.step(dt, playing ? cl(this.me.pos.x * 0.055, -0.34, 0.34) : 0); M.sx += (M.x - M.sx) * min(1, dt * 3); M.sy += (M.y - M.sy) * min(1, dt * 3);
    c.position.copy(H.p); const at = this.at || (this.at = new V3()); at.copy(H.t); c.position.x += pan; at.x += pan * 0.8;
    if (m > 0.001) { const w = min(1, c.aspect / 1.4) * m; c.position.x += w * (-2.6 + 1.0 * sin(T * 0.13) * Q + M.sx * 0.9 * Q); c.position.y += w * (-2.5 + 0.35 * sin(T * 0.17) * Q - M.sy * 0.5 * Q); c.position.z -= w * 1.6; at.x -= w * 2.45; at.y += w * 0.25; }        // the title: closer, lower, drifting a little with the mouse
    if (foc && k > 0) { let P = foc.p, A = foc.t; if (foc.drift) { P = this.fp.copy(P).addScaledVector(foc.drift, foc.age = min(9, (foc.age || 0) + dt)); } if (foc.was) { foc.k = min(1, (foc.k || 0) + dt / foc.sec); const q = smooth(0, 1, foc.k); P = this.fp.lerpVectors(foc.was[0], P, q); A = this.ft.lerpVectors(foc.was[1], A, q); } c.position.lerp(P, k); at.lerp(A, k); }
    c.position.x += sin(T * 0.25) * 0.10 * (1 - k) * Q; const a = this.shake * this.shake * 1.25 * Q, dip = this.punch.step(dt, 0, 0.5) * Q * 0.55; c.position.x += wob(T * 17, 21) * a; c.position.y += wob(T * 19, 22) * a + dip; at.y += dip * 0.6; at.x += wob(T * 15, 23) * a * 0.4; c.up.set(wob(T * 13, 24) * a * 0.05, 1, 0); c.lookAt(at); c.updateMatrixWorld();   // bubbles are placed with this very view, so they never lag behind a shake
    const P = this.post; if (P.ok) { const u = P.u, d = c.position.distanceTo(at), n = sim.stage === 'wake' ? 0 : cl((sim.noise - 50) / 50, 0, 1), h = this.project(FX, 1.15, -2.3); u.time.value = T; u.focus.value.set(d * 0.4, d * 0.7, d * (1.32 - 0.12 * k), d * (2.15 + 1.2 * k)); u.heat.value.set(h.x / innerWidth, 1 - h.y / innerHeight, 1.05 / d * 1.9, cl(this.fs * 1.1, 0, 1) * Q); u.wake.value += ((playing || lost ? n * (0.75 + 0.25 * sin(T * 4)) : 0) - u.wake.value) * min(1, dt * 4); u.sleep.value += ((playing ? 0.16 * (1 - n) : this.menu ? 0.5 : 0.15) - u.sleep.value) * min(1, dt * 2); }
  }
  // where a marker floats: always on the thing that is making the noise
  anchor(id, sim) {
    const T = this.tmp2 || (this.tmp2 = new V3());
    const W = sim.stage === 'wake'; if (id === 'window') return T.set(SPOTS.window.ox, 3.55, -3.2); if (id === 'fire') return T.set(FX, W ? 1.1 : 1.95, -2.3); if (id === 'door') return T.set(6.4, 2.95, 0.9); if (id === 'basket') return T.set(5.95, 0.85, 2.9);
    if (id === 'tree') return T.set(4.8, (W ? 2.3 : 1.5) + 1.3 * max(0, this.treeG), -1.7); if (id === 'gift') { const g = sim.nearGift(); return g ? T.set(g.x, 0.95, g.z) : T.set(4.2, 1.2, -1.4); }
    return T.set(FX, 6.1, -4.0);
  }
  lookAtMe() { const p = this.me.pos; this.focus = { d: 0.55, p: new V3(cl(p.x * 0.9 + 0.9, -4.6, 5), p.y + 2.0, p.z + 5.2), t: new V3(p.x + 1.05, p.y + 1.0, p.z) }; }
  tear() { this.tearT = 0; }
  intro() { this.shot('bed'); this.menuK = 0; }
  // a named view. sec: glide there (0 cuts), drift: how it goes on moving, per second
  shot(name, sec = 0, drift) {
    const [p, t] = SHOTS[name], was = sec && this.focus && this.camK > 0.95 ? [this.cam.position.clone(), this.at.clone()] : null; this.fp ||= new V3(); this.ft ||= new V3();
    this.focus = { d: sec || 0.001, p: new V3(...p), t: new V3(...t), was, sec, drift: drift && new V3(...drift) }; if (!sec || was) this.camK = 1; if (!sec) this.shake = 0;
  }
  release(sec = 0.8) { if (this.focus) this.focus.out = sec; }        // back to the whole house
  // ---- the story: people and things that are only there for a moment ----
  who(k) {   // made the first time somebody asks for them
    if (this.A[k]) return this.A[k]; const r = { blank: () => santa(0, 'blank'), dad: () => santa(0, 'dad'), pip, sam: () => sleeper(true) }[k]();
    r.sq = new Spring(260, 13); r.hat = new Drag(95, 6.5, 0.05); r.root.visible = false; this.S.add(r.root); return this.A[k] = { k, r, on: false, x: 0, z: 0, yaw: 0, face: 0, ph: 0, talk: 0, look: 0, t: 0, scale: { dad: 1.1, sam: 1.12, pip: 0.97 }[k] || 1 };
  }
  enter(k, o) { const a = this.who(k); Object.assign(a, { on: true, to: null, pose: null, shut: false, talk: 0, look: 0, lookTo: 0, v: 1.3, t: 0, y: null, out: false, still: false, reach: false, slow: 0, nod: 0 }, o); if (o.face == null) a.face = a.yaw; else if (o.yaw == null) a.yaw = o.face; return a; }
  leave(k, magic) { const a = this.A[k]; if (!a || !a.on) return; a.on = false; a.r.root.visible = false; if (magic) this.vanish(a.x, a.z, 1); }
  talk(k, sec) { const a = this.A[k]; if (a) a.talk = sec; }
  vanish(x, z, n = 0.6) { const fx = this.fx; fx.burst(12 * n, x, 0.8, z, 1.5, 1.4, '#eaf1ff', 0.7, PUFF, { r: 0.25, ry: 0.6, drag: 2, g: 0.5, alpha: 0.6 }); fx.burst(16 * n, x, 0.9, z, 1.1, 2.2, '#ffffff', 0.11, FLAKE, { r: 0.3, ry: 0.7, drag: 1.4, g: -0.7, sway: 0.8, floor: 0.03, whirl: 4 }); fx.burst(6 * n, x, 1, z, 1.2, 1.2, GOLDS, 0.24, STAR, { r: 0.3, ry: 0.5, hot: 2 }); }
  restage(o) {   // o as for reset
    this.chapter = o.chapter || 1; this.risen = false; for (const k in this.A) { this.A[k].on = false; this.A[k].r.root.visible = false; } const D = this.A.dad; if (D) { D.r.head.add(D.r.beard); D.r.beard.position.set(0, 0, 0); D.r.beard.rotation.set(0, 0, 0); D.r.beard.scale.setScalar(1); } if (this.A.pip) this.boots(true);
    for (const n of [...this.notes, ...this.hers, this.paper, this.green.root, this.musicBox]) n.visible = false; this.paperT = this.greenT = -1; this.ajar = 0; for (const c of this.carrots) c.visible = true; this.ate = 0; this.out.tracks.material.opacity = o.morning ? 0 : 1; this.snowOver = false; this.under.map = this.page.material.map = this.days[24];
    if (o.chapter === 2) this.who('blank'); if (o.chapter === 3) for (const k of ['dad', 'pip', 'sam']) this.who(k); this.cot.visible = !!o.cot; if (o.cot) this.tuck();
    if (o.morning) { this.under.map = this.page.material.map = this.days[25]; this.sunrise(true); this.risen = true; } else if (this.mornTo) this.sunset();
  }
  tuck() { this.cot.visible = true; this.cot.up.visible = true; this.cot.flat.visible = false; this.enter('pip', { x: -4.42, z: 3.02, y: 0.6, pose: 'cot', shut: true }); this.A.pip.r.plugs.visible = true; }
  boots(both) { const r = this.A.pip.r, b = r.boots[1]; if (both) { r.legR.add(b); b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); } else { r.armR.add(b); b.position.set(-0.05, -0.12, 0.14); b.rotation.set(0.5, 0, 0.1); } }
  sunrise(now) { this.dayMap ||= sky(true); this.nightMap ||= this.S.background; this.S.background = this.dayMap; for (const o of this.out.night) o.visible = false; this.mornTo = 1; this.morn = now ? 1 : 0; }
  sunset() { this.S.background = this.nightMap; for (const o of this.out.night) o.visible = true; this.mornTo = this.morn = 0; this.key.color.set('#ffe6c8'); this.key.intensity = 1.75; this.hemi.intensity = 1.18; this.beam.u.day.value = 0; }
  daylight(dt) {   // slowly: nothing in this house is ever switched on at once
    this.morn += (this.mornTo - this.morn) * min(1, dt * 0.55); const k = this.morn, C = this.dc || (this.dc = ['#cfd9ee', '#fff0dc', '#e9f0ff'].map(c => new THREE.Color(c)));
    this.S.fog.color.copy(this.night).lerp(C[0], 0.25 + 0.75 * k); this.S.backgroundIntensity = 0.35 + 0.65 * k; this.hemi.color.copy(C[2]); this.hemi.intensity = 0.85 + 0.75 * k; this.key.color.copy(C[1]); this.key.intensity = 0.8 + 1.65 * k; this.moon.intensity = 0.3; this.lamp.intensity *= 1 - 0.8 * k; this.gLamp.material.opacity = 0.42 * (1 - 0.7 * k); this.beam.u.day.value = 1; this.beam.u.k.value = 0.2 + 0.95 * k;
  }
  // the parts of the night that belong to the story; true: nothing else to do for this event
  tell(e, sim) {
    const fx = this.fx, me = this.me;
    if (e.type === 'carrot' && this.chapter === 3) { const c = this.carrots[8 - this.ate++]; if (c) c.visible = false; return false; }
    if (e.type === 'green') { this.greenT = 0; return true; }
    if (e.type === 'corner') {
      for (const s of e.santas) this.vanish(s.x, s.z); for (const g of e.gifts) this.vanish(g.x, g.z, 0.5); for (const s of this.san) { s.id = 0; s.root.visible = false; } for (const c of this.carrots) c.visible = false; this.fall = null; this.faller.root.visible = false; this.bulge.value.z = 0; this.carB = null; this.acts = null;
      for (const d of this.dr) if (d.mode === 'on' || d.mode === 'eat') { d.mode = 'go'; d.t = 0; d.from = d.root.position.clone(); } else { d.mode = 'off'; d.root.visible = false; } if (this.cot.visible) { this.cot.up.visible = false; this.cot.flat.visible = true; } if (this.A.pip) { this.A.pip.r.plugs.visible = false; this.A.pip.on = false; this.A.pip.r.root.visible = false; } this.roar.kick(4); return true;
    }
    if (e.type === 'rouse') {
      if (e.id === 'window') { this.onEvent({ type: 'sing', n: 7 }, sim); this.act('noop'); }
      if (e.id === 'tree') { this.act('noop'); this.onEvent({ type: 'treeWakes' }, sim); this.treeV = 7; this.rattle(0.25); }
      if (e.id === 'gift') { this.act('grab'); this.paperT = 0; const g = sim.gifts[0]; fx.burst(26, g.x, 0.7, g.z, 2.9, 1.8, ['#ff6b5a', '#ffd86b', '#7fd0ff', '#8ff0a0', '#ff9fd0'], 0.11, PAPER, { g: -5, drag: 1.6, up: 0.3, floor: 0.03, sway: 0.7, whirl: 8 }); fx.burst(12, g.x, 0.7, g.z, 1.9, 0.9, GOLDS, 0.3, STAR, { g: 0.5, hot: 2.4, up: 0.2 }); }
      if (e.id === 'fire') { this.act('log'); this.onEvent({ type: 'fireOut' }, sim); fx.burst(16, FX, 0.5, -2.4, 1.8, 1.3, '#cfd6e6', 0.7, PUFF, { alpha: 0.6, drag: 1.4, g: 1 }); }
      if (e.id === 'basket') { this.act('grab'); this.onEvent({ type: 'deerCome', n: 5 }, sim); for (let i = 0; i < 4; i++) this.loose.throw('twig', 5.9, 0.75, 2.8, rr(-1.4, 0.6), rr(1.4, 2.6), rr(-1, 0.6), { sc: 0.7 }); }
      return true;
    }
    if (e.type === 'awake') { me.sq.kick(9); this.bubPop(); this.bump(0.2); return true; }
    return e.type === 'hat' || e.type === 'notYet';
  }
  unbeard() { const r = this.who('dad').r; r.armR.add(r.beard); r.beard.position.set(0.02, -0.42, 0.12); r.beard.rotation.set(0.9, 0.2, 0.2); r.beard.scale.setScalar(0.82); this.fx.burst(8, FX, 1.3, -1.35, 0.7, 0.9, '#ffffff', 0.16, PUFF, { alpha: 0.5, drag: 2 }); r.sq.kick(2.5); }
  updStory(sim, dt, T) {
    // the present that must not be opened: it only ever stands there
    if (this.greenT >= 0) { const t = this.greenT += dt, k = cl(t / 0.7, 0, 1), G = this.green, R = G.root; R.visible = true; R.position.set(lerp(4.3, GREEN.x, k), sin(k * PI) * 1.1, lerp(-1.7, GREEN.z, k)); R.rotation.y = -0.25 + (1 - k) * 5; R.scale.setScalar(0.35 + 0.65 * backOut(k)); }
    if (this.paperT >= 0) {   // the drawing comes up out of the box, is looked at, and ends up on the rug
      const t = this.paperT += dt, g = sim.gifts[0], P = this.paper, k = smooth(0.35, 1.3, t), d = smooth(5.4, 6.6, t), gx = g ? g.x : -0.3, gz = g ? g.z : 1.9; P.visible = t > 0.35; P.position.set(gx + d * 0.95, lerp(0.35, 1.42, k) * (1 - d) + 0.06 * d + 0.03 * sin(T * 1.7) * k * (1 - d), gz + 0.42 * k - 0.3 * d); P.rotation.set(-0.1 - (H - 0.12) * d, 0.05 * sin(T * 1.1) * (1 - d), 0.03 * sin(T * 1.4) + 0.25 * d); P.scale.setScalar(0.3 + 0.7 * k);
    }
    if (sim.bare && this.carrots[0].visible) for (const c of this.carrots) c.visible = false;
    if (this.snowOver) this.out.tracks.material.opacity = max(0, this.out.tracks.material.opacity - dt * 0.34);
    const P = this.A.pip; if (P && P.on && P.out && sim.stage === 'wake') { const k0 = CUE.corner / NIGHT, k = cl((sim.k - k0) / (1 - k0), 0, 1), [x, z] = track(0.3 + 0.48 * k); P.to = [x, z]; P.v = 0.95; P.lookTo = !P.go && sin(T * 0.6) > 0.55 ? -1.0 : 0; }       // along his footprints, looking back now and then
    for (const k in this.A) { const a = this.A[k]; if (a.on) this.pose(a, dt, T); }
    const B = this.musicBox; if (B.visible && P) { P.r.body.localToWorld(B.position.set(0, 0.2, 0.42)); B.quaternion.copy(P.r.root.quaternion); }
  }
  pose(a, dt, T) {   // walking, standing, talking, sitting on a bed, lying in one
    const r = a.r, R = r.root, B = r.body, br = sin(T * 2.1 + a.scale * 9), S = a.scale; a.t += dt; a.talk = max(0, a.talk - dt); let go = 0;
    if (a.to) { const dx = a.to[0] - a.x, dz = a.to[1] - a.z, l = hypot(dx, dz), s = min(l, a.v * dt); if (l > 0.03) { a.x += dx / l * s; a.z += dz / l * s; a.face = Math.atan2(dx, dz); go = 1; } else { a.to = null; if (a.then != null) a.face = a.then; } }
    a.go = go; a.yaw += angle(a.face, a.yaw) * min(1, dt * (a.slow || 6)); a.ph += dt * (5.2 + a.v * 3.4) * go; a.w = (a.w || 0) + (go - (a.w || 0)) * min(1, dt * 9); const sw = sin(a.ph) * a.w, cw = cos(a.ph) * a.w, sq = cl(r.sq.step(dt, 0, 0.45) * 0.5, -0.3, 0.35);
    R.visible = true; R.rotation.set(0, a.yaw, 0); R.scale.set(S * (1 - sq * 0.5), S * (1 + sq), S * (1 - sq * 0.5)); R.position.set(a.x, (a.y ?? (a.x > 6.7 ? groundOut(a.x, a.z) * smooth(6.7, 7.3, a.x) : this.floorY(a.x, a.z))) + abs(cw) * 0.03, a.z);
    B.position.y = 0.32; B.rotation.set(0.03 * a.w, sw * 0.1, cw * 0.05); B.scale.setScalar(1 + 0.011 * br); if (r.legL) { r.legL.visible = r.legR.visible = true; r.legL.rotation.set(sw * 0.8, 0, 0); r.legR.rotation.set(-sw * 0.8, 0, 0); r.legL.position.y = 0.34 + max(0, cw) * 0.05; r.legR.position.y = 0.34 + max(0, -cw) * 0.05; }
    r.armL.visible = r.armR.visible = a.pose !== 'cot'; r.armL.rotation.set(-sw * 0.7, 0, -0.16 - 0.02 * br); r.armR.rotation.set(sw * 0.7, 0, 0.16 + 0.02 * br); a.look += ((a.lookTo || 0) - a.look) * min(1, dt * 5); r.head.rotation.set((a.nod || 0) + 0.02 * br, a.look, 0.03 * sin(T * 0.9 + S * 5));
    const m = a.talk > 0 ? 0.3 + 0.6 * abs(sin(T * 10.5) * sin(T * 6.1 + 1)) : 0; r.mouth.scale.set(0.62 + m * 0.2, 0.2 + m, 1); if (a.talk > 0) r.head.rotation.x += 0.035 * sin(T * 7); if (a.shut) { r.eyesShut.visible = true; r.eyesOpen.visible = false; }
    if (a.pose === 'cot') { R.quaternion.copy(BEDQ); R.scale.setScalar(S * 0.95); r.legL.visible = r.legR.visible = false; r.head.rotation.set(0.06 + 0.02 * br, -0.85, 0); r.mouth.scale.set(0.4, 0.22 + 0.1 * br, 1); }
    if (a.pose === 'bed') { r.legL.visible = r.legR.visible = false; r.armL.rotation.set(-0.5, 0, -0.14); r.armR.rotation.set(a.reach ? -1.15 : -0.5, 0, a.reach ? -0.15 : 0.14); }                                    // sitting up, the quilt over his knees
    if (a.pose === 'edge') { r.legL.rotation.x = -1.35 + 0.1 * sin(T * 2.6); r.legR.rotation.x = -1.35 - 0.1 * sin(T * 2.6 + 0.7); r.armL.rotation.set(-1.05, 0, 0.32); r.armR.rotation.set(-1.05 + 0.1 * sin(T * 5), 0, -0.32); r.head.rotation.x += 0.12; }     // on the edge of the bed, with something in her lap
    if (a.pose === 'boot') { const h = a.talk > 0 || a.still ? 0 : abs(sin(T * 5.2)); R.position.y += 0.06 * h; B.rotation.set(0.42 - (a.still ? 0.36 : 0), 0, 0.08 * sin(T * 5.2) * (a.still ? 0 : 1)); r.legR.rotation.x = a.still ? 0 : -1.05; r.armL.rotation.set(-0.9, 0, 0.2); r.armR.rotation.set(-0.75, 0, -0.15); }          // one on, one to go
    if (a.pose === 'beard') { const k = keys(a.t, [[0, 0], [0.5, 1], [1.0, 1], [1.7, 0]]); r.armR.rotation.set(-2.15 * k - 0.1, 0, lerp(0.16, -0.55, k)); B.rotation.x += 0.08 * k; r.head.rotation.x -= 0.12 * k; }
    this.sway(r, dt, a.x, a.z, a.yaw);
  }
  clearRoom(sim) {   // behind closed eyes: everybody has gone home
    sim.santas = []; sim.gifts = []; sim.hold = { kind: null, n: 0, ids: [] }; Object.assign(sim.win, { state: 'quiet', t: 1e9 }); sim.deer.st = 'none'; sim.fire.fuel = 0.55; sim.rush = false; sim.tree.g = this.treeG = 0.08; this.treeV = 0; sim.player.inBed = true; this.acts = null; this.ajar = 0; this.doorT = 0; this.fall = null;
    for (const d of this.dr) { d.mode = 'off'; d.root.visible = false; } for (const c of this.car) c.up.set(-1.75); for (const k in this.A) this.leave(k); this.world.clear(); this.fx.clear(); this.shake = 0; for (const o of [this.green.root, this.paper, this.musicBox]) o.visible = false; this.greenT = this.paperT = -1; for (const h of this.sashH) h.a = h.v = 0;
  }
  lookAtCalendar(now) { this.focus = { d: now ? 0.001 : 1.2, p: new V3(CAL.x + 0.05, CAL.y + 0.08, CAL.z + 3.6), t: new V3(CAL.x, CAL.y - 0.24, CAL.z) }; if (now) this.camK = 1; }
  get stats() { return this.post.info || this.R.info.render; }
  render() {
    const M = this.R.shadowMap, s = this.ad.s, every = this.ad.lazy ? 3 : s ? 2 : 1; if (this.ad.lazy) this.post.lighter(); this.fx.k = s >= 2 ? 0.6 : 1; M.autoUpdate = every === 1; this.fr = (this.fr || 0) + 1; if (this.fr % every === 0) M.needsUpdate = true; this.post.render(this.S, this.cam);
  }
}
