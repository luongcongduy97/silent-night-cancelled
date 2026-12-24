// A clock the recorder owns. Installed before the game loads: real time until engage(), then time moves only when tick(ms) says so, for the loop, the timers and the CSS alike.
export const CLOCK = () => {
  let s = 20261224; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const raf = window.requestAnimationFrame.bind(window), st = window.setTimeout.bind(window), ct = window.clearTimeout.bind(window), real = performance.now.bind(performance);
  let on = false, now = 0, id = 1e6, Q = [], T = [], wait = new Set();
  performance.now = () => on ? now : real();
  window.requestAnimationFrame = f => { if (!on) { wait.add(f); return raf(t => { if (wait.delete(f)) f(t); }); } Q.push([++id, f]); return id; };
  window.setTimeout = (f, ms = 0, ...a) => { if (!on) return st(f, ms, ...a); T.push({ id: ++id, at: now + ms, f: () => f(...a) }); return id; };
  window.clearTimeout = i => { const k = T.findIndex(q => q.id === i); if (k >= 0) T.splice(k, 1); else ct(i); };
  const seen = new WeakSet();
  const css = ms => { for (const a of document.getAnimations()) { if (!seen.has(a)) { seen.add(a); a.pause(); a.currentTime = a.currentTime || 0; continue; } const end = a.effect.getComputedTiming().endTime, t = (+a.currentTime || 0) + ms; if (t >= end) a.finish(); else a.currentTime = t; } };
  window.__clock = { seed: n => { s = n | 0; }, engage() { if (on) return; now = 1000; on = true; for (const f of wait) Q.push([++id, f]); wait.clear(); }, get now() { return now; },
    // the game hands over its test hooks before its first frame: from there on every run is the same run, so a shot can be recorded in parts
    tick(ms) { now += ms; const D = T.filter(q => q.at <= now); T = T.filter(q => q.at > now); D.forEach(q => q.f()); const L = Q; Q = []; L.forEach(q => q[1](now)); css(ms); } };
  let sn; Object.defineProperty(window, '__sn', { get: () => sn, set: v => { sn = v; window.__clock.engage(); } });
};
