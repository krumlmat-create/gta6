#!/usr/bin/env python3
"""Sloučí duplicitní návody: smaže DROP, přesměruje `related` na KEEP, sjednotí zdroje.
Použití: python3 tools/dedupe.py  (mapa níže; spouštět opakovaně je bezpečné)."""
import json, glob
MERGE = {  # drop -> keep
    'gta-6-criminal-profile-explained-from-professional': 'gta-6-criminal-profile-explained-from-professional-2',
    'gta-6-fast-travel-paradise-taxi-and-rydeme': 'how-to-fast-travel-in-gta-6-paradise',
    'how-change-control-scheme-gta-6': 'gta-6-control-schemes-default-classic-left-handed',
    'selling-and-registering-cars-in-gta-6-moses': 'how-to-sell-stolen-cars-in-gta-6',
    'hair-salons-barbers-and-tattoo-studios-in-gta-6': 'how-barbers-and-salons-gta-6',
    'gta-6-performance-30-fps-on-every-console': 'gta-6-performance-on-ps5-ps5-pro',
}
CARRY_TIPS = {'hair-salons-barbers-and-tattoo-studios-in-gta-6'}  # přenést tipy do ponechaného článku
files = {f: json.load(open(f)) for f in sorted(glob.glob('content/guides/*.json'))}
arts = lambda d: d if isinstance(d, list) else d.get('articles', [])
byid = {a['id']: a for d in files.values() for a in arts(d)}
dropped = []
for drop, keep in MERGE.items():
    if drop not in byid or keep not in byid: continue
    D, K = byid[drop], byid[keep]
    urls = {s.get('url') for s in K.get('sources', [])}
    for s in D.get('sources', []):
        if s.get('url') not in urls: K.setdefault('sources', []).append(s); urls.add(s.get('url'))
    if drop in CARRY_TIPS:
        texts = {json.dumps(b, ensure_ascii=False) for b in K['body']}
        for b in D['body']:
            if b.get('type') in ('tip', 'warn') and json.dumps(b, ensure_ascii=False) not in texts: K['body'].append(b)
    if drop == 'gta-6-criminal-profile-explained-from-professional':  # ponechaný článek dostane čistý slug
        K['slug'] = D.get('slug') or K.get('slug')
    dropped.append(drop)
for f, d in files.items():
    L = arts(d)
    L[:] = [a for a in L if a['id'] not in dropped]
    for a in L:
        if a.get('related'):
            r = [MERGE.get(x, x) for x in a['related']]
            a['related'] = [x for i, x in enumerate(r) if x != a['id'] and x not in r[:i]]
    json.dump(d, open(f, 'w'), ensure_ascii=False, indent=1)
print('sloučeno:', len(dropped), dropped)
