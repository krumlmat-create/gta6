# gta6fanpage.com – český web s návody ke GTA VI

Statický web (Node.js generátor bez frameworku) + PHP chatbot. Hosting Webglobe.

```
npm install                    # jen font Overpass
node src/build.mjs             # → dist/ (ostrý web: HTML, sitemap.xml, robots.txt, llms.txt, .htaccess, api/)
PREVIEW=1 node src/build.mjs   # → dist-preview/ (relativní odkazy, náhled bez serveru)
node qa.mjs /index.html …      # Playwright: 1280 a 390 px, chyby JS, přetečení, screenshoty do screens/
```

## Struktura
- `src/config.mjs` – **jediné místo** pro nastavení: doména, datum vydání, kapitoly, menu, Stripe odkazy.
- `content/<kapitola>.json` – návody (schéma v `content/SCHEMA.md`). Každý návod má zdroje a stav *Ověřeno* / *Hlášeno hráči*.
- `content/tvurci.json` – videa (YouTube ID), tvůrci, komunity.
- `src/assets/` – CSS, JS (vyhledávání Ctrl K, chatbot, videa po kliknutí, spoilery), favicon.
- `api/chat.js` – chatbot pro Vercel (proměnná prostředí `ANTHROPIC_API_KEY`). `server-php/` – stejný chatbot pro klasický PHP hosting.

## Nasazení na Vercel (hlavní)
1. Repozitář na GitHubu → vercel.com → Add New → Project → Import. Nastavení se převezme z `vercel.json`.
2. Settings → Environment Variables → `ANTHROPIC_API_KEY` (klíč z console.anthropic.com) → Redeploy.
3. Settings → Domains → přidat `www.gta6fanpage.com` a `gta6fanpage.com`; DNS u Webglobe nastavit podle Vercelu.

## Nasazení na Webglobe (alternativa s PHP hostingem)
1. Ve Webglobe administraci zjistěte FTP údaje (server, uživatel, heslo) a ověřte, že hosting má PHP 8 s cURL.
2. Nahrajte **obsah** složky `dist/` do kořene webu (obvykle `www/` nebo `public_html/`), včetně `.htaccess`.
3. Chatbot: na serveru v `/api/` vytvořte `config.php` podle `config.example.php` a vložte klíč z console.anthropic.com. Bez klíče web funguje a chatbot odpovídá úryvky z návodů.
4. DNS domény gta6fanpage.com musí mířit na Webglobe hosting (u Webglobe obvykle automaticky, pokud je doména i hosting tam).

Doporučené automatické nasazení: repozitář na GitHubu + GitHub Action (FTP deploy). FTP heslo uložte do GitHub Secrets – nikdy do kódu.

## Stripe
Stripe → Payment Links → vytvořte dva odkazy (jednorázový s volitelnou částkou, měsíční předplatné) a vložte je do `support` v `src/config.mjs`.
Pozor: Stripe zakazuje obsah pro dospělé – na webu ani v odkazech nesmí být.

## Denní aktualizace
Naplánovaná úloha (Claude) jednou denně: projde Reddit a herní weby, doplní nové ověřené návody a novinky do `content/*.json`, spustí build + QA a nasadí.

## Pravidla obsahu
- Vlastní slova, žádné kopírování textů. U každého návodu zdroje.
- Žádná oficiální grafika, loga ani screenshoty Rockstar Games. Videa jen vložená z YouTube.
- Spoilery označit (`"spoiler": true`).
