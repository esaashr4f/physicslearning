import json,re,os
S='/tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad/'
G=json.load(open(S+'givens/final/givens.json'));P=G['premises'];D=G['dup']
Q={(x['paper'],x['slug'],x['q']):x for x in json.load(open(S+'site/data/questions.json'))}
ex=[]
for f in 'abc':
    p=S+f'worked/{f}.json'
    if os.path.exists(p): ex+=json.load(open(p))
rules={};probs=[]
for e in ex:
    if e.get('source'):
        k=(e['source']['paper'],e['source']['slug'],e['source']['q'])
        if k not in Q: probs.append(('nosrc',e['type'],k))
        elif Q[k]['marks']!=e['marks']: probs.append(('marks',e['type'],Q[k]['marks'],e['marks']))
    for s in e['steps']:
        s['rules']=[D.get(r,r) for r in s.get('rules',[])]
        for r in s['rules']:
            if r not in P: probs.append(('rule',r))
            else: rules[r]={'n':P[r]['name'],'s':re.sub(r'^In this world,?\s*','',P[r]['statement'])}
    if '—' in json.dumps(e,ensure_ascii=False): probs.append(('emdash',e['type']))
ID=re.compile(r'\b(FD|PR|FM|MA|EP|EL|WA|QU)-\d+\b')
def nm(m):
    i=D.get(m.group(0),m.group(0));return '“'+P[i]['name']+'”' if i in P else m.group(0)
def fix(t): return ID.sub(nm,t) if isinstance(t,str) else t
for e in ex:
    for k in ('spot','trap','clash','why_this_one','answer','setup'): e[k]=fix(e.get(k,''))
    for s_ in e['steps']: s_['think']=fix(s_['think']); s_['write']=fix(s_['write'])
left=[m for e in ex for m in ID.findall(json.dumps([{k:v for k,v in e.items() if k!='steps'},[{k:v for k,v in x.items() if k!='rules'} for x in e['steps']]]))]
print('ids left',left)
json.dump({'examples':ex,'rules':rules},open(S+'site/data/worked.json','w'),ensure_ascii=False)
print(len(ex),[e['type'] for e in ex],probs)
