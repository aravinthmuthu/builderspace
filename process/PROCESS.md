# How this project got here

A record of what was asked for, what was decided, what exists, and what is still open.
Written 6 December 2026.

## What it is

A website that answers one question for one product: **how do I build a 5-axis CNC machine?**
It is built so that the same site can answer that question for any complex product: each product is a folder
of content, and the renderer draws whatever folder it is given.

The value it is aimed at: **engineering judgement, trained by failure.** AI can now produce a design; the scarce
skill is knowing whether the design is right. The learner designs a machine, watches it fail, finds out why, and
is then tested on faulty machines they have never seen.

Intended users: engineering students, professors, and companies training their engineers.

## How it developed

| Step | What was asked | What was decided or built |
|---|---|---|
| 1 | Recreate the style of a short product film: dark studio, moving camera, callout labels, music and effects | A film engine that draws any moment of a film on demand, with a synthesized soundtrack. First film: 3-axis, 4-axis and 5-axis CNC, 60 seconds |
| 2 | Make it modular; click a part to pull it out and see who sells it in India | The machine became tagged components with a catalogue of specs and supplier leads; a 3D explorer was built on the same model |
| 3 | A roadmap for building the whole machine, by system, with tools and courses | Three systems (mechanical, electrical, software), twenty subsystems, tools, and NPTEL course links |
| 4 | It must work for any product, not only CNC | Content was separated from rendering: a product "pack", shared process stages, and agents that draft an outline for a product with no pack |
| 5 | Milestones, and different audiences | Three milestones (3-axis, 4-axis, 5-axis), each a working machine. Personas were built, then taken off the page as clutter; the data is kept |
| 6 | Teach the foundations of design, not line-by-line building | Fifteen design principles, each ending in a question to ask of any design; a worked example that sizes one machine from its hardest cut |
| 7 | Focus on the process from idea to production | Eight process stages shared by every product, each with a question, an output and a gate |
| 8 | A sandbox where a student understands the machine end to end | Six benches on one virtual machine, where later benches inherit earlier choices; its settings export as real files |
| 9 | The page had become text-heavy and tasteless | Full redesign: one view at a time, a dimension line for navigation, about a third of the words |
| 10 | Value proposition and closure | "Engineering judgement, trained by failure"; five fault-finding cases added to the sandbox as the test |
| 11 | It is a manual for someone asking how to build a 5-axis CNC | A welcome page; Build became one ordered manual of ten steps and 69 checks; Process stages made specific to this machine |
| 12 | Narration was poor | Live speech on the page was replaced by narration recorded into the films |
| 13 | Separate the process record, the CNC content and a general renderer | This folder layout |

## What exists now

**The site, in the order a learner takes it**

1. **Welcome**: the six parts, with progress for a returning learner.
2. **Watch**: the film in reel and landscape, and 3, 4 and 5 axes in one sentence each.
3. **Machine**: the 3D explorer (pull out a part, see its spec and suppliers) and the three systems with their subsystems.
4. **Sandbox**: *Your machine* (six benches: the cut, stiffness, motion, control, test cut, five axes) and
   *Find the fault* (five faulty machines, with the benches' verdicts switched off and the requirement locked).
5. **Principles**: fifteen ideas across the three systems.
6. **Process**: eight stages from idea to product, each with what it means for this machine.
7. **Build**: the manual (ten steps, 69 checks, three milestones), the worked example, parts and suppliers, tools
   and courses, and the generated files.

**Behind it**

- A film engine and build chain: frames, scene files, music and effects, recorded narration, both formats.
- A reference machine: `machine.json` drives calculations, LinuxCNC axis parameters, test G-code and a CAD layout.
- Drafting agents that outline a product with no folder, marked as an unreviewed draft.

## Where things live

    process/     this record
    cnc/         the CNC product: content, 3D model, sandbox, film, worked example, videos (see cnc/README.md)
    renderer/    the generic website, explorer, film engine and tools (see renderer/README.md, FRAMEWORK.md, STYLE.md)

## What has been checked, and how

| Checked | How |
|---|---|
| The site builds from the folder layout and every view renders | Built and clicked through in a test browser at desktop and phone width |
| The sandbox model | A script confirms the sound machine passes, each fault fails the right check, and each intended fix works |
| The manual | A script confirms all 69 checks appear once and none is scheduled before its milestone |
| The exported sandbox files | The exported `machine.json` runs through `design.py` and gives the same steps per millimetre |
| Narration timing | Each recorded line was measured against its slot; all fit. Voice level sits about 9 dB above the music |

**Not checked**

- No engineer has reviewed any of it: the principles, the numbers, the sandbox physics or the order of the manual.
- No learner has used it.
- Nobody has listened to the recorded narration; only its timing and levels were measured.
- Drafting a new product, and saving files, have only been tested with stand-ins, not in the real viewer.
- Supplier leads are unverified marketplace listings from one web search.

## Known gaps

- The CAD is a layout, not a manufacturable design; the gantry is lighter in CAD than the motor sums assume.
- The control output is a fragment of a LinuxCNC configuration, not a complete one.
- Production and Product stages are not worked out for this machine.
- Only one film is made. Eight more are scripted in `cnc/pack.js`.
- Five fault cases can be memorised; a real credential needs a larger pool.
- Progress is saved in the browser only, so a professor cannot see a class.
- Four numbers for the reference machine were never confirmed: largest part, materials, accuracy and cost.
  The design runs on working assumptions (120 mm cube, aluminium, 0.05 mm, cost unset).

## What closure looks like

One outcome on the 3-axis milestone: an engineer who has never designed a machine finishes the path and correctly
finds the faults in designs they have not seen.

1. An engineer reviews the principles, the worked example, the sandbox model and the manual's order.
2. Five people take it: two students, two working engineers, one from a company that would pay.
3. One professor runs it with a class for one lab session.
4. A second product is drafted through the same renderer, to show it is generic.
