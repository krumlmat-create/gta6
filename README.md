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
- **`src/mapdata.mjs`** – data mapy: oblasti (souřadnice na vlastní schematické mapě), vrstvy, rychlé sady a načítání `content/map/*.tsv`.
  - Id položky je `<vrstva>-<hash>` a nesmí se měnit (navázané nalezené, oblíbené a poznámky uživatelů). Build hlídá duplicity a neznámé oblasti.
- **`src/art.mjs`** – vlastní SVG grafika: hero Vice City, motivy kapitol, schematická mapa, neonová tabule klubů. Žádné assety Rockstaru.
- **`src/assets/`**
  - `site.css` – design systém, tmavý a světlý motiv.
  - `site.js` – hledání, chat, spoilery podle postupu, trackery, porovnání, kvízy.
  - `map.js` – interaktivní mapa: vrstvy, rychlé sady, filtry, profily hraní, oblíbené, poznámky, vlastní značky, záloha (soubor i kód), odkaz `#i=<id>`, celá obrazovka, zkratky.
  - `cheats.js` – přepínač PS5/Xbox, kopírování a procvičení kódu; `hundred.js` – vážený odhad 100 % a doplnění z mapy.
- **`content/guides/*.json`** – návody `{ "articles": [...] }`, schéma v `content/guides/SCHEMA.md`.
- **`content/db/*.json`** – databáze, schéma v `content/db/SCHEMA.md`:
  - `cheats.json` – 61 cheatů (kód `U/D/L/R`, kategorie, odemčení); generuje se ověřením ve 3 zdrojích;
  - `completion.json` – požadavky na 100 % s váhami;
  - `money.json` – peníze za hodinu;
  - `videos.json` a `media-core.json` – videa, tvůrci a komunity.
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
Položky se `"spoiler": true` se skryjí podle nastaveného postupu příběhem (0 = vše skryté, 1–5 = kapitola, 6 = dohráno).
- U průchodů misemi se kapitola bere z mise.
- U ostatních návodů se bere nejvyšší „Chapter N“ zmíněná v textu, jinak 6. Lze přepsat polem `"spoilerChapter": N`.

## Nasazení (Vercel + Webglobe DNS)
1. Nahrát obsah balíku do GitHub repozitáře.
2. Vercel → **Add New → Project** → importovat repozitář. Build `npm run build`, výstup `dist` (je v `vercel.json`).
3. Vercel → Settings → **Environment Variables**: `ANTHROPIC_API_KEY` (klíč z console.anthropic.com). Bez klíče chatbot odpovídá úryvky z webu.
4. Vercel → Settings → **Domains**: přidat `gta6fanpage.com` a `www.gta6fanpage.com`. Vercel ukáže DNS záznamy.
5. Webglobe → DNS domény: nastavit záznamy přesně podle Vercelu. Obvykle je to `A` pro `@` a `CNAME` pro `www`.
6. Doména `gta6stripclub.com`: ve Vercelu → Domains přidat `gta6stripclub.com` i `www.gta6stripclub.com` (bez přesměrování v UI) a ve Webglobe nastavit jejich DNS stejně podle Vercelu. Přesměrování na `/strip-clubs/` (a `/cs/…` na `/cs/striptyzove-kluby/`) zařídí `vercel.json`.

Hesla a klíče nikdy nepatří do kódu. Klíče jdou do Environment Variables na Vercelu.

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
