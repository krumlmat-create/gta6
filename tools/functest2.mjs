// Funkční test novinek V2b (postup příběhem, počítadla, peníze/hod, kvíz postav…)
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const pw = createRequire('/opt/npm-tools/node_modules/')('playwright');
const ROOT = path.resolve('dist-preview'); const ty = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': ty[path.extname(f)] || 'x' }); fs.createReadStream(f).pipe(r); }).listen(4196);
const U = (p) => 'http://localhost:4196' + p; const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); const out = [];
const G2 = process.argv[2], G5 = process.argv[3];
// postup příběhem
await pg.goto(U('/missions/index.html'));
out.push('missions hidden @0: ' + await pg.$$eval('tr.sp-hidden', (e) => e.length));
await pg.selectOption('[data-sp-prog]', '3'); await pg.waitForTimeout(100);
out.push('missions hidden @3: ' + await pg.$$eval('tr.sp-hidden', (e) => e.length) + ' (max data-sp of hidden: ' + await pg.$$eval('tr.sp-hidden', (e) => Math.min(...e.map((x) => +x.dataset.sp))) + ')');
out.push('prog stored: ' + await pg.evaluate(() => localStorage.getItem('prog')));
await pg.goto(U(G2)); out.push('ch2 guide auto-open @3: ' + await pg.$eval('.spoiler-wrap', (w) => w.classList.contains('is-open')));
await pg.goto(U(G5)); out.push('ch5 guide gated @3: ' + !(await pg.$eval('.spoiler-wrap', (w) => w.classList.contains('is-open'))) + ' / gate: ' + (await pg.textContent('.spoiler-gate__box b')));
await pg.click('[data-sp-set]'); out.push('after remember: prog=' + await pg.evaluate(() => localStorage.getItem('prog')) + ' open=' + await pg.$eval('.spoiler-wrap', (w) => w.classList.contains('is-open')));
// peek
await pg.evaluate(() => localStorage.setItem('prog', '0')); await pg.goto(U('/guides/index.html'));
const before = pg.url(); const card = await pg.$('a.g.sp-hidden'); if (card) { await card.click(); await pg.waitForTimeout(150); out.push('peek: ' + (await card.evaluate((c) => c.classList.contains('sp-peek'))) + ' stayed=' + (pg.url() === before)); } else out.push('peek: no hidden card');
// počítadla sběratelských
await pg.goto(U('/collectibles/index.html')); const st = await pg.$('.stepper'); for (let i = 0; i < 3; i++) await (await st.$('button[data-d="1"]')).click();
out.push('stepper: ' + await st.$eval('input', (o) => o.value) + ' ring ' + await pg.textContent('[data-trk-group="collectibles"] .ring span') + ' txt ' + await pg.textContent('[data-trk-group="collectibles"] [data-trk-txt]'));
// zvířata
await pg.goto(U('/wildlife/index.html')); const ch = await pg.$$('[data-trk^="wildlife:"]'); await ch[0].check(); await ch[1].check();
out.push('wildlife: ' + await pg.textContent('[data-trk-group="wildlife"] [data-trk-txt]'));
await pg.goto(U('/my-progress/index.html')); out.push('hub: ' + (await pg.$$eval('[data-trk-summary]', (e) => e.map((x) => x.dataset.trkSummary + '=' + x.querySelector('[data-trk-txt]').textContent))).join(' | '));
// peníze za hodinu
await pg.goto(U('/money-per-hour/index.html')); out.push('money top: ' + (await pg.$$eval('.mtop__c', (e) => e.map((x) => x.querySelector('.mtop__n').textContent + ' ' + x.querySelector('b').textContent.slice(0, 30)))).join(' | '));
out.push('money rows: ' + await pg.$$eval('.mtable tbody tr', (e) => e.length) + ', first: ' + await pg.$eval('.mtable tbody tr b.name', (e) => e.textContent.slice(0, 40)));
await pg.click('[data-f-chip="cat"][data-v="stranger"]'); out.push('chip stranger: ' + await pg.$$eval('.mtable tbody tr:not([hidden])', (e) => e.length));
await pg.click('[data-f-chip="rep"]'); out.push('+repeatable: ' + await pg.$$eval('.mtable tbody tr:not([hidden])', (e) => e.length));
// kvíz postav
await pg.goto(U('/which-character-are-you/index.html')); await pg.click('[data-p-start]'); for (let i = 0; i < 7; i++) { await pg.click('.quiz__opts button:nth-child(' + ((i % 4) + 1) + ')'); }
out.push('persona: ' + await pg.textContent('.persona__res h2') + ' url ' + pg.url().split('#')[1]);
await pg.goto(U('/which-character-are-you/index.html#r=lucia-caminos')); out.push('shared result: ' + await pg.textContent('.persona__res h2'));
// herci, trailery, novinky
await pg.goto(U('/cast-and-voice-actors/index.html')); out.push('cast rows ' + await pg.$$eval('tbody tr', (e) => e.length) + ' blurred ' + await pg.$$eval('tbody tr.sp-hidden', (e) => e.length));
await pg.goto(U('/trailers/index.html')); out.push('trailers ' + await pg.$$eval('.trl', (e) => e.length));
await pg.goto(U('/whats-new/index.html')); out.push('log ' + await pg.$$eval('.log li', (e) => e.length) + ' recent ' + await pg.$$eval('.glist .g', (e) => e.length));
await pg.goto(U('/cs/index.html')); out.push('cs tools: ' + (await pg.$$eval('.tools .tool b', (e) => e.map((x) => x.textContent))).join(', '));
console.log(out.join('\n')); console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none');
await b.close(); srv.close();
