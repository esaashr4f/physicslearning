# A level (H556) Concepts and Definitions for a private revision app

You are writing teaching content for one student who is self-teaching the full OCR A Level Physics A (H556) for exams in May and June 2027. The AS (H156) version of this content already exists and the app renders it; your output must use exactly the same JSON schema so it drops straight in. Quality bar: a patient, brilliant teacher explaining from first principles, then showing exactly how that understanding turns into marks on these papers.

A=/tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad/al
SITE=/tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad/site

## Schemas to copy (read these first, they are the gold standard for tone and depth)
- Concepts: SITE/data/concepts.json ({"concepts":[...]}). Each concept: id, title, module (int), principle, spec (list of spec ids), idea (3 to 5 paragraphs of plain intuition), buildup (numbered derivation steps "1. ..."), misconceptions ([{wrong,right}]), sim (string id or null), sim_guide (string, "" if no sim), exam_shapes ([{shape, moves, marks_typical, refs}]), translate ([{understand, write}]), traps (list of strings), stats ({parts, marks, sessions}).
- Definitions: SITE/data/definitions.json ({"note","note_refs","items":[...]}). Each item: id, term, topic, spec, model, keys (list of alternatives lists), refused ([{t, why}]), ms_refs (refs).

## Inputs (A level data)
- Series slugs: specimen, jun2017, jun2018, jun2019, nov2020, nov2021, jun2022, jun2023, jun2024, jun2025 (10 series). Papers 1, 2, 3.
- SITE/data/al/questions.json: every question part with paper, slug, q (canonical label), marks, type, topic ("5.1.4 Ideal gases"), subtopic, answer, marking_points, allow_reject_ignore, pitfalls, equations, moves, spec_points.
- SITE/data/al/spec.json: {"sections", "outcomes"}; use spec ids exactly as they appear in outcomes.
- SITE/data/al/examiners.json (examiners' report comments per part), SITE/data/al/nearmiss.json (near misses), SITE/data/al/insights.json.
- Raw text to check wording: A/text/<key>-qp.txt, A/text/<key>-ms.txt, A/ertext/<key>-er.txt (key like p1-jun2024).

## Rules
- refs are {"paper": n, "slug": "...", "q": "..."} using canonical q labels exactly as in SITE/data/al/questions.json. Every ref must exist. Prefer refs from several different series.
- stats: computed from questions.json for the parts whose topic code belongs to the concept (parts = count, marks = sum, sessions = number of distinct paper+slug pairs, as in the AS file). Compute it with a script, do not guess.
- moves in exam_shapes: use values that appear in the "moves" field of questions.json.
- Copyright: paraphrase. Never copy more than 8 consecutive words from a question paper, mark scheme or examiners' report. Traps may cite a question like "(jun2022 Paper 1 Q19(b))".
- Plain British English for a 17-year-old. Explain abbreviations once. No dashes used as punctuation (no em or en dashes between clauses); en dashes inside compound terms like "v–t graph" or ranges like "2–3" are fine, as in the AS file.
- Physics must be correct to A level standard. Check every equation and number.
- Allowed sim ids (the app will have these simulations; use one only where it genuinely fits, else null): existing AS sims: vector, kinematics, projectile, terminal, moments, upthrust, spring, stressstrain, collision, uncertainty, drift, iv, divider, internal, wave, refraction, interference, stationary, photoelectric, debroglie. New A level sims being built: "shm" (mass on spring: x, v, a against time, energy exchange, adjustable damping and driving frequency for resonance), "circular" (object on a circle: speed, radius, centripetal force and acceleration vectors), "gas" (particles in a box: temperature and volume sliders, pressure readout, speed distribution), "orbit" (satellite around a planet: radius, period, Kepler's third law, field strength and potential), "capacitor" (RC charge and discharge: V, Q, I against time, time constant, ln graph), "decay" (radioactive decay: N against time, half-life, decay constant, activity, ln graph), "beam" (charged particle in electric or magnetic field: parabola or circle, velocity selector).
- Write a validator (python3 -I) in your own folder A/tools_cd_<name>/ checking: valid JSON, keys identical to the AS schema, every ref exists, stats recomputed and matching, sims from the allowed list, no 9-word run copied from the QP/MS/ER text, no em or en dashes between clauses. Run it and fix until it passes.
- Write only your output file and helper scripts in your own folder. Do not modify any other file.
- Finish with a short report: counts, what you covered, anything uncertain.

## Your task
(see the prompt you were given)
