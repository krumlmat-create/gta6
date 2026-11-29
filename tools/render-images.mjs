// Vyrenderuje ikony PWA a og.png (1200x630) z vlastní ilustrace přes Playwright.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
import { heroScene } from '../src/art.mjs';
const pw = createRequire('/opt/npm-tools/node_modules/')('playwright');
const font = fs.readFileSync(path.resolve('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2')).toString('base64');
const script = fs.readFileSync(path.resolve('node_modules/@fontsource/mr-dafoe/files/mr-dafoe-latin-400-normal.woff2')).toString('base64');
const css = `@font-face{font-family:A;src:url(data:font/woff2;base64,${font}) format("woff2-variations");font-weight:100 900;font-stretch:62% 125%}@font-face{font-family:S;src:url(data:font/woff2;base64,${script})}body{margin:0}`;
const b = await pw.chromium.launch();
const pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
await pg.setContent(`<style>${css}.w{position:relative;width:1200px;height:630px;overflow:hidden;background:#140B2E}.w svg{position:absolute;inset:0;width:100%;height:100%}.t{position:absolute;left:70px;bottom:80px;color:#FFF4EC;font-family:A}.s{font-family:S;font-size:64px;color:#FF8A3D;text-shadow:0 0 18px rgba(255,138,61,.6);transform:rotate(-4deg);margin:0 0 4px}.h{font-weight:900;font-stretch:62%;font-size:150px;line-height:.86;text-transform:uppercase;margin:0}.g{background:linear-gradient(100deg,#FF3E9A,#FF6A5B 48%,#FFB04A);-webkit-background-clip:text;color:transparent}.u{margin-top:22px;font-size:26px;font-weight:700;letter-spacing:.02em;color:#E9DAF5}</style><div class="w">${heroScene()}<div class="t"><p class="s">Welcome to Leonida</p><p class="h">The complete<br><span class="g">GTA 6 guide</span></p><p class="u">gta6fanpage.com · walkthrough · maps · cars · trophies</p></div></div>`);
await pg.waitForTimeout(300); await pg.screenshot({ path: 'src/assets/og.png' }); // pak: python3 -c "from PIL import Image;Image.open('src/assets/og.png').convert('RGB').save('src/assets/og.jpg',quality=86,optimize=True,progressive=True)"; smazat og.png
for (const s of [192, 512]) {
  const p2 = await b.newPage({ viewport: { width: s, height: s } });
  await p2.setContent(`<style>${css}div{width:${s}px;height:${s}px;display:grid;place-items:center;background:linear-gradient(180deg,#FFB04A,#FF3E9A 60%,#8B5CF6);color:#fff;font-family:A;font-weight:900;font-stretch:62%;font-size:${s * 0.56}px;line-height:1}</style><div>VI</div>`);
  await p2.screenshot({ path: `src/assets/icon-${s}.png` });
}
await b.close(); console.log('images ok');
