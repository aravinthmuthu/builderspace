// The sandbox: a virtual CNC machine the student designs, configures, test-cuts and calibrates.
// Six benches, each teaching one fundamental by letting the student change things and see what follows.
// Every result on a later bench comes from choices made on earlier ones, so a weak design shows up in the test cut.
// The models are first-order and simplified for learning. They are not a substitute for a real design calculation.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f = (x, n = 1) => (Math.abs(x) >= 1000 ? Math.round(x).toLocaleString('en') : Number(x).toFixed(n));
const MATERIALS = { plastic: ['Plastic', 0.2], aluminium: ['Aluminium', 0.8], brass: ['Brass', 1.2], steel: ['Mild steel', 3.0] };   // typical cutting energy, J per mm3
const DRIVES = { ball: ['Ball screw', 8], anti: ['Lead screw, anti-backlash nut', 25], plain: ['Plain lead screw', 90] };            // illustrative backlash, µm
const MOTORS = { n17: ['Small (NEMA 17)', 0.45, 600], n23: ['Medium (NEMA 23)', 1.3, 450], n23l: ['Medium, long (NEMA 23)', 2.2, 350], n34: ['Large (NEMA 34)', 4.5, 250] }; // holding N·m, corner rpm at 24 V
const DEFAULTS = { material: 'aluminium', accuracy: 0.05, tool: 6, stick: 30, depth: 6, width: 1.5, rpm: 18000, chip: 0.03,
  kSpindle: 30, kSlides: 40, kFrame: 20, kTable: 50, lead: 5, micro: 8, screw: 16, travel: 300, mass: 25, accel: 1000, rapid: 5000, vertical: 0,
  motor: 'n23', volts: 24, drive: 'ball', comp: 0, cfg: 200, tilt: 0, tcp: 0, cy: 0, cz: 0, py: 120, pz: -80, bench: 0 };

// ------------------------------------------------------------ the model
// Pure: the same settings always give the same machine. Everything the benches show is read from here.
export function model(s) {
  const E = MATERIALS[s.material][1];
  const feed = s.rpm * 2 * s.chip, feedS = feed / 60;                         // mm/min, mm/s (2 flutes)
  const mrr = s.depth * s.width * feedS, power = mrr * E;
  const vcut = Math.PI * s.tool * s.rpm / 60 / 1000, force = power / vcut, design = force * 3;
  const budget = s.accuracy * 1000 * 0.2;                                     // µm allowed for bending
  const kTool = 3 * 600000 * (Math.PI * s.tool ** 4 / 64) / s.stick ** 3 / 1000;  // carbide cantilever, N/µm
  const links = [['Tool', kTool], ['Spindle', s.kSpindle], ['Slides', s.kSlides], ['Frame', s.kFrame], ['Table and fixture', s.kTable]];
  const comp = links.reduce((a, l) => a + 1 / l[1], 0), kTotal = 1 / comp, defl = design / kTotal;
  const stepsMm = 200 * s.micro / s.lead, res = 1000 / stepsMm, screwRpm = s.rapid / s.lead;
  const L = s.travel + 150, nCrit = 15.1 * (s.screw * 0.81) / L ** 2 * 1e7 * 0.8;
  const thrust = design + s.mass * s.accel / 1000 + 20 + (s.vertical ? s.mass * 9.81 : 0);
  const jScrew = Math.PI * 7850 * (s.screw / 1000) ** 4 * (L / 1000) / 32, alpha = (s.accel / 1000) / (s.lead / 1000 / (2 * Math.PI));
  const tNeed = (thrust * (s.lead / 1000) / (2 * Math.PI * 0.9) + (jScrew + 3e-5) * alpha) * 2;       // with a ×2 margin
  const [, hold, nc0] = MOTORS[s.motor], nc = nc0 * s.volts / 24;
  const tAt = (n) => hold / Math.sqrt(1 + (n / nc) ** 2), tAvail = tAt(screwRpm);
  const scaleErr = s.cfg / stepsMm - 1;                                       // what the controller believes vs what is true
  const backlash = DRIVES[s.drive][1] * (s.comp ? 0.25 : 1);
  const testForce = (s.tool * 1 * feedS * E) / vcut, testDefl = testForce / kTotal;   // the 1 mm deep test groove
  const shapes = [
    ['Square, 60 mm', [['Scaling', Math.abs(scaleErr) * 60000], ['Bending', testDefl], ['Step size', res / 2]]],
    ['Circle, 44 mm', [['Scaling', Math.abs(scaleErr) * 44000], ['Backlash', backlash], ['Bending', testDefl / 2], ['Step size', res]]],
    ['Diamond, 28 mm', [['Scaling', Math.abs(scaleErr) * 28000], ['Backlash', backlash * 0.7], ['Step size', res]]],
  ].map(([n, parts]) => ({ name: n, parts, total: parts.reduce((a, p) => a + p[1], 0) }));
  const worst = Math.max(...shapes.map((x) => x.total));
  // 5-axis: where the controller believes the pivot is, relative to where it really is (µm), after the student's correction
  const P = [s.py - s.cy, s.pz - s.cz];
  const errAt = (deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a); return [P[0] - (c * P[0] - sn * P[1]), P[1] - (sn * P[0] + c * P[1])]; };
  let sweep = 0; for (let a = -100; a <= 100; a += 5) sweep = Math.max(sweep, Math.hypot(...errAt(a)));
  return { E, feed, mrr, power, vcut, force, design, budget, links, comp, kTotal, defl, stepsMm, res, screwRpm, nCrit, thrust, tNeed, tAvail, tAt, hold, nc,
    scaleErr, backlash, testDefl, shapes, worst, errAt, sweep,
    gates: [true, defl <= budget, tAvail >= tNeed && res <= s.accuracy * 100 && screwRpm <= nCrit, Math.abs(scaleErr) < 0.005, worst <= s.accuracy * 1000, s.tcp && sweep < 5] };
}

