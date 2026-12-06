// Page logic. The page is a renderer for product packs: it knows nothing about any one product.
// One view on screen at a time (plain #hash routes). Reviewed packs come from the library; anything else is drafted by the agents.
// Personas (site/personas.js) are not shown in this layout; the data stays in the framework for a later plug-in.
import { packs, defaultPack, planned } from './library.js';
import { draftPack } from './agents.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* lasts for this visit */ } } };
let current = null, view = 'home', stepsDone = store.get('steps-done');
let pSys = 0, stage = 0, bTab = null, bMs = null, sb = null;

// ---------------------------------------------------------------- views
const VIEWS = [['watch', 'Watch', 'What it is and how it moves, in a minute.'], ['machine', 'Machine', 'Every part, and what it is there to do.'], ['sandbox', 'Sandbox', 'Design one, and find out why it fails.'],
  ['principles', 'Principles', 'The ideas that decide the design.'], ['process', 'Process', 'The route from an idea to a working machine.'], ['build', 'Build', 'The build manual: every step, in the order you do it.']];
const has = (p) => ({ home: true, watch: true, machine: true, sandbox: !!p.sandbox, principles: !!p.foundations?.length, process: true, build: true });
function progress(p, id) {     // how far this visitor has got in a part, for the welcome page
  if (id === 'build' && p.manual) { const mine = stepsDone[p.id] || {}, all = p.manual.flatMap((x) => x.steps), n = all.filter((k) => mine[k]).length; return n ? `${n} of ${all.length} checks done` : ''; }
  if (id === 'sandbox') return p.sandbox?.progress?.() || '';
  return '';
}
function go(id, keepScroll) {
  const ok = has(current); if (!ok[id]) id = 'home';
  const order = VIEWS.filter(([v]) => ok[v]), nx = order[order.findIndex(([v]) => v === id) + 1];
  if (id === 'home') $('#h-parts').innerHTML = order.map(([v, n, d]) => { const pr = progress(current, v); return `<li><button data-go="${v}"><b>${n}</b><span>${d}</span>${pr ? `<i>${esc(pr)}</i>` : ''}</button></li>`; }).join('');
  $('#nextpart').hidden = id === 'home' || !nx; if (nx) $('#nextpart').innerHTML = `<div class="wrap"><div class="np"><button data-go="${nx[0]}">Next: ${nx[1]}</button><span>${nx[2]}</span></div></div>`;
  view = id;
  document.querySelectorAll('[data-view]').forEach((s) => { s.hidden = s.id !== id; });
  document.querySelectorAll('#nav button').forEach((b) => b.setAttribute('aria-current', b.dataset.go === id ? 'page' : 'false'));
  document.querySelector('#nav [aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (id !== 'watch') vid.pause();
  if (id === 'home') hv.play?.().catch(() => {}); else hv.pause();
  if (id === 'machine' && current.media?.explorer && $('#explorer').dataset.for !== current.base) { const ex = $('#explorer'); ex.dataset.for = current.base; ex.name = current.base; ex.src = current.media.explorer; }   // the explorer reads which product to show from its frame's name
  if (id === 'sandbox' && $('#sb-root').dataset.for !== current.id) { $('#sb-root').dataset.for = current.id; $('#sb-root').innerHTML = ''; sb = current.sandbox($('#sb-root'), { exportMachine: current.design ? exportMachine : null }); }
  if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
  if (!keepScroll) scrollTo({ top: 0 });
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (id && id !== view && document.getElementById(id)?.hasAttribute('data-view')) go(id); });

// Film scripts, the glossary and the quizzes stay in the pack data; this layout does not draw them.

