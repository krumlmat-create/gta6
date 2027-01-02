// Generátor webu gta6fanpage.com v2 – Node.js bez frameworku, vícejazyčný, data-driven.
// node src/build.mjs            → dist/ (ostrý web)
// PREVIEW=1 node src/build.mjs  → dist-preview/ (relativní odkazy na index.html)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, support, chat, social, verify, indexNow } from './config.mjs';
import { LANGS, T, CH, CHAPTERS, SEG } from './i18n.mjs';
import { heroScene, motif, leonidaMap, clubBoard, leonidaBase, leonida3d, leonidaShape } from './art.mjs';
import { loadMap, AREAS, GROUPS as MAP_GROUPS } from './mapdata.mjs';
import * as CL from './clubs.mjs';
import { PERSONA_IDS, PERSONA_Q } from './persona.mjs';
import { esc, readJson, norm, slugify, writer, typoCs, typoPl, words, uniq } from './lib.mjs';
import { loadOverlay, applyOverlay, writeMissing, writeXref } from './l10n.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PREVIEW = process.env.PREVIEW === '1';
// FLAT=1 (jen s PREVIEW): všechny stránky jako p/<n>.html – náhled do artifactu s krátkými cestami (sestavit 2×, první běh vytvoří mapu)
const FLAT = PREVIEW && process.env.FLAT === '1';
const FLATMAP = FLAT ? readJson(path.join(ROOT, 'tmp_build/flatmap.json')) || {} : {};
const flatFile = (u) => { const n = FLATMAP[u]; return n == null ? null : n === 0 ? 'index.html' : n < 0 ? 'p/x.html' : `p/${n}.html`; };
// artifact unese max. 512 souborů: v náhledu celé EN bez detailů aut a zbraní + CS rozcestníky a kapitoly; zbytek vede na p/x.html
const flatKeep = (p) => { const s = p.split('/').filter(Boolean); if (s[0] === 'cs') return s.length <= 2 || (s.length === 3 && s[1] === SEG.cs.chapter); return s.length < 2 || !['vehicle', 'weapon'].includes(s[0]); };
const VERCEL = !!process.env.VERCEL;
const OUT = path.join(ROOT, PREVIEW ? 'dist-preview' : 'dist');
fs.rmSync(OUT, { recursive: true, force: true });
const write = writer(OUT);

// ================= DATA =================
const dbf = (n) => readJson(path.join(ROOT, 'content/db', n + '.json')) || { items: [] };
const D = {}; for (const n of ['vehicles', 'weapons', 'characters', 'factions', 'regions', 'places', 'animals', 'missions', 'trophies', 'collectibles', 'cheats', 'radio', 'timeline', 'faq', 'glossary', 'videos', 'strangers', 'mysteries', 'rumours', 'standout', 'wildlog', 'codes', 'mapsize', 'wvmissions', 'settings', 'fixes']) D[n] = dbf(n);
D.game = readJson(path.join(ROOT, 'content/db/game.json')) || { facts: [], editions: [], ratings: [] };
const MEDIA = readJson(path.join(ROOT, 'content/db/media-core.json')) || { creators: [], videos: [], communities: [] };
const ITEMS = (n) => D[n].items || [];
const MONEY = (() => { const d = readJson(path.join(ROOT, 'content/db/money.json')); return (Array.isArray(d) ? d : d?.items || []).filter((m) => m && m.id && m.name); })();
const CHANGELOG = (() => { const d = readJson(path.join(ROOT, 'content/changelog.json')); return (Array.isArray(d) ? d : []).filter((c) => c && c.date && c.en).sort((a, b) => b.date.localeCompare(a.date)); })();

// návody
let GUIDES = [];
const gdir = path.join(ROOT, 'content/guides');
for (const f of fs.readdirSync(gdir).filter((x) => x.endsWith('.json')).sort()) {
  let data; try { data = JSON.parse(fs.readFileSync(path.join(gdir, f), 'utf8')); } catch (e) { console.warn('SKIP invalid', f, e.message); continue; }
  for (const a of data.articles || []) {
    if (!a?.id || !a.title?.en || !Array.isArray(a.body)) continue;
    if (!CHAPTERS.includes(a.chapter)) a.chapter = a.kind === 'walkthrough' ? 'pribeh' : 'novinky';
    a._file = f; GUIDES.push(a);
  }
}
GUIDES = uniq(GUIDES, (a) => a.id);
// další jazyky (pl…) z překryvu content/i18n/<jazyk>: doplní se do všech objektů { en, cs }
const XL = LANGS.filter((l) => l !== 'en' && l !== 'cs');
const OVL = {}, MISS = {};
const XREF = {};
for (const l of XL) { OVL[l] = loadOverlay(ROOT, l); MISS[l] = new Map(); XREF[l] = new Map(); }
const overlay = (o, label) => { for (const l of XL) applyOverlay(o, l, OVL[l], MISS[l], label, undefined, XREF[l]); };
for (const [n, d] of Object.entries(D)) overlay(d, 'db-' + n);
overlay(MEDIA, 'db-media'); overlay(MONEY, 'db-money'); overlay(CHANGELOG, 'changelog');
for (const a of GUIDES) overlay(a, 'guides-' + a._file.replace(/\.json$/, ''));
for (const lang of LANGS) { const used = new Set(); for (const a of GUIDES) { let s = a.slug?.[lang] || slugify(a.title[lang] || a.title.en) || a.id; while (used.has(s)) s += '-2'; used.add(s); (a._slug ||= {})[lang] = s; } }
for (const a of GUIDES) if (a.id === CL.GUIDE_IDS.guide) a._hub = 'clubs'; // návod o klubech vede na sekci Striptýzové kluby (jedna adresa pro téma)
const WALK = {}; for (const a of GUIDES) { const mid = a.missionId || (a.kind === 'walkthrough' && a.id.startsWith('mission-') ? a.id.slice(8) : null); if (mid) WALK[mid] = a; }
const missionOrder = ITEMS('missions').slice().sort((a, b) => (a.chapter - b.chapter) || (a.order - b.order));
for (const a of GUIDES) if (a.kind === 'walkthrough') { const m = missionOrder.find((x) => WALK[x.id] === a); a._order = m ? m.chapter * 1000 + m.order : 99999; }
// spoilerová kapitola: u průchodů podle mise, jinak nejvyšší zmíněná kapitola v textu (bez zmínky = až po dohrání)
for (const a of GUIDES) if (a.spoiler) { if (a.kind === 'walkthrough' && a._order < 99999) a._spch = Math.floor(a._order / 1000); else { const m = [...JSON.stringify([a.title.en, a.summary?.en, a.body]).matchAll(/[Cc]hapter (\d)/g)].map((x) => +x[1]).filter((n) => n >= 1 && n <= 5); a._spch = a.spoilerChapter || (m.length ? Math.max(...m) : 6); } }
// perex bez spoilerů: průchody misemi se spoilerem, jejichž perex popisuje děj, dostanou ve veřejných místech (perex, meta, karty, hledání) obecný popis; původní perex se ukáže až za spoilerovým štítem
for (const a of GUIDES) if (a.spoiler && a.kind === 'walkthrough' && !/^Step-by-step walkthrough of /.test(a.summary?.en || '')) { const m = missionOrder.find((x) => WALK[x.id] === a); if (m) a._teaser = { name: m.name, ch: m.chapter }; }
// pořadí: kapitoly podle menu, ve kapitole nejdřív bez spoilerů, jinak pořadí v souborech
GUIDES.forEach((a, i) => (a._i = i));
GUIDES.sort((a, b) => CHAPTERS.indexOf(a.chapter) - CHAPTERS.indexOf(b.chapter) || (a.spoiler ? 1 : 0) - (b.spoiler ? 1 : 0) || a._i - b._i);

const MAPD = loadMap();
const RUM_GUIDE = new Map(); for (const x of ITEMS('rumours')) if (x.guide && !RUM_GUIDE.has(x.guide)) RUM_GUIDE.set(x.guide, x.id); // návod → první tvrzení na stránce Fámy a fakta
const SETX_GUIDE = new Set([...ITEMS('settings').map((i) => i.guide).filter(Boolean), 'gta-6-settings-menu-guide-every-tab', 'best-gta-6-settings-to-change-right-away', 'best-aim-settings-in-gta-6-targeting-modes', 'vid-settings-checklist-from-three-videos', 'gta-6-ps5-vs-ps5-pro-vs-xbox-series-x-vs-series-s']); // návody o nastavení → tlačítko na poradce nastavení
const FIX_GUIDE = new Set([...(D.fixes.symptoms || []).map((x) => x.guide), 'gta-6-error-codes-ps5-xbox-what-they-mean', 'gta-6-patch-history-and-official-patch-notes']); // návody o potížích → tlačítko na poradce při potížích
const CODE_GUIDE = new Set(ITEMS('codes').map((c) => c.guide)); // návody s kódem → odkaz na trezor kódů
const MYS_GUIDE = new Map(); for (const m of ITEMS('mysteries')) if (!MYS_GUIDE.has(m.guide)) MYS_GUIDE.set(m.guide, m.id); // návod → první případ na nástěnce záhad
const TILEV = '1'; // verze dlaždic oficiální mapy (static/tiles); změnit při nové sadě dlaždic
const QHUB = (dbf('questions').items || []).filter((q) => q && q.id && q.q && Array.isArray(q.links)); overlay(QHUB, 'db-questions'); // rozcestník „Co chceš udělat?“ (content/db/questions.json)
const COMP = dbf('completion'); overlay(MAPD.layers, 'map'); overlay([MAPD.presets, MAPD.groups], 'map'); overlay(COMP, 'db-completion'); overlay(Object.fromEntries(Object.entries(CL)), 'clubs'); overlay(PERSONA_Q, 'persona'); overlay(MAPD, 'map-items'); // checklist na 100 %: požadavky, váhy (content/db/completion.json) // interaktivní mapa: oblasti, vrstvy, položky (content/map)
const IG = social?.instagram ? `https://www.instagram.com/${String(social.instagram).trim().replace(/^@/, '').replace(/\/+$/, '')}/` : null;
const VIDEOS = uniq([...(MEDIA.videos || []), ...ITEMS('videos')].filter((v) => /^[A-Za-z0-9_-]{11}$/.test(v.youtubeId || '')), (v) => v.youtubeId);
const DBCOUNT = ['vehicles', 'weapons', 'characters', 'factions', 'regions', 'places', 'animals', 'missions', 'trophies', 'collectibles', 'cheats', 'radio', 'faq', 'glossary'].reduce((s, n) => s + ITEMS(n).length, 0);
const daysOut = Math.max(0, Math.floor((new Date(site.updated + 'T12:00:00') - new Date(site.releaseDate + 'T12:00:00')) / 864e5));
const CH_PAL = { zaciname: 'sun', penize: 'orange', pribeh: 'pink', mapa: 'teal', vozidla: 'violet', zbrane: 'rust', policie: 'blue', tajemstvi: 'pink', aktivity: 'green', postava: 'orange', technika: 'blue', novinky: 'violet' };

const ICONS = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16.5 16.5 21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  theme: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 8h6M9 12h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 12l3 3 5-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V8z" fill="currentColor"/></svg>',
  rd: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9.5" cy="13" r="1.2" fill="currentColor"/><circle cx="14.5" cy="13" r="1.2" fill="currentColor"/><path d="M12 6l1.5-3 3.5 1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.5-4A8 8 0 1 1 8 18.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  tools: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6a4 4 0 0 0 5 5l-8 8a2.8 2.8 0 0 1-4-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
};
Object.assign(ICONS, {
  bsky: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.3 4.7C8.6 6.4 11 9.9 12 11.9c1-2 3.4-5.5 5.7-7.2 1.6-1.2 4.3-2.2 4.3.9 0 .6-.4 5.2-.6 5.9-.7 2.6-3.3 3.2-5.6 2.8 4 .7 5 2.9 2.8 5.2-4.2 4.3-6-1.1-6.5-2.5l-.1-.4-.1.4c-.5 1.4-2.3 6.8-6.5 2.5-2.2-2.3-1.2-4.5 2.8-5.2-2.3.4-4.9-.2-5.6-2.8C2.4 10.6 2 6 2 5.4c0-3.1 2.7-2.1 4.3-.7z" fill="currentColor"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/></svg>',
});
const TOOL_ICO = { tier: '<svg viewBox="0 0 24 24"><path d="M3 4h4v4H3zM9 5h12v2H9zM3 10h4v4H3zM9 11h9v2H9zM3 16h4v4H3zM9 17h6v2H9z" fill="currentColor"/></svg>', wvars: '<svg viewBox="0 0 24 24"><path d="M2 8h15v4H11l-1 1H8l1 5H4l-1-5H2zM17 9h5v2h-5z" fill="currentColor"/></svg>', hundred: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 12.5l2.6 2.6L16.5 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>', compare: '<svg viewBox="0 0 24 24"><path d="M4 18V9M10 18V5M16 18v-7M22 18H2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>', tracker: ICONS.check, quiz: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>', map: '<svg viewBox="0 0 24 24"><path d="M9 4l-5 2v14l5-2 6 2 5-2V4l-5 2z M9 4v14M15 6v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>', search: ICONS.search, chat: ICONS.chat };
Object.assign(TOOL_ICO, {
  reallife: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="13" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 19h12V9" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M6 12l3-3 2 2 2-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  fixes: '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3.5 17.3a1.8 1.8 0 0 0 2.5 2.5l5.8-5.8a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.3-.5-.5-2.3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  setx: '<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="12.5" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 20.5h8M12 16.5v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M6.5 13V9.5M10 13V7.5M13.5 13v-2M17 13V8.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  best: '<svg viewBox="0 0 24 24"><path d="M2 21h20M4 21v-6h5v6M9 21V10h6v11M15 21v-8h5v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 3l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 9l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z" fill="currentColor"/></svg>',
  race: '<svg viewBox="0 0 24 24"><path d="M4 21V4M4 4h14l-2.5 4L18 12H4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M8 4v8M12 4v8" stroke="currentColor" stroke-width="1.4" opacity=".6"/></svg>',
  money: '<svg viewBox="0 0 24 24"><path d="M12 3v18M16.5 7.5c-.8-1.3-2.4-2-4.5-2-2.6 0-4.3 1.3-4.3 3.1 0 4.4 9 2.3 9 6.8 0 1.9-1.8 3.1-4.7 3.1-2.2 0-3.9-.8-4.8-2.3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>',
  persona: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>',
  trailers: '<svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/></svg>',
  cast: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>',
  clubs: '<svg viewBox="0 0 24 24"><path d="M4 4h16l-8 9zM12 13v7M8 20h8" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/><path d="M15.5 4l2.5-2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  whatsnew: '<svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M19 16v4M17 18h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
});

// ================= RENDER PO JAZYCÍCH =================
const PAGES = [];
const SEARCH = {};
for (const lang of LANGS) {
  const t = T[lang], S = SEG[lang], C = CH[lang];
  const ovx = (o) => { if (!OVL[lang] || typeof o.en !== 'string') return undefined; if (!/[A-Za-z]/.test(o.en)) return o.en; const v = OVL[lang].byLabel?.get('ui')?.get(o.en) ?? OVL[lang].get(o.en); if (v == null && o.en.trim() && !MISS[lang].has(o.en)) MISS[lang].set(o.en, 'ui'); return v; };
  const tx = (o) => (o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? ovx(o) ?? o.en ?? ''));
  const base = lang === LANGS[0] ? '/' : `/${lang}/`;
  const P = {
    home: base, guides: `${base}${S.guides}/`, chapter: (id) => `${base}${S.chapter}/${C[id][2]}/`, guide: (a) => (a._hub ? P[a._hub] : `${base}${S.guide}/${a._slug[lang]}/`),
    strangers: `${base}${S.strangers}/`, mysteries: `${base}${S.mysteries}/`, codes: `${base}${S.codes}/`, rumours: `${base}${S.rumours}/`, missions: `${base}${S.missions}/`, vehicles: `${base}${S.vehicles}/`, vehicle: (id) => `${base}${S.vehicle}/${id}/`, weapons: `${base}${S.weapons}/`, weapon: (id) => `${base}${S.weapon}/${id}/`,
    characters: `${base}${S.characters}/`, character: (id) => `${base}${S.character}/${id}/`, factions: `${base}${S.factions}/`, map: `${base}${S.map}/`, region: (id) => `${base}${S.region}/${id}/`,
    wildlife: `${base}${S.wildlife}/`, trophies: `${base}${S.trophies}/`, collectibles: `${base}${S.collectibles}/`, cheats: `${base}${S.cheats}/`, radio: `${base}${S.radio}/`, timeline: `${base}${S.timeline}/`,
    game: `${base}${S.game}/`, faq: `${base}${S.faq}/`, glossary: `${base}${S.glossary}/`, compare: `${base}${S.compare}/`, quiz: `${base}${S.quiz}/`, tracker: `${base}${S.tracker}/`, search: `${base}${S.search}/`,
    videos: `${base}${S.videos}/`, creators: `${base}${S.creators}/`, support: `${base}${S.support}/`, about: `${base}${S.about}/`, privacy: `${base}${S.privacy}/`,
    money: `${base}${S.money}/`, cast: `${base}${S.cast}/`, trailers: `${base}${S.trailers}/`, persona: `${base}${S.persona}/`, whatsnew: `${base}${S.whatsnew}/`,
    mapsize: `${base}${S.mapsize}/`, standout: `${base}${S.standout}/`, fastest: `${base}${S.fastest}/`, best: `${base}${S.best}/`, tier: `${base}${S.tier}/`, setx: `${base}${S.setx}/`, fixes: `${base}${S.fixes}/`, reallife: `${base}${S.reallife}/`, clubs: `${base}${S.clubs}/`, club: (id) => `${base}${S.clubs}/${id}/`, hundred: `${base}${S.hundred}/`, wvars: `${base}${S.wvars}/`,
  };
  const PL = Object.fromEntries(LANGS.map((l) => [l, l])); void PL;
  const altOf = (fn) => Object.fromEntries(LANGS.map((l) => { try { return [l, fn(l)]; } catch { return [l, null]; } }).filter(([, u]) => u));
  const OTHER = (l) => { const b = l === LANGS[0] ? '/' : `/${l}/`; const s = SEG[l], c = CH[l]; return { home: b, guides: `${b}${s.guides}/`, chapter: (id) => `${b}${s.chapter}/${c[id][2]}/`, guide: (a) => `${b}${s.guide}/${a._slug[l]}/`, seg: (k, id) => `${b}${s[k]}/${id ? id + '/' : ''}` }; };
  const altSeg = (k, id) => altOf((l) => OTHER(l).seg(k, id));
  let depth = 0;
  const RM = '@@ROOT@@/'; // náhled: kořen webu; page() ho nahradí relativní cestou podle hloubky stránky
  const rel = () => RM;
  const fin = (html) => (PREVIEW ? html.split(RM).join(depth ? '../'.repeat(depth) : './') : html);
  const href = (u) => { if (!u || /^(https?:|mailto:|#)/.test(u)) return u; if (!PREVIEW) return u; const [p, h] = u.split('#'); if (FLAT && flatFile(p)) return rel() + flatFile(p) + (h ? '#' + h : ''); let r = p.replace(/^\//, ''); if (r === '' || r.endsWith('/')) r += 'index.html'; return rel() + r + (h ? '#' + h : ''); };
  const asset = (u) => (PREVIEW ? rel() + u.replace(/^\//, '') : u);
  const clsN = (c) => (t.vcls && t.vcls[c]) || c;
  const fmtDate = (iso) => { if (!iso) return ''; const d = new Date(iso + 'T12:00:00'); return t.fmt(d.getDate(), d.getMonth(), d.getFullYear(), t.months); };
  const abs = (u) => site.url.replace(/\/$/, '') + u;
  const SI = []; SEARCH[lang] = SI;
  const fu = (u) => { if (!FLAT || !u) return u; const [p, h] = u.split('#'); const f = flatFile(p); return f ? '/' + f + (h ? '#' + h : '') : u; };
  const addS = (o) => SI.push(FLAT ? { ...o, u: fu(o.u) } : o);

  // ---------- komponenty ----------
  const badge = (st) => st === 'confirmed' ? `<span class="badge b-ok" title="${esc(t.verifiedT)}">${t.verified}</span>` : `<span class="badge b-rep" title="${esc(t.reportedT)}">${t.reported}</span>`;
  // rozcestník otázek: g:<návod> nebo p:<stránka>; spoilerové návody se nevypisují
  // „Mapový stůl“ na stránkách návodů, které mají vrstvu mapy: vlastní schematická Leonida (art.mjs) nakloněná v CSS 3D,
  // na ní sloupce podle počtu míst v oblasti. Bez WebGL, bez knihovny; v rovině (2D) při prefers-reduced-motion. Odkazy vedou na stránky vrstev.
  const lyrU = (l) => `${lang === LANGS[0] ? '/' : `/${lang}/`}${SEG[lang].map}/${l.slug[lang]}/`;
  let lbSvg = ''; const LB_SVG = () => lbSvg || (lbSvg = leonidaBase({}, MAPD.counties).replace(/\n\s*/g, '\n'));
  const mapTable = (ls, ttl, hh, only) => {
    const L3 = t.mt3; const gt = (ttl || '').toLowerCase(); const pos = (l) => { const k = gt.indexOf((l.name.en || '').toLowerCase().split(/[ &]/)[0].replace(/s$/, '')); return k < 0 ? 999 : k; }; const data = ls.map((l) => { const by = {}; for (const it of MAPD.items) if (it.layer === l.id && it.area && MAPD.areas[it.area]) by[it.area] = (by[it.area] || 0) + 1; return { l, by, n: Object.values(by).reduce((a, b) => a + b, 0) }; }).filter((d) => d.n).sort((x, y) => (pos(x.l) - pos(y.l)) || y.n - x.n);
    if (!data.length) return '';
    const pins = (d, i) => { const max = Math.max(...Object.values(d.by)); const top3 = new Set(); for (const [id, n] of Object.entries(d.by).filter((x) => (!only || only.has(x[0])) && x[1] > 1).sort((a, b) => b[1] - a[1])) { if (top3.size >= 3) break; const A = MAPD.areas[id]; if ([...top3].every((k) => Math.hypot(MAPD.areas[k][2] - A[2], MAPD.areas[k][3] - A[3]) > 170)) top3.add(id); } return `<div class="mt3__set" data-mt3-set="${i}"${i ? ' hidden' : ''}>${Object.entries(d.by).sort((a, b) => MAPD.areas[a[0]][3] - MAPD.areas[b[0]][3]).map(([id, n]) => { const a = MAPD.areas[id]; const h = Math.round(14 + Math.sqrt(n / Math.max(max, 8)) * 112); return `<a class="mt3__pin mt3__pin--${a[1]}${a[4] === 1 ? ' is-county' : ''}${top3.has(id) ? ' is-top' : ''}${only && !only.has(id) ? ' is-dim' : ''}" href="${href(lyrU(d.l) + '#a-' + id)}" style="--x:${(a[2] / 10).toFixed(1)}%;--y:${(a[3] / 15).toFixed(2)}%;--h:${h}px" aria-label="${esc(L3.pin(a[0], n, tx(d.l.name)))}"><span class="mt3__bar" aria-hidden="true"><i></i><i></i></span><span class="mt3__lbl" aria-hidden="true"><b>${n}</b><span> ${esc(a[0])}</span></span></a>`; }).join('')}</div>`; };
    const tops = (d, i) => `<ol class="mt3__top" data-mt3-set="${i}"${i ? ' hidden' : ''}>${Object.entries(d.by).filter((x) => !only || only.has(x[0])).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, n]) => `<li><a href="${href(lyrU(d.l) + '#a-' + id)}">${esc(MAPD.areas[id][0])}</a><b>${n}</b></li>`).join('')}</ol>`;
    const acts = (d, i) => `<p class="mt3__acts" data-mt3-set="${i}"${i ? ' hidden' : ''}><a class="btn btn--hot btn--sm" href="${href(lyrU(d.l))}">${esc(L3.open)} →</a> <a class="btn btn--ghost btn--sm" href="${href(lyrU(d.l) + '#v=3d')}">${esc(L3.open3d)}</a></p>`;
    return `<section class="mt3" data-mt3 aria-labelledby="mt3-h"><div class="mt3__head"><h2 id="mt3-h">${esc(hh || L3.h)}</h2>${data.length > 1 ? `<div class="mt3__tabs" role="group" aria-label="${esc(L3.layers)}">${data.map((d, i) => `<button type="button" class="chip" data-mt3-tab="${i}" aria-pressed="${i ? 'false' : 'true'}">${esc(tx(d.l.name))} <small>${only ? Object.keys(d.by).filter((k) => only.has(k)).reduce((n, k) => n + d.by[k], 0) : d.n}</small></button>`).join('')}</div>` : ''}</div>
<div class="mt3__grid"><div class="mt3__stage" data-mt3-stage tabindex="0" role="group" aria-label="${esc(L3.stage)}"><div class="mt3__plane">${LB_SVG()}${data.map(pins).join('')}</div>
<div class="mt3__ctl"><button type="button" class="iconbtn" data-mt3-rot="-1" aria-label="${esc(L3.left)}">↺</button><button type="button" class="chip" data-mt3-flat aria-pressed="false">${esc(L3.flat)}</button><button type="button" class="iconbtn" data-mt3-rot="1" aria-label="${esc(L3.right)}">↻</button></div></div>
<div class="mt3__side">${data.map((d, i) => { const ks = Object.keys(d.by).filter((k) => !only || only.has(k)); return `<p class="mt3__sum" data-mt3-set="${i}"${i ? ' hidden' : ''}>${esc(L3.lead(ks.reduce((n, k) => n + d.by[k], 0), ks.length, tx(d.l.name)))}</p>`; }).join('')}<h3>${esc(L3.top)}</h3>${data.map(tops).join('')}${data.map(acts).join('')}<p class="mt3__hint">${esc(L3.hint)}</p></div></div></section>`;
  };
  // „Kdo kde působí“: postavy a frakce jako figurky na mapovém stole (CSS 3D, sdílí ovládání data-mt3 ze site.js).
  // Oblast se bere z pole region (postavy) a area (frakce); celostátní a nejasné skončí u štítku „Po celé Leonidě“ v moři.
  const whoTable = (first) => {
    const W = t.who3, A = MAPD.areas, ST = 'statewide';
    const REG = { 'Leonida Keys': 'key-lento', 'Vice City': 'downtown', 'Kelly County': 'kelly-county', 'Lummox County': 'lummox-county', 'Mariana County': 'mariana-county', 'Leonard County': 'leonard-county' };
    const nm = Object.entries(A).map(([id, a]) => [id, a[0].toLowerCase(), a[4]]);
    const spot = (txt) => { const s = String(txt || '').toLowerCase().trim(); if (REG[txt] && A[REG[txt]]) return REG[txt]; if (!s || s === 'leonida' || /statewide|across|coasts/.test(s) || (s.match(/,/g) || []).length >= 3) return ST; const hit = nm.filter(([, n]) => s.includes(n)).sort((a, b) => b[2] - a[2] || b[1].length - a[1].length); if (hit.length) return hit[0][0]; if (s.includes('vice city')) return 'downtown'; if (s.includes('keys')) return 'key-lento'; return ST; };
    const pt = (id) => (id === ST ? [W.state, 'state', 105, 1275] : [id === 'downtown' ? 'Vice City' : A[id][0], A[id][1], A[id][2], A[id][3]]);
    const ppl = ITEMS('characters').map((c) => ({ n: c.name, u: P.character(c.id), sp: c.spoiler ? 6 : 0, s: spot(c.region), g: c.missionGiver === true, r: tx(c.role) }));
    const fx = (ty) => ITEMS('factions').filter((f) => ty.includes(f.type)).map((f) => ({ n: f.name, u: P.factions + '#' + f.id, sp: f.spoiler ? 6 : 0, s: spot(tx(f.area)), g: false, r: tx(f.area), law: f.type === 'law' }));
    const sets = [['people', ppl], ['gang', fx(['gang'])], ['law', fx(['law'])], ['other', fx(['business', 'other'])]].filter((x) => x[1].length);
    const fi = Math.max(0, sets.findIndex((x) => x[0] === first));
    const grp = (items) => { const by = {}; for (const it of items) (by[it.s] = by[it.s] || []).push(it); return Object.entries(by).sort((a, b) => (a[0] === ST) - (b[0] === ST) || b[1].length - a[1].length); };
    const hid = (i) => (i === fi ? '' : ' hidden');
    const stage = sets.map(([k, items], i) => `<div class="mt3__set" data-mt3-set="${i}"${hid(i)}>${grp(items).sort((a, b) => pt(a[0])[3] - pt(b[0])[3]).map(([id, its]) => { const [an, kind, x, y] = pt(id); return `<div class="wt3__spot wt3__spot--${kind}" style="--x:${(x / 10).toFixed(1)}%;--y:${(y / 15).toFixed(2)}%"><span class="wt3__place" aria-hidden="true">${esc(an)} <b>${its.length}</b></span>${its.map((it, j) => { const a = j * 2.39996, r = j ? 8.5 * Math.sqrt(j) + 4 : 0; return `<a class="wt3__tok${it.law ? ' is-law' : ''}${it.g ? ' is-giver' : ''}" href="${href(it.u)}" style="--i:${j};--dx:${(Math.cos(a) * r).toFixed(1)}px;--dy:${(Math.sin(a) * r * 0.8).toFixed(1)}px"${it.sp ? ` data-sp="${it.sp}"` : ''} aria-label="${esc(W.tok(it.n, an))}"><span class="wt3__av" aria-hidden="true">${esc(initials(it.n))}</span><span class="wt3__nm" aria-hidden="true">${esc(it.n)}</span></a>`; }).join('')}</div>`; }).join('')}</div>`).join('');
    const side = sets.map(([k, items], i) => { const g = grp(items); return `<div data-mt3-set="${i}"${hid(i)}><p class="mt3__sum">${esc(W.lead(items.length, g.filter((x) => x[0] !== ST).length, W.tabs[k]))}</p><ol class="wt3__list">${g.map(([id, its]) => `<li><b>${esc(pt(id)[0])}</b><span>${its.map((it) => `<a href="${href(it.u)}"${it.sp ? ` data-sp="${it.sp}"` : ''}>${esc(it.n)}${it.g ? ' <span aria-label="' + esc(W.giver) + '">★</span>' : ''}</a>`).join('')}</span></li>`).join('')}</ol></div>`; }).join('');
    return `<section class="mt3 wt3" data-mt3 aria-labelledby="wt3-h"><div class="mt3__head"><h2 id="wt3-h">${esc(W.h)}</h2><div class="mt3__tabs" role="group" aria-label="${esc(W.tabsL)}">${sets.map(([k, items], i) => `<button type="button" class="chip" data-mt3-tab="${i}" aria-pressed="${i === fi}">${esc(W.tabs[k])} <small>${items.length}</small></button>`).join('')}</div></div>
<div class="mt3__grid"><div class="mt3__stage" data-mt3-stage tabindex="0" role="group" aria-label="${esc(W.stage)}"><div class="mt3__plane">${LB_SVG()}${stage}</div>
<div class="mt3__ctl"><button type="button" class="iconbtn" data-mt3-rot="-1" aria-label="${esc(t.mt3.left)}">↺</button><button type="button" class="chip" data-mt3-flat aria-pressed="false">${esc(t.mt3.flat)}</button><button type="button" class="iconbtn" data-mt3-rot="1" aria-label="${esc(t.mt3.right)}">↻</button></div></div>
<div class="mt3__side">${side}<p class="mt3__hint">${esc(W.hint)}</p></div></div></section>`;
  };
  const GUIDE_LAYERS = {}; for (const l of MAPD.layers) if (l.guide) (GUIDE_LAYERS[l.guide] = GUIDE_LAYERS[l.guide] || []).push(l);
  const qLinks = (q) => q.links.map((x) => { const [k, id] = String(x).split(':'); if (k === 'm') { const ls = id.split(',').map((m) => MAPD.layers.find((l) => l.id === m)).filter(Boolean); if (!ls.length) { if (lang === LANGS[0]) console.warn('QHUB: chybí vrstva mapy', id); return null; } const u = ls.length === 1 ? `${lang === LANGS[0] ? '/' : `/${lang}/`}${SEG[lang].map}/${ls[0].slug[lang]}/` : P.map + '#l=' + ls.map((l) => l.id).join(','); return [u, ls.map((l) => tx(l.name)).join(' + '), 2]; } if (k === 'g') { const a = GUIDES.find((g) => g.id === id); if (!a) { if (lang === LANGS[0]) console.warn('QHUB: chybí návod', id); return null; } return a.spoiler ? null : [P.guide(a), tx(a.title), 0]; } const u = typeof P[id] === 'string' ? P[id] : null; if (!u) { if (lang === LANGS[0]) console.warn('QHUB: chybí stránka', id); return null; } return [u, t.dbNames[id === 'fastest' ? 'race' : id] || id, 1]; }).filter(Boolean);
  const qhub = () => QHUB.length ? `<section class="band band--tight" id="questions"><div class="wrap"><div class="sec-head"><div><h2 class="h-sec" style="font-size:28px">${esc(t.qhub.h)}</h2><p class="lead" style="margin:6px 0 0">${esc(t.qhub.lead)}</p></div></div><div class="qhub" data-qhub>${QHUB.map((q) => { const ls = qLinks(q); return `<details class="qhub__q" id="q-${esc(q.id)}" name="qhub"><summary><span class="qhub__ico" aria-hidden="true">${TOOL_ICO[q.ico] || TOOL_ICO.search}</span><span class="qhub__t">${esc(tx(q.q))}</span><span class="qhub__n" aria-label="${esc(t.qhub.n(ls.length))}">${ls.length}</span></summary><div class="qhub__p"><p>${esc(tx(q.a))}</p><ol class="qhub__l">${ls.map(([u, l, tool], j) => `<li style="--j:${j}"><a href="${href(u)}"${tool ? ' class="is-tool"' : ''}>${tool ? `<small>${esc(tool === 2 ? t.qhub.map : t.qhub.tool)}</small>` : ''}${esc(l)}</a></li>`).join('')}</ol></div></details>`; }).join('')}</div></div></section>` : '';
  const pubSum = (a) => (a.teaser ? tx(a.teaser) : a._teaser ? t.walkTeaser(a._teaser.name, a._teaser.ch) : tx(a.summary));
  const gcard = (a) => `<a class="g" href="${href(P.guide(a))}" data-row data-chapter="${a.chapter}" data-kind="${a.kind || 'guide'}"${a.spoiler ? ` data-sp="${spCh(a)}"` : ''} data-text="${esc(norm(tx(a.title) + ' ' + pubSum(a) + ' ' + (a.tags || []).join(' ')))}"><span class="g__meta"><span class="g__ch">${esc(C[a.chapter][0])}</span><span class="badge b-kind">${esc(t.kinds[a.kind] || t.kinds.guide)}</span>${a.spoiler ? `<span class="badge b-spoil">${t.spoiler}</span>` : ''}${badge(a.status)}</span><span class="g__t">${esc(tx(a.title))}</span><span class="g__s">${esc(pubSum(a))}</span></a>`;
  const yt = (v, cls = '') => {
    const inner = `<img src="https://i.ytimg.com/vi/${esc(v.youtubeId)}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360" onerror="this.remove()"><span class="vid__btn" aria-hidden="true"></span>`;
    const play = PREVIEW ? `<a class="vid__play" href="https://www.youtube.com/watch?v=${esc(v.youtubeId)}" target="_blank" rel="noopener" aria-label="YouTube: ${esc(v.title)}">${inner}</a>` : `<button class="vid__play" type="button" data-yt="${esc(v.youtubeId)}" aria-label="▶ ${esc(v.title)}">${inner}</button>`;
    return `<figure class="vid ${cls}" data-row data-topic="${esc(v.topic || '')}" data-lang="${esc(v.lang || '')}" data-text="${esc(norm((v.title || '') + ' ' + (v.creator || '')))}">${play}<figcaption><b>${esc(v.title)}</b><span>${esc(v.creator || '')}${v.summary ? ' · ' + esc(tx(v.summary)) : ''}</span></figcaption></figure>`;
  };
  const hid = (s) => 's-' + slugify(s, 6);
  const block = (b) => {
    switch (b.type) {
      case 'p': return `<p>${esc(tx(b.text))}</p>`;
      case 'h': return `<h2 id="${hid(tx(b.text))}">${esc(tx(b.text))}</h2>`;
      case 'steps': return `<ol class="steps">${(b.items || []).map((i) => `<li>${esc(tx(i))}</li>`).join('')}</ol>`;
      case 'list': return `<ul>${(b.items || []).map((i) => `<li>${esc(tx(i))}</li>`).join('')}</ul>`;
      case 'tip': return `<aside class="note"><strong>${t.tip}</strong><p>${esc(tx(b.text))}</p></aside>`;
      case 'warn': return `<aside class="note note--warn"><strong>${t.warn}</strong><p>${esc(tx(b.text))}</p></aside>`;
      case 'table': {
        const hd = (b.head || []).map((h) => tx(h));
        // a cell holding a guide id (English slug) becomes a link to that guide in the current language
        const cell = (c) => { const k = typeof c === 'string' ? c : c && c.en; const g = typeof k === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+){2,}$/.test(k) ? GUIDES.find((x) => x.id === k) : null; return g ? `<a href="${href(P.guide(g))}">${esc(tx(g.title))}</a>` : esc(tx(c)); };
        return `<div class="tbl${hd.length >= 3 ? ' tbl--stack' : ''}"><table><thead><tr>${hd.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${(b.rows || []).map((r) => `<tr>${r.map((c, i) => `<td${hd[i] ? ` data-label="${esc(hd[i])}"` : ''}>${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      }
      case 'video': return /^[A-Za-z0-9_-]{11}$/.test(b.youtubeId || '') ? yt({ youtubeId: b.youtubeId, title: b.title || 'Video', creator: b.creator }) : '';
      default: return b.text ? `<p>${esc(tx(b.text))}</p>` : '';
    }
  };
  const statbar = (v) => (v == null ? '<td data-v="-1"><span style="color:var(--ink-3)">–</span></td>' : `<td data-v="${v}"><div class="bar"><i style="width:${v * 9}px"></i><span>${v}</span></div></td>`);
  const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="${href(P.home)}">${t.home}</a>${items.map(([u, l]) => `<span aria-hidden="true">/</span>${u ? `<a href="${href(u)}">${esc(l)}</a>` : `<span>${esc(l)}</span>`}`).join('')}</nav>`;
  const ldCrumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [[P.home, t.home], ...items].map(([u, n], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: abs(u) })) });
  const srcList = (srcs) => { const arr = (srcs || []).map((s) => typeof s === 'string' ? { url: s } : s).filter((s) => s && s.url); if (!arr.length) return ''; return `<section class="box"><h2>${t.sources}</h2><ul class="srcs">${arr.slice(0, 12).map((s) => { let h = s.url; try { h = new URL(s.url).hostname.replace(/^www\./, ''); } catch {} return `<li><a href="${esc(s.url)}" rel="nofollow noopener" target="_blank">${esc(s.title || h)}</a></li>`; }).join('')}</ul><p class="srcs__how"><a href="${href(P.about)}">${esc(t.howVerify)} →</a></p></section>`; };
  const pageHead = (title, lead, cr, extra = '') => `<section class="page-head"><div class="wrap">${crumbs(cr)}<h1 class="h-page">${esc(title)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}${extra}</div></section>`;
  const spCh = (a) => (a.spoiler ? a._spch || 6 : 0);
  const spSwitch = `<label class="spsel"><span>${esc(t.spProgLabel)}</span><select class="finput" data-sp-prog aria-label="${esc(t.spProgLabel)}">${t.spProg.map((l, i) => `<option value="${i}">${esc(l)}</option>`).join('')}</select></label>`;
  const spGate = (n) => `<div class="spoiler-gate"><div class="spoiler-gate__box"><b>${esc(t.spGate(n))}</b><small>${esc(t.spGateHint)}</small><span class="spoiler-gate__acts"><button class="btn btn--hot" type="button">${t.showSpoilers}</button><button class="btn btn--ghost btn--sm" type="button" data-sp-set="${n}">${esc(t.spRemember(n))}</button></span></div></div>`;
  // hratelná postava mise: štítek a hodnota filtru (Jason / Lucia / obě)
  const whoKey = (m) => (m.protagonist === 'Jason' ? 'jason' : m.protagonist === 'Lucia' ? 'lucia' : m.protagonist === 'Both' ? 'both' : '');
  const whoBadge = (m) => { const k = whoKey(m); return k ? `<span class="badge who who--${k}">${esc(k === 'jason' ? t.whoJ : k === 'lucia' ? t.whoL : t.whoB)}</span>` : ''; };
  const filterBar = (opts = {}) => `<div class="filters">${opts.q !== false ? `<div class="grow"><input class="finput" type="search" data-f-q placeholder="${esc(t.filter)}…" aria-label="${esc(t.filter)}"></div>` : ''}${opts.extra || ''}${opts.sp ? spSwitch : ''}<span class="count" data-count></span></div>`;

  // ---------- layout ----------
  const navGuides = CHAPTERS.map((id) => `<a href="${href(P.chapter(id))}">${motif(id)}<span><b>${esc(C[id][0])}</b><small>${esc(C[id][1])}</small></span></a>`).join('');
  const dbLinks = [['missions', P.missions], ['strangers', P.strangers], ...(ITEMS('mysteries').length ? [['mysteries', P.mysteries]] : []), ...(ITEMS('codes').length ? [['codes', P.codes]] : []), ['vehicles', P.vehicles], ...(ITEMS('standout').length ? [['standout', P.standout]] : []), ['weapons', P.weapons], ['wvars', P.wvars], ['characters', P.characters], ['factions', P.factions], ['map', P.map], ['trophies', P.trophies], ['collectibles', P.collectibles], ['cheats', P.cheats], ['radio', P.radio], ['wildlife', P.wildlife], ['clubs', P.clubs]];
  const toolLinks = [['tracker', P.tracker], ['hundred', P.hundred], ['compare', P.compare], ...(MONEY.length ? [['money', P.money]] : []), ['race', P.fastest], ['best', P.best], ['tier', P.tier], ...(ITEMS('settings').length ? [['setx', P.setx]] : []), ...((D.fixes.symptoms || []).length ? [['fixes', P.fixes]] : []), ['quiz', P.quiz], ['persona', P.persona], ['map', P.map], ...(ITEMS('mapsize').length ? [['mapsize', P.mapsize]] : []), ['reallife', P.reallife], ['search', P.search]];
  const gameLinks = [['game', P.game], ['trailers', P.trailers], ['timeline', P.timeline], ['cast', P.cast], ['faq', P.faq], ['glossary', P.glossary], ['videos', P.videos], ['creators', P.creators], ['whatsnew', P.whatsnew], ...(ITEMS('rumours').length ? [['rumours', P.rumours]] : [])];
  const WV_N = MAPD.items.filter((i) => i.layer === 'weapons').reduce((n, i) => n + String(typeof i.title === 'string' ? i.title : i.title.en).split(' + ').length, 0) + ITEMS('wvmissions').length; // počet variant zbraní (dlaždice na titulní stránce)
  const megaItem = ([k, u]) => `<a href="${href(u)}">${TOOL_ICO[k] || ICONS.book}<span><b>${esc(t.dbNames[k])}</b><small>${esc(t.dbDesc[k] || '')}</small></span></a>`;
  const layout = ({ pathName, title, desc, body, ld = null, alt = {}, bodyClass = '', noindex = false, scripts = '', head = '', progress = false, ogType = 'website' }) => {
    const full = title ? `${title} | ${site.name}` : `${t.homeTitle} | ${site.name}`;
    const langSwitch = `<nav class="langs" aria-label="${t.langLabel}">${LANGS.map((l) => (l === lang ? `<span aria-current="true">${l.toUpperCase()}</span>` : `<a href="${href(alt[l] || (l === LANGS[0] ? '/' : `/${l}/`))}" hreflang="${l}" lang="${l}">${l.toUpperCase()}</a>`)).join('')}</nav>`;
    const SITE = { root: PREVIEW ? rel() : '/', lang, preview: PREVIEW, chat: VERCEL ? '/api/chat' : chat.endpoint, types: t.searchTypes, popular: t.searchTypes, guidesPath: P.guides.slice(1), statNames: t.stats, progressTpl: t.progress('{a}', '{b}'), resultsTpl: t.results('{n}'), offline: t.offline, tilt: t.tilt, quiz: { next: t.quiz.next, again: t.quiz.again, ranks: t.quiz.ranks, scoreTpl: t.quiz.score('{a}', '{b}') }, t: { types: t.searchUi.types, recent: t.searchUi.recent, popular: t.searchUi.popular, didYouMean: t.searchUi.didYouMean, noResults: t.noResults, copied: t.copied, searching: t.chat.searching, none: t.chat.none, chapters: t.chat.chapters, more: t.chat.more, sources: t.chat.sources, cmpAdd: t.compareAdd, cmpRemove: t.compareRemove, cmpEmpty: t.compareEmpty, cmp3d: t.cmp3d, resetConfirm: t.resetConfirm, race: { u: P.fastest, l: t.race.raceIt } } };
    const types = ['all', 'guide', 'mission', 'vehicle', 'weapon', 'trophy', 'character', 'place', 'faq'];
    const html = `<!doctype html>
<html lang="${t.htmlLang}" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
${verify.google ? `<meta name="google-site-verification" content="${esc(verify.google)}">` : ''}${verify.seznam ? `<meta name="seznam-wmt" content="${esc(verify.seznam)}">` : ''}${verify.bing ? `<meta name="msvalidate.01" content="${esc(verify.bing)}">` : ''}
<link rel="canonical" href="${abs(pathName)}">
${Object.entries(alt).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${abs(u)}">`).join('')}${alt[LANGS[0]] ? `<link rel="alternate" hreflang="x-default" href="${abs(alt[LANGS[0]])}">` : ''}
${noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="max-image-preview:large">'}
<meta property="og:type" content="${ogType}"><meta property="og:site_name" content="${site.name}"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${abs(pathName)}"><meta property="og:locale" content="${t.locale}"><meta property="og:image" content="${abs('/assets/og.jpg')}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#140B2E">
<link rel="icon" href="${asset('/assets/favicon.svg')}" type="image/svg+xml"><link rel="apple-touch-icon" href="${asset('/assets/icon-192.png')}"><link rel="manifest" href="${asset('/manifest.webmanifest')}">
<link rel="preload" href="${asset('/assets/fonts/archivo-latin-wdth-normal.woff2')}" as="font" type="font/woff2" crossorigin>
${head}<link rel="stylesheet" href="${asset('/assets/site.css')}?v=${site.updated}">
<script>document.documentElement.classList.add('js');try{var th=localStorage.getItem('theme');if(th)document.documentElement.dataset.theme=JSON.parse(th)}catch(e){}</script>
${ld ? (Array.isArray(ld) ? ld : [ld]).map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('') : ''}
${VERCEL && !PREVIEW ? '<script defer src="/_vercel/insights/script.js"></script>' : ''}
</head><body class="${bodyClass}">
<a class="skip" href="#main">${t.skip}</a>
${progress ? '<div class="progress" aria-hidden="true"></div>' : ''}
<header class="top${bodyClass.includes('home') ? '' : ' top--solid'}"><div class="wrap top__in">
  <a class="logo" href="${href(P.home)}" aria-label="${site.name}"><span class="logo__mark">VI</span><span class="logo__txt">GTA6<span>Fanpage</span></span></a>
  <nav class="mnav" aria-label="${t.menu}">
    <div class="mnav__item"><a class="mnav__btn" href="${href(P.guides)}" aria-haspopup="true" aria-expanded="false">${t.nav.guides}</a><div class="mega">${navGuides}</div></div>
    <div class="mnav__item"><button class="mnav__btn" type="button" aria-haspopup="true" aria-expanded="false">${t.nav.database}</button><div class="mega">${dbLinks.map(megaItem).join('')}</div></div>
    <div class="mnav__item"><button class="mnav__btn" type="button" aria-haspopup="true" aria-expanded="false">${t.nav.tools}</button><div class="mega">${toolLinks.map(megaItem).join('')}</div></div>
    <div class="mnav__item"><button class="mnav__btn" type="button" aria-haspopup="true" aria-expanded="false">${t.nav.game}</button><div class="mega">${gameLinks.map(megaItem).join('')}</div></div>
  </nav>
  <div class="top__tools">
    <button class="searchbtn" type="button" data-open-search>${ICONS.search}<span>${t.searchUi.title}</span><kbd>Ctrl K</kbd></button>
    ${langSwitch}
    ${IG ? `<a class="iconbtn iconbtn--ig" href="${IG}" target="_blank" rel="noopener" aria-label="Instagram">${ICONS.ig}</a>` : ''}<button class="iconbtn" type="button" data-theme-toggle aria-label="${t.theme}">${ICONS.theme}</button>
    <a class="btn btn--hot btn--sm" href="${href(P.support)}" style="display:none" data-desk>${t.nav.support}</a>
    <button class="iconbtn burger" type="button" data-drawer aria-label="${t.menu}">${ICONS.menu}</button>
  </div>
</div></header>
<div class="drawer" aria-label="${t.menu}"><div class="drawer__head"><a class="logo" href="${href(P.home)}"><span class="logo__mark">VI</span><span class="logo__txt">GTA6<span>Fanpage</span></span></a><button class="iconbtn" type="button" data-drawer aria-label="${t.close}">${ICONS.close}</button></div>
<div class="drawer__row">${langSwitch}<button class="btn btn--ghost btn--sm" type="button" data-theme-toggle>${ICONS.theme} ${t.theme}</button><a class="btn btn--hot btn--sm" href="${href(P.support)}">${t.nav.support}</a>${IG ? `<a class="btn btn--ghost btn--sm" href="${IG}" target="_blank" rel="noopener">${ICONS.ig} Instagram</a>` : ''}</div>
<h3>${t.nav.guides}</h3>${CHAPTERS.map((id) => `<a href="${href(P.chapter(id))}">${esc(C[id][0])}<span>›</span></a>`).join('')}
<h3>${t.navDb}</h3>${dbLinks.map(([k, u]) => `<a href="${href(u)}">${esc(t.dbNames[k])}<span>›</span></a>`).join('')}
<h3>${t.navTools}</h3>${toolLinks.map(([k, u]) => `<a href="${href(u)}">${esc(t.dbNames[k])}<span>›</span></a>`).join('')}
<h3>${t.navGame}</h3>${gameLinks.map(([k, u]) => `<a href="${href(u)}">${esc(t.dbNames[k])}<span>›</span></a>`).join('')}<a href="${href(P.support)}">${t.nav.support}<span>›</span></a></div>
<main id="main">${body}</main>
<footer class="foot"><div class="wrap">
 <div class="foot__grid">
  <div><a class="logo" href="${href(P.home)}"><span class="logo__mark">VI</span><span class="logo__txt">GTA6<span>Fanpage</span></span></a><p class="foot__claim">${esc(t.tagline)}</p><p class="foot__acts"><a class="btn btn--hot btn--sm" href="${href(P.support)}">${t.supportBtn}</a>${IG ? `<a class="btn btn--ghost btn--sm" href="${IG}" target="_blank" rel="noopener">${ICONS.ig} ${esc(t.follow.btn)}</a>` : ''}</p></div>
  <div><h3>${t.footCols[0]}</h3><ul>${CHAPTERS.slice(0, 8).map((id) => `<li><a href="${href(P.chapter(id))}">${esc(C[id][0])}</a></li>`).join('')}</ul></div>
  <div><h3>${t.footCols[1]}</h3><ul>${dbLinks.slice(0, 8).map(([k, u]) => `<li><a href="${href(u)}">${esc(t.dbNames[k])}</a></li>`).join('')}</ul></div>
  <div><h3>${t.footCols[2]}</h3><ul>${toolLinks.map(([k, u]) => `<li><a href="${href(u)}">${esc(t.dbNames[k])}</a></li>`).join('')}<li><a href="${href(P.videos)}">${esc(t.dbNames.videos)}</a></li></ul></div>
  <div><h3>${t.footCols[3]}</h3><ul>${gameLinks.slice(0, 4).map(([k, u]) => `<li><a href="${href(u)}">${esc(t.dbNames[k])}</a></li>`).join('')}<li><a href="${href(P.about)}">${esc(t.about.title)}</a></li><li><a href="${href(P.privacy)}">${esc(t.privacy.title)}</a></li></ul></div>
 </div>
 <div class="foot__legal"><span>${esc(t.legal(fmtDate(site.updated)))}</span><span>© ${new Date(site.updated).getFullYear()} ${site.name}</span></div>
</div></footer>
<button class="chatfab" type="button" data-open-chat>${ICONS.chat}<span>${t.chat.btn}</span></button>
<nav class="tabbar" aria-label="${t.menu}"><a href="${href(P.home)}"${pathName === P.home ? ' aria-current="page"' : ''}>${ICONS.home}<span>${t.home}</span></a><a href="${href(P.guides)}"${pathName.startsWith(P.guides) ? ' aria-current="page"' : ''}>${ICONS.book}<span>${t.nav.guides}</span></a><button type="button" data-open-search>${ICONS.search}<span>${t.searchUi.title}</span></button><a href="${href(P.tracker)}"${pathName.startsWith(P.tracker) ? ' aria-current="page"' : ''}>${ICONS.check}<span>${esc(t.dbNames.tracker)}</span></a><button type="button" data-open-chat>${ICONS.chat}<span>${t.chat.btn}</span></button></nav>
<div class="cmptray" hidden><span>${t.compareAdd}: <b>0</b>/3</span><a class="btn btn--light btn--sm" href="${href(P.compare)}">${t.compareGo}</a></div>
<div class="overlay" data-search hidden><div class="palette" role="dialog" aria-modal="true" aria-label="${t.searchUi.title}">
 <div class="palette__bar">${ICONS.search}<input type="search" placeholder="${esc(t.searchUi.ph)}" autocomplete="off" aria-label="${t.searchUi.title}"><button class="iconbtn" type="button" data-close aria-label="${t.close}">${ICONS.close}</button></div>
 <div class="palette__types">${types.map((k, i) => `<button type="button" class="chip" data-type="${k}" aria-pressed="${i === 0}">${esc(k === 'all' ? t.all : t.searchUi.types[k])}</button>`).join('')}</div>
 <ul class="palette__res" role="listbox"></ul><div class="palette__foot"><span>${esc(t.searchUi.hint)}</span><a href="${href(P.search)}">${t.searchUi.title} →</a></div></div></div>
<div class="overlay overlay--chat" data-chat hidden><section class="chat" role="dialog" aria-modal="true" aria-label="${t.chat.h}">
 <header class="chat__head"><b>${t.chat.h}</b><small>${t.chat.sub}</small><button class="iconbtn" type="button" data-close aria-label="${t.close}">${ICONS.close}</button></header>
 <div class="chat__log" aria-live="polite"><div class="msg msg--bot"><p>${esc(t.chat.hello)}</p></div></div>
 <div class="chat__sugg">${t.searchTypes.slice(0, 3).map((q) => `<button class="chip" type="button" data-ask="${esc(q)}">${esc(q)}</button>`).join('')}</div>
 <form class="chat__form"><input name="q" placeholder="${esc(t.chat.ph)}" autocomplete="off" aria-label="${esc(t.chat.ph)}" required><button class="btn btn--hot btn--sm" type="submit">${t.chat.send}</button></form>
</section></div>
<script>window.SITE=${JSON.stringify(SITE).replace(/</g, '\\u003c')};</script>
${scripts}
<script src="${asset('/assets/site.js')}?v=${site.updated}" defer></script>
</body></html>`;
    return lang === 'cs' ? typoCs(html) : lang === 'pl' ? typoPl(html) : html;
  };
  const page = (pathName, opts) => { const ff = FLAT ? flatFile(pathName) : null; if (ff === 'p/x.html') { PAGES.push({ pathName, noindex: !!opts.noindex, alt: opts.alt || {}, lastmod: opts.lastmod }); return; } depth = ff ? (ff === 'index.html' ? 0 : 1) : pathName.split('/').filter(Boolean).length; PAGES.push({ pathName, noindex: !!opts.noindex, alt: opts.alt || {}, lastmod: opts.lastmod }); write(ff || pathName.replace(/^\//, '') + 'index.html', fin(layout({ ...opts, pathName }))); };
  const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

  // ================= DOMŮ =================
  const startIds = GUIDES.filter((a) => a.chapter === 'zaciname').slice(0, 3).concat(GUIDES.filter((a) => a.chapter === 'penize').slice(0, 3));
  const fastest = ITEMS('vehicles').filter((v) => v.speed != null && !['boat', 'plane', 'helicopter'].includes(v.class)).sort((a, b) => b.speed - a.speed).slice(0, 8);
  const news = GUIDES.filter((a) => a.chapter === 'novinky').sort((a, b) => (b.updated || '').localeCompare(a.updated || '')).slice(0, 8);
  const homeVids = VIDEOS.filter((v) => v.topic !== 'pribeh' && !v.spoiler).slice(0, 12);
  const segIcon = { zaciname: motif('zaciname'), penize: motif('penize'), missions: motif('pribeh'), trophies: motif('tajemstvi'), vehicles: motif('vozidla'), map: motif('mapa') };
  const segHref = { zaciname: P.chapter('zaciname'), penize: P.chapter('penize'), missions: P.missions, trophies: P.trophies, vehicles: P.vehicles, map: P.map };
  // Leonida ve 3D: rychlá 2D mapa s odkazy na okresy; 3D model (three.js) se dočte líně v assets/leonida3d.js
  const l3dSection = () => {
    const L = t.l3d, reg = (id) => ITEMS('regions').find((r) => r.id === id);
    const regions = [['lummox', 'lummox-county'], ['kelly', 'kelly-county'], ['leonard', 'leonard-county'], ['vicedale', 'vice-dale-county'], ['mariana', 'mariana-county'], ['keys', 'leonida-keys']].filter(([, id]) => reg(id)).map(([k, id]) => ({ k, id, name: esc(reg(id).name), href: href(P.region(id)) }));
    const towns = Object.values(AREAS).filter((a) => a[4] === 2).map((a) => ({ name: a[0], x: a[2], y: a[3], k: a[1] }));
    const { svg, data } = leonida3d(regions, towns, { alt: esc(L.alt) });
    return `<section class="band l3d" data-l3d data-src="${asset('/assets/leonida3d.js')}?v=${site.updated}"><div class="wrap l3d__grid">
<div class="l3d__txt reveal"><h2 class="h-sec">${esc(L.h)}</h2><p class="lead">${esc(L.lead)}</p>
<p class="l3d__lbl">${esc(L.counties)}</p><ul class="l3d__list">${regions.map((r) => `<li><a class="l3d__chip" href="${r.href}" data-k="${r.k}"><i style="background:${data.regions.find((x) => x.k === r.k).c}"></i>${r.name}</a></li>`).join('')}</ul>
<p><a class="btn btn--ghost btn--sm" href="${href(P.map)}">${esc(L.map)} →</a></p><p class="l3d__note">${esc(L.note)}</p></div>
<div class="l3d__stage" data-loading="${esc(L.loading)}">${svg}<div class="l3d__gl" role="img" aria-label="${esc(L.alt)}" tabindex="-1"></div><p class="l3d__hint" aria-hidden="true">${esc(L.hint)}</p><span class="l3d__tip" aria-hidden="true"></span><span class="l3d__zoom"><button class="iconbtn" type="button" data-z="1" aria-label="${esc(L.zin)}">+</button><button class="iconbtn" type="button" data-z="-1" aria-label="${esc(L.zout)}">−</button></span></div>
<script type="application/json" class="l3d__data">${json(data)}</script>
</div></section>`;
  };
  // malý „Kde leží“ na stránkách regionů: stejná 2D/3D Leonida se zvýrazněným okresem a bodem místa
  const L3K = { 'lummox-county': 'lummox', 'kelly-county': 'kelly', 'leonard-county': 'leonard', 'vice-dale-county': 'vicedale', 'mariana-county': 'mariana', 'leonida-keys': 'keys' };
  const l3dMini = (r) => {
    let root = r; while (root && !L3K[root.id] && root.parent) root = ITEMS('regions').find((x) => x.id === root.parent);
    const k = root && L3K[root.id]; if (!k) return '';
    const L = t.l3d, reg = (id) => ITEMS('regions').find((x) => x.id === id);
    const regions = Object.entries(L3K).filter(([id]) => reg(id)).map(([id, kk]) => ({ k: kk, id, name: esc(reg(id).name), href: href(P.region(id)) }));
    const towns = Object.values(AREAS).filter((a) => a[4] === 2).map((a) => ({ name: a[0], x: a[2], y: a[3], k: a[1] }));
    const { svg, data } = leonida3d(regions, towns, { alt: esc(L.alt) });
    const spot = r.id !== root.id && AREAS[r.id] ? [AREAS[r.id][2], AREAS[r.id][3]] : null;
    const svg2 = svg.replace(new RegExp(`class="l3d__r"( href="[^"]*" data-k="${k}")`), 'class="l3d__r is-sel"$1').replace('</svg>', `${spot ? `<circle class="l3d__spot" cx="${spot[0]}" cy="${spot[1]}" r="16"/>` : ''}</svg>`);
    return `<div class="l3d l3d--mini" data-l3d data-focus="${k}"${spot ? ` data-spot="${spot.join(',')}"` : ''} data-src="${asset('/assets/leonida3d.js')}?v=${site.updated}"><p class="l3d__lbl">${esc(L.where)}</p><div class="l3d__stage" data-loading="${esc(L.loading)}">${svg2}<div class="l3d__gl" role="img" aria-label="${esc(L.alt)}" tabindex="-1"></div><span class="l3d__tip" aria-hidden="true"></span><span class="l3d__zoom"><button class="iconbtn" type="button" data-z="1" aria-label="${esc(L.zin)}">+</button><button class="iconbtn" type="button" data-z="-1" aria-label="${esc(L.zout)}">−</button></span></div><script type="application/json" class="l3d__data">${json(data)}</script></div>`;
  };
  page(P.home, {
    title: '', desc: t.homeDesc(GUIDES.length, DBCOUNT), alt: altOf((l) => OTHER(l).home), bodyClass: 'home',
    ld: [{ '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: abs(P.home), logo: abs('/assets/icon-512.png'), ...(IG ? { sameAs: [IG] } : {}) }, { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: abs(P.home), inLanguage: lang, potentialAction: { '@type': 'SearchAction', target: abs(P.search) + '?q={q}', 'query-input': 'required name=q' } }, { '@context': 'https://schema.org', '@type': 'VideoGame', name: 'Grand Theft Auto VI', gamePlatform: ['PlayStation 5', 'Xbox Series X|S'], publisher: 'Rockstar Games', datePublished: site.releaseDate }],
    body: `
<section class="hero">${heroScene()}
 <div class="wrap hero__in">
  <p class="kick"><span class="dot" style="width:8px;height:8px;border-radius:50%;background:var(--gulf);box-shadow:0 0 10px var(--gulf)"></span><span data-since="${site.releaseDate}" data-forms="${esc(JSON.stringify(t.daysForms))}">${esc(t.daysOut(daysOut))}</span></p><br>
  <p class="script">${esc(t.welcome)}</p>
  <h1 class="display"><span class="l1">${esc(t.heroH[0])}</span><span class="l2 grad-text">${esc(t.heroH[1])}</span></h1>
  <p class="hero__lead">${esc(t.heroLead)}</p>
  <button class="bigsearch" type="button" data-open-search>${ICONS.search}<span class="bigsearch__ph">${esc(t.searchTypes[0])}</span><span class="bigsearch__go">${t.searchUi.title}</span></button>
  <div class="hero__chips">${t.searchTypes.slice(1, 5).map((q) => `<button class="chip" type="button" data-open-search data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
 </div>
 <div class="trust">${t.trust(GUIDES.length, DBCOUNT).map((x, i) => `<span>${i === 2 ? '<i class="dot"></i>' : ''}${esc(x)}</span>`).join('')}</div>
</section>
<section class="band band--tight"><div class="wrap"><div class="segs">${t.quickItems.map(([l, k]) => `<a class="seg" href="${href(segHref[k])}">${segIcon[k]}<b>${esc(l)}</b></a>`).join('')}</div></div></section>
${news.length ? `<div class="wrap"><div class="ticker"><span class="ticker__label">${esc(t.newsH)}</span><div class="ticker__track">${[...news, ...news].map((a) => `<a href="${href(P.guide(a))}">${esc(tx(a.title))}</a>`).join('')}</div></div></div>` : ''}
${l3dSection()}
<section class="band"><div class="wrap"><div class="sec-head reveal"><div><h2 class="h-sec">${t.chaptersH}</h2><p class="lead">${t.chaptersLead}</p></div><a class="more" href="${href(P.guides)}">${t.allGuides}</a></div>
<div class="cards">${CHAPTERS.map((id) => { const n = GUIDES.filter((a) => a.chapter === id).length; return `<a class="pc pal-${CH_PAL[id]} reveal" href="${href(P.chapter(id))}">${motif(id)}<span class="pc__stamp">${n ? t.count(n) : '—'}</span><span><span class="pc__name" style="display:block">${esc(C[id][0])}</span><span class="pc__blurb">${esc(C[id][1])}</span></span></a>`; }).join('')}</div></div></section>
<section class="band band--tint"><div class="wrap"><div class="sec-head reveal"><div><h2 class="h-sec">${t.toolsH}</h2><p class="lead">${t.toolsLead}</p></div></div>
<div class="tools">${[['tracker', P.tracker], ['compare', P.compare], ['race', P.fastest], ...(MONEY.length ? [['money', P.money]] : []), ['persona', P.persona], ...(ITEMS('settings').length ? [['setx', P.setx]] : []), ['map', P.map], ['quiz', P.quiz], ['search', P.search], ['chat', null]].map(([k, u]) => { const pv = { setx: '<span class="pv-tv"><i></i></span><span class="pv-lines"><i></i><i></i><i></i></span>', money: '<span class="pv-bars"><i style="height:34%"></i><i style="height:58%"></i><i style="height:96%"></i></span><span class="pv-cash">$/h</span>', persona: '<span class="pv-ava">JD</span><span class="pv-ava">LC</span><span class="pv-ava pv-ava--q">?</span>', tracker: '<span class="pv-ring"></span><span class="pv-lines"><i></i><i></i><i></i></span>', compare: '<span class="pv-bars"><i style="height:60%"></i><i style="height:92%"></i><i style="height:74%"></i></span><span class="pv-bars" style="opacity:.55"><i style="height:40%"></i><i style="height:66%"></i><i style="height:88%"></i></span>', map: '<svg class="pv-map" viewBox="0 0 200 58" aria-hidden="true"><path d="M20 10 L80 6 L96 20 L70 30 L40 28Z" fill="var(--card-hi)"/><path d="M70 30 L96 20 L120 34 L100 50 L80 44Z" fill="var(--flamingo)" opacity=".7"/><path d="M40 28 L70 30 L80 44 L60 54 L36 44Z" fill="var(--card-hi)"/><circle cx="104" cy="38" r="4" fill="var(--sun)"/></svg>', race: '<span class="pv-race"><i style="--p:.92"></i><i style="--p:.7"></i><i style="--p:.81"></i></span>', quiz: '<span class="pv-q">?</span><span class="pv-lines"><i></i><i></i><i></i></span>', search: `<span class="pv-input">${esc(t.searchTypes[2])}<b>⌘K</b></span>`, chat: '<span class="pv-bub"><i></i><i></i></span>' }[k]; return u ? `<a class="tool reveal" href="${href(u)}"><span class="tool__ico">${TOOL_ICO[k]}</span><b>${esc(t.dbNames[k])}</b><p>${esc(t.dbDesc[k] || '')}</p><span class="tool__pv" aria-hidden="true">${pv}</span></a>` : `<button class="tool reveal" type="button" data-open-chat style="text-align:left;font:inherit"><span class="tool__ico">${TOOL_ICO.chat}</span><b>${esc(t.chat.h)}</b><p>${esc(t.chat.sub)}</p><span class="tool__pv" aria-hidden="true">${pv}</span></button>`; }).join('')}</div></div></section>
${QHUB.length ? `<section class="band band--tight"><div class="wrap"><div class="sec-head reveal"><div><h2 class="h-sec">${esc(t.qhub.h)}</h2><p class="lead">${esc(t.qhub.homeLead)}</p></div><a class="more" href="${href(P.guides + '#questions')}">${esc(t.qhub.all)}</a></div><div class="qchips">${QHUB.slice(0, 8).map((q) => `<a class="qchip" href="${href(P.guides + '#q-' + q.id)}"><span aria-hidden="true">${TOOL_ICO[q.ico] || TOOL_ICO.search}</span>${esc(tx(q.q))}</a>`).join('')}</div></div></section>` : ''}
${startIds.length ? `<section class="band"><div class="wrap"><div class="sec-head reveal"><div><h2 class="h-sec">${t.quick}</h2></div><a class="more" href="${href(P.chapter('zaciname'))}">${esc(C.zaciname[0])}</a></div><div class="glist">${startIds.map(gcard).join('')}</div></div></section>` : ''}
<section class="band band--tint"><div class="wrap"><div class="sec-head reveal"><div><h2 class="h-sec">${t.dbH}</h2><p class="lead">${t.dbLead}</p></div></div>
<div class="dbgrid">${dbLinks.slice(0, 9).map(([k, u]) => `<a class="dbc reveal" href="${href(u)}"><span class="dbc__n">${k === 'map' ? ITEMS('regions').length + ITEMS('places').length : k === 'wvars' ? WV_N : ITEMS(k).length}</span><span><b>${esc(t.dbNames[k])}</b><small>${esc(t.dbDesc[k] || '')}</small></span></a>`).join('')}</div>
${fastest.length ? `<div class="sec-head" style="margin-top:44px"><h3 class="h-sec" style="font-size:28px">${t.fastestH}</h3><a class="more" href="${href(P.fastest)}">${t.seeAll}</a></div><div class="tblwrap"><table><thead><tr><th>${t.cols.name}</th><th>${t.cols.class}</th><th>${t.stats.speed}</th><th>${t.stats.acceleration}</th><th>${t.stats.handling}</th></tr></thead><tbody>${fastest.map((v) => `<tr><td><a href="${href(P.vehicle(v.id))}">${esc(v.name)}</a></td><td>${esc(clsN(v.class))}</td>${statbar(v.speed)}${statbar(v.acceleration)}${statbar(v.handling)}</tr>`).join('')}</tbody></table></div>` : ''}
</div></section>
${homeVids.length ? `<section class="band" data-rail><div class="wrap"><div class="sec-head reveal"><div><h2 class="h-sec">${t.vidsH}</h2></div><div class="railnav"><button class="iconbtn" type="button" data-rail-btn="prev" aria-label="${t.prev}">‹</button><button class="iconbtn" type="button" data-rail-btn="next" aria-label="${t.next}">›</button><a class="more" href="${href(P.videos)}" style="margin-left:10px">${t.seeAll}</a></div></div><div class="rail">${homeVids.map((v) => yt(v)).join('')}</div></div></section>` : ''}
<section class="band band--tight"><div class="wrap"><div class="quizcta reveal"><span class="quizcta__ico">?</span><div><b>${esc(t.quizCta[0])}</b><p>${esc(t.quizCta[1])}</p></div><a class="btn btn--hot" href="${href(P.quiz)}">${esc(t.quizCta[2])}</a></div></div></section>
${news.length ? `<section class="band"><div class="wrap"><div class="sec-head reveal"><div><h2 class="h-sec">${t.newsH}</h2></div><a class="more" href="${href(P.chapter('novinky'))}">${t.seeAll}</a></div><div class="glist">${news.slice(0, 6).map(gcard).join('')}</div>${ITEMS('rumours').length ? `<p class="home-rum"><a class="btn btn--ghost btn--sm btn--wrap" href="${href(P.rumours)}">${esc(t.rum.cta)} →</a></p>` : ''}</div></section>` : ''}
${ITEMS('faq').length ? `<section class="band band--tint"><div class="wrap narrow"><div class="sec-head reveal"><div><h2 class="h-sec">${t.faqH}</h2></div><a class="more" href="${href(P.faq)}">${t.seeAll}</a></div><div class="faq">${ITEMS('faq').slice(0, 6).map((f) => `<details><summary>${esc(tx(f.q))}</summary><div>${esc(tx(f.a))}</div></details>`).join('')}</div></div></section>` : ''}
<section class="band"><div class="wrap"><div class="support-cta reveal"><div><h2 class="h-sec">${t.supportH}</h2><p>${t.supportP}</p></div><a class="btn btn--hot" href="${href(P.support)}">${t.supportBtn}</a></div></div></section>`,
  });

  // ================= NÁVODY =================
  const kinds = [...new Set(GUIDES.map((a) => a.kind || 'guide'))];
  page(P.guides, {
    title: t.allGuides, desc: t.chaptersLead, alt: altOf((l) => OTHER(l).guides),
    body: `${pageHead(t.allGuides, `${t.count(GUIDES.length)} · ${t.chaptersLead}`, [[null, t.guides]])}
${qhub()}
<section class="band band--tight"><div class="wrap"><div class="cards">${CHAPTERS.map((id) => `<a class="pc pal-${CH_PAL[id]}" href="${href(P.chapter(id))}">${motif(id)}<span class="pc__stamp">${t.count(GUIDES.filter((a) => a.chapter === id).length)}</span><span><span class="pc__name" style="display:block">${esc(C[id][0])}</span><span class="pc__blurb">${esc(C[id][1])}</span></span></a>`).join('')}</div></div></section>
${(() => { const nw = GUIDES.filter((a) => a.updated && !a.spoiler && !a._hub).sort((a, b) => b.updated.localeCompare(a.updated) || tx(a.title).localeCompare(tx(b.title))).slice(0, 10); return nw.length >= 4 ? `<section class="band band--tight"><div class="wrap"><div class="sec-head"><div><h2 class="h-sec" style="font-size:28px">${esc(t.newG.h)}</h2><p class="lead" style="margin:6px 0 0">${esc(t.newG.lead)}</p></div></div><ol class="newg">${nw.map((a) => `<li><time datetime="${a.updated}">${esc(fmtDate(a.updated))}</time><a href="${href(P.guide(a))}">${esc(tx(a.title))}</a><small>${esc(C[a.chapter][0])}</small></li>`).join('')}</ol></div></section>` : ''; })()}
<section class="band"><div class="wrap" data-filterable>${filterBar({ sp: true, extra: `<select class="finput" data-f="chapter" aria-label="${t.filter}"><option value="">${t.all}</option>${CHAPTERS.map((id) => `<option value="${id}">${esc(C[id][0])}</option>`).join('')}</select><select class="finput" data-f="kind" aria-label="${t.filter}"><option value="">${t.all}</option>${kinds.map((k) => `<option value="${k}">${esc(t.kinds[k] || k)}</option>`).join('')}</select>` })}<div class="glist">${GUIDES.map(gcard).join('')}</div></div></section>`,
  });
  for (const id of CHAPTERS) {
    let list = GUIDES.filter((a) => a.chapter === id);
    if (id === 'pribeh') list = list.sort((a, b) => (a._order || 0) - (b._order || 0));
    if (id === 'novinky') list = list.sort((a, b) => (b.updated || '').localeCompare(a.updated || ''));
    page(P.chapter(id), {
      title: `${C[id][0]} – GTA 6`, desc: `${C[id][1]} ${t.count(list.length)}.`, alt: altOf((l) => OTHER(l).chapter(id)), ld: ldCrumbs([[P.guides, t.guides], [P.chapter(id), C[id][0]]]),
      body: `${pageHead(C[id][0], C[id][1], [[P.guides, t.guides], [null, C[id][0]]])}
<section class="band band--tight"><div class="wrap" data-filterable>${filterBar({ sp: list.some((a) => a.spoiler), extra: [...new Set(list.map((a) => a.kind || 'guide'))].length > 1 ? [...new Set(list.map((a) => a.kind || 'guide'))].map((k) => `<button class="chip" type="button" data-f-chip="kind" data-v="${k}">${esc(t.kinds[k] || k)}</button>`).join('') : '' })}
${id === 'pribeh' ? `<p><a class="btn btn--ghost btn--sm" href="${href(P.missions)}">${esc(t.dbNames.missions)} – ${esc(t.dbDesc.missions)}</a></p>` : ''}${id === 'novinky' && ITEMS('rumours').length ? `<p><a class="btn btn--hot btn--sm btn--wrap" href="${href(P.rumours)}">${esc(t.dbNames.rumours)} – ${esc(t.dbDesc.rumours)}</a></p>` : ''}${id === 'tajemstvi' && MYS_GUIDE.size ? `<p><a class="btn btn--hot btn--sm btn--wrap" href="${href(P.mysteries)}">${esc(t.dbNames.mysteries)} – ${esc(t.dbDesc.mysteries)}</a></p>` : ''}
${list.length ? `<div class="glist">${list.map(gcard).join('')}</div>` : `<p class="empty">${t.noResults}</p>`}</div></section>`,
    });
  }
  for (const a of GUIDES) {
    if (a._hub) { addS({ y: 'guide', t: tx(a.title), s: pubSum(a), c: C[a.chapter][0], k: (a.tags || []).join(' '), x: a.body.map((b) => tx(b.text) + ' ' + (b.items || []).map(tx).join(' ')).join(' ').slice(0, 5000), u: P.guide(a), sp: 0, w: 1.1 }); continue; }
    const chList = GUIDES.filter((x) => x.chapter === a.chapter).sort((x, y) => (x._order || 0) - (y._order || 0));
    const idx = chList.indexOf(a); const prev = chList[idx - 1], next = chList[idx + 1];
    const relIds = (a.related || []).map((r) => GUIDES.find((x) => x.id === r)).filter(Boolean);
    const tagScore = (x) => (x.tags || []).filter((tg) => (a.tags || []).includes(tg)).length;
    const related = uniq([...relIds, ...GUIDES.filter((x) => x !== a && x.chapter === a.chapter).sort((x, y) => tagScore(y) - tagScore(x))], (x) => x.id).filter((x) => x !== a).slice(0, 5);
    const heads = a.body.filter((b) => b.type === 'h');
    const bodyTxt = a.body.map((b) => tx(b.text) + ' ' + (b.items || []).map(tx).join(' ')).join(' ');
    const mins = Math.max(1, Math.round(words(bodyTxt) / 220));
    const mid = Object.keys(WALK).find((k) => WALK[k] === a); const mission = mid ? ITEMS('missions').find((m) => m.id === mid) : null;
    const shareU = encodeURIComponent(abs(P.guide(a))), shareT = encodeURIComponent(tx(a.title));
    page(P.guide(a), {
      title: tx(a.title), desc: pubSum(a), progress: true, ogType: 'article', alt: altOf((l) => OTHER(l).guide(a)), lastmod: a.updated,
      ld: [{ '@context': 'https://schema.org', '@type': a.kind === 'howto' ? 'HowTo' : 'Article', ...(a.kind === 'howto' ? { name: tx(a.title), step: a.body.filter((b) => b.type === 'steps').flatMap((b) => b.items.map((i, k) => ({ '@type': 'HowToStep', position: k + 1, text: tx(i) }))) } : { headline: tx(a.title) }), description: pubSum(a), inLanguage: lang, dateModified: a.updated || site.updated, author: { '@type': 'Organization', name: site.name }, publisher: { '@type': 'Organization', name: site.name }, mainEntityOfPage: abs(P.guide(a)), about: { '@type': 'VideoGame', name: 'Grand Theft Auto VI' } }, ldCrumbs([[P.chapter(a.chapter), C[a.chapter][0]], [P.guide(a), tx(a.title)]])],
      body: `<article><section class="page-head"><div class="wrap art__head">${crumbs([[P.guides, t.guides], [P.chapter(a.chapter), C[a.chapter][0]]])}
<h1 class="h-art">${esc(tx(a.title))}</h1><p class="art__lead">${esc(pubSum(a))}</p>
<p class="art__meta">${badge(a.status)}<span class="badge b-kind">${esc(t.kinds[a.kind] || t.kinds.guide)}</span>${a.spoiler ? `<span class="badge b-spoil">${t.hasSpoilers}</span>` : ''}${a.difficulty ? `<span class="badge b-kind">${esc(t.difficulty[a.difficulty] || a.difficulty)}</span>` : ''}${mission ? `<span>${t.cols.chapter} ${mission.chapter}</span>${whoBadge(mission)}${mission.missable ? `<span class="badge b-spoil">${t.missable}</span>` : ''}${mission.pnr ? `<a class="badge b-pnr" href="${href(P.missions)}#pnr-h">${t.pnr}</a>` : ''}` : ''}<span>${t.readTime(mins)}</span><span>${t.updated(fmtDate(a.updated || site.updated))}</span></p></div></section>
<section class="band band--tight"><div class="wrap art"><div>
<div class="prose${a.spoiler ? ' spoiler-wrap' : ''}"${a.spoiler ? ` data-sp-ch="${spCh(a)}"` : ''}>${a.spoiler ? spGate(spCh(a)) : ''}${a.teaser || a._teaser ? `<p class="art__recap"><b>${esc(t.recapH)}:</b> ${esc(tx(a.summary))}</p>` : ''}${a.body.map(block).join('\n')}</div>
${(() => { const k = { 'fastest-cars-in-gta-6-top-10': ['fastest', t.race.more], 'fastest-bikes-in-gta-6': ['fastest', t.race.more], 'best-weapons-in-gta-6-by-game-stage': ['best', t.best.link], 'vid-hidden-weapon-variants-chapter-1-names': ['wvars', t.dbNames.wvars] }[a.id]; return k ? `<p class="art__tool"><a class="btn btn--hot btn--sm" href="${href(P[k[0]])}">${esc(k[1])} →</a></p>` : ''; })()}
${RUM_GUIDE.has(a.id) ? `<p class="art__tool"><a class="btn btn--ghost btn--sm btn--wrap" href="${href(P.rumours + '#r-' + RUM_GUIDE.get(a.id))}">${esc(t.rum.onTower)} →</a></p>` : ''}${SETX_GUIDE.has(a.id) && P.setx && ITEMS('settings').length ? `<p class="art__tool"><a class="btn btn--hot btn--sm btn--wrap" href="${href(P.setx)}">${esc(t.dbNames.setx)}: ${esc(t.dbDesc.setx)} →</a></p>` : ''}${FIX_GUIDE.has(a.id) && (D.fixes.symptoms || []).length ? `<p class="art__tool"><a class="btn btn--hot btn--sm btn--wrap" href="${href(P.fixes)}">${esc(t.dbNames.fixes)}: ${esc(t.dbDesc.fixes)} →</a></p>` : ''}${CODE_GUIDE.has(a.id) ? `<p class="art__tool"><a class="btn btn--ghost btn--sm btn--wrap" href="${href(P.codes + '#k-' + ITEMS('codes').find((c) => c.guide === a.id).id)}">${esc(t.vk.cta)} →</a></p>` : ''}${MYS_GUIDE.has(a.id) && P.mysteries ? `<p class="art__tool"><a class="btn btn--ghost btn--sm btn--wrap" href="${href(P.mysteries + '#c-' + MYS_GUIDE.get(a.id))}">${esc(t.mb.cta)} →</a></p>` : ''}
${GUIDE_LAYERS[a.id] ? mapTable(GUIDE_LAYERS[a.id], a.title && a.title.en) : ''}
${mission ? `<p style="margin-top:28px"><label class="switch" style="font-size:16px"><input type="checkbox" class="check" data-trk="missions:${esc(mission.id)}"> ${t.done}</label></p>` : ''}
${prev || next ? `<nav class="prevnext">${prev ? `<a href="${href(P.guide(prev))}"><small>← ${t.prev}</small><b>${esc(tx(prev.title))}</b></a>` : '<span></span>'}${next ? `<a href="${href(P.guide(next))}"><small>${t.next} →</small><b>${esc(tx(next.title))}</b></a>` : ''}</nav>` : ''}
</div><aside class="side">
${heads.length >= 2 ? `<section class="box"><h2>${t.onThisPage}</h2><ul class="toc">${heads.map((h) => `<li><a href="#${hid(tx(h.text))}">${esc(tx(h.text))}</a></li>`).join('')}</ul></section>` : ''}
<section class="box"><h2>${t.share}</h2><div class="share"><a href="https://twitter.com/intent/tweet?url=${shareU}&amp;text=${shareT}" target="_blank" rel="noopener" aria-label="X">${ICONS.x}</a><a href="https://www.facebook.com/sharer/sharer.php?u=${shareU}" target="_blank" rel="noopener" aria-label="Facebook">${ICONS.fb}</a><a href="https://www.reddit.com/submit?url=${shareU}&amp;title=${shareT}" target="_blank" rel="noopener" aria-label="Reddit">${ICONS.rd}</a><a href="https://wa.me/?text=${shareT}%20${shareU}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICONS.wa}</a><a href="https://bsky.app/intent/compose?text=${shareT}%20${shareU}" target="_blank" rel="noopener" aria-label="Bluesky">${ICONS.bsky}</a><a href="mailto:?subject=${shareT}&amp;body=${shareU}" aria-label="E-mail">${ICONS.mail}</a><button type="button" data-copy aria-label="${t.copyLink}">${ICONS.link}</button></div></section>
${IG ? `<section class="box box--ig"><h2>${esc(t.follow.h)}</h2><p>${esc(t.follow.p)}</p><a class="btn btn--hot btn--sm" href="${IG}" target="_blank" rel="noopener">${ICONS.ig} ${esc(t.follow.btn)}</a></section>` : ''}
${srcList(a.sources)}
${related.length ? `<section class="box"><h2>${t.related}</h2><ul class="srcs">${related.map((r) => `<li><a href="${href(P.guide(r))}">${esc(tx(r.title))}</a></li>`).join('')}</ul></section>` : ''}
<p style="font-size:13px;color:var(--ink-3);margin:0">${esc(t.sourcesNote)}</p>
</aside></div></section></article>`,
    });
    addS({ y: 'guide', t: tx(a.title), s: pubSum(a), c: C[a.chapter][0], k: (a.tags || []).join(' '), x: bodyTxt.slice(0, 5000), u: P.guide(a), sp: spCh(a), w: a.kind === 'walkthrough' ? 0.9 : 1 });
  }

  // 3D cesta příběhem: mise jako zastávky na „dálnici“ (CSS 3D jako časová osa); otevře se u první neodškrtnuté mise, spoilery rozmazané podle postupu
  const CHCOL = ['#FF3E9A', '#FF8A3D', '#FFD36E', '#2EE6D6', '#8B5CF6'];
  const road3d = () => { const L = t.road3d; const ms = missionOrder; if (ms.length < 3) return '';
    const first = {}; ms.forEach((m, i) => { if (first[m.chapter] == null) first[m.chapter] = i; });
    return `<section class="band band--tight tl3d tl3d--road" data-tl3d data-start="progress" hidden aria-labelledby="road3d-h"><div class="wrap"><h2 class="h-sec" id="road3d-h">${esc(L.h)}</h2><p class="tl3d__lead">${esc(L.lead)}</p>
<div class="tl3d__jump" role="group" aria-label="${esc(L.jump)}">${Object.entries(first).map(([ch, i]) => `<button class="chip" type="button" data-tl-go="${i}" style="--k:${CHCOL[(ch - 1) % 5]}">${esc(L.ch(ch))}</button>`).join('')}</div>
<div class="tl3d__stage" aria-hidden="true"><div class="tl3d__world">${ms.map((m, i) => { const w = WALK[m.id]; return `<a class="tl3d__card" href="${w ? href(P.guide(w)) : '#' + esc(m.id)}" tabindex="-1" style="--i:${i};--k:${CHCOL[(m.chapter - 1) % 5]}" data-i="${i}" data-trk-id="missions:${esc(m.id)}"${m.pnr ? ' data-gate="1"' : ''}${m.spoiler ? ` data-sp="${m.chapter || 6}" data-sp-ph="${esc(L.hidden(m.chapter))}"` : ''}><span class="tl3d__kind">${esc(L.ch(m.chapter))} · ${esc(t.mtypes[m.type] || m.type)}</span><span class="tl3d__sub">${esc(m.protagonist === 'Jason' ? t.whoJ : m.protagonist === 'Lucia' ? t.whoL : m.protagonist === 'Both' ? t.whoB : '')}${m.missable ? ` · ${esc(t.missable)}` : ''}${m.pnr ? ` · ${esc(t.pnr)}` : ''}</span><b class="name">${esc(m.name)}</b><i class="tl3d__done" aria-hidden="true">✓</i></a>`; }).join('')}<div class="tl3d__road"></div></div></div>
<div class="tl3d__ctl"><button class="iconbtn" type="button" data-tl-step="-1" aria-label="${esc(L.prev)}">‹</button><input type="range" min="0" max="${ms.length - 1}" step="1" value="0" aria-label="${esc(L.range)}" data-tl-range><button class="iconbtn" type="button" data-tl-step="1" aria-label="${esc(L.next)}">›</button></div>
<p class="tl3d__now" aria-live="polite" data-here="${esc(L.here)}" data-done="${esc(L.done)}"></p><p class="tl3d__hint">${esc(L.hint)}</p></div></section>`; };
  // Body bez návratu: brány (CSS 3D, 2D seznam pod nimi) s propásnutelnými misemi před každou bránou; odškrtávání sdílí klíče missions:<id> s tabulkou
  const pnrGates = () => { const L = t.pnrGate; const ms = missionOrder; const gates = ms.filter((m) => m.pnr); if (!gates.length) return '';
    let prev = -1;
    const items = gates.map((g) => { const gi = ms.indexOf(g); const miss = ms.slice(prev + 1, gi).filter((m) => m.missable); prev = gi; return { g, miss }; });
    const ch = (g) => t.road3d.ch(g.chapter);
    return `<section class="band band--tight pnr" data-pnr aria-labelledby="pnr-h" data-next="${esc(L.next)}" data-next-ok="${esc(L.nextOk)}" data-all="${esc(L.allPassed)}" data-left="${esc(L.left)}" data-ready="${esc(L.ready)}" data-passed="${esc(L.passed)}"><div class="wrap"><h2 class="h-sec" id="pnr-h">${esc(L.h)}</h2><p class="tl3d__lead">${esc(L.lead)}</p>
<p class="pnr__next" aria-live="polite" data-pnr-next></p>
<ol class="pnr__gates">${items.map(({ g, miss }, i) => `<li class="pnr__gate" data-pnr-gate="missions:${esc(g.id)}" data-pnr-ch="${esc(ch(g))}" data-pnr-miss="${miss.map((m) => 'missions:' + m.id).join(' ')}" style="--k:${CHCOL[(g.chapter - 1) % 5]};--g:${i}">
<button class="pnr__arch" type="button" aria-expanded="false" aria-controls="pnr-l-${i}" aria-label="${esc(L.open.replace('{ch}', ch(g)))}"><span class="pnr__post" aria-hidden="true"></span><span class="pnr__post pnr__post--r" aria-hidden="true"></span><span class="pnr__face"${g.spoiler ? ` data-sp="${g.chapter}"` : ''}><span class="tl3d__kind">${esc(ch(g))}</span><b class="name">${esc(g.name)}</b><span class="pnr__st" data-pnr-st>${miss.length ? esc(L.left.replace('{n}', miss.length)) : esc(L.ready)}</span></span></button>
<div class="pnr__list" id="pnr-l-${i}" hidden><h3>${esc(L.before)}</h3>${miss.length ? `<ul>${miss.map((m) => `<li${m.spoiler ? ` data-sp="${m.chapter}"` : ''}><label><input type="checkbox" class="check" data-trk="missions:${esc(m.id)}"> <span class="name">${esc(m.name)}</span></label> <small>${esc(t.road3d.ch(m.chapter))} · <a href="${href(P.missions)}#${esc(m.id)}">${esc(L.row)}</a></small></li>`).join('')}</ul>` : `<p>${esc(L.none)}</p>`}<p class="pnr__mark"><label><input type="checkbox" class="check" data-trk="missions:${esc(g.id)}"> ${esc(L.mark)}</label></p></div></li>`).join('')}</ol>
<p class="tl3d__hint">${esc(L.src)}</p></div></section>`; };
  // ================= MISE =================
  const mByCh = {}; for (const m of missionOrder) (mByCh[m.chapter] ||= []).push(m);
  page(P.missions, {
    title: t.dbNames.missions, desc: t.dbDesc.missions, alt: altSeg('missions'), ld: ldCrumbs([[P.missions, t.dbNames.missions]]),
    body: `${pageHead(t.dbNames.missions, t.dbDesc.missions, [[null, t.dbNames.missions]], ITEMS('strangers').length ? `<p><a class="btn btn--ghost btn--sm" href="${href(P.strangers)}">${esc(t.dbNames.strangers)} →</a> <small style="color:var(--ink-3)">${esc(t.dbDesc.strangers)}</small></p>` : '')}${road3d()}${pnrGates()}
<section class="band band--tight"><div class="wrap" data-filterable>
<div class="trk" data-trk-group="missions"><div class="ring"><span>0%</span></div><div class="trk__txt"><b data-trk-txt></b><small>${t.trackerNote}</small></div><button class="btn btn--ghost btn--sm" type="button" data-trk-reset="missions">${t.resetP}</button></div>
${filterBar({ sp: true, extra: `<select class="finput" data-f="type" aria-label="${t.filter}"><option value="">${t.all}</option>${[...new Set(ITEMS('missions').map((m) => m.type))].map((k) => `<option value="${k}">${esc(t.mtypes[k] || k)}</option>`).join('')}</select><span class="chips" role="group" aria-label="${esc(t.whoH)}">${[['jason', t.whoJ], ['lucia', t.whoL], ['both', t.whoB]].map(([v, n]) => `<button class="chip" type="button" data-f-chip="who" data-v="${v}" aria-pressed="false">${esc(n)}</button>`).join('')}<button class="chip" type="button" data-f-chip="flag" data-v="missable" aria-pressed="false">${t.missable}</button><button class="chip" type="button" data-f-chip="flag" data-v="pnr" aria-pressed="false">${t.pnr}</button></span>` })}
${Object.entries(mByCh).map(([ch, ms]) => `<div class="chgroup"><h2>${t.cols.chapter} ${ch}</h2><span class="badge b-kind">${t.items(ms.length)}</span></div><div class="tblwrap"><table><thead><tr><th></th><th class="num">#</th><th>${t.cols.name}</th><th>${t.cols.protagonist}</th><th>${t.cols.giver}</th><th>${t.cols.category}</th></tr></thead><tbody>${ms.map((m) => { const w = WALK[m.id]; return `<tr id="${esc(m.id)}" data-row data-type="${esc(m.type)}" data-who="${whoKey(m)}"${m.missable || m.pnr ? ` data-flag="${m.missable ? 'missable' : 'pnr'}"` : ''}${m.spoiler ? ` data-sp="${m.chapter || 6}"` : ''} data-text="${esc(norm(m.name + ' ' + (m.giver || '')))}"><td><input type="checkbox" class="check" data-trk="missions:${esc(m.id)}" aria-label="${t.done}: ${esc(m.name)}"></td><td class="num">${m.order}</td><td><span class="name">${w ? `<a href="${href(P.guide(w))}">${esc(m.name)}</a>` : esc(m.name)}</span>${m.missable ? ` <span class="badge b-spoil">${t.missable}</span>` : ''}${m.pnr ? ` <a class="badge b-pnr" href="#pnr-h">${t.pnr}</a>` : ''}${w ? ` <span class="badge b-ok">${t.walkthrough}</span>` : ''}${m.tip ? `<br><small style="color:var(--ink-3)">${esc(tx(m.tip))}</small>` : ''}</td><td>${whoBadge(m) || '–'}</td><td>${esc(m.giver || '–')}</td><td><span class="badge b-kind">${esc(t.mtypes[m.type] || m.type)}</span></td></tr>`; }).join('')}</tbody></table></div>`).join('')}
</div></section>`,
  });
  for (const m of ITEMS('missions')) { const w = WALK[m.id]; addS({ y: 'mission', t: m.name, s: `${t.cols.chapter} ${m.chapter}${m.giver ? ' · ' + m.giver : ''}${m.protagonist ? ' · ' + m.protagonist : ''}`, c: t.dbNames.missions, k: m.type, u: w ? P.guide(w) : P.missions + '#' + m.id, sp: m.spoiler ? m.chapter || 6 : 0, w: 1.1 }); }

  // ================= STRANGERS & FREAKS: všechny vedlejší linky s odškrtáváním (trk strangers:<linka>:<n>) =================
  if (ITEMS('strangers').length) {
    const sf = t.sf; const SFI = ITEMS('strangers'); const nMis = SFI.reduce((n, q) => n + q.missions.length, 0);
    const mByName = new Map(ITEMS('missions').map((m) => [norm(m.name), m]));
    const sfGuides = (q) => GUIDES.filter((a) => !a.spoiler && a.kind !== 'walkthrough' && [q.giver, q.alias].filter(Boolean).some((n) => new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(a.title.en))).slice(0, 3);
    const whoOf = (q) => [...new Set([q.who, ...q.missions.map((m) => m.who)].filter(Boolean))];
    const flagsOf = (q) => [q.trophy ? 'trophy' : '', q.missions.some((m) => m.missable) ? 'missable' : '', q.own ? 'own' : '', q.ue ? 'ue' : ''].filter(Boolean).join(' ');
    const groups = [0, 1, 2, 3, 4].map((c) => [c, SFI.filter((q) => q.chapter === c)]).filter(([, l]) => l.length);
    const card = (q) => { const who = whoOf(q); const gd = sfGuides(q);
      return `<article class="sfc" id="${esc(q.id)}" data-row data-who="${who.join(' ')}" data-flag="${flagsOf(q)}" data-text="${esc(norm([q.giver, q.alias, ...q.missions.map((m) => m.name)].join(' ')))}" data-trk-group="strangers:${esc(q.id)}">
<header class="sfc__h"><h3>${esc(q.giver)}${q.alias ? ` <small>${esc(q.alias)}</small>` : ''}</h3><span class="sfc__n" data-trk-txt>0/${q.missions.length}</span></header>
<p class="sfc__b">${q.trophy ? `<span class="badge b-ok">${esc(sf.trophyY)}</span>` : q.trophy === null ? `<span class="badge b-rep">${esc(sf.trophyQ)}</span>` : ''}${q.own ? `<span class="badge b-kind">${esc(sf.own)}</span>` : ''}${q.who === 'jason' ? `<span class="badge who who--jason">${esc(t.whoJ)}</span>` : q.who === 'lucia' ? `<span class="badge who who--lucia">${esc(t.whoL)}</span>` : ''}${q.ue ? `<span class="badge b-spoil">${esc(sf.ue)}</span>` : ''}</p>
<ol class="sfc__m">${q.missions.map((m, i) => { const db = mByName.get(norm(m.name)); const w = db && WALK[db.id]; return `<li><label><input type="checkbox" class="check" data-trk="strangers:${esc(q.id)}:${i + 1}" aria-label="${t.done}: ${esc(m.name)}"><span>${w ? `<a href="${href(P.guide(w))}">${esc(m.name)}</a>` : esc(m.name)}</span></label>${m.missable ? ` <span class="badge b-spoil">${t.missable}</span>` : ''}${m.who === 'jason' ? ` <span class="badge who who--jason">${esc(t.whoJ)}</span>` : m.who === 'lucia' ? ` <span class="badge who who--lucia">${esc(t.whoL)}</span>` : ''}${m.night ? ` <span class="badge b-kind">${esc(sf.night)}</span>` : ''}</li>`; }).join('')}</ol>
${q.note ? `<p class="sfc__note">${esc(tx(q.note))}</p>` : ''}${gd.length ? `<p class="sfc__g">${esc(sf.guides)}: ${gd.map((a) => `<a href="${href(P.guide(a))}">${esc(tx(a.title))}</a>`).join(' · ')}</p>` : ''}</article>`; };
    page(P.strangers, {
      title: sf.title, desc: `${sf.lead}`.slice(0, 158), alt: altSeg('strangers'), lastmod: D.strangers.updated,
      ld: [ldCrumbs([[P.missions, t.dbNames.missions], [P.strangers, t.dbNames.strangers]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: sf.list, numberOfItems: SFI.length, itemListElement: SFI.map((q, i) => ({ '@type': 'ListItem', position: i + 1, name: q.giver + (q.alias ? ` (${q.alias})` : ''), url: abs(P.strangers + '#' + q.id) })) }],
      body: `${pageHead(sf.h1, sf.lead, [[P.missions, t.dbNames.missions], [null, t.dbNames.strangers]])}
<section class="band band--tight"><div class="wrap" data-filterable>
<div class="trk" data-trk-group="strangers"><div class="ring"><span>0%</span></div><div class="trk__txt"><b data-trk-txt></b><small>${esc(sf.questlines(SFI.length))} · ${esc(sf.missionsN(nMis))} · ${t.trackerNote}</small></div><button class="btn btn--ghost btn--sm" type="button" data-trk-reset="strangers">${t.resetP}</button></div>
<aside class="note sf-trophy"><strong>${esc(sf.trophyH)}</strong><p>${esc(sf.trophyP)}</p></aside>
${filterBar({ extra: `<span class="chips" role="group" aria-label="${esc(t.filter)}">${[['who', 'jason', t.whoJ], ['who', 'lucia', t.whoL], ['flag', 'trophy', sf.fTrophy], ['flag', 'missable', t.missable], ['flag', 'own', sf.own]].map(([k, v, n]) => `<button class="chip" type="button" data-f-chip="${k}" data-v="${v}" aria-pressed="false">${esc(n)}</button>`).join('')}</span>` })}
${groups.map(([c, l]) => `<div class="chgroup"><h2>${esc(c ? sf.ch(c) : sf.any)}</h2><span class="badge b-kind">${esc(sf.questlines(l.length))}</span></div><div class="sfgrid">${l.map(card).join('')}</div>`).join('')}
<p class="sf-src">${esc(sf.src)}</p>${srcList(D.strangers.sources)}
</div></section>`,
    });
    for (const q of SFI) addS({ y: 'mission', t: `${q.giver}${q.alias ? ' (' + q.alias + ')' : ''} – Strangers & Freaks`, s: q.missions.map((m) => m.name).join(', '), c: t.dbNames.strangers, k: 'strangers ' + (q.alias || ''), u: P.strangers + '#' + q.id, w: 1.1 });
  }


  // ================= NÁSTĚNKA ZÁHAD: tajemství a easter eggy se stavem (trk mysteries:<id>) =================
  // 2D karty případů vždy; nástěnka = schematická Leonida v CSS 3D (stejný mechanismus jako mapový stůl, data-mt3) se špendlíky a provázky stop.
  const MYS = ITEMS('mysteries').map((m) => ({ ...m, g: GUIDES.find((a) => a.id === m.guide) })).filter((m) => m.g && MAPD.areas[m.area]);
  if (MYS.length) {
    const MB = t.mb; const MBC = { solved: '#5FD38A', partial: '#FFB347', open: '#FF3E9A' };
    const thr = MYS.flatMap((m, i) => (m.threads || []).map((x) => ({ m, i, x })));
    const nOpen = thr.filter((x) => x.x.kind === 'unsolved').length + MYS.filter((m) => m.state === 'open').length;
    const pt = (id) => MAPD.areas[id]; const regIds = new Set(ITEMS('regions').map((r) => r.id)); const secL = MAPD.layers.find((l) => l.id === 'secrets');
    const areaLink = (id) => (regIds.has(id) ? `<a href="${href(P.region(id))}">${esc(pt(id)[0])}</a>` : esc(pt(id)[0]));
    const stamp = (s) => `<span class="mcase__stamp mcase__stamp--${s}" title="${esc(MB.stT[s])}">${esc(MB.st[s])}</span>`;
    const thBadge = (k) => `<span class="mth mth--${k}" title="${esc(MB.thT[k])}">${esc(MB.th[k])}</span>`;
    const pin = (m, i) => { const a = pt(m.area); return `<a class="mt3__pin mb3__pin" data-mb="${esc(m.id)}" href="#c-${esc(m.id)}" style="--x:${((a[2] + (m.dx || 0)) / 10).toFixed(1)}%;--y:${((a[3] + (m.dy || 0)) / 15).toFixed(2)}%;--h:${m.state === 'solved' ? 18 : 30}px;--c:${MBC[m.state]}" aria-label="${esc(`${MB.case} ${i + 1}: ${tx(m.name)} – ${MB.st[m.state]}`)}"><span class="mt3__bar" aria-hidden="true"><i></i><i></i></span><span class="mt3__lbl" aria-hidden="true"><b>${i + 1}</b><span> ${esc(tx(m.name))}</span></span></a>`; };
    const strings = MYS.filter((m) => (m.trail || []).length > 1).map((m) => { const ps = m.trail.map(pt).filter(Boolean); return `<g data-mb="${esc(m.id)}" style="--c:${MBC[m.state]}"><polyline points="${ps.map((a) => `${a[2]},${a[3]}`).join(' ')}"/>${ps.slice(0, -1).map((a) => `<circle cx="${a[2]}" cy="${a[3]}" r="9"/>`).join('')}</g>`; }).join('');
    const card = (m, i) => `<article class="mcase" id="c-${esc(m.id)}" data-row data-mb="${esc(m.id)}" data-state="${m.state}" data-flag="${[m.missable ? 'missable' : '', m.ue ? 'ue' : ''].filter(Boolean).join(' ')}" data-text="${esc(norm([tx(m.name), tx(m.hook), tx(m.reward), pt(m.area)[0]].join(' ')))}" style="--c:${MBC[m.state]}">
<header class="mcase__h"><span class="mcase__n">${esc(MB.case)} ${String(i + 1).padStart(2, '0')}</span>${stamp(m.state)}</header>
<h3><a href="${href(P.guide(m.g))}">${esc(tx(m.name))}</a></h3><p class="mcase__hook">${esc(tx(m.hook))}</p>
<dl class="mcase__kv"><dt>${esc(MB.where)}</dt><dd>${areaLink(m.area)}${secL && MAPD.items.some((it) => it.layer === 'secrets' && it.area === m.area) ? ` · <a href="${href(lyrU(secL) + '#a-' + m.area)}">${esc(MB.onMap)}</a>` : ''}${(m.trail || []).length > 1 ? ` <small>· ${esc(MB.trail(m.trail.length))}</small>` : ''}</dd><dt>${esc(MB.req)}</dt><dd>${esc(tx(m.req))}</dd><dt>${esc(MB.reward)}</dt><dd>${esc(tx(m.reward))}</dd></dl>
${(m.threads || []).length ? `<ul class="mcase__th">${m.threads.map((x) => `<li>${thBadge(x.kind)} ${esc(tx(x.text))}</li>`).join('')}</ul>` : ''}
<p class="mcase__b">${badge(m.g.status)}${m.missable ? `<span class="badge b-spoil">${esc(t.missable)}</span>` : ''}${m.ue ? `<span class="badge b-kind">${esc(MB.ue)}</span>` : ''}</p>
<footer class="mcase__f"><label><input type="checkbox" class="check" data-trk="mysteries:${esc(m.id)}" aria-label="${esc(MB.done)}: ${esc(tx(m.name))}"><span>${esc(MB.done)}</span></label><a class="btn btn--ghost btn--sm" href="${href(P.guide(m.g))}">${esc(MB.guide)} →</a></footer></article>`;
    const cnt = (s) => MYS.filter((m) => m.state === s).length;
    const board = `<section class="mt3 mb3" data-mt3 data-mb3 aria-labelledby="mb3-h"><div class="mt3__head"><div><h2 id="mb3-h">${esc(MB.boardH)}</h2><p class="mb3__lead">${esc(MB.boardLead)}</p></div><ul class="mb3__key">${['solved', 'partial', 'open'].map((s) => `<li style="--c:${MBC[s]}">${esc(MB.st[s])} <b>${cnt(s)}</b></li>`).join('')}</ul></div>
<div class="mt3__grid"><div class="mt3__stage" data-mt3-stage tabindex="0" role="group" aria-label="${esc(MB.stage)}"><div class="mt3__plane">${LB_SVG()}<svg class="mb3__str" viewBox="0 0 1000 1500" aria-hidden="true" focusable="false">${strings}</svg><div class="mt3__set">${MYS.map(pin).join('')}</div></div>
<div class="mt3__ctl"><button type="button" class="iconbtn" data-mt3-rot="-1" aria-label="${esc(MB.left)}">↺</button><button type="button" class="chip" data-mt3-flat aria-pressed="false">${esc(MB.flat)}</button><button type="button" class="iconbtn" data-mt3-rot="1" aria-label="${esc(MB.right)}">↻</button></div></div>
<div class="mt3__side"><h3>${esc(MB.threadsH)}</h3><p class="mt3__sum">${esc(MB.threadsLead)}</p><ol class="mb3__thr">${thr.map(({ m, i, x }) => `<li><a href="#c-${esc(m.id)}" data-mb="${esc(m.id)}"><b>${i + 1}</b> ${esc(tx(m.name))}</a> ${thBadge(x.kind)}<span>${esc(tx(x.text))}</span></li>`).join('')}</ol></div></div></section>`;
    const openTxt = thr.filter((x) => x.x.kind === 'unsolved').map((x) => tx(x.x.text).replace(/[.–].*$/, '').trim()).concat(MYS.filter((m) => m.state === 'open').map((m) => tx(m.name))).join('; ');
    const srcs = uniq(MYS.flatMap((m) => (m.g.sources || []).slice(0, 1)), (s) => (typeof s === 'string' ? s : s.url));
    const faq = [[MB.q1, MB.a1(openTxt)], [MB.q2, MB.a2]];
    page(P.mysteries, {
      title: MB.title(MYS.length, nOpen), desc: MB.desc(MYS.length, nOpen).slice(0, 158), alt: altSeg('mysteries'), lastmod: D.mysteries.updated,
      ld: [ldCrumbs([[P.chapter('tajemstvi'), C.tajemstvi[0]], [P.mysteries, t.dbNames.mysteries]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: MB.h1, numberOfItems: MYS.length, itemListElement: MYS.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: tx(m.name), url: abs(P.guide(m.g)) })) }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
      body: `${pageHead(MB.h1, MB.lead(MYS.length, nOpen), [[P.chapter('tajemstvi'), C.tajemstvi[0]], [null, t.dbNames.mysteries]])}
<section class="band band--tight"><div class="wrap">${board}</div></section>
<section class="band band--tight"><div class="wrap" data-filterable>
<div class="trk" data-trk-group="mysteries"><div class="ring"><span>0%</span></div><div class="trk__txt"><b data-trk-txt></b><small>${esc(MB.progress(MYS.length))} · ${t.trackerNote}</small></div><button class="btn btn--ghost btn--sm" type="button" data-trk-reset="mysteries">${t.resetP}</button></div>
${filterBar({ extra: `<span class="chips" role="group" aria-label="${esc(MB.fState)}">${['solved', 'partial', 'open'].map((s) => `<button class="chip" type="button" data-f-chip="state" data-v="${s}" aria-pressed="false">${esc(MB.st[s])}</button>`).join('')}${[['missable', MB.fMiss], ['ue', MB.fUe]].map(([v, n]) => `<button class="chip" type="button" data-f-chip="flag" data-v="${v}" aria-pressed="false">${esc(n)}</button>`).join('')}</span>` })}
<div class="mgrid">${MYS.map(card).join('')}</div>
<section class="box"><h2>${esc(MB.faqH)}</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="sf-src">${esc(MB.srcNote)}</p>${srcList(srcs)}
</div></section>`,
    });
    addS({ y: 'page', t: MB.h1, s: MB.desc(MYS.length, nOpen), c: t.dbNames.mysteries, k: 'mysteries easter eggs secrets unsolved zahady tajemstvi zagadki', u: P.mysteries, w: 1.2 });
  }

  // ================= TREZOR KÓDŮ: pevné kódy k trezorům, dveřím a garážím (trk codes:<id>) =================
  // 2D seznam karet vždy; nahoře CSS 3D trezor s klávesnicí (vault.js, bez knihovny): číslice zužují seznam, známý kód otevře dvířka.
  const KOD = ITEMS('codes').map((c) => ({ ...c, g: GUIDES.find((a) => a.id === c.guide) })).filter((c) => c.g);
  if (KOD.length) {
    const VK = t.vk; const KC = { hideout: '#FF3E9A', secret: '#7C5CFF', story: '#FFB347', property: '#2EC4B6', unsolved: '#9AA0B4' };
    const KINDS = ['hideout', 'secret', 'story', 'property', 'unsolved'].filter((k) => KOD.some((c) => c.kind === k));
    const nH = KOD.filter((c) => c.kind === 'hideout').length; const nFix = KOD.filter((c) => c.kind !== 'unsolved').length;
    const regIds = new Set(ITEMS('regions').map((r) => r.id)); const ar = (id) => MAPD.areas[id];
    const areaTxt = (c) => (c.area && ar(c.area) ? (regIds.has(c.area) ? `<a href="${href(P.region(c.area))}">${esc(ar(c.area)[0])}</a>` : esc(ar(c.area)[0])) : '');
    const sp = (c) => (c.g.spoiler ? spCh(c.g) : 0);
    const card = (c) => `<article class="vcode" id="k-${esc(c.id)}" data-row data-code="${esc(c.code)}" data-kind="${c.kind}"${sp(c) ? ` data-sp="${sp(c)}"` : ''} data-text="${esc(norm([c.code, tx(c.place), tx(c.clue), tx(c.gang), tx(c.g.title), c.area && ar(c.area) ? ar(c.area)[0] : ''].join(' ')))}" style="--c:${KC[c.kind]}">
<header class="vcode__h"><span class="vcode__k">${esc(VK.kinds[c.kind])}</span><span class="vcode__l">${esc(VK.locks[c.lock || 'safe'])}</span>${badge(c.g.status)}</header>
<p class="vcode__n" aria-label="${esc(VK.lcd)}: ${esc(c.code.split('').join(' '))}"><span class="name">${esc(c.code)}</span><button type="button" class="iconbtn vcode__cp" data-vk-copy="${esc(c.code)}" aria-label="${esc(VK.copy)} ${esc(c.code)}">⧉</button></p>
<h3 class="vcode__t"><a href="${href(P.guide(c.g))}">${esc(tx(c.place))}</a></h3>
<dl class="vcode__kv">${c.gang ? `<dt>${esc(VK.gang)}</dt><dd>${esc(tx(c.gang))}</dd>` : ''}${c.area && ar(c.area) ? `<dt>${esc(VK.where)}</dt><dd>${areaTxt(c)}</dd>` : ''}${c.clue ? `<dt>${esc(VK.clue)}</dt><dd><small>${esc(tx(c.clue))}</small></dd>` : ''}</dl>
<footer class="vcode__f">${c.kind === 'unsolved' ? `<span class="vcode__q">${esc(VK.unsolvedNote)}</span>` : `<label><input type="checkbox" class="check" data-trk="codes:${esc(c.id)}" aria-label="${esc(VK.done)}: ${esc(c.code)} – ${esc(tx(c.place))}"><span>${esc(VK.done)}</span></label>`}<a class="btn btn--ghost btn--sm" href="${href(P.guide(c.g))}">${esc(VK.guide)} →</a></footer></article>`;
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    const vault = `<section class="vk" data-vk aria-labelledby="vk-h"><div class="vk__txt"><h2 id="vk-h">${esc(VK.vaultH)}</h2><p>${esc(VK.vaultLead)}</p><p class="vk__res" data-vk-res aria-live="polite"></p><p class="vk__actions"><button type="button" class="btn btn--ghost btn--sm" data-vk-rand>🎲 ${esc(VK.random)}</button></p></div>
<div class="vk__stage"><div class="vk__box" data-vk-box><div class="vk__body" aria-hidden="true"><i class="vk__side vk__side--l"></i><i class="vk__side vk__side--r"></i><i class="vk__side vk__side--t"></i><div class="vk__inside"><b data-vk-in-code></b><span data-vk-in-place></span></div></div>
<div class="vk__door" aria-hidden="true"><span class="vk__wheel"><i></i><i></i><i></i></span><span class="vk__bolt"></span></div>
<div class="vk__pad" role="group" aria-label="${esc(VK.pad)}"><output class="vk__lcd" data-vk-lcd aria-label="${esc(VK.lcd)}">${esc(VK.idle)}</output><div class="vk__keys">${keys.map((k) => `<button type="button" class="vk__key" data-vk-key="${k === 'C' ? 'clear' : k === '⌫' ? 'back' : k}"${k === 'C' ? ` aria-label="${esc(VK.clear)}"` : k === '⌫' ? ` aria-label="${esc(VK.back)}"` : ''}>${k}</button>`).join('')}</div></div></div></div></section>`;
    // CSS 3D mapový stůl (stejný mechanismus jako nástěnka záhad, data-mt3): špendlík = kód, víc kódů v oblasti vedle sebe
    const byA = {}; for (const c of KOD) if (c.area && ar(c.area)) (byA[c.area] = byA[c.area] || []).push(c);
    const pins = Object.entries(byA).flatMap(([aid, cs]) => cs.map((c, j) => { const a = ar(aid); const dx = (j - (cs.length - 1) / 2) * 26; return `<a class="mt3__pin mb3__pin" href="#k-${esc(c.id)}" style="--x:${((a[2] + dx) / 10).toFixed(1)}%;--y:${(a[3] / 15).toFixed(2)}%;--h:${c.kind === 'hideout' ? 26 : 34}px;--c:${KC[c.kind]}"${sp(c) ? ` data-sp="${sp(c)}"` : ''} aria-label="${esc(`${c.code} – ${tx(c.place)}`)}"><span class="mt3__bar" aria-hidden="true"><i></i><i></i></span><span class="mt3__lbl" aria-hidden="true"><b>${esc(c.code)}</b></span></a>`; }));
    const board = `<section class="mt3 mb3 vkm" data-mt3 aria-labelledby="vkm-h"><div class="mt3__head"><div><h2 id="vkm-h">${esc(VK.mapH)}</h2><p class="mb3__lead">${esc(VK.mapLead)}</p></div><ul class="mb3__key">${KINDS.filter((k) => KOD.some((c) => c.kind === k && c.area)).map((k) => `<li style="--c:${KC[k]}">${esc(VK.kinds[k])} <b>${KOD.filter((c) => c.kind === k && c.area).length}</b></li>`).join('')}</ul></div>
<div class="mt3__grid"><div class="mt3__stage" data-mt3-stage tabindex="0" role="group" aria-label="${esc(VK.mapStage)}"><div class="mt3__plane">${LB_SVG()}<div class="mt3__set">${pins.join('')}</div></div>
<div class="mt3__ctl"><button type="button" class="iconbtn" data-mt3-rot="-1" aria-label="${esc(t.mb.left)}">↺</button><button type="button" class="chip" data-mt3-flat aria-pressed="false">${esc(t.mb.flat)}</button><button type="button" class="iconbtn" data-mt3-rot="1" aria-label="${esc(t.mb.right)}">↻</button></div></div>
<div class="mt3__side"><h3>${esc(VK.byArea)}</h3><ol class="mb3__thr">${Object.entries(byA).sort((x, y) => y[1].length - x[1].length).map(([aid, cs]) => `<li><a href="#k-${esc(cs[0].id)}"><b>${cs.length}</b> ${esc(ar(aid)[0])}</a><span>${cs.map((c) => esc(c.code)).join(' · ')}</span></li>`).join('')}</ol></div></div></section>`;
    const cfg = `<script>window.VKCFG=${json({ s: { idle: VK.idle, no: VK.no, unk: VK.unk, ok: VK.ok, match: VK.match(9, '{c}').replace('9', '{n}'), none: VK.none, copied: VK.copied, opened: VK.opened }, items: KOD.map((c) => ({ id: c.id, c: c.code, p: tx(c.place), u: c.kind === 'unsolved' ? 1 : 0 })) })};</script><script src="${asset('/assets/vault.js')}?v=${site.updated}" defer></script>`;
    const crack = GUIDES.find((a) => a.id === 'how-crack-a-safe-gta-6');
    const srcs = uniq(KOD.flatMap((c) => (c.g.sources || []).slice(0, 3)), (s) => (typeof s === 'string' ? s : s.url));
    const faq = [[VK.q1, VK.a1], [VK.q2, VK.a2], [VK.q3, VK.a3]];
    page(P.codes, {
      title: VK.title(nFix), desc: VK.desc(nFix, nH).slice(0, 158), alt: altSeg('codes'), lastmod: D.codes.updated,
      ld: [ldCrumbs([[P.chapter('penize'), C.penize[0]], [P.codes, t.dbNames.codes]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: VK.h1, numberOfItems: nFix, itemListElement: KOD.filter((c) => c.kind !== 'unsolved').map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${tx(c.place)}: ${c.code}`, url: abs(P.codes) + '#k-' + c.id })) }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
      body: `${pageHead(VK.h1, VK.lead(nFix, nH), [[P.chapter('penize'), C.penize[0]], [null, t.dbNames.codes]])}
<section class="band band--tight"><div class="wrap">${vault}</div></section>
<section class="band band--tight"><div class="wrap">${board}</div></section>
<section class="band band--tight"><div class="wrap" data-filterable>
<div class="trk" data-trk-group="codes"><div class="ring"><span>0%</span></div><div class="trk__txt"><b data-trk-txt></b><small>${esc(VK.progress(nFix))} · ${t.trackerNote}</small></div><button class="btn btn--ghost btn--sm" type="button" data-trk-reset="codes">${t.resetP}</button></div>
${filterBar({ sp: true, extra: `<span class="chips" role="group" aria-label="${esc(VK.fKind)}">${KINDS.map((k) => `<button class="chip" type="button" data-f-chip="kind" data-v="${k}" aria-pressed="false" style="--c:${KC[k]}">${esc(VK.kinds[k])} <b>${KOD.filter((c) => c.kind === k).length}</b></button>`).join('')}</span>` })}
<p class="sf-src">${esc(VK.spoilNote)}</p>
<div class="vgrid">${KOD.map(card).join('')}</div>
<section class="box"><h2>${esc(VK.randomH)}</h2><p>${esc(VK.randomP)}</p>${crack ? `<p><a class="btn btn--ghost btn--sm" href="${href(P.guide(crack))}">${esc(VK.randomCta)} →</a></p>` : ''}</section>
<section class="box"><h2>${esc(VK.faqH)}</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="sf-src">${esc(VK.srcNote)}</p>${srcList(srcs)}
</div></section>`,
      scripts: cfg,
    });
    addS({ y: 'page', t: VK.h1, s: VK.desc(nFix, nH), c: t.dbNames.codes, k: 'codes safe codes door code keypad kody trezor sejf ' + KOD.map((c) => c.code).join(' '), u: P.codes, w: 1.3 });
  }

  // ================= VELIKOST MAPY: Leonida ve stejném měřítku jako jiné hry a skutečná města =================
  // 2D: obrys Leonidy (vlastní schematická mapa, art.mjs) + čtverce o stejné ploše; 3D: CSS vrstvy nad plochou (mapsize.js, bez knihovny).
  if (ITEMS('mapsize').length) {
    const MS = t.ms; const MD = D.mapsize; const SH = leonidaShape(); const loc = { cs: 'cs-CZ', pl: 'pl-PL' }[lang] || 'en-US';
    const fmt = (n, d = 1) => Number(n).toLocaleString(loc, { maximumFractionDigits: d });
    const EST = MD.estimates; const est0 = EST.find((e) => e.default) || EST[0];
    const lo = fmt(Math.min(...EST.map((e) => e.km2)), 0), hi = fmt(Math.max(...EST.map((e) => e.km2)), 0);
    const g5 = MD.items.find((i) => i.id === 'gta5land').km2; const kAvg = fmt(est0.km2 / g5, 1);
    const ITM = MD.items; const sel0 = new Set(MD.defaults[lang] || MD.defaults.en);
    const srcA = (ix) => (ix || []).map((i) => MD.sources[i]).filter(Boolean);
    const srcLinks = (it) => [...srcA(it.src).map((s) => `<a href="${esc(s.url)}" rel="noopener nofollow" target="_blank">${esc(s.title.split(' – ')[0])}</a>`), ...(it.wiki ? [`<a href="${esc(it.wiki)}" rel="noopener nofollow" target="_blank">${esc(MS.cityBadge)}</a>`] : [])].join(', ');
    // geometrie: rámeček F km (čtverec), Leonida i čtverce vystředěné; vše v % rámečku – stejný výpočet má mapsize.js
    const [bx0, by0, bx1, by1] = SH.box; const geo = (E, ids) => { const k = Math.sqrt(E / SH.area); const LW = (bx1 - bx0) * k, LH = (by1 - by0) * k; const sides = ids.map((id) => Math.sqrt(ITM.find((i) => i.id === id).km2)); const F = Math.max(LW, LH, ...sides) * 1.06; const pc = (v) => (v / F * 100).toFixed(2) + '%'; return { F, L: { l: pc((F - LW) / 2), t: pc((F - LH) / 2), w: pc(LW), h: pc(LH) }, sq: ids.map((id, j) => { const sd = sides[j]; return { id, l: pc((F - sd) / 2), t: pc((F - sd) / 2), w: pc(sd) }; }), bar: pc(5) }; };
    const ids0 = ITM.filter((i) => sel0.has(i.id)).sort((a, b) => b.km2 - a.km2).map((i) => i.id); const G = geo(est0.km2, ids0);
    const sqHtml = G.sq.map((q, j) => { const it = ITM.find((i) => i.id === q.id); return `<div class="ms__sq" data-id="${it.id}" style="--c:${it.c};--i:${j};left:${q.l};top:${q.t};width:${q.w};height:${q.w}"><span>${esc(MS.names[it.id])}</span></div>`; }).join('');
    const ratioTxt = (E, it) => { const nm = MS.names[it.id]; const r = it.km2 / E; return r > 1.1 ? MS.bigger(nm, 'Leonida', fmt(r, 1)) : r < 1 / 1.1 ? MS.fits(fmt(1 / r, 1), nm) : MS.same(nm); };
    const ratios0 = ITM.filter((i) => sel0.has(i.id)).map((it) => `<li style="--c:${it.c}">${esc(ratioTxt(est0.km2, it))}</li>`).join('');
    const chip = (type, name, val, label, checked, extra = '') => `<label class="ms__chip"${extra}><input type="${type}" name="${name}" value="${val}"${checked ? ' checked' : ''}><span>${label}</span></label>`;
    const ctl = `<div class="ms__ctl"><fieldset class="ms__fs"><legend>${esc(MS.estH)}</legend><div class="ms__chips">${EST.map((e) => chip('radio', 'ms-est', e.id, `${esc(MS.est[e.id])} <b>${fmt(e.km2)} km²</b>`, e === est0)).join('')}</div><p class="ms__note" data-ms-note>${esc(MS.estNote[est0.id])}</p></fieldset>
${['game', 'city'].map((g) => `<fieldset class="ms__fs"><legend>${esc(MS.cmpH)}: ${esc(MS.groups[g])}</legend><div class="ms__chips">${ITM.filter((i) => i.g === g).sort((a, b) => (g === 'city' ? ((b.lang === lang) - (a.lang === lang)) || b.km2 - a.km2 : b.km2 - a.km2)).map((it) => chip('checkbox', 'ms-it', it.id, `<i style="--c:${it.c}"></i>${esc(MS.names[it.id])} <b>${fmt(it.km2)}</b>`, sel0.has(it.id))).join('')}</div></fieldset>`).join('')}
<p class="ms__note">${esc(MS.rdrNote)}</p></div>`;
    const stage = `<div class="ms__viz"><div class="ms__bar"><div class="chseg" role="group" aria-label="${esc(MS.stage)}"><button type="button" data-ms-view="2d" aria-pressed="true">${esc(MS.view2d)}</button><button type="button" data-ms-view="3d" aria-pressed="false">${esc(MS.view3d)}</button></div><span class="ms__rot" hidden data-ms-rot><button type="button" class="iconbtn" data-ms-r="-1" aria-label="${esc(MS.rotL)}">↺</button><button type="button" class="iconbtn" data-ms-r="1" aria-label="${esc(MS.rotR)}">↻</button></span></div>
<div class="ms__stage" data-ms-stage tabindex="0" role="img" aria-label="${esc(MS.stage)}"><div class="ms__plane" data-ms-plane><div class="ms__grid" aria-hidden="true"></div><svg class="ms__leo" data-ms-leo viewBox="${bx0} ${by0} ${bx1 - bx0} ${by1 - by0}" style="left:${G.L.l};top:${G.L.t};width:${G.L.w};height:${G.L.h}" aria-hidden="true" focusable="false"><path d="${SH.d}"/></svg><span class="ms__leolbl" data-ms-leolbl style="left:${G.L.l};top:${G.L.t}">Leonida <b data-ms-km>${fmt(est0.km2)} km²</b></span><div data-ms-sqs>${sqHtml}</div></div><span class="ms__scale" data-ms-scale style="width:calc(${G.bar} * .88)">${esc(MS.scale)}</span></div>
<ul class="ms__ratios" data-ms-ratios aria-live="polite">${ratios0}</ul><noscript><p class="ms__note">${esc(MS.noJs)}</p></noscript></div>`;
    const rows = [...EST.map((e) => `<tr data-ms-row data-km2="${e.km2}"><th scope="row">Leonida – ${esc(MS.est[e.id])}</th><td class="num" data-label="${esc(MS.thArea)}">${fmt(e.km2)} km²</td><td class="num" data-label="${esc(MS.thRatio)}" data-ms-r>${fmt(e.km2 / est0.km2, 2)}×</td><td data-label="${esc(MS.thSrc)}">${srcLinks(e)}</td></tr>`), ...[...ITM].sort((a, b) => b.km2 - a.km2).map((it) => `<tr data-ms-row data-km2="${it.km2}"><th scope="row"><i class="ms__dot" style="--c:${it.c}"></i>${esc(MS.names[it.id])}</th><td class="num" data-label="${esc(MS.thArea)}">${it.min ? `${fmt(it.min)}–${fmt(it.max)}` : fmt(it.km2)} km²</td><td class="num" data-label="${esc(MS.thRatio)}" data-ms-r>${fmt(it.km2 / est0.km2, 2)}×</td><td data-label="${esc(MS.thSrc)}">${srcLinks(it)}</td></tr>`)].join('');
    const faq = MS.faq(lo, hi, fmt(est0.km2, 0));
    const cfg = { A: SH.area, box: SH.box, est: Object.fromEntries(EST.map((e) => [e.id, e.km2])), notes: MS.estNote, items: ITM.map((i) => ({ id: i.id, a: i.km2, c: i.c, n: MS.names[i.id] })), loc, s: { bigger: MS.bigger('{a}', '{b}', '{k}'), fits: MS.fits('{n}', '{b}'), same: MS.same('{b}') } };
    page(P.mapsize, {
      title: MS.title, desc: MS.desc(lo, hi, kAvg).slice(0, 160), alt: altSeg('mapsize'), lastmod: MD.updated,
      ld: [ldCrumbs([[P.map, t.dbNames.map], [P.mapsize, t.dbNames.mapsize]]), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
      body: `${pageHead(MS.h1, MS.lead(lo, hi), [[P.map, t.dbNames.map], [null, t.dbNames.mapsize]])}
<section class="band band--tight"><div class="wrap"><div class="ms" data-ms>${stage}${ctl}</div></div></section>
<section class="band band--tight"><div class="wrap"><div class="ms__facts"><section class="box"><h2>${esc(MS.factsH)}</h2><ul>${MS.facts(MD.official.gta5, MD.official.rdr2).map((f) => `<li>${esc(f)}</li>`).join('')}</ul></section><section class="box"><h2>${esc(MS.crossH)} <span class="badge b-rep">${esc(MS.crossBadge)}</span></h2><p>${esc(MS.cross(MD.cross.walk, MD.cross.drive))}</p><p><a class="btn btn--ghost btn--sm" href="${href(P.map)}">${esc(t.dbNames.map)} →</a></p></section></div>
<section class="box"><h2>${esc(MS.tableH)}</h2><div class="tbl tbl--stack"><table class="ms__tbl"><thead><tr><th scope="col">${esc(MS.thName)}</th><th scope="col">${esc(MS.thArea)}</th><th scope="col">${esc(MS.thRatio)}</th><th scope="col">${esc(MS.thSrc)}</th></tr></thead><tbody>${rows}</tbody></table></div><p class="sf-src">${esc(MS.srcNote)}</p></section>
<section class="box"><h2>${esc(MS.faqH)}</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>${srcList(MD.sources)}
</div></section>`,
      scripts: `<script>window.MSCFG=${json(cfg)};</script><script src="${asset('/assets/mapsize.js')}?v=${site.updated}" defer></script>`,
    });
    addS({ y: 'page', t: MS.h1, s: MS.desc(lo, hi, kAvg), c: t.dbNames.map, k: 'map size km2 how big leonida velikost mapy rozloha wielkosc mapy gta 5 rdr2', u: P.mapsize, w: 1.3 });
  }

  // ================= FÁMY A FAKTA: tvrzení se stavem důvěryhodnosti, CSS 3D věž (patra = stav) =================
  const RUM = ITEMS('rumours');
  if (RUM.length) { const R = t.rum; const ST = ['confirmed', 'report', 'leak', 'rumour', 'false']; const TOP = ['pc', 'online', 'holiday', 'other'].filter((k) => RUM.some((x) => x.topic === k));
    const STC = { confirmed: '#2EE6D6', report: '#FFD36E', leak: '#8B5CF6', rumour: '#FF8A3D', false: '#FF3E9A' };
    const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
    const gOf = (x) => x.guide && GUIDES.find((a) => a.id === x.guide);
    const tower = `<div class="rum3d" role="group" aria-label="${esc(R.tower)}"><div class="rum3d__stack">${ST.map((st, i) => { const xs = RUM.filter((x) => x.state === st); return `<div class="rum3d__floor" style="--c:${STC[st]};--f:${i}"><div class="rum3d__lbl"><b>${esc(R.st[st])}</b><span>${xs.length}</span></div><div class="rum3d__chips">${xs.map((x) => `<a class="rum3d__chip" href="#r-${esc(x.id)}" title="${esc(R.topics[x.topic])}">${esc(tx(x.claim))}</a>`).join('') || '<span class="rum3d__empty">–</span>'}</div></div>`; }).join('')}</div></div>`;
    const card = (x) => { const g = gOf(x); return `<article class="rcard" id="r-${esc(x.id)}" data-row data-state="${x.state}" data-topic="${x.topic}" data-text="${esc(norm(tx(x.claim) + ' ' + tx(x.note) + ' ' + R.topics[x.topic]))}" style="--c:${STC[x.state]}">
<p class="rcard__m"><span class="rcard__st" title="${esc(R.stT[x.state])}">${esc(R.st[x.state])}</span><span class="badge b-kind">${esc(R.topics[x.topic])}</span><span class="rcard__d">${esc(R.checked)} <time datetime="${x.date}">${esc(fmtDate(x.date))}</time></span></p>
<h3>${esc(tx(x.claim))}</h3><p>${esc(tx(x.note))}</p>
<p class="rcard__f">${g ? `<a class="btn btn--ghost btn--sm" href="${href(P.guide(g))}">${esc(R.more)} →</a>` : ''}<small>${esc(R.src)}: ${x.sources.map((u) => `<a href="${esc(u)}" rel="nofollow noopener" target="_blank">${esc(host(u))}</a>`).join(', ')}</small></p></article>`; };
    const ans = (tp) => RUM.filter((x) => x.topic === tp).map((x) => `${R.st[x.state]}: ${tx(x.claim)}.`).join(' ');
    const faq = [[R.q1, ans('pc')], [R.q2, ans('online')], [R.q3, ans('holiday')]];
    const crumbs = [[P.chapter('novinky'), C.novinky[0]], [null, t.dbNames.rumours]];
    page(P.rumours, {
      title: R.title(RUM.length), desc: R.desc.slice(0, 158), alt: altSeg('rumours'), lastmod: D.rumours.updated,
      ld: [ldCrumbs([[P.chapter('novinky'), C.novinky[0]], [P.rumours, t.dbNames.rumours]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: R.h1, numberOfItems: RUM.length, itemListElement: RUM.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: `${R.st[x.state]}: ${tx(x.claim)}`, url: abs(P.rumours) + '#r-' + x.id })) }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
      body: `${pageHead(R.h1, R.lead(RUM.length, fmtDate(D.rumours.updated)), crumbs)}
<section class="band band--tight"><div class="wrap"><h2 class="h-sec">${esc(R.towerH)}</h2><p class="tl3d__lead">${esc(R.towerLead)}</p>${tower}
<dl class="rum__legend">${ST.map((st) => `<div style="--c:${STC[st]}"><dt>${esc(R.st[st])}</dt><dd>${esc(R.stT[st])}</dd></div>`).join('')}</dl></div></section>
<section class="band band--tight"><div class="wrap" data-filterable>
${filterBar({ extra: `<select class="finput" data-f="topic" aria-label="${esc(R.fTopic)}"><option value="">${t.all}</option>${TOP.map((k) => `<option value="${k}">${esc(R.topics[k])}</option>`).join('')}</select><span class="chips" role="group" aria-label="${esc(R.fState)}">${ST.map((st) => `<button class="chip" type="button" data-f-chip="state" data-v="${st}" aria-pressed="false">${esc(R.st[st])}</button>`).join('')}</span>` })}
${TOP.map((tp) => `<div class="chgroup"><h2>${esc(R.topics[tp])}</h2></div><div class="rgrid">${RUM.filter((x) => x.topic === tp).sort((a, b) => ST.indexOf(a.state) - ST.indexOf(b.state)).map(card).join('')}</div>`).join('')}
<section class="box"><h2>${esc(R.faqH)}</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="sf-src">${esc(R.srcNote)}</p>${srcList(D.rumours.sources)}
</div></section>`,
    });
    addS({ y: 'page', t: R.h1, s: R.desc, c: t.dbNames.rumours, k: 'rumours rumors leaks pc online snow christmas famy fakta plotki', u: P.rumours, w: 1.2 });
  }

  // ================= VOZIDLA =================
  const decimal = (x) => (lang === 'en' ? String(x) : String(x).replace('.', ','));
  // Prostor statistik: bodový graf všech aut/zbraní. 2D SVG hned (odkazy, bez JS), 3D (three.js, stats3d.js) až na kliknutí.
  const S3COL = ['#FF3E9A', '#2EE6D6', '#FFD36E', '#8B5CF6', '#FF8A3D', '#7CF29A', '#5AA9FF', '#FF6A5B', '#C9A7FF', '#B8E04A', '#FFB0D6', '#4FD1FF', '#E0B07A', '#9EA7FF', '#F2F2F2', '#FF9F1C'];
  const statSpace = (kind) => {
    const L = t.s3d; const veh = kind === 'vehicle';
    const keys = veh ? ['speed', 'handling', 'acceleration'] : ['damage', 'accuracy', 'range'];
    const grpOf = (it) => (veh ? it.class : it.category); const url = veh ? P.vehicle : P.weapon;
    const pts = ITEMS(veh ? 'vehicles' : 'weapons').filter((it) => keys.every((k) => typeof it[k] === 'number'));
    if (pts.length < 8) return '';
    const cnt = {}; for (const p of pts) cnt[grpOf(p)] = (cnt[grpOf(p)] || 0) + 1;
    const groups = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || a.localeCompare(b));
    const col = (g) => S3COL[groups.indexOf(g) % S3COL.length];
    const ax = keys.map((k) => { const v = pts.map((p) => p[k]); return { k, l: t.stats[k], min: Math.max(0, Math.floor(Math.min(...v)) - (Math.min(...v) % 1 === 0 ? 1 : 0)), max: Math.min(10, Math.ceil(Math.max(...v))) }; });
    const sum = (p) => keys.reduce((a, k) => a + p[k], 0);
    const order = pts.slice().sort((a, b) => sum(b) - sum(a) || a.name.localeCompare(b.name));
    const top = order.slice(0, 3);
    // 2D: x = 1. statistika, y = 2., velikost = 3.
    const W = 640, H = 400, PL = 54, PR = 18, PT = 18, PB = 50;
    const sx = (v) => PL + (v - ax[0].min) / (ax[0].max - ax[0].min) * (W - PL - PR);
    const sy = (v) => H - PB - (v - ax[1].min) / (ax[1].max - ax[1].min) * (H - PT - PB);
    const sr = (v) => 4 + (v - ax[2].min) / Math.max(0.1, ax[2].max - ax[2].min) * 7;
    const ticks = (a) => { const out = []; for (let v = a.min; v <= a.max + 1e-9; v += a.max - a.min > 5 ? 2 : 1) out.push(v); return out; };
    const tip = (p) => `${p.name} – ${keys.map((k) => `${t.stats[k]} ${decimal(p[k])}`).join(' · ')}`;
    const svg = `<svg class="s3d__svg" viewBox="0 0 ${W} ${H}" aria-label="${esc(L.chart2d(ax[0].l, ax[1].l, ax[2].l))}"><g class="s3d__grid">${ticks(ax[0]).map((v) => `<line x1="${sx(v).toFixed(1)}" x2="${sx(v).toFixed(1)}" y1="${PT}" y2="${H - PB}"/><text x="${sx(v).toFixed(1)}" y="${H - PB + 18}" text-anchor="middle">${decimal(v)}</text>`).join('')}${ticks(ax[1]).map((v) => `<line x1="${PL}" x2="${W - PR}" y1="${sy(v).toFixed(1)}" y2="${sy(v).toFixed(1)}"/><text x="${PL - 8}" y="${(sy(v) + 4).toFixed(1)}" text-anchor="end">${decimal(v)}</text>`).join('')}</g><text class="s3d__axl" x="${W - PR}" y="${H - 8}" text-anchor="end">${esc(ax[0].l)} →</text><text class="s3d__axl" x="14" y="${PT}" transform="rotate(-90 14 ${PT})" text-anchor="end">${esc(ax[1].l)} →</text>
${pts.slice().sort((a, b) => b[keys[2]] - a[keys[2]]).map((p) => `<a href="${href(url(p.id))}" data-g="${esc(grpOf(p))}"><circle cx="${sx(p[keys[0]]).toFixed(1)}" cy="${sy(p[keys[1]]).toFixed(1)}" r="${sr(p[keys[2]]).toFixed(1)}" fill="${col(grpOf(p))}"/><title>${esc(tip(p))}</title></a>`).join('')}
${top.map((p, i) => `<text class="s3d__top" x="${(sx(p[keys[0]]) + (sx(p[keys[0]]) > W - 150 ? -10 : 10)).toFixed(1)}" y="${(sy(p[keys[1]]) - 8 + i * 15).toFixed(1)}" text-anchor="${sx(p[keys[0]]) > W - 150 ? 'end' : 'start'}">${i + 1}. ${esc(p.name)}</text>`).join('')}</svg>`;
    const data = { ax, gl: Object.fromEntries(groups.map((g) => [g, clsN(g)])), groups: groups.map((g) => ({ g, c: col(g) })), pts: pts.map((p) => ({ n: p.name, u: href(url(p.id)), g: grpOf(p), v: keys.map((k) => p[k]) })), top: top.map((p) => pts.indexOf(p)), L: { openIt: L.openIt, err: L.err } };
    return `<section class="band band--tight s3d" data-s3d data-src="${asset('/assets/stats3d.js')}?v=${site.updated}"><div class="wrap">
<div class="sec-head"><div><h2 class="h-sec">${esc(veh ? L.hV : L.hW)}</h2><p class="s3d__lead">${esc((veh ? L.leadV : L.leadW)(pts.length))}</p></div><button class="btn btn--light btn--sm" type="button" data-s3d-go hidden><span class="s3d__on">${esc(L.open3d)}</span><span class="s3d__off">${esc(L.open2d)}</span></button></div>
<div class="s3d__chips chips" role="group" aria-label="${esc(L.groups)}"><button class="chip" type="button" data-s3d-all aria-pressed="true">${esc(L.all)}</button>${groups.map((g) => `<button class="chip s3d__chip" type="button" data-s3d-g="${esc(g)}" aria-pressed="false" style="--c:${col(g)}"><i></i>${esc(clsN(g))} <small>${cnt[g]}</small></button>`).join('')}</div>
<figure class="s3d__fig"><div class="s3d__stage" data-loading="${esc(L.loading)}">${svg}<div class="s3d__gl" role="application" aria-label="${esc(L.alt(pts.length))}" tabindex="-1"></div><span class="s3d__tip" aria-hidden="true"></span><div class="s3d__ui"><span class="s3d__btns"><button class="iconbtn" type="button" data-s3d-step="-1" aria-label="${esc(L.prev)}">‹</button><button class="iconbtn" type="button" data-s3d-step="1" aria-label="${esc(L.next)}">›</button><button class="iconbtn" type="button" data-s3d-z="1" aria-label="${esc(L.zin)}">+</button><button class="iconbtn" type="button" data-s3d-z="-1" aria-label="${esc(L.zout)}">−</button></span><p class="s3d__card" aria-live="polite"></p></div></div>
<figcaption><span class="s3d__size">${esc(L.size(ax[2].l))}</span><span class="s3d__hint"> · ${esc(L.hint)}</span><br><b>${esc(L.top)}:</b> ${top.map((p) => `<a href="${href(url(p.id))}">${esc(p.name)}</a>`).join(', ')}</figcaption></figure>
<script type="application/json" class="s3d__data">${json(data)}</script></div></section>`;
  };
  const CMPDATA = {};
  const vclasses = [...new Set(ITEMS('vehicles').map((v) => v.class))].sort();
  page(P.vehicles, {
    title: t.dbNames.vehicles, desc: t.dbDesc.vehicles, alt: altSeg('vehicles'), ld: ldCrumbs([[P.vehicles, t.dbNames.vehicles]]),
    body: `${pageHead(t.dbNames.vehicles, `${t.items(ITEMS('vehicles').length)} · ${t.dbDesc.vehicles}`, [[null, t.dbNames.vehicles]], `<p><a class="btn btn--ghost btn--sm" href="${href(P.fastest)}">${esc(t.race.more)} →</a> <a class="btn btn--ghost btn--sm" href="${href(P.tier)}">${esc(t.dbNames.tier)} →</a>${ITEMS('standout').length ? ` <a class="btn btn--ghost btn--sm" href="${href(P.standout)}">${esc(t.dbNames.standout)} →</a>` : ''}</p>`)}
<section class="band band--tight"><div class="wrap" data-filterable><div class="trk" data-trk-group="garage"><div class="ring"><span>0%</span></div><div class="trk__txt"><b>${esc(t.dbNames.garage)}</b><small>${esc(t.garage.note)} ${t.trackerNote}</small></div><a class="btn btn--ghost btn--sm" href="${href(P.fastest)}?garage=1#race">🏁 ${esc(t.garage.race)}</a></div>${filterBar({ extra: `<select class="finput" data-f="cls" aria-label="${t.cols.class}"><option value="">${t.cols.class}: ${t.all}</option>${vclasses.map((c) => `<option value="${esc(c)}">${esc(clsN(c))}</option>`).join('')}</select>` })}
<div class="tblwrap"><table data-sortable><thead><tr><th>${esc(t.garage.col)}</th><th data-sort="txt">${t.cols.name}</th><th data-sort="txt">${t.cols.class}</th><th data-sort="txt">${t.cols.manufacturer}</th><th data-sort="num">${t.stats.speed}</th><th data-sort="num">${t.stats.acceleration}</th><th data-sort="num">${t.stats.handling}</th><th></th></tr></thead><tbody>
${ITEMS('vehicles').slice().sort((a, b) => (b.speed ?? -1) - (a.speed ?? -1)).map((v) => `<tr data-row data-cls="${esc(v.class)}" data-text="${esc(norm(v.name + ' ' + (v.manufacturer || '') + ' ' + v.class))}"><td><input type="checkbox" class="check" data-trk="garage:${esc(v.id)}" aria-label="${esc(t.garage.col)}: ${esc(v.name)}"></td><td><a href="${href(P.vehicle(v.id))}">${esc(v.name)}</a>${v.edition === 'ultimate' ? ` <span class="badge b-spoil">UE</span>` : ''}${v.unique ? ` <span class="badge b-ok">${t.unique}</span>` : ''}</td><td>${esc(clsN(v.class))}</td><td>${esc(v.manufacturer || '–')}</td>${statbar(v.speed)}${statbar(v.acceleration)}${statbar(v.handling)}<td><button class="cmpbtn" type="button" data-cmp="vehicle:${esc(v.id)}">${t.compareAdd}</button></td></tr>`).join('')}
</tbody></table></div><p style="color:var(--ink-3);font-size:14px;margin-top:12px">${esc(t.statsSource)}</p></div></section>${statSpace('vehicle')}`,
  });
  // ================= NEJRYCHLEJŠÍ AUTA + 3D ZÁVOD NA ROVINCE (od 18. 12. 2026) =================
  // Závod je simulace z hodnocení Speed a Acceleration (0–10): v_max = 30 + 6·Speed m/s, časová konstanta τ = 2 + 0,9·(10 − Acceleration) s,
  // x(t) = v_max·(t − τ·(1 − e^(−t/τ))). Stejný vzorec počítá race.js v prohlížeči; bez JS se ukáže výsledek výchozího závodu.
  {
    const R = t.race; const LAND = ['boat', 'plane', 'helicopter'];
    const tie = (a, b) => b.speed - a.speed || (b.acceleration ?? 0) - (a.acceleration ?? 0) || (b.handling ?? 0) - (a.handling ?? 0) || a.name.localeCompare(b.name);
    const ranked = ITEMS('vehicles').filter((v) => typeof v.speed === 'number' && !LAND.includes(v.class)).sort(tie);
    const racers = ranked.filter((v) => typeof v.acceleration === 'number');
    if (ranked.length >= 8 && racers.length >= 4) {
      const RCOL = ['#FF3E9A', '#2EE6D6', '#FFD36E', '#8B5CF6'];
      const vmax = (v) => 30 + 6 * v.speed, tau = (v) => 2 + 0.9 * (10 - v.acceleration);
      const xAt = (v, tt) => vmax(v) * (tt - tau(v) * (1 - Math.exp(-tt / tau(v))));
      const tTo = (v, d) => { let lo = 0, hi = 200; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (xAt(v, m) < d) lo = m; else hi = m; } return hi; };
      const s2 = (x) => decimal(x.toFixed(2));
      const def = racers.slice(0, 4);
      const defT = def.map((v) => tTo(v, 400)); const best = Math.min(...defT);
      const classes = [...new Set(ranked.map((v) => v.class))];
      const perClass = classes.map((c) => { const all = ranked.filter((v) => v.class === c); return { c, v: all[0], n: all.length }; }).sort((a, b) => tie(a.v, b.v));
      const moto = ranked.find((v) => v.class === 'motorcycle');
      const carSvg = (c) => `<svg viewBox="0 0 40 16" aria-hidden="true"><path d="M3 11.5V9l5-1.2L13 4h11l6 3.6 6.5 1.2 1.5 2.7v1.5H3z" fill="currentColor"/><path d="M14.5 5.2h4.3v3h-7.2zM20.2 5.2h3.4l4.6 3h-8z" fill="#140B2E" opacity=".75"/><circle cx="10" cy="13" r="2.6" fill="#140B2E"/><circle cx="30" cy="13" r="2.6" fill="#140B2E"/></svg>`;
      const opts = (sel) => `<option value="">${esc(R.empty)}</option>${[...new Set(racers.map((v) => v.class))].map((c) => `<optgroup label="${esc(clsN(c))}">${racers.filter((v) => v.class === c).map((v) => `<option value="${esc(v.id)}"${sel && sel.id === v.id ? ' selected' : ''}>${esc(v.name)} (${decimal(v.speed)} / ${decimal(v.acceleration)})</option>`).join('')}</optgroup>`).join('')}`;
      const rdata = { cars: racers.map((v) => ({ id: v.id, n: v.name, c: v.class, s: v.speed, a: v.acceleration, h: v.handling, u: href(P.vehicle(v.id)) })), col: RCOL, L: { garageNone: t.garage.none, start: R.start, again: R.again, need2: R.need2, live: R.live('{n}'), alt: R.alt('{n}'), winner: R.winner, copied: t.copied, err: t.s3d.err } };
      const race = `<section class="band band--tight race" id="race" data-race data-src="${asset('/assets/race3d.js')}?v=${site.updated}"><div class="wrap">
<div class="sec-head"><div><h2 class="h-sec">${esc(R.raceH)}</h2><p class="race__lead">${esc(R.raceLead)}</p></div></div>
<form class="race__form" data-race-form hidden><div class="race__picks">${[0, 1, 2, 3].map((i) => `<label class="race__pick" style="--c:${RCOL[i]}"><span><i></i>${esc(R.lane(i + 1))}</span><select class="finput" data-race-car="${i}">${opts(def[i])}</select></label>`).join('')}</div>
<div class="race__row"><div class="chips" role="group" aria-label="${esc(R.dist)}"><button class="chip" type="button" data-race-d="400" aria-pressed="true">${esc(R.d400)}</button><button class="chip" type="button" data-race-d="1600" aria-pressed="false">${esc(R.d1600)}</button><button class="chip" type="button" data-race-d="2000" aria-pressed="false">${esc(R.d2000)}</button></div>
<span class="race__acts"><button class="btn btn--hot btn--sm" type="submit" data-race-go>${esc(R.start)}</button><button class="btn btn--ghost btn--sm" type="button" data-race-garage>🏠 ${esc(t.garage.race)}</button><button class="btn btn--ghost btn--sm" type="button" data-race-share>${esc(R.share)}</button></span></div></form>
<figure class="race__fig"><div class="race__stage" data-loading="${esc(R.loading)}"><div class="race__gl" role="img" aria-label="${esc(R.alt(def.map((v) => v.name).join(', ')))}"></div><div class="race__count" aria-hidden="true"></div></div>
<ol class="race__track">${def.map((v, i) => `<li class="race__lane${defT[i] === best ? ' is-win' : ''}" style="--c:${RCOL[i]};--p:1"><a class="race__name" href="${href(P.vehicle(v.id))}">${esc(v.name)}</a><span class="race__road"><i class="race__car">${carSvg(RCOL[i])}</i></span><span class="race__t">${esc(R.time(s2(defT[i])))}${defT[i] === best ? ` <b>${esc(R.winner)}</b>` : ` <small>${esc(R.behind(s2(defT[i] - best)))}</small>`}</span></li>`).join('')}</ol>
<figcaption class="race__sim">${esc(R.sim)}</figcaption></figure><p class="race__live sr" aria-live="polite"></p>
<script type="application/json" class="race__data">${json(rdata)}</script></div></section>`;
      const rank = `<section class="band band--tight"><div class="wrap"><div class="sec-head"><div><h2 class="h-sec">${esc(R.rankH)}</h2><p class="race__lead">${esc(R.rankLead)}</p></div></div><div data-filterable>${filterBar({ extra: `<select class="finput" data-f="cls" aria-label="${t.cols.class}"><option value="">${t.cols.class}: ${t.all}</option>${classes.slice().sort().map((c) => `<option value="${esc(c)}">${esc(clsN(c))}</option>`).join('')}</select>` })}
<div class="tblwrap"><table data-sortable><thead><tr><th data-sort="num">${R.rank}</th><th data-sort="txt">${t.cols.name}</th><th data-sort="txt">${t.cols.class}</th><th data-sort="num">${t.stats.speed}</th><th data-sort="num">${t.stats.acceleration}</th><th data-sort="num">${t.stats.handling}</th><th></th></tr></thead><tbody>
${ranked.map((v, i) => `<tr data-row data-cls="${esc(v.class)}" data-text="${esc(norm(v.name + ' ' + (v.manufacturer || '') + ' ' + v.class))}"><td data-v="${i + 1}"><span class="race__rk${i < 3 ? ' race__rk--' + (i + 1) : ''}">${i + 1}</span></td><td><a href="${href(P.vehicle(v.id))}">${esc(v.name)}</a></td><td>${esc(clsN(v.class))}</td>${statbar(v.speed)}${statbar(v.acceleration)}${statbar(v.handling)}<td>${typeof v.acceleration === 'number' ? `<a class="cmpbtn" href="${href(P.fastest)}?r=${esc(v.id)}#race">${esc(R.raceIt)}</a>` : ''}</td></tr>`).join('')}
</tbody></table></div></div><p style="color:var(--ink-3);font-size:14px;margin-top:12px">${esc(tx(D.vehicles.statsNote) || t.statsSource)}</p></div></section>`;
      const cls = `<section class="band band--tight"><div class="wrap"><h2 class="h-sec">${esc(R.classH)}</h2><div class="race__cls">${perClass.map(({ c, v, n }) => `<a class="race__cl" href="${href(P.vehicle(v.id))}"><small>${esc(clsN(c))}</small><b>${esc(v.name)}</b><span class="race__clv"><i style="width:${v.speed * 10}%"></i><em>${decimal(v.speed)}</em></span><small>${esc(R.classTop(n))}</small></a>`).join('')}</div></div></section>`;
      const faq = [[R.q1, R.a1(ranked[0].name, decimal(ranked[0].speed), ranked[1].name)], ...(moto ? [[R.q2, R.a2(moto.name, decimal(moto.speed))]] : []), [R.q3, R.a3]];
      const gRel = ['fastest-cars-in-gta-6-top-10', 'fastest-bikes-in-gta-6'].map((id) => GUIDES.find((g) => g.id === id)).filter(Boolean);
      const faqH = `<section class="band band--tight"><div class="wrap narrow">${gRel.length ? `<p class="art__tool">${gRel.map((g) => `<a href="${href(P.guide(g))}">${esc(tx(g.title))} →</a>`).join('<br>')}</p>` : ''}<h2 class="h-sec">${esc(R.faqH)}</h2><div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>${srcList(D.vehicles.sources)}</div></section>`;
      page(P.fastest, {
        title: R.title, desc: R.desc(ranked[0].name, ranked.length).slice(0, 158), alt: altSeg('fastest'), lastmod: D.vehicles.updated,
        ld: [ldCrumbs([[P.vehicles, t.dbNames.vehicles], [P.fastest, R.h1]]),
          { '@context': 'https://schema.org', '@type': 'ItemList', name: R.rankH, numberOfItems: ranked.length, itemListOrder: 'https://schema.org/ItemListOrderDescending', itemListElement: ranked.slice(0, 25).map((v, i) => ({ '@type': 'ListItem', position: i + 1, name: v.name, url: abs(P.vehicle(v.id)) })) },
          { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
        body: `${pageHead(R.h1, R.lead(ranked.length), [[P.vehicles, t.dbNames.vehicles], [null, R.h1]])}${race}${cls}${rank}${faqH}`,
      });
      addS({ y: 'page', t: R.h1, s: R.raceH, c: t.dbNames.vehicles, k: 'fastest car race drag ' + norm(R.title), u: P.fastest, w: 1.3 });
    }
  }
  // ================= NEJLEPŠÍ ZBRANĚ: 3D stupně vítězů (CSS 3D, bez knihovny) po kategoriích + žebříček (od 18. 12. 2026) =================
  {
    const B = t.best; const KS = ['damage', 'accuracy', 'range'];
    const full = ITEMS('weapons').filter((w) => KS.every((k) => typeof w[k] === 'number'));
    const sc = (w, k) => (k && k !== 'bal' ? (2 * w[k] + KS.filter((x) => x !== k).reduce((a, x) => a + w[x], 0)) / 4 : KS.reduce((a, x) => a + w[x], 0) / 3);
    const r1 = (x) => Math.round(x * 10) / 10;
    const ord = (arr, k) => arr.slice().sort((a, b) => sc(b, k) - sc(a, k) || b.damage - a.damage || a.name.localeCompare(b.name));
    if (full.length >= 10) {
      const cats = [...new Set(full.map((w) => w.category))].sort((a, b) => full.filter((w) => w.category === b).length - full.filter((w) => w.category === a).length || a.localeCompare(b));
      const all = ord(full);
      const pod = (list) => { const o = ord(list); const top = [o[1], o[0], o[2]]; return `<div class="pod__stage">${top.map((w, j) => { if (!w) return '<span class="pod__step pod__step--none"></span>'; const pl = [2, 1, 3][j]; return `<a class="pod__step pod__step--${pl}" href="${href(P.weapon(w.id))}"><span class="pod__name">${esc(w.name)}</span><span class="pod__sc">${decimal(r1(sc(w)))}</span><i class="pod__blk"><b>${pl}</b></i></a>`; }).join('')}</div>${o.length > 3 ? `<p class="pod__rest">${o.slice(3).map((w) => `<a href="${href(P.weapon(w.id))}">${esc(w.name)}</a> <span class="mono">${decimal(r1(sc(w)))}</span>`).join(' · ')}</p>` : ''}`; };
      const pdata = { cats: Object.fromEntries(cats.map((c) => [c, full.filter((w) => w.category === c).map((w) => ({ n: w.name, u: href(P.weapon(w.id)), d: w.damage, a: w.accuracy, r: w.range }))])) };
      const pods = `<section class="band band--tight pods" data-pod><div class="wrap"><div class="sec-head"><div><h2 class="h-sec">${esc(B.podH)}</h2><p class="race__lead">${esc(B.podLead)}</p></div></div>
<div class="chips pods__w" role="group" aria-label="${esc(B.by)}" hidden>${['bal', ...KS].map((k, i) => `<button class="chip" type="button" data-pod-w="${k}" aria-pressed="${i === 0}">${esc(B.w[k])}</button>`).join('')}</div>
<div class="pods__grid">${cats.map((c) => `<article class="pod" data-pod-cat="${esc(c)}"><h3>${esc(clsN(c))} <small>${full.filter((w) => w.category === c).length}</small></h3>${pod(full.filter((w) => w.category === c))}</article>`).join('')}</div>
<script type="application/json" class="pod__data">${json(pdata)}</script></div></section>`;
      const rank = `<section class="band band--tight"><div class="wrap"><div class="sec-head"><div><h2 class="h-sec">${esc(B.rankH)}</h2><p class="race__lead">${esc(B.rankLead)}</p></div></div><div data-filterable>${filterBar({ extra: `<select class="finput" data-f="cls" aria-label="${t.cols.category || t.cols.class}"><option value="">${t.all}</option>${cats.map((c) => `<option value="${esc(c)}">${esc(clsN(c))}</option>`).join('')}</select>` })}
<div class="tblwrap"><table data-sortable><thead><tr><th data-sort="num">${B.rank}</th><th data-sort="txt">${t.cols.name}</th><th data-sort="txt">${esc(t.cols.category || t.cols.class)}</th><th data-sort="num">${esc(B.score)}</th>${KS.map((k) => `<th data-sort="num">${t.stats[k]}</th>`).join('')}<th data-sort="num">${t.stats.handling}</th></tr></thead><tbody>
${all.map((w, i) => `<tr data-row data-cls="${esc(w.category)}" data-text="${esc(norm(w.name + ' ' + w.category))}"><td data-v="${i + 1}"><span class="race__rk${i < 3 ? ' race__rk--' + (i + 1) : ''}">${i + 1}</span></td><td><a href="${href(P.weapon(w.id))}">${esc(w.name)}</a></td><td>${esc(clsN(w.category))}</td><td data-v="${r1(sc(w))}"><b class="mono">${decimal(r1(sc(w)))}</b></td>${KS.map((k) => statbar(w[k])).join('')}${statbar(w.handling)}</tr>`).join('')}
</tbody></table></div></div><p style="color:var(--ink-3);font-size:14px;margin-top:12px">${esc(tx(D.weapons.statsNote) || t.statsSource)}</p></div></section>`;
      const pist = ord(full.filter((w) => w.category === 'pistol'))[0];
      const faq = [[B.q1, B.a1(all[0].name, decimal(r1(sc(all[0]))))], ...(pist ? [[B.q2, B.a2(pist.name, decimal(r1(sc(pist))))]] : []), [B.q3, B.a3]];
      page(P.best, {
        title: B.title, desc: B.desc(all[0].name, full.length).slice(0, 158), alt: altSeg('best'), lastmod: D.weapons.updated,
        ld: [ldCrumbs([[P.weapons, t.dbNames.weapons], [P.best, B.h1]]),
          { '@context': 'https://schema.org', '@type': 'ItemList', name: B.rankH, numberOfItems: all.length, itemListOrder: 'https://schema.org/ItemListOrderDescending', itemListElement: all.slice(0, 25).map((w, i) => ({ '@type': 'ListItem', position: i + 1, name: w.name, url: abs(P.weapon(w.id)) })) },
          { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
        body: `${pageHead(B.h1, B.lead(full.length), [[P.weapons, t.dbNames.weapons], [null, B.h1]])}${pods}${rank}<section class="band band--tight"><div class="wrap narrow">${(() => { const g = GUIDES.find((x) => x.id === 'best-weapons-in-gta-6-by-game-stage'); return g ? `<p class="art__tool"><a href="${href(P.guide(g))}">${esc(tx(g.title))} →</a></p>` : ''; })()}<p class="art__tool"><a class="btn btn--ghost btn--sm" href="${href(P.tier)}">${esc(t.dbNames.tier)} →</a></p><h2 class="h-sec">${esc(B.faqH)}</h2><div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>${srcList(D.weapons.sources)}</div></section>`,
      });
      addS({ y: 'page', t: B.h1, s: B.podH, c: t.dbNames.weapons, k: 'best weapon gun ranking ' + norm(B.title), u: P.best, w: 1.3 });
    }
  }
  // ================= TIER LIST zbraní a vozidel (od 29. 12. 2026): výchozí tiery z našich statistik, úpravy a sdílení v tier.js, CSS 3D police =================
  {
    const TL = t.tier; const r1 = (x) => Math.round(x * 10) / 10;
    const WK = ['damage', 'accuracy', 'range', 'handling'], VK = ['speed', 'acceleration', 'handling'];
    const avg = (o, ks) => { const v = ks.map((k) => o[k]).filter((x) => typeof x === 'number'); return v.reduce((a, x) => a + x, 0) / v.length; };
    const cut = (arr) => { const n = arr.length; const b = [0.08, 0.28, 0.6, 0.85].map((p) => Math.max(1, Math.round(n * p))); return arr.map((x, i) => ({ ...x, t: i < b[0] ? 'S' : i < b[1] ? 'A' : i < b[2] ? 'B' : i < b[3] ? 'C' : 'D' })); };
    const W = cut(ITEMS('weapons').filter((w) => WK.filter((k) => typeof w[k] === 'number').length >= 3).map((w) => ({ i: w.id, n: w.name, u: href(P.weapon(w.id)), s: r1(avg(w, WK)), c: w.category })).sort((a, b) => b.s - a.s || a.n.localeCompare(b.n)));
    const V = cut(ITEMS('vehicles').filter((v) => VK.every((k) => typeof v[k] === 'number')).map((v) => ({ i: v.id, n: v.name, u: href(P.vehicle(v.id)), s: r1(avg(v, VK)), c: v.class })).sort((a, b) => b.s - a.s || a.n.localeCompare(b.n)));
    // Peníze (od 31. 12. 2026): opakovatelné způsoby výdělku podle $/h z databáze Peníze za hodinu (stejný výpočet jako na její stránce)
    const mAvg = (m) => (m.payout && m.payout.min != null ? (m.payout.min + (m.payout.max ?? m.payout.min)) / 2 : null);
    const mPh = (m) => (m.repeatable === 'once' ? null : m.per_hour ?? (mAvg(m) != null && m.minutes ? Math.round((mAvg(m) * 60) / m.minutes / 100) * 100 : null));
    const kUsd = (n) => '$' + (n >= 1000 ? Math.round(n / 1000) + 'k' : n);
    const M = cut(MONEY.filter((m) => mPh(m) > 0).map((m) => ({ i: m.id, n: tx(m.name), u: href(P.money) + '#' + m.id, s: mPh(m), l: kUsd(mPh(m)) + '/h', c: m.category })).sort((a, b) => b.s - a.s || a.n.localeCompare(b.n)));
    if (W.length >= 10 && V.length >= 10) {
      const TIERS = ['S', 'A', 'B', 'C', 'D'];
      const names = (arr) => arr.filter((x) => x.t === 'S').slice(1, 4).map((x) => x.n).join(', ');
      const catN = (k, c) => (k === 'm' ? t.money.cat[c] || c : clsN(c));
      const board = (k, arr) => { const cats = [...new Set(arr.map((x) => x.c))]; return `<section class="tl" data-tl="${k}" id="tl-${k}" aria-labelledby="tl-${k}-h"><div class="tl__head"><h2 class="h-sec" id="tl-${k}-h">${esc(TL.tabs[k])} <small class="mono">${arr.length}</small></h2>
<div class="tl__bar" hidden><button class="btn btn--hot btn--sm" type="button" data-tl-edit aria-pressed="false">✎ ${esc(TL.edit)}</button><button class="chip" type="button" data-tl-3d aria-pressed="false">${esc(TL.v3d)}</button><select class="finput" data-tl-cat aria-label="${esc(TL.filter)}"><option value="">${esc(TL.filter)}: ${esc(TL.all)}</option>${cats.map((c) => `<option value="${esc(c)}">${esc(catN(k, c))}</option>`).join('')}</select><button class="chip" type="button" data-tl-share>🔗 ${esc(TL.share)}</button><button class="chip" type="button" data-tl-png>🖼 ${esc(TL.png)}</button><button class="chip" type="button" data-tl-reset hidden>↺ ${esc(TL.reset)}</button></div></div>
<p class="tl__note" data-tl-note hidden></p><p class="tl__hint" data-tl-hint hidden>${esc(TL.hint)}</p>
<div class="tl__scene"><div class="tl__board" role="group" aria-label="${esc(TL.stage(TL.tabs[k]))}">${[...TIERS, 'U'].map((tr) => { const its = arr.filter((x) => x.t === tr); return `<div class="tl__row tl__row--${tr}" data-tier="${tr}"${tr === 'U' ? ' hidden' : ''}><button class="tl__lab" type="button" tabindex="-1" aria-label="${esc(tr === 'U' ? TL.tiers.U : 'Tier ' + tr + ' – ' + TL.tiers[tr])}"><b>${tr === 'U' ? '?' : tr}</b><small>${esc(TL.tiers[tr])}</small></button><ul class="tl__items">${its.map((x) => `<li><a class="tl__it" href="${x.u}" data-id="${esc(x.i)}" data-c="${esc(x.c)}"><span>${esc(x.n)}</span><b class="mono">${x.l ? esc(x.l) : decimal(x.s)}</b></a></li>`).join('')}</ul></div>`; }).join('')}</div></div>
<p class="tl__live" aria-live="polite" data-tl-live></p></section>`; };
      const hasM = M.length >= 10;
      const faq = [...TL.faq(names(W), names(V), W[0].n, V[0].n), ...(hasM ? [TL.faqM(M[0].n, M[0].l, names(M))] : [])];
      const tdata = { w: W.map((x) => [x.i, x.t]), v: V.map((x) => [x.i, x.t]), ...(hasM ? { m: M.map((x) => [x.i, x.t]) } : {}), s: { moved: TL.moved('{n}', '{t}'), picked: TL.picked('{n}'), diff: TL.diff('{n}'), fromLink: TL.fromLink, keepIt: TL.keepIt, shared: TL.shared, edit: TL.edit, done: TL.done, editOn: TL.editOn, v3d: TL.v3d, v2d: TL.v2d, tiers: TL.tiers, title: TL.h1, tabs: TL.tabs, site: site.url.replace(/^https?:\/\//, '').replace(/\/$/, '') } };
      page(P.tier, {
        title: TL.title, desc: TL.desc(W.length, V.length, W[0].n, V[0].n).slice(0, 158), alt: altSeg('tier'), lastmod: [D.weapons.updated, D.vehicles.updated].sort().pop(),
        ld: [ldCrumbs([[P.tier, TL.h1]]),
          ...[['w', W], ['v', V], ...(hasM ? [['m', M]] : [])].map(([k, arr]) => ({ '@context': 'https://schema.org', '@type': 'ItemList', name: `${TL.h1}: ${TL.tabs[k]}`, numberOfItems: arr.length, itemListOrder: 'https://schema.org/ItemListOrderDescending', itemListElement: arr.slice(0, 20).map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: `${x.n} (${x.t})`, url: k === 'm' ? abs(P.money) + '#' + x.i : abs(k === 'w' ? P.weapon(x.i) : P.vehicle(x.i)) })) })),
          { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
        body: `${pageHead(TL.h1, TL.lead(W.length, V.length), [[null, TL.h1]], `<div class="chips tl__tabs" role="group" aria-label="${esc(TL.tabsL)}" hidden><button class="chip" type="button" data-tl-tab="w" aria-pressed="true">${esc(TL.tabs.w)}</button><button class="chip" type="button" data-tl-tab="v" aria-pressed="false">${esc(TL.tabs.v)}</button>${hasM ? `<button class="chip" type="button" data-tl-tab="m" aria-pressed="false">${esc(TL.tabs.m)}</button>` : ''}</div>`)}
<section class="band band--tight"><div class="wrap">${board('w', W)}${board('v', V)}${hasM ? board('m', M) : ''}</div></section>
<section class="band band--tight"><div class="wrap narrow"><h2 class="h-sec">${esc(TL.how)}</h2><p>${esc(TL.howW)}</p>${hasM ? `<p>${esc(TL.howM)}</p>` : ''}<p>${esc(TL.howT)}</p>
<p class="art__tool"><a class="btn btn--ghost btn--sm" href="${href(P.best)}">${esc(t.dbNames.best)} →</a> <a class="btn btn--ghost btn--sm" href="${href(P.fastest)}">${esc(t.race.more)} →</a> <a class="btn btn--ghost btn--sm" href="${href(P.compare)}">${esc(t.dbNames.compare)} →</a>${hasM ? ` <a class="btn btn--ghost btn--sm" href="${href(P.money)}">${esc(t.dbNames.money)} →</a>` : ''}</p>
<h2 style="margin-top:32px" class="h-sec">${esc(TL.faqH)}</h2><div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div><p style="color:var(--ink-3);font-size:14px">${esc(TL.srcNote)}</p>${srcList(uniq([...(D.weapons.sources || []), ...(D.vehicles.sources || []), ...(hasM ? MONEY.filter((m) => mPh(m) > 0).flatMap((m) => m.sources || []) : [])], (x) => x.url))}</div></section>
<script>window.TLCFG=${json(tdata)};</script><script src="${asset('/assets/tier.js')}?v=${site.updated}" defer></script>`,
      });
      addS({ y: 'page', t: TL.h1, s: t.dbDesc.tier, c: t.dbNames.weapons, k: 'tier list ranking best weapon car ' + norm(TL.title), u: P.tier, w: 1.4 });
    }
  }
  // ================= PORADCE NASTAVENÍ (od 30. 12. 2026): content/db/settings.json, výběr konzole / televize / stylu v setx.js, CSS 3D televize s živým náhledem =================
  if (ITEMS('settings').length) {
    const SX = t.setx, SD = D.settings, IT = ITEMS('settings');
    const SRC = Object.fromEntries((SD.sources || []).map((s) => [s.k, s]));
    const srcName = (k) => (SRC[k] ? SRC[k].title.split(' – ')[0].replace(/ \(.*$/, '') : k);
    const val = (it, p) => { const v = (it.v || {})[p] ?? (it.v || {}).b; return v == null ? '' : tx(v); };
    const PROF = ['b', 'a', 'f', 'c'];
    const nAll = IT.length;
    const MENUS = ['display', 'camera', 'gameplay', 'ui', 'audio', 'controller'].filter((m) => IT.some((i) => i.menu === m));
    const gLink = (id) => { const g = GUIDES.find((a) => a.id === id); return g ? href(P.guide(g)) : null; };
    const row = (it) => {
      const vs = Object.fromEntries(PROF.map((p) => [p, it.calc === 'nits' ? '' : val(it, p)]));
      const v0 = it.calc === 'nits' ? '1000' : vs.b; const chg = v0 !== it.def;
      const gl = it.guide && gLink(it.guide);
      return `<li class="sx__row${chg ? ' is-chg' : ''}" id="s-${esc(it.id)}" data-sx="${esc(it.id)}"${it.hdr != null ? ` data-hdr="${it.hdr ? 1 : 0}"` : ''}${it.hdr === false ? ' hidden' : ''}${it.calc ? ` data-calc="${esc(it.calc)}"` : ''} data-def="${esc(it.def)}"${PROF.map((p) => ` data-v${p}="${esc(vs[p])}"`).join('')}>
<label class="sx__chk"><input type="checkbox" class="check" data-trk="settings:${esc(it.id)}" aria-label="${esc(SX.done)}: ${esc(it.name)}"></label>
<div class="sx__main"><b class="sx__name">${esc(it.name)}</b><p class="sx__why">${esc(tx(it.why))}</p><p class="sx__meta"><span class="badge sx__st sx__st--${it.state}" title="${esc(SX.stateT[it.state])}">${esc(SX.state[it.state])}</span> <small>${(it.src || []).map(srcName).map(esc).join(', ')}</small>${gl ? ` · <a href="${gl}">${esc(SX.guide)} →</a>` : ''}</p></div>
<div class="sx__val"><small>${esc(SX.rec)}</small><b class="mono" data-sx-v>${esc(v0)}</b><small class="sx__def">${esc(SX.def)}: <span class="mono">${esc(it.def)}</span></small><span class="sx__tag" data-sx-tag>${esc(chg ? SX.change : SX.keep)}</span></div></li>`;
    };
    const cons = SD.consoles || [];
    const radios = (name, opts, cur) => opts.map(([v, l, d]) => `<label class="sx__opt"><input type="radio" name="${name}" value="${esc(v)}"${v === cur ? ' checked' : ''}><span><b>${esc(l)}</b>${d ? `<small>${esc(d)}</small>` : ''}</span></label>`).join('');
    const tv = `<figure class="sx__stage" data-sx-stage aria-label="${esc(SX.live)}"><div class="sx__tv" data-sx-tv><div class="sx__screen" data-sx-screen>
<svg class="sx__scene" viewBox="0 0 320 180" role="img" aria-label="${esc(SX.liveNote)}"><defs><linearGradient id="sxsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1550"/><stop offset=".55" stop-color="#ff5d8f"/><stop offset="1" stop-color="#ffb35c"/></linearGradient><linearGradient id="sxsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a6b"/><stop offset="1" stop-color="#1b2a6b"/></linearGradient></defs>
<rect width="320" height="112" fill="url(#sxsky)"/><circle class="sx__sun" cx="214" cy="92" r="26" fill="#ffe08a"/><rect y="104" width="320" height="30" fill="url(#sxsea)"/><path d="M0 104h320" stroke="#ffd2a8" stroke-width="1" opacity=".6"/>
<path d="M0 98 L30 86 L52 92 L70 74 L84 90 L102 80 L120 96 L0 104Z" fill="#20113d" opacity=".85"/><g fill="#170b2e"><path d="M262 104c2-20 3-34 1-50h3c2 16 1 30-1 50z"/><path d="M264 56c-10-8-24-8-32-2 10-2 20 0 30 6zM265 56c8-10 22-12 32-8-10 0-20 4-29 10zM264 55c-2-10-10-18-20-20 8 6 13 12 17 22zM265 55c4-10 12-16 22-16-8 4-14 10-19 18z"/></g>
<path d="M0 134 L320 134 L320 180 L0 180Z" fill="#141022"/><path class="sx__lane" d="M0 157 H320" stroke="#ffd34d" stroke-width="2" stroke-dasharray="18 14"/>
<g class="sx__car" data-sx-car><path d="M118 160 l8-12 h34 l12 12 h14 v10 h-80 v-10z" fill="#3fd0c9"/><path d="M130 150 h26 l8 9 h-40z" fill="#16243f"/><circle cx="128" cy="171" r="6" fill="#0b0b14"/><circle cx="174" cy="171" r="6" fill="#0b0b14"/><path class="sx__trail" d="M60 158 h52 M70 164 h44 M80 152 h34" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0"/></g>
</svg>
<div class="sx__fx" data-sx-fx></div><div class="sx__map" data-sx-map><i></i></div><div class="sx__ret" data-sx-ret></div><p class="sx__subs" data-sx-subs>${esc(SX.sub)}</p></div></div><div class="sx__stand" aria-hidden="true"></div>
<figcaption>${esc(SX.liveNote)}</figcaption></figure>`;
    const info = (c, hidden) => `<dl class="sx__info" data-sx-con="${esc(c.id)}"${hidden ? ' hidden' : ''}><div><dt>${esc(SX.info.fps)}</dt><dd class="mono">${esc(c.fps)} fps</dd></div><div><dt>${esc(SX.info.res)}</dt><dd>${esc(tx(c.res))}</dd></div><div><dt>${esc(SX.info.mode)}</dt><dd>${esc(SX.info.modeV)}</dd></div><p>${esc(tx(c.note))} <span class="badge sx__st sx__st--${c.state}">${esc(SX.state[c.state])}</span></p></dl>`;
    const faq = SX.faq(nAll);
    const nChg = IT.filter((i) => i.hdr !== false && (i.calc === 'nits' ? '1000' : val(i, 'b')) !== i.def).length;
    page(P.setx, {
      title: SX.title, desc: SX.desc(nAll).slice(0, 158), alt: altSeg('setx'), lastmod: SD.updated,
      ld: [ldCrumbs([[P.chapter('technika'), C.technika[0]], [P.setx, SX.h1]]),
        { '@context': 'https://schema.org', '@type': 'HowTo', name: SX.h1, description: SX.desc(nAll), step: MENUS.map((m) => ({ '@type': 'HowToStep', name: SX.menus[m], text: IT.filter((i) => i.menu === m && i.hdr !== false && !i.calc).map((i) => `${i.name}: ${val(i, 'b')}`).join('; ') })) },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
      body: `${pageHead(SX.h1, SX.lead(nAll), [[P.chapter('technika'), C.technika[0]], [null, SX.h1]])}
<section class="band band--tight"><div class="wrap sx" data-setx>
<form class="sx__form" data-sx-form onsubmit="return false">
<fieldset><legend>${esc(SX.console)}</legend><div class="sx__opts">${radios('sxc', cons.map((c) => [c.id, c.name]), 'ps5')}</div></fieldset>
<fieldset><legend>${esc(SX.screen)}</legend><div class="sx__opts">${radios('sxd', [['hdr', SX.hdr], ['sdr', SX.sdr]], 'hdr')}</div>
<label class="sx__nits" data-sx-nits><span>${esc(SX.nits)}: <output class="mono" data-sx-nitsv>1000</output> nits</span><input type="range" min="400" max="2000" step="100" value="1000" name="sxn"><small>${esc(SX.nitsHint)}</small></label></fieldset>
<fieldset><legend>${esc(SX.style)}</legend><div class="sx__opts sx__opts--2">${radios('sxp', PROF.map((p) => [p, SX.styles[p][0], SX.styles[p][1]]), 'b')}</div></fieldset>
<div class="sx__acts" hidden data-sx-acts><button class="chip" type="button" data-sx-share>🔗 ${esc(SX.share)}</button><button class="chip" type="button" data-sx-print>🖨 ${esc(SX.print)}</button></div>
</form>
<div class="sx__side">${tv}${cons.map((c, i) => info(c, i > 0)).join('')}</div>
</div></section>
<section class="band band--tight"><div class="wrap">
<div class="trk" data-trk-group="settings"><div class="ring"><span>0%</span></div><div class="trk__txt"><b data-sx-count>${esc(SX.toChange(nChg))}</b><small>${esc(SX.progress(nAll))} · ${t.trackerNote}</small></div><label class="chip sx__only"><input type="checkbox" data-sx-only> ${esc(SX.onlyChange)}</label></div>
<p class="sx__path">${esc(SX.path)}</p>
${MENUS.map((m) => `<h2 class="h-sec sx__mh" id="m-${m}">${esc(SX.menus[m])}</h2><ol class="sx__list">${IT.filter((i) => i.menu === m).map(row).join('')}</ol>`).join('')}
<p class="sx__live" aria-live="polite" data-sx-live></p>
</div></section>
<section class="band band--tight"><div class="wrap narrow"><h2 class="h-sec">${esc(SX.faqH)}</h2><div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
<p class="art__tool">${['gta-6-settings-menu-guide-every-tab', 'gta-6-display-hdr-visual-effects-tv-setup'].map((id) => { const g = GUIDES.find((a) => a.id === id); return g ? `<a class="btn btn--ghost btn--sm btn--wrap" href="${href(P.guide(g))}">${esc(tx(g.title))} →</a> ` : ''; }).join('')}</p>
<p style="color:var(--ink-3);font-size:14px">${esc(SX.srcNote)}</p>${srcList(SD.sources)}</div></section>
<script>window.SXCFG=${json({ copied: SX.copied, change: SX.change, keep: SX.keep, toChange: SX.toChange('{n}') })};</script><script src="${asset('/assets/setx.js')}?v=${site.updated}" defer></script>`,
    });
    addS({ y: 'page', t: SX.h1, s: t.dbDesc.setx, c: C.technika[0], k: 'best settings hdr motion blur aim assist ps5 pro xbox nastaveni ustawienia ' + norm(SX.title), u: P.setx, w: 1.4 });
  }
  // ================= PORADCE PŘI POTÍŽÍCH (od 2. 1. 2027): content/db/fixes.json, volba konzole / potíže / kódu chyby ve fix.js, CSS 3D schodiště kroků =================
  if ((D.fixes.symptoms || []).length) {
    const FX = t.fix, FD = D.fixes, SYM = FD.symptoms, STEP = Object.fromEntries((FD.steps || []).map((x) => [x.id, x])), CODES = FD.codes || [];
    const SRC = Object.fromEntries((FD.sources || []).map((s) => [s.k, s]));
    const srcName = (k) => (SRC[k] ? SRC[k].title.split(' – ')[0] : k);
    const PLAT = [['ps5', 'PS5'], ['xbox', 'Xbox Series X|S']];
    const gLink = (id) => { const g = GUIDES.find((a) => a.id === id); return g ? href(P.guide(g)) : null; };
    const nSteps = Object.keys(STEP).length;
    const stepLi = (sym, pl, id, i) => { const x = STEP[id]; if (!x) return ''; return `<li class="fx__st fx__st--l${x.lvl}" data-fx-step="${esc(id)}" id="f-${sym.id}-${pl}-${i + 1}">
<span class="fx__n mono" aria-hidden="true">${i + 1}</span><div class="fx__body"><p class="fx__t">${esc(tx(x.t))}</p>${x.n ? `<p class="fx__note">${esc(tx(x.n))}</p>` : ''}<p class="fx__meta"><span class="badge fx__lvl">${esc(FX.lvl[x.lvl])}</span> <span class="badge sx__st sx__st--${x.state}" title="${esc(FX.stateT[x.state])}">${esc(FX.state[x.state])}</span> <small>${(x.src || []).map(srcName).map(esc).join(', ')}</small></p></div>
<label class="fx__tried"><input type="checkbox" data-fx-tried="${esc(id)}"> ${esc(FX.tried)}</label></li>`; };
    const symSec = (sym) => `<section class="fx__sym" id="s-${esc(sym.id)}" data-fx-sym="${esc(sym.id)}"><h2 class="h-sec"><span aria-hidden="true">${sym.ico}</span> ${esc(tx(sym.name))}</h2><p class="fx__hint">${esc(tx(sym.hint))}${sym.guide && gLink(sym.guide) ? ` · <a href="${gLink(sym.guide)}">${esc(FX.guide)} →</a>` : ''}</p>
<div class="fx__plats">${PLAT.map(([pl, pn]) => `<div class="fx__plat" data-fx-plat="${pl}"><h3>${esc(pn)}</h3><ol class="fx__list">${(sym[pl] || []).map((id, i) => stepLi(sym, pl, id, i)).join('')}</ol></div>`).join('')}</div></section>`;
    const codeRow = (c) => { const sym = SYM.find((x) => x.id === c.s); return `<tr data-fx-code="${esc(c.code.toLowerCase())}" data-p="${c.p}" data-s="${esc(c.s)}"><td class="mono"><b>${esc(c.code)}</b></td><td>${c.p === 'ps5' ? 'PS5' : 'Xbox'}</td><td>${esc(tx(c.m))} <span class="badge sx__st sx__st--${c.state}">${esc(FX.state[c.state])}</span></td><td>${sym ? `<a href="#s-${esc(sym.id)}" data-fx-go="${c.p}:${esc(sym.id)}">${esc(tx(sym.name))}</a>` : ''}</td></tr>`; };
    const faq = FX.faq(CODES.length, FD.version);
    const crash = SYM.find((x) => x.id === 'crash');
    page(P.fixes, {
      title: FX.title, desc: FX.desc(SYM.length, CODES.length).slice(0, 158), alt: altSeg('fixes'), lastmod: FD.updated,
      ld: [ldCrumbs([[P.chapter('technika'), C.technika[0]], [P.fixes, FX.h1]]),
        ...(crash ? [{ '@context': 'https://schema.org', '@type': 'HowTo', name: FX.howto, description: tx(crash.hint), step: crash.ps5.filter((id) => STEP[id]).map((id, i) => ({ '@type': 'HowToStep', position: i + 1, text: tx(STEP[id].t) })) }] : []),
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
      body: `${pageHead(FX.h1, FX.lead(SYM.length, nSteps), [[P.chapter('technika'), C.technika[0]], [null, FX.h1]])}
<section class="band band--tight"><div class="wrap fx" data-fix>
<form class="sx__form fx__form" data-fx-form onsubmit="return false">
<fieldset><legend>${esc(FX.plat)}</legend><div class="sx__opts">${PLAT.map(([v, l], i) => `<label class="sx__opt"><input type="radio" name="fxp" value="${v}"${i ? '' : ' checked'}><span><b>${esc(l)}</b></span></label>`).join('')}</div></fieldset>
<fieldset><legend>${esc(FX.sym)}</legend><div class="fx__syms">${SYM.map((x, i) => `<label class="sx__opt fx__so"><input type="radio" name="fxs" value="${esc(x.id)}"${i ? '' : ' checked'}><span><b><i aria-hidden="true">${x.ico}</i> ${esc(tx(x.name))}</b><small>${esc(tx(x.hint))}</small></span></label>`).join('')}</div></fieldset>
<fieldset><legend>${esc(FX.code)}</legend><label class="fx__codein"><span class="sr">${esc(FX.code)}</span><input type="search" list="fx-codes" data-fx-codein placeholder="${esc(FX.codePh)}" autocomplete="off" spellcheck="false"></label><datalist id="fx-codes">${CODES.map((c) => `<option value="${esc(c.code)}">`).join('')}</datalist><p class="fx__codeout" data-fx-codeout aria-live="polite"></p></fieldset>
</form>
<div class="fx__side"><figure class="fx__stage" data-fx-stage hidden><div class="fx__stairs" data-fx-stairs></div><figcaption>${esc(FX.stairs)}</figcaption></figure>
<div class="fx__now" data-fx-now hidden><p class="fx__nowk" data-fx-nowk></p><p class="fx__nowt" data-fx-nowt></p><div class="fx__acts"><button class="btn btn--hot btn--sm" type="button" data-fx-next>${esc(FX.next)}</button><button class="btn btn--ghost btn--sm" type="button" data-fx-ok>✓ ${esc(FX.fixed)}</button><button class="chip" type="button" data-fx-share>🔗 ${esc(FX.share)}</button></div><p class="fx__done" data-fx-done hidden>${esc(FX.fixedMsg)}</p></div></div>
</div></section>
<section class="band band--tight"><div class="wrap" data-fx-all>
<p class="fx__legend">${[1, 2, 3, 4].map((l) => `<span class="badge fx__lvl fx__st--l${l}">${esc(FX.lvl[l])}</span>`).join(' ')} <small>${esc(FX.lvlNote)}</small></p>
${SYM.map(symSec).join('')}
<p class="sx__live" aria-live="polite" data-fx-live></p>
</div></section>
<section class="band band--tight"><div class="wrap narrow"><div class="box fx__rep" id="report"><h2>${esc(FX.repH)}</h2><p>${esc(FX.repLead)}</p>
<label class="fx__vers"><span>${esc(FX.repVer)}</span><input type="text" data-fx-ver value="${esc(FD.version)}" class="mono"></label><label class="fx__vers"><span>${esc(FX.repWhat)}</span><input type="text" data-fx-what placeholder="${esc(FX.repWhatPh)}"></label>
<textarea class="fx__out mono" rows="9" readonly data-fx-rep aria-label="${esc(FX.repH)}">${esc(FX.repNoJs)}</textarea><p class="fx__acts"><button class="btn btn--ghost btn--sm" type="button" data-fx-copy hidden>${esc(FX.copy)}</button> <a class="btn btn--ghost btn--sm" href="https://support.rockstargames.com/VI" rel="noopener" target="_blank">Rockstar Support →</a></p></div></div></section>
<section class="band band--tight"><div class="wrap"><h2 class="h-sec" id="codes">${esc(FX.codesH)}</h2><div class="tblwrap"><table class="fx__codes"><thead><tr>${FX.codesCols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${CODES.map(codeRow).join('')}</tbody></table></div><p style="color:var(--ink-3);font-size:14px">${esc(FX.codesNote)}</p></div></section>
<section class="band band--tight"><div class="wrap narrow"><h2 class="h-sec">${esc(FX.faqH)}</h2><div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
<p class="art__tool">${['gta-6-error-codes-ps5-xbox-what-they-mean', 'gta-6-patch-history-and-official-patch-notes'].map((id) => { const g = GUIDES.find((a) => a.id === id); return g ? `<a class="btn btn--ghost btn--sm btn--wrap" href="${href(P.guide(g))}">${esc(tx(g.title))} →</a> ` : ''; }).join('')}${P.setx && ITEMS('settings').length ? `<a class="btn btn--ghost btn--sm btn--wrap" href="${href(P.setx)}">${esc(t.dbNames.setx)} →</a>` : ''}</p>
<p style="color:var(--ink-3);font-size:14px">${esc(FX.srcNote)}</p>${srcList(FD.sources)}</div></section>
<script>window.FXCFG=${json({ copied: FX.copied, lvl: FX.lvl, step: FX.stepOf, allTried: FX.allTried, rep: FX.rep, codeHit: FX.codeHit, codeMiss: FX.codeMiss, plats: Object.fromEntries(PLAT), syms: Object.fromEntries(SYM.map((x) => [x.id, tx(x.name)])), en: { syms: Object.fromEntries(SYM.map((x) => [x.id, x.name.en])), steps: Object.fromEntries(Object.values(STEP).map((x) => [x.id, x.t.en])) }, codes: CODES.map((c) => [c.code, c.p, c.s, tx(c.m)]) })};</script><script src="${asset('/assets/fix.js')}?v=${site.updated}" defer></script>`,
    });
    addS({ y: 'page', t: FX.h1, s: t.dbDesc.fixes, c: C.technika[0], k: 'crash fix error code freeze loading padlock ce-108255-1 ce-100095-5 nw-102417-5 troubleshooting pada chyba oprava naprawa blad ' + norm(FX.title), u: P.fixes, w: 1.4 });
  }
  let RLS_ALL = []; // pro stránky regionů
  // ================= SKUTEČNÉ PŘEDLOHY (od 2. 1. 2027): místa Leonidy a jejich floridské předlohy z dat komunity gtadb (CC BY 4.0), otočné karty + mapový stůl =================
  {
    const RL = t.rl, A = MAPD.areas;
    const PC = /[A-Z0-9]{4}\+[A-Z0-9]{2,3}/; const seen = new Set();
    const CAT = { hotel: 'hotel', residential: 'home', transportation: 'move', bus: 'move', metromover: 'move', train: 'move', airport: 'move', airbase: 'move', blimp: 'move', marina: 'move', industrial: 'civic', utilities: 'civic', office: 'civic', government: 'civic', police: 'civic', jail: 'civic', hospital: 'civic', public: 'civic', leisure: 'fun', events: 'fun', racetrack: 'fun', tennis: 'fun', golf: 'fun', ferriswheel: 'fun', landmark: 'fun', natural: 'fun', retail: 'shop', restaurant: 'shop', bar: 'shop', nightclub: 'shop', supermarket: 'shop', gas: 'shop', hair: 'shop', drinks: 'shop', electronics: 'shop', fence: 'shop' };
    const NCAT = (n) => (/hotel|motel|\binn\b|resort|suites/i.test(n) ? 'hotel' : /stadium|arena|park|beach|golf|museum|theat|casino|club|zoo|garden/i.test(n) ? 'fun' : /station|hospital|medical|clinic|school|college|university|police|fire|court|prison|plant|tower|center|centre|church/i.test(n) ? 'civic' : /bridge|port|airport|airfield|terminal|marina|pier|ferry|rail/i.test(n) ? 'move' : /store|shop|mall|market|diner|restaurant|cafe|bar\b|grill|pizza|burger|dealership|tires|motors/i.test(n) ? 'shop' : /apartment|condo|residence|towers|estate|homes|house|villa/i.test(n) ? 'home' : 'other');
    const GEN = /^(office building|warehouse|bridge|radio mast|parking lot|parking garage|fence|guard booth|lighthouse|marina|boardwalk|airfield|welcome sign|casino|building|house|apartments?|water tower|sugar mill)( \(\w+\))?$/i;
    const byName = new Map(Object.entries(A).map(([id, a]) => [a[0].toLowerCase(), id]));
    const areaOf = (d, pl) => byName.get((d || '').toLowerCase()) || byName.get((pl || '').toLowerCase()) || (pl === 'Vice City' ? 'downtown' : null);
    const RLS = MAPD.landmarks.filter((r) => r[7] && !PC.test(r[7])).filter((r) => { const k = r[1] + '|' + r[7]; if (seen.has(k)) return false; seen.add(k); return true; })
      .map(([id, name, dist, place, x, y, kind, real]) => ({ id, name, dist, place, x, y, kind, real, cat: CAT[kind] || NCAT(name), city: real.includes(', ') ? real.split(', ').pop() : '', area: areaOf(dist, place), gen: GEN.test(name) ? 1 : 0 }));
    const PN = {}; for (const r of RLS) PN[r.place] = (PN[r.place] || 0) + 1;
    RLS.sort((a, b) => (PN[b.place] - PN[a.place]) || a.place.localeCompare(b.place) || a.gen - b.gen || a.name.localeCompare(b.name));
    RLS_ALL = RLS;
    if (RLS.length) {
      const cnt = (arr, f) => { const m = new Map(); for (const x of arr) { const k = f(x); if (k) m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]); };
      const cities = cnt(RLS, (r) => r.city), places = cnt(RLS, (r) => r.place);
      const topCity = (pl) => { const c = cnt(RLS.filter((r) => r.place === pl), (r) => r.city); return c[0] || null; };
      const cats = ['hotel', 'home', 'move', 'civic', 'fun', 'shop', 'other'].filter((c) => RLS.some((r) => r.cat === c));
      const by = {}; for (const r of RLS) if (r.area) by[r.area] = (by[r.area] || 0) + 1;
      const max = Math.max(...Object.values(by));
      const pins = Object.entries(by).sort((a, b) => A[a[0]][3] - A[b[0]][3]).map(([id, n]) => { const a = A[id]; const h = Math.round(14 + Math.sqrt(n / Math.max(max, 8)) * 112); return `<a class="mt3__pin mt3__pin--${a[1]}${a[4] === 1 ? ' is-county' : ''}${n >= 12 ? ' is-top' : ''}" href="${href(P.map + '#a=' + id)}" data-rl-area="${id}" style="--x:${(a[2] / 10).toFixed(1)}%;--y:${(a[3] / 15).toFixed(2)}%;--h:${h}px" aria-label="${esc(RL.pin(a[0], n))}"><span class="mt3__bar" aria-hidden="true"><i></i><i></i></span><span class="mt3__lbl" aria-hidden="true"><b>${n}</b><span> ${esc(a[0])}</span></span></a>`; }).join('');
      const L3 = t.mt3;
      const table = `<section class="mt3" data-mt3 aria-labelledby="rl3-h"><div class="mt3__head"><h2 id="rl3-h">${esc(RL.tableH)}</h2></div>
<div class="mt3__grid"><div class="mt3__stage" data-mt3-stage tabindex="0" role="group" aria-label="${esc(RL.stage)}"><div class="mt3__plane">${LB_SVG()}<div class="mt3__set" data-mt3-set="0">${pins}</div></div>
<div class="mt3__ctl"><button type="button" class="iconbtn" data-mt3-rot="-1" aria-label="${esc(L3.left)}">↺</button><button type="button" class="chip" data-mt3-flat aria-pressed="false">${esc(L3.flat)}</button><button type="button" class="iconbtn" data-mt3-rot="1" aria-label="${esc(L3.right)}">↻</button></div></div>
<div class="mt3__side"><p class="mt3__sum">${esc(RL.sum(RLS.length, Object.keys(by).length))}</p><h3>${esc(RL.topH)}</h3><ol class="mt3__top">${cities.slice(0, 6).map(([c, n]) => `<li><span>${esc(c)}</span><b>${n}</b></li>`).join('')}</ol><p class="mt3__hint">${esc(RL.hint)}</p></div></div></section>`;
      const areaRows = places.filter(([pl]) => pl !== 'Leonida').map(([pl, n]) => { const tc = topCity(pl); const id = areaOf('', pl); return `<tr><td>${id ? `<a href="${href(P.map + '#a=' + id)}">${esc(pl)}</a>` : esc(pl)}</td><td>${tc ? `${esc(tc[0])} <small>(${tc[1]}×)</small>` : '–'}</td><td class="num">${n}</td></tr>`; }).join('');
      const card = (r) => `<article class="rl" data-row data-cat="${r.cat}" data-area="${esc(r.area || '')}" data-text="${esc(norm([r.name, r.dist, r.place, r.real].join(' ')))}" tabindex="0" aria-label="${esc(RL.cardA(r.name, r.real))}"><div class="rl__in">
<div class="rl__f"><small class="rl__k">${esc(RL.cats[r.cat])}</small><b class="rl__n">${esc(r.name)}</b><span class="rl__w">${esc([r.dist, r.place].filter(Boolean).join(', '))}</span><span class="rl__flip" aria-hidden="true">↻</span></div>
<div class="rl__b"><small class="rl__k">${esc(RL.real)}</small><b class="rl__n">${esc(r.real)}</b><a class="rl__map" href="${href(P.map + '#pl=' + r.x + ',' + r.y)}">${esc(RL.onMap)} →</a></div></div></article>`;
      const areaOpts = [...new Set(RLS.map((r) => r.area).filter(Boolean))].sort((a, b) => A[a][0].localeCompare(A[b][0])).map((id) => `<option value="${id}">${esc(A[id][0])}</option>`).join('');
      const vb = topCity('Vice Beach'), vc = topCity('Vice City'), pg = topCity('Port Gellhorn');
      const faq = RL.faq(RLS.length, vc ? vc[0] : 'Miami', vb ? vb[0] : 'Miami Beach', pg ? pg[0] : '', cities.length);
      page(P.reallife, {
        title: RL.title(RLS.length), desc: RL.desc(RLS.length, cities.length).slice(0, 158), alt: altSeg('reallife'), lastmod: '2027-01-02',
        ld: [ldCrumbs([[P.map, t.dbNames.map], [P.reallife, RL.h1]]),
          { '@context': 'https://schema.org', '@type': 'ItemList', name: RL.h1, numberOfItems: RLS.length, itemListElement: RLS.slice(0, 100).map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: `${r.name} → ${r.real}` })) },
          { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
        body: `${pageHead(RL.h1, RL.lead(RLS.length, cities.length), [[P.map, t.dbNames.map], [null, RL.h1]], `<p class="art__tool"><a class="btn btn--ghost btn--sm" href="${href(P.map)}">${esc(t.dbNames.map)} →</a>${ITEMS('mapsize').length ? ` <a class="btn btn--ghost btn--sm" href="${href(P.mapsize)}">📐 ${esc(t.ms.mapCta)} →</a>` : ''}</p>`)}
<section class="band band--tight"><div class="wrap">${table}</div></section>
<section class="band band--tight"><div class="wrap" data-filterable data-rl>
${filterBar({ extra: `<select class="finput" data-f="area" aria-label="${esc(RL.area)}"><option value="">${esc(RL.allAreas)}</option>${areaOpts}</select>${cats.map((c) => `<button class="chip" type="button" data-f-chip="cat" data-v="${c}">${esc(RL.cats[c])} <small>${RLS.filter((r) => r.cat === c).length}</small></button>`).join('')}` })}
<p class="rl__note">${esc(RL.note)}</p>
<div class="rl__grid">${RLS.map(card).join('')}</div></div></section>
<section class="band band--tight"><div class="wrap narrow"><h2 class="h-sec">${esc(RL.areasH)}</h2><div class="tblwrap"><table><thead><tr><th>${esc(RL.cols[0])}</th><th>${esc(RL.cols[1])}</th><th class="num">${esc(RL.cols[2])}</th></tr></thead><tbody>${areaRows}</tbody></table></div>
<h2 class="h-sec" style="margin-top:32px">${esc(RL.faqH)}</h2><div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
<p style="color:var(--ink-3);font-size:14px">${RL.credit}</p>${srcList([{ title: 'GTA VI Landmarks Data – map.gtadb.org (CC BY 4.0)', url: 'https://map.gtadb.org' }, { title: 'Creative Commons Attribution 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' }])}</div></section>`,
      });
      addS({ y: 'page', t: RL.h1, s: t.dbDesc.reallife, c: t.dbNames.map, k: 'real life locations florida miami counterpart vice city based on predloha skutecna odpowiednik ' + norm(RL.h1), u: P.reallife, w: 1.3 });
    }
  }
  // 3D srovnání se třídou na stránce vozidla/zbraně (CSS 3D, bez knihovny; bez JS se sloupce ukážou rovnou)
  const classFig = (it, peers, keys, grp, url) => {
    const cc = t.classCmp; const ks = keys.filter((k) => it[k] != null);
    const pool = peers.filter((x) => ks.filter((k) => x[k] != null).length >= 2);
    if (pool.length < 3 || ks.length < 2) return '';
    const st = ks.map((k) => { const has = pool.filter((x) => x[k] != null); const avg = Math.round(has.reduce((a, x) => a + x[k], 0) / has.length * 10) / 10; const best = has.slice().sort((a, b) => b[k] - a[k])[0]; return { k, me: it[k], avg, best, rank: 1 + has.filter((x) => x[k] > it[k]).length, n: has.length }; });
    const COL = ['var(--flamingo)', 'var(--violet)', 'var(--gulf)'];
    const pil = (v, i) => `<div class="c3d__p" style="--h:${v * 10};--c:${COL[i]}"><i class="f"><b>${decimal(v)}</b></i><i class="s"></i><i class="t"></i></div>`;
    return `<h2>${esc(cc.h)}</h2><figure class="c3d c3d--ent" data-c3d role="img" aria-label="${esc(cc.chart(it.name, grp))}"><div class="c3d__view"><div class="c3d__stage">${st.map((x) => `<div class="c3d__grp">${pil(x.me, 0)}${pil(x.avg, 1)}${pil(x.best[x.k], 2)}<span class="c3d__lbl">${esc(t.stats[x.k])}</span></div>`).join('')}<div class="c3d__floor"></div></div></div>
<figcaption class="c3d__leg"><span><i style="background:${COL[0]}"></i>${esc(it.name)}</span><span><i style="background:${COL[1]}"></i>${esc(cc.avg)}</span><span><i style="background:${COL[2]}"></i>${esc(cc.best)}</span><small>${esc(t.cmp3d.hint)}</small></figcaption></figure>
<ul class="c3d__facts">${st.map((x) => `<li><b>${esc(t.stats[x.k])} ${decimal(x.me)}</b> – ${esc(cc.rank(x.rank, x.n, grp))} (${esc(cc.avgOf(decimal(x.avg)))}; ${esc(cc.bestOf)}: ${x.best === it ? esc(it.name) : `<a href="${href(url(x.best.id))}">${esc(x.best.name)}</a>`} ${decimal(x.best[x.k])})</li>`).join('')}</ul>`;
  };
  for (const v of ITEMS('vehicles')) {
    CMPDATA['vehicle:' + v.id] = { key: 'vehicle:' + v.id, name: v.name, sub: `${clsN(v.class)} · ${v.manufacturer || ''}`, u: fu(P.vehicle(v.id)), stats: { speed: v.speed, acceleration: v.acceleration, handling: v.handling, braking: v.braking } };
    const similar = ITEMS('vehicles').filter((x) => x !== v && x.class === v.class).sort((a, b) => Math.abs((a.speed ?? 0) - (v.speed ?? 0)) - Math.abs((b.speed ?? 0) - (v.speed ?? 0))).slice(0, 6);
    const guides = GUIDES.filter((a) => (a.chapter === 'vozidla' || a.chapter === 'tajemstvi') && norm(JSON.stringify(a.body)).includes(norm(v.name))).slice(0, 5);
    page(P.vehicle(v.id), {
      title: t.entT.veh(v.name), desc: (t.entT.vehD(v.name, clsN(v.class), ['speed', 'acceleration', 'handling'].filter((k) => typeof v[k] === 'number').map((k) => `${t.stats[k]} ${lang === 'en' ? v[k] : String(v[k]).replace('.', ',')}/10`).join(', ')) + tx(v.how)).slice(0, 158), alt: altSeg('vehicle', v.id), ld: ldCrumbs([[P.vehicles, t.dbNames.vehicles], [P.vehicle(v.id), v.name]]),
      body: `${pageHead(v.name, `${clsN(v.class)}${v.manufacturer ? ' · ' + v.manufacturer : ''}`, [[P.vehicles, t.dbNames.vehicles], [null, v.name]])}
<section class="band band--tight"><div class="wrap ent"><div class="prose">
<h2>${t.howGet}</h2><p>${esc(tx(v.how))}</p>${(() => { const mi = MAPD.items.find((i) => i.layer === 'rarevehicles' && i.title === v.name); return mi ? `<p><a class="btn btn--ghost btn--sm" href="${href(P.map)}#i=${mi.id}">${esc(t.map.onMap)} →</a></p>` : ''; })()}${v.note ? `<aside class="note"><strong>${t.tip}</strong><p>${esc(tx(v.note))}</p></aside>` : ''}
${classFig(v, ITEMS('vehicles').filter((x) => x.class === v.class), ['speed', 'acceleration', 'handling', 'braking'], v.class, P.vehicle)}
${guides.length ? `<h2>${t.related}</h2><ul>${guides.map((g) => `<li><a href="${href(P.guide(g))}">${esc(tx(g.title))}</a></li>`).join('')}</ul>` : ''}
${similar.length ? `<h2>${t.similar}</h2><ul>${similar.map((s) => `<li><a href="${href(P.vehicle(s.id))}">${esc(s.name)}</a>${s.speed != null ? ` <span class="mono">${t.stats.speed} ${s.speed}</span>` : ''}</li>`).join('')}</ul>` : ''}
</div><aside class="side"><div class="ent__card">${['speed', 'acceleration', 'handling', 'braking'].map((k) => `<div class="statrow"><span>${t.stats[k]}</span><i style="--v:${v[k] == null ? 0 : v[k] * 10}%"></i><b>${v[k] ?? '–'}</b></div>`).join('')}
<dl class="kv" style="margin-top:16px"><dt>${t.cols.class}</dt><dd>${esc(clsN(v.class))}</dd>${v.manufacturer ? `<dt>${t.cols.manufacturer}</dt><dd>${esc(v.manufacturer)}</dd>` : ''}${v.seats ? `<dt>${t.cols.seats}</dt><dd>${v.seats}</dd>` : ''}${v.edition ? `<dt>${t.kv.edition}</dt><dd>${t.ultimate}</dd>` : ''}<dt>${t.kv.status}</dt><dd>${badge(v.status)}</dd></dl>
<p style="margin:16px 0 0"><button class="cmpbtn" type="button" data-cmp="vehicle:${esc(v.id)}">${t.compareAdd}</button>${typeof v.speed === 'number' && typeof v.acceleration === 'number' && !['boat', 'plane', 'helicopter'].includes(v.class) ? ` <a class="cmpbtn" href="${href(P.fastest)}?r=${esc(v.id)}#race">${esc(t.race.raceIt)}</a>` : ''}</p></div>${srcList(v.sources)}</aside></div></section>`,
    });
    addS({ y: 'vehicle', t: v.name, s: tx(v.how).slice(0, 160), c: clsN(v.class), k: (v.manufacturer || '') + ' ' + v.class, u: P.vehicle(v.id), w: 1.05 });
  }

  // ================= ZBRANĚ =================
  // ================= VARIANTY ZBRANÍ: z vrstvy mapy „weapons“ (pois.tsv), položka „A + B“ = dvě varianty na jednom místě =================
  // Základní model podle konce názvu (ověřeno na číslech: Russo's 1922 = Duke 1922, Caminos K17 = Klose K17); bez shody = „zatím není v databázi“.
  const WVK = { story: '#9BE15D', free: '#2EC4B6', shop: '#FFB347', secret: '#7C5CFF', gang: '#FF3E9A', encounter: '#5AA9FF', stash: '#9AA0B4' };
  const WV_BASE = [['Nipper .38', 'nipper-38'], ['K17', 'klose-k17'], ['ES9', 'girardi-es9'], ['1922', 'duke-1922'], ['Kalinga .50', 'kalinga-50'], ['Mustang .357', 'duke-mustang-357'], ['H&L .38', 'hawk-little-38'], ['Akulus', 'scorpio-akulus'], ['VF5', 'vom-feuer-vf5'], ['W-10', 'wortham-w10'], ['Type 9', 'zhang-wu-type-9'], ['Moreland 850', 'moreland-850'], ['Drifter', 'shrewsbury-drifter'], ['Hobo', 'shrewsbury-hobo'], ['Comshot 12', 'goodwin-comshot-12'], ['KZ-59', 'kozlov-kz-59'], ['Hind', 'kozlov-hind'], ['Mediator', 'hawk-little-mediator'], ['M306 TMR', 'hillinger-m306-tmr'], ['Laird 350', 'laird-350'], ['SM-69', 'shrewsbury-sm-69'], ['SMS-01', 'shrewsbury-sms-01'], ['LMG 6', 'goodwin-lmg-6'], ['Bat', 'baseball-bat'], ['Combat Knife', 'combat-knife'], ['556', 'duke-556'], ['Verro', 'girardi-verro'], ['DSG', 'deever-tech-dsg'], ['W-14', 'wortham-w14'], ['KVGA-12', 'kozlov-kvga-12'], ['Vatra', 'bzi-vatra'], ['DW-9', 'schlamm-dw-9'], ['DRX', 'schlamm-drx'], ['WCR1', 'wortham-wcr1'], ['Gorse 425', 'fortune-son-gorse-425'], ['Longshot', 'mason-keen-longshot'], ['Shortstraw', 'mason-keen-shortstraw'], ['AZ1200', 'girardi-az1200'], ['Super400', 'girardi-super400'], ['Heathen', 'hillinger-heathen'], ['FRA', 'adb-fra']];
  // základní model zatím není v weapons.json, typ (pro siluetu a štítek) ze shody KeenGamer + Overgear
  const WV_CAT = { 'W-22': 'rifle' };
  const WV_FULL = { 'M306 TMR': 'Black Eagle Import M306 TMR' }; // holý název ve vrstvě mapy = celý název varianty (KeenGamer, Overgear)
  const WV_REV = new Set(['wortham-wcr1', 'nipper-38', 'duke-mustang-357', 'hawk-little-38', 'scorpio-akulus']);
  const wvMk = (name, it, kind, price, mates, extra = {}) => {
    const bk = WV_BASE.find(([k]) => name === k || name.endsWith(' ' + k)); const bw = bk ? ITEMS('weapons').find((w) => w.id === bk[1]) : null;
    const ck = !bw ? Object.keys(WV_CAT).find((k) => name.endsWith(' ' + k)) : null; const cat = bw ? bw.category : ck ? (WV_CAT[ck] === 'revolver' ? 'pistol' : WV_CAT[ck]) : null;
    const shape = /Knife$/.test(name) ? 'knife' : /Bat$/.test(name) ? 'bat' : ck ? WV_CAT[ck] : !bw ? 'crate' : WV_REV.has(bw.id) ? 'revolver' : ({ pistol: 'pistol', smg: 'smg', shotgun: 'shotgun', rifle: 'rifle', sniper: 'sniper', lmg: 'lmg', melee: 'knife' }[bw.category] || 'crate');
    return { id: norm(name).replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean).join('-'), name, it, kind, price, base: bw, cat, shape, mates, sp: 0, ...extra };
  };
  const WVARS = MAPD.items.filter((i) => i.layer === 'weapons').flatMap((it) => {
    const names = (typeof it.title === 'string' ? it.title : it.title.en).split(' + ').map((n) => WV_FULL[n] || n); const en = it.desc?.en || '';
    const kind = /^Free pickup/.test(en) ? 'free' : /^Shop exclusive/.test(en) ? 'shop' : /^Secret/.test(en) ? 'secret' : /^Gang hideout/.test(en) ? 'gang' : /^Random encounter/.test(en) ? 'encounter' : 'stash';
    const prices = kind === 'shop' ? (en.match(/\$[\d,]+/g) || []).map((p) => +p.replace(/[$,]/g, '')) : [];
    return names.map((name, j) => wvMk(name, it, kind, prices.length === names.length ? prices[j] : null, names.filter((x) => x !== name)));
  });
  // odměny z hlavních misí (content/db/wvmissions.json): nejsou na mapě, místo je za spoilerovým štítem podle kapitoly mise
  for (const m of ITEMS('wvmissions')) { const mi = ITEMS('missions').find((x) => x.id === m.mission); if (!mi) throw new Error('Neznámá mise varianty ' + m.name); WVARS.push(wvMk(m.name, { id: null, area: null, desc: m.where }, 'story', null, [], { sp: mi.spoiler ? mi.chapter : 0, ch: mi.chapter, mission: mi, missable: !!m.missable, srcs: m.sources })); }
  { const seen = new Set(); for (const v of WVARS) { if (seen.has(v.id)) throw new Error('Duplicitní varianta zbraně ' + v.id); seen.add(v.id); } }
  // vlastní siluety podle typu zbraně (viewBox 120×48), žádné modely ze hry
  const WV_SHAPES = {
    pistol: 'M12 13h66v11H44l-3 3h-7l3 15H21l-4-15h-5z',
    revolver: 'M48 15h38v6H48zM20 12h32v14H40l-3 3h-6l3 13H21l-5-13h-2zM44 13a7 7 0 1 1 0 14a7 7 0 1 1 0-14z',
    smg: 'M30 14h60v12H30zM90 17h16v5H90zM58 26h7v16h-7zM34 26h8v14h-8zM8 16h22v5H8zM8 16h4v12H8z',
    shotgun: 'M22 14h24v12H22zM46 16h66v5H46zM68 21h24v6H68zM4 16h18v6L10 32H4zM26 26h6v10h-6z',
    rifle: 'M28 14h50v12H28zM78 17h32v4H78zM52 26h9l4 15h-9zM34 26h7v12h-7zM6 15h22v12L14 31H6zM40 9h22v5H40z',
    sniper: 'M28 15h46v10H28zM74 18h42v3H74zM34 6h32v6H34zM38 12h4v3h-4zM58 12h4v3h-4zM50 25h7v9h-7zM34 25h6v12h-6zM4 15h24v10L12 32H4z',
    lmg: 'M26 13h56v13H26zM82 17h30v5H82zM44 26h18v14H44zM30 26h7v12h-7zM6 15h20v11L12 30H6zM96 22l-6 18h3l6-18zM100 22l6 18h-3l-6-18z',
    knife: 'M40 19h56l18 4l-18 5H40zM8 18h28v10H8zM34 14h6v18h-6z',
    bat: 'M8 22L62 20Q110 14 114 24Q110 34 62 28L8 26z',
    crate: 'M28 10h64v30H28zM34 16v18h52V16zM56 19q8-2 9 4q0 4-5 5v3h-4v-5q5-1 5-3q-1-3-5 0z',
  };
  const wvSvg = (sh, cls = '') => `<svg class="${cls}" viewBox="0 0 120 48" aria-hidden="true" focusable="false"><path d="${WV_SHAPES[sh] || WV_SHAPES.crate}" fill="currentColor" fill-rule="evenodd"/></svg>`;
  const wvU = (id) => `${base}${S.wvars}/${id ? id + '/' : ''}`;
  const wvByBase = (bid) => WVARS.filter((v) => v.base && v.base.id === bid);
  const WV_BY_MI = new Map(); for (const v of WVARS) if (v.it.id) WV_BY_MI.set(v.it.id, [...(WV_BY_MI.get(v.it.id) || []), v]); // špendlík mapy → stránky variant (it[10] v map-<lang>.json)
  const wcats = [...new Set(ITEMS('weapons').map((w) => w.category))];
  page(P.weapons, {
    title: t.dbNames.weapons, desc: t.dbDesc.weapons, alt: altSeg('weapons'), ld: ldCrumbs([[P.weapons, t.dbNames.weapons]]),
    body: `${pageHead(t.dbNames.weapons, `${t.items(ITEMS('weapons').length)} · ${t.dbDesc.weapons}`, [[null, t.dbNames.weapons]], `<p><a class="btn btn--ghost btn--sm" href="${href(P.best)}">${esc(t.best.link)} →</a> <a class="btn btn--ghost btn--sm" href="${href(P.tier)}">${esc(t.dbNames.tier)} →</a>${WVARS.length ? ` <a class="btn btn--ghost btn--sm" href="${href(wvU())}">${esc(t.dbNames.wvars)} (${WVARS.length}) →</a>` : ''}${(() => { const wl = MAPD.layers.find((l) => l.id === 'weapons'); return wl ? ` <a class="btn btn--ghost btn--sm" href="${href(`${base}${S.map}/${wl.slug[lang] || wl.slug.en}/`)}">${esc(t.dbNames.map)}: ${esc(tx(wl.name))} →</a>` : ''; })()}</p>`)}
<section class="band band--tight"><div class="wrap" data-filterable>${filterBar({ extra: wcats.map((c) => `<button class="chip" type="button" data-f-chip="cat" data-v="${esc(c)}">${esc(clsN(c))}</button>`).join('') })}
<div class="tblwrap"><table data-sortable><thead><tr><th data-sort="txt">${t.cols.name}</th><th data-sort="txt">${t.cols.category}</th><th data-sort="num">${t.stats.damage}</th><th data-sort="num">${t.stats.accuracy}</th><th data-sort="num">${t.stats.range}</th><th data-sort="num">${t.stats.handling}</th><th data-sort="num" class="num">${t.cols.magazine}</th><th data-sort="num" class="num">${t.cols.price}</th><th></th></tr></thead><tbody>
${ITEMS('weapons').map((w) => `<tr data-row data-cat="${esc(w.category)}" data-text="${esc(norm(w.name + ' ' + w.category))}"><td><a href="${href(P.weapon(w.id))}">${esc(w.name)}</a></td><td>${esc(clsN(w.category))}</td>${statbar(w.damage)}${statbar(w.accuracy)}${statbar(w.range)}${statbar(w.handling)}<td class="num" data-v="${w.magazine ?? -1}">${w.magazine ?? '–'}</td><td class="num" data-v="${w.price ?? -1}">${w.price != null ? '$' + w.price.toLocaleString('en-US') : '–'}</td><td><button class="cmpbtn" type="button" data-cmp="weapon:${esc(w.id)}">${t.compareAdd}</button></td></tr>`).join('')}
</tbody></table></div><p style="color:var(--ink-3);font-size:14px;margin-top:12px">${esc(t.statsSource)}</p></div></section>${statSpace('weapon')}`,
  });
  for (const w of ITEMS('weapons')) {
    CMPDATA['weapon:' + w.id] = { key: 'weapon:' + w.id, name: w.name, sub: w.category, u: fu(P.weapon(w.id)), stats: { damage: w.damage, accuracy: w.accuracy, range: w.range, handling: w.handling } };
    const similar = ITEMS('weapons').filter((x) => x !== w && x.category === w.category).slice(0, 6);
    page(P.weapon(w.id), {
      title: t.entT.wep(w.name, w.price != null), desc: (t.entT.wepD(w.name, clsN(w.category), [...['damage', 'range'].filter((k) => typeof w[k] === 'number').map((k) => `${t.stats[k]} ${lang === 'en' ? w[k] : String(w[k]).replace('.', ',')}/10`), ...(w.price != null ? [`${t.cols.price} $${w.price.toLocaleString('en-US')}`] : [])].join(', ')) + tx(w.where)).slice(0, 158), alt: altSeg('weapon', w.id), ld: ldCrumbs([[P.weapons, t.dbNames.weapons], [P.weapon(w.id), w.name]]),
      body: `${pageHead(w.name, `${clsN(w.category)}${w.slot ? ' · ' + tx(w.slot) : ''}`, [[P.weapons, t.dbNames.weapons], [null, w.name]])}
<section class="band band--tight"><div class="wrap ent"><div class="prose"><h2>${t.where}</h2><p>${esc(tx(w.where))}</p>${w.note ? `<aside class="note"><strong>${t.tip}</strong><p>${esc(tx(w.note))}</p></aside>` : ''}
${classFig(w, ITEMS('weapons').filter((x) => x.category === w.category), ['damage', 'accuracy', 'range', 'handling'], w.category, P.weapon)}
${wvByBase(w.id).length ? `<h2>${esc(t.wv.ofBase(w.name))}</h2><ul class="wvlist">${wvByBase(w.id).map((x) => `<li><a href="${href(wvU(x.id))}">${wvSvg(x.shape)}<span>${esc(x.name)}</span></a></li>`).join('')}</ul>` : ''}
${similar.length ? `<h2>${t.similar}</h2><ul>${similar.map((s) => `<li><a href="${href(P.weapon(s.id))}">${esc(s.name)}</a></li>`).join('')}</ul>` : ''}</div>
<aside class="side"><div class="ent__card">${['damage', 'accuracy', 'range', 'handling'].map((k) => `<div class="statrow"><span>${t.stats[k]}</span><i style="--v:${w[k] == null ? 0 : w[k] * 10}%"></i><b>${w[k] ?? '–'}</b></div>`).join('')}<dl class="kv" style="margin-top:16px"><dt>${t.cols.category}</dt><dd>${esc(clsN(w.category))}</dd>${w.magazine ? `<dt>${t.cols.magazine}</dt><dd>${w.magazine}</dd>` : ''}${w.price != null ? `<dt>${t.cols.price}</dt><dd>$${w.price.toLocaleString('en-US')}</dd>` : ''}<dt>${t.kv.status}</dt><dd>${badge(w.status)}</dd></dl><p style="margin:16px 0 0"><button class="cmpbtn" type="button" data-cmp="weapon:${esc(w.id)}">${t.compareAdd}</button></p></div>${srcList(w.sources)}</aside></div></section>`,
    });
    addS({ y: 'weapon', t: w.name, s: tx(w.where).slice(0, 160), c: clsN(w.category), k: w.category, u: P.weapon(w.id), w: 1.05 });
  }

  // ================= VARIANTY ZBRANÍ: rozcestník s trackerem (trk wvars:<id>) a stránka každé varianty =================
  // 2D vždy (karty, tabulka čísel); 3D: CSS mapový stůl se špendlíky (data-mt3, jako u kódů) a CSS 3D vitrína se siluetou (wvar.js, bez knihovny).
  if (WVARS.length) {
    const WV = t.wv; const WTOT = MAPD.layers.find((l) => l.id === 'weapons')?.total || 130; const wl = MAPD.layers.find((l) => l.id === 'weapons');
    const wlU = `${base}${S.map}/${wl.slug[lang] || wl.slug.en}/`; const wg = GUIDES.find((a) => a.id === wl.guide);
    const wsrc = [...wl.src.filter(Array.isArray).map(([title, url]) => ({ title, url })), { title: 'meowdb – unique weapons', url: 'https://meowdb.com/gta6/unique-weapons' }, { title: 'FinalBoss – weapons list', url: 'https://finalboss.io/gta-6-weapons-list' }];
    const regIds = new Set(ITEMS('regions').map((r) => r.id)); const ar = (v) => MAPD.areas[v.it.area];
    const aName = (v) => (ar(v) ? ar(v)[0] : ''); const aHtml = (v) => (ar(v) ? (regIds.has(v.it.area) ? `<a href="${href(P.region(v.it.area))}">${esc(aName(v))}</a>` : esc(aName(v))) : '');
    const money = (n) => (lang === 'en' ? '$' + n.toLocaleString('en-US') : n.toLocaleString(lang === 'pl' ? 'pl-PL' : 'cs-CZ').replace(/\s/g, '\u00a0') + '\u00a0$');
    const KINDS = Object.keys(WV.kinds).filter((k) => WVARS.some((v) => v.kind === k));
    const shop = WVARS.filter((v) => v.kind === 'shop'); const cost = shop.reduce((s, v) => s + (v.price || 0), 0);
    const card = (v) => `<article class="dbc wvc" id="v-${esc(v.id)}" data-row data-kind="${v.kind}" data-o="${WVARS.indexOf(v)}" data-pr="${v.price || ''}" data-nm="${esc(norm(v.name))}" data-ar="${esc(norm(aName(v)) || 'zzz')}"${v.sp ? ` data-sp="${v.sp}"` : ''} data-text="${esc(norm([v.name, aName(v), v.base ? v.base.name : '', tx(v.it.desc)].join(' ')))}" style="--c:${WVK[v.kind]}">
<a class="wvc__fig" href="${href(wvU(v.id))}" tabindex="-1" aria-hidden="true">${wvSvg(v.shape)}</a>
<header class="wvc__h"><span class="wvc__k">${esc(WV.kinds[v.kind])}</span>${v.price ? `<b class="wvc__p mono">${money(v.price)}</b>` : ''}</header>
<h3 class="wvc__t"><a href="${href(wvU(v.id))}">${esc(v.name)}</a></h3>
<p class="wvc__a">${v.ch ? esc(WV.chapter(v.ch)) + (v.missable ? ' · ' + esc(WV.missable) : '') : aHtml(v)}${v.base ? ` · <small>${esc(v.base.name)}</small>` : ''}</p>
<footer class="wvc__f"><label><input type="checkbox" class="check" data-trk="wvars:${esc(v.id)}"${v.it.id ? ` data-mi="${esc(v.it.id)}"` : ''}${v.mates.length ? ` data-mates="${esc(v.mates.map((m) => WVARS.find((x) => x.name === m)?.id).filter(Boolean).join(' '))}"` : ''} aria-label="${esc(WV.got)}: ${esc(v.name)}"><span>${esc(WV.got)}</span></label>${v.it.id ? `<a class="btn btn--ghost btn--sm" href="${href(P.map)}#i=${esc(v.it.id)}">${esc(WV.onMap)}</a>` : ''}</footer></article>`;
    const byA = {}; for (const v of WVARS) if (ar(v)) (byA[v.it.area] = byA[v.it.area] || []).push(v);
    const pins = Object.entries(byA).flatMap(([aid, vs]) => vs.map((v, j) => { const a = MAPD.areas[aid]; const dx = (j - (vs.length - 1) / 2) * 22; return `<a class="mt3__pin mb3__pin" href="#v-${esc(v.id)}" style="--x:${((a[2] + dx) / 10).toFixed(1)}%;--y:${(a[3] / 15).toFixed(2)}%;--h:${v.kind === 'shop' ? 24 : 34}px;--c:${WVK[v.kind]}" aria-label="${esc(`${v.name} – ${aName(v)}`)}"><span class="mt3__bar" aria-hidden="true"><i></i><i></i></span><span class="mt3__lbl" aria-hidden="true"><b>${esc(v.name)}</b></span></a>`; }));
    const board = `<section class="mt3 mb3 wvm" data-mt3 aria-labelledby="wvm-h"><div class="mt3__head"><div><h2 id="wvm-h">${esc(WV.wallH)}</h2><p class="mb3__lead">${esc(WV.wallLead)}</p></div><ul class="mb3__key">${KINDS.map((k) => `<li style="--c:${WVK[k]}">${esc(WV.kinds[k])} <b>${WVARS.filter((v) => v.kind === k).length}</b></li>`).join('')}</ul></div>
<div class="mt3__grid"><div class="mt3__stage" data-mt3-stage tabindex="0" role="group" aria-label="${esc(WV.wallStage)}"><div class="mt3__plane">${LB_SVG()}<div class="mt3__set">${pins.join('')}</div></div>
<div class="mt3__ctl"><button type="button" class="iconbtn" data-mt3-rot="-1" aria-label="${esc(t.mb.left)}">↺</button><button type="button" class="chip" data-mt3-flat aria-pressed="false">${esc(t.mb.flat)}</button><button type="button" class="iconbtn" data-mt3-rot="1" aria-label="${esc(t.mb.right)}">↻</button></div></div>
<div class="mt3__side"><h3>${esc(WV.byArea)}</h3><ol class="mb3__thr">${Object.entries(byA).sort((x, y) => y[1].length - x[1].length).map(([aid, vs]) => `<li><a href="#v-${esc(vs[0].id)}"><b>${vs.length}</b> ${esc(MAPD.areas[aid][0])}</a><span>${vs.map((v) => esc(v.name)).join(' · ')}</span></li>`).join('')}</ol></div></div></section>`;
    const loc = { cs: 'cs-CZ', pl: 'pl-PL' }[lang] || 'en-US';
    const cnt = `<ul class="wvn" aria-label="${esc(WV.cntH)}">${[[WTOT, WV.cnt.tot], [WVARS.length, WV.cnt.known], [shop.length, WV.cnt.shop], [money(cost), WV.cnt.cost]].map(([n, l]) => `<li><b>${typeof n === 'number' ? n.toLocaleString(loc) : n}</b><span>${esc(l)}</span></li>`).join('')}</ul>`;
    const hfaq = WV.hubFaq(WTOT, WVARS.length);
    page(wvU(), {
      title: WV.hubTitle(WVARS.length, WTOT), desc: WV.hubDesc(WVARS.length, WTOT, shop.length).slice(0, 160), alt: altSeg('wvars'),
      ld: [ldCrumbs([[P.weapons, t.dbNames.weapons], [wvU(), t.dbNames.wvars]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: WV.hubH1, numberOfItems: WVARS.length, itemListElement: WVARS.map((v, i) => ({ '@type': 'ListItem', position: i + 1, name: v.name, url: abs(wvU(v.id)) })) }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: hfaq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
      body: `${pageHead(WV.hubH1, WV.hubLead(WVARS.length, WTOT), [[P.weapons, t.dbNames.weapons], [null, t.dbNames.wvars]], `${cnt}<p class="art__tool"><a class="btn btn--hot btn--sm" href="${href(P.map)}#l=weapons&amp;r=1">🧭 ${esc(WV.route)} →</a> <a class="btn btn--ghost btn--sm" href="${href(wlU)}">${esc(WV.layer)} →</a>${wg ? ` <a class="btn btn--ghost btn--sm" href="${href(P.guide(wg))}">${esc(WV.guide)} →</a>` : ''}</p>`)}
<section class="band band--tight"><div class="wrap">${board}</div></section>
<section class="band band--tight"><div class="wrap" data-filterable>
<div class="trk" data-trk-group="wvars"><div class="ring"><span>0%</span></div><div class="trk__txt"><b data-trk-txt></b><small>${esc(WV.progress(WVARS.length))} · ${t.trackerNote}</small></div><button class="btn btn--ghost btn--sm" type="button" data-trk-reset="wvars">${t.resetP}</button></div>
${filterBar({ extra: `<span class="chips" role="group" aria-label="${esc(WV.fKind)}">${KINDS.map((k) => `<button class="chip" type="button" data-f-chip="kind" data-v="${k}" aria-pressed="false" style="--c:${WVK[k]}">${esc(WV.kinds[k])} <b>${WVARS.filter((v) => v.kind === k).length}</b></button>`).join('')}</span>`  + `<label class="wvsort">${esc(WV.sort)} <select class="finput" data-wv-sort>${Object.entries(WV.sorts).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></label>` })}
<div class="wvgrid">${WVARS.map(card).join('')}</div>
<section class="box"><h2>${esc(WV.faqH)}</h2>${hfaq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="sf-src">${esc(WV.srcNote)}</p>${srcList(wsrc)}
</div></section>`,
      // řazení karet (bez knihovny, ~0,4 KB): pořadí z mapy, cena, název, oblast
      scripts: `<script>(()=>{const s=document.querySelector('[data-wv-sort]'),g=document.querySelector('.wvgrid');if(!s||!g)return;s.addEventListener('change',()=>{const k=s.value,c=[...g.children],n=(e,a)=>e.dataset[a]||'';c.sort((a,b)=>k==='pa'||k==='pd'?((+n(a,'pr')||(k==='pa'?1e9:-1))-(+n(b,'pr')||(k==='pa'?1e9:-1)))*(k==='pd'?-1:1):k==='nm'||k==='ar'?n(a,k).localeCompare(n(b,k))||n(a,'nm').localeCompare(n(b,'nm')):n(a,'o')-n(b,'o'));c.forEach((e)=>g.appendChild(e));});})();</script>`,
    });
    addS({ y: 'page', t: WV.hubH1, s: WV.hubDesc(WVARS.length, WTOT, shop.length), c: t.dbNames.weapons, k: 'weapon variants unique weapons named guns varianty zbrani unikatni warianty broni unikatowe', u: wvU(), w: 1.3 });
    for (const v of WVARS) {
      const w = v.base; const where = tx(v.it.desc); const sameB = w ? wvByBase(w.id).filter((x) => x !== v) : []; const sameA = v.it.area ? WVARS.filter((x) => x !== v && x.it.area === v.it.area && !sameB.includes(x)).slice(0, 8) : [];
      const faq = [[WV.vFaq.where(v.name), v.ch ? WV.storyA(v.ch) : `${aName(v) ? aName(v) + ': ' : ''}${where}`], ...(v.price ? [[WV.vFaq.cost(v.name), `${money(v.price)} – ${where}`]] : []), ...(w ? [[WV.vFaq.better(v.name, w.name), WV.vFaq.betterA(v.name, w.name)]] : [])];
      const KS = ['damage', 'accuracy', 'range', 'handling'];
      const stats = w && KS.some((k) => typeof w[k] === 'number') ? `<div class="ent__card">${KS.map((k) => `<div class="statrow"><span>${t.stats[k]}</span><i style="--v:${w[k] == null ? 0 : w[k] * 10}%"></i><b>${w[k] ?? '–'}</b></div>`).join('')}<p class="sf-src" style="margin:12px 0 0">${esc(WV.statsNote(w.name))}</p></div>` : `<p>${esc(WV.statsNone)}</p>`;
      const showcase = `<section class="wv3" data-wv3 aria-labelledby="wv3-h" style="--c:${WVK[v.kind]}"><div class="wv3__stage" data-wv3-stage tabindex="0" role="img" aria-label="${esc(WV.caseStage(v.name))}"><div class="wv3__obj" data-wv3-obj><i class="wv3__l">${wvSvg(v.shape)}</i></div><i class="wv3__floor" aria-hidden="true"></i></div>
<div class="wv3__txt"><h2 id="wv3-h">${esc(WV.caseH)}</h2><p>${esc(WV.caseHint)}</p><p class="wv3__ctl"><button type="button" class="iconbtn" data-wv3-rot="-1" aria-label="${esc(WV.rotL)}">↺</button><button type="button" class="iconbtn" data-wv3-rot="1" aria-label="${esc(WV.rotR)}">↻</button></p></div></section>`;
      page(wvU(v.id), {
        title: WV.title(v.name), desc: (v.ch ? WV.storyD(v.name, v.ch) : WV.desc(v.name, aName(v) || tx(wl.name), where)).slice(0, 158), alt: altSeg('wvars', v.id),
        ld: [ldCrumbs([[P.weapons, t.dbNames.weapons], [wvU(), t.dbNames.wvars], [wvU(v.id), v.name]]), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
        body: `${pageHead(v.name, `${WV.kinds[v.kind]}${v.ch ? ' · ' + WV.chapter(v.ch) : ''}${aName(v) ? ' · ' + aName(v) : ''}${v.cat ? ' · ' + clsN(v.cat) : ''}`, [[P.weapons, t.dbNames.weapons], [wvU(), t.dbNames.wvars], [null, v.name]])}
<section class="band band--tight"><div class="wrap ent"><div class="prose">${showcase}
<h2>${esc(WV.where)}</h2>${v.missable ? `<p><span class="badge b-rep">${esc(WV.missable)}</span></p>` : ''}<div${v.sp ? ` data-sp="${v.sp}"` : ''}><p>${esc(where)}</p>${v.mission ? `<p><small><a href="${href(P.missions)}#${esc(v.mission.id)}">${esc(tx(v.mission.name))}</a></small></p>` : ''}</div>${v.mates.length ? `<p class="sf-src">${esc(WV.shared)}: ${v.mates.map((m) => { const o = WVARS.find((x) => x.name === m); return o ? `<a href="${href(wvU(o.id))}">${esc(m)}</a>` : esc(m); }).join(', ')}</p>` : ''}
${v.it.id ? `<p><a class="btn btn--hot btn--sm" href="${href(P.map)}#i=${esc(v.it.id)}">📍 ${esc(WV.onMap)} →</a> <a class="btn btn--ghost btn--sm" href="${href(P.map)}#i=${esc(v.it.id)}&amp;v=3d">3D</a>${wg ? ` <a class="btn btn--ghost btn--sm" href="${href(P.guide(wg))}">${esc(WV.guide)} →</a>` : ''}</p>` : ''}
<h2>${esc(WV.statsH)}</h2>${stats}
${w ? classFig(w, ITEMS('weapons').filter((x) => x.category === w.category), ['damage', 'accuracy', 'range', 'handling'], w.category, P.weapon) : ''}
${sameB.length ? `<h2>${esc(WV.sameBase(w.name))}</h2><ul>${sameB.map((x) => `<li><a href="${href(wvU(x.id))}">${esc(x.name)}</a> <small>${esc(aName(x))}</small></li>`).join('')}</ul>` : ''}
${sameA.length ? `<h2>${esc(WV.sameArea(aName(v)))}</h2><ul>${sameA.map((x) => `<li><a href="${href(wvU(x.id))}">${esc(x.name)}</a> <small>${esc(WV.kinds[x.kind])}</small></li>`).join('')}</ul>` : ''}
<section class="box"><h2>${esc(WV.faqH)}</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p><a href="${href(wvU())}">← ${esc(WV.allLink)}</a></p></div>
<aside class="side"><div class="ent__card" style="--c:${WVK[v.kind]}"><p class="wvside__fig">${wvSvg(v.shape)}</p><dl class="kv"><dt>${esc(WV.fKind)}</dt><dd><span class="wvc__k" style="--c:${WVK[v.kind]}">${esc(WV.kinds[v.kind])}</span></dd>${aName(v) ? `<dt>${esc(WV.area)}</dt><dd>${aHtml(v)}</dd>` : ''}<dt>${esc(WV.price)}</dt><dd>${v.price ? money(v.price) : v.kind === 'shop' ? '–' : esc(WV.priceFree)}</dd><dt>${esc(WV.base)}</dt><dd>${w ? `<a href="${href(P.weapon(w.id))}">${esc(w.name)}</a>` : esc(WV.baseNone)}</dd>${v.cat ? `<dt>${esc(WV.cls)}</dt><dd>${esc(clsN(v.cat))}</dd>` : ''}<dt>${t.kv.status}</dt><dd>${badge('confirmed')}</dd></dl>
<p style="margin:16px 0 0"><label class="wvside__got"><input type="checkbox" class="check" data-trk="wvars:${esc(v.id)}"${v.it.id ? ` data-mi="${esc(v.it.id)}"` : ''}${v.mates.length ? ` data-mates="${esc(v.mates.map((m) => WVARS.find((x) => x.name === m)?.id).filter(Boolean).join(' '))}"` : ''} aria-label="${esc(WV.got)}: ${esc(v.name)}"><span>${esc(WV.got)}</span></label></p></div>${srcList(v.srcs ? [...v.srcs, ...wsrc.slice(-2)] : wsrc)}</aside></div></section>`,
        scripts: `<script src="${asset('/assets/wvar.js')}?v=${site.updated}" defer></script>`,
      });
      addS({ y: 'weapon', t: v.name, s: (v.ch ? WV.storyD(v.name, v.ch) : where).slice(0, 160), c: t.dbNames.wvars, k: `${v.kind} ${w ? w.name : ''} ${aName(v)} variant varianta wariant`, u: wvU(v.id), w: 1 });
    }
  }

  // ================= POSTAVY, FRAKCE =================
  const initials = (n) => n.split(/\s+/).map((x) => x[0]).join('').slice(0, 2).toUpperCase();
  page(P.characters, {
    title: t.dbNames.characters, desc: t.dbDesc.characters, alt: altSeg('characters'), ld: [ldCrumbs([[P.characters, t.dbNames.characters]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: t.dbNames.characters, itemListElement: ITEMS('characters').filter((c) => !c.spoiler).map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: abs(P.character(c.id)) })) }],
    body: `${pageHead(t.dbNames.characters, `${t.items(ITEMS('characters').length)} · ${t.dbDesc.characters}`, [[null, t.dbNames.characters]], `<p class="head-links"><a class="chip" href="${href(P.cast)}">${TOOL_ICO.cast}${esc(t.dbNames.cast)}</a><a class="chip" href="${href(P.persona)}">${TOOL_ICO.persona}${esc(t.dbNames.persona)}</a><a class="chip" href="${href(P.factions)}">${esc(t.dbNames.factions)}</a></p>`)}
<section class="band band--tight"><div class="wrap">${whoTable('people')}</div></section>
<section class="band band--tight"><div class="wrap" data-filterable>${filterBar({ sp: true })}<div class="ppl">${ITEMS('characters').map((c) => `<a class="person" href="${href(P.character(c.id))}" data-row${c.spoiler ? ' data-sp="6"' : ''} data-text="${esc(norm(c.name + ' ' + tx(c.role)))}"><span class="avatar">${esc(initials(c.name))}</span><span><b class="name">${esc(c.name)}</b><small>${esc(tx(c.role))}</small><p>${esc(tx(c.bio).slice(0, 120))}${tx(c.bio).length > 120 ? '…' : ''}</p></span></a>`).join('')}</div></div></section>`,
  });
  for (const c of ITEMS('characters')) {
    const given = ITEMS('missions').filter((m) => m.giver && norm(m.giver).includes(norm(c.name.split(' ')[0])));
    const reg = ITEMS('regions').find((r) => r.id === c.region || norm(r.name) === norm(c.region || ''));
    page(P.character(c.id), {
      title: `${c.name} – GTA 6`, desc: `${c.name}: ${tx(c.role)}. ${tx(c.bio).slice(0, 120)}`, alt: altSeg('character', c.id), ld: [ldCrumbs([[P.characters, t.dbNames.characters], [P.character(c.id), c.name]]), { '@context': 'https://schema.org', '@type': 'Person', name: c.name, description: tx(c.role) }],
      body: `${pageHead(c.name, tx(c.role), [[P.characters, t.dbNames.characters], [null, c.name]])}
<section class="band band--tight"><div class="wrap ent"><div class="prose${c.spoiler ? ' spoiler-wrap' : ''}"${c.spoiler ? ' data-sp-ch="6"' : ''}>${c.spoiler ? spGate(6) : ''}<p>${esc(tx(c.bio))}</p>
${given.length ? `<h2>${t.dbNames.missions}</h2><ul>${given.map((m) => `<li>${WALK[m.id] ? `<a href="${href(P.guide(WALK[m.id]))}">${esc(m.name)}</a>` : esc(m.name)} <small>(${t.cols.chapter} ${m.chapter})</small></li>`).join('')}</ul>` : ''}</div>
<aside class="side"><div class="ent__card"><span class="avatar" style="width:72px;height:72px;font-size:30px">${esc(initials(c.name))}</span><dl class="kv" style="margin-top:16px">${reg ? `<dt>${t.kv.region}</dt><dd><a href="${href(P.region(reg.id))}">${esc(reg.name)}</a></dd>` : c.region ? `<dt>${t.kv.region}</dt><dd>${esc(c.region)}</dd>` : ''}${c.voice ? `<dt>${t.kv.voice}</dt><dd>${esc(c.voice)}</dd>` : ''}<dt>${t.kv.status}</dt><dd>${badge(c.status)}</dd></dl></div>${srcList(c.sources)}</aside></div></section>`,
    });
    addS({ y: 'character', t: c.name, s: tx(c.role) + ' – ' + tx(c.bio).slice(0, 120), c: t.dbNames.characters, u: P.character(c.id), sp: c.spoiler ? 6 : 0, w: 1.1 });
  }
  page(P.factions, {
    title: t.dbNames.factions, desc: t.dbDesc.factions, alt: altSeg('factions'), ld: [ldCrumbs([[P.factions, t.dbNames.factions]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: t.dbNames.factions, itemListElement: ITEMS('factions').filter((f) => !f.spoiler).map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: f.name, url: abs(P.factions + '#' + f.id) })) }],
    body: `${pageHead(t.dbNames.factions, t.dbDesc.factions, [[null, t.dbNames.factions]], `<p class="head-links"><a class="chip" href="${href(P.characters)}">${esc(t.dbNames.characters)}</a></p>`)}
<section class="band band--tight"><div class="wrap">${whoTable('gang')}</div></section>
<section class="band band--tight"><div class="wrap" data-filterable>${filterBar({ sp: true, extra: ['gang', 'law', 'business', 'other'].map((k) => `<button class="chip" type="button" data-f-chip="ftype" data-v="${k}">${esc(t.who3.types[k])}</button>`).join('') })}<div class="ppl">${ITEMS('factions').map((f) => `<div class="person" id="${esc(f.id)}" data-row data-ftype="${esc(f.type)}"${f.spoiler ? ' data-sp="6"' : ''} data-text="${esc(norm(f.name + ' ' + tx(f.area)))}"><span class="avatar" style="background:${f.type === 'law' ? 'linear-gradient(135deg,#6EA8FF,#5B4BD6)' : ''}">${esc(initials(f.name))}</span><span><b class="name">${esc(f.name)}</b><small>${esc(t.who3.types[f.type] || f.type)} · ${esc(tx(f.area))}</small><p>${esc(tx(f.desc))}</p></span></div>`).join('')}</div></div></section>`,
  });

  // ================= MAPA + REGIONY + MÍSTA =================
  const counties = ITEMS('regions').filter((r) => r.type === 'county' || (!r.parent && r.type === 'island'));
  const regPanel = (r) => { const kids = ITEMS('regions').filter((x) => x.parent === r.id); const pl = ITEMS('places').filter((p) => p.region === r.id || kids.some((k) => k.id === p.region)); return `<div class="box"><h3 style="font-size:22px;color:var(--ink);font-weight:850">${esc(r.name)}</h3><p style="color:var(--ink-2);font-size:15px">${esc(tx(r.desc))}</p>${kids.length ? `<p style="font-size:14px">${kids.map((k) => `<a class="chip" href="${href(P.region(k.id))}" style="margin:0 4px 6px 0">${esc(k.name)}</a>`).join('')}</p>` : ''}${pl.length ? `<p style="font-size:14px;color:var(--ink-3)">${pl.slice(0, 8).map((p) => esc(p.name)).join(' · ')}</p>` : ''}<a class="btn btn--light btn--sm" href="${href(P.region(r.id))}">${esc(r.name)} →</a></div>`; };
  const REG = Object.fromEntries(counties.map((r) => [r.id, regPanel(r)]));
  // ---- interaktivní mapa: data (JSON), komponenta a stránky vrstev ----
  const mt = t.map, ML = MAPD.layers;
  const layerUrl = (l, L = lang) => `${L === LANGS[0] ? '/' : `/${L}/`}${SEG[L].map}/${l.slug[L]}/`;
  const itTitle = (it) => (it.title ? (typeof it.title === 'string' ? it.title : tx(it.title)) : '');
  const GEO = MAPD.geo;
  write(`assets/map-${lang}.json`, JSON.stringify({ areas: Object.fromEntries(Object.entries(MAPD.areas).map(([id, a]) => { const g = GEO[id]; return [id, [a[0], a[1], g ? g.c[0] : null, g ? g.c[1] : null, a[4], g ? g.b : null, g && g.h.length ? g.h : null]]; })), counties: Object.fromEntries(Object.entries(MAPD.counties).map(([k, c]) => [k, { name: c.name }])), groups: MAPD.groups.map(([g, n]) => [g, tx(n)]), layers: ML.map((l) => ({ id: l.id, g: l.g, n: tx(l.name), t: l.total, k: l.known, c: l.color })), presets: MAPD.presets.map((p) => ({ id: p.id, n: tx(p.n), layers: p.layers })), items: MAPD.items.map((it) => [it.id, ML.findIndex((l) => l.id === it.layer), it.area, itTitle(it), it.sub ? tx(it.sub) : '', it.desc ? tx(it.desc) : '', (it.ok ? 1 : 0) | (it.miss ? 2 : 0) | (it.approx ? 4 : 0) | (it.spread && !it.approx ? 8 : 0), it.xy ? it.xy[0] : null, it.xy ? it.xy[1] : null, it.near || '', ...(WV_BY_MI.has(it.id) ? [WV_BY_MI.get(it.id).map((v) => [v.name, fu(wvU(v.id))])] : [])]) }));
  if (lang === LANGS[0]) write('assets/map-places.json', JSON.stringify({ license: 'GTA VI Landmarks Data (CC BY 4.0) — https://map.gtadb.org (filtered)', items: MAPD.landmarks.map((r) => r.slice(1)) }));
  const MAPT_SKIP = new Set(['title', 'desc', 'h1', 'lead', 'note', 'growing', 'keys', 'layersAll', 'unplacedH', 'mapLink', 'openMap', 'listH', 'filtersH']);
  const mapT = { ...Object.fromEntries(Object.entries(mt).filter(([k, v]) => typeof v === 'string' && !MAPT_SKIP.has(k))), copied: t.copied };
  const mapHead = `<link rel="stylesheet" href="${asset('/assets/vendor/leaflet.css')}?v=1.9.4">`;
  const mapScripts = (layers) => `<script>window.MAPCFG=${json({ data: asset(`/assets/map-${lang}.json`) + `?v=${site.updated}`, places: asset('/assets/map-places.json') + `?v=${site.updated}`, tiles: asset('/tiles/manifest.json') + `?v=${TILEV}`, tileUrl: asset('/tiles/{z}/{x}/{y}.webp') + `?v=${TILEV}`, map3d: asset('/assets/map3d.js') + `?v=${site.updated}`, layers, report: support.email ? `mailto:${support.email}?subject=${encodeURIComponent('[map] ')}` : null, sync: href(P.tracker) + '#sync', t: mapT })};</script><script src="${asset('/assets/vendor/leaflet.js')}?v=1.9.4" defer></script><script src="${asset('/assets/vendor/leaflet.markercluster.js')}?v=1.5.3" defer></script><script src="${asset('/assets/map.js')}?v=${site.updated}" defer></script>`;
  const ICO_FULL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICO_PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><path d="M12 7v6M9 10h6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>';
  const imap = () => `<div class="imap" data-imap><div class="imap__stage"><div class="imap__map" data-lmap role="application" aria-label="${esc(mt.h1)}"></div><div class="imap__ctl"><button type="button" data-zoom="+" aria-label="${esc(mt.zoomIn)}" title="${esc(mt.zoomIn)} (+)">+</button><button type="button" data-zoom="-" aria-label="${esc(mt.zoomOut)}" title="${esc(mt.zoomOut)} (−)">−</button><button type="button" data-zoom="0" aria-label="${esc(mt.reset)}" title="${esc(mt.reset)} (0)">⤢</button><button type="button" data-full aria-pressed="false" aria-label="${esc(mt.full)}" title="${esc(mt.full)} (F)">${ICO_FULL}</button><button type="button" data-addpin aria-label="${esc(mt.addPin)}" title="${esc(mt.addPin)}">${ICO_PIN}</button><button type="button" class="imap__3d" data-3d aria-pressed="false" title="${esc(mt.v3d)}" hidden>3D</button></div></div><div class="imap__side"><div class="imap__top"><input class="imap__q" type="search" placeholder="${esc(mt.q)}" aria-label="${esc(mt.q)}"><div class="imap__flt" role="group" aria-label="${esc(mt.filtersH)}">${[['found', mt.hideFound], ['fav', '★ ' + mt.favOnly], ['ok', mt.okOnly], ['miss', mt.missOnly], ['approx', mt.noApprox]].map(([k, v]) => `<button type="button" data-flt="${k}" aria-pressed="false">${esc(v)}</button>`).join('')}</div><div class="imap__bar"><label class="imap__prof"><span>${esc(mt.profile)}</span><select data-prof></select></label><details class="imap__tools"><summary>${esc(mt.tools)}</summary><div class="imap__menu">${[['export', mt.exportF], ['import', mt.importF], ['copycode', mt.copyCode], ['pastecode', mt.pasteCode], null, ['newprof', mt.newProfile], ['renprof', mt.renProfile], ['delprof', mt.delProfile], ['reset', mt.resetP]].map((x) => (x ? `<button type="button" data-act="${x[0]}">${esc(x[1])}</button>` : '<hr>')).join('')}</div></details><input type="file" accept="application/json,.json" data-file hidden></div></div><div class="imap__layers" aria-label="${esc(mt.layersH)}"></div><div class="imap__list" aria-live="polite"></div></div></div><p class="imap__keys">${esc(mt.note)} ${esc(mt.keys)}</p>`;
  page(P.map, {
    title: mt.title, desc: mt.desc.replace('%N', MAPD.items.length), alt: altSeg('map'), ld: ldCrumbs([[P.map, t.dbNames.map]]),
    scripts: mapScripts(null), head: mapHead,
    body: `${pageHead(mt.h1, mt.lead, [[null, t.dbNames.map]], `<p class="art__tool">${ITEMS('mapsize').length ? `<a class="btn btn--ghost btn--sm" href="${href(P.mapsize)}">📐 ${esc(t.ms.mapCta)} →</a> ` : ''}<a class="btn btn--ghost btn--sm" href="${href(P.reallife)}">🌴 ${esc(t.dbNames.reallife)} →</a></p>`)}
<section class="band band--tight"><div class="wrap">${imap()}</div></section>
<section class="band band--tight"><div class="wrap">${mapTable(['cards', 'flamingos', 'waink', 'stuntjumps', 'gas', 'stores', 'liquor'].map((id) => ML.find((l) => l.id === id)).filter(Boolean), '', t.mt3.hub)}</div></section>
<section class="band band--tight"><div class="wrap"><h2 class="h-sec">${esc(mt.layersAll)}</h2><div class="chips">${MAPD.groups.map(([g]) => ML.filter((l) => l.g === g).map((l) => `<a class="chip" href="${href(layerUrl(l))}">${esc(tx(l.name))} <small>${l.known}${l.total && l.total !== l.known ? '/' + l.total : ''}</small></a>`).join('')).join('')}</div></div></section>
<section class="band band--tight"><div class="wrap"><div class="cards">${counties.map((r) => `<a class="pc pal-${esc(r.palette || 'pink')}" href="${href(P.region(r.id))}">${motif('mapa')}<span class="pc__stamp">${esc(t.who3.rtype[r.type] || r.type)}</span><span><span class="pc__name" style="display:block">${esc(r.name)}</span><span class="pc__blurb">${esc(tx(r.desc).slice(0, 110))}…</span></span></a>`).join('')}</div></div></section>
<section class="band"><div class="wrap" data-filterable><h2 class="h-sec">${esc(t.searchUi.types.place)}</h2>${filterBar({ extra: [...new Set(ITEMS('places').map((p) => p.kind))].map((k) => `<button class="chip" type="button" data-f-chip="kind" data-v="${esc(k)}">${esc(k)}</button>`).join('') })}
<div class="tblwrap"><table data-sortable><thead><tr><th data-sort="txt">${t.cols.name}</th><th data-sort="txt">Region</th><th data-sort="txt">${t.cols.category}</th><th>${t.cols.effect === 'Effect' ? 'Info' : 'Info'}</th></tr></thead><tbody>${ITEMS('places').map((p) => { const r = ITEMS('regions').find((x) => x.id === p.region); return `<tr id="${esc(p.id)}" data-row data-kind="${esc(p.kind)}" data-text="${esc(norm(p.name + ' ' + (r ? r.name : '')))}"><td><b>${esc(p.name)}</b></td><td>${r ? `<a href="${href(P.region(r.id))}">${esc(r.name)}</a>` : '–'}</td><td><span class="badge b-kind">${esc(p.kind)}</span></td><td style="min-width:260px;color:var(--ink-2)">${esc(tx(p.desc))}</td></tr>`; }).join('')}</tbody></table></div></div></section>`,
  });
  for (const l of ML) {
    const its = MAPD.items.filter((it) => it.layer === l.id); const name = tx(l.name);
    const groups = {}; for (const it of its) { const a = it.area ? MAPD.areas[it.area] : null; const key = a ? it.area : '_'; (groups[key] = groups[key] || []).push(it); }
    const order = Object.keys(groups).sort((x, y) => (x === '_') - (y === '_') || (MAPD.areas[x]?.[1] || '').localeCompare(MAPD.areas[y]?.[1] || '') || groups[y].length - groups[x].length);
    const miHTML = (it) => `<div class="mi"><input type="checkbox" data-mfound="${it.id}" aria-label="${esc(mt.found)}: ${esc(itTitle(it) || name)}"><span><b>${esc(itTitle(it) || name)}</b>${it.sub ? `<span class="mi__sub">${esc(tx(it.sub))}</span>` : ''}</span>${it.desc ? `<p>${esc(tx(it.desc))}</p>` : ''}${it.ok || it.miss || it.approx ? `<span class="mi__tags">${it.ok ? `<span class="t-ok">${esc(mt.verified)}</span>` : ''}${it.miss ? `<span class="t-miss">${esc(mt.missable)}</span>` : ''}${it.approx ? `<span>${esc(mt.approx)}</span>` : ''}</span>` : ''}<a class="mi__map" href="#i=${it.id}">${esc(mt.onMap)}</a></div>`;
    const g = GUIDES.find((a) => a.id === l.guide);
    page(layerUrl(l), {
      title: mt.layerTitle(name, l.known, l.total), desc: mt.layerDesc(name, l.known, l.total, tx(l.desc)).slice(0, 300), alt: Object.fromEntries(LANGS.map((L) => [L, layerUrl(l, L)])), lastmod: site.updated,
      ld: [ldCrumbs([[P.map, t.dbNames.map], [layerUrl(l), name]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: mt.layerTitle(name, l.known, l.total), numberOfItems: its.length, itemListElement: its.slice(0, 200).map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: itTitle(it) || name, ...(it.area && MAPD.areas[it.area] ? { description: MAPD.areas[it.area][0] } : {}) })) }], scripts: mapScripts([l.id]), head: mapHead,
      body: `${pageHead(mt.layerTitle(name, l.known, l.total), tx(l.desc), [[P.map, t.dbNames.map], [null, name]])}
<section class="band band--tight"><div class="wrap"><div class="mlayer-top"><div class="mprog" data-mprog="${esc(JSON.stringify(its.map((it) => it.id)))}"><span>${esc(mt.found)}: <b>0</b> / ${its.length}</span><span class="mprog__bar"><span></span></span></div><span class="badge">${esc(mt.known(l.known, l.total))}</span>${g ? `<a class="btn btn--ghost btn--sm" href="${href(P.guide(g))}">${esc(tx(g.title))}</a>` : ''}${l.page && P[l.page] ? `<a class="btn btn--ghost btn--sm" href="${href(P[l.page])}">${esc(t.dbNames[l.page])} →</a>` : ''}</div>${l.total && l.known < l.total ? `<p class="lead" style="font-size:16px">${esc(mt.growing)}</p>` : ''}${imap()}</div></section>
<section class="band band--tight"><div class="wrap"><h2 class="h-sec">${esc(mt.listH)}</h2><div class="mlist">${order.map((k) => `<section${k === '_' ? '' : ` id="a-${esc(k)}"`}><h3>${esc(k === '_' ? mt.unplacedH : MAPD.areas[k][0])}${k === '_' ? '' : `<small>${esc(MAPD.counties[MAPD.areas[k][1]].name)}</small>`}</h3>${groups[k].map(miHTML).join('')}</section>`).join('')}</div>
<div style="margin-top:28px">${srcList(l.src.map((x) => (Array.isArray(x) ? { title: x[0], url: x[1] } : { title: tx(x), url: '' })).filter((x) => x.url))}</div>
<p><a class="more" href="${href(P.map)}">${esc(mt.mapLink)} ›</a></p></div></section>`,
    });
    addS({ y: 'page', t: mt.layerTitle(name, l.known, l.total), s: tx(l.desc), c: t.dbNames.map, k: `map ${name} ${l.id}`, u: layerUrl(l), w: 1.15 });
  }
  const regAreas = (r) => { const set = new Set(); const add = (x) => { const a = MAPD.areas[x.id]; if (a) { if (a[4] === 1) { for (const [id, b] of Object.entries(MAPD.areas)) if (b[1] === a[1]) set.add(id); } else set.add(x.id); } ITEMS('regions').filter((k) => k.parent === x.id).forEach(add); }; add(r); return set; };
  const regMap = (r) => {
    const set = regAreas(r); if (!set.size) return '';
    const per = ML.map((l) => ({ l, n: MAPD.items.filter((it) => it.layer === l.id && set.has(it.area)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
    if (!per.length) return '';
    const one = set.size === 1 ? [...set][0] : null; const tot = per.reduce((n, x) => n + x.n, 0);
    return `<section class="band band--tight"><div class="wrap"><h2 class="h-sec">${esc(t.mt3.here(r.name))}</h2><p class="lead">${esc(t.mt3.hereLead(tot, per.length))}</p><div class="chips">${per.map((x) => `<a class="chip" href="${href(layerUrl(x.l) + (one ? '#a-' + one : ''))}">${esc(tx(x.l.name))} <small>${x.n}</small></a>`).join('')}</div>
${mapTable(per.slice(0, 6).map((x) => x.l), '', t.mt3.hereMap, set)}</div></section>`;
  };
  for (const r of ITEMS('regions')) {
    const parent = ITEMS('regions').find((x) => x.id === r.parent); const kids = ITEMS('regions').filter((x) => x.parent === r.id);
    const pl = ITEMS('places').filter((p) => p.region === r.id || kids.some((k) => k.id === p.region));
    const chars = ITEMS('characters').filter((c) => c.region && (c.region === r.id || norm(c.region).includes(norm(r.name))));
    const facs = ITEMS('factions').filter((f) => [r, ...kids].some((k) => norm(tx(f.area)).includes(norm(k.name))));
    page(P.region(r.id), {
      title: t.mt3.regionT(r.name), desc: tx(r.desc).slice(0, 155), alt: altSeg('region', r.id), ld: ldCrumbs([[P.map, t.dbNames.map], [P.region(r.id), r.name]]),
      body: `${pageHead(r.name, `${t.who3.rtype[r.type] || r.type}${parent ? ' · ' + parent.name : ''}`, [[P.map, t.dbNames.map], ...(parent ? [[P.region(parent.id), parent.name]] : []), [null, r.name]])}
<section class="band band--tight"><div class="wrap ent"><div class="prose"><p>${esc(tx(r.desc))}</p>${(r.highlights || []).length ? `<h2>${esc(t.who3.hi)}</h2><ul>${r.highlights.map((h) => `<li>${esc(tx(h))}</li>`).join('')}</ul>` : ''}
${pl.length ? `<h2>${esc(t.searchUi.types.place)}</h2><ul>${pl.map((p) => `<li><b>${esc(p.name)}</b> – ${esc(tx(p.desc))}</li>`).join('')}</ul>` : ''}
${chars.length ? `<h2>${t.dbNames.characters}</h2><ul>${chars.map((c) => `<li${c.spoiler ? ' data-sp="6"' : ''}><a href="${href(P.character(c.id))}">${esc(c.name)}</a></li>`).join('')}</ul>` : ''}
${facs.length ? `<h2>${t.dbNames.factions}</h2><ul>${facs.map((f) => `<li><a href="${href(P.factions + '#' + f.id)}">${esc(f.name)}</a> <small>(${esc(t.who3.types[f.type] || f.type)})</small></li>`).join('')}</ul>` : ''}
${chars.length || facs.length ? `<p><a class="chip" href="${href(P.characters + '#wt3-h')}">${esc(t.who3.h)} →</a></p>` : ''}${(() => { const set = regAreas(r); const rl = RLS_ALL.filter((x) => x.area && set.has(x.area)); if (!rl.length) return ''; const one = set.size === 1 ? [...set][0] : (rl.find((x) => x.area === r.id) || rl[0]).area; return `<h2>${esc(t.rl.here)}</h2><ul>${rl.filter((x) => !x.gen).slice(0, 8).map((x) => `<li><b>${esc(x.name)}</b> → ${esc(x.real)}</li>`).join('')}</ul><p><a class="chip" href="${href(P.reallife + (set.size === 1 ? '#a=' + one : ''))}">${esc(t.rl.hereAll(rl.length))} →</a></p>`; })()}</div>
<aside class="side">${l3dMini(r)}<div class="ent__card"><dl class="kv"><dt>${t.kv.type}</dt><dd>${esc(t.who3.rtype[r.type] || r.type)}</dd>${parent ? `<dt>${t.kv.region}</dt><dd><a href="${href(P.region(parent.id))}">${esc(parent.name)}</a></dd>` : ''}<dt>${t.kv.status}</dt><dd>${badge(r.status)}</dd></dl>${kids.length ? `<p style="margin:14px 0 0">${kids.map((k) => `<a class="chip" href="${href(P.region(k.id))}" style="margin:0 6px 6px 0">${esc(k.name)}</a>`).join('')}</p>` : ''}<p style="margin:14px 0 0"><a class="btn btn--ghost btn--sm" href="${href(P.map + (counties.includes(r) ? '#' + r.id : ''))}">${esc(t.dbNames.map)}</a></p></div>${srcList(r.sources)}</aside></div></section>
${regMap(r)}`,
    });
    addS({ y: 'place', t: r.name, s: tx(r.desc).slice(0, 160), c: t.who3.rtype[r.type] || r.type, u: P.region(r.id), w: 1.05 });
  }
  for (const p of ITEMS('places')) addS({ y: 'place', t: p.name, s: tx(p.desc).slice(0, 160), c: p.kind, u: P.map + '#' + p.id });

  // ================= ZVÍŘATA =================
  // ================= ZVÍŘATA: zápisník přírody (255 záznamů v 8 skupinách), CSS 3D diorama nebe / souš / moře, terénní poznámky =================
  {
    const WL = t.wlP, WG = ITEMS('wildlog'), AN = ITEMS('animals');
    const wslug = (x) => norm(x).replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const byLog = new Map(AN.map((a) => [a.log || a.name, a]));
    const keyOf = (nm) => (byLog.get(nm) ? byLog.get(nm).id : wslug(nm));
    const WN = WG.reduce((n, g) => n + g.names.length, 0), hunt = (WG.find((g) => g.id === 'hunting') || { names: [] }).names, uniq = hunt.filter((x) => /^Unique /.test(x)).length;
    { const seen = new Set(); WG.forEach((g) => g.names.forEach((nm) => { const k = keyOf(nm); if (seen.has(k)) throw new Error('wildlog: duplicate key ' + k); seen.add(k); })); }
    const WLAY = { hunting: ['game', 'hunting'], fishing: ['fishing'] }; for (const k in WLAY) WLAY[k] = WLAY[k].map((id) => MAPD.layers.find((l) => l.id === id)).filter(Boolean);
    const gd = (nm) => { const id = (D.wildlog.guides || {})[nm]; return id ? GUIDES.find((x) => x.id === id) : null; };
    const WH = { hunting: 28, fishing: 200, mammals: 45, pets: 330, reptiles: 95, birds: 265, aquatic: 185, other: 300 };
    const wlFaq = WL.faq(WN, WG.length, hunt.length, uniq);
    const tierOrder = ['sky', 'land', 'water'];
    let gi = 0;
    const dioGroup = (g) => `<a class="wld__g" href="#wl-${esc(g.id)}" data-wld-g="${esc(g.id)}" style="--h:${WH[g.id] ?? 200}" tabindex="${gi++ ? -1 : 0}" aria-label="${esc(WL.groups[g.id])}: ${g.names.length}"><span class="wld__dots">${g.names.map((nm) => `<i data-k="${esc(keyOf(nm))}" title="${esc(nm)}"></i>`).join('')}</span><span class="wld__nm">${esc(WL.groups[g.id])} <b class="mono" data-wld-n="${esc(g.id)}">0/${g.names.length}</b></span></a>`;
    const dio = `<div class="wld" data-wld><div class="wld__stage">${tierOrder.map((tr) => { const gs = WG.filter((g) => g.tier === tr); return gs.length ? `<div class="wld__tier wld__tier--${tr}"><span class="wld__tl">${esc(WL.tiers[tr])}</span><div class="wld__gs">${gs.map(dioGroup).join('')}</div></div>` : ''; }).join('')}</div></div>`;
    const money = (n) => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const infoTxt = (g, nm) => { const f = (g.info || {})[nm]; if (!f) return ''; const loc = (f.loc || []).map((x) => (x[0] === '~' ? WL.tok[x.slice(1)] || x.slice(1) : x)).join(', '); const bits = [esc(loc)]; if (f.w) { const wp = ITEMS('weapons').find((x) => x.name === f.w); bits.push(wp ? `<a href="${href(P.weapon(wp.id))}">${esc(f.w)}</a>` : esc(f.w)); } if (f.r) bits.push(esc(`${WL.reward} ${money(f.r)}`)); if (f.lure) bits.push(esc(WL.lure[f.lure] || f.lure)); if (f.boat != null) bits.push(esc(f.boat ? WL.boat : WL.shore)); return bits.filter(Boolean).join(' · '); };
    const entry = (g, nm) => { const k = keyOf(nm), a = byLog.get(nm), inf = infoTxt(g, nm); return `<label class="wle${inf ? ' wle--i' : ''}" id="wle-${esc(k)}" data-row data-g="${esc(g.id)}" data-text="${esc(norm(nm + ' ' + WL.groups[g.id] + ' ' + inf.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&') + (a ? ' ' + a.name + ' ' + tx(a.habitat) : '')))}"><input type="checkbox" class="check" data-trk="wildlife:${esc(k)}"><span><b class="wle__n">${esc(nm)}</b>${inf ? `<small>${inf}</small>` : ''}</span>${gd(nm) ? ` <a class="wle__i wle__g" href="${href(P.guide(gd(nm)))}" aria-label="${esc(WL.toGuide)}: ${esc(tx(gd(nm).title))}" title="${esc(tx(gd(nm).title))}">${esc(WL.toGuide)}</a>` : ''}${a ? ` <a class="wle__i" href="#${esc(a.id)}" aria-label="${esc(WL.toNotes)}: ${esc(a.name)}" title="${esc(WL.toNotes)}">${esc(WL.toNotes)}</a>` : ''}</label>`; };
    const groupSel = `<select class="finput" data-f="g" aria-label="${t.filter}"><option value="">${esc(t.all)}</option>${WG.map((g) => `<option value="${esc(g.id)}">${esc(WL.groups[g.id])} (${g.names.length})</option>`).join('')}</select><label class="wl__left"><input type="checkbox" class="check" data-wl-left> ${esc(WL.onlyLeft)}</label>`;
    const list = WG.map((g) => `<section class="wlg" id="wl-${esc(g.id)}" style="--h:${WH[g.id] ?? 200}"><h3 class="wlg__h"><span>${esc(WL.groups[g.id])}</span> <small class="mono" data-wlg-n="${esc(g.id)}">${g.names.length}</small>${g.guide && GUIDES.find((x) => x.id === g.guide) ? `<a class="wlg__map" href="${href(P.guide(GUIDES.find((x) => x.id === g.guide)))}">${esc(WL.toGuide)}: ${esc(tx(GUIDES.find((x) => x.id === g.guide).title))} →</a>` : ''}${(WLAY[g.id] || []).map((ly) => `<a class="wlg__map" href="${href(layerUrl(ly))}">${esc(tx(ly.name))} · ${esc(t.dbNames.map)} →</a>`).join('')}</h3><div class="wlg__grid">${g.names.map((nm) => entry(g, nm)).join('')}</div></section>`).join('');
    const notes = AN.map((a) => { const k = keyOf(a.log || a.name); return `<div class="person" id="${esc(a.id)}" data-text="${esc(norm(a.name))}"><span class="avatar" style="background:linear-gradient(135deg,#7BD389,#1E8E6B)">${esc(initials(a.name))}</span><span><b>${esc(a.name)}</b><small>${esc(tx(a.habitat))}</small><p>${esc(tx(a.note))}</p><a class="wle__i" href="#wle-${esc(k)}">${esc(WL.toLog)} ↑</a></span><input type="checkbox" class="check person__chk" data-trk="wildlife:${esc(k)}" aria-label="${esc(t.seen)}: ${esc(a.name)}" title="${esc(t.seen)}"></div>`; }).join('');
    page(P.wildlife, { title: WL.title(WN), desc: ((d0) => (d0.length <= 170 ? d0 : d0.slice(0, d0.lastIndexOf(' ', 167)).replace(/[ ,–-]+$/, '') + '…'))(WL.desc(WN, WG.length)), alt: altSeg('wildlife'), lastmod: D.wildlog.updated,
      ld: [ldCrumbs([[P.wildlife, t.dbNames.wildlife]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: WL.h1, numberOfItems: WG.length, itemListElement: WG.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: `${WL.groups[g.id]} (${g.names.length})`, url: abs(P.wildlife) + '#wl-' + g.id })) },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: wlFaq.map(([q, a2]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a2 } })) }],
      body: `${pageHead(WL.h1, WL.lead(WN, WG.length), [[null, t.dbNames.wildlife]])}
<section class="band band--tight"><div class="wrap"><div class="trk" data-trk-group="wildlife"><div class="ring"><span>0%</span></div><div class="trk__txt"><b data-trk-txt></b><small>${esc(t.wildlifeTrk)} ${t.trackerNote}</small></div><button class="btn btn--ghost btn--sm" type="button" data-trk-reset="wildlife">${t.resetP}</button></div>
<div class="sv-band"><h2 class="h-sec">${esc(WL.dioH)}</h2><p class="sv__hint">${esc(WL.dioHint)}</p>${dio}</div></div></section>
<section class="band band--tight"><div class="wrap" data-filterable data-wl-list><h2 class="h-sec">${esc(WL.listH)}</h2><p class="sv__hint">${esc(WL.placeHint)}</p>${filterBar({ extra: groupSel })}${list}<p class="sv__note">${esc(WL.note)} ${esc(WL.infoNote)}</p></div></section>
<section class="band band--tight"><div class="wrap"><h2 class="h-sec">${esc(WL.guideH)}</h2><p class="sv__hint">${esc(WL.guideHint)}</p><div class="ppl">${notes}</div></div></section>
<section class="band band--tight"><div class="wrap narrow"><h2 class="h-sec">${esc(WL.howH)}</h2><ul class="prose">${WL.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ul></div></section>
<section class="band"><div class="wrap narrow"><h2 class="h-sec">${esc(WL.faqH)}</h2><div class="faq">${wlFaq.map(([q, a2]) => `<details><summary>${esc(q)}</summary><div>${esc(a2)}</div></details>`).join('')}</div>${srcList([...(D.wildlog.sources || []), ...[...new Set(AN.flatMap((a) => a.sources || []))].slice(0, 4)])}</div></section>` });
    addS({ y: 'page', t: WL.h1, s: WL.lead(WN, WG.length), c: t.dbNames.wildlife, k: 'animals wildlife logbook hunting fishing birds pets ' + Object.values(WL.groups).join(' '), u: P.wildlife, w: 1.2 });
    for (const g of WG) addS({ y: 'page', t: `${WL.groups[g.id]} (${g.names.length})`, s: g.names.slice(0, 8).join(', ') + '…', c: t.dbNames.wildlife, k: g.names.join(' '), u: P.wildlife + '#wl-' + g.id, w: 0.7 });
  }

  // ================= TROFEJE =================
  const tr = D.trophies; const sum = tr.summary || {};
  page(P.trophies, {
    title: t.trophyP.title(ITEMS('trophies').length), desc: t.trophyP.desc(ITEMS('trophies').length, !!sum.estimatedHours), alt: altSeg('trophies'), ld: [ldCrumbs([[P.trophies, t.dbNames.trophies]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: t.dbNames.trophies, numberOfItems: ITEMS('trophies').length, itemListElement: ITEMS('trophies').map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.hidden || x.spoiler ? t.trophyP.hiddenT : x.name, url: abs(P.trophies) + '#' + x.id })) }],
    body: `${pageHead(t.dbNames.trophies, `${sum.total || ITEMS('trophies').length} · ${t.platinum} ${sum.platinum ?? ''} · ${t.gold} ${sum.gold ?? ''} · ${t.silver} ${sum.silver ?? ''} · ${t.bronze} ${sum.bronze ?? ''}${sum.estimatedHours ? ' · ' + tx(sum.estimatedHours) : ''}${sum.difficulty ? ' · ' + tx(sum.difficulty) : ''}`, [[null, t.dbNames.trophies]])}
${(() => { const TP = t.trophyP, G = ['platinum', 'gold', 'silver', 'bronze']; return `<section class="band band--tight tc-band" data-tc><div class="wrap"><div class="sec-head"><div><h2 class="h-sec">${TP.cabH}</h2><p class="tc__hint">${TP.cabHint}</p></div></div><div class="tc" data-tc-box><div class="tc__case">${G.map((g) => { const L = ITEMS('trophies').filter((x) => x.grade === g); return L.length ? `<div class="tc__shelf tc__shelf--${g}"><div class="tc__lbl"><i class="grade grade--${g}"></i>${t[g]} <span class="mono" data-tc-n="${g}">${TP.shelf(0, L.length)}</span></div><div class="tc__row">${L.map((x) => `<button class="tc__cup tc__cup--${g}" type="button" data-tc-id="${esc(x.id)}" tabindex="-1" aria-label="${esc((x.hidden || x.spoiler ? TP.hiddenT : x.name) + ' – ' + t[g])}" title="${esc(x.hidden || x.spoiler ? TP.hiddenT : x.name)}"><i aria-hidden="true"></i></button>`).join('')}</div><div class="tc__board" aria-hidden="true"></div></div>` : ''; }).join('')}</div></div></div></section>`; })()}
<section class="band band--tight"><div class="wrap" data-filterable>
<div class="trk" data-trk-group="trophies"><div class="ring"><span>0%</span></div><div class="trk__txt"><b data-trk-txt></b><small>${t.trackerNote}</small></div><button class="btn btn--ghost btn--sm" type="button" data-trk-reset="trophies">${t.resetP}</button></div>
${filterBar({ sp: true, extra: ['platinum', 'gold', 'silver', 'bronze'].map((g) => `<button class="chip" type="button" data-f-chip="grade" data-v="${g}"><i class="grade grade--${g}"></i>${t[g]}</button>`).join('') + `<button class="chip" type="button" data-f-chip="flag" data-v="missable">${t.missable}</button><button class="chip" type="button" data-f-chip="flag" data-v="hidden">${t.hidden}</button>` })}
<div class="tblwrap"><table><thead><tr><th></th><th>${t.cols.name}</th><th>${t.cols.grade}</th><th>${t.tip}</th></tr></thead><tbody>${ITEMS('trophies').map((x) => `<tr id="${esc(x.id)}" data-row data-grade="${esc(x.grade)}" data-flag="${[x.missable ? 'missable' : '', x.hidden ? 'hidden' : '', x.story ? 'story' : ''].join(' ')}"${x.spoiler || x.hidden ? ' data-sp="6"' : ''} data-text="${esc(norm(x.name + ' ' + tx(x.desc)))}"><td><input type="checkbox" class="check" data-trk="trophies:${esc(x.id)}" aria-label="${t.done}: ${esc(x.name)}"></td><td><b class="name">${esc(x.name)}</b>${x.missable ? ` <span class="badge b-spoil">${t.missable}</span>` : ''}${x.hidden ? ` <span class="badge b-kind">${t.hidden}</span>` : ''}<br><small class="name" style="color:var(--ink-2)">${esc(tx(x.desc))}</small></td><td style="white-space:nowrap"><i class="grade grade--${esc(x.grade)}"></i>${t[x.grade] || x.grade}${x.gamerscore ? ` <span class="mono">${x.gamerscore}G</span>` : ''}</td><td class="name" style="min-width:240px;color:var(--ink-2);font-size:14.5px">${esc(tx(x.how))}</td></tr>`).join('')}</tbody></table></div></div></section>`,
  });
  for (const x of ITEMS('trophies')) addS({ y: 'trophy', t: x.name, s: tx(x.desc) + ' – ' + tx(x.how), c: t[x.grade] || x.grade, u: P.trophies + '#' + x.id, sp: x.spoiler || x.hidden ? 6 : 0, w: 1.05 });

  // ================= SBĚRATELSKÉ PŘEDMĚTY =================
  const collN = (c) => { const n = Number(c.count); return Number.isInteger(n) && n > 1 ? n : 0; };
  const collCtl = (c) => (collN(c) ? `<span class="stepper" data-trk-n="collectibles:${esc(c.id)}" data-max="${collN(c)}"><button type="button" data-d="-1" aria-label="−1 ${esc(c.name)}">−</button><input type="number" min="0" max="${collN(c)}" value="0" inputmode="numeric" aria-label="${esc(c.name)}: ${t.found}"><span class="stepper__max">/${collN(c)}</span><button type="button" data-d="1" aria-label="+1 ${esc(c.name)}">+</button></span>` : `<input type="checkbox" class="check" data-trk="collectibles:${esc(c.id)}" aria-label="${t.done}: ${esc(c.name)}">`);
  page(P.collectibles, { title: t.dbNames.collectibles, desc: t.dbDesc.collectibles, alt: altSeg('collectibles'),
    body: `${pageHead(t.dbNames.collectibles, t.dbDesc.collectibles, [[null, t.dbNames.collectibles]])}
<section class="band band--tight"><div class="wrap" data-filterable><div class="trk" data-trk-group="collectibles"><div class="ring"><span>0%</span></div><div class="trk__txt"><b data-trk-txt></b><small>${t.trackerNote}</small></div><button class="btn btn--ghost btn--sm" type="button" data-trk-reset="collectibles">${t.resetP}</button></div>${filterBar({})}
<div class="tblwrap"><table><thead><tr><th></th><th>${t.cols.name}</th><th class="num">${t.cols.count}</th><th>${t.kv.reward}</th><th>${t.tip}</th></tr></thead><tbody>${ITEMS('collectibles').map((c) => `<tr id="${esc(c.id)}" data-row data-text="${esc(norm(c.name))}"><td>${collCtl(c)}</td><td><b class="name">${esc(c.name)}</b>${c.trophy ? `<br><a href="${href(P.trophies + '#' + c.trophy)}" style="font-size:13px">${esc((ITEMS('trophies').find((x) => x.id === c.trophy) || {}).name || c.trophy)}</a>` : ''}</td><td class="num">${c.count ?? '–'}</td><td style="min-width:200px;font-size:14.5px">${esc(tx(c.reward))}</td><td style="min-width:240px;font-size:14.5px;color:var(--ink-2)">${esc(tx(c.tips))}</td></tr>`).join('')}</tbody></table></div></div></section>` });
  for (const c of ITEMS('collectibles')) addS({ y: 'page', t: c.name, s: tx(c.tips).slice(0, 160), c: t.dbNames.collectibles, u: P.collectibles + '#' + c.id });

  // ================= CHEATY =================
  // ---- cheaty: všech 61, přepínač PS5/Xbox, kategorie, hledání, kopírování, procvičení, odškrtávání ----
  const cp = t.cheatsP; const ARW = { U: '↑', D: '↓', L: '←', R: '→' };
  const CHEATS = ITEMS('cheats'); const chCats = ['player', 'combat', 'vehicle', 'environment', 'filter'];
  const relLink = (r) => { if (!r) return ''; if (r.map) { const l = MAPD.layers.find((x) => x.id === r.map); return l ? `<a href="${href(layerUrl(l))}">${esc(tx(l.name))}</a>` : ''; } const g = GUIDES.find((a) => a.id === r.guide); return g ? `<a href="${href(P.guide(g))}">${esc(tx(g.title))}</a>` : ''; };
  const chCard = (c) => { const arrows = [...c.code].map((k) => ARW[k]).join(' '); const words = [...c.code].map((k) => cp.dirs[k]).join(', '); const rl = relLink(c.rel);
    return `<article class="chc" id="${esc(c.id)}" data-row data-cat="${c.cat}" data-text="${esc(norm(`${c.name} ${tx(c.effect)} ${tx(c.unlock)} ${cp.cats[c.cat]}`))}"><div class="chc__head"><h3>${esc(c.name)}</h3><span class="chc__cat">${esc(cp.cats[c.cat])}</span></div><p class="chc__eff">${esc(tx(c.effect))}</p><div class="chc__code" role="img" aria-label="${esc(cp.codeAria)}: ${esc(words)}">${[...c.code].map((k) => `<span class="dp" data-k="${k}">${ARW[k]}</span>`).join('')}</div><div class="chc__acts"><button class="btn btn--ghost btn--sm" type="button" data-ch-copy="${esc(`${c.name}: ${arrows} (${words})`)}">${esc(cp.copy)}</button><button class="btn btn--ghost btn--sm" type="button" data-ch-try="${c.code}" aria-expanded="false">${esc(cp.practice)}</button></div><p class="chc__unl"><b>${esc(cp.unlockL)}:</b> ${esc(tx(c.unlock))}${rl ? `<br><span class="chc__rel">${esc(cp.related)}: ${rl}</span>` : ''}</p><label class="chc__chk"><input type="checkbox" class="check" data-trk="cheats:${esc(c.id)}"> ${esc(cp.unlocked)}</label></article>`; };
  const plKbd = (k) => `<kbd class="chkbd" data-pl-ps="${k === 'L' ? 'L1' : 'R1'}" data-pl-xbox="${k === 'L' ? 'LB' : 'RB'}">${k === 'L' ? 'L1' : 'R1'}</kbd>`;
  page(P.cheats, { title: cp.title, desc: cp.desc, alt: altSeg('cheats'), lastmod: D.cheats.updated,
    ld: [ldCrumbs([[P.cheats, t.dbNames.cheats]]), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: cp.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
    scripts: `<script>window.CHEATCFG=${json({ ok: cp.practiceOk, bad: cp.practiceBad, hint: cp.practiceHint, close: cp.close, copied: cp.copiedCode, dirs: cp.dirs })};</script><script src="${asset('/assets/cheats.js')}?v=${site.updated}" defer></script>`,
    body: `${pageHead(cp.h1, cp.lead, [[null, t.dbNames.cheats]])}
<section class="band band--tight"><div class="wrap"><div class="chhow"><div class="chhow__main"><div class="chhow__top"><h2>${esc(cp.howH)}</h2><div class="chseg" role="group" aria-label="${esc(cp.plat)}"><button type="button" data-plat="ps" aria-pressed="true">PS5</button><button type="button" data-plat="xbox" aria-pressed="false">Xbox Series X|S</button></div></div><ol class="chsteps">${cp.steps.map((x) => `<li>${esc(x).replace('%L', plKbd('L')).replace('%R', plKbd('R'))}</li>`).join('')}</ol></div><div class="chhow__side"><aside class="note note--warn"><strong>${t.warn}</strong><p>${esc(tx(D.cheats.warning))}</p></aside><aside class="note"><strong>${esc(cp.patternH)}</strong><p>${esc(tx(D.cheats.pattern))}</p></aside></div></div></div></section>
<section class="band band--tight"><div class="wrap" data-filterable><div class="trk" data-trk-group="cheats"><div class="ring"><span>0%</span></div><div class="trk__txt"><b data-trk-txt></b><small>${esc(cp.trkNote)}</small></div><button class="btn btn--ghost btn--sm" type="button" data-trk-reset="cheats">${t.resetP}</button></div>
<div class="filters"><div class="grow"><input class="finput" type="search" data-f-q placeholder="${esc(cp.searchPh)}" aria-label="${esc(cp.searchPh)}"></div>${chCats.map((k) => `<button class="chip" type="button" data-f-chip="cat" data-v="${k}" aria-pressed="false">${esc(cp.cats[k])} <small>${CHEATS.filter((c) => c.cat === k).length}</small></button>`).join('')}<span class="count" data-count></span></div>
<p class="chverify">${esc(tx(D.cheats.verify))}</p>
<div class="chgrid">${CHEATS.map(chCard).join('')}</div></div></section>
<section class="band"><div class="wrap narrow"><h2 class="h-sec">${esc(cp.faqH)}</h2><div class="faq">${cp.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><div>${esc(a)}</div></details>`).join('')}</div>${srcList(D.cheats.sources)}</div></section>` });
  for (const c of CHEATS) addS({ y: 'cheat', t: c.name, s: `${tx(c.effect)} ${[...c.code].map((k) => ARW[k]).join(' ')}`, c: t.dbNames.cheats, k: `cheat code ${cp.cats[c.cat]}`, u: P.cheats + '#' + c.id, w: 0.85 });

  // ================= RÁDIA =================
  {
    const RP = t.radioP, RAD = ITEMS('radio'), FAMS = Object.keys(RP.fams).filter((k) => RAD.some((r) => r.family === k));
    const HUE = { hiphop: 330, latin: 24, world: 168, pop: 292, rock: 4, electronic: 200, roots: 42, jazz: 258, talk: 225 };
    const nTalk = RAD.filter((r) => r.family === 'talk').length, nHid = RAD.filter((r) => r.hidden).length;
    const faq = RP.faq(RAD.length, nTalk, nHid, (RAD.find((r) => r.family === 'hiphop') || RAD[0]).name);
    const rg = GUIDES.filter((g) => (g.tags || []).includes('radio') && !g.spoiler).slice(0, 6);
    const howG = GUIDES.find((g) => g.id === 'how-change-radio-station-gta-6');
    const card = (r, i) => `<article class="person rcard" id="${esc(r.id)}" data-row data-text="${esc(norm([r.name, tx(r.genre), r.host || '', ...(r.tracks || [])].join(' ')))}" data-fam="${esc(r.family || '')}" style="flex-direction:column;--rh:${HUE[r.family] ?? 300}"><span style="display:flex;gap:12px;align-items:center"><span class="avatar rcard__av">${esc(initials(r.name))}</span><span><b>${esc(r.name)}</b><small>${esc(tx(r.genre))}</small></span></span><p class="rcard__tags"><span class="badge b-kind">${esc(RP.fams[r.family] || '')}</span>${r.hidden ? ` <span class="badge b-spoil">${RP.hidden}</span>` : ''}${r.status === 'reported' ? ` <span class="badge">${RP.reported}</span>` : ''} <span class="mono rcard__ch">${RP.ch} ${String(i + 1).padStart(2, '0')}</span></p>${r.host ? `<p class="rcard__host"><span class="rcard__k">${RP.host}:</span> ${esc(r.host)}</p>` : ''}<p>${esc(tx(r.desc))}</p>${(r.tracks || []).length ? `<h3 class="rcard__h">${RP.tracksH}</h3><ul class="rcard__tr">${r.tracks.slice(0, 6).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p class="rcard__none">${RP.noTracks}</p>`}</article>`;
    const disc = (r, i) => `<button class="rt__disc" type="button" data-i="${i}" data-fam="${esc(r.family || '')}" data-id="${esc(r.id)}" style="--i:${i};--rh:${HUE[r.family] ?? 300}" tabindex="-1" aria-label="${esc(r.name)} – ${esc(tx(r.genre))}"><span class="rt__ch">${String(i + 1).padStart(2, '0')}</span><b class="rt__ab">${esc(initials(r.name))}</b><span class="rt__nm">${esc(r.name)}</span></button>`;
    page(P.radio, { title: RP.title(RAD.length), desc: RP.desc(RAD.length, FAMS.length), alt: altSeg('radio'),
      ld: [ldCrumbs([[P.radio, t.dbNames.radio]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: RP.h1, numberOfItems: RAD.length, itemListElement: RAD.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.name, url: abs(P.radio) + '#' + r.id })) },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a2]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a2 } })) }],
      body: `${pageHead(RP.h1, RP.lead(RAD.length), [[null, t.dbNames.radio]])}
<section class="band band--tight rt-band" data-rt data-rt-open="${esc(RP.open)}" hidden><div class="wrap"><div class="sec-head"><div><h2 class="h-sec">${RP.tunerH}</h2><p class="rt__hint">${RP.tunerHint}</p></div><button class="btn btn--ghost btn--sm" type="button" data-rt-flat aria-pressed="false">${RP.flat}</button></div>
<div class="rt" style="--n:${RAD.length}"><div class="rt__stage" data-rt-stage tabindex="0" role="group" aria-roledescription="carousel" aria-label="${esc(RP.tunerH)}"><div class="rt__glow" aria-hidden="true"></div><div class="rt__ring">${RAD.map(disc).join('')}</div><div class="rt__needle" aria-hidden="true"></div></div>
<div class="rt__scale" aria-hidden="true">${RAD.map((r, i) => `<i data-i="${i}" style="--rh:${HUE[r.family] ?? 300}"></i>`).join('')}</div>
<div class="rt__ctl"><button class="btn btn--ghost btn--sm" type="button" data-rt-step="-1" aria-label="${esc(RP.prev)}">‹</button><button class="btn btn--hot btn--sm" type="button" data-rt-rand>${RP.shuffle}</button><button class="btn btn--ghost btn--sm" type="button" data-rt-step="1" aria-label="${esc(RP.next)}">›</button></div>
<div class="filters rt__fams"><button class="chip" type="button" data-rt-fam="" aria-pressed="true">${RP.all} <small>${RAD.length}</small></button>${FAMS.map((k) => `<button class="chip" type="button" data-rt-fam="${k}" aria-pressed="false" style="--rh:${HUE[k]}">${esc(RP.fams[k])} <small>${RAD.filter((r) => r.family === k).length}</small></button>`).join('')}</div>
<div class="rt__now" data-rt-now aria-live="polite"></div></div></div></section>
<section class="band band--tight"><div class="wrap" data-filterable><h2 class="h-sec">${RP.listH}</h2><p class="sv__hint">${esc(t.radioSongHint)}</p>${filterBar({})}<div class="ppl rlist">${RAD.map(card).join('')}</div>${D.radio.soundtrack ? `<div class="prose" style="margin-top:32px"><p>${esc(tx(D.radio.soundtrack))}</p></div>` : ''}</div></section>
${rg.length ? `<section class="band band--tight"><div class="wrap"><div class="sec-head"><div><h2 class="h-sec">${t.guides}</h2></div>${howG ? `<a class="more" href="${href(P.guide(howG))}">${RP.guideL}</a>` : ''}</div><div class="glist">${rg.map(gcard).join('')}</div></div></section>` : ''}
<section class="band"><div class="wrap narrow"><h2 class="h-sec">${RP.faqH}</h2><div class="faq">${faq.map(([q, a2]) => `<details><summary>${esc(q)}</summary><div>${esc(a2)}</div></details>`).join('')}</div>${srcList(D.radio.sources)}</div></section>` });
  }
  for (const r of ITEMS('radio')) addS({ y: 'radio', t: r.name, s: tx(r.genre) + ' – ' + tx(r.desc).slice(0, 120), c: t.dbNames.radio, k: (r.tracks || []).join(' '), u: P.radio + '#' + r.id });

  // ================= VÝJIMEČNÁ VOZIDLA (Standout): 25 kolekcí, počítadla standout:<id>, CSS 3D parkoviště =================
  if (ITEMS('standout').length) {
    const SV = t.svP, SVI = ITEMS('standout'), SVN = SVI.reduce((n, c) => n + c.count, 0), big = SVI.slice().sort((a2, b2) => b2.count - a2.count)[0];
    const svFaq = SV.faq(SVN, SVI.length, big.name, big.count);
    const hue = (i) => Math.round((i * 360 / SVI.length + 320) % 360);
    const lot = (c, i) => `<a class="svl__lot" href="#sv-${esc(c.id)}" data-sv-lot="${esc(c.id)}" style="--h:${hue(i)};--w:${Math.ceil(Math.sqrt(c.count * 1.6))}" tabindex="${i ? -1 : 0}" aria-label="${esc(c.name)}: ${c.count}"><span class="svl__bays">${Array.from({ length: c.count }, () => '<i></i>').join('')}</span><span class="svl__nm">${esc(c.name)} <b class="mono" data-sv-n="${esc(c.id)}">0/${c.count}</b></span></a>`;
    const row = (c, i) => `<article class="svc" id="sv-${esc(c.id)}" style="--h:${hue(i)}" data-row data-text="${esc(norm(c.name + ' ' + tx(c.desc)))}"><header class="svc__h"><span class="svc__n mono">${c.count}</span><span><b>${esc(c.name)}</b><small>${esc(SV.count)}: ${c.count}${c.cars != null && c.cars !== c.count ? ` · ${esc(SV.cars(c.cars))}` : ''}${c.status === 'reported' ? ` · <span class="badge">${SV.one}</span>` : ''}</small></span></header><p>${esc(tx(c.desc))}</p><span class="stepper" data-trk-n="standout:${esc(c.id)}" data-max="${c.count}"><button type="button" data-d="-1" aria-label="−1 ${esc(c.name)}">−</button><input type="number" min="0" max="${c.count}" value="0" inputmode="numeric" aria-label="${esc(c.name)}: ${esc(SV.found)}"><span class="stepper__max">/${c.count}</span><button type="button" data-d="1" aria-label="+1 ${esc(c.name)}">+</button></span></article>`;
    page(P.standout, { title: SV.title(SVN, SVI.length), desc: SV.desc(SVN, SVI.length).slice(0, 158), alt: altSeg('standout'), lastmod: D.standout.updated,
      ld: [ldCrumbs([[P.vehicles, t.dbNames.vehicles], [P.standout, t.dbNames.standout]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: SV.h1, numberOfItems: SVI.length, itemListElement: SVI.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: `${c.name} (${c.count})`, url: abs(P.standout) + '#sv-' + c.id })) },
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: svFaq.map(([q, a2]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a2 } })) }],
      body: `${pageHead(SV.h1, SV.lead(SVN, SVI.length), [[P.vehicles, t.dbNames.vehicles], [null, t.dbNames.standout]])}
<section class="band band--tight"><div class="wrap"><div class="trk" data-trk-group="standout"><div class="ring"><span>0%</span></div><div class="trk__txt"><b data-trk-txt></b><small>${t.trackerNote}</small></div><button class="btn btn--ghost btn--sm" type="button" data-trk-reset="standout">${t.resetP}</button></div>
<div class="sv-band" data-sv><h2 class="h-sec">${SV.lotH}</h2><p class="sv__hint">${SV.lotHint(SVN)}</p><div class="svl" data-sv-box><div class="svl__plane">${SVI.map(lot).join('')}</div></div></div></div></section>
<section class="band band--tight"><div class="wrap" data-filterable><h2 class="h-sec">${SV.listH}</h2>${filterBar({})}<div class="svgrid">${SVI.map(row).join('')}</div><p class="sv__note">${esc(tx(D.standout.note))}</p></div></section>
<section class="band band--tight"><div class="wrap narrow"><h2 class="h-sec">${SV.howH}</h2><ul class="prose">${(D.standout.how || []).map((h) => `<li>${esc(tx(h))}</li>`).join('')}</ul></div></section>
<section class="band"><div class="wrap narrow"><h2 class="h-sec">${SV.faqH}</h2><div class="faq">${svFaq.map(([q, a2]) => `<details><summary>${esc(q)}</summary><div>${esc(a2)}</div></details>`).join('')}</div>${srcList(D.standout.sources)}</div></section>` });
    addS({ y: 'page', t: SV.h1, s: SV.lead(SVN, SVI.length), c: t.dbNames.vehicles, k: 'standout vehicles collections ' + SVI.map((c) => c.name).join(' '), u: P.standout, w: 1.2 });
    for (const c of SVI) addS({ y: 'vehicle', t: c.name, s: tx(c.desc), c: t.dbNames.standout, u: P.standout + '#sv-' + c.id, w: 0.8 });
  }

  // ================= ČASOVÁ OSA, HRA, FAQ, SLOVNÍČEK =================
  // 3D časová osa: „dálnice času“ v CSS 3D nad seznamem (seznam zůstává pro čtečky, vyhledávače a bez JS)
  const TLCOL = { reveal: '#8B5CF6', trailer: '#FF3E9A', delay: '#FF8A3D', business: '#2EE6D6', other: '#D9CCE8', patch: '#FFD36E', release: '#FF3E9A', music: '#C084FC' };
  const tl3d = () => { const L = t.tl3d; const ev = ITEMS('timeline').slice().sort((a, b) => a.date.localeCompare(b.date)); if (ev.length < 3) return '';
    return `<section class="band band--tight tl3d" data-tl3d hidden><div class="wrap"><div class="tl3d__stage" aria-hidden="true"><div class="tl3d__world">${ev.map((e, i) => `<a class="tl3d__card" href="#${esc(e.id)}" tabindex="-1" style="--i:${i};--k:${TLCOL[e.kind] || '#FF3E9A'}" data-i="${i}"><span class="tl3d__kind">${esc(L.kinds[e.kind] || e.kind)}</span><time>${esc(fmtDate(e.date))}</time><b>${esc(tx(e.title))}</b></a>`).join('')}<div class="tl3d__road"></div></div></div>
<div class="tl3d__ctl"><button class="iconbtn" type="button" data-tl-step="-1" aria-label="${esc(L.prev)}">‹</button><input type="range" min="0" max="${ev.length - 1}" step="1" value="${ev.length - 1}" aria-label="${esc(L.range)}" data-tl-range><button class="iconbtn" type="button" data-tl-step="1" aria-label="${esc(L.next)}">›</button></div>
<p class="tl3d__now" aria-live="polite"></p><p class="tl3d__hint">${esc(L.hint)}</p></div></section>`; };
  page(P.timeline, { title: t.dbNames.timeline, desc: t.dbDesc.timeline, alt: altSeg('timeline'),
    body: `${pageHead(t.dbNames.timeline, t.dbDesc.timeline, [[null, t.dbNames.timeline]])}${tl3d()}<section class="band band--tight"><div class="wrap narrow"><ol class="tl">${ITEMS('timeline').slice().sort((a, b) => b.date.localeCompare(a.date)).map((e) => `<li id="${esc(e.id)}"><time datetime="${esc(e.date)}">${esc(fmtDate(e.date))}</time><h3>${esc(tx(e.title))}</h3><p>${esc(tx(e.desc))}</p>${e.youtubeId && /^[A-Za-z0-9_-]{11}$/.test(e.youtubeId) ? yt({ youtubeId: e.youtubeId, title: tx(e.title), creator: 'Rockstar Games' }) : ''}</li>`).join('')}</ol></div></section>` });
  const G = D.game;
  page(P.game, { title: t.dbNames.game, desc: t.dbDesc.game, alt: altSeg('game'),
    body: `${pageHead(t.dbNames.game, t.dbDesc.game, [[null, t.dbNames.game]])}<section class="band band--tight"><div class="wrap"><h2 class="h-sec">${t.facts}</h2><div class="facts">${(G.facts || []).map((f) => `<div class="fact"><small>${esc(tx(f.label))}</small><b>${esc(tx(f.value))}</b></div>`).join('')}</div>
${(G.editions || []).length ? `<h2 class="h-sec" style="margin-top:48px">${t.editions}</h2><div class="tiers" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">${G.editions.map((e) => `<div class="tier"><h2>${esc(e.name)}</h2><p class="mono">${e.price?.usd != null ? '$' + e.price.usd : ''}${e.price?.eur != null ? ' · €' + e.price.eur : ''}${e.price?.gbp != null ? ' · £' + e.price.gbp : ''}</p><ul>${(e.contents?.[lang] || e.contents?.en || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>` : ''}
${(G.ratings || []).length ? `<h2 class="h-sec" style="margin-top:48px">${t.ratings}</h2><div class="facts">${G.ratings.map((r) => `<a class="fact" href="${esc(r.url || '#')}" target="_blank" rel="noopener" style="text-decoration:none;color:var(--ink)"><small>${esc(r.source)}</small><b style="font-size:28px">${esc(r.score)}</b></a>`).join('')}</div>` : ''}</div></section>` });
  const faqTopics = [...new Set(ITEMS('faq').map((f) => f.topic))];
  page(P.faq, { title: t.dbNames.faq, desc: t.dbDesc.faq, alt: altSeg('faq'), ld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: ITEMS('faq').map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) },
    body: `${pageHead(t.dbNames.faq, t.dbDesc.faq, [[null, t.dbNames.faq]])}<section class="band band--tight"><div class="wrap narrow" data-filterable>${filterBar({ extra: faqTopics.map((k) => `<button class="chip" type="button" data-f-chip="topic" data-v="${esc(k)}">${esc(k)}</button>`).join('') })}<div class="faq">${ITEMS('faq').map((f) => `<details id="${esc(f.id)}" data-row data-topic="${esc(f.topic)}" data-text="${esc(norm(tx(f.q) + ' ' + tx(f.a)))}"><summary>${esc(tx(f.q))}</summary><div>${esc(tx(f.a))}</div></details>`).join('')}</div></div></section>` });
  for (const q of QHUB) addS({ y: 'page', t: tx(q.q), s: tx(q.a), c: t.qhub.h, k: qLinks(q).map((x) => x[1]).join(' '), u: P.guides + '#q-' + q.id, w: 1.1 });
  for (const f of ITEMS('faq')) addS({ y: 'faq', t: tx(f.q), s: tx(f.a), c: t.dbNames.faq, u: P.faq + '#' + f.id, w: 1.15 });
  const gl = ITEMS('glossary').slice().sort((a, b) => a.term.localeCompare(b.term));
  const letters = [...new Set(gl.map((g) => g.term[0].toUpperCase()))];
  page(P.glossary, { title: t.dbNames.glossary, desc: t.dbDesc.glossary, alt: altSeg('glossary'), ld: { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: t.dbNames.glossary, hasDefinedTerm: gl.map((g) => ({ '@type': 'DefinedTerm', name: g.term, description: tx(g.def) })) },
    body: `${pageHead(t.dbNames.glossary, t.dbDesc.glossary, [[null, t.dbNames.glossary]])}<section class="band band--tight"><div class="wrap narrow" data-filterable>${filterBar({})}<p>${letters.map((l) => `<a class="chip" href="#l-${l}" style="margin:0 4px 6px 0">${l}</a>`).join('')}</p><div class="faq">${letters.map((l) => `<h2 id="l-${l}" class="h-sec" style="margin-top:28px">${l}</h2>${gl.filter((g) => g.term[0].toUpperCase() === l).map((g) => `<div id="${esc(g.id)}" data-row data-text="${esc(norm(g.term + ' ' + tx(g.def)))}" style="padding:14px 0;border-bottom:1px solid var(--line)"><b style="font-size:17px">${esc(g.term)}</b><p style="margin:4px 0 0;color:var(--ink-2)">${esc(tx(g.def))}</p></div>`).join('')}`).join('')}</div></div></section>` });
  for (const g of gl) addS({ y: 'term', t: g.term, s: tx(g.def), c: t.dbNames.glossary, u: P.glossary + '#' + g.id });

  // ================= NÁSTROJE =================
  page(P.compare, { title: t.dbNames.compare, desc: t.dbDesc.compare, alt: altSeg('compare'), scripts: `<script>window.CMPDATA=${json(CMPDATA)};</script>`,
    body: `${pageHead(t.dbNames.compare, t.compareEmpty, [[null, t.dbNames.compare]], `<p><a class="btn btn--ghost btn--sm" href="${href(P.vehicles)}">${t.dbNames.vehicles}</a> <a class="btn btn--ghost btn--sm" href="${href(P.weapons)}">${t.dbNames.weapons}</a></p>`)}<section class="band band--tight"><div class="wrap" data-compare></div></section>` });
  const sumBox = (k, total, u) => `<a class="trk" data-trk-summary="${k}" data-total="${total}" href="${href(u)}" style="text-decoration:none;color:var(--ink)"><div class="ring"><span>0%</span></div><div class="trk__txt"><b>${esc(t.dbNames[k])}</b><small data-trk-txt></small></div><span class="more">${t.seeAll}</span></a>`;
  // ---- checklist na 100 %: váhy, počítadla (trk h100:*), doplnění z mapy, odhad dokončení ----
  const hp = t.hundredP; const H100 = COMP.sections.flatMap((sc) => sc.items.map((it) => ({ ...it, sec: sc.id })));
  const h100Cfg = `<script>window.H100CFG=${json({ items: H100.map((it) => ({ id: it.id, w: it.w, need: it.need || 0, sec: it.sec, map: it.map || null })), filled: hp.filled, none: hp.fillNone })};</script><script src="${asset('/assets/hundred.js')}?v=${site.updated}" defer></script>`;
  const hLink = (l) => { if (!l) return ''; if (l.map) { const ly = MAPD.layers.find((x) => x.id === l.map); return ly ? `<a href="${href(layerUrl(ly))}">${esc(hp.onMap)}: ${esc(tx(ly.name))}</a>` : ''; } if (l.guide) { const g = GUIDES.find((a) => a.id === l.guide); return g ? `<a href="${href(P.guide(g))}">${esc(hp.guide)}</a>` : ''; } return P[l.page] ? `<a href="${href(P[l.page])}">${esc(t.dbNames[l.page] || l.page)}</a>` : ''; };
  const hRow = (it) => `<div class="hrow" data-h="${it.id}"><div class="hrow__n"><b>${esc(tx(it.name))}</b><small>${esc(it.game)}${it.total && it.total !== it.need ? ` · ${it.total} ${esc(hp.inGame)}` : ''}</small>${hLink(it.link) ? `<span class="hrow__l">${hLink(it.link)}</span>` : ''}</div><div class="hrow__c">${it.kind === 'check' ? `<input type="checkbox" class="check" data-trk="h100:${it.id}" aria-label="${esc(tx(it.name))}">` : `<span class="stepper" data-trk-n="h100:${it.id}" data-max="${it.need}"><button type="button" data-d="-1" aria-label="−1 ${esc(tx(it.name))}">−</button><input type="number" min="0" max="${it.need}" value="0" inputmode="numeric" aria-label="${esc(tx(it.name))}"><span class="stepper__max">/${it.need}</span><button type="button" data-d="1" aria-label="+1 ${esc(tx(it.name))}">+</button></span>`}</div><span class="hrow__w" title="${esc(hp.w)}">${it.w} %</span></div>`;
  page(P.hundred, { title: hp.title, desc: hp.desc, alt: altSeg('hundred'), lastmod: COMP.updated, ld: ldCrumbs([[P.tracker, t.dbNames.tracker], [P.hundred, t.dbNames.hundred]]), scripts: h100Cfg,
    body: `${pageHead(hp.h1, hp.lead, [[P.tracker, t.dbNames.tracker], [null, t.dbNames.hundred]])}
<section class="band band--tight"><div class="wrap narrow" data-h100><div class="hsum"><div class="ring ring--big" data-h100-ring><span>0%</span></div><div class="hsum__txt"><b>${esc(hp.est)}</b><div class="hsecs">${COMP.sections.map((sc) => `<div class="hsec" data-h100-sec="${sc.id}"><span>${esc(tx(sc.name))}</span><span class="mprog__bar"><span></span></span><small><b>0</b> / ${sc.items.reduce((n, it) => n + it.w, 0)} %</small></div>`).join('')}</div><p class="hsum__acts"><button class="btn btn--light btn--sm" type="button" data-h100-fill>${esc(hp.fill)}</button><button class="btn btn--ghost btn--sm" type="button" data-trk-reset="h100">${t.resetP}</button></p></div></div>
<p class="hnote">${esc(tx(COMP.weightsNote))} ${esc(hp.note)}</p>
${COMP.sections.map((sc) => `<h2 class="h-sec hsec__h">${esc(tx(sc.name))} <small>${sc.items.reduce((n, it) => n + it.w, 0)} %</small></h2><div class="hlist">${sc.items.map(hRow).join('')}</div>`).join('')}
${srcList(COMP.sources)}</div></section>` });
  addS({ y: 'page', t: hp.title, s: hp.lead, c: t.dbNames.tracker, k: '100% checklist completion a long road', u: P.hundred, w: 1.2 });
  // Můj postup: 2D přehled kroužků (vždy), 3D „síň postupu“ (CSS 3D, progress.js, jen s pohybem a bez úspory dat) a přenos postupu odkazem / QR / souborem
  const PS = t.ps3; const PSC = ['#FF3E9A', '#FFB347', '#2EE6D6', '#A374FF', '#5FD38A', '#F2B24A', '#FF6B5A', '#6FA8FF'];
  const psTrk = [['missions', ITEMS('missions').length, P.missions], ['strangers', ITEMS('strangers').reduce((n, q) => n + q.missions.length, 0), P.strangers], ...(ITEMS('mysteries').length ? [['mysteries', ITEMS('mysteries').length, P.mysteries]] : []), ...(ITEMS('codes').length ? [['codes', ITEMS('codes').filter((c) => c.kind !== 'unsolved').length, P.codes]] : []), ...(WVARS.length ? [['wvars', WVARS.length, wvU()]] : []), ['trophies', ITEMS('trophies').length, P.trophies], ['garage', ITEMS('vehicles').length, P.vehicles], ...(ITEMS('standout').length ? [['standout', ITEMS('standout').reduce((n, c) => n + c.count, 0), P.standout]] : []), ['collectibles', ITEMS('collectibles').reduce((n, c) => n + (collN(c) || 1), 0), P.collectibles], ['wildlife', ITEMS('wildlog').reduce((n, g) => n + g.names.length, 0) || ITEMS('animals').length, P.wildlife], ['cheats', ITEMS('cheats').length, P.cheats]];
  const psMap = MAP_GROUPS.map(([g, nm]) => { const ls = MAPD.layers.filter((l) => l.g === g).map((l) => l.id); const n = MAPD.items.filter((it) => ls.includes(it.layer)).length; return { k: 'map-' + g, kind: 'map', t: PS.mapG + ': ' + tx(nm), u: P.map + '#l=' + ls.join(','), n, ls }; }).filter((x) => x.n);
  const psTowers = [{ k: 'h100', kind: 'h100', t: t.dbNames.hundred, u: P.hundred, n: 100 }, ...psTrk.map(([k, n, u]) => ({ k, kind: 'trk', t: t.dbNames[k], u, n })), ...psMap, { k: 'explored', kind: 'explored', t: PS.explored, u: P.map, n: 100 }].map((x, i) => ({ ...x, u: href(x.u), c: PSC[i % PSC.length] }));
  const psMapN = psMap.reduce((n, x) => n + x.n, 0);
  const psCfg = `<script>window.PS3=${json({ towers: psTowers, mapN: psMapN, s: { mapSub: PS.mapSub(0, psMapN).replace(/^0/, '{a}').replace(String(psMapN), '{b}'), qrAlt: PS.qrAlt, qrBig: PS.qrBig, empty: PS.empty, made: PS.made(0).replace('0', '{n}'), bad: PS.bad, done: PS.done(0).replace('0', '{n}'), sumMap: PS.sumMap, sumNotes: PS.sumNotes, sumTrk: PS.sumTrk, sumOther: PS.sumOther, copied: t.copied || 'Copied', hide: PS.hide, show: PS.show }, qr: asset('/assets/vendor/qrcode-2.0.4.min.mjs'), url: abs(P.tracker) })};</script><script src="${asset('/assets/progress.js')}?v=${site.updated}" defer></script>`;
  const psStage = `<section class="ps3" data-ps3 hidden aria-labelledby="ps3-h"><div class="ps3__head"><div><h2 id="ps3-h">${esc(PS.h)}</h2><p>${esc(PS.lead)}</p></div><div class="ps3__all"><span>${esc(PS.overall)}</span><b data-ps3-all>0 %</b></div></div>
<div class="ps3__stage" data-ps3-stage tabindex="0" role="group" aria-label="${esc(PS.stage)}"><div class="ps3__scene"><div class="ps3__floor" aria-hidden="true"></div>${psTowers.map((x, i) => `<a class="ps3__t" href="${x.u}" data-ps3-k="${x.k}" style="--i:${i};--n:${psTowers.length};--c:${x.c}" aria-label="${esc(x.t)}"><span class="ps3__box ps3__box--ghost" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="ps3__box" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="ps3__lbl" aria-hidden="true"><b>0 %</b><span>${esc(x.t)}</span></span></a>`).join('')}</div>
<div class="ps3__ctl"><button type="button" class="iconbtn" data-ps3-rot="-1" aria-label="${esc(PS.left)}">↺</button><button type="button" class="iconbtn" data-ps3-rot="1" aria-label="${esc(PS.right)}">↻</button></div></div>
<ul class="ps3__legend">${psTowers.map((x) => `<li style="--c:${x.c}"><a href="${x.u}">${esc(x.t)}</a> <b data-ps3-lv="${x.k}">0 %</b></li>`).join('')}</ul></section>`;
  const psSync = `<section class="box psync" id="sync" data-psync aria-labelledby="psync-h"><h2 id="psync-h">${esc(PS.syncH)}</h2><p>${esc(PS.syncLead)}</p>
<p class="psync__row"><button class="btn btn--hot btn--sm" type="button" data-psync-make>${esc(PS.make)}</button><button class="btn btn--ghost btn--sm" type="button" data-psync-file>${esc(PS.file)}</button><label class="btn btn--ghost btn--sm psync__up">${esc(PS.load)}<input type="file" accept=".json,application/json" data-psync-load></label></p>
<div class="psync__out" data-psync-out hidden><div class="psync__qr" data-psync-qr></div><div class="psync__link"><label for="psync-url" class="psync__lbl" data-psync-made></label><input id="psync-url" type="text" readonly data-psync-url><p class="psync__row"><button class="btn btn--hot btn--sm" type="button" data-psync-copy>${esc(PS.copy)}</button><button class="btn btn--ghost btn--sm" type="button" data-psync-share hidden>${esc(PS.share)}</button></p></div></div>
<form class="psync__in" data-psync-form><label for="psync-in">${esc(PS.paste)}</label><span class="psync__row"><input id="psync-in" type="text" autocomplete="off" spellcheck="false" placeholder="G6P1.…"><button class="btn btn--ghost btn--sm" type="submit">${esc(PS.apply)}</button></span></form>
<p class="psync__msg" role="status" aria-live="polite" data-psync-msg></p></section>
<dialog class="psync__dlg" data-psync-dlg aria-labelledby="psync-dh"><form method="dialog"><h2 id="psync-dh">${esc(PS.inH)}</h2><p>${esc(PS.inLead)}</p><ul data-psync-sum></ul><p class="psync__note">${esc(PS.mergeNote)}</p><p class="psync__row"><button class="btn btn--hot btn--sm" value="merge">${esc(PS.merge)}</button><button class="btn btn--ghost btn--sm" value="replace">${esc(PS.replace)}</button><button class="btn btn--ghost btn--sm" value="cancel">${esc(PS.cancel)}</button></p></form></dialog>`;
  page(P.tracker, { title: PS.title, desc: PS.desc, alt: altSeg('tracker'), noindex: false, scripts: h100Cfg + psCfg, ld: [ldCrumbs([[P.tracker, t.dbNames.tracker]]), { '@context': 'https://schema.org', '@type': 'WebApplication', name: t.dbNames.tracker, url: abs(P.tracker), applicationCategory: 'GameApplication', operatingSystem: 'Any', inLanguage: lang, isAccessibleForFree: true, description: PS.desc }],
    body: `${pageHead(t.dbNames.tracker, t.trackerNote, [[null, t.dbNames.tracker]])}<section class="band band--tight"><div class="wrap">${psStage}</div><div class="wrap narrow"><a class="trk" href="${href(P.hundred)}" style="text-decoration:none;color:var(--ink)"><div class="ring" data-h100-ring><span>0%</span></div><div class="trk__txt"><b>${esc(t.dbNames.hundred)}</b><small>${esc(t.hundredP.est)}</small></div><span class="more">${t.seeAll}</span></a>${psTrk.map(([k, n, u]) => sumBox(k, n, u)).join('')}<a class="trk" data-ps3-mapbox href="${href(P.map)}" style="text-decoration:none;color:var(--ink)"><div class="ring"><span>0%</span></div><div class="trk__txt"><b>${esc(PS.mapH)}</b><small data-trk-txt>${esc(PS.mapSub(0, psMapN))}</small></div><span class="more">${t.seeAll}</span></a>
${psSync}
<p class="psync__reset"><button class="btn btn--ghost btn--sm" type="button" data-trk-reset="">${esc(PS.reset)}</button> <small>${esc(PS.resetNote)}</small></p></div></section>${pnrGates()}` });
  // kvíz: otázky z ověřených dat
  const ed = (G.editions || []).find((e) => /ultimate/i.test(e.name) && !/upgrade/i.test(e.name));
  const Q = (q, o, a, e, u) => ({ q: tx(q), o: o.map(tx), a, e: tx(e), u });
  const quiz = [
    Q({ en: 'When did GTA 6 release?', cs: 'Kdy vyšlo GTA 6?' }, ['19 Nov 2026', '26 May 2026', '17 Sep 2025', '1 Dec 2026'], 0, { en: 'It launched worldwide on 19 November 2026 after two delays.', cs: 'Vyšlo celosvětově 19. listopadu 2026 po dvou odkladech.' }, P.timeline),
    Q({ en: 'What is the fictional state called?', cs: 'Jak se jmenuje fiktivní stát?' }, ['Leonida', 'San Andreas', 'Liberty', 'Vice State'], 0, { en: 'Leonida is the game’s Florida stand-in.', cs: 'Leonida je herní obdoba Floridy.' }, P.map),
    Q({ en: 'Who are the two protagonists?', cs: 'Kdo jsou dvě hlavní postavy?' }, ['Jason & Lucia', 'Jason & Mia', 'Lucia & Tomas', 'Niko & Lucia'], 0, { en: 'Jason Duval and Lucia Caminos.', cs: 'Jason Duval a Lucia Caminos.' }, P.characters),
    Q({ en: 'How many wanted stars can you get?', cs: 'Kolik hvězd hledanosti můžeš mít?' }, ['6', '5', '4', '7'], 0, { en: 'Six – and at six there is no real escape.', cs: 'Šest – a při šesti není úniku.' }, P.chapter('policie')),
    Q({ en: 'Which app scans places, cars and animals?', cs: 'Která aplikace skenuje místa, auta a zvířata?' }, ['WAiNK', 'BuckMe', 'RydeMe', 'Paradise Taxi'], 0, { en: 'WAiNK – also handy for checking a car’s tracker.', cs: 'WAiNK – hodí se i na kontrolu trackeru v autě.' }, P.chapter('tajemstvi')),
    Q({ en: 'Which app handles your bank account?', cs: 'Která aplikace spravuje tvůj účet?' }, ['BuckMe', 'WAiNK', 'Lifeinvader', 'RydeMe'], 0, { en: 'BuckMe is the banking app.', cs: 'BuckMe je bankovní aplikace.' }, P.chapter('penize')),
    Q({ en: 'Who buys stolen cars?', cs: 'Kdo vykupuje kradená auta?' }, ['Moses', 'Kenton', 'Bret', 'Pilot Pete'], 0, { en: 'Moses buys them – with a cooldown between sales.', cs: 'Moses – mezi prodeji je prodleva.' }, P.chapter('vozidla')),
    Q({ en: 'What frame rate does GTA 6 target on consoles?', cs: 'Na kolik snímků za sekundu cílí GTA 6 na konzolích?' }, ['30 fps', '60 fps', '40 fps', '120 fps'], 0, { en: '30 fps on every console.', cs: '30 fps na všech konzolích.' }, P.chapter('technika')),
    Q({ en: 'How many story chapters are there?', cs: 'Kolik má příběh kapitol?' }, ['5', '3', '7', '9'], 0, { en: 'Five chapters.', cs: 'Pět kapitol.' }, P.missions),
    Q({ en: 'Where can you find a fighter jet?', cs: 'Kde najdeš stíhačku?' }, ['Mile Zero Air Station', 'Port Gellhorn', 'Ambrosia', 'Grassrivers'], 0, { en: 'Mile Zero Air Station – expect a heavy police response.', cs: 'Na Mile Zero Air Station – počítej s tvrdou reakcí policie.' }, P.map),
    Q({ en: 'Which county is Vice City in?', cs: 'Ve kterém okrese leží Vice City?' }, ['Vice-Dale County', 'Kelly County', 'Mariana County', 'Lummox County'], 0, { en: 'Vice-Dale County.', cs: 'Vice-Dale County.' }, P.region('vice-city')),
    Q({ en: 'How many save slots do you get?', cs: 'Kolik máš slotů na uložení?' }, ['15', '10', '20', '5'], 0, { en: '15 manual slots.', cs: '15 slotů.' }, P.chapter('zaciname')),
  ];
  if (sum.total) quiz.push(Q({ en: 'How many trophies does GTA 6 have?', cs: 'Kolik trofejí má GTA 6?' }, [String(sum.total), String(sum.total - 10), String(sum.total + 11), String(sum.total + 22)], 0, { en: `${sum.total} including the platinum.`, cs: `${sum.total} včetně platinové.` }, P.trophies));
  if (ed?.price?.usd) quiz.push(Q({ en: 'How much is the Ultimate Edition in the US?', cs: 'Kolik stojí Ultimate Edition v USA?' }, [`$${ed.price.usd}`, `$${ed.price.usd - 30}`, `$${ed.price.usd + 20}`, `$${ed.price.usd - 10}`], 0, { en: 'See all editions on the game facts page.', cs: 'Všechny edice najdeš na stránce s fakty.' }, P.game));
  page(P.quiz, { title: t.dbNames.quiz, desc: t.quizCta[1], alt: altSeg('quiz'), scripts: `<script>window.QUIZ=${json(quiz)};</script>`,
    body: `${pageHead(t.dbNames.quiz, t.quizCta[1], [[null, t.dbNames.quiz]])}<section class="band band--tight"><div class="wrap"><div class="quiz" data-quiz><p class="script" style="font-size:40px;margin:0">${esc(t.welcome)}</p><p class="quiz__q">${esc(t.quizCta[0])}</p><button class="btn btn--hot" type="button" data-q-start>${t.quiz.start}</button></div>
<a class="quizcta" href="${href(P.persona)}" style="margin-top:22px;max-width:720px;text-decoration:none;color:var(--ink)"><span class="quizcta__ico">${TOOL_ICO.persona}</span><div><b>${esc(t.dbNames.persona)}</b><p>${esc(t.dbDesc.persona)}</p></div><span class="btn btn--ghost">${esc(t.persona.start)}</span></a></div></section>` });
  page(P.search, { title: t.searchUi.title, desc: t.searchUi.ph, alt: altSeg('search'), noindex: true,
    body: `${pageHead(t.searchUi.title, '', [[null, t.searchUi.title]])}<section class="band band--tight"><div class="wrap narrow spage"><form role="search" style="display:flex;gap:10px;margin-bottom:20px"><input class="finput" type="search" name="q" placeholder="${esc(t.searchUi.ph)}" aria-label="${esc(t.searchUi.title)}"><button class="btn btn--hot">${t.searchUi.title}</button></form><div class="glist spage__res" style="grid-template-columns:1fr"></div></div></section>` });

  // ================= VIDEA, TVŮRCI =================
  const vtopics = [...new Set(VIDEOS.map((v) => v.topic).filter(Boolean))];
  page(P.videos, { title: t.dbNames.videos, desc: t.dbDesc.videos, alt: altSeg('videos'),
    body: `${pageHead(t.dbNames.videos, `${VIDEOS.length} · ${t.dbDesc.videos}`, [[null, t.dbNames.videos]])}<section class="band band--tight"><div class="wrap" data-filterable>${filterBar({ extra: vtopics.map((k) => `<button class="chip" type="button" data-f-chip="topic" data-v="${esc(k)}">${esc(C[k]?.[0] || (k === 'trailer' ? 'Trailer' : k))}</button>`).join('') })}<div class="vgrid">${VIDEOS.map((v) => yt(v)).join('')}</div><p style="margin-top:28px"><a class="btn btn--ghost" href="${href(P.creators)}">${esc(t.dbNames.creators)}</a></p></div></section>` });
  page(P.creators, { title: t.dbNames.creators, desc: t.dbDesc.creators, alt: altSeg('creators'),
    body: `${pageHead(t.dbNames.creators, t.dbDesc.creators, [[null, t.dbNames.creators]])}<section class="band band--tight"><div class="wrap" data-filterable>${filterBar({ extra: [...new Set((MEDIA.creators || []).map((c) => c.lang))].map((k) => `<button class="chip" type="button" data-f-chip="lng" data-v="${esc(k)}">${esc(String(k).toUpperCase())}</button>`).join('') })}<div class="ppl">${(MEDIA.creators || []).map((c) => `<a class="person" href="${esc(c.url)}" target="_blank" rel="noopener" data-row data-lng="${esc(c.lang)}" data-text="${esc(norm(c.name))}"><span class="avatar">${esc(initials(c.name))}</span><span><b>${esc(c.name)}</b><small>${esc(c.platform)} · ${esc(String(c.lang || '').toUpperCase())}</small><p>${esc(tx(c.focus))}</p></span></a>`).join('')}</div>
${(MEDIA.communities || []).length ? `<h2 class="h-sec" style="margin-top:48px">${esc(t.communityH)}</h2><div class="ppl">${MEDIA.communities.slice().sort((x, y) => (y.lang === lang) - (x.lang === lang)).map((c) => `<a class="person" href="${esc(c.url)}" target="_blank" rel="noopener"${c.lang ? ` hreflang="${esc(c.lang)}"` : ''}><span><b>${esc(c.name)}</b>${c.lang ? `<small>${esc(c.lang.toUpperCase())}</small>` : ''}<p>${esc(tx(c.what))}</p></span></a>`).join('')}</div>` : ''}</div></section>` });

  // ================= PENÍZE ZA HODINU =================
  if (MONEY.length) {
    const mt = t.money; const usd = (n) => (n == null ? '–' : '$' + Math.round(n).toLocaleString({ cs: 'cs-CZ', pl: 'pl-PL' }[lang] || 'en-US'));
    const avg = (m) => (m.payout && m.payout.min != null ? (m.payout.min + (m.payout.max ?? m.payout.min)) / 2 : null);
    const ph = (m) => (m.repeatable === 'once' ? null : m.per_hour ?? (avg(m) != null && m.minutes ? Math.round((avg(m) * 60) / m.minutes / 100) * 100 : null));
    const rows = MONEY.slice().sort((a, b) => (ph(b) ?? -1) - (ph(a) ?? -1) || (avg(b) ?? -1) - (avg(a) ?? -1));
    const maxPh = Math.max(1, ...rows.map((m) => ph(m) || 0));
    const top = []; for (const m of rows) { if (ph(m) && !top.some((x) => x.category === m.category)) top.push(m); if (top.length === 3) break; }
    const cats = [...new Set(rows.map((m) => m.category).filter(Boolean))];
    const gOf = (m) => (m.guide && GUIDES.find((x) => x.id === m.guide)) || null;
    const onceSum = MONEY.filter((m) => m.repeatable === 'once' && avg(m) != null).reduce((n, m) => n + avg(m), 0);
    // Panorama peněz: 2D SVG „panorama města“ hned (odkazy na řádky), 3D město (three.js, money3d.js) až na kliknutí; stejné ovládání jako prostor statistik (data-s3d)
    const moneySky = () => {
      const L = t.msky, S3 = t.s3d; const pts = rows.filter((m) => ph(m) > 0);
      if (pts.length < 8) return '';
      const RISK = [['low', '#2EE6D6'], ['medium', '#FFD36E'], ['high', '#FF3E9A']].filter(([k]) => pts.some((m) => (m.risk || 'medium') === k));
      const rc = (m) => (RISK.find(([k]) => k === (m.risk || 'medium')) || RISK[0])[1]; const rl = (k) => mt.risk?.[k] || k;
      const W = 760, H = 360, PL = 58, PR = 12, PT = 26, PB = 18; const bw = (W - PL - PR) / pts.length; const mx = ph(pts[0]);
      const hy = (v) => Math.sqrt(v / mx) * (H - PT - PB);
      const ticks = [10000, 50000, 100000, 250000, 500000].filter((v) => v < mx);
      const svg = `<svg class="s3d__svg msky__svg" viewBox="0 0 ${W} ${H}" aria-label="${esc(L.chart2d)}"><defs><pattern id="mskyw" width="8" height="10" patternUnits="userSpaceOnUse"><rect x="2" y="2" width="3" height="4" fill="#140B2E" opacity=".55"/></pattern></defs><g class="s3d__grid">${ticks.map((v) => `<line x1="${PL}" x2="${W - PR}" y1="${(H - PB - hy(v)).toFixed(1)}" y2="${(H - PB - hy(v)).toFixed(1)}"/><text x="${PL - 6}" y="${(H - PB - hy(v) + 4).toFixed(1)}" text-anchor="end">${usd(v).replace(/[,\s ]000$/, 'k').replace(/\.000$/, 'k')}</text>`).join('')}</g>
${pts.map((m, i) => { const h = Math.max(4, hy(ph(m))), x = PL + i * bw + bw * 0.1, y = H - PB - h, w = bw * 0.8; return `<a href="#${esc(m.id)}" data-g="${esc(m.risk || 'medium')}"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${rc(m)}"/><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#mskyw)"/><title>${esc(tx(m.name))} – ${usd(ph(m))}/h</title></a>`; }).join('')}
<line x1="${PL}" x2="${W - PR}" y1="${H - PB}" y2="${H - PB}" stroke="#FF3E9A" stroke-width="2"/>${pts.slice(0, 3).map((m, i) => `<text class="s3d__top" x="${(PL + i * bw + bw * 0.1).toFixed(1)}" y="${(H - PB - hy(ph(m)) - 8).toFixed(1)}">${usd(ph(m))}</text>`).join('')}</svg>`;
      const data = { mx, groups: RISK.map(([g, c]) => ({ g, c, l: rl(g) })), pts: pts.map((m, i) => ({ n: tx(m.name), u: '#' + m.id, g: m.risk || 'medium', v: ph(m), s: usd(ph(m)) + '/h', c: mt.cat[m.category] || m.category, r: i })), L: { openIt: L.openIt, err: S3.err, risk: L.risk } };
      return `<section class="s3d msky" data-s3d data-src="${asset('/assets/money3d.js')}?v=${site.updated}" style="margin:30px 0 8px">
<div class="sec-head"><div><h2 class="h-sec" style="font-size:28px">${esc(L.h)}</h2><p class="s3d__lead">${esc(L.lead(pts.length))}</p></div><button class="btn btn--light btn--sm" type="button" data-s3d-go hidden><span class="s3d__on">${esc(S3.open3d)}</span><span class="s3d__off">${esc(S3.open2d)}</span></button></div>
<div class="s3d__chips chips" role="group" aria-label="${esc(L.risk)}"><button class="chip" type="button" data-s3d-all aria-pressed="true">${esc(S3.all)}</button>${RISK.map(([g, c]) => `<button class="chip s3d__chip" type="button" data-s3d-g="${g}" aria-pressed="false" style="--c:${c}"><i></i>${esc(L.risk)}: ${esc(rl(g))} <small>${pts.filter((m) => (m.risk || 'medium') === g).length}</small></button>`).join('')}</div>
<figure class="s3d__fig"><div class="s3d__stage" data-loading="${esc(S3.loading)}">${svg}<div class="s3d__gl" role="application" aria-label="${esc(L.alt(pts.length))}" tabindex="-1"></div><span class="s3d__tip" aria-hidden="true"></span><div class="s3d__ui"><span class="s3d__btns"><button class="iconbtn" type="button" data-s3d-step="-1" aria-label="${esc(L.prev)}">‹</button><button class="iconbtn" type="button" data-s3d-step="1" aria-label="${esc(L.next)}">›</button><button class="iconbtn" type="button" data-s3d-z="1" aria-label="${esc(S3.zin)}">+</button><button class="iconbtn" type="button" data-s3d-z="-1" aria-label="${esc(S3.zout)}">−</button></span><p class="s3d__card" aria-live="polite"></p></div></div>
<figcaption><span class="s3d__size">${esc(L.scale)}</span><span class="s3d__hint"> · ${esc(L.hint)}</span><br><b>${esc(L.top)}:</b> ${pts.slice(0, 3).map((m) => `<a href="#${esc(m.id)}">${esc(tx(m.name))}</a> (${usd(ph(m))}/h)`).join(', ')}</figcaption></figure>
<script type="application/json" class="s3d__data">${json(data)}</script></section>`;
    };
    page(P.money, {
      title: `${t.dbNames.money} – GTA 6`, desc: mt.lead, alt: altSeg('money'), ld: [ldCrumbs([[P.money, t.dbNames.money]])],
      body: `${pageHead(t.dbNames.money, mt.lead, [[null, t.dbNames.money]])}
<section class="band band--tight"><div class="wrap">
${top.length ? `<h2 class="h-sec" style="font-size:28px">${esc(mt.top)}</h2><div class="mtop">${top.map((m, i) => `<a class="mtop__c" href="#${esc(m.id)}"><span class="mtop__rank" aria-hidden="true">${i + 1}</span><span class="mtop__n">${usd(ph(m))}<small>/h</small></span><b>${esc(tx(m.name))}</b><small>${esc(mt.cat[m.category] || m.category)} · ${esc(mt.rep[m.repeatable] || '')}${m.estimate !== false ? ' · ' + esc(mt.est) : ''}</small>${m.cooldown ? `<span class="mtop__note">${esc(tx(m.cooldown))}</span>` : ''}</a>`).join('')}</div>` : ''}
<aside class="note"><strong>${t.tip}</strong><p>${esc(mt.note(usd(Math.round(onceSum / 10000) * 10000)))}</p></aside>
${moneySky()}
<div data-filterable style="margin-top:22px">${filterBar({ extra: `<button class="chip chip--key" type="button" data-f-chip="rep" data-v="1">${esc(mt.repeatOnly)}</button>` + cats.map((k) => `<button class="chip" type="button" data-f-chip="cat" data-v="${esc(k)}">${esc(mt.cat[k] || k)}</button>`).join('') })}
<div class="tblwrap"><table data-sortable class="mtable"><thead><tr><th data-sort="txt">${mt.cols.method}</th><th data-sort="txt">${t.kv.type}</th><th data-sort="num" class="num">${mt.cols.payout}</th><th data-sort="num" class="num">${mt.cols.time}</th><th data-sort="num" class="num">${mt.cols.perHour}</th><th>${mt.cols.repeat}</th><th>${mt.cols.unlock}</th><th>${mt.cols.risk}</th></tr></thead><tbody>
${rows.map((m) => { const v = ph(m); const g = gOf(m); return `<tr id="${esc(m.id)}" data-row data-cat="${esc(m.category || '')}" data-rep="${m.repeatable === 'once' ? '0' : '1'}" data-text="${esc(norm(tx(m.name) + ' ' + tx(m.how)))}"><td class="mcell"><b class="name">${esc(tx(m.name))}</b> ${badge(m.status)}<p class="mhow">${esc(tx(m.how))}</p>${m.cooldown ? `<p class="mhow mcool">${esc(mt.cols.repeat)}: ${esc(tx(m.cooldown))}</p>` : ''}${g ? `<a class="mlink" href="${href(P.guide(g))}">${esc(mt.guide)}: ${esc(tx(g.title))}</a>` : ''}<button class="mmore" type="button" data-expand data-less="${esc(t.less)}">${esc(t.more)}</button></td><td data-label="${esc(t.kv.type)}">${esc(mt.cat[m.category] || m.category || '')}</td><td class="num" data-label="${esc(mt.cols.payout)}" data-v="${avg(m) ?? -1}">${m.payout && m.payout.min != null ? usd(m.payout.min) + (m.payout.max != null && m.payout.max !== m.payout.min ? '–' + usd(m.payout.max) : '') : `<small>${mt.unknown}</small>`}</td><td class="num" data-label="${esc(mt.cols.time)}" data-v="${m.minutes ?? -1}">${m.minutes ? m.minutes + ' min' : '–'}</td><td class="num mph" data-label="${esc(mt.cols.perHour)}" data-v="${v ?? -1}">${v ? `<span class="mbar"><i style="width:${Math.max(3, Math.round((v / maxPh) * 100))}%"></i></span><b>${usd(v)}</b>${m.estimate !== false ? ` <small class="est">${mt.est}</small>` : ''}` : `<small>${m.repeatable === 'once' ? esc(mt.rep.once) : mt.unknown}</small>`}</td><td data-label="${esc(mt.cols.repeat)}">${esc(mt.rep[m.repeatable] || '')}</td><td class="munlock" data-label="${esc(mt.cols.unlock)}">${esc(tx(m.unlock))}${m.who && m.who !== 'both' ? ` <small class="mhow">(${esc(m.who)})</small>` : ''}</td><td data-label="${esc(mt.cols.risk)}">${esc(mt.risk[m.risk] || '')}</td></tr>`; }).join('')}
</tbody></table></div><p class="fcount" data-count></p></div>
${srcList(uniq(MONEY.flatMap((m) => m.sources || []), (x) => x.url))}
</div></section>`,
    });
    for (const m of MONEY) addS({ y: 'page', t: tx(m.name), s: tx(m.how), c: t.dbNames.money, k: m.category, u: P.money + '#' + m.id, w: 0.9 });
  }

  // ================= HERCI A HLASY =================
  const castRows = ITEMS('characters').slice().sort((a, b) => (a.spoiler ? 1 : 0) - (b.spoiler ? 1 : 0) || (b.voice ? 1 : 0) - (a.voice ? 1 : 0));
  page(P.cast, {
    title: `${t.dbNames.cast} – GTA 6`, desc: t.cast.lead, alt: altSeg('cast'), ld: [ldCrumbs([[P.characters, t.dbNames.characters], [P.cast, t.dbNames.cast]])],
    body: `${pageHead(t.dbNames.cast, t.cast.lead, [[P.characters, t.dbNames.characters], [null, t.dbNames.cast]])}
<section class="band band--tight"><div class="wrap" data-filterable>${filterBar({ sp: true })}<div class="tblwrap"><table data-sortable><thead><tr><th data-sort="txt">${t.cast.cols.character}</th><th data-sort="txt">${t.cast.cols.actor}</th><th>${t.cast.cols.role}</th><th>${t.kv.status}</th></tr></thead><tbody>
${castRows.map((c) => `<tr data-row${c.spoiler ? ' data-sp="6"' : ''} data-text="${esc(norm(c.name + ' ' + (c.voice || '')))}"><td><a class="name" href="${href(P.character(c.id))}"><b>${esc(c.name)}</b></a></td><td><span class="name">${c.voice ? esc(c.voice) : `<span class="mhow">${esc(t.cast.none)}</span>`}</span></td><td style="min-width:240px"><small class="mhow">${esc(tx(c.role))}</small></td><td>${badge(c.status)}</td></tr>`).join('')}
</tbody></table></div><p class="fcount" data-count></p></div></section>`,
  });
  addS({ y: 'page', t: t.dbNames.cast, s: t.cast.lead, c: t.dbNames.characters, k: ITEMS('characters').map((c) => c.voice).filter(Boolean).join(' '), u: P.cast, w: 1.3 });

  // ================= TRAILERY =================
  const TRAILERS = ITEMS('timeline').filter((e) => /^[A-Za-z0-9_-]{11}$/.test(e.youtubeId || '')).sort((a, b) => b.date.localeCompare(a.date));
  const songsGuide = GUIDES.find((a) => /trailer songs/i.test(a.title.en));
  page(P.trailers, {
    title: `${t.dbNames.trailers} – GTA 6`, desc: t.trailers.lead, alt: altSeg('trailers'),
    ld: [ldCrumbs([[P.trailers, t.dbNames.trailers]]), ...TRAILERS.map((e) => ({ '@context': 'https://schema.org', '@type': 'VideoObject', name: tx(e.title), description: tx(e.desc) || tx(e.title), uploadDate: e.date, thumbnailUrl: `https://i.ytimg.com/vi/${e.youtubeId}/hqdefault.jpg`, embedUrl: `https://www.youtube-nocookie.com/embed/${e.youtubeId}`, publisher: { '@type': 'Organization', name: 'Rockstar Games' } }))],
    body: `${pageHead(t.dbNames.trailers, t.trailers.lead, [[null, t.dbNames.trailers]])}
<section class="band band--tight"><div class="wrap"><div class="trailers">${TRAILERS.map((e) => `<div class="trl">${yt({ youtubeId: e.youtubeId, title: tx(e.title), creator: 'Rockstar Games' })}<p class="trl__meta"><time datetime="${e.date}">${fmtDate(e.date)}</time>${e.desc ? ` ${esc(tx(e.desc))}` : ''}</p></div>`).join('')}</div>
${songsGuide ? `<p style="margin-top:30px"><a class="btn btn--ghost btn--wrap" href="${href(P.guide(songsGuide))}">${esc(t.trailers.songs)} – ${esc(tx(songsGuide.title))}</a></p>` : ''}
<p style="margin-top:22px"><a class="more" href="${href(P.timeline)}">${esc(t.dbNames.timeline)}</a></p></div></section>`,
  });

  // ================= JAKÁ POSTAVA JSI =================
  const PCH = PERSONA_IDS.map((id) => ITEMS('characters').find((c) => c.id === id && !c.spoiler)).filter(Boolean);
  if (PCH.length >= 4) {
    const ids = new Set(PCH.map((c) => c.id));
    const PQ = PERSONA_Q.map((q) => ({ q: tx(q.q), o: q.o.map(([o, w]) => [tx(o), Object.fromEntries(Object.entries(w).filter(([id]) => ids.has(id)))]) }));
    const PZ = { q: PQ, chars: Object.fromEntries(PCH.map((c) => [c.id, { name: c.name, role: tx(c.role), bio: tx(c.bio).slice(0, 240), url: href(P.character(c.id)), ini: initials(c.name) }])), t: t.persona };
    page(P.persona, {
      title: `${t.dbNames.persona} – GTA 6`, desc: t.persona.lead, alt: altSeg('persona'), scripts: `<script>window.PERSONA=${json(PZ)};</script>`,
      ld: [ldCrumbs([[P.quiz, t.dbNames.quiz], [P.persona, t.dbNames.persona]])],
      body: `${pageHead(t.dbNames.persona, t.persona.lead, [[P.quiz, t.dbNames.quiz], [null, t.dbNames.persona]])}
<section class="band band--tight"><div class="wrap"><div class="quiz persona" data-persona><div class="persona__cast" aria-hidden="true">${PCH.map((c) => `<span class="avatar">${esc(initials(c.name))}</span>`).join('')}</div><p class="quiz__q">${esc(t.dbDesc.persona)}</p><button class="btn btn--hot" type="button" data-p-start>${esc(t.persona.start)}</button></div></div></section>`,
    });
  }

  // ================= CO JE NOVÉHO =================
  const recent = GUIDES.slice().sort((a, b) => (b.updated || '').localeCompare(a.updated || '') || tx(a.title).localeCompare(tx(b.title))).slice(0, 24);
  page(P.whatsnew, {
    title: t.dbNames.whatsnew, desc: t.whatsnew.lead, alt: altSeg('whatsnew'),
    body: `${pageHead(t.dbNames.whatsnew, t.whatsnew.lead, [[null, t.dbNames.whatsnew]])}
<section class="band band--tight"><div class="wrap">${CHANGELOG.length ? `<h2 class="h-sec" style="font-size:28px">${esc(t.whatsnew.log)}</h2><ol class="log">${CHANGELOG.slice(0, 60).map((c) => `<li><time datetime="${c.date}">${fmtDate(c.date)}</time><p>${esc(tx(c))}</p></li>`).join('')}</ol>` : ''}
<h2 class="h-sec" style="font-size:28px;margin-top:44px">${esc(t.whatsnew.recent)}</h2><div class="glist">${recent.map(gcard).join('')}</div></div></section>`,
  });

  // ================= STRIPTÝZOVÉ KLUBY A NOČNÍ ŽIVOT =================
  // Sekce /strip-clubs/ (doména gta6stripclub.com sem přesměrovává). Data v src/clubs.mjs, jen obsah o hře.
  {
    const ct = t.clubs;
    const gU = (id) => { const g = GUIDES.find((a) => a.id === id); return g ? href(P.guide(g)) : null; };
    const relU = gU(CL.GUIDE_IDS.relationship), nightU = gU(CL.GUIDE_IDS.nightlife), cardsU = gU(CL.GUIDE_IDS.cards);
    const cvid = (id) => (CL.VIDEOS[id] ? yt({ youtubeId: id, title: CL.VIDEOS[id].t, creator: CL.VIDEOS[id].c }) : '');
    const csrc = (keys) => srcList([...new Set(keys)].map((k) => CL.SRC[k]).filter(Boolean).map(([title, url]) => ({ title, url })));
    const status = (c) => `<span class="ticket__badge ticket__badge--${c.status}">${c.status === 'open' ? ct.open : ct.story}</span>`;
    const ticket = (c) => `<a class="ticket ticket--${c.neon}" href="${href(P.club(c.id))}"><span class="ticket__main"><small>${esc(tx(c.tag))}</small><b class="ticket__name">${esc(c.name)}</b><span class="ticket__area">${esc(tx(c.area))}</span></span><span class="ticket__stub">${status(c)}<span class="ticket__price">${esc(tx(c.price))}</span><span class="ticket__go">${ct.guideBtn}</span></span></a>`;
    const mLi = (m) => { const w = WALK[m.mission]; return `<li><b>${esc(m.name)}</b><span>${esc(tx(m.note))}</span>${w ? `<a href="${href(P.guide(w))}">${ct.walk}</a>` : ''}</li>`; };
    page(P.clubs, {
      title: ct.title, desc: ct.desc, alt: altSeg('clubs'), lastmod: CL.UPDATED,
      ld: [ldCrumbs([[P.clubs, t.dbNames.clubs]]), { '@context': 'https://schema.org', '@type': 'ItemList', name: t.dbNames.clubs, itemListElement: CL.CLUBS.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: abs(P.club(c.id)) })) }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: CL.FAQ.map((f) => ({ '@type': 'Question', name: tx(f.q), acceptedAnswer: { '@type': 'Answer', text: tx(f.a) } })) }],
      body: `<section class="chero"><div class="chero__art">${clubBoard(CL.CLUBS)}</div><div class="wrap chero__in">${crumbs([[null, t.dbNames.clubs]])}<p class="script chero__kick">${esc(ct.kick)}</p><h1 class="display chero__h"><span>${esc(ct.h1a)}</span><span class="chero__h2">${esc(ct.h1b)}</span></h1><p class="chero__lead">${esc(ct.lead)}</p><dl class="cfacts">${ct.facts.map(([n, l]) => `<div><dt>${esc(n)}</dt><dd>${esc(l)}</dd></div>`).join('')}</dl><p class="chero__note">${esc(ct.rating)}</p></div></section>
<section class="band band--tight"><div class="wrap"><h2 class="h-sec">${ct.clubsH}</h2><p class="lead">${esc(ct.clubsLead)}</p><div class="tickets">${CL.CLUBS.map(ticket).join('')}</div></div></section>
<section class="band band--tint"><div class="wrap csplit"><div><h2 class="h-sec">${ct.insideH}</h2><ul class="clist">${CL.INSIDE.map((x) => `<li>${esc(tx(x))}</li>`).join('')}</ul></div><div><h2 class="h-sec">${ct.coupleH}</h2><p class="cp">${esc(ct.coupleP)}</p>${relU ? `<p><a class="more" href="${relU}">${ct.relLink} ›</a></p>` : ''}</div></div></section>
<section class="band"><div class="wrap"><h2 class="h-sec">${ct.missionsH}</h2><p class="lead">${esc(ct.missionsLead)}</p><ol class="cmissions">${CL.MISSIONS.map(mLi).join('')}</ol></div></section>
<section class="band band--tint" id="nightlife"><div class="wrap"><h2 class="h-sec">${ct.nightH}</h2><p class="lead">${esc(ct.nightLead)}</p><div class="csplit"><div class="cnight"><h3>${ct.vaultH}</h3><p>${esc(tx(CL.NIGHTLIFE.vault))}</p><h3>${ct.barsH}</h3><p>${esc(tx(CL.NIGHTLIFE.bars))}</p><h3>${ct.effectsH}</h3><ul>${CL.NIGHTLIFE.effects.map((e) => `<li>${esc(tx(e))}</li>`).join('')}</ul></div><div class="cnight"><h3>${ct.venuesH}</h3><div class="tbl"><table><thead><tr><th>${ct.venue}</th><th>${ct.why}</th></tr></thead><tbody>${CL.NIGHTLIFE.venues.map(([n, w]) => `<tr><td><b>${esc(n)}</b></td><td>${esc(tx(w))}</td></tr>`).join('')}</tbody></table></div>${nightU ? `<p><a class="btn btn--ghost" href="${nightU}">${ct.nightMore}</a></p>` : ''}</div></div></div></section>
<section class="band"><div class="wrap"><h2 class="h-sec">${ct.videosH}</h2><p class="lead">${esc(ct.videosLead)}</p><div class="cvids">${['Aai8dJNg97o', '-lQJCG6EAEo', 'XD-ey78FtbA', 'VQRLujxTm3c'].map(cvid).join('')}</div></div></section>
<section class="band band--tint"><div class="wrap csplit"><div><h2 class="h-sec">${ct.realH}</h2><ul class="clist">${CL.REAL_LIFE.map((x) => `<li>${esc(tx(x))}</li>`).join('')}</ul></div><div><h2 class="h-sec">${ct.faqH}</h2><div class="faq">${CL.FAQ.map((f) => `<details><summary>${esc(tx(f.q))}</summary><div>${esc(tx(f.a))}</div></details>`).join('')}</div></div></div></section>
<section class="band band--tight"><div class="wrap"><div class="csrc">${csrc(['beebom', 'gamerblurb', 'edinburgh', 'playnews', 'gamesggLoc', 'gamesggCheat', 'esports', 'skycoach', 'ibtimes', 'ofzen', 'djmag', 'dexerto', ...CL.NIGHTLIFE.src])}</div></div></section>`,
    });
    for (const c of CL.CLUBS) {
      const others = CL.CLUBS.filter((x) => x !== c);
      const setName = { nine1nine: 'Nine1Nine', 'jack-of-hearts': 'Jack of Hearts', 'delights-cabaret': 'Delights' }[c.id] || c.name;
      page(P.club(c.id), {
        title: `${c.name} – GTA 6 ${ct.clubWord}`, desc: `${c.name}: ${tx(c.area)}. ${tx(c.access)}. ${tx(c.price)}.`, alt: altSeg('clubs', c.id), lastmod: CL.UPDATED,
        ld: [ldCrumbs([[P.clubs, t.dbNames.clubs], [P.club(c.id), c.name]])],
        body: `<section class="page-head chead chead--${c.neon}"><div class="wrap">${crumbs([[P.clubs, t.dbNames.clubs], [null, c.name]])}<p class="script chead__tag">${esc(tx(c.tag))}</p><h1 class="h-page">${esc(c.name)}</h1><p class="lead">${esc(tx(c.vibe))}</p></div></section>
<section class="band band--tight"><div class="wrap art"><div class="prose">
<div class="tbl"><table class="kv-t"><tbody><tr><th>${ct.where}</th><td>${esc(tx(c.area))}</td></tr><tr><th>${ct.county}</th><td>${esc(c.county)}</td></tr><tr><th>${ct.access}</th><td>${status(c)}${c.status === 'story' ? ' ' + esc(tx(c.access)) : ''}</td></tr><tr><th>${ct.price}</th><td>${esc(tx(c.price))}</td></tr>${c.real ? `<tr><th>${ct.real}</th><td>${esc(tx(c.real))}</td></tr>` : ''}</tbody></table></div>
<h2 id="${hid(ct.how)}">${ct.how}</h2><ol class="steps">${c.how.map((x) => `<li>${esc(tx(x))}</li>`).join('')}</ol>
<aside class="note"><strong>${t.tip}</strong><p>${esc(tx(c.tip))}</p></aside>
<h2 id="${hid(ct.insideH)}">${ct.insideH}</h2><ul>${CL.INSIDE.map((x) => `<li>${esc(tx(x))}</li>`).join('')}</ul>
${c.status === 'story' ? `<h2 id="${hid(ct.missionsH)}">${ct.missionsH}</h2><ul>${CL.MISSIONS.map((m) => { const w = WALK[m.mission]; return `<li>${w ? `<a href="${href(P.guide(w))}">${esc(m.name)}</a>` : esc(m.name)} – ${esc(tx(m.note))}</li>`; }).join('')}</ul>` : ''}
<h2 id="${hid(ct.cards)}">${ct.cards}</h2><p>${esc(ct.cardsP(setName))}${cardsU ? ` <a href="${cardsU}">${ct.cardsLink}</a>` : ''}</p>
<h2 id="${hid(ct.videosH)}">${ct.videosH}</h2>${c.videos.map(cvid).join('')}
</div><aside class="side">
<section class="box"><h2>${ct.otherClubs}</h2><ul class="srcs">${others.map((o) => `<li><a href="${href(P.club(o.id))}">${esc(o.name)}</a> – ${o.status === 'open' ? ct.open : ct.story}</li>`).join('')}<li><a href="${href(P.clubs + '#nightlife')}">${ct.nightLink}</a></li></ul></section>
${csrc(c.src)}
<section class="box"><h2>${esc(t.dbNames.clubs)}</h2><ul class="srcs"><li><a href="${href(P.clubs)}">${ct.hubLink}</a></li>${nightU ? `<li><a href="${nightU}">${ct.nightMore}</a></li>` : ''}<li><a href="${href(P.missions)}">${ct.allMissions}</a></li></ul></section>
</aside></div></section>`,
      });
      addS({ y: 'place', t: c.name, s: `${tx(c.area)} · ${tx(c.access)}`, c: t.dbNames.clubs, k: `${ct.clubWord} ${tx(c.tag)} ${c.county}`, u: P.club(c.id), w: 1.1 });
    }
  }

  // ================= PODPORA, O WEBU, SOUKROMÍ =================
  const pay = (u, l) => (u ? `<a class="btn btn--hot" href="${esc(u)}" rel="noopener">${l}</a>` : `<span class="btn btn--off" aria-disabled="true">${l} (${t.support.soon})</span>`);
  page(P.support, { title: t.support.title, desc: t.support.desc, alt: altSeg('support'),
    body: `${pageHead(t.support.title, t.support.lead, [[null, t.support.title]])}<section class="band band--tight"><div class="wrap narrow"><div class="tiers"><div class="tier"><h2>${t.support.oneH}</h2><p>${t.support.oneP}</p>${pay(support.oneTime, t.support.oneBtn)}</div><div class="tier tier--hi"><h2>${t.support.monH}</h2><p>${t.support.monP}</p>${pay(support.monthly, t.support.monBtn)}</div></div>${IG ? `<div class="igcta"><span class="igcta__ico" aria-hidden="true">${ICONS.ig}</span><div><b>${esc(t.follow.h)}</b><p>${esc(t.follow.p)}</p></div><a class="btn btn--hot" href="${IG}" target="_blank" rel="noopener">${esc(t.follow.btn)}</a></div>` : ''}<h2 class="h-sec" style="font-size:28px">${t.support.howH}</h2><ul class="prose">${t.support.how.map((x) => `<li>${x}</li>`).join('')}</ul></div></section>` });
  page(P.about, { title: t.about.title, desc: t.about.desc, alt: altSeg('about'), body: `${pageHead(t.about.title, '', [[null, t.about.title]])}<section class="band band--tight"><div class="wrap narrow prose">${t.about.body(support.email ? esc(support.email) : null)}</div></section>` });
  page(P.privacy, { title: t.privacy.title, desc: t.privacy.title, alt: altSeg('privacy'), body: `${pageHead(t.privacy.title, '', [[null, t.privacy.title]])}<section class="band band--tight"><div class="wrap narrow prose">${t.privacy.body}</div></section>` });
  if (lang === LANGS[0]) { depth = 0; write('404.html', fin(layout({ pathName: '/404.html', title: t.notFound[0], desc: t.notFound[1], noindex: true, body: `${pageHead(t.notFound[0], t.notFound[1], [])}<section class="band band--tight"><div class="wrap"><button class="bigsearch" type="button" data-open-search>${ICONS.search}<span class="bigsearch__ph">${esc(t.searchUi.ph)}</span></button></div></section>` }))); }

  // stránky do vyhledávání
  for (const [k, u] of [...dbLinks, ...toolLinks, ...gameLinks]) if (k !== 'clubs' || !GUIDES.some((a) => a._hub === 'clubs')) addS({ y: 'page', t: t.dbNames[k], s: t.dbDesc[k] || '', c: '', u, w: 1.3 });
  for (const id of CHAPTERS) addS({ y: 'page', t: C[id][0], s: C[id][1], c: t.guides, u: P.chapter(id), w: 1.3 });
  write(`assets/search-${lang}.json`, JSON.stringify(SI));
  console.log(`${lang}: ${GUIDES.length} návodů, ${SI.length} položek ve vyhledávání`);
}

// ================= ASSETY, PWA, SEO =================
fs.mkdirSync(path.join(OUT, 'assets/fonts'), { recursive: true });
// vlastní JS a CSS se do dist minifikují (esbuild, MIT); bez esbuildu se jen zkopírují. Zdroj v src/assets zůstává čitelný.
let ESB = null; try { ESB = await import('esbuild'); } catch { /* bez minifikace */ }
for (const f of fs.readdirSync(path.join(ROOT, 'src/assets'))) {
  const p = path.join(ROOT, 'src/assets', f); if (!fs.statSync(p).isFile()) continue; const dst = path.join(OUT, 'assets', f);
  const ext = path.extname(f);
  if (ESB && (ext === '.js' || ext === '.css')) { try { fs.writeFileSync(dst, ESB.transformSync(fs.readFileSync(p, 'utf8'), { loader: ext.slice(1), minify: true, legalComments: 'none', charset: 'utf8' }).code); continue; } catch (e) { console.warn('minify', f, e.message); } }
  fs.copyFileSync(p, dst);
}
const nm = (p) => path.join(ROOT, 'node_modules', p);
for (const [src, dst] of [['@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2', 'archivo-latin-wdth-normal.woff2'], ['@fontsource-variable/archivo/files/archivo-latin-ext-wdth-normal.woff2', 'archivo-latin-ext-wdth-normal.woff2'], ['@fontsource/mr-dafoe/files/mr-dafoe-latin-400-normal.woff2', 'mr-dafoe-latin-400-normal.woff2'], ['@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2', 'jetbrains-mono-latin-500-normal.woff2']]) fs.copyFileSync(nm(src), path.join(OUT, 'assets/fonts', dst));
fs.mkdirSync(path.join(OUT, 'assets/vendor'), { recursive: true });
fs.cpSync(path.join(ROOT, 'src/assets/vendor'), path.join(OUT, 'assets/vendor'), { recursive: true }); // three.js (MIT) pro 3D scény, načítá se jen na vyžádání
for (const [src, dst] of [['leaflet/dist/leaflet.js', 'leaflet.js'], ['leaflet/dist/leaflet.css', 'leaflet.css'], ['leaflet.markercluster/dist/leaflet.markercluster.js', 'leaflet.markercluster.js']]) fs.copyFileSync(nm(src), path.join(OUT, 'assets/vendor', dst));
if (fs.existsSync(path.join(ROOT, 'static'))) fs.cpSync(path.join(ROOT, 'static'), OUT, { recursive: true }); // dlaždice oficiální mapy (static/tiles)

write('manifest.webmanifest', JSON.stringify({ name: 'GTA6 Fanpage – complete GTA 6 guide', short_name: 'GTA6 Guide', start_url: '/', display: 'standalone', background_color: '#140B2E', theme_color: '#140B2E', icons: [{ src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/assets/favicon.svg', sizes: 'any', type: 'image/svg+xml' }] }));
if (!PREVIEW) {
  write('sw.js', `const V='gta6-${site.updated}-${Date.now().toString(36)}';const CORE=['/','/assets/site.css','/assets/site.js','/assets/fonts/archivo-latin-wdth-normal.woff2','/assets/search-en.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.url.includes('/api/')||r.url.includes('/tiles/'))return;
if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('/'))));return}
e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res})))});`);
  const urls = PAGES.filter((x) => !x.noindex);
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map((x) => `<url><loc>${site.url}${x.pathName}</loc><lastmod>${x.lastmod || site.updated}</lastmod>${Object.entries(x.alt).map(([l, u]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${site.url}${u}"/>`).join('')}</url>`).join('\n')}\n</urlset>\n`);
  if (indexNow.key) write(`${indexNow.key}.txt`, indexNow.key);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${site.url}/sitemap.xml\n`);
  write('llms.txt', `# ${site.name}\n\n> The complete unofficial GTA 6 companion (released ${site.releaseDate}, PS5 and Xbox Series X|S): ${GUIDES.length} verified guides, a full mission walkthrough and databases of vehicles, weapons, characters, regions, trophies, collectibles, cheats and radio stations. English at /, Czech at /cs/, Polish at /pl/. Updated ${site.updated}.\n\n## Guides\n${GUIDES.slice(0, 400).map((a) => `- [${a.title.en}](${site.url}/${a._hub ? SEG.en[a._hub] : 'guide/' + a._slug.en}/): ${a._teaser ? T.en.walkTeaser(a._teaser.name, a._teaser.ch) : a.teaser?.en || a.summary?.en || ''}`).join('\n')}\n\n## Databases\n${['missions', 'vehicles', 'weapons', 'characters', 'map', 'trophies', 'collectibles', 'cheats', 'radio', 'timeline', 'game', 'faq', 'glossary', 'clubs'].map((k) => `- [${T.en.dbNames[k]}](${site.url}/${SEG.en[k]}/)`).join('\n')}\n`);
  if (!VERCEL) {
    write('.htaccess', `Options -Indexes\nErrorDocument 404 /404.html\nAddDefaultCharset UTF-8\nDirectoryIndex index.html\nAddType application/manifest+json .webmanifest\n<IfModule mod_rewrite.c>\nRewriteEngine On\nRewriteCond %{HTTPS} off\nRewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]\nRewriteCond %{HTTP_HOST} ^(www\\.)?gta6stripclub\\.com$ [NC]\nRewriteRule ^cs(/.*)?$ https://www.gta6fanpage.com/cs/${SEG.cs.clubs}/ [L,R=301]\nRewriteCond %{HTTP_HOST} ^(www\\.)?gta6stripclub\\.com$ [NC]\nRewriteRule ^ https://www.gta6fanpage.com/${SEG.en.clubs}/ [L,R=301]\nRewriteCond %{HTTP_HOST} ^gta6fanpage\\.com$ [NC]\nRewriteRule ^ https://www.gta6fanpage.com%{REQUEST_URI} [L,R=301]\n</IfModule>\n<IfModule mod_expires.c>\nExpiresActive On\nExpiresByType font/woff2 "access plus 1 year"\nExpiresByType text/css "access plus 1 week"\nExpiresByType application/javascript "access plus 1 week"\n</IfModule>\n`);
    fs.mkdirSync(path.join(OUT, 'api'), { recursive: true });
    for (const f of fs.readdirSync(path.join(ROOT, 'server-php'))) if (f !== 'config.php') fs.copyFileSync(path.join(ROOT, 'server-php', f), path.join(OUT, 'api', f));
  }
}
if (FLAT) { fs.mkdirSync(path.join(ROOT, 'tmp_build'), { recursive: true }); const m = {}; let n = 1; PAGES.forEach((x) => (m[x.pathName] = x.pathName === '/' ? 0 : flatKeep(x.pathName) ? ++n : -1)); fs.writeFileSync(path.join(ROOT, 'tmp_build/flatmap.json'), JSON.stringify(m));
  write('p/x.html', `<!DOCTYPE html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jen v plné verzi webu</title><link rel="stylesheet" href="../assets/site.css"></head><body><main class="band"><div class="wrap narrow" style="padding:80px 0"><h1 class="h-page">Jen v plné verzi</h1><p class="lead">Tato stránka (detail auta či zbraně nebo český návod) je součástí plného webu. Náhled obsahuje celou anglickou verzi bez detailů aut a zbraní a české rozcestníky – limit náhledu je 512 souborů.</p><p class="lead" lang="en">This page is part of the full site. The preview holds the whole English site except vehicle and weapon detail pages.</p><p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:24px"><a class="btn btn--hot" href="../index.html">Home</a><a class="btn btn--ghost" href="javascript:history.back()">Zpět / Back</a></p></div></main></body></html>`); }
for (const l of XL) { writeMissing(ROOT, l, MISS[l]); writeXref(ROOT, l, XREF[l]); if (MISS[l].size) console.log(`${l}: ${MISS[l].size} textů zatím bez překladu (tmp_build/i18n-missing-${l}.json), zobrazí se anglicky`); }
console.log(`OK ${PREVIEW ? 'preview' : 'dist'}: ${PAGES.length} stránek, ${GUIDES.length} návodů, ${DBCOUNT} položek databáze, ${VIDEOS.length} videí`);
