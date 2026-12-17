# Backlog vylepšení webu

Backlog vede denní úkol „GTA6 Fanpage – denní vylepšování webu“. Položky jsou seřazené podle priority: nahoře jsou věci, kde jsme za konkurencí pozadu, a velká odlišení.
Stav je nové, rozpracované nebo hotové (s datem a číslem PR).

| # | Položka | Proč | Odhad | Stav |
|---|---|---|---|---|
| 1 | Doplnit body na mapu (dnes 1 204 míst ve 33 vrstvách) | vice-city.app měl přes 6 800 bodů týden po vydání (viz `konkurence_v2.md`, 12. 12. 2026) | průběžně, část každého běhu, nejdřív vrstvy s největší mezerou | nové |
| 8 | Stránky vedlejších úkolů Strangers & Freaks (PowerPyx jich má ~69) a štítky misí „zmeškatelná / jen Jason / jen Lucia“ | Za PowerPyx v rozsahu (viz `konkurence_v2.md`, 13., 14. a 17. 12. 2026) | 2–3 běhy | hotové 17. 12. 2026 jako jedna stránka `/strangers-and-freaks/` (24 linek, 69 misí, odškrtávání, filtry, trofej, zdroje KeenGamer + PowerPyx + games.gg, jen data ze 2 a více zdrojů); dál: popisy jednotlivých misí (kde začínají, odměny) a značky zadavatelů na mapě, až budou 2 zdroje s polohami |
| 3 | 3D pohled na mapě (náklon, perspektiva, přelety mezi regiony) | Odlišení od plochých map konkurence | 2 běhy | hotové 14. 12. 2026 (tlačítko „3D“ na mapě: dlaždice na nakloněné ploše s reliéfem pobřeží, věže podle počtu míst v oblasti, značky, přelety na okresy, klávesnice i dotyk); funguje i na všech stránkách vrstev; dál: přelet ke konkrétnímu místu z hledání přímo ve 3D |
| 4 | Rozšířit databáze: vozidla 89→599, zbraně 50→207, zvířata 25→255 | Úplnější databáze mají GTABase a meowdb | průběžně | nové |
| 10 | Štítky misí „zmeškatelná / jen Jason / jen Lucia“ i u hlavních misí (data z návodů, které už máme) | Nápad z PowerPyx a Dexerta, dá se udělat bez nových zdrojů | 1 běh | hotové 14. 12. 2026 (filtry a barevné štítky na stránce misí, štítky v návodech misí, přeložené typy misí) |
| 11 | Perex návodů misí bez spoilerů: např. návod Sunset prozrazuje v perexu (nad spoilerovým štítem) smrt postavy | Spoilerový filtr je naše silná stránka, perex ho obchází | 1 běh | hotové 15. 12. 2026 (průchody se spoilerem, jejichž perex popisuje děj, mají veřejně obecný popis v perexu, meta popisu, kartách, hledání i llms.txt; původní perex je „Shrnutí děje“ za štítem; u jiných návodů lze zadat pole `teaser`) |
| 6 | Polští tvůrci a komunity na stránce médií (db-media) | Polští návštěvníci teď vidí české YouTubery | 1 běh | rozpracované: 16. 12. 2026 polské komunity (GRYOnline.pl, PPE.pl, android.com.pl) s jazykovým štítkem, na /pl/ nahoře, nadpis „Komunita“ přeložený; polské YouTubery jsme dvěma hledáními nenašli ověřeně – zkusit příště konkrétní kanály (např. tvgry) přes WebFetch |
| 9 | 3D časová osa kapitol a událostí (e) | Zadání majitele, nikdo z konkurence nemá | 1–2 běhy | hotové 13. 12. 2026 pro události (CSS 3D „dálnice času“ na stránce časové osy); 15. 12. 2026 „Cesta příběhem ve 3D“ na stránce misí: všech 134 misí po kapitolách, start u první neodškrtnuté mise, skoky na kapitoly, spoilery rozmazané podle postupu |
| 2 | 3D úvodní scéna: low-poly Leonida z vlastních dat (schematická mapa v `src/art.mjs` a oblasti z `src/mapdata.mjs`) | Zadání majitele (víc 3D a interaktivity), silné odlišení od konkurence | 2–3 běhy | hotové 13. 12. 2026 (titulní stránka + lokátor na stránkách regionů); dál: přelety kamerou mezi okresy, víc terénu |
| 5 | Hloubka a paralaxa karet návodů, aut a zbraní (myš i náklon telefonu) | 3D styl celého webu | 1 běh | hotové 13. 12. 2026 (karty kapitol, nástrojů, databází a návodů; iOS náklon zatím ne – vyžaduje svolení) |
| 7 | 3D/animované srovnání statistik aut a zbraní | Srovnání máme, chybí mu působivé zobrazení | 1–2 běhy | hotové 13. 12. 2026 (CSS 3D sloupce, ukázka při prázdném výběru, sdílený odkaz `?c=`); 15. 12. 2026 3D srovnání se třídou na stránce každého vozidla a zbraně (průměr a nejlepší ve třídě, pořadí ve statistikách) |

