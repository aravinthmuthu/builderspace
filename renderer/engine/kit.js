// Kit: easing, materials and part primitives shared by every film.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- timing ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = {
  lin: (x) => x,
  io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  in: (x) => x * x * x,
  out: (x) => 1 - Math.pow(1 - x, 4),
  back: (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2),
  whip: (x) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2),
};
// eased 0..1 progress of t between a and b
export const tw = (t, a, b, e = ease.io) => e(clamp((t - a) / (b - a)));
export const lerp = (a, b, k) => a + (b - a) * k;
// piecewise value track: [[t, v, easeName?], ...]
export function track(keys) {
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], tw(t, keys[i - 1][0], keys[i][0], ease[keys[i][2] || 'io']));
    }
    return keys[keys.length - 1][1];
  };
}

// ---------- materials ----------
const M = (o) => new THREE.MeshStandardMaterial(o);
export const mats = {
  anodized: M({ color: 0x1b1c20, metalness: 0.85, roughness: 0.42 }),
  graphite: M({ color: 0x2c2e33, metalness: 0.7, roughness: 0.5 }),
  silver: M({ color: 0xc9ccd2, metalness: 0.95, roughness: 0.32 }),
  steel: M({ color: 0xe6e8ec, metalness: 1.0, roughness: 0.16 }),
  stock: M({ color: 0xb9bcc3, metalness: 0.95, roughness: 0.36 }),
  table: M({ color: 0x70747c, metalness: 0.9, roughness: 0.4 }),
  cut: M({ color: 0x565b64, metalness: 1.0, roughness: 0.22 }),
  copper: M({ color: 0xc8713f, metalness: 1.0, roughness: 0.3 }),
  brass: M({ color: 0xc9a64b, metalness: 1.0, roughness: 0.3 }),
  white: M({ color: 0xe9e6dc, metalness: 0.0, roughness: 0.55 }),
  rubber: M({ color: 0x0c0c0d, metalness: 0.1, roughness: 0.8 }),
  navy: M({ color: 0x2b2a55, metalness: 0.6, roughness: 0.35 }),
  stand: M({ color: 0x08080a, metalness: 0.2, roughness: 0.55 }),
  glow: (c = 0x5fd6e3) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }),
  ghost: (c = 0x5fd6e3, o = 0.25) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
};

// ---------- primitives ----------
const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
export function box(w, h, d, mat, r = 0.03) {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d);
  return sh(new THREE.Mesh(g, mat));
}
// cylinder along an axis ('x' | 'y' | 'z')
export function cyl(r, len, mat, axis = 'y', seg = 40, r2 = r) {
  const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(r2, r, len, seg), mat));
  if (axis === 'x') m.rotation.z = -Math.PI / 2;
  if (axis === 'z') m.rotation.x = Math.PI / 2;
  return m;
}
export function at(o, x, y, z) { o.position.set(x, y, z); return o; }
export function group(...kids) { const g = new THREE.Group(); kids.forEach((k) => g.add(k)); return g; }

// stepper motor (NEMA style), shaft along +axis
export function stepper(size = 0.42, len = 0.5, axis = 'x') {
  const g = group(
    box(len * 0.62, size, size, mats.rubber, 0.03),
    at(box(len * 0.19, size, size, mats.silver, 0.03), len * 0.405, 0, 0),
    at(box(len * 0.19, size, size, mats.silver, 0.03), -len * 0.405, 0, 0),
    at(cyl(size * 0.09, len * 0.3, mats.steel, 'x'), len * 0.62, 0, 0),
  );
  if (axis === 'y') g.rotation.z = Math.PI / 2;
  if (axis === 'z') g.rotation.y = -Math.PI / 2;
  return g;
}
// linear rail with a screw beside it, running along x
export function rail(len, withScrew = true) {
  const g = group(box(len, 0.07, 0.11, mats.steel, 0.01));
  if (withScrew) g.add(at(cyl(0.045, len, mats.steel, 'x', 16), 0, 0.02, 0.22));
  return g;
}
// glowing axis arrow, pointing along +x, centred on the origin
export function arrow(len, color = 0x5fd6e3, r = 0.022) {
  const mat = mats.glow(color);
  const g = group(cyl(r, len, mat, 'x', 12));
  for (const s of [1, -1]) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * 3.4, r * 9, 16), mat);
    c.rotation.z = -s * Math.PI / 2; c.position.x = s * len / 2; g.add(c);
  }
  g.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  return g;
}
// glowing arc (for rotary axes) in the plane normal to `axis`
export function arc(radius, angle = Math.PI * 1.4, color = 0x5fd6e3, r = 0.022) {
  const mat = mats.glow(color);
  const t = new THREE.Mesh(new THREE.TorusGeometry(radius, r, 10, 64, angle), mat);
  const c = new THREE.Mesh(new THREE.ConeGeometry(r * 3.4, r * 9, 16), mat);
  c.position.set(radius * Math.cos(angle), radius * Math.sin(angle), 0); c.rotation.z = angle;
  return group(t, c);
}
// shadow-catching floor plus a dark turntable disc
export function floor(y = 0, discR = 4.2) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.45 }));
  f.rotation.x = -Math.PI / 2; f.position.y = y; f.receiveShadow = true;
  const d = sh(new THREE.Mesh(new THREE.CylinderGeometry(discR, discR, 0.08, 96), mats.stand));
  d.position.y = y + 0.04;
  return group(f, d);
}

