# python3 -I build.py [p1.json p2.json]  -> typesets, copies PDFs into site/pdf, writes site/data/coverage.json
import json, subprocess, shutil, sys, os
S = '/tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad'
C = S + '/covpaper'
import glob
files = sys.argv[1:] or [C + '/p1.json', C + '/p2.json'] + ([C + '/supp.json'] if os.path.exists(C + '/supp.json') else []) + sorted(glob.glob(C + '/combo-*.json'))
out = {'parts': [], 'regions': {}}
KEEP = ['q', 'marks', 'type', 'command_word', 'context', 'answer', 'marking_points', 'difficulty', 'spec_points', 'moves', 'sub',
        'needs', 'assumed', 'scaffolded', 'steps', 'transfers', 'trap', 'working', 'decode']
for f in files:
    d = json.load(open(f)); P0 = d['paper']
    P, slug = (1, 'supp') if P0 == 3 else (P0, d.get('slug', 'cover'))
    od = f'{C}/out-{slug}-p{P}'
    subprocess.run(['node', C + '/typeset.js', f, od], check=True)
    shutil.copy(od + '/qp.pdf', f'{S}/site/pdf/p{P}-{slug}-qp.pdf')
    shutil.copy(od + '/ms.pdf', f'{S}/site/pdf/p{P}-{slug}-ms.pdf')
    out['regions'][f'p{P}-{slug}'] = json.load(open(od + '/regions.json'))
    for q in d['questions']:
        for p in q['parts']:
            r = {k: p[k] for k in KEEP if k in p}
            r.update({'paper': P, 'slug': slug, 'section': q.get('section'), 'mcq': q.get('section') == 'A'})
            if q.get('lor'): r['type'] = 'level-of-response'
            out['parts'].append(r)
json.dump(out, open(S + '/site/data/coverage.json', 'w'), ensure_ascii=False)
print('parts', len(out['parts']), 'marks', sum(p['marks'] for p in out['parts']))
