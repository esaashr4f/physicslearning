# Build brief, part 2: the Claude Papers, the supplement and the Combination Papers

This continues `BUILD-BRIEF-for-AS-Maths.md`. It covers everything done after the request to make the **Claude Papers** (original full-length practice papers that look like the real thing), up to and including the **Combination Papers**. Give both files to the Maths chat. Section 9 says what changes for AS Maths.

---

## 1. Requests in this phase, in order

1. **"If I could only do one paper before the exam, how would you make it?"** The first answer was a single paper of about 150 marks, which was then refined (sections 2 and 3).
2. **"It would be one Paper 1 and one Paper 2."** Two papers, each matching the real format.
3. **"Add it to the past papers section, with diagrams that look exactly like a genuine paper"** and **"make it as accurate as you can so it could pass for a genuine mock, apart from the OCR name."** Typeset PDFs and the in-app viewer (sections 4 and 5).
4. **"Call it the Claude Paper."**
5. **"Review them: if I did only these, could I be comfortable in the real exam?"** Review method and verdict (section 6).
6. **"Write the practical methods supplement."** A third short paper for the outcomes still missing (section 7).
7. **"Is it worth adding circuit symbols?"** Analysed; added a 3-mark "draw the circuit" question (section 7).
8. **"Two more pairs of Paper 1 and Paper 2 to make me comfortable recalling what to do: Combination Papers. Find how real papers combine topics across questions and between papers, so you could predict what a next paper would feel like."** Pattern analysis and four papers (section 8). The "decode" notes appear in the app only, not on the printed mark scheme.

---

## 2. Choosing the content of a single best paper: coverage optimisation

**The question asked:** which questions, in what amount, cover the most of what the real exams test, weighted by marks?

**Elements to cover**, each weighted by the share of real marks that need it, with weights for the five categories:
- spec learning outcomes: 0.40;
- knowledge items (principles, equations, definitions, facts, practical know-how, maths): 0.25;
- sub-skills: 0.15;
- question types: 0.10;
- moves: 0.10.

**Greedy selection over real past questions** (`tools/cover.py`). Repeatedly add the whole question (or single multiple-choice item) that gives the most newly covered weight per mark.

| Budget | Overall coverage | Outcomes covered |
|---|---|---|
| 70 marks | 88% | 79% |
| 100 marks | 93% | 88% |
| 140 marks | 97% | 94% |
| 200 marks | 99% | 98% |

Returns flatten after about 100–140 marks.

**Problem found:** unconstrained, the picker chooses almost all multiple-choice questions, which give breadth but no written answers, definitions, long chains or six-markers. **Lesson:** optimise for "marks you'd earn on an unseen paper", not "topics touched".

**Constrained to the real formats** (`tools/cover2.py`):
- Paper 1: 20 multiple-choice questions plus 50 structured marks, all from Paper 1.
- Paper 2: 70 structured marks including two six-markers, all from Paper 2.

The best collage of real questions then reaches **90.2%**. That became the baseline that invented papers had to beat.

**Design decision:** invent the papers. A single invented question can be built to pull in 4–5 outcomes, moves and traps, where a real one usually covers 1–2. Each question is built around one of the 16 recurring "families" (set-ups that carry 58% of marks), with every part deliberately reaching a different outcome, move or trap.

---

## 3. The Claude Paper blueprint (two papers, real format)

