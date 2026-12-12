// Stránka cheatů: přepínač PS5/Xbox, kopírování kódu a procvičení zadání šipkami (klávesnice nebo tlačítka).
(() => {
  'use strict';
  const C = window.CHEATCFG || {}; const $ = (s, el = document) => el.querySelector(s); const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } } };
  const ARW = { U: '↑', D: '↓', L: '←', R: '→' }; const KEY = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' };
  let toastEl = null, tt = 0;
  const toast = (m) => { if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'mtoast'; toastEl.setAttribute('role', 'status'); document.body.append(toastEl); } toastEl.textContent = m; toastEl.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('is-on'), 2200); };
  const copy = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch { const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* */ } ta.remove(); return ok; } };

  // platforma
  const setPlat = (p) => { $$('[data-plat]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.plat === p)); $$('[data-pl-ps]').forEach((k) => { k.textContent = p === 'xbox' ? k.dataset.plXbox : k.dataset.plPs; }); ls.set('cheat:plat', p); };
  $$('[data-plat]').forEach((b) => b.addEventListener('click', () => setPlat(b.dataset.plat)));
  setPlat(ls.get('cheat:plat', 'ps') === 'xbox' ? 'xbox' : 'ps');

  // procvičení
  let open = null;
  const close = () => { if (!open) return; open.el.remove(); open.btn.setAttribute('aria-expanded', 'false'); open = null; };
  const start = (btn) => {
    const card = btn.closest('.chc'); const code = btn.dataset.chTry; if (open && open.btn === btn) { close(); return; } close();
    const el = document.createElement('div'); el.className = 'chtr'; el.tabIndex = -1; el.setAttribute('role', 'group');
    el.innerHTML = `<p class="chtr__msg" aria-live="polite">${C.hint || ''}</p><div class="chtr__slots">${[...code].map(() => '<span></span>').join('')}</div><div class="chtr__pad">${['U', 'L', 'R', 'D'].map((k) => `<button type="button" data-k="${k}" aria-label="${(C.dirs || {})[k] || k}">${ARW[k]}</button>`).join('')}</div><button type="button" class="chtr__x">${C.close || '×'}</button>`;
    card.querySelector('.chc__acts').after(el); btn.setAttribute('aria-expanded', 'true'); open = { el, btn, code, i: 0 }; el.focus({ preventScroll: true });
    const slots = $$('.chtr__slots span', el); const msg = $('.chtr__msg', el);
    const press = (k) => {
      if (!open || open.el !== el) return;
      if (open.i >= code.length) { open.i = 0; slots.forEach((s) => { s.textContent = ''; s.className = ''; }); el.classList.remove('is-ok'); msg.textContent = C.hint || ''; }
      if (code[open.i] === k) { slots[open.i].textContent = ARW[k]; slots[open.i].className = 'is-on'; open.i++; if (open.i === code.length) { el.classList.add('is-ok'); msg.textContent = C.ok || 'OK'; } }
      else { open.i = 0; slots.forEach((s) => { s.textContent = ''; s.className = ''; }); el.classList.remove('is-bad'); void el.offsetWidth; el.classList.add('is-bad'); msg.textContent = C.bad || '✕'; }
    };
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); if (e.target.closest('.chtr__x')) { close(); btn.focus(); } });
    el.addEventListener('keydown', (e) => { if (KEY[e.key]) { e.preventDefault(); press(KEY[e.key]); } else if (e.key === 'Escape') { close(); btn.focus(); } });
  };
  document.addEventListener('click', async (e) => {
    const t = e.target.closest('[data-ch-try]'); if (t) { start(t); return; }
    const c = e.target.closest('[data-ch-copy]'); if (c) { const ok = await copy(c.dataset.chCopy); toast(ok ? (C.copied || 'Copied') : c.dataset.chCopy); }
  });
  // odkaz na konkrétní cheat (#id): zvýraznit kartu
  const flash = () => { const id = decodeURIComponent(location.hash.slice(1)); if (!id) return; const el = document.getElementById(id); if (el && el.classList.contains('chc')) { el.classList.remove('is-flash'); void el.offsetWidth; el.classList.add('is-flash'); } };
  addEventListener('hashchange', flash); flash();
})();
