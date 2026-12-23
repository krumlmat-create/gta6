// Prostor statistik ve 3D – otočný bodový graf všech aut nebo zbraní (vlastní data, three.js r170, MIT).
// Načítá ho site.js až po kliknutí na „Zobrazit ve 3D“, jen s WebGL a bez prefers-reduced-motion / úspory dat.
// 2D SVG graf pod ním zůstává jako rychlá varianta a záloha. Kreslí se jen při pohybu, mimo obraz se zastaví.
import * as THREE from './vendor/three-r170.module.min.js';

const BX = 5, BY = 6; // poloviční šířka krabice (x, z) a výška (y)

export default function init(sec) {
  const stage = sec.querySelector('.s3d__stage');
  const host = sec.querySelector('.s3d__gl');
  const tip = sec.querySelector('.s3d__tip');
  const card = sec.querySelector('.s3d__card');
  const D = JSON.parse(sec.querySelector('.s3d__data').textContent);
  const coarse = matchMedia('(pointer: coarse)').matches;
  const FPS = coarse ? 30 : 60;
  const dec = (v) => (document.documentElement.lang === 'en' ? String(v) : String(v).replace('.', ','));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: true, powerPreference: 'low-power' }); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xffe0f2, 0x1c1040, 1.3));
  const sun = new THREE.DirectionalLight(0xffb27a, 1.8); sun.position.set(-6, 12, 8); scene.add(sun);

  // souřadnice: osa 0 → x, osa 1 → y (nahoru), osa 2 → z
  const n01 = (i, v) => { const a = D.ax[i]; return (v - a.min) / Math.max(0.001, a.max - a.min); };
  const pos = (v) => new THREE.Vector3(-BX + n01(0, v[0]) * 2 * BX, n01(1, v[1]) * BY, BX - n01(2, v[2]) * 2 * BX);

  // stěny krabice s mřížkou v barvách webu
  const wallMat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * BX, 2 * BX), wallMat); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2 * BX, BY), wallMat); back.position.set(0, BY / 2, -BX); scene.add(back);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(2 * BX, BY), wallMat); side.rotation.y = Math.PI / 2; side.position.set(-BX, BY / 2, 0); scene.add(side);
  const gl = [];
  const steps = (i) => { const a = D.ax[i]; const st = a.max - a.min > 5 ? 2 : 1; const out = []; for (let v = a.min; v <= a.max + 1e-9; v += st) out.push(v); return out; };
  for (const v of steps(0)) { const x = -BX + n01(0, v) * 2 * BX; gl.push(x, 0, BX, x, 0, -BX, x, 0, -BX, x, BY, -BX); }
  for (const v of steps(1)) { const y = n01(1, v) * BY; gl.push(-BX, y, -BX, BX, y, -BX, -BX, y, -BX, -BX, y, BX); }
  for (const v of steps(2)) { const z = BX - n01(2, v) * 2 * BX; gl.push(-BX, 0, z, BX, 0, z, -BX, 0, z, -BX, BY, z); }
  const gridG = new THREE.BufferGeometry(); gridG.setAttribute('position', new THREE.Float32BufferAttribute(gl, 3));
  scene.add(new THREE.LineSegments(gridG, new THREE.LineBasicMaterial({ color: 0xa797c2, transparent: true, opacity: 0.22 })));
  const edges = new THREE.BufferGeometry(); edges.setAttribute('position', new THREE.Float32BufferAttribute([-BX, 0, BX, BX, 0, BX, -BX, 0, BX, -BX, 0, -BX, BX, 0, -BX, BX, BY, -BX], 3));
  scene.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xff3e9a, transparent: true, opacity: 0.8 })));

  // body, stíny na podlaze a svislé čáry k podlaze
  const col = {}; for (const g of D.groups) col[g.g] = new THREE.Color(g.c);
  const sph = new THREE.IcosahedronGeometry(0.2, 2), dot = new THREE.CircleGeometry(0.16, 16); dot.rotateX(-Math.PI / 2);
  const mats = {}, shMats = {};
  for (const g of D.groups) { mats[g.g] = new THREE.MeshStandardMaterial({ color: col[g.g], emissive: col[g.g], emissiveIntensity: 0.35, roughness: 0.4 }); shMats[g.g] = new THREE.MeshBasicMaterial({ color: col[g.g], transparent: true, opacity: 0.35, depthWrite: false }); }
  const P = D.pts.map((p, i) => {
    const v = pos(p.v); const m = new THREE.Mesh(sph, mats[p.g]); m.position.copy(v); scene.add(m);
    const s = new THREE.Mesh(dot, shMats[p.g]); s.position.set(v.x, 0.01, v.z); scene.add(s);
    if (D.top.includes(i)) m.scale.setScalar(1.35);
    return { ...p, raw: p.v, i, v, m, s, on: true, sum: p.v.reduce((a, b) => a + b, 0) };
  });
  const dropMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.4 });
  let drops = null;
  const rebuildDrops = () => {
    if (drops) { scene.remove(drops); drops.geometry.dispose(); }
    const a = [], c = []; for (const p of P) if (p.on) { a.push(p.v.x, 0, p.v.z, p.v.x, p.v.y, p.v.z); const k = col[p.g]; c.push(k.r, k.g, k.b, k.r, k.g, k.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    drops = new THREE.LineSegments(g, dropMat); scene.add(drops);
  };
  rebuildDrops();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffffff })); ring.visible = false; scene.add(ring);

  // popisky os a tří nejvyváženějších (HTML nad plátnem – ostré písmo webu)
  const lbl = (txt, cls) => { const e = document.createElement('span'); e.className = 's3d__lbl ' + (cls || ''); e.textContent = txt; e.setAttribute('aria-hidden', 'true'); stage.appendChild(e); return e; };
  const labels = [
    { e: lbl(D.ax[0].l + ' →', 's3d__lbl--ax'), p: new THREE.Vector3(0, -0.5, BX + 0.9) },
    { e: lbl(D.ax[1].l + ' ↑', 's3d__lbl--ax'), p: new THREE.Vector3(BX, BY + 0.6, -BX) },
    { e: lbl(D.ax[2].l + ' →', 's3d__lbl--ax'), p: new THREE.Vector3(-BX - 0.9, -0.5, 0) },
    { e: lbl(dec(D.ax[0].min)), p: new THREE.Vector3(-BX, -0.4, BX + 0.4) }, { e: lbl(dec(D.ax[0].max)), p: new THREE.Vector3(BX, -0.4, BX + 0.4) },
    { e: lbl(dec(D.ax[1].min)), p: new THREE.Vector3(BX + 0.45, 0.15, -BX) }, { e: lbl(dec(D.ax[1].max)), p: new THREE.Vector3(BX + 0.45, BY, -BX) },
    { e: lbl(dec(D.ax[2].min)), p: new THREE.Vector3(-BX - 0.4, -0.4, BX) }, { e: lbl(dec(D.ax[2].max)), p: new THREE.Vector3(-BX - 0.4, -0.4, -BX) },
    ...D.top.map((i, k) => ({ e: lbl(`${k + 1}. ${D.pts[i].n}`, 's3d__lbl--top'), p: P[i].v, pt: P[i], dy: 22 + k * 24 })),
  ];

  // kamera kolem středu krabice
  const tgt = new THREE.Vector3(0, BY * 0.42, 0);
  let th = 0.7, ph = 1.12, rad = 19, auto = true, dirty = true, run = false, vis = true, raf = 0, last = 0;
  const place = () => { ph = Math.min(1.5, Math.max(0.25, ph)); rad = Math.min(30, Math.max(9, rad)); camera.position.set(tgt.x + rad * Math.sin(ph) * Math.sin(th), tgt.y + rad * Math.cos(ph), tgt.z + rad * Math.sin(ph) * Math.cos(th)); camera.lookAt(tgt); };
  const resize = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; rad = Math.max(rad, w < 520 ? 21 : 9); camera.updateProjectionMatrix(); dirty = true; kick(); };
  const v3 = new THREE.Vector3();
  const scr = (p) => { v3.copy(p).project(camera); return [(v3.x + 1) / 2 * stage.clientWidth, (1 - v3.y) / 2 * stage.clientHeight, v3.z]; };

  let sel = null, hov = null;
  const info = (p) => `<b style="color:${D.groups.find((g) => g.g === p.g).c}">${esc(p.n)}</b> <small>${esc((D.gl && D.gl[p.g]) || p.g)}</small><br>${D.ax.map((a, k) => `${esc(a.l)} <b>${dec(p.raw[k])}</b>`).join(' · ')} <a href="${esc(p.u)}">${esc(D.L.openIt)} →</a>`;
  const select = (p) => { sel = p; card.innerHTML = p ? info(p) : ''; stage.classList.toggle('has-sel', !!p); dirty = true; kick(); };
  const order = () => P.filter((p) => p.on).sort((a, b) => b.sum - a.sum || a.n.localeCompare(b.n));
  const step = (d) => { const o = order(); if (!o.length) return; const i = sel ? o.indexOf(sel) : -1; select(o[(i + d + o.length) % o.length]); auto = false; };
  const pick = (x, y) => { let best = null, bd = coarse ? 30 : 18; for (const p of P) { if (!p.on) continue; const [sx, sy] = scr(p.v); const d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = p; } } return best; };

  const frame = (t) => {
    raf = 0; if (!run || !vis) return;
    if (t - last < 1000 / FPS - 2) { raf = requestAnimationFrame(frame); return; }
    last = t;
    if (auto) { th += 0.0025 * (60 / FPS); dirty = true; }
    if (sel) { ring.visible = true; ring.position.copy(sel.v); ring.quaternion.copy(camera.quaternion); const k = 1 + 0.12 * Math.sin(t / 260); ring.scale.setScalar(k); dirty = true; } else ring.visible = false;
    if (dirty) {
      dirty = false; place(); renderer.render(scene, camera);
      const w = stage.clientWidth, h = stage.clientHeight;
      for (const l of labels) { const [x, y, z] = scr(l.p); const hide = z > 1 || x < 0 || y < 0 || x > w || y > h || (l.pt && !l.pt.on); const hw = l.e.offsetWidth / 2 + 4; const cx = Math.min(w - hw, Math.max(hw, x)); l.e.style.transform = `translate(${cx.toFixed(0)}px,${(y - (l.dy || 0)).toFixed(0)}px) translate(-50%,-50%)`; l.e.style.opacity = hide ? 0 : ''; }
      if (hov) { const [x, y] = scr(hov.v); tip.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`; }
    }
    if (auto || sel) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && run && vis) raf = requestAnimationFrame(frame); };

  // ovládání: myš (táhnout = otočit, kolečko = zoom), dotyk (vodorovně otočit, svisle posun stránky), klávesnice
  let drag = null;
  host.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, th, ph, moved: false, id: e.pointerId }; host.setPointerCapture?.(e.pointerId); });
  host.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    if (drag && drag.id === e.pointerId) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 4) { drag.moved = true; auto = false; } th = drag.th - dx * 0.008; if (e.pointerType !== 'touch') ph = drag.ph - dy * 0.006; dirty = true; kick(); return; }
    if (e.pointerType === 'touch') return;
    const p = pick(e.clientX - r.left, e.clientY - r.top);
    if (p !== hov) { hov = p; host.classList.toggle('is-hover', !!p); tip.classList.toggle('is-on', !!p); if (p) { tip.textContent = p.n; dirty = true; kick(); } }
  });
  const up = (e) => { if (!drag || drag.id !== e.pointerId) return; const d = drag; drag = null; if (d.moved) return; const r = stage.getBoundingClientRect(); const p = pick(e.clientX - r.left, e.clientY - r.top); auto = false; if (p && p === sel && e.pointerType !== 'touch') { location.href = p.u; return; } select(p); };
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', () => { drag = null; });
  host.addEventListener('pointerleave', () => { if (hov) { hov = null; tip.classList.remove('is-on'); host.classList.remove('is-hover'); } });
  host.addEventListener('wheel', (e) => { if (!run) return; e.preventDefault(); rad *= e.deltaY > 0 ? 1.08 : 0.93; auto = false; dirty = true; kick(); }, { passive: false });
  host.addEventListener('keydown', (e) => {
    const k = e.key; let used = true;
    if (k === 'ArrowLeft') th -= 0.12; else if (k === 'ArrowRight') th += 0.12; else if (k === 'ArrowUp') ph -= 0.08; else if (k === 'ArrowDown') ph += 0.08;
    else if (k === '+' || k === '=') rad *= 0.9; else if (k === '-' || k === '_') rad *= 1.1;
    else if (k === ']' || k === 'n') step(1); else if (k === '[' || k === 'p') step(-1);
    else if (k === 'Enter' && sel) location.href = sel.u; else if (k === 'Escape' && sel) select(null); else used = false;
    if (used) { e.preventDefault(); auto = false; dirty = true; kick(); }
  });
  sec.querySelectorAll('[data-s3d-step]').forEach((b) => b.addEventListener('click', () => step(+b.dataset.s3dStep)));
  sec.querySelectorAll('[data-s3d-z]').forEach((b) => b.addEventListener('click', () => { rad *= b.dataset.s3dZ === '1' ? 0.85 : 1.18; auto = false; dirty = true; kick(); }));

  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver((es) => { vis = es.some((e) => e.isIntersecting); if (vis) { dirty = true; kick(); } }, { rootMargin: '100px 0px' }).observe(stage);
  resize();

  return {
    run(v) { run = v; host.tabIndex = v ? 0 : -1; if (v) { dirty = true; resize(); kick(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    groups(set) { for (const p of P) { p.on = !set || set.has(p.g); p.m.visible = p.s.visible = p.on; } if (sel && !sel.on) select(null); rebuildDrops(); dirty = true; kick(); },
  };
}
