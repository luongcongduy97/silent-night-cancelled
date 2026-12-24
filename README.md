# SILENT NIGHT (CANCELLED)

Christmas Jam 2026 (Cat Studios) entry. Theme: CRAZY CHRISTMAS!

- `npm install`, then `npm run build` writes a single offline file, `dist/index.html`
- `npm test` plays the built game in Chromium (needs Playwright), `npm run balance` plays the rules with bots
- `src/sim.js` rules, `src/view.js` + `src/people.js` 3D, `src/audio.js` sound, `src/ui.js` screens and HUD, `src/main.js` loop and input
- `npm run build` also writes `dist/silent-night-cancelled-web.zip` (the itch.io upload), `ITCH_PAGE.md` and `CREDITS.md`; edit their text in `src/about.js` and `tools/templates/`
- `node tools/press.mjs` retakes the pictures in `press/`, `node tools/listen.mjs <dir> sfx|night|rush` records the sound for measuring
- Add `?debug` to the address for the test hooks
