# python3 build_al.py -> typesets p1/p2/p3, copies PDFs to site/pdf/al, writes site/data/al/coverage.json
import json, subprocess, shutil, os, sys
S = '/tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad'
C = S + '/al/covpaper'
sys.path.insert(0, C)
from part_out import record
out = {'parts': [], 'regions': {}}
for P in (1, 2, 3):
    f = f'{C}/p{P}.json'; d = json.load(open(f)); slug = 'cover'
    od = f'{C}/out-p{P}'
    subprocess.run(['node', C + '/typeset.js', f, od], check=True)
    shutil.copy(od + '/qp.pdf', f'{S}/site/pdf/al/p{P}-{slug}-qp.pdf')
    shutil.copy(od + '/ms.pdf', f'{S}/site/pdf/al/p{P}-{slug}-ms.pdf')
    out['regions'][f'p{P}-{slug}'] = json.load(open(od + '/regions.json'))
    for q in d['questions']:
        pres = []
        for p in q['parts']: out['parts'].append(record(q, p, P, slug, pres))
json.dump(out, open(S + '/site/data/al/coverage.json', 'w'), ensure_ascii=False)
print('parts', len(out['parts']), 'marks', sum(p['marks'] for p in out['parts']))
