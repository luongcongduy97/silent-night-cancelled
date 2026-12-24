# Silent Night (Cancelled): the trailer

A 76-second, music-only trailer (English on screen), recorded live from the game frame by frame. 21 segments, none longer than 6.7 seconds, every cut on a downbeat.

| File | What it is |
|---|---|
| `trailer.mp4` | the finished video, 1920x1080, 60 fps (not in git, see below) |
| `thumbnail.jpg` / `thumbnail.png` | the YouTube thumbnail (1280x720 / 1920x1080), also the very first frame |
| `shots.mjs` | the timeline: order, length, words on screen |
| `acts.mjs` | what happens in each shot (camera, cast, cues) |
| `clock.mjs` | the virtual clock that makes a slow machine record smoothly |
| `capture.mjs` | records the shots from the running game |
| `titles.mjs` | words, candy-cane and iris wipes, thumbnail |
| `music.py` | the original music, synthesised from nothing (numpy only) |
| `render.mjs` | the final join |

## Make it again

From the project root: `npm install && npm run build`. Then, in this folder:

```bash
node capture.mjs --preview      # four small frames per shot in one picture, preview.jpg (about a minute)
node capture.mjs                # everything at 1080p60 into clips/ (slow without a graphics card)
python3 music.py
node titles.mjs --thumb
node titles.mjs
node render.mjs --out trailer.mp4
```

Record or replace single shots with `--only C08,M3` (`--split 4` records each of them in four parts at once), redraw single captions with `node titles.mjs --only C15`, then run `render.mjs` again. `node titles.mjs --sheet` shows all the words in one picture. `clips/`, `titles/`, `music.wav` and the video itself are left out of git.

A fresh browser profile is used, so your own save is never touched. The third night and its ending are not shown.

## Music

"Silent Night, Cancelled": a music box, then a 180 BPM klezmer-polka band falling through the window. One beat is exactly 20 frames. It quotes Silent Night, Jingle Bells, Deck the Halls, O Tannenbaum, Joy to the World and Shchedryk (Leontovych, 1916), whose tunes are in the public domain. No samples or recordings are used.