**Paper 1 (Breadth), 70 marks:**
- Q1–20 multiple choice, using ratio and scaling, base units, graph shapes, near-miss definitions, and distractors drawn from real misconceptions.
- Q21–26 structured questions:
  - projectile with drag;
  - spring and wire (with micrometer and uncertainty);
  - rebounding ball (impulse, momentum sign, elastic or not, Newton's first and third laws);
  - circuit (internal resistance, thermistor divider, drift velocity);
  - light and waves (refraction, total internal reflection, polarisation, phase, ripple tank);
  - photons (LED photon rate, photoelectric explanation, eV ↔ J).

**Paper 2 (Depth), 70 marks:**
- floating plank (moments, equilibrium, density, upthrust, a show-that);
- braking (v–t graph, stopping distance, defining the newton, an estimate, an uncertainty judgement);
- **six-marker practical plan** (spheres in a viscous liquid with a given equation; plot v against ρ);
- heater and network (resistivity with the diameter trap, I–V, defining the volt, Kirchhoff with two e.m.f.s);
- stationary waves and double slit (linearise 1/L, homogeneity, path difference);
- quantum (Planck constant from LEDs, de Broglie);
- **six-marker** comparing two materials from stress–strain graphs.

**Revision after the pattern analysis (section 8.1):** Paper 2 was reordered so it opens with motion and ends with quantum, and its six-markers were changed from two Module 3 ones (never seen in real papers) to one mechanics plan plus one Module 4 six-marker: finding the Planck constant with LEDs, the most common Module 4 six-marker. The materials comparison became a structured question. Lesson: run the pattern analysis before designing the papers, not after.

**Ownership:** the spec sub-sections were split between the two papers so they complement each other. Paper 1's multiple choice sweeps whatever the structured questions miss. Outcomes never examined, and definitions never asked, were assigned explicitly (for example Newton's first and third laws, the volt, the ripple tank, the newton as a unit).

---

## 4. How the papers were produced

### 4.1 Content brief and JSON schema (`claude-paper/source/BRIEF.md`)
Writer agents (one per paper) read real PDFs for house style, then wrote one JSON file per paper. For each question part it records:
- text and markup: `q` label, optional `pre` (new information) and `pre_figure`, `text`, `figure` (SVG), and MCQ `options` or `options_table`;
- the answer space, `space`, one of:
  - `mcq`;
  - `lines` (n);
  - `calc` (blank working height, then answer lines like `power = …… W`; an empty answer list is used for show-that);
  - `lines-calc`;
  - `graph` (the student plots on an SVG grid);
  - `figure`;
  - `lor` (six-mark lines);
  - `none`;
- marks and the mark scheme: `marks`, `ms` rows of `{answer, mark: C1/M1/A1/B1, guidance}` using OCR wording (Allow, Not, Ignore, ecf, AW, ORA, POT); six-markers use `ms_levels` (L3, L2, L1, L0) and `ms_indicative` (strands);
- `working`: a full worked solution;
- tags in exactly the same scheme as the real-question data: type, command word, context, answer, marking points, difficulty, spec points, moves, sub-skills, needs, assumed, scaffolded, steps;
- `transfers`: 2–6 real past parts with the same core, validated against the real data;
- `trap`: the near miss the part deliberately contains.

**Rules given to the writers:**
- Original wording and data. The family can recur; the question can't be a paraphrase.
- Every number computed in Python, and graph data generated in Python so mark-scheme ranges are right.
- Every diagram previewed as a PNG and checked.
- Validation: marks total 70, mark-scheme rows add up, every id and reference exists, MCQ answers spread across A–D.

**Extra markup the typesetter supports:**
- built-up fractions: `<span class="frac"><span>num</span><span>den</span></span>`;
- displayed equations: `<p class="eq">`;
- square-root overline: `√<span class="ov">…</span>`;
- plain `<table>` with `<th>`, given ruled borders.

### 4.2 Diagram kit (`tools/claude-paper/svgkit.py`)
Python functions that return SVG in OCR's style: black line art, Arial-metric labels (Liberation Sans) at 14.5 px ≈ 11 pt, italic quantity symbols, light grey only for solids and liquids. It includes:
- **primitives:** line, wire, polygon, rectangle, circle, dot, path, labels with `var()` / `sup()` / `sub()`, arrows, dimension arrows, angle arcs, hatched ground and walls;
- **circuit symbols** with 40 px terminals: resistor, variable resistor, thermistor, LDR, cell, battery, ammeter, voltmeter, lamp, diode, LED, switch, terminal;
- **`Graph`:** OCR graph paper (2 mm minor and 1 cm major lines, scaled to the axes), ticks and labels, `curve` / `line` / `points` (crosses) / `error_bars`;
- **apparatus shapes:** block, ball, spring coil.