// ------------------------------------------------------------ fault-finding cases
// Each case is a sound machine with one fault. The student gets the complaint and the machine, with the benches' verdicts
// switched off, and must make it meet its requirement by changing as few settings as the case allows.
// The job and the cut are fixed in every case: the requirement is not the student's to relax.
const LOCKED = ['material', 'accuracy', 'tool', 'depth', 'width', 'rpm', 'chip'];
export const GOOD = { ...DEFAULTS, stick: 15, kFrame: 40, cfg: 320 };
export const CASES = [
  { id: 'size', name: 'Every part is the wrong size', start: 4, set: { lead: 4 }, limit: 1, needs: 4,
    report: 'A 60 mm square measures 48 mm. Everything is 20% small, in every direction, on light cuts and heavy ones.',
    cause: 'The screw had been changed to a 4 mm lead and the controller was never told. It still sent 320 steps for a millimetre that now needs 400. The configuration and the hardware have to agree; changing either one fixes it.' },
  { id: 'lean', name: 'Heavy cuts go out of size', start: 4, set: { kFrame: 4 }, limit: 1, needs: 4,
    report: 'Light finishing passes measure right. Full-depth cuts leave the walls about 25 µm off.',
    cause: 'The frame was by far the softest spring between the tool and the part, so it did nearly all the bending. Stiffening anything else would barely have moved the result.' },
  { id: 'stall', name: 'It loses its place on fast moves', start: 4, set: { rapid: 9000 }, keep: ['rapid'], limit: 1, needs: 4,
    report: 'Cutting is fine. On fast moves across the table an axis sometimes buzzes and stops short, and every cut after that is shifted. The shop needs the 9,000 mm/min top speed.',
    cause: 'A stepper motor loses torque as it spins faster. At 9,000 mm/min the screw turns at 1,800 rpm, and on 24 V the motor had too little torque left there, so it stalled and lost count. A higher voltage or a larger motor lifts the curve at speed; gentler acceleration asks less of it.' },
  { id: 'flats', name: 'Circles come out with flats', start: 4, set: { drive: 'plain' }, limit: 1, needs: 4,
    report: 'Squares measure right. Circles have small flats at the four points where an axis changes direction.',
    cause: 'A plain screw has slack between the screw and its nut. Each time an axis reverses, the slack is taken up before the slide moves, which leaves a flat. A ball screw removes the slack; software compensation hides most of it.' },
  { id: 'pivot', name: 'Tilted features land in the wrong place', start: 5, set: { tcp: 1, py: -90, pz: 140 }, limit: 2, needs: 5,
    report: 'Flat work is perfect. Features cut with the table tilted are out of position, and the error grows with the tilt angle.',
    cause: 'The pivot position stored in the controller was wrong by 90 µm sideways and 140 µm in height. With the table flat that makes no difference; tilted, the part swings to somewhere the controller does not expect. One measurement at 90° gives both numbers.' },
];
const NAMES = { stick: 'tool stick-out', kSpindle: 'spindle stiffness', kSlides: 'slides stiffness', kFrame: 'frame stiffness', kTable: 'table stiffness', lead: 'screw lead', micro: 'microsteps', mass: 'moving mass',
  accel: 'acceleration', rapid: 'top speed', vertical: 'axis direction', motor: 'motor', volts: 'supply voltage', drive: 'screw type', comp: 'backlash compensation', cfg: 'steps per mm', tcp: 'tool-centre-point control',
  cy: 'pivot correction, sideways', cz: 'pivot correction, up', screw: 'screw diameter', travel: 'travel' };

