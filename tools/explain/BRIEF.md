# "Explained from scratch": brief

For every question part of ONE past paper, write an explanation for a student who has never studied AS Physics. The student cares about getting marks. They read the real question in the app beside your explanation, so you do NOT reproduce the question: paraphrase in a line, and describe figures in your own words.

S = /tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad

## Inputs (for paper P, session SLUG)
- Question paper text: S/text/"paper-P -- <Month Year> QP - Paper P OCR (A) Physics AS-level.txt"; mark scheme: same with MS.
- Page images of the question paper (to see diagrams, graphs, tables): S/explain/pages/pP-SLUG/qp-NN.png. LOOK at the page for every part that has a figure or graph. Never guess what a figure shows.
- Examiners' report (if it exists): S/ertext/pP-SLUG-er.txt
- Tags: S/site/data/questions.json (filter paper, slug): q, marks, type, answer, marking_points, allow_reject_ignore, pitfalls.
- Skip parts with "withdrawn": true.

## Style (the student approved this; follow it closely)
Clean layout first, then the reasoning, then why the answer follows. Short. No assumed knowledge, but no padding either.
1. **asked**: one line, starting "Asked: …" in plain words.
2. **given**: a small table of what the question gives you: [what, value, meaning-in-plain-words]. For diagrams/graphs describe what is in the picture (points and where they are, axes and units, readings that matter). Can be empty for pure-recall parts.
3. **words**: key words used by THIS question, each defined in one plain sentence (units included, e.g. "Newton (N): the unit of force. Lifting an apple takes about 1 N."). Define every physics word the explanation uses, every time (from scratch each part). Usually 2–5.
4. **sections**: 1–3 short headed sections explaining the idea with an everyday picture where possible ("Why the angle matters", "Up or down?"). Explain why, not just what. Short paragraphs, one idea each. Where an equation is used, say it's in the formula booklet (or that it must be memorised: F = ma, W = mg, Ek = ½mv², Ep = mgh, R = V/I) and explain in one line why it makes sense.
5. **working**: numbered steps (for calculations) with the mark each earns in brackets, matching the real mark scheme codes. Every number recomputed with python.
6. **answer**: the final answer exactly as the mark scheme accepts it (for MCQ: "C: increases by 610 J").
7. **write** (explain/describe/define/suggest/practical/six-mark parts only): the 2–4 lines that actually earn the marks, worded as the mark scheme accepts. For six-mark questions: what each level needs and a compact model answer structure.
8. **traps**: for MCQ, EVERY wrong option, each with the exact slip that produces it (verify numerically that the slip gives that option). For written parts, the documented wrong answers: mark scheme Not/Reject lines, examiners' report common errors, and standard slips, each with why it loses marks (and what it would score if the scheme says).

Voice: second person, plain, British spelling, short sentences. No em dashes. No links or references to other app pages. Do not mention "The Givens". Keep each part tight: MCQ ~120–220 words, written parts ~150–300 words, six-markers up to ~400.

Rigour: every answer must agree with the official mark scheme. If something genuinely can't be confirmed (e.g. a figure unreadable), set "flag": "short reason" rather than guessing.

## Output
S/explain/out/pP-SLUG.json : a list, one object per part, in paper order:
{"q": "15", "asked": "...", "given": [["Force constant, k","4900 N m⁻¹","How stiff the spring is: 4900 newtons to squash it by 1 metre"]], "words": [["Compress","Squash, so it gets shorter."]], "sections": [{"h":"Up or down?","body":"para\n\npara"}], "working": ["½ × 4900 × 0.50² = 612.5 J ≈ 610 J"], "answer": "C: increases by 610 J", "write": [], "traps": ["A: …", "B: …", "D: …"], "flag": ""}
Text may use **bold** sparingly, and \n\n for paragraph breaks. Validate the JSON parses and every q matches questions.json for that paper (non-withdrawn).

## Example (approved by the student, for style)
Q15 (MCQ, June 2024 P1): asked "Asked: how much the spring's stored energy changes when it's squashed by 0.50 m, and whether it goes up or down."
Sections: "Up or down?": To squash a spring you have to push it while it moves. That pushing puts energy into the spring, and the spring stores it, like winding up a toy. Let go and it springs back out using that stored energy. So squashing increases its stored energy; stretching does too. "How much?": booklet energy = ½kx²; the ½ is there because the spring pushes back harder the more it's squashed, so on average you push with half the final force. Working ½ × 4900 × 0.25 = 612.5 J ≈ 610 J. Traps: A right number but "decreases" (the "squashing takes energy out" mistake; most common wrong answer that year); B and D 1200 J: forgot the ½ (4900 × 0.25 = 1225).
