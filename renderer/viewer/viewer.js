// Interactive component explorer. Uses the same kit, model and catalogue as the film.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as kit from './kit.js';
// Which product to show: the embedding page names the frame after the product folder; on its own it shows the build's first product.
const product = /^[\w-]+$/.test(window.name) ? window.name : window.PRODUCT;
const [{ default: buildModel }, { components, configs, checked, systems }] = await Promise.all([import(`./${product}/model.js`), import(`./${product}/components.js`)]);

const $ = (s) => document.querySelector(s);
const canvas = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 0.6;
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(6, 12, 8); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 });
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
const rim = new THREE.DirectionalLight(0xcfe8ef, 1.0); rim.position.set(-8, 5, -7);
scene.add(key, rim, new THREE.DirectionalLight(0xffffff, 0.35));

const m = buildModel({ ...kit, THREE, scene });
// helpers that only the film animates
for (const o of [m.arX, m.arY, m.arZ, m.arcA4, m.arcA5, m.arcC5, m.sideA, m.sideB, m.spark]) o.visible = false;
m.setTip(0, 2.1, m.WZ);
m.stand.children[1].material = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.9, metalness: 0 });
m.spiral.show(1); m.pocket.show(1); m.helix.show(1); m.flats.forEach((f) => f.show(1));

// every mesh gets its own material so parts can be dimmed or lit one at a time
const meshes = [];
m.root.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial) { o.material = o.material.clone(); o.material.transparent = true; meshes.push(o); } });
const compOf = (o) => { for (let p = o; p; p = p.parent) if (p.userData.component) return p; return null; };
const visible = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const roots = []; // every tagged object
m.root.traverse((o) => { if (o.userData.component) { o.userData.rest = o.position.clone(); o.userData.pull = new THREE.Vector3(); o.userData.k = 0; roots.push(o); } });

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.minDistance = 2; controls.maxDistance = 40;
controls.maxPolarAngle = Math.PI * 0.52;
const HOME = { target: new THREE.Vector3(0, 1.7, 0), pos: new THREE.Vector3(9, 7.5, 15) };
camera.position.copy(HOME.pos); controls.target.copy(HOME.target);
const goal = { target: HOME.target.clone(), pos: HOME.pos.clone(), active: false };

let config = '3-axis', selected = null, hovered = null, explodeAll = 0, explodeGoal = 0;
const fixtures = { vise: m.fix3, rotary: m.fix4, trunnion: m.fix5 };

function setConfig(c) {
  config = c;
  for (const [id, f] of Object.entries(fixtures)) { f.visible = configs[c].fixture === id; f.scale.setScalar(1); f.rotation.y = 0; }
  document.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === c));
  buildList(); select(null);
  $('#hint').textContent = configs[c].note + ' Click a part to pull it out.';
}
function inConfig(id) { const c = components[id].configs; return c === 'all' || c.includes(config); }

function buildList() {
  const el = $('#partlist'); el.innerHTML = '';
  for (const [sid, sys] of Object.entries(systems)) {
    const h = document.createElement('h3'); h.className = 'mono'; h.textContent = sys.name; h.title = sys.job; el.appendChild(h);
    for (const [id, c] of Object.entries(components)) {
      if (c.system !== sid || !inConfig(id)) continue;
      const find = () => roots.find((r) => r.userData.component === id && visible(r));
      const b = document.createElement('button');
      b.dataset.id = id; b.innerHTML = `<span>${c.name}</span><small>${c.tag}</small>`;
      b.onclick = () => (c.virtual ? showVirtual(id) : select(find()));
      b.onmouseenter = () => { hovered = c.virtual ? null : find() || null; };
      b.onmouseleave = () => { hovered = null; };
      el.appendChild(b);
    }
  }
}
function fillPanel(c, id) {
  $('#p-tag').textContent = `${systems[c.system].name} · ${c.tag}`; $('#p-name').textContent = c.name;
  $('#p-role').textContent = c.role + (c.virtual ? ' Not shown in the 3D model yet.' : '');
  $('#spec').innerHTML = c.spec.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  $('#vendors').innerHTML = c.vendors.map((x) => `<a href="${x.url}" target="_blank" rel="noopener"><b>${x.name}</b><small>${x.place}</small><span>${x.sells}</span></a>`).join('');
  $('#p-vnote').textContent = c.vendorNote || '';
  $('#spec-h').textContent = c.virtual ? 'Key facts' : 'Typical spec';
  document.querySelector('#buy h3').style.display = c.system === 'software' ? 'none' : '';
  $('#p-checked').textContent = c.virtual ? 'Details are in the systems tab of the roadmap.' : `Supplier leads from a web search on ${checked}. Confirm stock, price and spec with the seller. Specs are typical values, not a validated design.`;
  document.querySelectorAll('#partlist button').forEach((b) => b.setAttribute('aria-current', b.dataset.id === id));
}
// a component with no 3D part: show its panel and leave the machine whole
function showVirtual(id) {
  select(null);
  document.body.classList.remove('overview');
  fillPanel(components[id], id);
}

