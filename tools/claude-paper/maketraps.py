# Renders traps.json into an HTML fragment (app) used also for the printable PDF.
import json, html
S = '/tmp/claude-0/-home-user-physicslearning/80e41157-e977-50a3-b27f-3498c2729ba1/scratchpad'
T = json.load(open(S + '/cheatsheet/traps.json'))
e = lambda s: html.escape(str(s), quote=False)
o = []
H = o.append
H('<section><h2>How to use this</h2><p>The companion to <i>Everything to know</i>. That sheet stops you not knowing; this one stops you knowing something slightly wrong. '
  'Per topic: <span class="tag w">✗</span> tempting wrong idea → <span class="tag r">✓</span> what is true; <b>Traps</b> are the slips mark schemes punish; '
  '<b>Looks right</b> → <b>scores</b> pairs are real near misses from the mark-scheme guidance. Read the topic before practising it, then again after marking.</p></section>')
H('<section><h2>Everywhere</h2><ul class="tight">' + ''.join(f'<li>{e(x)}</li>' for x in T['general']) + '</ul></section>')
for i, t in enumerate(T['topics'], 1):
    H(f'<section><h2>{i} · {e(t["topic"])} <span class="spec">{e(t.get("spec", ""))}</span></h2>')
    if t.get('wrong_right'):
        H('<ul class="wr">' + ''.join(f'<li><span class="tag w">✗</span> {e(x["wrong"])}<br><span class="tag r">✓</span> {e(x["right"])}</li>' for x in t['wrong_right']) + '</ul>')
    if t.get('traps'):
        H('<h3>Traps</h3><ul class="tight">' + ''.join(f'<li>{e(x)}</li>' for x in t['traps']) + '</ul>')
    if t.get('near_misses'):
        H('<h3>Looks right → scores</h3><table class="nm">' + ''.join(f'<tr><td>{e(x["looks"])}</td><td>{e(x["scores"])}</td></tr>' for x in t['near_misses']) + '</table>')
    H('</section>')
H('<section><h2>Don\'t worry about</h2><p class="small">Mark schemes explicitly allow or ignore these, so don\'t waste time on them.</p><ul class="tight">' + ''.join(f'<li>{e(x)}</li>' for x in T['dont_worry']) + '</ul></section>')
frag = '\n'.join(o)
open(S + '/site/data/traps.html', 'w').write(frag)
print('chars', len(frag), 'topics', len(T['topics']), 'items', sum(len(t.get('wrong_right', [])) + len(t.get('traps', [])) + len(t.get('near_misses', [])) for t in T['topics']) + len(T['general']) + len(T['dont_worry']))
