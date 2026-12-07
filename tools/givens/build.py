import json,html,re,collections
B='givens/'
FILES=['foundations','practical','forces','materials','energy','electricity','waves','quantum']
ov=json.load(open(B+'final/overlay.json'))
Q=json.load(open('site/data/questions.json'))
QM={(str(x['paper']),x['slug'],x['q']):x.get('marks',0) for x in Q}
def marks(e):
    k=(str(e['paper']),e['slug'],e['q'])
    if k in QM: return QM[k]
    return sum(v for (p,s,q),v in QM.items() if p==k[0] and s==k[1] and q.startswith(k[2]))
DUP={'MA-19':'FD-7','EP-28':'FD-7','FM-46':'FD-22','FM-52':'FD-9','EP-36':'FD-29','FM-51':'FD-29'}
secs=[];P={};conf=[];prec=[]
for f in FILES:
    d=json.load(open(B+f+'.json'));secs.append((d['section'],[p['id'] for p in d['premises'] if p['id'] not in DUP]))
    for p in d['premises']: P[p['id']]=p
    conf+= [(d['section'],c) for c in d['conflicts']]; prec+=d['precedence_observations']
for a,b in DUP.items():
    seen={(e['paper'],e['slug'],e['q']) for e in P[b]['evidence']}
    for e in P[a]['evidence']:
        if (e['paper'],e['slug'],e['q']) not in seen: P[b]['evidence'].append(e); seen.add((e['paper'],e['slug'],e['q']))
# QU-40 brightness claim removed (not reliably supported)
q=P.get('QU-40')
if q:
    q['statement']=q['statement'].replace(', so the rings get closer together and brighter.',', so the rings get closer together.')
    q['concludes']=[c.replace(' → brighter','') for c in q['concludes']]
assert len(ov['titles'])==len(conf),(len(ov['titles']),len(conf))
for p in P.values():
    p['marks']=sum(marks(e) for e in {(e['paper'],e['slug'],e['q']):e for e in p['evidence']}.values())
KIND={'vocabulary':'What a word means','default':'Assumed unless told otherwise','topic-model':'Which model to use','law':'Physics rule','convention':'Marking rule','hidden':'Unstated assumption'}
esc=html.escape
def st(p): return re.sub(r'^In this world,?\s*','',p['statement']).strip()
def cap(s): return s[:1].upper()+s[1:]
def ref(r,app):
    lab=f"P{r['paper']} {r['slug'].replace('jun','June ').replace('nov','Nov ').replace('specimen','specimen')} {r['q']}"
    return f'<a href="#" data-q="{r["paper"]}|{r["slug"]}|{r["q"]}">{esc(lab)}</a>' if app else esc(lab)
