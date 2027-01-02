// Interaktivní mapa Leonidy na oficiální mapě GTA VI (Leaflet): dlaždice až po ulice, kliknutelné oblasti, jednotlivé značky
// s kartou místa, názvy míst, vrstvy, rychlé sady, filtry, profily hraní, oblíbené, poznámky, vlastní značky, záloha a odkazy.
// Souřadnice: metry ve hře (x na východ, y na sever); Leaflet latlng = [y, x].
// Data: window.MAPCFG = { data, places, tiles, tileUrl, layers, report, t }. Úložiště: map:profiles, map:profile, map:found[:profil],
// map:fav, map:notes, map:pins2, map:layers, map:flt, map:names.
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
  let pins = (ls.get('map:pins2', []) || []).filter((p) => p && p.id && Number.isFinite(p.x) && Number.isFinite(p.y));
  const saveFound = () => ls.set(fkey(prof), found);
  const savePins = () => ls.set('map:pins2', pins);
  const saveProfiles = () => { ls.set('map:profiles', profiles); ls.set('map:profile', prof); };
  const paintStatic = () => $$('[data-mfound]').forEach((c) => { c.checked = !!found[c.dataset.mfound]; c.closest('.mi')?.classList.toggle('is-done', c.checked); });
  const setFound = (id, on) => { if (on) found[id] = 1; else delete found[id]; saveFound(); $$(`[data-mfound="${id}"]`).forEach((c) => { c.checked = on; c.closest('.mi')?.classList.toggle('is-done', on); }); document.dispatchEvent(new CustomEvent('map:found', { detail: id })); };
  const bindStatic = (root = document) => { $$('[data-mfound]', root).forEach((c) => { if (c._b) return; c._b = 1; c.checked = !!found[c.dataset.mfound]; c.closest('.mi')?.classList.toggle('is-done', c.checked); c.addEventListener('change', () => setFound(c.dataset.mfound, c.checked)); }); };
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
  const okId = (k) => /^[\w-]{3,40}$/.test(k);
  const backup = () => { const f = {}; for (const p of profiles) f[p.id] = p.id === prof ? found : ls.get(fkey(p.id), {}) || {}; return { app: 'gta6fanpage-map', v: 2, at: new Date().toISOString(), profiles, profile: prof, found: f, fav, notes, pins }; };
  const restore = (b) => {
    if (!b || b.app !== 'gta6fanpage-map' || typeof b.found !== 'object') throw new Error('bad backup');
    let added = 0;
    for (const p of Array.isArray(b.profiles) ? b.profiles : []) {
      const id = String(p.id || '').replace(/[^\w-]/g, '').slice(0, 24); if (!id) continue;
      if (!profiles.some((x) => x.id === id)) profiles.push({ id, n: String(p.n || id).slice(0, 40) });
      const cur = id === prof ? found : ls.get(fkey(id), {}) || {};
      for (const k of Object.keys(b.found[id] || {})) if (!cur[k] && okId(k)) { cur[k] = 1; if (id === prof) added++; }
      ls.set(fkey(id), cur); if (id === prof) found = cur;
    }
    for (const k of Object.keys(b.fav || {})) if (okId(k)) fav[k] = 1;
    for (const [k, v] of Object.entries(b.notes || {})) if (v && !notes[k] && okId(k)) notes[k] = String(v).slice(0, 2000);
    if ((b.v || 1) >= 2) for (const p of Array.isArray(b.pins) ? b.pins : []) if (p && p.id && Number.isFinite(+p.x) && Number.isFinite(+p.y) && Math.abs(+p.x) < 20000 && Math.abs(+p.y) < 20000 && !pins.some((x) => x.id === p.id)) pins.push({ id: String(p.id).slice(0, 24), x: +p.x, y: +p.y, t: String(p.t || '').slice(0, 60), n: String(p.n || '').slice(0, 2000), c: /^#[0-9a-f]{6}$/i.test(p.c) ? p.c : '#FFD23F' });
    saveProfiles(); ls.set('map:fav', fav); ls.set('map:notes', notes); savePins();
    return added;
  };

  const root = $('[data-imap]');
  if (!cfg.data || !root || !window.L) { if (root && !window.L) root.classList.add('is-ready'); return; }
  const L = window.L;
  const elMap = $('[data-lmap]', root), elLayers = $('.imap__layers', root), elList = $('.imap__list', root), elQ = $('.imap__q', root), elProf = $('[data-prof]', root), elFile = $('[data-file]', root);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PC = ['#FFD23F', '#FF3E9A', '#21C8BE', '#5B8CFF', '#FF7A1A', '#A374FF'];
  const F = Object.assign({ found: !!ls.get('map:hide', false), fav: false, ok: false, miss: false, approx: false }, ls.get('map:flt', {}) || {});
  let showNames = ls.get('map:names', true) !== false;
  let v3 = null, has3d = false; // otevřený 3D pohled (map3d.js); has3d = prohlížeč 3D umí
  let D = null, sel = new Set(), area = null, q = '', mode = null, pinning = false, flash = null, openId = null;
  const noteOpen = new Set();

  // ---------- ikonky vrstev (16×16, bílé tahy) ----------
  const IC = { fastfood: 'M2 7.2C2 4.4 4.7 2.5 8 2.5s6 1.9 6 4.7zM1.5 8.6h13v1.6h-13zM2.4 11.6h11.2c0 1.1-.9 1.9-2 1.9H4.4c-1.1 0-2-.8-2-1.9z',
    cards: 'M4.5 2.5h7a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zM6 6h4M6 8.5h4', flamingos: 'M8 14V8.5M8 8.5c3 0 4.2-2.6 2.3-4.6-1.6-1.6-4.3-.6-4.3 1.6 0 1 .8 1.4 1.6 1.2M5.5 14h5', waink: 'M3.5 5.5h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1zM6 5.5l1-2h2l1 2M8 7.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', ahol: 'M6.5 6.5h3v7h-3zM7.2 6.5V4.5h1.6v2M10.5 3.5l2-1M10.5 5.5h2.2M10.5 7.5l2 1',
    magazines: 'M2.5 3.5h4a1.5 1.5 0 0 1 1.5 1.5v8a1.2 1.2 0 0 0-1.2-1.2H2.5zM13.5 3.5h-4A1.5 1.5 0 0 0 8 5v8a1.2 1.2 0 0 1 1.2-1.2h4.3z', underwater: 'M8 4.5v9M5 7h6M3 9.5c0 2.6 2.4 4 5 4s5-1.4 5-4M8 2a1.2 1.2 0 1 0 0 2.4A1.2 1.2 0 0 0 8 2z', meditation: 'M8 13c-3 0-5.2-1.8-5.5-4.2 2.2 0 4.3 1 5.5 3 1.2-2 3.3-3 5.5-3C13.2 11.2 11 13 8 13zM8 11.8c-1.1-2.2-1.1-5.2 0-7.6 1.1 2.4 1.1 5.4 0 7.6z',
    stuntjumps: 'M2 13h12L3.5 7.5zM10 6.5l2.5-3M12.5 3.5h-2.2M12.5 3.5v2.2', bridges: 'M1.5 10.5h13M3.5 10.5V7.5M12.5 10.5V7.5M3.5 7.5c2.5 3.2 6.5 3.2 9 0M6 10.5V9.4M10 10.5V9.4', basejumps: 'M2 8a6 5.2 0 0 1 12 0M2 8l6 5.5L14 8M8 8v5.5M5 8l3 5.5M11 8l-3 5.5', knifeflights: 'M8 2v12M3 8.5l5-2.2 5 2.2M5.8 13l2.2-1 2.2 1',
    fishing: 'M2 8c2.2-3 6-3.6 9-1.2L14 4.8v6.4L11 9.2C8 11.6 4.2 11 2 8zM5 7.6h.01', game: 'M3 13c1-4 3-6 5-6s4 2 5 6M5 7.5L3.5 3l3 2.5M11 7.5l1.5-4.5-3 2.5M6.6 9.6h.01M9.4 9.6h.01', hunting: 'M8 2v3M8 11v3M2 8h3M11 8h3M8 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
    races: 'M4 14V2.5M4 3.2h8l-2 3 2 3H4', pool: 'M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM8 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', golf: 'M6 14V2.5l6 2.8L6 8.1M3.5 14h5', ranges: 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM8 7.6a.4.4 0 1 0 0 .8.4.4 0 0 0 0-.8z', gyms: 'M2 8h12M4 5v6M12 5v6M2.5 6.5v3M13.5 6.5v3', moses: 'M2 10.5l1.5-4h9l1.5 4v2.5H2zM4.8 13v1M11.2 13v1M4.5 10.5h.01M11.5 10.5h.01',
    gangops: 'M4 8a4 4 0 1 1 8 0v2.2l-1 1V13H5v-1.8l-1-1zM6.4 8.4h.01M9.6 8.4h.01M7.3 11h1.4', banks: 'M2 6.2L8 3l6 3.2zM3.5 7.5v4.5M6.5 7.5v4.5M9.5 7.5v4.5M12.5 7.5v4.5M2 13.2h12', pawn: 'M3 6l2-3h6l2 3-5 7zM3 6h10M6.5 3L8 6l1.5-3', payday: 'M10.6 5.4c0-1.1-1.2-2-2.6-2s-2.5.8-2.5 2c0 2.6 5.1 1.6 5.1 4.3 0 1.3-1.2 2.3-2.6 2.3s-2.7-.8-2.7-2.1M8 2v12', fences: 'M3 6h10l-1 8H4zM6 6V4.6a2 2 0 0 1 4 0V6',
    ammunation: 'M2 5.5h11.5v3H8.6l-1 4.5H4.4l1-4.5H2z', modshops: 'M10.2 2.2a3 3 0 0 0-2.9 4L2.6 10.9a1.4 1.4 0 0 0 2 2l4.7-4.7a3 3 0 0 0 4.2-2.7l-1.9 1.9-1.9-1.1-1-1.9z', tattoo: 'M3 13l3-1 7-7-2-2-7 7zM9.6 4.4l2 2', clothing: 'M5.5 2.5L2 4.5l1.3 2.8 1.7-.8V13.5h6V6.5l1.7.8L14 4.5l-3.5-2c-.4 1-1.4 1.6-2.5 1.6S5.9 3.5 5.5 2.5z', barbers: 'M5 4.5a1.8 1.8 0 1 0 0 .01M5 11.5a1.8 1.8 0 1 0 0 .01M6.4 5.6L13.5 12M6.4 10.4L13.5 4', paynspray: 'M5.5 6.5h5v7h-5zM6.5 6.5V4.5h3v2M9.5 3.5h2M12.5 2.5l1 .5M12.5 4.5l1-.5', carwash: 'M2.5 10.5l1.2-3.2c.2-.5.6-.8 1.1-.8h6.4c.5 0 .9.3 1.1.8l1.2 3.2v2.5h-11zM4.5 13v1M11.5 13v1M5 3.5c0 .8-.8 1.2-.8 2M8 2.5c0 .8-.8 1.2-.8 2M11 3.5c0 .8-.8 1.2-.8 2', garages: 'M2 7l6-4 6 4v7H2zM5 14V9h6v5M5 11h6', safehouses: 'M2 8l6-5 6 5M4 7v7h8V7M7 14v-3h2v3',
    trains: 'M5 2h6a1.5 1.5 0 0 1 1.5 1.5V10A1.5 1.5 0 0 1 11 11.5H5A1.5 1.5 0 0 1 3.5 10V3.5A1.5 1.5 0 0 1 5 2zM3.5 7.5h9M6 11.5L4.5 14M10 11.5l1.5 2.5', aircraft: 'M8 1.8c.7 0 1 .9 1 1.9V6l5 3v1.4l-5-1.5v3.2l1.5 1.1v.8L8 13.4 5.5 14v-.8L7 12.1V8.9l-5 1.5V9l5-3V3.7c0-1 .3-1.9 1-1.9z', marinas: 'M2 10h12l-2 3.2H4zM8 2v8M8 3l4.5 5H8',
    nightlife: 'M3 3h10L8 9zM8 9v4.5M5.5 14h5', landmarks: 'M8 2l1.8 3.8 4.2.5-3.1 2.9.8 4.1L8 11.3l-3.7 2 .8-4.1L2 6.3l4.2-.5z', secrets: 'M6 6.2a2 2 0 1 1 3 1.7c-.7.4-1 .8-1 1.6v.6M8 12.5v.3',
    weapons: "M1.5 6h9l1-1.5h2V8h-3.2l-.9 1.2H7.6L6.4 13H3.3l1.2-4.5H1.5z",
  };
  const ico = (id) => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${IC[id] || IC.landmarks}"/></svg>`;

  // ---------- mapa ----------
  const CRS = L.extend({}, L.CRS.Simple, { transformation: new L.Transformation(1 / 32, 512, -1 / 32, 512) });
  const ll = (x, y) => L.latLng(y, x);
  const LAND = L.latLngBounds(ll(-10600, -8900), ll(3400, 10200));
  const map = L.map(elMap, { crs: CRS, minZoom: -0.5, maxZoom: 8, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 100, zoomControl: false, attributionControl: true, maxBounds: LAND.pad(0.35), maxBoundsViscosity: 0.7, keyboard: true });
  map.attributionControl.setPrefix(false);
  map.createPane('mnames').style.zIndex = 560; map.createPane('mlabels').style.zIndex = 580; // názvy míst a popisky oblastí pod značkami (značky mají přednost)
  if (T.credit) map.attributionControl.addAttribution(T.credit);
  let MAN = null;
  const hasTile = (c) => { const m = MAN && MAN.z[c.z]; if (!m) return !MAN; const x = c.x - m.x0, y = c.y - m.y0; if (x < 0 || y < 0 || x >= m.w || y >= m.h) return false; const i = y * m.w + x; return !!(m.bits[i >> 3] & (1 << (i & 7))); };
  // Dlaždice se o 1 px překrývají (spolu s mix-blend-mode: normal v CSS): při zlomkovém přiblížení pak mezi nimi nejsou světlé ani tmavé čáry.
  const Tiles = L.TileLayer.extend({ _initTile(tile) { L.TileLayer.prototype._initTile.call(this, tile); const s = this.getTileSize(); tile.style.width = s.x + 1 + 'px'; tile.style.height = s.y + 1 + 'px'; }, createTile(c, done) { if (!hasTile(c)) { const d = document.createElement('div'); setTimeout(() => done(null, d), 0); return d; } return L.TileLayer.prototype.createTile.call(this, c, done); } });
  const base = new Tiles(cfg.tileUrl, { tileSize: 256, minZoom: -1, maxZoom: 8, minNativeZoom: 0, maxNativeZoom: 6, noWrap: true, keepBuffer: 4, bounds: L.latLngBounds(ll(-12032, -10240), ll(5120, 12032)), className: 'imap__tiles' });

  // značky položek a shluky
  const cluster = L.markerClusterGroup({ maxClusterRadius: (z) => (z < 1.5 ? 70 : z >= 4.5 ? 34 : 52), disableClusteringAtZoom: 5, spiderfyOnMaxZoom: true, showCoverageOnHover: false, chunkedLoading: true, chunkProgress: (d, t) => { if (d >= t) relayout(); }, removeOutsideVisibleBounds: true, iconCreateFunction: (cl) => { const ch = cl.getAllChildMarkers(); const cnt = {}; let done = 0; for (const m of ch) { cnt[m.options.c] = (cnt[m.options.c] || 0) + 1; if (found[m.options.id]) done++; } const c = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0]; const n = ch.length; const s = n < 10 ? 34 : n < 50 ? 40 : n < 200 ? 46 : 52; return L.divIcon({ className: 'mkc' + (done === n ? ' is-done' : ''), html: `<span style="--c:${c}">${n}</span>`, iconSize: [s, s] }); } });
  const markers = new Map();
  const iconFor = (it) => { const l = L_(it); const f = it[6] || 0; const cls = 'mki' + (found[it[0]] ? ' is-done' : '') + (f & 12 ? ' is-approx' : '') + (fav[it[0]] ? ' is-fav' : '') + (openId === it[0] ? ' is-open' : ''); return L.divIcon({ className: cls, html: `<span style="--c:${l.c}">${ico(l.id)}</span>`, iconSize: [26, 26], iconAnchor: [13, 13], popupAnchor: [0, -12] }); };
  const markerFor = (it) => { let m = markers.get(it[0]); if (m) return m; m = L.marker(ll(it[7], it[8]), { icon: iconFor(it), id: it[0], c: L_(it).c, keyboard: false, riseOnHover: true, title: it[3] || L_(it).n }); m.on('click', () => openItem(it, false)); markers.set(it[0], m); return m; };
  const refreshMarker = (id) => { const it = D && D.byId.get(id); const m = markers.get(id); if (it && m) { m.setIcon(iconFor(it)); if (cluster.hasLayer(m)) cluster.refreshClusters(m); } };

  // oblasti: popisky (kraje, města, čtvrti) a zvýraznění obrysu
  const labelLayer = L.layerGroup(); const hullLayer = L.layerGroup();
  let hoverHull = null;
  const showHull = (a, sticky) => { const g = D.areas[a]; if (!g) return; const h = g[6]; if (hoverHull) hullLayer.removeLayer(hoverHull); const o = { className: 'mhull' + (sticky ? ' is-sticky' : ''), interactive: false }; hoverHull = h && h.length > 2 ? L.polygon(h.map(([x, y]) => ll(x, y)), o) : L.rectangle(L.latLngBounds(ll(g[5][0], g[5][1]), ll(g[5][2], g[5][3])), o); hoverHull._sticky = !!sticky; hullLayer.addLayer(hoverHull); };
  const clearHull = (force) => { if (hoverHull && (force || !hoverHull._sticky)) { hullLayer.removeLayer(hoverHull); hoverHull = null; } if (!force && !hoverHull && area) showHull(area, true); };

  // názvy míst při přiblížení (jen ve výřezu): důležitější mají přednost, překrývající se vynecháme, obecné („Parking Lot“) až zblízka
  const nameLayer = L.layerGroup(); let PLACES = null;
  const GEN = /^(bridge|train bridge|train tunnel|tunnel|bus stop|parking lot|parking garage|parking|park|lake|pond|tank|water tower|cell tower|warehouse|guard booth|construction site|lifeguard tower|tennis court|basketball court|gas station|metro station|church|prison building|pier|dock|boat ramp|shed|barn|silo)$/i;
  const KP = { landmark: 0, airport: 0, hotel: 1, government: 1, leisure: 1, events: 1, police: 1, transportation: 1 };
  const prepPlaces = (list) => { for (const p of list) { p._g = GEN.test(p[0]); p._p = p._g ? 4 : KP[p[5]] ?? (p[5] ? 2 : 3); } return list.slice().sort((a, b) => a._p - b._p); };
  let ctx2d = null; const wcache = new Map();
  const textW = (t) => { let w = wcache.get(t); if (w == null) { if (!ctx2d) { ctx2d = document.createElement('canvas').getContext('2d'); ctx2d.font = `650 10.5px ${getComputedStyle(elMap).getPropertyValue('--ui').trim() || 'sans-serif'}`; } w = ctx2d.measureText(t).width; wcache.set(t, w); } return w; };
  const hits = (b, list) => { let n = 0; for (const o of list) if (b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) n++; return n; };
  let labelBoxes = []; let NAMED = [];
  const drawNames = () => {
    nameLayer.clearLayers(); if (!showNames || !NAMED.length || map.getZoom() < 4.75) return;
    const z = map.getZoom(); const sz = map.getSize(); const cap = z >= 6 ? 360 : 200; const gen = z >= 6; const taken = labelBoxes.slice(); const shown = []; let n = 0;
    for (const p of NAMED) {
      if (n >= cap) break; if (p._g && !gen) continue;
      const pt = map.latLngToContainerPoint(ll(p[3], p[4])); if (pt.x < -60 || pt.y < -20 || pt.x > sz.x + 20 || pt.y > sz.y + 20) continue;
      const box = [pt.x - 6, pt.y - 10, pt.x + 9 + textW(p[0]), pt.y + 6];
      if (hits(box, taken) || shown.some((o) => o.n === p[0] && Math.abs(o.x - pt.x) + Math.abs(o.y - pt.y) < 240)) continue;
      taken.push(box); shown.push({ n: p[0], x: pt.x, y: pt.y }); n++;
      const at = ll(p[3], p[4]);
      nameLayer.addLayer(L.marker(at, { icon: L.divIcon({ className: 'mpl' + (p._p < 2 ? ' mpl--hi' : ''), html: `<i></i><span>${esc(p[0])}</span>`, iconSize: null, iconAnchor: [4, 4] }), pane: 'mnames', keyboard: false, interactive: true, title: [p[0], p[1], p[2]].filter(Boolean).join(', ') }).on('click', () => L.popup({ className: 'mpop mpop--place', maxWidth: 260 }).setLatLng(at).setContent(placeHTML(p)).openOn(map)));
    }
  };
  const placeHTML = (p) => `<b>${esc(p[0])}</b><small>${esc([p[1], p[2]].filter(Boolean).join(', '))}</small>${p[6] ? `<small class="mpop__real">${esc(T.realLife)}: ${esc(p[6])}</small>` : ''}`;

  // ---------- data a filtry ----------
  const L_ = (it) => D.layers[it[1]];
  const pass = (it) => sel.has(L_(it).id) && (!F.found || !found[it[0]]) && (!F.fav || fav[it[0]]) && (!F.ok || it[6] & 1) && (!F.miss || it[6] & 2) && (!F.approx || !(it[6] & 12)) && (!q || it._n.includes(q) || (notes[it[0]] && norm(notes[it[0]]).includes(q)));
  const visible = () => D.items.filter(pass);
  const byArea = (list) => { const m = new Map(); for (const it of list) { const a = it[2] || '_'; if (!m.has(a)) m.set(a, []); m.get(a).push(it); } return m; };
  const color = (list) => { const c = {}; for (const it of list) c[it[1]] = (c[it[1]] || 0) + 1; const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return top ? D.layers[+top[0]].c : '#888'; };
  function drawMarkers() { if (!D) return; cluster.clearLayers(); cluster.addLayers(visible().filter((it) => it[7] != null).map(markerFor)); drawPins(); relayout(); if (routeOn) planRoute(); if (v3) v3.update(routeOn && route ? route.its : visible(), route); }

  // ---------- trasa sběru: nejbližší soused + 2-opt (s časovým limitem) přes nenalezená viditelná místa ----------
  // Začíná u středu výřezu (nebo u otevřeného místa). Místa s přibližnou polohou jsou v trase podle středu své oblasti.
  let routeOn = false, route = null, rScope = null; const routeLayer = L.layerGroup();
  const rPool = (sc) => visible().filter((it) => it[7] != null && !found[it[0]] && (!sc || it[2] === sc));
  const RMAX = 700;
  const planRoute = () => {
    const pool = rPool(rScope); const pts = pool.slice(0, RMAX);
    if (!pts.length) { route = { its: [], km: 0 }; routeLayer.clearLayers(); return; }
    const c = map.getCenter(); const st = openId && D.byId.get(openId); const sx = st ? st[7] : c.lng, sy = st ? st[8] : c.lat;
    const n = pts.length; const X = Float64Array.from(pts, (it) => it[7]), Y = Float64Array.from(pts, (it) => it[8]);
    const used = new Uint8Array(n); const ord = []; let cx = sx, cy = sy;
    for (let k = 0; k < n; k++) { let bi = -1, bd = Infinity; for (let i = 0; i < n; i++) { if (used[i]) continue; const d = (X[i] - cx) ** 2 + (Y[i] - cy) ** 2; if (d < bd) { bd = d; bi = i; } } used[bi] = 1; ord.push(bi); cx = X[bi]; cy = Y[bi]; }
    const dd = (a, b) => Math.hypot(X[a] - X[b], Y[a] - Y[b]); const t0 = performance.now(); let better = true;
    while (better && performance.now() - t0 < 60) { better = false; for (let i = 0; i < n - 2; i++) for (let j = i + 2; j < n - 1; j++) { const a = ord[i], b = ord[i + 1], c2 = ord[j], d = ord[j + 1]; if (dd(a, c2) + dd(b, d) < dd(a, b) + dd(c2, d) - 0.5) { for (let l = i + 1, r = j; l < r; l++, r--) [ord[l], ord[r]] = [ord[r], ord[l]]; better = true; } } }
    let m = Math.hypot(X[ord[0]] - sx, Y[ord[0]] - sy); for (let k = 1; k < n; k++) m += dd(ord[k - 1], ord[k]);
    route = { its: ord.map((i) => pts[i]), km: m / 1000, cut: pool.length > RMAX, start: [Math.round(sx), Math.round(sy)] };
    routeLayer.clearLayers(); const lls = route.its.map((it) => ll(it[7], it[8]));
    L.polyline(lls, { className: 'mroute__glow', weight: 9, interactive: false, smoothFactor: 1.5 }).addTo(routeLayer);
    L.polyline(lls, { className: 'mroute', weight: 3, interactive: false, smoothFactor: 1.5 }).addTo(routeLayer);
    L.circleMarker(lls[0], { className: 'mroute__start', radius: 8, interactive: false }).addTo(routeLayer);
  };
  const routeNext = () => { if (!route || !route.its.length) return; const it = route.its.find((x) => !found[x[0]]) || route.its[0]; if (v3) v3.focus(it); else { openItem(it, true); if (matchMedia('(max-width:900px)').matches) root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } };
  const setRoute = (on) => { routeOn = on; if (!on) rScope = null; sync(); if (on) { routeLayer.addTo(map); planRoute(); } else { route = null; routeLayer.clearLayers(); routeLayer.remove(); } if (v3) v3.update(routeOn && route ? route.its : visible(), route); renderList(); if (on && route && route.its.length) toast(tpl(T.routeToast, route.its.length)); };
  const routeHTML = (sc = null) => {
    const open = rPool(sc).length;
    if (!routeOn || (sc && rScope !== sc)) return open > 1 ? `<div class="mroute-box"><button type="button" class="btn btn--light btn--sm" data-route="1" data-rs="${sc || ''}">${esc(tpl(sc ? T.routeArea : T.routePlan, open))}</button>${sc ? '' : `<p>${esc(T.routeHint)}</p>`}</div>` : '';
    if (!route || !route.its.length) return `<div class="mroute-box is-on"><p>${esc(T.routeDone)}</p><button type="button" class="btn btn--ghost btn--sm" data-route="0">${esc(T.routeOff)}</button></div>`;
    const km = String(route.km < 10 ? route.km.toFixed(1) : Math.round(route.km)).replace('.', document.documentElement.lang === 'en' ? '.' : ','); const nx = route.its[0];
    return `<div class="mroute-box is-on">${rScope && D.areas[rScope] ? `<p class="mroute-box__sc">${esc(tpl(T.routeScope, D.areas[rScope][0]))} <button type="button" class="linkbtn" data-route="1" data-rs="">${esc(T.routeAll)}</button></p>` : ''}<p class="mroute-box__h"><b>${esc(tpl(T.routeStops, route.its.length))}</b> · ${esc(tpl(T.routeKm, km))}${route.cut ? ` · ${esc(tpl(T.routeCut, RMAX))}` : ''}</p><p>${esc(T.routeNextL)}: <b>${esc(nx[3] || L_(nx).n)}</b>${nx[2] && D.areas[nx[2]] ? ` <small>${esc(D.areas[nx[2]][0])}</small>` : ''}</p><p class="mbtns"><button type="button" class="btn btn--light btn--sm" data-route-next>${esc(T.routeGo)}</button><button type="button" class="btn btn--ghost btn--sm" data-route="1">${esc(T.routeRe)}</button><button type="button" class="btn btn--ghost btn--sm" data-route="0">${esc(T.routeOff)}</button><button type="button" class="btn btn--ghost btn--sm" data-route-share>${esc(T.routeShare)}</button></p></div>`;
  };
  document.addEventListener('map:found', () => { if (routeOn && D) { planRoute(); if (v3) v3.update(route.its, route); if (!area && !q && !mode) renderList(); } });
  const refreshAll = () => { drawMarkers(); renderList(); };

  // ---------- vlastní značky ----------
  const pinLayer = L.layerGroup(); const pinMarkers = new Map();
  const pinIcon = (p) => L.divIcon({ className: 'mpin' + (mode === 'pin:' + p.id ? ' is-sel' : ''), html: `<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 29C6 20 1.5 15.6 1.5 10a10.5 10.5 0 0 1 21 0c0 5.6-4.5 10-10.5 19z" fill="${esc(p.c)}"/><circle cx="12" cy="10" r="4"/></svg>`, iconSize: [24, 30], iconAnchor: [12, 29] });
  function drawPins() { pinLayer.clearLayers(); pinMarkers.clear(); if (!sel.has('mine')) return; for (const p of pins) { const m = L.marker(ll(p.x, p.y), { icon: pinIcon(p), draggable: true, keyboard: false, title: p.t }).on('click', () => openPin(p.id, false)).on('dragend', (e) => { const g = e.target.getLatLng(); p.x = Math.round(g.lng * 10) / 10; p.y = Math.round(g.lat * 10) / 10; savePins(); }); pinMarkers.set(p.id, m); pinLayer.addLayer(m); } }
  const startPinning = () => { pinning = true; root.classList.add('is-pinning'); toast(T.pinHint); };
  const stopPinning = () => { pinning = false; root.classList.remove('is-pinning'); };
  map.on('click', (e) => { if (!pinning) return; const p = { id: 'p' + Date.now().toString(36), x: Math.round(e.latlng.lng * 10) / 10, y: Math.round(e.latlng.lat * 10) / 10, t: `${T.pinName} ${pins.length + 1}`, n: '', c: PC[pins.length % PC.length] }; pins.push(p); savePins(); stopPinning(); if (!sel.has('mine')) { sel.add('mine'); ls.set('map:layers', [...sel]); } renderLayers(); drawPins(); openPin(p.id, false); });
  function openPin(id, fly) { const p = pins.find((x) => x.id === id); if (!p) return; mode = 'pin:' + id; area = null; clearHull(true); sync(); renderList(); drawPins(); if (fly) map.flyTo(ll(p.x, p.y), Math.max(map.getZoom(), 5), { duration: reduce ? 0 : 0.6 }); if (matchMedia('(max-width:900px)').matches) elList.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); setTimeout(() => $('[data-pin-t]', elList)?.focus({ preventScroll: true }), 30); }

  // ---------- karta položky (panel i bublina na mapě) ----------
  const SV = { star: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L2.2 7.9l5.4-.8z"/></svg>', note: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 14.5V16h1.5l8.6-8.6-1.5-1.5zM15.3 6.2l-1.5-1.5 1.1-1.1a1 1 0 0 1 1.4 0l.1.1a1 1 0 0 1 0 1.4z"/></svg>', link: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.6 11.4a3 3 0 0 0 4.2 0l2.8-2.8a3 3 0 0 0-4.2-4.2l-.9.9M11.4 8.6a3 3 0 0 0-4.2 0l-2.8 2.8a3 3 0 0 0 4.2 4.2l.9-.9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>', flag: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 18V3m0 1h9l-2 3.5 2 3.5H5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>', go: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18s-5.5-5-5.5-9a5.5 5.5 0 0 1 11 0c0 4-5.5 9-5.5 9z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="9" r="2" fill="currentColor"/></svg>' };
  const itemHTML = (it, inPop) => {
    const l = L_(it); const f = it[6] || 0; const id = it[0]; const done = !!found[id]; const title = it[3] || l.n; const nt = notes[id] || '';
    const rep = cfg.report ? `<a class="mact" href="${esc(cfg.report + encodeURIComponent(`${title} [${id}]`))}" title="${esc(T.report)}" aria-label="${esc(T.report)}">${SV.flag}</a>` : '';
    const tags = [f & 1 ? `<span class="t-ok">${esc(T.verified)}</span>` : '', f & 2 ? `<span class="t-miss">${esc(T.missable)}</span>` : '', f & 4 ? `<span>${esc(T.approx)}</span>` : f & 8 ? `<span>${esc(T.approxPos)}</span>` : '', it[9] ? `<span class="t-near">${esc(tpl(T.nearTpl, it[9]))}</span>` : ''].join('');
    return `<div class="mi${done ? ' is-done' : ''}${inPop ? ' mi--pop' : ''}" ${inPop ? '' : `id="mi-${esc(id)}"`} style="--c:${l.c}"><input type="checkbox" data-mfound="${esc(id)}" aria-label="${esc(T.found)}: ${esc(title)}"${done ? ' checked' : ''}><span><b>${esc(title)}</b><span class="mi__sub"><i></i>${esc(l.n)}${it[4] ? ' · ' + esc(it[4]) : ''}${inPop && it[2] && D.areas[it[2]] ? ' · ' + esc(D.areas[it[2]][0]) : ''}</span></span>${it[5] ? `<p>${esc(it[5])}</p>` : ''}${Array.isArray(it[10]) ? `<p class="mi__lnk">${it[10].map(([n, u]) => `<a href="${esc(u)}">${esc(n)} →</a>`).join(' ')}</p>` : ''}${tags ? `<span class="mi__tags">${tags}</span>` : ''}`
      + (noteOpen.has(id) ? `<textarea class="mi__ed" data-note-ed="${esc(id)}" rows="2" maxlength="2000" placeholder="${esc(T.notePh)}" aria-label="${esc(T.noteBtn)}: ${esc(title)}">${esc(nt)}</textarea>` : nt ? `<p class="mi__note">${esc(nt)}</p>` : '')
      + `<span class="mi__acts">${!inPop && it[7] != null ? `<button type="button" class="mact" data-go="${esc(id)}" title="${esc(T.onMap)}" aria-label="${esc(T.onMap)}">${SV.go}</button>` : ''}${inPop && has3d ? `<button type="button" class="mact mact--3d" data-in3d title="${esc(T.v3dOpen)}" aria-label="${esc(T.v3dOpen)}">3D</button>` : ''}<button type="button" class="mact${fav[id] ? ' is-on' : ''}" data-fav="${esc(id)}" aria-pressed="${!!fav[id]}" title="${esc(T.fav)}" aria-label="${esc(T.fav)}">${SV.star}</button><button type="button" class="mact${nt ? ' is-on' : ''}" data-note="${esc(id)}" aria-expanded="${noteOpen.has(id)}" title="${esc(T.noteBtn)}" aria-label="${esc(T.noteBtn)}">${SV.note}</button><button type="button" class="mact" data-link="${esc(id)}" title="${esc(T.link)}" aria-label="${esc(T.link)}">${SV.link}</button>${rep}</span></div>`;
  };
  const pop = L.popup({ className: 'mpop', maxWidth: 320, minWidth: 240, autoPanPadding: [30, 30], closeButton: true });
  const popContent = (it) => `<div class="mpop__in">${itemHTML(it, true)}</div>`;
  const openItem = (it, fly) => {
    if (it[7] == null) return; const prev = openId; openId = it[0]; if (prev && prev !== it[0]) refreshMarker(prev); refreshMarker(it[0]);
    const go = () => { pop.setLatLng(ll(it[7], it[8])).setContent(popContent(it)).openOn(map); };
    if (fly) { const m = markers.get(it[0]); map.flyTo(ll(it[7], it[8]), Math.max(map.getZoom(), 5.5), { duration: reduce ? 0 : 0.7 }); map.once('moveend', () => { if (m && cluster.hasLayer(m) && !cluster.getVisibleParent(m)) cluster.zoomToShowLayer(m, go); else go(); }); } else go();
  };
  map.on('popupopen', (e) => { const el = e.popup.getElement(); if (el) bindStatic(el); });
  map.on('popupclose', (e) => { if (e.popup === pop && openId) { const p = openId; openId = null; refreshMarker(p); } });
  const refreshItem = (id) => { const it = D.byId.get(id); if (!it) return; const el = $(`#mi-${CSS.escape(id)}`, elList); if (el) { el.outerHTML = itemHTML(it, false); bindStatic(elList); } if (openId === id && pop.isOpen()) { pop.setContent(popContent(it)); bindStatic(pop.getElement()); } refreshMarker(id); };
  const progHTML = (list) => { const n = list.filter((it) => found[it[0]]).length; return `<div class="mprog"><span>${esc(T.found)}: <b>${n}</b> / ${list.length}</span><span class="mprog__bar"><span style="width:${list.length ? (n / list.length) * 100 : 0}%"></span></span></div>`; };
  const back = `<button class="imap__back" type="button" data-back>‹ ${esc(T.allAreas)}</button>`;
  const pinRow = (p) => `<button class="arow" type="button" data-open-pin="${esc(p.id)}" style="--c:${esc(p.c)}"><span>${esc(p.t)} ${p.n ? `<small>${esc(p.n.slice(0, 60))}</small>` : ''}</span><span><i></i></span></button>`;
  function renderList() {
    if (!D) return; root.classList.toggle('is-focus', !!(area || mode));
    if (mode && mode.startsWith('pin:')) {
      const p = pins.find((x) => 'pin:' + x.id === mode); if (!p) { mode = null; return renderList(); }
      elList.innerHTML = `${back}<h2>${esc(T.mine)}</h2><p>${esc(T.pinDrag)}</p><label class="mfield"><span>${esc(T.pinTitle)}</span><input data-pin-t maxlength="60" value="${esc(p.t)}"></label><label class="mfield"><span>${esc(T.noteBtn)}</span><textarea data-pin-n rows="4" maxlength="2000" placeholder="${esc(T.notePh)}">${esc(p.n)}</textarea></label><div class="mswatch" role="group" aria-label="${esc(T.pinColor)}">${PC.map((c) => `<button type="button" data-pin-c="${c}" style="--c:${c}" aria-pressed="${c === p.c}" aria-label="${c}"></button>`).join('')}</div><p class="mbtns"><button class="btn btn--light btn--sm" type="button" data-back>${esc(T.done)}</button><button class="btn btn--ghost btn--sm" type="button" data-pin-del>${esc(T.del)}</button></p>`;
      return;
    }
    if (mode === 'code') { elList.innerHTML = `${back}<h2>${esc(T.codeH)}</h2><p>${esc(T.codeHelp)}</p>${cfg.sync && T.syncAll ? `<p class="msync"><a href="${esc(cfg.sync)}">${esc(T.syncAll)} ›</a></p>` : ''}<label class="mfield"><span>${esc(T.codeLbl)}</span><textarea data-code rows="5" spellcheck="false" placeholder="G6M1.…"></textarea></label><p class="mbtns"><button class="btn btn--light btn--sm" type="button" data-code-load>${esc(T.codeLoad)}</button><button class="btn btn--ghost btn--sm" type="button" data-act="copycode">${esc(T.copyCode)}</button></p>`; return; }
    const vis = visible();
    if (area) {
      const a = D.areas[area];
      if (a && a[4] === 1) { const list = vis.filter((it) => it[2] && D.areas[it[2]] && D.areas[it[2]][1] === a[1]); const rows = [...byArea(list)].sort((x, y) => y[1].length - x[1].length);
        elList.innerHTML = `${back}<h2>${esc(a[0])}</h2><p>${esc(T.countyHint)}</p>${progHTML(list)}${rows.map(([b, l2]) => `<button class="arow" type="button" data-area="${b}" style="--c:${color(l2)}"><span>${esc(D.areas[b][0])}</span><span><i></i>${l2.filter((it) => found[it[0]]).length}/${l2.length}</span></button>`).join('') || `<p>${esc(T.empty)}</p>`}`;
      } else { const list = vis.filter((it) => it[2] === area);
        elList.innerHTML = `${back}<h2>${esc(a ? a[0] : T.unplaced)}</h2><p>${a ? esc(D.counties[a[1]].name) : ''}</p>${progHTML(list)}${a ? routeHTML(area) : ''}${list.map((it) => itemHTML(it, false)).join('') || `<p>${esc(T.empty)}</p>`}`; }
    } else if (q) {
      const m = byArea(vis); const rows = [...m].sort((x, y) => y[1].length - x[1].length);
      const pinHits = sel.has('mine') ? pins.filter((p) => norm(p.t + ' ' + p.n).includes(q)) : [];
      const seen = new Set(); const placeHits = PLACES ? PLACES.filter((p) => { if (!norm(p[0] + ' ' + p[1] + ' ' + p[2]).includes(q)) return false; const k = p[0] + '|' + p[1] + '|' + p[2]; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 12) : [];
      elList.innerHTML = `<h2>${esc(T.results)}: ${vis.length + pinHits.length}</h2><p>${esc(T.resultsHint)}</p>${pinHits.length ? `<h3 class="msec">${esc(T.mine)}</h3>${pinHits.map(pinRow).join('')}` : ''}${rows.slice(0, 40).map(([a, list]) => `<h3 class="msec">${esc(D.areas[a] ? D.areas[a][0] : T.unplaced)}</h3>${list.slice(0, 30).map((it) => itemHTML(it, false)).join('')}`).join('')}${placeHits.length ? `<h3 class="msec">${esc(T.placesH)}</h3>${placeHits.map((p) => `<button class="arow" type="button" data-place="${esc(p[3] + ',' + p[4])}" data-place-n="${esc(p[0])}"><span>${esc(p[0])} <small>${esc([p[1], p[2]].filter(Boolean).join(', '))}</small></span><span>›</span></button>`).join('')}` : ''}${!vis.length && !pinHits.length && !placeHits.length ? `<p>${esc(T.empty)}</p>` : ''}`;
    } else {
      const m = byArea(vis); const rows = [...m].sort((x, y) => y[1].length - x[1].length);
      const lays = D.layers.filter((l) => sel.has(l.id));
      const stat = lays.map((l) => { const its = D.byLayer[l.i]; const n = its.filter((it) => found[it[0]]).length; return `<div class="lsrow" style="--c:${l.c}"><span class="lsrow__n"><i class="lsrow__ic">${ico(l.id)}</i>${esc(l.n)}</span><span class="lsrow__v"><b>${n}</b>/${its.length}${l.t && l.t !== its.length ? ` <small>${esc(tpl(T.inGame, l.t))}</small>` : ''}</span><span class="mprog__bar"><span style="width:${its.length ? (n / its.length) * 100 : 0}%"></span></span><button type="button" class="lsrow__solo" data-solo="${l.id}" title="${esc(T.solo)}">${esc(T.soloShort)}</button></div>`; }).join('');
      elList.innerHTML = `<h2>${esc(T.statsH)}</h2>${lays.length ? progHTML(vis) + `<div class="lstat">${stat}</div>` + routeHTML() : `<p>${esc(T.pickLayer)}</p>`}${sel.has('mine') && pins.length ? `<h3 class="msec">${esc(T.mine)}</h3>${pins.map(pinRow).join('')}` : ''}${rows.length ? `<h3 class="msec">${esc(T.overview)}</h3>` : ''}${rows.map(([a, list]) => `<button class="arow" type="button" data-area="${a}" style="--c:${color(list)}"><span>${esc(D.areas[a] ? D.areas[a][0] : T.unplaced)} <small>${D.areas[a] ? esc(D.counties[D.areas[a][1]].name) : ''}</small></span><span><i></i>${list.filter((it) => found[it[0]]).length}/${list.length}</span></button>`).join('')}`;
    }
    bindStatic(elList);
    if (flash) { const el = $(`#mi-${CSS.escape(flash)}`, elList); flash = null; if (el) { el.classList.add('is-flash'); el.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } }
  }
  let nt = 0;
  const onCardClick = async (e) => {
    const t = e.target;
    const fv = t.closest('[data-fav]'); if (fv) { const id = fv.dataset.fav; if (fav[id]) delete fav[id]; else fav[id] = 1; ls.set('map:fav', fav); if (F.fav) refreshAll(); else refreshItem(id); return true; }
    const no = t.closest('[data-note]'); if (no) { const id = no.dataset.note; const inPop = !!no.closest('.mpop'); if (noteOpen.has(id)) noteOpen.delete(id); else noteOpen.add(id); refreshItem(id); if (noteOpen.has(id)) $(`${inPop ? '.mpop ' : '.imap__list '}[data-note-ed="${CSS.escape(id)}"]`, root)?.focus(); return true; }
    const lk = t.closest('[data-link]'); if (lk) { const u = location.origin + location.pathname + '#i=' + encodeURIComponent(lk.dataset.link); toast((await copy(u)) ? T.copied : u); return true; }
    return false;
  };
  const onNoteInput = (t) => { if (!t.matches('[data-note-ed]')) return false; const id = t.dataset.noteEd; const v = t.value.trim(); if (v) notes[id] = v.slice(0, 2000); else delete notes[id]; clearTimeout(nt); nt = setTimeout(() => ls.set('map:notes', notes), 250); $$(`[data-note="${CSS.escape(id)}"]`).forEach((b) => b.classList.toggle('is-on', !!v)); return true; };
  elMap.addEventListener('click', (e) => { if (e.target.closest('[data-in3d]')) { toggle3d(); return; } if (e.target.closest('.mpop')) onCardClick(e); });
  elMap.addEventListener('input', (e) => { if (e.target.closest('.mpop')) onNoteInput(e.target); });
  elList.addEventListener('click', async (e) => {
    const t = e.target;
    if (t.closest('[data-back]')) { mode = null; area = null; clearHull(true); sync(); renderList(); return; }
    const r = t.closest('[data-area]'); if (r) { selectArea(r.dataset.area, true); return; }
    const op = t.closest('[data-open-pin]'); if (op) { openPin(op.dataset.openPin, true); return; }
    const so = t.closest('[data-solo]'); if (so) { solo(so.dataset.solo); return; }
    if (t.closest('[data-route-share]') && route) { const p = new URLSearchParams(location.hash.slice(1)); p.delete('i'); p.set('c', route.start.join(',')); const u = location.origin + location.pathname + '#' + p.toString(); toast((await copy(u)) ? T.routeCopied : u); return; }
    const rt = t.closest('[data-route]'); if (rt) { if (rt.hasAttribute('data-rs')) rScope = rt.dataset.rs || null; setRoute(rt.dataset.route === '1'); $('[data-route-next], [data-route]', elList)?.focus(); return; }
    if (t.closest('[data-route-next]')) { routeNext(); return; }
    const go = t.closest('[data-go]'); if (go) { const it = D.byId.get(go.dataset.go); if (it) { if (v3) v3.focus(it); else openItem(it, true); if (matchMedia('(max-width:900px)').matches) root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } return; }
    const pl = t.closest('[data-place]'); if (pl) { const [x, y] = pl.dataset.place.split(',').map(Number); map.flyTo(ll(x, y), 6, { duration: reduce ? 0 : 0.8 }); const p = PLACES && PLACES.find((r) => r[0] === pl.dataset.placeN && r[3] === x && r[4] === y); L.popup({ className: 'mpop mpop--place', maxWidth: 260 }).setLatLng(ll(x, y)).setContent(p ? placeHTML(p) : `<b>${esc(pl.dataset.placeN)}</b>`).openOn(map); return; }
    if (await onCardClick(e)) return;
    const pc = t.closest('[data-pin-c]'); if (pc) { const p = pins.find((x) => 'pin:' + x.id === mode); if (p) { p.c = pc.dataset.pinC; savePins(); $$('[data-pin-c]', elList).forEach((b) => b.setAttribute('aria-pressed', b === pc)); drawPins(); } return; }
    if (t.closest('[data-pin-del]')) { pins = pins.filter((x) => 'pin:' + x.id !== mode); savePins(); mode = null; renderLayers(); renderList(); drawPins(); return; }
    if (t.closest('[data-code-load]')) { try { const n = restore(await decode($('[data-code]', elList).value)); afterRestore(n); } catch { toast(T.badFile); } }
  });
  elList.addEventListener('input', (e) => {
    const t = e.target; if (onNoteInput(t)) return;
    const p = pins.find((x) => 'pin:' + x.id === mode); if (!p) return;
    if (t.matches('[data-pin-t]')) { p.t = t.value.slice(0, 60) || T.pinName; savePins(); drawPins(); }
    if (t.matches('[data-pin-n]')) { p.n = t.value.slice(0, 2000); clearTimeout(nt); nt = setTimeout(savePins, 250); }
  });
  function selectArea(a, fly) {
    area = a; mode = null; sync(); renderList(); const g = D.areas[a];
    if (g) { if (g[4] > 1) showHull(a, true); else clearHull(true); if (fly) map.flyToBounds(L.latLngBounds(ll(g[5][0], g[5][1]), ll(g[5][2], g[5][3])), { padding: [30, 30], maxZoom: 6, duration: reduce ? 0 : 0.8 }); }
    if (matchMedia('(max-width:900px)').matches) elList.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  document.addEventListener('map:found', (e) => { const id = e.detail; if (!D) return; if (id) refreshMarker(id); else drawMarkers(); if (!area && !mode) renderList(); else $$('.mprog', elList).forEach((el) => { const list = visible().filter((it) => it[2] === area); el.outerHTML = progHTML(list); }); paintProfiles(); });

  // ---------- vrstvy, rychlé sady, filtry ----------
  const soloIco = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8" cy="8" r="2.4" fill="currentColor"/></svg>';
  function renderLayers() {
    const pre = (D.presets || []).map((p) => `<button type="button" class="pchip" data-preset="${p.id}">${esc(p.n)}</button>`).join('');
    elLayers.innerHTML = `<div class="imap__pre"><span>${esc(T.presets)}</span>${pre}</div>` + D.groups.map(([g, name]) => { const ls2 = D.layers.filter((l) => l.g === g); return `<div class="imap__grp"><h3>${esc(name)}<span><button type="button" data-g-all="${g}">${esc(T.all)}</button><button type="button" data-g-none="${g}">${esc(T.none)}</button></span></h3>${ls2.map((l) => `<span class="lc"><button type="button" class="lchip" style="--c:${l.c}" data-layer="${l.id}" aria-pressed="${sel.has(l.id)}"><i class="lchip__ic">${ico(l.id)}</i>${esc(l.n)} <small>${l.k}${l.t && l.t !== l.k ? '/' + l.t : ''}</small></button><button type="button" class="lsolo" data-solo="${l.id}" title="${esc(T.solo)}" aria-label="${esc(T.solo)}: ${esc(l.n)}">${soloIco}</button></span>`).join('')}</div>`; }).join('')
      + `<div class="imap__grp"><h3>${esc(T.mineH)}<span><button type="button" data-addpin>${esc(T.addPin)}</button></span></h3><span class="lc"><button type="button" class="lchip" style="--c:#FFD23F" data-layer="mine" aria-pressed="${sel.has('mine')}"><i></i>${esc(T.mine)} <small>${pins.length}</small></button></span><span class="lc"><button type="button" class="lchip" style="--c:#9AA7B8" data-names aria-pressed="${showNames}"><i></i>${esc(T.placeNames)} <small>${D.placesCount || ''}</small></button></span><span class="lc"><button type="button" class="lchip" style="--c:#7B5CFF" data-fog aria-pressed="${fogOn}" title="${esc(T.fogTip || '')}"><i></i>${esc(T.fog || 'Fog')} <small></small></button></span></div>`; fogLater();
  }
  const layersChanged = () => { ls.set('map:layers', [...sel]); mode = null; sync(); refreshAll(); };
  const fitVisible = () => { const pts = visible().filter((it) => it[7] != null).map((it) => ll(it[7], it[8])); if (pts.length) map.flyToBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 5.5, duration: reduce ? 0 : 0.8 }); };
  function solo(id) { sel = new Set([id, ...(sel.has('mine') ? ['mine'] : [])]); renderLayers(); layersChanged(); fitVisible(); }
  elLayers.addEventListener('click', (e) => {
    const t = e.target;
    const b = t.closest('[data-layer]'); const all = t.closest('[data-g-all]'); const none = t.closest('[data-g-none]'); const so = t.closest('[data-solo]'); const pr = t.closest('[data-preset]');
    if (t.closest('[data-addpin]')) { startPinning(); return; }
    if (t.closest('[data-fog]')) { fogOn = !fogOn; ls.set('map:fog', fogOn); fogDraw(); return; }
    if (t.closest('[data-names]')) { showNames = !showNames; ls.set('map:names', showNames); t.closest('[data-names]').setAttribute('aria-pressed', showNames); drawNames(); return; }
    if (so) { solo(so.dataset.solo); return; }
    if (pr) { const p = D.presets.find((x) => x.id === pr.dataset.preset); sel = new Set([...p.layers, ...(sel.has('mine') ? ['mine'] : [])]); renderLayers(); layersChanged(); return; }
    if (b) { const id = b.dataset.layer; if (sel.has(id)) sel.delete(id); else sel.add(id); b.setAttribute('aria-pressed', sel.has(id)); }
    else if (all || none) { const g = (all || none).dataset.gAll || (all || none).dataset.gNone; D.layers.filter((l) => l.g === g).forEach((l) => (all ? sel.add(l.id) : sel.delete(l.id))); renderLayers(); }
    else return;
    layersChanged();
  });
  let qt = 0; elQ.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { q = norm(elQ.value.trim()); area = null; mode = null; clearHull(true); sync(); refreshAll(); }, 160); });
  const paintFlt = () => $$('[data-flt]', root).forEach((b) => b.setAttribute('aria-pressed', !!F[b.dataset.flt]));
  $$('[data-flt]', root).forEach((b) => b.addEventListener('click', () => { const k = b.dataset.flt; F[k] = !F[k]; if (k === 'ok' && F.ok) F.miss = false; if (k === 'miss' && F.miss) F.ok = false; ls.set('map:flt', F); ls.set('map:hide', F.found); paintFlt(); refreshAll(); }));

  // ---------- profily, záloha, ovládání ----------
  function paintProfiles() { if (!elProf) return; elProf.innerHTML = profiles.map((p) => { const n = Object.keys(p.id === prof ? found : ls.get(fkey(p.id), {}) || {}).length; return `<option value="${esc(p.id)}"${p.id === prof ? ' selected' : ''}>${esc(p.n)} (${n})</option>`; }).join('') + `<option value="+">${esc(T.newProfile)}</option>`; }
  const refreshMarkers = () => { for (const id of markers.keys()) refreshMarker(id); };
  const switchProfile = (id) => { prof = id; found = ls.get(fkey(prof), {}) || {}; saveProfiles(); paintProfiles(); paintStatic(); refreshMarkers(); document.dispatchEvent(new CustomEvent('map:found')); };
  const newProfile = () => { const n = prompt(T.newProfQ, tpl(T.profileN, profiles.length + 1)); if (n == null) { paintProfiles(); return; } const id = 'p' + Date.now().toString(36); profiles.push({ id, n: n.trim().slice(0, 40) || tpl(T.profileN, profiles.length + 1) }); switchProfile(id); toast(T.profileMade); };
  elProf?.addEventListener('change', () => { if (elProf.value === '+') newProfile(); else switchProfile(elProf.value); });
  const afterRestore = (n) => { paintProfiles(); paintStatic(); renderLayers(); mode = null; refreshMarkers(); document.dispatchEvent(new CustomEvent('map:found')); refreshAll(); toast(tpl(T.imported, n)); };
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
    else if (act === 'reset') { if (!confirm(T.resetQ)) return; found = {}; saveFound(); paintStatic(); paintProfiles(); refreshMarkers(); document.dispatchEvent(new CustomEvent('map:found')); }
  });
  const toggleFull = (on = !root.classList.contains('is-full')) => { root.classList.toggle('is-full', on); document.documentElement.classList.toggle('imap-lock', on); $('[data-full]', root)?.setAttribute('aria-pressed', on); try { if (on && root.requestFullscreen && !document.fullscreenElement) root.requestFullscreen().catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch { /* */ } setTimeout(() => map.invalidateSize(), 60); };
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && root.classList.contains('is-full')) toggleFull(false); });
  $$('[data-zoom]', root).forEach((b) => b.addEventListener('click', () => { const v = b.dataset.zoom; if (v === '0') map.flyToBounds(LAND, { duration: reduce ? 0 : 0.6 }); else if (v === '+') map.zoomIn(0.75); else map.zoomOut(0.75); }));
  $('[data-full]', root)?.addEventListener('click', () => toggleFull());
  // 3D pohled (map3d.js + three.js) se načte až po kliknutí; jen s WebGL, bez reduced-motion a úspory dat. Jinak tlačítko zůstane skryté.
  const b3 = $('[data-3d]', root); let v3busy = false;
  const can3d = () => { if (reduce || !cfg.map3d || (navigator.connection || {}).saveData) return false; try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };
  const toggle3d = async () => {
    if (v3busy || !D) return; if (v3) { v3.close(); return; }
    v3busy = true; b3.classList.add('is-loading'); b3.setAttribute('aria-busy', 'true');
    try {
      const m = await import(cfg.map3d); const c = map.getCenter(); const fit = openId && D.byId.get(openId); map.closePopup(); stopPinning();
      v3 = m.default({ stage: $('.imap__stage', root), T, D, found, tileUrl: cfg.tileUrl, hasTile, sea: MAN && MAN.sea, items: routeOn && route ? route.its : visible(), route: routeOn ? route : null, fogPts: () => (fogOn ? Object.keys(found).map((id) => D.byId.get(id)).filter((it) => it && it[7] != null).map((it) => [it[7], it[8]]) : null), center: { x: c.lng, y: c.lat, z: map.getZoom() }, focus: fit || null,
        onArea: (a) => { area = a; mode = null; sync(); renderList(); if (D.areas[a][4] > 1) showHull(a, true); else clearHull(true); },
        onPick: (it) => setTimeout(() => openItem(it, true), 30),
        onClose: (view) => { v3 = null; root.classList.remove('is-3d'); b3.setAttribute('aria-pressed', 'false'); if (view) map.setView(ll(view.x, view.y), view.z, { animate: false }); b3.focus({ preventScroll: true }); } });
      root.classList.add('is-3d'); b3.setAttribute('aria-pressed', 'true');
    } catch { v3 = null; toast(T.v3dErr); } finally { v3busy = false; b3.classList.remove('is-loading'); b3.removeAttribute('aria-busy'); }
  };
  if (b3 && can3d()) { b3.hidden = false; has3d = true; b3.addEventListener('click', toggle3d); }
  $('.imap__ctl [data-addpin]', root)?.addEventListener('click', () => (pinning ? stopPinning() : startPinning()));
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !D || v3) return;
    if (/input|textarea|select/i.test(e.target.tagName || '') || e.target.isContentEditable) return;
    const r = root.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    if (elMap.contains(e.target) && /^[-+=_]$/.test(e.key)) return; // Leaflet má vlastní +/−, když je mapa zaměřená
    const k = e.key;
    if (k === '+' || k === '=') map.zoomIn(0.75);
    else if (k === '-' || k === '_') map.zoomOut(0.75);
    else if (k === '0') map.flyToBounds(LAND, { duration: reduce ? 0 : 0.6 });
    else if (k === 'f' || k === 'F') toggleFull();
    else if (k === 'Escape') { if (pinning) stopPinning(); else if (root.classList.contains('is-full')) toggleFull(false); else if (pop.isOpen()) map.closePopup(); else if (mode || area) { mode = null; area = null; clearHull(true); sync(); renderList(); } return; }
    else return;
    e.preventDefault();
  });
  new ResizeObserver(() => map.invalidateSize()).observe(elMap);

  // ---------- popisky oblastí ----------
  function renderLabels() {
    labelLayer.clearLayers();
    for (const [a, g] of Object.entries(D.areas)) {
      const lvl = g[4]; const name = g[0];
      const m = L.marker(ll(g[2], g[3]), { icon: L.divIcon({ className: `mal mal--${lvl}`, html: `<span>${esc(name)}</span>`, iconSize: null }), pane: 'mlabels', keyboard: true, title: name, alt: name, lvl });
      m.on('click', () => selectArea(a, true)).on('mouseover', () => showHull(a, false)).on('mouseout', () => clearHull(false));
      labelLayer.addLayer(m);
    }
    paintZoom();
  }
  const LV = { 1: [-9, 2.6], 2: [1.4, 5.6], 3: [3, 99] };
  // Popisek oblasti se posune nahoru nebo dolů, když by ho zakryly značky, shluky nebo jiný popisek (vybere se poloha s nejmenším překryvem).
  const declutter = () => {
    labelBoxes = []; if (!D) return;
    // Polohy bereme z Leafletu (_leaflet_pos), ne z getBoundingClientRect: ten by během CSS přechodů vracel rozpohybované hodnoty.
    const at = (el) => (el._leaflet_pos ? map.layerPointToContainerPoint(el._leaflet_pos) : null);
    const obst = []; const sz = map.getSize();
    elMap.querySelectorAll('.mkc, .mki, .mpin').forEach((el) => { const p = at(el); if (!p || p.x < -60 || p.y < -60 || p.x > sz.x + 60 || p.y > sz.y + 60) return; const x = p.x + (parseFloat(el.style.marginLeft) || 0), y = p.y + (parseFloat(el.style.marginTop) || 0); obst.push([x - 2, y - 2, x + el.offsetWidth + 2, y + el.offsetHeight + 2]); });
    const labs = []; labelLayer.eachLayer((m) => { const el = m.getElement(); if (el && el.style.display === 'block') labs.push(m); });
    labs.sort((a, b) => a.options.lvl - b.options.lvl);
    for (const m of labs) {
      const el = m.getElement(); const sp = el.firstChild; const p = at(el); el.classList.remove('is-off'); if (!p) continue; const w = sp.offsetWidth, h0 = sp.offsetHeight; if (!w) continue;
      const r = [p.x - w / 2, p.y - h0 / 2, p.x + w / 2, p.y + h0 / 2]; const h = h0 + 3; let best = 0, score = Infinity;
      // jiný popisek nesmí překrýt nikdy, značky jen když není zbytí; poloha mimo výřez se trestá
      for (const k of m.options.lvl < 3 ? [0, -1, 1, -2, 2, -3, 3] : [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, -7]) { const b = [r[0], r[1] + k * h, r[2], r[3] + k * h]; if (hits(b, labelBoxes)) continue; const sc = hits(b, obst) + (b[1] < 0 || b[3] > sz.y ? 2 : 0) + Math.abs(k) * 0.01; if (sc < score) { score = sc; best = k; if (sc < 0.5) break; } }
      if (score === Infinity) { el.classList.add('is-off'); el.style.removeProperty('--dy'); continue; }
      if (best) el.style.setProperty('--dy', best * h + 'px'); else el.style.removeProperty('--dy');
      labelBoxes.push([r[0] - 4, r[1] + best * h - 2, r[2] + 4, r[3] + best * h + 2]);
    }
  };
  let lt = 0; function relayout() { clearTimeout(lt); lt = setTimeout(() => { declutter(); drawNames(); }, 60); }
  const paintZoom = () => { const z = map.getZoom(); elMap.dataset.z = z < 1.75 ? '1' : z < 3.5 ? '2' : z < 5 ? '3' : '4'; labelLayer.eachLayer((m) => { const el = m.getElement(); if (!el) return; const [a, b] = LV[m.options.lvl]; el.style.display = z >= a && z < b ? 'block' : 'none'; }); };
  // Mlha průzkumu (od 21. 12. 2026): mapa je zahalená, každé odškrtnuté místo rozežene mlhu v okruhu FOG_R metrů.
  // Canvas v pane „fog“ (mezi plochami a značkami), kreslí se jen po posunu / zoomu, bez animace. „Prozkoumáno“ = podíl
  // buněk mřížky 300 m, ve kterých leží nějaké místo mapy, a které jsou do FOG_R od nalezeného místa.
  const FOG_R = 300, FOG_C = 300; let fogOn = ls.get('map:fog', false) === true, fogCv = null, fogRaf = 0, fogCells = null;
  map.createPane('fog'); const fogPane = map.getPane('fog'); fogPane.style.zIndex = 450; fogPane.style.pointerEvents = 'none';
  const fogPct = () => {
    if (!D) return 0; const ck = (x, y) => Math.floor(x / FOG_C) + ',' + Math.floor(y / FOG_C);
    if (!fogCells) { fogCells = new Set(); for (const it of D.items) if (it[7] != null) fogCells.add(ck(it[7], it[8])); }
    const clr = new Set(); const k = Math.ceil(FOG_R / FOG_C);
    for (const id of Object.keys(found)) { const it = D.byId.get(id); if (!it || it[7] == null) continue; const cx = Math.floor(it[7] / FOG_C), cy = Math.floor(it[8] / FOG_C); for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) { const key = (cx + i) + ',' + (cy + j); if (fogCells.has(key) && Math.hypot(((cx + i + 0.5) * FOG_C) - it[7], ((cy + j + 0.5) * FOG_C) - it[8]) <= FOG_R) clr.add(key); } }
    return fogCells.size ? Math.round((clr.size / fogCells.size) * 100) : 0;
  };
  const fogDraw = () => {
    fogRaf = 0; if (v3 && v3.fog) v3.fog(); const b = $('[data-fog]', elLayers); if (b) { b.setAttribute('aria-pressed', fogOn); const sm = $('small', b); if (sm && D) { const v = fogPct(); sm.textContent = (T.fogPct || '{n} %').replace('{n}', v); ls.set('map:explored', v); } }
    if (!fogOn || !D) { if (fogCv) fogCv.hidden = true; return; }
    if (!fogCv) { fogCv = document.createElement('canvas'); fogCv.className = 'mfog'; fogCv.setAttribute('aria-hidden', 'true'); fogPane.append(fogCv); }
    const sz = map.getSize(); const dpr = Math.min(devicePixelRatio || 1, 2); const pad = 120; const w = sz.x + pad * 2, h = sz.y + pad * 2;
    fogCv.hidden = false; fogCv.width = Math.round(w * dpr); fogCv.height = Math.round(h * dpr); fogCv.style.width = w + 'px'; fogCv.style.height = h + 'px';
    L.DomUtil.setPosition(fogCv, map.containerPointToLayerPoint([-pad, -pad]));
    const c = fogCv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(28,14,64,.86)'); g.addColorStop(1, 'rgba(20,11,46,.9)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = FOG_R * Math.pow(2, map.getZoom()) / 32; if (r < 1) return;
    c.globalCompositeOperation = 'destination-out';
    for (const id of Object.keys(found)) { const it = D.byId.get(id); if (!it || it[7] == null) continue; const p = map.latLngToContainerPoint(ll(it[7], it[8])); const x = p.x + pad, y = p.y + pad; if (x < -r || y < -r || x > w + r || y > h + r) continue; const rg = c.createRadialGradient(x, y, r * 0.35, x, y, r); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
    c.globalCompositeOperation = 'source-over';
  };
  const fogLater = () => { if (!fogRaf) fogRaf = requestAnimationFrame(fogDraw); };
  map.on('zoomstart', () => { if (fogCv) fogCv.hidden = true; });
  map.on('zoomend moveend resize', fogLater);
  document.addEventListener('map:found', fogLater);
  map.on('zoomend', () => { paintZoom(); relayout(); });
  map.on('moveend resize', relayout); cluster.on('animationend', relayout);

  // ---------- adresa (#l=…&a=… a odkaz na položku #i=…) ----------
  const sync = () => { const p = new URLSearchParams(); if (sel.size) p.set('l', [...sel].join(',')); if (area) p.set('a', area); if (routeOn) { p.set('r', '1'); if (rScope) p.set('ra', rScope); } history.replaceState(null, '', p.toString() ? '#' + p.toString() : location.pathname + location.search); };
  const fromHash = () => { const p = new URLSearchParams(location.hash.slice(1)); const l = p.get('l'); if (l) sel = new Set(l.split(',').filter((id) => id === 'mine' || D.layers.some((x) => x.id === id))); const a = p.get('a'); area = a && D.areas[a] ? a : null; const ra = p.get('ra'); const c = (p.get('c') || '').split(',').map(Number); rInit = p.get('r') === '1' ? { sc: ra && D.areas[ra] ? ra : null, c: c.length === 2 && c.every(Number.isFinite) ? c : null } : null; return p.get('i'); };
  let rInit = null;
  const goItem = (id) => {
    const it = D.byId.get(id); if (!it) return false;
    const l = L_(it); if (!sel.has(l.id)) { sel.add(l.id); ls.set('map:layers', [...sel]); }
    if (!pass(it)) { for (const k of Object.keys(F)) F[k] = false; ls.set('map:flt', F); paintFlt(); q = ''; elQ.value = ''; }
    renderLayers(); mode = null; flash = id; area = it[2] || null; sync(); drawMarkers(); renderList(); if (area) showHull(area, true);
    if (it[7] != null) { if (v3) v3.focus(it); else openItem(it, true); } else { q = norm(it[3]); elQ.value = it[3]; refreshAll(); }
    return true;
  };
  addEventListener('hashchange', () => { if (!D) return; const id = new URLSearchParams(location.hash.slice(1)).get('i'); if (id && goItem(id)) root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });

  // #pl=x,y (stránka Skutečné předlohy): přiblíží pojmenované místo a otevře jeho kartu se skutečnou předlohou
  const showPlace = () => { const v = new URLSearchParams(location.hash.slice(1)).get('pl'); if (!v || !PLACES) return; const [x, y] = v.split(',').map(Number); if (!Number.isFinite(x) || !Number.isFinite(y)) return; const p = PLACES.find((r) => Math.abs(r[3] - x) < 0.6 && Math.abs(r[4] - y) < 0.6); map.setView(ll(x, y), 6, { animate: false }); L.popup({ className: 'mpop mpop--place', maxWidth: 260 }).setLatLng(ll(x, y)).setContent(p ? placeHTML(p) : '').openOn(map); root.scrollIntoView({ block: 'start' }); };
  const unpackMan = (m) => { if (!m) return null; for (const k of Object.keys(m.z)) { const z = m.z[k]; z.bits = Uint8Array.from(atob(z.b), (c) => c.charCodeAt(0)); } return m; };
  Promise.all([fetch(cfg.data).then((r) => r.json()), cfg.tiles ? fetch(cfg.tiles).then((r) => r.json()).catch(() => null) : null]).then(([data, man]) => {
    MAN = unpackMan(man); D = data; D.byLayer = D.layers.map(() => []); D.byId = new Map(); D.layers.forEach((l, i) => { l.i = i; });
    D.items.forEach((it) => { const l = L_(it); D.byLayer[it[1]].push(it); D.byId.set(it[0], it); it._n = norm([it[3], it[4], it[5], l.n, D.areas[it[2]]?.[0] || '', it[9] || ''].join(' ')); });
    sel = new Set(cfg.layers?.length ? [...cfg.layers, 'mine'] : ls.get('map:layers', null) || ['cards', 'flamingos', 'mine']);
    base.addTo(map); hullLayer.addTo(map); labelLayer.addTo(map); nameLayer.addTo(map); cluster.addTo(map); pinLayer.addTo(map);
    const item = fromHash(); renderLayers(); paintFlt(); paintProfiles(); renderLabels();
    const vpts = cfg.layers?.length ? visible().filter((it) => it[7] != null).map((it) => ll(it[7], it[8])) : [];
    map.fitBounds(vpts.length ? L.latLngBounds(vpts).pad(0.12) : LAND, { animate: false, maxZoom: 5 });
    paintZoom(); drawMarkers();
    if (!(item && goItem(item))) { renderList(); if (area) selectArea(area, true); }
    if (rInit) { const ri = rInit; rInit = null; rScope = ri.sc; if (ri.c) map.setView(ll(ri.c[0], ri.c[1]), Math.max(map.getZoom(), 3), { animate: false }); setRoute(true); }
    root.classList.add('is-ready');
    if (new URLSearchParams(location.hash.slice(1)).get('v') === '3d' && can3d()) toggle3d();
    if (cfg.places) fetch(cfg.places).then((r) => r.json()).then((pl) => { PLACES = pl.items; NAMED = prepPlaces(PLACES); D.placesCount = PLACES.length; const b = $('[data-names] small', elLayers); if (b) b.textContent = PLACES.length; drawNames(); if (q) renderList(); showPlace(); }).catch(() => {});
  }).catch(() => { elList.innerHTML = `<p>${esc(T.error)}</p>`; });
})();
