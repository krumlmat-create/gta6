// Interaktivní mapa Leonidy: přiblížení a posun, vrstvy, rychlé sady, filtry, počty v oblastech, seznamy,
// odškrtávání nalezených v profilech hraní, oblíbené, poznámky, vlastní značky, záloha (soubor i kód), odkazy na položky.
// Data: window.MAPCFG = { data: url JSON, layers: [výchozí vrstvy], report: mailto nebo null, t: texty }.
// Úložiště (localStorage): map:profiles, map:profile, map:found[:profil], map:fav, map:notes, map:pins, map:layers, map:flt.
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const norm = (s = '') => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* soukromé okno */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* */ } } };
  const cfg = window.MAPCFG || {}; const T = cfg.t || {};
  const tpl = (s, n) => String(s || '').replace('%n', n);

  // ---------- profily hraní a uložená data ----------
  const MAIN = 'main';
  const fkey = (id) => (id === MAIN ? 'map:found' : 'map:found:' + id);
  let profiles = ls.get('map:profiles', null); if (!Array.isArray(profiles) || !profiles.length) profiles = [{ id: MAIN, n: tpl(T.profileN || 'Profile %n', 1) }];
  let prof = ls.get('map:profile', MAIN); if (!profiles.some((p) => p.id === prof)) prof = MAIN;
  let found = ls.get(fkey(prof), {}) || {};
  const fav = ls.get('map:fav', {}) || {};
  const notes = ls.get('map:notes', {}) || {};
  let pins = (ls.get('map:pins', []) || []).filter((p) => p && p.id && Number.isFinite(p.x) && Number.isFinite(p.y));
  const saveFound = () => ls.set(fkey(prof), found);
  const savePins = () => ls.set('map:pins', pins);
  const saveProfiles = () => { ls.set('map:profiles', profiles); ls.set('map:profile', prof); };
  const paintStatic = () => $$('[data-mfound]').forEach((c) => { c.checked = !!found[c.dataset.mfound]; c.closest('.mi')?.classList.toggle('is-done', c.checked); });
  const setFound = (id, on) => { if (on) found[id] = 1; else delete found[id]; saveFound(); $$(`[data-mfound="${id}"]`).forEach((c) => { c.checked = on; c.closest('.mi')?.classList.toggle('is-done', on); }); document.dispatchEvent(new CustomEvent('map:found')); };

  // statické seznamy (stránky vrstev): zaškrtávátka synchronizovaná s mapou
  const bindStatic = (root = document) => {
    $$('[data-mfound]', root).forEach((c) => { if (c._b) return; c._b = 1; c.checked = !!found[c.dataset.mfound]; c.closest('.mi')?.classList.toggle('is-done', c.checked); c.addEventListener('change', () => setFound(c.dataset.mfound, c.checked)); });
  };
  $$('[data-mprog]').forEach((el) => { const ids = JSON.parse(el.dataset.mprog || '[]'); const paint = () => { const n = ids.filter((i) => found[i]).length; el.querySelector('b').textContent = n; el.querySelector('.mprog__bar span').style.width = (ids.length ? (n / ids.length) * 100 : 0) + '%'; }; paint(); document.addEventListener('map:found', paint); });
  bindStatic();

  // ---------- drobnosti: hláška, kopírování, kódování zálohy ----------
  let toastEl = null, toastT = 0;
  const toast = (msg) => { if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'mtoast'; toastEl.setAttribute('role', 'status'); document.body.append(toastEl); } toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2600); };
  const copy = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch { const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* */ } ta.remove(); return ok; } };
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = (s) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
  const encode = async (obj) => { const s = JSON.stringify(obj); if (window.CompressionStream) { const st = new Blob([s]).stream().pipeThrough(new CompressionStream('deflate-raw')); return 'G6M1.' + b64(new Uint8Array(await new Response(st).arrayBuffer())); } return 'G6M0.' + b64(new TextEncoder().encode(s)); };
  const decode = async (code) => { code = String(code || '').replace(/\s+/g, ''); const head = code.slice(0, 5), bytes = unb64(code.slice(5)); if (head === 'G6M1.') { const st = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return JSON.parse(await new Response(st).text()); } if (head === 'G6M0.') return JSON.parse(new TextDecoder().decode(bytes)); throw new Error('bad code'); };
  const backup = () => { const f = {}; for (const p of profiles) f[p.id] = p.id === prof ? found : ls.get(fkey(p.id), {}) || {}; return { app: 'gta6fanpage-map', v: 1, at: new Date().toISOString(), profiles, profile: prof, found: f, fav, notes, pins }; };
  const restore = (b) => {
    if (!b || b.app !== 'gta6fanpage-map' || typeof b.found !== 'object') throw new Error('bad backup');
    let added = 0;
    for (const p of Array.isArray(b.profiles) ? b.profiles : []) {
      const id = String(p.id || '').replace(/[^\w-]/g, '').slice(0, 24); if (!id) continue;
      if (!profiles.some((x) => x.id === id)) profiles.push({ id, n: String(p.n || id).slice(0, 40) });
      const cur = id === prof ? found : ls.get(fkey(id), {}) || {};
      for (const k of Object.keys(b.found[id] || {})) if (!cur[k] && /^[\w-]{3,40}$/.test(k)) { cur[k] = 1; if (id === prof) added++; }
      ls.set(fkey(id), cur); if (id === prof) found = cur;
    }
    for (const k of Object.keys(b.fav || {})) if (/^[\w-]{3,40}$/.test(k)) fav[k] = 1;
    for (const [k, v] of Object.entries(b.notes || {})) if (v && !notes[k] && /^[\w-]{3,40}$/.test(k)) notes[k] = String(v).slice(0, 2000);
    for (const p of Array.isArray(b.pins) ? b.pins : []) if (p && p.id && Number.isFinite(+p.x) && Number.isFinite(+p.y) && !pins.some((x) => x.id === p.id)) pins.push({ id: String(p.id).slice(0, 24), x: +p.x, y: +p.y, t: String(p.t || '').slice(0, 60), n: String(p.n || '').slice(0, 2000), c: /^#[0-9a-f]{6}$/i.test(p.c) ? p.c : '#FFD23F' });
    saveProfiles(); ls.set('map:fav', fav); ls.set('map:notes', notes); savePins();
    return added;
  };

  const root = $('[data-imap]');
  if (!cfg.data || !root) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = $('svg[data-lb]', root); const mk = $('[data-mk]', svg); const stage = $('.imap__stage', root);
  const pinG = document.createElementNS(NS, 'g'); pinG.setAttribute('class', 'mpins'); svg.append(pinG);
  const elLayers = $('.imap__layers', root), elList = $('.imap__list', root), elQ = $('.imap__q', root), elProf = $('[data-prof]', root), elFile = $('[data-file]', root);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PC = ['#FFD23F', '#FF3E9A', '#21C8BE', '#5B8CFF', '#FF7A1A', '#A374FF'];
  const F = Object.assign({ found: !!ls.get('map:hide', false), fav: false, ok: false, miss: false, approx: false }, ls.get('map:flt', {}) || {});
  let D = null, sel = new Set(), area = null, q = '', mode = null, pinning = false, flash = null;
  const noteOpen = new Set();

  // ---------- pohled (viewBox) ----------
  const MAPW = 1000, MAPH = 1500; let vb = { x: 0, y: 0, w: MAPW, h: MAPH }, W = 1, H = 1, lastS = 0;
  const fit = () => { const r = stage.getBoundingClientRect(); W = r.width || 1; H = r.height || 1; const a = H / W; vb = a > MAPH / MAPW ? { w: MAPW, h: MAPW * a, x: 0, y: (MAPH - MAPW * a) / 2 } : { h: MAPH, w: MAPH / a, y: 0, x: (MAPW - MAPH / a) / 2 }; apply(); };
  const clamp = () => { const mw = MAPH / (H / W) * 1.15; if (vb.w > mw) { const k = mw / vb.w; vb.w *= k; vb.h *= k; } if (vb.w < 70) { const k = 70 / vb.w; vb.w *= k; vb.h *= k; } vb.x = Math.min(Math.max(vb.x, -0.35 * vb.w), MAPW - 0.65 * vb.w); vb.y = Math.min(Math.max(vb.y, -0.35 * vb.h), MAPH - 0.65 * vb.h); };
  let raf = 0;
  const apply = () => { clamp(); svg.setAttribute('viewBox', `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`); const s = vb.w / W; svg.style.setProperty('--s', s.toFixed(3)); svg.dataset.z = s > 2.2 ? '1' : s > 0.9 ? '2' : '3'; if (Math.abs(s - lastS) / (lastS || 1) > 0.04) { lastS = s; drawMarkers(); } };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; apply(); }); };
  const zoomAt = (px, py, f) => { const mx = vb.x + (px / W) * vb.w, my = vb.y + (py / H) * vb.h; vb.w /= f; vb.h /= f; vb.x = mx - (px / W) * vb.w; vb.y = my - (py / H) * vb.h; schedule(); };
  const flyTo = (x, y, w) => { const from = { ...vb }; const h = w * (H / W); const to = { x: x - w / 2, y: y - h / 2, w, h }; if (reduce) { vb = to; apply(); return; } const t0 = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0) / 320); const e = 1 - Math.pow(1 - k, 3); vb = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e }; apply(); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };

  // posun myší / prstem, štípnutí, kolečko
  const pts = new Map(); let pan = null, pinch = null;
  svg.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) pan = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId }; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; pan = null; } });
  svg.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return; const p = pts.get(e.pointerId); const r = svg.getBoundingClientRect();
    if (pinch && pts.size === 2) { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 0 && pinch.d > 0) zoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, d / pinch.d); pinch.d = d; return; }
    if (!pan) return; const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!pan.moved && Math.hypot(e.clientX - pan.x, e.clientY - pan.y) < 5) return;
    if (!pan.moved) { pan.moved = true; try { svg.setPointerCapture(e.pointerId); } catch { /* */ } svg.classList.add('is-drag'); }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); vb.x -= dx * (vb.w / W); vb.y -= dy * (vb.h / H); schedule();
  });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { if (pan?.moved) svg._moved = Date.now(); pan = null; svg.classList.remove('is-drag'); } };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('wheel', (e) => { e.preventDefault(); const r = svg.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016))); }, { passive: false });
  svg.addEventListener('dblclick', (e) => { e.preventDefault(); if (pinning) return; const r = svg.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, 2); });
  const justMoved = () => Date.now() - (svg._moved || 0) < 250;
  new ResizeObserver(() => { const cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2, s = vb.w / W; const r = stage.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; vb.w = s * W; vb.h = s * H; vb.x = cx - vb.w / 2; vb.y = cy - vb.h / 2; lastS = 0; apply(); }).observe(stage);

  // ---------- data a filtry ----------
  const L = (i) => D.layers[i];
  const pass = (it) => sel.has(L(it[1]).id) && (!F.found || !found[it[0]]) && (!F.fav || fav[it[0]]) && (!F.ok || it[6] & 1) && (!F.miss || it[6] & 2) && (!F.approx || !(it[6] & 4)) && (!q || it._n.includes(q) || (notes[it[0]] && norm(notes[it[0]]).includes(q)));
  const visible = () => D.items.filter(pass);
  const byArea = (list) => { const m = new Map(); for (const it of list) { const a = it[2] || '_'; if (!m.has(a)) m.set(a, []); m.get(a).push(it); } return m; };
  const color = (list) => { const c = {}; for (const it of list) c[it[1]] = (c[it[1]] || 0) + 1; const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return top ? L(+top[0]).c : '#888'; };
  const refreshAll = () => { lastS = 0; drawMarkers(); renderList(); };

  function drawMarkers() {
    if (!D) return; const s = vb.w / W; const m = byArea(visible()); m.delete('_');
    let pinsA = [...m].filter(([a]) => D.areas[a]).map(([a, list]) => { const [, , x, y] = D.areas[a]; const n = list.length; return { a: [a], x, y, n, done: list.filter((it) => found[it[0]]).length, list, r: Math.min(22, 9 + 2.6 * Math.sqrt(n)) }; });
    // shlukování překrývajících se značek (v pixelech obrazovky)
    let merged = true;
    while (merged) { merged = false; outer: for (let i = 0; i < pinsA.length; i++) for (let j = i + 1; j < pinsA.length; j++) { const p = pinsA[i], o = pinsA[j]; if (Math.hypot((p.x - o.x) / s, (p.y - o.y) / s) < (p.r + o.r) * 0.9) { const n = p.n + o.n; pinsA[i] = { a: [...p.a, ...o.a], x: (p.x * p.n + o.x * o.n) / n, y: (p.y * p.n + o.y * o.n) / n, n, done: p.done + o.done, list: [...p.list, ...o.list], r: Math.min(26, 9 + 2.6 * Math.sqrt(n)) }; pinsA.splice(j, 1); merged = true; break outer; } } }
    mk.innerHTML = pinsA.map((p) => { const one = p.a.length === 1; const name = one ? D.areas[p.a[0]][0] : `${p.a.length} ${T.areasShort}`; return `<g class="mk${p.done === p.n ? ' is-done' : ''}${one && p.a[0] === area ? ' is-sel' : ''}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${s.toFixed(3)})" data-a="${p.a.join(',')}" tabindex="0" role="button" aria-label="${esc(name)}: ${p.n}"><circle r="${p.r.toFixed(1)}" fill="${color(p.list)}"${one ? '' : ' stroke-dasharray="3 2"'}/><text>${p.n}</text></g>`; }).join('');
    drawPins();
  }
  function drawPins() {
    if (!D) return; const s = vb.w / W;
    pinG.innerHTML = sel.has('mine') ? pins.map((p) => `<g class="mpin${mode === 'pin:' + p.id ? ' is-sel' : ''}" transform="translate(${(+p.x).toFixed(1)} ${(+p.y).toFixed(1)}) scale(${s.toFixed(3)})" data-pin="${esc(p.id)}" tabindex="0" role="button" aria-label="${esc(T.mine)}: ${esc(p.t)}"><path d="M0 0C-6-9-11-13.5-11-20a11 11 0 0 1 22 0c0 6.5-5 11-11 20z" fill="${esc(p.c)}"/><circle cy="-20" r="4.2"/></g>`).join('') : '';
  }
  const pick = (g) => { if (justMoved() || pinning) return; const ids = g.dataset.a.split(','); if (ids.length > 1) { const xs = ids.map((a) => D.areas[a][2]), ys = ids.map((a) => D.areas[a][3]); const w = Math.max(80, (Math.max(...xs) - Math.min(...xs)) * 2.2, (Math.max(...ys) - Math.min(...ys)) * 2.2 * (W / H)); flyTo((Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2, Math.min(w, vb.w / 1.8)); return; } selectArea(ids[0]); };
  mk.addEventListener('click', (e) => { const g = e.target.closest('.mk'); if (g) pick(g); });
  mk.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.mk')) { e.preventDefault(); pick(e.target.closest('.mk')); } });
  pinG.addEventListener('click', (e) => { const g = e.target.closest('[data-pin]'); if (!g || pinning || justMoved()) return; e.stopPropagation(); openPin(g.dataset.pin, false); });
  pinG.addEventListener('keydown', (e) => { const g = e.target.closest('[data-pin]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPin(g.dataset.pin, false); } });

  // ---------- vlastní značky ----------
  const startPinning = () => { pinning = true; root.classList.add('is-pinning'); toast(T.pinHint); };
  const stopPinning = () => { pinning = false; root.classList.remove('is-pinning'); };
  svg.addEventListener('click', (e) => { if (!pinning || justMoved()) return; const r = svg.getBoundingClientRect(); const x = vb.x + ((e.clientX - r.left) / W) * vb.w, y = vb.y + ((e.clientY - r.top) / H) * vb.h; const p = { id: 'p' + Date.now().toString(36), x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, t: `${T.pinName} ${pins.length + 1}`, n: '', c: PC[pins.length % PC.length] }; pins.push(p); savePins(); stopPinning(); if (!sel.has('mine')) { sel.add('mine'); ls.set('map:layers', [...sel]); } renderLayers(); openPin(p.id, false); });
  function openPin(id, fly) { const p = pins.find((x) => x.id === id); if (!p) return; mode = 'pin:' + id; area = null; sync(); renderList(); drawPins(); if (fly) flyTo(+p.x, +p.y, Math.min(vb.w, 220)); if (matchMedia('(max-width:900px)').matches) elList.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); setTimeout(() => $('[data-pin-t]', elList)?.focus({ preventScroll: true }), 30); }

  // ---------- panel ----------
  const ICO = { star: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L2.2 7.9l5.4-.8z"/></svg>', note: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 14.5V16h1.5l8.6-8.6-1.5-1.5zM15.3 6.2l-1.5-1.5 1.1-1.1a1 1 0 0 1 1.4 0l.1.1a1 1 0 0 1 0 1.4z"/></svg>', link: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.6 11.4a3 3 0 0 0 4.2 0l2.8-2.8a3 3 0 0 0-4.2-4.2l-.9.9M11.4 8.6a3 3 0 0 0-4.2 0l-2.8 2.8a3 3 0 0 0 4.2 4.2l.9-.9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>', flag: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 18V3m0 1h9l-2 3.5 2 3.5H5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>' };
  const itemHTML = (it) => {
    const l = L(it[1]); const f = it[6] || 0; const id = it[0]; const done = !!found[id]; const title = it[3] || l.n; const nt = notes[id] || '';
    const rep = cfg.report ? `<a class="mact" href="${esc(cfg.report + encodeURIComponent(`${title} [${id}]`))}" title="${esc(T.report)}" aria-label="${esc(T.report)}">${ICO.flag}</a>` : '';
    return `<div class="mi${done ? ' is-done' : ''}" id="mi-${esc(id)}" style="--c:${l.c}"><input type="checkbox" data-mfound="${esc(id)}" aria-label="${esc(T.found)}: ${esc(title)}"${done ? ' checked' : ''}><span><b>${esc(title)}</b><span class="mi__sub"><i></i>${esc(l.n)}${it[4] ? ' · ' + esc(it[4]) : ''}</span></span>${it[5] ? `<p>${esc(it[5])}</p>` : ''}${f ? `<span class="mi__tags">${f & 1 ? `<span class="t-ok">${esc(T.verified)}</span>` : ''}${f & 2 ? `<span class="t-miss">${esc(T.missable)}</span>` : ''}${f & 4 ? `<span>${esc(T.approx)}</span>` : ''}</span>` : ''}`
      + (noteOpen.has(id) ? `<textarea class="mi__ed" data-note-ed="${esc(id)}" rows="2" maxlength="2000" placeholder="${esc(T.notePh)}" aria-label="${esc(T.noteBtn)}: ${esc(title)}">${esc(nt)}</textarea>` : nt ? `<p class="mi__note">${esc(nt)}</p>` : '')
      + `<span class="mi__acts"><button type="button" class="mact${fav[id] ? ' is-on' : ''}" data-fav="${esc(id)}" aria-pressed="${!!fav[id]}" title="${esc(T.fav)}" aria-label="${esc(T.fav)}">${ICO.star}</button><button type="button" class="mact${nt ? ' is-on' : ''}" data-note="${esc(id)}" aria-expanded="${noteOpen.has(id)}" title="${esc(T.noteBtn)}" aria-label="${esc(T.noteBtn)}">${ICO.note}</button><button type="button" class="mact" data-link="${esc(id)}" title="${esc(T.link)}" aria-label="${esc(T.link)}">${ICO.link}</button>${rep}</span></div>`;
  };
  const refreshItem = (id) => { const el = $(`#mi-${CSS.escape(id)}`, elList); const it = D.items.find((x) => x[0] === id); if (el && it) { el.outerHTML = itemHTML(it); bindStatic(elList); } };
  const progHTML = (list) => { const n = list.filter((it) => found[it[0]]).length; return `<div class="mprog"><span>${esc(T.found)}: <b>${n}</b> / ${list.length}</span><span class="mprog__bar"><span style="width:${list.length ? (n / list.length) * 100 : 0}%"></span></span></div>`; };
  const back = `<button class="imap__back" type="button" data-back>‹ ${esc(T.allAreas)}</button>`;
  function renderList() {
    if (!D) return; root.classList.toggle('is-focus', !!(area || mode));
    if (mode && mode.startsWith('pin:')) {
      const p = pins.find((x) => 'pin:' + x.id === mode); if (!p) { mode = null; return renderList(); }
      elList.innerHTML = `${back}<h2>${esc(T.mine)}</h2><label class="mfield"><span>${esc(T.pinTitle)}</span><input data-pin-t maxlength="60" value="${esc(p.t)}"></label><label class="mfield"><span>${esc(T.noteBtn)}</span><textarea data-pin-n rows="4" maxlength="2000" placeholder="${esc(T.notePh)}">${esc(p.n)}</textarea></label><div class="mswatch" role="group" aria-label="${esc(T.pinColor)}">${PC.map((c) => `<button type="button" data-pin-c="${c}" style="--c:${c}" aria-pressed="${c === p.c}" aria-label="${c}"></button>`).join('')}</div><p class="mbtns"><button class="btn btn--light btn--sm" type="button" data-back>${esc(T.done)}</button><button class="btn btn--ghost btn--sm" type="button" data-pin-del>${esc(T.del)}</button></p>`;
      return;
    }
    if (mode === 'code') {
      elList.innerHTML = `${back}<h2>${esc(T.codeH)}</h2><p>${esc(T.codeHelp)}</p><label class="mfield"><span>${esc(T.codeLbl)}</span><textarea data-code rows="5" spellcheck="false" placeholder="G6M1.…"></textarea></label><p class="mbtns"><button class="btn btn--light btn--sm" type="button" data-code-load>${esc(T.codeLoad)}</button><button class="btn btn--ghost btn--sm" type="button" data-act="copycode">${esc(T.copyCode)}</button></p>`;
      return;
    }
    const vis = visible();
    if (area) {
      const a = D.areas[area]; const list = vis.filter((it) => it[2] === area);
      elList.innerHTML = `${back}<h2>${esc(a ? a[0] : T.unplaced)}</h2><p>${a ? esc(D.counties[a[1]].name) : ''}</p>${progHTML(list)}${list.map(itemHTML).join('') || `<p>${esc(T.empty)}</p>`}`;
    } else if (q) {
      const m = byArea(vis); const rows = [...m].sort((x, y) => y[1].length - x[1].length);
      const pinHits = sel.has('mine') ? pins.filter((p) => norm(p.t + ' ' + p.n).includes(q)) : [];
      elList.innerHTML = `<h2>${esc(T.results)}: ${vis.length + pinHits.length}</h2><p>${esc(T.resultsHint)}</p>${pinHits.length ? `<h3 class="msec">${esc(T.mine)}</h3>${pinHits.map(pinRow).join('')}` : ''}${rows.slice(0, 40).map(([a, list]) => `<h3 class="msec">${esc(D.areas[a] ? D.areas[a][0] : T.unplaced)}</h3>${list.slice(0, 30).map(itemHTML).join('')}`).join('') || (pinHits.length ? '' : `<p>${esc(T.empty)}</p>`)}`;
    } else {
      const m = byArea(vis); const rows = [...m].sort((x, y) => y[1].length - x[1].length);
      const lays = D.layers.filter((l) => sel.has(l.id));
      const stat = lays.map((l) => { const its = D.byLayer[l.i]; const n = its.filter((it) => found[it[0]]).length; return `<div class="lsrow" style="--c:${l.c}"><span class="lsrow__n"><i></i>${esc(l.n)}</span><span class="lsrow__v"><b>${n}</b>/${its.length}${l.t && l.t !== its.length ? ` <small>${esc(tpl(T.inGame, l.t))}</small>` : ''}</span><span class="mprog__bar"><span style="width:${its.length ? (n / its.length) * 100 : 0}%"></span></span><button type="button" class="lsrow__solo" data-solo="${l.id}" title="${esc(T.solo)}">${esc(T.soloShort)}</button></div>`; }).join('');
      elList.innerHTML = `<h2>${esc(T.statsH)}</h2>${lays.length ? progHTML(vis) + `<div class="lstat">${stat}</div>` : `<p>${esc(T.pickLayer)}</p>`}${sel.has('mine') && pins.length ? `<h3 class="msec">${esc(T.mine)}</h3>${pins.map(pinRow).join('')}` : ''}${rows.length ? `<h3 class="msec">${esc(T.overview)}</h3>` : ''}${rows.map(([a, list]) => `<button class="arow" type="button" data-area="${a}" style="--c:${color(list)}"><span>${esc(D.areas[a] ? D.areas[a][0] : T.unplaced)} <small>${D.areas[a] ? esc(D.counties[D.areas[a][1]].name) : ''}</small></span><span><i></i>${list.filter((it) => found[it[0]]).length}/${list.length}</span></button>`).join('')}`;
    }
    bindStatic(elList);
    if (flash) { const el = $(`#mi-${CSS.escape(flash)}`, elList); flash = null; if (el) { el.classList.add('is-flash'); el.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } }
  }
  const pinRow = (p) => `<button class="arow" type="button" data-open-pin="${esc(p.id)}" style="--c:${esc(p.c)}"><span>${esc(p.t)} ${p.n ? `<small>${esc(p.n.slice(0, 60))}</small>` : ''}</span><span><i></i></span></button>`;
  let nt = 0;
  elList.addEventListener('click', async (e) => {
    const t = e.target;
    if (t.closest('[data-back]')) { mode = null; area = null; sync(); renderList(); drawMarkers(); return; }
    const r = t.closest('[data-area]'); if (r) { selectArea(r.dataset.area); return; }
    const op = t.closest('[data-open-pin]'); if (op) { openPin(op.dataset.openPin, true); return; }
    const so = t.closest('[data-solo]'); if (so) { solo(so.dataset.solo); return; }
    const fv = t.closest('[data-fav]'); if (fv) { const id = fv.dataset.fav; if (fav[id]) delete fav[id]; else fav[id] = 1; ls.set('map:fav', fav); if (F.fav) refreshAll(); else refreshItem(id); return; }
    const no = t.closest('[data-note]'); if (no) { const id = no.dataset.note; if (noteOpen.has(id)) noteOpen.delete(id); else noteOpen.add(id); refreshItem(id); if (noteOpen.has(id)) $(`[data-note-ed="${CSS.escape(id)}"]`, elList)?.focus(); return; }
    const lk = t.closest('[data-link]'); if (lk) { const u = location.origin + location.pathname + '#i=' + encodeURIComponent(lk.dataset.link); toast((await copy(u)) ? T.copied : u); return; }
    const pc = t.closest('[data-pin-c]'); if (pc) { const p = pins.find((x) => 'pin:' + x.id === mode); if (p) { p.c = pc.dataset.pinC; savePins(); $$('[data-pin-c]', elList).forEach((b) => b.setAttribute('aria-pressed', b === pc)); drawPins(); } return; }
    if (t.closest('[data-pin-del]')) { pins = pins.filter((x) => 'pin:' + x.id !== mode); savePins(); mode = null; renderLayers(); renderList(); drawPins(); return; }
    if (t.closest('[data-code-load]')) { try { const n = restore(await decode($('[data-code]', elList).value)); afterRestore(n); } catch { toast(T.badFile); } return; }
  });
  elList.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('[data-note-ed]')) { const id = t.dataset.noteEd; const v = t.value.trim(); if (v) notes[id] = v.slice(0, 2000); else delete notes[id]; clearTimeout(nt); nt = setTimeout(() => ls.set('map:notes', notes), 250); $(`[data-note="${CSS.escape(id)}"]`, elList)?.classList.toggle('is-on', !!v); return; }
    const p = pins.find((x) => 'pin:' + x.id === mode); if (!p) return;
    if (t.matches('[data-pin-t]')) { p.t = t.value.slice(0, 60) || T.pinName; savePins(); drawPins(); }
    if (t.matches('[data-pin-n]')) { p.n = t.value.slice(0, 2000); clearTimeout(nt); nt = setTimeout(savePins, 250); }
  });
  function selectArea(a) { area = a; mode = null; sync(); renderList(); drawMarkers(); const p = D.areas[a]; if (p) flyTo(p[2], p[3], Math.min(vb.w, Math.max(160, 260 * (W / Math.max(W, 600))))); if (matchMedia('(max-width:900px)').matches) elList.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  document.addEventListener('map:found', () => { lastS = 0; drawMarkers(); if (!area && !mode) renderList(); else $$('.mprog', elList).forEach((el) => { const list = visible().filter((it) => it[2] === area); el.outerHTML = progHTML(list); }); paintProfiles(); });

  // ---------- vrstvy, rychlé sady, filtry ----------
  const soloIco = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8" cy="8" r="2.4" fill="currentColor"/></svg>';
  function renderLayers() {
    const pre = (D.presets || []).map((p) => `<button type="button" class="pchip" data-preset="${p.id}">${esc(p.n)}</button>`).join('');
    elLayers.innerHTML = `<div class="imap__pre"><span>${esc(T.presets)}</span>${pre}</div>` + D.groups.map(([g, name]) => { const ls2 = D.layers.filter((l) => l.g === g); return `<div class="imap__grp"><h3>${esc(name)}<span><button type="button" data-g-all="${g}">${esc(T.all)}</button><button type="button" data-g-none="${g}">${esc(T.none)}</button></span></h3>${ls2.map((l) => `<span class="lc"><button type="button" class="lchip" style="--c:${l.c}" data-layer="${l.id}" aria-pressed="${sel.has(l.id)}"><i></i>${esc(l.n)} <small>${l.k}${l.t && l.t !== l.k ? '/' + l.t : ''}</small></button><button type="button" class="lsolo" data-solo="${l.id}" title="${esc(T.solo)}" aria-label="${esc(T.solo)}: ${esc(l.n)}">${soloIco}</button></span>`).join('')}</div>`; }).join('')
      + `<div class="imap__grp"><h3>${esc(T.mineH)}<span><button type="button" data-addpin>${esc(T.addPin)}</button></span></h3><span class="lc"><button type="button" class="lchip" style="--c:#FFD23F" data-layer="mine" aria-pressed="${sel.has('mine')}"><i></i>${esc(T.mine)} <small>${pins.length}</small></button></span></div>`;
  }
  const layersChanged = () => { ls.set('map:layers', [...sel]); mode = null; sync(); refreshAll(); };
  function solo(id) { sel = new Set([id, ...(sel.has('mine') ? ['mine'] : [])]); renderLayers(); layersChanged(); }
  elLayers.addEventListener('click', (e) => {
    const t = e.target;
    const b = t.closest('[data-layer]'); const all = t.closest('[data-g-all]'); const none = t.closest('[data-g-none]'); const so = t.closest('[data-solo]'); const pr = t.closest('[data-preset]');
    if (t.closest('[data-addpin]')) { startPinning(); return; }
    if (so) { solo(so.dataset.solo); return; }
    if (pr) { const p = D.presets.find((x) => x.id === pr.dataset.preset); sel = new Set([...p.layers, ...(sel.has('mine') ? ['mine'] : [])]); renderLayers(); layersChanged(); return; }
    if (b) { const id = b.dataset.layer; if (sel.has(id)) sel.delete(id); else sel.add(id); b.setAttribute('aria-pressed', sel.has(id)); }
    else if (all || none) { const g = (all || none).dataset.gAll || (all || none).dataset.gNone; D.layers.filter((l) => l.g === g).forEach((l) => (all ? sel.add(l.id) : sel.delete(l.id))); renderLayers(); }
    else return;
    layersChanged();
  });
  let qt = 0; elQ.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { q = norm(elQ.value.trim()); area = null; mode = null; sync(); refreshAll(); }, 140); });
  const paintFlt = () => $$('[data-flt]', root).forEach((b) => b.setAttribute('aria-pressed', !!F[b.dataset.flt]));
  $$('[data-flt]', root).forEach((b) => b.addEventListener('click', () => { const k = b.dataset.flt; F[k] = !F[k]; if (k === 'ok' && F.ok) F.miss = false; if (k === 'miss' && F.miss) F.ok = false; ls.set('map:flt', F); ls.set('map:hide', F.found); paintFlt(); refreshAll(); }));

  // ---------- profily, záloha, ovládání mapy ----------
  function paintProfiles() { if (!elProf) return; elProf.innerHTML = profiles.map((p) => { const n = Object.keys(p.id === prof ? found : ls.get(fkey(p.id), {}) || {}).length; return `<option value="${esc(p.id)}"${p.id === prof ? ' selected' : ''}>${esc(p.n)} (${n})</option>`; }).join('') + `<option value="+">${esc(T.newProfile)}</option>`; }
  const switchProfile = (id) => { prof = id; found = ls.get(fkey(prof), {}) || {}; saveProfiles(); paintProfiles(); paintStatic(); document.dispatchEvent(new CustomEvent('map:found')); };
  const newProfile = () => { const n = prompt(T.newProfQ, tpl(T.profileN, profiles.length + 1)); if (n == null) { paintProfiles(); return; } const id = 'p' + Date.now().toString(36); profiles.push({ id, n: n.trim().slice(0, 40) || tpl(T.profileN, profiles.length + 1) }); switchProfile(id); toast(T.profileMade); };
  elProf?.addEventListener('change', () => { if (elProf.value === '+') newProfile(); else switchProfile(elProf.value); });
  const afterRestore = (n) => { paintProfiles(); paintStatic(); renderLayers(); mode = null; document.dispatchEvent(new CustomEvent('map:found')); refreshAll(); toast(tpl(T.imported, n)); };
  const download = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
  elFile?.addEventListener('change', async () => { const f = elFile.files[0]; elFile.value = ''; if (!f) return; try { afterRestore(restore(JSON.parse(await f.text()))); } catch { toast(T.badFile); } });
  root.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-act]'); if (!a) return; const act = a.dataset.act; a.closest('details')?.removeAttribute('open');
    if (act === 'export') download(`gta6-map-progress-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(backup(), null, 1));
    else if (act === 'import') elFile?.click();
    else if (act === 'copycode') { const code = await encode(backup()); const ok = await copy(code); if (mode !== 'code') { mode = 'code'; renderList(); } const ta = $('[data-code]', elList); if (ta) ta.value = code; toast(ok ? T.codeCopied : T.codeShown); }
    else if (act === 'pastecode') { mode = 'code'; area = null; renderList(); $('[data-code]', elList)?.focus(); }
    else if (act === 'newprof') newProfile();
    else if (act === 'renprof') { const p = profiles.find((x) => x.id === prof); const n = prompt(T.renameQ, p.n); if (n && n.trim()) { p.n = n.trim().slice(0, 40); saveProfiles(); paintProfiles(); } }
    else if (act === 'delprof') { if (profiles.length < 2) { toast(T.lastProfile); return; } if (!confirm(T.delQ)) return; ls.del(fkey(prof)); profiles = profiles.filter((x) => x.id !== prof); switchProfile(profiles[0].id); }
    else if (act === 'reset') { if (!confirm(T.resetQ)) return; found = {}; saveFound(); paintStatic(); paintProfiles(); document.dispatchEvent(new CustomEvent('map:found')); }
  });
  const toggleFull = (on = !root.classList.contains('is-full')) => { root.classList.toggle('is-full', on); document.documentElement.classList.toggle('imap-lock', on); $('[data-full]', root)?.setAttribute('aria-pressed', on); try { if (on && root.requestFullscreen && !document.fullscreenElement) root.requestFullscreen().catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch { /* */ } };
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && root.classList.contains('is-full')) toggleFull(false); });
  $$('[data-zoom]', root).forEach((b) => b.addEventListener('click', () => { const v = b.dataset.zoom; if (v === '0') { fit(); return; } zoomAt(W / 2, H / 2, v === '+' ? 1.6 : 1 / 1.6); }));
  $('[data-full]', root)?.addEventListener('click', () => toggleFull());
  $('.imap__ctl [data-addpin]', root)?.addEventListener('click', () => (pinning ? stopPinning() : startPinning()));
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !D) return;
    if (/input|textarea|select/i.test(e.target.tagName || '') || e.target.isContentEditable) return;
    const r = root.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const k = e.key;
    if (k === '+' || k === '=') zoomAt(W / 2, H / 2, 1.6);
    else if (k === '-' || k === '_') zoomAt(W / 2, H / 2, 1 / 1.6);
    else if (k === '0') fit();
    else if (k === 'f' || k === 'F') toggleFull();
    else if (k === 'Escape') { if (pinning) stopPinning(); else if (root.classList.contains('is-full')) toggleFull(false); else if (mode || area) { mode = null; area = null; sync(); renderList(); drawMarkers(); } return; }
    else return;
    e.preventDefault();
  });

  // ---------- adresa (#l=…&a=… a odkaz na položku #i=…) ----------
  const sync = () => { const p = new URLSearchParams(); if (sel.size) p.set('l', [...sel].join(',')); if (area) p.set('a', area); history.replaceState(null, '', p.toString() ? '#' + p.toString() : location.pathname + location.search); };
  const fromHash = () => { const p = new URLSearchParams(location.hash.slice(1)); const l = p.get('l'); if (l) sel = new Set(l.split(',').filter((id) => id === 'mine' || D.layers.some((x) => x.id === id))); const a = p.get('a'); area = a && D.areas[a] ? a : null; return p.get('i'); };
  const goItem = (id) => {
    const it = D.items.find((x) => x[0] === id); if (!it) return false;
    const l = L(it[1]); if (!sel.has(l.id)) { sel.add(l.id); ls.set('map:layers', [...sel]); }
    if (!pass(it)) { for (const k of Object.keys(F)) F[k] = false; ls.set('map:flt', F); paintFlt(); q = ''; elQ.value = ''; }
    renderLayers(); mode = null; flash = id;
    if (it[2]) selectArea(it[2]); else { q = norm(it[3]); elQ.value = it[3]; area = null; refreshAll(); }
    return true;
  };
  addEventListener('hashchange', () => { if (!D) return; const id = new URLSearchParams(location.hash.slice(1)).get('i'); if (id && goItem(id)) root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });

  fetch(cfg.data).then((r) => r.json()).then((data) => {
    D = data; D.byLayer = D.layers.map(() => []); D.layers.forEach((l, i) => { l.i = i; });
    D.items.forEach((it) => { const l = L(it[1]); D.byLayer[it[1]].push(it); it._n = norm([it[3], it[4], it[5], l.n, D.areas[it[2]]?.[0] || ''].join(' ')); });
    sel = new Set(cfg.layers?.length ? [...cfg.layers, 'mine'] : ls.get('map:layers', null) || ['cards', 'flamingos', 'mine']);
    const item = fromHash(); renderLayers(); paintFlt(); paintProfiles(); fit();
    if (!(item && goItem(item))) { renderList(); if (area) selectArea(area); }
    root.classList.add('is-ready');
  }).catch(() => { elList.innerHTML = `<p>${esc(T.error)}</p>`; });
})();
