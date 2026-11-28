(() => {
  const S = window.SITE || { root: '/', preview: false, chat: '/api/chat.php' };
  const $ = (s, el = document) => el.querySelector(s);
  const norm = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const L = S.t || {};
  const url = (id) => S.guide + id + '/' + (S.preview ? 'index.html' : '');

  // ---------- index + hledání ----------
  let IDX = null;
  const STOP = new Set('a i v ve na je jak kde co se si to do z ze k ke o od po pro za u s by jsem jsi mam muzu lze the of and to in gta 6 vi'.split(' '));
  const load = () => IDX ? Promise.resolve(IDX) : fetch(S.root + 'assets/search-index.' + (S.lang || 'en') + '.json').then((r) => r.json()).then((d) => (IDX = d.map((a) => ({ ...a, nt: norm(a.t), ns: norm(a.s + ' ' + a.g + ' ' + a.c), nx: norm(a.x) }))));
  const terms = (q) => norm(q).split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w));
  function search(q, n = 8) {
    const ts = terms(q); if (!ts.length || !IDX) return [];
    return IDX.map((a) => {
      let sc = 0, hit = 0;
      for (const t of ts) {
        const stem = t.length > 5 ? t.slice(0, t.length - 2) : t; // hrubé české „kmenování“
        let h = 0;
        if (a.nt.includes(stem)) { sc += 10; h = 1; }
        if (a.ns.includes(stem)) { sc += 5; h = 1; }
        const m = a.nx.split(stem).length - 1; if (m) { sc += Math.min(m, 5); h = 1; }
        hit += h;
      }
      sc *= hit / ts.length; if (a.sp) sc *= 0.85;
      return { a, sc };
    }).filter((r) => r.sc > 0).sort((x, y) => y.sc - x.sc).slice(0, n).map((r) => r.a);
  }
  const mark = (txt, q) => { let h = esc(txt); for (const t of terms(q)) { const stem = t.length > 5 ? t.slice(0, -2) : t; const n = norm(h); let out = '', i = 0, k; while ((k = n.indexOf(stem, i)) > -1) { out += h.slice(i, k) + '<mark>' + h.slice(k, k + stem.length) + '</mark>'; i = k + stem.length; } h = out + h.slice(i); } return h; };
  function snippet(a, q) {
    const ts = terms(q); const n = a.nx; let k = -1;
    for (const t of ts) { k = n.indexOf(t.length > 5 ? t.slice(0, -2) : t); if (k > -1) break; }
    if (k < 0) return a.s;
    const st = Math.max(0, k - 70); return (st ? '…' : '') + a.x.slice(st, st + 220) + '…';
  }

  // ---------- paleta ----------
  const ov = $('[data-search]'); const inp = ov && $('input', ov); const res = ov && $('.palette__res', ov);
  let sel = 0, last = null;
  const render = () => {
    const q = inp.value; const r = search(q); sel = 0;
    res.innerHTML = q.trim() ? (r.length ? r.map((a, i) => `<li><a href="${url(a.id)}" role="option" aria-selected="${i === 0}"><b>${mark(a.t, q)}</b><small>${esc(a.c)}${a.sp ? ' · ' + esc(L.spoiler || 'spoiler') : ''} – ${mark(a.s, q)}</small></a></li>`).join('') : `<li><p style="padding:10px 12px;margin:0;color:var(--muted)">${esc(L.noResults || '')}</p></li>`) : '';
  };
  const openSearch = (q = '') => { last = document.activeElement; ov.hidden = false; inp.value = q; load().then(render); inp.focus(); };
  const closeAll = () => { document.querySelectorAll('.overlay').forEach((o) => (o.hidden = true)); last && last.focus && last.focus(); };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open-search],[data-q],[data-open-chat],[data-close],.vid__play,.spoiler__show');
    if (!t) { if (e.target.classList.contains('overlay')) closeAll(); return; }
    if (t.matches('[data-open-search]')) openSearch();
    else if (t.matches('[data-q]')) openSearch(t.dataset.q);
    else if (t.matches('[data-open-chat]')) openChat();
    else if (t.matches('[data-close]')) closeAll();
    else if (t.matches('.vid__play')) { const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + t.dataset.yt + '?autoplay=1'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = t.getAttribute('aria-label'); t.replaceWith(f); }
    else if (t.matches('.spoiler__show')) t.parentElement.classList.add('is-open');
  });
  if (inp) {
    inp.addEventListener('input', render);
    inp.addEventListener('keydown', (e) => {
      const items = [...res.querySelectorAll('a')];
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((a, i) => a.setAttribute('aria-selected', i === sel)); items[sel].scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'Enter' && items[sel]) { e.preventDefault(); location.href = items[sel].href; }
    });
  }
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    else if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    else if (e.key === 'Escape') closeAll();
  });

  // stránka /hledat/
  const sf = $('.sform');
  if (sf) {
    const out = $('.sresults'); const qi = $('input', sf);
    const run = () => load().then(() => { const q = qi.value; const r = search(q, 30); out.innerHTML = r.length ? r.map((a) => `<li><a href="${url(a.id)}"><b>${mark(a.t, q)}</b></a><br><small>${esc(a.c)}</small><p>${mark(snippet(a, q), q)}</p></li>`).join('') : (q ? '<li>' + esc(L.noResults || '') + '</li>' : ''); });
    qi.value = new URLSearchParams(location.search).get('q') || ''; run();
    sf.addEventListener('submit', (e) => { e.preventDefault(); run(); });
  }

  // ---------- chatbot ----------
  const cov = $('[data-chat]'); const log = cov && $('.chat__log', cov); const form = cov && $('.chat__form', cov);
  const history = [];
  function openChat() { last = document.activeElement; cov.hidden = false; load(); $('input', form).focus(); }
  const add = (cls, html) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  const links = (arr) => arr.length ? '<ul>' + arr.map((a) => `<li><a href="${url(a.id)}">${esc(a.t)}</a></li>`).join('') + '</ul>' : '';
  function localAnswer(q) {
    const r = search(q, 3);
    if (!r.length) return '<p>' + esc(L.none) + ' <a href="' + S.chapters + '">' + esc(L.chapters) + '</a>.</p>';
    const top = r[0];
    return `<p><strong>${esc(top.t)}</strong></p><p>${esc(snippet(top, q))}</p><p>${esc(L.more)}</p>${links(r)}`;
  }
  if (form) form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = form.q.value.trim(); if (!q) return; form.q.value = '';
    add('msg--me', esc(q)); const wait = add('msg--bot msg--typing', '<p>' + esc(L.searching) + '</p>');
    await load();
    const ctx = search(q, 5);
    let html = null;
    if (!S.preview) {
      try {
        const r = await fetch(S.chat, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, lang: S.lang, history: history.slice(-6), ctx: ctx.map((a) => ({ id: a.id, t: a.t, x: a.x.slice(0, 2500) })) }) });
        if (r.ok) { const j = await r.json(); if (j.answer) { html = j.answer.split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('') + (ctx.length ? '<p>' + esc(L.sources) + '</p>' + links(ctx.slice(0, 3)) : ''); history.push({ role: 'user', content: q }, { role: 'assistant', content: j.answer }); } }
      } catch (err) { /* spadne na lokální odpověď */ }
    }
    wait.classList.remove('msg--typing'); wait.innerHTML = html || localAnswer(q);
    log.scrollTop = log.scrollHeight;
  });
})();
