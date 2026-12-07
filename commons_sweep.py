import json, urllib.parse, urllib.request, time, sys

API = "https://commons.wikimedia.org/w/api.php"
HDRS = {"User-Agent": "TammarenEdu/1.0 (exercise library research)"}

def q(params):
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HDRS)
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)

terms = sys.argv[1:] or ["exercise demonstration"]
seen = {}
for term in terms:
    try:
        data = q({"action":"query","format":"json","generator":"search","gsrsearch":f'filetype:video {term}','gsrnamespace':'6','gsrlimit':'30','prop':'imageinfo','iiprop':'url|mime|size|extmetadata'})
    except Exception as e:
        print("ERR", term, e); continue
    pages = (data.get("query") or {}).get("pages") or {}
    for p in pages.values():
        ii = (p.get("imageinfo") or [{}])[0]
        if ii.get("mime","").startswith("video"):
            seen[p["title"]] = {"title": p["title"], "url": ii.get("url"), "mime": ii.get("mime"), "size": ii.get("size"), "term": term}
    time.sleep(1.2)

print("collected", len(seen))
json.dump(list(seen.values()), open("commons_sweep.json","w"), ensure_ascii=False, indent=1)
for v in list(seen.values())[:5]:
    print(v["title"], v["mime"], v["size"])
