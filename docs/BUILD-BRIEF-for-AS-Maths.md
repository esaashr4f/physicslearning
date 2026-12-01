# Build brief: how the AS Physics revision artefact was made, and how to make the same thing for AS Maths

This document records everything that was asked for and built in the chat that produced **Physics**, a private revision tool for OCR A AS Physics (H156). It is written to be pasted into, or attached to, a new chat so the same kind of tool can be built for AS Maths.

It covers:
- every request, in order, and what was done about it;
- what the finished app contains, page by page;
- the data pipeline, the file formats and the tagging schemes;
- the findings, so you know what the analysis can produce;
- the design decisions and the technical details;
- the mistakes made and how they were fixed;
- a section on adapting all of this to AS Maths, with a starting prompt you can paste.

---

## 0. How to use this in the new chat

1. Give the new chat this file and say which **exam board and specification** you're taking for AS Maths, for example Edexcel 8MA0 AS (9MA0 is the full A level), AQA 7356, OCR A H230 or OCR B (MEI) H630. Papers, mark schemes and taxonomies all depend on the board.
2. Ask it to follow section 10, "Adapting to AS Maths", step by step, and to build the data before the interface. In the physics build, the analysis made the tool valuable; the interface came afterwards.
3. Upload the specification PDF when it asks for it, and your textbook if you want the textbook comparison (sections 2.25–2.29).
4. Expect the same phases as the physics build:
   1. download the papers;
   2. read every paper and its mark scheme into structured data;
   3. map every part to the spec;
   4. run deeper analyses;
   5. write lessons and practice;
   6. build the interface;
   7. polish the design.

---

## 1. What the finished product is

A single private web app (a claude.ai artefact). Its data files are generated from every past paper, mark scheme and examiners' report for the qualification. In the final version:

- **22 question papers and 22 mark schemes** (11 sessions × Paper 1 and Paper 2: Specimen, June 2016–2019, November 2020, November 2021, June 2022–2025), plus **14 examiners' reports**.
- **825 question parts** (826 including one withdrawn question), each tagged with:
  - spec codes, question type, command word, marks and difficulty;
  - the problem-solving "moves" it needs, whether it's scaffolded, and how many reasoning steps;
  - the knowledge it assumes, and fine-grained sub-skills;
  - examiner comments, near misses and root causes.
- Every question part is **cut out of the real PDF** (question and mark scheme) and shown one at a time.
- Analyses:
  - spec coverage;
  - difficulty distribution;
  - question types and their mark patterns;
  - stability from paper to paper and how predictable papers are;
  - grade boundaries;
  - near misses (losing marks while doing it right);
  - examiners' "poorly answered" root causes;
  - the knowledge map, with mark-weighted importance;
  - how the exams diverge from the spec;
  - the textbook compared with the exams.
- Teaching content:
  - 26 concept explainers with 21 interactive simulations;
  - 16 technique lessons;
  - 72 skill lessons;
  - a 65-item definitions drill using the real mark-scheme wording;
  - a 19-type question guide with answer templates;
  - a 129-item final gap check;
  - 36 original practice questions with mark schemes.
- Practice and tracking:
  - a timed mock exam, self-marked against the real mark scheme and graded with that year's boundaries;
  - a progress dashboard;
  - a ten-stage study plan ordered by marks.
- **App shell:**
  - a grouped sidebar on desktop;
  - an iPhone-style tab bar on phones;
  - a ⌘K search palette;
  - deep links for each item;
  - light and dark themes, with styling based on paper materials.

Repository layout (private GitHub repo):
```
past-papers/ocr-a-as/paper-1/  paper-2/  examiners-reports/   # downloaded PDFs
spec/outcomes.json                                             # parsed spec
textbook/                                                      # your own textbook PDFs (split <100 MB)
analysis/                                                      # all derived JSON (per-session tags etc.)
app/index.html  app/data/*.json                                # the app
tools/                                                         # python/js scripts (regions, merge, checks, OCR)
docs/                                                          # this brief
```

---

## 2. Every request, in order, and what was done

Each entry gives your request, then what was built and how.

### 2.1 Download all AS past papers and mark schemes from PMT (Physics & Maths Tutor), for private use
- Clarified the board (OCR A) and chose to commit the PDFs to the repo.
- Downloaded every AS question paper and mark scheme for both papers and all sessions. File names are normalised, for example `p1-jun2019-qp.pdf` and `p1-jun2019-ms.pdf`, in `paper-1/` and `paper-2/`.

### 2.2 A side-by-side viewer with a "stunning UI", using the libraries you listed where needed
You listed Lenis, GSAP, React, React Bits, Vanta, shadcn, Fancy Components, Shader Gradient, Liquid Logo, liquid-glass-js, Cobe, Kitchen, taste skill, Vercel's web design guidelines, Playwright CLI, Skiper UI, Animaster, ThreeUI, Componentry and react-three-fiber.
- **Only what the design needed was used** (your follow-up: "only download which of those is necessary").
- The artefact can only load scripts from certain CDNs, so the final set was:
  - React 18.3.1 UMD and htm 3.1.1 (JSX-like templates with no build step);
  - pdf.js 3.11.174 (from cdnjs; the worker is wrapped in a blob);
  - GSAP 3.12.5 and Lenis 1.1.13 at first, both removed in the later redesign.
- First version: two PDF panes side by side, question paper and mark scheme, with a draggable divider. Paper and session selectors, and a question index that jumps both panes to the same question.

### 2.3 Analyse each paper and mark scheme in extensive detail: every type of question and what the mark scheme wants for each
- Converted every PDF to text with `pdftotext -layout`. Pages split on form-feed characters.
- Four background agents (two per paper, split by session) read **every question part** with its mark-scheme rows and wrote one JSON file per session (`analysis/p1-jun2019.json`). Per part they recorded:
  - the label (`3(b)(ii)`), section, marks, and the question and mark-scheme page numbers;
  - module, spec sub-section, sub-topic and command word;
  - a primary question type from a fixed list of 20, plus secondary types;
  - a paraphrased context and the answer;
  - marking points with their codes (C1/M1/A1/B1);
  - allow/reject/ignore notes, pitfalls, equations used and skills;
  - difficulty 1–3.
- They checked that marks per session add up to 70, and flagged OCR's withdrawn June 2025 question.
- A synthesis agent then wrote `insights.json`. For **every question type** it gives a summary, what the mark scheme wants, how to score, pitfalls and example references. It also covers 10–16 recurring set-ups, mark-scheme conventions, command words and golden rules.

