"""Collect new posts from company engineering blogs. GitHub runs this file each day."""
import os, re, html, json, datetime as dt, concurrent.futures as cf, sys
from email.utils import parsedate_to_datetime
import xml.etree.ElementTree as ET
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.path.insert(0, 'tools')
from links import curl
rows = lambda f: [l.split('|', 2) for l in open('content/' + f).read().split('\n') if '|' in l and l[0] != '#']
NOW, DAYS, EACH = dt.datetime.now(dt.timezone.utc), 75, 6
TECH = re.compile(r'\b(ai|ml|llms?|gpt|model|agent|data|scal|build|built|system|infra|search|recommend|train|inference|engineer|code|gpu|kernel|cache|database|latency|how|learn|rank|embedding|eval|network|security|performance|open.sourc)', re.I)

def when(s):
    try: d = parsedate_to_datetime(s)
    except Exception:
        try: d = dt.datetime.fromisoformat(s.replace('Z', '+00:00'))
        except Exception: return None
    return d if d.tzinfo else d.replace(tzinfo=dt.timezone.utc)

def feed(row):
    name, url = row[:2]; out = []
    try: root = ET.fromstring(curl(url)[0])
    except Exception as e: print('no feed today:', name, type(e).__name__); return out
    for n in root.iter():
        if n.tag.split('}')[-1] not in ('item', 'entry'): continue
        f = {}
        for c in n:
            k = c.tag.split('}')[-1]
            if k == 'link' and not (c.text or '').strip():
                if c.get('rel', 'alternate') == 'alternate': f['link'] = c.get('href')
            else: f.setdefault(k, (c.text or '').strip())
        d = when(f.get('pubDate') or f.get('published') or f.get('updated') or f.get('date') or '')
        t = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', f.get('title', '')))).strip(); u = (f.get('link') or '').split('?')[0]
        if not (d and t and u.startswith('https://')) or d > NOW or (NOW - d).days > DAYS or not TECH.search(t) or '[AINews]' in t: continue
        out.append(dict(by=name, t=t[:160], url=u, d=d.date().isoformat()))
    return sorted(out, key=lambda x: x['d'], reverse=True)[:EACH]

old = {}
if os.path.exists('data/fresh.json'): old = {p['url']: p for p in json.load(open('data/fresh.json'))['posts']}
def page(row):
    name, url, pat = row; body = curl(url)[0].decode('utf8', 'replace'); out = []
    base = re.match(r'https://[^/]+', url)[0]
    for l in dict.fromkeys(re.findall(r'href="(' + pat + r')"', body)):
        u = l if l.startswith('http') else base + l
        if u in old: out.append(old[u]); continue
        b = curl(u)[0].decode('utf8', 'replace')
        t = re.search(r'<meta[^>]+property="og:title"[^>]+content="([^"]+)"', b) or re.search(r'<title[^>]*>(.*?)</title>', b, re.S)
        m = re.search(r'(?:published_time"\s+content="|"datePublished"\s*:\s*"|data-published-date=")(\d{4})-(\d{1,2})-(\d{1,2})', b)
        if not (t and m): continue
        d = dt.date(int(m[1]), int(m[2]), int(m[3]))
        if 0 <= (NOW.date() - d).days <= DAYS: out.append(dict(by=name, t=html.unescape(re.split(r' [\\|] ', t[1])[0]).strip()[:160], url=u, d=d.isoformat()))
    return sorted(out, key=lambda x: x['d'], reverse=True)[:EACH]
with cf.ThreadPoolExecutor(8) as ex: posts = [p for r in ex.map(feed, rows('feeds.txt')) for p in r] + [p for r in ex.map(page, rows('pages.txt')) for p in r]
seen = {p['url']: p for p in posts}
got = {p['by'] for p in posts}
for u, p in old.items():   # if a blog does not answer today, keep its posts from yesterday
    if p['by'] not in got and (NOW.date() - dt.date.fromisoformat(p['d'])).days <= DAYS: seen.setdefault(u, p)
posts = sorted(seen.values(), key=lambda p: (p['d'], p['by']), reverse=True)
if posts: json.dump(dict(updated=NOW.date().isoformat(), blogs=len(rows('feeds.txt')) + len(rows('pages.txt')), posts=posts), open('data/fresh.json', 'w'), ensure_ascii=False, indent=0)
print(len(posts), 'new posts from', len({p['by'] for p in posts}), 'blogs')