// ---------------------------------------------------------------- render one pack
function render(p) {
  current = p;
  const draft = p.status === 'draft', ok = has(p);
  $('#draft').hidden = !draft;
  $('#reg').textContent = p.regulatoryNote ? ` Regulated product: ${p.regulatoryNote}` : '';
  document.title = `Build a ${p.name}`; $('#pname').textContent = p.name;
  $('#nav').innerHTML = VIEWS.filter(([id]) => ok[id]).map(([id, n]) => `<button data-go="${id}">${n}</button>`).join('');

  // home
  $('#home').classList.toggle('nofilm', !p.media); $('#h-film').hidden = !p.media;
  $('#h-title').textContent = `How to build a ${p.name.replace(/ machine$/, '').replace(/-/g, '\u2011')}.`;
  $('#h-say').textContent = draft ? p.summary : 'Welcome. Six parts, taken in order: each one prepares you for the next.';
  $('#h-go').textContent = 'Begin'; $('#h-go').dataset.go = 'watch';
  if (p.media) { hv.poster = p.media.poster; if (hv.getAttribute('src') !== p.media.film) hv.src = p.media.film; hv.loop = true; }

  // watch
  $('#w-title').textContent = p.media ? (p.films?.[0]?.title || 'The film') : 'The basics';
  $('#w-say').textContent = p.primer.title;
  $('#stage').hidden = !p.media; $('#fmt').hidden = !p.media;
  if (p.media) setFormat(matchMedia('(min-width: 700px)').matches || !p.media.film ? 'land' : 'reel');   // landscape on a laptop, reel on a phone
  $('#tri').innerHTML = p.primer.cards.map((c) => { const good = (c.rows || []).find((r) => r[0] === 'Good for');
    return `<div><div class="big">${esc(c.big)}<small>${esc(String(c.unit || '').toLowerCase())}</small></div><p>${esc(c.text)}</p>${good ? `<p class="lim">${esc(good[1])}</p>` : ''}</div>`; }).join('');
  $('#w-more').hidden = true;

  // machine
  $('#m-title').textContent = p.systemsTitle;
  $('#m-say').textContent = p.media?.explorer ? 'Click a part to pull it out, turn it around, and see who sells it in India.' : `${p.systems.length} systems, ${p.subsystems.length} subsystems.`;
  $('#explorer').hidden = !p.media?.explorer;
  $('#sys').innerHTML = p.systems.map((s) => `<div><h3>${esc(s.name)}</h3><p>${esc(s.job)}</p>
    ${p.subsystems.filter((x) => x.system === s.id).map((x) => `<button data-sub="${esc(x.id)}"><i>${esc(x.id)}</i>${esc(x.name)}</button>`).join('')}</div>`).join('');
  $('#flow').textContent = p.flow || '';
  $('#m-more').hidden = true;

  renderPrinciples(p); renderProcess(p); renderBuild(p);
  $('#foot').textContent = draft ? `Draft outline for ${p.name}. Not reviewed.` : `${p.name}. An illustration, not a validated design. Content last checked ${p.checked}.`;
  go(ok[view] ? view : 'home', true);
}