`preview.js` renders any SVG to a PNG for checking.

### 4.3 Typesetter (`tools/claude-paper/typeset.js`, Node + Playwright/Chromium)
It builds the paper in HTML at A4 size (794 × 1123 px), measures every block, paginates by hand, prints the PDF and records exact crop regions.

**Layout copied from genuine pages (measured):**
- question number bold at 50 pt from the left, text at 72 pt, page number bold and centred at the top;
- bold `(a)` labels in the number column, `(i)` indented, "21 (a)" on one line when a question has no opening text;
- **cover:** "AS Level Physics A / Paper n: title / Claude Paper / Time allowed", the "You must have / You can use" box, candidate boxes, INSTRUCTIONS / INFORMATION / ADVICE with the real total and page count, and "Written for private revision. Not an OCR publication." There's no OCR name or logo, by design;
- "SECTION A / SECTION B" headings and instructions, "Your answer" box plus [1] for multiple choice;
- dotted answer lines with [n] at the right, "answer = …… unit [n]" lines, blank calculation space;
- "Turn over" on every page except the last, "END OF QUESTION PAPER";
- **mark scheme:** A4 landscape, a page of annotations (M/A/C/B marks, ecf, AW, ORA, POT, SF), a Section A answer table, then a Question / Answer / Marks / Guidance table with a Total row per question, and boxed level descriptors plus indicative points for six-markers.

**Pagination rules (learned by fixing bugs):**
- Blocks are question openings, `pre` blocks and parts.
- "Keep with next" chains: a question's opening stays with its first part, and the whole chain moves to the next page if it doesn't fit.
- Long answer-line blocks (six-markers) split into 6-line chunks that flow across pages.
- `display: flow-root` stops margins collapsing out of blocks and skewing the measurements.

**Crop regions:** each part's region is `[page, y0, y1]` in PDF points. A question's opening and `pre` blocks are included with their first part; six-mark continuation lines are left out. The output format is the same as for real papers, so the existing pdf.js cut-out viewer shows the new papers unchanged.

### 4.4 Build (`tools/claude-paper/build.py`)
Typesets every paper JSON, copies the PDFs into the app (`pdf/p{n}-{slug}-qp.pdf` / `-ms.pdf`), and writes `data/coverage.json`, which holds `parts` (tags, transfers, trap, working, decode) and `regions`.

---

## 5. App integration
- **Separate data:** `coverage.json` is loaded separately and merged only into the per-paper lookup and the regions. It is never added to the real-question data, so no statistics are affected.
- **Session chips:** extra chips after the real sessions:
  - **Claude Paper** (both papers);
  - **Claude Practicals** (supplement, Paper 1 only, shown only for that paper);
  - **Combination A** and **Combination B**.
  
  Dashed borders mark them as not real sessions.
- **Per part, in the viewer:** "Worked solution", "Trap built into this part", "Transfers to these real questions" (click to jump), and, for Combination Papers, **"Decode"** (app only).
- **Mock exam:**
  - the papers are available to sit;
  - grading uses the average of real grade boundaries for the paper;
  - the supplement's time limit scales at 1.25 minutes per mark.
- **Search** includes the new parts.
- **Bug found and fixed:** switching Paper 1 → Paper 2 while on a late question crashed the viewer, for real papers too, because the question index wasn't clamped.

---

## 6. Review method and results
1. **Recompute:** every multiple-choice answer and every structured answer was recalculated independently.
2. **Look:** every page was rendered and compared with genuine OCR pages. Bugs fixed:
   - question number and (a) label overlapping;
   - missing [n] on show-thats;
   - question openings stranded at the foot of a page;
   - a tall part running into the footer;
   - mark scheme printing portrait instead of landscape;
   - tables without borders;
   - six-mark lines running off the page;
   - duplicated "Level 3" headings.
3. **Coverage check** (`tools/claude-paper/covcheck.py`): the writers' tags scored with the same weights as section 2.

