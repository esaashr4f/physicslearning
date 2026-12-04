import json, collections, re, sys
qs=[q for q in json.load(open('questions.json')) if not q.get('withdrawn')]
spec=[o['code'] for o in json.load(open('spec.json'))['outcomes']]
tot=sum(float(q['marks'] or 0) for q in qs)
# element weights = share of marks needing it
def feats(q):
    f=set()
    for c in q.get('spec_points') or []: f.add(('o',c))
    f.add(('t',q['type']))
    for m in q.get('moves') or []: f.add(('m',m))
    for s in q.get('sub') or []: f.add(('s',s))
    for k in q.get('needs') or []: f.add(('k',k if isinstance(k,str) else k.get('id')))
    return f
W=collections.Counter()
for q in qs:
    for f in feats(q): W[f]+=float(q['marks'] or 0)
CAT={'o':.40,'k':.25,'s':.15,'t':.10,'m':.10}
catsum=collections.Counter()
for f,w in W.items(): catsum[f[0]]+=w
wt={f:CAT[f[0]]*(w/catsum[f[0]]) for f,w in W.items()}
# candidates: whole structured questions; MCQs individually
groups=collections.defaultdict(list)
for q in qs:
    if q['type']=='mcq': key=(q['paper'],q['slug'],str(q['q']))
    else: key=(q['paper'],q['slug'],re.match(r'\d+',str(q['q'])).group())
    groups[key].append(q)
cand={k:(sum(float(p['marks'] or 0) for p in v), set().union(*[feats(p) for p in v])) for k,v in groups.items()}
covered=set(); chosen=[]; marks=0
budget=float(sys.argv[1]) if len(sys.argv)>1 else 140
while marks<budget:
    best=max(cand, key=lambda k: sum(wt[f] for f in cand[k][1]-covered)/cand[k][0])
    gain=sum(wt[f] for f in cand[best][1]-covered)
    if gain<=0: break
    chosen.append((best,cand[best][0],round(gain,4))); covered|=cand[best][1]; marks+=cand[best][0]; del cand[best]
cov=lambda c: (len({f for f in covered if f[0]==c}), len({f for f in W if f[0]==c}), round(sum(wt[f] for f in covered if f[0]==c)/CAT[c]*100))
print('budget',budget,'marks',marks,'questions',len(chosen),'total weighted coverage',round(sum(wt[f] for f in covered)*100,1))
for c,n in (('o','outcomes'),('k','knowledge'),('s','subskills'),('t','types'),('m','moves')): print(f'  {n}: {cov(c)[0]}/{cov(c)[1]} items, {cov(c)[2]}% of mark-weight')
print('  outcomes never examined (not coverable from papers):',[c for c in spec if ('o',c) not in W])
if '-v' in sys.argv:
    for (p,s,q),m,g in chosen:
        ctx='; '.join(sorted({x['spec_points'][0].rsplit('(',1)[0] for x in groups[(p,s,q)] if x.get('spec_points')}))
        print(f'   P{p} {s} Q{q} [{m:g}m] {ctx} | {groups[(p,s,q)][0].get("context","")[:70]}')
    miss=[f[1] for f in W if f[0]=='o' and f not in covered]; print('  uncovered examined outcomes',len(miss),sorted(miss))
