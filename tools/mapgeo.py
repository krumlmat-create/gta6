"""
Geodata pro mapu na oficiální mapě GTA VI (souřadnice hry v metrech, x na východ, y na sever).

Vstup:  landmarks.json z repozitáře gtadb.org (GTA VI Landmarks Data, CC BY 4.0, https://map.gtadb.org)
        areas.json – naše oblasti ze src/mapdata.mjs (id: [název, okres, sx, sy, úroveň] ve staré schematické mapě)
Výstup: content/map/landmarks.json – pojmenovaná místa pro popisky a přesné umístění (upraveno: vyfiltrováno, zkráceno)
        content/map/areas_geo.json – střed, ohraničení a obrys každé oblasti

Použití: python3 -I tools/mapgeo.py <landmarks.json> <areas.json> <out_dir>
"""
import json, re, statistics, sys
import numpy as np

src, areas_path, out_dir = sys.argv[1:4]
d = json.load(open(src)); areas = json.load(open(areas_path))
norm = lambda s: re.sub(r'[^a-z0-9]+', ' ', s.lower()).strip()
SKIP_TAGS = {'demolished', '//may-not-exist', 'unconfirmed'}

# ---- pojmenovaná místa ----
def real(s):
    """Skutečná předloha místa (podle komunity gtadb.org): „název, obec“. Samotné adresy (soukromé domy) vynecháváme."""
    if not isinstance(s, str) or ',' not in s: return ''
    parts = [p.strip() for p in s.split(',')]
    if re.match(r'^\d', parts[0]): return ''
    city = next((parts[i - 1] for i in range(1, len(parts)) if re.match(r'^[A-Z]{2}( \d{5})?$', parts[i])), '')
    return f'{parts[0]}, {city}' if city and city != parts[0] and not re.match(r'^\d', city) else parts[0]

lm = []
for k, v in d.items():
    if not v[1]: continue
    parts = [p.strip() for p in v[0].split(',')]
    name = parts[0]
    if not name or name.startswith('?') or name.endswith('?') or SKIP_TAGS & set(v[6] or []): continue
    place = parts[-1] if len(parts) > 1 else ''
    dist = parts[-2] if len(parts) > 2 and not parts[-2].startswith('?') else ''
    kind = next((t[1:] for t in (v[6] or []) if t.startswith('#')), next((t for t in (v[6] or []) if t in ('hotel', 'retail', 'restaurant', 'leisure', 'government', 'transportation', 'industrial', 'natural', 'landmark', 'public', 'office', 'residential', 'events', 'utilities')), ''))
    lm.append([k, name, dist, place, round(v[1][0], 1), round(v[1][1], 1), kind, real(v[3])])
# stejné místo z více budov (např. 12× Vice City Oceanarium): předlohu dostanou všechny části
from collections import Counter
same = {}
for r in lm:
    if r[7]: same.setdefault((r[1], r[2], r[3]), Counter())[r[7]] += 1
for r in lm:
    c = same.get((r[1], r[2], r[3]))
    if c: r[7] = sorted(c.items(), key=lambda kv: (-kv[1], len(kv[0])))[0][0]  # nejčastější předloha celé skupiny
lm.sort(key=lambda r: (r[3], r[2], r[1]))

# ---- středy oblastí ----
pts = [([norm(p) for p in v[0].split(',')], v[1]) for v in d.values() if v[1]]
EXTRA = {'vcia': ['vice city international airport'], 'panos-plaza': ['panos plaza'], 'mount-kalaga-national-park': ['mount kalaga national park', 'mount kalaga'],
         'pelican-valley': ['pelican river'], 'breakwater-quarry': ['breakwater'], 'grassrivers': ['grassrivers']}
# ruční úpravy (tam, kde nejsou data nebo kde medián nesedí na popisek)
MANUAL = {'east-lummox-county': (-1300, 7350), 'vice-dale-county': (-1350, -350), 'lummox-county': (-3300, 7000), 'kelly-county': (-5300, 3600),
          'leonard-county': (-900, 4600), 'mariana-county': (-4300, -3400)}
