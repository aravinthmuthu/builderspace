// Personas: who arrives, what they are asking, and the path through the page that answers it.
// The page is organised by these, not by the content. To add or change a persona, edit this file only.
//   sections  the order this person sees the page in (anything not listed is hidden)
//   steps     what they do in each section, in their words
//   notes     one line at the top of a section, said to this person
//   outcome   how a module's result is worded, and which field it reads ('know' or 'finish')
//   question  whether each subsystem's design question is shown
//   depth     how much of a section to show: { design: 'explain' } shows the reasoning only, { course: 'ideas' } leaves out
//             gates and mistakes; the default is everything
export const personas = [
  { id: 'explore', label: 'I want to understand it', who: 'Student or graduate',
    asking: 'What is this machine, how does it work, and what would I need to learn to work on one?',
    sections: ['start', 'explore', 'systems', 'foundations', 'sandbox', 'design', 'course', 'learn'], question: false, outcome: ['You will understand', 'know'], depth: { design: 'explain', course: 'ideas' },
    steps: { start: 'Watch the film and learn what an axis is', explore: 'Pull the machine apart in 3D', systems: 'See the systems it is made of', foundations: 'Learn the ideas behind the design', sandbox: 'Design, test and calibrate a virtual machine', design: 'See those ideas turned into numbers', course: 'Follow the stages from idea to production', learn: 'Pick what to study' },
    notes: { explore: 'Click any part. You do not need to know its name first.', systems: 'Read what each subsystem does. The design questions are left out at this level.',
      foundations: 'These are the ideas an engineer carries from one machine to the next.', sandbox: 'Nothing here can break. Change one thing at a time and watch what follows.',
      design: 'Follow one number into the next. You do not need the formulas, only the chain of reasoning.',
      course: 'Open each stage and read its ideas. This is the path every product takes.', learn: 'This is your reading list, in order.' } },

  { id: 'build', label: 'I want to build one', who: 'Engineer or small team',
    asking: 'How is a machine like this designed, what decides each choice, and how do I tell a sound design from a poor one?',
    sections: ['systems', 'foundations', 'sandbox', 'design', 'guide', 'course', 'tools', 'source', 'build', 'explore', 'learn'], question: true, outcome: ['You finish with', 'finish'],
    steps: { course: 'Follow the process from idea to production', systems: 'Go through the subsystems and their design questions', foundations: 'Learn the principles each system is designed by', sandbox: 'Design, test and calibrate a virtual machine', design: 'See them applied in a worked example', guide: 'Follow the design method, subsystem by subsystem', tools: 'Choose your tools', source: 'Find suppliers', build: 'Follow the build order', explore: 'Check how parts relate in 3D', learn: 'Fill the gaps in what you know' },
    notes: { course: 'Each stage has a question to answer, something to produce, and a gate to pass before the next.', systems: 'Each subsystem has one question your design must answer.', foundations: 'A script or an AI can produce drawings and code. These are what let you judge whether to trust them.',
      sandbox: 'Get all five gates to pass before you think about real hardware. Each failure here is one you will not pay for later.',
      design: 'The point is the reasoning, not these particular numbers. Change the inputs and the answers change; the questions stay the same.',
      guide: 'Use this to design, or to review a design that someone or something else produced. Each step has a test.',
      source: 'These are leads. Confirm every part with the seller before ordering.', build: 'Bring up one system at a time, so a fault can only be in the newest piece.' } },

  { id: 'teach', label: 'I want to teach it', who: 'Faculty or trainer',
    asking: 'Can this run as a lab course, what do students produce, and what do I teach from?',
    sections: ['course', 'foundations', 'sandbox', 'guide', 'learn', 'start', 'explore', 'systems'], question: true, outcome: ['Students produce', 'finish'],
    steps: { course: 'See the modules and what students hand in', foundations: 'Teach the principles before the parts', sandbox: 'Set the sandbox as a lab exercise', guide: 'Use the steps as lab tasks', learn: 'Map it to courses you already run', start: 'Collect the classroom material', explore: 'Take the machine apart with a class', systems: 'Use the systems as a syllabus map' },
    notes: { course: 'Each module ends in something a student can hand in. Lesson plans and assessments are not written yet.', foundations: 'Each principle ends in a question students can put to any design.', sandbox: 'Each bench has three things to try and a gate to pass. Five passing gates makes a complete exercise.', guide: 'Each step names what a student produces and the test that passes it, which works as a marking scheme.', learn: 'Concept areas, with an NPTEL course where one has been found.',
      start: 'Classroom material: the film in two formats, three summary cards and a glossary.', explore: 'Works on a projector. Switch between 3, 4 and 5-axis as you talk.', systems: 'The design questions make good discussion prompts.' } },

  { id: 'upgrade', label: 'I want to move my shop up', who: 'Workshop owner or small manufacturer',
    asking: 'I run simpler machines. What does it take to reach 5-axis, in what stages, and who supplies the parts?',
    sections: ['course', 'source', 'build', 'guide', 'systems', 'tools'], question: true, outcome: ['You end up with', 'finish'],
    steps: { course: 'See the stages', source: 'See who supplies the parts', build: 'See the order of work', guide: 'See the work inside each system', systems: 'See what is new compared with what you run today', tools: 'See the software and equipment needed' },
    notes: { course: 'Each milestone is a working machine you can use before starting the next.', source: 'First supplier leads in India. Prices are not listed yet.',
      build: 'Every step can be tested before you commit to the next.', systems: 'Parts tagged with a later milestone are the ones a 3-axis shop does not have yet.' } },

  { id: 'advance', label: 'I want to push the limits', who: 'Researcher or founder',
    asking: 'Where is this still hard, and what would change if it were solved?',
    sections: ['frontier', 'systems', 'foundations', 'explore', 'tools', 'learn', 'build'], question: true, outcome: ['You finish with', 'finish'],
    steps: { frontier: 'Read the open problems', systems: 'Find the subsystem each one sits in', foundations: 'See which principle each problem pushes against', explore: 'See those parts in 3D', tools: 'See which tools limit you', learn: 'Go deeper on the theory', build: 'See where in the build each problem bites' },
    notes: { frontier: 'Starting points, not a literature review. Each needs its own reading before work begins.', tools: 'Where a job has few candidates, the tool itself may be the problem to solve.' } },
];
export const sectionNames = { start: 'Start here', course: 'Idea to production', systems: 'The systems', foundations: 'Design foundations', sandbox: 'The sandbox', design: 'A worked example', guide: 'The design method', frontier: 'Open problems', explore: 'The machine in 3D',
  tools: 'The tools', learn: 'What to learn', source: 'Where to buy', build: 'The build order' };
