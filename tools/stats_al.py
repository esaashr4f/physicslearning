import json,glob,collections as C,sys
A=sys.argv[1]
sec=json.load(open(f'{A}/spec/outcomes_h556.json'))['sections']
Q=[]
for f in sorted(glob.glob(f'{A}/analysis/*.json')):
  d=json.load(open(f))
  for q in d['questions']:
    q=dict(q);q['paper']=d['paper'];q['slug']=d['slug'];q['code']=q['topic'].split(' ')[0];q['mod']=int(q['code'][0]);Q.append(q)
S=sorted({q['slug'] for q in Q});out={}
def share(rows,key):
  t=sum(q['marks'] for q in rows) or 1;c=C.Counter()
  for q in rows:
    k=key(q)
    for kk in (k if isinstance(k,list) else [k]): c[kk]+=q['marks']
  return {k:round(100*v/t,1) for k,v in c.most_common()}
for P in [0,1,2,3]:
  R=[q for q in Q if not P or q['paper']==P]
  out[f'p{P}']={'module':share(R,lambda q:q['mod']),'type':share(R,lambda q:q['type']),'diff':share(R,lambda q:q['difficulty']),
   'as_share':round(100*sum(q['marks'] for q in R if q['mod']<=4)/sum(q['marks'] for q in R),1)}
# AS share per series per paper
out['as_by_series']={s:{P:round(100*sum(q['marks'] for q in Q if q['slug']==s and q['paper']==P and q['mod']<=4)/sum(q['marks'] for q in Q if q['slug']==s and q['paper']==P)) for P in [1,2,3]} for s in S}
# subsection predictability
sub=C.defaultdict(lambda:{'marks':0,'series':set(),'parts':0})
for q in Q:
  c='.'.join(q['code'].split('.')[:3]);x=sub[c];x['marks']+=q['marks'];x['series'].add(q['slug']);x['parts']+=1
tab=sorted(([c,sec.get(c,''),v['marks'],round(v['marks']/len(S),1),len(v['series']),v['parts']] for c,v in sub.items()),key=lambda r:-r[2])
out['subsections']=tab
out['never']=[c for c in sec if c.count('.')==2 and c not in sub]
# difficulty by module
out['hard_by_module']={m:round(100*sum(q['marks'] for q in Q if q['mod']==m and q['difficulty']==3)/sum(q['marks'] for q in Q if q['mod']==m)) for m in range(1,7)}
# P3 character
P3=[q for q in Q if q['paper']==3]
out['p3_six_mark_per_paper']=round(sum(q['type']=='six-mark' or q['marks']==6 and 'extended' in q['type'] for q in P3)/len(S),2)
out['moves']=share(Q,lambda q:q.get('moves') or [])
out['cmd']=share(Q,lambda q:q.get('command_word','?'))
json.dump(out,open(f'{A}/stats_al.json','w'),indent=1,default=list)
print('modules all',out['p0']['module']);[print('P',P,'AS%',out[f'p{P}']['as_share'],'hard',out[f'p{P}']['diff'].get(3),'types',list(out[f'p{P}']['type'].items())[:5]) for P in [1,2,3]]
print('AS by series',out['as_by_series'])
print('hard by module',out['hard_by_module'])
print('top 25 subsections (code,name,marks,per-series,series,parts)');[print(r) for r in tab[:25]]
print('M5-6 in all 10 series:',[r[0] for r in tab if r[4]==len(S) and r[0][0] in '56'])
print('rare M5-6 (<=4 series):',[(r[0],r[4]) for r in tab if r[4]<=4 and r[0][0] in '56'])
print('never',out['never'])
print('types p0',out['p0']['type'])
