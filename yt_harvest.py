import json, re, urllib.parse, subprocess, sys, os, time

OUT = '/downloads/smartgym/yt_candidates.json'
names = json.load(open('/downloads/smartgym/exercise_names.json')) if os.path.exists('/downloads/smartgym/exercise_names.json') else []
if not names:
    print('no names file'); sys.exit(0)

def curl(url, timeout=20):
    r = subprocess.run(['curl','-sS','-L','--max-time',str(timeout),'-A',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36', url],
        capture_output=True, text=True)
    return r.stdout

state = json.load(open(OUT)) if os.path.exists(OUT) else {}
for slug, query in names:
    if slug in state and state[slug].get('picked'):
        continue
    html = curl('https://www.youtube.com/results?search_query=' + urllib.parse.quote(query) + '&sp=EgIQAQ%253D%253D')
    ids = []
    for m in re.finditer(r'"videoId":"([\w-]{11})"', html):
        if m.group(1) not in ids:
            ids.append(m.group(1))
        if len(ids) >= 4:
            break
    cands = []
    for vid in ids:
        o = curl('https://www.youtube.com/oembed?url=' + urllib.parse.quote('https://www.youtube.com/watch?v=' + vid, safe='') + '&format=json', 15)
        try:
            j = json.loads(o)
            cands.append({'id': vid, 'title': j.get('title'), 'author': j.get('author_name'), 'ok': True})
        except Exception:
            continue
        time.sleep(0.3)
    state[slug] = {'query': query, 'candidates': cands, 'picked': None}
    json.dump(state, open(OUT,'w'), ensure_ascii=False, indent=1)
    print(slug, len(cands), [c['author'] for c in cands][:3])
