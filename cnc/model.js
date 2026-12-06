// Model: the CNC machine as a set of named components, shared by the film and the viewer.
// Units: 1 = 100 mm. Machine X = x, machine Y = z, machine Z = y.
// Every clickable part carries userData.component = an id from components.js.
export default function buildModel(k) {
  const { THREE, scene, mats, box, cyl, at, group, stepper, arrow, arc, floor, reg, ribbon, resample, tw, ease, clamp, lerp } = k;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const tag = (o, id) => { o.userData.component = id; return o; };
  const CY = 0x5fd6e3, PK = 0xf2a0b5, AM = 0xf2c46b;
  const BED = 0.52, WZ = 0.3, TOOL_Z = 0.62;

  const stand = floor(0, 4.6); scene.add(stand);
  const root = group(); scene.add(root);

  // ---------------- machine frame ----------------
  const base = reg(at(box(4.4, 0.3, 4.8, mats.anodized, 0.05), 0, 0.23, 0), [0, -2.5, 0], 0);
  const bed = group(at(box(3.3, 0.14, 3.9, mats.table, 0.02), 0, 0.45, 0));
  for (let i = -2; i <= 2; i++) bed.add(at(box(0.07, 0.02, 3.9, mats.rubber, 0), i * 0.62, 0.515, 0));
  reg(bed, [0, 3, 0], 0.4);
  const yrails = group();
  for (const s of [-1, 1]) {
    yrails.add(at(box(0.32, 0.5, 4.6, mats.graphite, 0.04), s * 2.0, 0.63, 0));
    yrails.add(at(tag(box(0.11, 0.07, 4.4, mats.steel, 0.01), 'rail'), s * 2.0, 0.915, 0));
    yrails.add(at(tag(stepper(0.4, 0.5, 'z'), 'stepper'), s * 2.0, 0.63, -2.55));
  }
  reg(yrails, [0, 0, -5], 0);

  const gantry = group();                       // moves along machine Y
  const gantryBody = group();
  for (const s of [-1, 1]) {
    gantryBody.add(at(box(0.3, 2.3, 0.6, mats.anodized, 0.04), s * 2.0, 2.1, 0));
    gantryBody.add(at(box(0.42, 0.16, 0.85, mats.silver, 0.03), s * 2.0, 1.0, 0));
  }
  gantryBody.add(at(box(4.3, 0.75, 0.38, mats.anodized, 0.04), 0, 2.85, 0));
  gantryBody.add(at(tag(box(4.0, 0.09, 0.06, mats.steel, 0.01), 'rail'), 0, 3.1, 0.21));
  gantryBody.add(at(tag(box(4.0, 0.09, 0.06, mats.steel, 0.01), 'rail'), 0, 2.6, 0.21));
  gantryBody.add(at(tag(cyl(0.045, 4.0, mats.steel, 'x', 16), 'ballscrew'), 0, 2.85, 0.24));
  gantryBody.add(at(tag(stepper(0.42, 0.5, 'x'), 'stepper'), 2.42, 2.85, 0.24));
  gantryBody.children[gantryBody.children.length - 1].rotation.y = Math.PI;
  reg(gantryBody, [0, 4, 0], 0.5);
  gantry.add(gantryBody);

  const carriage = group();                     // moves along machine X
  const carriageBody = group(
    at(box(0.95, 1.0, 0.1, mats.silver, 0.03), 0, 2.85, 0.31),
    at(tag(box(0.07, 1.0, 0.05, mats.steel, 0.01), 'rail'), -0.3, 2.85, 0.385),
    at(tag(box(0.07, 1.0, 0.05, mats.steel, 0.01), 'rail'), 0.3, 2.85, 0.385),
    at(tag(stepper(0.4, 0.46, 'y'), 'stepper'), 0, 3.62, 0.5),
    at(box(0.6, 0.1, 0.5, mats.graphite, 0.02), 0, 3.36, 0.5),
  );
  reg(carriageBody, [3, 1.5, 2], -0.6);
  carriage.add(carriageBody); gantry.add(carriage);

  const zAxis = group(); zAxis.position.z = TOOL_Z;   // origin = tool tip, moves along machine Z
  const zBody = group(
    at(box(0.75, 1.5, 0.08, mats.graphite, 0.02), 0, 1.35, -0.17),
    at(box(0.72, 0.55, 0.5, mats.anodized, 0.05), 0, 1.2, 0),
    at(cyl(0.25, 1.25, mats.silver), 0, 1.225, 0),
    at(cyl(0.2, 0.14, mats.rubber), 0, 1.92, 0),
    at(cyl(0.1, 0.18, mats.silver, 'y', 40, 0.25), 0, 0.51, 0),
    at(cyl(0.095, 0.1, mats.rubber, 'y', 6), 0, 0.38, 0),
    at(tag(cyl(0.04, 0.36, mats.steel, 'y', 20), 'endmill'), 0, 0.18, 0),
  );
  reg(zBody, [0, 3.5, 3], 0.8);
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), mats.glow(0xffd9a0));
  zAxis.add(zBody, spark); carriage.add(zAxis);
  root.add(base, bed, yrails, gantry);

  // ---------------- 3-axis: vise and block ----------------
  const TOP = BED + 0.87;
  const fix3 = group(
    at(box(1.95, 0.22, 1.0, mats.graphite, 0.03), 0, BED + 0.11, 0),
    at(box(0.16, 0.45, 1.0, mats.anodized, 0.02), -0.78, BED + 0.445, 0),
    at(box(0.16, 0.45, 1.0, mats.anodized, 0.02), 0.78, BED + 0.445, 0),
    at(cyl(0.05, 0.6, mats.steel, 'x', 16), 1.25, BED + 0.35, 0),
    at(tag(box(1.4, 0.55, 0.9, mats.stock, 0.012), 'stock'), 0, BED + 0.595, 0),
  );
  fix3.position.z = WZ;
  const pocketPts = [];
  for (let i = 0; i < 4; i++) {
    const a = 0.5 - i * 0.075, b = 0.28 - i * 0.075;
    for (const [x, z] of [[-a, -b], [a, -b], [a, b], [-a, b], [-a, -b + 0.075]]) pocketPts.push({ p: V(x, TOP, z), n: V(0, 1, 0) });
  }
  const pocket = ribbon(resample(pocketPts, 500), 0.085);
  const sideA = at(new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.55), mats.ghost(CY, 0.3)), 0, BED + 0.595, 0.455);
  const sideB = at(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), mats.ghost(PK, 0.3)), 0.705, BED + 0.595, 0);
  sideB.rotation.y = Math.PI / 2;
  fix3.add(pocket, sideA, sideB);
  reg(fix3, [0, 2.5, 3], 0.7); root.add(fix3);

  // ---------------- 4-axis: rotary and tailstock ----------------
  const AY = BED + 0.78, R4 = 0.2;
  const spin4 = group(at(cyl(0.36, 0.28, mats.graphite, 'x'), -0.88, 0, 0), at(cyl(R4, 1.9, mats.stock, 'x', 64), 0.1, 0, 0));
  for (let j = 0; j < 3; j++) {
    const a = j * 2.094, jaw = at(box(0.14, 0.16, 0.12, mats.silver, 0.02), -0.7, 0.26 * Math.cos(a), 0.26 * Math.sin(a));
    jaw.rotation.x = a; spin4.add(jaw);
  }
  spin4.position.y = AY;
  const flats = [0, 1, 2, 3].map((j) => {
    const th = j * Math.PI / 2, n = V(0, Math.cos(th), Math.sin(th));
    const r = ribbon(resample([{ p: V(-0.6, n.y * R4, n.z * R4), n }, { p: V(-0.05, n.y * R4, n.z * R4), n }], 60), 0.15);
    r.th = th; spin4.add(r); return r;
  });
  const helixPts = [];
  for (let i = 0; i <= 400; i++) {
    const s = i / 400, th = s * Math.PI * 2 * 5, n = V(0, Math.cos(th), Math.sin(th));
    helixPts.push({ p: V(0.12 + s * 0.8, n.y * R4, n.z * R4), n, th });
  }
  const helix = ribbon(helixPts, 0.05); spin4.add(helix);   // not resampled: index maps straight to angle
  const fix4 = group(
    at(box(3.5, 0.1, 1.0, mats.graphite, 0.02), 0, BED + 0.05, 0),
    at(box(0.7, 1.05, 0.9, mats.anodized, 0.05), -1.4, BED + 0.6, 0),
    at(tag(stepper(0.42, 0.5, 'x'), 'stepper'), -2.0, AY, 0),
    at(box(0.45, 0.9, 0.6, mats.anodized, 0.05), 1.5, BED + 0.52, 0),
    at(cyl(0.0, 0.3, mats.steel, 'x', 24, 0.07), 1.18, AY, 0),
    spin4,
  );
  const arcA4 = arc(0.5, Math.PI * 1.5, CY); arcA4.rotation.y = Math.PI / 2; arcA4.position.set(-0.45, AY, 0); fix4.add(arcA4);
  fix4.position.z = WZ; reg(fix4, [0, 2.5, 3.5], -0.7); root.add(fix4);

  // ---------------- 5-axis: trunnion (A tilt) with platter (C rotary) ----------------
  const PY = BED + 1.15, RD = 0.42, DOME_Y = 0.32;
  const platter = group(at(cyl(0.6, 0.1, mats.graphite, 'y', 64), 0, 0.05, 0),
    at(cyl(RD, 0.22, mats.stock, 'y', 64), 0, 0.21, 0));
  for (let j = 0; j < 6; j++) { const s = at(box(0.5, 0.012, 0.04, mats.rubber, 0), 0, 0.1, 0); s.rotation.y = j * Math.PI / 6; s.scale.x = 2.3; platter.add(s); }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(RD, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), mats.stock);
  dome.castShadow = dome.receiveShadow = true; dome.position.y = DOME_Y; platter.add(dome);
  const sph = (phi, lam) => V(Math.sin(phi) * Math.cos(lam), Math.cos(phi), Math.sin(phi) * Math.sin(lam));
  const onDome = (n) => n.clone().multiplyScalar(RD).add(V(0, DOME_Y, 0));
  const holes = [0, 1, 2, 3, 4, 5].map((j) => {
    const phi = 62 * Math.PI / 180, lam = j * Math.PI / 3, n = sph(phi, lam);
    const h = new THREE.Mesh(new THREE.CircleGeometry(0.05, 24), new THREE.MeshStandardMaterial({ color: 0x0a0a0b, roughness: 0.6, metalness: 0.5 }));
    h.position.copy(onDome(n)).addScaledVector(n, 0.004);
    h.quaternion.setFromUnitVectors(V(0, 0, 1), n);
    h.n = n; h.phi = phi; h.lam = lam; platter.add(h); return h;
  });
  const spiralPts = [];
  for (let i = 0; i <= 700; i++) {
    const s = i / 700, phi = lerp(50, 5, s) * Math.PI / 180, lam = s * Math.PI * 2 * 4, n = sph(phi, lam);
    spiralPts.push({ p: onDome(n), n, phi, lam });
  }
  const spiral = ribbon(spiralPts, 0.06); platter.add(spiral);
  platter.position.y = -0.55;
  const cradle = group(
    at(box(0.12, 0.8, 0.6, mats.table, 0.03), -1.0, -0.25, 0), at(box(0.12, 0.8, 0.6, mats.table, 0.03), 1.0, -0.25, 0),
    at(box(2.12, 0.14, 1.3, mats.table, 0.03), 0, -0.62, 0), at(cyl(0.3, 0.22, mats.rubber), 0, -0.8, 0), platter);
  cradle.position.y = PY;
  const fix5 = group(
    at(box(3.2, 0.1, 1.5, mats.graphite, 0.02), 0, BED + 0.05, 0),
    at(box(0.3, 1.45, 0.7, mats.anodized, 0.05), -1.26, BED + 0.72, 0), at(box(0.3, 1.45, 0.7, mats.anodized, 0.05), 1.26, BED + 0.72, 0),
    at(cyl(0.2, 0.12, mats.steel, 'x'), -1.08, PY, 0), at(cyl(0.2, 0.12, mats.steel, 'x'), 1.08, PY, 0),
    at(tag(stepper(0.42, 0.5, 'x'), 'stepper'), -1.7, PY, 0), cradle);
  const arcA5 = arc(0.55, Math.PI * 1.2, CY); arcA5.rotation.y = Math.PI / 2; arcA5.position.set(1.13, PY, 0); fix5.add(arcA5);
  const arcC5 = arc(0.75, Math.PI * 1.5, PK); arcC5.rotation.x = -Math.PI / 2; arcC5.position.y = 0.12; platter.add(arcC5);
  fix5.position.z = WZ; reg(fix5, [0, 2.5, 3.5], 0.7); root.add(fix5);

  // ---------------- axis arrows ----------------
  const arX = at(arrow(2.6, CY), 0, 3.55, 0.7); gantry.add(arX);
  const arY = arrow(2.6, PK); arY.rotation.y = Math.PI / 2; arY.position.set(2.45, 1.5, 0); root.add(arY);
  const arZ = arrow(1.3, AM); arZ.rotation.z = Math.PI / 2; arZ.position.set(0.62, 2.2, 0.75); carriage.add(arZ);
  const pop = (o, kk) => { o.visible = kk > 0.01; o.scale.setScalar(Math.max(0.001, ease.out(clamp(kk)))); };
  const pulse = (t, a, b) => Math.min(tw(t, a, a + 0.3), 1 - tw(t, b - 0.3, b));

  // label anchors
  const mk = (parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
  const A = {
    bed: mk(bed, -1.0, BED, 1.4), beam: mk(gantryBody, 1.0, 2.85, 0.2), spindle: mk(zBody, 0.25, 1.3, 0.1),
    vise: mk(fix3, 0.78, BED + 0.6, 0.5), carriage: mk(carriageBody, 0.3, 3.0, 0.4), upright: mk(gantryBody, 2.0, 1.6, 0.3),
    tool: mk(zBody, 0, 0.12, 0.04), chuck: mk(fix4, -0.88, AY + 0.3, 0.2), tail: mk(fix4, 1.5, BED + 0.8, 0.3),
    arm: mk(cradle, 1.0, -0.1, 0.3), plat: mk(platter, 0.5, 0.1, 0.3), tip: mk(zAxis, 0, 0, 0),
  };

  // component ids for the main assemblies
  tag(base, 'base'); tag(bed, 'bed'); tag(yrails, 'yrails'); tag(gantryBody, 'gantry'); tag(carriageBody, 'carriage');
  tag(zBody, 'spindle'); tag(fix3, 'vise'); tag(fix4, 'rotary'); tag(fix5, 'trunnion');
  const setTip = (x, y, z) => { carriage.position.x = x; zAxis.position.y = y; gantry.position.z = z - TOOL_Z; };

  return { V, CY, PK, AM, BED, WZ, TOOL_Z, TOP, AY, R4, PY, RD, DOME_Y, stand, root, base, bed, yrails, gantry, gantryBody,
    carriage, carriageBody, zAxis, zBody, spark, fix3, pocket, sideA, sideB, fix4, spin4, flats, helix, arcA4, fix5, cradle,
    platter, holes, spiralPts, spiral, sph, onDome, arcA5, arcC5, arX, arY, arZ, pop, pulse, A, setTip,
    assemblies: [base, bed, yrails, gantryBody, carriageBody, zBody, fix3, fix4, fix5] };
}
