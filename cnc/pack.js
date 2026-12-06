// Product pack: the course built around this machine. The site renders everything from here
// and from components.js, so editing this file changes the site without touching its layout.
export const product = {
  id: 'cnc-5-axis',
  name: '5-axis CNC machine',
  course: 'Course 01',
  promise: 'Build a 5-axis CNC machine yourself, end to end.',
  promises: { explore: 'Understand how a 5-axis CNC machine is built.', build: 'Learn how a 5-axis CNC machine is designed, then build one.', advance: 'Push what a 5-axis CNC machine can do.',
    teach: 'Teach how a 5-axis CNC machine is built.', upgrade: 'Take your shop from 3-axis to a 5-axis CNC machine.' },
  summary: 'Learn the ideas that decide the design. Try them on a virtual machine that you design, configure, test and calibrate yourself. Then follow the path from idea to production. Building a real one comes after.',
  keywords: ['cnc', 'mill', 'milling', '5-axis', '5 axis', 'five axis', '4-axis', '3-axis', 'router', 'machine tool', 'machining'],
};

// Builds people may ask for that do not exist yet. Shown as planned, never as available.
export const planned = ['3D printer', 'Robotic arm', 'Drone', 'Laser cutter'];

// Milestones: working machines on the way to the goal. Each must be proven before the next begins.
export const milestones = [
  { id: '3-axis', name: '3-axis CNC', adds: 'X, Y and Z', reached: 'It cuts a flat test part that measures within your target accuracy, again and again.' },
  { id: '4-axis', name: '4-axis CNC', adds: 'A rotary axis', reached: 'It machines four sides of a part in one clamping and cuts a helical groove.' },
  { id: '5-axis', name: '5-axis CNC', adds: 'A tilting table: A and C together', reached: 'It cuts angled faces with the table locked, then a curved part with all five axes moving.' },
];

// What this product adds to each stage of the process (site/process.js):
//   status   'Ready' lessons and film exist · 'Written' lessons exist, film is scripted · 'Outline' not yet worked for this product
//   example  how the stage plays out for this machine      deeper  the page section that goes further
export const stageNotes = {
  '01': { status: 'Ready', example: 'A training institute wants students to cut real five-sided aluminium parts up to about 120 mm, on a machine that fits a lab bench. This brief is an illustration, not a researched need: write your own before anything else.' },
  '02': { status: 'Written', phases: [0], example: 'Parts up to a 120 mm cube. Aluminium, brass and plastics. Accuracy 0.05 mm. The cost target is not set yet, which is a real gap: without it you cannot choose between a ball screw and a cheaper one.' },
  '03': { status: 'Written', phases: [0], example: 'A gantry carries the spindle on three straight axes, and the part sits on a table that tilts and turns, because a small part is easier to tilt than a spindle. The tilting table is the biggest risk, so it comes last: 3-axis, then 4-axis, then 5-axis.' },
  '04': { status: 'Written', phases: [1, 2], example: 'Everything is sized from the hardest cut. For this machine that gives 69 N at the tool, a stiffness of 6.9 N/µm, 16 mm screws with a 5 mm lead, and 320 steps per millimetre. The working is in the worked example.' },
  '05': { status: 'Written', phases: [3, 4, 5], example: 'The electrics are proven on a bench before any frame exists. Then the machine comes alive one piece at a time: power, one motor, one axis, all three, and only then the spindle.' },
  '06': { status: 'Written', phases: [6, 7, 8, 9], example: 'The first program cuts a square, a circle and a diamond, one shape for each kind of error. For five axes the deciding test is holding the tool tip on a ball while the table tilts and turns.' },
  '07': { status: 'Outline', example: 'For one machine, this stage is your build log turned into drawings, a costed parts list and an acceptance test, so that a second machine can be built without you. It is not worked in detail here yet.' },
  '08': { status: 'Outline', example: 'Before anyone else uses it: guards and stops tested, a short manual, and training. Training institutes and small tool rooms are the likely first users, which is an assumption and not research.' },
};

// The manual: every method step (see `guide`), placed in the order you would actually do it.
// A phase is one sitting of work with one outcome. steps are '<subsystem>.<index into guide[subsystem].steps>'.
// practise names sandbox benches to try first: [bench index, bench name]. buy is what must be in hand before the phase starts.
export const manual = [
  { ms: '3-axis', title: 'Decide what it must do', aim: 'Fix the part size, the materials, the accuracy and the cost, and commit now to a layout that can grow to five axes.',
    practise: [[0, 'The cut']], steps: ['M1.0', 'M1.1', 'M2.0', 'M5.0', 'M6.0', 'S1.0'],
    done: 'You have one page of numbers, each with a test beside it, and a test part modelled for every milestone.' },
  { ms: '3-axis', title: 'Design the mechanics', aim: 'Turn the force of the cut into a frame, three axes and a spindle, in CAD, with space left for the tilting table.',
    practise: [[1, 'Stiffness'], [2, 'Motion']], steps: ['M1.2', 'M2.1', 'M2.2', 'M4.0', 'M4.1', 'M5.1', 'M6.1'],
    done: 'The predicted bending is inside your budget, and every axis has a torque and a speed to hand to the electrical design.' },
  { ms: '3-axis', title: 'Design the electrics', aim: 'Plan power, drives, controller, switches and the safety circuit on paper, counting inputs and outputs for five axes from the start.',
    steps: ['E1.0', 'E1.1', 'E2.0', 'E3.0', 'E4.0', 'E4.1', 'E4.2', 'E5.0', 'E6.0', 'E6.1', 'E7.0'],
    done: 'You have a power budget, a wiring diagram and a pin map, and the stop circuit works without any software.' },
  { ms: '3-axis', title: 'Prove the electrics on a bench', aim: 'Make every motor turn on command on a table, before any frame exists. Faults found here cost minutes, not days.',
    buy: 'Controller PC and interface card, drives, motors and power supplies.', steps: ['S4.0', 'S4.1', 'E1.2', 'E2.1'],
    done: 'Each axis motor runs a test program from the control software, at the speed and torque the design asked for.' },
  { ms: '3-axis', title: 'Build the machine', aim: 'Assemble the frame, align the axes, mount the spindle and wire the cabinet. Measure as you go, because a crooked rail cannot be fixed in software.',
    buy: 'Frame material, rails, ball screws, spindle and its drive, vise, switches and cabinet parts.', steps: ['M1.3', 'M2.3', 'M4.2', 'M4.3', 'M5.2', 'E7.1', 'E7.2', 'E3.1', 'E5.1'],
    done: 'The frame is as stiff as predicted, the axes are square, and every wire has been checked before power went on.' },
  { ms: '3-axis', title: 'Teach the controller the machine', aim: 'Enter what the controller needs to know: steps per millimetre, limits, speeds and homing. Then prove each number by measuring.',
    practise: [[3, 'Control']], steps: ['S5.0', 'S5.1', 'S5.2', 'S5.3', 'E2.2', 'E5.2', 'E3.2', 'E6.2', 'M6.2'],
    done: 'A commanded millimetre is a measured millimetre, homing lands in the same place every time, and every stop works with the software frozen.' },
  { ms: '3-axis', title: 'Cut, measure, correct', aim: 'Set up the path from drawing to G-code, cut the test pattern, and trace each error back to its cause.',
    practise: [[4, 'Test cut']], steps: ['S2.0', 'S2.1', 'S2.2', 'S3.0', 'S3.1', 'S3.2', 'M2.4', 'S7.0'],
    done: 'The flat test part measures inside your target accuracy, again and again. That is the 3-axis milestone.' },
  { ms: '4-axis', title: 'Add the rotary axis', aim: 'Fit an axis that turns the part about X, tell the controller about it, and prove it indexes accurately.',
    buy: 'A rotary axis with its motor and drive, or the reducer and parts to make one.', steps: ['M3.0', 'M3.1', 'M3.2', 'M3.3', 'S4.2'],
    done: 'It machines four sides of a part in one clamping and cuts a helical groove. That is the 4-axis milestone.' },
  { ms: '5-axis', title: 'Fit the tilting table', aim: 'Replace the single rotary axis with a table that tilts and turns, switch the controller to its kinematics, and simulate every program first.',
    buy: 'A tilting rotary table, or the parts to make one.', steps: ['M3.4', 'M3.5', 'S4.3', 'S6.0', 'S6.1', 'S6.2'],
    done: 'It cuts angled faces with the table locked at each angle, and the simulation catches a deliberate collision.' },
  { ms: '5-axis', title: 'Find the pivot, then move all five', aim: 'Measure where the table really pivots, give that to the controller, and only then let all five axes move together.',
    practise: [[5, 'Five axes']], steps: ['S7.1', 'S7.2', 'S7.3', 'S7.4'],
    done: 'The tool tip stays on a ball while the table tilts and turns, and a curved part measures inside your target. That is the 5-axis milestone.' },
];


