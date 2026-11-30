#!/usr/bin/env python3
"""Dávky překladu do dalších jazyků (překryv content/i18n/<jazyk>/*.json).

  PREVIEW=1 node src/build.mjs                   # zapíše tmp_build/i18n-missing-<jazyk>.json (texty bez překladu)
  python3 tools/i18n.py batch pl [slov]          # rozdělí chybějící texty do dávek tmp_build/i18n/pl/NNN.json ([[id, en], ...])
  (překladatel vytvoří tmp_build/i18n/pl/NNN.out.json = {"id": "překlad", ...})
  python3 tools/i18n.py merge pl NNN [NNN...]    # zkontroluje HTML, odkazy a zástupné znaky a zapíše do content/i18n/pl/<zdroj>.json
  python3 tools/i18n.py status pl                # kolik je přeloženo

Pořadí dávek: nejdřív rozhraní, mapa, kódy a checklist, pak položky mapy, mise a trofeje, hlavní návody, průchody, databáze, zbytek.
"""
import json, os, re, sys, glob
from collections import OrderedDict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRIO = ['ui', 'map', 'db-completion', 'db-cheats', 'clubs', 'persona', 'db-faq', 'db-game', 'changelog', 'map-items',
        'db-missions', 'db-trophies', 'guides-core-zaciname', 'guides-core-penize', 'guides-core-pribeh',
        'guides-walkthrough-ch1-2', 'guides-walkthrough-ch3', 'guides-walkthrough-ch4-5', 'guides-core-mapa',
        'guides-core-vozidla', 'guides-core-zbrane', 'guides-core-policie', 'guides-core-tajemstvi', 'db-vehicles', 'db-weapons',
        'db-characters', 'db-factions', 'db-regions', 'db-places', 'db-collectibles', 'db-animals', 'db-radio', 'db-timeline',
        'db-glossary', 'db-money', 'guides-activities', 'guides-core-novinky', 'guides-howto-a', 'guides-tech', 'guides-gaps',
        'guides-from-videos', 'db-videos', 'db-media']

def words(s): return len(re.sub(r'<[^>]+>', ' ', s).split())
def bdir(lang): return os.path.join(ROOT, 'tmp_build', 'i18n', lang)

def batch(lang, maxw=1500):
    miss = json.load(open(os.path.join(ROOT, 'tmp_build', f'i18n-missing-{lang}.json'), encoding='utf8'))
    by = OrderedDict()
    for m in miss: by.setdefault(m['label'], []).append(m['en'])
    order = [l for l in PRIO if l in by] + [l for l in by if l not in PRIO]
    d = bdir(lang); os.makedirs(d, exist_ok=True)
    for f in glob.glob(os.path.join(d, '[0-9][0-9][0-9].json')): os.remove(f)
    n, cur, cw, out = 0, [], 0, []
    def flush():
        nonlocal n, cur, cw
        if not cur: return
        n += 1; json.dump(cur, open(os.path.join(d, f'{n:03d}.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
        out.append((n, cur[0][2], len(cur), cw)); cur, cw = [], 0
    for label in order:
        for en in by[label]:
            w = words(en)
            if cur and (cw + w > maxw or cur[0][2] != label): flush()
            cur.append([len(cur) + 1, en, label]); cw += w
    flush()
    for n_, label, cnt, w in out: print(f'{n_:03d}  {label:32s} {cnt:4d} textů {w:5d} slov')
    print(f'{len(out)} dávek, {sum(o[3] for o in out)} slov')

TAG = re.compile(r'<(/?)([a-zA-Z0-9]+)([^>]*)>')
def check(en, tr):
    errs = []
    te = [(a, b.lower()) for a, b, _ in TAG.findall(en)]; tt = [(a, b.lower()) for a, b, _ in TAG.findall(tr)]
    if sorted(te) != sorted(tt): errs.append(f'HTML značky se liší: {te} × {tt}')
    he = re.findall(r'href="([^"]*)"', en); ht = re.findall(r'href="([^"]*)"', tr)
    if sorted(he) != sorted(ht): errs.append(f'odkazy se liší: {he} × {ht}')
    for ph in re.findall(r'%[nNLR]|\{n\}|\$\{[^}]+\}', en):
        if ph not in tr: errs.append(f'chybí zástupný znak {ph}')
    if not tr.strip(): errs.append('prázdný překlad')
    ne = re.findall(r'\d[\d,.]*', en); nt = re.findall(r'\d[\d,.]*', tr)
    lost = [x for x in ne if x.rstrip('.,') not in [y.rstrip('.,') for y in nt]]
    return errs, lost

def merge(lang, nums):
    d = bdir(lang); tdir = os.path.join(ROOT, 'content', 'i18n', lang); os.makedirs(tdir, exist_ok=True)
    total = 0; bad = 0
    for num in nums:
        num = f'{int(num):03d}'
        src = json.load(open(os.path.join(d, f'{num}.json'), encoding='utf8'))
        out = {}
        ap = os.path.join(d, f'{num}.auto.json')  # automatické překlady (např. „sada #N“ → „sada nr N“)
        if os.path.exists(ap): out.update(json.load(open(ap, encoding='utf8')))
        out.update(json.load(open(os.path.join(d, f'{num}.out.json'), encoding='utf8')))
        files = {}
        for i, en, label in src:
            tr = out.get(str(i))
            if tr is None: print(f'{num}#{i} CHYBÍ překlad: {en[:70]}'); bad += 1; continue
            errs, lost = check(en, tr)
            if errs: print(f'{num}#{i} ' + '; '.join(errs) + f'\n   EN: {en[:160]}\n   {lang.upper()}: {tr[:160]}'); bad += 1; continue
            if lost: print(f'{num}#{i} pozor, čísla {lost} v překladu nevidím (zkontroluj): {tr[:100]}')
            files.setdefault(label, {})[en] = tr; total += 1
        for label, m in files.items():
            p = os.path.join(tdir, f'{label}.json')
            cur = json.load(open(p, encoding='utf8')) if os.path.exists(p) else {}
            cur.update(m)
            json.dump(cur, open(p, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    print(f'zapsáno {total} překladů, {bad} odmítnuto')
    return bad

def status(lang):
    tdir = os.path.join(ROOT, 'content', 'i18n', lang); n = 0; w = 0
    for p in glob.glob(os.path.join(tdir, '*.json')):
        m = json.load(open(p, encoding='utf8')); n += len(m); w += sum(words(k) for k in m)
    print(f'{lang}: přeloženo {n} textů ({w} anglických slov)')

if __name__ == '__main__':
    cmd, lang = sys.argv[1], sys.argv[2]
    if cmd == 'batch': batch(lang, int(sys.argv[3]) if len(sys.argv) > 3 else 1500)
    elif cmd == 'merge': sys.exit(1 if merge(lang, sys.argv[3:]) else 0)
    elif cmd == 'status': status(lang)
