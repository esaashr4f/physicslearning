# Coverage papers: content brief (shared by the Paper 1 and Paper 2 writers)

Goal: two ORIGINAL practice papers for OCR A AS Physics (H156) that, between them, cover as much of what the
real exams test as possible, weighted by marks. The student will sit them as the last thing before the exam and
study the mark schemes. They will be typeset to look like genuine OCR papers (layout, fonts, answer lines, diagrams),
so write in OCR's exact house style.

Paths (all absolute):
- S = /tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad
- Real exam data, one array of parts: S/site/data/questions.json (fields paper, slug, q, marks, type, command_word, context,
  answer, marking_points, spec_points, moves, sub, needs, difficulty, scaffolded, steps)
- Spec outcomes: S/site/data/spec.json (outcomes[{code, section, text}]) — every spec code you use must exist there.
- Knowledge ids: S/site/data/knowledge.json (items[].id); sub-skill ids: S/site/data/subskills.json (items[].id)
- Near misses (traps to build in): S/site/data/nearmiss.json ; examiner comments S/site/data/examiners.json ;
  mark-scheme conventions S/site/data/insights.json (conventions, types[].what_ms_wants) ; definitions S/site/data/definitions.json
- Real PDFs for style reference: S/site/pdf/p1-jun2024-qp.pdf, p1-jun2024-ms.pdf, p2-jun2024-qp.pdf, p2-jun2024-ms.pdf
  (and every other session). Text versions: S/text/. Look at several to copy the house style; do NOT copy questions.
- Diagram kit: S/covpaper/svgkit.py (import it from Python: sys.path.insert(0, S + '/covpaper')). Preview any SVG with
  `node S/covpaper/preview.js file.svg out.png` and LOOK at the PNG (Read tool) before finalising each diagram.
- Data booklet values: g = 9.81 m s⁻², e = 1.60 × 10⁻¹⁹ C, h = 6.63 × 10⁻³⁴ J s, c = 3.00 × 10⁸ m s⁻¹, mₑ = 9.11 × 10⁻³¹ kg.

## OCR house style (copy it exactly)
- Question numbers 1–20 are Section A multiple choice (Paper 1 only); structured questions continue the numbering.
- Short declarative sentences, one idea per paragraph: "A student investigates…". "The diagram shows…". "Calculate the…".
- Quantities italic (use <i>R</i>), units upright with a space: 3.5 m, 32 N, 2.0 × 10⁻³ m², 9.81 m s⁻², 6.63 × 10⁻³⁴ J s.
  Use the real minus sign − and × ; superscripts as <sup>−1</sup>.
- Command words exactly as OCR uses them: Calculate, Determine, Show that, Explain, Describe, State, Suggest, Estimate,
  Sketch, Draw, Define, Describe and explain, Plan.
- Mark allocation per part; answer-line prompts like "power = …… W" for calculations.
- Six-mark (level of response) questions are marked with an asterisk on the question number in OCR papers, and end with
  "[6]". Paper 2 has exactly two of them.
- Mark schemes: rows of (Answer, Mark, Guidance). Marks C1/M1/A1/B1 (and B1 ×2 style is NOT used — one row per mark).
  Guidance uses OCR words: Allow, Not, Ignore, ecf, AW, ORA, POT, 'Note:', bold keywords. Six-markers get the standard
  Level 3 / Level 2 / Level 1 / 0 descriptors plus "Indicative scientific points may include:" with bullet lists per strand.
- Answers follow OCR conventions: 2–3 s.f. consistent with data; ecf allowed where OCR would.

## Output (one JSON file; must parse)
{
 "paper": 1 or 2,
 "questions": [
  {
   "n": 21,                         // question number
   "section": "A" | "B",            // Paper 2: always "B"
   "lor": false,                    // true for a six-marker (asterisk)
   "stem": "<p>HTML…</p>",          // text before the first part ("" if none). Allowed tags: p, b, i, sub, sup, br, table, thead, tbody, tr, th, td, ul, li, span
   "figure": "<svg…>…</svg>" | null,  // diagram after the stem (from svgkit), or null
   "parts": [
    {
     "q": "21(a)(i)",               // label exactly in this form; MCQ: "1"…"20"; single-part structured question: "23"
     "pre": "<p>…</p>",             // optional: new information printed before this part (e.g. at the start of (b))
     "pre_figure": "<svg…>",        // optional: a diagram printed with that new information
     "text": "<p>…</p>",            // the question itself
     "figure": "<svg…>",            // optional: diagram after the text (e.g. MCQ diagram, graph to read)
     "options": [["A","…"],["B","…"],["C","…"],["D","…"]],   // MCQ only, simple options; OR
     "options_table": {"head": ["", "col 1", "col 2"], "rows": [["A","…","…"],…]},  // MCQ in OCR table form
     "space": {"kind":"mcq"}
            | {"kind":"lines","n":3}                                   // dotted answer lines
            | {"kind":"calc","h":140,"answers":[["power = ","W"]]}      // blank working area h px, then answer line(s)
            | {"kind":"lines-calc","n":2,"h":100,"answers":[["…","…"]]} // a line or two of explanation plus calc
            | {"kind":"graph","svg":"<svg…>"}                            // student plots/draws on this grid; then no lines
            | {"kind":"figure"}                                         // student draws on the figure above; no lines
            | {"kind":"lor","n":20}                                     // six-mark answer lines
            | {"kind":"table"}                                          // student completes a table given in text
            | {"kind":"none"},
     "marks": 2,
     "ms": [ {"answer":"HTML (may contain <br>)", "mark":"C1", "guidance":"HTML"} , … ],   // one row per mark, in order
     "ms_levels": {"L3":"…","L2":"…","L1":"…","L0":"No response or no response worthy of credit."},  // six-markers only
     "ms_indicative": {"strand name": ["point", …], …},                                          // six-markers only
     "working": ["full worked solution lines (plain text ok)"],
     // tags in exactly the same scheme as questions.json:
     "type": "…", "command_word": "…", "context": "≤25 words", "answer": "final answer / letter",
     "marking_points": ["C1: …", "A1: …"], "difficulty": 1|2|3,
     "spec_points": ["3.2.1(a)", …], "moves": [...], "sub": [...], "needs": [...], "assumed": "≤25 words",
     "scaffolded": true|false, "steps": n,
     "transfers": [{"paper":1,"slug":"jun2019","q":"22(b)"}, …],  // 2–6 REAL past parts this part stands for; must exist in questions.json
     "trap": "≤20 words: the near miss this part deliberately builds in (if any)"
    }
   ]
  }
 ]
}