const box3 = new THREE.Box3(), size = new THREE.Vector3(), centre = new THREE.Vector3(), tmp = new THREE.Vector3();
function select(root) {
  selected = root || null;
  for (const r of roots) r.userData.pull.set(0, 0, 0);
  const panel = $('#panel');
  document.querySelectorAll('#partlist button').forEach((b) => b.setAttribute('aria-current', !!selected && b.dataset.id === selected.userData.component));
  document.body.classList.toggle('overview', !selected);
  panel.classList.add('open');
  if (!selected) { // nothing picked: the panel explains the machine as a whole
    const o = configs[config];
    $('#p-tag').textContent = 'Overview'; $('#p-name').textContent = o.title; $('#p-role').textContent = o.what;
    $('#spec').innerHTML = o.rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
    $('#p-checked').textContent = 'Click any part of the machine, or pick one from the list, to pull it out and see what it does and where to buy it.';
    goal.target.copy(HOME.target); goal.pos.copy(HOME.pos); goal.active = true; return;
  }
  // pull the part out of the machine, away from the machine centre and toward the viewer
  m.root.updateMatrixWorld(true);
  box3.setFromObject(selected); box3.getCenter(centre); box3.getSize(size);
  const out = centre.clone().sub(new THREE.Vector3(0, 1.6, 0)); out.y = Math.abs(out.y) * 0.4 + 0.6;
  out.add(camera.position.clone().sub(centre).setY(0).normalize().multiplyScalar(1.2));
  out.setLength(Math.max(1.6, size.length() * 0.7));
  // convert the world-space pull into the part's parent space
  const p0 = selected.parent.worldToLocal(centre.clone()), p1 = selected.parent.worldToLocal(centre.clone().add(out));
  selected.userData.pull.copy(p1.sub(p0));
  const dist = size.length() * 2.8 + 2;
  goal.target.copy(centre).add(out);
  goal.pos.copy(goal.target).add(camera.position.clone().sub(controls.target).normalize().multiplyScalar(dist));
  goal.active = true;
  fillPanel(components[selected.userData.component], selected.userData.component);
}

// picking
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
function pick(e) {
  const r = canvas.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  for (const hit of ray.intersectObjects(meshes, false)) {
    if (!visible(hit.object)) continue;
    const c = compOf(hit.object);
    if (!c) continue;
    if (selected && c !== selected && !isInside(c, selected)) continue; // dimmed parts are not clickable
    // a click on an already selected assembly drills into the sub-part; otherwise take the outermost assembly first
    return c;
  }
  return null;
}
const isInside = (o, root) => { for (let p = o; p; p = p.parent) if (p === root) return true; return false; };
const outermost = (c) => { let top = c; for (let p = c.parent; p; p = p.parent) if (p.userData.component) top = p; return top; };
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; goal.active = false; });
canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !e.buttons) { const c = pick(e); hovered = c ? (selected ? c : outermost(c)) : null; canvas.style.cursor = hovered ? 'pointer' : 'grab'; } });
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  const c = pick(e);
  if (!c) return select(null);
  // first click selects the whole assembly, a second click on it selects the sub-part under the pointer
  const top = outermost(c);
  select(selected === top && c !== top ? c : (selected && isInside(c, selected) && c !== selected ? c : top));
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') select(null); });
$('#close').onclick = () => select(null);
$('#explode').onclick = (e) => { explodeGoal = explodeGoal ? 0 : 1; e.currentTarget.setAttribute('aria-pressed', !!explodeGoal); };
for (const c of Object.keys(configs)) {
  const b = document.createElement('button'); b.dataset.c = c; b.textContent = configs[c].label; b.onclick = () => setConfig(c);
  $('#tabs').appendChild(b);
}

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  camera.fov = w < h ? 42 : 30; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame() {
  const k = still ? 1 : 0.12;
  explodeAll += (explodeGoal - explodeAll) * k;
  for (const r of roots) {
    const want = r === selected ? 1 : 0;
    r.userData.k += (want - r.userData.k) * k;
    r.position.copy(r.userData.rest).addScaledVector(r.userData.pull, r.userData.k);
    if (r.userData.from && !selected) r.position.addScaledVector(r.userData.from, 0.3 * explodeAll);
  }
  for (const mesh of meshes) {
    const c = compOf(mesh);
    const lit = !selected || (c && isInside(mesh, selected));
    const hot = hovered && hovered !== selected && isInside(mesh, hovered);
    const o = lit ? 1 : 0.07;
    mesh.material.opacity += (o - mesh.material.opacity) * (still ? 1 : 0.15);
    mesh.material.depthWrite = mesh.material.opacity > 0.5;
    mesh.castShadow = mesh.material.opacity > 0.5;
    mesh.material.emissive.setHex(hot ? 0x0c2e33 : 0x000000);
  }
  if (goal.active) {
    controls.target.lerp(goal.target, k); camera.position.lerp(goal.pos, k);
    if (camera.position.distanceTo(goal.pos) < 0.02) goal.active = false;
  }
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
setConfig('3-axis');
frame();
window.viewer = { select, setConfig, roots };