// Films: one idea each, about a minute, in reel and landscape. status 'Made' or 'Scripted'.
// A shot is [seconds, what we see, words on screen, narration].
export const films = [
  { id: 'axes', stage: '01', status: 'Made', title: '3, 4 and 5 axes', idea: 'Each added axis lets the cutter reach more of the part without re-clamping it.', shots: [
    ['0–4', 'The finished 5-axis machine cutting a dome.', '3-axis vs 4-axis vs 5-axis CNC', 'Three, four and five axis CNC. Here is the difference.'],
    ['4–20', 'A 3-axis machine assembles. X, Y and Z move in turn. A pocket is cut. The sides of the block light up.', '3-AXIS · X Y Z', 'A spindle on three straight slides. The tool only ever points straight down. To reach another side, you flip the part.'],
    ['20–36', 'A rotary axis replaces the vise. The part indexes, then turns while X feeds.', '4-AXIS · + A', 'Add a rotary axis and the part can turn. Four sides in one clamping, or a helix.'],
    ['36–52', 'A tilting table arrives. Angled holes, then a spiral over a dome.', '5-AXIS · + A + C', 'A tilting table that also spins. Tilt, lock and cut, or move all five at once.'],
    ['52–60', 'The machine on its turntable beside a three-row comparison.', 'Each new axis removes setups', 'Each new axis removes setups.'],
  ] },
  { id: 'process', stage: '00', status: 'Scripted', title: 'From idea to production', idea: 'A product is reached through eight stages, each answering one question.', shots: [
    ['0–5', 'A dark stage and an empty turntable.', 'From idea to production', 'Every machine starts as a sentence. Here is how a sentence becomes a product.'],
    ['5–12', 'A one-page brief slides in. One line, the user’s need, lights up.', 'IDEA · who needs it', 'First, the idea: who needs this, and for what job.'],
    ['12–19', 'The brief folds into a table of numbers, each with a unit.', 'REQUIREMENTS · in numbers', 'Then requirements: the same wish, written as numbers that can be tested.'],
    ['19–26', 'Three layout sketches appear. Two fade, one stays.', 'CONCEPT · choose the layout', 'A concept: several layouts drawn, one chosen, with reasons.'],
    ['26–34', 'The chosen outline fills in, in three coloured layers.', 'DESIGN · by principle', 'Design: every part sized by principle and calculation, and three systems made to fit.'],
    ['34–42', 'Parts fly in and seat. One motor turns, then an axis moves.', 'PROTOTYPE · one piece at a time', 'A prototype, brought to life one piece at a time.'],
    ['42–49', 'A test part is cut and measured. Ticks appear against the requirements table.', 'TEST · measure, then correct', 'Tests against the requirements. Measure, correct, repeat.'],
    ['49–55', 'The one machine becomes a row of five.', 'PRODUCTION · again and again', 'Then production: made again and again, by other people.'],
    ['55–60', 'One machine in a workshop, a manual beside it.', 'PRODUCT', 'And a product: something a customer can buy, use and get help with.'],
  ] },
  { id: 'requirements', stage: '02', status: 'Scripted', title: 'Turning a wish into numbers', idea: 'A requirement is a number with a test. Anything else is a hope.', shots: [
    ['0–6', 'Three words float over an outline of a machine.', 'accurate · affordable · compact', 'A machine that is accurate, affordable and compact. Everyone wants that. Nobody can build it.'],
    ['6–16', '"Accurate" turns into a dimensioned part with a tolerance callout.', '±0.05 mm on a 100 mm part', 'Because "accurate" is not a requirement. Within fifty microns on a hundred millimetre part is.'],
    ['16–26', 'Beside the number, the same part sits under an indicator.', 'Every number has a test', 'And every number comes with a test. If you cannot say how you would check it, it is only a hope.'],
    ['26–38', 'Three sliders: accuracy, size, cost. Pushing one drags the others.', 'They pull against each other', 'Requirements pull against each other. More accuracy costs money. More size costs stiffness.'],
    ['38–50', 'A table sorts into two columns. A few rows lock.', 'MUST · SHOULD', 'So choose a few musts, and let the rest give way.'],
    ['50–60', 'The table feeds an arrow into the outline of the machine.', 'Everything is checked against this', 'Everything that follows is checked against this table.'],
  ] },
  { id: 'layout', stage: '03', status: 'Scripted', title: 'Choosing the layout', idea: 'The big arrangement matters more than any detail, so draw several and choose with reasons.', shots: [
    ['0–8', 'Three small machine outlines side by side.', 'Same requirements, different machines', 'The same requirements can be met by very different machines.'],
    ['8–20', 'Two outlines animate: in one the tool travels, in the other the table does. The moving mass glows.', 'WHAT MOVES?', 'Ask what moves. Move the tool, and the frame must reach over the work. Move the work, and the table carries the load.'],
    ['20–34', 'The same part is cut twice: once by a tilting spindle, once on a tilting table.', 'Tilt the tool, or tilt the part', 'For the two extra axes: tilt the tool, or tilt the part. A small part is easier to tilt than a spindle.'],
    ['34–46', 'A three-row table compares the layouts. One column lights up.', 'Compare on what matters', 'Compare them on the few things that matter, and write down why you chose.'],
    ['46–60', 'The chosen layout. A flag marks the tilting table. Three milestones appear beneath.', 'Biggest risk · simplest first version', 'Then name what could sink it, and plan the simplest version that works first.'],
  ] },
  { id: 'systems', stage: '04', status: 'Scripted', title: 'The three systems', idea: 'Software decides, electronics drive, mechanics move, and they meet at the motors.', shots: [
    ['0–6', 'The machine on its turntable separates into three coloured layers.', 'Three systems', 'A CNC machine is three systems that meet at the motors.'],
    ['6–18', 'A 3D part becomes toolpath lines, then scrolling lines of code.', 'SOFTWARE · decides', 'Software decides. A shape becomes a path, and the path becomes a list of moves.'],
    ['18–30', 'Inside the cabinet: pulses leave the controller, a drive turns them into a glowing current to a motor.', 'ELECTRICAL · drives', 'Electronics drive. Each move becomes pulses, and each pulse becomes current in a motor.'],
    ['30–42', 'The motor turns a screw, a slide moves, the tool cuts.', 'MECHANICAL · moves', 'Mechanics move. The motor turns a screw, the screw moves a slide, and the tool cuts.'],
    ['42–52', 'A signal travels back from a switch. An emergency stop cuts the power line, bypassing the PC.', 'Signals return · safety is wired', 'Signals come back the other way. And one circuit can stop everything without asking the software.'],
    ['52–60', 'The layers close up. Twenty small labels pulse once.', '3 systems · 20 subsystems', 'Three systems, twenty subsystems, and the joins between them.'],
  ] },
  { id: 'stiffness', stage: '04', status: 'Scripted', title: 'Why stiffness decides accuracy', idea: 'Everything between tool and part is a spring, and the softest one sets the error.', shots: [
    ['0–8', 'A close view of the cutter in metal. A force arrow appears.', 'The cut pushes back', 'When the cutter pushes on the metal, the metal pushes back.'],
    ['8–20', 'The machine redraws as a chain of springs. It bends, with the movement exaggerated and labelled so.', 'Bending shown ×1000', 'Everything between the tool and the part is a spring. Tool, spindle, slides, frame, table.'],
    ['20–32', 'One spring is soft and stretches most. A strong one is doubled, and nothing changes.', 'The softest link', 'The softest spring does almost all the bending. Stiffening a strong one changes nothing.'],
    ['32–44', 'A bar labelled with the accuracy target splits into slices.', 'THE ERROR BUDGET', 'So the accuracy target is shared out like a budget. Bending gets only one slice.'],
    ['44–54', 'A short tool and a long tool tilt by the same angle. The long one misses by more.', 'Tilt × distance', 'And distance makes it worse. A small tilt at the rail is a large error at the tool.'],
    ['54–60', 'The question alone on screen.', 'Which link is the softest?', 'For any machine, ask: which link is the softest?'],
  ] },
  { id: 'bringup', stage: '05', status: 'Scripted', title: 'Build one thing at a time', idea: 'Add one unknown at a time, so a fault can only be in the newest piece.', shots: [
    ['0–8', 'A fully assembled machine is switched on. Nothing moves. Question marks appear all over it.', 'Where is the fault?', 'Assemble everything, switch on, and nothing moves. Where is the fault? Anywhere.'],
    ['8–20', 'Rewind to a bench: one supply, one controller, one motor turning.', 'Bench first', 'So start on the bench. Power. Then one motor. Now a fault can only be in one place.'],
    ['20–32', 'Frame and three axes. The square, circle and diamond test pattern is cut.', 'MILESTONE 1 · 3-AXIS', 'Then a three-axis machine, proven by a test cut.'],
    ['32–42', 'A rotary axis is added and cuts a helix.', 'MILESTONE 2 · 4-AXIS', 'Add one rotary axis, and prove that.'],
    ['42–52', 'The tilting table is fitted.', 'MILESTONE 3 · 5-AXIS', 'Then the tilting table.'],
    ['52–60', 'Pages of a build log stack up.', 'Write down every change', 'And write down every change. Each one is a fact about the design.'],
  ] },
  { id: 'target', stage: '06', status: 'Scripted', title: 'How five axes stay on target', idea: 'When the table moves the part, the straight axes must chase it, which only works if the pivot is measured.', shots: [
    ['0–8', 'The tool tip rests on a small ball fixed to the table.', 'One point', 'Put the tool tip on one point of the part.'],
    ['8–20', 'The table tilts. The ball swings away along an arc. The tool stays where it was.', 'The part moves away', 'Now tilt the table. The point swings away, and the tool is left behind.'],
    ['20–32', 'Again, but X, Y and Z move together and the tip stays on the ball.', 'The straight axes chase it', 'So the controller moves the three straight axes to chase it. The tip stays on the point.'],
    ['32–44', 'A ghost pivot appears slightly off the real one. The tip now circles the ball.', 'Pivot wrong → tip wanders', 'But only if it knows where the pivot really is. A small error there, and the tip wanders.'],
    ['44–54', 'An indicator touches the ball. The table rotates, the reading swings, an offset is entered, the reading settles.', 'Measure, then correct', 'So we measure. Indicate a ball, rotate, see how far it seems to move, and correct.'],
    ['54–60', 'The tip holds still on the ball through a full sweep.', 'Accuracy is knowing the errors', 'Accuracy comes from knowing the errors, not from having none.'],
  ] },
  { id: 'production', stage: '07', status: 'Scripted', title: 'From one machine to many', idea: 'A product is something other people can build repeatedly and that still passes its test.', shots: [
    ['0–8', 'One finished machine, with a shim visible under a rail.', 'One that works is a prototype', 'One machine that works is a prototype.'],
    ['8–20', 'Five machines in a row, each slightly different, the differences exaggerated.', 'What varied?', 'Build five, and they differ. What varied is what production must control.'],
    ['20–32', 'A part with a tolerance band. The band narrows and a cost marker climbs.', 'Tolerances cost money', 'Tolerances are how you control it, and tight ones cost money. Tighten only where the error budget needs it.'],
    ['32–44', 'A part that fits only one way drops into place. Fasteners reduce from eight to four.', 'Fits one way', 'Design parts that fit one way, and steps anyone can repeat.'],
    ['44–54', 'Check marks appear at points along an assembly line, not only at the end.', 'Check where it is made', 'Check quality where it is made, not at the end.'],
    ['54–60', 'Different hands build a batch. Each machine passes the test pattern.', 'Built by someone else, and it passes', 'It is a product when someone else can build it, and it passes.'],
  ] },
];

