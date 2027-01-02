# gta6fanpage.com – kompletní neoficiální průvodce GTA VI (v2)

Statický web: generátor v Node.js bez frameworku, data v JSON a dvojjazyčný obsah (angličtina na `/`, čeština na `/cs/`). Chatbot běží jako serverless funkce na Vercelu, záložně v PHP. Nasazení: **GitHub → Vercel**, doména u Webglobe.

```
npm install                          # fonty (Archivo, Mr Dafoe, JetBrains Mono)
npm run build                        # → dist/ (ostrý web: HTML, sitemap.xml, robots.txt, llms.txt, sw.js)
npm run preview                      # → dist-preview/ (relativní odkazy, náhled bez serveru)
node qa.mjs /index.html /cs/index.html …   # Playwright: 1280 a 390 px, chyby JS, přetečení
node tools/functest.mjs              # funkční test: hledání, porovnání, trackery, filtry, kvíz, mapa
node tools/functest2.mjs <g2> <g5>   # funkční test v2: postup příběhem, počítadla, peníze/hod, kvíz postav
node tools/shots.mjs /money-per-hour/index.html 1440 3 [light]   # snímky obrazovky do screens/
python3 tools/sanitize.py            # odstraní z textů „výzkumnické“ věty (spustit po přidání obsahu)
python3 tools/dedupe.py              # sloučí duplicitní návody (mapa duplicit ve skriptu)
```

## Struktura
- **`src/config.mjs`** – doména, datum vydání, Stripe odkazy, e-mail, Instagram webu (`social.instagram`; dokud je `null`, odkaz se nezobrazí).
- **`src/i18n.mjs`** – jazyky, URL segmenty, kapitoly a všechny texty rozhraní.
  - Nový jazyk znamená doplnit `T`, `CH`, `SEG` a pole `<jazyk>` v obsahu.
- **`src/build.mjs`** – generátor všech stránek:
  - návody, kapitoly, mise, vozidla, zbraně, postavy, gangy, mapa, zvířata, trofeje, sběratelské, cheaty, rádia, časová osa, hra, FAQ, slovníček;
  - nástroje: porovnání, můj postup, checklist na 100 % (`/100-percent-checklist/`), kvíz, Jaká postava jsi?, peníze za hodinu;
  - interaktivní mapa (`/map/`, `/cs/mapa/`) a stránka každé vrstvy s odškrtávacím seznamem;
  - cheaty: všech 61 kódů s výzvami, přepínač PS5/Xbox, kopírování, procvičení, odškrtávání;
  - herci a hlasy, trailery, co je nového, videa, tvůrci, podpora;
  - sekce Striptýzové kluby a noční život (`/strip-clubs/`, `/cs/striptyzove-kluby/`): rozcestník a stránka každého klubu;
  - vyhledávací index, PWA, sitemap.
- **`src/clubs.mjs`** – data sekce Striptýzové kluby: kluby, mise, noční život, videa, FAQ a zdroje. Jen obsah o hře, žádní skuteční lidé ani screenshoty z cizích webů. Návod `gta-6-strip-clubs-locations-access` nemá vlastní stránku, vede na tuto sekci.
- **`src/persona.mjs`** – otázky kvízu Jaká postava jsi? Jen z předstartovních oficiálních popisů, bez spoilerů.
- **`src/mapdata.mjs`** – data mapy: oblasti, vrstvy, rychlé sady a načítání `content/map/*.tsv`. Položky dostanou polohu v metrech hry na oficiální mapě:
  - když popis jmenuje známé místo z `content/map/landmarks.json`, položka stojí u něj (`near`);
  - jinak leží na spirále kolem středu oblasti a mapa ji označí „Přibližná poloha“ (příznak 8).
