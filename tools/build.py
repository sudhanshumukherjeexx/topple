"""Build data/*.json from the text files in content/. Run: python3 tools/build.py [--points]"""
import json, os, sys, io, re, contextlib, concurrent.futures as cf
from urllib.parse import urlparse
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path[:0] = ['tools', 'content']
from links import curl, count_words, points
CACHE = 'data/cache.json'
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
fixed = {k: int(v) for k, v in (l.rsplit('|', 1) for l in open('content/minutes.txt').read().split('\n') if '|' in l)}
alias = dict(l.split('|') for l in open('content/hn-old-links.txt').read().split('\n') if '|' in l)
rows = lambda f: [l.split('|') for l in open('content/' + f, encoding='utf8').read().split('\n') if '|' in l and l[0] != '#']

def info(url):
    c = cache.get(url, {})
    if 'words' not in c:
        body, code, kind = curl(url); c['words'] = count_words(body) if code == '200' and 'pdf' not in kind else 0; c['code'] = code
    if 'points' not in c or '--points' in sys.argv:
        best = max((points(u) for u in {url, alias.get(url, url)}), key=lambda p: p[0])
        if best[0] >= c.get('points', 0): c['points'], c['hn'] = best
    cache[url] = c
    return c

def item(url, **k):
    c = cache[url]
    m = fixed.get(url, max(1, round(c['words'] / 230)) if c['words'] > 300 else 0)
    return dict(k, url=url, site=urlparse(url).hostname.replace('www.', ''), min=m, pts=c.get('points', 0), hn=c.get('hn'))

blogs = rows('blogs.txt')
with cf.ThreadPoolExecutor(8) as ex: list(ex.map(info, [r[5] for r in blogs]))
json.dump(cache, open(CACHE, 'w'), indent=0, sort_keys=True)
B_ = [item(r[5], by=r[0], t=r[1], y=int(r[2]), tags=r[3].split(','), kind=r[4], note='|'.join(r[6:])) for r in blogs]
V_ = [dict(id=r[0], t=r[1], by=r[2], tags=r[3].split(','), note=r[4]) for r in rows('videos.txt')]
from course import U
def split(t):   # the writing rules permit a maximum of six sentences in a paragraph
    a = re.split(r'(?<=[.!?])\s+(?=[A-Z“"])', t); m = (len(a) + 1) // 2
    return [t] if len(a) <= 6 else [' '.join(a[:m]), ' '.join(a[m:])]
for u in U:
    u['text'] = [x for t in u['text'] for x in split(t)]
    g = {}; walk = []
    for say, code in u['walk']:
        f = io.StringIO()
        with contextlib.redirect_stdout(f): exec(code, g)
        walk.append(dict(say=say, code=code, out=f.getvalue().rstrip()))
    for p in u['problems']:
        g = {}; exec(p['sol'], g); exec(p['test'], g)   # each solution must pass its tests
    u['walk'] = walk
for name, d in (('blogs', B_), ('videos', V_), ('course', U)):
    json.dump(d, open(f'data/{name}.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'), indent=None if name == 'course' else 0)
print(len(B_), 'engineering posts,', len(V_), 'videos,', len(U), 'units,', sum(len(u['problems']) for u in U), 'problems')
