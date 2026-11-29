#!/usr/bin/env python3
"""Vypíše seznam všech návodů do research/titles_index.tsv (kontrola duplicit před přidáním nového článku)."""
import json, glob, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rows = []
for f in sorted(glob.glob(os.path.join(root, 'content/guides/*.json'))):
    d = json.load(open(f, encoding='utf-8'))
    for a in (d if isinstance(d, list) else d.get('articles', [])):
        rows.append(f"{a['id']}\t{a.get('chapter')}\t{a.get('kind', 'guide')}\t{a['title']['en']}\t{a['title'].get('cs', '')}")
open(os.path.join(root, 'research/titles_index.tsv'), 'w', encoding='utf-8').write('id\tchapter\tkind\ttitle_en\ttitle_cs\n' + '\n'.join(rows) + '\n')
print(len(rows), 'návodů v research/titles_index.tsv')
