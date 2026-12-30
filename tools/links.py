"""Check a link. Get its reading time and its Hacker News points."""
import re, html, json, subprocess, urllib.parse
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/537.36 Chrome/130 Safari/537.36'

def curl(url, sec=35):
    r = subprocess.run(['curl', '-sL', '--compressed', '-m', str(sec), '-A', UA, '-w', '\n@@%{http_code}|%{content_type}', '--', url], capture_output=True).stdout
    body, _, s = r.rpartition(b'\n@@')
    code, _, kind = s.decode(errors='replace').partition('|')
    return body, code, kind

def count_words(body):
    t = body.decode('utf8', 'replace')
    t = re.sub(r'(?s)<(script|style|noscript|nav|footer|header|svg)[^>]*>.*?</\1>', ' ', t)
    a = max(re.findall(r'(?s)<article.*?</article>', t), key=len, default='')
    if len(a) > 4000: t = a
    return len(html.unescape(re.sub(r'<[^>]+>', ' ', t)).split())

def norm(u): return re.sub(r'^https?://(www\.)?|[?#].*$', '', u or '').rstrip('/').lower()

def points(url):
    p = norm(url)
    q = 'https://hn.algolia.com/api/v1/search?' + urllib.parse.urlencode(dict(query=p, restrictSearchableAttributes='url', tags='story', hitsPerPage=60, typoTolerance='false', attributesToRetrieve='url,points,num_comments', attributesToHighlight='none'))
    for _ in range(3):
        try: hits = json.loads(curl(q)[0])['hits']; break
        except Exception: hits = []
    hits = [h for h in hits if norm(h.get('url')) == p]
    if not hits: return 0, None
    h = max(hits, key=lambda h: h.get('points') or 0)
    return h.get('points') or 0, h['objectID']
