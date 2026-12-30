"""Open each link one time and report the ones that do not work. Usage: python3 tools/check_links.py [--all]

DEAD      the page is not there. Find a new address, or remove the text.
MOVED     the link goes to the front page of the site, so the text is probably not there now.
BLOCKED   the site refuses programs. The page can be good. Open it in a browser to see. Only --all shows these.
"""
import concurrent.futures as cf, collections, json, os, re, subprocess, sys, urllib.parse
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, 'tools')
from links import UA
J = lambda f: json.load(open(f'data/{f}.json', encoding='utf8')) if os.path.exists(f'data/{f}.json') else []
L = {x['url']: x['t'] for f in ('library', 'blogs') for x in J(f)}
for f in ('content/course.py', 'README.md', 'app.js', 'index.html', 'lab.html'):
    if os.path.exists(f):
        for u in re.findall(r'https://[^\s"\'`<>)\]\\$]+', open(f, encoding='utf8').read()):
            if not re.search(r'fonts\.g|/$|cdn\.|w3\.org|example\.|\.example|good\.com|v=$|localhost|\{', u) or 'github.io' in u: L.setdefault(u.rstrip('.,'), f)
def one(u):
    code, last = '000', u
    for _ in range(2):
        r = subprocess.run(['curl', '-sL', '-o', '/dev/null', '--compressed', '-m', '30', '-A', UA, '-w', '%{http_code} %{url_effective}', '--', u.split('#')[0]], capture_output=True, text=True).stdout.split(' ', 1)
        code, last = r[0], r[-1]
        if code != '000': break
    path = lambda x: urllib.parse.urlparse(x).path.strip('/')
    return 'DEAD' if code in ('404', '410') else 'NO ANSWER' if code == '000' else 'BLOCKED' if code != '200' else 'MOVED' if path(u) and not path(last) else 'ok', code
def video(v):
    r = subprocess.run(['curl', '-s', '-o', '/dev/null', '-m', '25', '-w', '%{http_code}', f"https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v={v['id']}"], capture_output=True, text=True).stdout
    return 'DEAD' if r in ('400', '404') else 'BLOCKED' if r != '200' else 'ok', r
n = collections.Counter()
def show(s, code, t, u):
    n[s] += 1
    if s != 'ok' and (s != 'BLOCKED' or '--all' in sys.argv): print(f'{s:10}{code}  {t[:60]}  {u}')
with cf.ThreadPoolExecutor(16) as ex:
    for (u, t), (s, c) in zip(L.items(), ex.map(one, L)): show(s, c, t, u)
    V = J('videos')
    for v, (s, c) in zip(V, ex.map(video, V)): show(s, c, v['t'], 'https://youtu.be/' + v['id'])
print(', '.join(f'{k} {v}' for k, v in n.most_common()))
