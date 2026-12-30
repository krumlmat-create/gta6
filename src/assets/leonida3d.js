// Leonida ve 3D – low-poly model státu na titulní stránce (vlastní data, three.js r170, MIT).
// Načítá ho líně site.js, jen s WebGL a bez prefers-reduced-motion / úspory dat. 2D SVG pod ním zůstává jako záloha.
import * as THREE from './vendor/three-r170.module.min.js';

const HEIGHT = { lummox: 0.55, kelly: 0.36, leonard: 0.3, vicedale: 0.26, mariana: 0.18, keys: 0.12 };
const W = (x, y) => [(x - 500) / 100, (y - 750) / 100]; // schematická mapa 1000×1500 → svět (x, z)

export default function init(sec) {
  const stage = sec.querySelector('.l3d__stage');
  const host = sec.querySelector('.l3d__gl');
  const tip = sec.querySelector('.l3d__tip');
  const data = JSON.parse(sec.querySelector('.l3d__data').textContent);
  const coarse = matchMedia('(pointer: coarse)').matches;
  const FPS = coarse ? 30 : 60;
  const sel = sec.dataset.focus || null; const spot = sec.dataset.spot ? sec.dataset.spot.split(',').map(Number) : null; const mini = !!sel;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: true, powerPreference: 'low-power' }); } catch { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x140b2e, 16, 30);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);

  scene.add(new THREE.HemisphereLight(0xffe0f2, 0x1c1040, 1.1));
  const sun = new THREE.DirectionalLight(0xffb27a, 2.4); sun.position.set(-6, 10, 5); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x2ee6d6, 0.8); rim.position.set(6, 4, -8); scene.add(rim);

  // moře a mřížka v barvách webu
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x1a1046, roughness: 0.55, metalness: 0.1 }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.02; scene.add(sea);
  const grid = new THREE.GridHelper(40, 40, 0xff3e9a, 0x8b5cf6);
  grid.material.transparent = true; grid.material.opacity = 0.18; grid.position.y = -0.01; scene.add(grid);

  const world = new THREE.Group(); scene.add(world);
  const shapeOf = (pts) => new THREE.Shape(pts.map(([x, y]) => { const [X, Z] = W(x, y); return new THREE.Vector2(X, -Z); }));
  const extrude = (pts, h) => { const g = new THREE.ExtrudeGeometry(shapeOf(pts), { depth: h, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); return g; };

  // okresy
  const picks = []; const byK = {};
  for (const r of data.regions) {
    const h = HEIGHT[r.k] || 0.2; const col = new THREE.Color(r.c);
    const top = new THREE.MeshStandardMaterial({ color: col, flatShading: true, roughness: 0.7, emissive: col, emissiveIntensity: 0.08 });
    const side = new THREE.MeshStandardMaterial({ color: col.clone().multiplyScalar(0.45), flatShading: true, roughness: 0.9 });
    const g = new THREE.Group(); g.userData = { r, h, lift: 0, top };
    for (const p of r.p) { const m = new THREE.Mesh(extrude(p, h), [top, side]); m.userData.k = r.k; picks.push(m); g.add(m); }
    world.add(g); byK[r.k] = g;
  }
  // ostatní ostrovy
  const islMat = new THREE.MeshStandardMaterial({ color: 0x4a3a7a, flatShading: true });
  for (const p of data.islands) world.add(new THREE.Mesh(extrude(p, 0.08), islMat));
  // jezera
  const lakeMat = new THREE.MeshStandardMaterial({ color: 0x2ee6d6, emissive: 0x2ee6d6, emissiveIntensity: 0.25, roughness: 0.2 });
  for (const [cx, cy, rx, ry] of data.lakes) {
    const k = data.regions.find((r) => r.p.some((p) => inPoly(cx, cy, p)))?.k; const parent = k ? byK[k] : world;
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 10), lakeMat); const [X, Z] = W(cx, cy);
    m.rotation.x = -Math.PI / 2; m.scale.set(rx / 100, ry / 100, 1); m.position.set(X, (HEIGHT[k] || 0.1) + 0.004, Z); parent.add(m);
  }
  // hory (Mount Kalaga a okolí)
  const peakMat = new THREE.MeshStandardMaterial({ color: 0xc9b2f0, flatShading: true, roughness: 0.8 });
  data.peaks.forEach(([x, y], i) => { const hh = 0.45 + ((i * 37) % 5) * 0.09; const m = new THREE.Mesh(new THREE.ConeGeometry(0.32 + (i % 3) * 0.05, hh, 5), peakMat); const [X, Z] = W(x, y); m.position.set(X, HEIGHT.lummox + hh / 2, Z); m.rotation.y = i; byK.lummox?.add(m); });
  // Vice City: mrakodrapy jako jeden InstancedMesh
  const towers = []; for (let x = 716; x <= 893; x += 16) for (let y = 948; y <= 1230; y += 16) if (inPoly(x, y, data.city) && (x * 31 + y * 17) % 7 > 1) towers.push([x, y]);
  if (towers.length && byK.vicedale) {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffd9ec, emissive: 0xff3e9a, emissiveIntensity: 0.35, flatShading: true }), towers.length);
    const M = new THREE.Matrix4(); towers.forEach(([x, y], i) => { const d = Math.hypot(x - 840, y - 1080) / 160; const h = 0.08 + Math.max(0, 1 - d) * 0.75 * (0.5 + (((x * 7 + y * 13) % 10) / 20)); const [X, Z] = W(x, y); M.compose(new THREE.Vector3(X, HEIGHT.vicedale + h / 2, Z), new THREE.Quaternion(), new THREE.Vector3(0.1, h, 0.1)); im.setMatrixAt(i, M); });
    byK.vicedale.add(im);
  }
  // města: zlaté body
  const pinMat = new THREE.MeshStandardMaterial({ color: 0xffd36e, emissive: 0xffb04a, emissiveIntensity: 0.6, flatShading: true });
  const pins = data.towns.map((t, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), pinMat); const [X, Z] = W(t.x, t.y); const k = t.k === 'vicedale' || t.k === 'mariana' || t.k === 'kelly' || t.k === 'leonard' || t.k === 'lummox' ? t.k : null; const base = (HEIGHT[k] || 0.12) + 0.2; m.position.set(X, base, Z); m.userData = { base, ph: i }; (byK[k] || world).add(m); return m; });

  // popisky okresů (HTML nad canvasem)
  const labels = data.regions.map((r) => { const s = document.createElement('span'); s.className = 'l3d__lab'; s.textContent = r.name; s.setAttribute('aria-hidden', 'true'); stage.appendChild(s); const [X, Z] = W(r.l[0], r.l[1]); return { s, k: r.k, v: new THREE.Vector3(X, (HEIGHT[r.k] || 0.2) + 0.35, Z) }; });

  // kamera: orbit kolem středu, jemné samovolné kývání
  const target = new THREE.Vector3(0.6, 0, 0.6);
  let yaw = 0, pitch = 0.95, dist = 19, auto = true, t0 = performance.now(), idleAt = 0;
  const placeCam = () => { camera.position.set(target.x + dist * Math.cos(pitch) * Math.sin(yaw), target.y + dist * Math.sin(pitch), target.z + dist * Math.cos(pitch) * Math.cos(yaw)); camera.lookAt(target); };

  const resize = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.9 ? 44 : 38; camera.updateProjectionMatrix(); if (first) { dist = (w / h < 0.9 ? 21 : w / h > 1.1 ? 17.5 : 19.5) * (mini ? 1.05 : 1); homeD = dist; first = false; } dirty = true; };
  let dirty = true, first = true; new ResizeObserver(resize).observe(host);

  // výběr myší / prstem
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); let hot = null, pointer = null, down = null, moved = 0;
  const setHot = (k0) => {
    const k = k0 || sel; if (hot === k) return; hot = k;
    sec.querySelectorAll('.l3d__chip').forEach((c) => c.classList.toggle('is-hot', c.dataset.k === k));
    host.classList.toggle('is-hover', !!k0);
    labels.forEach((l) => l.s.classList.toggle('is-hot', l.k === k)); dirty = true;
  };
  const pick = () => {
    if (!pointer) return null; const r = host.getBoundingClientRect();
    ndc.set(((pointer.x - r.left) / r.width) * 2 - 1, -((pointer.y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(picks, false)[0]; return hit ? hit.object.userData.k : null;
  };
  const el = host;
  el.addEventListener('pointermove', (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    if (down) { const dx = e.clientX - down.x, dy = e.clientY - down.y; moved += Math.abs(dx) + Math.abs(dy); if (e.pointerType !== 'touch' || Math.abs(dx) > Math.abs(dy)) { yaw -= dx * 0.006; pitch = Math.min(1.35, Math.max(0.42, pitch + dy * 0.004)); } down = { x: e.clientX, y: e.clientY }; auto = false; idleAt = performance.now(); dirty = true; }
    else { const k = pick(); setHot(k); if (k && tip) { const r = stage.getBoundingClientRect(); tip.textContent = data.regions.find((x) => x.k === k).name + ' →'; tip.style.left = e.clientX - r.left + 'px'; tip.style.top = e.clientY - r.top + 'px'; tip.classList.add('is-on'); } else tip?.classList.remove('is-on'); }
  });
  el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; moved = 0; pointer = { x: e.clientX, y: e.clientY }; if (e.pointerType !== 'touch') el.setPointerCapture?.(e.pointerId); });
  el.addEventListener('pointerup', (e) => { const wasDown = down; down = null; if (!wasDown || moved > 8) return; pointer = { x: e.clientX, y: e.clientY }; const k = pick(); if (!k) return; if (e.pointerType === 'touch' && hot !== k) { setHot(k); return; } const r = data.regions.find((x) => x.k === k); if (r) location.href = r.href; });
  el.addEventListener('pointerleave', () => { if (!down) { setHot(null); tip?.classList.remove('is-on'); } pointer = null; });
  const zoom = (d) => { dist = Math.min(26, Math.max(8, dist - d * 2)); auto = false; idleAt = performance.now(); dirty = true; };
  sec.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => zoom(+b.dataset.z)));
  el.tabIndex = 0;
  el.addEventListener('keydown', (e) => {
    const k = e.key; let used = true;
    if (k === 'ArrowLeft') yaw += 0.15; else if (k === 'ArrowRight') yaw -= 0.15; else if (k === 'ArrowUp') pitch = Math.min(1.35, pitch + 0.08); else if (k === 'ArrowDown') pitch = Math.max(0.42, pitch - 0.08);
    else if (k === '+' || k === '=') zoom(1); else if (k === '-') zoom(-1); else used = false;
    if (used) { e.preventDefault(); auto = false; idleAt = performance.now(); dirty = true; }
  });
  sec.querySelectorAll('.l3d__chip').forEach((c) => { const on = () => { touring = false; setHot(c.dataset.k); focusOn(c.dataset.k); }; c.addEventListener('mouseenter', on); c.addEventListener('focus', on); c.addEventListener('mouseleave', () => { setHot(null); unfocus(); }); c.addEventListener('blur', () => { setHot(null); unfocus(); }); });
  let aimYaw = null;
  // přelety kamerou: najetí na štítek okresu (nebo samovolná prohlídka na titulní stránce) přiblíží kameru k okresu
  const homeT = target.clone(); let homeD = dist, aimT = null, aimD = null, tourI = -1, tourAt = performance.now() + 2500, touring = false;
  const focusOn = (k, tour) => { const r = data.regions.find((x) => x.k === k); if (!r) return; const [X, Z] = W(r.l[0], r.l[1]); aimYaw = Math.atan2(X - homeT.x, Z - homeT.z) * 0.35; if (!mini) { aimT = new THREE.Vector3(homeT.x + (X - homeT.x) * 0.55, 0, homeT.z + (Z - homeT.z) * 0.55); aimD = homeD * 0.7; } if (!tour) { auto = false; idleAt = performance.now(); } };
  const unfocus = () => { if (mini) return; aimT = homeT.clone(); aimD = homeD; };
  const stopTour = () => { if (!touring) return; touring = false; unfocus(); setHot(null); };

  // smyčka: omezené FPS, pauza mimo obraz a ve skryté kartě
  let visible = true, raf = 0, last = 0;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) loop(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });
  const tmp = new THREE.Vector3();
  function frame(now) {
    const t = (now - t0) / 1000;
    if (!auto && !down && now - idleAt > 6000) auto = true;
    if (auto) { yaw += (Math.sin(t * 0.25) * 0.55 - yaw) * 0.02; dirty = true; }
    if (!mini && auto && !down && !pointer && now > tourAt) { touring = true; tourI = (tourI + 1) % (data.regions.length + 1); tourAt = now + 4200; if (tourI === data.regions.length) { unfocus(); hot = null; setHot(null); } else { const k = data.regions[tourI].k; focusOn(k, true); setHot(k); host.classList.remove('is-hover'); } }
    if (!auto || pointer) { stopTour(); tourAt = now + 4000; }
    if (aimYaw != null) { yaw += (aimYaw - yaw) * 0.08; if (Math.abs(aimYaw - yaw) < 0.002) aimYaw = null; dirty = true; }
    if (aimT) { target.lerp(aimT, 0.05); dist += (aimD - dist) * 0.05; if (target.distanceToSquared(aimT) < 1e-5 && Math.abs(aimD - dist) < 0.005) aimT = null; dirty = true; }
    for (const g of Object.values(byK)) { const want = g.userData.r.k === hot ? 0.22 : 0; if (Math.abs(g.userData.lift - want) > 0.001) { g.userData.lift += (want - g.userData.lift) * 0.18; g.position.y = g.userData.lift; g.userData.top.emissiveIntensity = 0.08 + g.userData.lift * 2; dirty = true; } }
    pins.forEach((p) => { p.position.y = p.userData.base + Math.sin(t * 2 + p.userData.ph) * 0.03; p.rotation.y = t + p.userData.ph; }); dirty = true;
    if (!dirty) return; dirty = false;
    placeCam(); renderer.render(scene, camera);
    const w = host.clientWidth, h = host.clientHeight;
    for (const l of labels) { tmp.copy(l.v); tmp.y += byK[l.k]?.position.y || 0; tmp.project(camera); const off = tmp.z > 1 || tmp.x < -1.1 || tmp.x > 1.1 || tmp.y < -1.1 || tmp.y > 1.1; l.s.style.opacity = off ? 0 : ''; l.s.style.transform = `translate(${((tmp.x + 1) / 2) * w}px,${((1 - tmp.y) / 2) * h}px) translate(-50%,-50%)`; }
  }
  function loop() {
    cancelAnimationFrame(raf);
    const step = (now) => { if (!visible || document.hidden) return; raf = requestAnimationFrame(step); if (now - last < 1000 / FPS - 2) return; last = now; frame(now); };
    raf = requestAnimationFrame(step);
  }
  if (sel) { const r = data.regions.find((x) => x.k === sel); if (r) { const [X, Z] = W(r.l[0], r.l[1]); target.set(target.x + (X - target.x) * 0.3, 0, target.z + (Z - target.z) * 0.3); } setHot(null); }
  if (spot) { const [X, Z] = W(spot[0], spot[1]); const h0 = (HEIGHT[sel] || 0.2) + 0.02; const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6, 1, true), new THREE.MeshBasicMaterial({ color: 0x2ee6d6, transparent: true, opacity: 0.75 })); beam.position.set(X, h0 + 1.1, Z); const ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.26, 18), new THREE.MeshBasicMaterial({ color: 0x2ee6d6, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(X, h0, Z); (byK[sel] || world).add(beam, ring); }
  resize(); placeCam(); renderer.render(scene, camera);
  stage.classList.add('is-3d');
  loop();
}

function inPoly(x, y, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