| Papers | Overall coverage | Spec outcomes |
|---|---|---|
| Best real-question collage (baseline) | 90.2% | — |
| Claude Paper 1 + 2 | 95.7% | 168 / 187 |
| + supplement | 99.1% | 187 / 187 |
| + circuit-drawing question | 99.3% | 187 / 187 |

4. **Fixes to content:** replaced an efficiency distractor above 100% (Paper 1 Q17) with a value from a real mistake (87%). Added missing tags (rearranging) where a part clearly needed it.

**Verdict given to the student:** strong position, likely A territory, if they sit the papers timed, mark them strictly, explain every mark and follow the "transfers to" links. What remains is applying ideas in unfamiliar settings, which led to the Combination Papers.

---

## 7. The practical methods supplement (third paper)
- **Why:** the two main papers missed about 5% of marks, mostly "techniques and procedures" practical outcomes.
- **Format:** 44 marks, 50 minutes, same style:
  - 10 multiple-choice questions: triangle of forces, drag factors, conventional current, e.m.f. vs p.d., n for conductors, semiconductors and insulators, LDR graph, graphical superposition, a stationary wave after a quarter period, stationary vs progressive, electroscope;
  - structured questions:
    - g with an electromagnet and trapdoor (table headings and s.f., graph of h against t², intercept);
    - Young modulus of a wire;
    - ray box and semicircular block;
    - I–V characteristic and LDR divider, plus **Q14(c), "Draw a circuit diagram"** for thermistor resistance against temperature;
    - two-source interference with microwaves and sound.
- **A physics subtlety caught in review:** a release delay bends an h–t² graph rather than giving an intercept. The intercept comes from measuring the height from the electromagnet, which includes the ball's diameter.
- **Circuit symbols analysis:** 12 real parts (38 marks, 8 of 11 sessions) need symbols, almost always inside "draw a circuit" tasks, so the gap was drawing, not naming.

---

## 8. Combination Papers: how real papers combine topics, and two predicted-style pairs

### 8.1 Pattern analysis (`tools/combos.py`, using each part's primary spec code)
- **Within a question, combinations stay inside one module.** Only 2 of 151 structured questions combine Module 3 and Module 4 as main topics. A typical question spans about 2 sections and 4 sub-sections as one story. The most common pairings:

  | Pairing | Questions |
  |---|---|
  | resistance/power + circuits (4.2 + 4.3) | 16 |
  | motion + forces (3.1 + 3.2) | 10 |
  | charge + resistance (4.1 + 4.2) | 8 |
  | charge + circuits (4.1 + 4.3) | 8 |
  | motion + energy (3.1 + 3.3) | 8 |
  | forces + materials (3.2 + 3.4) | 7 |
  | resistance + quantum, i.e. LEDs (4.2 + 4.5) | 6 |
  | motion + momentum (3.1 + 3.5) | 6 |
  | waves + quantum (4.4 + 4.5) | 5 |

- **A practical or uncertainty layer** appears in about half of structured questions (32 of 68 on Paper 1, 41 of 83 on Paper 2). Module 2 (units, vectors, uncertainty) acts as glue.
- **Paper shape:**
  - Paper 1 has about 6 structured questions of about 8 marks; its structured section usually opens with motion or vectors and often ends with practical or electricity.
  - Paper 2 has about 7.5 questions of about 9 marks; it opens with motion or waves and **ends with quantum in 7 of 11 sessions**.
- **Six-markers:**
  - One is usually a **mechanics practical plan built on an unfamiliar given equation** to linearise (for example v = Kr², R = v√(Q/g), 1/v² = …, v = (ρ−σ)gd²/18K, t against √h).
  - The other is a **Module 4** explanation or experiment: waves (5 times), quantum (5), sensor circuits (3).
  - On average they sit at 0.63 of the way through the paper.
- **The two papers in a session share out topics.** Overlap between sub-sections in the same session is 0.40, against 0.46 for unrelated sessions. Paper 1 and Paper 2 marks per section are negatively correlated across sessions:
  - momentum −0.80;
  - charge −0.53;
  - circuits −0.46;
  - quantum −0.44;
  - materials −0.37.
  
  Collisions, drift velocity, drag and energy conservation have **never** been main structured topics in both papers of one session. Waves is the exception: about 13 marks in each paper, every session.
