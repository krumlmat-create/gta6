"""
Převod dlaždic oficiální mapy GTA VI (sada „day“ z repozitáře gtadb.org, pojmenování z,y,x.jpg)
na static/tiles/{z}/{x}/{y}.webp pro náš web + manifest existujících dlaždic.

Použití: python3 -I tools/tiles.py <zdroj: …/gtadb.org/maps/tiles/6/day> <cíl: static/tiles>

Souřadnice: úroveň 5 = 1 px na metr, střed (0, 0) ve hře = pixel 16384 ve všech úrovních × 2^(z-5).
Jednolité dlaždice moře (barva 47,144,176 ± 2) se neukládají; klient je pozná z manifestu a vykreslí jen barvu.
"""
import base64, json, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageStat

SEA = (47, 144, 176)


def conv(job):
    src, dst = job
    im = Image.open(src).convert('RGB')
    st = ImageStat.Stat(im)
    if max(st.stddev) < 1.5 and all(abs(m - s) <= 2 for m, s in zip(st.mean, SEA)):
        return None
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, 'WEBP', quality=80, method=4)
    return dst


def main(src_root, dst_root):
    jobs, keys = [], []
    for z in sorted(os.listdir(src_root), key=int):
        for fn in os.listdir(f'{src_root}/{z}'):
            zz, y, x = map(int, fn[:-4].split(','))
            jobs.append((f'{src_root}/{z}/{fn}', f'{dst_root}/{zz}/{x}/{y}.webp')); keys.append((zz, x, y))
    with ProcessPoolExecutor() as ex:
        res = list(ex.map(conv, jobs, chunksize=64))
    have = {}
    for (z, x, y), r in zip(keys, res):
        if r: have.setdefault(z, set()).add((x, y))
    allk = {}
    for z, x, y in keys: allk.setdefault(z, []).append((x, y))
    man = {'sea': '#%02x%02x%02x' % SEA, 'z': {}}
    for z, pts in allk.items():
        x0, x1 = min(p[0] for p in pts), max(p[0] for p in pts); y0, y1 = min(p[1] for p in pts), max(p[1] for p in pts)
        w, h = x1 - x0 + 1, y1 - y0 + 1; bits = bytearray((w * h + 7) // 8)
        for (x, y) in have.get(z, ()):
            i = (y - y0) * w + (x - x0); bits[i >> 3] |= 1 << (i & 7)
        man['z'][str(z)] = {'x0': x0, 'y0': y0, 'w': w, 'h': h, 'b': base64.b64encode(bytes(bits)).decode()}
    with open(f'{dst_root}/manifest.json', 'w') as f: json.dump(man, f, separators=(',', ':'))
    print('tiles kept', sum(len(v) for v in have.values()), 'of', len(keys))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
