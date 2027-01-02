(() => {
  'use strict';
  const S = window.SITE || {}; const T = S.t || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const norm = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  // postup příběhem: 0 = skrýt vše … 1–5 = kapitola … 6 = dohráno (starší přepínač „spoilers“ = 6)
  const getProg = () => { let p = store.get('prog', null); if (p == null) p = store.get('spoilers', false) ? 6 : 0; return Math.max(0, Math.min(6, +p || 0)); };
  const toast = (msg) => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 1800); };
  // Náklon telefonu pro 3D prvky. Android/ostatní: posluchač hned. iOS 13+ vyžaduje svolení z gesta uživatele, proto
  // jedno malé tlačítko „Zapnout náklon“ (jen na dotykových zařízeních a jen kde je nějaký 3D prvek). Volbu si pamatujeme:
  // po povolení stačí příště první dotyk (iOS se už neptá), po zavření se tlačítko neukáže.
  const G6T = (() => {
    const ok = 'DeviceOrientationEvent' in window; const ios = ok && typeof DeviceOrientationEvent.requestPermission === 'function';
    const q = []; let granted = !ios, btn = null, offered = false;
    const attach = () => { granted = true; q.splice(0).forEach((fn) => addEventListener('deviceorientation', fn, { passive: true })); if (btn) { btn.remove(); btn = null; } };
    const ask = () => DeviceOrientationEvent.requestPermission().then((r) => { if (r === 'granted') { store.set('tilt:ios', 'yes'); attach(); } else { store.set('tilt:ios', 'no'); if (btn) { btn.remove(); btn = null; } } }).catch(() => {});
    const offer = () => {
      if (offered) return; offered = true; const pref = store.get('tilt:ios', ''); if (pref === 'no' || !matchMedia('(pointer: coarse)').matches) return;
      if (pref === 'yes') { addEventListener('touchend', ask, { once: true, passive: true }); return; }
      if (!S.tilt) return; try { if (sessionStorage.getItem('tilt:seen')) return; } catch {}
      // nenabízet hned přes úvodní obsah: až po prvním odrolování, jednou za návštěvu, samo zmizí po 12 s
      const show = () => { if (granted || scrollY < innerHeight * 0.5) return; removeEventListener('scroll', show); try { sessionStorage.setItem('tilt:seen', '1'); } catch {} build(); setTimeout(() => { if (btn) { btn.remove(); btn = null; } }, 12000); };
      addEventListener('scroll', show, { passive: true });
    };
    const build = () => { btn = document.createElement('div'); btn.className = 'tiltask';
      btn.innerHTML = `<button type="button" class="tiltask__on">📱 ${esc(S.tilt.on)}</button><button type="button" class="tiltask__x" aria-label="${esc(S.tilt.no)}">×</button>`;
      btn.querySelector('.tiltask__on').addEventListener('click', ask); btn.querySelector('.tiltask__x').addEventListener('click', () => { store.set('tilt:ios', 'no'); btn.remove(); btn = null; });
      document.body.appendChild(btn);
    };
    return { ok, on(fn) { if (!ok) return; if (granted) addEventListener('deviceorientation', fn, { passive: true }); else { q.push(fn); offer(); } } };
  })();
  window.G6T = G6T; // sdílené s líně načítanými skripty (wvar.js)
  const href = (p) => S.root + p.replace(/^\//, '') + (S.preview && p.endsWith('/') ? 'index.html' : '');

  // ---------- motiv ----------
  const applyTheme = (t) => { document.documentElement.dataset.theme = t; };
  applyTheme(store.get('theme', 'dark'));
  $$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => { const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; applyTheme(t); store.set('theme', t); }));

  // počet dní od vydání (aby nezastaral mezi sestaveními)
  $$('[data-since]').forEach((el) => { try { const d = Math.max(0, Math.floor((Date.now() - new Date(el.dataset.since + 'T12:00:00')) / 864e5)); const f = JSON.parse(el.dataset.forms); el.textContent = (d === 1 ? f[0] : d >= 2 && d <= 4 ? f[1] : f[2]).replace('{n}', d); } catch {} });

  // ---------- hlavička, menu ----------
  const top = $('.top');
  if (top && document.body.classList.contains('home')) { const on = () => top.classList.toggle('is-solid', scrollY > 40); on(); addEventListener('scroll', on, { passive: true }); }
  $$('.mnav__btn[aria-haspopup]').forEach((b) => b.addEventListener('click', (e) => { const it = b.parentElement; const open = !it.classList.contains('is-open'); $$('.mnav__item.is-open').forEach((x) => x.classList.remove('is-open')); it.classList.toggle('is-open', open); b.setAttribute('aria-expanded', open); e.stopPropagation(); }));
  document.addEventListener('click', () => $$('.mnav__item.is-open').forEach((x) => x.classList.remove('is-open')));
  const drawer = $('.drawer');
  $$('[data-drawer]').forEach((b) => b.addEventListener('click', () => { const o = !drawer.classList.contains('is-open'); drawer.classList.toggle('is-open', o); document.body.style.overflow = o ? 'hidden' : ''; }));

  // ---------- odhalování při scrollu ----------
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.reveal').forEach((el) => io.observe(el)); } else $$('.reveal').forEach((el) => el.classList.add('is-in'));

  // ---------- vyhledávání ----------
  let IDX = null, VOCAB = null;
  const STOP = new Set('a an the of in on to for and or is are how what where why when do does can i my me v ve na je jak kde co se si to do z ze k ke o od po pro za u s by mam muzu lze gta 6 vi'.split(' '));
  const tokens = (q) => norm(q).split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w));
  const lev = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
  let LP = null; // jeden společný požadavek na index (předehřátí + otevření hledání)
  const load = () => IDX ? Promise.resolve(IDX) : LP || (LP = fetch(S.root + 'assets/search-' + S.lang + '.json').then((r) => r.json()).then((d) => { IDX = d.map((x) => ({ ...x, nt: norm(x.t), nk: norm((x.k || '') + ' ' + (x.s || '')), nx: norm(x.x || '') })); VOCAB = new Set(); IDX.forEach((x) => (x.nt + ' ' + x.nk).split(/[^a-z0-9]+/).forEach((w) => w.length > 3 && VOCAB.add(w))); return IDX; }).catch((e) => { LP = null; throw e; }));
  // předehřátí indexu, když uživatel míří na hledání
  $$('[data-open-search],[data-open-chat]').forEach((b) => ['pointerenter', 'focus', 'touchstart'].forEach((ev) => b.addEventListener(ev, () => load().catch(() => {}), { once: true, passive: true })));
  function expand(ts) { // tolerance překlepů: nahradí neznámá slova nejbližším ze slovníku
    let fixed = false; const out = ts.map((t) => { if (t.length < 4 || !VOCAB || VOCAB.has(t) || [...VOCAB].some((v) => v.startsWith(t))) return t; let best = null, bd = 3; for (const v of VOCAB) { const d = lev(t, v); if (d < bd) { bd = d; best = v; if (d === 1) break; } } if (best && bd <= (t.length > 6 ? 2 : 1)) { fixed = true; return best; } return t; });
    return { out, fixed };
  }
  function search(q, type, n = 30) {
    if (!IDX) return { res: [], fix: null };
    let ts = tokens(q); if (!ts.length) return { res: [], fix: null };
    const { out, fixed } = expand(ts); ts = out;
    const res = [];
    for (const x of IDX) {
      if (type && type !== 'all' && x.y !== type) continue;
      let sc = 0, hit = 0;
      for (const t of ts) {
        const st = t.length > 5 ? t.slice(0, -1) : t; let h = 0;
        if (x.nt === norm(q)) sc += 40;
        if (x.nt.startsWith(st)) { sc += 16; h = 1; } else if (x.nt.includes(st)) { sc += 11; h = 1; }
        if (x.nk.includes(st)) { sc += 5; h = 1; }
        if (!h && x.nx.includes(st)) { sc += 2; h = 1; }
        hit += h;
      }
      if (!hit) continue;
      sc *= (hit / ts.length) ** 2; sc *= x.w || 1; if (x.sp && x.sp > getProg()) sc *= 0.6;
      res.push({ x, sc });
    }
    res.sort((a, b) => b.sc - a.sc);
    return { res: res.slice(0, n).map((r) => r.x), fix: fixed ? ts.join(' ') : null };
  }
  const mark = (txt, q) => { let h = esc(txt); const ts = tokens(q).filter((t) => t.length > 1).map((t) => t.length > 5 ? t.slice(0, -1) : t); if (!ts.length) return h; const n = norm(h); const spans = []; ts.forEach((t) => { let i = 0, k; while ((k = n.indexOf(t, i)) > -1) { spans.push([k, k + t.length]); i = k + t.length; } }); spans.sort((a, b) => a[0] - b[0]); let o = '', p = 0; for (const [a, b] of spans) { if (a < p) continue; o += h.slice(p, a) + '<mark>' + h.slice(a, b) + '</mark>'; p = b; } return o + h.slice(p); };
  const TY = (T.types || {});
  const ov = $('[data-search]'); const inp = ov && $('input', ov); const resEl = ov && $('.palette__res', ov);
  let sel = 0, curType = 'all', lastFocus = null;
  function renderRes() {
    const q = inp.value.trim();
    if (!q) {
      const rec = store.get('recent', []);
      resEl.innerHTML = (rec.length ? `<li class="grp">${esc(T.recent || '')}</li>` + rec.slice(0, 5).map((r) => `<li><a href="#" data-q="${esc(r)}"><span class="ty">↺</span><b>${esc(r)}</b></a></li>`).join('') : '') + `<li class="grp">${esc(T.popular || '')}</li>` + (S.popular || []).map((r) => `<li><a href="#" data-q="${esc(r)}"><span class="ty">★</span><b>${esc(r)}</b></a></li>`).join('');
      sel = -1; return;
    }
    const { res, fix } = search(q, curType);
    sel = 0;
    resEl.innerHTML = (fix ? `<li class="grp">${esc(T.didYouMean || '')}: <a href="#" data-q="${esc(fix)}">${esc(fix)}</a></li>` : '') + (res.length ? res.map((x, i) => `<li><a href="${href(x.u)}" aria-selected="${i === 0}"><span class="ty">${esc(TY[x.y] || x.y)}</span><b>${mark(x.t, fix || q)}</b><small>${esc(x.c || '')}${x.c && x.s ? ' · ' : ''}${mark((x.s || '').slice(0, 140), fix || q)}</small></a></li>`).join('') : `<li><p style="padding:14px;margin:0;color:var(--ink-3)">${esc(T.noResults || '')}</p></li>`);
  }
  function openSearch(q = '') { if (!ov) return; lastFocus = document.activeElement; ov.hidden = false; inp.value = q; document.body.style.overflow = 'hidden'; load().then(renderRes); renderRes(); setTimeout(() => inp.focus(), 10); }
  function closeOverlays() { $$('.overlay').forEach((o) => (o.hidden = true)); document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
  if (inp) {
    inp.addEventListener('input', renderRes);
    inp.addEventListener('keydown', (e) => {
      const items = $$('li>a[aria-selected], li>a', resEl).filter((a) => a.getAttribute('href') !== '#');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((a, i) => a.setAttribute('aria-selected', i === sel)); items[sel].scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'Enter') { const a = items[Math.max(sel, 0)]; if (a) { e.preventDefault(); const r = store.get('recent', []).filter((x) => x !== inp.value.trim()); r.unshift(inp.value.trim()); store.set('recent', r.slice(0, 8)); location.href = a.href; } }
    });
    $$('.palette__types .chip', ov).forEach((c) => c.addEventListener('click', () => { curType = c.dataset.type; $$('.palette__types .chip', ov).forEach((x) => x.setAttribute('aria-pressed', x === c)); renderRes(); inp.focus(); }));
    resEl.addEventListener('click', (e) => { const a = e.target.closest('a[data-q]'); if (a) { e.preventDefault(); inp.value = a.dataset.q; renderRes(); inp.focus(); } else if (e.target.closest('a')) { const r = store.get('recent', []).filter((x) => x !== inp.value.trim()); if (inp.value.trim()) { r.unshift(inp.value.trim()); store.set('recent', r.slice(0, 8)); } } });
  }
  // hero: střídající se nápověda
  const ph = $('.bigsearch__ph');
  if (ph && S.types && !matchMedia('(prefers-reduced-motion: reduce)').matches) { let i = 0; setInterval(() => { i = (i + 1) % S.types.length; ph.style.opacity = 0; setTimeout(() => { ph.textContent = S.types[i]; ph.style.opacity = 1; }, 250); }, 2600); ph.style.transition = 'opacity .25s'; }
  // stránka /search/
  const sp = $('.spage');
  if (sp) { const qi = $('input', sp), out = $('.spage__res', sp); const run = () => load().then(() => { const q = qi.value; const { res, fix } = search(q, 'all', 60); out.innerHTML = (fix ? `<p>${esc(T.didYouMean)}: <b>${esc(fix)}</b></p>` : '') + (res.length ? res.map((x) => `<a class="g" href="${href(x.u)}"><span class="g__meta"><span class="badge b-kind">${esc(TY[x.y] || x.y)}</span>${esc(x.c || '')}</span><span class="g__t">${mark(x.t, fix || q)}</span><span class="g__s">${mark((x.s || '').slice(0, 180), fix || q)}</span></a>`).join('') : (q ? `<p class="empty">${esc(T.noResults)}</p>` : '')); }); qi.value = new URLSearchParams(location.search).get('q') || ''; run(); qi.addEventListener('input', run); $('form', sp).addEventListener('submit', (e) => { e.preventDefault(); run(); }); }

  // ---------- chatbot ----------
  const cov = $('[data-chat]'); const log = cov && $('.chat__log', cov); const form = cov && $('.chat__form', cov); const hist = [];
  function openChat(q) { if (!cov) return; lastFocus = document.activeElement; cov.hidden = false; load(); const i = $('input', form); if (q) { i.value = q; form.requestSubmit(); } else setTimeout(() => i.focus(), 10); }
  const addMsg = (cls, html) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  const linkList = (arr) => arr.length ? '<ul>' + arr.map((x) => `<li><a href="${href(x.u)}">${esc(x.t)}</a></li>`).join('') + '</ul>' : '';
  if (form) form.addEventListener('submit', async (e) => {
    e.preventDefault(); const q = form.q.value.trim(); if (!q) return; form.q.value = '';
    addMsg('msg--me', esc(q)); const w = addMsg('msg--bot msg--typing', `<p>${esc(T.searching)}</p>`); await load();
    const ctx = search(q, 'all', 5).res; let html = null;
    if (!S.preview) { try { const r = await fetch(S.chat, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q, lang: S.lang, history: hist.slice(-6) }) }); if (r.ok) { const j = await r.json(); if (j.answer) { html = j.answer.split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('') + (ctx.length ? `<p>${esc(T.sources)}</p>` + linkList(ctx.slice(0, 3)) : ''); hist.push({ role: 'user', content: q }, { role: 'assistant', content: j.answer }); } } } catch {} }
    if (!html) html = ctx.length ? `<p><strong>${esc(ctx[0].t)}</strong></p><p>${esc((ctx[0].s || '').slice(0, 260))}</p><p>${esc(T.more)}</p>${linkList(ctx.slice(0, 4))}` : `<p>${esc(T.none)} <a href="${href(S.guidesPath)}">${esc(T.chapters)}</a>.</p>`;
    w.classList.remove('msg--typing'); w.innerHTML = html; log.scrollTop = log.scrollHeight;
  });

  // ---------- globální kliknutí ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open-search],[data-open-chat],[data-close],.vid__play[data-yt],.spoiler-gate button,[data-share],[data-copy],[data-ask]');
    if (!t) { if (e.target.classList && e.target.classList.contains('overlay')) closeOverlays(); return; }
    if (t.matches('[data-open-search]')) { e.preventDefault(); openSearch(t.dataset.q || ''); }
    else if (t.matches('[data-open-chat]')) openChat();
    else if (t.matches('[data-ask]')) openChat(t.dataset.ask);
    else if (t.matches('[data-close]')) closeOverlays();
    else if (t.matches('.vid__play[data-yt]')) { const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + t.dataset.yt + '?autoplay=1&rel=0'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = t.getAttribute('aria-label') || 'Video'; t.replaceWith(f); }
    else if (t.matches('.spoiler-gate button')) { if (t.dataset.spSet) setProg(Math.max(getProg(), +t.dataset.spSet)); t.closest('.spoiler-wrap').classList.add('is-open'); }
    else if (t.matches('[data-copy]')) { navigator.clipboard?.writeText(location.href.split('#')[0]).then(() => toast(T.copied || 'Copied')).catch(() => {}); }
    else if (t.matches('[data-share]') && navigator.share) { e.preventDefault(); navigator.share({ title: document.title, url: location.href }).catch(() => {}); }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    else if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    else if (e.key === 'Escape') closeOverlays();
  });

  // ---------- spoilery v seznamech ----------
  const applySp = () => { const p = getProg(); document.documentElement.classList.toggle('show-spoilers', p >= 6); $$('[data-sp-prog]').forEach((x) => (x.value = String(p))); $$('[data-spoiler-toggle]').forEach((i) => (i.checked = p >= 6)); $$('[data-sp]').forEach((el) => { const hide = +el.dataset.sp > p; el.classList.toggle('sp-hidden', hide); if (!hide) el.classList.remove('sp-peek'); }); $$('.spoiler-wrap[data-sp-ch]').forEach((w) => { if (+w.dataset.spCh <= p) w.classList.add('is-open'); }); };
  function setProg(p) { store.set('prog', p); store.set('spoilers', p >= 6); applySp(); }
  $$('[data-sp-prog]').forEach((x) => x.addEventListener('change', () => setProg(+x.value)));
  $$('[data-spoiler-toggle]').forEach((i) => i.addEventListener('change', () => setProg(i.checked ? 6 : 0)));
  applySp();
  // rozmazaná položka: první klik/Enter jen odkryje, druhý teprve otevře odkaz
  const peek = (e) => { const r = e.target.closest && e.target.closest('.sp-hidden:not(.sp-peek)'); if (!r || e.target.closest('input,label,button,select')) return; e.preventDefault(); e.stopPropagation(); r.classList.add('sp-peek'); };
  document.addEventListener('click', peek, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter') peek(e); }, true);

  // ---------- filtry a řazení tabulek/seznamů ----------
  $$('[data-filterable]').forEach((root) => {
    const rows = $$('[data-row]', root); const q = $('[data-f-q]', root); const sels = $$('[data-f]', root); const chips = $$('[data-f-chip]', root); const cnt = $('[data-count]', root);
    let chipVal = {};
    const run = () => {
      const qs = norm(q ? q.value : ''); let n = 0;
      rows.forEach((r) => {
        let ok = !qs || norm(r.dataset.text || r.textContent).includes(qs);
        sels.forEach((s) => { if (s.value && ok) ok = (r.dataset[s.dataset.f] || '').split(' ').includes(s.value); });
        Object.entries(chipVal).forEach(([k, v]) => { if (v && ok) ok = (r.dataset[k] || '').split(' ').includes(v); });
        r.hidden = !ok; if (ok) n++;
      });
      if (cnt) cnt.textContent = (S.t.results || ((x) => x))(n);
    };
    S.t.results = (n) => (S.resultsTpl || '{n}').replace('{n}', n);
    q && q.addEventListener('input', run); sels.forEach((s) => s.addEventListener('change', run));
    chips.forEach((c) => c.addEventListener('click', () => { const k = c.dataset.fChip, v = c.dataset.v; chipVal[k] = chipVal[k] === v ? '' : v; chips.filter((x) => x.dataset.fChip === k).forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === chipVal[k])); run(); }));
    $$('[data-f-reset]', root).forEach((b) => b.addEventListener('click', () => { if (q) q.value = ''; sels.forEach((s) => (s.value = '')); chipVal = {}; chips.forEach((x) => x.setAttribute('aria-pressed', 'false')); run(); }));
    run();
  });
  $$('table[data-sortable]').forEach((tbl) => {
    $$('th[data-sort]', tbl).forEach((th, i) => th.addEventListener('click', () => {
      const idx = [...th.parentElement.children].indexOf(th); const num = th.dataset.sort === 'num'; const asc = th.getAttribute('aria-sort') !== 'ascending' ? (num ? false : true) : false;
      const dir = th.getAttribute('aria-sort') === (num ? 'descending' : 'ascending') ? (num ? 'ascending' : 'descending') : (num ? 'descending' : 'ascending');
      $$('th', tbl).forEach((x) => x.removeAttribute('aria-sort')); th.setAttribute('aria-sort', dir);
      const tb = tbl.tBodies[0]; const rs = [...tb.rows];
      rs.sort((a, b) => { const x = a.cells[idx].dataset.v ?? a.cells[idx].textContent, y = b.cells[idx].dataset.v ?? b.cells[idx].textContent; let c = num ? (parseFloat(x) || -1) - (parseFloat(y) || -1) : x.localeCompare(y, S.lang); return dir === 'ascending' ? c : -c; });
      rs.forEach((r) => tb.appendChild(r)); void asc;
    }));
  });

  // ---------- porovnání ----------
  const tray = $('.cmptray');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cmpGet = () => store.get('cmp', []);
  const cmpSync = () => { const c = cmpGet(); $$('[data-cmp]').forEach((b) => { const on = c.includes(b.dataset.cmp); b.setAttribute('aria-pressed', on); b.textContent = on ? (S.t.cmpRemove || '−') : (S.t.cmpAdd || '+'); }); if (tray) { tray.hidden = !c.length; const n = $('b', tray); if (n) n.textContent = c.length; } };
  $$('[data-cmp]').forEach((b) => b.addEventListener('click', () => { let c = cmpGet(); const id = b.dataset.cmp; const type = id.split(':')[0]; c = c.filter((x) => x.split(':')[0] === type); c = c.includes(id) ? c.filter((x) => x !== id) : [...c, id].slice(-3); store.set('cmp', c); cmpSync(); }));
  cmpSync();
  const cmpRoot = $('[data-compare]');
  if (cmpRoot && window.CMPDATA) {
    const D = window.CMPDATA, C3 = S.t.cmp3d || {};
    // ?c=vehicle:a,vehicle:b – sdílený odkaz má přednost před uloženým výběrem
    const fromUrl = (new URLSearchParams(location.search).get('c') || '').split(',').filter((k) => D[k]).slice(0, 3);
    let keysSel = fromUrl.length ? fromUrl : cmpGet().filter((k) => D[k]); let demo = false;
    if (!keysSel.length) { demo = true; keysSel = Object.values(D).filter((x) => x.key.startsWith('vehicle:') && x.stats.speed != null).sort((x, y) => { const n = (z) => Object.values(z.stats).filter((v) => v != null).length; return n(y) - n(x) || y.stats.speed - x.stats.speed; }).slice(0, 3).map((x) => x.key); }
    const c = keysSel.map((k) => D[k]);
    if (!c.length) cmpRoot.innerHTML = `<p class="empty">${esc(S.t.cmpEmpty || '')}</p>`;
    else { const keys = [...new Set(c.flatMap((x) => Object.keys(x.stats)))].filter((k) => c.some((x) => x.stats[k] != null)); const max = Object.fromEntries(keys.map((k) => [k, Math.max(...c.map((x) => x.stats[k] ?? 0))]));
      const sn = (k) => (S.statNames || {})[k] || k; const COL = ['#FF3E9A', '#2EE6D6', '#FFD36E'];
      const summary = c.map((x) => `${x.name}: ${keys.map((k) => `${sn(k)} ${x.stats[k] ?? '–'}`).join(', ')}`).join('; ');
      const chart = `<figure class="c3d" role="img" aria-label="${esc((C3.chart || '') + ' – ' + summary)}"><div class="c3d__view"><div class="c3d__stage">${keys.map((k) => `<div class="c3d__grp">${c.map((x, i) => { const v = x.stats[k]; return `<div class="c3d__p" style="--h:${v == null ? 0 : v * 10};--c:${COL[i]}"><i class="f"><b>${v == null ? '–' : v}</b></i><i class="s"></i><i class="t"></i></div>`; }).join('')}<span class="c3d__lbl">${esc(sn(k))}</span></div>`).join('')}<div class="c3d__floor"></div></div></div>
<figcaption class="c3d__leg">${c.map((x, i) => `<span><i style="background:${COL[i]}"></i>${esc(x.name)}</span>`).join('')}<small>${esc(C3.hint || '')}</small></figcaption></figure>`;
      cmpRoot.innerHTML = `${demo ? `<p class="c3d__demo">${esc(C3.demo || S.t.cmpEmpty || '')}</p>` : ''}${chart}<p class="c3d__share"><button class="btn btn--ghost btn--sm" type="button" data-cmp-share>🔗 ${esc(C3.share || 'Link')}</button>${(() => { const r = c.filter((x) => x.key.startsWith('vehicle:') && x.stats.speed != null && x.stats.acceleration != null); return r.length >= 2 && T.race ? ` <a class="btn btn--ghost btn--sm" href="${href(T.race.u)}?r=${r.slice(0, 4).map((x) => encodeURIComponent(x.key.slice(8))).join(',')}#race">🏁 ${esc(T.race.l)}</a>` : ''; })()}</p><div class="cmpgrid">${c.map((x, i) => `<div class="ent__card" style="border-top:3px solid ${COL[i]}"><a href="${href(x.u)}"><b style="font-size:20px">${esc(x.name)}</b></a><p style="margin:2px 0 12px;color:var(--ink-3)">${esc(x.sub || '')}</p>${keys.map((k) => { const v = x.stats[k]; return `<div class="statrow"><span>${esc(sn(k))}</span><i style="--v:${v == null ? 0 : v * 10}%"></i><b${v != null && v === max[k] && c.length > 1 ? ' style="color:var(--gulf)"' : ''}>${v == null ? '–' : v}</b></div>`; }).join('')}${demo ? '' : `<button class="btn btn--ghost btn--sm" data-cmp-rm="${esc(x.key)}">${esc(S.t.cmpRemove || 'Remove')}</button>`}</div>`).join('')}</div>`;
      $$('[data-cmp-rm]', cmpRoot).forEach((b) => b.addEventListener('click', () => { store.set('cmp', cmpGet().filter((k) => k !== b.dataset.cmpRm)); location.replace(location.pathname); }));
      $('[data-cmp-share]', cmpRoot)?.addEventListener('click', () => { const u = location.origin + location.pathname + '?c=' + keysSel.join(','); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast(T.copied || 'Copied'), () => prompt('', u)); });
      // 3D: růst sloupců po zobrazení, otáčení myší a náklonem telefonu
      c3dLive($('.c3d', cmpRoot));
    }
  }

  // 3D sloupce (CSS): růst po zobrazení, otáčení myší a náklonem telefonu (Android); s reduced-motion jen statický stav
  function c3dLive(fig) {
    if (!fig) return; const stg = $('.c3d__stage', fig);
    const grow = () => requestAnimationFrame(() => fig.classList.add('is-in'));
    if (RM || !('IntersectionObserver' in window)) { fig.classList.add('is-in'); } else { const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { grow(); io.disconnect(); } }); io.observe(fig); }
    if (RM) return;
    let raf = 0; const turn = (x, y) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { stg.style.setProperty('--ry', (-24 + x * 22).toFixed(1) + 'deg'); stg.style.setProperty('--rx', (-16 - y * 10).toFixed(1) + 'deg'); }); };
    fig.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = fig.getBoundingClientRect(); turn((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
    fig.addEventListener('pointerleave', () => turn(0, 0));
    if (matchMedia('(pointer: coarse)').matches && G6T.ok) { let g0 = null; G6T.on((e) => { if (e.gamma == null) return; if (g0 == null) g0 = e.gamma; turn(Math.max(-1, Math.min(1, (e.gamma - g0) / 25)), 0); }); }
  }
  $$('.c3d[data-c3d]').forEach(c3dLive);

  // ---------- trackery ----------
  const trk = store.get('trk', {});
  const trkSave = () => store.set('trk', trk);
  // jednotky postupu: zaškrtávátko = 0/1, počítadlo (sběratelské) = n/max
  const units = (el) => (el.matches('[data-trk-n]') ? [Math.min(+trk[el.dataset.trkN] || 0, +el.dataset.max), +el.dataset.max] : [el.checked ? 1 : 0, 1]);
  const trkUpdate = () => { $$('[data-trk-group]').forEach((g) => { const k = g.dataset.trkGroup; let done = 0, tot = 0; const seen = new Set(); $$(`[data-trk^="${k}:"],[data-trk-n^="${k}:"]`).forEach((el) => { const id = el.dataset.trk || el.dataset.trkN; if (seen.has(id)) return; seen.add(id); const [d, n] = units(el); done += d; tot += n; }); const ring = $('.ring', g); const p = tot ? Math.round((done / tot) * 100) : 0; if (ring) { ring.style.setProperty('--p', p); $('span', ring).textContent = p + '%'; } const txt = $('[data-trk-txt]', g); if (txt) txt.textContent = (S.progressTpl || '{a}/{b}').replace('{a}', done).replace('{b}', tot); }); };
  $$('[data-trk]').forEach((c) => { c.checked = !!trk[c.dataset.trk]; c.closest('tr')?.classList.toggle('is-done', c.checked); c.addEventListener('change', () => { if (c.checked) trk[c.dataset.trk] = 1; else delete trk[c.dataset.trk]; trkSave(); $$('[data-trk]').forEach((o) => { if (o.dataset.trk === c.dataset.trk) { o.checked = c.checked; o.closest('tr')?.classList.toggle('is-done', c.checked); } }); trkUpdate(); }); });
  // Varianty zbraní ↔ nalezená místa mapy (hlavní profil „map:found“): místo s nalezeným špendlíkem odškrtne své varianty,
  // odškrtnutí všech variant na místě označí špendlík na mapě jako nalezený (a zrušení ho vrátí).
  const wvEls = $$('[data-trk^="wvars:"][data-mi]');
  if (wvEls.length) {
    const mf = store.get('map:found', {}) || {}; let ch = false;
    wvEls.forEach((c) => { if (mf[c.dataset.mi] && !trk[c.dataset.trk]) { trk[c.dataset.trk] = 1; ch = true; } if (trk[c.dataset.trk]) { c.checked = true; c.closest('.wvc')?.classList.add('is-done'); } });
    if (ch) { trkSave(); trkUpdate(); }
    wvEls.forEach((c) => c.addEventListener('change', () => { const ids = [c.dataset.trk, ...(c.dataset.mates || '').split(' ').filter(Boolean).map((x) => 'wvars:' + x)]; const f = store.get('map:found', {}) || {}; if (ids.every((k) => trk[k])) f[c.dataset.mi] = 1; else delete f[c.dataset.mi]; store.set('map:found', f); }));
  }
  $$('[data-trk-n]').forEach((st) => { const k = st.dataset.trkN, max = +st.dataset.max, inp = $('input', st); const put = (v) => { v = Math.max(0, Math.min(max, Math.round(+v || 0))); if (v) trk[k] = v; else delete trk[k]; trkSave(); st._paint(); trkUpdate(); }; st._paint = () => { const v = Math.min(+trk[k] || 0, max); inp.value = v; st.classList.toggle('is-full', v >= max); st.closest('tr')?.classList.toggle('is-done', v >= max); }; st._paint(); st.addEventListener('click', (e) => { const b = e.target.closest('button[data-d]'); if (b) put((+trk[k] || 0) + +b.dataset.d); }); inp.addEventListener('change', () => put(inp.value)); inp.addEventListener('focus', () => inp.select()); });
  trkUpdate();
  $$('[data-trk-reset]').forEach((b) => { let armed = false; b.addEventListener('click', () => { if (!armed) { armed = true; const o = b.textContent; b.textContent = S.t.resetConfirm || 'Confirm'; setTimeout(() => { armed = false; b.textContent = o; }, 3000); return; } const k = b.dataset.trkReset; Object.keys(trk).forEach((x) => (!k || x.startsWith(k + ':')) && delete trk[x]); trkSave(); $$('[data-trk]').forEach((c) => { if (!k || c.dataset.trk.startsWith(k + ':')) { c.checked = false; c.closest('tr')?.classList.remove('is-done'); } }); $$('[data-trk-n]').forEach((st) => st._paint && st._paint()); trkUpdate(); }); });
  // přehled postupu
  $$('[data-trk-summary]').forEach((el) => { const k = el.dataset.trkSummary; const total = +el.dataset.total || 0; const done = Math.min(total, Object.entries(trk).filter(([x]) => x.startsWith(k + ':')).reduce((n, [, v]) => n + (+v || 1), 0)); const p = total ? Math.round(done / total * 100) : 0; const ring = $('.ring', el); if (ring) { ring.style.setProperty('--p', p); $('span', ring).textContent = p + '%'; } const t = $('[data-trk-txt]', el); if (t) t.textContent = (S.progressTpl || '{a}/{b}').replace('{a}', done).replace('{b}', total); });

  // rozbalení řádku tabulky (peníze za hodinu)
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-expand]'); if (!b) return; const r = b.closest('tr,[data-row]'); const open = r.classList.toggle('is-open'); b.dataset.more ||= b.textContent; b.textContent = open ? b.dataset.less : b.dataset.more; b.setAttribute('aria-expanded', open); });

  // ---------- kvíz: jaká postava jsi ----------
  const pz = $('[data-persona]');
  if (pz && window.PERSONA) {
    const PZ = window.PERSONA, L = PZ.t || {}; let i = 0, pts = {};
    const start = () => { i = 0; pts = {}; history.replaceState(null, '', location.pathname + location.search); ask(); };
    const show = (id) => { const c = PZ.chars[id]; if (!c) return; const url = location.href.split('#')[0] + '#r=' + id;
      pz.innerHTML = `<p class="persona__k">${esc(L.result)}</p><div class="persona__res"><span class="avatar">${esc(c.ini)}</span><div><h2>${esc(c.name)}</h2><small>${esc(c.role)}</small></div></div><p class="persona__bio">${esc(c.bio)}</p><p class="persona__acts"><a class="btn btn--hot" href="${c.url}">${esc(L.read)}</a><button class="btn btn--ghost" type="button" data-p-share>${esc(L.share)}</button><button class="btn btn--ghost" type="button" data-p-again>${esc(L.again)}</button></p>`;
      $('[data-p-share]', pz).onclick = () => { const d = { title: document.title, text: L.result + ' ' + c.name, url }; if (navigator.share) navigator.share(d).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => toast(T.copied || 'Copied')); };
      $('[data-p-again]', pz).onclick = start; $('h2', pz).setAttribute('tabindex', '-1'); $('h2', pz).focus({ preventScroll: true }); };
    const ask = () => { if (i >= PZ.q.length) { const best = Object.keys(PZ.chars).sort((a, b) => (pts[b] || 0) - (pts[a] || 0))[0]; history.replaceState(null, '', '#r=' + best); return show(best); }
      const it = PZ.q[i];
      pz.innerHTML = `<div class="quiz__bar"><i style="width:${(i / PZ.q.length) * 100}%"></i></div><p style="margin:12px 0 0;color:var(--ink-3);font-size:14px">${i + 1} / ${PZ.q.length}</p><p class="quiz__q">${esc(it.q)}</p><div class="quiz__opts">${it.o.map((o, k) => `<button type="button" data-k="${k}">${esc(o[0])}</button>`).join('')}</div>`;
      $$('.quiz__opts button', pz).forEach((b) => (b.onclick = () => { Object.entries(it.o[+b.dataset.k][1]).forEach(([id, n]) => (pts[id] = (pts[id] || 0) + n)); i++; ask(); }));
      $('.quiz__opts button', pz)?.focus({ preventScroll: true }); };
    $('[data-p-start]', pz)?.addEventListener('click', start);
    const fromHash = () => { const m = location.hash.match(/^#r=([a-z0-9-]+)/); if (m && PZ.chars[m[1]]) show(m[1]); }; fromHash(); addEventListener('hashchange', fromHash);
  }

  // ---------- obsah článku + průběh čtení ----------
  const toc = $('.toc');
  if (toc) { const links = $$('a', toc); const heads = links.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean); const on = () => { let cur = heads[0]; heads.forEach((h) => { if (h.getBoundingClientRect().top < 140) cur = h; }); links.forEach((a) => a.classList.toggle('is-active', cur && a.hash === '#' + cur.id)); }; addEventListener('scroll', on, { passive: true }); on(); }
  const prog = $('.progress');
  if (prog) { const art = $('.prose'); const on = () => { const r = art.getBoundingClientRect(); const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); prog.style.width = (p * 100).toFixed(1) + '%'; }; addEventListener('scroll', on, { passive: true }); on(); }

  // ---------- karusely ----------
  $$('[data-rail]').forEach((w) => { const rail = $('.rail', w); $$('[data-rail-btn]', w).forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: (b.dataset.railBtn === 'next' ? 1 : -1) * rail.clientWidth * 0.85, behavior: 'smooth' }))); });

  // ---------- mapa ----------
  const mapEl = $('[data-map]');
  if (mapEl && window.REGIONS) {
    const panel = $('[data-map-panel]');
    const show = (id) => { const r = window.REGIONS[id]; if (!r) return; $$('.lmap__r', mapEl).forEach((a) => a.classList.toggle('is-active', a.dataset.region === id)); panel.innerHTML = r; };
    $$('.lmap__r', mapEl).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); show(a.dataset.region); history.replaceState(null, '', '#' + a.dataset.region); }));
    const h = location.hash.slice(1); if (h && window.REGIONS[h]) show(h);
  }

  // ---------- kvíz ----------
  const qz = $('[data-quiz]');
  if (qz && window.QUIZ) {
    const QS = window.QUIZ; const L = S.quiz || {}; let order = [], i = 0, score = 0;
    const start = () => { order = QS.map((_, k) => k).sort(() => Math.random() - 0.5).slice(0, Math.min(10, QS.length)); i = 0; score = 0; q(); };
    const q = () => {
      if (i >= order.length) { const rank = (L.ranks || [])[Math.min((L.ranks || []).length - 1, Math.floor(score / order.length * (L.ranks || [1]).length))] || ''; qz.innerHTML = `<p class="script" style="font-size:40px;margin:0">${esc(rank)}</p><p class="quiz__q">${esc((L.scoreTpl || '{a}/{b}').replace('{a}', score).replace('{b}', order.length))}</p><button class="btn btn--hot" data-q-again>${esc(L.again || 'Again')}</button>`; $('[data-q-again]', qz).onclick = start; return; }
      const it = QS[order[i]]; const opts = it.o.map((t, k) => ({ t, k })).sort(() => Math.random() - 0.5);
      qz.innerHTML = `<div class="quiz__bar"><i style="width:${(i / order.length) * 100}%"></i></div><p style="margin:12px 0 0;color:var(--ink-3);font-size:14px">${i + 1} / ${order.length}</p><p class="quiz__q">${esc(it.q)}</p><div class="quiz__opts">${opts.map((o) => `<button data-k="${o.k}">${esc(o.t)}</button>`).join('')}</div><p class="quiz__exp" hidden></p>`;
      $$('.quiz__opts button', qz).forEach((b) => b.onclick = () => { const ok = +b.dataset.k === it.a; if (ok) score++; $$('.quiz__opts button', qz).forEach((x) => { x.disabled = true; if (+x.dataset.k === it.a) x.classList.add('ok'); }); if (!ok) b.classList.add('bad'); const ex = $('.quiz__exp', qz); ex.hidden = false; ex.innerHTML = esc(it.e || '') + (it.u ? ` <a href="${href(it.u)}">→</a>` : '') + `<br><button class="btn btn--light btn--sm" style="margin-top:12px" data-q-next>${esc(L.next || 'Next')}</button>`; $('[data-q-next]', qz).onclick = () => { i++; q(); }; });
    };
    $('[data-q-start]', qz)?.addEventListener('click', start);
  }

  // ---------- Leonida ve 3D: 2D mapa hned, 3D (three.js) líně jen s WebGL, bez reduced-motion a úspory dat ----------
  const conn = navigator.connection || {};
  $$('[data-l3d]').forEach((sec) => {
    const stage = $('.l3d__stage', sec);
    const hot = (k, on) => $$(`[data-k="${k}"]`, sec).forEach((el) => el.classList.toggle('is-hot', on));
    $$('[data-k]', sec).forEach((el) => { const k = el.dataset.k; ['mouseenter', 'focus'].forEach((e) => el.addEventListener(e, () => hot(k, true))); ['mouseleave', 'blur'].forEach((e) => el.addEventListener(e, () => hot(k, false))); });
    if (RM || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '') || !('IntersectionObserver' in window)) return;
    let gl = null; try { const c = document.createElement('canvas'); gl = c.getContext('webgl2') || c.getContext('webgl'); } catch { gl = null; }
    if (!gl) return;
    const io = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; io.disconnect(); stage.classList.add('is-loading');
      import(sec.dataset.src).then((m) => m.default(sec)).catch(() => {}).finally(() => stage.classList.remove('is-loading')); }, { rootMargin: '300px 0px' });
    io.observe(sec);
  });

  // ---------- Prostor statistik (auta, zbraně): 2D SVG hned, 3D (three.js) až po kliknutí, jen s WebGL a bez reduced-motion / úspory dat ----------
  $$('[data-s3d]').forEach((sec) => {
    const stage = $('.s3d__stage', sec), go = $('[data-s3d-go]', sec), all = $('[data-s3d-all]', sec), chips = $$('[data-s3d-g]', sec);
    let api = null, on = false;
    const apply = () => { const act = chips.filter((c) => c.getAttribute('aria-pressed') === 'true').map((c) => c.dataset.s3dG); const set = act.length ? new Set(act) : null;
      all.setAttribute('aria-pressed', String(!set)); $$('.s3d__svg a', sec).forEach((a) => a.classList.toggle('is-off', !!set && !set.has(a.dataset.g))); if (api) api.groups(set); };
    all.addEventListener('click', () => { chips.forEach((c) => c.setAttribute('aria-pressed', 'false')); apply(); });
    chips.forEach((c) => c.addEventListener('click', () => { c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true')); apply(); }));
    if (RM || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')) return;
    let gl = null; try { const c = document.createElement('canvas'); gl = c.getContext('webgl2') || c.getContext('webgl'); } catch { gl = null; }
    if (!gl) return;
    go.hidden = false;
    const set3d = (v) => { on = v; stage.classList.toggle('is-3d', v); go.classList.toggle('is-3d', v); go.setAttribute('aria-pressed', String(v)); if (api) api.run(v); if (v) $('.s3d__gl', sec).focus({ preventScroll: true }); };
    go.addEventListener('click', () => {
      if (api || on) { set3d(!on); return; }
      stage.classList.add('is-loading'); go.disabled = true;
      import(sec.dataset.src).then((m) => { api = m.default(sec); if (!api) throw 0; apply(); set3d(true); })
        .catch(() => { go.hidden = true; const card = $('.s3d__card', sec); if (card) card.textContent = JSON.parse($('.s3d__data', sec).textContent).L.err; stage.classList.add('is-err'); })
        .finally(() => { stage.classList.remove('is-loading'); go.disabled = false; });
    });
  });

  // ---------- Body bez návratu: brány se stavem podle odškrtaných misí (missions:<id>) ----------
  $$('[data-pnr]').forEach((sec) => {
    const gates = $$('[data-pnr-gate]', sec), nx = $('[data-pnr-next]', sec), D = sec.dataset;
    const paint = () => { let next = null;
      gates.forEach((g) => { const miss = (g.dataset.pnrMiss || '').split(' ').filter(Boolean); const open = miss.filter((k) => !trk[k]).length; const passed = !!trk[g.dataset.pnrGate];
        g.classList.toggle('is-passed', passed); g.classList.toggle('is-open', !passed && open > 0); g.classList.toggle('is-ready', !passed && !open);
        $('[data-pnr-st]', g).textContent = passed ? D.passed : open ? D.left.replace('{n}', open) : D.ready;
        if (!passed && !next) next = [g, open]; });
      gates.forEach((g) => g.classList.toggle('is-next', !!next && next[0] === g));
      nx.textContent = !next ? D.all : (next[1] ? D.next.replace('{n}', next[1]) : D.nextOk).replace('{ch}', next[0].dataset.pnrCh); };
    gates.forEach((g) => { const b = $('.pnr__arch', g), l = $('.pnr__list', g); b.addEventListener('click', () => { const o = b.getAttribute('aria-expanded') !== 'true'; gates.forEach((x) => { $('.pnr__arch', x).setAttribute('aria-expanded', 'false'); $('.pnr__list', x).hidden = true; x.classList.remove('is-sel'); }); b.setAttribute('aria-expanded', o); l.hidden = !o; g.classList.toggle('is-sel', o); }); });
    document.addEventListener('change', (e) => { if (e.target.matches?.('[data-trk]')) paint(); });
    paint();
  });

  // ---------- 3D časová osa: dálnice času (CSS 3D, bez knihovny); bez JS a s reduced-motion jen seznam ----------
  $$('[data-tl3d]').forEach((sec) => {
    if (RM) return; sec.hidden = false;
    const cards = $$('.tl3d__card', sec), range = $('[data-tl-range]', sec), now = $('.tl3d__now', sec), stage = $('.tl3d__stage', sec);
    const max = cards.length - 1; let cur = max, tgt = max, raf = 0, shown = -1, here = -1;
    // cesta příběhem: hotové mise podle trackeru, start u první neodškrtnuté
    const marks = () => { cards.forEach((c) => c.dataset.trkId && c.classList.toggle('is-done', !!trk[c.dataset.trkId])); if (sec.dataset.start === 'progress') { here = cards.findIndex((c) => !trk[c.dataset.trkId]); if (here < 0) here = max; cards.forEach((c, i) => c.classList.toggle('is-here', i === here)); } };
    marks(); if (here >= 0) { cur = tgt = here; range.value = here; }
    const label = (c) => (c.classList.contains('sp-hidden') && !c.classList.contains('sp-peek') && c.dataset.spPh ? c.dataset.spPh : $('b', c).textContent);
    const paint = () => {
      const m = innerWidth < 640, DZ = m ? 170 : 230, X = m ? 58 : 190;
      const dir = sec.dataset.start === 'progress' ? -1 : 1; cards.forEach((c, i) => { const d = (cur - i) * dir; const side = i % 2 ? 1 : -1; const o = d < -0.55 ? 0 : Math.max(0, Math.min(1, 1 - d / 7)); c.style.transform = `translate3d(${side * X}px,0,${-d * DZ}px) rotateY(${-side * 14}deg)`; c.style.opacity = o.toFixed(3); c.style.zIndex = 100 - Math.round(Math.abs(d) * 4); c.style.pointerEvents = o < 0.15 ? 'none' : ''; });
      const r = Math.round(cur); if (r !== shown) { shown = r; cards.forEach((c, i) => c.classList.toggle('is-cur', i === r)); const c = cards[r]; const sub = $('time,.tl3d__sub', c)?.textContent || ''; const st = c.classList.contains('is-done') ? ` <span class="tl3d__st">✓ ${esc(now.dataset.done || '')}</span>` : r === here && now.dataset.here ? ` <span class="tl3d__st tl3d__st--here">${esc(now.dataset.here)}</span>` : ''; now.innerHTML = `<span style="color:${c.style.getPropertyValue('--k')}">${esc($('.tl3d__kind', c).textContent)}</span>${sub ? ' · ' + esc(sub) : ''} – <a href="${c.getAttribute('href')}">${esc(label(c))}</a>${st}`; }
    };
    const tick = () => { cur += (tgt - cur) * 0.14; if (Math.abs(tgt - cur) < 0.002) cur = tgt; paint(); if (cur !== tgt) raf = requestAnimationFrame(tick); };
    const go = (v) => { tgt = Math.max(0, Math.min(max, v)); range.value = Math.round(tgt); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
    range.addEventListener('input', () => go(+range.value));
    $$('[data-tl-step]', sec).forEach((b) => b.addEventListener('click', () => go(Math.round(tgt) + +b.dataset.tlStep)));
    cards.forEach((c, i) => c.addEventListener('click', (e) => { if (Math.round(cur) !== i) { e.preventDefault(); go(i); } }));
    let dn = null, moved = 0;
    stage.addEventListener('pointerdown', (e) => { dn = e.clientX; moved = 0; });
    addEventListener('pointerup', () => { if (dn != null && moved > 6) go(Math.round(tgt)); dn = null; });
    stage.addEventListener('pointermove', (e) => { if (dn == null) return; const dx = e.clientX - dn; dn = e.clientX; moved += Math.abs(dx); tgt = Math.max(0, Math.min(max, tgt + dx / 90)); range.value = Math.round(tgt); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); });
    stage.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    $$('[data-tl-go]', sec).forEach((b) => b.addEventListener('click', () => go(+b.dataset.tlGo)));
    if (sec.dataset.start === 'progress') document.addEventListener('change', (e) => { if (e.target.matches?.('[data-trk]')) { marks(); shown = -1; paint(); } });
    addEventListener('resize', paint, { passive: true });
    paint();
  });

  // ---------- Rozcestník otázek: #q-<id> otevře otázku, otevřená otázka se propíše do adresy ----------
  $$('[data-qhub]').forEach((hub) => {
    const qs = $$('details.qhub__q', hub);
    const fromHash = () => { const d = location.hash.startsWith('#q-') && document.getElementById(location.hash.slice(1)); if (d && qs.includes(d)) { qs.forEach((x) => { if (x !== d) x.open = false; }); d.open = true; requestAnimationFrame(() => d.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' })); } };
    qs.forEach((d) => d.addEventListener('toggle', () => { if (d.open) { qs.forEach((x) => { if (x !== d && x.open) x.open = false; }); if (location.hash !== '#' + d.id) history.replaceState(null, '', '#' + d.id); } else if (location.hash === '#' + d.id) history.replaceState(null, '', location.pathname + location.search); }));
    fromHash(); addEventListener('hashchange', fromHash);
  });

  // ---------- Hloubka karet: náklon za myší (desktop) a jemně podle náklonu telefonu ----------
  if (!RM) {
    const cards = $$('.pc, .tool, .dbc, .g');
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) cards.forEach((el) => {
      el.classList.add('tiltable'); let raf = 0;
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { el.style.setProperty('--tx', (x * 2 - 1).toFixed(3)); el.style.setProperty('--ty', (y * 2 - 1).toFixed(3)); el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%'); el.classList.add('is-tilt'); }); });
      el.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); el.classList.remove('is-tilt'); el.style.setProperty('--tx', 0); el.style.setProperty('--ty', 0); });
    });
    else if (cards.length && G6T.ok) {
      cards.forEach((el) => el.classList.add('tiltable')); let raf = 0, b0 = null, g0 = null; const root = document.documentElement;
      G6T.on((e) => { if (e.beta == null) return; if (b0 == null) { b0 = e.beta; g0 = e.gamma; } cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const cl = (v) => Math.max(-1, Math.min(1, v)); root.style.setProperty('--gx', cl((e.gamma - g0) / 30).toFixed(3)); root.style.setProperty('--gy', cl((e.beta - b0) / 30).toFixed(3)); }); });
    }
  }

  // ---------- Závod na rovince: simulace z hodnocení Speed/Acceleration, 2D dráhy vždy, 3D (three.js, race3d.js) líně jen s WebGL a bez reduced-motion / úspory dat ----------
  $$('[data-race]').forEach((sec) => {
    const D = JSON.parse($('.race__data', sec).textContent), L = D.L;
    const form = $('[data-race-form]', sec), sels = $$('[data-race-car]', sec), lanes = $$('.race__lane', sec), live = $('.race__live', sec), cnt = $('.race__count', sec), stage = $('.race__stage', sec), go = $('[data-race-go]', sec), dBtns = $$('[data-race-d]', sec);
    const byId = new Map(D.cars.map((c) => [c.id, c])); let dist = 400, api = null, raf = 0, vis = true, busy = false;
    form.hidden = false;
    const qp = new URLSearchParams(location.search); const rq = (qp.get('r') || '').split(',').filter((id) => byId.has(id)).slice(0, 4);
    if (rq.length) { const fill = rq.length === 1 ? [rq[0], ...D.cars.map((c) => c.id).filter((id) => id !== rq[0]).slice(0, 3)] : rq; sels.forEach((el, i) => { el.value = fill[i] || ''; }); }
    if (qp.get('d') === '1600' || qp.get('d') === '2000') dist = +qp.get('d');
    const vmax = (c) => 30 + 6 * c.s, tau = (c) => 2 + 0.9 * (10 - c.a);
    const xAt = (c, t) => vmax(c) * (t - tau(c) * (1 - Math.exp(-t / tau(c))));
    const tTo = (c, d) => { let lo = 0, hi = 200; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (xAt(c, m) < d) lo = m; else hi = m; } return hi; };
    const f2 = (x) => (S.lang === 'en' ? x.toFixed(2) : x.toFixed(2).replace('.', ','));
    // trať se zatáčkami (2 km): v zatáčce nejvýš 22 + 3,5·Handling m/s, brzdění 9 m/s², numericky po 20 ms
    const CORN = [0.2, 0.45, 0.7, 0.9];
    const simOf = (c) => {
      if (dist !== 2000) return { x: (t) => xAt(c, t), T: tTo(c, dist) };
      const vm = vmax(c), ta = tau(c), vc = 22 + 3.5 * (c.h ?? 6), Z = 60, B = 9, dt = 0.02, zs = CORN.map((p) => p * dist);
      const xs = [0]; let x = 0, v = 0, t = 0;
      while (x < dist * 1.15 && t < 400) {
        const z = zs.find((q) => q + Z > x); const inZ = z != null && x >= z;
        const brake = z != null && !inZ && v > vc && (v * v - vc * vc) / (2 * B) >= z - x;
        if (inZ) v = Math.min(vc, v + (vm - v) / ta * dt); else if (brake) v = Math.max(vc, v - B * dt); else v += (vm - v) / ta * dt;
        x += v * dt; t += dt; xs.push(x);
      }
      const xf = (tt) => { if (tt <= 0) return 0; const f = tt / dt, i = Math.min(xs.length - 2, Math.floor(f)); return xs[i] + (xs[i + 1] - xs[i]) * Math.min(1, f - i); };
      const k = xs.findIndex((q) => q >= dist); const T = (k - 1 + (dist - xs[k - 1]) / (xs[k] - xs[k - 1])) * dt;
      return { x: xf, T };
    };
    const pick = () => sels.map((el, i) => ({ i, c: byId.get(el.value) })).filter((x) => x.c).map((x) => { const m = simOf(x.c); return { ...x, T: m.T, x: m.x }; });
    const setP = (ln, p) => ln.style.setProperty('--p', p.toFixed(4));
    const laneOf = (x) => lanes[x.i];
    const result = (cars) => { const best = Math.min(...cars.map((x) => x.T)); cars.forEach((x) => { const ln = laneOf(x), w = x.T === best; ln.classList.toggle('is-win', w); $('.race__t', ln).innerHTML = `${f2(x.T)} s ${w ? `<b>${esc(L.winner)}</b>` : `<small>+${f2(x.T - best)} s</small>`}`; }); return cars.find((x) => x.T === best); };
    const layout = (cars, p) => { corners(); lanes.forEach((ln, i) => { const x = cars.find((y) => y.i === i); ln.hidden = !x; if (!x) return; const a = $('.race__name', ln); a.textContent = x.c.n; a.setAttribute('href', x.c.u); setP(ln, p); $('.race__t', ln).textContent = ''; ln.classList.remove('is-win'); }); };
    const cars3d = (cars) => cars.map((x) => ({ n: x.c.n, c: x.c.c, col: D.col[x.i], lane: x.i }));
    const corners = () => { $('.race__track', sec).classList.toggle('is-corners', dist === 2000); return dist === 2000 ? CORN : []; };
    const url = (cars) => location.pathname + '?r=' + cars.map((x) => x.c.id).join(',') + (dist !== 400 ? '&d=' + dist : '') + '#race';
    const stat = () => { const cars = pick(); if (cars.length < 2) return; layout(cars, 1); result(cars); if (api) { api.set(cars3d(cars), corners()); api.frame(cars.map(() => 0)); } };
    const run = () => {
      if (busy) return; const cars = pick(); if (cars.length < 2) { live.textContent = L.need2; toast(L.need2); return; }
      try { history.replaceState(null, '', url(cars)); } catch { /* náhled ze souboru */ }
      layout(cars, 0); if (api) { api.set(cars3d(cars), corners()); api.frame(cars.map(() => 0)); }
      const end = Math.max(...cars.map((x) => x.T)), best = Math.min(...cars.map((x) => x.T));
      const fin = () => { busy = false; go.disabled = false; cars.forEach((x) => setP(laneOf(x), 1)); if (api) api.frame(cars.map((x) => Math.min(1.14, x.x(end) / dist)), true); const w = result(cars); live.textContent = L.live.replace('{n}', w.c.n); go.textContent = L.again; cnt.textContent = ''; };
      if (RM) { fin(); return; }
      busy = true; go.disabled = true; const k = best / (dist === 400 ? 4.2 : 6.8); const coarse = matchMedia('(pointer: coarse)').matches; let t0 = 0, last = 0, n = 3;
      const shown = new Set();
      const tick = (now) => {
        if (!t0) t0 = now; if (coarse && now - last < 32) { raf = requestAnimationFrame(tick); return; } last = now;
        const T = (now - t0) / 1000 * k; const raw = cars.map((x) => x.x(T) / dist), ps = raw.map((r) => Math.min(1, r));
        cars.forEach((x, j) => { setP(laneOf(x), ps[j]); if (T >= x.T && !shown.has(j)) { shown.add(j); $('.race__t', laneOf(x)).textContent = f2(x.T) + ' s'; } });
        if (api && vis) api.frame(raw.map((r) => Math.min(1.14, r)));
        if (T >= end) { fin(); return; } raf = requestAnimationFrame(tick);
      };
      const count = () => { cnt.textContent = n > 0 ? String(n) : 'GO'; cnt.classList.remove('is-pop'); void cnt.offsetWidth; cnt.classList.add('is-pop'); if (n-- > 0) setTimeout(count, 420); else { setTimeout(() => { cnt.textContent = ''; }, 500); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } };
      count();
    };
    dBtns.forEach((b) => { b.setAttribute('aria-pressed', String(+b.dataset.raceD === dist)); b.addEventListener('click', () => { if (busy) return; dist = +b.dataset.raceD; dBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); stat(); }); });
    sels.forEach((el) => el.addEventListener('change', () => { if (!busy) { go.textContent = L.start; stat(); } }));
    form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
    $('[data-race-share]', sec).addEventListener('click', () => { const cars = pick(); const u = location.origin + url(cars); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast(L.copied || 'Copied'), () => prompt('', u)); });
    const garage = () => { const own = D.cars.filter((c) => trk['garage:' + c.id]).sort((a, b) => b.s - a.s || b.a - a.a).slice(0, 4); if (own.length < 2) { toast(L.garageNone); live.textContent = L.garageNone; return false; } sels.forEach((el, i) => { el.value = own[i] ? own[i].id : ''; }); go.textContent = L.start; stat(); return true; };
    $('[data-race-garage]', sec).addEventListener('click', () => { if (!busy) garage(); });
    if (qp.get('garage') === '1' && !rq.length) garage();
    if (rq.length || dist !== 400) stat();
    if (!('IntersectionObserver' in window)) return;
    let gl = null; if (!RM && !conn.saveData && !/(^|-)2g$/.test(conn.effectiveType || '')) { try { const c = document.createElement('canvas'); gl = c.getContext('webgl2') || c.getContext('webgl'); } catch { gl = null; } }
    const io = new IntersectionObserver((es) => { vis = es.some((e) => e.isIntersecting); if (api) api.pause(!vis);
      if (!vis || !gl || api || sec.dataset.l3) return; sec.dataset.l3 = '1'; sec.classList.add('can3d'); stage.classList.add('is-loading');
      import(sec.dataset.src).then((m) => { api = m.default(sec); if (!api) throw 0; const cars = pick(); api.set(cars3d(cars), corners()); api.frame(cars.map(() => 0)); sec.classList.add('is-3d'); })
        .catch(() => { sec.classList.remove('can3d'); }).finally(() => stage.classList.remove('is-loading')); }, { rootMargin: '200px 0px' });
    io.observe(sec);
  });

  // ---------- Nejlepší zbraně: přeřazení stupňů vítězů podle zvolené statistiky (CSS 3D, bez knihovny) ----------
  $$('[data-pod]').forEach((sec) => {
    const D = JSON.parse($('.pod__data', sec).textContent), bar = $('.pods__w', sec), btns = $$('[data-pod-w]', sec);
    bar.hidden = false;
    const f1 = (x) => { const v = (Math.round(x * 10) / 10).toString(); return S.lang === 'en' ? v : v.replace('.', ','); };
    const sc = (w, k) => (k === 'damage' ? (2 * w.d + w.a + w.r) / 4 : k === 'accuracy' ? (w.d + 2 * w.a + w.r) / 4 : k === 'range' ? (w.d + w.a + 2 * w.r) / 4 : (w.d + w.a + w.r) / 3);
    const paint = (k) => $$('[data-pod-cat]', sec).forEach((art) => {
      const o = (D.cats[art.dataset.podCat] || []).slice().sort((a, b) => sc(b, k) - sc(a, k) || b.d - a.d || a.n.localeCompare(b.n));
      const top = [o[1], o[0], o[2]];
      const stage = `<div class="pod__stage is-swap">${top.map((w, j) => { if (!w) return '<span class="pod__step pod__step--none"></span>'; const pl = [2, 1, 3][j]; return `<a class="pod__step pod__step--${pl}" href="${w.u}"><span class="pod__name">${esc(w.n)}</span><span class="pod__sc">${f1(sc(w, k))}</span><i class="pod__blk"><b>${pl}</b></i></a>`; }).join('')}</div>`;
      const rest = o.length > 3 ? `<p class="pod__rest">${o.slice(3).map((w) => `<a href="${w.u}">${esc(w.n)}</a> <span class="mono">${f1(sc(w, k))}</span>`).join(' · ')}</p>` : '';
      art.innerHTML = art.querySelector('h3').outerHTML + stage + rest;
    });
    btns.forEach((b) => b.addEventListener('click', () => { btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); paint(b.dataset.podW); }));
  });

  // ---------- Rádia: 3D ladič (CSS 3D prstenec desek); bez JS zůstává jen seznam karet, s reduced-motion bez animací ----------
  $$('[data-rt]').forEach((sec) => {
    const rt = $('.rt', sec), st = $('[data-rt-stage]', sec), discs = $$('.rt__disc', sec), ticks = $$('.rt__scale i', sec), now = $('[data-rt-now]', sec), n = discs.length;
    if (!n) return; sec.hidden = false;
    let cur = 0, ang = 0, fam = '', drag = null;
    const step = 360 / n, ok = (i) => !fam || discs[i].dataset.fam === fam;
    const paint = (focus) => {
      $('.rt__ring', sec).style.setProperty('--a', ang + 'deg');
      discs.forEach((d, i) => { let k = Math.abs(i - cur) % n; k = Math.min(k, n - k); d.style.setProperty('--d', k); d.classList.toggle('is-on', i === cur); d.classList.toggle('is-off', !ok(i)); d.tabIndex = i === cur ? 0 : -1; d.setAttribute('aria-current', String(i === cur)); });
      ticks.forEach((x, i) => { x.classList.toggle('is-on', i === cur); x.classList.toggle('is-off', !ok(i)); });
      const d = discs[cur], card = document.getElementById(d.dataset.id);
      st.style.setProperty('--ah', getComputedStyle(d).getPropertyValue('--rh'));
      if (card) { const c = card.cloneNode(true); c.removeAttribute('id'); c.insertAdjacentHTML('beforeend', `<p style="margin:10px 0 0"><a href="#${d.dataset.id}" data-rt-jump>${esc(sec.dataset.rtOpen || "#")}</a></p>`); now.replaceChildren(c); }
      if (focus) d.focus({ preventScroll: true });
    };
    const go = (i, focus) => { i = ((i % n) + n) % n; let dlt = i - cur; if (dlt > n / 2) dlt -= n; if (dlt < -n / 2) dlt += n; ang -= dlt * step; cur = i; paint(focus); try { history.replaceState(null, '', '#' + discs[i].dataset.id); } catch {} };
    const move = (dir, focus) => { for (let k = 1; k <= n; k++) { const i = ((cur + dir * k) % n + n) % n; if (ok(i)) return go(i, focus); } };
    discs.forEach((d, i) => d.addEventListener('click', () => { if (drag && drag.moved) return; if (i === cur) { const c = document.getElementById(d.dataset.id); if (c) c.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); } else go(i); }));
    ticks.forEach((x, i) => x.addEventListener('click', () => go(i)));
    $$('[data-rt-step]', sec).forEach((b) => b.addEventListener('click', () => move(+b.dataset.rtStep)));
    $('[data-rt-rand]', sec).addEventListener('click', () => { const pool = discs.map((_, i) => i).filter((i) => ok(i) && i !== cur); if (pool.length) go(pool[Math.floor(Math.random() * pool.length)]); });
    $$('[data-rt-fam]', sec).forEach((b) => b.addEventListener('click', () => { fam = b.dataset.rtFam; $$('[data-rt-fam]', sec).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); $$('.rlist .rcard').forEach((c) => { c.hidden = !!fam && c.dataset.fam !== fam; }); if (!ok(cur)) move(1); else paint(); }));
    st.addEventListener('keydown', (e) => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key]; if (k) { e.preventDefault(); move(k, true); } else if (e.key === 'Home') { e.preventDefault(); go(discs.findIndex((_, i) => ok(i)), true); } else if (e.key === 'End') { e.preventDefault(); for (let i = n - 1; i >= 0; i--) if (ok(i)) { go(i, true); break; } } });
    st.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, a: ang, moved: false }; });
    addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (!drag.moved && Math.abs(dx) < 6) return; if (!drag.moved) { drag.moved = true; rt.classList.add('is-drag'); } ang = drag.a + dx * (360 / (st.clientWidth * 2.2)); $('.rt__ring', sec).style.setProperty('--a', ang + 'deg'); });
    addEventListener('pointerup', () => { if (!drag) return; const d = drag; rt.classList.remove('is-drag'); if (d.moved) { const i = Math.round(-ang / step); cur = ((i % n) + n) % n; ang = -i * step; if (!ok(cur)) move(1); else { paint(); try { history.replaceState(null, '', '#' + discs[cur].dataset.id); } catch {} } } setTimeout(() => { drag = null; }, 0); });
    const fb = $('[data-rt-flat]', sec), setFlat = (f) => { sec.classList.toggle('is-flat', f); fb.setAttribute('aria-pressed', String(f)); };
    fb.addEventListener('click', () => { const f = !sec.classList.contains('is-flat'); setFlat(f); try { localStorage.setItem('g6:rtflat', f ? '1' : ''); } catch {} });
    try { if (localStorage.getItem('g6:rtflat')) setFlat(true); } catch {}
    const h = decodeURIComponent(location.hash.slice(1)), hi = discs.findIndex((d) => d.dataset.id === h);
    if (hi >= 0) { cur = hi; ang = -hi * step; }
    paint();
  });

  // ---------- Trofeje: 3D vitrína; poháry podle odškrtnutých trofejí, náklon myší (ne s reduced-motion) ----------
  $$('[data-tc]').forEach((sec) => {
    const cups = $$('.tc__cup', sec), box = $('.tc__case', sec); if (!cups.length) return;
    const sync = (fresh) => { const got = {}; cups.forEach((c) => { const ch = document.querySelector(`[data-trk="trophies:${c.dataset.tcId}"]`), on = !!(ch && ch.checked); if (fresh === c.dataset.tcId && on && !c.classList.contains('is-got')) { c.classList.remove('is-new'); void c.offsetWidth; c.classList.add('is-new'); } c.classList.toggle('is-got', on); const g = (c.className.match(/tc__cup--(\w+)/) || [])[1]; got[g] = got[g] || [0, 0]; got[g][1]++; if (on) got[g][0]++; }); $$('[data-tc-n]', sec).forEach((el) => { const v = got[el.dataset.tcN] || [0, 0]; el.textContent = v[0] + '/' + v[1]; }); };
    document.addEventListener('change', (e) => { const k = e.target.dataset && e.target.dataset.trk; if (k && k.startsWith('trophies:')) sync(k.slice(9)); });
    document.addEventListener('click', (e) => { if (e.target.closest('[data-trk-reset="trophies"]')) setTimeout(() => sync(), 50); });
    cups[0].tabIndex = 0;
    cups.forEach((c, i) => {
      c.addEventListener('click', () => { const row = document.getElementById(c.dataset.tcId); if (!row) return; row.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); row.classList.remove('tc-flash'); void row.offsetWidth; row.classList.add('tc-flash'); const ch = $('input', row); if (ch) setTimeout(() => ch.focus({ preventScroll: true }), RM ? 0 : 450); });
      c.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; let j = d ? i + d : e.key === 'Home' ? 0 : e.key === 'End' ? cups.length - 1 : -1; if (j < 0 && !d) return; e.preventDefault(); j = Math.max(0, Math.min(cups.length - 1, j)); cups[i].tabIndex = -1; cups[j].tabIndex = 0; cups[j].focus(); });
    });
    if (!RM && matchMedia('(hover:hover)').matches) { sec.addEventListener('pointermove', (e) => { const r = box.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; box.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg'); box.style.setProperty('--rx', (7 - y * 8).toFixed(2) + 'deg'); }); sec.addEventListener('pointerleave', () => { box.style.removeProperty('--ry'); box.style.removeProperty('--rx'); }); }
    sync();
  });

  // ---------- Výjimečná vozidla: CSS 3D parkoviště; stání podle počítadel standout:<id>, náklon myší (ne s reduced-motion) ----------
  $$('[data-sv]').forEach((sec) => {
    const lots = $$('.svl__lot', sec), plane = $('.svl__plane', sec); if (!lots.length) return;
    const sync = () => lots.forEach((l) => { const id = l.dataset.svLot, inp = document.querySelector(`[data-trk-n="standout:${id}"] input`), bays = $$('i', l), v = Math.min(bays.length, Math.max(0, Math.round(+(inp && inp.value) || 0))); bays.forEach((b, i) => b.classList.toggle('is-on', i < v)); l.classList.toggle('is-full', v === bays.length); const n = $(`[data-sv-n="${id}"]`, l); if (n) n.textContent = v + '/' + bays.length; });
    const later = (e) => { if (e.target.closest && e.target.closest('[data-trk-n^="standout:"],[data-trk-reset="standout"],[data-trk-reset]')) setTimeout(sync, 30); };
    ['click', 'input', 'change'].forEach((ev) => document.addEventListener(ev, later));
    lots.forEach((l, i) => l.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const j = Math.max(0, Math.min(lots.length - 1, i + d)); l.tabIndex = -1; lots[j].tabIndex = 0; lots[j].focus(); }));
    if (!RM && matchMedia('(hover:hover)').matches) { const box = $('[data-sv-box]', sec); box.addEventListener('pointermove', (e) => { const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; plane.style.setProperty('--rz', (-4 + x * 10).toFixed(2) + 'deg'); plane.style.setProperty('--rx', (42 - y * 12).toFixed(2) + 'deg'); }); box.addEventListener('pointerleave', () => { plane.style.removeProperty('--rz'); plane.style.removeProperty('--rx'); }); }
    sync();
  });

  // ---------- Zápisník přírody: CSS 3D diorama (tečky podle zaškrtnutí wildlife:<klíč>), jen nezapsaná, náklon myší (ne s reduced-motion) ----------
  $$('[data-wld]').forEach((sec) => {
    const gs = $$('.wld__g', sec), stage = $('.wld__stage', sec); if (!gs.length) return;
    const sync = () => gs.forEach((g) => { const dots = $$('i', g); let on = 0; dots.forEach((d) => { const c = document.querySelector(`[data-trk="wildlife:${d.dataset.k}"]`), v = !!(c && c.checked); d.classList.toggle('is-on', v); if (v) on++; }); g.classList.toggle('is-full', on === dots.length); const n = $('[data-wld-n]', g); if (n) n.textContent = on + '/' + dots.length; const h = document.querySelector(`[data-wlg-n="${g.dataset.wldG}"]`); if (h) h.textContent = on + '/' + dots.length; });
    document.addEventListener('change', (e) => { if (e.target.matches && e.target.matches('[data-trk^="wildlife:"]')) sync(); });
    document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-trk-reset]')) setTimeout(sync, 30); });
    sec.addEventListener('click', (e) => { const dot = e.target.closest && e.target.closest('.wld__dots i'); if (!dot) return; const el = document.getElementById('wle-' + dot.dataset.k); if (!el) return; e.preventDefault(); const box = el.closest('[data-wl-list]'), q = box && box.querySelector('[data-f-q]'), sel = box && box.querySelector('[data-f="g"]'); if (el.hidden && q) { q.value = ''; if (sel) sel.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); } history.replaceState(null, '', '#wle-' + dot.dataset.k); el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); const c = el.querySelector('input'); if (c) c.focus({ preventScroll: true }); });
    gs.forEach((g, i) => g.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const j = Math.max(0, Math.min(gs.length - 1, i + d)); g.tabIndex = -1; gs[j].tabIndex = 0; gs[j].focus(); }));
    if (!RM && matchMedia('(hover:hover)').matches) { sec.addEventListener('pointermove', (e) => { const r = sec.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; stage.style.setProperty('--rz', (-5 + x * 10).toFixed(2) + 'deg'); stage.style.setProperty('--rx', (50 - y * 12).toFixed(2) + 'deg'); }); sec.addEventListener('pointerleave', () => { stage.style.removeProperty('--rz'); stage.style.removeProperty('--rx'); }); }
    else if (!RM && G6T.ok) { let g0 = null, vis = false, raf = 0; new IntersectionObserver((es) => { vis = es[0].isIntersecting; }).observe(sec); G6T.on((e) => { if (!vis || e.gamma == null) return; if (g0 == null) g0 = e.gamma; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => stage.style.setProperty('--rz', (Math.max(-1, Math.min(1, (e.gamma - g0) / 25)) * 8).toFixed(2) + 'deg')); }); }
    sync();
  });
  $$('[data-wl-left]').forEach((c) => { const box = c.closest('[data-wl-list]'); if (box) c.addEventListener('change', () => box.classList.toggle('is-left', c.checked)); });

  // ---------- mapový stůl (CSS 3D) na stránkách návodů ----------
  $$('[data-mt3]').forEach((sec) => {
    const st = $('[data-mt3-stage]', sec), pl = $('.mt3__plane', sec); let rx = 54, rz = -16, drag = null, moved = false;
    const set = () => { pl.style.setProperty('--ux', rx + 'deg'); pl.style.setProperty('--uz', rz + 'deg'); };
    const clamp = (v) => Math.max(18, Math.min(66, v));
    if (RM || !('IntersectionObserver' in window)) sec.classList.add('is-in'); else { const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { sec.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.3 }); io.observe(sec); }
    $$('[data-mt3-tab]', sec).forEach((b) => b.addEventListener('click', () => { const i = b.dataset.mt3Tab; $$('[data-mt3-tab]', sec).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); $$('[data-mt3-set]', sec).forEach((x) => { x.hidden = x.dataset.mt3Set !== i; }); }));
    const fb = $('[data-mt3-flat]', sec); fb.addEventListener('click', () => { const f = sec.classList.toggle('is-flat'); fb.setAttribute('aria-pressed', String(f)); });
    const unflat = () => { if (sec.classList.contains('is-flat')) { sec.classList.remove('is-flat'); fb.setAttribute('aria-pressed', 'false'); } };
    $$('[data-mt3-rot]', sec).forEach((b) => b.addEventListener('click', () => { unflat(); rz += 30 * +b.dataset.mt3Rot; set(); }));
    st.addEventListener('keydown', (e) => { if (e.target !== st) return; const k = { ArrowLeft: [0, -15], ArrowRight: [0, 15], ArrowUp: [-6, 0], ArrowDown: [6, 0] }[e.key]; if (!k) return; e.preventDefault(); unflat(); rx = clamp(rx + k[0]); rz += k[1]; set(); });
    st.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY, rx, rz, on: false }; moved = false; });
    st.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.on) { if (Math.abs(dx) < 6 || (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx))) return; drag.on = true; unflat(); st.classList.add('is-drag'); try { st.setPointerCapture(e.pointerId); } catch {} } rz = drag.rz + dx * 0.4; rx = clamp(drag.rx - dy * 0.25); set(); });
    const end = () => { if (drag && drag.on) { moved = true; st.classList.remove('is-drag'); } drag = null; };
    st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    st.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });

  // ---------- nástěnka záhad: případ ↔ špendlík ↔ provázek ----------
  $$('[data-mb3]').forEach((sec) => {
    const root = sec.closest('main') || document; const hot = (id, on) => $$(`[data-mb="${id}"]`, root).forEach((x) => x.classList.toggle('is-hot', on));
    $$('.mcase[data-mb],.mb3__thr a[data-mb],.mb3__pin[data-mb]', root).forEach((el) => { const id = el.dataset.mb; ['pointerenter', 'focusin'].forEach((e) => el.addEventListener(e, () => hot(id, true))); ['pointerleave', 'focusout'].forEach((e) => el.addEventListener(e, () => hot(id, false))); });
    const dim = () => $$('.mcase[data-mb]', root).forEach((c) => $$(`.mb3__pin[data-mb="${c.dataset.mb}"]`, sec).forEach((p) => p.classList.toggle('is-dim', c.hidden)));
    const f = $('[data-filterable]', root); if (f) ['input', 'click'].forEach((e) => f.addEventListener(e, () => setTimeout(dim, 0)));
  });

  // ---------- přechod karta → nadpis nové stránky (View Transitions mezi dokumenty) ----------
  if ('onpageswap' in window) {
    let last = null; document.addEventListener('click', (e) => { last = e.target.closest && e.target.closest('a[href]'); }, true);
    addEventListener('pageswap', (e) => {
      if (!e.viewTransition || !last) return; const url = e.activation && e.activation.entry && e.activation.entry.url;
      const t = url === last.href && last.querySelector('.g__t,.pc__name,.dbc b,.tool b,.qchip,.sf__t'); if (!t) return;
      $$('.h-art,.h-page').forEach((h) => { h.style.viewTransitionName = 'none'; }); t.style.viewTransitionName = 'vt-title';
    });
  }

  // ---------- Skutečné předlohy: otočné karty (3D jen bez reduced-motion; jinak zůstanou obě strany pod sebou) ----------
  $$('[data-rl]').forEach((root) => {
    if (!RM) root.classList.add('is-3d');
    const flip = (c) => c && root.classList.contains('is-3d') && c.classList.toggle('is-flip');
    root.addEventListener('click', (e) => { if (!e.target.closest('a') && !matchMedia('(hover: hover)').matches) flip(e.target.closest('.rl')); });
    root.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.classList.contains('rl')) { const a = $('.rl__map', e.target); if (a) a.focus(); } });
    const sel = $('[data-f="area"]', root);
    const ha = new URLSearchParams(location.hash.slice(1)).get('a'); if (sel && ha && [...sel.options].some((o) => o.value === ha)) { sel.value = ha; setTimeout(() => sel.dispatchEvent(new Event('change')), 0); }
    $$('[data-rl-area]').forEach((a) => a.addEventListener('click', (e) => { if (!sel) return; e.preventDefault(); sel.value = a.dataset.rlArea; sel.dispatchEvent(new Event('change')); root.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }));
  });
  // ---------- PWA ----------
  if ('serviceWorker' in navigator && !S.preview && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  addEventListener('offline', () => toast(S.offline || 'Offline'));
})();