- **No rotation memory:** P(a sub-section recurs next session) is 0.83, against a base rate of 0.81. Which topic comes up is unpredictable; the paper's shape and combination style are very predictable.
- **Multiple choice:** about 55% Module 4, 35% Module 3, 10% Module 2. About 27% combine two sections.
- **Trend:** combination depth is steady. Hard marks run at 14–26% per session, with no clear trend.

### 8.2 The predicted next-paper profile, used for the Combination Papers
- **Paper 1:**
  - 20 multiple-choice questions, about 11 Module 4, 7 Module 3, 2 Module 2, about 5 combining two sections;
  - 6 structured stories, each within one module across 2–3 sections;
  - opens with motion or vectors, ends practical or electricity-heavy;
  - about half with a practical or uncertainty layer;
  - waves present.
- **Paper 2:**
  - 7 questions, opening with motion, ending with quantum;
  - two six-markers: a mechanics plan with a new given equation, and a Module 4 explanation or design;
  - the topics the pair splits between papers (momentum, drag, drift velocity, energy conservation) go in one paper only; waves go in both.

### 8.3 Combination Paper design (`claude-paper/source/COMBO.md`)
- Same format, style, schema and typesetter as the Claude Papers, plus:
  - every setting new, checked against all 825 real contexts and the other practice papers;
  - **low scaffolding** (mostly "Determine…");
  - about 35% hard marks;
  - at least 2 moves per part on average;
  - **built-in decisions**: irrelevant data, a choice of method (energy vs suvat, ratio vs full calculation), an unfamiliar given equation, information split between the opening and a later part.
- **A "decode" object per part**, shown in the app only:
  - `really`: what it is once the setting is stripped away;
  - `cues`: the words that tell you;
  - `route`: principle → equations → order of working;
  - `family`: the recurring real-paper family.
- **Two pairs**, with the topic split inside each pair and different combinations and settings between the pairs:
  - **Pair A:**
    - Paper 1: drone (vectors, motion, forces), rope or string (forces, materials), slope (motion, energy), heated window (charge, resistance, circuits), optical fibre (waves, quantum), solar cell analysis;
    - Paper 2: skateboard or rocket sled (motion, momentum), tethered buoy (upthrust, equilibrium, materials), mechanics six-marker with a new equation, shower or kettle network, two-speaker or microwave-oven superposition, Module 4 six-marker, LED display (quantum).
  - **Pair B:**
    - Paper 1: hanging light (vectors, equilibrium), skydiver (motion, drag), railway trucks (momentum, energy), frost alarm (sensor divider), microwave link (waves), UV detector (photoelectric, charge);
    - Paper 2: lift (motion, forces, power), bungee (springs, materials), mechanics six-marker, overhead cable (drift velocity, resistivity, power), double slit (superposition), sensor-design six-marker, electron gun (de Broglie).
- **How to sit them:** before each question, write a 30-second plan (principle → equations → route). Check it against "Decode" in the app, then answer.

### 8.4 Results (what was actually built)

