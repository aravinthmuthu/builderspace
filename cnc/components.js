// Component catalogue: one entry per component id used in model.js.
// Edit here to change what the viewer says about a part or where to buy it.
// Specs are typical values for a desktop-size machine, not a validated design.
// Vendors come from a web search on 6 Dec 2026. They are leads, not endorsements:
// confirm stock, price and specification with the seller before ordering.
export const checked = '6 Dec 2026';

export const configs = {
  '3-axis': { label: '3-axis', fixture: 'vise', note: 'X, Y and Z only. The tool always points straight down.',
    title: '3-axis CNC', what: 'The cutter moves in three straight lines: left-right (X), front-back (Y) and up-down (Z). The part stays clamped and still.',
    rows: [['Moves', 'X, Y, Z (all linear)'], ['Good for', 'Plates, pockets, flat parts'], ['Limit', 'The tool only points straight down. Other faces need the part flipped by hand'], ['Setups for 5 sides', '5']] },
  '4-axis': { label: '4-axis', fixture: 'rotary', note: 'Adds A: the part turns about the X direction.',
    title: '4-axis CNC', what: 'The same three linear moves, plus a rotary axis (A) that turns the part about the X direction, like a spit.',
    rows: [['Moves', 'X, Y, Z + A (rotary)'], ['Good for', 'Shafts, cams, helical grooves, four sides in one clamping'], ['Limit', 'The tool still cannot tilt, so angled features stay out of reach'], ['Setups for 5 sides', '2']] },
  '5-axis': { label: '5-axis', fixture: 'trunnion', note: 'Adds A and C: the table tilts and the platter spins.',
    title: '5-axis CNC', what: 'Three linear moves plus two rotations. Here the table tilts (A) and the platter spins (C), so any face of the part can be turned toward the tool.',
    rows: [['Moves', 'X, Y, Z + A (tilt) + C (rotary)'], ['Good for', 'Impellers, angled holes, curved surfaces'], ['Limit', 'Cost, stiffness, and much harder programming'], ['Setups for 5 sides', '1']] },
};

const V = {
  doubletree: { name: 'Double Tree Automation', place: 'Coimbatore · IndiaMART', url: 'https://m.indiamart.com/doubletreeautomation/stepper-motor.html' },
  dna: { name: 'DNA Technology', place: 'Online store', url: 'https://www.dnatechindia.com/NEMA-23-23-kg-cm-stepper-motor-buy-india.html' },
  invento: { name: 'Invento, on Industrybuying', place: 'Online store', url: 'https://www.industrybuying.com/motor-starter-and-accessories-invento-IND.MOT.439580355' },
  ekam: { name: 'Ekam Automation', place: 'Ambala · IndiaMART', url: 'https://m.indiamart.com/ekam-automation/cnc-rotary-table.html' },
  kuvam: { name: 'Kuvam Technologies', place: 'Noida · IndiaMART', url: 'https://m.indiamart.com/kuvamtechnologies/rotary-table.html' },
  ucam: { name: 'UCAM', place: 'Bengaluru · manufacturer', url: 'https://www.industrialautomationindia.in/directory/ucam-private-limited' },
  indonihon: { name: 'Indonihon Technologies', place: 'Chennai · distributor', url: 'https://m.indiamart.com/indonihon/aboutus.html' },
  engeetech: { name: 'Engeetech Engineerings', place: 'Indore · TradeIndia', url: 'https://www.tradeindia.com/engeetech-engineerings-6646906' },
  kreative: { name: 'Kreative Tooling Systems', place: 'IndiaMART', url: 'https://m.indiamart.com/kreative-tooling-systems' },
  pramukh: { name: 'Pramukh Tooling Solution', place: 'IndiaMART', url: 'https://m.indiamart.com/pramukh-tooling-solution/machine-vice.html' },
  mascot: { name: 'Mascot Marketing Services', place: 'Rajkot · IndiaMART', url: 'https://www.indiamart.com/mascot-marketing-services/cnc-vmc-cutting-tools-accessories.html' },
  simplex: { name: 'Simplex Profilo Systems', place: 'IndiaMART', url: 'https://m.indiamart.com/simplexprofilosystems/aluminium-extrusion-profiles.html' },
  srushti: { name: 'Srushti Technologies', place: 'Maharashtra · IndiaMART', url: 'https://www.indiamart.com/srushtitechnologiesmaharashtra/aluminium-profiles.html' },
  creative: { name: 'Creative Engineers', place: 'Pune · Aajjo', url: 'https://www.aajjo.com/product/aluminium-t-slot-profile-40x40-mm-in-pune-creative-engineers' },
};
const v = (key, sells) => ({ ...V[key], sells });
const frameVendors = [
  v('simplex', 'T-slot aluminium profiles, 20 to 80 series'),
  v('srushti', '2020 and 4040 T-slot profiles'),
  v('creative', '40 × 40 mm anodised T-slot profile'),
];

