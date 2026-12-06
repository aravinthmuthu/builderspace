// Explainer harness engine.
// A film is a pure function of time: renderFrame(t) draws exactly one frame, so the
// renderer can step through it frame by frame and the result is always the same.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as kit from './kit.js';

// format: portrait 1080 x 1920 (default) or landscape 1920 x 1080 (?format=land)
const params = new URLSearchParams(location.search);
const LAND = params.get('format') === 'land';
const W = LAND ? 1920 : 1080, H = LAND ? 1080 : 1920;
document.querySelector('#stage').style.cssText = `width:${W}px;height:${H}px`;
document.querySelector('#stage').classList.toggle('land', LAND);
const $ = (s) => document.querySelector(s);
const { tw, ease, clamp } = kit;

// ---------- renderer ----------
const glCanvas = $('#gl'), accCanvas = $('#acc');
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
accCanvas.width = W; accCanvas.height = H;
const acc = accCanvas.getContext('2d');

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);

// studio lights: soft key with shadows, cool rim, low fill
const key = new THREE.DirectionalLight(0xffffff, 2.6);
key.position.set(6, 12, 8);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 });
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0xcfe8ef, 1.0); rim.position.set(-8, 5, -7); scene.add(rim);
const fill = new THREE.DirectionalLight(0xffffff, 0.35); fill.position.set(-5, 3, 9); scene.add(fill);

// ---------- film ----------
const filmPath = params.get('film') || 'product/film.js';
const mod = await import('/' + filmPath);
const film = mod.default({ ...kit, THREE, scene, camera, lights: { key, rim, fill } });
const meta = Object.assign({ fps: 30, bpm: 120, brand: '' }, film.meta);
$('#brand').textContent = meta.brand;
await document.fonts.ready;
await Promise.all([...document.fonts].map((f) => f.load().catch(() => 0)));

// ---------- camera rig ----------
// keys: { t, target:[x,y,z], r, az, el, fov, ease, cut }  (az/el in degrees, orbit around target)
// a key may carry `land: {...}` overrides for the landscape cut
const camKeys = film.camera.map((k) => (LAND && k.land ? { ...k, ...k.land } : k)).sort((a, b) => a.t - b.t);
function camPose(t) {
  let i = 0;
  while (i < camKeys.length - 1 && camKeys[i + 1].t <= t) i++;
  const a = camKeys[i], b = camKeys[i + 1];
  let p = { ...a, target: a.target.slice() };
  if (b && !b.cut && t > a.t) {
    const e = tw(t, a.t, b.t, ease[b.ease || 'io']);
    const L = (x, y) => x + (y - x) * e;
    p = { target: a.target.map((v, j) => L(v, b.target[j])), r: L(a.r, b.r), az: L(a.az, b.az),
      el: L(a.el, b.el), fov: L(a.fov ?? 30, b.fov ?? 30) };
  }
  // the camera never sits perfectly still
  p.az += 1.3 * Math.sin(t * 0.63) + 0.5 * Math.sin(t * 1.7);
  p.el += 0.6 * Math.sin(t * 0.47 + 1.3);
  p.fov = p.fov ?? 30;
  return p;
}
function applyCam(t) {
  const p = camPose(t), az = p.az * Math.PI / 180, el = p.el * Math.PI / 180;
  camera.position.set(p.target[0] + p.r * Math.sin(az) * Math.cos(el), p.target[1] + p.r * Math.sin(el),
    p.target[2] + p.r * Math.cos(az) * Math.cos(el));
  camera.fov = p.fov; camera.updateProjectionMatrix();
  camera.lookAt(p.target[0], p.target[1], p.target[2]);
  camera.updateMatrixWorld(true);
  return p;
}
function camSpeed(t) { // rough on-screen motion per frame, used to decide on motion blur
  const a = camPose(t), b = camPose(t + 1 / meta.fps);
  const d = Math.hypot(a.target[0] - b.target[0], a.target[1] - b.target[1], a.target[2] - b.target[2]) / a.r;
  return Math.abs(a.az - b.az) / 57.3 + Math.abs(a.el - b.el) / 57.3 + d + Math.abs(a.r - b.r) / a.r * 0.5;
}