// ---------------------------------------------------------------- film: reel or landscape (narration is recorded into the films)
const vid = $('#vid'), hv = $('#h-vid');
$('#h-film').addEventListener('click', () => go('watch'));
if (matchMedia('(prefers-reduced-motion: reduce)').matches) hv.removeAttribute('autoplay'); else hv.autoplay = true;
function setFormat(f) {
  const m = current.media, was = vid.currentTime || 0, playing = !vid.paused, src = f === 'land' ? m.filmLand : m.film;
  document.querySelectorAll('#fmt [data-f]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.f === f));
  $('#stage').classList.toggle('reel', f !== 'land');
  if (vid.getAttribute('src') === src) return;
  vid.poster = f === 'land' ? m.posterLand : m.poster; vid.src = src;
  if (was) vid.addEventListener('loadedmetadata', () => { vid.currentTime = was; if (playing) vid.play().catch(() => {}); }, { once: true });
}
document.querySelectorAll('#fmt [data-f]').forEach((b) => b.addEventListener('click', () => setFormat(b.dataset.f)));
// ---------------------------------------------------------------- principles
function renderPrinciples(p) {
  const fs = p.foundations || []; if (!fs.length) return;
  pSys = Math.min(pSys, fs.length - 1);
  const nm = (f) => p.systems.find((s) => s.id === f.system)?.name || f.name || 'Across all three';
  $('#p-side').innerHTML = fs.map((f, i) => `<button data-psys="${i}" aria-pressed="${i === pSys}">${esc(nm(f))}</button>`).join('');
  const f = fs[pSys];
  $('#p-big').textContent = f.big;
  $('#p-acc').innerHTML = f.principles.map((r) => `<details><summary>${esc(r.name)}</summary><div class="in"><p>${esc(r.idea)}</p>
    ${r.why ? `<p>${esc(r.why)}</p>` : ''}${r.tradeoff ? `<p><span class="lbl">The trade-off</span>${esc(r.tradeoff)}</p>` : ''}
    <p class="askq"><span>Ask of any design</span>${esc(r.ask)}</p>
    ${r.seen?.length ? `<div class="chips">${r.seen.map((id) => `<button data-sub="${esc(id)}">${esc(p.subsystems.find((x) => x.id === id)?.name || id)}</button>`).join('')}</div>` : ''}</div></details>`).join('');
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-psys]'); if (b) { pSys = +b.dataset.psys; renderPrinciples(current); } });

// ---------------------------------------------------------------- process: one stage at a time
function renderProcess(p) {
  stage = Math.min(stage, p.modules.length - 1);
  $('#rail').innerHTML = p.modules.map((m, i) => `<button data-stage="${i}" aria-pressed="${i === stage}"><i>${esc(m.n)}</i><b>${esc(m.title)}</b></button>`).join('');
  const m = p.modules[stage];
  const ph = (m.phases || []).filter((i) => p.manual?.[i]);
  $('#st').innerHTML = `<div><p class="q">${esc(m.question)}</p>${m.example ? `<p class="forthis"><span class="lbl">For this machine</span>${esc(m.example)}</p>` : ''}
    ${ph.length ? `<p class="inman"><span class="lbl">In the manual</span>${ph.map((i) => `<button data-phase="${i}">${esc(p.manual[i].title)}</button>`).join('')}</p>` : ''}</div>
    <div><dl><div><dt class="lbl">You produce</dt><dd>${esc(m.produce)}</dd></div><div><dt class="lbl">You move on when</dt><dd>${esc(m.gate)}</dd></div></dl>
    <ol>${m.ideas.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>${m.mistakes?.length ? `<p class="wrong">What usually goes wrong: ${esc(m.mistakes.join('. ').toLowerCase().replace(/(^|\. )(\S)/g, (x, a, c) => a + c.toUpperCase()))}.</p>` : ''}</div>`;
  $('#pr-more').hidden = true;
  const ms = p.milestones || [];
  $('#miles-say').textContent = ms.length ? 'Build and test repeat once for each milestone. Each is a working machine.' : ''; $('#miles-say').style.marginTop = '88px';
  $('#miles').innerHTML = ms.map((x) => `<div><b>${esc(x.name)}</b><span>${esc(x.reached)}</span></div>`).join(''); $('#miles').style.marginTop = '28px';
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-stage]'); if (b) { stage = +b.dataset.stage; renderProcess(current); } });

// ---------------------------------------------------------------- build: the reference material, one tab at a time
const TABS = [['manual', 'The manual', (p) => p.manual?.length && p.guide], ['order', 'Order', (p) => !p.manual?.length && p.buildOrder?.length], ['design', 'Worked example', (p) => !!p.design], ['parts', 'Parts', (p) => p.parts?.length],
  ['learn', 'Tools and courses', (p) => p.tools?.length || p.concepts?.length], ['files', 'Files', (p) => !!p.design]];
function renderBuild(p, openId) {
  const tabs = TABS.filter((t) => t[2](p)); if (!tabs.some((t) => t[0] === bTab)) bTab = tabs[0]?.[0];
  $('#b-say').textContent = p.manual?.length ? `${p.manual.length} steps, in the order you do them. Each ends in a check, and each milestone is a working machine.` : p.buildLede || '';
  $('#b-tabs').innerHTML = tabs.map(([id, n]) => `<button data-btab="${id}" aria-pressed="${id === bTab}">${n}</button>`).join('');
  const body = $('#b-body'), d = p.design, draft = p.status === 'draft', ms = (id) => p.milestones?.find((m) => m.id === id)?.name || '';
  if (bTab === 'design') {
    const n = d.numbers, sub = (id) => p.subsystems.find((x) => x.id === id)?.name || id;
    body.innerHTML = `<p class="warn">${esc(d.status)}</p>
      <div class="chain">${d.calcs.map((c) => `<details class="calc"><summary><b>${esc(c.title)}</b><span>${esc(c.result)}</span></summary><div class="in"><p>${esc(c.explain)}</p>
        <table class="kv">${c.steps.map((s) => `<tr><td>${esc(s.label)}</td><td class="why">${esc(s.how)}</td><td class="n">${esc(s.value)}</td></tr>`).join('')}</table>
        <p style="margin-top:14px">${esc(c.verdict)} <button data-sub="${esc(c.sub)}" style="color:var(--accent)">${esc(sub(c.sub))}</button></p></div></details>`).join('')}</div>
      <dl class="tiles"><div><dt>Design force</dt><dd>${n.design_force}<small>N</small></dd></div><div><dt>Stiffness needed</dt><dd>${n.stiffness}<small>N/µm</small></dd></div>
        <div><dt>Steps per mm</dt><dd>${n.steps_mm}</dd></div><div><dt>Motor torque</dt><dd>${n.torque}<small>N·m</small></dd></div><div><dt>Spindle</dt><dd>${n.spindle_w}<small>W</small></dd></div></dl>
      <div class="duo"><img src="${esc(d.drawing)}" alt="Line drawing of the 3-axis machine layout: base, slotted bed, two side beams, gantry and spindle">
        <div><h3>The layout those numbers give</h3><p class="say">${d.masses.envelope.width} × ${d.masses.envelope.depth} × ${d.masses.envelope.height} mm. The tall gap under the beam is deliberate: the tilting table for the 5-axis stage will sit there.</p></div></div>
      <div class="duo"><img src="${esc(d.plot)}" alt="Plot of the test program: a square groove, a circle inside it and a diamond inside that">
        <div><h3>The first program it runs</h3><table class="kv">${d.test.measures.map((r) => `<tr><td>${esc(r[0])}</td><td class="why">${esc(r[2])}</td></tr>`).join('')}</table></div></div>
      <div class="more"><details><summary>Assumptions<span>${d.assumptions.length}</span></summary><div class="in scroll"><table class="kv">${d.assumptions.map((a) => `<tr><td>${esc(a[0])}</td><td class="n" style="white-space:normal">${esc(a[1])}</td><td class="why">${esc(a[2])}</td></tr>`).join('')}</table></div></details>
        <details><summary>Motion control parameters<span>LinuxCNC</span></summary><div class="in scroll"><table class="kv"><tr><th>Axis</th><th>Steps per mm</th><th>Top speed</th><th>Acceleration</th><th>Travel</th></tr>
          ${d.axes.map((a) => `<tr><td>${esc(a.axis)}</td><td class="n">${a.scale}</td><td class="n">${a.max_vel} mm/s</td><td class="n">${a.max_acc} mm/s²</td><td class="n">${a.min} to ${a.max} mm</td></tr>`).join('')}</table></div></details>
        <details><summary>Mass check<span>CAD against the motor sums</span></summary><div class="in scroll"><table class="kv"><tr><th>Axis</th><th>Structure in CAD</th><th>Assumed</th><th>Left for bought parts</th></tr>
          ${d.masses.rows.map((r) => `<tr><td>${esc(r[0])}</td><td class="n">${r[1]} kg</td><td class="n">${r[2]} kg</td><td class="n">${r[3]} kg</td></tr>`).join('')}</table><p class="quiet" style="margin-top:12px;max-width:70ch">${esc(d.masses.verdict)}</p></div></details></div>`;
  } else if (bTab === 'manual') {
    const mine = (stepsDone[p.id] ||= {}), M = p.manual, cnt = (list) => [list.filter((k) => mine[k]).length, list.length];
    const [a, b] = cnt(M.flatMap((x) => x.steps)), next = M.findIndex((x) => x.steps.some((k) => !mine[k]));
    if (!p.milestones.some((m) => m.id === bMs)) bMs = M[Math.max(0, next)].ms;
    const first = !document.querySelector('.gs'), was = new Set([...document.querySelectorAll('.gs[open]')].map((e) => +e.dataset.ph)); if (openId != null) { was.clear(); was.add(openId); } else if (first && next >= 0) was.add(next);
    body.innerHTML = `<p class="say" style="margin:0 0 28px">${a === b ? 'Every step is done.' : `${a} of ${b} checks done. Next: ${esc(M[next].title.toLowerCase())}.`}</p>
      <div class="g-sys">${p.milestones.map((m) => { const [x, y] = cnt(M.filter((q) => q.ms === m.id).flatMap((q) => q.steps)); return `<button data-bms="${esc(m.id)}" aria-pressed="${m.id === bMs}">${esc(m.name)} <span class="num quiet">${x}/${y}</span></button>`; }).join('')}</div>` +
      M.map((q, i) => { if (q.ms !== bMs) return ''; const [x, y] = cnt(q.steps);
        return `<details class="gs${x === y ? ' full' : ''}" data-ph="${i}"${was.has(i) ? ' open' : ''}><summary><span class="id">${String(i + 1).padStart(2, '0')}</span><span class="nm">${esc(q.title)}</span><span class="ct">${x}/${y}</span></summary>
          <p class="needs">${esc(q.aim)}</p>
          ${q.practise?.length ? `<p class="needs side2"><span class="lbl">Practise first in the sandbox</span>${q.practise.map(([n, name]) => `<button class="lnk" data-bench-go="${n}">${esc(name)}</button>`).join('')}</p>` : ''}
          ${q.buy ? `<p class="needs side2"><span class="lbl">Have in hand</span>${esc(q.buy)} <button class="lnk" data-btab="parts">Suppliers</button></p>` : ''}
          <ol>${q.steps.map((k) => { const [id, n] = k.split('.'), st = p.guide[id].steps[+n], sub = p.subsystems.find((s) => s.id === id);
            return `<li class="gstep${mine[k] ? ' done' : ''}"><input type="checkbox" id="st-${k}" data-step-key="${k}"${mine[k] ? ' checked' : ''}>
              <div><label class="do" for="st-${k}">${esc(st[0])}</label><p><b>Produces </b>${esc(st[1])}</p><p><b>Passes when </b>${esc(st[2])}</p><p><button class="subl" data-sub="${esc(id)}">${esc(sub?.name || id)}</button></p></div></li>`; }).join('')}</ol>
          <p class="donewhen"><span class="lbl">This step is done when</span>${esc(q.done)}</p></details>`; }).join('');
  } else if (bTab === 'order') {
    body.innerHTML = `<h3 style="max-width:30ch;font-size:26px">${esc(p.buildTitle || '')}</h3><p class="say" style="margin-bottom:32px">${esc(p.buildLede || '')}</p><ol class="steps">${p.buildOrder.map(([t, dd, m]) => `<li><div><b>${esc(t)}</b><span>${esc(dd)}</span>${m ? ` <em>${esc(ms(m))}</em>` : ''}</div></li>`).join('')}</ol>`;
  } else if (bTab === 'parts') {
    body.innerHTML = `<p class="warn" style="margin-bottom:32px">${esc(p.sourcingNote || '')}</p><div class="leads">${p.parts.map((c) => `<div class="lead"><b>${esc(c.name)}</b>
      ${c.vendors?.length ? `<ul>${c.vendors.map((v) => `<li>${/^https:\/\//.test(v.url || '') && !draft ? `<a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.name)}</a>` : esc(v.name)}, ${esc(v.place)}</li>`).join('')}</ul>` : `<p class="none">${esc(c.vendorNote || 'No supplier found yet')}</p>`}</div>`).join('')}</div>`;
  } else if (bTab === 'learn') {
    body.innerHTML = `<h3>Tools</h3><table class="kv" style="max-width:860px">${p.tools.map((t) => `<tr><td>${esc(t.job)}</td><td class="why">${t.candidates?.length ? esc(t.candidates.join(', ')) : 'To be chosen'}</td></tr>`).join('')}</table>
      <h3 style="margin-top:56px">Courses, in the order to take them</h3><table class="kv" style="max-width:860px">${p.concepts.map((c) => `<tr><td>${esc(c.area)}</td>
        <td class="why">${!draft && /^https:\/\//.test(c.url || '') ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.course)}</a>, ${esc(c.by)}` : 'Course still to be picked'}</td></tr>`).join('')}</table>`;
  } else if (bTab === 'files') {
    body.innerHTML = `<p class="say" style="margin-top:0">Everything in the worked example as files, with the two scripts that generate them.</p>
      <table class="kv" style="max-width:860px;margin-top:28px">${d.files.map((f) => `<tr><td class="n">${esc(f.name)}</td><td class="why">${esc(f.what)}</td></tr>`).join('')}</table>
      <button id="d-get" hidden>Download the design pack</button><p id="d-getnote" class="quiet" style="margin-top:12px"></p>`;
    wireDownload(d);
  }
  if (p.caution && bTab !== 'design') body.insertAdjacentHTML('beforeend', `<p class="warn" style="margin-top:56px">${esc(p.caution)}</p>`);
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-btab]'); if (t) { bTab = t.dataset.btab; return renderBuild(current); }
  const g = e.target.closest('[data-bms]'); if (g) { bMs = g.dataset.bms; return renderBuild(current); }
  const ph = e.target.closest('[data-phase]'); if (ph) return openPhase(+ph.dataset.phase);
  const bg = e.target.closest('[data-bench-go]'); if (bg) { go('sandbox'); sb?.bench(+bg.dataset.benchGo); }
});
function openPhase(i) { bTab = 'manual'; bMs = current.manual[i].ms; renderBuild(current, i); go('build', true); document.querySelector(`.gs[data-ph="${i}"]`)?.scrollIntoView({ block: 'start' }); }
document.addEventListener('change', (e) => { const c = e.target.closest('[data-step-key]'); if (!c) return;
  (stepsDone[current.id] ||= {})[c.dataset.stepKey] = c.checked; store.set('steps-done', stepsDone); renderBuild(current); });

// a minimal zip writer (stored, no compression) so the pack can be built in the browser from the page's own text files
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zipStore(files) {
  const enc = new TextEncoder(), chunks = [], central = []; let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name), crc = crc32(f.data), h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, 0, true); h.setUint16(12, 33, true);
    h.setUint32(14, crc, true); h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
    chunks.push(new Uint8Array(h.buffer), name, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, 0, true); c.setUint16(14, 33, true);
    c.setUint32(16, crc, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, offset, true);
    central.push(new Uint8Array(c.buffer), name);
    offset += 30 + name.length + f.data.length;
  }
  const cdSize = central.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, offset, true);
  return new Blob([...chunks, ...central, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
// The sandbox machine, written out in the same formats the reference machine uses, so it runs through the same
// scripts and loads into the same tools: a settings file for design.py and cad.py, LinuxCNC axis parameters, and the program.
async function sandboxFiles({ state: m, stepsMm, energy, failing, program }) {
  const enc = new TextEncoder(), text = async (f) => { const r = await fetch(`${current.design.filesBase}/${f}`); if (!r.ok) throw new Error(f); return r.text(); };
  const base = JSON.parse(await text('machine.json')), t = m.travel;
  const machine = { ...base, name: 'My sandbox machine', status: failing.length ? `Exported from the sandbox. These benches do not pass yet: ${failing.join(', ')}. Not reviewed by an engineer.` : 'Exported from the sandbox with every gate passing. The sandbox uses simplified models; not reviewed by an engineer.',
    requirements: { ...base.requirements, accuracy_mm: m.accuracy, materials: m.material },
    cut: { ...base.cut, tool_d_mm: m.tool, rpm: m.rpm, chip_load_mm: m.chip, axial_mm: m.depth, radial_mm: m.width, specific_energy_J_mm3: energy },
    moving_mass_kg: { ...base.moving_mass_kg, y: m.mass },
    drive: { ...base.drive, screw_d_mm: m.screw, screw_root_mm: +(m.screw * 0.81).toFixed(1), lead_mm: m.lead, microstep: m.micro, rapid_mm_min: m.rapid, accel_mm_s2: m.accel } };
  const v = (m.rapid / 60).toFixed(1);
  const ini = ['# LinuxCNC axis parameters, exported from the sandbox. A FRAGMENT, not a complete configuration:', '# it has no pin mapping or step timing, which depend on the interface card. Not yet run on LinuxCNC.', '',
    ...['X', 'Y', 'Z'].flatMap((ax, j) => { const lo = ax === 'Z' ? -base.travel_mm.z : 0, hi = ax === 'Z' ? 0 : t;
      return [`[AXIS_${ax}]`, `MAX_VELOCITY = ${v}`, `MAX_ACCELERATION = ${m.accel}`, `MIN_LIMIT = ${lo}`, `MAX_LIMIT = ${hi}`, '', `[JOINT_${j}]`, 'TYPE = LINEAR', `SCALE = ${stepsMm}`, `MAX_VELOCITY = ${v}`, `MAX_ACCELERATION = ${m.accel}`, `MIN_LIMIT = ${lo}`, `MAX_LIMIT = ${hi}`, 'HOME = 0', `HOME_SEQUENCE = ${ax === 'Z' ? 0 : 1}`, '']; })].join('\n');
  const readme = `My sandbox machine\n\n${machine.status}\n\nmachine.json   your settings, in the same format as the reference machine\naxes.ini       LinuxCNC axis parameters calculated from your screw and motor choices (a fragment)\nprogram.ngc    the G-code from the Control bench, exactly as you left it\ndesign.py      recalculates the full design from machine.json:  python3 design.py\ncad.py         regenerates the CAD layout from machine.json:     python3 cad.py  (needs CadQuery)\n\nBefore any of this goes near a real machine: have the design reviewed, run the program with no tool fitted,\nthen above the part, at reduced feed. The sandbox models one axis; design.py checks all three.\n`;
  return [['READ ME FIRST.txt', readme], ['machine.json', JSON.stringify(machine, null, 2) + '\n'], ['axes.ini', ini], ['program.ngc', `( Exported from the sandbox. Not yet run on a machine. )\n${program.trim()}\n`],
    ['design.py', await text('design.py.txt')], ['cad.py', await text('cad.py.txt')]].map(([name, body]) => ({ name, data: enc.encode(body) }));
}
async function exportMachine(info) {
  const dl = await window.claude?.use?.('downloads');
  if (!dl) return 'Saving files is not available in this view.';
  try { await dl.save({ filename: 'my-sandbox-machine.zip', data: zipStore(await sandboxFiles(info)) }); return 'Saved. The pack holds your settings, control parameters and program, with the scripts that regenerate the rest.'; }
  catch (e) { return e?.code === 'declined' ? 'Export cancelled.' : 'The files could not be saved here.'; }
}

async function buildPack(d) {
  const enc = new TextEncoder(), files = [{ name: 'READ ME FIRST.txt', data: enc.encode(`${d.name}\n\n${d.status}\n\nmachine.json holds every input. design.py and cad.py regenerate the rest from it.\nlayout.step is a layout model, not a manufacturing model. axes.ini is a fragment, not a complete LinuxCNC configuration.\ntest_part.ngc has not been run on a machine: run it first with no tool, then above the part, at reduced feed.\n`) }];
  for (const f of d.pack.files) { const r = await fetch(`${d.filesBase}/${f}`); if (!r.ok) throw new Error(f); files.push({ name: f.replace(/\.txt$/, ''), data: new Uint8Array(await r.arrayBuffer()) }); }
  return zipStore(files);
}
function wireDownload(d) {
  const btn = $('#d-get'), note = $('#d-getnote'); if (!btn) return;
  window.claude?.use?.('downloads').then((dl) => {
    if (!dl) { note.textContent = 'Downloading is not available in this view. The files are in the project source.'; return; }
    btn.hidden = false;
    btn.onclick = async () => {
      note.textContent = 'Preparing the pack.';
      try { await dl.save({ filename: d.pack.name, data: await buildPack(d) }); note.textContent = 'Saved.'; }
      catch (e) { note.textContent = e?.code === 'declined' ? 'Download cancelled.' : 'The pack could not be saved here.'; }
    };
  }) ?? (note.textContent = 'Downloading is not available in this view. The files are in the project source.');
}
window.buildPack = buildPack;

// ---------------------------------------------------------------- subsystem detail
const dlg = $('#subdlg');
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-sub]'); if (!b || !current) return;
  const p = current, x = p.subsystems.find((s) => s.id === b.dataset.sub); if (!x) return;
  const name = (id) => p.subsystems.find((s) => s.id === id)?.name || id;
  const links = (p.interfaces || []).filter((f) => f.between.includes(x.id));
  const prins = (p.foundations || []).flatMap((f) => f.principles).filter((r) => r.seen?.includes(x.id));
  const ms = x.from ? p.milestones?.find((m) => m.id === x.from)?.name : '', where = (p.manual || []).findIndex((q) => q.steps.some((k) => k.split('.')[0] === x.id));
  dlg.innerHTML = `<header><div><div class="id">${esc(x.id)}${ms ? `, from the ${esc(ms)} milestone` : ''}</div><h3 id="sd-name">${esc(x.name)}</h3></div><button class="x" id="sd-x">Close</button></header>
    <p class="job">${esc(x.job)}.</p>
    <h4>The question its design must answer</h4><p class="q">${esc(x.question)}.</p>
    ${links.length ? `<h4>What it must agree with</h4><ul>${links.map((f) => `<li><b>${f.between.filter((id) => id !== x.id).map((id) => esc(name(id))).join(', ')}</b>${esc(f.agree)}</li>`).join('')}</ul>` : ''}
    ${prins.length ? `<h4>Principles at work</h4><ul>${prins.map((r) => `<li><b>${esc(r.name)}</b>${esc(r.ask)}</li>`).join('')}</ul>` : ''}
    ${where >= 0 ? `<p style="margin-top:24px"><button id="sd-steps">Where it starts in the manual</button></p>` : ''}`;
  $('#sd-x').onclick = () => dlg.close();
  if ($('#sd-steps')) $('#sd-steps').onclick = () => { dlg.close(); openPhase(where); };
  if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
});
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