### 2.4 "No, extract each question and any images and display it that way"
- Moved from whole-PDF viewing to **question-by-question cut-outs**.
- Ran `pdftotext -bbox-layout` on every PDF to get word positions. `tools/regions.py` finds each question label's position on the page and records a region for every part in both the question paper and the mark scheme: `[page, y0, y1]`, optionally with `x0, x1`.
- The app renders each region from the real PDF with pdf.js, cropped to the canvas, so diagrams, graphs and tables come out exactly as printed. That needed no image extraction and no redrawing.
- Built the **Questions** view:
  - a list of questions on the left;
  - the question cut-out in the middle and the mark-scheme cut-out on the right;
  - "Practice mode", which hides the mark scheme until you reveal it;
  - notes under each part: type, marks, spec point, "what you need to know".
- Coverage: 790 of 826 question parts and 713 of 750 mark-scheme rows were located. Anything not located falls back to the full page.

### 2.5 Spec coverage: what the papers cover and don't, with click-through to questions (you uploaded the spec PDF)
- Parsed the spec PDF into **187 learning outcomes**, with codes like `3.2.1(a)` and `4.4.4(e)(ii)`, using `tools/spec_parse.py` and `spec_clean.py`.
- Four agents mapped every part to 1–4 of the most specific outcome codes, most important first. They used Module 1 practical codes and 2.x unit/uncertainty codes only when those were really assessed, and validated against the outcome list.
- Built the **Spec** view: every outcome with how often it's examined (Almost every year / Examined / Rarely / Never), filters by paper, search, and a click on any outcome listing all its questions.

### 2.6 "Anything else you've noticed that might be useful?" (asked several times), then "add all of this to the artifact"
- Collected observations into a long **Exam playbook** page. Sections:
  - strategy;
  - exam to exam;
  - grade boundaries;
  - the two papers;
  - difficulty;
  - content;
  - why marks were lost;
  - near misses;
  - repeat questions;
  - examiners' advice;
  - how marks are awarded;
  - command words;
  - practical skills;
  - six-mark questions;
  - must-know outcomes;
  - topic traps;
  - unit conversions;
  - equation bank;
  - multiple choice;
  - more patterns;
  - trends.
- Also an **Insights** report page (later renamed "Paper analysis"): question types by marks, recurring questions, the rules that apply to every paper, and the equation bank ranked by how often each equation is needed.

### 2.7 Mark distribution by difficulty for every paper
- Computed hard/standard/easy marks per paper and session from the difficulty tags.
- Added difficulty dots to each session button: 1–3 dots from the number of "hard" marks in that paper.
- Charted it in the Playbook.

### 2.8 More patterns, including content patterns
- Content weighting by module and sub-section, rising and falling topics since 2021, topics that "punch above their weight" and topics lighter than their size, the equations needed most, and settings that keep returning.

### 2.9 What easy, standard and hard questions require
- For each level: what it asks for, the skills it requires, typical marks and examples. Verified later with the move tags (section 2.13).

### 2.10 Near misses: how you lose marks while genuinely doing the question, and how rigid the mark scheme is
- Two agents read **every mark scheme's guidance column**: "Not", "Do not allow", "Reject", "Allow", "Ignore", ecf, AW, ORA, POT and SF rules.
- They catalogued items with these fields:
  - **category**: one of 12 (wording, definitions, units-and-prefixes, rounding-and-sig-figs, calculation-method, graphs-and-reading, diagrams-and-sketches, vectors-and-direction, practical-and-uncertainty, multiple-choice, explanations, marking-rules);
  - topic;
  - **looks_right / why_lost / what_scores**;
  - references to every occurrence;
  - severity.
- They also recorded **leniencies**: things the mark scheme ignores, so you don't need to worry about them.
- Shown as a searchable, filterable "Near misses" section, and attached to each question part.

### 2.11 Patterns in hard and standard questions
- Covered by the difficulty and moves analysis (section 2.13). Hard questions need more moves and more steps, are less often scaffolded, and need ratio reasoning, planning and cause → effect explanations far more often.

### 2.12 Check OCR's own site for papers not on PMT (you gave the URL)
- Searched the OCR qualification page. Downloaded the **14 examiners' reports** (June 2018, 2019, 2022–2025 and November 2020, both papers). Checked for any sessions missing from PMT; none were.
- Folded the reports into the data (next item).

### 2.13 Break down each pattern explicitly, verify it holds and teach it ("e.g. how I can plot a graph to find x without telling me what to plot"), then redo the statistics with the new reports
- One agent extracted **examiner commentary** for every part the reports discuss:
  - the examiner's verdict (well answered / mixed / poorly answered);
  - common errors, misconceptions and good practice;
  - the most popular wrong option on multiple choice;
  - per-report overview bullets and "assessment for learning" tips.
- Two agents hand-tagged **moves** on every part using strict definitions (section 5.3), plus `scaffolded` (does the question lead you through the route?), `steps` (the minimum number of reasoning steps) and a one-line justification.
- Built the **Techniques** tab with 16 lessons: linearising, chaining, cause → effect explanations, reading graphs, plotting and sketching, ratio, vectors, planning, uncertainty, judging and deciding, energy chains, show-that, definitions, base units, estimates, and unfamiliar formulae. Each lesson has:
  - the evidence (how many parts need it, its share of easy → hard parts, how often you must find the route yourself, how often examiners rated it poorly answered);
  - how to spot it, traps and the method;
  - for linearising, a table of common equation forms: what to plot, the gradient and the intercept;
  - an original worked example;
  - a practice list of every real part needing it, easiest first.
- A "What we checked" table re-tested earlier claims against the hand tags and the reports, with a verdict for each: Confirmed, Revised, Partly or Wrong. Reported to you what changed.
- **Lesson learned:** agents tagged inconsistently between papers (scaffolding 6% on Paper 1 vs 37% on Paper 2; "derivable" 49% vs 82%). Those figures were reported only within each paper, or recomputed from more objective fields (section 9).

