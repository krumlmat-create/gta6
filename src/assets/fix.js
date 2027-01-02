// Oprava chyb GTA 6 (/fix-finder/): konzole + potíž → kroky od nejrychlejšího, kód chyby, zpráva pro podporu, CSS 3D schodiště.
// Bez JS zůstanou vidět všechny potíže s kroky pro obě konzole (vykreslené při buildu). Stav: #p=ps5&s=crash, vyzkoušené kroky v localStorage.
(() => {
  const root = document.querySelector('[data-fix]'); if (!root) return;
  const C = window.FXCFG || {}, form = root.querySelector('[data-fx-form]');
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEY = 'gta6:fix', fmt = (s, o) => String(s || '').replace(/\{(\w)\}/g, (_, k) => (o[k] ?? ''));
  let st = { p: 'ps5', s: 'crash', done: {}, code: '' };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* bez úložiště */ }
  if (!st.done || typeof st.done !== 'object') st.done = {};
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('p')) st.p = h.get('p'); if (h.get('s')) st.s = h.get('s');
  if (!C.plats[st.p]) st.p = 'ps5'; if (!C.syms[st.s]) st.s = Object.keys(C.syms)[0];
  const all = $('[data-fx-all]'); all.classList.add('is-js');
  const stage = $('[data-fx-stage]'), stairs = $('[data-fx-stairs]'), now = $('[data-fx-now]'), live = $('[data-fx-live]');
  const codein = $('[data-fx-codein]'), codeout = $('[data-fx-codeout]'), rep = $('[data-fx-rep]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* bez úložiště */ } };
  const k = () => st.s + ':' + st.p;
  const list = () => $(`[data-fx-sym="${st.s}"] [data-fx-plat="${st.p}"] .fx__list`);
  const items = () => { const l = list(); return l ? $$('[data-fx-step]', l) : []; };
  const tried = () => new Set(st.done[k()] || []);
  const setR = (name, v) => { const r = form.querySelector(`input[name="${name}"][value="${v}"]`); if (r) r.checked = true; };

  function report() {
    const R = C.rep, t = tried();
    const steps = items().filter((li) => t.has(li.dataset.fxStep)).map((li) => '- ' + ((C.en && C.en.steps[li.dataset.fxStep]) || $('.fx__t', li).textContent.trim()));
    rep.value = [R.head, `${R.console}: ${C.plats[st.p]}`, `${R.problem}: ${(C.en && C.en.syms[st.s]) || C.syms[st.s]}`, `${R.code}: ${(codein.value || '').trim() || R.none}`,
      `${R.ver}: ${($('[data-fx-ver]').value || '').trim()}`, `${R.what}: ${($('[data-fx-what]').value || '').trim()}`, `${R.tried}:`, ...(steps.length ? steps : ['- ' + R.none])].join('\n');
  }

  function render(say) {
    st.p = form.fxp.value; st.s = form.fxs.value;
    $$('[data-fx-sym]').forEach((s) => { s.hidden = s.dataset.fxSym !== st.s; });
    $$('[data-fx-plat]').forEach((p) => { p.hidden = p.dataset.fxPlat !== st.p; });
    const its = items(), t = tried(); let cur = -1;
    its.forEach((li, i) => {
      const id = li.dataset.fxStep, d = t.has(id); $('[data-fx-tried]', li).checked = d;
      li.classList.toggle('is-done', d); if (!d && cur < 0) cur = i;
    });
    its.forEach((li, i) => li.classList.toggle('is-cur', i === cur));
    // schodiště
    const n = its.length;
    stairs.style.setProperty('--n', n);
    stairs.innerHTML = its.map((li, i) => { const l = (li.className.match(/fx__st--l(\d)/) || [])[1] || 1; return `<button type="button" class="fx__stair fx__st--l${l}${li.classList.contains('is-done') ? ' is-done' : ''}${i === cur ? ' is-cur' : ''}" style="--i:${i}" data-go="${i}" aria-label="${fmt(C.step, { i: i + 1, n })}: ${esc($('.fx__t', li).textContent.trim())}"><span>${i + 1}</span></button>`; }).join('') + `<i class="fx__me" style="--i:${cur < 0 ? n - 1 : cur}" aria-hidden="true"></i>`;
    stage.hidden = false; now.hidden = false;
    const nk = $('[data-fx-nowk]'), nt = $('[data-fx-nowt]'), nx = $('[data-fx-next]');
    if (cur < 0) { nk.textContent = '✓'; nt.textContent = C.allTried; nx.hidden = true; }
    else { nk.textContent = fmt(C.step, { i: cur + 1, n }) + ' · ' + C.lvl[(its[cur].className.match(/fx__st--l(\d)/) || [])[1] || 1]; nt.textContent = $('.fx__t', its[cur]).textContent; nx.hidden = false; }
    $('[data-fx-done]').hidden = true;
    history.replaceState(null, '', `#p=${st.p}&s=${st.s}`);
    save(); report();
    if (say && live) live.textContent = nk.textContent + ': ' + nt.textContent;
  }
  function mark(id, on) {
    const t = tried(); if (on) t.add(id); else t.delete(id);
    st.done[k()] = [...t]; render(true);
  }

  setR('fxp', st.p); setR('fxs', st.s);
  form.addEventListener('change', (e) => { if (e.target.name === 'fxp' || e.target.name === 'fxs') render(true); });
  all.addEventListener('change', (e) => { const c = e.target.closest('[data-fx-tried]'); if (c) mark(c.dataset.fxTried, c.checked); });
  $('[data-fx-next]').addEventListener('click', () => { const li = items().find((x) => x.classList.contains('is-cur')); if (li) mark(li.dataset.fxStep, true); });
  $('[data-fx-ok]').addEventListener('click', () => { $('[data-fx-done]').hidden = false; if (live) live.textContent = $('[data-fx-done]').textContent; });
  stairs.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]'); if (!b) return; const li = items()[+b.dataset.go]; if (!li) return;
    li.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); $('[data-fx-tried]', li).focus({ preventScroll: true });
  });
  // kód chyby: přesná shoda nebo jediná shoda začátku → nastaví konzoli i potíž
  const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  codein.addEventListener('input', () => {
    const q = norm(codein.value); report();
    if (q.length < 3) { codeout.textContent = ''; return; }
    let m = C.codes.filter((c) => norm(c[0]) === q); if (!m.length) m = C.codes.filter((c) => norm(c[0]).startsWith(q));
    $$('.fx__codes tbody tr').forEach((tr) => tr.classList.toggle('is-hit', m.length === 1 && tr.dataset.fxCode === norm(m[0][0])));
    if (m.length === 1) {
      const [code, p, s, mean] = m[0]; codeout.textContent = fmt(C.codeHit, { c: code, p: C.plats[p], m: mean, s: C.syms[s] }); codeout.classList.remove('is-miss');
      if (p !== st.p || s !== st.s) { setR('fxp', p); setR('fxs', s); render(true); }
    } else if (!m.length && q.length >= 5) { codeout.textContent = fmt(C.codeMiss, { c: codein.value.trim() }); codeout.classList.add('is-miss'); }
    else codeout.textContent = '';
  });
  $$('[data-fx-ver],[data-fx-what]').forEach((i) => i.addEventListener('input', report));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-fx-go]'); if (!a) return; e.preventDefault();
    const [p, s] = a.dataset.fxGo.split(':'); setR('fxp', p); setR('fxs', s); render(true);
    root.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  });
  const copy = (txt, b) => { const old = b.textContent, done = () => { b.textContent = '✓ ' + C.copied; setTimeout(() => { b.textContent = old; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, () => prompt('', txt)); else prompt('', txt); };
  $('[data-fx-share]').addEventListener('click', (e) => copy(location.href, e.currentTarget));
  const cb = $('[data-fx-copy]'); cb.hidden = false; cb.addEventListener('click', () => copy(rep.value, cb));
  render(false);

  // 3D: schodiště se natočí za myší, animace jen v obraze a bez prefers-reduced-motion
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => stage.classList.toggle('is-on', e.isIntersecting && !calm))).observe(stage);
  if (!calm && matchMedia('(hover: hover)').matches) {
    let raf = 0;
    stage.addEventListener('pointermove', (e) => {
      const b = stage.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { stairs.style.setProperty('--ry', (-28 + x * 24).toFixed(1) + 'deg'); stairs.style.setProperty('--rx', (-20 - y * 12).toFixed(1) + 'deg'); });
    });
    stage.addEventListener('pointerleave', () => { stairs.style.removeProperty('--rx'); stairs.style.removeProperty('--ry'); });
  }
})();
