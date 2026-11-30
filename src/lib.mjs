// Sdílené pomocné funkce generátoru
import fs from 'node:fs';
import path from 'node:path';

export const esc = (s = '') => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const readJson = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
export const norm = (s = '') => String(s).replace(/ł/g, 'l').replace(/Ł/g, 'L').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const STOPW = new Set(['and', 'in', 'the', 'of', 'by', 'to', 'a', 'for', 'with', 'or', 'how', 'where', 'what', 'you', 'can', 'plus', 'it', 'is', 'v', 'na', 'do', 'i', 'k', 's', 'z', 'o', 'u', 'jak', 'co', 'kde', 'pro', 've', 'se', 'ze']);
// Slug: bez apostrofů, bez výplňových slov uvnitř (kromě „how to“), max. maxWords slov
const FILL = new Set(['and', 'in', 'the', 'of', 'by', 'a', 'an', 'for', 'with', 'or', 'it', 'its', 'is', 'on', 'at', 'from', 'your', 'v', 'na', 'do', 'i', 'k', 's', 'z', 'o', 'u', 've', 'se', 'ze', 'pro', 'w', 'we', 'dla', 'oraz', 'od', 'po', 'przy', 'czy', 'sie', 'ze', 'jest', 'sa']);
export function slugify(s, maxWords = 8) {
  const all = norm(s).replace(/['’]/g, '').replace(/gta\s*vi\b/g, 'gta 6').split(/[^a-z0-9]+/).filter(Boolean);
  let w = all.filter((x, i) => (x === 'to' ? all[i - 1] === 'how' : !FILL.has(x)));
  if (!w.length) w = all;
  w = w.slice(0, maxWords);
  while (w.length > 2 && STOPW.has(w[w.length - 1])) w.pop();
  return w.join('-');
}
export function writer(out) {
  return (rel, content) => { const f = path.join(out, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); };
}
// Česká typografie: nezlomitelné mezery po jednopísmenných předložkách a mezi číslem a jednotkou
export function typoCs(html) {
  return html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<[^>]+>)/g).map((p) => {
    if (!p || p.startsWith('<')) return p;
    return p.replace(/(^|[\s(„>])([vkszouaiVKSZOUAI]) (?=\S)/g, '$1$2 ').replace(/(\d) (Kč|%|GB|dní|let|hvězd|min|h)\b/g, '$1 $2').replace(/ – /g, ' – ');
  }).join('');
}
// Polská typografie: jednopísmenné spojky a předložky (a, i, o, u, w, z) nezůstávají na konci řádku
export function typoPl(html) {
  return html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<[^>]+>)/g).map((p) => {
    if (!p || p.startsWith('<')) return p;
    const one = /(^|[\s(„>])([aiouwzAIOUWZ]) (?=\S)/g; // dvakrát kvůli řetězení („i w domu“)
    return p.replace(one, '$1$2\u00a0').replace(one, '$1$2\u00a0').replace(/(\d) (zł|%|GB|dni|lat|min|h|km)\b/g, '$1\u00a0$2').replace(/ – /g, '\u00a0– ');
  }).join('');
}
export const words = (s) => String(s || '').split(/\s+/).filter(Boolean).length;
export const uniq = (arr, key) => { const s = new Set(); return arr.filter((x) => { const k = key(x); if (s.has(k)) return false; s.add(k); return true; }); };
