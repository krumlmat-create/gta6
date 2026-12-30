// 3D vitrína varianty zbraně (CSS 3D, bez knihovny). 2D silueta je v HTML vždy; vrstvy hloubky přidá skript, až je vitrína vidět.
// Bez prefers-reduced-motion a úspory dat se pomalu otáčí; tažení, šipky a tlačítka fungují vždy. Na dotyku max ~30 fps, mimo obraz stojí.
(() => {
  const sec = document.querySelector('[data-wv3]'); if (!sec) return;
  const st = sec.querySelector('[data-wv3-stage]'), obj = sec.querySelector('[data-wv3-obj]'); if (!st || !obj) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches; const SAVE = !!(navigator.connection && navigator.connection.saveData);
  const coarse = matchMedia('(pointer: coarse)').matches; const step = coarse ? 1000 / 30 : 0;
  let ry = -24, rx = 8, vis = false, built = false, raf = 0, last = 0, drag = null, idleUntil = 0;
  const paint = () => { obj.style.setProperty('--ry', ry.toFixed(1)); obj.style.setProperty('--rx', rx.toFixed(1)); };
  const build = () => { if (built) return; built = true; const src = obj.firstElementChild; const N = coarse ? 6 : 9;
    for (let i = 1; i <= N; i++) { const l = src.cloneNode(true); l.style.setProperty('--z', -i); obj.appendChild(l); }
    src.style.setProperty('--z', 0); obj.style.transform = 'rotateX(calc(var(--rx,8)*1deg)) rotateY(calc(var(--ry,-24)*1deg)) translateZ(' + (N * 0.85).toFixed(1) + 'px)'; };
  const auto = !RM && !SAVE;
  const loop = (ts) => { raf = 0; if (!vis || document.hidden) return; if (step && ts - last < step) { raf = requestAnimationFrame(loop); return; }
    const dt = last ? Math.min(64, ts - last) : 16; last = ts; if (!drag && ts > idleUntil) { ry += dt * 0.02; if (ry > 180) ry -= 360; paint(); } raf = requestAnimationFrame(loop); };
  const kick = () => { if (auto && vis && !raf) { last = 0; raf = requestAnimationFrame(loop); } };
  const hold = () => { idleUntil = performance.now() + 4000; };
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) { build(); kick(); } }, { rootMargin: '80px' }).observe(st); else { vis = true; build(); }
  document.addEventListener('visibilitychange', kick);
  const turn = (d) => { ry += d; hold(); paint(); };
  sec.querySelectorAll('[data-wv3-rot]').forEach((b) => b.addEventListener('click', () => turn(+b.dataset.wv3Rot * 30)));
  st.addEventListener('keydown', (e) => { const k = { ArrowLeft: -15, ArrowRight: 15 }[e.key]; const v = { ArrowUp: -6, ArrowDown: 6 }[e.key]; if (k) { e.preventDefault(); turn(k); } else if (v) { e.preventDefault(); rx = Math.max(-30, Math.min(40, rx + v)); hold(); paint(); } });
  st.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, ry, rx }; st.classList.add('is-drag'); try { st.setPointerCapture(e.pointerId); } catch {} });
  st.addEventListener('pointermove', (e) => { if (!drag) return; ry = drag.ry + (e.clientX - drag.x) * 0.6; rx = Math.max(-30, Math.min(40, drag.rx - (e.clientY - drag.y) * 0.3)); paint(); });
  const up = () => { if (!drag) return; drag = null; st.classList.remove('is-drag'); hold(); };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  if (coarse && !RM && window.G6T && window.G6T.ok) { let g0 = null; window.G6T.on((e) => { if (!vis || e.gamma == null) return; if (g0 == null) g0 = e.gamma; rx = 8 + Math.max(-1, Math.min(1, (e.beta - 45) / 40)) * 14; hold(); ry = -24 + Math.max(-1, Math.min(1, (e.gamma - g0) / 30)) * 60; paint(); }); }
  paint();
})();