### 2.14 A screenshot claiming to be the 2026 paper: is it real?
- Compared it with all papers held (it wasn't any of them). The physics was consistent, but some phrasing wasn't OCR's style, so it was judged **unverified** and not added.

### 2.15 Why were marks lost on the poorly answered questions?
- One agent root-caused all ~114 parts the examiners rated "poorly answered". It used 1–2 causes per part from a fixed list of 13 (section 5.6), plus what went wrong and the fix.
- Summary: poor-answer rate by difficulty was 14%, 32% and 46% for easy, standard and hard; biggest causes; a "Why marks were lost" section; causes shown on each part.

### 2.16 The recommended approach for maximum marks, plus grade boundaries
- Collected **grade boundaries** for every session (2017 to June 2025: A, B, C, D, E for each paper and overall).
- Wrote the strategy with phases ("First: secure the base", "Then: drill the moves examiners say go wrong", "Throughout: practise papers the right way"). The key fact: an A has needed 89–106 of 140 marks, so the plan is to never leak the easy and standard marks rather than to chase the hardest questions.

### 2.17 How each question combines content and structure into marks; what you need to know most
- "Anatomy of a question" lesson. It covers:
  - the five layers of every question: setting, content, data and conditions, structure, and mark scheme;
  - what each mark code rewards, with its share (B1 43%, C1 26%, A1 23%, M1 8%);
  - the typical mark pattern per type (single-step calculation is C1 A1; multi-step is C1 C1 A1; explain is B1 B1 (B1));
  - a method for decoding any question;
  - a dissected original example;
  - "what you need to know, in priority order".

### 2.18 Is the knowledge a "hotpot", or principles plus memorised facts? State the assumed knowledge for each question
- Built a **knowledge map**: 109 canonical items in 6 kinds:
  - **P** principles (14);
  - **E** equations (41, flagged as in the data booklet or must be recalled);
  - **D** definitions (25 groups);
  - **F** facts (13 groups);
  - **K** practical know-how (8 areas);
  - **M** maths (8 areas).
- Two agents tagged every part with:
  - `needs`: the knowledge ids it really requires;
  - `given`: what the question supplies;
  - `new`: anything missing from the list;
  - a ≤25-word `assumed` sentence;
  - `derivable` (later replaced; see section 9).
- Result: about 57% of marks are reachable from principles, data-booklet equations and skills alone (`reasonable` = needs no D or F items). **26 items carry half of all marks.** Each part shows its assumed knowledge.
- The 12 "one-off extras" are knowledge that the tagging found but that wasn't in the canonical list (for example Ohm's law), each needed in only 1–2 parts.

### 2.19 Are definitions so precise that a correct answer can still lose marks? → add a definitions drill
- Built `definitions.json` with **65 definitions**. Each has a model answer, the **key-word groups** the mark needs (alternatives allowed) and **refused wordings** with the reason, all taken from the mark schemes' guidance.
- The **Definitions drill**:
  1. You type your definition.
  2. You reveal the model answer with its key words highlighted.
  3. It checks which key words you used and flags any refused wording you used.
  4. It shows **the real mark-scheme cut-out** for that definition (your request: "copy the definitions from the mark schemes surely").
  5. You mark it as known or review it again; this is saved.

### 2.20 What a textbook could add; how to upload a 200 MB textbook
- Explained what the comparison could produce. GitHub's 100 MB per-file limit was the blocker, so a `textbook/` folder was created; you split the PDF into two files and committed them (the repo is private).

### 2.21 Define the maths and practical skills explicitly; explain "110 items" and "12 extras"; is there a pattern to which definitions get asked; break knowledge types down further
- Built a **sub-skill taxonomy of 72 items** (`subskills.json`) in 6 groups (full list in section 5.5):
  - M1–M26 maths skills;
  - K1–K19 practical skills;
  - E1–E7 ways equations are used;
  - D1–D6 kinds of definition asked;
  - F1–F7 kinds of fact asked;
  - P1–P7 ways principles are used.
- Two agents tagged every part with its sub-skills and a concrete "detail" line (for example "mm² → m² for wire area; πd²/4 with d = 0.36 mm").
- Built the **Skills breakdown** view: every skill with its definition, how many parts and marks need it, and links to those parts.
- Definitions pattern: the spec's definition outcomes are the full list of what can be asked. 42 of the 65 have been asked directly, so the rest are still possible but have never come up.

### 2.22 How exams differ between sessions; what is predictable
- **Stability analysis**:
  - marks per module and question type per session, and their spread;
  - which outcomes appear in almost every session ("must-know": examined in at least 9 of 11 sessions);
  - how many new outcomes each session introduces (falling over time);
  - question order;
  - whether it "settles into a mean": the style shifts more than the content.
- Shown in "Exam to exam: what's predictable and what isn't".

### 2.23 A separate gap section (spec or GCSE knowledge missing from the lists), to go through last
- One agent went through every spec outcome and its guidance column, the maths requirements, the How Science Works statements, the practical techniques, and the GCSE knowledge that AS questions build on.
- It wrote **129 gaps** (`gaps.json`). Each has a source, group, what to know, a self-test question with answer, how often it was seen in the papers (with where) and a priority.
- **Final gap check** page: tick each gap off, filter by group and priority.

### 2.24 Turn all 72 skills into lessons; analyse how the exams diverge from the spec
- Two agents wrote lessons for all 72 sub-skills: steps, an original worked example (every number checked by running Python), traps, and how to spot it.
- **Divergence analysis**, added to `spec.json`. It covers:
  - outcomes examined far more or less than their spec weight suggests;
  - skills the exams need that the spec doesn't state;
  - spec content never examined;
  - the style of question compared with the spec wording.

### 2.25–2.29 Textbook comparison: a complete statistical analysis and how it fits with what we already have
- OCR'd the textbook with tesseract (`OMP_THREAD_LIMIT=1`, on the native page images from `pdfimages -j`, 4 in parallel). Book page = PDF page − 12.
- Three agents:
  1. **Page index:** each page's chapter, topic, spec sub-sections, kind (content, practice, summary, …), feature counts (worked examples, questions, tips, …), word count and whether it goes beyond the spec.
  2. **Knowledge comparison:** for each knowledge item, definition and gap, the pages and coverage (full, partial or absent). For definitions, whether the book's wording would score, with a verdict of safe, risky or absent. Also a list of content that is never examined.
  3. **Book questions:** 972 worked examples and questions classified with **the same type, move, sub-skill and difficulty schemes as the exams**, so the two can be compared directly.
- **Textbook guide** page:
  - "What's different, in short";
  - where the book's space goes compared with where the marks are;
  - the book's practice compared with real exam questions (types, moves, difficulty);
  - book definitions against mark-scheme wording (51 safe, 11 risky, 3 absent);
  - knowledge items and where the book teaches them;
  - pages beyond the spec;
  - content in the book but never examined;
  - content needed in exams but not taught in the book;
  - errors in the book (for example p.182 on e.m.f.);
  - how to use the book alongside everything else.
- You said "feel free to borrow pictures". I declined to copy book images or text (copyright) and used page references and original diagrams instead.

