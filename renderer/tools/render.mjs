#!/usr/bin/env node
// Render a film frame by frame in headless Chromium and encode it with ffmpeg.
//   node tools/render.mjs ../cnc/film.js --stills 2,10,16      -> out/<film>/stills/*.jpg
//   node tools/render.mjs ../cnc/film.js                       -> out/<film>/video.mp4 (silent) + events.json
//   node tools/render.mjs ../cnc/film.js --only 3,4            -> re-render just those scene files
// Options: --chunk <seconds per scene file, default 6>  --workers <n, default 2>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const filmFile = path.resolve(args.find((a) => a.endsWith('.js')) || path.join(ROOT, '../cnc/film.js')), PRODUCT = path.dirname(filmFile);
const filmPath = 'product/' + path.basename(filmFile);     // the product folder is served at /product/, the renderer at /
const opt = (name, def) => { const i = args.indexOf('--' + name); return i < 0 ? def : args[i + 1]; };
const land = opt('format') === 'land';   // --format land renders the 1920 x 1080 cut
const name = path.basename(PRODUCT) + (land ? '-land' : '');
const OUT = path.join(ROOT, 'out', name);
fs.mkdirSync(path.join(OUT, 'scenes'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'stills'), { recursive: true });

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { ({ chromium } = await import('/opt/npm-tools/node_modules/playwright/index.mjs')); }

// tiny static server for the project folder
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]), base = u.startsWith('/product/') ? PRODUCT : ROOT, f = path.join(base, u.replace(/^\/product\//, '/'));
  if (!f.startsWith(base) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;
const url = `http://127.0.0.1:${port}/engine/index.html?film=${filmPath}${land ? '&format=land' : ''}`;

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist', '--disable-frame-rate-limit'] });
async function openPage() {
  const page = await browser.newPage({ viewport: land ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(url);
  await page.waitForFunction('window.ready === true', null, { timeout: 120000 });
  return page;
}
const shot = async (page, t) => {
  await page.evaluate((tt) => { window.film.renderFrame(tt); return new Promise((r) => requestAnimationFrame(() => r())); }, t);
  return page.screenshot({ type: 'jpeg', quality: 92 });
};

const first = await openPage();
const meta = await first.evaluate('window.film.meta');
fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify({ meta, events: await first.evaluate('window.film.events()') }, null, 1));

if (args.includes('--stills')) {
  for (const t of opt('stills').split(',').map(Number)) {
    const f = path.join(OUT, 'stills', `t${t.toFixed(2).padStart(6, '0')}.jpg`);
    const t0 = Date.now(); fs.writeFileSync(f, await shot(first, t));
    console.log(f, Date.now() - t0, 'ms');
  }
  await browser.close(); server.close(); process.exit(0);
}

// full render: one encoded file per scene chunk, then a stream-copy join
const fps = meta.fps, chunk = Number(opt('chunk', 6)), nScenes = Math.ceil(meta.duration / chunk);
const only = opt('only') ? opt('only').split(',').map(Number) : null;
const todo = [...Array(nScenes).keys()].filter((i) => !only || only.includes(i));
const sceneFile = (i) => path.join(OUT, 'scenes', `scene${String(i).padStart(2, '0')}.mp4`);
async function renderScene(page, i) {
  const f0 = Math.round(i * chunk * fps), f1 = Math.min(Math.round((i + 1) * chunk * fps), Math.round(meta.duration * fps));
  const tmp = sceneFile(i).replace('.mp4', '.part.mp4');
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', String(fps), tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('exit', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c)))));
  for (let f = f0; f < f1; f++) {
    const buf = await shot(page, f / fps);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await done;
  fs.renameSync(tmp, sceneFile(i));
  console.log(`scene ${i} done (${f1 - f0} frames)`);
}
const workers = Number(opt('workers', 2));
const pages = [first, ...(await Promise.all([...Array(workers - 1)].map(openPage)))];
const queue = todo.slice();
await Promise.all(pages.map(async (p) => { while (queue.length) await renderScene(p, queue.shift()); }));
await browser.close(); server.close();

const list = path.join(OUT, 'scenes', 'list.txt');
fs.writeFileSync(list, [...Array(nScenes).keys()].map((i) => `file '${sceneFile(i)}'`).join('\n'));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', path.join(OUT, 'video.mp4')]);
console.log('wrote', path.join(OUT, 'video.mp4'));
