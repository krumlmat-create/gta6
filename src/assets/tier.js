/* Tier list zbraní a vozidel (29. 12. 2026). Bez knihovny.
   2D řádky jsou v HTML vždy (fungují i bez JS jako odkazy). Tento skript přidá:
   záložky, vlastní úpravy (klepnutí → řádek, klávesy S/A/B/C/D/1–5/šipky, přetažení myší),
   uložení v prohlížeči, sdílení odkazem (#w=… / #v=…), obrázek PNG a CSS 3D police s náklonem. */
(() => {
  const C = window.TLCFG; if (!C) return;
  const S = C.s, TIERS = ['S', 'A', 'B', 'C', 'D', 'U'];
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* soukromý režim */ } } };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const fmt = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
  const hashArgs = () => Object.fromEntries(location.hash.replace(/^#/, '').split('&').filter(Boolean).map((p) => p.split('=')));

  const boards = {};
  $$('[data-tl]').forEach((sec) => {
    const k = sec.dataset.tl, def = new Map(C[k]); const order = C[k].map((x) => x[0]); const ids = order.slice().sort();
    const items = new Map($$('.tl__it', sec).map((a) => [a.dataset.id, a.closest('li')]));
    const rows = Object.fromEntries($$('.tl__row', sec).map((r) => [r.dataset.tier, r]));
    const live = $('[data-tl-live]', sec), note = $('[data-tl-note]', sec), hint = $('[data-tl-hint]', sec);
    const bEdit = $('[data-tl-edit]', sec), b3d = $('[data-tl-3d]', sec), bReset = $('[data-tl-reset]', sec), scene = $('.tl__scene', sec), board = $('.tl__board', sec);
    const KEY = 'g6:tier:' + k;
    const enc = (m) => ids.map((id) => m.get(id) || 'U').join('');
    const dec = (s) => (s && s.length === ids.length && /^[SABCDU]+$/.test(s) ? new Map(ids.map((id, i) => [id, s[i]])) : null);
    let shared = dec(hashArgs()[k]);
    let st = shared || dec(store.get(KEY)) || new Map(def);
    let edit = false, sel = null;

    const name = (id) => items.get(id).querySelector('span').textContent;
    const diff = () => order.filter((id) => st.get(id) !== def.get(id)).length;
    const paint = () => {
      TIERS.forEach((tr) => { const ul = $('.tl__items', rows[tr]); order.filter((id) => (st.get(id) || 'U') === tr).forEach((id) => ul.appendChild(items.get(id))); });
      rows.U.hidden = !order.some((id) => (st.get(id) || 'U') === 'U') && !edit;
      const d = diff();
      bReset.hidden = !d;
      if (shared) { note.hidden = false; note.innerHTML = ''; note.append(S.fromLink + ' '); const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = S.keepIt; b.onclick = () => { shared = null; store.set(KEY, enc(st)); history.replaceState(null, '', location.pathname + location.search + '#tl-' + k); paint(); }; note.append(b); }
      else { note.hidden = !d; note.textContent = d ? fmt(S.diff, { n: d }) : ''; }
    };
    const save = () => { if (!shared) store.set(KEY, diff() ? enc(st) : null); };
    const move = (id, tr) => {
      if (!tr || st.get(id) === tr) return;
      st.set(id, tr); save(); paint();
      live.textContent = fmt(S.moved, { n: name(id), t: tr === 'U' ? '?' : tr });
      const a = items.get(id).firstElementChild; a.classList.add('tl__it--pop'); setTimeout(() => a.classList.remove('tl__it--pop'), 450);
    };
    const pick = (id) => { $$('.tl__it--sel', sec).forEach((a) => a.classList.remove('tl__it--sel')); sel = id; if (id) { items.get(id).firstElementChild.classList.add('tl__it--sel'); live.textContent = fmt(S.picked, { n: name(id) }); } };
    const setEdit = (on) => {
      edit = on; sec.classList.toggle('tl--edit', on); bEdit.setAttribute('aria-pressed', String(on)); bEdit.textContent = on ? '✓ ' + S.done : '✎ ' + S.edit;
      hint.hidden = !on; $$('.tl__lab', sec).forEach((b) => (b.tabIndex = on ? 0 : -1)); if (!on) pick(null); paint();
    };
    bEdit.onclick = () => setEdit(!edit);
    bReset.onclick = () => { st = new Map(def); shared = null; save(); paint(); live.textContent = S.diff.replace('{n}', '0'); };

    // klik: v úpravách výběr / přesun, jinak normální odkaz
    sec.addEventListener('click', (e) => {
      if (!edit) return;
      const a = e.target.closest('.tl__it');
      if (a) { e.preventDefault(); if (dragged) return; pick(sel === a.dataset.id ? null : a.dataset.id); return; }
      const row = e.target.closest('.tl__row');
      if (row && sel) { const id = sel; move(id, row.dataset.tier); pick(null); items.get(id).firstElementChild.focus({ preventScroll: true }); }
    });
    sec.addEventListener('keydown', (e) => {
      const a = e.target.closest('.tl__it'); if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
      const id = a.dataset.id, cur = TIERS.indexOf(st.get(id) || 'U');
      let tr = null; const key = e.key.toUpperCase();
      if (!edit && /^[SABCD1-5]$/.test(key)) return;
      if ('SABCD'.includes(key) && key.length === 1) tr = key;
      else if (/^[1-5]$/.test(key)) tr = TIERS[+key - 1];
      else if (edit && e.key === 'ArrowUp') tr = TIERS[Math.max(0, cur - 1)];
      else if (edit && e.key === 'ArrowDown') tr = TIERS[Math.min(4, cur + 1)];
      else if (edit && e.key === 'Escape') { pick(null); return; }
      if (tr) { e.preventDefault(); move(id, tr); a.focus({ preventScroll: true }); }
    });

    // přetažení myší (dotyk používá klepnutí, aby se nerušilo rolování)
    let dragged = false;
    sec.addEventListener('pointerdown', (e) => {
      const a = e.target.closest('.tl__it'); if (!edit || !a || e.pointerType !== 'mouse' || e.button) return;
      const x0 = e.clientX, y0 = e.clientY; let ghost = null, over = null; dragged = false;
      const mv = (ev) => {
        if (!ghost) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return; dragged = true; ghost = a.cloneNode(true); ghost.className = 'tl__it tl__ghost'; document.body.appendChild(ghost); a.classList.add('tl__it--drag'); }
        ghost.style.transform = `translate(${ev.clientX + 8}px,${ev.clientY + 8}px)`;
        const r = document.elementFromPoint(ev.clientX, ev.clientY); const row = r && r.closest('.tl__row');
        if (over !== row) { if (over) over.classList.remove('tl__row--over'); over = row && sec.contains(row) ? row : null; if (over) over.classList.add('tl__row--over'); }
      };
      const up = () => {
        removeEventListener('pointermove', mv); removeEventListener('pointerup', up);
        if (ghost) { ghost.remove(); a.classList.remove('tl__it--drag'); if (over) { over.classList.remove('tl__row--over'); move(a.dataset.id, over.dataset.tier); } }
        setTimeout(() => (dragged = false), 0);
      };
      addEventListener('pointermove', mv); addEventListener('pointerup', up);
    });

    sec.addEventListener('dragstart', (e) => { if (edit) e.preventDefault(); }); // nativní tažení odkazu by spolklo pointermove

    // filtr typu
    const cat = $('[data-tl-cat]', sec);
    cat.onchange = () => items.forEach((li) => (li.hidden = !!cat.value && li.firstElementChild.dataset.c !== cat.value));

    // sdílení odkazem
    const sb = $('[data-tl-share]', sec);
    sb.onclick = async () => {
      const u = location.origin + location.pathname + '#' + k + '=' + enc(st);
      try { await navigator.clipboard.writeText(u); } catch (e) { window.prompt(S.shared, u); }
      const o = sb.textContent; sb.textContent = '✓ ' + S.shared; setTimeout(() => (sb.textContent = o), 1600);
    };

    // obrázek PNG (kreslený na canvas z aktuálního stavu)
    $('[data-tl-png]', sec).onclick = () => {
      const W = 1200, P = 24, LW = 130, RH = 30, F = '600 17px "Archivo Variable",system-ui,sans-serif';
      const cv = document.createElement('canvas'), cx = cv.getContext('2d'); cx.font = F;
      const COL = { S: '#FF3E9A', A: '#FF8A3D', B: '#FFD36E', C: '#2EE6D6', D: '#8B5CF6', U: '#A797C2' };
      const lay = TIERS.map((tr) => { const ns = order.filter((id) => (st.get(id) || 'U') === tr && !items.get(id).hidden).map(name); const lines = [[]]; let x = 0; ns.forEach((n) => { const w = cx.measureText(n).width + 26; if (x + w > W - LW - P * 2 && lines[lines.length - 1].length) { lines.push([]); x = 0; } lines[lines.length - 1].push(n); x += w; }); return { tr, lines, h: Math.max(64, lines.length * RH + 24) }; }).filter((r) => r.tr !== 'U' || r.lines[0].length);
      const H = 96 + lay.reduce((a, r) => a + r.h + 8, 0) + 40; cv.width = W; cv.height = H;
      cx.fillStyle = '#140B2E'; cx.fillRect(0, 0, W, H);
      const g = cx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#FF3E9A'); g.addColorStop(1, '#FFB04A'); cx.fillStyle = g; cx.fillRect(0, 0, W, 6);
      cx.fillStyle = '#FFF4EC'; cx.font = '900 34px "Archivo Variable",Impact,sans-serif'; cx.fillText(S.title + ' – ' + S.tabs[k], P, 58);
      let y = 84;
      lay.forEach((r) => {
        cx.fillStyle = COL[r.tr]; cx.fillRect(P, y, LW - 12, r.h); cx.fillStyle = '#140B2E'; cx.font = '900 40px "Archivo Variable",Impact,sans-serif'; cx.textAlign = 'center'; cx.fillText(r.tr === 'U' ? '?' : r.tr, P + (LW - 12) / 2, y + r.h / 2 + 14); cx.textAlign = 'left';
        cx.fillStyle = 'rgba(255,255,255,.05)'; cx.fillRect(P + LW, y, W - LW - P * 2, r.h);
        cx.font = F; r.lines.forEach((ln, i) => { let x = P + LW + 12; ln.forEach((n) => { const w = cx.measureText(n).width + 18; cx.fillStyle = 'rgba(255,255,255,.09)'; cx.fillRect(x, y + 12 + i * RH, w, RH - 6); cx.fillStyle = '#FFF4EC'; cx.fillText(n, x + 9, y + 12 + i * RH + 18); x += w + 8; }); });
        y += r.h + 8;
      });
      cx.fillStyle = '#A797C2'; cx.font = '500 15px system-ui,sans-serif'; cx.fillText(S.site, P, H - 16);
      cv.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'gta6-tier-list-' + k + '.png'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); });
    };

    // 3D police: jen CSS; náklon myší s rAF a jen když je scéna vidět
    const set3d = (on) => { scene.classList.toggle('tl__scene--3d', on); b3d.setAttribute('aria-pressed', String(on)); b3d.textContent = on ? S.v2d : S.v3d; store.set('g6:tier:3d', on ? '1' : '0'); };
    b3d.onclick = () => set3d(!scene.classList.contains('tl__scene--3d'));
    const pref = store.get('g6:tier:3d');
    set3d(!reduce && pref !== '0');
    if (fine && !reduce) {
      let vis = false, raf = 0, tx = 0, ty = 0;
      new IntersectionObserver(([en]) => (vis = en.isIntersecting)).observe(scene);
      scene.addEventListener('pointermove', (e) => {
        if (!vis || !scene.classList.contains('tl__scene--3d') || raf) return;
        const r = scene.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
        raf = requestAnimationFrame(() => { raf = 0; board.style.setProperty('--ry', (tx * 6).toFixed(2) + 'deg'); board.style.setProperty('--rx', (9 - ty * 5).toFixed(2) + 'deg'); });
      });
      scene.addEventListener('pointerleave', () => { board.style.removeProperty('--ry'); board.style.removeProperty('--rx'); });
    }

    $('.tl__bar', sec).hidden = false;
    paint();
    boards[k] = { sec, shared: !!shared };
  });

  // záložky (zbraně / vozidla / výdělky); bez JS jsou vidět obě tabule pod sebou
  const tabs = $('.tl__tabs'); if (!tabs) return;
  const show = (k) => { Object.entries(boards).forEach(([kk, b]) => (b.sec.hidden = kk !== k)); $$('[data-tl-tab]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tlTab === k))); };
  tabs.hidden = false;
  $$('[data-tl-tab]').forEach((b) => (b.onclick = () => { show(b.dataset.tlTab); history.replaceState(null, '', location.pathname + location.search + '#tl-' + b.dataset.tlTab); }));
  const h = hashArgs(), want = Object.keys(boards).find((k) => h[k] || location.hash === '#tl-' + k); show(want || 'w');
})();
