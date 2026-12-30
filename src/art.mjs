// Vlastní ilustrace (žádné materiály Rockstaru): Vice-City-like soumrak, motivy kapitol.
// Deterministický pseudonáhodný generátor, aby se build neměnil mezi běhy.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function towers(n, x0, x1, base, hMin, hMax, fill, lit) {
  let out = '', x = x0;
  while (x < x1) {
    const w = 38 + rnd() * 70, h = hMin + rnd() * (hMax - hMin), top = base - h;
    const step = rnd() > 0.6;
    out += `<path d="M${x.toFixed(0)} ${base}V${(top + (step ? 22 : 0)).toFixed(0)}${step ? `h${(w * 0.18).toFixed(0)}v-12h${(w * 0.64).toFixed(0)}v12h${(w * 0.18).toFixed(0)}` : `h${w.toFixed(0)}`}V${base}Z" fill="${fill}"/>`;
    if (lit) {
      for (let wy = top + 30; wy < base - 12; wy += 14) for (let wx = x + 7; wx < x + w - 8; wx += 11) {
        if (rnd() < lit) out += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="5" height="7" fill="${rnd() > 0.82 ? '#FF9ED2' : '#FFD98A'}" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`;
      }
    }
    x += w + 4 + rnd() * 10;
  }
  return out;
}

const palm = `<symbol id="palm" viewBox="0 0 200 400"><path d="M104 400c3-90 2-190-10-270l9-2c13 82 15 182 11 272z" fill="currentColor"/><g fill="currentColor"><path d="M99 132C70 104 34 98 2 112c38-4 68 4 96 26z"/><path d="M101 128c10-36 40-62 86-66-40 12-66 34-80 72z"/><path d="M98 134c-36 8-62 36-70 74 18-32 42-54 74-66z"/><path d="M104 132c38 4 66 30 78 70-20-30-46-50-80-60z"/><path d="M100 126c-12-34-4-66 22-90-14 30-16 58-12 92z"/><path d="M98 130c-28-20-60-22-86-10 30 0 58 8 84 18z"/></g></symbol>`;

export function heroScene() {
  seed = 7;
  const far = towers(0, 560, 1600, 640, 70, 210, '#2B1656', 0.16);
  const mid = towers(0, 640, 1560, 668, 50, 150, '#1F0F42', 0.28);
  return `<svg class="scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
<defs>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140B2E"/><stop offset=".34" stop-color="#3A1460"/><stop offset=".58" stop-color="#A12E73"/><stop offset=".76" stop-color="#FF6F4A"/><stop offset=".9" stop-color="#FFB861"/></linearGradient>
 <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0B8"/><stop offset=".55" stop-color="#FFB45E"/><stop offset="1" stop-color="#FF4F7B"/></linearGradient>
 <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C2477E"/><stop offset=".35" stop-color="#4A1C6B"/><stop offset="1" stop-color="#140B2E"/></linearGradient>
 <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#140B2E" stop-opacity="0"/><stop offset="1" stop-color="#140B2E"/></linearGradient>
 <linearGradient id="lside" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#140B2E" stop-opacity=".92"/><stop offset=".55" stop-color="#140B2E" stop-opacity=".25"/><stop offset="1" stop-color="#140B2E" stop-opacity="0"/></linearGradient>
 <mask id="sunStripes"><rect width="1600" height="900" fill="#fff"/><g fill="#000"><rect x="0" y="470" width="1600" height="6"/><rect x="0" y="500" width="1600" height="9"/><rect x="0" y="533" width="1600" height="12"/><rect x="0" y="570" width="1600" height="15"/><rect x="0" y="610" width="1600" height="18"/></g></mask>
 <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <filter id="bigglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0"/></filter>
 ${palm}
</defs>
<rect width="1600" height="900" fill="url(#sky)"/>
<g class="hz-stars" fill="#FFE9F4" opacity=".7">${Array.from({ length: 36 }, () => `<circle cx="${(rnd() * 1600).toFixed(0)}" cy="${(rnd() * 260).toFixed(0)}" r="${(0.6 + rnd() * 1.4).toFixed(1)}"/>`).join('')}</g>
<g class="hz-sun"><circle cx="1110" cy="470" r="330" fill="#FF7A59" opacity=".38" filter="url(#bigglow)"/>
<circle cx="1110" cy="470" r="230" fill="url(#sun)" mask="url(#sunStripes)"/></g>
<g class="hz-far">${far}</g>
<g class="hz-mid">${mid}</g>
<!-- art deco hotely s neonem -->
<g class="deco">
 <path d="M980 668V470h36v-26h20v-30h40v30h20v26h36v198z" fill="#1A0C38"/>
 <path d="M998 668V490M1132 668V490" stroke="#2EE6D6" stroke-width="3" filter="url(#glow)" opacity=".9"/>
 <path d="M1036 444h40M1056 414v-26" stroke="#FF3E9A" stroke-width="3" filter="url(#glow)"/>
 <text x="1066" y="530" fill="#FF3E9A" font-family="Archivo Variable, Arial" font-weight="800" font-size="22" text-anchor="middle" letter-spacing="6" filter="url(#glow)" style="font-stretch:70%">HOTEL</text>
 <g fill="#FFD98A" opacity=".75">${Array.from({ length: 24 }, (_, i) => `<rect x="${1010 + (i % 6) * 18}" y="${560 + Math.floor(i / 6) * 22}" width="8" height="10"/>`).join('')}</g>
 <path d="M1190 668V540q0-40 60-40t60 40v128z" fill="#1A0C38"/>
 <path d="M1190 560q0-48 60-48t60 48" fill="none" stroke="#FFD36E" stroke-width="3" filter="url(#glow)"/>
 <text x="1250" y="600" fill="#2EE6D6" font-family="Archivo Variable, Arial" font-weight="800" font-size="18" text-anchor="middle" letter-spacing="4" filter="url(#glow)" style="font-stretch:70%">OCEAN</text>
 <path d="M820 668V560h120v108z" fill="#1A0C38"/><path d="M820 576h120" stroke="#FF8A3D" stroke-width="3" filter="url(#glow)"/>
</g>
<rect y="668" width="1600" height="232" fill="url(#sea)"/>
<g opacity=".85">${Array.from({ length: 14 }, (_, i) => { const y = 690 + i * 13; const w = 300 - i * 16; return `<rect x="${(1110 - w / 2 + (rnd() - 0.5) * 30).toFixed(0)}" y="${y}" width="${w.toFixed(0)}" height="${(2 + i * 0.25).toFixed(1)}" rx="2" fill="#FFC56B" opacity="${(0.75 - i * 0.045).toFixed(2)}"/>`; }).join('')}</g>
<g stroke="#FF9ED2" stroke-width="1.5" opacity=".35">${Array.from({ length: 18 }, () => { const x = rnd() * 1500, y = 700 + rnd() * 160; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}h${(20 + rnd() * 60).toFixed(0)}"/>`; }).join('')}</g>
<!-- most se světelnými stopami -->
<path d="M0 742 L1600 700 L1600 716 L0 772Z" fill="#12082A"/>
<path d="M0 752 L1600 704" stroke="#FF3E9A" stroke-width="3" filter="url(#glow)" stroke-dasharray="60 26" class="trail"/>
<path d="M0 764 L1600 711" stroke="#FFD36E" stroke-width="2.5" filter="url(#glow)" stroke-dasharray="40 30" class="trail trail--b"/>
<g color="#0E0722">
 <use href="#palm" x="-40" y="300" width="300" height="600"/>
 <use href="#palm" x="150" y="420" width="200" height="420"/>
 <use href="#palm" x="1380" y="380" width="260" height="520"/>
 <use href="#palm" x="1260" y="500" width="160" height="330"/>
</g>
<rect width="1600" height="900" fill="url(#lside)"/>
<rect width="1600" height="900" fill="url(#fade)"/>
<rect width="1600" height="900" filter="url(#grain)" opacity=".07"/>
</svg>`;
}

// Motivy kapitol (malé ilustrace na pohlednice)
const M = {
  zaciname: '<path d="M30 90V52l30-22 30 22v38z" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><path d="M52 90V68h16v22" fill="none" stroke="currentColor" stroke-width="6"/>',
  penize: '<rect x="18" y="40" width="84" height="46" rx="8" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="63" r="12" fill="none" stroke="currentColor" stroke-width="6"/><path d="M28 30h64" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
  pribeh: '<circle cx="44" cy="44" r="14" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="78" cy="44" r="14" fill="none" stroke="currentColor" stroke-width="6"/><path d="M22 96c2-18 12-28 22-28s20 10 22 28M56 96c2-18 12-28 22-28s20 10 22 28" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
  mapa: '<path d="M60 98S30 66 30 46a30 30 0 0 1 60 0c0 20-30 52-30 52z" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><circle cx="60" cy="46" r="10" fill="currentColor"/>',
  vozidla: '<path d="M16 76V62l12-20h52l16 20h8v14z" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><circle cx="36" cy="80" r="9" fill="currentColor"/><circle cx="88" cy="80" r="9" fill="currentColor"/>',
  zbrane: '<circle cx="60" cy="60" r="32" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 18v24M60 78v24M18 60h24M78 60h24" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
  policie: '<path d="M60 16l12 26 28 3-21 19 6 28-25-15-25 15 6-28-21-19 28-3z" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>',
  tajemstvi: '<path d="M60 20c-20 0-34 16-34 34 0 26 34 46 34 46s34-20 34-46c0-18-14-34-34-34z" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="54" r="9" fill="currentColor"/>',
  aktivity: '<circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" stroke-width="6"/><path d="M42 74l12-28 8 18 8-10 10 20" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>',
  postava: '<circle cx="60" cy="40" r="16" fill="none" stroke="currentColor" stroke-width="6"/><path d="M28 100c4-24 16-36 32-36s28 12 32 36" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
  technika: '<rect x="20" y="34" width="80" height="52" rx="10" fill="none" stroke="currentColor" stroke-width="6"/><path d="M40 60h16M48 52v16" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="76" cy="54" r="4" fill="currentColor"/><circle cx="84" cy="64" r="4" fill="currentColor"/>',
  novinky: '<path d="M22 30h62v60H30a8 8 0 0 1-8-8z" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><path d="M84 46h14v36a8 8 0 0 1-8 8H30M34 46h36M34 60h36M34 74h22" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
};
export const motif = (id) => `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">${M[id] || M.novinky}</svg>`;

// Schematická mapa Leonidy (není v měřítku, jen orientace regionů)
export function leonidaMap(regions = []) {
  const shapes = {
    'lummox-county': { d: 'M60 60 L420 40 L470 120 L300 170 L120 160 Z', lx: 250, ly: 105 },
    'leonard-county': { d: 'M300 170 L470 120 L520 260 L390 330 L330 260 Z', lx: 420, ly: 230 },
    'kelly-county': { d: 'M120 160 L300 170 L330 260 L390 330 L330 420 L200 360 L160 260 Z', lx: 250, ly: 290 },
    'vice-dale-county': { d: 'M390 330 L520 260 L560 420 L520 560 L430 560 L400 440 Z', lx: 475, ly: 430 },
    'mariana-county': { d: 'M200 360 L330 420 L400 440 L430 560 L330 600 L250 520 Z', lx: 320, ly: 500 },
    'leonida-keys': { d: 'M330 620 l40 10 l60 -6 l70 -20 l40 -14 l-8 18 l-70 26 l-70 10 l-58 -4 z', lx: 450, ly: 640 },
  };
  const known = new Set(regions.map((r) => r.id));
  return `<svg class="lmap" viewBox="0 0 640 700" role="group" aria-label="Leonida">
<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v8" stroke="currentColor" stroke-opacity=".08" stroke-width="3"/></pattern></defs>
<rect width="640" height="700" fill="url(#hatch)"/>
${Object.entries(shapes).map(([id, s]) => `<a class="lmap__r" data-region="${id}" href="#${id}"${known.size && !known.has(id) ? ' aria-disabled="true"' : ''}><path d="${s.d}"/><text x="${s.lx}" y="${s.ly}" text-anchor="middle">${id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).replace('Vice Dale', 'Vice-Dale')}</text></a>`).join('')}
</svg>`;
}

// Sekce Striptýzové kluby: svislá klubová tabule se třemi neonovými cedulemi (vlastní ilustrace, žádné assety Rockstaru).
// id s předponou cb- kvůli kolizím s ostatními SVG na stránce.
const CB_NEON = { cyan: '#3DF2FF', rose: '#FF2D8A', red: '#FF4B4B' };
const cbSign = (c, y) => {
  const col = CB_NEON[c.neon] || CB_NEON.rose, x = 80, w = 480, cx = x + w / 2;
  const label = c.id === 'delights-cabaret' ? `<text x="${cx}" y="${y + 66}" text-anchor="middle" class="sg-script" fill="none" stroke="${col}" stroke-width="2.4">Delights</text><text x="${cx}" y="${y + 94}" text-anchor="middle" class="sg-small" fill="${col}">CABARET</text>`
    : c.id === 'jack-of-hearts' ? `<path d="M${cx - 150} ${y + 58} c-22 -16 -32 -26 -32 -37 a16 16 0 0 1 32 -7 a16 16 0 0 1 32 7 c0 11 -10 21 -32 37z" fill="none" stroke="${col}" stroke-width="3"/><text x="${cx + 26}" y="${y + 52}" text-anchor="middle" class="sg-mid" fill="none" stroke="${col}" stroke-width="2">JACK OF</text><text x="${cx + 26}" y="${y + 90}" text-anchor="middle" class="sg-mid" fill="none" stroke="${col}" stroke-width="2">HEARTS</text>`
    : `<text x="${cx}" y="${y + 76}" text-anchor="middle" class="sg-big" fill="none" stroke="${col}" stroke-width="2.6">${c.name}</text>`;
  return `<g class="sg sg--${c.neon}" filter="url(#cb-glow)"><rect x="${x}" y="${y}" width="${w}" height="112" rx="16" fill="rgba(10,2,14,.6)" stroke="${col}" stroke-opacity=".6" stroke-width="2.5"/>${label}</g>`;
};
export const clubBoard = (clubs) => `<svg viewBox="0 0 640 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs>
 <linearGradient id="cb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E0313"/><stop offset=".6" stop-color="#2A0A32"/><stop offset="1" stop-color="#4A0F3E"/></linearGradient>
 <radialGradient id="cb-ball" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#FFF6FB"/><stop offset=".45" stop-color="#C9B2D6"/><stop offset="1" stop-color="#4B3360"/></radialGradient>
 <pattern id="cb-facets" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M0 0H11V11" fill="none" stroke="#1B0A24" stroke-opacity=".55" stroke-width="1.2"/></pattern>
 <filter id="cb-glow" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <linearGradient id="cb-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7F3" stop-opacity=".3"/><stop offset="1" stop-color="#FFE7F3" stop-opacity="0"/></linearGradient>
 <symbol id="cb-palm" viewBox="0 0 120 300"><path d="M62 300 C58 220 56 150 64 70" stroke="#0B0210" stroke-width="9" fill="none"/><path d="M64 70 C30 50 10 60 0 80 C26 66 44 66 64 74 M64 70 C96 46 116 54 120 74 C98 64 82 64 64 74 M64 70 C40 30 20 22 8 26 C30 36 48 52 64 72 M64 70 C84 26 104 18 116 22 C96 34 80 50 64 72 M64 70 C62 36 56 14 46 4 C60 22 64 44 66 72" stroke="#0B0210" stroke-width="7" fill="none" stroke-linecap="round"/></symbol>
</defs>
<rect width="640" height="720" fill="url(#cb-sky)"/>
${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 149) % 640}" cy="${(i * 61) % 260}" r="${i % 5 ? 1 : 1.6}" fill="#FFE7F3" opacity="${0.25 + (i % 4) * 0.15}"/>`).join('')}
<polygon points="320,78 170,720 280,720" fill="url(#cb-beam)" class="beam"/><polygon points="320,78 380,720 500,720" fill="url(#cb-beam)" class="beam beam--2"/>
<line x1="320" y1="0" x2="320" y2="44" stroke="#C9B2D6" stroke-width="2"/><circle cx="320" cy="78" r="34" fill="url(#cb-ball)"/><circle cx="320" cy="78" r="34" fill="url(#cb-facets)"/>
<g fill="#13041A">${[[0, 430, 110, 290], [100, 470, 90, 250], [450, 450, 90, 270], [530, 410, 110, 310]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}</g>
<g fill="#FF9BCB" opacity=".5">${Array.from({ length: 22 }, (_, i) => { const xs = [14, 112, 462, 548][i % 4]; return `<rect x="${xs + (i * 13) % 70}" y="${460 + (i * 37) % 220}" width="6" height="9"/>`; }).join('')}</g>
<rect x="72" y="150" width="496" height="520" rx="22" fill="#12041A" stroke="#3a1844" stroke-width="2"/>
${clubs.slice(0, 3).map((c, i) => cbSign(c, 172 + i * 146)).join('')}
<rect x="0" y="672" width="640" height="48" fill="#0B0210"/><path d="M0 690 H640" stroke="#FF2D8A" stroke-opacity=".35" stroke-width="2" stroke-dasharray="28 22"/>
<use href="#cb-palm" x="-24" y="400" width="120" height="300"/><use href="#cb-palm" x="548" y="390" width="120" height="310"/>
</svg>`;

// Interaktivní mapa: vlastní schematická mapa Leonidy (viewBox 1000×1500). Není to mapa Rockstaru:
// pobřeží, okresy a oblasti jsou zakreslené přibližně podle veřejných popisů.
const LB_LAND = [[60,110],[150,85],[250,90],[290,120],[340,128],[380,95],[470,85],[520,120],[580,125],[620,92],[720,80],[820,92],[860,150],[900,165],[930,130],[962,170],[958,300],[940,420],[962,520],[935,600],[950,690],[935,790],[925,870],[905,930],[895,975],[888,1040],[893,1100],[880,1160],[850,1210],[790,1240],[730,1247],[680,1240],[640,1228],[600,1216],[565,1196],[530,1172],[500,1187],[455,1197],[410,1187],[370,1197],[330,1207],[290,1187],[250,1162],[205,1152],[165,1112],[120,1087],[85,1062],[70,1012],[95,977],[80,932],[65,882],[95,847],[75,802],[85,762],[60,722],[40,692],[45,655],[80,630],[75,560],[55,500],[75,430],[55,370],[70,300],[50,220],[70,160]];
const LB_ISLANDS = [
  [[350,40],[372,30],[392,38],[386,54],[360,56]], [[410,48],[440,42],[452,56],[428,66],[408,60]], // Featherstone
  [[22,340],[38,332],[46,350],[30,362]], [[24,378],[36,374],[40,388],[26,390]], // Zephyr
  [[960,96],[978,92],[986,108],[968,114]], // Frampton
  [[22,560],[46,556],[54,592],[36,612],[18,596]], // Draper Island
  [[22,760],[38,756],[42,772],[26,778]], [[30,788],[44,786],[46,798],[32,800]], // Crude Islands
  [[22,1060],[46,1052],[60,1074],[52,1100],[28,1104],[16,1082]], // Belpoint
  [[964,622],[984,618],[990,646],[972,656],[962,640]], // Little Hardin
  [[944,862],[968,856],[976,890],[952,898]], // Vinewood Beach
  [[950,945],[970,940],[985,1000],[986,1080],[978,1140],[958,1138],[962,1080],[958,1000]], // Vice Beach
  [[896,982],[912,978],[916,996],[900,1000]], [[906,1004],[926,1002],[928,1020],[908,1022]], [[920,1028],[940,1026],[942,1044],[922,1046]], [[898,1052],[922,1050],[924,1072],[900,1074]], [[922,1074],[942,1072],[944,1090],[924,1092]], [[902,1094],[924,1092],[926,1112],[904,1114]], [[928,1110],[946,1108],[946,1126],[930,1128]], // Rialto
  [[540,1290],[590,1282],[604,1306],[580,1330],[546,1326]], [[602,1262],[626,1258],[632,1276],[610,1284]], // Key Lento, Shoeless Keys
  [[484,1328],[512,1324],[518,1344],[490,1350]], [[426,1386],[456,1382],[460,1404],[430,1410]], [[378,1412],[400,1410],[402,1426],[380,1428]], // Corsair, Abismo, Maroon
  [[284,1424],[316,1420],[322,1440],[290,1446]], [[184,1408],[216,1402],[222,1426],[190,1432]], [[160,1424],[176,1422],[178,1434],[162,1436]], // Permit, Riquezas
  [[70,1428],[128,1420],[138,1450],[96,1464],[66,1452]], // Goose Key (Mile Zero)
  [[306,1232],[330,1228],[334,1248],[310,1252]], // Bobcat Key
];
const LB_LAKES = [[612,650,52,70],[760,250,40,26],[650,332,26,16],[260,1015,30,19],[165,1005,17,11],[620,955,15,10]];
const LB_COUNTY_LINES = [
  [[55,500],[220,505],[380,486],[520,470],[620,478],[720,484],[962,520]],
  [[520,470],[540,580],[600,650],[562,760],[590,900]],
  [[80,932],[250,916],[420,906],[590,900]],
  [[590,900],[700,905],[905,930]],
  [[590,900],[600,1000],[640,1100],[640,1228]],
];
const LB_COUNTY_FILL = { lummox: [[60,110],[150,85],[250,90],[290,120],[340,128],[380,95],[470,85],[520,120],[580,125],[620,92],[720,80],[820,92],[860,150],[900,165],[930,130],[962,170],[958,300],[940,420],[962,520],[720,484],[620,478],[520,470],[380,486],[220,505],[55,500],[75,430],[55,370],[70,300],[50,220],[70,160]],
  kelly: [[55,500],[220,505],[380,486],[520,470],[540,580],[600,650],[562,760],[590,900],[420,906],[250,916],[80,932],[65,882],[95,847],[75,802],[85,762],[60,722],[40,692],[45,655],[80,630],[75,560]],
  leonard: [[520,470],[620,478],[720,484],[962,520],[935,600],[950,690],[935,790],[925,870],[905,930],[700,905],[590,900],[562,760],[600,650],[540,580]],
  vicedale: [[590,900],[700,905],[905,930],[895,975],[888,1040],[893,1100],[880,1160],[850,1210],[790,1240],[730,1247],[680,1240],[640,1228],[640,1100],[600,1000]],
  mariana: [[80,932],[250,916],[420,906],[590,900],[600,1000],[640,1100],[640,1228],[600,1216],[565,1196],[530,1172],[500,1187],[455,1197],[410,1187],[370,1197],[330,1207],[290,1187],[250,1162],[205,1152],[165,1112],[120,1087],[85,1062],[70,1012],[95,977]] };
const LB_COUNTY_LABEL = { lummox: [560, 262], kelly: [270, 650], leonard: [770, 700], vicedale: [690, 1120], mariana: [360, 1110] };
const lbPts = (p) => p.map(([x, y]) => `${x},${y}`).join(' ');
const lbPath = (p) => `M${p.map(([x, y]) => `${x} ${y}`).join('L')}Z`;
export const leonidaBase = (areas, counties) => `<svg class="lb" viewBox="0 0 1000 1500" role="img" aria-label="Leonida" data-lb>
<defs>
 <pattern id="lb-swamp" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M2 10q3-4 6 0M8 4q3-4 6 0" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="1.4"/></pattern>
 <pattern id="lb-city" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0H10V10" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="1"/></pattern>
 <pattern id="lb-waves" width="40" height="22" patternUnits="userSpaceOnUse"><path d="M2 12q8-6 16 0t16 0" fill="none" stroke="currentColor" stroke-opacity=".08" stroke-width="1.4"/></pattern>
</defs>
<rect class="lb-water" x="-500" y="-500" width="2000" height="2500"/><rect x="-500" y="-500" width="2000" height="2500" fill="url(#lb-waves)" class="lb-wave"/>
<g class="lb-landgrp">
 <path class="lb-land" d="${lbPath(LB_LAND)}"/>${LB_ISLANDS.map((p) => `<path class="lb-land" d="${lbPath(p)}"/>`).join('')}
 ${Object.entries(LB_COUNTY_FILL).map(([k, p]) => `<polygon class="lb-county lb-county--${k}" points="${lbPts(p)}"/>`).join('')}
 <path class="lb-swamp" d="M220 990L330 975L470 985L560 1010L600 1080L560 1150L470 1180L330 1190L240 1150L200 1080Z"/>
 <path class="lb-swamp" d="M165 845L250 840L300 870L270 900L190 905L150 880Z"/>
 <path class="lb-city" d="M716 948L800 940L880 945L888 1040L893 1100L880 1160L850 1205L790 1228L730 1230L716 1150Z"/>
 ${LB_LAKES.map(([cx, cy, rx, ry]) => `<ellipse class="lb-lake" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}
 <g class="lb-peaks">${[[150,300],[185,270],[220,300],[250,330],[180,345],[215,360],[120,330]].map(([x, y]) => `<path d="M${x - 18} ${y + 14}L${x} ${y - 16}L${x + 18} ${y + 14}Z"/>`).join('')}</g>
 <path class="lb-road" d="M600 1216L590 1250L566 1300L510 1336L444 1395L392 1418L300 1432L200 1416L100 1440"/>
 <path class="lb-road lb-road--hw" d="M880 1100L760 1020L700 900L640 700L620 480L560 300L520 190M760 1020L560 960L330 930L150 725L180 535L330 160M560 960L600 1216"/>
 ${LB_COUNTY_LINES.map((p) => `<polyline class="lb-border" points="${lbPts(p)}"/>`).join('')}
</g>
<g class="lb-labels">
 ${Object.entries(LB_COUNTY_LABEL).map(([k, [x, y]]) => `<text class="lb-l lb-l1" x="${x}" y="${y}">${counties[k].name}</text>`).join('')}
 <text class="lb-l lb-l2 lb-l--city" x="800" y="1010">Vice City</text>
 ${Object.entries(areas).filter(([, a]) => a[4] >= 2).map(([id, a]) => `<text class="lb-l lb-l${a[4]}" x="${a[2]}" y="${a[3]}" dy="2.2em" data-area-label="${id}">${a[0]}</text>`).join('')}
 <text class="lb-l lb-lw" x="200" y="1250">Gulf of Leonida</text><text class="lb-l lb-lw" x="988" y="420" transform="rotate(90 988 420)">Atlantic Ocean</text>
</g>
<g class="lb-mk" data-mk></g>
</svg>`;

// Úvodní 3D scéna „Leonida ve 3D“: data pro low-poly model (assets/leonida3d.js) a rychlá 2D varianta (SVG s odkazy).
// Vše je z vlastní schematické mapy výše (LB_*) a z oblastí v src/mapdata.mjs – žádná data ani assety Rockstaru.
const L3_COLORS = { lummox: '#8B5CF6', kelly: '#FFB04A', leonard: '#2EE6D6', vicedale: '#FF3E9A', mariana: '#FF8A3D', keys: '#FFD36E' };
const L3_KEYS = LB_ISLANDS.filter((p) => p.every(([, y]) => y > 1220));
const L3_OTHER = LB_ISLANDS.filter((p) => !L3_KEYS.includes(p));
const L3_PEAKS = [[150, 300], [185, 270], [220, 300], [250, 330], [180, 345], [215, 360], [120, 330], [300, 250], [90, 260]];
const L3_CITY = [[716, 948], [800, 940], [880, 945], [888, 1040], [893, 1100], [880, 1160], [850, 1205], [790, 1228], [730, 1230], [716, 1150]];
// regions: [{ k, id, name, href }] – k je klíč okresu (lummox…) nebo 'keys'; towns: [{ name, x, y, k }]
export function leonida3d(regions, towns, labels) {
  const poly = (r) => (r.k === 'keys' ? L3_KEYS : [LB_COUNTY_FILL[r.k]]);
  const lbl = (r) => (r.k === 'keys' ? [470, 1370] : LB_COUNTY_LABEL[r.k]);
  const data = {
    regions: regions.map((r) => ({ ...r, c: L3_COLORS[r.k], p: poly(r), l: lbl(r) })),
    islands: L3_OTHER, lakes: LB_LAKES, peaks: L3_PEAKS, city: L3_CITY, towns,
  };
  const svg = `<svg class="l3d__svg" viewBox="0 20 1000 1460" role="group" aria-label="${labels.alt}">
<g class="l3d__isl">${L3_OTHER.map((p) => `<polygon points="${lbPts(p)}"/>`).join('')}</g>
${data.regions.map((r) => `<a class="l3d__r" href="${r.href}" data-k="${r.k}" style="--c:${r.c}"><title>${r.name}</title>${r.p.map((p) => `<polygon points="${lbPts(p)}"/>`).join('')}<text x="${r.l[0]}" y="${r.l[1]}">${r.name}</text></a>`).join('')}
<g class="l3d__lakes">${LB_LAKES.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}</g>
<g class="l3d__towns">${towns.map((t) => `<circle cx="${t.x}" cy="${t.y}" r="6"/>`).join('')}</g>
</svg>`;
  return { svg, data };
}

// Obrys Leonidy pro srovnání velikosti (stránka Velikost mapy): souš + ostrovy z vlastní schematické mapy,
// plocha v jednotkách viewBoxu (Gaussův vzorec), ze které se počítá měřítko km/jednotku pro zvolený odhad rozlohy.
export function leonidaShape() {
  const polys = [LB_LAND, ...LB_ISLANDS];
  const area = polys.reduce((s, p) => s + Math.abs(p.reduce((a, [x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; return a + x * y2 - x2 * y; }, 0)) / 2, 0);
  const xs = polys.flat().map(([x]) => x), ys = polys.flat().map(([, y]) => y);
  return { d: polys.map(lbPath).join(''), area, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}
