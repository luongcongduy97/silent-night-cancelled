// Plays many nights with bots of different skill, without graphics. Usage: node tools/balance.mjs [nights]
import { Sim } from '../src/sim.js';
const N = +process.argv[2] || 200, DT = 1 / 30;
const BOTS = { idle: null, novice: { react: 2.6, think: 1.1, miss: 0.25 }, average: { react: 1.4, think: 0.5, miss: 0.08 }, good: { react: 0.6, think: 0.15, miss: 0 } };
export function play(seed, b) {
  const s = new Sim({ seed }); const seenAt = {}; let busy = 0, peak = 0, maxS = 0;
  while (s.phase === 'play') {
    if (b) {
      const A = s.alerts(); for (const a of A) seenAt[a.id] ??= s.t; for (const id in seenAt) if (!A.some(a => a.id === id)) delete seenAt[id];
      busy -= DT;
      if (busy <= 0 && !s.player.path) {
        const ready = A.filter(a => s.t - seenAt[a.id] > b.react).sort((x, y) => (s.sources[y.id] || 0) - (s.sources[x.id] || 0));
        if (ready.length) { busy = b.think; if (s.R() >= b.miss) s.goSpot(ready[0].id); }
      }
    }
    s.step(DT); s.events.length = 0; peak = Math.max(peak, s.noise); maxS = Math.max(maxS, s.santasIn);
  }
  return { won: s.phase === 'won', t: s.t, peak, maxS };
}
for (const [name, b] of Object.entries(BOTS)) {
  const r = []; for (let i = 0; i < N; i++) r.push(play(i + 1, b));
  const w = r.filter(x => x.won), avg = (a, f) => a.length ? (a.reduce((p, x) => p + f(x), 0) / a.length).toFixed(1) : '-';
  console.log(name.padEnd(8), 'win', (100 * w.length / N).toFixed(0).padStart(3) + '%', ' lost at', avg(r.filter(x => !x.won), x => x.t), 's  peak noise', avg(r, x => x.peak), ' max santas', avg(r, x => x.maxS));
}
