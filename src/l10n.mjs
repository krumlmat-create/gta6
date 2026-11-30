// Překlady do dalších jazyků jako „překryv“ obsahu.
// Obsah je psaný anglicky a česky ({ en, cs }). Pro další jazyky (např. pl) leží překlady v content/i18n/<jazyk>/*.json
// jako { "anglický text": "překlad" }. Při sestavení se doplní do každého objektu { en, cs } jako pole <jazyk>.
// Co překlad nemá, zůstane anglicky a zapíše se do tmp_build/i18n-missing-<jazyk>.json (podklad pro další dávku překladu).
import fs from 'node:fs';
import path from 'node:path';

export function loadOverlay(root, lang) {
  const dir = path.join(root, 'content/i18n', lang);
  const map = new Map();
  if (!fs.existsSync(dir)) return map;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
    let o;
    try { o = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { throw new Error(`content/i18n/${lang}/${f}: ${e.message}`); }
    for (const [k, v] of Object.entries(o)) if (typeof v === 'string' && v.trim()) map.set(k, v);
  }
  return map;
}

// Doplní překlady do všech objektů { en: … } ve struktuře (na místě). missing = Map anglický text → štítek zdroje (kvůli dávkám překladu).
export function applyOverlay(root, lang, ovl, missing, label = 'ui', seen = new WeakSet()) {
  const miss = (t) => { if (!missing.has(t)) missing.set(t, label); };
  const walk = (o) => {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    if (Array.isArray(o)) { for (const x of o) walk(x); return; }
    if ('en' in o && o[lang] == null) {
      if (typeof o.en === 'string') {
        const v = ovl.get(o.en);
        if (v != null) o[lang] = v; else if (!/[A-Za-z]/.test(o.en)) o[lang] = o.en; else miss(o.en); // bez písmen (čísla, časy) se nepřekládá
      } else if (Array.isArray(o.en) && o.en.every((x) => typeof x === 'string')) {
        const arr = o.en.map((x) => { const v = ovl.get(x); if (v == null && x.trim()) miss(x); return v ?? x; });
        if (o.en.some((x) => ovl.has(x))) o[lang] = arr;
      }
    }
    for (const [k, v] of Object.entries(o)) if (k !== 'en' && k !== lang && v && typeof v === 'object') walk(v);
  };
  walk(root);
}

export function writeMissing(rootDir, lang, missing) {
  const dir = path.join(rootDir, 'tmp_build');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `i18n-missing-${lang}.json`), JSON.stringify([...missing].map(([en, label]) => ({ label, en })), null, 1));
}
