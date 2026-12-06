# The build framework

A structure for laying out how any complex product is built: a 5-axis CNC, a robot, a
launch vehicle. The website is a renderer for this structure and knows nothing about any
single product.

## What this teaches

The aim is understanding, not instructions. Drawings, code and parts lists can be generated
by a script or an AI. What an engineer needs is the judgement to know whether they are right:
which idea governs each choice, what it trades against, and what question to ask of a design.

The spine is **the process** from idea to production (`renderer/site/process.js`): eight stages that every
hardware product goes through, each with a question, short lessons, something produced, a gate and
the usual mistakes. It is product-independent. A pack adds an example and films to each stage.

Before the process, the learner meets the fundamentals and then **the sandbox**: a virtual version of the
product to design, configure, test and calibrate, where later results depend on earlier choices. What the
learner makes there can be exported as real files in the same formats the reference design uses, so it
runs through the same scripts and tools.

Inside the Design stage, every pack leads with **design foundations**, follows with a **worked example** that
applies them to one machine, then a **design method** that can also be used as a review
checklist. Complete generated files come last, as an appendix.

## The unit: a product pack

Everything about one product lives in one pack. The page, the films, the explorer and the
agents all read or write the same shape (defined at the top of `renderer/site/library.js`).

| Layer | Field | Holds |
| --- | --- | --- |
| Identity | `id, name, course, promise, summary, keywords, status` | What it is, and whether it is `reviewed` or a `draft` |
| Media | `media` | Films (reel and landscape), poster frames, the 3D explorer. Optional |
| Primer | `primer, glossary` | The first idea to grasp, three cards, plain-language terms |
| Milestones | `milestones` | Working versions on the way to the goal (3-axis, then 4-axis, then 5-axis). Each has a test that shows it is reached, and must be proven before the next begins |
| Course | `stageNotes`, `films` | What the pack adds to each process stage: a status, an example, and films with full scripts (shots, on-screen words, narration). Lessons, gates and mistakes come from the shared process |
| Frontiers | `frontiers` | Open problems, for people pushing the limits |
| Interfaces | `interfaces` | Where subsystems meet, and what both sides must agree on. Shown when a subsystem is opened |
| Foundations | `foundations` | The governing idea of each system and its principles. Each principle has the idea, why it matters, the trade-off, and the question to ask of any design. The heart of a pack |
| Sandbox | `sandbox` | An interactive virtual version of the product that the learner designs, configures, tests and calibrates. A pack supplies its own; the page only mounts it |
| Guide | `guide` | Step-by-step method per subsystem: what you need first, then steps that each name what to do, what you produce, and the test that passes it |
| Reference design | `design` | A generated design for the current milestone: assumptions, worked calculations, CAD layout, control parameters, test program and files. Shown as reasoning only or in full, depending on the persona |
| Checks | `checks` | Check-yourself questions per section. All right marks the module done |
| Narration | `narration` in `pack.js` | Timed lines for the film. The film build records them into the soundtrack (`renderer/tools/narrate.py`) |
| Systems | `systems, subsystems, flow` | The breakdown, with the design question for each subsystem |
| Tools | `tools` | The design and build tools each job needs |
| Learning | `concepts` | Concept areas in order, linked to courses where one is confirmed |
| Sourcing | `parts, sourcingNote` | Components and supplier leads |
| Build | `buildOrder, caution` | The bring-up order and the hazards |

## Five personas (`renderer/site/personas.js`)

The page is organised by who arrives, not by the content. A persona sets which sections
appear, in what order, what is said at the top of each, and how outcomes are worded.

| Persona | Who | They are asking | Their path |
| --- | --- | --- | --- |
| I want to understand it | Student or graduate | What is this, how does it work, what would I need to learn? | Primer, 3D explorer, systems, course, what to learn |
| I want to build one | Engineer or small team | What has to be done, in what order, where do builds go wrong? | Course, systems with design questions, tools, sourcing, build order, explorer, learning |
| I want to teach it | Faculty or trainer | Can this run as a lab course, what do students produce? | Course, learning map, classroom material, explorer, systems |
| I want to move my shop up | Workshop owner or small manufacturer | What does it take, in what stages, who supplies the parts? | Milestones, sourcing, build order, systems, tools |
| I want to push the limits | Researcher or founder | Where is this still hard? | Open problems, systems, explorer, tools, learning, build order |

