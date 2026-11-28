// Generátor webu gta6fanpage.com – Node.js bez frameworku, vícejazyčný.
// node src/build.mjs            → dist/ (ostrý web, hezké URL)
// PREVIEW=1 node src/build.mjs  → dist-preview/ (relativní odkazy na index.html, pro náhled)
// Hlavní jazyk (LANGS[0]) je na kořeni, ostatní na /<kód>/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, support, chat, chapterIds } from './config.mjs';
import { LANGS, T, CH, SEG, CHSLUG } from './i18n.mjs';
import { SUNSET } from './sunset.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PREVIEW = process.env.PREVIEW === '1';
const OUT = path.join(ROOT, PREVIEW ? 'dist-preview' : 'dist');
fs.rmSync(OUT, { recursive: true, force: true });

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const abs = (p) => site.url.replace(/\/$/, '') + p;
const write = (rel, content) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };
const readJson = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
function typoCs(html) {
  return html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<[^>]+>)/g).map((p) => {
    if (!p || p.startsWith('<')) return p;
    return p.replace(/(^|[\s(„>])([vkszouaiVKSZOUAI]) (?=\S)/g, '$1$2\u00a0').replace(/(\d) (Kč|%|GB|dní|let|hvězd|\$)/g, '$1\u00a0$2').replace(/ – /g, '\u00a0– ');
  }).join('');
}

// ---------- obsah všech jazyků ----------
const DB = {};
for (const lang of LANGS) {
  const byChapter = {}; const articles = [];
  for (const id of chapterIds) {
    byChapter[id] = [];
    const data = readJson(path.join(ROOT, 'content', lang, id + '.json'));
    for (const a of data?.articles || []) { a.chapter = id; byChapter[id].push(a); articles.push(a); }
  }
  const media = readJson(path.join(ROOT, 'content', lang, 'tvurci.json')) || readJson(path.join(ROOT, 'content', 'tvurci.json')) || { creators: [], videos: [], communities: [] };
  media.videos = (media.videos || []).filter((v) => /^[A-Za-z0-9_-]{11}$/.test(v.youtubeId || ''));
  // slug v URL: Czech id pro cs, jinak z nadpisu v jazyce stránky (lepší SEO); id zůstává klíčem mezi jazyky
  const used = new Set();
  for (const a of articles) {
    let sl = a.slug || (lang === 'cs' ? a.id : a.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/gta\s*vi\b/g, 'gta 6').replace(/[^a-z0-9]+/g, '-').split('-').filter(Boolean).slice(0, 8).join('-').replace(/(-(and|in|the|of|by|to|a|for|with|or|how|where|what|you|can|plus|it|is))+$/, ''));
    while (used.has(sl)) sl += '-2';
    used.add(sl); a.slug = sl;
  }
  DB[lang] = { byChapter, articles, media, ids: new Set(articles.map((a) => a.id)), slugOf: Object.fromEntries(articles.map((a) => [a.id, a.slug])) };
}
const daysOut = Math.floor((new Date(site.updated + 'T12:00:00') - new Date(site.releaseDate + 'T12:00:00')) / 864e5);

const base = (lang) => (lang === LANGS[0] ? '/' : `/${lang}/`);
const P = (lang) => {
  const b = base(lang), s = SEG[lang];
  return { home: b, guides: `${b}${s.guides}/`, chapter: (id) => `${b}${s.chapter}/${(CHSLUG[lang] || {})[id] || id}/`, guide: (id) => `${b}${s.guide}/${id}/`, videos: `${b}${s.videos}/`, support: `${b}${s.support}/`, about: `${b}${s.about}/`, search: `${b}${s.search}/` };
};

