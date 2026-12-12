// Checklist na 100 %: vážený odhad dokončení z odškrtávání (localStorage „trk“, klíče h100:*) a doplnění počítadel z mapy.
(() => {
  'use strict';
  const C = window.H100CFG; if (!C) return;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const calc = () => {
    const trk = get('trk', {}) || {}; let tot = 0; const sec = {};
    for (const it of C.items) { const v = it.need ? Math.min((+trk['h100:' + it.id] || 0) / it.need, 1) : (trk['h100:' + it.id] ? 1 : 0); tot += it.w * v; sec[it.sec] = (sec[it.sec] || 0) + it.w * v; const row = document.querySelector(`[data-h="${it.id}"]`); if (row) row.classList.toggle('is-done', v >= 1); }
    const p = Math.floor(tot * 10) / 10;
    $$('[data-h100-ring]').forEach((r) => { r.style.setProperty('--p', Math.round(tot)); r.querySelector('span').textContent = (p % 1 ? p.toFixed(1) : p) + '%'; });
    $$('[data-h100-sec]').forEach((el) => { const id = el.dataset.h100Sec; const max = C.items.filter((x) => x.sec === id).reduce((n, x) => n + x.w, 0); const v = sec[id] || 0; el.querySelector('b').textContent = Math.round(v * 10) / 10; el.querySelector('.mprog__bar span').style.width = (max ? (v / max) * 100 : 0) + '%'; });
  };
  document.addEventListener('change', () => setTimeout(calc, 0));
  document.addEventListener('click', (e) => { if (e.target.closest('.stepper button, [data-trk-reset]')) setTimeout(calc, 0); });
  // doplnit z postupu na mapě (aktuální profil mapy): id položek mapy začínají id vrstvy
  const fill = document.querySelector('[data-h100-fill]');
  fill?.addEventListener('click', () => {
    const prof = get('map:profile', 'main'); const found = get(prof === 'main' ? 'map:found' : 'map:found:' + prof, {}) || {}; const ids = Object.keys(found); let n = 0;
    for (const it of C.items) { if (!it.map) continue; const cnt = ids.filter((id) => it.map.some((l) => id.startsWith(l + '-'))).length; if (!cnt) continue; const st = document.querySelector(`[data-trk-n="h100:${it.id}"]`); const inp = st?.querySelector('input'); if (!inp) continue; const v = Math.min(it.need, Math.max(+inp.value || 0, cnt)); if (v !== +inp.value) { inp.value = v; inp.dispatchEvent(new Event('change', { bubbles: true })); n++; } }
    const msg = n ? String(C.filled).replace('%n', n) : C.none; let el = document.querySelector('.mtoast'); if (!el) { el = document.createElement('div'); el.className = 'mtoast'; el.setAttribute('role', 'status'); document.body.append(el); } el.textContent = msg; el.classList.add('is-on'); setTimeout(() => el.classList.remove('is-on'), 2600);
  });
  calc();
})();
