import json, collections, re, itertools, statistics as st
qs=[q for q in json.load(open('questions.json')) if not q.get('withdrawn')]
spec=json.load(open('spec.json')); SEC=spec['sections']
ORDER=['specimen','jun2016','jun2017','jun2018','jun2019','nov2020','nov2021','jun2022','jun2023','jun2024','jun2025']
def sub(c): return '.'.join(c.split('.')[:3]).split('(')[0]
def sec(c): return '.'.join(c.split('.')[:2])
def mod(c): return c[0]
# structured questions
Q=collections.defaultdict(list)
for q in qs:
    if q['type']=='mcq': continue
    Q[(q['paper'],q['slug'],int(re.match(r'\d+',q['q']).group()))].append(q)
rows=[]
for (p,s,n),parts in Q.items():
    sp=[c for x in parts for c in (x.get('spec_points') or [])]
    pri=[x['spec_points'][0] for x in parts if x.get('spec_points')]
    rows.append(dict(p=p,s=s,n=n,marks=sum(x['marks'] for x in parts),nparts=len(parts),
        subs=set(map(sub,sp)), secs=set(map(sec,sp)), mods=set(map(mod,sp)),
        psecs=set(map(sec,pri)), pmods=set(m for m in map(mod,pri) if m in '34'),
        lor=any(x['type']=='level-of-response' for x in parts),
        prac=any(c.startswith('1.') for c in sp),
        moves=set(m for x in parts for m in (x.get('moves') or [])),
        hard=sum(x['marks'] for x in parts if x.get('difficulty')==3)))
def pr(*a): print(*a)
pr('STRUCTURED QUESTIONS', len(rows))
for P in (1,2):
    R=[r for r in rows if r['p']==P]
    pr(f'\nPAPER {P}: questions/session {len(R)/11:.1f}, marks/question {st.mean(r["marks"] for r in R):.1f}, parts/question {st.mean(r["nparts"] for r in R):.1f}')
    pr('  primary sections per question (mean)', round(st.mean(len(r['psecs']) for r in R),2), ' sub-sections touched', round(st.mean(len(r['subs']) for r in R),2))
    pr('  questions spanning both M3 and M4 as primary topics:', sum(1 for r in R if len(r['pmods'])==2), 'of', len(R))
    pr('  questions with a practical (1.x) element:', sum(r['prac'] for r in R), 'of', len(R))
    pr('  questions spanning >=3 sections:', sum(1 for r in R if len(r['psecs'])>=3))
# cross-module pairs within a question
pairs=collections.Counter()
for r in rows:
    ss=sorted(x for x in r['psecs'] if x[0] in '34')
    for a,b in itertools.combinations(ss,2): pairs[(a,b)]+=1
pr('\nMOST COMMON SECTION PAIRS WITHIN ONE QUESTION (primary codes, M3/M4):')
for (a,b),n in pairs.most_common(18): pr(f'  {n:2d}  {a} {SEC.get(a,"")} + {b} {SEC.get(b,"")}')
# trend: combination over time
pr('\nTREND by session: mean primary sections per structured question, % mixed-module questions, % hard marks')
for s in ORDER:
    R=[r for r in rows if r['s']==s]
    tot=sum(r['marks'] for r in R)
    pr(f'  {s:9s} P1 {st.mean(len(r["psecs"]) for r in R if r["p"]==1):.2f}  P2 {st.mean(len(r["psecs"]) for r in R if r["p"]==2):.2f}  mixed {sum(1 for r in R if len(r["pmods"])==2)}/{len(R)}  hard {sum(r["hard"] for r in R)/tot*100:.0f}%  moves/q {st.mean(len(r["moves"]) for r in R):.1f}')
# complementarity between P1 and P2 of the same session
pr('\nP1 vs P2 SAME SESSION: overlap of structured sub-sections (Jaccard) vs random pairing of sessions')
def subsP(s,P): return set(c for r in rows if r['s']==s and r['p']==P for c in r['subs'])
same=[len(subsP(s,1)&subsP(s,2))/len(subsP(s,1)|subsP(s,2)) for s in ORDER]
diff=[len(subsP(a,1)&subsP(b,2))/len(subsP(a,1)|subsP(b,2)) for a in ORDER for b in ORDER if a!=b]
pr(f'  same session {st.mean(same):.2f}   different sessions {st.mean(diff):.2f}')
# section-level marks split between papers in a session: is it a zero-sum split?
pr('\nSECTION MARKS: correlation of P1 vs P2 marks per section across sessions (negative = papers share out the topics)')
import math
def corr(x,y):
    mx,my=st.mean(x),st.mean(y); sx=math.sqrt(sum((a-mx)**2 for a in x)); sy=math.sqrt(sum((b-my)**2 for b in y))
    return sum((a-mx)*(b-my) for a,b in zip(x,y))/(sx*sy) if sx and sy else 0
secs=sorted(SEC)
secmarks=collections.defaultdict(float)
for q in qs:
    sp=q.get('spec_points') or []
    for c in set(map(sec,sp)): secmarks[(q['paper'],q['slug'],c)]+=q['marks']/len(set(map(sec,sp)))
cs=[]
for c in secs:
    if c.count('.')!=1: continue
    x=[secmarks[(1,s,c)] for s in ORDER]; y=[secmarks[(2,s,c)] for s in ORDER]
    cs.append((c,corr(x,y),sum(x)/11,sum(y)/11))
for c,r,a,b in sorted(cs,key=lambda t:t[1]): pr(f'  {c} {SEC.get(c,"")[:34]:34s} r={r:+.2f}  P1 {a:4.1f}  P2 {b:4.1f} marks/session')
# position patterns
pr('\nPOSITION: first and last structured question topics (primary module of first part)')
for P in (1,2):
    first=collections.Counter(); last=collections.Counter(); lorpos=[]
    for s in ORDER:
        R=sorted([r for r in rows if r['p']==P and r['s']==s], key=lambda r:r['n'])
        if not R: continue
        first[sorted(R[0]['psecs'])[0] if R[0]['psecs'] else '?']+=1; last[sorted(R[-1]['psecs'])[0] if R[-1]['psecs'] else '?']+=1
        lorpos+= [i/(len(R)-1) for i,r in enumerate(R) if r['lor']]
    pr(f'  P{P} first: {dict(first.most_common(5))}  last: {dict(last.most_common(5))}' + (f'  six-marker position (0=first,1=last) mean {st.mean(lorpos):.2f}' if lorpos else ''))
# repeats: does a family appearing in session k skip session k+1?
pr('\nROTATION: probability a sub-section examined (structured) in a session is examined again in the next session, vs base rate')
pres={s:set(c for r in rows if r['s']==s for c in r['subs']) for s in ORDER}
allsub=set().union(*pres.values())
again=[];base=[]
for a,b in zip(ORDER,ORDER[1:]):
    for c in allsub:
        if c in pres[a]: again.append(c in pres[b])
    base.append(len(pres[b])/len(allsub))
pr(f'  P(again next session | this session) = {st.mean(again):.2f}   base rate = {st.mean(base):.2f}')
# MCQ: what share of MCQs combine two topics
M=[q for q in qs if q['type']=='mcq']
pr('\nMCQ: share combining 2+ sections', round(sum(1 for q in M if len(set(map(sec,q.get('spec_points') or [])))>=2)/len(M)*100), '%; by module', collections.Counter(mod((q.get('spec_points') or ['?'])[0]) for q in M))