### 2.30 "Anything else next? I'd rather understand concepts another way than the book." → "Yes, do all of it."
Three deliverables:
1. **Concepts tab: 26 explainers.** Each has:
   - the principle it rests on;
   - the idea, in 2–4 paragraphs of intuition;
   - a build-up derivation in 3–6 steps;
   - common wrong ideas, each paired with the correct one;
   - an **interactive canvas simulation** with "try this" guidance;
   - a **"From understanding to marks"** table (you understand X → in the exam write Y, with the key words);
   - exam shapes linked to every real question;
   - traps and stats.
   
   The **21 simulations**: vector, kinematics, projectile with drag, terminal velocity, moments, upthrust, spring, stress–strain, collision, best and worst lines (uncertainty), drift velocity, I–V characteristics, internal resistance, potential divider, progressive wave, refraction and total internal reflection, polariser, two-source interference, stationary wave, photoelectric effect, and electron diffraction. They are hand-written canvas code with sliders and live readouts, and each was checked against the physics.
2. **Practise tab:**
   - **Mock exam**: choose a paper, timed (90 minutes); then self-mark every part against the real mark-scheme cut-outs; get your score and the grade from that session's boundaries; attempts are saved.
   - **Practice set**: 36 original questions in the styles textbooks under-train (six-mark ×6, uncertainty ×6, linearising ×6, ratio ×6, show-that ×6, multiple choice ×6). Each has a full OCR-style mark scheme (codes, allow/not notes, L1–L3 levels for six-markers) and a worked solution, with every number checked by calculation.
   - **My progress**: weakest topics, moves, skills and question types from your mock and practice marks, plus your ticks from the other drills, with "what to do next" links.

### 2.31 Redesign: "Use the Vercel guidelines, taste skill, Impeccable and Emil Kowalski to make this a much better and more usable UI. Everything needs reorganising."
- Read the four sources: Vercel's web interface guidelines (AGENTS.md), Impeccable's craft floor and Operate mode, Emil Kowalski's design-engineering skill, and the taste-skill README.
- **New information architecture.** The nine flat tabs became 16 pages in groups:
  - **Study plan** (home);
  - **Learn**: Concepts, Question guide, Techniques, Maths and practical skills, Definitions, Knowledge checklist, Final gap check;
  - **Practise**: Past questions, Mock exam, Practice set, My progress;
  - **Reference**: Full papers, Specification, Exam strategy, Paper analysis, Textbook guide.
- A grouped left sidebar with counts; a top bar showing where you are; a **⌘K / `/` command palette** that searches pages, concepts, techniques, question types, definitions, skills, spec codes and every question ("2024 p1 21"); deep links such as `#concepts-c-photoelectric` and `#techniques-linearise`.
- **Study plan home:** 10 ordered stages with tickable tasks that link to the right lesson, "Up next", your numbers, and "Where the marks are" bars (share of marks by spec section).
- Removed:
  - the WebGL header animation (decorative motion);
  - Lenis smooth scrolling (reinvents native scrolling);
  - page-load and keyboard-triggered animations;
  - small labels above headings;
  - oversized headings.
- Added visible focus, a skip link, 44 px touch targets, a press-scale on buttons, a loading skeleton and a 160 ms palette entry.
- You asked for the name **"Physics"** instead of "Paper Bench".

### 2.32 You asked which order to learn in for maximum marks (start with the principles, then maths, then what?)
- Order derived from mark shares and the dependencies between topics:
  1. units, prefixes and core maths;
  2. the 14 principles;
  3. forces and motion (35%);
  4. practical skills and graphs;
  5. electricity (20%);
  6. waves (18%, the largest single section);
  7. photons and quantum (9% from 16 outcomes, the best return for the time);
  8. exam technique;
  9. timed mocks;
  10. final gap check.
- This became the home page.

### 2.33 You asked whether everything in AS Physics is "correct"
- Explained the deliberate simplifications (constant g, no air resistance, ideal meters, the photon picture, conventional current) and why the exam expects the AS model. Also explained how reliable the tool's own data is: cut-outs are OCR's; tags were made by AI and spot-checked; worked numbers were checked by calculation.

### 2.34 You asked: is there a question guide with explicit instructions for each question type?
- Built the **Question guide** for 19 types, ordered by marks. Each page has:
  - how to recognise it (command words, the usual mark pattern);
  - **what to write**: a numbered recipe;
  - a **model layout**: an original example written out line by line;
  - what the mark scheme awards, habits that score, and where marks are lost;
  - a link to the matching technique lesson;
  - every real question of that type.

### 2.35 You asked how many question types there are
- 19 real types plus 1 "other". The top six carry 73% of marks. They group into 5 families: calculations 37%, written answers 22%, practical and six-markers 17%, multiple choice 14%, graphs and drawing 10%.

### 2.36 Design feedback: "all the boxes look the same, no touch or creativity, but no neon or random physics objects"; dark navy disliked; then "charcoal is too empty, no soul"
- **Styling based on paper materials, by role:**

  | Role | Look |
  |---|---|
  | Reading content | Plain paper sheets |
  | Method steps and model answers | Exercise-book page: red margin line, ruled lines, serif "written" font (Source Serif 4) |
  | Where marks are lost | Examiner's red pen: cross icon, warm tint |
  | Habits that score | Green tick tint |
  | Statistics | Plain numbers separated by thin lines, no boxes |
  | Definitions | Index cards, with a red rule under the term and a ruled answer box |

- On the study plan, only the current stage is highlighted.
- **Dark theme:** warm graphite instead of navy, cream text, a soft lamp-light gradient at the top, and a very fine paper grain.
- **Section colours:** Learn is blue ink, Practise is amber highlighter and Reference is teal. They appear in the tab bar, the hub icons, the breadcrumb and sidebar dots.

### 2.37 "Make it work like an iPhone app on my phone"
- Below 900 px wide:
  - a **bottom tab bar** (Plan, Learn, Practise, Library, Search) with a translucent blur; each tab remembers its last page, and re-tapping returns to the section list;
  - **section list pages** in the iOS inset-grouped style, with coloured icon tiles, descriptions, counts and arrows;
  - a **back button** and centred title;
  - **full-screen search with a Cancel button**;
  - **swipe left or right between questions**, which skips swipes that start on horizontally scrollable content;
  - no sticky hover states on touch screens;
  - 16 px inputs so iOS doesn't zoom;
  - press-dimming feedback.
- Told you about Add to Home Screen. It's a bookmark to the private page, not an installed app: it needs internet and your login, and saved progress is per browser.

