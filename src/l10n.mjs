// Překlady do dalších jazyků jako „překryv“ obsahu.
// Obsah je psaný anglicky a česky ({ en, cs }). Pro další jazyky (např. pl) leží překlady v content/i18n/<jazyk>/*.json
// jako { "anglický text": "překlad" }. Při sestavení se doplní do každého objektu { en, cs } jako pole <jazyk>.
// Co překlad nemá, zůstane anglicky a zapíše se do tmp_build/i18n-missing-<jazyk>.json (podklad pro další dávku překladu).
//
// Kontext: soubor se jmenuje podle štítku zdroje (db-game.json, guides-tech.json …). Při doplňování má přednost
// překlad ze souboru téhož štítku, teprve potom společná mapa ze všech souborů. Stejné anglické slovo tak může mít
// v různých částech webu různý překlad („Setting“ = miejsce akcji v datech o hře, ale „ustawienie“ v návodech k menu).
import fs from 'node:fs';
import path from 'node:path';

export function loadOverlay(root, lang) {
  const dir = path.join(root, 'content/i18n', lang);
  const map = new Map();
  map.byLabel = new Map();
  if (!fs.existsSync(dir)) return map;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
    let o;
    try { o = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { throw new Error(`content/i18n/${lang}/${f}: ${e.message}`); }
    const own = new Map();
    for (const [k, v] of Object.entries(o)) if (typeof v === 'string' && v.trim()) { map.set(k, v); own.set(k, v); }
    map.byLabel.set(f.replace(/\.json$/, ''), own);
  }
  return map;
}

// Překlad textu v kontextu štítku: nejdřív vlastní soubor štítku, potom společná mapa.
// xref (volitelné) zaznamená texty převzaté z cizího štítku – kvůli kontrole, jestli překlad sedí i v novém kontextu.
function lookup(ovl, label, text, xref) {
  const own = ovl.byLabel && ovl.byLabel.get(label);
  if (own && own.has(text)) return own.get(text);
  const v = ovl.get(text);
  if (v != null && xref) { const key = label + '\u0000' + text; if (!xref.has(key)) xref.set(key, { label, en: text, tr: v }); }
  return v;
}

// Doplní překlady do všech objektů { en: … } ve struktuře (na místě). missing = Map anglický text → štítek zdroje (kvůli dávkám překladu).
export function applyOverlay(root, lang, ovl, missing, label = 'ui', seen = new WeakSet(), xref = null) {
  const miss = (t) => { if (!missing.has(t)) missing.set(t, label); };
  const walk = (o) => {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    if (Array.isArray(o)) { for (const x of o) walk(x); return; }
    if ('en' in o && o[lang] == null) {
      if (typeof o.en === 'string') {
        const v = lookup(ovl, label, o.en, xref);
        if (v != null) o[lang] = v; else if (!/[A-Za-z]/.test(o.en)) o[lang] = o.en; else miss(o.en); // bez písmen (čísla, časy) se nepřekládá
      } else if (Array.isArray(o.en) && o.en.every((x) => typeof x === 'string')) {
        const arr = o.en.map((x) => { const v = lookup(ovl, label, x, xref); if (v == null && x.trim()) miss(x); return v ?? x; });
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

// Texty, které štítek převzal z cizího souboru (jen krátké – u dlouhých vět je kontext jednoznačný).
export function writeXref(rootDir, lang, xref) {
  const dir = path.join(rootDir, 'tmp_build');
  fs.mkdirSync(dir, { recursive: true });
  const rows = [...xref.values()].filter((x) => x.en.split(/\s+/).length <= 3).map((x) => ({ label: x.label, en: x.en, tr: x.tr }));
  fs.writeFileSync(path.join(dir, `i18n-xref-${lang}.json`), JSON.stringify(rows, null, 1));
}
