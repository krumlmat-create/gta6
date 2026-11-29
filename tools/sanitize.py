# Odstraní z dat formulace psané z pohledu výzkumníka („v ověřitelných zdrojích jsem nenašel“) a nahradí je neutrálním textem.
import json, glob, re, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EN_PAT = re.compile(r"\b(I could|I couldn|I did not|I didn|sources I|I found|I used|I left|I kept|could not verify)\b", re.I)
CS_PAT = re.compile(r"(se mi nepodařilo|jsem nenašel|jsem nenašla|nepodařilo dohledat|jsem ponechal|jsem použil|jsem vynechal|v ověřitelných zdrojích)", re.I)
NEUTRAL = {'en': "Not confirmed yet – we'll add it once verified.", 'cs': 'Zatím nepotvrzeno – doplníme po ověření.'}
def fix(o):
    if isinstance(o, dict):
        if set(o.keys()) >= {'en', 'cs'} and isinstance(o.get('en'), str):
            bad_en = bool(EN_PAT.search(o['en'])); bad_cs = bool(CS_PAT.search(o.get('cs') or ''))
            if bad_en or bad_cs:
                # odstraň jen věty s meta formulací; když nic nezbude, dej neutrální text
                def strip(s, pat):
                    parts = re.split(r'(?<=[.!?])\s+', s)
                    keep = [p for p in parts if not pat.search(p) and not re.search(r'sources I|I could', p)]
                    return ' '.join(keep).strip()
                en = strip(o['en'], EN_PAT); cs = strip(o.get('cs', ''), CS_PAT)
                if not en or not cs: o['en'], o['cs'] = NEUTRAL['en'], NEUTRAL['cs']
                else: o['en'], o['cs'] = en, cs
                return o, 1
        n = 0
        for k, v in list(o.items()):
            o[k], c = fix(v); n += c
        return o, n
    if isinstance(o, list):
        n = 0
        for i, v in enumerate(o): o[i], c = fix(v); n += c
        return o, n
    return o, 0
total = 0
for f in glob.glob(os.path.join(ROOT, 'content/db/*.json')) + glob.glob(os.path.join(ROOT, 'content/guides/*.json')):
    d = json.load(open(f)); d, n = fix(d)
    if n: json.dump(d, open(f, 'w'), ensure_ascii=False, indent=1); print(os.path.basename(f), n); total += n
print('fixed', total)