export const subsystems = [
  { id: 'M1', system: 'mechanical', name: 'Frame and bed', job: 'Carry every other part without flexing', question: 'How stiff is stiff enough for the target accuracy' },
  { id: 'M2', system: 'mechanical', name: 'Linear axes X, Y, Z', job: 'Straight, repeatable motion', question: 'Screw lead and rail size for the load and speed' },
  { id: 'M3', from: '4-axis', system: 'mechanical', name: 'Rotary axes A, C', job: 'Tilt and spin the part under the tool', question: 'Which reducer gives low backlash at an affordable price' },
  { id: 'M4', system: 'mechanical', name: 'Spindle and tool holding', job: 'Spin the cutter true', question: 'Power, speed range and acceptable runout' },
  { id: 'M5', system: 'mechanical', name: 'Workholding', job: 'Fix the part to the platter', question: 'Clearance when the table tilts' },
  { id: 'M6', system: 'mechanical', name: 'Enclosure and chips', job: 'Keep chips in and hands out', question: 'How much guarding the safety case needs' },
  { id: 'E1', system: 'electrical', name: 'Power', job: 'Turn mains into the voltages needed', question: 'Total power with everything running' },
  { id: 'E2', system: 'electrical', name: 'Axis drives and motors', job: 'Turn step commands into torque', question: 'Torque and speed needed on each axis' },
  { id: 'E3', system: 'electrical', name: 'Spindle drive', job: 'Set spindle speed and direction', question: 'Match to the spindle chosen' },
  { id: 'E4', system: 'electrical', name: 'Controller hardware', job: 'Run the control software, make the pulses', question: 'How many inputs and outputs in total' },
  { id: 'E5', system: 'electrical', name: 'Sensing', job: 'Tell the controller where the machine is', question: 'How repeatably each axis homes' },
  { id: 'E6', system: 'electrical', name: 'Safety circuit', job: 'Remove power when something goes wrong', question: 'Which faults must cut power directly' },
  { id: 'E7', system: 'electrical', name: 'Cabinet and wiring', job: 'Keep it reliable and serviceable', question: 'Keeping motor power away from signals' },
  { id: 'S1', system: 'software', name: 'CAD', job: 'Define the part to be made', question: 'The builder’s input, not a machine choice' },
  { id: 'S2', system: 'software', name: 'CAM', job: 'Plan the cutter’s path', question: 'Which tool gives 5-axis paths at an acceptable cost' },
  { id: 'S3', system: 'software', name: 'Post-processor', job: 'Translate toolpaths into this machine’s G-code', question: 'Does a ready post exist for this layout' },
  { id: 'S4', system: 'software', name: 'Motion control', job: 'Plan motion, solve the 5-axis maths', question: 'Real-time performance on the chosen PC' },
  { id: 'S5', system: 'software', name: 'Machine configuration', job: 'Describe this machine to the software', question: 'Every value comes from the other two systems' },
  { id: 'S6', from: '5-axis', system: 'software', name: 'Simulation', job: 'Catch collisions before cutting', question: 'How faithfully it models table and fixture' },
  { id: 'S7', from: '5-axis', system: 'software', name: 'Calibration data', job: 'Correct for the real machine’s errors', question: 'Measuring the rotary pivot with simple tools' },
];