COUNTY_IDS = {'lummox-county', 'kelly-county', 'leonard-county', 'vice-dale-county', 'mariana-county'}
member = {}
for aid, a in areas.items():
    n = norm(a[0]); alt = {n}
    if n == 'decor district': alt.add('vice decor district')
    m = [xy for parts, xy in pts if parts[-1] in alt or (len(parts) > 1 and parts[-2] in alt)]
    for q in EXTRA.get(aid, []):
        m += [xy for parts, xy in pts if q in (parts[0], parts[-1]) or (len(parts) > 1 and parts[-2] == q)]
    member[aid] = m
ctrl = [((areas[a][2], areas[a][3]), (statistics.median(p[0] for p in m), statistics.median(p[1] for p in m))) for a, m in member.items() if m and a not in COUNTY_IDS and (areas[a][4] >= 2 or len(m) >= 3)]
P = np.array([c[0] for c in ctrl], float); Q = np.array([c[1] for c in ctrl], float)

def mls(v):
    w = 1.0 / (np.sum((P - v) ** 2, axis=1) + 1e-9)
    ps = (w[:, None] * P).sum(0) / w.sum(); qs = (w[:, None] * Q).sum(0) / w.sum(); Ph, Qh = P - ps, Q - qs
    A = np.linalg.solve((w[:, None, None] * Ph[:, :, None] * Ph[:, None, :]).sum(0), (w[:, None, None] * Ph[:, :, None] * Qh[:, None, :]).sum(0))
    return (np.array(v, float) - ps) @ A + qs

def hull(points):
    p = sorted(set((round(x), round(y)) for x, y in points))
    if len(p) < 3: return []
    cross = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for q in p:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], q) <= 0: lo.pop()
        lo.append(q)
    for q in reversed(p):
        while len(up) >= 2 and cross(up[-2], up[-1], q) <= 0: up.pop()
        up.append(q)
    return lo[:-1] + up[:-1]

R = {1: 4500, 2: 1200, 3: 450}
geo = {}
for aid, a in areas.items():
    m = member[aid]; lvl = a[4]
    if aid in MANUAL: c, srcs = MANUAL[aid], 'manual'
    elif m and (aid not in COUNTY_IDS): c, srcs = (statistics.median(p[0] for p in m), statistics.median(p[1] for p in m)), f'lm{len(m)}'
    else: c, srcs = tuple(mls((a[2], a[3]))), 'mls'
    c = (round(c[0]), round(c[1]))
    if len(m) >= 8 and aid not in COUNTY_IDS:
        xs = sorted(p[0] for p in m); ys = sorted(p[1] for p in m); q = lambda arr, f: arr[min(len(arr) - 1, max(0, int(f * (len(arr) - 1))))]
        core = [p for p in m if q(xs, .03) <= p[0] <= q(xs, .97) and q(ys, .03) <= p[1] <= q(ys, .97)]
        b = [round(min(p[0] for p in core)) - 80, round(min(p[1] for p in core)) - 80, round(max(p[0] for p in core)) + 80, round(max(p[1] for p in core)) + 80]
        h = hull(core) if lvl >= 2 else []
    else:
        r = R.get(lvl, 450); b = [c[0] - r, c[1] - r, c[0] + r, c[1] + r]; h = []
    geo[aid] = {'c': list(c), 'b': b, 'h': h, 's': srcs}
# okresy: ohraničení ze všech jejich oblastí
for cid in COUNTY_IDS:
    cty = areas[cid][1]; mem = [g for a, g in geo.items() if areas[a][1] == cty and a != cid]
    geo[cid]['b'] = [min(g['b'][0] for g in mem), min(g['b'][1] for g in mem), max(g['b'][2] for g in mem), max(g['b'][3] for g in mem)]
json.dump({'license': 'GTA VI Landmarks Data (CC BY 4.0) — https://map.gtadb.org; filtered and shortened by gta6fanpage.com', 'fields': ['id', 'name', 'district', 'place', 'x', 'y', 'kind', 'real'], 'items': lm}, open(f'{out_dir}/landmarks.json', 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump({'note': 'Centres from GTA VI Landmarks Data (CC BY 4.0, map.gtadb.org) medians; s = source (lmN = N landmarks, mls = interpolated, manual)', 'areas': geo}, open(f'{out_dir}/areas_geo.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print('landmarks', len(lm), 'areas', len(geo), {s: sum(1 for g in geo.values() if g['s'].startswith(s)) for s in ('lm', 'mls', 'manual')})
