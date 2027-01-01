// Trezor kódů: CSS 3D trezor s klávesnicí. Číslice zužují seznam kódů (data-code), známý kód otevře dvířka.
// Bez knihovny a bez WebGL; při prefers-reduced-motion jen bez animací (řeší CSS). Klávesnice: číslice, Backspace, Esc, Enter.
(() => {
  const C = window.VKCFG; const root = document.querySelector('[data-vk]'); if (!C || !root) return;
  const $ = (s, r = root) => r.querySelector(s); const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lcd = $('[data-vk-lcd]'), box = $('[data-vk-box]'), res = $('[data-vk-res]'), inCode = $('[data-vk-in-code]'), inPlace = $('[data-vk-in-place]');
  const rows = $$('.vcode[data-code]'); const max = Math.max(...C.items.map((x) => x.c.length));
  let cur = '', t0 = 0;
  const S = C.s, tpl = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
  const setState = (st) => { box.dataset.state = st || ''; };
  const render = (final) => {
    lcd.textContent = cur || S.idle; lcd.classList.toggle('is-idle', !cur);
    const hits = cur ? C.items.filter((x) => x.c.startsWith(cur)) : [];
    const exact = C.items.filter((x) => x.c === cur);
    rows.forEach((r) => { const on = !!cur && r.dataset.code.startsWith(cur); r.classList.toggle('is-hit', on); r.classList.toggle('is-exact', !!cur && r.dataset.code === cur); });
    if (!cur) { res.textContent = ''; setState(''); return; }
    if (exact.length) {
      const x = exact[0]; inCode.textContent = x.c; inPlace.textContent = exact.map((e) => e.p).join(' · ');
      if (x.u) { lcd.textContent = S.unk; setState('unk'); res.textContent = `${x.c}: ${x.p}`; }
      else { lcd.textContent = `${x.c} ${S.ok}`; setState('open'); res.textContent = `${S.opened}: ${exact.map((e) => e.p).join(', ')}`; }
      const el = document.getElementById('k-' + x.id); if (el && final) el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
    if (!hits.length || final) { setState('no'); lcd.textContent = `${cur} ${S.no}`; res.textContent = S.none; clearTimeout(t0); t0 = setTimeout(() => box.dataset.state === 'no' && setState(''), 700); return; }
    setState(''); res.textContent = tpl(S.match, { n: hits.length, c: cur });
  };
  const press = (k) => {
    if (k === 'clear') cur = ''; else if (k === 'back') cur = cur.slice(0, -1);
    else if (k === 'enter') return render(true);
    else { if (box.dataset.state === 'open' || box.dataset.state === 'unk' || cur.length >= max) cur = ''; cur += k; }
    render(false);
  };
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-vk-key]'); if (b) { press(b.dataset.vkKey); b.classList.add('is-press'); setTimeout(() => b.classList.remove('is-press'), 120); } });
  $('[data-vk-rand]').addEventListener('click', () => { const pool = C.items.filter((x) => !x.u && x.c !== cur); cur = pool[Math.floor(Math.random() * pool.length)].c; render(true); });
  // Psaní na klávesnici, když je fokus uvnitř trezoru (nebo nikde – ne v polích formuláře)
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const a = document.activeElement;
    if (a && (a.matches('input,select,textarea,[contenteditable]') || (a !== document.body && !root.contains(a)))) return;
    if (/^[0-9]$/.test(e.key)) { press(e.key); e.preventDefault(); } else if (e.key === 'Backspace' && cur) { press('back'); e.preventDefault(); } else if (e.key === 'Escape' && cur) press('clear'); else if (e.key === 'Enter' && cur && root.contains(a) && !a.matches('button')) press('enter');
  });
  // Odkaz #k-<id> otevře trezor s tím kódem
  const fromHash = () => { const m = /^#k-(.+)$/.exec(location.hash); const x = m && C.items.find((i) => i.id === decodeURIComponent(m[1])); if (x) { cur = x.c; render(false); } };
  addEventListener('hashchange', fromHash); fromHash();
  // Kopírování kódu z karty
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-vk-copy]'); if (!b) return; const c = b.dataset.vkCopy; (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => { b.textContent = '✓'; setTimeout(() => (b.textContent = '⧉'), 1200); }).catch(() => {}); });
  // Jemný náklon trezoru za myší (jen s jemným ukazatelem a bez omezení pohybu)
  if (matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const st = $('.vk__stage'); let raf = 0;
    st.addEventListener('pointermove', (e) => { const r = st.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { box.style.setProperty('--ry', (-16 + x * 14).toFixed(1) + 'deg'); box.style.setProperty('--rx', (6 - y * 10).toFixed(1) + 'deg'); }); });
    st.addEventListener('pointerleave', () => { box.style.removeProperty('--ry'); box.style.removeProperty('--rx'); });
  }
  render(false);
})();