// ---------- overlay: projection ----------
const v3 = new THREE.Vector3();
function project(anchor) {
  if (typeof anchor === 'function') v3.copy(anchor());
  else if (anchor.isVector3) v3.copy(anchor);
  else anchor.getWorldPosition(v3);
  v3.project(camera);
  return [(v3.x * 0.5 + 0.5) * W, (-v3.y * 0.5 + 0.5) * H, v3.z < 1];
}
// in/out envelope: 0 → 1 over `din` after t0, back to 0 over `dout` before t1
function env(t, t0, t1, din = 0.38, dout = 0.25) {
  if (t < t0 || t > t1) return 0;
  return Math.min(tw(t, t0, t0 + din, ease.out), 1 - tw(t, t1 - dout, t1, ease.in));
}

// ---------- header ----------
const headerEl = $('#header');
const headers = (film.headers || []).map((h) => {
  const el = document.createElement('div');
  el.className = 'h' + (h.big ? ' bigwrap' : '');
  const sub = h.sub ? `<div class="sub">${h.sub}</div>` : '';
  if (h.big) el.innerHTML = `<div class="big">${h.big}</div>${sub}`;
  else if (h.title) el.innerHTML = `<div class="row title">${h.title}</div>${sub}`;
  else el.innerHTML = `<div class="row"><span class="kick">${h.kicker}</span><span class="dot">·</span><span class="val">${h.value}</span></div>${sub}`;
  headerEl.appendChild(el);
  return { ...h, el };
});

// ---------- labels ----------
const labelsEl = $('#labels'), leaders = $('#leaders');
leaders.setAttribute('viewBox', `0 0 ${W} ${H}`);
const NS = 'http://www.w3.org/2000/svg';
const labels = (film.labels || []).map((l) => {
  const el = document.createElement('div');
  el.className = 'label' + (l.alt ? ' alt' : '');
  el.innerHTML = `<div class="t"><span>${l.title}</span>${l.tag ? `<small>${l.tag}</small>` : ''}</div>` +
    (l.sub ? `<div class="s">${l.sub}</div>` : '');
  labelsEl.appendChild(el);
  // chips are placed for portrait; in landscape they move to the left or right margin
  let x = l.x, y = l.y;
  if (LAND) { x = l.x < 400 ? 110 : W - 110 - el.offsetWidth; y = 190 + (l.y - 480) / 900 * 640; }
  el.style.left = x + 'px'; el.style.top = y + 'px';
  const anchors = l.anchors || [l.anchor];
  const g = document.createElementNS(NS, 'g');
  const parts = anchors.map(() => {
    const path = document.createElementNS(NS, 'path');
    const ring = document.createElementNS(NS, 'circle'); ring.setAttribute('class', 'ring'); ring.setAttribute('r', 9);
    const pip = document.createElementNS(NS, 'circle'); pip.setAttribute('class', 'pip'); pip.setAttribute('r', 3.2);
    g.append(path, ring, pip);
    return { path, ring, pip };
  });
  leaders.appendChild(g);
  return { ...l, x, y, el, g, parts, anchors, w: el.offsetWidth, h: el.offsetHeight };
});
function drawLabels(t) {
  for (const l of labels) {
    const e = env(t, l.t0, l.t1);
    if (e <= 0) { l.el.style.opacity = 0; l.g.style.opacity = 0; continue; }
    const cardE = clamp((e - 0.35) / 0.65, 0, 1);
    l.el.style.opacity = cardE;
    l.el.style.transform = `translateY(${(1 - cardE) * 14}px)`;
    l.g.style.opacity = Math.min(1, e * 2);
    l.anchors.forEach((a, i) => {
      const [ax, ay] = project(a);
      const right = ax > l.x + l.w / 2;
      const sx = right ? l.x + l.w : l.x, sy = l.y + l.h / 2;
      const ex = sx + (right ? 30 : -30);
      const d = `M${sx},${sy} L${ex},${sy} L${ax},${ay}`;
      const len = 30 + Math.hypot(ax - ex, ay - sy);
      const p = l.parts[i];
      p.path.setAttribute('d', d);
      // the line grows out from the part toward the chip
      p.path.style.strokeDasharray = len;
      p.path.style.strokeDashoffset = -len * (1 - clamp(e / 0.6, 0, 1));
      for (const c of [p.ring, p.pip]) { c.setAttribute('cx', ax); c.setAttribute('cy', ay); }
      p.ring.setAttribute('r', 9 + 10 * (1 - clamp(e * 1.6, 0, 1)));
    });
  }
}