export const concepts = [
  { area: 'How machining works', why: 'Cutting forces set how stiff and powerful the machine must be', course: 'Metal Cutting and Machine Tools', by: 'IIT Kharagpur', url: 'https://onlinecourses.nptel.ac.in/noc25_me92/preview' },
  { area: 'CNC fundamentals', why: 'Axes, interpolation, open and closed loop control, part programming', course: 'Computer Numerical Control of Machine Tools and Processes', by: 'IIT Kharagpur', url: 'https://nptel.ac.in/courses/112105211' },
  { area: 'CNC system components', why: 'Electrical and mechanical parts, tooling, workholding, CAD/CAM', course: 'Computer Numerical Control of Machine Tools', by: 'NPTEL', url: 'https://archive.nptel.ac.in/courses/112/102/112102103' },
  { area: 'Machine elements', why: 'Sizing screws, bearings, bolted joints and shafts', course: 'Design of Machine Elements I', by: 'IIT Kharagpur', url: 'https://nptel.ac.in/courses/112105124' },
  { area: 'Mechatronics', why: 'Sensors, actuators and controllers working as one system', course: 'Design of Mechatronic Systems', by: 'IIT Bombay', url: 'https://onlinecourses.nptel.ac.in/noc24_me120/preview' },
  { area: 'Manufacturing automation', why: 'Drives, CNC and robotics in context', course: 'Mechatronics and Manufacturing Automation', by: 'IIT Guwahati', url: 'https://archive.nptel.ac.in/content/syllabus_pdf/112103174.pdf' },
  { area: 'Motors and drives', why: 'Choosing steppers or servos and their drivers' },
  { area: 'Embedded systems and control', why: 'What the motion controller is doing' },
  { area: 'Multi-axis kinematics', why: 'The maths that makes 5-axis motion land where intended' },
];

// [title, detail, milestone id]
export const buildOrder = [
  ['Requirements and layout', 'Fix size, materials to cut, accuracy and cost. Decide now that the machine will grow to five axes.', '3-axis'],
  ['Mechanical design in CAD', 'Frame, linear axes and spindle, with motors sized and space reserved for the rotary axes.', '3-axis'],
  ['Electrical design on paper', 'Power budget, wiring diagram, and inputs and outputs counted for five axes.', '3-axis'],
  ['Bench test of the electrics', 'Controller, drives and motors moving on a table before any frame exists.', '3-axis'],
  ['Build and prove the 3-axis machine', 'Assemble, configure, cut test parts, and repeat until accuracy holds.', '3-axis'],
  ['Add the rotary axis', 'Fit and home A. Index to four sides, then cut a helical groove.', '4-axis'],
  ['Fit the tilting table', 'Add the trunnion, measure the pivot, and cut angled faces with the table locked.', '5-axis'],
  ['Simultaneous 5-axis', 'Enable tool-centre-point control and cut a curved part.', '5-axis'],
];

// Open problems for people pushing the limits. Starting points for research, not a survey of the field.
export const frontiers = [
  { sub: 'M3', problem: 'Low-backlash rotary drives at low cost', why: 'The tilting table sets the accuracy of the whole machine, and precision reducers dominate its cost.' },
  { sub: 'M1', problem: 'Stiff, well-damped frames without heavy castings', why: 'Stiffness and damping limit how hard and how accurately a small machine can cut.' },
  { sub: 'S2', problem: 'Open 5-axis CAM', why: 'Free tools for simultaneous 5-axis toolpaths are limited, which keeps small builders on indexed work.' },
  { sub: 'S7', problem: 'Calibration with simple instruments', why: 'Finding the rotary pivot and correcting geometric error normally needs costly measuring equipment.' },
  { sub: 'E2', problem: 'Closed-loop control on low-cost hardware', why: 'Tighter position feedback would let cheaper motors and screws hold accuracy.' },
  { sub: 'S4', problem: 'Compensating for heat and wear in software', why: 'A machine grows as it warms up. Modelling that is cheaper than preventing it in metal.' },
];

