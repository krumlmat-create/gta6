// Velikost mapy: Leonida ve stejném měřítku jako jiné hry a města. Přepočet obrysu a čtverců o stejné ploše,
// pohled 2D (plocha) nebo CSS 3D vrstvy (bez knihovny a bez WebGL). Otáčení tažením, šipkami a tlačítky.
// Výchozí je 2D; 3D se nezapíná samo. Při prefers-reduced-motion jen bez animací (CSS). Stejná geometrie jako build.mjs.
(() => {
  const C = window.MSCFG; const root = document.querySelector('[data-ms]'); if (!C || !root) return;
  const $ = (s) => root.querySelector(s); const $$ = (s) => [...root.querySelectorAll(s)];
  const stage = $('[data-ms-stage]'), plane = $('[data-ms-plane]'), leo = $('[data-ms-leo]'), leoLbl = $('[data-ms-leolbl]'), km = $('[data-ms-km]'), sqs = $('[data-ms-sqs]'), scale = $('[data-ms-scale]'), ratios = $('[data-ms-ratios]'), note = $('[data-ms-note]'), rotBox = $('[data-ms-rot]');
  const fmt = (n, d = 1) => Number(n).toLocaleString(C.loc, { maximumFractionDigits: d });
  const tpl = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const byId = Object.fromEntries(C.items.map((i) => [i.id, i]));
  const [bx0, by0, bx1, by1] = C.box;
  let rz = -24;
  const state = () => ({ e: (root.querySelector('input[name="ms-est"]:checked') || {}).value, ids: $$('input[name="ms-it"]:checked').map((i) => i.value) });
  const render = () => {
    const { e, ids } = state(); const E = C.est[e]; if (!E) return;
    const its = ids.map((id) => byId[id]).filter(Boolean).sort((a, b) => b.a - a.a);
    const k = Math.sqrt(E / C.A), LW = (bx1 - bx0) * k, LH = (by1 - by0) * k;
    const F = Math.max(LW, LH, ...its.map((i) => Math.sqrt(i.a))) * 1.06; const pc = (v) => (v / F * 100).toFixed(2) + '%';
    Object.assign(leo.style, { left: pc((F - LW) / 2), top: pc((F - LH) / 2), width: pc(LW), height: pc(LH) });
    Object.assign(leoLbl.style, { left: pc((F - LW) / 2), top: pc((F - LH) / 2) });
    km.textContent = `${fmt(E)} km²`; scale.style.width = `calc(${pc(5)} * .88)`;
    // čtverce: existující přesunout (animace), nové přidat, odebrané smazat
    const have = Object.fromEntries([...sqs.children].map((n) => [n.dataset.id, n]));
    its.forEach((it, j) => {
      let n = have[it.id]; delete have[it.id];
      if (!n) { n = document.createElement('div'); n.className = 'ms__sq'; n.dataset.id = it.id; n.innerHTML = `<span>${esc(it.n)}</span>`; n.style.setProperty('--c', it.c); n.style.left = n.style.top = '50%'; n.style.width = n.style.height = '0'; sqs.appendChild(n); void n.offsetWidth; }
      const sd = Math.sqrt(it.a); n.style.setProperty('--i', j); n.style.zIndex = j + 1;
      Object.assign(n.style, { left: pc((F - sd) / 2), top: pc((F - sd) / 2), width: pc(sd), height: pc(sd) });
    });
    Object.values(have).forEach((n) => n.remove());
    ratios.innerHTML = its.map((it) => { const r = it.a / E; const t = r > 1.1 ? tpl(C.s.bigger, { a: it.n, b: 'Leonida', k: fmt(r, 1) }) : r < 1 / 1.1 ? tpl(C.s.fits, { n: fmt(1 / r, 1), b: it.n }) : tpl(C.s.same, { b: it.n }); return `<li style="--c:${it.c}">${esc(t)}</li>`; }).join('');
    note.textContent = C.notes[e] || '';
    document.querySelectorAll('[data-ms-row]').forEach((r) => { const c = r.querySelector('[data-ms-r]'); if (c) c.textContent = fmt(+r.dataset.km2 / E, 2) + '×'; });
  };
  root.addEventListener('change', (ev) => { if (ev.target.matches('input[name="ms-est"],input[name="ms-it"]')) render(); });
  // 2D / 3D
  const setView = (v) => {
    const is3 = v === '3d'; root.classList.toggle('is-3d', is3); rotBox.hidden = !is3;
    $$('[data-ms-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.msView === v)));
  };
  $$('[data-ms-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.msView)));
  const rot = (d) => { rz = Math.max(-80, Math.min(80, rz + d)); plane.style.setProperty('--rz', rz + 'deg'); };
  $$('[data-ms-r]').forEach((b) => b.addEventListener('click', () => rot(+b.dataset.msR * 15)));
  stage.addEventListener('keydown', (ev) => { if (!root.classList.contains('is-3d')) return; if (ev.key === 'ArrowLeft') { rot(-10); ev.preventDefault(); } if (ev.key === 'ArrowRight') { rot(10); ev.preventDefault(); } });
  // tažení myší/prstem (jen vodorovně, svislý pohyb nechá stránku rolovat)
  let drag = null;
  stage.addEventListener('pointerdown', (ev) => { if (!root.classList.contains('is-3d')) return; drag = { x: ev.clientX, rz }; plane.style.transition = 'none'; });
  window.addEventListener('pointermove', (ev) => { if (!drag) return; rz = Math.max(-80, Math.min(80, drag.rz + (ev.clientX - drag.x) * 0.35)); plane.style.setProperty('--rz', rz + 'deg'); });
  window.addEventListener('pointerup', () => { if (drag) { drag = null; plane.style.transition = ''; } });
  render();
})();
