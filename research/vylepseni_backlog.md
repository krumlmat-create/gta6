# Backlog vylepšení webu

Backlog vede denní úkol „GTA6 Fanpage – denní vylepšování webu“. Položky jsou seřazené podle priority: nahoře jsou věci, kde jsme za konkurencí pozadu, a velká odlišení.
Stav je nové, rozpracované nebo hotové (s datem a číslem PR).

| # | Položka | Proč | Odhad | Stav |
|---|---|---|---|---|
| 1 | Doplnit body na mapu (dnes 1 204 míst ve 33 vrstvách) | vice-city.app měl přes 6 800 bodů týden po vydání (viz `konkurence_v2.md`, 12. 12. 2026) | průběžně, část každého běhu, nejdřív vrstvy s největší mezerou | nové |
| 8 | Stránky vedlejších úkolů Strangers & Freaks (PowerPyx jich má ~69) a štítky misí „zmeškatelná / jen Jason / jen Lucia“ | Za PowerPyx v rozsahu (viz `konkurence_v2.md`, 13. 12. 2026) | 2–3 běhy | rozpracované 13. 12. 2026: seznam 69 misí od 24 zadavatelů máme zatím jen z PowerPyx (GTABase a VGC je jednotlivě neuvádějí). Bez druhého zdroje nepublikovat; zkusit Game8, IGN, Fandom |
| 3 | 3D pohled na mapě (náklon, perspektiva, přelety mezi regiony) | Odlišení od plochých map konkurence | 2 běhy | nové |
| 4 | Rozšířit databáze: vozidla 89→599, zbraně 50→207, zvířata 25→255 | Úplnější databáze mají GTABase a meowdb | průběžně | nové |
| 6 | Polští tvůrci a komunity na stránce médií (db-media) | Polští návštěvníci teď vidí české YouTubery | 1 běh | nové |
| 9 | 3D časová osa kapitol a událostí (e) | Zadání majitele, nikdo z konkurence nemá | 1–2 běhy | hotové 13. 12. 2026 pro události (CSS 3D „dálnice času“ na stránce časové osy); dál: kapitoly příběhu se spoilerovou ochranou |
| 2 | 3D úvodní scéna: low-poly Leonida z vlastních dat (schematická mapa v `src/art.mjs` a oblasti z `src/mapdata.mjs`) | Zadání majitele (víc 3D a interaktivity), silné odlišení od konkurence | 2–3 běhy | hotové 13. 12. 2026 (titulní stránka + lokátor na stránkách regionů); dál: přelety kamerou mezi okresy, víc terénu |
| 5 | Hloubka a paralaxa karet návodů, aut a zbraní (myš i náklon telefonu) | 3D styl celého webu | 1 běh | hotové 13. 12. 2026 (karty kapitol, nástrojů, databází a návodů; iOS náklon zatím ne – vyžaduje svolení) |
| 7 | 3D/animované srovnání statistik aut a zbraní | Srovnání máme, chybí mu působivé zobrazení | 1–2 běhy | hotové 13. 12. 2026 (CSS 3D sloupce, ukázka při prázdném výběru, sdílený odkaz `?c=`); dál: 3D sloupce i na stránce vozidla/zbraně |

Konkurenty ke sledování mimo seznam v zadání úkolu viz `konkurence_v2.md`, aktualizace 12. 12. 2026. Patří sem vice-city.app, state-of-leonida.com (map.stateofleonida.net), Leonida Guide a wotpack.ru/pl.

## Hotovo
- 12. 12. 2026: IndexNow se posílá automaticky při každém produkčním nasazení na Vercelu (`node tools/indexnow.mjs --deploy` ve `vercel.json`). Ruční odesílání v kroku 3 zadání už není potřeba, stačí zkontrolovat řádky „IndexNow:“ v logu produkčního buildu.
