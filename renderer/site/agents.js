// Drafting agents: turn "what would you like to build?" into a draft product pack.
// Three calls, each with one job, each returning JSON in the pack shape (see library.js).
// A draft is never shown as reviewed: it has no film, no explorer, no suppliers and no course links,
// because none of those can be trusted until a person has checked them.
import { sources } from './sources.js';
import { stages } from './process.js';

const RULES = `You are helping a learning site that teaches people how complex physical products are built.
Write for a capable beginner: plain words, short sentences, no hype.
Stay at the level of systems, concepts, tools and process. Do not give build-level detail such as dimensions, part numbers, formulations, quantities or step-by-step fabrication instructions.
Never invent course names, URLs, supplier names or prices.
Answer with one JSON object only, no prose before or after it.`;

const asJson = (text) => {
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('The answer was not in the expected format.');
  return JSON.parse(text.slice(a, b + 1));
};
const ask = async (sample, prompt, opts) => asJson((await sample(`${RULES}\n\n${prompt}`, opts)).text);
const short = (s, n) => String(s ?? '').slice(0, n);

// compact view of a reviewed pack, offered to the agent as a tool so drafts match its depth and tone
const reference = (p) => ({ name: p.name, primer: { title: p.primer.title, cards: p.primer.cards.map((c) => ({ big: c.big, unit: c.unit, text: c.text })) },
  systems: p.systems.map((s) => ({ ...s, subsystems: p.subsystems.filter((x) => x.system === s.id).map(({ id, name, job, question }) => ({ id, name, job, question })) })),
  flow: p.flow, concepts: p.concepts.map(({ area, why }) => ({ area, why })), tools: p.tools, buildOrder: p.buildOrder });

