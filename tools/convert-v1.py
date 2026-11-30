# Převod v1 obsahu (content/cs + content/en, stejné id) na dvojjazyčný formát v2 (content/guides/core-<kapitola>.json)
import json, os, re, unicodedata
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = lambda *p: os.path.join(ROOT, 'content', *p)
def slugify(s, max_words=8):
    s = unicodedata.normalize('NFD', s); s = ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn').lower()
    s = re.sub(r'gta\s*vi\b', 'gta 6', s)
    w = [x for x in re.split(r'[^a-z0-9]+', s) if x][:max_words]
    while w and w[-1] in {'and','in','the','of','by','to','a','for','with','or','how','where','what','you','can','plus','it','is','a','v','na','do','a','i','k','s','z','o','u','jak','co','kde'}: w.pop()
    return '-'.join(w)
def bi(a, b): return {'en': a, 'cs': b}
def block(be, bc):
    t = be['type']; o = {'type': t}
    if 'text' in be: o['text'] = bi(be['text'], bc.get('text', be['text']))
    if 'items' in be: o['items'] = [bi(x, (bc.get('items') or [])[i] if i < len(bc.get('items') or []) else x) for i, x in enumerate(be['items'])]
    if t == 'table':
        o['head'] = [bi(x, bc['head'][i]) for i, x in enumerate(be['head'])]
        o['rows'] = [[bi(c, bc['rows'][r][k]) for k, c in enumerate(row)] for r, row in enumerate(be['rows'])]
    return o
chapters = ['zaciname','penize','pribeh','mapa','vozidla','zbrane','policie','tajemstvi','novinky']
used = set(); total = 0
for ch in chapters:
    en = json.load(open(C('en', ch + '.json'))); cs = json.load(open(C('cs', ch + '.json')))
    csmap = {a['id']: a for a in cs['articles']}
    out = []
    for ae in en['articles']:
        ac = csmap[ae['id']]
        sid = slugify(ae['title']); 
        while sid in used: sid += '-2'
        used.add(sid)
        scs = slugify(ac['title'])
        art = {
          'id': sid, 'slug': {'en': sid, 'cs': scs or ac['id']}, 'chapter': ch,
          'kind': 'news' if ch == 'novinky' else 'guide',
          'title': bi(ae['title'], ac['title']), 'summary': bi(ae['summary'], ac['summary']),
          'tags': ae.get('tags', []), 'spoiler': bool(ae.get('spoiler')),
          'status': 'confirmed' if ae.get('status') == 'potvrzeno' else 'reported',
          'difficulty': None, 'time': None,
          'body': [block(be, ac['body'][i]) for i, be in enumerate(ae['body'])],
          'sources': ae.get('sources', []), 'updated': ae.get('updated', '2026-11-28'), 'legacyId': ae['id'],
        }
        out.append(art); total += 1
    json.dump({'updated': '2026-11-28', 'articles': out}, open(C('guides', 'core-' + ch + '.json'), 'w'), ensure_ascii=False, indent=1)
# média (videa, tvůrci, komunity) dvojjazyčně
en = json.load(open(C('en', 'tvurci.json'))); cs = json.load(open(C('cs', 'tvurci.json')))
media = {'creators': [], 'videos': en['videos'], 'communities': []}
for i, c in enumerate(en['creators']):
    d = dict(c); d['focus'] = bi(c['focus'], cs['creators'][i]['focus']); media['creators'].append(d)
for i, c in enumerate(en['communities']):
    d = dict(c); d['what'] = bi(c['what'], cs['communities'][i]['what']); media['communities'].append(d)
json.dump(media, open(C('db', 'media-core.json'), 'w'), ensure_ascii=False, indent=1)
print('articles', total, 'creators', len(media['creators']), 'videos', len(media['videos']))