- **Podklad mapy** – oficiální mapa Leonidy od Rockstar Games (majitel webu ji schválil jen pro mapu; jinak žádné assety Rockstaru):
  - dlaždice `static/tiles/{z}/{x}/{y}.webp` (úrovně 0–6, nejvíc 2 px na metr) a `static/tiles/manifest.json` (které dlaždice existují; prázdné moře se nestahuje). Vyrábí je `python3 -I tools/tiles.py <gtadb.org/maps/tiles/6/day> static/tiles`;
  - `content/map/landmarks.json` (1 382 pojmenovaných míst, u 381 skutečná předloha) a `content/map/areas_geo.json` (středy, ohraničení a obrysy oblastí) vyrábí `python3 -I tools/mapgeo.py <landmarks.json z gtadb.org> <areas.json> content/map`;
  - zdroj dlaždic a poloh míst je repozitář gtadb.org (data CC BY 4.0). Uvedení autorů je v rohu mapy a nesmí zmizet.
  - Leaflet 1.9.4 (BSD-2) a Leaflet.markercluster 1.5.3 (MIT) se kopírují z `node_modules` do `/assets/vendor/`.
  - Vlastní JS a CSS se při buildu minifikují do `dist` přes **esbuild 0.24.2 (MIT, © Evan Wallace)**; bez esbuildu se jen zkopírují.
  - Vrstvy obchodů a služeb `clothing`, `barbers`, `paynspray`, `carwash` (od 19. 12. 2026) jsou v `content/map/pois.tsv` z našich návodů. Pobočky řetězců (stejný název víckrát ve vrstvě) se nepřichytávají k jedinému pojmenovanému místu jinde; pojmenované místo v oblasti dostane jen jedna pobočka, ostatní jsou přibližné.
  - Id položky je `<vrstva>-<hash>` a nesmí se měnit (navázané nalezené, oblíbené a poznámky uživatelů). Build hlídá duplicity a neznámé oblasti.
