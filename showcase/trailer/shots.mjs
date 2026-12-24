// The timeline of the trailer. One bar of the fast music is 4 beats at 180 BPM = 1.3333 s = 80 frames, so every cut lands on a downbeat. The lullaby runs at half that speed.
// text: [from (s), to (s), style, words, x, y] on a 1920x1080 picture. Styles are drawn by titles.mjs.
export const W = 1920, H = 1080, FPS = 60, BAR = 4 / 3, MAX_SEG = 7.0;
const b = n => n * BAR;
export const SEGMENTS = [
  { id: 'T00', kind: 'thumb', dur: b(2) },
  { id: 'S01', dur: 4, tin: 'iris', text: [[0.7, 3.8, 'calm', 'It is Christmas Eve.', 960, 930]] },
  { id: 'S02', dur: 4, text: [[0.25, 3.95, 'calm', 'You only want to sleep until 6 AM.', 960, 930]] },
  { id: 'S03', dur: b(3), text: [[0.0, b(3), 'title', 'Silent Night', 960, 740], [b(1), b(3), 'stamp', '(cancelled)', 1010, 935]] },
  { id: 'C04', dur: b(2), tin: 'candy', text: [[0.1, b(2), 'loud', 'CAROLERS!', 1330, 250], [b(1), b(2), 'sub', 'Close the window.', 1330, 385]] },
  { id: 'C05', dur: b(4), text: [[b(1), b(2), 'loud', 'SANTA!', 420, 300], [b(2), b(3), 'loud', 'SANTAS!', 420, 300], [b(3), b(4), 'loud', 'SO MANY SANTAS!', 640, 300]] },
  { id: 'C06', dur: b(2), text: [[0.1, b(2), 'loud', 'KEEP THE FIRE HOT', 960, 940]] },
  { id: 'C07', dur: b(3), tin: 'candy', text: [[0.1, b(3), 'loud', 'THE PRESENTS MULTIPLY', 960, 170], [0.1, 1, 'count', '×1', 960, 330], [1, 2, 'count', '×2', 960, 330], [2, 3, 'count', '×4', 960, 330], [3, 4, 'count', '×8', 960, 330]] },
  { id: 'C08', dur: b(2), text: [[0.1, b(2), 'loud', 'THROW THEM OUT', 960, 940]] },
  { id: 'C09', dur: b(3), tin: 'candy', text: [[0.1, b(3), 'loud', "THE TREE WON'T STOP", 620, 930]] },
  { id: 'C10', dur: b(4), text: [[0.1, b(4), 'loud', 'REINDEER ON THE ROOF', 960, 900], [b(2), b(4), 'sub', '(they take bribes in carrots)', 960, 1010]] },
  { id: 'C11', dur: b(3), tin: 'iris', text: [[0.2, b(3), 'calm', 'You are asleep through all of it.', 960, 940]] },
  { id: 'C12', dur: b(4), tin: 'candy', text: [[0.0, b(2), 'loud', '5:00 AM', 960, 150], [b(2), b(4), 'loud', 'EVERYBODY IS HERE', 960, 150]] },
  { id: 'M1', dur: b(1) }, { id: 'M2', dur: b(1) }, { id: 'M3', dur: b(1) }, { id: 'M4', dur: b(1), text: [[0.05, b(1), 'loud', 'SHHH!', 480, 300]] },
  { id: 'C14', dur: b(3) },
  { id: 'C15', dur: b(4), text: [[0.1, 2.5, 'loud', 'FINALLY. CHRISTMAS!', 960, 170], [3.1, b(4), 'loud', '...STILL THE 24TH?!', 960, 170]] },
  { id: 'C16', dur: b(3), tin: 'iris', text: [[0.2, b(3), 'calm', 'Three nights. Two endings.', 960, 150], [b(1.5), b(3), 'calm', "Why won't Christmas come?", 960, 960]] },
  { id: 'T99', dur: b(5), tin: 'candy', text: [[0.0, b(5), 'title', 'Silent Night', 960, 400], [b(1), b(5), 'stamp', '(cancelled)', 1010, 630], [b(2), b(5), 'pill', 'Play it in your browser', 960, 850], [b(2.5), b(5), 'sub', 'Christmas Jam 2026', 960, 970]] },
];
export function timeline(L = SEGMENTS) { let t = 0; const starts = L.map(s => { const a = t; t += s.dur; return a; }); return { starts, total: t }; }
