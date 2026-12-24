// Plays many nights with bots of different skill, without graphics. Usage: node tools/balance.mjs [nights]
import { Sim } from '../src/sim.js';
import { pathToFileURL } from 'node:url';
const N = +process.argv[2] || 200, DT = 1 / 30;
export const BOTS = { idle: null, clumsy: { react: 3, think: 1.6, miss: 0.35 }, novice: { react: 2.2, think: 1.1, miss: 0.25 }, average: { react: 1.4, think: 0.6, miss: 0.1 }, good: { react: 0.7, think: 0.2, miss: 0.02 } };
export function play(seed, b, mercy = 0, chapter = 1) {
  const s = new Sim({ seed, mercy, chapter }); const seenAt = {}; let busy = 0, peak = 0, maxS = 0;
  while (s.phase === 'play') {
    if (b) {
      const A = s.alerts(); for (const a of A) seenAt[a.id] ??= s.t; for (const id in seenAt) if (!A.some(a => a.id === id)) delete seenAt[id];
      busy -= DT;
      if (busy <= 0 && !s.player.path) {
        // loudest first; full hands or a carrot in hand count as something to finish
        const w = a => a.id === 'door' ? (s.hold.kind === 'carrot' ? 6 : s.hold.n >= 3 || !s.giftsIn ? 3 : 0.5) : a.id === 'basket' ? 0 : a.id === 'fire' ? Math.max(s.sources.fire || 0, s.fire.fuel <= 0 ? 3 : 1) : a.id === 'gift' && s.hold.n >= 3 ? 0 : a.id === 'gift' && s.hold.kind === 'carrot' ? 0 : a.id === 'roof' && s.hold.kind === 'gift' ? 0 : s.sources[a.id] || 0.3;
        const ready = A.filter(a => a.aid || s.t - seenAt[a.id] > b.react).sort((x, y) => w(y) - w(x)).filter(a => w(a) > 0);
        if (ready.length) { busy = b.think; if (s.R() >= b.miss) s.goSpot(ready[0].id); }
      }
    }
    s.step(DT); s.events.length = 0; peak = Math.max(peak, s.noise); maxS = Math.max(maxS, s.santasIn);
  }
  return { won: s.phase === 'won' || s.phase === 'awake', t: s.t, peak, maxS, by: s.culprit() };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) for (const [name, b] of Object.entries(BOTS)) for (const mercy of name === 'clumsy' || name === 'novice' ? [0, 1, 2, 3] : [0]) {
  const r = []; for (let i = 0; i < N; i++) r.push(play(i + 1, b, mercy));
  const w = r.filter(x => x.won), avg = (a, f) => a.length ? (a.reduce((p, x) => p + f(x), 0) / a.length).toFixed(1) : '-';
  console.log((name + (mercy ? ' +' + mercy : '')).padEnd(11), 'win', (100 * w.length / N).toFixed(0).padStart(3) + '%', ' lost at', avg(r.filter(x => !x.won), x => x.t), 's  peak noise', avg(r, x => x.peak), ' max santas', avg(r, x => x.maxS), ' culprits', JSON.stringify(r.filter(x => !x.won).reduce((o, x) => (o[x.by] = (o[x.by] || 0) + 1, o), {})));
}
