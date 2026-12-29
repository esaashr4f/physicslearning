# The practical lab (`app/lab/`)

A hands-on simulation of A level practicals, to rehearse the real assessment: choose apparatus, set it up, read instruments, write a table, plot by hand, conclude, and be graded on the five habits a teacher looks for. Plain browser modules, no build step. The app loads `lab/lab.js` when the Lab section opens.

| File | What it does |
| --- | --- |
| `lab.js` | The bench: 3D scene, camera, selecting, dragging, leads, tray, modes, teacher, grading |
| `look.js` | Lighting and drawing. When nothing moves it averages 72 slightly different frames for soft shadows |
| `kit.js` | Materials and instruments. Read this before modelling anything: reuse what is there |
| `circuit.js` | Solves the circuit the learner has really wired |
| `book.js` | Lab book: tables, formulas, millimetre graph paper, checked conclusions |
| `list.js` | The 13 practicals, the five habits, the twelve techniques |
| `pages.js` | Practical list, what the real thing is like, links to past questions |
| `p-<id>.js` | One practical. `p-resistivity.js` and `p-spring.js` are the models to copy |
| `shot-<id>.jpg` | Cover picture, drawn by the lab from `pose(lab)` |

Three.js 0.180 (MIT). Room light: "Aerodynamics Workshop"; bench: "Teak Veneer"; both Poly Haven, CC0. No other assets: model everything from geometry and `paint()`/`panel()`/`label()`.

## Rules that matter

1. **The learner does the work.** Never print a reading, never say "correct" before they have committed to a value. The interface names controls, never shows their numbers. Everything is read off a scale or display in the 3D scene, and must be readable at the `focus` view.
2. **Real physics with real imperfections.** Compute from the true equations, then add what a real bench adds: zero errors, scatter, contact resistance, heating, reaction time, background count, friction, parallax. Fixed errors: `lab.err(key, sd)` or `lab.rnd(key)`. New each time: `lab.noise(sd)`. Values must be ones a school lab would give, and a careful learner must land within a few per cent of the truth.
3. **Real mistakes must be possible** and have their real consequence, then a `lab.flag(id, text, cpac)`. In guided practice the teacher says it at once; graded, it waits for the notes. Text says what went wrong, why it matters and what to do.
4. **Real time where hands matter** (stopwatch, oscillations, decay). Where a real wait is only waiting, let the learner speed the clock up, and say so.
5. Units inside code are SI. Bench top is y = 0, +x right, +z towards the viewer, metres. Bench is 2.2 × 0.92 (x ±1.1, z ±0.46). Keep apparatus within x ±0.55, z −0.35 to 0.42. Nothing floats, nothing passes through anything else.
6. **Words.** Plain English, short sentences, British spelling. No exam board name. Never copy an exam paper, mark scheme, specification or published instruction sheet: write your own. No em dashes, no "A · B" strings, no arrows, no capitals for emphasis. Do not write "simulation" on the bench.
7. Colours in CSS come from the app's tokens. You should not need new CSS. If you must, ask the lead.

## A definition: `export default { ... }`

`aim`, `learn[]` (what you practise), `risks[{hazard, options[right one first], why}]`, `diagram` (svg string with class `lab-circ`), `sheet[{h, steps[]}]`, `quantities`, `starter`, `graph`, `write`, `why`, `setup(lab)`, `truth(lab)`, `watch(lab)`, `asks[]`, `help(lab)`, `review(lab, R)`, `reveal(lab)`, `view`, `pose(lab)`; optional `tick(lab, dt)`, `live(lab)`, `stop(lab)`, `plan{ask, hint}`, `unfinished(lab)`.

