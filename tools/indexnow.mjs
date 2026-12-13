// IndexNow: nahlásí URL webu vyhledávačům, které IndexNow podporují (Seznam, Bing, Yandex, Naver…).
// Jedno odeslání na api.indexnow.org se sdílí se všemi zapojenými vyhledávači.
// Klíč je v src/config.mjs (indexNow.key) a web ho vystavuje v /<klíč>.txt – musí být nasazený, jinak vyhledávač odmítne.
//
// Použití:
//   node tools/indexnow.mjs --deploy        – spouští se samo po produkčním buildu na Vercelu (vercel.json → buildCommand).
//       Porovná novou sitemapu s živou a nahlásí jen nové, změněné a odstraněné stránky.
//       První nasazení s touto funkcí (na webu ještě není /indexnow-v1.txt) nahlásí celou sitemapu.
//       Mimo produkční build na Vercelu nic nedělá a build nikdy neshodí.
//   node tools/indexnow.mjs                 – ručně: všechny URL ze sitemapy (dist/sitemap.xml)
//   node tools/indexnow.mjs URL [URL …]     – ručně: jen vybrané URL
//   node tools/indexnow.mjs --print [URL…]  – nic neposílá, vypíše odkazy na Seznam pro ruční otevření v prohlížeči
import fs from 'node:fs';
import { site, indexNow } from '../src/config.mjs';

const MARKER = 'indexnow-v1.txt';
const DIST = new URL('../dist/', import.meta.url);
const host = new URL(site.url).host;

const sameHost = (u) => { try { return new URL(u).host === host; } catch { return false; } };
function parseSitemap(xml) {
  const map = new Map();
  for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = /<loc>([^<]+)<\/loc>/.exec(block)?.[1];
    if (loc) map.set(loc, /<lastmod>([^<]*)<\/lastmod>/.exec(block)?.[1] || '');
  }
  return map;
}
const localSitemap = () => parseSitemap(fs.readFileSync(new URL('sitemap.xml', DIST), 'utf8'));
const get = (url, ms = 15000) => fetch(url, { signal: AbortSignal.timeout(ms), headers: { 'user-agent': 'gta6fanpage-indexnow' } });

async function submit(urls) {
  urls = [...new Set(urls)].filter(sameHost);
  if (!urls.length) { console.log('IndexNow: žádné URL k odeslání.'); return true; }
  let sent = 0;
  for (let i = 0; i < urls.length; i += 10000) {
    const body = { host, key: indexNow.key, keyLocation: `${site.url}/${indexNow.key}.txt`, urlList: urls.slice(i, i + 10000) };
    const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
    const ok = r.status === 200 || r.status === 202;
    console.log(`IndexNow: ${body.urlList.length} URL → HTTP ${r.status}${ok ? ' (přijato)' : ''}`);
    if (!ok) { console.log((await r.text()).slice(0, 500)); return false; }
    sent += body.urlList.length;
  }
  console.log(`IndexNow: odesláno ${sent} URL pro ${host}.`);
  return true;
}

async function deploy() {
  if (process.env.VERCEL_ENV !== 'production') { console.log('IndexNow: přeskočeno, není to produkční build na Vercelu.'); return; }
  const local = localSitemap();
  // Značka se musí zapsat při každém produkčním buildu, jinak by z webu zmizela.
  const writeMarker = () => fs.writeFileSync(new URL(MARKER, DIST), `${indexNow.key}\n`);
  let markerLive;
  try { markerLive = (await get(`${site.url}/${MARKER}`)).ok; } catch (e) {
    console.log(`IndexNow: živý web nejde načíst (${e.message}), nic se neposílá.`);
    writeMarker();
    return;
  }
  if (!markerLive) {
    console.log('IndexNow: první nasazení s IndexNow, posílám celou sitemapu.');
    // Když se odeslání nepovede, značka se nezapíše a příští nasazení to zkusí znovu.
    if (await submit([...local.keys()])) writeMarker();
    return;
  }
  writeMarker();
  let live;
  try {
    const r = await get(`${site.url}/sitemap.xml`, 20000);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    live = parseSitemap(await r.text());
  } catch (e) {
    console.log(`IndexNow: živou sitemapu nejde načíst (${e.message}), nic se neposílá.`);
    return;
  }
  const changed = [...local].filter(([u, lastmod]) => live.get(u) !== lastmod).map(([u]) => u);
  const removed = [...live.keys()].filter((u) => !local.has(u));
  console.log(`IndexNow: ${changed.length} nových nebo změněných a ${removed.length} odstraněných stránek.`);
  await submit([...changed, ...removed]);
}

const args = process.argv.slice(2);
const isDeploy = args[0] === '--deploy';
try {
  if (!indexNow.key) throw new Error('chybí indexNow.key v src/config.mjs');
  if (isDeploy) await deploy();
  else {
    const print = args[0] === '--print';
    if (print) args.shift();
    let urls = args.filter((u) => /^https?:\/\//.test(u));
    if (!urls.length) urls = [...localSitemap().keys()];
    urls = [...new Set(urls)].filter(sameHost);
    if (print) {
      for (const u of urls.slice(0, 100)) console.log(`https://search.seznam.cz/indexnow?url=${encodeURIComponent(u)}&key=${indexNow.key}`);
      if (urls.length > 100) console.log(`… a dalších ${urls.length - 100} URL. Velké dávky posílej bez --print.`);
    } else if (!(await submit(urls))) process.exitCode = 1;
  }
} catch (e) {
  console.log(`IndexNow: ${e.message}`);
  if (!isDeploy) process.exitCode = 1; // produkční build kvůli IndexNow nikdy neshodit
}
