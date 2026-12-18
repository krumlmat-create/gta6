// Závod na rovince ve 3D – stylizovaná trať v Leonidě za soumraku, low-poly auta z kvádrů (vše procedurální, three.js r170, MIT).
// Načítá ho site.js líně (IntersectionObserver), jen s WebGL a bez prefers-reduced-motion / úspory dat.
// Polohy aut řídí simulace v site.js (frame), modul jen kreslí. Na mobilu 30 FPS, mimo obraz stojí.
import * as THREE from './vendor/three-r170.module.min.js';

const ROAD = 120;            // délka trati ve scéně (cíl je na z = -ROAD)
const LANE_X = [-4.5, -1.5, 1.5, 4.5];
const TALL = new Set(['suv', 'offroad', 'truck', 'van', 'emergency', 'military']);
const LOW = new Set(['super', 'sports']);

// deterministický pseudonáhodný generátor, aby scéna vypadala pokaždé stejně
const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

export default function init(sec) {
  const stage = sec.querySelector('.race__stage');
  const host = sec.querySelector('.race__gl');
  const coarse = matchMedia('(pointer: coarse)').matches;
  const FPS = coarse ? 30 : 60;

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: !coarse, powerPreference: 'low-power' }); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2));
  renderer.setClearColor(0x140b2e);
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x2a1450, 50, 190);
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 400);
  scene.add(new THREE.HemisphereLight(0xffd6ec, 0x1c1040, 1.25));
  const sun = new THREE.DirectionalLight(0xffa86b, 2.2); sun.position.set(-20, 30, -60); scene.add(sun);

  // nebe se zapadajícím sluncem (pruhy jako na neonových cedulích webu)
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(520, 170), new THREE.MeshBasicMaterial({ fog: false, map: canvasTex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#140B2E'); gr.addColorStop(0.45, '#4a1d6e'); gr.addColorStop(0.75, '#c0307a'); gr.addColorStop(1, '#ff8a3d');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const sg = g.createLinearGradient(0, h * 0.42, 0, h); sg.addColorStop(0, '#FFD36E'); sg.addColorStop(1, '#FF3E9A');
    g.save(); g.beginPath(); g.arc(w / 2, h * 0.98, h * 0.5, Math.PI, 0); g.clip(); g.fillStyle = sg; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7; i++) { const y = h * (0.66 + i * 0.05); g.fillRect(0, y, w, 2 + i * 1.3); } g.restore();
  }) }));
  sky.position.set(0, 52, -ROAD - 150); scene.add(sky);

  // zem, mřížka a silnice
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ color: 0x1c1040 })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, -ROAD / 2); scene.add(ground);
  const grid = new THREE.GridHelper(600, 120, 0x8b5cf6, 0x8b5cf6); grid.material.transparent = true; grid.material.opacity = 0.18; grid.position.set(0, 0, -ROAD / 2); scene.add(grid);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(13, ROAD + 60), new THREE.MeshLambertMaterial({ color: 0x2b2244 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -ROAD / 2 + 10); scene.add(road);
  const neon = (color, x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, ROAD + 60), new THREE.MeshBasicMaterial({ color })); m.position.set(x, 0.04, -ROAD / 2 + 10); scene.add(m); };
  neon(0xff3e9a, -6.5); neon(0x2ee6d6, 6.5);
  // přerušované čáry mezi drahami
  const dashG = new THREE.BoxGeometry(0.12, 0.02, 1.6); const nD = Math.floor((ROAD + 40) / 4) * 3;
  const dashes = new THREE.InstancedMesh(dashG, new THREE.MeshBasicMaterial({ color: 0xfff4ec }), nD); const mtx = new THREE.Matrix4(); let di = 0;
  for (const x of [-3, 0, 3]) for (let z = 18; z > -ROAD - 20 && di < nD; z -= 4) { mtx.makeTranslation(x, 0.03, z); dashes.setMatrixAt(di++, mtx); }
  dashes.count = di; scene.add(dashes);

  // start a cíl (šachovnice)
  const checker = canvasTex(256, 32, (g, w, h) => { for (let x = 0; x < w / 16; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#140B2E' : '#FFF4EC'; g.fillRect(x * 16, y * 16, 16, 16); } });
  const line = (z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.6), new THREE.MeshBasicMaterial({ map: checker })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.03, z); scene.add(m); };
  line(0); line(-ROAD);
  const postM = new THREE.MeshStandardMaterial({ color: 0x26154f, emissive: 0x8b5cf6, emissiveIntensity: 0.35 });
  for (const x of [-7.4, 7.4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6, 0.5), postM); p.position.set(x, 3, -ROAD); scene.add(p); }
  const banner = new THREE.Mesh(new THREE.BoxGeometry(15.3, 1.3, 0.3), [postM, postM, postM, postM, new THREE.MeshBasicMaterial({ map: checker }), new THREE.MeshBasicMaterial({ map: checker })]);
  banner.position.set(0, 6, -ROAD); scene.add(banner);

  // palmy a siluety budov po stranách (instancované kvůli výkonu)
  const R = rng(1926);
  const palms = []; for (let z = 22; z > -ROAD - 40; z -= 11) for (const s of [-1, 1]) palms.push([s * (9.5 + R() * 2.5), z + R() * 4, 0.85 + R() * 0.4, (R() - 0.5) * 0.25]);
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.2, 4.4, 5), new THREE.MeshLambertMaterial({ color: 0x5a3a52 }), palms.length);
  const crown = new THREE.InstancedMesh(new THREE.ConeGeometry(1.7, 0.9, 7), new THREE.MeshLambertMaterial({ color: 0x168a80 }), palms.length);
  const q = new THREE.Quaternion(), e = new THREE.Euler(), v3 = new THREE.Vector3(), sc = new THREE.Vector3();
  palms.forEach(([x, z, s, tilt], i) => {
    e.set(0, 0, tilt); q.setFromEuler(e); sc.set(s, s, s); mtx.compose(v3.set(x, 2.2 * s, z), q, sc); trunk.setMatrixAt(i, mtx);
    e.set(Math.PI, i, 0); q.setFromEuler(e); mtx.compose(v3.set(x - Math.sin(tilt) * 4.4 * s, 4.5 * s, z), q, sc); crown.setMatrixAt(i, mtx);
  });
  scene.add(trunk, crown);
  const nB = 70; const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0x241650, emissive: 0x3a1a5e, emissiveIntensity: 0.4 }), nB);
  for (let i = 0; i < nB; i++) { const s = i % 2 ? 1 : -1, w = 4 + R() * 7, h = 4 + R() * 22; mtx.compose(v3.set(s * (24 + R() * 40), h / 2, 20 - R() * (ROAD + 120)), q.identity(), sc.set(w, h, w)); blocks.setMatrixAt(i, mtx); }
  scene.add(blocks);

  // auta z kvádrů: tvar podle třídy, barva podle dráhy
  const wheelG = new THREE.CylinderGeometry(0.36, 0.36, 0.3, 12); wheelG.rotateZ(Math.PI / 2);
  const wheelM = new THREE.MeshLambertMaterial({ color: 0x0c0718 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0x1a1030, metalness: 0.6, roughness: 0.2 });
  const tailM = new THREE.MeshBasicMaterial({ color: 0xff2a4a }), headM = new THREE.MeshBasicMaterial({ color: 0xfff1c2 });
  const label = (txt, col) => {
    const tex = canvasTex(512, 96, (g, w, h) => { g.font = '800 44px "Archivo Variable", system-ui, sans-serif'; const tw = Math.min(w - 20, g.measureText(txt).width + 44);
      g.fillStyle = 'rgba(20,11,46,.86)'; g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); g.roundRect((w - tw) / 2, 14, tw, 66, 33); g.fill(); g.stroke();
      g.fillStyle = '#FFF4EC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, 48, w - 50); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true })); s.scale.set(4.6, 0.86, 1); s.position.y = 2.6; s.renderOrder = 10; return s;
  };
  const makeCar = (col, cls, name) => {
    const g = new THREE.Group(); const tall = TALL.has(cls), low = LOW.has(cls);
    const bh = tall ? 0.75 : low ? 0.4 : 0.5, bl = cls === 'truck' || cls === 'van' ? 4.2 : 3.7;
    const bodyM = new THREE.MeshStandardMaterial({ color: col, metalness: 0.35, roughness: 0.4, emissive: col, emissiveIntensity: 0.12 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, bh, bl), bodyM); body.position.y = 0.36 + bh / 2; g.add(body);
    const ch = tall ? 0.6 : low ? 0.36 : 0.45, cl = tall ? 2.3 : low ? 1.4 : 1.8;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, ch, cl), glassM); cab.position.set(0, 0.36 + bh + ch / 2, low ? 0.45 : 0.25); g.add(cab);
    const wheels = [];
    for (const [x, z] of [[-0.88, -bl * 0.32], [0.88, -bl * 0.32], [-0.88, bl * 0.32], [0.88, bl * 0.32]]) { const w = new THREE.Mesh(wheelG, wheelM); w.position.set(x, 0.36, z); g.add(w); wheels.push(w); }
    for (const x of [-0.6, 0.6]) { const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.06), tailM); tl.position.set(x, 0.36 + bh * 0.7, bl / 2 + 0.02); g.add(tl); const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.06), headM); hl.position.set(x, 0.36 + bh * 0.6, -bl / 2 - 0.02); g.add(hl); }
    const lab = label(name, col); g.add(lab);
    g.userData = { wheels, lab };
    return g;
  };

  // zatáčky na trati se zatáčkami: červenobílé šipkové tabule po obou stranách
  const chev = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#FFF4EC'; g.fillRect(0, 0, w, h); g.fillStyle = '#FF2A4A'; for (let i = 0; i < 3; i++) { const x = 18 + i * 36; g.beginPath(); g.moveTo(x, 8); g.lineTo(x + 22, 32); g.lineTo(x, 56); g.lineTo(x + 12, 56); g.lineTo(x + 34, 32); g.lineTo(x + 12, 8); g.closePath(); g.fill(); } });
  const chevM = new THREE.MeshBasicMaterial({ map: chev }), chevG = new THREE.BoxGeometry(2.4, 1.1, 0.12), poleG = new THREE.BoxGeometry(0.12, 1, 0.12);
  let signs = [];
  const setCorners = (list) => { for (const m of signs) scene.remove(m); signs = []; for (const p of list || []) for (const sd of [-1, 1]) { const b = new THREE.Mesh(chevG, chevM); b.position.set(sd * 7.6, 1.5, -p * ROAD); if (sd > 0) b.rotation.y = Math.PI; const pole = new THREE.Mesh(poleG, postM); pole.position.set(sd * 7.6, 0.5, -p * ROAD); scene.add(b, pole); signs.push(b, pole); } };
  let cars = []; // { g, lane, z }
  const clearCars = () => { for (const c of cars) { scene.remove(c.g); c.g.traverse((o) => { if (o.geometry && o.geometry !== wheelG) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); }); } cars = []; };

  // kamera: za vedoucím autem; po dojetí se otočí bokem k cíli
  const camPos = new THREE.Vector3(0, 6, 13), camLook = new THREE.Vector3(0, 0.5, -16);
  const tgtPos = camPos.clone(), tgtLook = camLook.clone();
  const look = new THREE.Vector3();
  camera.position.copy(camPos); camera.lookAt(camLook);
  let raf = 0, last = 0, paused = false, dirty = true;

  const render = () => { renderer.render(scene, camera); };
  const loop = (now) => {
    raf = 0; if (paused) return;
    if (now - last < 1000 / FPS - 2) { raf = requestAnimationFrame(loop); return; } last = now;
    camPos.lerp(tgtPos, 0.12); camLook.lerp(tgtLook, 0.12);
    camera.position.copy(camPos); look.copy(camLook); camera.lookAt(look);
    render(); dirty = false;
    if (camPos.distanceToSquared(tgtPos) > 0.0004 || camLook.distanceToSquared(tgtLook) > 0.0004) raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf && !paused) raf = requestAnimationFrame(loop); };

  const resize = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 560 ? 62 : 48; camera.updateProjectionMatrix(); dirty = true; kick(); };
  new ResizeObserver(resize).observe(stage);
  resize();

  return {
    set(list, corners) {
      clearCars(); setCorners(corners);
      cars = list.map((c) => { const g = makeCar(c.col, c.c, c.n); g.position.set(LANE_X[c.lane] ?? 0, 0, 0); g.userData.lab.position.y += (c.lane % 2) * 0.6; scene.add(g); return { g, lane: c.lane, z: 0 }; });
      host.setAttribute('aria-label', (host.getAttribute('aria-label') || '').split(':')[0] + ': ' + list.map((c) => c.n).join(', '));
      tgtPos.set(0, 6, 13); tgtLook.set(0, 0.5, -16); dirty = true; kick();
    },
    frame(ps, final) {
      let lead = 0;
      cars.forEach((c, i) => { const p = ps[i] ?? 0; const z = -p * ROAD; const dz = z - c.z; c.z = z; c.g.position.z = z; c.g.userData.wheels.forEach((w) => { w.rotation.x += dz / 0.36; }); lead = Math.min(lead, z); });
      if (final) { const m = camera.aspect < 1; tgtPos.set(m ? 3.5 : 5, m ? 6.5 : 5.5, lead - (m ? 15 : 13)); tgtLook.set(0, 1, lead + 5); }
      else if (ps.every((p) => p === 0)) { tgtPos.set(0, 6, 13); tgtLook.set(0, 0.5, -16); }
      else { tgtPos.set(Math.sin(lead * 0.04) * 2.2, 6.2, lead + 16); tgtLook.set(0, 0.6, lead - 12); camPos.lerp(tgtPos, 0.5); camLook.lerp(tgtLook, 0.5); }
      dirty = true; kick();
    },
    pause(v) { paused = v; if (v && raf) { cancelAnimationFrame(raf); raf = 0; } if (!v && dirty) kick(); else if (!v) { render(); } },
  };
}
