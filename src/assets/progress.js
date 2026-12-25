// Můj postup: 3D „síň postupu“ (CSS 3D, bez knihovny) a přenos postupu mezi zařízeními (odkaz #sync=, QR, soubor).
// Data: window.PS3 = { towers: [{ k, kind: h100|trk|map, t, u, n, ls?, c }], mapN, s, qr, url }.
// Přenáší jen klíče postupu z localStorage (viz OK), nic se neposílá na server. 3D jen bez prefers-reduced-motion a úspory dat; 2D přehled kroužků je vždy.
(() => {
  const C = window.PS3; if (!C) return;
  const S = C.s; const $ = (s, r = document) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const tpl = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => (o[k] ?? ''));
  const OK = /^(trk|prog|spoilers|cmp|cheat:plat|map:(profiles|profile|fav|notes|pins2|explored|found(:[\w-]{1,24})?))$/;
  const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);

  // ---------- hodnoty věží ----------
  const trk = get('trk', {}) || {};
  const prof = get('map:profile', 'main'); const found = get(prof && prof !== 'main' ? 'map:found:' + prof : 'map:found', null) || get('map:found', {}) || {};
  const layerOf = (id) => id.slice(0, id.lastIndexOf('-'));
  const foundBy = {}; for (const id of Object.keys(found)) { const l = layerOf(id); foundBy[l] = (foundBy[l] || 0) + 1; }
  const h100 = () => { const r = $('[data-h100-ring]'); const v = r ? parseFloat(getComputedStyle(r).getPropertyValue('--p') || r.style.getPropertyValue('--p')) : NaN; return Number.isFinite(v) ? v : 0; };
  const val = (x) => {
    if (x.kind === 'h100') return [h100(), 100];
    if (x.kind === 'explored') return [Math.max(0, Math.min(100, +get('map:explored', 0) || 0)), 100];
    if (x.kind === 'map') { const d = x.ls.reduce((n, l) => n + (foundBy[l] || 0), 0); return [Math.min(d, x.n), x.n]; }
    const d = Object.entries(trk).filter(([k]) => k.startsWith(x.k + ':')).reduce((n, [, v]) => n + (+v || 1), 0); return [Math.min(d, x.n), x.n];
  };
  const pct = (d, n) => (n ? Math.round((d / n) * 100) : 0);

  // 2D: kroužek „Nálezy na mapě“
  const mapBox = $('[data-ps3-mapbox]');
  if (mapBox) { const mt = C.towers.filter((x) => x.kind === 'map'); const d = mt.reduce((n, x) => n + val(x)[0], 0); const p = pct(d, C.mapN); const ring = $('.ring', mapBox); ring.style.setProperty('--p', p); $('span', ring).textContent = p + '%'; $('[data-trk-txt]', mapBox).textContent = tpl(S.mapSub, { a: d, b: C.mapN }); }

  // ---------- 3D síň ----------
  const sec = $('[data-ps3]');
  const mm = (q) => matchMedia(q).matches;
  const can3d = sec && window.CSS && CSS.supports('transform-style', 'preserve-3d') && !mm('(prefers-reduced-motion: reduce)') && !(navigator.connection && navigator.connection.saveData);
  if (can3d) {
    sec.hidden = false;
    const stage = $('[data-ps3-stage]', sec); const scene = $('.ps3__scene', sec);
    const paint = () => {
      let sum = 0;
      for (const x of C.towers) { const el = $(`[data-ps3-k="${x.k}"]`, sec); if (!el) continue; const [d, n] = val(x); const p = x.kind === 'h100' || x.kind === 'explored' ? Math.round(d) : pct(d, n); sum += p; el.style.setProperty('--p', p / 100); $('.ps3__lbl b', el).textContent = p + ' %'; const lv = $(`[data-ps3-lv="${x.k}"]`, sec); if (lv) lv.textContent = p + ' %'; el.setAttribute('aria-label', `${x.t}: ${p} %${x.kind === 'h100' || x.kind === 'explored' ? '' : ` (${d} / ${n})`}`); el.classList.toggle('is-full', p >= 100); }
      $('[data-ps3-all]', sec).textContent = Math.round(sum / C.towers.length) + ' %';
    };
    // hundred.js dopočítá odhad na 100 % až po načtení dat mapy, proto ještě jednou po chvíli
    paint(); setTimeout(paint, 900); addEventListener('storage', paint);
    let ry = -12, vis = false, hold = false, raf = 0, last = 0;
    const coarse = mm('(pointer: coarse)'); const step = coarse ? 1000 / 30 : 0;
    // popisky jen u věží vpředu (vzadu by se překrývaly); na úzkém displeji jen u nejbližších
    const towers = $$('.ps3__t', sec); const narrow = mm('(max-width: 700px)');
    const setRy = () => { scene.style.setProperty('--ry', ry.toFixed(2) + 'deg'); const lim = narrow ? 0.5 : -0.05; let best = -2, bi = 0; towers.forEach((a, i) => { const c = Math.cos(((i * 360) / towers.length + ry) * Math.PI / 180); a.classList.toggle('is-back', c < lim); if (c > best) { best = c; bi = i; } }); towers.forEach((a, i) => a.classList.toggle('is-front', i === bi)); };
    const loop = (ts) => { raf = 0; if (!vis || hold || document.hidden) return; if (ts - last >= step) { const dt = last ? Math.min(ts - last, 100) : 16; last = ts; ry -= dt * 0.006; setRy(); } raf = requestAnimationFrame(loop); };
    const go = () => { if (!raf && vis && !hold) { last = 0; raf = requestAnimationFrame(loop); } };
    new IntersectionObserver((es) => { for (const e of es) { vis = e.isIntersecting; if (vis) { sec.classList.add('is-in'); go(); } } }, { threshold: 0.15 }).observe(stage);
    document.addEventListener('visibilitychange', go);
    const pause = (on) => { hold = on; if (!on) go(); };
    stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pause(true); });
    stage.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') pause(false); });
    stage.addEventListener('focusin', () => pause(true)); stage.addEventListener('focusout', () => pause(false));
    // otáčení tažením (vodorovně), svislý pohyb nechává scrollovat stránku
    let px = null, moved = 0;
    stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; px = e.clientX; moved = 0; hold = true; });
    addEventListener('pointermove', (e) => { if (px == null) return; const dx = e.clientX - px; px = e.clientX; moved += Math.abs(dx); if (moved > 4) stage.classList.add('is-drag'); ry += dx * 0.45; setRy(); }, { passive: true });
    addEventListener('pointerup', (e) => { if (px == null) return; px = null; stage.classList.remove('is-drag'); if (e.pointerType !== 'mouse') pause(false); });
    stage.addEventListener('click', (e) => { if (moved > 6 && e.target.closest('a')) e.preventDefault(); moved = 0; }, true);
    const turn = (d) => { ry += d * (360 / C.towers.length); setRy(); };
    $$('[data-ps3-rot]', sec).forEach((b) => b.addEventListener('click', () => turn(+b.dataset.ps3Rot)));
    stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); turn(e.key === 'ArrowLeft' ? -1 : 1); } });
    // věž s fokusem (Tab) se natočí dopředu
    $$('.ps3__t', sec).forEach((a) => a.addEventListener('focus', () => { const i = +a.style.getPropertyValue('--i'); const want = -i * (360 / C.towers.length); ry = want + Math.round((ry - want) / 360) * 360; setRy(); }));
    setRy();
  }

  // ---------- přenos postupu ----------
  const box = $('[data-psync]'); if (!box) return;
  const msg = (t) => { $('[data-psync-msg]', box).textContent = t; };
  const gather = () => { const d = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (OK.test(k)) { const v = get(k, null); if (v != null && !(isObj(v) && !Object.keys(v).length) && !(Array.isArray(v) && !v.length)) d[k] = v; } } } catch { /* soukromé okno */ } return d; };
  const size = (v) => (isObj(v) ? Object.keys(v).length : Array.isArray(v) ? v.length : 1);
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = (s) => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const encode = async (d) => { const s = JSON.stringify({ app: 'gta6fanpage', v: 1, d }); if (window.CompressionStream) { const st = new Blob([s]).stream().pipeThrough(new CompressionStream('deflate-raw')); return 'G6P1.' + b64(new Uint8Array(await new Response(st).arrayBuffer())); } return 'G6P0.' + b64(new TextEncoder().encode(s)); };
  const decode = async (code) => {
    code = String(code || '').trim(); if (code[0] === '{') return JSON.parse(code);
    const m = code.match(/G6P[01]\.[\w-]+/); if (!m || m[0].length > 400000) throw new Error('bad');
    const bytes = unb64(m[0].slice(5));
    if (m[0][3] === '1') { const st = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return JSON.parse(await new Response(st).text()); }
    return JSON.parse(new TextDecoder().decode(bytes));
  };
  const clean = (o) => { if (!o || o.app !== 'gta6fanpage' || !isObj(o.d)) throw new Error('bad'); const d = {}; for (const [k, v] of Object.entries(o.d)) if (OK.test(k) && v != null && JSON.stringify(v).length < 300000) d[k] = v; if (!Object.keys(d).length) throw new Error('bad'); return d; };
  const summary = (d) => { const c = { map: 0, notes: 0, trk: 0, other: 0 }; for (const [k, v] of Object.entries(d)) { if (k.startsWith('map:found')) c.map += size(v); else if (k === 'map:notes' || k === 'map:pins2') c.notes += size(v); else if (k === 'trk') c.trk += size(v); else c.other += 1; } return c; };

  let link = '';
  $('[data-psync-make]', box).addEventListener('click', async () => {
    const d = gather(); const n = Object.values(d).reduce((a, v) => a + size(v), 0);
    if (!n) { msg(S.empty); return; }
    link = C.url + '#sync=' + (await encode(d));
    const out = $('[data-psync-out]', box); out.hidden = false;
    $('[data-psync-url]', box).value = link; $('[data-psync-made]', box).textContent = tpl(S.made, { n }); msg('');
    $('[data-psync-share]', box).hidden = !navigator.share;
    const qr = $('[data-psync-qr]', box); qr.textContent = '';
    if (link.length > 2900) { qr.innerHTML = `<p>${S.qrBig.replace(/</g, '&lt;')}</p>`; return; }
    try { const m = await import(C.qr); const q = (m.default || m)(0, 'L'); q.addData(link); q.make(); qr.innerHTML = q.createSvgTag({ cellSize: 3, margin: 3, scalable: true }); const svg = $('svg', qr); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', S.qrAlt); } catch { qr.textContent = ''; }
  });
  $('[data-psync-copy]', box).addEventListener('click', () => { const i = $('[data-psync-url]', box); i.select(); (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => msg(S.copied), () => { try { document.execCommand('copy'); msg(S.copied); } catch { /* */ } }); });
  $('[data-psync-share]', box).addEventListener('click', () => { navigator.share({ url: link, title: document.title }).catch(() => {}); });
  $('[data-psync-file]', box).addEventListener('click', () => {
    const d = gather(); if (!Object.keys(d).length) { msg(S.empty); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'gta6fanpage', v: 1, at: new Date().toISOString(), d }, null, 1)], { type: 'application/json' }));
    a.download = 'gta6fanpage-progress-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  });

  // načtení: náhled v dialogu, pak sloučení nebo nahrazení
  const dlg = $('[data-psync-dlg]');
  const merge = (k, cur, inc) => {
    if (cur == null) return inc;
    if (k === 'prog' || k === 'map:explored') return Math.max(+cur || 0, +inc || 0);
    if (Array.isArray(cur) && Array.isArray(inc)) { const key = (x) => (isObj(x) && x.id != null ? 'id:' + x.id : JSON.stringify(x)); const seen = new Set(cur.map(key)); return cur.concat(inc.filter((x) => !seen.has(key(x)))); }
    if (isObj(cur) && isObj(inc)) { const o = { ...cur }; for (const [a, b] of Object.entries(inc)) { if (!(a in o)) o[a] = b; else if (typeof o[a] === 'number' && typeof b === 'number') o[a] = Math.max(o[a], b); } return o; }
    return cur;
  };
  const apply = (d, mode) => {
    let n = 0;
    try {
      if (mode === 'replace') { const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (OK.test(k)) ks.push(k); } ks.forEach((k) => localStorage.removeItem(k)); }
      for (const [k, v] of Object.entries(d)) { const cur = get(k, null); const nv = merge(k, cur, v); n += cur == null ? size(nv) : Math.max(0, size(nv) - size(cur)); localStorage.setItem(k, JSON.stringify(nv)); }
    } catch { msg(S.bad); return; }
    try { sessionStorage.setItem('ps3:done', String(n)); } catch { /* */ }
    location.replace(location.pathname + location.search + '#sync-done');
    location.reload();
  };
  const offer = async (code) => {
    let d; try { d = clean(typeof code === 'string' ? await decode(code) : code); } catch { msg(S.bad); return; }
    const c = summary(d); const ul = $('[data-psync-sum]', dlg); ul.textContent = '';
    for (const [n, l] of [[c.map, S.sumMap], [c.trk, S.sumTrk], [c.notes, S.sumNotes], [c.other, S.sumOther]]) if (n) { const li = document.createElement('li'); const b = document.createElement('b'); b.textContent = n; li.append(l + ': ', b); ul.append(li); }
    if (!dlg.showModal) { if (confirm(ul.textContent)) apply(d, 'merge'); return; }
    dlg.returnValue = ''; dlg.showModal();
    dlg.addEventListener('close', () => { const v = dlg.returnValue; if (v === 'merge' || v === 'replace') apply(d, v); else history.replaceState(null, '', location.pathname + location.search); }, { once: true });
  };
  $('[data-psync-form]', box).addEventListener('submit', (e) => { e.preventDefault(); const v = $('#psync-in', box).value; if (v.trim()) offer(v); });
  $('[data-psync-load]', box).addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (!f || f.size > 2e6) return; f.text().then((t) => { let o; try { o = JSON.parse(t); } catch { offer(t); return; } offer(o); }); e.target.value = ''; });
  try { const n = sessionStorage.getItem('ps3:done'); if (n != null) { sessionStorage.removeItem('ps3:done'); history.replaceState(null, '', location.pathname + location.search); msg(tpl(S.done, { n })); box.scrollIntoView({ block: 'center' }); } } catch { /* */ }
  if (/^#sync=/.test(location.hash)) offer(location.hash.slice(6));
})();
