#!/usr/bin/env python3
"""Automatické překlady opakujících se šablon do polštiny (průchody misí, „sada #N“ apod.).
python3 tools/i18n_auto_pl.py 024 025 …  → tmp_build/i18n/pl/NNN.auto.json"""
import json, re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WHO = {'Jason': 'Jason', 'Lucia': 'Lucia', 'Both': 'oboje', 'varies': 'zależnie od części'}
FIX = {'Objectives': 'Cele', 'Rewards and unlocks': 'Nagrody i odblokowania', 'Fail conditions': 'Warunki porażki', 'Tips': 'Porady',
       'Missable': 'Do przegapienia', 'Choices': 'Wybory', 'Requirements': 'Wymagania', 'How to unlock': 'Jak odblokować'}
RULES = [
    (r'(.+) – GTA 6 mission walkthrough', lambda m: f'{m[1]} – przejście misji w GTA 6'),
    (r'Step-by-step walkthrough of (.+), a Chapter (\d) story mission in GTA 6: objectives, tips, fail conditions and rewards\.',
     lambda m: f'Przejście krok po kroku misji {m[1]} z rozdziału {m[2]} w GTA 6: cele, porady, warunki porażki i nagrody.'),
    (r'Step-by-step walkthrough of (.+) in GTA 6 Chapter (\d): objectives, tips, choices and rewards\.',
     lambda m: f'Przejście krok po kroku misji {m[1]} z rozdziału {m[2]} w GTA 6: cele, porady, wybory i nagrody.'),
    (r'Protagonist: (Jason|Lucia|Both|varies)\. Chapter (\d), mission #(\d+)\.', lambda m: f'Postać: {WHO[m[1]]}. Rozdział {m[2]}, misja nr {m[3]}.'),
    (r'(\d+) min', lambda m: f'{m[1]} min'),
    (r'(.+?) #(\d+)', lambda m: f'{m[1]} nr {m[2]}'),
]
for num in sys.argv[1:]:
    p = os.path.join(ROOT, 'tmp_build', 'i18n', 'pl', f'{int(num):03d}.json')
    b = json.load(open(p, encoding='utf8')); out = {}
    for i, e, l in b:
        if e in FIX: out[str(i)] = FIX[e]; continue
        for rx, fn in RULES:
            m = re.fullmatch(rx, e)
            if m: out[str(i)] = fn(m); break
    json.dump(out, open(p.replace('.json', '.auto.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    print(num, len(b), 'auto', len(out))
