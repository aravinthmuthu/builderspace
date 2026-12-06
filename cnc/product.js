// The 5-axis CNC product, complete. This file is the only thing the renderer reads: everything else in this
// folder is reached from here. Paths are relative to this folder; the renderer works out where the folder is served.
//   pack.js        the course content: milestones, stage notes, films, subsystems, principles, method, manual
//   components.js  the modelled parts, their specs and Indian suppliers
//   sandbox.js     the virtual machine and the fault-finding cases
//   model.js       the 3D machine, used by the explorer and by the film
//   film.js        the film's timeline (rendered by renderer/tools/build.sh into media/)
//   machine/       the worked example: machine.json -> design.py, cad.py -> machine/out/
//   media/         the rendered films and their poster frames
//   design.js      written by the site build from machine/out/design.json; it does not exist in this folder
import { components, configs, systems, checked } from './components.js';
import * as cnc from './pack.js';
import design from './design.js';
import { mountSandbox } from './sandbox.js';

const real = Object.values(components).filter((c) => !c.virtual);
export default {
  ...cnc.product, checked, planned: cnc.planned,
  media: { film: 'media/film.mp4', poster: 'media/poster.jpg', filmLand: 'media/film-land.mp4', posterLand: 'media/poster-land.jpg', explorer: true },
  primer: { ...cnc.copy.primer, cards: Object.values(configs).map((c) => ({ big: c.label[0], unit: 'axis', text: c.what, rows: c.rows })) },
  glossary: cnc.glossary, stageNotes: cnc.stageNotes, films: cnc.films, milestones: cnc.milestones, frontiers: cnc.frontiers,
  interfaces: cnc.interfaces, checks: cnc.checks, guide: cnc.guide, manual: cnc.manual, foundations: cnc.foundations, sandbox: mountSandbox,
  design: { ...design, drawing: 'layout.svg', plot: 'test_part.png', files: design.files, pack: { name: 'reference-machine-R0.zip',
    files: ['machine.json', 'layout.step.txt', 'axes.ini.txt', 'test_part.ngc.txt', 'design.py.txt', 'cad.py.txt'] } },
  systems: Object.entries(systems).map(([id, s]) => ({ id, ...s })), subsystems: cnc.subsystems,
  systemsTitle: cnc.copy.systems.title, flow: cnc.copy.systems.flow,
  tools: cnc.tools, concepts: cnc.concepts,
  parts: real.map((c) => ({ name: c.name, tag: c.tag, vendors: c.vendors, vendorNote: c.vendorNote })),
  sourcingNote: `First leads for ${real.filter((c) => c.vendors.length).length} of ${real.length} modelled parts, from a web search on ${checked}. They are starting points, not endorsements: confirm stock, price and specification with each seller. Electrical parts have not been searched yet.`,
  buildOrder: cnc.buildOrder, buildTitle: cnc.copy.build.title, buildLede: cnc.copy.build.lede, caution: cnc.copy.caution,
};