// plain-language meanings for words the course uses before it teaches them
export const glossary = [
  ['Axis', 'One independent direction the machine can move. X, Y and Z are straight lines; A and C are rotations.'],
  ['Setup', 'One clamping of the part. Unclamp and turn it, and that is a new setup.'],
  ['Spindle', 'The motor that spins the cutter.'],
  ['Trunnion', 'A cradle that tilts the table, the way a camping pot swings between two supports.'],
  ['G-code', 'The list of move instructions the machine reads, one line at a time.'],
  ['CAM', 'Software that works out the cutter\u2019s path from a 3D model of the part.'],
];

// design and build tools per job. Candidates, not decisions.
export const tools = [
  { job: 'Design the machine', type: 'Mechanical CAD', candidates: ['FreeCAD', 'Fusion', 'SolidWorks'] },
  { job: 'Check stiffness', type: 'Structural analysis', candidates: ['FreeCAD FEM', 'Fusion simulation'] },
  { job: 'Design the electronics', type: 'Schematic and PCB tool', candidates: ['KiCad'] },
  { job: 'Plan the wiring', type: 'Wiring diagram tool', candidates: ['KiCad schematic', 'QElectroTech'] },
  { job: 'Plan the cuts', type: 'CAM', candidates: ['FreeCAD CAM', 'Fusion'] },
  { job: 'Run the machine', type: 'Motion control software', candidates: ['LinuxCNC'] },
  { job: 'Check before cutting', type: 'G-code simulation', candidates: ['Built into most CAM tools'] },
  { job: 'Measure the result', type: 'Metrology', candidates: ['Dial indicator', 'Test bar', 'Touch probe'] },
];

// section copy that is specific to this product
export const copy = {
  primer: { eyebrow: 'Module 01 · Start here', title: 'An axis is one direction the machine can move the cutter relative to the part.',
    lede: 'More axes let the cutter reach more of the part without a person unclamping and turning it. Each re-clamping is called a setup, and every setup costs time and accuracy.' },
  systems: { title: 'Software decides, electronics drive, mechanics move.',
    flow: 'Commands flow down: software produces motion commands, electronics turn them into motor current and spindle power, and mechanics turn those into cutting. Switch signals flow back up, and the safety circuit can cut drive power without asking the software.' },
  build: { title: 'Build a 3-axis machine first. Then add the axes.',
    lede: 'The systems are designed together but brought up one at a time, so a fault can only be in the newest piece. It is the same order as the film.' },
  caution: 'The machine shown is an illustration, not a validated design. Sizes and specs are typical values. Do not build from it yet: the reference design, wiring and safety guidance still have to be engineered and reviewed by qualified people. Mains wiring and machine tools can cause serious injury.',
};

// Interfaces: where two or more subsystems meet. Each is a contract both sides must agree on.
export const interfaces = [
  { between: ['M2', 'M3', 'E2'], crosses: 'Torque through a coupling or reducer', agree: 'Motor frame size, shaft size, torque and speed per axis' },
  { between: ['M4', 'E3'], crosses: 'Power to the spindle', agree: 'Voltage, power, speed range, cooling' },
  { between: ['M2', 'M3', 'E5'], crosses: 'Switch positions', agree: 'Where each home switch mounts and what triggers it' },
  { between: ['E2', 'E4'], crosses: 'Step, direction and fault signals', agree: 'Signal voltage, pulse rate, connector pinout' },
  { between: ['E5', 'E6', 'E4'], crosses: 'Switch and safety inputs', agree: 'Number of inputs, wiring logic, what the software sees after an emergency stop' },
  { between: ['E4', 'S5'], crosses: 'Pin mapping', agree: 'Which physical pin is which axis, switch or relay' },
  { between: ['M2', 'M3', 'S5'], crosses: 'Motion scaling', agree: 'Screw lead and reducer ratio, giving steps per millimetre and per degree' },
  { between: ['M3', 'S7'], crosses: 'Geometry of the rotary axes', agree: 'The measured position of the A and C pivot relative to the spindle' },
  { between: ['S3', 'S4'], crosses: 'G-code dialect', agree: 'Axis names, rotation directions, tool-centre-point commands' },
  { between: ['M5', 'M6', 'S6'], crosses: 'Collision envelope', agree: 'The real shapes of fixture, table and guarding' },
];

// Check-yourself questions, keyed by the page section they follow. answer is the index of the right option.
export const checks = {
  start: { module: '01', questions: [
    { q: 'On a 3-axis machine, which way does the tool point?', options: ['Always straight down', 'Toward whichever face is being cut', 'It tilts as the part turns'], answer: 0, why: 'X, Y and Z are all straight-line moves, so the tool never tilts.' },
    { q: 'What is a setup?', options: ['One pass of the cutter', 'One clamping of the part', 'One axis being homed'], answer: 1, why: 'Unclamp the part and turn it, and that is a new setup. Each one costs time and accuracy.' },
    { q: 'What does the A axis add on the 4-axis machine in the film?', options: ['A second spindle', 'A tilt of the tool', 'Rotation of the part about the X direction'], answer: 2, why: 'The part turns like a spit, so the tool can reach four sides or wrap a path around it.' },
    { q: 'What does 3+2 machining mean?', options: ['Tilt and lock the rotary axes, then cut with the three linear axes', 'Three roughing passes and two finishing passes', 'Three axes on the tool and two spare'], answer: 0, why: 'The table is positioned and held still, so the cut itself is an ordinary 3-axis cut.' },
    { q: 'Why add axes at all?', options: ['To make the spindle faster', 'To reach more of the part without re-clamping it', 'To cut harder materials'], answer: 1, why: 'Fewer setups means less time and less accumulated error.' },
  ] },
  systems: { module: '04', questions: [
    { q: 'Which system turns motion commands into motor current?', options: ['Mechanical', 'Electrical', 'Software'], answer: 1, why: 'The drives take step commands from the controller and set the current in each motor.' },
    { q: 'Where is the 5-axis maths solved?', options: ['In the motion control software', 'In the motor drives', 'In the CAD model'], answer: 0, why: 'The controller works out how every axis must move so the tool tip lands where intended.' },
    { q: 'What must be able to cut drive power without asking the software?', options: ['The post-processor', 'The power supply', 'The safety circuit'], answer: 2, why: 'An emergency stop has to work even if the software has frozen.' },
    { q: 'Which subsystem is not needed until the 4-axis milestone?', options: ['Frame and bed', 'Rotary axes', 'Controller hardware'], answer: 1, why: 'A 3-axis machine has no rotary axes, though it should leave room for them.' },
  ] },
};

