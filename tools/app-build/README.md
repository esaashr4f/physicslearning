# App build

`python3 build.py` rebuilds `app/index.html` from `base-v53.html` plus the files in `src/`, `sims.js` and `guide_al.json`.
It also writes `app.check.js` for a syntax check (`node --check app.check.js`).
The scripts in `tests/` are Playwright checks. They expect the built app and its data in a `site/` folder next to them.
PDFs are not part of the build and are not stored here.