- **`src/art.mjs`** – vlastní SVG grafika: hero Vice City, motivy kapitol, schematická mapa, neonová tabule klubů. Žádné assety Rockstaru.
- **3D a hloubka (od 13. 12. 2026)** – vše je nadstavba nad rychlou 2D verzí:
  - `src/assets/leonida3d.js` – low-poly „Leonida ve 3D“ na titulní stránce a lokátor „Kde leží v Leonidě“ na stránkách regionů. Geometrie je z vlastní schematické mapy (`leonida3d()` v `src/art.mjs`) a oblastí v `src/mapdata.mjs`. `site.js` ho načte líně (IntersectionObserver), jen s WebGL a bez `prefers-reduced-motion` a úspory dat; na mobilu 30 FPS, mimo obraz se pozastaví. Bez 3D zůstává klikací 2D SVG. Od 18. 12. 2026 na titulní stránce po 2,5 s nečinnosti sama prolétá kamerou nad okresy (každý ~4 s, zvýrazní štítek i čip), najetí na čip okresu kameru přiblíží; jakýkoli pohyb myši nad scénou prohlídku zastaví. Na stránkách regionů (lokátor) se kamera nehýbe.
  - `src/assets/vendor/three-r170.module.min.js` – **three.js r170 (MIT, © three.js authors, licence v `src/assets/vendor/three.LICENSE.txt`)**, vendorované, žádné CDN. Build kopíruje celou složku `src/assets/vendor` do `/assets/vendor/`.
  - `src/assets/map3d.js` (od 14. 12. 2026) – 3D pohled na interaktivní mapě (tlačítko „3D“). Oficiální dlaždice na nakloněné ploše, reliéf pobřeží spočítaný z barvy moře v dlaždicích, věže podle počtu viditelných míst v oblasti, značky, přelety na okresy; ovládání myší, dotykem i klávesnicí, Esc vrátí 2D mapu na stejný výřez. `map.js` ho načte až po kliknutí (dynamický `import`), tlačítko se ukáže jen s WebGL a bez `prefers-reduced-motion` a úspory dat. Na mobilu 30 FPS a nižší rozlišení textury, kreslí se jen při pohybu a mimo obraz se zastaví. Používá stejné vendorované three.js r170 (MIT).
    - Od 16. 12. 2026 umí přelet ke konkrétnímu místu (`focus(it)`): „Ukázat na mapě“ v seznamu, klik na značku nebo tlačítko 3D v kartě místa. Místo označí maják (světelný sloup a kruh, pulzuje jen 3 s po příletu) a karta s krokováním ‹ › / [ ] po aktuálních výsledcích nebo po trase.
  - **Trasa sběru** (od 16. 12. 2026, `planRoute()` v `map.js`): nejbližší soused + 2-opt s limitem 60 ms přes nenalezená viditelná místa (nejvýš 700), start ve středu výřezu nebo u otevřeného místa. Kreslí se ve 2D (Leaflet polyline) i ve 3D (čára v `map3d.js`), po odškrtnutí místa se přepočítá. Místa s přibližnou polohou jdou podle středu oblasti.
  - `src/assets/stats3d.js` (od 17. 12. 2026) – „Všechna auta / zbraně v jednom grafu“ na stránkách Vozidla a Zbraně (`statSpace()` v `build.mjs`). Hned se kreslí 2D SVG bodový graf s odkazy (funguje bez JS); tlačítko „Zobrazit ve 3D“ se ukáže jen s WebGL a bez `prefers-reduced-motion` a úspory dat a 3D modul (stejné vendorované three.js r170, MIT) načte až po kliknutí. Otáčení myší, vodorovným tahem na dotyku a klávesnicí (šipky, +/−, [ ] krokování, Enter otevře stránku), filtr skupin sdílí 2D i 3D. Kreslí se jen při pohybu, na mobilu 30 FPS, mimo obraz stojí.
  - `src/assets/race3d.js` (od 18. 12. 2026) – „Závod na rovince ve 3D“ na stránce Nejrychlejší auta (`/fastest-cars/`, `/cs/nejrychlejsi-auta/`, `/pl/najszybsze-auta/`, blok v `build.mjs` „NEJRYCHLEJŠÍ AUTA“). Simulace z hodnocení Speed a Acceleration (v_max = 30 + 6·Speed, τ = 2 + 0,9·(10 − Acceleration)) běží v `site.js` a kreslí 2D dráhy (bez JS se ukáže výsledek výchozího závodu z buildu). 3D trať (procedurální silnice, palmy, siluety budov, slunce, auta z kvádrů podle třídy; stejné vendorované three.js r170, MIT) se načte líně přes IntersectionObserver jen s WebGL a bez `prefers-reduced-motion` a úspory dat; kreslí se jen při pohybu, na mobilu 30 FPS, mimo obraz stojí. Trať se 4 zatáčkami (2 km, `d=2000`) se simuluje numericky po 20 ms: v zatáčce (60 m) nejvýš 22 + 3,5·Handling m/s, brzdění 9 m/s²; ve 3D stojí u zatáček šipkové tabule. Odkaz `?r=id,id…&d=1600#race` sdílí závod; tlačítko „Závod“ je u každého auta se statistikami. „Moje garáž“ (od 18. 12. 2026): na stránce Vozidla sloupec „Mám“ (tracker `garage:<id>`, souhrn i na stránce Můj postup); tlačítko „Závod mé garáže“ (`?garage=1`) postaví na start 4 nejrychlejší vlastněná auta. Stránka má žebříček (ItemList), nejrychlejší ve třídách a FAQ (FAQPage).
  - Stránka Nejlepší zbraně (od 18. 12. 2026, `/best-weapons/`, `/cs/nejlepsi-zbrane/`, `/pl/najlepsze-bronie/`, blok „NEJLEPŠÍ ZBRANĚ“ v `build.mjs`): 3D stupně vítězů čistě v CSS pro každý typ zbraně (skóre = průměr Damage, Accuracy, Range; vybraná statistika se počítá dvakrát, přeřazení v `site.js` `[data-pod]`), žebříček 31 zbraní, FAQ a ItemList. Bez JS se ukáže vyvážené pořadí.
  - `src/assets/money3d.js` (od 18. 12. 2026) – „Panorama peněz“ na stránce Peníze za hodinu (`moneySky()` v `build.mjs`): 2D SVG panorama (budova = opakovatelný výdělek, výška ~ odmocnina z $/h, barva = riziko, odkazy na řádky tabulky) a 3D město na kliknutí. Sdílí komponentu `[data-s3d]` (tlačítko 3D, filtry, ovládání myší, dotykem i klávesnicí) s prostorem statistik; stejné three.js r170 (MIT).
  - Trasa sběru na mapě (od 17. 12. 2026) jde omezit na jednu oblast (tlačítko v seznamu oblasti) a sdílet odkazem: adresa nese `r=1`, `ra=<oblast>` a `c=x,y` (start); kdo odkaz otevře, dostane trasu přes svá nenalezená místa.
  - `src/assets/progress.js` (od 21. 12. 2026) – stránka Můj postup (`/my-progress/`, `/cs/muj-postup/`, `/pl/moje-postepy/`): „Síň postupu“ čistě v CSS 3D (věž za každý checklist + 6 skupin vrstev mapy, výška = procento, otáčení tažením, šipkami a tlačítky, Tab natočí věž dopředu; samovolné otáčení jen v obraze, na mobilu 30 FPS, ukáže se jen bez `prefers-reduced-motion` a úspory dat – jinak zůstává 2D přehled kroužků). „Přenos postupu do jiného zařízení“: whitelist klíčů z localStorage (`trk`, `prog`, `spoilers`, `cmp`, `cheat:plat`, `map:found*`, `map:profiles`, `map:profile`, `map:fav`, `map:notes`, `map:pins2`) se zabalí do odkazu `…#sync=G6P1.<deflate-raw, base64url>`, QR kódu nebo souboru JSON; otevřený odkaz ukáže náhled a nabídne sloučení nebo nahrazení. Nic se neposílá na server. QR kód kreslí `src/assets/vendor/qrcode-2.0.4.min.mjs` – **qrcode-generator 2.0.4 (MIT, © 2009 Kazuhiko Arase, licence v `src/assets/vendor/qrcode.LICENSE.txt`)**, vendorovaný, načítá se dynamickým `import` až po kliknutí na „Vytvořit odkaz“.
  - `src/assets/wvar.js` (od 28. 12. 2026) – „3D vitrína“ na stránkách variant zbraní (`/weapon-variants/<id>/`, `/cs/varianty-zbrani/…`, `/pl/warianty-broni/…`): vlastní SVG silueta podle typu zbraně (kreslená v `src/build.mjs`, `WV_SHAPES`, žádný model ani grafika ze hry), skript ji až v obraze vrství do hloubky v CSS 3D (bez knihovny, ~2 KB). Samovolné otáčení jen bez `prefers-reduced-motion` a úspory dat, na dotyku 30 FPS, mimo obraz stojí; tažení, šipky, tlačítka a náklon telefonu. Odškrtnutí variant (`trk` `wvars:<id>`) se propisuje do nalezených míst mapy (`map:found`, hlavní profil) a naopak – obsluha v `site.js`.
  - Mlha průzkumu na mapě (od 21. 12. 2026, `map.js`, přepínač v seznamu vrstev, `map:fog`): canvas v pane `fog` mezi plochami a značkami, mlhu protrhne každé nalezené místo (okruh 300 m); tlačítko ukazuje podíl prozkoumaných buněk mřížky 300 m, kde leží nějaké místo mapy; hodnota se ukládá do `map:explored` a stránka Můj postup ji ukazuje jako věž „Prozkoumaná Leonida“. Kreslí se jen po posunu a zoomu, bez animace.
  - Porovnání aut a zbraní kreslí 3D sloupce čistě v CSS (bez knihovny); odkaz `?c=vehicle:id,…` sdílí výběr.
  - Stránka každého vozidla a zbraně (od 15. 12. 2026) má „Srovnání se třídou“: stejné CSS 3D sloupce (`.c3d[data-c3d]`, `classFig()` v `build.mjs`) s průměrem a nejlepším ve třídě a pořadím v každé statistice. Bez JS se sloupce ukážou rovnou.
  - Stránka misí (od 15. 12. 2026) má „Cesta příběhem ve 3D“ (`road3d()` v `build.mjs`, stejný komponent `[data-tl3d]` jako časová osa s `data-start="progress"`): otevře se u první mise neodškrtnuté v trackeru, mise za postupem příběhem jsou rozmazané.
  - Přechody řízené scrollem jen v CSS (`animation-timeline`, kde ho prohlížeč umí): paralaxa vrstev úvodní scény a „náklon do hloubky“ 3D bloků při najetí do obrazu.
  - Časová osa má nad seznamem 3D „dálnici času“ (CSS 3D, `[data-tl3d]` v `site.js`); bez JS a s reduced-motion se nezobrazí a zůstává jen seznam.
  - Karty (`.pc`, `.tool`, `.dbc`, `.g`) se naklánějí za myší, na Androidu jemně podle náklonu telefonu.
  - Rozcestník „Co chceš udělat?“ (od 19. 12. 2026, `qhub()` v `build.mjs`, data `content/db/questions.json`, polský překryv `content/i18n/pl/db-questions.json`): otázky jsou `<details>` (fungují bez JS), otevřená se v CSS 3D rozloží (s reduced-motion bez animace), `site.js` otevře otázku z adresy `#q-<id>` a otevřenou do adresy zapíše. Odkazy `g:<id návodu>` (spoilerové se vynechají) a `p:<klíč stránky>`. Na titulní stránce je prvních 8 otázek jako čipy.
  - Oprava chyb (od 2. 1. 2027, `/fix-finder/`, `/cs/oprava-chyb/`, `/pl/naprawa-bledow/`, blok „PORADCE PŘI POTÍŽÍCH“ v `build.mjs`, data `content/db/fixes.json`, polský překryv `content/i18n/pl/db-fixes.json`): konzole + potíž → kroky od rychlých a bezpečných (úroveň 1) po poslední možnost (4), u každého kroku shoda zdrojů; zadání kódu chyby nebo hlášky vybere konzoli i potíž; vyzkoušené kroky v `localStorage` (`gta6:fix`), odkaz `#p=ps5&s=crash`; anglická zpráva pro podporu Rockstaru. `src/assets/fix.js` (~2,5 KB gzip, jen na této stránce) kreslí CSS 3D schodiště postupu (bez knihovny; s reduced-motion bez animace). Bez JS se ukážou všechny potíže s kroky pro obě konzole. Při každém patchi změnit `version` a kroky `upd-*`.
  - Skutečné předlohy (od 2. 1. 2027, `/real-life-locations/`, `/cs/skutecne-predlohy/`, `/pl/prawdziwe-odpowiedniki/`, blok „SKUTEČNÉ PŘEDLOHY“ v `build.mjs`): místa z `content/map/landmarks.json` se skutečnou předlohou (sloupec `real`, **data komunity gtadb.org, CC BY 4.0** – uvedení autorů je na stránce a nesmí zmizet), bez holých mapových kódů a duplicit. Otočné karty hra ↔ skutečnost (CSS 3D jen s `.is-3d` ze `site.js` a bez reduced-motion, jinak obě strany pod sebou), filtr `data-filterable`, mapový stůl `data-mt3` se sloupci po oblastech. Odkaz karty vede na mapu `#pl=x,y` – `map.js` místo přiblíží a otevře jeho kartu.
