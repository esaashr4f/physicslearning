# Combination Papers: addendum to BRIEF.md (read BRIEF.md first; everything there still applies unless overridden here)

Purpose: train the student to WORK OUT WHAT TO DO with an unseen question. The Claude Papers already cover the content.
These papers practise recognition and route-finding under realistic exam shape. Same OCR house style, same JSON schema,
same typesetter, 70 marks, real format (Paper 1: Q1–20 MCQ + 50 marks structured; Paper 2: 70 marks structured with two six-markers).

## What real H156 papers do (measured from all 22 papers) — follow these patterns
1. Topics combine WITHIN a module, almost never across Module 3 and Module 4 (2 of 151 questions). A structured question typically
   spans ~2 spec sections and ~4 sub-sections, built as one story. Common within-question pairings:
   4.2+4.3 (resistance/power + circuits), 3.1+3.2 (motion + forces), 4.1+4.2 and 4.1+4.3 (charge + resistance/circuits),
   3.1+3.3 (motion + energy), 3.2+3.4 (forces + materials), 4.2+4.5 (LED/photons + circuits), 3.1+3.5 (motion + momentum),
   4.4+4.5 (waves + quantum), 3.2+3.3, 3.2+3.5.
2. Nearly half of structured questions layer a practical / uncertainty / graph-analysis part (1.1.x, 2.2.1) onto the topic story.
   Units, vectors and uncertainty (Module 2) act as glue inside other questions.
3. Paper 1 structured section usually OPENS with motion or vectors; often ENDS with a practical-heavy or electricity question.
   Paper 2 opens with motion or waves and ENDS WITH QUANTUM (7 of 11 sessions).
4. Paper 2's two six-markers: one is a MECHANICS PRACTICAL PLAN, usually built on an UNFAMILIAR GIVEN EQUATION the candidate
   must test by choosing what to plot (e.g. past examples v = Kr², R = v√(Q/g), 1/v² = …, v = (ρ−σ)gd²/18K, t against √h);
   the other is a MODULE 4 explanation or experiment (stationary waves / superposition, quantum: LED Planck constant,
   electron diffraction, electroscope; or a sensor potential-divider design). Six-markers sit mostly in the second half.
5. Paper 1 and Paper 2 of the same session SHARE OUT topics: in a pair, put momentum/collisions, drift velocity, drag/terminal
   velocity, and work/energy conservation as main topics in ONE paper only. Waves appears substantially in BOTH (~13 marks each).
6. MCQs: about 55% Module 4, 35% Module 3, 10% Module 2; about a quarter combine two sections.

## What makes these different from ordinary papers (the training effect)
- Every setting is NEW: before using a context, search S/site/data/questions.json "context" fields and the other combination
  papers' files to make sure it hasn't been used. Everyday/engineering/sport/medical/space settings that reduce to AS physics.
- Low scaffolding: prefer "Determine…" parts where the candidate chooses the route; fewer intermediate steps given.
  Aim ≈ 35% hard marks (difficulty 3), 45% standard, 20% easy. Average ≥ 2 moves per structured part.
- Built-in decisions, each used several times across the paper: irrelevant data included; a choice between two valid methods
  (energy vs suvat, ratio vs full calculation); an unfamiliar given equation; a "which reading/graph would you use" choice;
  information split between the stem and a later part.
- Each structured question must be recognisably ONE family story that pulls in 2–3 sections of the same module.

## Extra field per part: "decode" (shown only in the app, never printed)
"decode": {
  "really": "≤20 words: what this part really is once the setting is stripped away (e.g. 'conservation of energy: electrical power in = rate of gain of GPE + losses')",
  "cues": "≤25 words: the words/data in the question that tell you this",
  "route": ["2–5 short steps: principle → equations → order of working"],
  "family": "the recurring real-paper family it belongs to, e.g. 'Potential divider with a sensor'"
}
Also still give "transfers" (2–6 REAL past parts with the same core), "trap", tags, ms rows, working, as in BRIEF.md.

## JSON top level for these files
{"paper": 1|2, "series": "Combination Paper A" | "Combination Paper B", "slug": "combo1" | "combo2", "questions": [...]}

## Validation (adapt the BRIEF.md checks): marks = 70; Paper 1 Q1–20 one mark each and Section B = 50; Paper 2 exactly two
six-markers (ms_levels + ms_indicative, "lor": true); every part has decode with all four keys; transfers exist in questions.json;
no context duplicates a past-paper context (manual check, report how you checked); all ids valid.