// ---------- assembly: parts fly in from an offset ----------
// reg(part, [dx,dy,dz]) remembers the home pose; place(part, k) puts it k of the way home (0 hidden, 1 seated)
export function reg(part, from = [0, 3, 0], spin = 0.5) {
  part.userData.home = part.position.clone();
  part.userData.from = new THREE.Vector3(...from);
  part.userData.spin = spin;
  return part;
}
export function place(part, k) {
  const { home, from, spin } = part.userData;
  part.visible = k > 0.001;
  const e = ease.out(clamp(k));
  part.position.copy(home).addScaledVector(from, 1 - e);
  part.rotation.y = (1 - e) * spin;
  const s = 0.6 + 0.4 * ease.out(clamp(k * 1.5));
  part.scale.setScalar(s);
}

// ---------- tool paths ----------
// resample a polyline of {p, n} to N evenly spaced points
export function resample(pts, N) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].p.distanceTo(pts[i - 1].p));
  const out = []; let j = 1;
  for (let i = 0; i < N; i++) {
    const s = (i / (N - 1)) * L[L.length - 1];
    while (j < pts.length - 1 && L[j] < s) j++;
    const k = (s - L[j - 1]) / Math.max(1e-9, L[j] - L[j - 1]);
    out.push({ p: pts[j - 1].p.clone().lerp(pts[j].p, k), n: pts[j - 1].n.clone().lerp(pts[j].n, k).normalize() });
  }
  return out;
}
// a flat ribbon laid along a path on a surface: the track a cutter leaves behind.
// ribbon.show(k) reveals the first k (0..1) of it; ribbon.at(k) gives the point there.
export function ribbon(pts, width, mat = mats.cut, lift = 0.004) {
  const N = pts.length, pos = new Float32Array(N * 6), nor = new Float32Array(N * 6), idx = [];
  const tan = new THREE.Vector3(), side = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    tan.copy(pts[Math.min(N - 1, i + 1)].p).sub(pts[Math.max(0, i - 1)].p).normalize();
    side.crossVectors(pts[i].n, tan).normalize().multiplyScalar(width / 2);
    const c = pts[i].p.clone().addScaledVector(pts[i].n, lift);
    pos.set([c.x + side.x, c.y + side.y, c.z + side.z, c.x - side.x, c.y - side.y, c.z - side.z], i * 6);
    nor.set([pts[i].n.x, pts[i].n.y, pts[i].n.z, pts[i].n.x, pts[i].n.y, pts[i].n.z], i * 6);
    if (i < N - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, mat.clone());
  m.material.side = THREE.DoubleSide;
  m.receiveShadow = true;
  m.show = (k) => g.setDrawRange(0, Math.floor(clamp(k) * (N - 1)) * 6);
  m.at = (k) => {
    const f = clamp(k) * (N - 1), i = Math.min(N - 2, Math.floor(f));
    return { p: pts[i].p.clone().lerp(pts[i + 1].p, f - i), n: pts[i].n.clone().lerp(pts[i + 1].n, f - i).normalize() };
  };
  m.show(0);
  return m;
}
export { THREE };
