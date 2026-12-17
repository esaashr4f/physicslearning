# A level build brief (shared by every agent on this round)

The student is self-teaching OCR A Level Physics A (H556) for June 2027 and uses a single-page revision app.
The app already has these sections for AS (H156); you are writing the A level data for one of them.
Each section reads one JSON file. The A level file must use **exactly the same schema as the AS file**, so the
existing app code renders it unchanged. Open the AS file first and copy its structure key for key.

## Paths (absolute)
- S = /tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad
- AS data (schema reference): S/site/data/<name>.json
- A level data (your evidence):
  - S/site/data/al/questions.json — 1302 analysed parts from 30 real papers (P1, P2, P3 × 10 series: specimen, jun2017,
    jun2018, jun2019, nov2020, nov2021, jun2022, jun2023, jun2024, jun2025). Fields: paper, slug, q, marks, type, command_word,
    context, answer, marking_points, allow_reject_ignore, pitfalls, spec_points, moves, sub, needs, difficulty, scaffolded, steps,
    topic_module.
  - S/site/data/al/spec.json (sections{}, outcomes[{code, section, text}]) — every spec code you cite must exist here.
  - S/site/data/al/knowledge.json, subskills.json (ids), insights.json (types, patterns, commands, conventions, golden rules),
    nearmiss.json (items, leniencies, general), rootcause.json, themes.json, examiners.json (examiner report comments),
    playbook.json (only grade boundaries so far), S/al/stats_al.json (statistics already run on all 30 papers).
  - Text of every real paper, mark scheme and examiner report: S/al/text/ (p1-jun2024-qp.txt, -ms.txt, …) and S/al/ertext/.
  - PDFs: S/site/pdf/al/.
- A level papers: P1 Modelling physics (modules 1, 2, 3, 5) 100 marks, 2 h 15 min, Section A 15 MCQ + Section B 85 marks;
  P2 Exploring physics (modules 1, 2, 4, 6) same format; P3 Unified physics (all modules, synoptic) 70 marks, 1 h 30 min, no MCQ.
  Each paper has two six-mark level-of-response questions in the real series. Exam dates: P1 Fri 21 May 2027, P2 Thu 27 May 2027,
  P3 Tue 8 June 2027.
- Allowed moves: chain, recall-fact, explain-chain, rearrange, graph-read, units, vectors, ratio, show-that, evaluate, linearise,
  uncertainty, graph-draw, energy, plan, exponential, definition, given-formula, estimate.
- Question refs in any file: {"paper": n, "slug": "jun2024", "q": "17(b)(ii)"}. Every ref must exist in al/questions.json
  (match paper+slug+q exactly). Refs are what make the app clickable, so use real ones generously.

## Rules
1. Copyright: everything in your own words. Never copy question, mark scheme or examiner report text; fragments of ≤ 8 words
   (key mark-scheme phrases such as "rate of change of momentum") are fine. Do not use the OCR name or logo in generated papers.
2. Physics must be right. Compute every number with `python3 -I` before writing it.
3. Evidence over opinion: when you say something is common, frequent or costly, count it from al/questions.json, nearmiss.json or
   examiners.json and give the number.
4. A level focus: Modules 5 and 6 are new; Modules 1–4 still carry roughly a third of the marks (P3 especially). Reflect the real
   weighting from the data.
5. Style: plain, direct English for a 17-year-old; short sentences; no filler; British spelling; units with a space (9.81 m s⁻²),
   real minus sign −, × for multiplication.
6. Write a `python3 -I` validator in your scratch dir that checks: the JSON parses; the top-level keys and per-item keys match the
   AS file (same names and types; extra keys only if harmless); every ref exists; every spec code exists; every move id is allowed.
   Run it until it passes. Report what it checked.
7. Only write inside your own output path and your scratch dir. Do not touch S/site/ or the repo.
8. Final reply: ≤ 200 words: file path, counts, validator result, anything you could not do.
