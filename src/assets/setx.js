// Poradce nastavení GTA 6 (/best-settings/): volba konzole, televize a stylu → hodnoty v seznamu, živý CSS 3D náhled televize.
// Bez JS se ukáže vyvážený profil pro HDR televizi (vykreslený při buildu). Stav: #c=ps5&d=hdr&n=1000&p=b, uložený i v prohlížeči.
(() => {
  const root = document.querySelector('[data-setx]'); if (!root) return;
  const C = window.SXCFG || {}, form = root.querySelector('[data-sx-form]');
  const rows = [...document.querySelectorAll('[data-sx]')];
  const $ = (s, el = document) => el.querySelector(s);
  const KEY = 'gta6:setx';
  const num = (s) => { const m = String(s || '').match(/\d+/); return m ? +m[0] : null; };
  let st = { c: 'ps5', d: 'hdr', n: 1000, p: 'b' };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* bez úložiště */ }
  const h = new URLSearchParams(location.hash.slice(1));
  ['c', 'd', 'p'].forEach((k) => { if (h.get(k)) st[k] = h.get(k); }); if (h.get('n')) st.n = +h.get('n') || 1000;
  const setR = (name, v) => { const r = form.querySelector(`input[name="${name}"][value="${v}"]`); if (r) r.checked = true; };
  setR('sxc', st.c); setR('sxd', st.d); setR('sxp', st.p); form.sxn.value = st.n;
  const live = $('[data-sx-live]'), only = $('[data-sx-only]');
  const scr = $('[data-sx-screen]'), tvEl = $('[data-sx-tv]');
  const rv = (id) => { const r = document.getElementById('s-' + id); if (!r) return ''; return r.dataset['v' + st.p] || r.dataset.vb || ''; };

  function apply(say) {
    st.c = form.sxc.value; st.d = form.sxd.value; st.p = form.sxp.value; st.n = +form.sxn.value;
    const hdr = st.d === 'hdr'; let n = 0;
    $('[data-sx-nits]').hidden = !hdr; $('[data-sx-nitsv]').textContent = st.n;
    root.querySelectorAll('[data-sx-con]').forEach((d) => { d.hidden = d.dataset.sxCon !== st.c; });
    rows.forEach((r) => {
      const v = r.dataset.calc === 'nits' ? String(Math.round(st.n / 50) * 50) : (r.dataset['v' + st.p] || r.dataset.vb);
      const off = r.dataset.hdr != null && (r.dataset.hdr === '1') !== hdr;
      const chg = !off && v !== r.dataset.def;
      $('[data-sx-v]', r).textContent = v; $('[data-sx-tag]', r).textContent = chg ? C.change : C.keep;
      r.classList.toggle('is-chg', chg); r.hidden = off || (only.checked && !chg);
      if (chg) n++;
    });
    $('[data-sx-count]').textContent = String(C.toChange || '{n}').replace('{n}', n);
    // živý náhled
    const blur = num(rv('blur')) || 0, hit = num(rv('hit-fx')) || 5;
    scr.style.setProperty('--sxblur', (blur * 0.55).toFixed(2) + 'px');
    scr.style.setProperty('--sxtrail', Math.min(1, blur / 5).toFixed(2));
    scr.style.setProperty('--sxfx', ((hit - 1) / 4 * 0.55).toFixed(2));
    scr.style.setProperty('--sxpeak', hdr ? (1 + (st.n - 600) / 5200).toFixed(3) : '0.92');
    scr.classList.toggle('is-hdr', hdr);
    scr.classList.toggle('is-map-dyn', /Dynamic/.test(rv('minimap')));
    scr.classList.toggle('is-ret-simple', /Simple/.test(rv('reticle')));
    scr.classList.toggle('is-subs', /On/.test(rv('subs')));
    tvEl.classList.toggle('is-shake', /On/.test(rv('shake')));
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* bez úložiště */ }
    history.replaceState(null, '', `#c=${st.c}&d=${st.d}&n=${st.n}&p=${st.p}`);
    if (say && live) live.textContent = $('[data-sx-count]').textContent;
  }
  form.addEventListener('change', () => apply(true));
  form.sxn.addEventListener('input', () => apply(false));
  only.addEventListener('change', () => apply(true));
  const acts = $('[data-sx-acts]'); acts.hidden = false;
  $('[data-sx-share]').addEventListener('click', (e) => {
    const b = e.currentTarget, old = b.textContent;
    const done = () => { b.textContent = '✓ ' + C.copied; setTimeout(() => { b.textContent = old; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, () => prompt('', location.href)); else prompt('', location.href);
  });
  $('[data-sx-print]').addEventListener('click', () => { only.checked = true; apply(false); window.print(); });
  apply(false);

  // 3D: náklon televize myší, animace jen na obrazovce a bez prefers-reduced-motion
  const stage = $('[data-sx-stage]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => stage.classList.toggle('is-on', e.isIntersecting && !calm))).observe(stage);
  else if (!calm) stage.classList.add('is-on');
  if (!calm && matchMedia('(hover: hover)').matches) {
    let raf = 0;
    stage.addEventListener('pointermove', (e) => {
      const b = stage.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { tvEl.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg'); tvEl.style.setProperty('--ry', (x * 16).toFixed(2) + 'deg'); });
    });
    stage.addEventListener('pointerleave', () => { tvEl.style.removeProperty('--rx'); tvEl.style.removeProperty('--ry'); });
  }
})();