export async function draftPack(query, sample, referencePack, onStep) {
  const tools = [
    { name: 'reference_pack', description: 'Returns a reviewed example pack (a 5-axis CNC machine). Call it once to match its depth, tone and structure.', execute: async () => reference(referencePack) },
    { name: 'data_sources', description: 'Returns the outside databases this site can draw on for learning and suppliers.', execute: async () => sources.map(({ id, name, kind, gives, status }) => ({ id, name, kind, gives, status })) },
  ];

  // 1. Scope: is this something the site should lay out, and how carefully?
  onStep(0);
  const scope = await ask(sample, `A visitor typed this into the box "What would you like to build?": ${JSON.stringify(short(query, 200))}
Decide whether it names a physical product or engineered system that is legitimate to learn to build.
Decline weapons, explosives, anything designed to harm people, anything illegal to make, and anything that is not a buildable product.
Return {"ok": boolean, "reason": "one sentence, shown to the visitor if not ok", "name": "clean product name, lower case", "regulated": boolean, "regulatoryNote": "one or two sentences on licences, certification or export control if regulated, else empty"}`, { modelTier: 'quick' });
  if (!scope.ok) return { declined: short(scope.reason, 300) || 'That is not something this site can lay out.' };

  // 2. Systems: break the product into systems and subsystems
  onStep(1);
  const sys = await ask(sample, `Product: ${JSON.stringify(scope.name)}.
Call reference_pack first and match its depth. Break the product into 3 to 6 systems, each with 3 to 7 subsystems.
Return {"summary": "two sentences on what building this involves",
"primer": {"title": "the one idea a beginner must grasp first, as a sentence", "lede": "two sentences expanding it", "cards": [exactly 3 of {"big": "1 to 3 characters", "unit": "one short word", "text": "two sentences"}]},
"glossary": [6 of ["term", "plain meaning in one sentence"]],
"systems": [{"id": "lowercase word", "name": "", "job": "one sentence", "big": "the one idea that governs how this system is designed, as a sentence", "principles": [2 or 3 of {"name": "short name", "idea": "one or two sentences", "why": "one sentence", "tradeoff": "one sentence", "ask": "the question to ask of any design, as a question"}], "subsystems": [{"id": "letter and number like P1", "name": "", "job": "short phrase", "question": "the main design question, short phrase"}]}],
"systemsTitle": "a short sentence that says how the systems relate", "flow": "two sentences on what passes between the systems"}`, { tools });

  // 3. Path: what to learn, which tools, and the order to build in
  onStep(2);
  const path = await ask(sample, `Product: ${JSON.stringify(scope.name)}. Its systems: ${JSON.stringify((sys.systems || []).map((s) => s.name))}.
Return {"concepts": [6 to 9 of {"area": "concept area", "why": "why a builder needs it, one phrase"}], ordered from first to learn to last,
"tools": [5 to 9 of {"job": "what the tool is for", "type": "kind of tool", "candidates": ["well-known tool names only, or empty"]}],
"milestones": [2 to 4 of {"name": "a simpler working version that must be proven first, ending with the full product", "adds": "what this version adds, short phrase", "reached": "the test that shows it is reached, one sentence"}],
"buildOrder": [6 to 9 of ["step title", "one sentence", "name of the milestone this step belongs to"]], ordered so each step can be tested before the next,
"frontiers": [3 to 5 of {"problem": "an open engineering problem that limits this product, short phrase", "why": "one sentence"}],
"buildTitle": "a short sentence giving the build strategy", "caution": "two sentences on the real hazards and on what must be reviewed by qualified people"}`, {});

  // assemble a pack in the same shape as a reviewed one; everything is labelled as a draft
  const systems = (sys.systems || []).slice(0, 6);
  return { pack: {
    id: 'draft', name: short(scope.name, 80), course: 'Draft outline', status: 'draft', keywords: [],
    promise: `How to build a ${short(scope.name, 80)}, laid out.`, summary: short(sys.summary, 400),
    regulatoryNote: scope.regulated ? short(scope.regulatoryNote, 400) : '',
    primer: { eyebrow: 'Start here', title: short(sys.primer?.title, 200), lede: short(sys.primer?.lede, 400),
      cards: (sys.primer?.cards || []).slice(0, 3).map((c) => ({ big: short(c.big, 3), unit: short(c.unit, 14), text: short(c.text, 300), rows: [] })) },
    glossary: (sys.glossary || []).slice(0, 8).map((g) => [short(g[0], 40), short(g[1], 200)]),
    modules: stages.map((st) => ({ ...st, status: 'Draft', example: '', deeper: '', what: st.question, finish: st.produce, films: [] })),
    systems: systems.map((s) => ({ id: short(s.id, 20), name: short(s.name, 40), job: short(s.job, 200) })),
    subsystems: systems.flatMap((s) => (s.subsystems || []).slice(0, 7).map((x) => ({ id: short(x.id, 4), system: short(s.id, 20), name: short(x.name, 60), job: short(x.job, 140), question: short(x.question, 140) }))),
    systemsTitle: short(sys.systemsTitle, 120), flow: short(sys.flow, 400),
    foundations: systems.filter((s) => s.principles?.length).map((s) => ({ system: short(s.id, 20), big: short(s.big, 200), principles: s.principles.slice(0, 3).map((r) => ({ name: short(r.name, 60), idea: short(r.idea, 300), why: short(r.why, 200), tradeoff: short(r.tradeoff, 200), ask: short(r.ask, 160), seen: [] })) })),
    tools: (path.tools || []).slice(0, 9).map((t) => ({ job: short(t.job, 80), type: short(t.type, 60), candidates: (t.candidates || []).slice(0, 4).map((c) => short(c, 40)) })),
    concepts: (path.concepts || []).slice(0, 9).map((c) => ({ area: short(c.area, 80), why: short(c.why, 200) })),
    parts: [], sourcingNote: 'No suppliers have been searched for this build. Sourcing is added when a build is reviewed.',
    milestones: (path.milestones || []).slice(0, 4).map((m) => ({ id: short(m.name, 40), name: short(m.name, 40), adds: short(m.adds, 80), reached: short(m.reached, 240) })),
    frontiers: (path.frontiers || []).slice(0, 5).map((f) => ({ sub: '', problem: short(f.problem, 100), why: short(f.why, 240) })),
    buildOrder: (path.buildOrder || []).slice(0, 9).map((b) => [short(b[0], 80), short(b[1], 240), short(b[2], 40)]),
    buildTitle: short(path.buildTitle, 120), buildLede: 'Bring up one system at a time, so a fault can only be in the newest piece.',
    caution: short(path.caution, 500),
  } };
}