Konkurenty ke sledování mimo seznam v zadání úkolu viz `konkurence_v2.md`, aktualizace 12. 12. 2026. Patří sem vice-city.app, state-of-leonida.com (map.stateofleonida.net), Leonida Guide a wotpack.ru/pl.

| 12 | Pole `teaser` (veřejný perex bez spoilerů) i u spoilerových návodů mimo průchody misemi, např. konce a volby | Navazuje na položku 11, perexy jiných návodů zatím jmenují mise a volby | 1 běh | hotové 16. 12. 2026 pro 3 návody, jejichž perex jmenoval mise nebo děj (nejtěžší mise 1–3 a 4–5, odemykací pistole); ostatních 27 spoilerových perexů prošlo kontrolou a děj neprozrazují |
| 13 | Přelet ke konkrétnímu místu z hledání přímo ve 3D mapě | Dokončení položky 3 | 1 běh | hotové 16. 12. 2026 (přelet z „Ukázat na mapě“, klikem na značku i tlačítkem 3D v kartě místa; maják, karta s popisem a krokování ‹ › / [ ]) |
| 14 | Plánovač trasy sběru (nejkratší pořadí nenalezených míst, 2D i 3D) | Velké odlišení: nikdo ze sledovaných ho nemá | 1 běh | hotové 16. 12. 2026; 17. 12. 2026 sdílení trasy odkazem (`#…&r=1&ra=<oblast>&c=x,y`) a trasa jen po vybrané oblasti |
| 15 | Polské FAQ „Jak…?“ (krátké samostatné odpovědi) | GRYOnline.pl má ~29 stránek FAQ, my FAQ v jedné databázi | 1–2 běhy | částečně pokryto: 17. 12. 2026 ověřeno, že máme 40 samostatných návodů „Jak…“ (howto-a) přeložených do PL a FAQ s ~60 dotazy; zbývá jen případné samostatné stránky jednotlivých dotazů FAQ |
| 17 | 3D „prostor statistik“: všechna auta a zbraně v jednom otočném bodovém grafu | Odlišení: konkurence má jen tabulky | 1 běh | hotové 17. 12. 2026 (stránky Vozidla a Zbraně, 2D SVG hned, 3D three.js na kliknutí); dál: totéž pro zvířata nebo peníze za hodinu, zvýraznění vybraných ze srovnání |
| 18 | Značky zadavatelů Strangers & Freaks na mapě | GTABase a mapy konkurence je mají | 1 běh | nové (potřeba 2 zdroje s polohou) |
| 16 | Minifikace vlastního JS a CSS při buildu | Rychlost: −19 % gzip site.js, −10 % site.css, −20 % map.js | 0,5 běhu | hotové 16. 12. 2026 (esbuild) |

## Hotovo
- 12. 12. 2026: IndexNow se posílá automaticky při každém produkčním nasazení na Vercelu (`node tools/indexnow.mjs --deploy` ve `vercel.json`). Ruční odesílání v kroku 3 zadání už není potřeba, stačí zkontrolovat řádky „IndexNow:“ v logu produkčního buildu.