### 2.38 Bug report: "the mark scheme answer for Newton's first, second and third law was the same"
- **Cause:** the drill linked definitions to past questions by **spec code**, and all three laws share code 3.5.1(a).
- **Fix:** hand-reviewed all 122 definition–question pairings and stored an explicit `ms_refs` list for each definition. 67 verified links across 38 definitions; definitions never asked directly now say so.
- **Lesson:** never join content to questions on shared spec codes alone (section 9).

### 2.39 You asked about the differences between Paper 1 and Paper 2
- Answered with a comparison table: structure; type mix; six-markers; hard marks (12% vs 24%); dominant moves; practical share; A boundaries (about 48 vs 47.5 out of 70).

---

## 3. The finished app, page by page

**Shell:**
- Desktop: a 252 px sidebar grouped as Study plan / Learn / Practise / Reference, with item counts and a search button; a top bar with the breadcrumb and search box; the content area on graph-paper ground.
- Phone: tab bar, section lists, back button and full-screen search.
- The URL hash holds the current page and item.

| Page | Contents |
|---|---|
| Study plan | 10 stages with tasks (saved), up next, your numbers, where the marks are (clickable through to the spec) |
| Concepts | 26 explainers with simulations (section 2.30) |
| Question guide | 19 types: recognise, what to write, model layout, what the mark scheme awards, habits that score, where marks are lost, all questions |
| Techniques | Anatomy of a question; overview with verified stats; 16 move lessons with a practice list each |
| Maths and practical skills | 72 sub-skills with lessons and question links |
| Definitions | Index-card drill against the real mark-scheme cut-outs |
| Knowledge checklist | 109 items + 12 extras: kind, mark weight, tick off, the questions that need each |
| Final gap check | 129 gaps with self-tests and priority |
| Past questions | Paper and session selector (with difficulty dots); question list; question cut-out; mark scheme hidden until revealed; notes per part (type, marks, spec, assumed knowledge, near misses, examiner comment, root cause); swipe on phone |
| Mock exam | Timed paper, then self-mark against mark-scheme cut-outs, then the grade from real boundaries; history |
| Practice set | 36 original questions, filtered by style; mark yourself; working shown |
| My progress | Weakest topics, moves, skills and types; mock table; next steps |
| Full papers | Whole PDFs side by side with a divider; examiners' report pane |
| Specification | 187 outcomes, frequency classes, filters, the questions for each, the divergence analysis |
| Exam strategy | The Playbook sections listed in 2.6 |
| Paper analysis | Insights report: types by marks, recurring questions, rules, equation bank, practical marks by session |
| Textbook guide | The comparison in 2.25 |

---

## 4. Data pipeline

### 4.1 Tools
- `pdftotext -layout` for the text of question papers, mark schemes, examiners' reports and the spec.
- `pdftotext -bbox-layout` for word positions, used for the question cut-outs.
- `pdfimages -j` and tesseract 5 for the textbook OCR.
- Python 3 with `-I` for every script that reads downloaded files.
- Playwright and Chromium for screenshots and regression checks.
- `python3 -m http.server` to serve the app locally.

### 4.2 Order of operations
1. Download PDFs; normalise names to `p{paper}-{slug}-{qp|ms|er}.pdf`.
2. Text extraction: the `text/` folder, plus `ertext/` for the examiners' reports.
3. **Per-part analysis** (agents): `analysis/p{n}-{slug}.json`.
4. **Regions** (`tools/regions.py`): `regions.json`.
5. **Spec parse**: `spec/outcomes.txt`, then **spec mapping** (agents): `specmap/`.
6. **Insights synthesis**: `insights.json`.
7. **Near misses**: `nearmiss/p1.json`, `p2.json`.
8. **Examiner comments**: `ercomments/`. **Moves**: `moves/`. **Root causes**: `rootcause.json`.
9. **Knowledge list**, then **assumed-knowledge tags** (`knowmap/`). **Sub-skill list**, then **sub-skill tags** (`subtags/`).
10. **Definitions**: `definitions.json` (written from the mark schemes), then hand-checked `ms_refs`.
11. **Gaps**: `gaps.json`. **Lessons**: `lessons/`. **Concepts**: `concepts/`. **Practice**: `practice/set.json`. **Grade boundaries**: `gb/h156.json`.
12. **Textbook**: OCR, then index, comparison and question classification, producing `tbanalysis/`, then `textbook.json`.
13. `tools/merge.py` joins everything into `app/data/*.json`, with one array element per line in `questions.json`. `tools/check.py` validates.
14. The app reads the data files by relative URL.

### 4.3 Main file formats (app/data)
- **questions.json**: an array of parts. Fields:
  - `paper`, `slug`, `q` ("3(b)(ii)"), `marks`, `type`, `command_word`, `context`, `answer`, `marking_points[]`;
  - `difficulty` 1–3, `spec_points[]`, `moves[]`, `scaffolded`, `steps`;
  - `needs[]` (knowledge ids), `assumed`, `reasonable`, `sub[]` (sub-skill ids), `subdetail`;
  - `withdrawn?`.
- **regions.json**: `{ "p1-jun2019": { qp: { units: [{label, segs: [[page, y0, y1, x0?, x1?]]}], pageSize }, ms: {…} } }`.
- **spec.json**: `{ sections: {"3.2": "Forces in action", …}, outcomes: [{code, section, text}], divergence: {…} }`.
- **insights.json**: `{ headline, types: [{type, label, summary, what_ms_wants[], how_to_score[], pitfalls[], example_refs[]}], patterns[], command_words[], conventions[], golden_rules[] }`.
- **playbook.json**: `intro, mechanics[], commands[{word, need}], practical[], lor{summary, checklist[], note}, units[], traps[], mcq[], timing, more[], difficulty[], content[], moves{rows, notes}, boundaries{slug: [[A..E]×3]}, strategy{summary, phases}, repeats[], afl[], overviews[], stability{…}`.
- **nearmiss.json**: `{ items: [{category, topic, looks_right, why_lost, what_scores, refs[], severity, paper}], leniencies[], general[] }`.
- **examiners.json**: `{ "p1-jun2018": {overview[], assessment_for_learning[], parts: {q: {performance, common_errors[], misconceptions[], good_practice[], mcq_distractor}}} }`.
- **rootcause.json**: `{ parts: [{paper, slug, q, marks, causes[], what_went_wrong, fix}], summary }`.
- **techniques.json**: `{ intro, lessons: [{id, title, what, spot[], steps[], forms?, example{problem, solution[], answer}, traps[]}], checks: [{claim, verdict, detail}], examiner_view[], anatomy{layers, codes, type_patterns, decode, example, priorities} }`.
- **knowledge.json**: `{ kinds{P,E,D,F,K,M}, items: [{id: "P-energy", kind, name, text, sheet?, recall?}], extras: [{name, class, parts}] }`.
- **subskills.json**: `{ groups, items: [{id: "M1", g: "M", name, what, example}] }`. **skill-lessons.json**: `{ M1: {steps[], example{…}, traps[], spot[]} }`.
- **definitions.json**: `{ note, items: [{id, term, topic, spec[], model, keys: [[alternatives]], refused: [{t, why}], ms_refs: [{paper, slug, q}]}] }`.
- **gaps.json**: `{ gaps: [{id, name, source, group, what, check, answer, seen, seen_where[], priority}] }`.
- **concepts.json**: `{ concepts: [{id, title, module, principle, spec[], idea[], buildup[], misconceptions[], sim, sim_guide, exam_shapes[], translate[], traps[], stats}] }`.
- **practice.json**: `{ questions: [{id, style, topic, title, stem, marks, parts?, options?, answer, scheme: [{code, point, guidance}], levels?, working[], why}] }`.
- **textbook.json**: `meta, emphasis, types, moves, difficulty, sub, coverage, links{knowledge, definitions, gaps}, not_examined, exam_not_in_book, beyond, findings, use, errors`.