// Narration for the film.
export const narration = [
  // [seconds into the film, line]. renderer/tools/narrate.py records these into the film's soundtrack and reports
  // any line too long for its slot. Start a line where its caption appears (see the headers in film.js).
  [0.3, 'Three, four and five axis CNC: the difference.'],
  [4.4, 'A three axis machine is a spindle on three straight slides.'],
  [9.6, 'X, left and right. Y, front to back. Z, up and down.'],
  [14.5, 'The tool only ever points straight down.'],
  [18.2, 'For another side, you flip the part.'],
  [20.8, 'Add a rotary axis, A, and the part turns.'],
  [24.3, 'Turn, lock, and cut. Four sides in one clamping.'],
  [28.7, 'Or let A turn while X feeds, and cut a helix.'],
  [34.5, 'But the tool cannot tilt.'],
  [36.8, 'Five axis adds a table that tilts and spins.'],
  [40.8, 'Tilt, lock, then cut. Angled holes in one setup.'],
  [45.5, 'Or move all five at once, and the tool stays square to a curved surface.'],
  [52.5, 'Each new axis removes setups, and reaches more of the part.'],
];

// Step-by-step guide: for each subsystem, what you need first and the steps to take.
// A step is [do, you produce, it passes when, milestone?]. This is a method, not a validated design:
// it tells you what to decide, calculate and test, not what sizes to use.
export const guide = {
  M1: { needs: 'The largest part you will cut, the materials, and your target accuracy.', steps: [
    ['Estimate the cutting force for the hardest cut you plan to make.', 'A force figure, with the tool, material and depth of cut it comes from.', 'The figure is calculated from a stated cut, not guessed.'],
    ['Set a deflection budget: how far the tool may move under that force.', 'A stiffness target for the whole machine.', 'The allowed deflection is clearly smaller than your target accuracy.'],
    ['Lay out the frame in CAD and predict its deflection by calculation or analysis.', 'A frame model with a predicted deflection, and space reserved for the rotary table.', 'Predicted deflection is inside the budget.'],
    ['Build the frame, then push on the spindle with a known force and read a dial indicator.', 'A measured stiffness.', 'It is close to the prediction. If not, find the joint that is moving.'],
  ] },
  M2: { needs: 'The frame layout, the moving masses, and the cutting force from M1.', steps: [
    ['Choose travel, top speed and resolution for X, Y and Z.', 'A table of travel, speed and resolution per axis.', 'The travels cover the work envelope with clearance at both ends.'],
    ['Size the rail and screw for each axis: load, lead and critical speed.', 'A rail size and a screw diameter and lead per axis.', 'Life and critical-speed checks pass with margin.'],
    ['Calculate the motor torque each axis needs: cutting force, acceleration and friction.', 'Torque and speed per axis, handed to E2.', 'Z includes the weight it has to lift.'],
    ['Mount the rails and align them parallel and square.', 'Three aligned axes.', 'An indicator swept along each travel stays inside your tolerance, and each axis moves by hand with no tight spots.'],
    ['Measure backlash and repeatability on each axis.', 'Backlash and repeatability figures.', 'Both are inside the budget from M1.'],
  ] },
  M3: { needs: 'Part size and weight, the tilt range you want, and your accuracy target.', steps: [
    ['Decide whether to buy or design the rotary axes, and write down load, torque and range.', 'A specification for A and for C.', 'It states the heaviest part and the furthest it sits from each axis.', '4-axis'],
    ['Choose the reducer and check its backlash and stiffness.', 'A reducer choice with a stated backlash.', 'Backlash, converted to distance at the edge of the part, is inside your budget.', '4-axis'],
    ['Check clearance through the full range of motion in CAD.', 'A swept-volume check.', 'Nothing touches the spindle, frame or fixture at any angle.', '4-axis'],
    ['Fit the A axis and align it parallel to X.', 'A working 4-axis machine.', 'An indicator run along a test bar in the chuck stays inside tolerance.', '4-axis'],
    ['Fit the tilting table and align C square to the table at zero tilt.', 'A working A and C table.', 'An indicator swept on the platter reads the same all the way round.', '5-axis'],
    ['Measure rotary repeatability and backlash with an indicator at a known radius.', 'Figures for A and C.', 'Both are inside the budget.', '5-axis'],
  ] },
  M4: { needs: 'The materials and tool sizes you plan to use.', steps: [
    ['Choose spindle power and speed range from the cuts you plan.', 'A spindle specification, handed to E3.', 'It covers your smallest tool at its right speed and your heaviest cut at its right power.'],
    ['Choose how tools are held.', 'A collet or holder system and a runout limit.', 'The runout limit is stated as a number.'],
    ['Mount the spindle and tram it square to the table.', 'A trammed spindle.', 'An indicator swept in a circle on the table reads the same all the way round, within tolerance.'],
    ['Measure runout at the tool.', 'A runout figure.', 'It is inside the limit you set.'],
  ] },
  M5: { needs: 'The parts you will hold and the faces you need to reach.', steps: [
    ['List the parts and the faces to be cut at each milestone.', 'A workholding list.', 'Every face is reachable in the setups you have planned.'],
    ['Choose a vise, chuck or fixture plate, and check it clears the table when tilted.', 'A workholding choice.', 'It fits inside the swept-volume check from M3.'],
    ['Clamp a part, push on it, and unclamp and re-clamp it.', 'A grip and repeatability check.', 'An indicator shows no movement under load, and the part returns to the same place.'],
  ] },
  M6: { needs: 'The frame layout and the list of hazards.', steps: [
    ['List the hazards: flying chips, broken tools, pinch points, coolant.', 'A hazard list.', 'Every hazard has a guard or a stop against it.'],
    ['Design the guards and door, and say which openings need an interlock.', 'A guarding design, handed to E6.', 'No moving part can be reached while it can move.'],
    ['With E6 complete, open the door while the machine moves slowly.', 'An interlock test.', 'Motion stops every time.'],
  ] },
  E1: { needs: 'The motor list from M2 and M3, and the spindle from M4.', steps: [
    ['List every load with its voltage and current.', 'A power budget.', 'Supplies are sized for peak load with margin, not for the average.'],
    ['Draw the power distribution: inlet, breaker, filter, supplies, and a fuse for each branch.', 'A power diagram.', 'Every conductor is protected by a fuse or breaker rated for it, and a qualified electrician has reviewed it.'],
    ['Build it and measure, first with nothing connected and then under load.', 'Measured voltages.', 'Voltages hold under load and earth continuity is confirmed.'],
  ] },
  E2: { needs: 'Torque and speed per axis from M2 and M3.', steps: [
    ['Choose motors and drives that give the torque needed at the speed needed.', 'A motor and drive for each axis.', 'The check uses torque at running speed, not holding torque.'],
    ['Bench test each axis: controller, drive and motor on a table.', 'Five motors that move on command.', 'Commanded steps match measured rotation, with no lost steps at top speed.'],
    ['On the machine, set current, microstepping and acceleration.', 'Settings, handed to S5.', 'Each axis runs its full travel at top speed many times without losing position.'],
  ] },
  E3: { needs: 'The spindle specification from M4.', steps: [
    ['Match the drive to the spindle.', 'A spindle drive choice.', 'Voltage, power and speed range all match the spindle.'],
    ['Wire it with shielded cable and set its parameters.', 'A running spindle.', 'It starts, stops and reverses on command from the controller.'],
    ['Compare commanded speed with measured speed, and time the stop.', 'A speed check and a stop time.', 'Speed is within tolerance, and a drive fault reaches the controller.'],
  ] },
  E4: { needs: 'The full list of signals from every other subsystem.', steps: [
    ['Count inputs and outputs: step and direction for five axes, switches, probe, emergency stop, spindle, coolant.', 'An input and output list.', 'There is spare capacity left.'],
    ['Choose the PC and interface card, and run the control software’s timing test.', 'A timing result.', 'It meets the requirement the control software states.'],
    ['Write the pin map.', 'A pin map, handed to S5.', 'Every signal has exactly one pin, and every used pin has a name.'],
  ] },
  E5: { needs: 'Axis travels from M2 and M3.', steps: [
    ['Choose the switch type and where each one mounts.', 'A switch plan.', 'Each axis has a home position and cannot run past its travel.'],
    ['Wire each switch and watch its input in the controller while you trip it by hand.', 'Verified inputs.', 'Every switch changes the right input, and a broken wire reads as tripped.'],
    ['Home each axis twenty times and measure where it lands.', 'A homing repeatability figure per axis.', 'The spread is well inside your accuracy target.'],
  ] },
  E6: { needs: 'The hazard list from M6.', steps: [
    ['For each hazard, decide which stop it needs.', 'A list of stop devices.', 'Every hazard maps to a stop.'],
    ['Design a hard-wired chain that removes drive and spindle power through a contactor.', 'A safety circuit diagram.', 'It works with the PC switched off, and a qualified person has reviewed it.'],
    ['Test every stop device with the machine moving slowly, then again with the software deliberately frozen.', 'A stop test record.', 'Power drops every time, in both cases.'],
  ] },
  E7: { needs: 'The power diagram, pin map and safety circuit.', steps: [
    ['Lay out the cabinet with power and signal wiring kept apart.', 'A cabinet layout.', 'Motor and mains cables never share a duct with signal cables.'],
    ['Wire to the diagrams and label both ends of every wire.', 'A wired cabinet.', 'Any wire can be traced from its label alone.'],
    ['Check continuity point to point before applying power, then run the spindle and watch the switch inputs.', 'A wiring test record.', 'No wrong connections, good earth bonding, and no false switch triggers with the spindle running.'],
  ] },
  S1: { needs: 'Nothing. This is where the software chain starts.', steps: [
    ['Model one test part for each milestone.', 'A flat part, a four-sided part with a helical groove, a five-sided cube and a curved part.', 'Each part uses the axes its milestone adds.'],
  ] },
  S2: { needs: 'The test part models, and your tools and stock.', steps: [
    ['Choose a CAM tool that can produce paths for your current milestone.', 'A CAM tool choice.', 'It can output the kind of motion that milestone needs.'],
    ['Describe the machine, tools, stock and fixture to it.', 'A machine setup in the CAM tool.', 'Travel limits and tool lengths match the real machine.'],
    ['Generate toolpaths for the test part and run the built-in simulation.', 'Simulated toolpaths.', 'No gouges and no collisions.'],
  ] },
  S3: { needs: 'The control software choice and the axis layout.', steps: [
    ['Find or write a post-processor for your controller and axis layout.', 'A post-processor.', 'It names the axes the way your controller does.'],
    ['Post a few simple, known moves and read the G-code by hand.', 'Checked G-code.', 'Axis names, directions and units are all right.'],
    ['Plot the G-code in a separate viewer.', 'A back-plot.', 'The plotted path matches the path the CAM tool showed.'],
  ] },
  S4: { needs: 'The controller hardware from E4.', steps: [
    ['Install the control software and run its timing test.', 'A working install.', 'Timing meets the software’s stated requirement.'],
    ['Start from a 3-axis configuration and run a test program in simulation.', 'A simulated run.', 'It finishes with no errors and no limit violations.'],
    ['Add the A axis to the configuration.', 'A 4-axis configuration.', 'A wrapped test program runs correctly in simulation.', '4-axis'],
    ['Switch to tilting-table kinematics and do a round-trip check.', 'A 5-axis configuration.', 'A known tool position converts to axis positions and back to the same position.', '5-axis'],
  ] },
  S5: { needs: 'Screw leads and ratios from M2 and M3, motor settings from E2, and the pin map from E4.', steps: [
    ['Enter the scaling for each axis.', 'Steps per millimetre and per degree.', 'Each value is calculated from the screw lead or reducer ratio, and written down with its working.'],
    ['Enter travel limits, top speeds and accelerations.', 'A complete axis configuration.', 'Soft limits stop each axis before it reaches a hard limit.'],
    ['Set up the homing sequence.', 'A homing routine.', 'The machine homes from any starting position without hitting anything.'],
    ['Command a known move on each axis and measure it.', 'A scaling check.', 'Measured distance matches commanded distance within tolerance.'],
  ] },
  S6: { needs: 'The CAD model of the machine, table and fixture.', steps: [
    ['Build a virtual model of the machine.', 'A machine simulation.', 'Its travels and pivot positions match the real machine.'],
    ['Give it a program with a deliberate collision.', 'A failed run, on purpose.', 'The simulation catches it. Until it has, a pass means nothing.'],
    ['Run every new program through it before the machine.', 'A habit.', 'No program reaches the machine unsimulated.', '5-axis'],
  ] },
  S7: { needs: 'An assembled, homing machine, a dial indicator and a precision ball or pin.', steps: [
    ['Measure the linear axes: squareness, straightness and backlash.', 'A geometry record.', 'Each figure is inside the budget, or is entered as a correction.', '3-axis'],
    ['Find the rotary pivot: indicate a ball on the table, rotate to several angles, and measure how far it appears to move.', 'Measured pivot offsets.', 'The offsets explain the movement you measured.', '5-axis'],
    ['Enter the offsets and repeat the measurement.', 'A corrected machine.', 'The ball now appears to stay still.', '5-axis'],
    ['Turn on tool-centre-point control and rotate A and C through their range while the tool tip is told to stay on the ball.', 'A combined error figure.', 'The indicator reading stays inside your accuracy target.', '5-axis'],
    ['Cut the test parts, measure them, and feed the errors back.', 'Measured test parts.', 'Each part is inside tolerance. Repeat until it is.', '5-axis'],
  ] },
};