// ---------- HUD ----------
const hudEl = $('#hud');
let hud = null;
if (film.hud) {
  const pill = document.createElement('div'); pill.className = 'pill';
  hud = { ...film.hud, pill, items: film.hud.items.map((it) => {
    const seg = document.createElement('div'); seg.className = 'seg';
    seg.innerHTML = `<span class="k">${it.label}</span><span class="v"><span></span><span></span></span>`;
    pill.appendChild(seg);
    const [a, b] = seg.querySelectorAll('.v span');
    return { ...it, seg, a, b, v: seg.querySelector('.v') };
  }) };
  hudEl.appendChild(pill);
}
function drawHud(t) {
  if (!hud) return;
  const e = env(t, hud.t0, hud.t1, 0.4, 0.3);
  hud.pill.style.opacity = e;
  hud.pill.style.transform = `translateY(${(1 - e) * 20}px)`;
  for (const it of hud.items) {
    let i = 0;
    while (i < it.keys.length - 1 && it.keys[i + 1][0] <= t) i++;
    const cur = it.keys[i], prev = it.keys[Math.max(0, i - 1)];
    const p = i === 0 ? 1 : tw(t, cur[0], cur[0] + 0.45, ease.out);
    it.a.textContent = prev[1]; it.b.textContent = cur[1];
    it.a.style.transform = `translateY(${-p * 46}px)`; it.a.style.opacity = 1 - p;
    it.b.style.transform = `translateY(${(1 - p) * 46}px)`; it.b.style.opacity = p;
    it.seg.style.display = t >= it.keys[0][0] ? '' : 'none';
    it.v.style.minWidth = Math.max(String(prev[1]).length, String(cur[1]).length) * 22 + 'px';
  }
}

// ---------- row cards and end card ----------
const cardEl = $('#card');
const rows = (film.rows || []).map((r) => {
  const el = document.createElement('div'); el.className = 'rowcard';
  el.innerHTML = `<div class="a"><span>${r.title}</span><small>${r.tag || ''}</small></div><div class="b">${r.sub}</div>`;
  el.style.top = (LAND ? 300 + (r.y - 960) : r.y) + 'px'; cardEl.appendChild(el);
  return { ...r, el };
});
let endEl = null;
if (film.endcard) {
  endEl = document.createElement('div'); endEl.className = 'endcard';
  endEl.innerHTML = `<div class="mark">${film.endcard.mark}</div><div class="name">${film.endcard.name}</div>` +
    (film.endcard.cta ? `<div class="cta">${film.endcard.cta}</div>` : '');
  cardEl.appendChild(endEl);
}
function drawCards(t) {
  for (const r of rows) {
    const e = env(t, r.t0, r.t1, 0.45, 0.3);
    r.el.style.opacity = e; r.el.style.transform = `translateX(${(1 - e) * -40}px)`;
  }
  if (endEl) {
    const e = tw(t, film.endcard.t0, film.endcard.t0 + 0.35, ease.io);
    endEl.style.opacity = e;
    const m = tw(t, film.endcard.t0 + 0.15, film.endcard.t0 + 0.9, ease.out);
    endEl.querySelector('.mark').style.transform = `scale(${0.86 + 0.14 * m})`;
    endEl.querySelector('.mark').style.opacity = m;
    endEl.querySelector('.name').style.opacity = tw(t, film.endcard.t0 + 0.5, film.endcard.t0 + 1.0);
    const cta = endEl.querySelector('.cta'); if (cta) cta.style.opacity = tw(t, film.endcard.t0 + 0.8, film.endcard.t0 + 1.3);
  }
}