- **`src/assets/`**
  - `site.css` – design systém, tmavý a světlý motiv.
  - `site.js` – hledání, chat, spoilery podle postupu, trackery, porovnání, kvízy.
  - `map.js` – interaktivní mapa (Leaflet): oficiální podklad, shluky, klikací kraje a čtvrti s přiblížením a obrysem, názvy míst při přiblížení (bez překryvů), popisky uhýbající značkám, vrstvy, rychlé sady, filtry, profily hraní, oblíbené, poznámky, vlastní značky, záloha (soubor i kód), odkaz `#i=<id>`, celá obrazovka, zkratky.
  - `cheats.js` – přepínač PS5/Xbox, kopírování a procvičení kódu; `hundred.js` – vážený odhad 100 % a doplnění z mapy.
- **`content/guides/*.json`** – návody `{ "articles": [...] }`, schéma v `content/guides/SCHEMA.md`.
- **`content/db/*.json`** – databáze, schéma v `content/db/SCHEMA.md`:
  - `cheats.json` – 61 cheatů (kód `U/D/L/R`, kategorie, odemčení); generuje se ověřením ve 3 zdrojích;
  - `completion.json` – požadavky na 100 % s váhami;
  - `money.json` – peníze za hodinu;
  - `videos.json` a `media-core.json` – videa, tvůrci a komunity.
