# SILENT NIGHT (CANCELLED)

Christmas Jam 2026 (Cat Studios) entry. Theme: CRAZY CHRISTMAS!

- `npm install`, then `npm run build` writes a single offline file, `dist/index.html`
- `npm test` checks the physics and plays the built game in Chromium (needs Playwright; `JOBS=1` for a slow machine), `npm run balance` plays the rules with bots
- `src/sim.js` rules, `src/view.js` 3D scene and animation, `src/audio.js` sound, `src/ui.js` screens and HUD, `src/main.js` loop and input
- `src/physics.js` springs, hinges and rigid bodies in fixed 1/120 s steps (no three.js; `npm run physics` checks it), `src/fx.js` particles, snowfall, moonbeam and loose objects, `src/post.js` the HDR lens (bloom, depth of field, heat haze, grading). None of them can change the rules: `src/sim.js` never reads them
- Models are code: `src/sculpt.js` is the modelling kit (soft bodies from distance fields, swept ribbons and lathes, needle boughs, baked crevice shading), `src/skins.js` the one surface shader (knit, fur, wood, snow, wrapping paper), `src/people.js` the cast, `src/house.js` the room and furniture, `src/decor.js` everything outdoors and every glow
- `npm run build` also writes `dist/silent-night-cancelled-web.zip` (the itch.io upload), `ITCH_PAGE.md` and `CREDITS.md`; edit their text in `src/about.js` and `tools/templates/`
- `node tools/press.mjs` retakes the pictures in `press/`, `node tools/listen.mjs <dir> sfx|night|rush` records the sound for measuring
- Add `?debug` to the address for the test hooks