export function mountSandbox(root, ctx = {}) {
  let s = { ...DEFAULTS };
  try { s = { ...s, ...JSON.parse(localStorage.getItem('cnc-sandbox') || '{}') }; } catch { /* fresh start */ }
  let meta = { mode: 'own', exam: -1, solved: {}, tries: {}, cur: null, own: null }, note = '';
  try { meta = { ...meta, ...JSON.parse(localStorage.getItem('cnc-sandbox-cases') || '{}') }; } catch { /* fresh start */ }
  const inCase = () => meta.mode === 'cases' && meta.exam >= 0, kase = () => CASES[meta.exam];
  if (meta.mode === 'cases') { meta.own = { ...s }; if (inCase() && meta.cur) s = { ...DEFAULTS, ...meta.cur }; }
  const save = () => { try { localStorage.setItem('cnc-sandbox', JSON.stringify(meta.mode === 'own' ? s : meta.own));
    localStorage.setItem('cnc-sandbox-cases', JSON.stringify({ ...meta, own: null, cur: inCase() ? s : null })); } catch { /* not kept */ } };
  const lock = (k) => (inCase() && (LOCKED.includes(k) || kase().keep?.includes(k)) ? ' disabled' : '');
  const preset = (c) => ({ ...GOOD, ...c.set, bench: c.start, code: '' });
  const changed = () => { const c = kase(), base = preset(c), skip = ['bench', 'tilt', 'code', ...(c.needs < 5 ? ['tcp', 'cy', 'cz'] : [])];
    return Object.keys(DEFAULTS).filter((k) => !skip.includes(k) && String(s[k]) !== String(base[k])); };
  let d = {};                                                     // everything derived from the state

  const compute = () => { d = model(s); };

  // ------------------------------------------------------------ small builders
  const range = (k, label, min, max, step, unit, n = 0) => `<label class="sbr"><span>${label}</span><input type="range" data-k="${k}"${lock(k)} min="${min}" max="${max}" step="${step}" value="${s[k]}"><output data-o="${k}" data-n="${n}" data-u="${unit}">${f(s[k], n)} ${unit}</output></label>`;
  const pick = (k, label, opts) => `<label class="sbr"><span>${label}</span><select data-k="${k}"${lock(k)}>${Object.entries(opts).map(([v, o]) => `<option value="${v}"${String(s[k]) === v ? ' selected' : ''}>${esc(o[0] ?? o)}</option>`).join('')}</select><output></output></label>`;
  const row = (label, how, id) => `<tr><td>${label}</td><td class="how">${how}</td><td id="${id}"></td></tr>`;
  const set = (id, v) => { const el = root.querySelector('#' + id); if (el) el.innerHTML = v; };
  const verdict = (ok, yes, no) => `<div class="sbv ${ok ? 'ok' : 'no'}"><b>${ok ? 'Passes' : 'Not yet'}</b>${ok ? yes : no}</div>`;
  const tries = (items) => `<div class="sbt"><b>Try this</b><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;

  // ------------------------------------------------------------ the benches
  const benches = [
    { name: 'The cut', idea: 'Everything starts from the force of the cut. Change the cut and watch the force the machine must resist.',
      html: () => `<div class="sbc">${pick('material', 'Material', MATERIALS)}${range('tool', 'Tool diameter', 2, 12, 1, 'mm')}${range('depth', 'Depth of cut', 0.5, 12, 0.5, 'mm', 1)}${range('width', 'Width of cut', 0.2, 6, 0.1, 'mm', 1)}
          ${range('rpm', 'Spindle speed', 4000, 24000, 1000, 'rpm')}${range('chip', 'Chip per flute', 0.01, 0.1, 0.005, 'mm', 3)}</div>
        <div class="sbo"><div id="c-pic"></div><table class="sbx">${row('Feed rate', 'speed × 2 flutes × chip', 'c-feed')}${row('Metal removed', 'depth × width × feed', 'c-mrr')}${row('Power at the cutter', 'metal removed × cutting energy', 'c-pow')}
          ${row('Edge speed', 'π × diameter × speed', 'c-v')}${row('Cutting force', 'power ÷ edge speed', 'c-f')}${row('Design force', 'cutting force × 3', 'c-fd')}</table><div id="c-bar"></div>
          ${tries(['Switch the material to mild steel. How many times larger is the force?', 'Halve the tool diameter at the same spindle speed. Why does the force go up?', 'Double the spindle speed and keep the chip the same. What happens to power, and to force?'])}</div>`,
      update: () => { const q = 7, r = s.tool * q / 2, ex = 130 + r - s.width * q, sx = 380 + r - s.width * q, sy = 50 + s.depth * q;
        set('c-pic', `<svg viewBox="0 0 520 150" class="sbg" role="img" aria-label="The cutter in the material, seen from above and from the side"><text x="14" y="20">from above</text><text x="296" y="142">from the side</text>
          <rect x="${ex}" y="26" width="${250 - ex}" height="114" class="mat"/><rect x="${ex - 1}" y="80" width="${130 + r - ex + 1}" height="61" class="gone"/><circle cx="130" cy="80" r="${r}" class="cutter"/>
          <line x1="130" y1="${80 - r - 6}" x2="130" y2="${Math.max(8, 80 - r - 24)}" class="ax"/><text x="122" y="${Math.max(16, 80 - r - 12)}" text-anchor="end">feed</text>
          <rect x="${sx}" y="50" width="${500 - sx}" height="92" class="mat"/><rect x="${380 - r}" y="10" width="${2 * r}" height="${sy - 10}" class="cutter"/><line x1="${380 - r - 30}" y1="${sy}" x2="${380 + r}" y2="${sy}" class="gd"/></svg>`);
        set('c-feed', `${f(d.feed, 0)} mm/min`); set('c-mrr', `${f(d.mrr, 0)} mm³/s`); set('c-pow', `${f(d.power, 0)} W`); set('c-v', `${f(d.vcut, 2)} m/s`); set('c-f', `${f(d.force, 0)} N`); set('c-fd', `<b>${f(d.design, 0)} N</b>`);
        set('c-bar', `<div class="sbm"><i style="width:${Math.min(100, d.design / 5)}%"></i></div><p class="sbn">About the weight of a ${f(d.design / 9.81, 1)} kg mass pushing sideways on the tool. The scale ends at 500 N.</p>`); } },

    { name: 'Stiffness', idea: 'Everything between the tool and the part is a spring. The softest one does most of the bending.',
      html: () => `<div class="sbc">${range('accuracy', 'Accuracy target', 0.01, 0.2, 0.01, 'mm', 2)}${range('stick', 'Tool stick-out', 10, 60, 1, 'mm')}${range('kSpindle', 'Spindle stiffness', 5, 100, 1, 'N/µm')}${range('kSlides', 'Slides stiffness', 5, 200, 1, 'N/µm')}
          ${range('kFrame', 'Frame stiffness', 2, 100, 1, 'N/µm')}${range('kTable', 'Table and fixture', 5, 200, 1, 'N/µm')}</div>
        <div class="sbo"><div id="s-pic"></div><div id="s-chain"></div><table class="sbx">${row('Design force', 'from the cut', 's-f')}${row('Whole machine', 'springs in a row: add up their flexibilities', 's-k')}${row('Tool moves', 'force ÷ stiffness', 's-d')}${row('Bending allowed', '20% of the accuracy target', 's-b')}</table><div id="s-v"></div>
          ${tries(['Find the softest link and double its stiffness. Then double the stiffest one instead. Compare.', 'Shorten the tool stick-out from 30 mm to 15 mm. The tool is a spring too.', 'Go back to the cut, choose steel, and see what this machine would need.'])}</div>`,
      update: () => {
        const soft = d.links.reduce((a, l) => (l[1] < a[1] ? l : a));
        set('s-chain', `<div class="sbl">${d.links.map((l) => { const share = (1 / l[1]) / d.comp * 100; return `<div class="${l === soft ? 'soft' : ''}"><span>${l[0]}</span><i style="width:${share}%"></i><b>${f(l[1], 1)} N/µm</b><em>${f(share, 0)}% of the bending</em></div>`; }).join('')}</div>`);
        const sh = Object.fromEntries(d.links.map((l) => [l[0], (1 / l[1]) / d.comp])), ex = Math.min(1.5, 60 / d.defl), px = d.defl * ex, cl = (n) => (soft[0] === n ? 'el soft' : 'el');
        const oF = px * sh.Frame, oS = oF + px * sh.Slides, oP = oS + px * sh.Spindle, oT = oP + px * sh.Tool, oB = px * sh['Table and fixture'], y0 = 172 - s.stick * 1.2, tw = Math.max(3, s.tool * 1.6);
        set('s-pic', `<svg viewBox="0 0 520 230" class="sbg" role="img" aria-label="Front view of the machine bending under the cut, with the bending exaggerated"><text x="14" y="20">bending drawn ${f(ex * 1000, 0)}× larger</text><line x1="60" y1="212" x2="460" y2="212" class="ax"/>
          <polygon points="100,212 124,212 ${124 - oF},44 ${100 - oF},44" class="${cl('Frame')}"/><polygon points="396,212 420,212 ${420 - oF},44 ${396 - oF},44" class="${cl('Frame')}"/><rect x="${100 - oF}" y="44" width="320" height="22" class="${cl('Frame')}"/>
          <rect x="${230 - oS}" y="38" width="52" height="36" rx="3" class="${cl('Slides')}"/><polygon points="${240 - oS},74 ${272 - oS},74 ${268 - oP},${y0} ${244 - oP},${y0}" class="${cl('Spindle')}"/>
          <rect x="${170 + oB}" y="190" width="200" height="22" class="${cl('Table and fixture')}"/><rect x="${256 + tw / 2 + oB}" y="150" width="70" height="40" class="mat"/>
          <line x1="256" y1="${y0}" x2="256" y2="172" class="gd"/><line x1="${256 - d.budget * ex}" y1="140" x2="${256 - d.budget * ex}" y2="184" class="lim"/>
          <path d="M${256 - oP},${y0} Q${256 - oP},${(y0 + 172) / 2} ${256 - oT},172" class="tl${soft[0] === 'Tool' ? ' soft' : ''}" style="stroke-width:${tw}"/><circle cx="${256 - oT}" cy="172" r="2.5" class="tip"/>
          <text x="${Math.max(60, 250 - d.budget * ex)}" y="150" text-anchor="end">allowed</text></svg>`);
        set('s-f', `${f(d.design, 0)} N`); set('s-k', `${f(d.kTotal, 1)} N/µm`); set('s-d', `<b>${f(d.defl, 1)} µm</b>`); set('s-b', `${f(d.budget, 0)} µm`);
        set('s-v', verdict(d.gates[1], `The tool moves ${f(d.defl, 1)} µm, inside the ${f(d.budget, 0)} µm allowed.`, `The tool moves ${f(d.defl, 1)} µm and only ${f(d.budget, 0)} µm is allowed. The softest link is the ${soft[0].toLowerCase()}: start there.`)); } },

    { name: 'Motion', idea: 'A motor turns a screw, and the screw moves a slide. Torque falls as speed rises, so check the motor at running speed.',
      html: () => `<div class="sbc">${range('lead', 'Screw lead', 2, 20, 1, 'mm/turn')}${range('micro', 'Microsteps', 1, 32, 1, '×')}${range('mass', 'Moving mass', 2, 80, 1, 'kg')}${range('accel', 'Acceleration', 200, 5000, 100, 'mm/s²')}
          ${range('rapid', 'Top speed', 1000, 20000, 500, 'mm/min')}${pick('vertical', 'Axis direction', { 0: ['Horizontal'], 1: ['Vertical: lifts its own weight'] })}${pick('motor', 'Motor', MOTORS)}${pick('volts', 'Supply voltage', { 24: ['24 V'], 48: ['48 V'], 72: ['72 V'] })}</div>
        <div class="sbo"><div id="m-curve"></div><table class="sbx">${row('Smallest move', 'lead ÷ (200 × microsteps)', 'm-res')}${row('Screw speed at top speed', 'top speed ÷ lead', 'm-rpm')}${row('Safe screw speed', 'before the screw whips', 'm-crit')}
          ${row('Torque needed', 'push through the screw, plus spin-up, × 2 margin', 'm-need')}${row('Torque available', 'from the curve, at that speed', 'm-av')}</table><div id="m-v"></div>
          ${tries(['Raise the top speed until the motor fails. Then raise the voltage. What changed on the curve?', 'Make the axis vertical. Where does the extra torque go?', 'Use a 20 mm lead for speed. What happens to the smallest move, and to the torque needed?'])}</div>`,
      update: () => {
        const W = 520, H = 190, nMax = Math.max(3000, d.screwRpm * 1.3), tMax = Math.max(d.hold, d.tNeed) * 1.15, X = (n) => 44 + n / nMax * (W - 60), Y = (t) => H - 28 - t / tMax * (H - 44);
        let path = ''; for (let n = 0; n <= nMax; n += nMax / 60) path += `${n ? 'L' : 'M'}${X(n).toFixed(1)},${Y(d.tAt(n)).toFixed(1)}`;
        const ok = d.tAvail >= d.tNeed;
        set('m-curve', `<svg viewBox="0 0 ${W} ${H}" class="sbg" role="img" aria-label="Motor torque against speed, with the point this axis needs"><line x1="44" y1="${H - 28}" x2="${W - 16}" y2="${H - 28}" class="ax"/><line x1="44" y1="12" x2="44" y2="${H - 28}" class="ax"/>
          <path d="${path}" class="cv"/><line x1="${X(d.screwRpm)}" y1="${H - 28}" x2="${X(d.screwRpm)}" y2="${Y(d.tNeed)}" class="gd"/><line x1="44" y1="${Y(d.tNeed)}" x2="${X(d.screwRpm)}" y2="${Y(d.tNeed)}" class="gd"/>
          <circle cx="${X(d.screwRpm)}" cy="${Y(d.tNeed)}" r="6" class="${ok ? 'pt ok' : 'pt no'}"/><text x="${W - 16}" y="${H - 8}" text-anchor="end">screw speed, rpm (to ${f(nMax, 0)})</text><text x="48" y="22">torque, N·m (to ${f(tMax, 1)})</text>
          <text x="${Math.min(W - 150, X(d.screwRpm) + 10)}" y="${Math.max(34, Y(d.tNeed) - 8)}" class="lb">this axis needs</text></svg><p class="sbn">An illustrative motor curve, not a maker’s data sheet. The dot must sit under the curve.</p>`);
        set('m-res', `${f(d.res, 1)} µm`); set('m-rpm', `${f(d.screwRpm, 0)} rpm`); set('m-crit', `${f(d.nCrit, 0)} rpm`); set('m-need', `<b>${f(d.tNeed, 2)} N·m</b>`); set('m-av', `<b>${f(d.tAvail, 2)} N·m</b>`);
        const why = [!ok && 'the motor cannot give the torque at this speed', d.res > s.accuracy * 100 && `one step (${f(d.res, 1)} µm) is more than a tenth of the accuracy target`, d.screwRpm > d.nCrit && 'the screw would whip at this speed'].filter(Boolean);
        set('m-v', verdict(d.gates[2], `The motor has ${f(d.tAvail / d.tNeed, 1)}× the torque needed, one step is ${f(d.res, 1)} µm, and the screw runs at ${f(d.screwRpm / d.nCrit * 100, 0)}% of its safe speed.`, `Not yet, because ${why.join(', and ')}.`)); } },

    { name: 'Control', idea: 'The controller only knows the machine through its configuration. Tell it the wrong number and every part comes out the wrong size.',
      html: () => `<div class="sbc"><p class="sbn">Your screw moves the slide <b id="k-lead"></b> per turn. Your motor takes 200 full steps per turn, with <b id="k-micro"></b> microsteps each. Work out the steps per millimetre and enter it.</p>
          <label class="sbr"><span>Steps per mm in the configuration</span><input type="number" data-k="cfg" min="1" max="20000" step="1" value="${s.cfg}" id="k-cfg"><output></output></label>
          <p class="sbn">The program below is real G-code. The same text runs on a real controller, which is why the export at the bottom of the sandbox can carry it out of here.</p>
          <label class="sbr col"><span>The program</span><textarea id="k-code" spellcheck="false" rows="12"></textarea></label><div class="sbb"><button data-act="run">Run the program</button><button data-act="reset" class="quiet">Reset the program</button></div></div>
        <div class="sbo"><div id="k-plot"></div><table class="sbx">${row('Commanded size of the square', 'from the program', 'k-nom')}${row('Size the machine would cut', 'commanded × configured ÷ true steps per mm', 'k-act')}</table><div id="k-v"></div>
          ${tries(['Enter 200 and run it. Then enter the right value.', 'Change a number in the program, such as the circle’s I value, and run it again.', 'Go back to Motion, change the screw lead, and return here. Why is the configuration now wrong?'])}</div>`,
      update: () => { set('k-lead', `${s.lead} mm`); set('k-micro', `${s.micro}`);
        const ta = root.querySelector('#k-code'); if (ta && !ta.value) ta.value = s.code || PROGRAM;
        drawPlot(); set('k-nom', '60.000 mm'); set('k-act', `<b>${f(60 * (1 + d.scaleErr), 3)} mm</b>`);
        set('k-v', verdict(d.gates[3], 'The configuration matches the machine, so a commanded millimetre is a real millimetre.', `The machine really needs ${Math.abs(d.scaleErr) > 0.1 ? 'a very different number' : 'a slightly different number'}: every move comes out ${f(Math.abs(d.scaleErr) * 100, 1)}% ${d.scaleErr > 0 ? 'too long' : 'too short'}. Steps per mm = 200 × microsteps ÷ lead.`)); } },

    { name: 'Test cut', idea: 'The first cut on a new machine is a test pattern. Each shape exposes one kind of error, and here the errors come from your own design.',
      html: () => `<div class="sbc">${pick('drive', 'Screw type', DRIVES)}${pick('comp', 'Backlash compensation in software', { 0: ['Off'], 1: ['On'] })}<p class="sbn">Everything else comes from the earlier benches: the stiffness you built, the step size you chose and the configuration you entered. To improve the result, go back and change the design.</p></div>
        <div class="sbo"><div id="t-plot"></div><div id="t-bars"></div><div id="t-v"></div>
          ${tries(['Choose the plain lead screw and look at the circle. Where do the flats appear, and why there?', 'Turn on compensation. What does software fix, and what can it not fix?', 'Go to Control, enter a wrong steps per mm, and come back. Which shape shows it best?'])}</div>`,
      update: () => {
        const ex = Math.min(400, Math.max(20, 6 / Math.max(0.0005, d.worst / 1000) / 2.2)), b = d.backlash / 1000 * ex / 2, k = 1 + d.scaleErr * Math.min(ex, 60), S = 2.2, O = 110;
        const lag = (pts) => pts.map(([x, y], i) => { const q = pts[(i + 1) % pts.length], p = pts[(i - 1 + pts.length) % pts.length], vx = Math.sign((q[0] - p[0]).toFixed(6)), vy = Math.sign((q[1] - p[1]).toFixed(6)); return [x * k - b * vx, y * k - b * vy]; });
        const poly = (pts, cls) => `<polygon points="${pts.map(([x, y]) => `${(O + x * S).toFixed(1)},${(O - y * S).toFixed(1)}`).join(' ')}" class="${cls}"/>`;
        const dense = (c) => { const o = []; c.forEach((p, i) => { const q = c[(i + 1) % c.length]; for (let t = 0; t < 12; t++) o.push([p[0] + (q[0] - p[0]) * t / 12, p[1] + (q[1] - p[1]) * t / 12]); }); return o; };
        const sq = dense([[-30, -30], [30, -30], [30, 30], [-30, 30]]), ci = Array.from({ length: 96 }, (_, i) => [22 * Math.cos(-i / 96 * 2 * Math.PI), 22 * Math.sin(-i / 96 * 2 * Math.PI)]), di = dense([[14, 0], [0, 14], [-14, 0], [0, -14]]);
        set('t-plot', `<svg viewBox="0 0 220 220" class="sbg sq" role="img" aria-label="The test pattern as cut, with errors exaggerated"><rect x="22" y="22" width="176" height="176" class="stock"/>${[sq, ci, di].map((p) => poly(p, 'nom')).join('')}${[sq, ci, di].map((p) => poly(lag(p), 'act')).join('')}</svg>
          <p class="sbn">Grey: what was asked for. Colour: what this machine would cut, with errors drawn ${f(ex, 0)}× larger so you can see them.</p>`);
        const top = Math.max(d.worst, s.accuracy * 1000) * 1.1;
        set('t-bars', `<div class="sbe">${d.shapes.map((sh) => `<div><span>${sh.name}</span><div class="stack">${sh.parts.filter((p) => p[1] > 0.05).map((p) => `<i class="e-${p[0].split(' ')[0].toLowerCase()}" style="width:${p[1] / top * 100}%" title="${p[0]}: ${f(p[1], 1)} µm"></i>`).join('')}<u style="left:${s.accuracy * 1000 / top * 100}%"></u></div><b>${f(sh.total, 1)} µm</b></div>`).join('')}
          <p class="sbk"><i class="e-scaling"></i>Scaling <i class="e-bending"></i>Bending <i class="e-backlash"></i>Backlash <i class="e-step"></i>Step size <u></u>Accuracy target</p></div>`);
        const big = d.shapes.flatMap((x) => x.parts).reduce((a, p) => (p[1] > a[1] ? p : a));
        set('t-v', verdict(d.gates[4], `The largest error is ${f(d.worst, 1)} µm, inside the ${f(s.accuracy * 1000, 0)} µm target.`, `The largest error is ${f(d.worst, 1)} µm against a ${f(s.accuracy * 1000, 0)} µm target. The biggest single cause is ${big[0].toLowerCase()}.`)); } },

    { name: 'Five axes', idea: 'When the table tilts, the part swings away. The straight axes must chase it, and they can only do that if the controller knows where the pivot really is.',
      html: () => `<div class="sbc">${range('tilt', 'Table tilt', -100, 100, 1, '°')}${pick('tcp', 'Tool-centre-point control', { 0: ['Off: the tool stays put'], 1: ['On: the tool chases the point'] })}
          <p class="sbn">This machine’s pivot is not quite where the drawing says. Find out by how much. With control on, tilt to 90° and read the indicator, then enter corrections until the reading stays near zero at every angle.</p>
          <label class="sbr"><span>Pivot correction, sideways</span><input type="number" data-k="cy" step="1" value="${s.cy}"><output>µm</output></label><label class="sbr"><span>Pivot correction, up</span><input type="number" data-k="cz" step="1" value="${s.cz}"><output>µm</output></label>
          <details class="sbh"><summary>Hint</summary>At a 90° tilt the reading is (sideways, up) = (y + z, z − y), where y and z are the remaining pivot errors. So y = (sideways − up) ÷ 2 and z = (sideways + up) ÷ 2. Add those to your corrections.</details></div>
        <div class="sbo"><div id="a-plot"></div><table class="sbx">${row('Indicator reading, sideways', 'tool tip relative to the ball', 'a-ey')}${row('Indicator reading, up', '', 'a-ez')}${row('Largest error over the whole tilt range', '−100° to +100°', 'a-sw')}</table><div id="a-v"></div>
          ${tries(['With control off, tilt the table. How far does the point move away from the tool?', 'Turn control on and sweep the tilt. Why does the error grow with angle?', 'Correct only the sideways value. What shape does the remaining error trace?'])}</div>`,
      update: () => {
        const a = s.tilt * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), b0 = [60, 40], ball = [c * b0[0] - sn * b0[1], sn * b0[0] + c * b0[1]];
        const e = s.tcp ? d.errAt(s.tilt).map((v) => v / 1000) : [b0[0] - ball[0], b0[1] - ball[1]];              // mm, tip minus ball
        const ex = s.tcp ? 60 : 1, tip = [ball[0] + e[0] * ex, ball[1] + e[1] * ex], O = [150, 150], S = 1.25, X = (p) => O[0] + p[0] * S, Y = (p) => O[1] - p[1] * S;
        const tl = [[-95, 0], [95, 0]].map(([x, y]) => [c * x - sn * y, sn * x + c * y]), post = [[60, 0], [60, 40]].map(([x, y]) => [c * x - sn * y, sn * x + c * y]);
        let arc = ''; for (let t = -100; t <= 100; t += 5) { const r = t * Math.PI / 180, p = [Math.cos(r) * 60 - Math.sin(r) * 40, Math.sin(r) * 60 + Math.cos(r) * 40]; arc += `${arc ? 'L' : 'M'}${X(p).toFixed(1)},${Y(p).toFixed(1)}`; }
        set('a-plot', `<svg viewBox="0 0 300 260" class="sbg" role="img" aria-label="Side view of the tilting table, a ball on it, and the tool tip"><path d="${arc}" class="gd"/><line x1="${X(tl[0])}" y1="${Y(tl[0])}" x2="${X(tl[1])}" y2="${Y(tl[1])}" class="tbl"/>
          <line x1="${X(post[0])}" y1="${Y(post[0])}" x2="${X(post[1])}" y2="${Y(post[1])}" class="ax"/><circle cx="${O[0]}" cy="${O[1]}" r="5" class="pv"/><circle cx="${X(ball)}" cy="${Y(ball)}" r="6" class="ball"/>
          <line x1="${X(tip)}" y1="${Y(tip) - 70}" x2="${X(tip)}" y2="${Y(tip)}" class="tool"/><circle cx="${X(tip)}" cy="${Y(tip)}" r="2.5" class="tip"/><text x="${O[0] + 9}" y="${O[1] + 16}">pivot</text><text x="12" y="20">${s.tcp ? `error drawn ${ex}× larger` : 'true scale'}</text></svg>`);
        const um = s.tcp ? d.errAt(s.tilt) : e.map((v) => v * 1000);
        set('a-ey', `<b>${f(um[0], 0)} µm</b>`); set('a-ez', `<b>${f(um[1], 0)} µm</b>`); set('a-sw', s.tcp ? `${f(d.sweep, 0)} µm` : 'control is off');
        set('a-v', verdict(d.gates[5], `The tool tip stays within ${f(d.sweep, 0)} µm of the point across the whole tilt range. The pivot is calibrated.`, s.tcp ? `The tip wanders by up to ${f(d.sweep, 0)} µm as the table tilts. The controller’s idea of the pivot is still off.` : 'With control off, the tool does not follow the part at all. Turn it on.')); } },
  ];

  // ------------------------------------------------------------ the test program, its reader and its plot
  const PROGRAM = ['( square, circle and diamond test pattern )', 'G21 G90 G17', 'S18000 M3', 'G0 Z5', 'G0 X-30 Y-30', 'G1 Z-1 F360', 'G1 X30 Y-30 F1080', 'G1 X30 Y30', 'G1 X-30 Y30', 'G1 X-30 Y-30', 'G0 Z5',
    'G0 X22 Y0', 'G1 Z-1 F360', 'G2 X22 Y0 I-22 J0 F1080', 'G0 Z5', 'G0 X14 Y0', 'G1 Z-1 F360', 'G1 X0 Y14 F1080', 'G1 X-14 Y0', 'G1 X0 Y-14', 'G1 X14 Y0', 'G0 Z5', 'M5', 'M2'].join('\n');
  function read(text) {            // returns the moves a controller would make: [{cut, pts: [[x, y], ...]}]
    let x = 0, y = 0, z = 0, mode = 0; const out = [];
    for (let line of text.split('\n')) {
      line = line.replace(/\(.*?\)/g, '').trim().toUpperCase(); if (!line) continue;
      const w = {}; for (const m of line.matchAll(/([XYZIJ])\s*(-?\d*\.?\d+)/g)) w[m[1]] = parseFloat(m[2]);
      for (const m of line.matchAll(/G0*(\d+)(?![\d.])/g)) if (+m[1] <= 3) mode = +m[1];
      if (!('X' in w || 'Y' in w || 'Z' in w)) continue;
      const nx = w.X ?? x, ny = w.Y ?? y, nz = w.Z ?? z; let pts = [[x, y], [nx, ny]];
      if (mode >= 2 && ('I' in w || 'J' in w)) {
        const cx = x + (w.I ?? 0), cy = y + (w.J ?? 0), r = Math.hypot(x - cx, y - cy), a0 = Math.atan2(y - cy, x - cx); let a1 = Math.atan2(ny - cy, nx - cx);
        if (mode === 2 && a1 >= a0) a1 -= 2 * Math.PI; if (mode === 3 && a1 <= a0) a1 += 2 * Math.PI;
        pts = Array.from({ length: 73 }, (_, i) => [cx + r * Math.cos(a0 + (a1 - a0) * i / 72), cy + r * Math.sin(a0 + (a1 - a0) * i / 72)]);
      }
      if (nx !== x || ny !== y || pts.length > 2) out.push({ cut: mode >= 1 && z < 0 && nz < 0, pts });
      x = nx; y = ny; z = nz;
    }
    return out;
  }
  let anim = null;
  function drawPlot(upto = 1) {
    const ta = root.querySelector('#k-code'), moves = read(ta ? ta.value : PROGRAM), k = 1 + d.scaleErr, S = 2.2, O = 110;
    const all = moves.flatMap((m) => m.pts.slice(1).map((p, i) => ({ a: m.pts[i], b: p, cut: m.cut }))), n = Math.floor(all.length * upto);
    const seg = (q, kk, cls) => `<line x1="${(O + q.a[0] * kk * S).toFixed(1)}" y1="${(O - q.a[1] * kk * S).toFixed(1)}" x2="${(O + q.b[0] * kk * S).toFixed(1)}" y2="${(O - q.b[1] * kk * S).toFixed(1)}" class="${cls}"/>`;
    const head = all[Math.max(0, n - 1)];
    set('k-plot', `<svg viewBox="0 0 220 220" class="sbg sq" role="img" aria-label="The path the program commands and the path the machine would follow"><rect x="22" y="22" width="176" height="176" class="stock"/>
      ${all.filter((q) => q.cut).map((q) => seg(q, 1, 'nomline')).join('')}${all.slice(0, n).map((q) => seg(q, k, q.cut ? 'actline' : 'rapid')).join('')}${head ? `<circle cx="${O + head.b[0] * k * S}" cy="${O - head.b[1] * k * S}" r="4" class="tip"/>` : ''}</svg>
      <p class="sbn">Grey: the path the program asks for. Colour: where this machine would actually go. ${all.length ? '' : 'No moves were found in the program.'}</p>`);
  }
  function run() { cancelAnimationFrame(anim); const t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 3500;
    const tick = (t) => { const u = dur ? Math.min(1, (t - t0) / dur) : 1; drawPlot(u); if (u < 1) anim = requestAnimationFrame(tick); }; anim = requestAnimationFrame(tick); }

  // ------------------------------------------------------------ shell
  const q = (c) => root.querySelector(c);
  function tabs() { q('.sbtabs').innerHTML = benches.map((b, i) => `<button data-bench="${i}" aria-pressed="${i === s.bench}"><small>${String(i + 1).padStart(2, '0')}</small><b>${b.name}</b><i class="${i === 0 ? 'na' : d.gates[i] ? 'ok' : 'no'}">${i === 0 ? 'start' : d.gates[i] ? 'passes' : 'not yet'}</i></button>`).join('');
    const passed = d.gates.slice(1).filter(Boolean).length, next = benches[d.gates.findIndex((g) => !g)];
    q('.sbsum').textContent = passed === 5 ? 'All five gates pass. This machine meets its accuracy target and its pivot is calibrated.' : `${passed} of 5 gates pass. ${next.name} is the first that does not.`;
    if (inCase()) { const ch = changed(); q('#sb-ch').textContent = ch.length ? `Changed so far: ${ch.map((k) => NAMES[k] || k).join(', ')}.` : 'Nothing changed yet.'; } }
  function brief() {
    const el = q('.sbcase'); root.classList.toggle('exam', inCase()); root.classList.toggle('pick', meta.mode === 'cases' && !inCase());
    root.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === meta.mode));
    if (meta.mode === 'own') { el.innerHTML = ''; return; }
    const n = CASES.filter((c) => meta.solved[c.id]).length;
    if (!inCase()) { el.innerHTML = `<p class="sbi">Five machines, each with one fault. You get the complaint and the machine. The benches will not tell you what is wrong.</p>
      <div class="sbcases">${CASES.map((c, i) => `<button data-case="${i}"><small>${String(i + 1).padStart(2, '0')}</small><b>${esc(c.name)}</b><i class="${meta.solved[c.id] ? 'ok' : 'na'}">${meta.solved[c.id] ? `found in ${meta.solved[c.id]} ${meta.solved[c.id] === 1 ? 'try' : 'tries'}` : 'open'}</i></button>`).join('')}</div>
      <p class="sbsum2">${n === CASES.length ? 'All five found.' : `${n} of ${CASES.length} found.`}</p>`; return; }
    const c = kase();
    el.innerHTML = `<div class="sbrief"><div><small>Case ${meta.exam + 1} of ${CASES.length}</small><h3>${esc(c.name)}</h3><p>${esc(c.report)}</p></div>
      <div><p>Make it meet its requirement by changing ${c.limit === 1 ? 'one setting' : 'two settings'}. The job and the cut are fixed.</p><p id="sb-ch" class="sbn"></p>
      <div class="sbb"><button data-act="check">Check my fix</button><button data-act="recase" class="quiet">Reset the case</button><button data-act="cases" class="quiet">All cases</button></div></div></div><div id="sb-res">${note}</div>`;
  }
  function show() { brief(); if (meta.mode === 'cases' && !inCase()) return;
    const b = benches[s.bench], nx = benches[s.bench + 1]; q('.sbbody').innerHTML = `<p class="sbi">${b.idea}</p><div class="sbgrid">${b.html()}</div>${nx ? `<p class="sbnext"><button data-bench="${s.bench + 1}">Next: ${nx.name}</button></p>` : ''}`; b.update(); tabs(); }
  const load = (i) => { meta.exam = i; note = ''; if (i >= 0) s = preset(CASES[i]); save(); compute(); show(); };
  function check() { const c = kase(), ch = changed(), ok = d.gates.slice(1, c.needs + 1).every(Boolean); meta.tries[c.id] = (meta.tries[c.id] || 0) + 1;
    if (!ok) note = '<div class="sbv no"><b>Not fixed</b>The machine still does not meet its requirement.</div>';
    else if (ch.length > c.limit) note = `<div class="sbv no"><b>It works, but</b>you changed ${ch.length} settings and ${c.limit === 1 ? 'one was' : 'two were'} enough. Reset the case and find ${c.limit === 1 ? 'the one' : 'them'}.</div>`;
    else { meta.solved[c.id] ||= meta.tries[c.id]; note = `<div class="sbv ok"><b>Found</b>${esc(c.cause)}${meta.exam + 1 < CASES.length ? ` <button data-case="${meta.exam + 1}" class="sblink">Next case</button>` : ''}</div>`; }
    save(); q('#sb-res').innerHTML = note; }
  root.innerHTML = `<div class="sbmode" role="group" aria-label="Mode"><button data-mode="own">Your machine</button><button data-mode="cases">Find the fault</button></div><div class="sbcase"></div>
    <div class="sbtabs" role="group" aria-label="Benches"></div><p class="sbsum"></p><div class="sbbody"></div><div class="sbfoot">${ctx.exportMachine ? '<button data-act="export">Export this machine as real files</button>' : ''}<button data-act="fresh" class="quiet">Start again with the default machine</button><span id="sb-msg">Simplified models for learning. Not a substitute for a real design calculation.</span></div>`;
  root.addEventListener('input', (e) => { const el = e.target, k = el.dataset.k;
    if (el.id === 'k-code') { s.code = el.value; save(); drawPlot(); return; }
    if (!k) return; const v = el.type === 'range' || el.type === 'number' ? parseFloat(el.value) : (isNaN(+el.value) ? el.value : +el.value); if (Number.isNaN(v)) return;
    s[k] = v; const o = root.querySelector(`[data-o="${k}"]`); if (o) o.textContent = `${f(v, +o.dataset.n)} ${o.dataset.u}`;
    compute(); benches[s.bench].update(); tabs(); save(); });
  root.addEventListener('click', (e) => { const t = e.target.closest('[data-bench]'); if (t) { s.bench = +t.dataset.bench; save(); show(); if (t.closest('.sbnext')) q('.sbtabs').scrollIntoView({ block: 'start' }); return; }
    const m = e.target.closest('[data-mode]'); if (m && m.dataset.mode !== meta.mode) { if (m.dataset.mode === 'cases') { meta.own = { ...s }; meta.mode = 'cases'; meta.exam = -1; } else { s = { ...DEFAULTS, ...meta.own }; meta.mode = 'own'; meta.exam = -1; } note = ''; save(); compute(); show(); return; }
    const c = e.target.closest('[data-case]'); if (c) return load(+c.dataset.case);
    const a = e.target.closest('[data-act]'); if (!a) return;
    if (a.dataset.act === 'check') check();
    if (a.dataset.act === 'recase') load(meta.exam);
    if (a.dataset.act === 'cases') load(-1);
    if (a.dataset.act === 'run') run();
    if (a.dataset.act === 'reset') { s.code = ''; root.querySelector('#k-code').value = PROGRAM; save(); drawPlot(); }
    if (a.dataset.act === 'export') {      // hand the student's own machine to the page, which packs it as real settings, control and program files
      const names = benches.map((b) => b.name), failing = names.filter((_, i) => i > 0 && !d.gates[i]);
      const msg = root.querySelector('#sb-msg'); msg.textContent = 'Preparing your files.';
      Promise.resolve(ctx.exportMachine({ state: { ...s }, stepsMm: d.stepsMm, energy: d.E, failing, program: (root.querySelector('#k-code')?.value) || s.code || PROGRAM }))
        .then((m) => { msg.textContent = m; }).catch(() => { msg.textContent = 'The files could not be saved here.'; });
    }
    if (a.dataset.act === 'fresh') { s = { ...DEFAULTS, bench: s.bench }; save(); compute(); show(); } });
  compute(); show();
  return { bench(i) { if (meta.mode !== 'own') { s = { ...DEFAULTS, ...meta.own }; meta.mode = 'own'; meta.exam = -1; note = ''; } s.bench = i; save(); compute(); show(); } };
}

// one line for the welcome page: how far this visitor has got
mountSandbox.progress = () => { try { const n = Object.keys(JSON.parse(localStorage.getItem('cnc-sandbox-cases') || '{}').solved || {}).length; return n ? `${n} of ${CASES.length} faults found` : ''; } catch { return ''; } };
