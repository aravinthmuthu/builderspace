// Film: 3-axis → 4-axis → 5-axis CNC. One machine, upgraded twice.
// The machine itself lives in model.js; this file is only the timeline: motion, camera, text, sound cues.
import buildModel from './model.js';

export default function film(k) {
  const { THREE, place, tw, ease, track, clamp, lerp } = k;
  const { V, BED, WZ, TOP, AY, R4, base, bed, yrails, gantryBody, carriageBody, zBody, spark, fix3, pocket, sideA, sideB,
    fix4, spin4, flats, helix, arcA4, fix5, cradle, platter, holes, spiralPts, spiral, sph, onDome, arcA5, arcC5,
    arX, arY, arZ, pop, pulse, A, root, setTip } = buildModel(k);

  // ---------------- motion ----------------
  const D = Math.PI / 180;
  const PARK = { x: 0, y: 2.0, z: WZ };
  const tip = V(0, 0, 0), tmp = V(0, 0, 0);
  // 5-axis: rotate the table so the surface normal at (phi, lam) points straight up the tool
  const solve5 = (phi, lam) => ({ a: phi, c: lam + Math.PI / 2 });
  const trX = track([[9.5, 0], [10.0, -1.2], [10.6, 1.2], [11.0, 0]]);
  const trY = track([[11.5, WZ], [11.9, WZ + 1.0], [12.4, WZ - 0.9], [12.8, WZ]]);
  const trZ = track([[13.0, 2.0], [13.35, 1.45], [13.7, 2.0], [14.3, TOP]]);
  const demoA5 = track([[38.2, 0], [38.7, 55 * D], [39.2, -35 * D], [39.6, 0]]);
  const demoC5 = track([[39.4, 0], [40.4, Math.PI * 2]]);

  function update(t) {
    const hook = t < 4;
    // assembly
    const part = (o, s) => place(o, hook ? 1 : tw(t, s, s + 0.9, ease.lin));
    part(base, 4.0); part(bed, 4.3); part(yrails, 4.7); part(gantryBody, 5.2); part(carriageBody, 5.8); part(zBody, 6.3);
    place(fix3, hook ? 0 : Math.min(tw(t, 6.9, 7.8, ease.lin), 1 - tw(t, 20.0, 20.5, ease.lin)));
    place(fix4, hook ? 0 : Math.min(tw(t, 20.6, 21.5, ease.lin), 1 - tw(t, 36.0, 36.5, ease.lin)));
    place(fix5, hook ? 1 : tw(t, 36.6, 37.5, ease.lin));

    let x = PARK.x, y = PARK.y, z = PARK.z, cutting = false;
    let a5 = 0, c5 = 0, a4 = 0;

    // --- 3-axis ---
    pocket.show(tw(t, 14.3, 17.8, ease.lin));
    if (!hook && t < 20.6) {
      x = trX(t); z = trY(t); y = trZ(t);
      if (t >= 14.3) {
        const kk = tw(t, 14.3, 17.8, ease.lin), q = pocket.at(kk).p;
        const lift = tw(t, 17.8, 18.4);
        x = lerp(q.x, PARK.x, lift); z = lerp(q.z + WZ, PARK.z, lift); y = lerp(TOP, 2.1, lift);
        cutting = t < 17.8;
      } else if (t > 13.7) { const q = pocket.at(0).p, e = tw(t, 13.7, 14.3); x = q.x * e; z = lerp(WZ, q.z + WZ, e); }
    }
    pop(arX, pulse(t, 9.5, 11.2)); pop(arY, pulse(t, 11.4, 12.9)); pop(arZ, pulse(t, 12.9, 14.2));
    const side = pulse(t, 18.3, 20.0) * (0.16 + 0.08 * Math.sin(t * 9));
    sideA.material.opacity = side; sideB.material.opacity = side; sideA.visible = sideB.visible = side > 0.005;

    // --- 4-axis ---
    flats.forEach((f, j) => f.show(tw(t, 24.3 + j, 24.95 + j, ease.lin)));
    helix.show(tw(t, 28.6, 33.8, ease.lin));
    pop(arcA4, pulse(t, 21.8, 24.0));
    if (t >= 20.6 && t < 36.6) {
      y = 2.1;
      a4 = tw(t, 22.3, 23.8) * Math.PI * 2;
      if (t >= 24 && t < 28) {
        const j = Math.min(3, Math.floor(t - 24)), u = t - 24 - j;
        const prev = j === 0 ? 0 : -flats[j - 1].th;
        a4 = lerp(prev, -flats[j].th, tw(u, 0, 0.3));
        const kk = tw(u, 0.3, 0.95, ease.lin);
        x = lerp(-0.6, -0.05, kk); if (u < 0.3) x = lerp(j === 0 ? 0 : -0.05, -0.6, tw(u, 0, 0.3));
        y = AY + R4 + (u < 0.3 ? 0.18 * Math.sin(Math.PI * tw(u, 0, 0.3, ease.lin)) + (j === 0 ? 0.6 * (1 - tw(u, 0, 0.3)) : 0) : 0);
        cutting = u >= 0.3 && u < 0.95;
      } else if (t >= 28 && t < 34.4) {
        const kk = tw(t, 28.6, 33.8, ease.lin), th = kk * Math.PI * 10;
        const e = tw(t, 28.0, 28.6), out = tw(t, 33.8, 34.4);
        a4 = lerp(-flats[3].th, 0, e) - th;
        x = lerp(-0.05, 0.12, e) + kk * 0.8;
        y = AY + R4 + 0.2 * Math.sin(Math.PI * e) * (t < 28.6 ? 1 : 0) + out * 0.7;
        cutting = t >= 28.6 && t < 33.8;
      } else if (t >= 34.4) { a4 = -Math.PI * 10 - (t - 34.4) * 1.6; x = 0.92; y = AY + R4 + 0.7; }
    }
    spin4.rotation.x = a4;

    // --- 5-axis ---
    const hookK = hook ? lerp(0.22, 0.5, t / 4) : null;
    const sK = hook ? hookK : tw(t, 45.4, 51.0, ease.lin);
    spiral.show(sK);
    holes.forEach((h, j) => { h.visible = hook || t >= 41.2 + j * 0.6 + 0.42; });
    pop(arcA5, pulse(t, 37.9, 39.7)); pop(arcC5, pulse(t, 39.2, 40.6));
    let five = null;       // local point on the part the tool should touch, plus a hover height
    if (hook || (t >= 45.0 && t < 51.0)) {
      const i = Math.min(699, Math.floor(sK * 700)), f = sK * 700 - i, p0 = spiralPts[i], p1 = spiralPts[i + 1];
      const phi = lerp(p0.phi, p1.phi, f), lam = lerp(p0.lam, p1.lam, f), s = solve5(phi, lam);
      const e = hook ? 1 : tw(t, 45.0, 45.4);
      a5 = lerp(62 * D, s.a, e); c5 = lerp(holes[5].lam + Math.PI / 2, s.c, e);
      five = { p: onDome(sph(phi, lam)), h: hook ? 0 : 0.3 * (1 - e) }; cutting = hook || t >= 45.4;
    } else if (t >= 36.6 && t < 40.5) { a5 = demoA5(t); c5 = demoC5(t); }
    else if (t >= 40.5 && t < 45.0) {
      a5 = 62 * D * tw(t, 40.5, 41.1);
      const j = clamp(Math.floor((t - 41.2) / 0.6), 0, 5), u = t - 41.2 - j * 0.6;
      const prev = j === 0 ? 0 : holes[j - 1].lam + Math.PI / 2;
      c5 = t < 41.2 ? 0 : lerp(prev, holes[j].lam + Math.PI / 2, tw(u, 0, 0.2));
      const down = t < 41.2 ? 0 : Math.min(tw(u, 0.18, 0.42), 1 - tw(u, 0.45, 0.6));
      five = { p: onDome(holes[j].n), h: 0.3 * (1 - down) + (t < 41.2 ? 0.5 * (1 - tw(t, 40.6, 41.2)) : 0) };
      cutting = down > 0.9;
    } else if (t >= 51.0) { a5 = lerp(solve5(5 * D, 0).a, 0, tw(t, 51.0, 51.8)); c5 = Math.PI / 2 + Math.PI * 8 + (t - 51.0) * 0.5; }
    cradle.rotation.x = a5; platter.rotation.y = c5;
    if (five) {
      root.updateMatrixWorld(true);
      tip.copy(five.p); platter.localToWorld(tip);
      x = tip.x; y = tip.y + five.h; z = tip.z;
    }
    if (t >= 51.0) { const e = tw(t, 51.0, 51.8); root.updateMatrixWorld(true); tmp.copy(onDome(sph(5 * D, 0))); platter.localToWorld(tmp);
      x = lerp(tmp.x, 0, e); y = lerp(tmp.y, 2.3, e); z = lerp(tmp.z, WZ, e); }
    if (t >= 36.6 && t < 40.5) y = 2.3;

    setTip(x, y, z);
    spark.visible = cutting; spark.scale.setScalar(1 + 0.5 * Math.sin(t * 90));
  }

  // ---------------- camera ----------------
  const C = (t, target, r, az, el, o = {}) => ({ t, target, r, az, el, fov: 30, ...o });
  const camera = [
    C(0, [0, 1.9, WZ], 10, -42, 36), C(3.7, [0, 1.9, WZ], 8, 28, 26),
    C(4.0, [0, 1.3, 0], 19, 55, 32, { cut: true }), C(8.5, [0, 1.75, 0], 15.5, 22, 20),
    C(9.5, [0, 2.3, 0.3], 14, 10, 12), C(11.0, [0, 2.3, 0.3], 13.5, -6, 12),
    C(11.5, [0.8, 1.7, 0], 16, 64, 18, { ease: 'whip' }), C(12.7, [0.8, 1.7, 0], 15.5, 54, 17),
    C(13.1, [0, 1.9, 0.6], 9.5, -30, 14, { ease: 'whip' }), C(14.0, [0, 1.6, 0.5], 8, -36, 26),
    C(14.6, [0, 1.42, WZ], 5.4, -28, 40), C(17.8, [0, 1.42, WZ], 5, 42, 32),
    C(18.3, [0.1, 1.15, WZ], 6.5, 60, 9, { ease: 'whip' }), C(20.0, [0.1, 1.15, WZ], 7, 48, 11),
    C(20.5, [0, 1.5, 0.2], 16, -26, 24, { ease: 'whip' }), C(22.4, [0, 1.4, WZ], 11, -48, 20),
    C(24.0, [-0.3, 1.35, WZ], 6.8, 30, 30), C(28.0, [-0.3, 1.35, WZ], 5.8, -12, 22),
    C(28.5, [0.5, 1.35, WZ], 4.8, 36, 30, { ease: 'whip' }), C(33.8, [0.5, 1.35, WZ], 4.5, -22, 24),
    C(34.3, [0.1, 1.4, WZ], 8.5, 30, 20, { ease: 'whip' }), C(36.0, [0.1, 1.4, WZ], 9.5, 16, 20),
    C(36.5, [0, 1.6, 0.2], 16, -30, 26, { ease: 'whip' }), C(38.0, [0, 1.6, WZ], 10.5, 26, 20),
    C(40.5, [0, 1.7, WZ], 9, -18, 24), C(41.2, [0, 1.8, WZ], 6.8, -34, 34),
    C(44.8, [0, 1.8, WZ], 6.4, 18, 28), C(45.3, [0, 1.85, WZ], 6, 50, 36, { ease: 'whip' }),
    C(51.0, [0, 1.85, WZ], 5.6, -42, 30), C(52.0, [0, -0.3, 0], 27, 32, 17, { ease: 'whip', land: { target: [-2.4, 1.5, 0], r: 15 } }),
    C(58.2, [0, -0.3, 0], 26, -14, 15, { ease: 'lin', land: { target: [-2.4, 1.5, 0], r: 14.5 } }), C(60.5, [0, -0.3, 0], 26, -20, 15, { land: { target: [-2.4, 1.5, 0], r: 14.5 } }),
  ];

  // ---------------- text ----------------
  const headers = [
    { t0: 0.25, t1: 3.85, big: '3-axis vs 4-axis<br>vs 5-axis CNC' },
    { t0: 4.3, t1: 9.3, kicker: '3-AXIS', value: 'X Y Z', sub: 'a spindle on three linear slides' },
    { t0: 9.5, t1: 13.9, title: 'Three straight-line moves', sub: 'left–right · front–back · up–down' },
    { t0: 14.2, t1: 18.1, title: 'The tool only points straight down', sub: 'pockets, profiles, flat faces' },
    { t0: 18.4, t1: 20.1, title: 'Other sides? Flip and re-clamp', sub: 'five sides = five setups' },
    { t0: 20.6, t1: 24.0, kicker: '4-AXIS', value: '+ A', sub: 'a rotary axis parallel to X' },
    { t0: 24.2, t1: 28.2, title: 'Indexed: turn, lock, cut', sub: 'also called 3+1' },
    { t0: 28.6, t1: 34.0, title: 'Continuous: A turns while X feeds', sub: 'helices, cams, wrapped engraving' },
    { t0: 34.4, t1: 36.2, title: 'Four sides in one clamping', sub: 'but the tool still cannot tilt' },
    { t0: 36.7, t1: 40.4, kicker: '5-AXIS', value: '+ A + C', sub: 'a tilting trunnion with a rotary platter' },
    { t0: 40.7, t1: 45.0, title: '3+2: tilt, lock, then cut', sub: 'angled holes, rigid like a 3-axis' },
    { t0: 45.4, t1: 51.3, title: 'Simultaneous: all five move at once', sub: 'the tool stays square to a curved surface' },
    { t0: 52.4, t1: 57.9, title: 'Each new axis removes setups' },
  ];
  const labels = [
    { t0: 4.9, t1: 6.5, x: 80, y: 1230, title: 'BED', tag: 'fixed', sub: 'T-slot table, stays put', anchor: A.bed, alt: true },
    { t0: 5.9, t1: 7.5, x: 590, y: 1230, title: 'GANTRY', tag: 'Y', sub: 'bridge that rides the bed rails', anchor: A.beam },
    { t0: 6.9, t1: 8.9, x: 560, y: 600, title: 'SPINDLE', tag: '24,000 rpm', sub: 'spins the cutter', anchor: A.spindle },
    { t0: 7.7, t1: 9.2, x: 80, y: 1230, title: 'VISE', tag: 'workholding', sub: 'clamps the stock', anchor: A.vise, alt: true },
    { t0: 9.6, t1: 11.1, x: 80, y: 1180, title: 'X AXIS', tag: 'linear', sub: 'carriage along the beam', anchor: A.carriage },
    { t0: 11.6, t1: 12.8, x: 80, y: 1230, title: 'Y AXIS', tag: 'linear', sub: 'gantry along the bed', anchor: A.upright },
    { t0: 13.1, t1: 14.1, x: 560, y: 1180, title: 'Z AXIS', tag: 'linear', sub: 'spindle up and down', anchor: A.spindle },
    { t0: 14.9, t1: 17.6, x: 80, y: 600, title: 'END MILL', tag: 'Ø 6 mm', sub: 'clears the pocket pass by pass', anchor: A.tool },
    { t0: 21.6, t1: 23.9, x: 80, y: 600, title: 'A AXIS', tag: 'rotary', sub: 'turns the part about X', anchor: A.chuck },
    { t0: 22.2, t1: 23.9, x: 560, y: 1230, title: 'TAILSTOCK', sub: 'supports the free end', anchor: A.tail, alt: true },
    { t0: 24.7, t1: 27.9, x: 80, y: 1200, title: 'INDEX', tag: '4 × 90°', sub: 'four flats, one clamping', anchor: A.tool },
    { t0: 29.2, t1: 33.5, x: 80, y: 600, title: 'HELIX', tag: 'A + X', sub: 'two axes moving together', anchor: A.tool },
    { t0: 37.7, t1: 40.3, x: 560, y: 1230, title: 'A AXIS', tag: 'tilt', sub: 'cradle tilts about X', anchor: A.arm },
    { t0: 38.5, t1: 40.3, x: 80, y: 600, title: 'C AXIS', tag: 'rotary', sub: 'platter spins about Z', anchor: A.plat, alt: true },
    { t0: 41.6, t1: 44.7, x: 80, y: 1230, title: '3+2', tag: 'A locked', sub: 'C indexes hole to hole', anchor: A.tool },
    { t0: 46.0, t1: 50.7, x: 80, y: 600, title: '5-AXIS CUT', tag: 'X Y Z A C', sub: 'five axes in one move', anchor: A.tool },
  ];
  const hud = { t0: 4.4, t1: 57.9, items: [
    { label: 'AXES', keys: [[4.4, 3], [20.7, 4], [36.8, 5]] },
    { label: 'SETUPS', keys: [[18.5, 5], [20.9, 2], [37.0, 1]] },
  ] };
  const rows = [
    { t0: 52.7, t1: 57.9, y: 960, title: '3-AXIS', tag: '5 SETUPS', sub: 'plates, pockets, flat parts' },
    { t0: 53.5, t1: 57.9, y: 1105, title: '4-AXIS', tag: '2 SETUPS', sub: 'shafts, helices, four sides' },
    { t0: 54.3, t1: 57.9, y: 1250, title: '5-AXIS', tag: '1 SETUP', sub: 'impellers, undercuts, curved surfaces' },
  ];
  const endcard = { t0: 58.0, mark: '3<i>→</i>4<i>→</i><b>5</b>', name: 'CNC, axis by axis' };

  // sound cues the engine cannot infer by itself
  const sfx = [
    { t: 0, type: 'cut', dur: 3.9 }, { t: 4.0, type: 'impact' },
    ...[4.0, 4.3, 4.7, 5.2, 5.8, 6.3, 6.9].map((s) => ({ t: s + 0.5, type: 'thunk' })),
    { t: 9.5, type: 'servo', dur: 1.5 }, { t: 11.5, type: 'servo', dur: 1.3 }, { t: 13.0, type: 'servo', dur: 0.8 },
    { t: 14.3, type: 'cut', dur: 3.5 }, { t: 19.5, type: 'riser', dur: 1.0 }, { t: 20.5, type: 'impact' }, { t: 21.1, type: 'thunk' },
    { t: 22.3, type: 'servo', dur: 1.5 }, ...[0, 1, 2, 3].map((j) => ({ t: 24.3 + j, type: 'cut', dur: 0.65 })),
    ...[0, 1, 2, 3].map((j) => ({ t: 24.0 + j, type: 'servo', dur: 0.3 })),
    { t: 28.6, type: 'cut', dur: 5.2 }, { t: 35.5, type: 'riser', dur: 1.0 }, { t: 36.5, type: 'impact' }, { t: 37.1, type: 'thunk' },
    { t: 38.2, type: 'servo', dur: 1.4 }, { t: 39.4, type: 'servo', dur: 1.0 },
    ...[0, 1, 2, 3, 4, 5].map((j) => ({ t: 41.2 + j * 0.6 + 0.3, type: 'drill' })),
    { t: 45.4, type: 'cut', dur: 5.6 }, { t: 51.0, type: 'riser', dur: 1.0 }, { t: 52.0, type: 'impact' },
  ];

  return { meta: { title: 'CNC, axis by axis', brand: 'AXIS BY AXIS', duration: 60, fps: 30, bpm: 120 },
    update, camera, headers, labels, hud, rows, endcard, sfx };
}
