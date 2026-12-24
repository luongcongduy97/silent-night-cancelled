// What happens in each shot. Everything runs inside the real game (dist/index.html?debug) through its own rules: Santas arrive with sim.arrive, he walks with sim.goSpot, trees are cut with sim.act.
// Room: x -6.5..6.5, z -3.4..3.4, camera in front (+z). window x -3.6 · chimney x 0.9 · tree x 4.8 · door x 6.5, z 0.9
export const STAGE = () => {
  const G = window.__sn, V = G.view, UI = G.ui; V.ad.tick = () => { }; V.release = () => { }; V.calm = 0.75;
  G.audio.unlock = () => { };      // the game's own sound runs on real time and draws random numbers: muted, every run is the same run
  const st = document.createElement('style'); st.textContent = '#cap,#skip,#pauseB,#tag,nav,.glimpse{display:none!important}#lost{zoom:1.7}body:not(.hud) #hud,body:not(.marks) #marks{visibility:hidden!important}'; document.head.appendChild(st);
  const S = window.__S = {
    get s() { return G.sim; }, G, V,
    sm: u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, mix: (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
    ui(hud, marks) { document.body.classList.toggle('hud', !!hud); document.body.classList.toggle('marks', !!marks); },
    // a quiet house at a given second of the night; nothing arrives unless the shot asks for it
    house(o = {}) {
      G.start(false, 1, false); const s = G.sim; UI.lids(false, 0.01); s.seen = { window: 2, fire: 2, gift: 2, tree: 2, roof: 2 }; s.t = o.t ?? 60; s.win.t = s.drop.t = s.giftT = s.deer.t = 1e6; s.win.visits = 5; s.fire.fuel = o.fuel ?? 0.95; s.santasMet = 3; s.tree.on = true; s.tree.g = o.tree || 0; s.ten = true; s.rush = !!o.rush;
      if (o.me) { s.player.inBed = false; [s.player.x, s.player.z] = o.me; s.player.face = o.face ?? 0; } s.noise = o.noise ?? 10; S.noise = null; S.keep = o.keep !== false; S.look = null; S.ui(o.hud, o.marks); return s; },
    cam(p, t) { V.focus = { d: 0.001, p: V.home.p.clone().set(...p), t: V.home.t.clone().set(...t) }; V.camK = 1; V.menuK = 0; },
    // a move between two views; the last argument bends the way there
    fly(a, b, u, e = S.sm) { const k = e(u); S.cam(S.mix(a[0], b[0], k), S.mix(a[1], b[1], k)); },
    sing(n) { const w = S.s.win; w.state = 'open'; w.t = 1e6; w.n = n; w.age = 9; },
    deer(n) { const D = S.s.deer; D.visits = n - 1; D.st = 'none'; D.t = 0; },
    santas(L) { const s = S.s; for (const [x, z, face] of L) s.santas.push({ id: s.nextId++, st: 'in', t: 1, x, z, vx: 0, vz: 0, tx: x, tz: z, wait: 1e6, face: face ?? 0, heat: 1e6, ho: 0.3 + Math.random() * 3 }); },
    gifts(L) { const s = S.s; for (const [x, z, c] of L) { s.addGift(x, z, x, z, c); const g = s.gifts[s.gifts.length - 1]; g.life = 1e6; } },
    walk(vx, vz) { const s = S.s, p = s.player; s.movePlayer = dt => { p.vx = vx; p.vz = vz; p.x += vx * dt; p.z += vz * dt; if (vx || vz) p.face = Math.atan2(vx, vz); }; },
    lin: u => Math.max(0, Math.min(1, u)), out: u => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3),
  };
};
const B = 4 / 3;
// pre: set the stage · settle: seconds that pass before the first frame · cues: [second, action] · each(t, u): every frame, before the clock moves
export const ACT = {
  // ---- a silent night ----
  S01: { settle: 5, pre: () => { __S.house({ t: 4 }); }, each: (t, u) => __S.fly([[-2.2, 6.6, 25], [0, 2.7, -1]], [[-1.4, 4.7, 17.5], [-0.8, 2.2, -0.8]], u, u => u) },
  S02: { settle: 3, pre: () => { __S.house({ t: 6 }); }, each: (t, u) => __S.fly([[-2.6, 2.9, 7.6], [-4.4, 1.2, 1.4]], [[-4.4, 2.0, 4.9], [-5.45, 1.1, 1.5]], u) },
  // ---- the window flies open ----
  S03: { settle: 2, pre: () => { const s = __S.house({ t: 14, me: [0.6, 2.6] }); s.win.state = 'knock'; s.win.t = 0.02; s.win.visits = 5; s.win.n = 7; },
    each: (t, u) => { const w = __S.s.win; if (w.state === 'open') { w.n = 7; w.t = 1e6; } else if (t < 0) w.t = 0.02 - t; __S.fly([[-3.4, 2.3, 0.4], [-3.6, 2.35, -3.6]], [[-2.9, 2.5, 3.4], [-3.5, 2.3, -3.6]], t / 1.2, __S.out); } },
  C04: { settle: 1.5, pre: () => { const s = __S.house({ t: 40, me: [1.9, 1.2], face: -1.2, marks: true }); __S.sing(5); },
    cues: [[0.36, () => __S.s.goSpot('window')]], each: (t, u) => __S.fly([[0.6, 2.9, 5.6], [-2.6, 1.8, -1.8]], [[-0.9, 2.5, 3.6], [-3.3, 1.95, -2.4]], t / 1.5) },
  // ---- Santa, plural ----
  C05: { settle: 1.5, pre: () => { __S.house({ t: 80, fuel: 0, me: [-5.2, 0.2], face: 1.2 }); },
    cues: [[0.08, () => __S.s.emit('chimney', { n: 1 })], [B, () => __S.s.arrive(1)], [B * 2 - 1.25, () => __S.s.emit('chimney', { n: 3 })], [B * 2, () => __S.s.arrive(3)], [B * 3 - 1.25, () => __S.s.emit('chimney', { n: 6 })], [B * 3, () => __S.s.arrive(6)]],
    each: (t, u) => __S.fly([[1.5, 1.35, 3.1], [0.9, 1.25, -2.3]], [[2.1, 2.5, 7.2], [0.9, 1.35, -1.6]], u) },
  C06: { settle: 1.2, pre: () => { const s = __S.house({ t: 90, fuel: 0, me: [-0.5, -1.5], face: 2.2 }); __S.santas([[1.6, 0.2, 0], [2.8, 0.9, -0.4], [0.4, 1.3, 0.3], [3.6, -0.3, -0.6]]); },
    cues: [[0.3, () => { __S.s.act(); __S.s.santas.forEach((q, i) => { q.heat = 0.25 + i * 0.16; }); }], [0.35, () => __S.s.emit('chimney', { n: 2 })], [B, () => { __S.s.fire.fuel = 1; __S.s.arrive(2); }]],
    each: (t, u) => __S.fly([[0.9, 2.2, 6.6], [1.2, 1.3, -1.4]], [[1.8, 2.5, 7.6], [2.0, 1.4, -1.2]], u) },
  // ---- one, two, four, eight ----
  C07: { settle: 1.2, pre: () => { const s = __S.house({ t: 100, me: [-4.6, -0.6], face: 1.1 }); __S.gifts([[1.1, 1.2]]); },
    each: (t, u) => { const s = __S.s, next = [1, 2, 3].find(q => q > t + 0.03) ?? 99; s.gifts.forEach((g, i) => { if (!g.dyed) { g.dyed = true; g.c = i % 5; } }); for (const g of s.gifts) if (g.st === 'in') g.life = g.t + Math.max(0, next - t - 0.02); __S.fly([[1.3, 1.9, 5.6], [1.1, 0.75, 1.1]], [[1.3, 4.0, 7.2], [1.1, 0.35, 0.9]], u); } },
  C08: { settle: 1.2, pre: () => { const s = __S.house({ t: 110, me: [3.3, 1.5], face: 1.57 }); __S.gifts([[3.4, 1.6, 0], [3.2, 1.1, 1], [3.6, 1.2, 2]]); },
    cues: [[-0.5, () => { __S.s.act(); }], [0.72, () => __S.s.goSpot('door')]],
    each: (t, u) => __S.fly([[5.4, 3.0, 8.6], [6.3, 0.95, 0.9]], [[6.4, 3.3, 9.4], [7.6, 0.8, 0.9]], u) },
  // ---- straight through the ceiling ----
  C09: { settle: 1.2, pre: () => { __S.house({ t: 150, me: [3.5, -0.2], face: 2.6, tree: 0.05 }); __S.G.sim.emit('treeWakes'); },
    cues: [[0.5, () => __S.s.emit('creak')], [B * 2, () => __S.s.act()], [B * 2.5, () => __S.s.act()]],
    each: (t, u) => { if (t < B * 2) __S.s.tree.g = 0.05 + 0.95 * __S.out(t / (B * 1.8)); __S.fly([[2.4, 1.7, 6.4], [4.4, 1.5, -2.2]], [[1.7, 4.0, 11.6], [3.7, 3.1, -2.2]], t / 2.2); } },
  // ---- tap dance ----
  C10: { settle: 1.5, pre: () => { __S.house({ t: 190, me: [4.8, 2.2], face: 0.8, tree: 0.2 }); },
    cues: [[0.02, () => __S.deer(4)], [B * 2.7, () => { const s = __S.s; s.hold.kind = 'carrot'; s.hold.n = 1; s.goSpot('door'); }]],
    each: (t, u) => __S.fly([[-1.6, 5.4, 9.4], [0.4, 5.3, -4]], [[3.6, 5.0, 16.2], [4.4, 3.2, -2]], (t - B * 2.1) / 1.8) },
  // ---- he sleeps ----
  C11: { settle: 2.5, pre: () => { __S.house({ t: 210, fuel: 0, me: [0.6, -0.7], face: 0, noise: 5 }); __S.santas([[-0.7, -0.5], [1.9, -0.5], [-0.9, 0.6], [2.1, 0.6], [-1.1, 1.7], [2.3, 1.7], [-2.0, 0], [3.2, 0], [-2.2, 1.2], [3.4, 1.2]]); __S.walk(0, 0); },
    cues: [[0, () => __S.walk(0, 0.52)]], each: t => { const s = __S.s, p = s.player; for (const q of s.santas) q.face = Math.atan2(p.x - q.x, p.z - q.z); const z = -0.7 + 0.52 * Math.max(0, t); __S.cam([0.95 - 0.1 * t, 1.55, z + 4.3], [0.6, 1.12, z]); } },
  // ---- 5:00 AM ----
  C12: { settle: 2.2, pre: () => { __S.house({ t: 243.5, fuel: 0, me: [-2.6, 2.4], noise: 46, tree: 0.7, hud: true, marks: true }); __S.sing(7); __S.deer(4); __S.santas([[-1, 0.4], [0.3, -0.4], [1.6, 0.6], [2.6, -0.2], [0.9, 1.7], [3.6, 1.3], [-0.4, 2.0]]); __S.gifts([[0.2, 2.6], [1.6, 2.4], [2.7, 2.3], [-1.4, 1.5]]); __S.s.santas.forEach(q => { q.wait = Math.random(); }); },
    cues: [[-0.05, () => { const s = __S.s; s.t = 249.9; }], [0.5, () => __S.s.emit('chimney', { n: 3 })], [B, () => __S.s.arrive(3)], [0.2, () => __S.s.goSpot('gift')], [1.6, () => __S.s.goSpot('door')], [3.2, () => __S.s.goSpot('window')]],
    noise: t => 52 + 46 * Math.max(0, t) / 5.4, each: (t, u) => { const H = __S.V.home; __S.fly([[0, H.p.y, H.p.z], [0, 2.45, -0.7]], [[0, H.p.y - 0.6, H.p.z - 1.8], [0, 2.35, -0.7]], u); } },
  M1: { settle: 2, pre: () => { __S.house({ t: 270, fuel: 0, me: [-6, -3], rush: true, noise: 70 }); __S.santas([[-0.9, 0.9, 0.2], [0.1, 1.2, 0], [1.1, 1.0, -0.1], [2.0, 0.8, -0.2], [-0.4, 0, 0.1], [0.6, 0.1, 0], [1.6, 0, -0.1], [-1.4, -0.2, 0.2], [2.7, 0, -0.3], [0.1, -1, 0]]); },
    each: (t, u) => { for (const q of __S.s.santas) q.ho = Math.min(q.ho, 0.5); __S.fly([[0.7, 1.35, 4.9], [0.6, 1.05, 0]], [[0.6, 1.25, 3.6], [0.6, 1.1, 0]], u, __S.out); } },
  M2: { settle: 2, pre: () => { __S.house({ t: 272, rush: true, me: [6, 3], noise: 75 }); __S.sing(7); }, each: (t, u) => __S.fly([[-3.0, 2.5, 0.6], [-3.6, 2.45, -3.6]], [[-3.5, 2.45, -0.7], [-3.6, 2.5, -3.6]], u, __S.out) },
  M3: { settle: 5.5, pre: () => { __S.house({ t: 274, rush: true, me: [-6, -3], tree: 1, noise: 80 }); __S.deer(5); }, each: (t, u) => __S.fly([[-1.2, 5.6, 3.4], [-0.6, 5.7, -4]], [[1.8, 5.9, 5.0], [1.4, 5.6, -4]], u, __S.out) },
  M4: { settle: 2.5, pre: () => { __S.house({ t: 276, fuel: 0, me: [0.4, 1.5], face: 0, rush: true, noise: 60, hud: true }); __S.santas([[-0.7, 0.4, 0.2], [0.4, 0.1, 0], [1.5, 0.4, -0.2], [2.3, -0.2, -0.3], [-1.6, -0.1, 0.3]]); __S.walk(0, 0); },
    noise: t => 88 + 11 * Math.max(0, t) / 1.3, each: (t, u) => __S.fly([[0.5, 1.6, 5.4], [0.5, 1.15, 0.9]], [[0.4, 1.5, 4.0], [0.4, 1.2, 1.2]], u) },
  // ---- wide awake ----
  C14: { settle: 2, pre: () => { __S.house({ t: 253, fuel: 0, me: [-0.6, 1.4], face: 0.2, rush: true, noise: 60, keep: false }); __S.sing(7); __S.santas([[-1.9, 0.3, 0.6], [-0.9, -0.1, 0.2], [0.3, 0.2, -0.3], [1.3, 0.8, -0.8], [0.5, -1.1, -0.2], [1.7, -0.5, -0.6], [-1.6, -1.2, 0.3], [2.5, 0.4, -0.8], [2.8, -0.9, -0.6], [-0.4, -1.5, 0]]); __S.gifts([[1.5, 2.1], [0.4, 2.5]]); __S.s.damage = { fire: 99 }; },
    cues: [[-0.03, () => { __S.s.noise = 100; }]], each: (t, u) => __S.fly([[0.9, 1.9, 6.7], [0.75, 1.1, 1.0]], [[0.6, 1.75, 5.7], [0.7, 1.12, 1.0]], u, __S.out) },
  // ---- the calendar ----
  C15: { settle: 1, pre: () => { const s = __S.house({ t: 299, keep: true }); s.t = 290; __S.V.lookAtCalendar(true); }, cues: [[2.35, () => __S.V.tear()]],
    each: (t, u) => { const V = __S.V; if (!__S.look) { V.lookAtCalendar(true); __S.look = [V.focus.p.toArray(), V.focus.t.toArray()]; } const [p, q] = __S.look; __S.fly([p, q], [[p[0] - 0.05, p[1], p[2] - 0.9], q], u); } },
  C16: { settle: 2, pre: () => { __S.house({ t: 6 }); }, each: (t, u) => __S.fly([[1.05, 2.35, 1.6], [0.92, 2.02, -2.6]], [[0.95, 2.3, 0.55], [0.92, 2.15, -2.6]], u, u => u) },
  // ---- the end card ----
  T99: { settle: 3, pre: () => { __S.house({ t: 262, fuel: 0, me: [-0.8, 2.6], face: 0, rush: true, tree: 0.85, noise: 40 }); __S.walk(0, 0); __S.sing(7); __S.deer(5); __S.santas([[-2.2, 1.6], [-1.6, 0.2], [-0.4, 0.6], [0.8, 0.9], [2.0, 1.4], [3.2, 0.6], [1.4, -0.5], [2.8, 2.2], [0.6, 2.4], [-3, 0]]); __S.gifts([[1.6, 2.8], [-1.9, 2.8], [3.8, 1.8]]); __S.s.santas.forEach(q => { q.wait = Math.random() * 2; }); },
    each: (t, u) => __S.fly([[0, 6.2, 15.5], [0, 2.4, -0.7]], [[0, 8.2, 22.5], [0, 3.0, -0.7]], u, __S.out) },
  // ---- the thumbnail: one face, ten Santas ----
  TH: { settle: 5, pre: () => { __S.house({ t: 253, fuel: 0, me: [-0.6, 1.4], face: 0.25, rush: true, noise: 60, tree: 0.5, keep: false }); __S.sing(7); __S.santas([[-2.0, 0.5, 0.6], [-1.0, 0.0, 0.2], [0.3, 0.3, -0.2], [1.3, 0.7, -0.5], [0.6, -0.9, -0.2], [1.9, -0.3, -0.5], [-1.7, -1.0, 0.3], [2.6, 0.6, -0.7], [3.0, -0.7, -0.6], [-0.4, -1.3, 0]]); __S.gifts([[1.7, 1.9], [2.8, 1.6]]); __S.s.damage = { fire: 99 }; __S.ui(false, false); },
    cues: [[-2.5, () => { __S.s.noise = 100; }]], each: () => { document.querySelectorAll('.screen,#floats,#wake').forEach(e => { e.style.display = 'none'; }); document.getElementById('lids').style.display = 'none'; __S.cam([0.42, 1.62, 4.45], [0.36, 1.26, 0.6]); } },
};
