// The process: the stages every hardware product goes through, from idea to production.
// This is product-independent. A pack adds its own example and films to each stage (see pack.js: stageNotes, films).
//   question  what the stage has to answer        know     what a learner takes away
//   ideas     the short lessons of the stage      produce  what you have in hand at the end
//   gate      how you know you can move on        mistakes what usually goes wrong here
export const stages = [
  { n: '01', title: 'Idea', question: 'Who needs this, and what would they do with it?',
    know: 'Why a product starts from someone’s job, not from a list of features.',
    produce: 'A one-page brief: who it is for, the job they need done, what success looks like, and what is out of scope.',
    gate: 'Someone who would use it reads the brief and agrees it describes their problem.',
    ideas: [
      ['Start from a job, not a machine', 'Describe what someone needs to make or do and cannot today. The machine is one possible answer to that, and not always the right one.'],
      ['Know what already exists', 'Learn the existing kinds of solution and what each can and cannot do. You cannot improve on something you cannot describe.'],
      ['Say what you will not do', 'Every product is defined as much by what it leaves out. Writing the exclusions down early saves arguments later.'],
      ['Write it on one page', 'If the idea does not fit on a page, it is not yet clear enough to design from.'],
    ],
    mistakes: ['Starting from a feature list', 'Saying it is "for everyone"', 'Not looking at what people use today'] },

  { n: '02', title: 'Requirements', question: 'What must it do, in numbers?',
    know: 'How a wish becomes a set of numbers that a design can be checked against.',
    produce: 'A requirements table: each line has a number, a unit, a test and a priority.',
    gate: 'Every requirement can be tested, and there is a cost target.',
    ideas: [
      ['Numbers, not adjectives', '"Accurate" cannot be designed for or tested. "Within 0.05 mm on a 100 mm part" can.'],
      ['Every requirement needs a test', 'If you cannot say how you would check it, it is a hope. Write the test next to the number.'],
      ['Musts and shoulds', 'A few things the product is useless without, and many it would be better with. Mixing them makes every trade-off impossible.'],
      ['Requirements pull against each other', 'Accuracy, size, speed and cost cannot all be best at once. Deciding which gives way is the real work of this stage.'],
    ],
    mistakes: ['"High accuracy" with no number', 'Twenty musts and no shoulds', 'No cost target'] },

  { n: '03', title: 'Concept', question: 'What overall arrangement will meet the requirements?',
    know: 'Why the big layout choice matters more than any detail that follows it.',
    produce: 'A chosen layout with the reasons for it, a list of the biggest risks, and a plan of milestones.',
    gate: 'The layout is chosen with reasons written down, and each of the top risks has a test planned.',
    ideas: [
      ['Draw several, then choose', 'The first layout that comes to mind is rarely the best. Sketch at least three and compare them.'],
      ['Compare on the few things that matter', 'Judge the options against the must-have requirements only. A table with five rows decides better than one with fifty.'],
      ['Find what could sink it', 'Name the parts of the idea most likely to fail, and plan to test those first.'],
      ['Plan the simplest working version', 'Break the goal into milestones, each a working thing. The first should be as simple as it can be and still teach you something.'],
    ],
    mistakes: ['Falling for the first idea', 'Perfecting details before the layout is settled', 'Forgetting that later milestones need space, power and capacity'] },

  { n: '04', title: 'Design', question: 'What exactly is each part, and why is it that way?',
    know: 'How principles, not habit, decide each choice, and how the systems are made to fit together.',
    produce: 'Calculations, CAD, a wiring diagram, a software configuration and a bill of materials.',
    gate: 'A design review in which every principle’s question has an answer and every interface is agreed.',
    ideas: [
      ['Design by principle', 'Each system has a few governing ideas. Know them and most choices make themselves; ignore them and no amount of detail helps.'],
      ['Agree the interfaces first', 'Before detailing any part, write down what it must agree with its neighbours. Most first builds fail at the joins.'],
      ['Calculate before you draw', 'A page of sums tells you the sizes worth drawing. Drawing first and checking later means drawing twice.'],
      ['Review by asking questions', 'A review is not a presentation. It is someone else asking the principle questions and expecting answers with numbers.'],
    ],
    mistakes: ['CAD before calculation', 'Three disciplines working without talking', 'Designing parts that cannot be assembled or adjusted'] },

  { n: '05', title: 'Prototype', question: 'Does it work at all?',
    know: 'Why a prototype is built to answer questions, and why it is brought to life one piece at a time.',
    produce: 'A working prototype, and a build log of everything that differed from the design.',
    gate: 'It does its basic job, repeatedly, at the current milestone.',
    ideas: [
      ['Buy what you can, make what you must', 'Proven bought-in parts remove risk. Spend your own effort where the product is different.'],
      ['Order the slow things first', 'A few parts take weeks to arrive. Find them at the start and order them before the design is finished.'],
      ['Bring up one system at a time', 'Power, then one motor, then one axis, then all. When something fails, it can only be the newest piece.'],
      ['Write down every change', 'Each fix made on the bench is a fact about the design. Unrecorded, it will be rediscovered on every unit built later.'],
    ],
    mistakes: ['Assembling everything, then switching on', 'Fixes that nobody wrote down', 'Polishing looks before it works'] },

  { n: '06', title: 'Test', question: 'How good is it, measured?',
    know: 'Why accuracy comes from knowing the errors, and how a prototype’s results change the design.',
    produce: 'A test report with every requirement measured, and a list of design changes.',
    gate: 'Every must-have passes its test, or the requirement has been knowingly changed.',
    ideas: [
      ['Test against the requirements', 'Each requirement was written with a test. Now run them, all of them, including the ones you expect to fail.'],
      ['Measure, then correct', 'No machine matches its drawing. Measure the difference and feed it back, into the settings or into the design.'],
      ['Find where it breaks', 'Push each limit, safely, until something gives. Knowing the margin is worth more than knowing it passed.'],
      ['One good result is not a result', 'Repeat every test. A product is what happens every time, not what happened once.'],
    ],
    mistakes: ['Testing only what is expected to work', 'Adjusting until one part comes out right', 'Keeping no record'] },

  { n: '07', title: 'Production', question: 'Can it be made again and again, by other people?',
    know: 'Why a working prototype is not yet a product, and what changes when you make ten instead of one.',
    produce: 'Production drawings with tolerances, assembly instructions, a test procedure, a costed bill of materials and a supplier list.',
    gate: 'A pilot batch, built by someone other than the designer, passes the final test.',
    ideas: [
      ['Design for making and assembly', 'Fewer parts, parts that only fit one way, and adjustments that are easy to reach. Every awkward step is repeated on every unit.'],
      ['Tolerances cost money', 'A tight tolerance can multiply the price of a part. Tighten only where the error budget needs it, and loosen everything else.'],
      ['Build a pilot batch', 'Make five or ten. What varied between them, and what the builders struggled with, is what production will struggle with.'],
      ['Check quality where it is made', 'Inspect parts as they arrive and as they are assembled. The final test should confirm, not discover.'],
      ['Know your suppliers and your cost', 'Lead times, second sources for critical parts, and a cost that includes labour, testing and failures.'],
    ],
    mistakes: ['Treating the prototype as the product', 'Every tolerance tight "to be safe"', 'One supplier for a critical part'] },

  { n: '08', title: 'Product', question: 'Can someone buy it, use it and get help?',
    know: 'What turns a machine that works in your workshop into one that works in someone else’s.',
    produce: 'A manual, a safety file, a price, and a plan for support.',
    gate: 'A first customer installs it and uses it without the designer in the room.',
    ideas: [
      ['Safety and compliance are part of the design', 'Guards, stops and electrical safety are requirements, not paperwork added at the end.'],
      ['Documentation is a product feature', 'If a capable person cannot install and run it from the manual, the product is unfinished.'],
      ['Price from value and cost', 'Cost sets the floor. What the job is worth to the customer sets the ceiling. The channel takes its share in between.'],
      ['Service closes the loop', 'Every support call is a test result from the real world. Feed it into the next version.'],
    ],
    mistakes: ['Writing the manual last', 'No plan for spares and service', 'Price as cost plus a guess'] },
];