- **`content/db/strangers.json`** (od 17. 12. 2026) – 24 linek Strangers & Freaks a jejich 69 misí (kapitola, do trofeje / sporné / vlastní trofej, jen Jason / Lucia, zmeškatelné, jen v noci, Ultimate Edition). Stránka `/strangers-and-freaks/` ve všech jazycích s odškrtáváním (`strangers:<linka>:<n>`), filtry a odkazy na návody. Zapisovat jen to, na čem se shodnou aspoň 2 zdroje.
- **`content/changelog.json`** – záznamy pro stránku „Co je nového“ (`{date, en, cs}`). Denní úloha sem přidává, co změnila.
- **`api/chat.js`** – chatbot pro Vercel (proměnná `ANTHROPIC_API_KEY`).
  - Hledá v `dist/assets/search-<jazyk>.json` a odpovídá jen z obsahu webu.
  - Používá IDF relevanci a nepouští spoilery bez výslovného dotazu.
- **`server-php/chat.php`** – stejný chatbot pro klasický PHP hosting. Kopíruje se do `dist/api/` jen bez Vercelu.
- **`research/`**
  - `konkurence_v2.md` – srovnání s konkurencí a další kroky.
  - `gtabase_mapa.md` – rozbor GTABase (mapa, cheaty, 100 %, databáze) a matice pokrytí.
  - `titles_index.tsv` – seznam všech návodů pro kontrolu duplicit.