const pages = [];
for (const lang of LANGS) {
  const t = T[lang], p = P(lang), { byChapter, articles, media } = DB[lang];
  const chName = (id) => CH[lang][id][0];
  const exitNo = Object.fromEntries(chapterIds.map((c, i) => [c, i + 1]));
  const fmtDate = (iso) => { const d = new Date(iso + 'T12:00:00'); return t.fmt(d.getDate(), d.getMonth(), d.getFullYear(), t.months); };
  let depth = 0;
  const rootRel = () => (depth ? '../'.repeat(depth) : './');
  const href = (u) => {
    if (/^(https?:|mailto:|#)/.test(u)) return u;
    if (!PREVIEW) return u;
    let rel = u.replace(/^\//, ''); if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    return rootRel() + rel;
  };
  const asset = (u) => (PREVIEW ? rootRel() + u.replace(/^\//, '') : u);

  const icon = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16.5 16.5 21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  };
  const exitSign = (id) => { const n = byChapter[id].length; return `<a class="exit" href="${href(p.chapter(id))}"><span class="exit__tab">${t.exit} ${exitNo[id]}</span><span class="exit__name">${esc(chName(id))}</span><span class="exit__blurb">${esc(CH[lang][id][1])}</span><span class="exit__count">${n ? t.count(n) : t.soon}</span></a>`; };
  const badge = (a) => `<span class="badge badge--${a.status === 'potvrzeno' ? 'ok' : 'rep'}" title="${a.status === 'potvrzeno' ? t.verifiedT : t.reportedT}">${a.status === 'potvrzeno' ? t.verified : t.reported}</span>`;
  const card = (a) => `<a class="guide" href="${href(p.guide(a.slug))}"><span class="guide__meta"><span class="guide__ch">${esc(chName(a.chapter))}</span>${a.spoiler ? `<span class="badge badge--spoil">${t.spoiler}</span>` : ''}${badge(a)}</span><span class="guide__title">${esc(a.title)}</span><span class="guide__sum">${esc(a.summary)}</span></a>`;
  const block = (b) => {
    switch (b.type) {
      case 'p': return `<p>${esc(b.text)}</p>`;
      case 'steps': return `<ol class="steps">${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ol>`;
      case 'list': return `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
      case 'tip': return `<aside class="note note--tip"><strong>${t.tip}</strong><p>${esc(b.text)}</p></aside>`;
      case 'warn': return `<aside class="note note--warn"><strong>${t.warn}</strong><p>${esc(b.text)}</p></aside>`;
      case 'table': return `<div class="tbl"><table><thead><tr>${b.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      case 'h': return `<h2>${esc(b.text)}</h2>`;
      default: return b.text ? `<p>${esc(b.text)}</p>` : '';
    }
  };
  const yt = (v) => {
    const inner = `<img src="https://i.ytimg.com/vi/${esc(v.youtubeId)}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360" onerror="this.remove()"><span class="vid__btn" aria-hidden="true"></span>`;
    const play = PREVIEW
      ? `<a class="vid__play" href="https://www.youtube.com/watch?v=${esc(v.youtubeId)}" target="_blank" rel="noopener" aria-label="YouTube: ${esc(v.title)}">${inner}</a>`
      : `<button class="vid__play" data-yt="${esc(v.youtubeId)}" aria-label="▶ ${esc(v.title)}">${inner}</button>`;
    return `<figure class="vid">${play}<figcaption><span class="vid__title">${esc(v.title)}</span><span class="vid__by">${esc(v.creator || '')}</span></figcaption></figure>`;
  };

  const layout = ({ title, description, pathName, body, ld = null, noindex = false, alt = {} }) => {
    const full = title ? `${title} | ${site.name}` : `${site.name}: ${t.homeTitle}`;
    const navItems = [[p.guides, t.nav.guides], [p.videos, t.nav.videos], [p.chapter('novinky'), t.nav.news], [p.support, t.nav.support]];
    const langSwitch = LANGS.length > 1 ? `<nav class="langs" aria-label="${t.langLabel}">${LANGS.map((l) => (l === lang ? `<span aria-current="true">${l.toUpperCase()}</span>` : `<a href="${href(alt[l] || base(l))}" hreflang="${l}" lang="${l}">${l.toUpperCase()}</a>`)).join('')}</nav>` : '';
    const SITE = { root: PREVIEW ? rootRel() : '/', lang, preview: PREVIEW, chat: chat.endpoint, guide: PREVIEW ? rootRel() + p.guide('').replace(/^\//, '') : p.guide(''), chapters: href(p.guides), t: { noResults: t.noResults, spoiler: t.spoiler, searching: t.chatSearching, none: t.chatNone, chapters: t.chatChapters, more: t.chatMore, sources: t.chatSources } };
    const html = `<!doctype html>
<html lang="${t.htmlLang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(pathName)}">
${Object.entries(alt).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${abs(u)}">`).join('')}${alt[LANGS[0]] ? `<link rel="alternate" hreflang="x-default" href="${abs(alt[LANGS[0]])}">` : ''}
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${abs(pathName)}"><meta property="og:locale" content="${t.locale}">
<meta name="theme-color" content="${site.themeColor}">
<link rel="icon" href="${asset('/assets/favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${asset('/assets/fonts/overpass-latin-900-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('/assets/site.css')}">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
</head><body>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><div class="wrap top__in">
  <a class="logo" href="${href(p.home)}" aria-label="${site.name}"><span class="logo__shield">VI</span><span class="logo__txt">GTA6<b>Fanpage</b></span></a>
  <nav class="top__nav" aria-label="Menu">${navItems.map(([u, l]) => `<a href="${href(u)}"${pathName.startsWith(u) ? ' aria-current="page"' : ''}>${esc(l)}</a>`).join('')}</nav>
  ${langSwitch}
  <button class="top__search" type="button" data-open-search>${icon.search}<span>${t.search}</span><kbd>Ctrl K</kbd></button>
</div></header>
<main id="main">${body}</main>
<footer class="foot"><div class="wrap foot__in">
  <div><a class="logo" href="${href(p.home)}"><span class="logo__shield">VI</span><span class="logo__txt">GTA6<b>Fanpage</b></span></a><p class="foot__claim">${esc(t.tagline)}</p></div>
  <nav aria-label="Footer"><a href="${href(p.guides)}">${t.footAll}</a><a href="${href(p.videos)}">${t.nav.videos}</a><a href="${href(p.support)}">${t.supTitle}</a><a href="${href(p.about)}">${t.footAbout}</a></nav>
  <p class="foot__legal">${esc(t.legal(fmtDate(site.updated)))}</p>
</div></footer>
<button class="chatfab" type="button" data-open-chat>${icon.chat}<span>${t.chatBtn}</span></button>
<div class="overlay" data-search hidden><div class="palette" role="dialog" aria-modal="true" aria-label="${t.search}">
  <div class="palette__bar">${icon.search}<input type="search" placeholder="${esc(t.searchPh)}" autocomplete="off" aria-label="${t.search}"><button type="button" data-close aria-label="${t.close}">Esc</button></div>
  <ul class="palette__res" role="listbox"></ul><p class="palette__hint">${esc(t.searchHint)}</p></div></div>
<div class="overlay overlay--chat" data-chat hidden><section class="chat" role="dialog" aria-modal="true" aria-label="${t.chatH}">
  <header class="chat__head"><strong>${t.chatH}</strong><span>${t.chatSub}</span><button type="button" data-close aria-label="${t.close}">×</button></header>
  <div class="chat__log" aria-live="polite"><div class="msg msg--bot"><p>${esc(t.chatHello)}</p></div></div>
  <form class="chat__form"><input name="q" placeholder="${esc(t.chatPh)}" autocomplete="off" aria-label="${esc(t.chatPh)}" required><button type="submit">${t.chatSend}</button></form>
</section></div>
<script>window.SITE=${JSON.stringify(SITE).replace(/</g, '\\u003c')};</script>
<script src="${asset('/assets/site.js')}" defer></script>
</body></html>`;
    return lang === 'cs' ? typoCs(html) : html;
  };

  const page = (pathName, opts) => {
    depth = pathName.split('/').filter(Boolean).length;
    pages.push({ pathName, noindex: opts.noindex, alt: opts.alt });
    write(pathName.replace(/^\//, '') + 'index.html', layout({ ...opts, pathName }));
  };
  const altFor = (fn) => Object.fromEntries(LANGS.map((l) => [l, fn(P(l), l)]).filter(([, u]) => u));

  // domů
  const starters = ['zaciname', 'penize', 'policie'].flatMap((c) => byChapter[c].slice(0, 2));
  const newest = byChapter.novinky.slice(0, 3);
  page(p.home, {
    title: '', description: t.homeDesc(articles.length), alt: altFor((q) => q.home),
    ld: { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: abs(p.home), inLanguage: lang, potentialAction: { '@type': 'SearchAction', target: abs(p.search) + '?q={q}', 'query-input': 'required name=q' } },
    body: `
<section class="hero"><div class="wrap hero__in">
  <div class="hero__copy">
    <p class="hero__kicker">${esc(t.daysOut(daysOut))}</p>
    <h1>${esc(t.heroH)}</h1>
    <p class="hero__lead">${esc(t.heroLead)}</p>
    <button class="hero__search" type="button" data-open-search>${icon.search}<span>${esc(t.searchIn(articles.length))}</span><kbd>Ctrl K</kbd></button>
    <p class="hero__try">${t.tryLabel} ${t.tries.map(([q, l]) => `<button type="button" data-q="${esc(q)}">${esc(l)}</button>`).join(' ')}</p>
  </div>
  <div class="hero__art">${SUNSET}</div>
</div></section>
<section class="band"><div class="wrap"><h2 class="h-sec">${t.exitsH}</h2><div class="exits">${chapterIds.map(exitSign).join('')}</div></div></section>
${starters.length ? `<section class="band band--alt"><div class="wrap"><h2 class="h-sec">${t.startH}</h2><p class="sec-lead">${t.startLead}</p><div class="guides">${starters.map(card).join('')}</div></div></section>` : ''}
${media.videos.length ? `<section class="band"><div class="wrap"><h2 class="h-sec">${t.vidsH}</h2><div class="vids">${media.videos.filter((v) => v.topic !== 'pribeh').slice(0, 6).map(yt).join('')}</div><p><a class="more" href="${href(p.videos)}">${t.allVids}</a></p></div></section>` : ''}
${newest.length ? `<section class="band band--alt"><div class="wrap"><h2 class="h-sec">${t.newsH}</h2><div class="guides">${newest.map(card).join('')}</div></div></section>` : ''}
<section class="band"><div class="wrap support-cta"><div><h2 class="h-sec">${t.supportH}</h2><p>${t.supportP}</p></div><a class="btn btn--sun" href="${href(p.support)}">${t.supportBtn}</a></div></section>`,
  });

  page(p.guides, { title: t.allGuidesH, description: t.allGuidesLead(articles.length, chapterIds.length), alt: altFor((q) => q.guides),
    body: `<section class="band"><div class="wrap"><h1 class="h-page">${t.allGuidesH}</h1><p class="sec-lead">${t.allGuidesLead(articles.length, chapterIds.length)}</p><div class="exits">${chapterIds.map(exitSign).join('')}</div></div></section>` });

  for (const id of chapterIds) {
    const list = byChapter[id];
    page(p.chapter(id), {
      title: `${chName(id)} – GTA VI`, description: `${CH[lang][id][1]} ${t.count(list.length)}.`, alt: altFor((q) => q.chapter(id)),
      ld: { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.home, item: abs(p.home) }, { '@type': 'ListItem', position: 2, name: chName(id), item: abs(p.chapter(id)) }] },
      body: `<section class="band"><div class="wrap">
<nav class="crumbs" aria-label="Breadcrumb"><a href="${href(p.home)}">${t.home}</a><span aria-hidden="true">/</span><a href="${href(p.guides)}">${t.guides}</a></nav>
<h1 class="h-page">${esc(chName(id))}</h1><p class="sec-lead">${esc(CH[lang][id][1])}</p>
${list.length ? `<div class="guides">${list.map(card).join('')}</div>` : `<p class="empty">${t.emptyCh}</p>`}
</div></section>`,
    });
  }

  for (const a of articles) {
    const related = byChapter[a.chapter].filter((x) => x.id !== a.id).slice(0, 4);
    page(p.guide(a.slug), {
      title: a.title, description: a.summary, alt: altFor((q, l) => (DB[l].ids.has(a.id) ? q.guide(DB[l].slugOf[a.id]) : null)),
      ld: { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.summary, inLanguage: lang, dateModified: a.updated || site.updated, author: { '@type': 'Organization', name: site.name }, publisher: { '@type': 'Organization', name: site.name }, mainEntityOfPage: abs(p.guide(a.slug)), about: { '@type': 'VideoGame', name: 'Grand Theft Auto VI' } },
      body: `<article class="band"><div class="wrap art">
<div class="art__main">
<nav class="crumbs" aria-label="Breadcrumb"><a href="${href(p.home)}">${t.home}</a><span aria-hidden="true">/</span><a href="${href(p.chapter(a.chapter))}">${esc(chName(a.chapter))}</a></nav>
<h1 class="h-art">${esc(a.title)}</h1>
<p class="art__lead">${esc(a.summary)}</p>
<p class="art__meta">${badge(a)}${a.spoiler ? `<span class="badge badge--spoil">${t.hasSpoilers}</span>` : ''}<span>${t.updated(fmtDate(a.updated || site.updated))}</span></p>
<div class="prose${a.spoiler ? ' spoiler' : ''}">${a.spoiler ? `<button class="spoiler__show" type="button">${t.showSpoilers}</button>` : ''}${a.body.map(block).join('\n')}</div>
</div>
<aside class="art__side">
  <section class="side"><h2>${t.sources}</h2><ul class="srcs">${(a.sources || []).map((s) => { let h = s.url; try { h = new URL(s.url).hostname.replace(/^www\./, ''); } catch {} return `<li><a href="${esc(s.url)}" rel="nofollow noopener" target="_blank">${esc(s.title || h)}</a></li>`; }).join('')}</ul><p class="side__note">${t.sourcesNote}</p></section>
  ${related.length ? `<section class="side"><h2>${t.moreInCh}</h2><ul class="rel">${related.map((r) => `<li><a href="${href(p.guide(r.slug))}">${esc(r.title)}</a></li>`).join('')}</ul></section>` : ''}
</aside>
</div></article>`,
    });
  }

  const topics = [...new Set(media.videos.map((v) => v.topic))].sort((x, y) => chapterIds.indexOf(x) - chapterIds.indexOf(y));
  page(p.videos, { title: t.vidsTitle, description: t.vidsDesc, alt: altFor((q) => q.videos),
    body: `<section class="band"><div class="wrap">
<h1 class="h-page">${t.vidsTitle}</h1><p class="sec-lead">${t.vidsLead}</p>
${topics.map((tp) => `<h2 class="h-sub">${esc(CH[lang][tp]?.[0] || t.other)}</h2><div class="vids">${media.videos.filter((v) => v.topic === tp).map(yt).join('')}</div>`).join('')}
${media.creators?.length ? `<h2 class="h-sec">${t.creatorsH}</h2><ul class="creators">${media.creators.map((c) => `<li><a href="${esc(c.url)}" rel="noopener" target="_blank"><strong>${esc(c.name)}</strong><span class="cr__pf">${esc(c.platform)}${c.lang ? ' · ' + esc(c.lang.toUpperCase()) : ''}</span></a><p>${esc(c.focus)}</p></li>`).join('')}</ul>` : ''}
${media.communities?.length ? `<h2 class="h-sec">${t.communitiesH}</h2><ul class="creators">${media.communities.map((c) => `<li><a href="${esc(c.url)}" rel="noopener" target="_blank"><strong>${esc(c.name)}</strong></a><p>${esc(c.what)}</p></li>`).join('')}</ul>` : ''}
</div></section>` });

  const payBtn = (u, label) => (u ? `<a class="btn btn--sun" href="${esc(u)}" rel="noopener">${label}</a>` : `<span class="btn btn--off" aria-disabled="true">${label} (${t.supSoon})</span>`);
  page(p.support, { title: t.supTitle, description: t.supDesc, alt: altFor((q) => q.support),
    body: `<section class="band"><div class="wrap narrow">
<h1 class="h-page">${t.supTitle}</h1><p class="sec-lead">${t.supLead}</p>
<div class="tiers"><div class="tier"><h2>${t.supOneH}</h2><p>${t.supOneP}</p>${payBtn(support.oneTime, t.supOneBtn)}</div><div class="tier tier--hi"><h2>${t.supMonH}</h2><p>${t.supMonP}</p>${payBtn(support.monthly, t.supMonBtn)}</div></div>
<h2 class="h-sub">${t.supHowH}</h2><ul>${t.supHow.map((x) => `<li>${x}</li>`).join('')}</ul>
</div></section>` });

  page(p.about, { title: t.aboutTitle, description: t.aboutDesc, alt: altFor((q) => q.about),
    body: `<section class="band"><div class="wrap narrow prose"><h1 class="h-page">${t.aboutTitle}</h1>${t.about(support.email ? esc(support.email) : null)}</div></section>` });

  page(p.search, { title: t.searchTitle, description: t.searchDesc, noindex: true, alt: altFor((q) => q.search),
    body: `<section class="band"><div class="wrap narrow"><h1 class="h-page">${t.searchTitle}</h1><form class="sform" role="search"><input type="search" name="q" aria-label="${t.search}" placeholder="${esc(t.searchPagePh)}"><button class="btn btn--sun">${t.searchBtn}</button></form><ul class="sresults"></ul></div></section>` });

  if (lang === LANGS[0]) {
    depth = 0;
    write('404.html', layout({ title: t.notFoundH, description: t.notFoundH, pathName: '/404.html', noindex: true, body: `<section class="band"><div class="wrap narrow"><h1 class="h-page">${t.notFoundH}</h1><p class="sec-lead">${t.notFound} <a href="${href(p.home)}">${t.notFoundLink}</a>.</p></div></section>` }));
  }

  const textOf = (a) => a.body.map((b) => b.text || (b.items || []).join(' ') || (b.rows || []).flat().join(' ')).join(' ');
  write(`assets/search-index.${lang}.json`, JSON.stringify(articles.map((a) => ({ id: a.slug, t: a.title, s: a.summary, c: chName(a.chapter), g: (a.tags || []).join(' '), sp: !!a.spoiler, x: textOf(a).slice(0, 6000) }))));
  console.log(`${lang}: ${articles.length} návodů, ${media.videos.length} videí, ${(media.creators || []).length} tvůrců`);
}

// ---------- assety ----------
fs.mkdirSync(path.join(OUT, 'assets/fonts'), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'src/assets'))) fs.copyFileSync(path.join(ROOT, 'src/assets', f), path.join(OUT, 'assets', f));
const fontsDir = path.join(ROOT, 'node_modules/@fontsource/overpass/files');
for (const w of [400, 700, 900]) for (const sub of ['latin', 'latin-ext']) fs.copyFileSync(path.join(fontsDir, `overpass-${sub}-${w}-normal.woff2`), path.join(OUT, `assets/fonts/overpass-${sub}-${w}-normal.woff2`));

if (!PREVIEW) {
  const urls = pages.filter((x) => !x.noindex);
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map((x) => `<url><loc>${abs(x.pathName)}</loc><lastmod>${site.updated}</lastmod>${Object.entries(x.alt || {}).map(([l, u]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(u)}"/>`).join('')}</url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${abs('/sitemap.xml')}\n`);
  write('llms.txt', `# ${site.name}\n\n> Unofficial, verified GTA VI guides (released ${site.releaseDate}, PS5 and Xbox Series X|S). Languages: ${LANGS.join(', ')}. Updated ${site.updated}.\n\n${chapterIds.map((id) => `## ${CH[LANGS[0]][id][0]}\n${DB[LANGS[0]].byChapter[id].map((a) => `- [${a.title}](${abs(P(LANGS[0]).guide(a.slug))}): ${a.summary}`).join('\n')}`).join('\n\n')}\n`);
  write('.htaccess', `Options -Indexes\nErrorDocument 404 /404.html\nAddDefaultCharset UTF-8\nDirectoryIndex index.html\n<IfModule mod_rewrite.c>\nRewriteEngine On\nRewriteCond %{HTTPS} off\nRewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]\nRewriteCond %{HTTP_HOST} ^gta6fanpage\\.com$ [NC]\nRewriteRule ^ https://www.gta6fanpage.com%{REQUEST_URI} [L,R=301]\n</IfModule>\n<IfModule mod_expires.c>\nExpiresActive On\nExpiresByType font/woff2 "access plus 1 year"\nExpiresByType text/css "access plus 1 week"\nExpiresByType application/javascript "access plus 1 week"\n</IfModule>\n<IfModule mod_headers.c>\nHeader set X-Content-Type-Options nosniff\nHeader set Referrer-Policy strict-origin-when-cross-origin\n</IfModule>\n`);
  if (!process.env.VERCEL) fs.mkdirSync(path.join(OUT, 'api'), { recursive: true });
  if (!process.env.VERCEL) for (const f of fs.readdirSync(path.join(ROOT, 'server-php'))) if (f !== 'config.php') fs.copyFileSync(path.join(ROOT, 'server-php', f), path.join(OUT, 'api', f));
}
console.log(`OK ${PREVIEW ? 'preview' : 'dist'}: ${pages.length} stránek`);
