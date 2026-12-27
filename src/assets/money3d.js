// Panorama peněz ve 3D – každý opakovatelný výdělek je jeden mrakodrap (výška ~ odmocnina z $/h, barva = riziko).
// Vlastní data a procedurální geometrie, three.js r170 (MIT). Načítá ho site.js až po kliknutí na „Zobrazit ve 3D“,
// jen s WebGL a bez prefers-reduced-motion / úspory dat. 2D panorama v SVG pod ním zůstává jako záloha.
// Kreslí se jen při pohybu, na mobilu 30 FPS, mimo obraz stojí.
import * as THREE from './vendor/three-r170.module.min.js';

const HMAX = 9; // výška nejvyšší věže

export default function init(sec) {
  const stage = sec.querySelector('.s3d__stage');
  const host = sec.querySelector('.s3d__gl');
  const tip = sec.querySelector('.s3d__tip');
  const card = sec.querySelector('.s3d__card');
  const D = JSON.parse(sec.querySelector('.s3d__data').textContent);
  const coarse = matchMedia('(pointer: coarse)').matches;
  const FPS = coarse ? 30 : 60;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: true, powerPreference: 'low-power' }); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x1c1040, 26, 60);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xffe0f2, 0x1c1040, 1.15));
  const sun = new THREE.DirectionalLight(0xffb27a, 1.6); sun.position.set(-8, 14, 6); scene.add(sun);

  // „ulice“: kruhová deska, neonový okraj a mřížka
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(11, 11.4, 0.3, 48), new THREE.MeshLambertMaterial({ color: 0x241650 })); plate.position.y = -0.15; scene.add(plate);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(11.2, 0.06, 6, 96), new THREE.MeshBasicMaterial({ color: 0xff3e9a })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.01; scene.add(rim);
  const grid = new THREE.PolarGridHelper(10.8, 12, 6, 64, 0x8b5cf6, 0x8b5cf6); grid.material.transparent = true; grid.material.opacity = 0.22; grid.position.y = 0.02; scene.add(grid);

  // okna mrakodrapů: jedna textura, barvu dává materiál (emissive) podle rizika
  const winC = document.createElement('canvas'); winC.width = 64; winC.height = 128; const g = winC.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128); for (let y = 6; y < 128; y += 12) for (let x = 6; x < 64; x += 14) { g.fillStyle = Math.random() > 0.25 ? '#fff' : '#555'; g.fillRect(x, y, 7, 6); }
  const winT = new THREE.CanvasTexture(winC); winT.wrapS = winT.wrapT = THREE.RepeatWrapping;

  const col = {}; for (const r of D.groups) col[r.g] = new THREE.Color(r.c);
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  const cap = new THREE.BoxGeometry(1.06, 0.08, 1.06);
  // rozmístění: spirála od středu (nejvyšší věž uprostřed jako downtown)
  const P = D.pts.map((p, i) => {
    const r = i === 0 ? 0 : 1.75 * Math.sqrt(i + 0.4), a = i * 2.39996;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    const h = Math.max(0.35, Math.sqrt(p.v / D.mx) * HMAX), w = 1.05 + 0.25 * (1 - i / D.pts.length);
    const tex = winT.clone(); tex.needsUpdate = true; tex.repeat.set(Math.max(1, Math.round(w * 2)), Math.max(1, Math.round(h * 1.6)));
    const m = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: 0x2a1856, roughness: 0.55, metalness: 0.2, emissive: col[p.g], emissiveMap: tex, emissiveIntensity: 0.85 }));
    m.scale.set(w, h, w); m.position.set(x, 0, z); m.userData.i = i; scene.add(m);
    const cp = new THREE.Mesh(cap, new THREE.MeshBasicMaterial({ color: col[p.g] })); cp.scale.set(w, 1, w); cp.position.set(x, h + 0.04, z); scene.add(cp);
    return { ...p, m, cp, top: new THREE.Vector3(x, h + 0.2, z), on: true };
  });
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })); beacon.visible = false; scene.add(beacon);

  // popisky tří nejvyšších (HTML nad plátnem)
  const lbl = (txt, cls) => { const e = document.createElement('span'); e.className = 's3d__lbl ' + (cls || ''); e.textContent = txt; e.setAttribute('aria-hidden', 'true'); stage.appendChild(e); return e; };
  const labels = P.slice(0, 3).map((p, k) => ({ e: lbl(`${k + 1}. ${p.s}`, 's3d__lbl--top'), p: p.top, pt: p, dy: 16 }));

  const tgt = new THREE.Vector3(0, 2.6, 0);
  let th = 0.6, ph = 1.08, rad = 24, auto = true, dirty = true, run = false, vis = true, raf = 0, last = 0;
  const place = () => { ph = Math.min(1.45, Math.max(0.3, ph)); rad = Math.min(42, Math.max(10, rad)); camera.position.set(tgt.x + rad * Math.sin(ph) * Math.sin(th), tgt.y + rad * Math.cos(ph), tgt.z + rad * Math.sin(ph) * Math.cos(th)); camera.lookAt(tgt); };
  const resize = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; rad = Math.max(rad, w < 520 ? 38 : 10); camera.updateProjectionMatrix(); dirty = true; kick(); };
  const v3 = new THREE.Vector3();
  const scr = (p) => { v3.copy(p).project(camera); return [(v3.x + 1) / 2 * stage.clientWidth, (1 - v3.y) / 2 * stage.clientHeight, v3.z]; };

  const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
  const pick = (x, y) => { nd.set(x / stage.clientWidth * 2 - 1, -(y / stage.clientHeight) * 2 + 1); ray.setFromCamera(nd, camera); const hit = ray.intersectObjects(P.filter((p) => p.on).map((p) => p.m), false)[0]; return hit ? P[hit.object.userData.i] : null; };
  let sel = null, hov = null;
  const grp = (k) => D.groups.find((x) => x.g === k);
  const info = (p) => `<b style="color:${grp(p.g).c}">${esc(p.n)}</b><br><b>${esc(p.s)}</b> · ${esc(p.c)} · ${esc(D.L.risk)}: ${esc(grp(p.g).l)} <a href="${esc(p.u)}">${esc(D.L.openIt)} →</a>`;
  const select = (p) => { sel = p; card.innerHTML = p ? info(p) : ''; stage.classList.toggle('has-sel', !!p); dirty = true; kick(); };
  const order = () => P.filter((p) => p.on);
  const step = (d) => { const o = order(); if (!o.length) return; const i = sel ? o.indexOf(sel) : -1; select(o[(i + d + o.length) % o.length]); auto = false; };
  const go = (p) => { const row = document.querySelector(p.u); if (row) { row.scrollIntoView({ block: 'center' }); row.classList.add('is-flash'); setTimeout(() => row.classList.remove('is-flash'), 1600); } };

  const frame = (t) => {
    raf = 0; if (!run || !vis) return;
    if (t - last < 1000 / FPS - 2) { raf = requestAnimationFrame(frame); return; }
    last = t;
    if (auto) { th += 0.0022 * (60 / FPS); dirty = true; }
    if (sel) { beacon.visible = true; const h = 4 + Math.sin(t / 300) * 0.4; beacon.scale.set(1, h, 1); beacon.position.set(sel.top.x, sel.top.y + h / 2, sel.top.z); dirty = true; } else beacon.visible = false;
    if (dirty) {
      dirty = false; place(); renderer.render(scene, camera);
      const w = stage.clientWidth, h = stage.clientHeight;
      for (const l of labels) { const [x, y, z] = scr(l.p); const hide = z > 1 || x < 0 || y < 0 || x > w || y > h || !l.pt.on; const hw = l.e.offsetWidth / 2 + 4; const cx = Math.min(w - hw, Math.max(hw, x)); l.e.style.transform = `translate(${cx.toFixed(0)}px,${(y - l.dy).toFixed(0)}px) translate(-50%,-50%)`; l.e.style.opacity = hide ? 0 : ''; }
      if (hov) { const [x, y] = scr(hov.top); tip.style.transform = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`; }
    }
    if (auto || sel) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && run && vis) raf = requestAnimationFrame(frame); };

  let drag = null;
  host.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, th, ph, moved: false, id: e.pointerId }; host.setPointerCapture?.(e.pointerId); });
  host.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    if (drag && drag.id === e.pointerId) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 4) { drag.moved = true; auto = false; } th = drag.th - dx * 0.008; if (e.pointerType !== 'touch') ph = drag.ph - dy * 0.006; dirty = true; kick(); return; }
    if (e.pointerType === 'touch') return;
    const p = pick(e.clientX - r.left, e.clientY - r.top);
    if (p !== hov) { hov = p; host.classList.toggle('is-hover', !!p); tip.classList.toggle('is-on', !!p); if (p) { tip.textContent = `${p.n} – ${p.s}`; dirty = true; kick(); } }
  });
  const up = (e) => { if (!drag || drag.id !== e.pointerId) return; const d = drag; drag = null; if (d.moved) return; const r = stage.getBoundingClientRect(); const p = pick(e.clientX - r.left, e.clientY - r.top); auto = false; if (p && p === sel && e.pointerType !== 'touch') { go(p); return; } select(p); };
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', () => { drag = null; });
  host.addEventListener('pointerleave', () => { if (hov) { hov = null; tip.classList.remove('is-on'); host.classList.remove('is-hover'); } });
  host.addEventListener('wheel', (e) => { if (!run) return; e.preventDefault(); rad *= e.deltaY > 0 ? 1.08 : 0.93; auto = false; dirty = true; kick(); }, { passive: false });
  host.addEventListener('keydown', (e) => {
    const k = e.key; let used = true;
    if (k === 'ArrowLeft') th -= 0.12; else if (k === 'ArrowRight') th += 0.12; else if (k === 'ArrowUp') ph -= 0.08; else if (k === 'ArrowDown') ph += 0.08;
    else if (k === '+' || k === '=') rad *= 0.9; else if (k === '-' || k === '_') rad *= 1.1;
    else if (k === ']' || k === 'n') step(1); else if (k === '[' || k === 'p') step(-1);
    else if (k === 'Enter' && sel) go(sel); else if (k === 'Escape' && sel) select(null); else used = false;
    if (used) { e.preventDefault(); auto = false; dirty = true; kick(); }
  });
  sec.querySelectorAll('[data-s3d-step]').forEach((b) => b.addEventListener('click', () => step(+b.dataset.s3dStep)));
  sec.querySelectorAll('[data-s3d-z]').forEach((b) => b.addEventListener('click', () => { rad *= b.dataset.s3dZ === '1' ? 0.85 : 1.18; auto = false; dirty = true; kick(); }));

  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver((es) => { vis = es.some((e) => e.isIntersecting); if (vis) { dirty = true; kick(); } }, { rootMargin: '100px 0px' }).observe(stage);
  resize();

  return {
    run(v) { run = v; host.tabIndex = v ? 0 : -1; if (v) { dirty = true; resize(); kick(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    groups(set) { for (const p of P) { p.on = !set || set.has(p.g); p.m.visible = p.cp.visible = p.on; } if (sel && !sel.on) select(null); dirty = true; kick(); },
  };
}