export const components = {
  base: { name: 'Base', tag: 'frame', configs: 'all', role: 'Carries everything else. Stiffness here sets how accurately the machine cuts.',
    spec: [['Typical size', '440 × 480 mm'], ['Material', 'Aluminium plate or T-slot profile'], ['Finish', 'Black anodised']],
    vendors: frameVendors },
  bed: { name: 'Bed', tag: 'fixed table', configs: 'all', role: 'The T-slot table that work and fixtures bolt to. It does not move.',
    spec: [['Typical size', '330 × 390 mm'], ['Slots', '5, at about 60 mm pitch'], ['Material', 'Aluminium T-slot plate']],
    vendors: frameVendors, vendorNote: 'These sellers list T-slot profile. A solid T-slot plate was not found in this search.' },
  yrails: { name: 'Y rails', tag: 'Y axis', configs: 'all', role: 'Two side beams with linear rails. The gantry rides front to back on them.',
    spec: [['Travel', 'about 300 mm'], ['Rail', '15 mm profile rail, two blocks a side'], ['Drive', 'one stepper per side']],
    vendors: [v('doubletree', 'Linear guide rail and Hiwin blocks'), ...frameVendors.slice(0, 1)] },
  gantry: { name: 'Gantry', tag: 'Y axis', configs: 'all', role: 'The bridge over the work. It carries the X carriage and the spindle.',
    spec: [['Span', 'about 430 mm'], ['Beam', '75 × 38 mm section'], ['Carries', 'X rails, X screw, X motor']],
    vendors: frameVendors },
  carriage: { name: 'X carriage', tag: 'X axis', configs: 'all', role: 'Slides left and right along the gantry beam and holds the Z slide.',
    spec: [['Travel', 'about 260 mm'], ['Plate', '95 × 100 mm'], ['Carries', 'Z rails and Z motor']],
    vendors: [v('doubletree', 'Linear guide rail and blocks')] },
  spindle: { name: 'Spindle and Z slide', tag: 'Z axis', configs: 'all', role: 'Spins the cutter and moves it up and down.',
    spec: [['Speed', 'up to 24,000 rpm'], ['Collet', 'ER11 or ER20'], ['Z travel', 'about 140 mm']],
    vendors: [v('doubletree', 'CNC spindle motors with ER20, ER25 and ER32 collets')] },
  stepper: { name: 'Stepper motor', tag: 'NEMA 23', configs: 'all', role: 'Turns a screw a precise angle per step. One drives each axis.',
    spec: [['Frame', 'NEMA 23, 57 mm'], ['Step angle', '1.8°'], ['Needs', 'a matching driver for each motor']],
    vendors: [v('doubletree', 'NEMA 17, 23, 34 and 42 steppers and drivers'), v('invento', 'NEMA 23 motor with TB6600 driver, as a kit'),
      v('dna', 'NEMA 23, 23 kg-cm. Listed out of stock when checked')] },
  rail: { name: 'Linear rail', tag: 'guide', configs: 'all', role: 'Hardened steel rail. Bearing blocks roll along it to keep each axis straight.',
    spec: [['Type', 'profile rail with recirculating blocks'], ['Size', '15 mm class'], ['Fit', 'bolted to a flat, straight face']],
    vendors: [v('doubletree', 'Linear guide rail by the metre, Hiwin blocks')] },
  ballscrew: { name: 'Ball screw', tag: 'drive', configs: 'all', role: 'Turns motor rotation into straight-line motion with very little backlash.',
    spec: [['Typical', '16 mm diameter, 5 mm lead'], ['Grade', 'C7 rolled'], ['Ends', 'fixed and floating bearing blocks']],
    vendors: [v('doubletree', 'Linear motion parts. Ask for ball screws')],
    vendorNote: 'No Indian seller with a dedicated ball screw listing came up in this search.' },
  endmill: { name: 'End mill', tag: 'Ø 6 mm', configs: 'all', role: 'The cutter. It removes material with its end and its sides.',
    spec: [['Material', 'Solid carbide'], ['Flutes', '2 or 3 for aluminium'], ['Shank', '6 mm']],
    vendors: [v('pramukh', 'Solid carbide end mills'), v('mascot', 'Solid carbide and HSS end mills')] },
  vise: { name: 'Machine vise', tag: '3-axis', configs: ['3-axis'], role: 'Clamps the stock to the bed for 3-axis work.',
    spec: [['Jaw width', '100 mm class'], ['Type', 'Precision milling vise'], ['Mounting', 'T-slot bolts']],
    vendors: [v('engeetech', 'Milling, modular and VMC vises'), v('kreative', 'Nicon self-centring and lock-down vises'), v('pramukh', 'CNC precision milling vises')] },
  stock: { name: 'Stock', tag: 'workpiece', configs: ['3-axis'], role: 'The raw block the part is cut from.',
    spec: [['Shown', '140 × 90 × 55 mm'], ['Material', 'Aluminium 6061']],
    vendors: [], vendorNote: 'Not searched. A local metal stockist is usually the quickest source.' },
  rotary: { name: 'Rotary axis and tailstock', tag: 'A axis', configs: ['4-axis'], role: 'Turns the part about X so the tool can reach four sides or wrap a path around a shaft.',
    spec: [['Chuck', '100 mm, 3 or 4 jaw'], ['Drive', 'Stepper through a reducer'], ['Support', 'Tailstock centre for long parts']],
    vendors: [v('ekam', '4th-axis rotary with 100 mm 4-jaw chuck, for routers'), v('kuvam', '4th-axis CNC rotary table, KX125'), v('ucam', 'CNC rotary tables, 4th-axis solutions')] },
  trunnion: { name: 'Trunnion table', tag: 'A + C axes', configs: ['5-axis'], role: 'A tilting cradle (A) with a spinning platter (C). Together they aim any face of the part at the tool.',
    spec: [['A tilt', 'about ±100°'], ['C rotation', 'continuous'], ['Platter', '120 mm class']],
    vendors: [v('ucam', 'CNC tilting tables, 4th and 5th-axis solutions'), v('indonihon', '4th and 5th-axis rotary tables')] },
};

