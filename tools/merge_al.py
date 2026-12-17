"""Merge A level analysis into site/data/al/*.json and copy PDFs to site/pdf/al/.
python3 -I merge_al.py <A dir> <site dir>
Optional per-part layers (merged when present): specmap/<key>.json {q: [codes]},
knowmap/<key>.json {q: {needs, given, new, assumed, derivable}}, subtags/<key>.json {q: {sub, detail}}.
"""
import json, os, sys, glob, shutil
A, SITE = sys.argv[1], sys.argv[2]
out = os.path.join(SITE, "data", "al"); pdf = os.path.join(SITE, "pdf", "al")
os.makedirs(out, exist_ok=True); os.makedirs(pdf, exist_ok=True)
ORDER = ["specimen", "jun2017", "jun2018", "jun2019", "nov2020", "nov2021", "jun2022", "jun2023", "jun2024", "jun2025"]
def ld(p, d=None):
    try: return json.load(open(p))
    except Exception: return d
allq, regions, keys = [], {}, []
KN = {i["id"]: i for i in (ld(f"{A}/knowledge_al.json", {}) or {}).get("items", [])}
for slug in ORDER:
    for paper in (1, 2, 3):
        key = f"p{paper}-{slug}"; a = ld(f"{A}/analysis/{key}.json")
        if not a: continue
        keys.append(key)
        sm = ld(f"{A}/specmap/{key}.json", {}); km = ld(f"{A}/knowmap/{key}.json", {}); st = ld(f"{A}/subtags/{key}.json", {}); mn = (ld(f"{A}/msnotes.json", {}) or {}).get(key, {})
        for q in a["questions"]:
            r = dict(q); r["paper"] = paper; r["slug"] = slug; r["course"] = "al"
            if q["q"] in sm: r["spec_points"] = sm[q["q"]]
            r.setdefault("spec_points", [])
            if q["q"] in km:
                k = km[q["q"]]; r["needs"] = k.get("needs", []); r["kgiven"] = k.get("given", []); r["knew"] = k.get("new", []); r["assumed"] = k.get("assumed", ""); r["reasonable"] = bool(k.get("derivable")) and not any(KN.get(n, {}).get("kind") in ("D", "F") or (KN.get(n, {}).get("kind") == "E" and KN[n].get("recall")) for n in r["needs"])
            if q["q"] in st: r["sub"] = st[q["q"]].get("sub", []); r["subdetail"] = st[q["q"]].get("detail", "")
            if q["q"] in mn and mn[q["q"]].get("verdict") in ("error", "quirk"): r["ms_note"] = mn[q["q"]]
            allq.append(r)
        rg = ld(f"{A}/regions/{key}.json")
        if rg: regions[key] = rg
        for kind in ("qp", "ms"):
            src = f"{A}/dl/{key}-{kind}.pdf"
            if os.path.exists(src): shutil.copyfile(src, f"{pdf}/{key}-{kind}.pdf")
        src = f"{A}/er/{key}-er.pdf"
        if os.path.exists(src): shutil.copyfile(src, f"{pdf}/{key}-er.pdf")
with open(f"{out}/questions.json", "w") as f:
    f.write("[\n" + ",\n".join(json.dumps(q, ensure_ascii=False) for q in allq) + "\n]\n")
json.dump(regions, open(f"{out}/regions.json", "w"))
spec = ld(f"{A}/spec/outcomes_h556.json")
json.dump(spec, open(f"{out}/spec.json", "w"), ensure_ascii=False)
gb = ld(f"{A}/gb_h556.json", {})
json.dump({"boundaries": gb}, open(f"{out}/playbook.json", "w"))
ex = {}
for key in keys:
    e = ld(f"{A}/ercomments/{key}.json")
    if e: ex[key] = e
if ex: json.dump(ex, open(f"{out}/examiners.json", "w"), ensure_ascii=False)
kn = ld(f"{A}/knowledge_al.json")
if kn: kn.pop("extras", None); json.dump(kn, open(f"{out}/knowledge.json", "w"), ensure_ascii=False)
if os.path.exists(f"{A}/subskills_al.json"): shutil.copyfile(f"{A}/subskills_al.json", f"{out}/subskills.json")
print("examiners", len(ex), "specmapped", sum(bool(q["spec_points"]) for q in allq), "knowmapped", sum("needs" in q for q in allq), "subtagged", sum("sub" in q for q in allq))
print("papers", len(keys), "parts", len(allq), "marks", sum(q["marks"] for q in allq), "regions", len(regions))

# ---- deep analyses (insights, near misses, root causes, themes) ----
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "deep")
if os.path.isdir(D):
    for n in ("insights", "rootcause", "themes"):
        f = os.path.join(D, n + ".json")
        if os.path.exists(f): shutil.copy(f, f"{out}/{n}.json")
    nm = {"items": [], "leniencies": [], "general": []}; extra = {}
    for p in (1, 2, 3):
        f = os.path.join(D, f"nearmiss-p{p}.json")
        if not os.path.exists(f): continue
        d = json.load(open(f))
        for k, v in d.items():
            if isinstance(v, list): nm.setdefault(k, []).extend(v)
            else: extra.setdefault(k, v)
    nm.update({k: v for k, v in extra.items() if k not in nm})
    json.dump(nm, open(f"{out}/nearmiss.json", "w"), ensure_ascii=False)
    print("deep:", {k: len(v) for k, v in nm.items() if isinstance(v, list)})

# ---- A level concepts and definitions ----
CD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cd")
if os.path.isdir(CD):
    cs = []
    for n in ("concepts-m14", "concepts-m5", "concepts-m6"):
        f = os.path.join(CD, n + ".json")
        if os.path.exists(f): cs += json.load(open(f))["concepts"]
    if cs:
        cs.sort(key=lambda c: (c["module"] if c["module"] != 1 else 0.5))
        json.dump({"concepts": cs}, open(f"{out}/concepts.json", "w"), ensure_ascii=False)
    f = os.path.join(CD, "definitions.json")
    if os.path.exists(f): shutil.copy(f, f"{out}/definitions.json")
    print("concepts", len(cs), "definitions", os.path.exists(f))

# ---- Build round: techniques, practice, full playbook (written by agents into al/build/) ----
import os as _os
_B = f"{sys.argv[1]}/build"
for _n in ["techniques", "practice"]:
    if _os.path.exists(f"{_B}/{_n}.json"):
        json.dump(json.load(open(f"{_B}/{_n}.json")), open(f"{out}/{_n}.json", "w"), ensure_ascii=False); print("build", _n)
if _os.path.exists(f"{_B}/playbook.json"):
    _pb = json.load(open(f"{_B}/playbook.json")); _pb["boundaries"] = gb
    json.dump(_pb, open(f"{out}/playbook.json", "w"), ensure_ascii=False); print("build playbook", len(_pb))
