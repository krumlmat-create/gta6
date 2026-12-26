// 3D pohled na interaktivní mapu Leonidy (three.js r170, MIT). Načítá ho líně map.js až po kliknutí na tlačítko „3D“,
// jen s WebGL a bez prefers-reduced-motion / úspory dat. 2D mapa (Leaflet) pod ním zůstává a po zavření převezme výřez.
// Podklad: oficiální dlaždice mapy (jen na stránce mapy), reliéf pobřeží se počítá z barvy moře v dlaždicích.
// Věže = počet viditelných míst v oblasti, značky = jednotlivá místa. Souřadnice: 1 jednotka = 1 km, x na východ, z na jih.
import * as THREE from './vendor/three-r170.module.min.js';

const LAND = { x0: -10600, x1: 3400, y0: -8900, y1: 10200 }; // stejné jako LAND v map.js (ll(x, y), metry hry)
const K = 1000;
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hex = (c) => new THREE.Color(c || '#888888');

export default function open3d(o) {
  const { stage, T = {}, D } = o;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const FPS = coarse ? 30 : 60;
  const t = (k, d) => T[k] || d;

  // ---------- DOM ----------
  const wrap = document.createElement('div');
  wrap.className = 'm3d is-loading';
  wrap.setAttribute('role', 'region');
  wrap.setAttribute('aria-label', t('v3d', '3D view'));
  const counties = Object.entries(D.areas).filter(([, a]) => a[4] === 1 && a[2] != null);
  wrap.innerHTML = `<div class="m3d__gl" role="img" tabindex="0" aria-label="${esc(t('v3dAlt', '3D map of Leonida'))}" aria-describedby="m3d-hint"></div>
<div class="m3d__lbls" aria-hidden="true">${counties.map(([id, a]) => `<span data-lc="${esc(id)}">${esc(a[0])}</span>`).join('')}</div>
<span class="m3d__tip" aria-hidden="true"></span>
<div class="m3d__card" role="group" aria-label="${esc(t('v3dSel', 'Selected place'))}" hidden><b data-ct></b><span data-cs></span><span class="m3d__cd" data-cd hidden></span><span class="m3d__cbtn"><button type="button" data-cstep="-1" aria-label="${esc(t('v3dPrev', 'Previous place'))}" title="${esc(t('v3dPrev', 'Previous place'))} ([)">‹</button><span data-cn></span><button type="button" data-cstep="1" aria-label="${esc(t('v3dNext', 'Next place'))}" title="${esc(t('v3dNext', 'Next place'))} (])">›</button><button type="button" data-c2d>${esc(t('v3dIn2d', 'Details'))}</button><button type="button" data-cx aria-label="${esc(t('close', 'Close'))}" title="${esc(t('close', 'Close'))}">×</button></span></div>
<p class="m3d__live" aria-live="polite" data-live></p>
<div class="m3d__fly" role="group" aria-label="${esc(t('v3dFly', 'Fly to'))}"><button type="button" data-fly="">${esc(t('v3dAll', 'All Leonida'))}</button>${counties.map(([id, a]) => `<button type="button" data-fly="${esc(id)}">${esc(a[0].replace(/ County$/i, ''))}</button>`).join('')}</div>
<div class="m3d__ctl"><button type="button" data-mode aria-pressed="false" title="${esc(t('v3dPins', 'Pins'))}">${esc(t('v3dPins', 'Pins'))}</button><button type="button" data-r="-1" aria-label="${esc(t('v3dRotL', 'Rotate left'))}" title="${esc(t('v3dRotL', 'Rotate left'))} (Q)">⟲</button><button type="button" data-r="1" aria-label="${esc(t('v3dRotR', 'Rotate right'))}" title="${esc(t('v3dRotR', 'Rotate right'))} (E)">⟳</button><button type="button" data-p="-1" aria-label="${esc(t('v3dTiltUp', 'Look from above'))}" title="${esc(t('v3dTiltUp', 'Look from above'))} (PgUp)">⤒</button><button type="button" data-p="1" aria-label="${esc(t('v3dTiltDn', 'Tilt'))}" title="${esc(t('v3dTiltDn', 'Tilt'))} (PgDn)">⤓</button><button type="button" data-d="-1" aria-label="${esc(t('zoomIn', 'Zoom in'))}" title="${esc(t('zoomIn', 'Zoom in'))} (+)">+</button><button type="button" data-d="1" aria-label="${esc(t('zoomOut', 'Zoom out'))}" title="${esc(t('zoomOut', 'Zoom out'))} (−)">−</button><button type="button" class="m3d__x" data-close>${esc(t('v3dOff', '2D map'))}</button></div>
<p class="m3d__hint" id="m3d-hint">${esc(t('v3dHint', ''))}</p>`;
  stage.append(wrap);
  const host = wrap.querySelector('.m3d__gl'), tip = wrap.querySelector('.m3d__tip'), card = wrap.querySelector('.m3d__card'), live = wrap.querySelector('[data-live]');
  const lbls = [...wrap.querySelectorAll('[data-lc]')].map((el) => { const a = D.areas[el.dataset.lc]; return { el, v: new THREE.Vector3(a[2] / K, 0.25, -a[3] / K) }; });

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: true, powerPreference: coarse ? 'low-power' : 'default' }); } catch { wrap.remove(); throw new Error('webgl'); }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x140b2e, 30, 60);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 120);
  scene.add(new THREE.HemisphereLight(0xfff0f8, 0x2a1850, 1.5));
  const sun = new THREE.DirectionalLight(0xffd2a8, 1.6); sun.position.set(-8, 12, 6); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x2ee6d6, 0.5); rim.position.set(8, 5, -10); scene.add(rim);

  // ---------- podklad: dlaždice → plátno → textura; reliéf pobřeží z masky souše ----------
  const W = (LAND.x1 - LAND.x0) / K, H = (LAND.y1 - LAND.y0) / K, CX = (LAND.x0 + LAND.x1) / 2 / K, CZ = -(LAND.y0 + LAND.y1) / 2 / K;
  const SX = coarse ? 128 : 190, SZ = Math.round((SX * H) / W);
  const geo = new THREE.PlaneGeometry(W, H, SX, SZ); geo.rotateX(-Math.PI / 2); geo.translate(CX, 0, CZ);
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x3a2a66, roughness: 0.92, metalness: 0 }));
  scene.add(ground);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ color: o.sea || '#2f90b0', roughness: 0.35, metalness: 0.15, transparent: true, opacity: 0.42 }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = 0.004; scene.add(sea);
  const grid = new THREE.GridHelper(80, 80, 0xff3e9a, 0x8b5cf6); grid.material.transparent = true; grid.material.opacity = 0.14; grid.position.y = -0.09; scene.add(grid);

  const seaRGB = hex(o.sea || '#2f90b0'); const sr = seaRGB.r * 255, sg = seaRGB.g * 255, sb = seaRGB.b * 255;
  const tileImg = (z, x, y) => new Promise((res) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => res(null); im.src = o.tileUrl.replace('{z}', z).replace('{x}', x).replace('{y}', y); });
  const paint = async (z, maxPx) => {
    const s = 2 ** z; const px = (x) => (x / 32 + 512) * s; const py = (y) => (-y / 32 + 512) * s;
    const X0 = px(LAND.x0), X1 = px(LAND.x1), Y0 = py(LAND.y1), Y1 = py(LAND.y0);
    const f = Math.min(1, maxPx / (X1 - X0), maxPx / (Y1 - Y0));
    const c = document.createElement('canvas'); c.width = Math.round((X1 - X0) * f); c.height = Math.round((Y1 - Y0) * f);
    const g = c.getContext('2d'); g.fillStyle = o.sea || '#2f90b0'; g.fillRect(0, 0, c.width, c.height);
    const jobs = [];
    for (let ty = Math.floor(Y0 / 256); ty <= Math.floor(Y1 / 256); ty++) for (let tx = Math.floor(X0 / 256); tx <= Math.floor(X1 / 256); tx++) {
      if (o.hasTile && !o.hasTile({ z, x: tx, y: ty })) continue;
      jobs.push(tileImg(z, tx, ty).then((im) => { if (im) g.drawImage(im, (tx * 256 - X0) * f, (ty * 256 - Y0) * f, 256 * f + 0.6, 256 * f + 0.6); }));
    }
    await Promise.all(jobs); return c;
  };
  const relief = (c) => {
    // maska souše v mřížce vrcholů, rozmazaná → měkké pobřeží; souš nad hladinou, moře pod ní
    const w = SX + 1, h = SZ + 1; const sm = document.createElement('canvas'); sm.width = w; sm.height = h;
    const g = sm.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, w, h); const px = g.getImageData(0, 0, w, h).data;
    let m = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) { const d = Math.abs(px[i * 4] - sr) + Math.abs(px[i * 4 + 1] - sg) + Math.abs(px[i * 4 + 2] - sb); m[i] = d > 70 ? 1 : d > 40 ? 0.5 : 0; }
    for (let pass = 0; pass < 2; pass++) { const n = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, k = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; s += m[yy * w + xx]; k++; } n[y * w + x] = s / k; } m = n; }
    const pos = geo.attributes.position; // PlaneGeometry po rotateX: vrcholy po řádcích od severu (y0 = LAND.y1)
    for (let i = 0; i < pos.count; i++) pos.setY(i, -0.07 + m[i] * 0.13);
    pos.needsUpdate = true; geo.computeVertexNormals();
  };
  // nová textura pro každé rozlišení (WebGL2 alokuje úložiště textury napevno podle první velikosti)
  const setTex = (c) => { const m = ground.material; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); const old = m.map; m.map = tx; m.color.set(0xffffff); m.needsUpdate = true; old?.dispose(); dirty = true; kick(); };
  const maxT = renderer.capabilities.maxTextureSize || 4096;
  paint(2, Math.min(2400, maxT)).then((c) => { relief(c); setTex(c); wrap.classList.remove('is-loading'); if (!coarse && maxT >= 4096) return paint(3, 4096).then((c3) => { if (!dead) setTex(c3); }); }).catch(() => wrap.classList.remove('is-loading'));

  // ---------- věže (počet míst v oblasti) a značky (jednotlivá místa) ----------
  let items = o.items || []; let towers = null, pins = null, towerAreas = [], pinItems = [], showPins = false;
  const dummy = new THREE.Object3D();
  const towerGeo = new THREE.CylinderGeometry(0.16, 0.19, 1, 6); towerGeo.translate(0, 0.5, 0);
  const pinGeo = new THREE.ConeGeometry(0.055, 0.22, 8); pinGeo.rotateX(Math.PI); pinGeo.translate(0, 0.17, 0);
  const matT = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.1, emissive: 0x2a0a30, transparent: true, opacity: 0.9 });
  const matP = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.2, emissive: 0x1a0820 });
  // maják vybraného místa: světelný sloup a pulzující kruh (pulzuje jen chvíli po příletu, pak stojí – žádné trvalé překreslování)
  const beacon = new THREE.Group(); beacon.visible = false; scene.add(beacon);
  const beamGeo = new THREE.CylinderGeometry(0.018, 0.05, 1.6, 10, 1, true); beamGeo.translate(0, 0.8, 0);
  const matB = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const ringGeo = new THREE.RingGeometry(0.09, 0.13, 40); ringGeo.rotateX(-Math.PI / 2);
  const matR = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(beamGeo, matB), ring = new THREE.Mesh(ringGeo, matR), ring2 = new THREE.Mesh(ringGeo, matR.clone());
  beacon.add(beam, ring, ring2);
  let selIt = null, pulseEnd = 0; const cardV = new THREE.Vector3();
  // trasa sběru (z map.js): zářící čára nad zemí v pořadí zastávek
  let routeLine = null; let routeData = o.route || null;
  const matL = new THREE.LineBasicMaterial({ color: 0xff3e9a, transparent: true, opacity: 0.95, depthTest: false });
  const drawRoute = () => {
    if (routeLine) { scene.remove(routeLine); routeLine.geometry.dispose(); routeLine = null; }
    const its = routeData && routeData.its; if (!its || its.length < 2) return;
    const g = new THREE.BufferGeometry().setFromPoints(its.map((it) => new THREE.Vector3(it[7] / K, 0.09, -it[8] / K)));
    routeLine = new THREE.Line(g, matL); routeLine.renderOrder = 2; scene.add(routeLine);
  };
  const build = () => {
    for (const m of [towers, pins]) if (m) { scene.remove(m); m.dispose(); }
    const by = new Map(); for (const it of items) { if (it[7] == null) continue; const a = it[2] && D.areas[it[2]] ? it[2] : null; if (!a || D.areas[a][2] == null) continue; if (!by.has(a)) by.set(a, []); by.get(a).push(it); }
    towerAreas = [...by.entries()].map(([a, list]) => { const c = {}; for (const it of list) c[it[1]] = (c[it[1]] || 0) + 1; const top = Object.entries(c).sort((x, y) => y[1] - x[1])[0][0]; return { a, list, done: list.filter((it) => o.found[it[0]]).length, c: D.layers[+top].c }; });
    towers = new THREE.InstancedMesh(towerGeo, matT, Math.max(1, towerAreas.length)); towers.count = towerAreas.length;
    towerAreas.forEach((ta, i) => { const g = D.areas[ta.a]; dummy.position.set(g[2] / K, 0.05, -g[3] / K); dummy.scale.set(1, 0.12 + Math.sqrt(ta.list.length) * 0.17, 1); dummy.updateMatrix(); towers.setMatrixAt(i, dummy.matrix); towers.setColorAt(i, hex(ta.c).lerp(new THREE.Color(0xffffff), ta.done === ta.list.length ? 0.6 : 0)); });
    pinItems = items.filter((it) => it[7] != null);
    pins = new THREE.InstancedMesh(pinGeo, matP, Math.max(1, pinItems.length)); pins.count = pinItems.length;
    pinItems.forEach((it, i) => pins.setColorAt(i, o.found[it[0]] ? new THREE.Color(0x6b6580) : hex(D.layers[it[1]].c))); pinScale = 0; scalePins();
    for (const m of [towers, pins]) { if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere(); }
    scene.add(towers); scene.add(pins); setMode(showPins); dirty = true;
    if (selIt && !pinItems.includes(selIt)) unselect(); else if (selIt) paintCard();
  };
  // velikost značek podle vzdálenosti kamery (po krocích, ať se 1 200 matic nepřepočítává každý snímek)
  let pinScale = 0;
  const scalePins = () => { if (!pins) return; const sc = clamp(Math.pow(2, Math.round(Math.log2(cur.d / 9) * 2) / 2), 0.2, 1.6); if (sc === pinScale) return; pinScale = sc; pinItems.forEach((it, i) => { dummy.position.set(it[7] / K, 0.06, -it[8] / K); dummy.scale.setScalar(sc); dummy.updateMatrix(); pins.setMatrixAt(i, dummy.matrix); }); pins.instanceMatrix.needsUpdate = true; pins.computeBoundingSphere(); };
  const btnMode = wrap.querySelector('[data-mode]');
  const setMode = (p) => { showPins = p; if (towers) towers.visible = !p; if (pins) pins.visible = p; btnMode.setAttribute('aria-pressed', String(p)); btnMode.textContent = p ? t('v3dTowers', 'Towers') : t('v3dPins', 'Pins'); btnMode.title = btnMode.textContent; hover(null); dirty = true; kick(); };
  btnMode.addEventListener('click', () => setMode(!showPins));

  // ---------- kamera: cíl na zemi, vzdálenost, otočení, náklon; plynulé dojezdy ----------
  const c0 = o.center || { x: (LAND.x0 + LAND.x1) / 2, y: (LAND.y0 + LAND.y1) / 2, z: 0 };
  const cur = { x: c0.x / K, z: -c0.y / K, d: clamp(22 / 2 ** (c0.z || 0), 0.8, 30), az: 0, p: 0.04 };
  const tgt = { ...cur, p: 0.92, az: -0.28, d: Math.min(cur.d, stage.clientWidth < 600 ? 17 : 24) };
  const LIM = { d: [0.7, 30], p: [0.04, 1.25] };
  let dirty = true, raf = 0, last = 0, dead = false, onScreen = true;
  const place = () => {
    const sp = Math.sin(cur.p), cp = Math.cos(cur.p);
    camera.position.set(cur.x + cur.d * sp * Math.sin(cur.az), cur.d * cp + 0.02, cur.z + cur.d * sp * Math.cos(cur.az));
    camera.up.set(-Math.sin(cur.az), cp, -Math.cos(cur.az)); camera.lookAt(cur.x, 0, cur.z);
  };
  const size = () => { const r = host.getBoundingClientRect(); if (!r.width || !r.height) return; renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); dirty = true; kick(); };
  const v = new THREE.Vector3();
  const labels = () => { const r = host.getBoundingClientRect(); for (const l of lbls) { v.copy(l.v).project(camera); const vis = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 && cur.d > 3; l.el.style.opacity = vis ? '1' : '0'; if (vis) l.el.style.transform = `translate(${((v.x + 1) / 2) * r.width}px,${((1 - v.y) / 2) * r.height}px) translate(-50%,-50%)`; }
    if (selIt && !card.hidden) { cardV.set(selIt[7] / K, 1.65 * beacon.scale.y, -selIt[8] / K).project(camera); const narrow = r.width < 560; const hw = card.offsetWidth / 2; const x = narrow ? r.width / 2 : clamp(((cardV.x + 1) / 2) * r.width, hw + 12, r.width - 66 - hw), y = narrow ? r.height - 30 : clamp(((1 - cardV.y) / 2) * r.height, card.offsetHeight + 64, r.height - 10); card.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; card.classList.toggle('is-off', !narrow && cardV.z > 1); } };
  const frame = (now) => {
    raf = 0; if (dead || !onScreen || document.hidden) return;
    if (now - last < 1000 / FPS - 2) { raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.05, (now - (last || now)) / 1000) || 0.016; last = now;
    const k = 1 - Math.exp(-dt * 5.5); let moving = false;
    for (const key of ['x', 'z', 'd', 'az', 'p']) { const dv = tgt[key] - cur[key]; if (Math.abs(dv) > 1e-4) { cur[key] += dv * k; moving = true; } else cur[key] = tgt[key]; }
    const pulsing = beacon.visible && now < pulseEnd;
    if (beacon.visible) { const s = clamp(cur.d / 6, 0.35, 2.2); beacon.scale.set(s, s, s); const ph = ((now / 1100) % 1); ring2.scale.setScalar(pulsing ? 1 + ph * 2.2 : 1.9); ring2.material.opacity = pulsing ? 0.85 * (1 - ph) : 0.25; }
    if (moving || dirty || pulsing) { place(); if (showPins) scalePins(); renderer.render(scene, camera); labels(); dirty = false; }
    if (moving || pulsing) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };
  const go = (p) => { Object.assign(tgt, p); tgt.d = clamp(tgt.d, ...LIM.d); tgt.p = clamp(tgt.p, ...LIM.p); tgt.x = clamp(tgt.x, LAND.x0 / K, LAND.x1 / K); tgt.z = clamp(tgt.z, -LAND.y1 / K, -LAND.y0 / K); kick(); };
  const paintCard = () => {
    const it = selIt; const l = D.layers[it[1]]; const i = pinItems.indexOf(it);
    card.querySelector('[data-ct]').textContent = it[3] || l.n;
    card.querySelector('[data-cs]').textContent = [it[3] ? l.n : '', it[4] || '', it[2] && D.areas[it[2]] ? D.areas[it[2]][0] : '', o.found[it[0]] ? '✓ ' + t('found', 'Found') : ''].filter(Boolean).join(' · ');
    const dsc = card.querySelector('[data-cd]'); const d = String(it[5] || ''); dsc.textContent = d.length > 120 ? d.slice(0, 117).replace(/\s+\S*$/, '') + '…' : d; dsc.hidden = !d;
    card.querySelector('[data-cn]').textContent = `${i + 1} / ${pinItems.length}`;
    card.style.setProperty('--c', l.c); card.querySelectorAll('[data-cstep]').forEach((b) => { b.disabled = pinItems.length < 2; });
  };
  // přelet k jednomu místu: značky, maják, karta s krokováním po výsledcích (pořadí jako v seznamu vlevo)
  const select = (it, opt = {}) => {
    if (!it || it[7] == null) return false; if (!pinItems.includes(it)) { items = items.concat([it]); build(); }
    selIt = it; if (!showPins) setMode(true);
    beacon.position.set(it[7] / K, 0.02, -it[8] / K); const col = hex(D.layers[it[1]].c); matB.color.copy(col); matR.color.copy(col); ring2.material.color.copy(col); beacon.visible = true;
    card.hidden = false; paintCard();
    go({ x: it[7] / K, z: -it[8] / K, d: clamp(opt.d || Math.min(tgt.d, 3.2), 1.2, 6), p: 0.95, az: tgt.az + (opt.turn === false ? 0 : 0.25) });
    pulseEnd = performance.now() + 3200; dirty = true; kick();
    live.textContent = `${it[3] || D.layers[it[1]].n}, ${D.layers[it[1]].n}`;
    if (o.onSelect) o.onSelect(it);
    return true;
  };
  const step = (dir) => { if (!pinItems.length) return; const i = selIt ? pinItems.indexOf(selIt) : -1; select(pinItems[(i + dir + pinItems.length) % pinItems.length], { turn: false }); };
  function unselect() { selIt = null; beacon.visible = false; card.hidden = true; dirty = true; kick(); }
  card.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cstep) step(+b.dataset.cstep); else if ('c2d' in b.dataset) { const it = selIt; close(); o.onPick && o.onPick(it); } else if ('cx' in b.dataset) { unselect(); host.focus({ preventScroll: true }); }
  });
  const flyTo = (id) => {
    if (!id) { go({ x: CX, z: CZ, d: 22, p: 0.9 }); return; }
    const g = D.areas[id]; if (!g) return; const b = g[5]; const ext = b ? Math.max(b[2] - b[0], b[3] - b[1]) / K : 3;
    go({ x: g[2] / K, z: -g[3] / K, d: clamp(ext * 1.35 + 1.2, 1.6, 22), p: 1.0, az: tgt.az + 0.35 });
  };
  wrap.querySelector('.m3d__fly').addEventListener('click', (e) => { const b = e.target.closest('[data-fly]'); if (b) flyTo(b.dataset.fly); });
  wrap.querySelector('.m3d__ctl').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.r) go({ az: tgt.az + 0.45 * b.dataset.r }); else if (b.dataset.p) go({ p: tgt.p + 0.18 * b.dataset.p }); else if (b.dataset.d) go({ d: tgt.d * (b.dataset.d > 0 ? 1.45 : 0.69) }); else if ('close' in b.dataset) close();
  });

  // ---------- ovládání: táhnout = posun, pravé tlačítko / Shift / dva prsty = otáčení a náklon, kolečko / sevření = přiblížení ----------
  const ptrs = new Map(); let drag = null, moved = 0;
  const panBy = (dx, dy) => { const s = (cur.d * 2 * Math.tan((camera.fov * Math.PI) / 360)) / Math.max(1, host.clientHeight); const sa = Math.sin(tgt.az), ca = Math.cos(tgt.az); const fy = dy / Math.max(0.35, Math.cos(cur.p)); go({ x: tgt.x - (dx * ca + fy * sa) * s, z: tgt.z - (-dx * sa + fy * ca) * s }); };
  host.addEventListener('contextmenu', (e) => e.preventDefault());
  host.addEventListener('pointerdown', (e) => { host.setPointerCapture?.(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; drag = { rot: e.button === 2 || e.shiftKey || ptrs.size > 1 }; });
  host.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId);
    if (!p) { pick(e, false); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d0 = Math.hypot(a.x - b.x, a.y - b.y); p.x = e.clientX; p.y = e.clientY; const [a2, b2] = [...ptrs.values()]; const d1 = Math.hypot(a2.x - b2.x, a2.y - b2.y); if (d0 > 0 && d1 > 0) go({ d: tgt.d * (d0 / d1) }); go({ az: tgt.az - dx * 0.004, p: tgt.p - dy * 0.004 }); return; }
    p.x = e.clientX; p.y = e.clientY;
    if (drag && drag.rot) go({ az: tgt.az - dx * 0.006, p: tgt.p - dy * 0.005 }); else panBy(dx, dy);
  });
  const up = (e) => { const wasTap = ptrs.size === 1 && moved < 6; ptrs.delete(e.pointerId); if (!ptrs.size) drag = null; if (wasTap && e.type === 'pointerup') pick(e, true); };
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  host.addEventListener('pointerleave', () => { if (!ptrs.size) hover(null); });
  host.addEventListener('wheel', (e) => { e.preventDefault(); go({ d: tgt.d * Math.exp(clamp(e.deltaY, -120, 120) * 0.0022) }); }, { passive: false });
  wrap.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key; const st = 60;
    if (k === 'Escape') { e.preventDefault(); if (selIt) { unselect(); host.focus({ preventScroll: true }); } else close(); return; }
    if (e.target !== host && !(card.contains(e.target) && /^[[\]]$/.test(k))) return;
    const m = { ArrowLeft: () => panBy(st, 0), ArrowRight: () => panBy(-st, 0), ArrowUp: () => panBy(0, st), ArrowDown: () => panBy(0, -st), q: () => go({ az: tgt.az + 0.3 }), e: () => go({ az: tgt.az - 0.3 }), PageUp: () => go({ p: tgt.p - 0.15 }), PageDown: () => go({ p: tgt.p + 0.15 }), '+': () => go({ d: tgt.d * 0.75 }), '=': () => go({ d: tgt.d * 0.75 }), '-': () => go({ d: tgt.d * 1.33 }), p: () => setMode(!showPins), 0: () => flyTo(''), ']': () => step(1), '[': () => step(-1), n: () => step(1), Enter: () => selIt && card.querySelector('[data-c2d]').click() }[k.length === 1 ? k.toLowerCase() : k];
    if (m) { e.preventDefault(); e.stopPropagation(); m(); }
  });

  // ---------- najetí a klepnutí: popisek, přelet k oblasti, otevření místa ve 2D ----------
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); let hov = null;
  const hover = (h) => {
    hov = h; host.style.cursor = h ? 'pointer' : '';
    if (!h) { tip.classList.remove('is-on'); return; }
    if (h.kind === 'tower') { const ta = towerAreas[h.i]; tip.innerHTML = `<b>${esc(D.areas[ta.a][0])}</b><span>${esc(t('found', 'Found'))}: ${ta.done} / ${ta.list.length}</span>`; }
    else { const it = pinItems[h.i]; tip.innerHTML = `<b>${esc(it[3] || D.layers[it[1]].n)}</b><span>${esc(D.layers[it[1]].n)}</span>`; }
    tip.style.transform = `translate(${h.x + 14}px,${h.y + 14}px)`; tip.classList.add('is-on');
  };
  const pick = (e, click) => {
    const r = host.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    place(); ray.setFromCamera(ndc, camera); const m = showPins ? pins : towers; if (!m) return;
    const hit = ray.intersectObject(m, false)[0];
    const h = hit && hit.instanceId != null ? { kind: showPins ? 'pin' : 'tower', i: hit.instanceId, x: e.clientX - r.left, y: e.clientY - r.top } : null;
    if (!click) { hover(h); return; }
    if (!h) return;
    if (h.kind === 'tower') { const a = towerAreas[h.i].a; flyTo(a); o.onArea && o.onArea(a); }
    else select(pinItems[h.i], { turn: false });
  };

  // ---------- životní cyklus ----------
  const ro = new ResizeObserver(size); ro.observe(host);
  const io = new IntersectionObserver((es) => { onScreen = es.some((x) => x.isIntersecting); if (onScreen) { dirty = true; kick(); } }); io.observe(host);
  const vis = () => { if (!document.hidden) { dirty = true; kick(); } }; document.addEventListener('visibilitychange', vis);
  function close() {
    if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis);
    const view = { x: tgt.x * K, y: -tgt.z * K, z: clamp(Math.log2(22 / tgt.d), -0.5, 8) };
    scene.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material) [].concat(m.material).forEach((x) => { x.map?.dispose(); x.dispose(); }); });
    renderer.dispose(); renderer.forceContextLoss?.(); wrap.remove(); o.onClose && o.onClose(view);
  }
  // ---------- mlha průzkumu (stejné pravidlo jako ve 2D: kruh 300 m kolem každého nalezeného místa) ----------
  let fogMesh = null;
  const fog = () => {
    const pts = o.fogPts ? o.fogPts() : null;
    if (!pts) { if (fogMesh && fogMesh.visible) { fogMesh.visible = false; dirty = true; kick(); } return; }
    const cw = coarse ? 640 : 1280, ch = Math.round((cw * H) / W), sx = cw / (LAND.x1 - LAND.x0), r = 300 * sx;
    const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d');
    g.fillStyle = 'rgba(24,12,56,.84)'; g.fillRect(0, 0, cw, ch); g.globalCompositeOperation = 'destination-out';
    for (const [x, y] of pts) { const px = (x - LAND.x0) * sx, py = (LAND.y1 - y) * sx; const rg = g.createRadialGradient(px, py, r * 0.35, px, py, r); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(px, py, r, 0, 6.2832); g.fill(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    if (!fogMesh) { const fg = new THREE.PlaneGeometry(W, H); fg.rotateX(-Math.PI / 2); fg.translate(CX, 0.075, CZ); fogMesh = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); fogMesh.renderOrder = 1; scene.add(fogMesh); } else { const old = fogMesh.material.map; fogMesh.material.map = tx; fogMesh.material.needsUpdate = true; old?.dispose(); }
    fogMesh.visible = true; dirty = true; kick();
  };
  build(); size(); place(); host.focus({ preventScroll: true });
  fog();
  if (o.focus) setTimeout(() => select(o.focus), 350);
  drawRoute();
  return { close, update(list, r) { items = list; routeData = r || null; build(); drawRoute(); dirty = true; kick(); }, focus: (it) => select(it), fog, get open() { return !dead; } };
}
