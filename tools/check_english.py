"""Check our own text against the main writing rules of ASD-STE100. It is a help, not a certificate."""
import json, re, os, html
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
T = []
C = json.load(open('data/course.json'))
for u in C:
    w = u['id']
    T += [(w, u['goal'])] + [(w, t) for t in u['text']] + [(w, x['say']) for x in u['walk']]
    for p in u['problems']: T += [(w, p['task']), (w, p['hint'])]
    for q in u['quiz']: T += [(w, q[0]), (w, q[3])] + [(w, o) for o in q[1]]
    T += [(w, d) for _, d in u['words']]
for f in ('blogs', 'videos'): T += [(f + ': ' + x['t'][:34], x['note']) for x in json.load(open(f'data/{f}.json'))]
for f in ('app.js', 'lab.html'):
    s = open(f).read()
    T += [(f, html.unescape(re.sub(r'\$\{[^{}]*\}', 'X', x))) for x in re.findall(r'<(?:p|h[1-4])\b[^>]*>([^<`]{12,})', s)]
    T += [(f, x) for x in re.findall(r"\b(?:p|q|r|h):'([^']{12,})'", s)] + [(f, x) for x in re.findall(r"\['[a-z-]+', '#\w+', \d, '([^']+)'", s)]
BAD = {'utilize':'use','leverage':'use','in order to':'to','due to':'because of','prior to':'before','however':'but','therefore':'so','additionally':'also','furthermore':'also','approximately':'about','numerous':'many','obtain':'get','ensure':'make sure','facilitate':'help','commence':'start','terminate':'stop','should':'must','might':'can','may':'can','whilst':'while','via':'through','etc':'(say it)','just':'(remove)','really':'(remove)','very very':'very'}
n = 0
def say(w, why, s):
    global n; n += 1; print(f'{why:22} {w:44} {s[:150]}')
for w, t in T:
    t = re.sub(r'\s+', ' ', t).strip()
    for s in re.split(r'(?<=[.!?:])\s+(?=[A-Z“"\'0-9])', t):
        k = len(re.findall(r"[A-Za-z0-9][\w'’.,%$/@+*()-]*", s))
        if k > 25: say(w, f'{k} words', s)
        if re.search(r"\b\w+(n['’]t|['’](re|ve|ll|m))\b|\b(it|that|there|what|let|he|she)['’]s\b", s, re.I): say(w, 'contraction', s)
        for b, g in BAD.items():
            if re.search(r'\b' + b + r'\b', s, re.I): say(w, f'{b} -> {g}', s)
        if re.search(r'\b(is|are|was|were|be|been|being)\s+(\w+ly\s+)?\w+ing\b', s): say(w, 'progressive verb', s)
        if re.search(r'\b(is|are|was|were|be|been)\s+(\w+ly\s+)?(?!need|speed|hundred|limited|based|called|supposed|interested|tired|frozen|closed|fixed|cached|retrieved|surprised|embarrassed|excited)\w+(ed|own|ept|ent|uilt)\b(?!\s+(to|for|in)\b)', s): say(w, 'passive?', s)
    if len(re.split(r'(?<=[.!?])\s+(?=[A-Z“"])', t)) > 6: say(w, 'more than 6 sentences', t)
print(len(T), 'texts checked,', n, 'notes')