function drawHeaders(t) {
  for (const h of headers) {
    const e = env(t, h.t0, h.t1, 0.4, 0.22);
    h.el.style.opacity = e;
    h.el.style.transform = `translateY(${(1 - e) * 12}px)`;
  }
}

// ---------- frame ----------
const bgSheets = [...document.querySelectorAll('#bg i')];
const baseRot = [-38, -52, 24];
function renderFrame(t) {
  const speed = camSpeed(t);
  const n = speed > 0.035 ? (speed > 0.09 ? 6 : 4) : 1;   // motion-blur sub-frames on fast moves
  if (n > 1) {
    acc.clearRect(0, 0, W, H);
    for (let i = 0; i < n; i++) {
      const ts = t + (i / n - 0.5) * 0.7 / meta.fps;
      film.update(ts); applyCam(ts); renderer.render(scene, camera);
      acc.globalAlpha = 1 / (i + 1); acc.drawImage(glCanvas, 0, 0);
    }
    accCanvas.style.display = 'block'; glCanvas.style.visibility = 'hidden';
  } else {
    accCanvas.style.display = 'none'; glCanvas.style.visibility = 'visible';
  }
  film.update(t);
  const p = applyCam(t);
  if (n === 1) renderer.render(scene, camera);
  // backdrop light sheets drift with the orbit for a little parallax
  bgSheets.forEach((s, i) => { s.style.transform = `translateX(${-p.az * (1.2 + i * 0.6)}px) rotate(${baseRot[i] + p.el * 0.1}deg)`; });
  const ui = film.uiOpacity ? film.uiOpacity(t) : 1;
  $('#ui').style.opacity = ui; leaders.style.opacity = ui;
  drawHeaders(t); drawLabels(t); drawHud(t); drawCards(t);
}

// events the sound generator turns into effects
function events() {
  const ev = [...(film.sfx || [])];
  camKeys.forEach((k, i) => {
    if (k.cut) ev.push({ t: k.t, type: 'cut' });
    else if (i > 0) {
      const a = camKeys[i - 1], d = k.t - a.t;
      const sweep = (Math.abs(k.az - a.az) + Math.abs(k.el - a.el)) / d;
      if (sweep > 60 || k.whoosh) ev.push({ t: a.t, type: 'whoosh', dur: d });
    }
  });
  for (const h of headers) ev.push({ t: h.t0, type: 'header' });
  for (const l of labels) ev.push({ t: l.t0, type: 'label' });
  for (const r of rows) ev.push({ t: r.t0, type: 'label' });
  if (hud) for (const it of hud.items) it.keys.slice(1).forEach((k) => ev.push({ t: k[0], type: 'count' }));
  if (film.endcard) ev.push({ t: film.endcard.t0, type: 'end' });
  return ev.sort((a, b) => a.t - b.t);
}

window.film = { meta, renderFrame, events, duration: meta.duration };
window.ready = true;
if (params.has('t')) renderFrame(parseFloat(params.get('t')));
if (params.has('play')) { // live preview in a browser
  const t0 = performance.now();
  const loop = () => { renderFrame(((performance.now() - t0) / 1000) % meta.duration); requestAnimationFrame(loop); };
  loop();
}
