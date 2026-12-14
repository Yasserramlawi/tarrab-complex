// Tarrab Complex 3D masterplan: the massing model built from the owner's layout (Nov 2026), restored 18 Nov at Yasser's request,
// detailed 11 Dec 2026 after Walid's team review: the look of the opening film (sand cladding with panel joints, charcoal window
// bands, wall uplights, roof units and parapets, red paving and low planters along the glass fronts, nose-in bays from the fourth
// unit), the roads round the plot named, the blocks labelled, the ground fading out with fog, festoon lights over the lane, and every unit tappable.
// Loaded only when the section comes near the screen. Falls back to the aerial image if WebGL is missing.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const SAND = 0xdccfb9, PANEL = 0xe9e0cf, CHARCOAL = 0x262624, CLAY = 0xb4573d, GLASS = 0x3a3d3c, GROUND = 0x2e2e2b, ROAD = 0x1f1f1d;

// [code, total m2, type] in plan order, west to east
const A = [['A01', 632, 'corner'], ['A02', 300, 'showroom'], ['A03', 307, 'showroom'], ['A04', 300, 'showroom'], ['A05', 300, 'showroom'], ['A06', 300, 'showroom'], ['A07', 307, 'showroom'], ['A08', 300, 'showroom'], ['A09', 300, 'showroom'], ['A10', 312, 'showroom'], ['A11', 319, 'showroom'], ['A12', 593, 'corner']];
const B = [['B01', 425, 'large'], ['B02', 509, 'large'], ['B03', 509, 'large'], ['B04', 518, 'large'], ['B05', 951, 'anchor']];
const TYPE_NAME = { showroom: 'Showroom', corner: 'Corner showroom', large: 'Large showroom', anchor: 'The anchor' };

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
  scene.fog = new THREE.Fog(0x575652, 480, 860);   // the ground fades into the section's background instead of ending in a curved edge

  // Light: warm low sun from the west (the film's golden hour), soft sky fill
  scene.add(new THREE.HemisphereLight(0xfff1e0, 0x3a332c, 1.25));
  const sun = new THREE.DirectionalLight(0xffd3a0, 2.8);
  sun.position.set(-170, 130, 70); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -200, right: 200, top: 200, bottom: -200, near: 10, far: 600 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = .4;
  scene.add(sun);

  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, ...o });
  const box = (w, h, d, m) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.castShadow = g.receiveShadow = true; return g; };
  const flat = (w, d, m, x, y, z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; world.add(p); return p; };
  // many copies of one small part, drawn in one go
  const many = (geo, m, list, shadow = false) => {
    const im = new THREE.InstancedMesh(geo, m, list.length), o = new THREE.Object3D();
    list.forEach(([x, y, z, ry = 0, sx = 1, sy = 1, sz = 1], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(sx, sy, sz); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = shadow; im.receiveShadow = true; world.add(im); return im;
  };

  // Ground, the plot, roads round it (18th St west, 22A St east, 28B St south) and the internal one-way lane
  const ground = new THREE.Mesh(new THREE.CircleGeometry(900, 64), mat(GROUND)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground);
  flat(300, 150, mat(0x3a3934), 0, .05, 0);
  const roadMat = mat(ROAD, { roughness: .95 }), markMat = new THREE.MeshBasicMaterial({ color: 0x9a9384 });
  flat(16, 360, roadMat, -160, .08, 0);   // 18th St
  flat(16, 360, roadMat, 160, .08, 0);    // 22A St
  flat(360, 14, roadMat, 0, .08, -66);    // 28B St
  const dashes = [];
  for (let z = -170; z <= 170; z += 9) { dashes.push([-160, .12, z, 0, 1, 1, 1], [160, .12, z, 0, 1, 1, 1]); }
  many(new THREE.BoxGeometry(.3, .02, 4), markMat, dashes);
  many(new THREE.BoxGeometry(4, .02, .3), markMat, Array.from({ length: 40 }, (_, i) => [-175 + i * 9, .12, -66]));
  flat(286, 22, mat(ROAD), 0, .1, 4);     // the internal lane: in from 22A St, out onto 18th St
  // Angled bays on both sides of the lane
  const bays = [];
  for (let x = -128; x <= 128; x += 6) bays.push([x, .15, -9.6, .5]);
  for (let x = 4; x <= 128; x += 6) bays.push([x, .15, 17.6, -.5]);
  many(new THREE.BoxGeometry(.35, .02, 5.5), markMat, bays);
  // One-way arrows down the lane, pointing west
  const arrow = new THREE.Shape(); arrow.moveTo(0, 0); arrow.lineTo(3, 1.6); arrow.lineTo(3, .5); arrow.lineTo(7, .5); arrow.lineTo(7, -.5); arrow.lineTo(3, -.5); arrow.lineTo(3, -1.6); arrow.closePath();
  const arrowGeo = new THREE.ShapeGeometry(arrow); arrowGeo.rotateX(-Math.PI / 2);
  many(arrowGeo, markMat, [[-90, .14, 4], [-20, .14, 4], [50, .14, 4], [115, .14, 4]]);

  const units = []; // { body, type, code, m2 }
  const unitMat = () => mat(PANEL);
  // Each unit's face (Walid, Nov 2026): glass over two storeys; on the lane side a rolling shutter in the centre of the ground floor
  // with glass above it. Style from the site photos and the opening film: sand cladding in a grid of panels, one tall charcoal band
  // round each unit's windows, black-framed panes split by thin mullions, a black door, a warm uplight either side.
  const glassMat = new THREE.MeshStandardMaterial({ color: GLASS, emissive: 0xffb877, emissiveIntensity: .6, roughness: .25 });
  const shutterMat = mat(0xc4c0b6, { roughness: .6, metalness: .2 }), slatMat = mat(0x96928a), charcoal = mat(CHARCOAL);
  const doorMat = mat(0x141413, { roughness: .5 });
  const panelMat = mat(0x46453f, { roughness: .7 });
  const jointMat = mat(0xb9ad97, { roughness: .9 });
  const lampMat = new THREE.MeshStandardMaterial({ color: 0x1c1c1b, emissive: 0xffc27a, emissiveIntensity: 1.6 });
  const lamps = [];
  function win(put, x, y, w, h, cols, rows) {
    put(box(w, h, .2, glassMat), x, y, .12);
    for (let c = 0; c <= cols; c++) put(box(.14, h + .14, .28, charcoal), x - w / 2 + c * w / cols, y, .16);
    for (let r = 0; r <= rows; r++) put(box(w + .14, .14, .28, charcoal), x, y - h / 2 + r * h / rows, .16);
  }
  function face(put, w, H, shutter, lampAt) {
    const pw = Math.min(w * (shutter ? .78 : .56), shutter ? 16 : 11);
    put(box(pw, H * .9, .3, panelMat), 0, H * .45, 0);
    // panel joints in the cladding either side of the charcoal band: one at mid height, one under the parapet
    const side = (w - pw) / 2;
    if (side > 1) [-1, 1].forEach(sg => [H * .5, H * .93].forEach(y => put(box(side - .2, .12, .08, jointMat), sg * (pw / 2 + side / 2), y, .02)));
    const inner = pw - 1.2, upY = H * .67, upH = H * .2;
    if (shutter) {
      const sw = Math.min(5, inner * .42), sd = (inner - sw) / 2 - .4, sh = H * .4;
      put(box(sw, sh, .2, shutterMat), 0, sh / 2 + .1, .12);
      for (let k = 1; k < 10; k++) put(box(sw, .1, .26, slatMat), 0, k * sh / 10 + .1, .14);
      [-1, 1].forEach(sg => win(put, sg * (sw / 2 + .4 + sd / 2), sh / 2 + .3, sd, sh - .4, Math.max(1, Math.round(sd / 1.6)), 2));
      win(put, 0, upY, inner, upH, Math.max(3, Math.round(inner / 2)), 1);
    } else {
      const dw = 1.5, gw = inner - dw - .5, gh = H * .4;
      win(put, -inner / 2 + gw / 2, gh / 2 + .3, gw, gh, Math.max(3, Math.round(gw / 1.8)), 2);
      put(box(dw, 2.6, .22, doorMat), inner / 2 - dw / 2, 1.4, .12);
      win(put, 0, upY, inner, upH, Math.max(3, Math.round(inner / 2.2)), 1);
    }
    if (lampAt && side > 1.2) [-1, 1].forEach(sg => lampAt(sg * (pw / 2 + .9), H * .36));
  }
  const roofUnits = [], parapets = [];
  function buildBlock(list, z, depth, faceSign, totalW, startX, back) {
    const sum = list.reduce((s, u) => s + u[1], 0); let x = startX;
    list.forEach(([code, m2, type], i) => {
      const w = totalW * m2 / sum, H = 14;
      const g = new THREE.Group(); g.position.set(x + w / 2, 0, z);
      const body = box(w - .5, H, depth, unitMat()); body.position.y = H / 2; g.add(body);
      const onZ = sg => (m, along, y, out) => { m.position.set(along, y, sg * (depth / 2 + .15 + out)); g.add(m); };
      const onX = sg => (m, along, y, out) => { m.rotation.y = Math.PI / 2; m.position.set(sg * (w / 2 + .15 + out), y, along); g.add(m); };
      const lampZ = sg => (along, y) => lamps.push([x + w / 2 + along, y, z + sg * (depth / 2 + .5)]);
      face(onZ(faceSign), w, H, true);
      if (back) face(onZ(-faceSign), w, H, false, lampZ(-faceSign));
      if (i === 0 && startX <= -134) face(onX(-1), depth, H, false);
      if (i === list.length - 1 && x + w >= 134) face(onX(1), depth, H, false);
      // roof: a low parapet round the unit and its air-conditioning units, as in the film
      const n = w > 30 ? 3 : 2;
      for (let k = 0; k < n; k++) roofUnits.push([x + w * (k + 1) / (n + 1), H + .9, z + (k % 2 ? 3 : -3)]);
      world.add(g); units.push({ body, type, code, m2 });
      x += w;
    });
    const L = totalW, cx = startX + L / 2;
    parapets.push([cx, 14.45, z - depth / 2 + .2, 0, L, 1, 1], [cx, 14.45, z + depth / 2 - .2, 0, L, 1, 1], [startX + .2, 14.45, z, Math.PI / 2, depth, 1, 1], [startX + L - .2, 14.45, z, Math.PI / 2, depth, 1, 1]);
  }
  // Block B and Block C are the same size (Walid, Nov 2026): each half of the 270 m row, 3 m apart
  const ROW = 270, HALF = (ROW - 3) / 2;
  buildBlock(A, -26, 26, 1, ROW, -135, true);
  buildBlock(B, 34, 24, -1, HALF, -135 + HALF + 3, true);
  many(new THREE.BoxGeometry(1, .9, .4), mat(0xd6cab3), parapets, true);
  many(new THREE.BoxGeometry(3.2, 1.6, 2.4), mat(0xb8b5ae, { roughness: .5, metalness: .3 }), roofUnits, true);
  many(new THREE.BoxGeometry(.5, .8, .35), lampMat, lamps);

  // Block C: occupied (label changed from future car park, Dec 2026); the shape still follows the opening film
  {
    const CW = HALF, CD = 24, CH = 14, cx = -135 + HALF / 2, cz = 34;
    const shell = box(CW, CH, CD, mat(SAND)); shell.position.set(cx, CH / 2, cz); world.add(shell);
    const voidMat = mat(0x2b241d, { emissive: 0x3a2412, emissiveIntensity: .6 }), barMat = mat(0xcfc3ad), carCols = [0xc9c9c6, 0x2a2c2f, 0x8a8f94, 0x6b6f66, 0xd8d4cc];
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
        for (let a = -L / 2 + 2.2, k = 0; a < L / 2 - 2; a += 5.2, k++) {
          if ((k + lvl) % 4 === 3) continue;
          const car = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.5, .1), mat(carCols[(k * 3 + lvl) % carCols.length], { roughness: .4 }));
          place(car, a, .1, y - oh / 2 + .9);
        }
        for (let a = -L / 2; a <= L / 2; a += 1.8) place(new THREE.Mesh(new THREE.BoxGeometry(.16, oh, .22), barMat), a, .2, y);
      });
    });
  }

  // Block A's glass front on 28B St (owner's rules): red paving all along, wide at both corners, low lit planters,
  // then nose-in bays on asphalt from about the third unit to the last one
  const red = mat(0x9c5440, { roughness: .9 });
  flat(270, 4, red, 0, .18, -41);
  flat(30, 10, red, -120, .19, -44);
  flat(22, 10, red, 124, .19, -44);
  const fBays = []; for (let x = -102; x <= 110; x += 3.2) fBays.push([x, .16, -46, 0]);
  many(new THREE.BoxGeometry(.2, .02, 5), markMat, fBays);
  const planters = [], shrubs = [];
  for (let x = -128; x <= 128; x += 11.25) { planters.push([x, .45, -40.2]); shrubs.push([x, 1.4, -40.2]); }
  many(new THREE.BoxGeometry(3.2, .9, 1.2), mat(0xcfc3ad), planters, true);
  many(new THREE.SphereGeometry(1, 10, 8), mat(0x5f7a4e), shrubs.map(([x, y, z]) => [x, y, z, 0, 1.4, .8, .7]), true);
  // cars parked nose-in, a few gaps
  const carCols = [0xd9d6d0, 0x2a2c2f, 0x8a8f94, 0xb9b3a6, 0x1d2a3a];
  const carGeo = new THREE.BoxGeometry(2, 1.4, 4.4);
  carCols.forEach((c, ci) => {
    const list = [];
    for (let k = 0, x = -100.4; x <= 108; x += 3.2, k++) if ((k * 7 + 3) % 5 === ci && k % 3 !== 1) list.push([x, .8, -46.4]);
    many(carGeo, mat(c, { roughness: .35, metalness: .4 }), list, true);
  });

  // Festoon lights straight across the lane (owner's reference): strings every 12 m, bulbs every 1.6 m
  const bulbs = [], wireMat = new THREE.LineBasicMaterial({ color: 0x1a1a18 });
  for (let x = -126; x <= 126; x += 12) {
    const pts = [];
    for (let z = -13, k = 0; z <= 22; z += 1.6, k++) {
      const t = (z + 13) / 35, y = 11 - Math.sin(t * Math.PI) * 1.8;
      pts.push(new THREE.Vector3(x, y, z));
      if (k % 1 === 0) bulbs.push([x, y - .35, z]);
    }
    world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
  }
  many(new THREE.SphereGeometry(.22, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), bulbs);

  // Pedestrian walk behind Block B
  flat(286, 6, mat(0xa4553f), 0, .2, 50);

  // Planted island and corner trees (the only greenery on the plan)
  const leaf = mat(0x56704a), trunk = mat(0x5a4636);
  const tree = (x, z, s = 1) => { const t = new THREE.Group(); const tr = box(.8 * s, 5 * s, .8 * s, trunk); tr.position.y = 2.5 * s; const cr = new THREE.Mesh(new THREE.SphereGeometry(4.2 * s, 14, 10), leaf); cr.position.y = 7 * s; cr.castShadow = true; t.add(tr, cr); t.position.set(x, 0, z); world.add(t); };
  const island = new THREE.Mesh(new THREE.CircleGeometry(22, 40), mat(0x4c6340)); island.rotation.x = -Math.PI / 2; island.scale.set(1.4, .8, 1); island.position.set(-110, .3, -90); island.receiveShadow = true; world.add(island);
  [[-124, -92], [-108, -84], [-96, -96], [-116, -100]].forEach(([x, z]) => tree(x, z, 1.1));
  [[-146, -40], [-146, 0], [-146, 40], [146, -10], [146, 30]].forEach(([x, z]) => tree(x, z, .9));

  // Labels over each block and on the streets
  const label = (text, x, y, z, size = 1, dark = false) => {
    const c = document.createElement('canvas'), k = 4, fs = 22 * k; const ctx = c.getContext('2d');
    ctx.font = `500 ${fs}px Archivo, Jost, sans-serif`; const tw = ctx.measureText(text).width;
    c.width = tw + 28 * k; c.height = fs + 18 * k;
    ctx.font = `500 ${fs}px Archivo, Jost, sans-serif`;
    ctx.fillStyle = dark ? 'rgba(38,38,36,.82)' : 'rgba(246,242,235,.92)'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = dark ? '#f3eee5' : '#262624'; ctx.textBaseline = 'middle'; ctx.fillText(text, 14 * k, c.height / 2 + k);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    const h = 7 * size; sp.scale.set(h * c.width / c.height, h, 1); sp.position.set(x, y, z); sp.renderOrder = 10; world.add(sp); return sp;
  };
  label('BLOCK A', -60, 24, -26);
  label('BLOCK B', 66, 24, 34);
  label('BLOCK C, OCCUPIED', -68, 24, 34);
  label('18TH ST', -160, 3, -100, .9, true);
  label('22A ST', 160, 3, -100, .9, true);
  label('28B ST', 60, 3, -66, .9, true);

  // Picking: the list and the model both choose a type; a tapped unit also shows its code and size
  const chip = document.createElement('div'); chip.className = 'plan-chip cap'; chip.setAttribute('aria-live', 'polite'); host.appendChild(chip);
  const setType = (t, unit) => {
    units.forEach(u => {
      const on = t !== 'all' && u.type === t, me = unit && u === unit;
      gsapTo(u.body.material.color, new THREE.Color(me ? 0xd2694c : on ? CLAY : PANEL));
      gsapTo(u.body.scale, { x: 1, y: me ? 1.1 : on ? 1.06 : 1, z: 1 });
    });
    legend.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.type === t));
    chip.textContent = unit ? `${unit.code} · ${TYPE_NAME[unit.type]} · ${unit.m2} m²` : '';
    chip.classList.toggle('on', !!unit);
  };
  function gsapTo(target, to) {
    const keys = target.isColor ? ['r', 'g', 'b'] : ['x', 'y', 'z'];
    const v = {}; keys.forEach(k => v[k] = to[k]);
    if (window.gsap) window.gsap.to(target, { ...v, duration: .8, ease: 'power3.out' });
    else Object.assign(target, v);
  }
  legend.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { endTour(); setType(b.dataset.type); } });

  // Guided tour: when the model comes into view, press each type in order, then the whole complex.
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

  // Camera orbit: slow drift, drag (mouse or finger) to turn and tilt, scrolling adds a gentle sweep
  let yaw = -.35, pitch = .58, targetYaw = yaw, targetPitch = pitch, dragging = false, moved = 0, px = 0, py = 0, scrollTurn = 0, lastDrag = 0;
  const el = renderer.domElement;
  el.style.touchAction = 'pan-y';   // a sideways finger turns the model, an up-down one still scrolls the page
  el.addEventListener('pointerdown', e => { dragging = true; moved = 0; px = e.clientX; py = e.clientY; try { el.setPointerCapture(e.pointerId); } catch (_) {} });
  el.addEventListener('pointermove', e => {
    if (!dragging) { hover(e); return; }
    const dx = e.clientX - px, dy = e.clientY - py; moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 4) { endTour(); lastDrag = performance.now(); }
    targetYaw -= dx * .007; targetPitch = Math.min(1.25, Math.max(.28, targetPitch + dy * .004)); px = e.clientX; py = e.clientY;
  });
  const up = e => { if (!dragging) return; dragging = false; if (moved <= 4) pick(e); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => dragging = false);
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const hit = e => { const r = el.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(units.map(u => u.body), false)[0]; return h && units.find(u => u.body === h.object); };
  function pick(e) { const u = hit(e); if (u) { endTour(); setType(u.type, u); } }
  function hover(e) { if (e.pointerType !== 'mouse') return; el.style.cursor = hit(e) ? 'pointer' : 'grab'; }
  if (window.ScrollTrigger) window.ScrollTrigger.create({ trigger: host, start: 'top bottom', end: 'bottom top', onUpdate: s => scrollTurn = (s.progress - .5) * .6 });

  function resize() { const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(host); resize();

  let visible = true;
  new IntersectionObserver(es => visible = es[0].isIntersecting).observe(host);
  const R = () => (camera.aspect < 1.2 ? 520 : 430);
  (function loop() {
    requestAnimationFrame(loop);
    if (!visible) return;
    if (!dragging && performance.now() - lastDrag > 2500) targetYaw += .0008;
    yaw += (targetYaw - yaw) * .08; pitch += (targetPitch - pitch) * .08;
    const a = yaw + scrollTurn;
    const r = R(); camera.position.set(Math.sin(a) * r * Math.cos(pitch), r * Math.sin(pitch), Math.cos(a) * r * Math.cos(pitch));
    camera.lookAt(0, 2, 8);
    renderer.render(scene, camera);
  })();

  if (fallback) { fallback.style.opacity = 0; fallback.style.pointerEvents = 'none'; }
  if (window.gsap) window.gsap.from(world.scale, { y: .001, duration: 1.8, ease: 'expo.out' });
}
