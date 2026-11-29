# Srovnání s konkurencí (v2, 29. 11. 2026)

Kontrolní otázka před každým dokončením: **má to konkurence lepší, nebo horší? Když lepší, doplnit a udělat lépe.**

Sledovaní konkurenti:
- **fanpagegta6.com** – komunitní a monetizační web.
- **gtavice.net** – nejstarší fanweb.
- **meowdb.com/gta6** – nejsilnější databáze.
- **PowerPyx a GTABase** – detailní návody.

## Matice funkcí

| Oblast | My (gta6fanpage.com) | fanpagegta6.com | gtavice.net | meowdb.com | Stav |
|---|---|---|---|---|---|
| Návody ve kapitolách | 329 návodů, 12 kapitol, EN + CS, zdroje u každého | – | ano (EN), méně | ano (EN) | **lepší** |
| Průchod misemi | celý příběh + tracker misí | – | – | mise (seznam) | **lepší** |
| Databáze (auta, zbraně, postavy, regiony, zvířata, trofeje, sběratelské, cheaty, rádia) | 694 položek, filtry, řazení, detailní stránky | – | částečně | ano, velmi široká | srovnatelné |
| Porovnání aut/zbraní | až 3 vedle sebe | – | – | jen auta | **lepší** |
| Peníze za hodinu | 68 způsobů, filtry, řazení, odhady a sporné údaje označené, odkazy na návody | – | – | ano | **lepší** (zdroje, filtry, kategorie) |
| Filtr spoilerů | podle postupu příběhem (kapitola 1–5 / dohráno), rozmazání + odkrytí kliknutím, automatické odemčení | – | – | výběr postupu | **srovnatelné / lepší** |
| Trackery (mise, trofeje, sběratelské s počítadly, zvířata) + přehled | ano, export/import, bez účtu | – | – | 100% checklist, deník zvířat | **lepší** (počítadla, přehled) |
| Mapa | schematická mapa okresů + místa (vlastní grafika) | – | památky | mapa regionů | slabší než interaktivní mapy s body (mapgenie) → **zvážit body míst, až budou souřadnice** |
| Hledání | překlepy, „mysleli jste“, typy výsledků, Ctrl+K, bez diakritiky | – | základní | základní | **lepší** |
| AI asistent nad obsahem webu | ano (EN/CS) | – | – | – | **jen my** |
| Kvízy | znalostní kvíz + Jaká postava jsi? | Boss quiz „brzy“ | – | – | **lepší** |
| Videa a tvůrci | 62 videí podle témat, 22 tvůrců, komunity | reakce tvůrců (feed) | videa, trailery | trailery | srovnatelné |
| Oficiální trailery | stránka trailerů (YouTube Rockstaru) + písně z trailerů | – | ano | ano + písně | srovnatelné |
| Herci a dabing | tabulka 39 postav, 36 s ověřeným hercem | – | – | ano | srovnatelné |
| Novinky / co je nového | changelog + naposledy upravené + kapitola novinek | – | ano | – | srovnatelné |
| Galerie screenshotů | **ne** (autorská práva Rockstaru) – jen vlastní grafika a vložená videa | – | ano | ano | vědomě vynecháno |
| Fórum / komentáře / účty | ne (statický web) – odkazy na komunity | účty, žebříčky, aukce | fórum, komentáře | – | vědomě vynecháno |
| Jazyky | EN + CS (další postupně) | EN | EN | EN | **lepší** |
| Rychlost, PWA, offline | statický web, PWA, service worker | – | těžší web | – | **lepší** |
| Sdílení | X, Facebook, Reddit, WhatsApp, Bluesky, e-mail, kopírovat | – | Bluesky, FB, X, e-mail | – | srovnatelné |

## Co dál zlepšovat (pořadí podle přínosu)

1. **Interaktivní mapa s body.**
   - Potřebuje souřadnice míst z vlastního mapování.
   - Nesmí používat mapu Rockstaru jako podklad.
2. **Více videí** (cíl 100+).
   - Těžit postupně, YouTube omezuje stahování stránek: max. pár videí za běh.
3. **Hodinové výdělky.**
   - Až vyjdou oficiální časy obnovy trezorů a obchodů, přepočítat strop.
   - Doplnit časy z vlastního měření.
4. **Další jazyky:** SK, DE, PL.
   - Stačí přidat slovník do `src/i18n.mjs` a pole `<jazyk>` do obsahu.
5. **Sporné údaje sjednocovat.** Každý den projít „reported“ položky, které už mají 2+ zdroje, a povýšit je na „confirmed“.


## Aktualizace 29. 11. 2026: GTABase
Podrobný rozbor GTABase (mapa, cheaty, 100 %, databáze) a matice pokrytí je v `research/gtabase_mapa.md`. Mapa má nově 1 204 míst ve 33 vrstvách a funkce, které GTABase dává jen ve VIP (vlastní značky bez limitu, profily hraní), zdarma.
