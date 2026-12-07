# Worked examples per question type: brief

Goal: for each question type in the app's Question guide, ONE worked example that shows a student exactly how to answer, step by step, combining (a) the exam-world rules ("The Givens") and (b) the physics concept. The student cares about marks, not deep understanding: every step should say what to write and which mark it earns.

S = /tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad

## Inputs
- Question parts with tags, mark-scheme points, pitfalls: S/site/data/questions.json (fields: paper, slug, q, type, marks, context, answer, marking_points, allow_reject_ignore, pitfalls, equations, difficulty, moves, scaffolded).
- Full question paper and mark scheme text: S/text/ (files named "paper-1 -- June 2016 QP - ...txt" and "... MS ..."; slugs: specimen, jun2016, jun2017, jun2018, jun2019, nov2020, nov2021, jun2022, jun2023, jun2024, jun2025). Examiners' reports: S/ertext/p<paper>-<slug>-er.txt (some sessions only).
- The Givens (merged rules): S/givens/final/givens.json → "premises" is a dict id → {name, statement, picture, switched_on_by, overridden_by, concludes, evidence, ...}; "conflicts" list (clashes). Rules removed as duplicates map via "dup" (use the kept id).
- Concepts: S/site/data/concepts.json → concepts[] with id (c-vectors, c-suvat, … c-duality) and title.
- Question guide template per type: in S/site/index.html search `const GUIDE = {` (tpl = what to write, ex = model layout).

## Choosing the example ("best suited")
Pick the real past-paper part that best shows the type AND makes the student use at least one Given that's easy to get wrong (ideally one of the clash cards in "conflicts"). Prefer: typical marks for the type, a clear mark scheme, an examiners' report comment if available, a topic that comes up often. If no real part is a good fit (e.g. too short, or withdrawn), you may write an original question in the same style instead; set "source": null and give the full question text.

For a real part do NOT copy the question text in full (copyright). Write a short paraphrase in "setup" of what the question gives and asks (enough to follow the working; numbers given are fine). The app links to the real paper.

## Output: one JSON file per agent, a list of objects:
```
{
 "type": "calculation-multi-step",
 "source": {"paper": 1, "slug": "jun2019", "q": "23(b)"} | null,
 "marks": 3,
 "why_this_one": "One sentence: why it's the best example of this type.",
 "setup": "Plain paraphrase: what you're given and what you're asked.",
 "spot": "Before writing: what to notice in the wording and which rules it switches on/off (cite rule names).",
 "steps": [
   {"think": "What you decide and why, in plain words.",
    "rules": ["EL-21", "EL-20"],        // Givens ids used in this step (0–3)
    "write": "Exactly what goes on the answer lines for this step (equations with numbers, units).",
    "mark": "C1" }                      // mark code earned here, or "" if none
 ],
 "answer": "Final answer as written, with unit.",
 "trap": "The most common wrong answer and why it loses marks (from mark scheme Not lines / examiners' report).",
 "concepts": ["c-resistance"],
 "clash": "Title-ish reference to the clash it avoids, or empty"
}
```
Rules:
- Every "write" must be correct physics and match the real mark scheme's credited answer. Marks in steps must add up to "marks". For level-of-response say which level the full answer reaches and show the answer structure (one step per strand).
- For MCQ: steps reach the letter; mark "B1" on the last step.
- Plain English: short sentences, everyday words, explain any jargon in brackets the first time (e.g. "error carried forward (ecf)"). British spelling. No em dashes.
- Use ≤ 6 steps; "think" ≤ 40 words; "write" can have line breaks (\n).
- Double-check every number with python.
- Validate your JSON parses and every rule id exists in givens.json premises (or the dup map).