## Spoilery
- Perex průchodu misí se spoilerem, který popisuje děj, se veřejně (perex, meta popis, karty, hledání, llms.txt) nahradí obecným popisem `walkTeaser` z `i18n.mjs`; původní perex se ukáže jako „Shrnutí děje“ až za spoilerovým štítem. Jiné návody mohou mít pole `"teaser": {en, cs}`.
Položky se `"spoiler": true` se skryjí podle nastaveného postupu příběhem (0 = vše skryté, 1–5 = kapitola, 6 = dohráno).
- U průchodů misemi se kapitola bere z mise.
- U ostatních návodů se bere nejvyšší „Chapter N“ zmíněná v textu, jinak 6. Lze přepsat polem `"spoilerChapter": N`.

## Nasazení (Vercel + Webglobe DNS)
1. Nahrát obsah balíku do GitHub repozitáře.
2. Vercel → **Add New → Project** → importovat repozitář. Build `npm run build`, výstup `dist` (je v `vercel.json`).
3. Vercel → Settings → **Environment Variables**: `ANTHROPIC_API_KEY` (klíč z console.anthropic.com). Bez klíče chatbot odpovídá úryvky z webu.
4. Vercel → Settings → **Domains**: hlavní adresa je `www.gta6fanpage.com` (Production), `gta6fanpage.com` přesměrovává na www (308). Vercel ukáže DNS záznamy.
5. Webglobe → doména → DNS záznamy: `A` pro kořen (prázdné jméno) na `216.150.1.1` a `CNAME` pro `www` na hodnotu, kterou ukazuje Vercel (`28a31e304728349f.vercel-dns-017.com.`). AAAA záznamy pro kořen a `www` smazat. Záznamy pošty (mail, imap, pop3, smtp, MX, TXT) nechat.
6. Doména `gta6stripclub.com`: ve Vercelu → Domains přidat `gta6stripclub.com` i `www.gta6stripclub.com` (bez přesměrování v UI) a ve Webglobe nastavit jejich DNS stejně podle Vercelu. Přesměrování na `/strip-clubs/` (a `/cs/…` na `/cs/striptyzove-kluby/`) zařídí `vercel.json`.

