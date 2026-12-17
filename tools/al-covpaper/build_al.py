# python3 -I build_al.py -> typesets p1/p2/p3, copies PDFs to site/pdf/al, writes site/data/al/coverage.json
import json, subprocess, shutil, os
S = '/tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad'
C = S + '/al/covpaper'
out = {'parts': [], 'regions': {}}
KEEP = ['q', 'marks', 'type', 'command_word', 'context', 'answer', 'marking_points', 'difficulty', 'spec_points', 'moves', 'sub',
        'needs', 'assumed', 'scaffolded', 'steps', 'transfers', 'trap', 'working', 'decode']
for P in (1, 2, 3):
    f = f'{C}/p{P}.json'
    if not os.path.exists(f): print('missing', f); continue
    d = json.load(open(f)); slug = 'cover'
    od = f'{C}/out-p{P}'
    subprocess.run(['node', C + '/typeset.js', f, od], check=True)
    shutil.copy(od + '/qp.pdf', f'{S}/site/pdf/al/p{P}-{slug}-qp.pdf')
    shutil.copy(od + '/ms.pdf', f'{S}/site/pdf/al/p{P}-{slug}-ms.pdf')
    out['regions'][f'p{P}-{slug}'] = json.load(open(od + '/regions.json'))
    for q in d['questions']:
        for p in q['parts']:
            r = {k: p[k] for k in KEEP if k in p}
            r.update({'paper': P, 'slug': slug, 'section': q.get('section'), 'mcq': q.get('section') == 'A'})
            if q.get('lor'): r['type'] = 'level-of-response'
            out['parts'].append(r)
json.dump(out, open(S + '/site/data/al/coverage.json', 'w'), ensure_ascii=False)
print('parts', len(out['parts']), 'marks', sum(p['marks'] for p in out['parts']))