## Rules
1. Originality: new contexts and numbers. Never paraphrase a specific past question. The FAMILY (set-up) can recur — that is the point — but the wording, data and route must be new.
2. Every number correct: compute every answer, every table value and every graph point with Python (`python3 -I`) before writing it. Diagram data must be consistent with the stated answers (e.g. a gradient read from your graph must give the mark-scheme answer within the tolerance you state).
3. Realism: values must be physically sensible and give clean but not trivial answers; use 2–3 s.f. data like OCR.
4. Coverage: each part should deliberately touch several things (spec outcomes, moves, sub-skills, knowledge). Your OWNED spec codes (below) should each appear in at least one part's spec_points; aim for ≥ 90% of them. Use every move and every question type that fits the paper (Paper 1: lots of explain/define/state and 1–3 mark parts; Paper 2: longer chains, show-that, linearising, planning).
5. Traps: build in the near misses from nearmiss.json (diameter vs radius, mm²→m², 'constant' vs 'same', rate of change of momentum, rebound sign, premature rounding, intensity vs photon energy, eV↔J, gradient triangle size, worst-fit line, etc.). Put the matching Not/Allow notes in the guidance.
6. Diagrams: use svgkit, OCR look (black line art, Arial-metric labels, italic quantity symbols, light-grey fill only for solids/liquids). ≤ 600 px wide. Graph paper for any graph the student reads accurately or plots on. Preview and look at every diagram.
7. Validate: write and run a python3 -I check: JSON parses; marks per paper sum to 70; Paper 1 has Q1–20 one mark each, Section B = 50; ms rows' marks add to the part's marks (six-markers: 6); every spec code exists; every transfers ref exists in questions.json; every knowledge/sub-skill id exists; all moves from the allowed list (chain, rearrange, linearise, graph-read, graph-draw, explain-chain, ratio, vectors, plan, uncertainty, evaluate, given-formula, energy, show-that, definition, units, estimate, recall-fact); type from the 20 types used in questions.json.
8. Copyright: original wording throughout; no copying from papers, mark schemes or reports beyond standard OCR conventions and required key phrases.
9. Do not modify any file outside your output path (you may create scratch files under S/covpaper/work-p<N>/).

## Ownership of spec sub-sections (cover these in YOUR paper; the other paper covers the rest)
Paper 1 Section B: 1.1.2, 2.2.1, 2.3.1, 3.1.3, 3.3.1, 3.3.2, 3.3.3, 3.4.1, 3.5.1, 3.5.2, 4.1.1, 4.1.2, 4.3.2, 4.3.3, 4.4.1, 4.4.2, 4.5.1 (not (e)), 4.5.2.
Paper 2: 1.1.1, 1.1.3, 1.1.4, 2.1.1, 2.1.2, 3.1.1, 3.1.2, 3.2.1, 3.2.2, 3.2.3, 3.2.4, 3.4.2, 4.2.1, 4.2.2, 4.2.3, 4.2.4, 4.2.5, 4.3.1, 4.4.3, 4.4.4, 4.5.1(e), 4.5.3.
Paper 1 Section A (20 MCQ): sweep breadth across ALL modules, prioritising outcomes that suit multiple choice and are examined often
(ratio/scaling, base units, I–V shapes, circuit symbols and readings, wave properties, quantum statements, graphs), and
any owned outcome your structured questions could not reach.
Outcomes never examined in 22 papers, to include somewhere: 1.1.2(b) appropriate units (P1), 3.2.1(b) the newton (P2),
4.3.1(b) Kirchhoff applied (P2), 4.4.1(f)(ii) ripple tank (P1).
Definitions never asked directly that should appear somewhere (P1 or P2 by topic ownership): Newton's first law, Newton's
third law, the volt, progressive wave, wave terms (wavelength/amplitude/frequency/period), path difference, diffraction,
impulse, moment of a force, couple, terminal velocity, density, pressure, work done, efficiency, accuracy/precision,
systematic/random error, electric current, the coulomb, resistivity, mean drift velocity, photon, electronvolt, photoelectric
effect, de Broglie wavelength (spread them; not all need a full part — MCQ and 1-mark 'State' parts count).