Hesla a klíče nikdy nepatří do kódu. Klíče jdou do Environment Variables na Vercelu.

## Vyhledávače (SEO)
- Web má v hlavičce canonical, hreflang (en, cs, pl), Open Graph a strukturovaná data (WebSite + vyhledávání, Organization, VideoGame, Article, BreadcrumbList). `sitemap.xml` a `robots.txt` se generují při buildu.
- **Google Search Console:** služba typu *Doména* `gta6fanpage.com`, ověřená TXT záznamem `google-site-verification=…` ve Webglobe (TXT záznamy, jméno prázdné). Sitemapa: `sitemap.xml`.
- **Seznam Webmaster** (webmaster.seznam.cz): web `https://www.gta6fanpage.com`, ověření meta značkou – kód patří do `verify.seznam` v `src/config.mjs`. Stejně tak `verify.bing` pro Bing Webmaster Tools.
- **IndexNow** (Seznam, Bing a další): klíč je v `src/config.mjs` (`indexNow.key`) a web ho vystavuje v `/<klíč>.txt`. Hlášení je automatické: po každém produkčním buildu na Vercelu spustí `vercel.json` příkaz `node tools/indexnow.mjs --deploy`. Ten porovná novou sitemapu s živou a pošle jen nové, změněné a odstraněné stránky. První nasazení s touto funkcí (na webu ještě není `/indexnow-v1.txt`) pošle celou sitemapu. Výsledek je vidět v logu buildu na Vercelu a build kvůli IndexNow nikdy neselže. Ručně: `node tools/indexnow.mjs URL …`; `--print` jen vypíše odkazy na Seznam k otevření v prohlížeči.

## Stripe
Stripe → Payment Links → vytvořit dva odkazy: jednorázový s volitelnou částkou a měsíční. Vložit je do `support` v `src/config.mjs`.

Stripe zakazuje obsah pro dospělé, takže na webu nesmí být.

## Denní aktualizace
Naplánovaná úloha (Claude) jednou denně:
1. Projde oficiální kanály Rockstar Games a Take-Two (Newswire, Support, patch notes) a nejdůležitější herní weby a videa.
2. Doplní ověřené novinky a návody do `content/*.json` a zápis do `content/changelog.json`.
3. Spustí sanitize, build a QA.
4. Připraví balík k nahrání.

Úloha nic nenahrává, nic neplatí a nezadává hesla.

## Pravidla obsahu
- Vlastní slova, žádné kopírování textů. U každého návodu zdroje.
- Stav `confirmed` jen s oficiální informací nebo 2+ nezávislými zdroji, jinak `reported`.
- Žádná oficiální grafika, loga ani screenshoty Rockstar Games. Videa jen vložená z YouTube.
- Žádný obsah pro dospělé.