---

## 5. Tagging schemes (reuse the structure, rewrite the contents for Maths)

### 5.1 Question types (physics)
mcq, define-state, describe, explain, calculation-single-step, calculation-multi-step, show-that, derivation, graph-plot, graph-read, graph-gradient, graph-area, sketch-draw, uncertainty-error, practical-method, practical-evaluate, estimate, compare-suggest, level-of-response, other.

### 5.2 Difficulty
- 1: one step or recall.
- 2: two or three linked steps.
- 3: planning, multi-step without guidance, or bringing topics together.

### 5.3 Moves (strict definitions)
- **chain**: the output of one equation feeds the next.
- **rearrange**: a change of subject beyond a single × or ÷.
- **linearise**: choose what to plot for a straight line, or interpret gradient and intercept.
- **graph-read**: value, gradient, intercept, tangent or area from a given graph.
- **graph-draw**: plot or sketch.
- **explain-chain**: cause → what changes → effect.
- **ratio**: scaling reasoning.
- **vectors**: components, angles or signs.
- **plan**: design an experiment.
- **uncertainty**.
- **evaluate**: judge a claim from data.
- **given-formula**: use an equation not on the data sheet.
- **energy**: an energy-transfer chain.
- **show-that**.
- **definition**.
- **units**: base units or a credited conversion.
- **estimate**.
- **recall-fact**.

Each part also gets `scaffolded` (bool) and `steps` (integer).

### 5.4 Knowledge kinds
P principle, E equation (in the booklet or must be recalled), D definition, F fact, K practical know-how, M maths.

### 5.5 Sub-skill groups (72)
- M1–M26 maths (prefixes, area/volume conversions, standard form, s.f., rearranging, circle area from a diameter, trig, ratios, logs, …);
- K1–K19 practical (instruments, choosing axes, gradients, repeats, safety, …);
- E1–E7 ways equations are used;
- D1–D6 kinds of definition;
- F1–F7 kinds of fact;
- P1–P7 ways principles are used.

### 5.6 Root causes (for poorly answered parts)
misread-question, incomplete-explanation, misconception, imprecise-wording, vector-sign, proportional-reasoning, unit-conversion, wrong-equation, graph-skill, practical-knowledge, uncertainty-handling, unfamiliar-context, multi-step-breakdown.

### 5.7 Near-miss categories
wording, definitions, units-and-prefixes, rounding-and-sig-figs, calculation-method, graphs-and-reading, diagrams-and-sketches, vectors-and-direction, practical-and-uncertainty, multiple-choice, explanations, marking-rules. Each item also records severity and leniencies.

---

## 6. What the analysis found (physics), as examples of the output

- **Marks by question family:** calculations 37%, written answers 22%, practical and six-markers 17%, multiple choice 14%, graphs and drawing 10%. **The top six types carry 73% of marks.**
- **Mark codes:** B1 43%, C1 26%, A1 23%, M1 8%. Most multi-step calculations are C1 C1 A1, so working earns two-thirds of the marks.
- **Difficulty:** about 80% of marks are easy or standard. Examiner poor-answer rate was 14%, 32% and 46% for easy, standard and hard.
- **Knowledge:** 26 items carry half the marks; about 57% of marks are reachable from principles plus data-booklet equations and skills; units and prefixes appear in 11% of marks, any maths skill in 32%, a named principle in 31%, practical know-how in 25%.
- **Content:** Module 3 is 35%, electricity 20%, waves 18% (the largest single section), quantum 9% from 16 outcomes, practical 12%.
- **Papers:** Paper 1 has 20 multiple-choice questions and is broad, with about 12% hard marks. Paper 2 has two six-markers, is calculation-heavy, and has about 24% hard marks. The A boundary is about 48/70 on each.
- **Stability:** the content mix is steady; the style of question shifts more than the content; new outcomes per session are drying up; a set of outcomes appears almost every session.
- **Definitions:** precise key words decide the mark (minimum, constant, rate of change, resultant). 42 of 65 have been asked directly.
- **Textbook:**
  - 99 of 109 knowledge items are taught;
  - 51 of 65 book definitions would score, 11 are risky and 3 are absent;
  - the book's questions are easier and heavier on calculation than the exams;
  - six-mark, multiple-choice, uncertainty and linearising practice is almost absent;
  - practical skills (about 10% of marks) get under 2% of pages;
  - over 4,000 words are never examined;
  - a few factual errors.

---

## 7. Design decisions

- **Identity:** an exam room. Graph-paper background, the question paper as white sheets, the mark scheme in the examiner's red pen, and accents in blue ink.
- **Fonts:**
  - Bricolage Grotesque for display;
  - IBM Plex Sans for body;
  - IBM Plex Mono for data, codes and numbers;
  - Source Serif 4 for "written" answers.
