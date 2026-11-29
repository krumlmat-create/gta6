// QA: node qa.mjs  – projde stránky dist-preview na 1280 a 390 px, hlásí chyby JS a přetečení, dělá screenshoty
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = createRequire('/opt/npm-tools/node_modules/')('playwright'); }
const ROOT = path.resolve('dist-preview'); const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(4190);
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['/index.html'];
fs.mkdirSync('screens', { recursive: true });
const b = await pw.chromium.launch(); const probs = [];
for (const vw of [{ w: 1280, h: 900, t: 'd' }, { w: 390, h: 844, t: 'm' }]) {
  const pg = await (await b.newContext({ viewport: { width: vw.w, height: vw.h } })).newPage();
  const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && !/Failed to load resource|ytimg/.test(m.text()) && errs.push(m.text()));
  for (const p of pages) {
    await pg.goto('http://localhost:4190' + p, { waitUntil: 'networkidle' }); await pg.waitForTimeout(200);
    await pg.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-in')));
    const ov = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (ov > 1) { const who = await pg.evaluate(() => { const W = document.documentElement.clientWidth; return [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > W + 1 && getComputedStyle(e).position !== 'fixed'; }).slice(0, 5).map((e) => e.tagName + '.' + (e.className && e.className.baseVal === undefined ? e.className : '') + ' ' + Math.round(e.getBoundingClientRect().right)); }); probs.push(`${vw.t} ${p} přetečení ${ov}px: ${who.join(' | ')}`); }
    await pg.screenshot({ path: `screens/${vw.t}-${p.replace(/[\/.]/g, '_')}.png`, fullPage: true });
  }
  if (errs.length) probs.push(vw.t + ' JS: ' + [...new Set(errs)].join(' | '));
}
await b.close(); srv.close(); console.log(probs.length ? probs.join('\n') : 'QA OK');