def build(app):
    o=[]
    o.append('<p>Every exam question takes place in a simplified world with fixed rules: air resistance is zero unless the question says otherwise, meters are perfect, light is photons once it hits a metal, and so on. Mark schemes reward answers that follow these rules, even where real life is messier. This page lists the rules, starting with the places where two of them seem to clash, because that is where you lose marks without realising.</p>')
    o.append('<p class="small">Jump to: '+' · '.join(f'<a href="#g-{k}" data-jump="g-{k}">{t}</a>' for k,t in [('wins','Which rule wins'),('clash','Where rules clash'),('picture','Where it differs from what you’d picture'),('top','The 20 biggest rules'),('book','Every rule, by topic')])+'</p>')
    o.append('<section id="g-wins"><h2>Which rule wins</h2><p>When two rules point different ways, the higher one on this list wins.</p><ol>'
     '<li><b>What the question says.</b> Its words and numbers beat everything: “the cell has internal resistance r”, “acceleration of 3.0 m s⁻²”, “do not use the potential divider equation”, “you may take g as 10”.</li>'
     '<li><b>Data the question gives you.</b> Numbers and graphs beat silent assumptions. If the energy at the bottom of a ramp is less than at the top, there was friction, even though nobody said so. If the current is smaller than e.m.f. ÷ R, the cell has internal resistance.</li>'
     '<li><b>The topic’s model.</b> A filament lamp is not a fixed resistor; light hitting a metal is photons; the shape of a graph beats a booklet formula (½Fx only for straight lines).</li>'
     '<li><b>Default assumptions.</b> Only when nothing above says otherwise: no air resistance, perfect meters, wires with no resistance, no internal resistance, g = 9.81 m s⁻².</li>'
     '</ol><p><b>Marking rules work differently.</b> Forgiving rules (ignored final signs, error carried forward, one mark lost for a power-of-ten slip) decide how your answer is marked. They never rescue wrong physics: use the wrong equation and the follow-through marks are gone.</p></section>')
    o.append('<section id="g-clash"><h2>Where rules clash</h2><p>Each one: what the question looks like, then what scores.</p>')
    cur=None
    for i,(sec,c) in enumerate(conf):
        if i in (15,19): continue
        if sec!=cur: o.append(f'<h3 class="gsec">{esc(sec)}</h3>');cur=sec
        fx=ov['fix'].get(str(i),{});a,b=c['between'][:2]
        a,b=DUP.get(a,a),DUP.get(b,b)
        o.append(f'<div class="gcard"><h4>{esc(ov["titles"][i])}</h4><p class="rules">{esc(P[a]["name"])} <span>vs</span> {esc(P[b]["name"])}</p>'
                 f'<p><b>Looks like:</b> {esc(fx.get("case",c["case"]))}</p><p><b>What scores:</b> {esc(fx.get("wins",c["resolution"]))}</p>'
                 f'<p class="refs">Seen in: {", ".join(ref(r,app) for r in c["refs"])}</p></div>')
    o.append('</section>')
    o.append('<section id="g-picture"><h2>Where it differs from what you’d picture</h2><p>Each line starts with the natural picture, then gives the exam’s version.</p>')
    for sec,ids in secs:
        L=[P[i] for i in ids if P[i].get('picture')]
        if not L: continue
        o.append(f'<h3>{esc(sec)}</h3><ul class="pic">')
        for p in L: o.append(f'<li><b>{esc(p["name"])}.</b> {esc(p["picture"])}</li>')
        o.append('</ul>')
    o.append('</section>')
    top=sorted([P[i] for _,ids in secs for i in ids],key=lambda p:-p['marks'])[:20]
    o.append('<section id="g-top"><h2>The 20 biggest rules</h2><p>Ranked by the marks in past-paper parts that rely on each rule (22 papers).</p><ol class="top">')
    for p in top: o.append(f'<li><b>{esc(p["name"])}</b> <span class="mk">{p["marks"]} marks</span><br />{esc(cap(st(p)))}</li>')
    o.append('</ol></section>')
    o.append('<section id="g-book"><h2>Every rule, by topic</h2>')
    for sec,ids in secs:
        o.append(f'<h3>{esc(sec)}</h3><dl class="book">')
        for i in ids:
            p=P[i]
            body=f'<span class="kind">{KIND.get(p["kind"],p["kind"])}</span> {esc(cap(st(p)))}'
            if p.get('picture'): body+=f'<br /><i>{esc(p["picture"])}</i>'
            if p['switched_on_by']: body+=f'<br /><b>Applies when:</b> {esc("; ".join(x.strip(chr(39)) for x in p["switched_on_by"]))}'
            if p['overridden_by']: body+=f'<br /><b>Not when:</b> {esc("; ".join(x.strip(chr(39)) for x in p["overridden_by"]))}'
            if p['concludes']: body+='<br /><b>So:</b> '+' | '.join(esc(x) for x in p['concludes'])
            if app and p['evidence']:
                body+=f'<details><summary>{len(p["evidence"])} past-paper parts ({p["marks"]} marks)</summary>'+', '.join(ref(e,True) for e in p['evidence'])+'</details>'
            o.append(f'<dt id="r-{i}">{esc(p["name"])}</dt><dd>{body}</dd>')
        o.append('</dl>')
    o.append('</section>')
    return '\n'.join(o)
open('site/data/givens.html','w').write(build(True))
open(B+'final/givens-print.html','w').write(build(False))
json.dump({'premises':P,'conflicts':[c for _,c in conf],'precedence':prec,'dup':DUP},open(B+'final/givens.json','w'),ensure_ascii=False)
n=sum(len(i) for _,i in secs);print('rules',n,'conflicts',len(conf)-2,'pictures',sum(1 for _,ids in secs for i in ids if P[i].get('picture')))
