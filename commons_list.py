import json, urllib.parse, urllib.request

def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': 'TammarenBuild/1.0 (exercise library build)'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)

d = api({
    'action': 'query', 'format': 'json', 'generator': 'search',
    'gsrsearch': 'intitle:"exercise demonstration"',
    'gsrlimit': '200', 'gsrnamespace': '6',
    'prop': 'imageinfo', 'iiprop': 'url|size|mime',
})
pages = (d.get('query') or {}).get('pages') or {}
rows = []
for p in pages.values():
    ii = (p.get('imageinfo') or [{}])[0]
    if str(ii.get('mime', '')).startswith('video'):
        rows.append((p['title'], ii.get('size', 0), ii.get('url', '')))
rows.sort()
print(len(rows), 'videos')
with open('/downloads/smartgym/commons_demo.json', 'w') as f:
    json.dump([{'title': t, 'size': s, 'url': u} for t, s, u in rows], f, ensure_ascii=False, indent=1)
for t, s, u in rows:
    print(s, t)