// Design foundations: the ideas an engineer needs in order to design this machine, or to judge a design
// that a colleague, a supplier or an AI produced. Files can be generated; this understanding cannot.
// Each principle: the idea, why it matters, the trade-off it forces, the question to ask of any design,
// and the subsystems where it shows up.
export const foundations = [
  { system: 'mechanical', big: 'Stiffness and geometry decide accuracy. Strength almost never does.', principles: [
    { name: 'The stiffness chain', idea: 'Tool, spindle, slides, frame, table, fixture and part are springs in a row. The softest one sets how far the tool moves under load.',
      why: 'Stiffening a part that is already stiff changes nothing. All the gain is in the weakest link.', tradeoff: 'Stiffness costs mass, and mass costs motor torque and speed.',
      ask: 'Which link is the softest, and how stiff is it?', seen: ['M1', 'M2', 'M4'] },
    { name: 'The error budget', idea: 'The accuracy target is a fixed amount, shared out between bending, backlash, step size, geometry and heat.',
      why: 'Without a budget, every part is either over-built or guessed.', tradeoff: 'One share can only be tightened by paying for it somewhere else.',
      ask: 'What share of the error does this part get, and does it stay inside it?', seen: ['M1', 'S7'] },
    { name: 'Constrain each motion once', idea: 'A slide should be free in exactly one direction and held in the other five. Two supports doing the same job fight each other.',
      why: 'Over-constrained parts bind, wear, and move only when everything is aligned perfectly.', tradeoff: 'Extra supports add stiffness, but then alignment has to be far more precise.',
      ask: 'What stops this part moving in each direction, and is anything doing that job twice?', seen: ['M2', 'M3'] },
    { name: 'Small tilts become big errors at a distance', idea: 'A tiny angular error, multiplied by the distance to the cutting point, becomes a position error at the tool.',
      why: 'It is why a tall gantry or a long tool is less accurate than the same parts kept close together.', tradeoff: 'Reach and clearance pull the cut away from the rails. The tilting table needs exactly that clearance.',
      ask: 'How far is the cutting point from the rails and screw that position it?', seen: ['M1', 'M3', 'M4'] },
  ] },
  { system: 'electrical', big: 'Size for the worst moment, and fail safe.', principles: [
    { name: 'Torque falls as speed rises', idea: 'A stepper motor gives less and less torque the faster it turns. The torque printed on the label is at standstill.',
      why: 'A motor chosen on its label torque will stall or lose steps at running speed.', tradeoff: 'A higher supply voltage holds torque at speed, at the price of heat and cost.',
      ask: 'What torque does this motor give at the speed it will actually run, on the maker’s curve?', seen: ['E2'] },
    { name: 'Budget power for the peak', idea: 'Supplies are sized for the moment when every axis accelerates and the spindle is loaded, not for the average.',
      why: 'A supply that sags at the peak causes faults that look random and are very hard to find.', tradeoff: 'Margin costs money, space and heat.',
      ask: 'What is the largest total current, and when does it happen?', seen: ['E1', 'E3'] },
    { name: 'Keep power and signal apart', idea: 'Motor and spindle cables carry large, fast-switching currents that induce false signals in nearby wires.',
      why: 'Noise shows up as phantom limit trips and lost steps, usually only when the spindle runs.', tradeoff: 'A compact, tidy cabinet pushes the two kinds of wire together.',
      ask: 'Where do motor cables run beside signal cables, and what separates them?', seen: ['E5', 'E7'] },
    { name: 'Safety is wired, not coded', idea: 'An emergency stop removes power through hardware. A broken wire should read as "stop", not as "all clear".',
      why: 'Software can freeze. A safety function that depends on it is not a safety function.', tradeoff: 'More parts and more wiring, for something that should never be used.',
      ask: 'If the PC froze or a wire came off, would the machine stop?', seen: ['E6'] },
  ] },
  { system: 'software', big: 'The software is a model of the machine. It is only as right as that model.', principles: [
    { name: 'A chain of translations', idea: 'A shape becomes a toolpath, then G-code, then axis moves, then motor steps. Each stage has its own idea of where zero is and which way is positive.',
      why: 'Most software faults sit at the handovers: a sign, a unit or an axis name that differs between two stages.', tradeoff: 'More stages give more flexibility and more places to disagree.',
      ask: 'At which handover could units, directions or axis names differ?', seen: ['S2', 'S3', 'S4'] },
    { name: 'Kinematics: from where the tool should be to where the axes must go', idea: 'On a 3-axis machine the two are the same. Once the table rotates, the part moves under the tool, and the linear axes have to chase it.',
      why: 'The controller can only do this if it knows exactly where the rotary pivots are.', tradeoff: 'Indexed work (tilt, lock, cut) avoids most of the difficulty and gives up curved surfaces.',
      ask: 'Does a position survive the round trip to axis values and back?', seen: ['S4', 'S7'] },
    { name: 'Configuration is measurement', idea: 'Every number in the configuration stands for something physical: a screw lead, a ratio, a pivot position.',
      why: 'A value copied from a drawing describes the machine that was intended, not the one that was built.', tradeoff: 'Measuring takes instruments and time. Skipping it shows up on every part.',
      ask: 'Where did this number come from: a calculation, a drawing or a measurement?', seen: ['S5', 'S7'] },
    { name: 'Simulate before you cut', idea: 'A virtual copy of the machine runs every program first.',
      why: 'On a 5-axis machine the table, fixture and spindle can collide in ways nobody sees by reading the code.', tradeoff: 'The model takes effort to build, and a wrong model gives false comfort.',
      ask: 'Has the simulation ever caught a deliberate mistake?', seen: ['S6'] },
  ] },
  { system: 'all', name: 'Across all three', big: 'A machine is finished at its joints, not in its parts.', principles: [
    { name: 'Interfaces are contracts', idea: 'Where two subsystems meet, both sides agree a short list of facts before either is designed in detail.',
      why: 'First builds fail where disciplines meet far more often than inside any one of them.', tradeoff: 'Agreeing early feels slow. Finding the mismatch at assembly is slower.',
      ask: 'What exactly has been agreed between these two parts, and where is it written?', seen: ['M2', 'E2', 'S5'] },
    { name: 'Prove one new thing at a time', idea: 'Each stage adds one unknown to something already proven: bench before frame, 3-axis before 4, indexed before simultaneous.',
      why: 'When something fails, the fault can only be in the newest piece.', tradeoff: 'It takes more stages. It takes far less debugging.',
      ask: 'What is the one new thing this step tests?', seen: ['M3', 'S4'] },
    { name: 'Measure, then correct', idea: 'No machine matches its drawing. The loop is: build, measure, feed the difference back.',
      why: 'Accuracy comes from knowing the errors, not from having none.', tradeoff: 'It needs test parts, instruments and patience.',
      ask: 'How will we measure this, and what will we change if it is off?', seen: ['E5', 'S7'] },
  ] },
];