| Paper | Settings | Hard marks | Moves per part | Questions mixing mechanics with Module 4 | Six-markers |
|---|---|---|---|---|---|
| A, Paper 1 | sledge (vectors, motion, forces), slackline (forces, materials, uncertainty), skier (motion, energy), heated rear window (charge, resistivity, circuits), dental curing light with a light guide (TIR, photons), thermoelectric generator V–I analysis with worst-fit uncertainty | 37% | 2.3 | 0 | — |
| A, Paper 2 | railway wagons coupling (momentum, F–t, Newton's third law), ocean sensor sphere on a cable (upthrust, three-force equilibrium, extension), **plan: bobbing test tube, T = 2π√(m/ρgA), plot T² against m**, electric shower network, sports-hall sound (stationary wave, two speakers), **photocell explanation six-marker**, amber LED sign (photons, series resistor, efficiency, electron diffraction) | 36% | 2.2 | 1 | 2 |
| B, Paper 1 | stage spotlight on cables and a hinged bracket, parachute supply drop (v–t graph, drag, power), railway trucks and a buffer stop, greenhouse frost alarm (thermistor divider, Q = It), rooftop microwave link (polarisation, stationary wave, uncertainty), UV flame detector (photoelectric effect, efficiency) | 34% | 2.1 | 0 | — |
| B, Paper 2 | funicular railway (motion, forces, power, efficiency), bungee-cord test (Young modulus with uncertainty, energy area, hysteresis), **plan: water draining through a hole, plot t against 1/d²**, 32 km aluminium overhead line (drift velocity, resistivity, kW h, with the 132 kV figure given as irrelevant data), double slit (fringe analysis, systematic intercept), **LDR garden-lamp divider design six-marker**, electron microscope gun (de Broglie, halving λ, photon vs electron energy) | 37% | 2.1 | 0 | 2 |

Real papers average 18% hard marks and 1.25 moves per part. So these papers are about twice as demanding in route-finding while keeping the real combination style.

**Other details:**
- Every part has a decode, every structured question includes deliberately irrelevant data, and every setting was checked against the 825 real contexts.
- In the app, a mock on a Combination Paper asks "Was your 30-second plan right? Right / Partly / Wrong" per question, shows the decode for that question, and stores plan ratings with the attempt. My progress shows a "Planning on Combination Papers" panel.

**Writers coordinating:** the four papers were written in parallel, and the writers adjusted to each other as files appeared. For example, they swapped a draining-water plan, a drone setting and a duplicated 590 nm LED item. Some same-family overlaps remain by design (a ripple tank multiple-choice question in both Paper 1s, critical angle twice, Young modulus from an F–x graph twice). Lesson for Maths: give each writer the other writers' blueprints up front, as was done here, and run a final duplicate check across all files.

**Bug caught in the app:** the template library (htm) needs self-closing void tags (`<br />`). An unclosed `<br>` crashed the mock's mark view.


---

## 9. Adapting this to AS Maths
- **The coverage method carries over unchanged.** Define the elements (spec statements, techniques, question types, "moves"), weight them by real marks, run the greedy collage baseline under the real paper formats, then write invented papers and score them with the same checker. Target: beat the baseline by at least 5 points, then add a supplement for whatever is left.
- **The pattern analysis carries over:** combinations within questions (in Maths, often algebra + calculus, or trigonometry + equations), paper shape (what opens and ends papers), how the papers in a set share topics, and rotation memory. Run it before designing the Combination Papers.
- **Typesetting maths:** Maths needs real mathematical typesetting. Use KaTeX or MathJax at typeset time: the typesetter runs in Node/Chromium, which can load them from npm or a CDN, and the output PDF is static, so the artefact's CDN rules don't apply. The answer space is mostly blank working space with "answer" lines. Many boards print "(Total for Question n is x marks)" or similar; copy your board's exact conventions from its PDFs (Edexcel, AQA and OCR all differ), including the cover page.
- **Diagrams:** keep `svgkit`'s `Graph` (curves, shaded areas, tangents), add geometry (triangles with labelled angles, circles, vectors) and statistics (histograms, box plots, cumulative frequency, tree diagrams). Mechanics diagrams reuse the physics primitives (pulleys, slopes, particles).
- **Mark schemes:** use the board's codes (M1, dM1, A1, B1, ft, cso, awrt, isw) and layout. For Edexcel, Question | Scheme | Marks with notes; for AQA, a marking grid.
- **Decode in Maths:** "what this really is" is the core technique (for example "a disguised quadratic in eˣ", "a tangent–normal problem", "a binomial hypothesis test"). The cues are the command phrases ("hence", "show that", "exact", "in the interval").
- **Don't join content to questions by spec code alone.** Use hand-checked references, as with the physics definitions bug.
- **Lessons from this phase:**
  - check the first output of every writer early;
  - give writers explicit ownership lists so papers don't overlap;
  - make writers render and look at every diagram;
  - recompute every answer yourself;
  - read every page against a genuine paper;
  - keep invented papers out of the real-paper statistics.