// ---------------------------------------------------------------- systems
// Every component belongs to one system. Parts that are not in the 3D model yet
// (electrics in the cabinet, software) are listed with virtual: true so the
// explorer can still explain them. IDs match the systems tab of the roadmap doc.
export const systems = {
  mechanical: { name: 'Mechanical', job: 'Holds the tool and the part rigidly and moves them precisely.' },
  electrical: { name: 'Electrical', job: 'Powers the motion, drives it, and stops it safely.' },
  software: { name: 'Software', job: 'Turns a part design into coordinated motion of five axes.' },
};
for (const c of Object.values(components)) c.system = 'mechanical';
components.stepper.system = 'electrical';

const E = 'Suppliers not searched yet.';
const S = 'Software, not a bought part. Tool choice is still open.';
const virt = (system, name, tag, role, spec, vendorNote) => ({ system, name, tag, role, spec, vendors: [], vendorNote, configs: 'all', virtual: true });
Object.assign(components, {
  psu: virt('electrical', 'Power', 'E1', 'Turns mains into the voltages everything else needs.',
    [['Parts', 'Mains inlet, breaker, filter, DC supplies'], ['Key question', 'Total power with all axes and the spindle running']], E),
  drives: virt('electrical', 'Axis drives', 'E2', 'Turn step commands from the controller into motor current. One per axis.',
    [['Count', '3, 4 or 5, one per axis'], ['Key question', 'Torque and speed needed on each axis']], E),
  vfd: virt('electrical', 'Spindle drive', 'E3', 'Sets spindle speed and direction.',
    [['Parts', 'Variable-frequency drive or speed controller'], ['Key question', 'Must match the spindle chosen']], E),
  controller: virt('electrical', 'Controller hardware', 'E4', 'Runs the control software and generates the step pulses.',
    [['Parts', 'PC, motion interface card, breakout boards'], ['Key question', 'How many inputs and outputs are needed']], E),
  switches: virt('electrical', 'Home and limit switches', 'E5', 'Tell the controller where each axis is and where it must stop.',
    [['Count', 'At least one per axis'], ['Key question', 'How repeatably each axis homes']], E),
  estop: virt('electrical', 'Safety circuit', 'E6', 'Removes drive power when something goes wrong, without relying on software.',
    [['Parts', 'Emergency stop, door interlock, safety relay, contactor'], ['Key question', 'Which faults must cut power directly']], E),
  cabinet: virt('electrical', 'Cabinet and wiring', 'E7', 'Keeps the electrics reliable and serviceable.',
    [['Parts', 'Enclosure, terminals, shielded cable, cable chains'], ['Key question', 'Keeping motor power away from signal wiring']], E),
  cad: virt('software', 'CAD', 'S1', 'Defines the part to be made as a 3D model.', [['Output', 'A 3D model of the part']], S),
  cam: virt('software', 'CAM', 'S2', 'Plans the path the cutter takes over the part.',
    [['Output', 'Toolpaths'], ['Key question', 'Which tool can produce 5-axis paths at an acceptable cost']], S),
  post: virt('software', 'Post-processor', 'S3', 'Translates toolpaths into G-code for this exact machine.',
    [['Output', 'G-code'], ['Key question', 'Whether a ready post exists for this axis layout']], S),
  control: virt('software', 'Motion control', 'S4', 'Reads G-code, plans the motion and solves the multi-axis maths.',
    [['Working assumption', 'LinuxCNC'], ['Key question', 'Real-time performance on the chosen PC']], S),
  config: virt('software', 'Machine configuration', 'S5', 'Tells the control software what this machine is.',
    [['Holds', 'Steps per unit, travel limits, speeds, homing, pin mapping'], ['Key question', 'Every value comes from the mechanical and electrical design']], S),
  sim: virt('software', 'Simulation', 'S6', 'Catches collisions before metal is cut.',
    [['Needs', 'A virtual model of the machine, table and fixture']], S),
  calib: virt('software', 'Calibration data', 'S7', 'Corrects for how the real machine differs from the drawing.',
    [['Holds', 'Rotary pivot offsets, axis squareness, backlash'], ['Key question', 'How to measure the pivot with simple tools']], S),
});