- **Materials by role** (no identical cards): sheet, exercise book, red pen, tick, readout, index card. See 2.36.
- **Themes:** the light theme is cool paper. The dark theme is warm graphite (`--paper #171513`, `--surface #221F1C`, ink `#EFE9E0`) with lamp light and grain. Every colour is a token on `:root`, with dark overrides under `prefers-color-scheme` and `[data-theme]`.
- **Section colours:** Learn is blue `#1F56C9` / `#96B6F2`, Practise is amber `#A86A0C` / `#E5B566`, Reference is teal `#2B7A70` / `#7EC0B5`.
- **Motion** (from Emil Kowalski and Impeccable's Operate mode):
  - only where it shows a state change;
  - ease-out `cubic-bezier(.23,1,.32,1)`, mostly under 250 ms;
  - nothing on keyboard-driven actions;
  - no page-load sequences;
  - respects reduced-motion settings.
- **Vercel guidelines applied:**
  - visible focus and a skip link;
  - hit targets of at least 24 px (44 px on phones);
  - 16 px inputs on phones;
  - tabular numbers;
  - the `…` character;
  - deep links;
  - `touch-action: manipulation`;
  - no `transition: all`;
  - empty and loading states;
  - `aria` labels on icon buttons.
- **Impeccable bans observed:**
  - no small labels above headings;
  - no gradient text;
  - no one-sided accent bars on rounded cards;
  - no emoji as icons (icons are hand-drawn SVG);
  - no decorative glass.
- **Copy:** plain and direct; things named by what you recognise; actions say what they do.

---

## 8. Technical notes for the artefact

- **Artefact constraints:**
  - The page must be one HTML file (no `<html>`, `<head>` or `<body>`); the data goes in separate files fetched by relative path.
  - Scripts load only from cdnjs, jsdelivr, unpkg and a few other allowed CDNs, at pinned versions; Google Fonts is the only stylesheet host.
  - No service workers, so no offline mode or true install.
  - No `window.print` and no downloads.
  - Hash routing allows only `#name` style.
  - localStorage is per browser and may be empty.
  - 16 MB page limit.
  - PDFs are published as extra files (`pdf/…`). Large files need several publishes.
- **PDF cut-outs:**
  - Cache each document in pdf.js.
  - For a region `[page, y0, y1, x0?, x1?]`, render the page at device pixel ratio × fit-to-width scale onto a canvas cropped to the region.
  - Landscape mark-scheme pages need their own page size; rotated specimen mark schemes fall back to the full page.
  - Multiple-choice mark-scheme rows are thin, so they're shown as a large answer-letter card.
- **Region finder** (`regions.py`):
  - Find label tokens at the left margin (`1`, `2*`, `(a)`, `(ii)`) in reading order.
  - Require the first token on a line to be a label, which skips text like "Question 10 withdrawn".
  - Allow a numbering jump of q+2 for withdrawn questions.
  - Detect each page's header and footer bands.
  - Join parts that run across pages.
  - Trim the x-range only when overlapping words confirm it.
- **Routing:** `#page` or `#page-item`, parsed against known page ids; old hashes are mapped. `history.pushState` makes the back button work, and the page title updates.
- **Search:** an index built once from every entity, matched on all words, grouped by kind with a cap per group, navigated with the keyboard (arrows, Enter). Uses a native `<dialog>` with `showModal`.
- **Storage keys** (`h156:` prefix): `sel`, `plan`, `defs`, `know`, `gaps`, `revised`, `attempts`, `pq`, `concept`, `tech`, `last`, `tab-*`. Every access is wrapped in try/catch.
- **Testing:**
  - Playwright scripts screenshot every page at 1440 px and on an iPhone-size viewport, in light and dark;
  - they check for horizontal overflow and log console errors;
  - they click through flows (mock → mark → save → progress; drill → reveal; swipe).
  - Locally, add a viewport meta tag in the test (the publish step adds the real one), or phone layouts render at desktop width.
- **Git:** commit after each milestone; push to the working branch with retries.

---

## 9. Problems hit and lessons (apply these to Maths)

1. **Agent briefs sent with unfilled placeholders** (`__PAPER__`, `__SESSIONS__`). Fill templates before sending, and check the first agent's output early.
2. **Inconsistent subjective tags between agents** (scaffolding, "derivable"). Give strict definitions with examples. Where a judgement is subjective, compare results only within one agent's batch, or recompute from more objective fields (for example `reasonable` = needs no definitions or facts).
3. **Joining by spec code gives false matches** (the Newton's laws bug). Link items to questions by explicit hand-checked references.
4. **Mark-scheme region problems:** asterisk labels (`2*`), header detection, withdrawn questions, landscape and rotated pages, thin multiple-choice rows, the x-trim dropping segments. Check coverage numbers and look at samples.
5. **Charset problems in local tests.** Put `<meta charset="utf-8">` first.
6. **Mobile overflow from grid children.** Use `minmax(0, 1fr)` and `min-width: 0`; make rails scroll inside themselves.
7. **Tesseract was slow** because of thread oversubscription. `OMP_THREAD_LIMIT=1`, use the native page images, run 4 in parallel.
8. **Number errors in generated examples.** Have agents verify every number with Python before writing it.
9. **Copyright:** paraphrase all analysis; never put textbook text or images in the app; keep the exam PDFs private.
10. **Design:** a generic card for everything feels lifeless. Give each kind of box its own look based on what it's for. Dark themes need warmth and texture, not just a darker colour.
11. **CSS class collisions** when adding a new layout on top of an old one (`.page` already meant PDF page). Use fresh names.

---

## 10. Adapting this to AS Maths

### 10.1 What carries over unchanged
The pipeline, the question cut-out viewer, spec mapping, insights per question type, near misses, examiner comments, root causes, moves, knowledge map, sub-skills, definitions-style drill (repurposed), gap check, lessons, concept explainers with simulations, practice set, mock and progress, study plan, Question guide, the app shell, phone mode, search, the design system and testing.

### 10.2 What is different about AS Maths, and how to handle it
- **Board and structure.** Confirm the board.
  - Edexcel AS (8MA0): Paper 1 Pure (100 marks, 2 h), Paper 2 Statistics and Mechanics (50 + 50, 1 h 15).
  - AQA AS (7356): Paper 1 Pure and Mechanics, Paper 2 Pure and Statistics, 80 marks each.
  - OCR A AS (H230): Paper 1 Pure and Mechanics, Paper 2 Pure and Statistics.
  
  Use the real totals in the mark-sum checks. Sessions run from Specimen and 2018 onward (the reformed spec), with no or reduced 2020/2021 series on some boards. Check which sessions exist on PMT and the board's site.
- **Mark-scheme codes:**
  - M1 is a method mark; dM1 depends on an earlier method mark; A1 is accuracy, dependent on M; B1 is independent.
  - ft is follow-through; cso means correct solution only; awrt means "answers which round to"; isw means ignore subsequent working; oe means or equivalent; cao means correct answer only.
  
  Rewrite the "what each mark code rewards" section around these. Track A0 caused by a premature approximation, and "answer only, no working" rules ("Hence", "Show that", "Use algebra to…" = **no marks without method**).
- **Question types for Maths.** A suggested list to refine after reading the papers:
  - solve (equation or inequality);
  - simplify or expand;
  - show that / prove (deduction, exhaustion, counter-example);
  - sketch (curve, transformation);
  - find equation (line, circle, tangent or normal);
  - differentiate / stationary points / nature;
  - integrate / area;
  - binomial expansion;
  - trig equation (in an interval);
  - exponential and log modelling;
  - vectors;
  - interpret in context;
  - criticise or refine a model;
  - probability calculation;
  - hypothesis test (with a conclusion in context);
  - sampling method / data interpretation;
  - Large Data Set question;
  - kinematics (constant acceleration);
  - kinematics with calculus;
  - forces and Newton's second law (connected particles, pulleys);
  - "hence" follow-on;
  - multiple choice (if the board uses it, as AQA does).
- **Moves for Maths.** Suggested:
  - algebraic manipulation;
  - substitution;
  - completing the square;
  - factor theorem;
  - using a "hence";
  - chaining results;
  - choosing a method;
  - converting a context into maths (modelling);
  - interpreting an answer in context;
  - sketch to reason;
  - calculus (differentiate / integrate);
  - trig identities;
  - laws of logs;
  - proof structure;
  - statistical inference;
  - calculator functions (binomial cumulative distribution, statistics mode);
  - checking or verifying;
  - exact form (surds, π, ln);
  - giving the answer to the required accuracy.
- **Knowledge kinds for Maths.** Suggested:
  - **R** results/rules to recall (not in the formula booklet), e.g. the derivative of xⁿ, laws of logs, sin²+cos²=1, the discriminant;
  - **F** formula-booklet items you must recognise and use;
  - **T** techniques (methods);
  - **V** vocabulary and conventions ("exact", "show", "hence", "in the interval", notation);
  - **S** statistical conventions (hypothesis-test wording, critical region, significance level, sampling definitions);
  - **L** Large Data Set familiarity;
  - **C** calculator skills;
  - **M** modelling assumptions (particle, light inextensible string, smooth pulley).
- **The "definitions drill" becomes a "statements and wording drill":**
  - hypothesis-test conclusions in context ("there is (in)sufficient evidence at the 5% level to suggest that…");
  - stating H₀ and H₁ with the parameter p;
  - modelling assumptions and what each one implies;
  - sampling definitions (simple random, systematic, stratified, opportunity, quota);
  - proof wording ("therefore… as required"; why a counter-example disproves a statement);
  - interpreting a gradient or parameter in context;
  - names of mechanics assumptions.
  
  Take the key words and refused wording from mark-scheme notes, exactly as before, and link each statement to questions **by hand-checked references, not spec codes**.
- **Concepts and simulations** that suit Maths (canvas, sliders, live readouts):
  - graph transformations (af(bx + c) + d);
  - quadratics, with the discriminant and roots;
  - circles, tangents and normals;
  - the gradient of a chord tending to a tangent (the derivative);
  - area under a curve as a sum of rectangles (the integral);
  - stationary points and the sign of the second derivative;
  - exponential growth and decay with log-linearisation (plot ln y);
  - the unit circle and trig graphs, with solutions in an interval;
  - binomial expansion terms;
  - vectors (position, magnitude and direction);
  - binomial distribution histogram with cumulative probability and critical region;
  - hypothesis test p-value against significance level;
  - the effect of the sampling method;
  - suvat and velocity–time graphs;
  - variable acceleration;
  - connected particles over a pulley (Newton's second law);
  - forces on an inclined plane only if your board's AS includes it (usually it's A-level only).
- **The Large Data Set** (Edexcel, AQA and OCR each have one) is unique to Maths. Add a page covering its variables, units, quirks (for example "tr" for trace amounts, and n/a values), typical questions, and what you're expected to know without being told.
- **Calculator:** add a calculator-skills lesson group (binomial pd/cd, statistics mode, solving equations, tables), noting where the mark scheme needs working shown and not just a calculator answer.
- **Show-that and proof** carry far more weight in Maths. Make the "show that / prove" guide page and technique the strongest ones, with model layouts that show every step that earns an M mark.
- **Exact versus decimal answers and accuracy rules** (3 s.f. by default, awrt) belong in the near-miss categories.
- **The textbook comparison** works exactly as before, with the same scheme applied to the book's exercises.

### 10.3 Suggested build order
1. Confirm the board and spec code; download every AS paper, mark scheme and examiners' report (PMT plus the board's site); commit them.
2. Parse the spec (and the formula booklet) into outcomes and booklet items.
3. Per-part analysis with the Maths type list, the mark-code conventions and correct paper totals. Validate the mark sums.
4. Regions, then the Past questions viewer with practice mode.
5. Spec mapping and the Spec page.
6. Insights per type, near misses, examiners' report comments, root causes.
7. Moves, knowledge map, sub-skills, statements drill (hand-checked links), gap check (spec + GCSE Maths).
8. Lessons, concept explainers with simulations, Question guide with model layouts, original practice set (verify every number with Python), mock exam with grade boundaries, progress, study plan ordered by mark share and dependencies.
9. App shell, search, phone mode, materials design system, both themes; test with Playwright at desktop and phone sizes.
10. Optional textbook comparison.

### 10.4 Starter prompt for the new chat
> I'm taking **[board + spec code] AS Mathematics** and want to build a private revision artefact like the one described in the attached BUILD-BRIEF (built for OCR A AS Physics). Follow section 10 of the brief. Start by downloading every AS past paper, mark scheme and examiners' report for my board from Physics & Maths Tutor and the board's website, commit them to the repo, and tell me which sessions exist. Then do the per-part analysis using a Maths question-type list adapted from section 10.2, with the board's mark-scheme conventions (M1, dM1, A1, B1, ft, cso, awrt, isw). Use background agents with strict, validated JSON outputs as in section 4, paraphrase everything, verify all numbers with Python, and never join content to questions on spec codes alone. Build the data first and the interface after, reusing the final design in sections 3, 7 and 8: grouped sidebar, ⌘K search, study plan home, phone tab-bar mode, warm graphite dark theme, paper-material styling by role.

---

## 11. Rules followed throughout
- Private use only. Exam PDFs are shown privately; analysis is paraphrased; textbook text and images are never copied into the app or repo, only page references and derived notes.
- Every generated number (worked examples, practice questions, model layouts) is verified by calculation.
- Claims are re-tested against the data and reported with a verdict, and corrected publicly when wrong.
- The data is built before the interface. Every feature in the interface is backed by a data file that can be regenerated.