Personas are product-independent: the same five apply to any pack. Their wording and
order are first guesses and should be tested with real people of each kind.

## Four registries

- **Personas** (`renderer/site/personas.js`): the audiences above.
- **Library** (`renderer/site/library.js`): reviewed packs. Add a product by registering its pack.
- **Data sources** (`renderer/site/sources.js`): every outside database, with what it gives, how it
  can be reached, and whether it is wired in. Today all are `manual` or `planned`.
- **Component catalogue** (`<product>/components.js`): parts, systems and suppliers for
  a product that has a 3D model.

## Two trust levels

| | Reviewed | Draft |
| --- | --- | --- |
| Made by | People, with sources checked | The drafting agents, in the visitor's browser session |
| Shows | Film, explorer, course links, suppliers | Systems, concepts, tools, build order only |
| Labelled | Date last checked | "AI draft · not reviewed" banner on every view |
| Links | Yes | None: agents are told never to invent courses, URLs or suppliers, and the page will not render a link from a draft |

A draft becomes reviewed only by a person turning it into pack files.

## The agents (`renderer/site/agents.js`)

When a visitor asks for something not in the library, three calls run in order. Each has
one job and returns JSON in the pack shape.

1. **Scope**: is this a legitimate physical product to learn to build? Declines weapons,
   anything designed to harm, and non-products. Flags regulated products and says why.
2. **Systems**: breaks the product into systems and subsystems. It can call two page tools:
   `reference_pack` (a reviewed pack, to match depth and tone) and `data_sources`.
3. **Path**: concept areas in learning order, tools per job, build order, hazards.

All agent output is treated as untrusted text: it is length-limited, escaped before it
reaches the page, and never used as markup or as a link.

Planned agents, not built yet:

- **Curriculum matcher**: match each concept area to a real course from the NPTEL catalogue.
- **Sourcing**: find and verify suppliers for each part from the registered databases.
- **Reviewer queue**: route drafts that many people ask for to a human to make a reviewed pack.

## The reference machine (`cnc/machine/`)

One settings file, `machine.json`, holds every input. Two scripts regenerate everything from it:

    python3 cnc/machine/cad.py       # CAD layout (STEP), line drawing, mass estimate
    python3 cnc/machine/design.py    # calculations, LinuxCNC axis parameters, test G-code and its plot
    node renderer/tools/build-site.mjs          # carries the results into the site

The site shows the result at two depths, chosen per persona with `depth: { design: 'explain' }`
in `renderer/site/personas.js`: the chain of reasoning for someone who wants to understand it, or the
full working, parameters and files for someone who wants to build it. A new persona gets
either view by listing `design` in its sections.

## Adding a reviewed product

1. Create a folder beside `cnc/` and `renderer/`, named for the product.
2. Give it a `product.js` that default-exports the pack (copy `cnc/product.js` and replace the content files it imports).
   Only `id`, `name`, `keywords`, `primer`, `glossary`, `systems`, `subsystems`, `tools`, `concepts`, `parts` and `buildOrder`
   are needed; everything else (films, 3D model, sandbox, manual, worked example) is optional and the pages adapt.
3. Render its films with `renderer/tools/build.sh ../<product>/film.js` (add `--format land` for landscape).
4. Run `node renderer/tools/build-site.mjs`. It finds every product folder and writes `renderer/out/site/`. Publish that folder.

## Limits to keep in view

- A pack describes how a product is built. It is not a validated design until qualified
  people have engineered and reviewed one.
- Regulated products (launch vehicles, aircraft, medical devices) stay at the level of
  systems, concepts and process.
- Supplier and course data go stale. Every reviewed pack carries the date it was checked.
