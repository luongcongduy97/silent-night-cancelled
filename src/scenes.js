// Everything the player watches: short scenes as lists of [second, what happens]. main.js plays them; the rules stand still meanwhile, and Space or a tap jumps to the next moment.
import { CORNER, HAT, LOST, MORNING, NIGHTS, ROUSED } from './story.js';
import { GREEN } from './sim.js';
export function scenes({ view, ui, audio, at }) {
  const line = l => { ui.caption(...l); if (l[1] && l[1] !== 'stamp') view.talk(l[1], l[2] * 0.72); }, sfx = (k, x = 0, o) => () => audio.play(k, { x, ...o });
  // lines one after the other from second t; returns the beats, and .end is when the last one is over
  const speak = (t, L, gap = 0.25) => { const B = L.map(l => { const b = [t, () => line(l)]; t += l[2] + gap; return b; }); B.end = t; return B; };
  const shut = (t, sec) => [t, () => ui.lids(true, sec)], open = (t, sec) => [t, () => ui.lids(false, sec)], none = () => { };
  // the page comes off the calendar, and what is written on the back of it lies on the floor
  const tear = (t, laugh = true) => [[t, () => { view.tear(); audio.play('rip'); }], ...(laugh ? [[t + 1, sfx('womp')]] : [])];
  return {
    prologue(n, sim) { return [[0, () => { view.shot('mantel', 0, [0, 0, -0.09]); view.menuK = 0; line(NIGHTS[n - 1].start[0]); }], [2.9, () => view.shot('bed')], [3.7, () => view.release(0.9)], [4.0, none]]; },
    lost(sim) { return [[0.05, () => view.lookAtMe()], [0.6, () => ui.show('lost')]]; },
    // nights one and two: morning, the wrong date, and half a sentence in crayon
    won(sim, n) {
      const blank = n === 2, c = blank ? 9.6 : 2.4;
      return [[0.05, () => { ui.show('none'); ui.caption('6:00 AM', '', 1.4); }], shut(1.6), ...(blank ? [
        [2.4, () => { view.clearRoom(sim); view.enter('blank', { x: 1.15, z: -0.95, yaw: Math.PI, slow: 1.6 }); view.shot('santa', 0, [0.05, 0, -0.2]); audio.still = true; }], open(2.9), [4.6, () => { view.who('blank').face = 0.05; audio.play('step', { x: 1 }); }], [6.0, () => line(['"What did I look like, Sammy?"', 'dad', 2.8])], shut(9.0)] : []),
        [c, () => { if (!blank) view.clearRoom(sim); view.leave('blank'); audio.still = false; view.lookAtCalendar(true); audio.play('win'); }], open(c + 0.5), [c + 0.5, () => ui.caption(blank ? 'Christmas Day. Please.' : 'Finally. Christmas Day!', '', 1.5)], ...tear(c + 1.9), [c + 3.3, () => view.shot('floor', 1.5)], [c + 5.9, () => { ui.hush(); ui.show('won'); }], [c + 6.3, none]];
    },
    // 4:00 AM on the third night
    hat() { const B = [[0, () => { audio.still = true; }]]; let t = 0.1; HAT.forEach(([s, l], i) => { B.push([t, () => view.shot(s, 0, i === 2 ? [0, 0, -0.08] : [0.1, 0, -0.16])], [t + 0.5, () => line(l)]); if (i === 2) B.push([t + 0.6, sfx('phone', 0.9)]); t += l[2] + 1.0; }); return [...B, [t, () => { audio.still = false; view.release(0.7); }], [t + 0.5, none]]; },
    // 5:40 AM
    corner(sim) {
      const S = speak(4.0, CORNER, 0.5), e = S.end;
      return [[0, () => { ui.hush(); audio.still = true; audio.play('hush'); document.getElementById('hud').classList.remove('rush'); }], [1.7, () => { view.ajar = 0.75; audio.play('door', { x: 6.5 }); view.enter('pip', { x: 5.8, z: 1.5, yaw: Math.PI / 2 }); }], [2.0, () => view.shot('door', 1.4)], [3.1, sfx('boots', 5.6)], [3.7, () => { view.who('pip').face = -0.75; }], ...S,
        [e - 0.1, () => { Object.assign(view.who('pip'), { to: [7.5, 1.0], v: 1.0, then: Math.PI / 2 }); view.ajar = 1.5; audio.play('boots', { x: 6 }); }], [e + 2.0, () => { view.who('pip').out = true; view.release(1.0); }], [e + 2.7, () => { ui.rousing(true); audio.play('stir'); }], [e + 3.2, none]];
    },
    // one of the five things, done
    rouse(id, n, sim) {
      const p = sim.player, L = ROUSED[id], stir = [0.35, sfx('stir', 0, { n })];
      if (id === 'window') { const S = speak(1.5, L); return [[0, () => { audio.hymn = true; audio.play('burst', { x: -3.6 }); view.shot('window', 0.7, [0, 0, -0.1]); }], stir, ...S, [S.end, () => view.release()], [S.end + 0.4, none]]; }
      if (id === 'tree') return [[0, () => { audio.play('creak', { x: 4.8 }); view.shot('tree', 0.7); }], stir, [0.9, sfx('creak', 4.8)], [2.0, () => { view.shot('marks', 0, [0.03, 0, -0.03]); }], ...[0, 1, 2].map(i => [2.7 + i * 0.8, () => { view.hers[i].visible = true; audio.play('crayon', { x: 6 }); if (!i) line(L[0]); }]), [5.6, () => line(L[1])], [8.3, () => view.release()], [8.7, none]];
      if (id === 'gift') return [[0, () => { audio.play('gift', { x: 0 }); view.shot('paper', 0.7, [0, 0, -0.08]); }], stir, [0.5, sfx('crayon', 0)], [2.1, () => line(L[0])], [5.6, () => view.release()], [6.0, none]];
      if (id === 'basket') return [[0, () => { audio.play('rattle', { x: 5.9 }); audio.play('bells', { x: 2 }); view.shot('roof', 0.8); }], stir, [0.4, sfx('rattle', 5.9)], [0.9, () => line(L[0])], [1.3, () => { audio.play('deerLand', { x: 1 }); view.rattle(0.5, 'roof'); ui.float('CLOMP CLOMP CLOMP', at('roof'), 'ho'); }], [2.4, () => view.rattle(0.3, 'roof')], [4.0, () => view.release()], [4.4, none]];
      // the fire: the last one down the chimney
      const S = speak(6.4, L, 0.45), e = S.end, dad = () => view.who('dad');
      return [[0, () => { audio.play('fireOut', { x: 0.9 }); p.path = [[-0.75, -0.75]]; p.goal = null; view.shot('hearth', 0.9); }], stir, [1.6, () => { view.fall = { t: 0, n: 1 }; audio.play('chimney', { x: 0.9 }); }], [2.9, () => { p.path = null; p.face = 2.0; view.onEvent({ type: 'land', n: 1 }, sim); audio.play('land', { x: 0.9 }); view.enter('dad', { x: 0.9, z: -1.45, yaw: 0 }); dad().r.sq.kick(-6); }], [4.0, () => view.shot('face', 1.1, [0, 0, -0.03])], [4.8, () => Object.assign(dad(), { pose: 'beard', t: 0 })], [5.55, () => view.unbeard()], ...S,
        [S.end - 3.0, () => { dad().lookTo = 0.75; }], [e, () => { dad().pose = null; view.shot('hearth', 0.9); }], [e + 1.1, () => { view.leave('dad', true); audio.play('hush', { x: 0.9 }); }], [e + 2.0, () => view.release()], [e + 2.4, none]];
    },
    awake(sim) { return [[0, () => { ui.hush(); ui.blink(); ui.clearMarks(); audio.play('win'); audio.hymn = false; audio.still = true; view.leave('pip'); }], [0.05, () => view.lookAtMe()], [0.6, () => ui.show('woke')]]; },
    // the 25th
    morning(sim) {
      const D = MORNING.door, X = speak(13.6, MORNING.box, 0.4), c = X.end + 0.3, h = c + 5.4, H = speak(h + 2.9, MORNING.hat, 0.4), e = H.end;
      return [[0, () => { ui.show('none'); ui.lids(true, 0.8); }], [1.1, () => {
        view.clearRoom(sim); view.risen = true; view.cot.visible = false; view.sunrise(); view.under.map = view.days[25]; view.tearT = -1; for (const m of view.hers) m.visible = true; view.enter('sam', { x: -5.35, z: 1.6, y: 0.55, yaw: 0.45, pose: 'bed' }); view.enter('pip', { x: 5.8, z: 1.5, yaw: 0.9, pose: 'boot' }); view.boots(false); view.shot('wake', 0, [0.05, -0.02, -0.28]); audio.still = false; }],
        open(1.5, 2.2), [5.6, () => view.shot('door', 0, [0, 0, -0.08])], [6.5, () => line(D[0])], [7.1, () => { Object.assign(view.who('pip'), { still: true, face: -1.1 }); }], [9.4, () => line(D[1])], [11.0, () => { view.shot('sam', 0, [0, 0, -0.06]); view.who('sam').reach = true; }], [11.2, () => line(D[2])],
        [13.0, () => { view.boots(true); view.enter('pip', { x: -4.05, z: 2.3, y: 0.55, yaw: -0.35, pose: 'edge' }); view.musicBox.visible = true; Object.assign(view.who('sam'), { reach: false, face: 0.75, lookTo: 0.25 }); view.who('pip').lookTo = -0.35; view.shot('pair', 0, [0, 0, -0.05]); }], ...X,
        [c, () => { view.lookAtCalendar(true); }], ...tear(c + 1.1, false), [c + 2.2, sfx('win')], [c + 4.4, none],
        [h - 0.4, () => { view.shot('tracks', 0, [0.06, 0, -0.08]); view.snowOver = true; }], [h + 2.8, () => view.shot('snowman', 0, [-0.05, 0, -0.14])], H[0], [H[1][0], () => { view.shot('pair', 0, [0.02, 0, -0.04]); H[1][1](); }],
        [e, () => view.shot('back', 5.5)], [e + 2.6, () => { ui.hush(); ui.show('end'); }], [e + 6, none]];
    },
    // the third night, slept through
    loop(sim) {
      return [[0.05, () => { ui.hush(); ui.rousing(false); ui.show('none'); ui.caption('6:00 AM', '', 1.4); audio.hymn = false; audio.still = true; }], shut(1.6), [2.4, () => { view.clearRoom(sim); view.lookAtCalendar(true); }], open(2.9), ...tear(4.0, false), shut(6.6), [7.3, () => { view.tearT = 99; view.tuck(); view.shot('cot', 0, [0, 0, -0.08]); audio.still = false; }], open(7.8, 1.4), [11.4, () => view.shot('home', 4)], [13.2, () => { ui.hush(); ui.show('won'); }], [15.5, none]];
    },
    glimpse: (c, sim) => { const [a, b] = LOST[c]; return [typeof a === 'function' ? a(sim.santasIn) : a, b]; }, green: () => view.project(GREEN.x + 0.1, 1.05, GREEN.z),
  };
}
