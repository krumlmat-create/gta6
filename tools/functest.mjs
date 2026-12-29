// Funkční test interaktivních prvků v dist-preview
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const pw = createRequire('/opt/npm-tools/node_modules/')('playwright');
const ROOT = path.resolve('dist-preview'); const ty = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': ty[path.extname(f)] || 'x' }); fs.createReadStream(f).pipe(r); }).listen(4195);
const U = (p) => 'http://localhost:4195' + p; const b = await pw.chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
const out = [];
// vyhledávání s překlepem
await pg.goto(U('/index.html')); await pg.keyboard.press('Control+k'); await pg.waitForTimeout(250); await pg.keyboard.type('parashute'); await pg.waitForTimeout(1600);
out.push('search typo: ' + (await pg.$$eval('.palette__res b', (e) => e.slice(0, 4).map((x) => x.textContent))).join(' | '));
out.push('did you mean: ' + (await pg.$$eval('.palette__res .grp', (e) => e.map((x) => x.textContent).join(' '))));
await pg.fill('.palette__bar input', 'emerus'); await pg.waitForTimeout(300);
out.push('search vehicle: ' + (await pg.$$eval('.palette__res li a', (e) => e.slice(0, 3).map((x) => x.querySelector('.ty')?.textContent + ':' + x.querySelector('b')?.textContent))).join(' | '));
await pg.click('.palette__types .chip[data-type="trophy"]'); await pg.fill('.palette__bar input', 'deck'); await pg.waitForTimeout(300);
out.push('search trophy filter: ' + (await pg.$$eval('.palette__res b', (e) => e.slice(0, 3).map((x) => x.textContent))).join(' | '));
await pg.keyboard.press('Escape');
// cs vyhledávání bez diakritiky
await pg.goto(U('/cs/index.html')); await pg.keyboard.press('Control+k'); await pg.waitForTimeout(250); await pg.keyboard.type('jak setrast policii'); await pg.waitForTimeout(1600);
out.push('cs search: ' + (await pg.$$eval('.palette__res b', (e) => e.slice(0, 3).map((x) => x.textContent))).join(' | '));
// porovnání
await pg.goto(U('/vehicles/index.html')); const cmp = await pg.$$('[data-cmp]'); await cmp[0].click(); await cmp[1].click(); await cmp[7].click();
out.push('tray: ' + (await pg.textContent('.cmptray')).trim().replace(/\s+/g, ' '));
await pg.goto(U('/compare/index.html')); await pg.waitForTimeout(300); out.push('compare cards: ' + (await pg.$$eval('[data-compare] .ent__card b', (e) => e.map((x) => x.textContent).filter((x) => x.length > 3).slice(0, 3))).join(' | '));
// tracker
await pg.goto(U('/missions/index.html')); const chk = await pg.$$('[data-trk^="missions:"]:visible'); for (const c of chk.slice(0, 5)) await c.check(); await pg.waitForTimeout(200);
out.push('missions ring: ' + (await pg.textContent('[data-trk-group="missions"] .ring span')) + ' / ' + (await pg.textContent('[data-trk-txt]')));
await pg.goto(U('/my-progress/index.html')); await pg.waitForTimeout(200); out.push('hub: ' + (await pg.$$eval('[data-trk-summary] [data-trk-txt]', (e) => e.map((x) => x.textContent))).join(' | '));
// filtr + řazení
await pg.goto(U('/vehicles/index.html')); await pg.selectOption('[data-f="cls"]', 'motorcycle'); out.push('filter motorcycle: ' + (await pg.textContent('[data-count]')));
await pg.click('th[data-sort="num"]'); out.push('sorted first: ' + (await pg.$eval('tbody tr:not([hidden]) td a', (a) => a.textContent)));
// kvíz
await pg.goto(U('/quiz/index.html')); await pg.click('[data-q-start]'); await pg.click('.quiz__opts button'); out.push('quiz exp: ' + ((await pg.textContent('.quiz__exp')) || '').slice(0, 60));
// mapa
await pg.goto(U('/map/index.html')); await pg.waitForSelector('[data-imap].is-ready'); await pg.click('[data-preset="coll"]'); await pg.click('.arow[data-area]'); out.push('map panel: ' + ((await pg.textContent('.imap__list h2')) || '') + ', items ' + (await pg.$$eval('.imap__list .mi', (e) => e.length)));
// cheaty a 100 %
await pg.goto(U('/cheats/index.html')); await pg.click('[data-f-chip="cat"][data-v="filter"]'); out.push('cheats filters: ' + (await pg.$$eval('.chc:not([hidden])', (e) => e.length)));
await pg.goto(U('/100-percent-checklist/index.html')); await pg.check('[data-trk="h100:story"]'); await pg.waitForTimeout(100); out.push('100% after story: ' + (await pg.textContent('[data-h100-ring] span')));
// spoilery
await pg.goto(U('/missions/index.html')); const hiddenSp = await pg.$$eval('tr.sp-hidden', (e) => e.length); out.push('spoiler rows blurred: ' + hiddenSp);
// motiv
await pg.click('.top__tools [data-theme-toggle]'); out.push('theme: ' + (await pg.getAttribute('html', 'data-theme')));
console.log(out.join('\n')); console.log('ERRORS:', errs.length ? errs.join(' | ') : 'none');
await b.close(); srv.close();