- **`sheet` steps** are `'text'` or `['text', 'why']`. Give every step whose reason is not obvious a why, from first principles, in 1–3 sentences.
- **`why[{ask, from[], steps[[statement, because]], so}]`**: the learner thinks in first principles. Start from facts they accept, take one justified step at a time, finish with what it means for the experiment. No analogies in place of logic. Cover: where the equation comes from, why the graph is plotted that way (and what a fixed error does to it), and the one physical effect most likely to spoil it. Use `<i>` for symbols and `<sub>`/`<sup>`.
- **`quantities[id]`**: `{name, sym, unit?, units: {unit: factor to SI}, tol, dp: {unit: n}, need, needWhy, look, explain(si, true, lab), from(row, lab, book), fromTol, fromWhy, cpac}`. `tol` (SI) and `dp` may be functions `(lab)` and `(lab, unit)`. `need` is how many readings are enough. `from` checks a worked-out column; `row` holds that row in SI by quantity id, repeats averaged. A quantity with no `units` is not checked.
- **`truth(lab)`** returns what each instrument shows *now*, in SI, by quantity id (or null). It is sampled on each `refresh`, kept in `lab.trail`, and typed readings are compared with it. If a display changes by itself, use `live: () => true` on the item and call `lab.refresh()` when a new reading settles.
- **`starter`**: tables offered in guided practice. A column is `{q, unit, sym?, f?, sf?}`; `f` is a formula in the other symbols: `V/I`, `mean(t1,t2)/20`, `ln(V)`, `1/p`. Symbols are letters then digits; repeats become `t1`, `t2`.
- **`graph`**: `{axes: [[x, y], ...], axesWhy, curve?}` or `false`.
- **`write[]`**: `num` (`units`, `suffix`, `tol`, `minSf`, `answer(lab, book, v)` returns the SI value that follows from the learner's *own* results, or `{ok, say}`; `need`, `wrong`, `unitWhy`), `choice` (right option first, `why`), `text` (`points[]` of a strong answer). Helpers: `book.gradientSI(k?)`, `interceptSI(k?)`, `mean(id)`, `readings(id)`, `written(id)`, `onAxes(x, y)`; `k` is `'best'` or `'worst'`. Always include an uncertainty and one question on improving or explaining an error.
- **`review(lab, R)`**: `R.add(habit 1–5, 2 shown | 1 nearly | 0 missing, text)`. Habits: 1 following instructions, 2 investigating, 3 safety, 4 recording, 5 reporting. The book, risks, flags and questions are added for you.
- **`setup(lab)`** builds things with `lab.init(id, defaults)` (state lives in `lab.s[id]`, plain JSON, saved and restored) and `lab.item({...})`.
- **`lab.item`**: `{id, name, obj, at: [x, z], rot, y, tray, move, quiet, slide: {axis, min, max, get, set, end(moved)}, focus: {dir, dist, off, up, at(v)}, controls(), net(), sync(), tick(dt), live(), press(), onTake(), onBack(), leadKey()}`. `tray: true` starts it in the tray: include one or two sensible things that are not needed. `sync()` draws the state and must be cheap and safe to call at any time. Controls: `slider {label, min, max, step, get, set}`, `select {label, options: [[v, text]], get, set}`, `toggle {label, get, set}`, `button {label, do, now, disabled}`, `hold {label, down, up}`.
- **`lab.good(id)`** notes something done well; read it as `lab.d.goods[id]` in `review`. `lab.hint(id, text)` speaks once, in guided practice only. `lab.keys = {s: fn}` for shortcuts (space, r and Escape are taken by the stopwatch and the bench).
- **Feedback.** Every action the learner takes should be seen and heard. `lab.sound(kind)`: `tick`, `click` (switch, knob), `ratchet`, `thud` (put down), `set` (slid or put back), `plug`, `clink` (metal on metal, such as slotted masses), `beep`. Taking, putting back, sliding, moving and joining leads already make theirs. Never make the learner hunt for a control: the difficulty must be the physics, not the interface.
- The bench itself teaches its controls: `coach()` shows one short tip while it is useful and never again once it has been done (`lab-learned`). Do not repeat control instructions in a method.
- **`pose(lab)`** sets up an attractive, correct arrangement and returns `{t, d, pol, az}` for the cover.

## Checking

From `tools/app-build/tests` (the machine has no graphics card, so use `STILL=1` for logic and draw only when you need a picture; run one browser at a time):

```bash
STILL=1 timeout 100 node labtest.js <id> <out-prefix> <script.js>
```

```bash
W=1600 H=900 timeout 110 node labtest.js <id> /tmp/x cover.js
```

`labflow.js` types into the book the way a learner does. `MODE=test` and `MODE=memory` give the graded runs. `W=390 H=844` is a phone, `DARK=1` dark.
