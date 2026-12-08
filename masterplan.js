// Tarrab Complex 3D masterplan: the first massing model, built from the owner's layout (Nov 2026). Restored 18 Nov at Yasser's request.
// Loaded only when the section comes near the screen. Falls back to the aerial image if WebGL is missing.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const SAND = 0xdccfb9, PANEL = 0xe9e0cf, CHARCOAL = 0x262624, CLAY = 0xb4573d, GLASS = 0x3a3d3c, GROUND = 0x2e2e2b, ROAD = 0x1f1f1d;

// [code, total m2, type] in plan order, west to east
const A = [['A01', 632, 'corner'], ['A02', 300, 'showroom'], ['A03', 307, 'showroom'], ['A04', 300, 'showroom'], ['A05', 300, 'showroom'], ['A06', 300, 'showroom'], ['A07', 307, 'showroom'], ['A08', 300, 'showroom'], ['A09', 300, 'showroom'], ['A10', 312, 'showroom'], ['A11', 319, 'showroom'], ['A12', 593, 'corner']];
const B = [['B01', 425, 'large'], ['B02', 509, 'large'], ['B03', 509, 'large'], ['B04', 518, 'large'], ['B05', 951, 'anchor']];

export function init(host, legend) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return; }
  const fallback = host.querySelector('.fallback');
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 2000);
  const world = new THREE.Group(); scene.add(world);

  // Light: warm low sun from the west, soft sky fill
  scene.add(new THREE.HemisphereLight(0xfff4e6, 0x3a332c, 1.1));
  const sun = new THREE.DirectionalLight(0xffd7a8, 2.6);
  sun.position.set(-160, 120, 80); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -200, right: 200, top: 200, bottom: -200, near: 10, far: 600 });
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, ...o });
  const box = (w, h, d, m) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.castShadow = g.receiveShadow = true; return g; };

  // Ground, roads, internal street
  const ground = new THREE.Mesh(new THREE.CircleGeometry(260, 64), mat(GROUND)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground);
  const plot = new THREE.Mesh(new THREE.PlaneGeometry(300, 150), mat(0x3a3934)); plot.rotation.x = -Math.PI / 2; plot.position.y = .05; plot.receiveShadow = true; world.add(plot);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(286, 22), mat(ROAD)); street.rotation.x = -Math.PI / 2; street.position.set(0, .1, 4); street.receiveShadow = true; world.add(street);
  // Parking bay lines along Block A
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x8d8678 });
  for (let x = -120; x <= 120; x += 6) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.35, 5.5), lineMat); l.rotation.x = -Math.PI / 2; l.rotation.z = .5; l.position.set(x, .15, -4.5); world.add(l); }

  const units = []; // { mesh, type }
  const unitMat = () => mat(PANEL);
  // Each unit's face (Walid, Nov 2026): glass on both sides over two storeys, a rolling shutter in the centre on the
  // ground floor with glass above it. Ends facing an outside street and Block B's back (the pedestrian walk) get windows too.
  const glassMat = new THREE.MeshStandardMaterial({ color: GLASS, emissive: 0xffb877, emissiveIntensity: .55, roughness: .25 });
  const shutterMat = mat(0xc4c0b6, { roughness: .6, metalness: .2 }), slatMat = mat(0x96928a), charcoal = mat(CHARCOAL);
  // a face of width w at local offset `at` along the face; `put(mesh, along, y, out)` places it on that face
  // Style from the site photos (Nov 2026): sand cladding, one tall charcoal panel per unit, black-framed windows
  // split into panes by thin mullions (a wide strip on the mezzanine, a big pane wall below), a black door.
  const doorMat = mat(0x141413, { roughness: .5 });
  const panelMat = mat(0x46453f, { roughness: .7 });   // the dark grey cladding panel round each unit's windows
  function win(put, x, y, w, h, cols, rows) {
    put(box(w, h, .2, glassMat), x, y, .12);
    for (let c = 0; c <= cols; c++) put(box(.14, h + .14, .28, charcoal), x - w / 2 + c * w / cols, y, .16);
    for (let r = 0; r <= rows; r++) put(box(w + .14, .14, .28, charcoal), x, y - h / 2 + r * h / rows, .16);
  }
  function face(put, w, H, shutter) {
    const pw = Math.min(w * (shutter ? .78 : .56), shutter ? 16 : 11);   // the charcoal panel
    put(box(pw, H * .9, .3, panelMat), 0, H * .45, 0);
    const inner = pw - 1.2, upY = H * .67, upH = H * .2;
    if (shutter) {
      // internal street: rolling shutter in the centre, pane walls either side, a window strip above
      const sw = Math.min(5, inner * .42), side = (inner - sw) / 2 - .4, sh = H * .4;
      put(box(sw, sh, .2, shutterMat), 0, sh / 2 + .1, .12);
      for (let k = 1; k < 10; k++) put(box(sw, .1, .26, slatMat), 0, k * sh / 10 + .1, .14);
      [-1, 1].forEach(sg => win(put, sg * (sw / 2 + .4 + side / 2), sh / 2 + .3, side, sh - .4, Math.max(1, Math.round(side / 1.6)), 2));
      win(put, 0, upY, inner, upH, Math.max(3, Math.round(inner / 2)), 1);
    } else {
      // glass faces (road sides, block ends, the backs): pane wall and door below, wide strip above
      const dw = 1.5, gw = inner - dw - .5, gh = H * .4;
      win(put, -inner / 2 + gw / 2, gh / 2 + .3, gw, gh, Math.max(3, Math.round(gw / 1.8)), 2);
      put(box(dw, 2.6, .22, doorMat), inner / 2 - dw / 2, 1.4, .12);
      win(put, 0, upY, inner, upH, Math.max(3, Math.round(inner / 2.2)), 1);
    }
  }
  function buildBlock(list, z, depth, faceSign, totalW, startX, back) {
    const sum = list.reduce((s, u) => s + u[1], 0); let x = startX;
    list.forEach(([code, m2, type], i) => {
      const w = totalW * m2 / sum, H = 14;
      const g = new THREE.Group(); g.position.set(x + w / 2, 0, z);
      const body = box(w - .5, H, depth, unitMat()); body.position.y = H / 2; g.add(body);
      const onZ = sg => (m, along, y, out) => { m.position.set(along, y, sg * (depth / 2 + .15 + out)); g.add(m); };
      const onX = sg => (m, along, y, out) => { m.rotation.y = Math.PI / 2; m.position.set(sg * (w / 2 + .15 + out), y, along); g.add(m); };
      face(onZ(faceSign), w, H, true);                       // the front, on the internal street
      if (back) face(onZ(-faceSign), w, H, false);           // the backs: Block A on the outside road, Block B on the pedestrian walk
      if (i === 0 && startX <= -134) face(onX(-1), depth, H, false);              // west end, on 18th St
      if (i === list.length - 1 && x + w >= 134) face(onX(1), depth, H, false);   // east end, on 22A St
      world.add(g); units.push({ body, type, code });
      x += w;
    });
  }
  // Block B and Block C are the same size (Walid, Nov 2026): each half of the 270 m row, 3 m apart
  const ROW = 270, HALF = (ROW - 3) / 2;
  buildBlock(A, -26, 26, 1, ROW, -135, true);        // Block A faces south onto the internal street, glass on its back too
  buildBlock(B, 34, 24, -1, HALF, -135 + HALF + 3, true); // Block B faces north onto the same street
  // Block C: the future multi-storey car park, as in the opening film. Same height as the showrooms, sand walls,
  // two open parking decks per face behind vertical bars, with cars inside
  {
    const CW = HALF, CD = 24, CH = 14, cx = -135 + HALF / 2, cz = 34;
    const shell = box(CW, CH, CD, mat(SAND)); shell.position.set(cx, CH / 2, cz); world.add(shell);
    const voidMat = mat(0x2b241d, { emissive: 0x3a2412, emissiveIntensity: .6 }), barMat = mat(0xcfc3ad), carCols = [0xc9c9c6, 0x2a2c2f, 0x8a8f94, 0x6b6f66, 0xd8d4cc];
    // faces: [normal axis, sign, length along face]; the east end butts onto Block B, so it stays closed
    const faces = [['z', -1, CW], ['z', 1, CW], ['x', -1, CD]];
    faces.forEach(([ax, sg, len]) => {
      [3.6, 9.4].forEach((y, lvl) => {
        const L = len - 6, oh = 3.4;
        const place = (m, along, depthOff, yy) => {
          if (ax === 'z') m.position.set(cx + along, yy, cz + sg * (CD / 2 + depthOff));
          else { m.rotation.y = Math.PI / 2; m.position.set(cx + sg * (CW / 2 + depthOff), yy, cz + along); }
          world.add(m);
        };
        place(new THREE.Mesh(new THREE.BoxGeometry(L, oh, .12), voidMat), 0, .02, y);
        // cars parked inside, seen through the opening
        for (let a = -L / 2 + 2.2, k = 0; a < L / 2 - 2; a += 5.2, k++) {
          if ((k + lvl) % 4 === 3) continue;
          const car = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.5, .1), mat(carCols[(k * 3 + lvl) % carCols.length], { roughness: .4 }));
          place(car, a, .1, y - oh / 2 + .9);
        }
        // vertical bars across the opening
        for (let a = -L / 2; a <= L / 2; a += 1.8) place(new THREE.Mesh(new THREE.BoxGeometry(.16, oh, .22), barMat), a, .2, y);
      });
    });
  }
  // Pedestrian walkway and neighbour
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(286, 6), mat(0xa4553f)); walk.rotation.x = -Math.PI / 2; walk.position.set(0, .2, 50); world.add(walk);

  // Planted island and corner trees (only greenery on the plan)
  const leaf = mat(0x56704a), trunk = mat(0x5a4636);
  const tree = (x, z, s = 1) => { const t = new THREE.Group(); const tr = box(.8 * s, 5 * s, .8 * s, trunk); tr.position.y = 2.5 * s; const cr = new THREE.Mesh(new THREE.SphereGeometry(4.2 * s, 14, 10), leaf); cr.position.y = 7 * s; cr.castShadow = true; t.add(tr, cr); t.position.set(x, 0, z); world.add(t); };
  const island = new THREE.Mesh(new THREE.CircleGeometry(22, 40), mat(0x4c6340)); island.rotation.x = -Math.PI / 2; island.scale.set(1.4, .8, 1); island.position.set(-110, .3, -78); island.receiveShadow = true; world.add(island);
  [[-124, -80], [-108, -72], [-96, -84], [-116, -88]].forEach(([x, z]) => tree(x, z, 1.1));
  [[-150, -40], [-150, 0], [-150, 40], [150, -10], [150, 30]].forEach(([x, z]) => tree(x, z, .9));

  // Legend highlighting
  const setType = t => {
    units.forEach(u => {
      const on = t !== 'all' && u.type === t;
      gsapTo(u.body.material.color, new THREE.Color(on ? CLAY : PANEL));
      gsapTo(u.body.scale, { x: 1, y: on ? 1.06 : 1, z: 1 });
    });
    legend.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.type === t));
  };
  function gsapTo(target, to) {
    const keys = target.isColor ? ['r', 'g', 'b'] : ['x', 'y', 'z'];
    const v = {}; keys.forEach(k => v[k] = to[k]);
    if (window.gsap) window.gsap.to(target, { ...v, duration: .8, ease: 'power3.out' });
    else Object.assign(target, v);
  }
  legend.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { endTour(); setType(b.dataset.type); } });

  // Guided tour: when the model comes into view, press each type in order, then the whole complex.
  // Runs once. Any click on the list or drag on the model hands control to the visitor.
  const order = ['showroom', 'corner', 'large', 'anchor', 'all'], STEP = 2600;
  let step = 0, timer = 0, toured = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function endTour() { toured = true; clearTimeout(timer); legend.classList.remove('touring'); }
  function tap(t) { const b = legend.querySelector(`[data-type="${t}"]`); if (!b) return; b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); }
  function next() {
    if (toured) return;
    const t = order[step++];
    legend.classList.toggle('touring', step < order.length);
    tap(t); setType(t);
    if (step >= order.length) { endTour(); return; }
    timer = setTimeout(next, STEP);
  }
  new IntersectionObserver(es => {
    if (toured) return;
    clearTimeout(timer); timer = 0;
    if (es[0].intersectionRatio >= .5) timer = setTimeout(next, step ? STEP / 2 : 700);
  }, { threshold: [0, .5] }).observe(host);
  if (legend.dataset.picked) { endTour(); setType(legend.dataset.picked); }

  // Camera orbit: auto drift, drag to turn, scroll adds a slow sweep
  let yaw = -.35, pitch = .58, targetYaw = yaw, targetPitch = pitch, dragging = false, px = 0, py = 0, scrollTurn = 0;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', e => { endTour(); dragging = true; px = e.clientX; py = e.clientY; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!dragging) return; targetYaw -= (e.clientX - px) * .006; targetPitch = Math.min(1.25, Math.max(.28, targetPitch + (e.clientY - py) * .004)); px = e.clientX; py = e.clientY; });
  el.addEventListener('pointerup', () => dragging = false);
  el.style.touchAction = 'pan-y';
  if (window.ScrollTrigger) window.ScrollTrigger.create({ trigger: host, start: 'top bottom', end: 'bottom top', onUpdate: s => scrollTurn = (s.progress - .5) * 1.1 });

  function resize() { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();

  let visible = true;
  new IntersectionObserver(es => visible = es[0].isIntersecting).observe(host);
  const R = () => (camera.aspect < 1.2 ? 460 : 360);
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible) return;
    if (!dragging) targetYaw += .0009;
    yaw += (targetYaw - yaw) * .06; pitch += (targetPitch - pitch) * .06;
    const a = yaw + scrollTurn;
    const r = R(); camera.position.set(Math.sin(a) * r * Math.cos(pitch), r * Math.sin(pitch), Math.cos(a) * r * Math.cos(pitch));
    camera.lookAt(0, 2, 10);
    renderer.render(scene, camera);
  })();

  if (fallback) fallback.style.opacity = 0;
  if (window.gsap) window.gsap.from(world.scale, { y: .001, duration: 1.8, ease: 'expo.out' });
}
