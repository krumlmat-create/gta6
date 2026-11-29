// Snímky obrazovek po sekcích: node tools/shots.mjs /index.html [width] [count]
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const pw = createRequire('/opt/npm-tools/node_modules/')('playwright');
const ROOT = path.resolve('dist-preview'); const ty = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': ty[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(4192);
const [page = '/index.html', w = '1440', n = '4', theme = 'dark'] = process.argv.slice(2);
const b = await pw.chromium.launch(); const ctx = await b.newContext({ viewport: { width: +w, height: +w > 800 ? 900 : 844 } }); const pg = await ctx.newPage();
await pg.addInitScript((t) => { try { localStorage.setItem('theme', JSON.stringify(t)); } catch {} }, theme);
await pg.goto('http://localhost:4192' + page, { waitUntil: 'networkidle' }); await pg.waitForTimeout(1200);
await pg.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-in')));
fs.mkdirSync('screens', { recursive: true }); const base = page.replace(/[\/.]/g, '_');
for (let i = 0; i < +n; i++) { await pg.evaluate((y) => scrollTo(0, y), i * (+w > 800 ? 860 : 800)); await pg.waitForTimeout(250); await pg.screenshot({ path: `screens/s${w}${base}-${i}.png` }); }
await b.close(); srv.close(); console.log('ok');
