// The library: every reviewed product the site can show. It knows nothing about any one product.
// A product is a folder with a product.js (see ../../cnc/product.js). The build (tools/build-site.mjs) copies each product
// folder next to the site and writes products.js, the list this file reads. To add a product: add a folder, rebuild.
import products from './products.js';
import { stages } from './process.js';

// a product's course is the shared process plus what the product adds to each stage
export const course = (notes = {}, films = []) => stages.map((s) => ({ ...s, status: notes[s.n]?.status || 'Outline', example: notes[s.n]?.example || '',
  phases: notes[s.n]?.phases || [], what: s.question, finish: s.produce, films: films.filter((f) => f.stage === s.n) }));

// PACK SHAPE (what the page renders, and what the drafting agents must return a subset of):
// { id, name, course, promise, summary, keywords[], status: 'reviewed' | 'draft', checked,
//   media?: { film, poster, filmLand, posterLand, explorer }  (films carry their own narration),
//   primer: { eyebrow, title, lede, cards: [{ big, unit, text, rows: [[label, value]] }] },
//   promises?: { explore, build, advance },
//   glossary: [[term, meaning]],
//   milestones?: [{ id, name, adds, reached }],        working versions on the way to the goal
//   modules: built here from the process stages (process.js) plus the product's stageNotes and films: [{ n, title, question, know, produce, gate, ideas, mistakes,
//             status, example, phases, films }]
//   films: [{ id, stage, status: 'Made' | 'Scripted', title, idea, shots: [[seconds, what we see, words on screen, narration]] }],
//   frontiers?: [{ sub, problem, why }],               open problems
//   interfaces?: [{ between: [subsystem ids], crosses, agree }]
//   foundations?: [{ system, big, principles: [{ name, idea, why, tradeoff, ask, seen: [subsystem ids] }] }]   the heart of a pack
//   sandbox?: (element) => void    mounts this product's interactive sandbox into the page
//   manual?: [{ ms: milestone id, title, aim, practise?: [[bench index, name]], buy?, steps: ['<subsystem>.<index>'], done }]   the guide's steps in the order you do them
//   guide?: { <subsystem id>: { needs, steps: [[do, produce, passes when, milestone?]] } }   step-by-step method
//   design?: the reference design (generated): { name, status, assumptions, calcs: [{ id, sub, title, explain, steps, result, verdict }],
//             axes, test, masses, files, drawing, plot, pack }
//   checks?: { <section id>: { module, questions: [{ q, options[], answer, why }] } }
//   systems: [{ id, name, job }], subsystems: [{ id, system, name, job, question, from? }], systemsTitle, flow,
//   tools: [{ job, type, candidates[] }],
//   concepts: [{ area, why, course?, by?, url? }],
//   parts: [{ name, tag, vendors: [{ name, place, sells, url }], vendorNote }], sourcingNote,
//   buildOrder: [[title, detail, milestone?]], buildTitle, buildLede, caution, regulatoryNote? }
// A product names its files relative to its own folder; `at` turns those into paths the page can load.
const at = (base, f) => (typeof f === 'string' && !/^(https?:)?\//.test(f) ? `${base}/${f}` : f);
const load = ({ base, product: p }) => ({ ...p, base, status: 'reviewed', modules: course(p.stageNotes, p.films),
  media: p.media && { ...p.media, film: at(base, p.media.film), poster: at(base, p.media.poster), filmLand: at(base, p.media.filmLand), posterLand: at(base, p.media.posterLand), explorer: p.media.explorer ? 'explorer.html' : '' },
  design: p.design && { ...p.design, drawing: at(base, p.design.drawing), plot: at(base, p.design.plot), filesBase: `${base}/files` } });
export const packs = Object.fromEntries(products.map((x) => [x.product.id, load(x)]));
// the product this page shows: window.PRODUCT (its folder name, set by the build in <folder>.html), else the first
export const defaultPack = (products.find((x) => x.base === globalThis.PRODUCT) || products[0]).product.id;
export const planned = products.flatMap((x) => x.product.planned || []);
