# A level Claude Papers: content brief (shared by the Paper 1, 2 and 3 writers)

Read /tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad/al/brief_build.md first (paths, data, rules).

Goal: three ORIGINAL practice papers for OCR A Level Physics A (H556) that, between them, cover as much of what the real exams
test as possible, weighted by marks. They are typeset to look like real papers (layout, fonts, answer lines, diagrams), so write in
the exam board's house style. The student sits them near the exam and studies the mark schemes.

Paths: S as in brief_build.md. Diagram kit: S/al/covpaper/svgkit.py (sys.path.insert(0, S + '/al/covpaper')). Preview an SVG with
`node S/al/covpaper/preview.js file.svg out.png` and LOOK at the PNG (Read tool). Typeset a draft yourself with
`node S/al/covpaper/typeset.js yourfile.json S/al/covpaper/work-p<N>/out` and look at a few pages of qp.pdf / ms.pdf
(convert with `pdftoppm -r 60 -png`), so the layout works (answer space, figures not overflowing).
Data booklet values: g = 9.81 m s⁻², e = 1.60 × 10⁻¹⁹ C, h = 6.63 × 10⁻³⁴ J s, c = 3.00 × 10⁸ m s⁻¹, mₑ = 9.11 × 10⁻³¹ kg,
G = 6.67 × 10⁻¹¹ N m² kg⁻², ε₀ = 8.85 × 10⁻¹² F m⁻¹, k = 1.38 × 10⁻²³ J K⁻¹, N_A = 6.02 × 10²³ mol⁻¹, R = 8.31 J mol⁻¹ K⁻¹,
σ = 5.67 × 10⁻⁸ W m⁻² K⁻⁴, u = 1.661 × 10⁻²⁷ kg, mp = 1.673 × 10⁻²⁷ kg, mn = 1.675 × 10⁻²⁷ kg, ly = 9.46 × 10¹⁵ m, pc = 3.09 × 10¹⁶ m.
Check S/al/text/ for the exact data sheet values if unsure.

## OCR house style (copy it exactly)
- Question numbers 1–15 are Section A multiple choice (Papers 1 and 2; Paper 3 has no Section A); structured questions continue the numbering.
- Short declarative sentences, one idea per paragraph: "A student investigates…". "The diagram shows…". "Calculate the…".
- Quantities italic (use <i>R</i>), units upright with a space: 3.5 m, 32 N, 2.0 × 10⁻³ m², 9.81 m s⁻², 6.63 × 10⁻³⁴ J s.
  Use the real minus sign − and × ; superscripts as <sup>−1</sup>.
- Command words exactly as OCR uses them: Calculate, Determine, Show that, Explain, Describe, State, Suggest, Estimate,
  Sketch, Draw, Define, Describe and explain, Plan.
- Mark allocation per part; answer-line prompts like "power = …… W" for calculations.
- Six-mark (level of response) questions are marked with an asterisk on the question number in OCR papers, and end with
  "[6]". Each paper has exactly two of them.
- Mark schemes: rows of (Answer, Mark, Guidance). Marks C1/M1/A1/B1 (and B1 ×2 style is NOT used — one row per mark).
  Guidance uses OCR words: Allow, Not, Ignore, ecf, AW, ORA, POT, 'Note:', bold keywords. Six-markers get the standard
  Level 3 / Level 2 / Level 1 / 0 descriptors plus "Indicative scientific points may include:" with bullet lists per strand.
- Answers follow OCR conventions: 2–3 s.f. consistent with data; ecf allowed where OCR would.

## Output (one JSON file; must parse)
{
 "paper": 1, 2 or 3,
 "questions": [
  {
   "n": 21,                         // question number
   "section": "A" | "B",            // Paper 3: always "B"
   "lor": false,                    // true for a six-marker (asterisk)
   "stem": "<p>HTML…</p>",          // text before the first part ("" if none). Allowed tags: p, b, i, sub, sup, br, table, thead, tbody, tr, th, td, ul, li, span
   "figure": "<svg…>…</svg>" | null,  // diagram after the stem (from svgkit), or null
   "parts": [
    {
     "q": "21(a)(i)",               // label exactly in this form; MCQ: "1"…"15"; single-part structured question: "23"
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
1. Originality: new contexts and numbers. Never paraphrase a specific past question. The family of set-up can recur; wording, data
   and route must be new. Do not print the exam board's name or logo anywhere.
2. Every number correct: compute every answer, table value and graph point with `python3 -I` first. Diagram data must agree with the
   mark scheme (a gradient read from your graph must give the answer within the stated tolerance).
3. Realism: physically sensible values, 2–3 s.f. data.
4. Coverage: list the spec sections examined on YOUR paper in al/questions.json, weighted by marks; your paper must touch ≥ 85% of
   them (by spec_points), heaviest first. Use every move and question type that fits the paper. Also cover outcomes that are rarely
   or never examined on your paper but belong to its modules.
5. Traps: build in the A level near misses from al/nearmiss.json (diameter/radius, time units, squaring, °C vs K, mean square vs
   r.m.s., minus sign on potentials, height vs distance from centre, log units, premature rounding …) with matching Not/Allow notes.
6. Diagrams: svgkit, black line art, ≤ 600 px wide, graph paper for graphs read or plotted. Preview every diagram.
7. Validate with a `python3 -I` check: parses; total marks (P1/P2 = 100 with Q1–15 one mark each and Section B = 85; P3 = 70, all
   Section B); exactly two lor questions; ms rows' marks add to the part's marks (six-markers: 6 and ms_levels present); every spec
   code exists in al/spec.json; every transfers ref exists in al/questions.json (2–6 per part); knowledge/sub-skill ids exist in
   al/knowledge.json / al/subskills.json; moves from the allowed list; type from the types used in al/questions.json; a final typeset
   with typeset.js runs without error.
8. Output only your JSON file and scratch files under S/al/covpaper/work-p<N>/.
9. Final reply ≤ 200 words: path, marks, question count, coverage %, validator result, anything unresolved.
