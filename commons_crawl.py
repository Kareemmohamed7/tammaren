import json, urllib.parse, urllib.request, time

UA = {'User-Agent': 'TammarenBuild/1.0 (exercise library build)'}

def api(params):
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)

KEYWORDS = [
    'push-up', 'pull-up', 'plank exercise', 'lunge exercise', 'dip exercise',
    'kettlebell swing', 'dumbbell curl', 'triceps extension', 'lateral raise',
    'front raise', 'shrug exercise', 'calf raise', 'hip thrust', 'glute bridge',
    'crunch exercise', 'russian twist', 'mountain climber', 'jump rope',
    'burpee', 'box jump', 'rowing machine', 'treadmill running', 'cycling exercise',
    'elliptical trainer', 'stair climbing', 'swimming freestyle', 'boxing training',
    'kickboxing training', 'battle ropes', 'farmers walk', 'resistance band exercise',
    'foam rolling', 'stretching exercise', 'yoga pose', 'squat jump', 'wall sit',
    'superman exercise', 'bird dog exercise', 'dead bug exercise', 'face pull',
    'cable crossover', 'pec deck', 'leg curl machine', 'seated row machine',
    'smith machine squat', 'hack squat', 'romanian deadlift', 'sumo deadlift',
    'arnold press', 'upright row', 'hammer curl', 'preacher curl', 'wrist curl',
    'ab wheel rollout', 'hanging leg raise', 'chest fly', 't-bar row',
]

out = {}
for kw in KEYWORDS:
    try:
        d = api({
            'action': 'query', 'format': 'json', 'generator': 'search',
            'gsrsearch': f'filetype:video {kw}', 'gsrlimit': '8', 'gsrnamespace': '6',
            'prop': 'imageinfo', 'iiprop': 'url|size|mime',
        })
        pages = (d.get('query') or {}).get('pages') or {}
        hits = []
        for p in pages.values():
            ii = (p.get('imageinfo') or [{}])[0]
            if str(ii.get('mime', '')).startswith('video'):
                hits.append({'title': p['title'], 'size': ii.get('size', 0), 'url': ii.get('url', '')})
        out[kw] = hits
    except Exception as e:
        out[kw] = [{'error': str(e)}]
    time.sleep(0.2)

with open('/downloads/smartgym/commons_candidates.json', 'w') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)

total = 0
for kw, hits in out.items():
    good = [h for h in hits if h.get('url') and h.get('size', 0) < 40_000_000]
    total += len(good)
    print(f'{kw:26s} {len(good)}', '; '.join(h['title'][5:45] for h in good[:3]))
print('TOTAL candidate clips:', total)
