// IndexNow: nahlásí URL webu vyhledávačům, které IndexNow podporují (Seznam, Bing, Yandex, Naver…).
// Jedno odeslání na api.indexnow.org se sdílí se všemi zapojenými vyhledávači.
// Klíč je v src/config.mjs (indexNow.key) a web ho vystavuje v /<klíč>.txt – musí být nasazený, jinak vyhledávač odmítne.
//
// Použití:
//   node tools/indexnow.mjs                 – všechny URL ze sitemapy (dist/sitemap.xml)
//   node tools/indexnow.mjs URL [URL …]     – jen vybrané URL (např. nové a změněné stránky)
//   node tools/indexnow.mjs --print [URL…]  – nic neposílá, jen vypíše odkazy pro ruční odeslání (GET), např. přes WebFetch
import fs from 'node:fs';
import { site, indexNow } from '../src/config.mjs';

const args = process.argv.slice(2);
const print = args[0] === '--print';
if (print) args.shift();
const host = new URL(site.url).host;
let urls = args.filter((u) => /^https?:\/\//.test(u));
if (!urls.length) {
  const sm = fs.readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
  urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}
urls = [...new Set(urls)].filter((u) => new URL(u).host === host);
if (!indexNow.key) throw new Error('Chybí indexNow.key v src/config.mjs');
if (!urls.length) { console.log('Žádné URL k odeslání.'); process.exit(0); }

if (print) {
  for (const u of urls.slice(0, 100)) console.log(`https://search.seznam.cz/indexnow?url=${encodeURIComponent(u)}&key=${indexNow.key}`);
  if (urls.length > 100) console.log(`… a dalších ${urls.length - 100} URL – pro velké dávky použij odeslání bez --print.`);
  process.exit(0);
}

const body = { host, key: indexNow.key, keyLocation: `${site.url}/${indexNow.key}.txt`, urlList: [] };
let sent = 0;
for (let i = 0; i < urls.length; i += 10000) {
  body.urlList = urls.slice(i, i + 10000);
  const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) });
  console.log(`IndexNow: ${body.urlList.length} URL → HTTP ${r.status}${r.status === 200 || r.status === 202 ? ' (přijato)' : ''}`);
  if (r.status >= 400) { console.log(await r.text()); process.exitCode = 1; break; }
  sent += body.urlList.length;
}
console.log(`Odesláno ${sent} URL pro ${host}.`);
