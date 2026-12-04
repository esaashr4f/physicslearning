# python3 -I covcheck.py p1.json p2.json : weighted coverage of the coverage papers, same weights as cover.py
import json, collections, sys
D = '/tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad/site/data/'
qs = [q for q in json.load(open(D + 'questions.json')) if not q.get('withdrawn')]
def feats(q):
    f = set()
    for c in q.get('spec_points') or []: f.add(('o', c))
    f.add(('t', q['type']))
    for m in q.get('moves') or []: f.add(('m', m))
    for s in q.get('sub') or []: f.add(('s', s))
    for k in q.get('needs') or []: f.add(('k', k))
    return f
W = collections.Counter()
for q in qs:
    for f in feats(q): W[f] += float(q['marks'] or 0)
CAT = {'o': .40, 'k': .25, 's': .15, 't': .10, 'm': .10}
cs = collections.Counter()
for f, w in W.items(): cs[f[0]] += w
wt = {f: CAT[f[0]] * w / cs[f[0]] for f, w in W.items()}
cov = set(); parts = []
for fn in sys.argv[1:]:
    for q in json.load(open(fn))['questions']:
        for p in q['parts']:
            p = dict(p); p['type'] = 'level-of-response' if q.get('lor') else p.get('type'); parts.append(p); cov |= feats(p)
spec = {o['code'] for o in json.load(open(D + 'spec.json'))['outcomes']}
print('parts', len(parts), 'marks', sum(p['marks'] for p in parts))
print('weighted coverage', round(sum(wt.get(f, 0) for f in cov) * 100, 1), '% (baseline real-question collage: 90.2%)')
for c, n in (('o', 'outcomes'), ('k', 'knowledge'), ('s', 'sub-skills'), ('t', 'types'), ('m', 'moves')):
    have = {f for f in cov if f[0] == c}; tot = {f for f in W if f[0] == c}
    print(f'  {n}: {len(have & tot)}/{len(tot)} examined items, {round(sum(wt[f] for f in have & tot) / CAT[c] * 100)}% of mark weight')
oc = {f[1] for f in cov if f[0] == 'o'}
print('  spec outcomes covered (all 187):', len(oc & spec), '/', len(spec))
miss = sorted(f for f in W if f[0] in 'ok' and f not in cov and wt[f] > 0.002)
print('  biggest uncovered:', [(f[1], round(wt[f] * 100, 2)) for f in sorted(miss, key=lambda f: -wt[f])[:15]])
