import json, collections, re
exec(open('../../tools/cover.py').read().split('# candidates')[0].replace('import json, collections, re, sys',''))
groups=collections.defaultdict(list)
for q in qs:
    key=(q['paper'],q['slug'],str(q['q']) if q['type']=='mcq' else re.match(r'\d+',str(q['q'])).group())
    groups[key].append(q)
cand={k:(sum(float(p['marks'] or 0) for p in v), set().union(*[feats(p) for p in v]), all(p['type']=='mcq' for p in v), any(p['type']=='level-of-response' for p in v)) for k,v in groups.items()}
covered=set(); picked=[]
def pick(filt, budget):
    global covered; m=0
    while m<budget:
        pool=[k for k in cand if filt(k) and k not in [x[0] for x in picked] and cand[k][0]<=budget-m+1]
        if not pool: break
        best=max(pool,key=lambda k: sum(wt[f] for f in cand[k][1]-covered)/cand[k][0])
        picked.append((best,cand[best][0])); covered|=cand[best][1]; m+=cand[best][0]
    return m
def rep(label):
    print(label, 'weighted', round(sum(wt[f] for f in covered)*100,1), {c: f"{len({f for f in covered if f[0]==c})}/{len({f for f in W if f[0]==c})} ({round(sum(wt[f] for f in covered if f[0]==c)/CAT[c]*100)}%)" for c in 'oksmt'})
# P1: 20 MCQ + 50 structured from P1 pool; P2: two LoR questions + rest from P2 pool, 70
pick(lambda k: k[0]==1 and cand[k][2], 20); a=pick(lambda k: k[0]==1 and not cand[k][2], 50); rep('after P1')
pick(lambda k: k[0]==2 and cand[k][3], 12); pick(lambda k: k[0]==2 and not cand[k][3], 58); rep('after P2')
tot=collections.Counter()
for (p,s,q),m in picked: tot[p]+=m
print(tot)
for (p,s,q),m in picked:
    if not cand[(p,s,q)][2]: print(f"  P{p} {s} Q{q} [{m:g}m] {groups[(p,s,q)][0].get('context','')[:75]}")