// ---------------------------------------------------------------- "What would you like to build?"
const answer = $('#answer'), agent = $('#agent'), bar = $('#answerbar');
const say = (text, steps = false) => { answer.textContent = text; bar.hidden = !text; agent.hidden = !steps; };
let busy = false;
$('#ask').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) return;
  const q = $('#q').value.trim();
  if (!q) return say('Type what you want to build, for example "robotic arm".');
  const lq = q.toLowerCase();
  const hit = Object.values(packs).find((p) => p.keywords.some((k) => lq.includes(k)));
  if (hit) { view = 'home'; render(hit); return say(`${hit.name} is the reviewed build shown here.`); }
  const sample = await window.claude?.use?.('sample');
  if (!sample) {
    const p = planned.find((x) => lq.includes(x.toLowerCase().split(' ')[0]));
    return say(`${p ? `${p} is planned but not built yet.` : `There is no reviewed build for "${q}" yet.`} Drafting an outline is not available in this view.`);
  }
  busy = true; say(`Drafting an outline for "${q}". This takes a minute or two.`, true);
  const steps = [...agent.children], mark = (i) => steps.forEach((li, j) => { li.className = j < i ? 'ok' : j === i ? 'on' : ''; });
  try {
    const r = await draftPack(q, sample, packs[defaultPack], mark);
    if (r.declined) say(r.declined); else { view = 'home'; render(r.pack); say(''); }
  } catch (err) {
    say(err?.code === 'rate_limited' ? 'Too many requests just now. Try again in a few minutes.'
      : err?.code === 'not_granted' ? 'Drafting needs permission to ask Claude, which was not given.'
      : 'The draft could not be completed. Try again, or rephrase what you want to build.');
  }
  busy = false;
});
$('#back').addEventListener('click', () => { view = 'home'; render(packs[defaultPack]); say(''); $('#q').value = ''; });

// the tutorial always opens on the welcome page
render(packs[defaultPack]);
window.site = { render, packs, go };
