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

## Aktualizace 12. 12. 2026: mapy, jazyky a SEO
- **vice-city.app**: komunitní interaktivní mapa. PC Guide psal o více než 6 800 bodech zájmu necelý týden po vydání. My máme 1 204 míst ve 33 vrstvách, takže v počtu bodů jsme **slabší**. Doplňování bodů je proto nahoře v `research/vylepseni_backlog.md`. Zdroj: https://www.pcguide.com/news/gta-6-interactive-map-already-has-more-than-6800-points-of-interest-as-fans-discover-leonida/
- **GTABase**: interaktivní mapa s trackerem postupu, jen anglicky. Tracker a vlastní značky máme také (zdarma), takže funkčně jsme **srovnatelní**; v jazycích jsme **lepší**. Zdroj: https://www.gtabase.com/gta-6/map/
- **Leonida Guide** (italská aplikace): mapa se 117 ověřenými místy, wiki a tracker. V počtu míst jsme **lepší**, wiki pokrýváme návody a databázemi. Zdroj: https://www.notebookcheck.net/Italian-made-GTA-6-companion-app-offers-interactive-map-and-source-backed-tracker.1453274.0.html
- **state-of-leonida.com / map.stateofleonida.net**: fanouškovská mapa celé Leonidy nad kartografií Yanis & gtadb.org. Psal o ní polský benchmark.pl. Sledovat. Zdroj: https://www.benchmark.pl/vice-city-to-dopiero-poczatek-zobacz-mape-calego-swiata-gta-6-7352342686115872a
- **Polsko**:
  - wotpack.ru/pl má jen strojově přeloženou stránku „Interaktywna mapa GTA 6“.
  - GRYOnline.pl má poradnik, ale interaktivní mapu GTA 6 jsme v jeho navigaci nenašli.
  - Od 12. 12. 2026 máme polsky celý web včetně mapy, takže jsme **lepší**.
- **Česko**: české weby (např. svetandroida.cz) o mapách GTA VI jen píšou zprávy a odkazují na anglické projekty. Českou interaktivní mapu s návody máme **jen my**.
- **SEO**:
  - Už máme canonical, hreflang en/cs/pl, strukturovaná data a sitemapu.
  - Nově máme ověřovací značky (Google, Seznam, Bing) a IndexNow (Seznam, Bing).

## Aktualizace 13. 12. 2026: PowerPyx a VGC
- **PowerPyx** (https://www.powerpyx.com/gta-6-full-walkthrough-all-missions/, https://www.powerpyx.com/guide/gta-6-grand-theft-auto-vi/)
  - **Lépe než my:** rozsah. Průchod má kolem 150 položek (prolog a kapitoly 1–5, značky „Optional“, „Missable“, „Jason/Lucia only“), zhruba 69 vedlejších úkolů Strangers & Freaks a desítky stránek sběratelských předmětů a „Standout“ vozidel. Silná značka (YouTube 1,25 mil. odběratelů).
  - **Hůř než my:** dlouhé ploché seznamy bez vyhledávání a filtrů v rámci stránky, duplicitní položky, žádné interaktivní nástroje (mapa, porovnání, tracker), jen angličtina, žádné 3D ani vizualizace.
  - **Co převzít jako nápad (vlastními slovy):** jednotné štítky misí „zmeškatelná / jen Jason / jen Lucia“ a varování „bez opakování misí, ukládej ručně“.
- **Video Games Chronicle** (https://www.videogameschronicle.com/guide/grand-theft-auto-6-complete-walkthrough-hub/, aktualizováno 10. 12. 2026)
  - **Lépe:** jeden přehledný rozcestník se sekcí „co potřebuješ vědět“ a jasnými upozorněními na body bez návratu (konec kapitoly 1, Sunset v kapitole 4).
  - **Hůř:** sběratelské předměty skoro chybí (3 položky), žádná mapa ani nástroje, komentáře za Patreonem, cenové tabulky hardwaru v návodu, jen angličtina.
- **Závěr:** v interaktivitě, jazycích a vizuálu jsme napřed; nově máme 3D Leonidu, 3D porovnání a lokátor regionů, které žádný z nich nemá. V počtu stránek vedlejších úkolů (Strangers & Freaks) a sběratelských předmětů jsme za PowerPyx – přidáno do backlogu.

## Aktualizace 14. 12. 2026: Dexerto a GTABase (Strangers & Freaks)
- **Dexerto** (https://www.dexerto.com/wikis/gta-6/strangers-and-freaks-locations/, aktualizováno 4. 12. 2026)
  - **Lépe než my:** samostatná stránka vedlejších úkolů s tvrzením o úplném pokrytí („28 nalezených“), u některých misí štítek „jen Jason“, odkazy na vlastní interaktivní mapu.
  - **Hůř než my:** v HTML je jen 5 z 28 řádků (zbytek za tlačítkem „Load More“), sloupec s názvy misí je chybně nadepsaný „Location“, u většiny chybí zadavatel, region i postava, žádné filtry, hledání ani odškrtávání, jen angličtina, překlepy v navigaci.
  - **Rozpor ve zdrojích:** Dexerto uvádí 28 misí, PowerPyx kolem 69. Položka 8 v backlogu proto dál čeká na shodu dvou zdrojů; nic nepublikujeme.
- **GTABase** (https://www.gtabase.com/side-missions/gta-6/strangers/): stránka Strangers & Freaks podle výsledků hledání existuje (i v němčině), ale z našeho prostředí se nenačetla. Zkusit příště přes jinou adresu (https://www.gtabase.com/gta-6/strangers-missions/).
- **3D:** ani jeden web nemá 3D pohled na mapu. Od dneška ho máme na interaktivní mapě (náklon, otáčení, přelety mezi okresy, „věže“ s počtem míst v oblasti) – **jen my**.

## Aktualizace 15. 12. 2026: AlcastHQ a FinalBoss (Strangers & Freaks), GTABase znovu
- **AlcastHQ** (https://alcasthq.com/gta-6-strangers-and-freaks/, publikováno 11. 12. 2026)
  - **Lépe než my:** jedna dlouhá stránka se všemi vedlejšími úkoly Strangers & Freaks seřazenými podle zadavatele (uvádí 66 položek včetně dvou, které ke Strangers nepatří), u několika poznámka o kapitole a „jen Jason/Lucia“. Hledání v hlavičce webu.
  - **Hůř než my:** u většiny misí chybí postava, místo i informace, zda jde promeškat; seznam se na stránce opakuje dvakrát (tabulka a odrážky); žádná mapa, filtry ani odškrtávání; jen angličtina. Stránka je velmi dlouhá (přes 140 tisíc znaků HTML), náš nástroj ji načetl jen zčásti.
- **FinalBoss** (https://finalboss.io/gta-6-strangers-and-freaks, aktualizováno 1. 12. 2026)
  - **Lépe:** stručný přehled „kde začít“ po kapitolách (13 zadavatelů) a upozornění, že k trofeji je potřeba dokončit 8 celých linek, ne jen první misi.
  - **Hůř:** neuvádí celkový počet ani úplný seznam misí, žádná mapa (jen odkaz), žádné odškrtávání, affiliate odkazy, jen angličtina.
- **GTABase** (obě adresy stránky Strangers & Freaks) se z našeho prostředí znovu nenačetla (chyba klienta). Zkusit jindy nebo přes vyhledávání v jiném jazyce.
- **Rozpor ve zdrojích trvá:** Dexerto 28, PowerPyx ~69, AlcastHQ 66 položek. Nejbližší shodu mají AlcastHQ a PowerPyx; pro publikaci samostatných stránek potřebujeme u každé mise druhý nezávislý zdroj (položka 8 backlogu). Shodně uvádějí obě nové stránky jen Shirleyiny pochůzky v 1. kapitole a časově omezený závod s Yagem.
- **Naše odlišení dnes:** 3D „cesta příběhem“ na stránce misí navázaná na odškrtávání (otevře se u první neodškrtnuté mise) a 3D srovnání každého auta a zbraně s jeho třídou. Nic podobného nemá žádný z dosud sledovaných webů. Spoilerový štít nově chrání i perex návodů (konkurence ukazuje děj už v názvech a perexech).

## Aktualizace 16. 12. 2026: Gamer Guides a GRYOnline.pl
- **Gamer Guides** (https://www.gamerguides.com/grand-theft-auto-vi/guide, poslední úprava 25. 11. 2026; mapa https://www.gamerguides.com/grand-theft-auto-vi/maps)
  - **Lépe než my:** přehledný číslovaný obsah s postranním panelem, stažení návodu jako PDF a EPUB, historie verzí.
  - **Hůř než my:** jen 13 stránek, průchod pokrývá pouze 1. kapitolu, interaktivní mapa ani databáze zatím nejsou spuštěné („In progress“), žádný spoilerový štít (titulky prozrazují děj), hodně reklam a výzev k prémiovému účtu, jen angličtina.
- **GRYOnline.pl** (https://www.gry-online.pl/poradniki/grand-theft-auto-vi/, aktualizováno 15. 12. 2026)
  - **Lépe než my:** hloubka polského návodu – asi 58 stránek průchodu (prolog, kapitoly 1–3, konce), 16 vedlejších misí, zhruba 29 stránek FAQ („Jak zapisywać grę?“ apod.), stránky sběratelských aut a trofeje; vlastní interaktivní mapa s propojenými značkami (počet značek se nám nepodařilo ověřit, stránka mapy se nenačetla).
  - **Hůř než my:** průchod zatím jen do 3. kapitoly a některé části jsou „w przygotowaniu“, žádné filtry, odškrtávání ani sledování postupu, žádný spoilerový štít, jen polština, reklamy a předplatné PRO.
- **Závěr:** Nikdo ze sledovaných nemá plánovač trasy sběru ani 3D mapu; od dneška máme obojé propojené (trasa ve 2D i 3D, přelet k místu ve 3D). Pozadu jsme za GRYOnline v počtu polských FAQ stránek – nápad do backlogu (krátké odpovědi „Jak…?“ s vlastními texty a zdroji).
- Polské zdroje jsme přidali na stránku Tvůrci (sekce Komunita, polské odkazy jsou na /pl/ nahoře): GRYOnline.pl, PPE.pl a android.com.pl.

## Aktualizace 17. 12. 2026: GTABoom, Gamer Guides znovu a srovnání seznamů Strangers & Freaks
- **GTABoom** (https://www.gtaboom.com/gta-6-map-9f3a?view=tracker)
  - **Lépe než my:** mapa má záložky Mapa / Planner / Checklist / Mise a odkazuje na vlastní mobilní aplikace pro iOS a Android; „uložit místo na později“ a checklist vybraných cílů průzkumu. Dlaždice bere z gtadb.org a data z projektu Open GTA 6 Map (obojí CC BY 4.0) a řádně je uvádí.
  - **Hůř než my:** mapa je čistě v JavaScriptu (bez JS prázdná stránka „The interactive map requires JavaScript“, vyhledávače nevidí žádná místa), počty značek ani filtry se z HTML nedají ověřit, jen angličtina, žádný 3D pohled. My máme stránky vrstev v HTML, PWA místo samostatné aplikace, 3D mapu a sdílený plánovač trasy.
- **Gamer Guides** (https://www.gamerguides.com/grand-theft-auto-vi/guide) – stále 13 stránek, průchod jen 1. kapitolou, ze Strangers & Freaks jen 2 stránky. Poslední úprava 25. 11. 2026, web už 3 týdny stojí.
- **Strangers & Freaks – srovnání zdrojů** (KeenGamer, PowerPyx, games.gg; GTABase a StrategyWiki se nenačetly):
  - games.gg uvádí 24 linek, PowerPyx má stejných 24 (dohromady ~69 misí), KeenGamer navíc Jose Bermudez (jediný zdroj, nepřevzali jsme).
  - Trofej za 8 linek: KeenGamer i games.gg jmenují stejných osm (Dr. Merle, Freddie, Kirk, Kyle, Alvan West, Yago, Papa Audacity, Pilot Pete); PowerPyx počítá navíc Dodos Rising (u nás „sporné“).
  - Rozpory: kapitola mise Maritime Dispute (1 vs. 3), názvy posledních tří misí Pilota Peta (2 zdroje proti 1 – převzali jsme většinové).
  - **Lépe než my (do dneška):** PowerPyx a games.gg měly úplný seznam všech linek. **Od dneška** máme vlastní stránku se všemi 24 linkami a 69 misemi ve 3 jazycích, s odškrtáváním, filtry (jen Jason / jen Lucia / do trofeje / zmeškatelné / vlastní trofej) a odkazy na naše návody – to nemá žádný ze tří zdrojů (všechny jsou statický text, jen anglicky).
- **Naše odlišení dnes:** „Všechna auta / zbraně v jednom grafu“ – otočný 3D bodový graf (rychlost × ovladatelnost × zrychlení, poškození × přesnost × dostřel) s filtrem skupin a 2D zálohou. Žádný sledovaný web (GTABase, PowerPyx, Gamer Guides, GRYOnline, GTABoom) nemá vizuální srovnání celé databáze, jen tabulky.

## Aktualizace 18. 12. 2026: GTA Boss a Game8
- **GTA Boss** (https://www.gtaboss.gg/gta-6, „Updated Dec 14, 2026“; návody https://www.gtaboss.gg/gta-6/guides)
  - **Lépe než my:** výrazně větší databáze – uvádí 578 vozidel (my 89) s počty po třídách, 6 523 míst na mapě (my ~1 200), sběratelské předměty po kategoriích s počty, žebříček „top 25 nejrychlejších aut“, zvířata v šesti záložkách. Rozcestník „jedenáct otázek, ke každé všechny návody“, datované seznamy návodů (stránkování po 3 stranách, od nejnovějšího), stránka patch notes, krátké FAQ na hubu.
  - **Hůř než my:** 54 návodů (my 343), checklist jen „Saves on this device“ bez sdílení či zálohy, ve stažené verzi žádné hledání, filtry ani tracker na stránce návodů, žádný spoilerový štít, žádné 3D ani interaktivní srovnání, jen angličtina, reklamní bloky.
- **Game8** (https://game8.co/articles/games/gta-6): z našeho prostředí se načetla jen předstartovní stránka („Release Date Fall 2025“, cena TBD) bez návodů, databází a mapy. Jako konkurent pro návody k vydané hře zatím nehraje roli; zkusit jindy přímo stránky návodů (game8.co/games/GTA-6).
- **Odpověď dnes:** GTA Boss má statický žebříček top 25 nejrychlejších aut – my od dneška máme stránku Nejrychlejší auta s úplným žebříčkem 75 pozemních vozidel, nejrychlejším v každé třídě, FAQ a **3D závodem na rovince** libovolných čtyř aut (sprint 400 m / rovinka 1,6 km, sdílení odkazem). Nikdo ze sledovaných nic podobného nemá. Na stránce peněz za hodinu přibyla 3D „Panorama peněz“.
- **Kde jsme pozadu:** počet vozidel (89 proti 578) a míst na mapě (1 200 proti 6 500). Obojí je v backlogu jako položky 1 a 4; vozidla by šla doplnit z ověřených žebříčků GTABase a Playday (zdroje už v `vehicles.json`).


## Aktualizace 19. 12. 2026: Push Square, allthings.how (mapa) a GTA Boss (mapa) znovu
Mapgenie GTA 6 podle hledání zatím nemá (výsledky vedou na jiné mapy).
- **Push Square** (https://www.pushsquare.com/guides/gta-6-guide, změněno 16. 12. 2026)
  - **Lépe než my:** přehledný rozcestník ~115–120 návodů v sekcích (trofeje, 100% checklist, mise, sběratelské předměty po sadách, easter eggy, FAQ) s obsahem a kotvami; slibuje u každé stránky sledování postupu.
  - **Hůř než my:** samotný hub jsou jen seznamy odkazů bez nástrojů – žádná mapa, hledání, filtry, databáze, srovnání ani 3D; FAQ jsou jen odkazy bez odpovědí; reklamy a sledovací skripty; v komentářích stížnosti na spoilery; jen angličtina.
- **allthings.how – interaktivní mapa** (https://allthings.how/gta-6/map/)
  - **Lépe než my:** ~66 vrstev a podle součtu jejich tabulky ~2 900 bodů (my po dnešku 1 342); vrstvy služeb, které jsme neměli (oblečení, holiči, bankomaty, benzínky, restaurace, autobusové zastávky, heliporty, zaparkovaná auta), tabulky pojmenovaných míst, sdílené výřezy v adrese.
  - **Hůř než my:** duplicitní a nesouhlasné štítky (Gun Store 2×, Landmarks 2×, Under the Bridges 202 proti 200 jinde), žádné datum aktualizace, šablonový postranní panel s cizími hrami, jen angličtina, žádný postup/odškrtávání, plánovač trasy ani 3D.
- **GTA Boss – mapa** (https://www.gtaboss.gg/gta-6/map): uvádí 5 573 míst v 10 skupinách a filtr okresů. Součty ve filtrech nesouhlasí s přehledem (Exploration 1 489 vs 1 287, Pickups 2 127 vs 1 177), kategorie bez vysvětlení, bez FAQ a data.
- **Odpověď dnes:** (1) rozcestník „Co chceš udělat?“ – 16 nejčastějších otázek, ke každé návody a nástroje, s 3D rozložením, vlastní kotvou `#q-…`, ve vyhledávání a ve třech jazycích (GTA Boss má 11 otázek bez nástrojů, Push Square jen seznam odkazů). (2) Mapa +120 míst ve 4 nových vrstvách služeb (oblečení a obuv, holiči, Pay 'n' Spray, myčky), každá s vlastní SEO stránkou ve 3 jazycích.
- **Kde jsme pozadu dál:** počet bodů na mapě (1 342 proti ~2 900 u allthings.how a 5 573 u GTA Boss), chybí bankomaty, benzínky (máme jen počty po okresech), restaurace a zaparkovaná auta.

## Aktualizace 20. 12. 2026: Mobalytics, LibertyCity (mapa), mapmaster.io, meowdb a GamerGuides (mapa)
IGN ani GameRant hledání na stránky s návody ke GTA 6 nevrátilo (vrací VGC, Push Square, GTABase…), proto jsme dnes vzali weby, které na dotazy o službách na mapě (benzínky, večerky, bankomaty) skutečně vycházejí.
- **Mobalytics** (https://mobalytics.gg/gamebase/guides/grand-theft-auto-6-gas-station-map, 24. 11. 2026)
  - **Lépe než my (do dneška):** úplný seznam 57 benzínek po regionech s orientačním bodem u každé.
  - **Hůř než my:** jen statický text bez mapy, bez souřadnic a bez filtrů, jeden řádek zdvojený, jen angličtina, banner na desktopovou aplikaci.
- **LibertyCity – mapa** (https://libertycity.net/map/gta6/)
  - **Lépe než my:** podle meta popisu 6 260 míst, vlastní značky a sdílené odkazy, kategorie s počty (Gas Stations 59), přidávání míst komunitou.
  - **Hůř než my:** stránka kategorie benzínek se bez JS nenačte (žádná data v HTML), duplicitní body, reklamy Playwire a placené LC Pro, v textu stránky reklama na vlastní instalátor modů.
- **mapmaster.io** (https://mapmaster.io/games/grand-theft-auto-6/guides/Convenience%20Store): 72 večerek s okresem u každé a odkazem na bod na mapě, „Found“ jen po přihlášení, „Load more“ místo celého seznamu.
- **meowdb – Stick Ups** (https://meowdb.com/gta6/stick-ups): 45 obchodů k přepadení s filtrem druh/oblast a odškrtáváním „Robbed“; u většiny chybí oblast i lup, data k 27. 11. 2026.
- **GamerGuides – mapa** (https://www.gamerguides.com/grand-theft-auto-vi/maps/state-of-leonida/convenience-store): 73 večerek a 83 položek „Stick Ups“ s filtrem oblastí a trackerem, ale zdarma jen 50 vlastních značek, reklamy, jen angličtina; počty si sama protiřečí (73 v nadpisu, 56 jmen v seznamu).
- **Odpověď dnes:** (1) Tři nové vrstvy mapy – 57 benzínek, 72 večerek a 14 obchodů s alkoholem; u benzínek a večerek sedí počty po okresech s naším dřívějším návodem (Mariana 7/10, Vice-Dale 26/37, Leonard 6/5, Kelly 12/14, Lummox 6/6), takže je potvrzují dva nezávislé zdroje; každá vrstva má vlastní HTML stránku ve 3 jazycích (konkurenti mají data jen v JS nebo jen anglicky). Navíc 36 kaváren a okének s jídlem s sebou (allthings.how + Roonby) a 54 stánků s pouličním jídlem se známou oblastí (allthings.how; názvy potvrzuje PowerPyx a mapmaster.io – celkové počty se mezi zdroji liší 105–174, proto jen ty s oblastí). (2) „3D mapový stůl“ na 24 návodech o místech a na stránce mapy – nikdo ze sledovaných nemá přehled hustoty míst po oblastech, natož ve 3D. (3) Plynulé přechody mezi stránkami (View Transitions) – žádný konkurent je nemá.
- **Kde jsme pozadu dál:** počet bodů (teď 1 575 proti ~2 900 u allthings.how a 5 500–6 500 u GTA Boss a LibertyCity); chybí bankomaty (226–227, nikdo nezveřejnil seznam s oblastmi), zbytek pouličního jídla a kaváren bez zveřejněné oblasti (dnes přidáno 54 stánků a 36 kaváren se známou oblastí).

## Aktualizace 21. 12. 2026: RankedBoost (mapa), Leonida Guide (podle Notebookcheck), PowerPyx a mapmaster.io (fast food)
- **RankedBoost – mapa** (https://rankedboost.com/gta/map/, aktualizováno 19. 12. 2026)
  - **Lépe než my:** přenos odškrtnutých míst mezi zařízeními kódem bez účtu („Back up or move your ticks“), jasně popsaná metodika („místo na mapě jen se dvěma nezávislými zdroji“), log změn metodiky; mapa podle hry „začíná v mlze a čistí se průzkumem“ – nápad, který hráči znají ze hry.
  - **Hůř než my:** v době čtení na mapě jen 2 připnutá místa a 5 bez polohy, žádné vrstvy se sběratelskými předměty, žádné 3D, trasy ani jiné jazyky, reklamní slot u mapy, web je rozcestník 94 her.
- **Leonida Guide** (leonidaguide.gg; podle článku https://www.notebookcheck.net/Italian-made-GTA-6-companion-app-offers-interactive-map-and-source-backed-tracker.1453274.0.html, 18. a 25. 11. 2026)
  - **Lépe než my:** přenos postupu QR kódem nebo synchronizačním kódem, tracker trofejí, novinky s rozlišením „potvrzeno / únik / fáma“ se zdroji, italština.
  - **Hůř než my:** mapa k 25. 11. jen 117 ověřených míst v 9 kategoriích (my 1 596 ve 43 vrstvách), jen EN a IT, bez 3D a plánovače trasy.
- **PowerPyx a mapmaster.io – fast food** (https://www.powerpyx.com/gta-6-all-fast-food-stores-locations/, https://mapmaster.io/games/grand-theft-auto-6/guides/Fast%20Food%20Store): PowerPyx 21 podniků po okresech, mapmaster.io 32 (všech 21 z PowerPyx + 11 dalších, mezi nimi restaurace a pobočky v Downtownu). U 5 podniků mapmaster uvádí lup a zabezpečení.
- GTABase (`/gta-6/map/?feature=atm`) se dnes načíst nepodařilo (chyba na straně webu), počet bankomatů tam zůstává neověřený.
- **Odpověď dnes:** (1) Můj postup – 3D síň postupu (věž za každý checklist a skupinu vrstev mapy) a přenos *veškerého* postupu (checklisty, garáž, nálezy na mapě, poznámky, vlastní značky) odkazem, QR kódem nebo souborem; RankedBoost a Leonida Guide přenášejí jen odškrtnutí mapy / trackeru. (2) Mlha průzkumu na mapě s podílem „prozkoumáno“. (3) Vrstva fast food: 21 podniků potvrzených oběma zdroji, zbylých 11 jen z jednoho zdroje zatím ne.
- **Kde jsme pozadu dál:** počet bodů (teď 1 596), bankomaty, novinky s hodnocením důvěryhodnosti (Leonida Guide), další jazyky (IT, DE, ES).

## Aktualizace 22. 12. 2026: Shacknews (rozcestník návodů), GTA Boss (novinky) a Xboxygen (mapa FullSweep)
- **Shacknews – GTA 6 Strategy Guide** (https://www.shacknews.com/article/151258/gta6-strategy-guide, 18. 11. 2026, „živý“ rozcestník)
  - **Lépe než my:** jedna přehledná tabulka 33 návodů v 7 skupinách s jednovětým popisem; samostatná mapa na Shackmaps; redakce výslovně píše bez generativní AI.
  - **Hůř než my:** žádné nástroje přímo v rozcestníku (checklist, filtr, odškrtávání), jen angličtina, 33 návodů proti našim 351, bez data poslední aktualizace, reklamy a obchod v postranním panelu.
- **GTA Boss – News** (https://www.gtaboss.gg/gta-6/news)
  - **Lépe než my:** novinky na jedné stránce s náhledem a datem (oznámení, patche, trailery).
  - **Hůř než my:** jen 7 položek, poslední z 21. 11. 2026 (měsíc bez aktualizace), žádné štítky „potvrzeno / únik / fáma“, žádné filtry ani zdroje.
- **Xboxygen – interaktivní mapa** (https://www.xboxygen.com/en/news-en/377154-gta-6-interactive-map, 7. 12. 2026) – vkládá komunitní mapu **FullSweep** s více než 3 000 značkami.
  - **Lépe než my:** víc bodů (3 000+ proti našim 1 619); u záhad odděluje „potvrzené objevy“ od „hlášených“ – 11 záhad, 11 tvorů a setkání a 14 skrytých míst.
  - **Hůř než my:** v mapě není odškrtávání, trasy, 3D ani mlha průzkumu; seznamy záhad jsou jen v článku bez stavu „vyřešeno / nevyřešeno“, bez odměn a bez propojení na návody.
- **Odpověď dnes:** (1) **Nástěnka záhad** (`/mysteries/`, `/cs/zahady/`, `/pl/zagadki/`): 16 případů se stavem vyřešeno / napůl / nevyřešeno, 3D nástěnka se špendlíky a provázky stop napříč Leonidou, „otevřené stopy“ se štítky nevyřešeno / teorie fanoušků / fáma / jeden zdroj (tím částečně plníme i nápad Leonida Guide se štítky důvěryhodnosti), odměny, podmínky, odškrtávání, filtry a odkaz na přesnou oblast vrstvy mapy. Nic podobného nikdo ze sledovaných nemá. (2) +22 míst ve vrstvě Tajemství (všech 12 rozvoden portálu do Vice City, věž a elektrárna, Nancyin vysílač a garáž, pět maleb 1010 a garáž s Cheetah, automat v Electric Fang).
- **Kde jsme pozadu dál:** počet bodů na mapě (FullSweep 3 000+, vice-city.app 6 800+), samostatná stránka novinek a fám se štítky (Leonida Guide), další jazyky.

## Aktualizace 23. 12. 2026: VGTimes (mapa a průchod), Svět Androida a ATK (české weby)
IGN ani GameRant hledání znovu nevrátilo (místo IGN wiki vychází VGC, PowerPyx, VGTimes), proto jsme vzali VGTimes a české weby.
- **VGTimes – „interaktivní mapa“** ([návod](https://vgtimes.com/guides/175210-gta-6-interactive-map-collectibles-shops-and-robberies.html), upraveno 30. 11. 2026): vlastní mapu nemají, jen odkazují na komunitní mapu LibertyCity (3 600+ míst) a vypisují počty v kategoriích (např. 215 bankomatů, 275 zastávek autobusu, 245 vzácných aut, 202 průletů pod mosty, 135 skoků). **Lépe:** přehled počtů po kategoriích na jednom místě. **Hůř:** žádná vlastní mapa, odškrtávání ani filtry; reklamy (Playwire, bannery). Pro nás: počty kategorií potvrzují, kde je největší mezera v bodech mapy (bankomaty, zastávky, vzácná auta – backlog 1).
- **VGTimes – průchod** ([návod](https://vgtimes.com/guides/175777-gta-6-full-walkthrough-all-story-missions-side-missions-and-endings.html), upraveno 9. 12. 2026): 3 stránky po kapitolách, v 1. kapitole 43 položek, legenda ikon (hlavní, krátký úkol, volitelná, vedlejší, **propásnutelná, bod bez návratu**), přepínač spoilerů. **Lépe:** u každé položky ikonka „bod bez návratu“. **Hůř:** žádné odškrtávání ani filtry, dvě sekce jsou zatím prázdné („doplníme“), jen anglicky. **Reakce dnes:** brány „Body bez návratu“ na stránce misí se seznamem propásnutelných misí před každou bránou propojeným s naším postupem – to VGTimes ani PowerPyx nemají.
- **Svět Androida** ([štítek GTA 6](https://www.svetandroida.cz/tag/gta-6/), uložená kopie z 15. 11. 2026): česky jen zprávy a úniky (24 článků), žádné návody, mapa, databáze ani nástroje. Silné jsou v rychlých zprávách a „co je únik a co ne“ (článek z 19. 8.). **Reakce dnes:** stránka Fámy a fakta – česky, průběžně, se štítky důvěryhodnosti u každého tvrzení.
- **ATK store blog** ([tipy pro začátečníky](https://www.atk.store/cs/blogs/news/gta-6-beginner-tips)): český titulek, ale text anglicky, 5 tipů a reklama na sluchátka. Kvalitou za námi; ukazuje, že české dotazy „tipy GTA 6“ obsazují i e-shopy.
- **Novinky o PC / Online / sněhu** (Vice, Dexerto, Outsider Gaming, IBTimes, GTA Boom, CTC News, 1.–22. 12. 2026): mnoho webů píše titulky typu „Take-Two potvrdilo PC“, i když zdroj to neříká (Hypebeast). Prostor pro nás: poctivé štítky – hotové dnes jako stránka Fámy a fakta (15 tvrzení).

## Aktualizace 24. 12. 2026: GTA Wiki (gta.wiki), The Games Wiki a Dexerto wiki (vozidla), rádia (KeenGamer, Power Up Gaming, SVG, GTABase)
Mapgenie mapu GTA 6 podle hledání stále nemá; Fandom se ve výsledcích neukázal (místo něj komunitní gta.wiki), proto jsme vzali wiki weby.
- **gta.wiki – Vehicles in GTA VI** (https://gta.wiki/w/Vehicles_in_GTA_VI)
  - **Lépe než my:** největší katalog: „282 separate, controllable vehicles“ ve 18 typech + skupina nezařaditelných, ~300 konfigurací „Standout Vehicles“; každé vozidlo má vlastní článek.
  - **Hůř než my:** na přehledu jen název, rok a náhled – žádné statistiky, ceny, filtry, řazení, srovnání ani 3D; jen angličtina.
- **The Games Wiki – vozidla** (https://thegameswiki.com/gta6/wiki/vehicles, upraveno 21. 12. 2026, licence CC BY-NC-SA)
  - **Lépe než my:** 277 základních vozidel, 25 kategorií Standout (Leonida Man 30), u části vozidel prodejní cena, cena registrace a specializovaná dílna; tabulka výkonu pro 12 vozidel.
  - **Hůř než my:** tabulky jen jako vzorky, bez filtrů na stránce, žádné srovnání, závod ani 3D; jen angličtina; licence NC – data nepřebírat.
- **Dexerto wiki – Leonida Man** (stránka se nenačetla celá, jen titulek „Full List & Stats“): Dexerto staví wiki s kategoriemi Standout a statistikami; obsah jsme neověřili.
- **Rádia:** KeenGamer (810 skladeb ve 21 hudebních stanicích), Power Up Gaming a SVG mají plné seznamy skladeb po stanicích, GTABase jen 7 skladeb z traileru bez stanice. Nikdo z nich nemá interaktivní ladič, filtr žánrů ani odkaz z karty stanice; všude jen dlouhé texty s reklamami.
- **Odpověď dnes:** (1) **3D ladič rádií** (`/radio/`, `/cs/radia/`, `/pl/radio/`): prstenec 25 desek v CSS 3D, tažení / šipky / náhodná stanice, 9 žánrových skupin, karta stanice, sdílení `#stanice`, FAQ a ItemList; u 17 stanic doplněné skladby, které se shodují aspoň ve dvou zdrojích (Power Up Gaming + SVG, u Flash FM, Emotion 98.3 a Vice City FM i KeenGamer). (2) **3D vitrína trofejí**: poháry po stupních se rozsvítí podle odškrtávání, skryté trofeje bez názvu, nový titulek a ItemList. (3) **Výjimečná vozidla** (`/standout-vehicles/`): všech 25 kolekcí s počty (součet 281), počítadla a 3D parkoviště – tracker kolekcí Standout nemá nikdo ze sledovaných.
- **Kde jsme pozadu dál:** počet vozidel (117 proti 277–282), jednotlivá výjimečná vozidla v kolekcích a jejich místa (kolekce už máme, seznamy jmen se mezi zdroji zatím liší).

## Aktualizace 25. 12. 2026: GTABase a Dexerto (zvířata), GTABoom (průzkum a sbírky), KeenGamer, Pindrop a NoobFeed (lov a rybaření)
IGN pro GTA 6 vlastní interaktivní mapu ani wiki podle hledání nemá (výsledky vedly na GTABase, VGTimes, RankedBoost apod.), proto jsme dnes vzali téma zvířat, kde jsme měli největší mezeru (25 zvířat proti 255 záznamům).
- **GTABase – GTA 6 Animals** (https://gtabase.com/gta-6/animals)
  - **Lépe než my (do dneška):** v databázi uvádí 255 záznamů zvířat a „přes 170 druhů, z toho přes 60 ptáků“.
  - **Hůř než my:** článek je v dostupné kopii jen text – bez filtrů, odškrtávání, mapy i polohy jednotlivých zvířat; seznam „možných zvířat“ míchá nepotvrzené druhy; jen angličtina.
- **GTABoom – Exploration & Collections** (https://www.gtaboom.com/gta-6-exploration-collections)
  - **Lépe než my:** kompletní kopie zápisníku přírody (255 záznamů v 8 skupinách: lov 61, rybaření 35, savci 18, kočky a psi 34, plazi 6, ptáci 60, mořský život 18, ostatní 23), přepínač na pohled „tracker“, odkazy do mapy s filtry lovu (96 značek) a rybaření (39).
  - **Hůř než my:** u záznamů jen jména – žádná oblast, zbraň, návnada, odměna ani poznámky; žádné 3D, jen angličtina, žádná strukturovaná data.
- **Dexerto wiki – Hunting animals** (https://www.dexerto.com/wikis/gta-6/animals/hunting-animals/)
  - **Lépe než my:** u lovných zvířat štítky prostředí (mokřady, lesy, pobřeží, město), zvlášť stránka míst lovu.
  - **Hůř než my:** stránka je z velké části navigace (328 kB), čitelně jen 39 lovných zvířat, žádné odškrtávání ani propojení s mapou.
- **KeenGamer – hunting guide (61 animals)**, **Pindrop – fishing spots (36)** a **NoobFeed – fishing spots (35)**: KeenGamer dává u všech 61 lovných zvířat oblast a doporučenou zbraň, u 8 unikátních i odměnu; Pindrop u 35 ryb oblast, návnadu a potřebu lodi; NoobFeed jen vzdálenosti od orientačních bodů a u několika ryb jiné místo než Pindrop. Nikdo nespojuje zápisník, lov, rybaření a mapu dohromady.
- **Odpověď dnes:** (1) **Zápisník přírody** (`/wildlife/`, `/cs/zvirata/`, `/pl/zwierzeta/`): všech 255 záznamů v 8 skupinách s odškrtáváním, CSS 3D diorama (nebe / souš / moře, tečka za každý záznam), hledání podle jména i místa („Mount Kalaga“ ukáže, co tam žije), filtr skupin a „jen nezapsaná“, u lovu oblast + zbraň s odkazem na stránku zbraně + odměna u unikátních, u ryb oblast + návnada + loď; 25 terénních poznámek sdílí zaškrtnutí se zápisníkem; FAQ, ItemList, nový titulek a popis. (2) **Tři nové vrstvy mapy:** Rybářská místa (35), Loviště (59) a Unikátní zvířata (8), všechny s odkazem zpět na zápisník; rozcestník otázek má novou otázku o lovu a rybaření. (3) Hledání skladby napříč stanicemi na stránce rádií.
- **Kde jsme pozadu dál:** přesné souřadnice lovišť a rybářských míst (GTABoom má 96 + 39 značek, my špendlíky uprostřed oblasti), oblasti ostatních skupin (ptáci, mořský život, kuriozity) a ověření druhým zdrojem u míst lovu a rybaření.

## Aktualizace 26. 12. 2026: ConquestCapped (mapa a kódy) a Gfinity Esports (rozcestník návodů)

Zdroje: [ConquestCapped – interaktivní mapa](https://conquestcapped.com/guides/gta-6/interactive-map/), [ConquestCapped – kódy k trezorům](https://conquestcapped.com/guides/gta-6/safe-codes/), [Gfinity Esports – rozcestník](https://www.gfinityesports.com/article/gta-6-guides-your-ultimate-hub-for-everything-leonida). Hledání „IGN / GameRant GTA 6 map/guide“ vrátilo jen jiné weby, IGN a GameRant zkusit příště přímo. Playhub.com odmítl automatické čtení.

**ConquestCapped** (nový konkurent, EN/DE/FR, dlaždice z gtadb.org pod CC BY 4.0)
- Lépe než my: každá vrstva mapy je svázaná s jedním návodem a tabulka „vrstva → návod“ je přehledná; vrstva Unikátní zbraně (89 špendlíků), Trvalé bonusy (7) a Zastavárny a překupníci (21); stránka se všemi kódy k trezorům, dveřím a garážím; němčina a francouzština.
- Hůř než my: 436 špendlíků v 15 vrstvách (my 1 741 ve 47 vrstvách), žádné odškrtávání, postup ani 3D, sběratelské karty nejsou jednotlivě; historie změn uvádí vydání hry „10. 12. 2026“ (chyba).
- Reakce: „Trezor kódů“ (`/codes/`) – 36 pevných kódů z našich návodů, 3D trezor s klávesnicí, odškrtávání, kód u špendlíků vrstvy Operace gangů. Kódy si nekopírujeme od nich: úkryty gangů jsou jen ty, na kterých se shodnou tři seznamy (GTA Playbook, ConquestCapped, MetaForge), jak už uvádí náš návod.

**Gfinity Esports** (rozcestník, publikováno 21. 11., aktualizováno 23. 12. 2026)
- Lépe: široké pokrytí témat (~150 článků) v jasných kategoriích, sekce o redakčních zásadách („Why trust…“).
- Hůř: jen seznam odkazů bez mapy, filtrů, hledání a postupu; affiliate bannery se slevou na hru; aspoň jeden odkaz vede na špatný článek.
- Pro nás: naše stránka O webu by mohla mít podobný odstavec „proč nám věřit“ (zdroje, dva nezávislé zdroje, štítky ověřeno/hlášeno) – zařazeno do backlogu.

## Denní aktualizace 27. 12. 2026: Scarface, loď duchů, By Invitation Only, Project Rumba a staří dvojníci

Zdroje: GTA BOOM, Insider Gaming, Rare Thief, TheGamer, KeenGamer, GTA Playbook, PowerPyx (25. 12.), games.gg, HeistAtlas, GTA Scoop, VGTimes a Power Up Gaming (25.–26. 12.). Odkazy jsou u jednotlivých návodů.

- Lépe než konkurence: každý z nich má jen svou verzi postupu (u Scarface se pět návodů rozchází v čase, schodech i dveřích, u lodi duchů v typu nože). My uvádíme, na čem se shodnou, a rozpory pojmenujeme. Navíc máme špendlíky na mapě (motel i auto u Scarface, maják, Capri, kanál se Želvami ninja, Eager Beaver), tabulku tajných variant zbraní s odkazy, kód 090607 v Trezoru kódů, záznamy na Nástěnce záhad a ve Fámách a faktech a češtinu s polštinou.
- Hůř než konkurence: Insider Gaming, GTA BOOM a GTA Playbook mají u Scarface, lodi duchů a Želv ninja vlastní video nebo obrázky. U nás je video jen u Project Rumba (100% Guides). Kanály ostatních videí nástroj neověřil, protože YouTube odmítl automatické čtení.
- Staří dvojníci: zpravodajské weby (VGTimes, Power Up Gaming, The GTA 6 News) mají jen článek. My máme strukturovaný návod se stavem „hlášeno“, oddělenými teoriemi a tvrzením o bunkru 3612 ve Fámách a faktech.
- Další kroky: doplnit ověřená videa k lodi duchů a By Invitation Only, až půjde přečíst kanál. Zvážit návody ze seznamu GTA Playbook, které zatím nemáme: Mario block, Killer Karen, Merman (+3 % Focus), La Llorona (+1 % Focus), Silent Hill hotel (kód 955214), Domestobot a Spaceship House. U každého je potřeba druhý zdroj.

## Aktualizace 27. 12. 2026: GameTrek, CheatCC, GamesRadar+ (vedlejší aktivity) a nástroje na velikost mapy (GameMapa, GTA Tracker, Stevivor, MapaGTA6.pl)

Zdroje: [GameTrek](https://gmtreks.com/gta6), [CheatCC – map guide](https://www.cheatcc.com/articles/gta-6-map-guide/), [GamesRadar+ – side activities](https://www.gamesradar.com/games/grand-theft-auto/gta-6-side-activities/), [GameMapa – map size comparison](https://gamemapa.com/en/gta-6/tools/map-size-comparison/), [GTA Tracker – map comparison](https://gtatracker.gg/maps/gta-6-map-comparison), [Stevivor – GTA 6 map](https://stevivor.com/guides/gta-6-map/), [MapaGTA6.pl – map size](https://mapagta6.pl/en/blog/gta-6-map-size/). IGN a GameRant hledání vrátilo jen agregátory, jejich vlastní rozcestník se nenašel.

**GameTrek** (gmtreks.com, nový konkurent, EN)
- Lépe než my: velmi jemné stránky po položkách se stejným vzorem titulku („[Zbraň] Location“, „[Zbraň] Stats and Price“), přes 30 stránek jen pro pistole, roadmapy trofejí a seznamy propásnutelného; účet pro přihlášení.
- Hůř: v přečtené části žádné odškrtávání, 3D ani jiné jazyky; duplicitní položky v rozcestníku a chybějící náhledy.
- Pro nás: zvážit samostatné stránky po variantách zbraní (máme je jen jako vrstvu mapy a v databázi) – do backlogu.

**CheatCC** (map guide, 17.–18. 12. 2026)
- Lépe: tabulka „chci dělat X → jdi do Y“ (8 aktivit), počty budov (5 588, z toho 1 563 přístupných, podíl po čtvrtích), poctivé poznámky k tomu, co není známo.
- Hůř: žádná vložená mapa, dlouhý esej s jedním malým nástrojem, kasinová reklama v postranním panelu, počty bez jmenovaného zdroje.
- Pro nás: rozcestník „Co chceš udělat?“ už máme (20 otázek s odkazy na vrstvy mapy, dnes přibyla otázka na velikost mapy). Počty budov mají jen jeden nejmenovaný zdroj, proto zatím ne.

**GamesRadar+** (vedlejší aktivity, naposledy 30. 9. 2026)
- Lépe: přehledná mřížka 19 aktivit nahoře, viditelné datum aktualizace a zdroj u každé položky.
- Hůř: obsah z doby před vydáním, žádné nástroje, mapa ani počty míst.

**Nástroje na velikost mapy** (GameMapa, GTA Tracker; články Stevivor a MapaGTA6.pl)
- Lépe než my (do dneška): stránku o velikosti mapy jsme neměli vůbec. GameMapa porovná 2–4 mapy nebo města jako čtverce o stejné ploše (Kyjev, Varšava, Manhattan, Miami), GTA Tracker má překryv, pravítko a měření KeWiS (GTA V 48,15 km² souše, 75,84 km² celkem).
- Hůř: GameMapa nemá obrys Leonidy ani 3D a jen 4 města; GTA Tracker je naposledy aktualizovaný 25. 9. 2026 a nezná oficiální mapu z 19. 11.; žádný z nich nemá česká ani polská města a každý ukazuje jen jeden odhad.
- Reakce dnes: stránka **Jak velká je mapa GTA 6?** (`/map-size/`, `/cs/velikost-mapy/`, `/pl/wielkosc-mapy/`): obrys Leonidy z naší vlastní mapy ve skutečném měřítku přes čtverce o stejné ploše (6 her, 10 měst včetně Prahy, Brna, Ostravy, Plzně, Olomouce, Varšavy, Krakova a Vratislavi), přepínání čtyř odhadů (83,2 / 93 / 96,3 / 125 km²) s metodou a zdrojem, pohled 2D a CSS 3D vrstvy, tabulka s poměry, FAQ. Kontrola: obrys v našem schématu při 93 km² vychází na 9,6 × 14,1 km, MapaGTA6.pl naměřila hlavní ostrov asi 10 × 15 km.

## Denní aktualizace 28. 12. 2026: přízračná dívka, SixM a skryté nastavení Reduce Vignetting

Zdroje: Game Rant, KeenGamer, Rare Thief, Hold To Reset, ShowGamer a gta6.house (přízračná dívka); TheGTA6News, GameBeacon, Rockstar Report a TalkEsport (SixM, 25.–26. 12.); GTA BOOM, VGTimes, Insider Gaming a PlanetGTA6 (Reduce Vignetting, 26.–27. 12.). Odkazy jsou u jednotlivých návodů.

- Lépe než konkurence: každý návod k přízračné dívce má jinou verzi (okno 21:00–5:00 nebo 1:00–4:00, jakékoli vlastní auto nebo jen registrovaný čtyřmístný vůz, Rita povinná nebo nepovinná, sporná trofej The Truth Is Out There). My uvádíme, na čem se shodnou, a rozpory pojmenujeme. Navíc je dívka na mapě (vrstva Tajemství u Killtelligence Provisions), na Nástěnce záhad a v tabulce trvalých bonusů a návod je ve třech jazycích.
- SixM a Reduce Vignetting: zpravodajské weby mají jen článek a často přehnaný titulek („update secretly fixed vignette“, „SixM for GTA 6 Online“). My máme fakta v návodech (GTA 6 Online, vinětace) a výklad zvlášť na věži Fámy a fakta se štítky „fáma“ a „únik“.
- Hůř než konkurence: KeenGamer, Rare Thief i Game Rant mají u přízračné dívky vlastní obrázky nebo mapu se šesti místy, my máme jen jeden špendlík. Videa nevkládáme, protože YouTube dnes odmítl automatické čtení (limit), takže kanál nejde ověřit.
- Další kroky: z backlogu z 27. 12. zbývá Mario block, Killer Karen, Merman, Silent Hill hotel (kód 955214), Domestobot a Spaceship House (u každého druhý zdroj). Nově zvážit: GTA Playbook má v seznamu trvalých bonusů navíc poslední Bretův balíček (Focus, jen Jason), všechny meditace a zlato na golfových hřištích Rodgers Ranch a Griffin – ověřit druhým zdrojem a případně doplnit do tabulky. Insider Gaming (27. 12.) popisuje zamčenou schránku v recepci Starlet Motelu po 2. kapitole (peníze, šperky, případně Luciin náhrdelník) – zatím jediný zdroj, počkat na druhý.

## Aktualizace 28. 12. 2026: Dexerto, meowdb, FinalBoss, Rosenberry Rooms, KeenGamer, Overgear a The Game Haus (varianty zbraní)
Zdroje: [Dexerto](https://www.dexerto.com/wikis/gta-6/unique-weapon-locations/), [meowdb](https://meowdb.com/gta6/unique-weapons), [FinalBoss](https://finalboss.io/gta-6-weapons-list), [Rosenberry Rooms](https://www.rosenberryrooms.com/gta-6-unique-weapon-locations-guide/), [KeenGamer](https://www.keengamer.com/articles/guides/gta-6-all-weapons-list-and-how-to-get-them/), [Overgear](https://overgear.com/guides/gta-6/unique-weapons-locations/), [The Game Haus](https://thegamehaus.com/gta-6/all-gta-6-unique-weapons-locations-how-to-find-them/2026/11/23/), [GameLeap](https://www.gameleap.com/articles/gta-6-weapons-guide-unique-variants-ammu-nation-best-picks).
- **Počty se rozcházejí:** hra má podle karty Varianty v menu Postup 130 variant (meowdb, FinalBoss, KeenGamer, Overgear). Dexerto má na mapě 54, meowdb vypisuje 109, Rosenberry tvrdí 127, ale jeho vlastní tabulka dává 123. My jsme ráno měli 57, teď 100 – vše ze shody dvou zdrojů.
- **Co dělají lépe:** meowdb má u každé varianty 4 čísla (Damage, Accuracy, Handling, Range), odkaz na základní model, cenu v obchodě a poznámku o namontovaných doplňcích. Overgear má nejvíc přesných míst (u kořisti z úkrytů gangů i místnost). Dexerto má interaktivní mapu s 54 špendlíky. Rosenberry jako jediný značí propásnutelné varianty a potřebné nástroje či kódy.
- **Co dělají hůř:** nikdo nemá samostatnou stránku každé varianty (vše je jeden dlouhý článek nebo seznam), nikdo nemá tracker odškrtávání ani propojení s mapou, nikdo nesrovnává variantu se základním modelem vedle sebe. FinalBoss je tenký (5 variant), Dexerto má v tabulce prázdné detaily, Rosenberry si odporuje (Killtelligence, počty) a autor je mimo obor.
- **Zjištění o statistikách:** kde zdroje čísla mají, varianta má stejné hodnocení jako základní model (Russo's 1922 = Duke 1922 5,5/4,8/8,0/4,6; Caminos Signature K17 = Klose K17). Rozdíly dělají jen namontované doplňky (Donnie's H&L .38 má jiný Handling a Range). Proto na stránkách variant ukazujeme statistiky základního modelu s vysvětlením.
- **Co jsme udělali:** sekce Varianty zbraní (rozcestník + 100 stránek ve 3 jazycích, titulek „… – kde najít, statistiky a cena“ podle vzoru GameTrek), tracker propojený s mapou, 3D mapový stůl a 3D vitrína se siluetou.
- **Kde jsme dál pozadu:** 30 variant chybí (zbytek odměn z misí a jednozdrojové); meowdb jich vypisuje 109. Handling jsme dnes doplnili jako čtvrtou statistiku.

## Denní aktualizace 29. 12. 2026: Immortal Man, Silent Hill v hotelu Marbelle, Merman a metoda s hot dogy

Zdroje: KeenGamer (28. 12.), GTA BOOM, Rare Thief, ComicBook a gta6.house (Immortal Man); Beebom, NoobFeed, GTA BOOM, KeenGamer a Mobalytics (Silent Hill); NoobFeed, The Click, Power Up Gaming a gta6.house (Merman); Power Up Gaming, VGTimes a progressbar.gg (hot dogy, 28. 12.); TheGamer, VGTimes a IBTimes UK (splachovací nádržky, 27.–28. 12.); Dexerto, Game Rant, theGeek a tech4gamers (CribCrash, 28. 12.); VGTimes a Game Rant (žlutý filtr, 28.–29. 12.); RetroBroker (falešný patch 1.003.002, 28. 12.). Odkazy jsou u jednotlivých návodů a tvrzení.

- Lépe než konkurence: u Immortal Mana má každý návod jinou verzi (GTA BOOM ho nezabil vůbec, Rare Thief brokovnicí shora, KeenGamer pádem nebo pěstmi; podle ComicBook se dá vyvolat znovu, podle gta6.house ne). My uvádíme, na čem se shodnou, a rozpory pojmenujeme. U Silent Hill se zdroje liší v hotovosti ($234–$386), v patře i v trofeji The Truth Is Out There – máme to rozepsané, kód 955214 je i v Trezoru kódů a obě místa jsou na mapě a na Nástěnce záhad. Merman je navíc v tabulce trvalých bonusů. Všechno ve třech jazycích.
- Hůř než konkurence: KeenGamer má u Immortal Mana a Silent Hill vložené video (`1S___gntWDA`, `xRShSWXFDFA`), GTA BOOM a Beebom vlastní obrázky. Videa nevkládáme, protože YouTube nešel automaticky přečíst a kanál není ověřený.
- Hot dogy a splachovače: zpravodajské weby mají jen krátkou zprávu, my máme postup v návodu ke glitchům se stash bagem (třetí metoda s rozdíly mezi popisy) a tip v návodu k překupníkům.
- Další kroky: z backlogu zbývá Mario block, Killer Karen, Domestobot a Spaceship House (u každého chybí druhý zdroj); zamčená schránka ve Starlet Motelu (Insider Gaming) má pořád jen jeden zdroj. Nově zvážit: duch Alvana Westa v dole po 3–5 herních dnech (zatím jen KeenGamer, náš návod k misím Alvana Westa ho nezmiňuje) a přezdívku „Leviathan“ u podvodního objevu Aquatic Bones (na mapě už je jako č. 28).

## Aktualizace 29. 12. 2026: VGC (rozcestník průchodu), GameTrek (tier listy) a Vandal (ES/EN)

Zdroje: [VGC – Grand Theft Auto 6 complete walkthrough hub](https://www.videogameschronicle.com/guide/grand-theft-auto-6-complete-walkthrough-hub/) (upraveno 18. 12. 2026), [GameTrek – GTA 6 wiki](https://gmtreks.com/gta6), [Vandal – Grand Theft Auto 6 (EN)](https://vandal.elespanol.com/en/grand-theft-auto-6/). Mapgenie GTA 6 podle hledání pořád nemá (výsledky vedou na allthings.how, GTABase, GTA Boss); IGN a GameRant se ve vyhledávání k návodům GTA 6 neukázaly – zkusit příště přímou adresu.

- **VGC lépe:** jeden dlouhý rozcestník s ~95 stránkami misí po kapitolách, varováním „bod bez návratu“ a 5 návody k trofejím; jasné rozdělení na „co potřebuješ vědět“, mise, vedlejší úkoly, tajemství, vozidla, kódy, trofeje.
- **VGC hůř:** žádná mapa, databáze ani nástroj, jen angličtina; tři mise jsou v seznamu bez odkazu, dvě položky vedou na špatný článek, sekce sběratelských předmětů slibuje „všechny“ a má 3 odkazy; reklamní widgety obchodů.
- **GameTrek lépe:** desítky malých stránek pro long-tail dotazy (stránka na každou zbraň, „Melee Weapons Tier List“, „Best Sniper Rifles Ranked“, „Best HDR Settings“, „Best Settings for PS5 Pro“, stránky postav).
- **GameTrek hůř:** tier listy jsou statické články bez dat a bez možnosti nesouhlasit; bez mapy v textu, bez jazyků, nejednotné titulky.
- **Vandal:** španělský a anglický web; rozcestník GTA 6 je pořád předvydáním (aktualizace 15. 8. 2026), návody slibuje „po vydání“. Ukazuje, že španělština je volná – zatím nikdo velký nemá španělský tracker s mapou.
- **Co jsme udělali:** stránka **Tier list** (`/tier-list/`, ve 3 jazycích): 32 zbraní a 94 vozidel z našich čísel ve tierech S–D, vlastní úpravy (klepnutí, klávesy, tažení), sdílení celého seznamu odkazem, export do PNG, CSS 3D police. Interaktivní tier list s daty nemá nikdo ze sledovaných (GameTrek má statické články, ostatní jen žebříčky).
- **Kde jsme dál pozadu:** samostatné stránky „nejlepší nastavení“ (HDR, PS5 Pro, výkon/kvalita) a stránky jednotlivých misí jako VGC (my máme průchod po kapitolách v několika návodech).

## Denní aktualizace 30. 12. 2026: ohňostroj na Silvestra, Splattered House, Blista LIV AS1 a podvodné call centrum

Zdroje: GTA Playbook (26. 12.), Magic Game World (8. a 27. 12.), Into Indie Games a The Click (28. 12.) – ohňostroj a Silvestr; PlayStation LifeStyle (28. 12.), Leonida Hub, GTALAB a GTA 6 Racecars – Splattered House; Khel Now (27. 12.), Gfinity, GeekRadar (28. 12.) a 89 A Rádio Rock (26. 12.) – Blista LIV AS1; Dexerto (29. 12.) a GamingBible (28. 12.) – call centrum; Alinea Analytics, Inven Global, Wccftech a Wolf's Gaming Blog (29. 12.) – prodeje. Odkazy jsou u jednotlivých návodů a tvrzení.

- Lépe než konkurence: k ohňostroji má každý web jen půlku – GTA Playbook obě metody bez Silvestra, Magic Game World každou metodu v jiném článku, Into Indie Games jen vlajku, The Click jen „žádná silvestrovská událost“. My máme obě metody, srovnávací tabulku, varování (střelba, hledanost, ztráta vlajky po načtení) a odpověď na Silvestr v jednom návodu, na mapě a na věži Fámy a fakta. U Splattered House zdroje řeší buď auto, nebo masku; my obojí včetně rozporů (Key Cloner ano/ne, prodejní cena) a auto je nově i v databázi vozidel. U Blisty LIV AS1 uvádíme, na čem se shodnou čtyři weby, a co tvrdí jen Gfinity (Nipper .38, bez trackeru, registrace mění SPZ).
- Hůř než konkurence: GTA Playbook a Magic Game World mají u ohňostroje vlastní obrázky a mapu, Leonida Hub odkazuje na videa (Postmode, Wr3ckStarr). Videa nevkládáme, dokud nejde ověřit kanál a obsah.
- Další kroky:
  - Seznam Dexerto (40 easter eggů) obsahuje stránky „Super Mario Bros Easter egg“ a „HOA Karen Easter egg“ – mohou být druhým zdrojem k položkám Mario block a Killer Karen z backlogu (GTA Playbook). Ověřit, jestli jde o totéž, a doplnit.
  - Z téhož seznamu a z GamingBible (28. 12.) zatím nemáme: Pennywise (ověřit, jestli nejde o klauna z výtahu, kterého už máme), Pet Sematary, SpongeBobův dům, Red Hulk, malovaný tunel ve stylu Looney Tunes (Vice Decor District), boty z Final Fantasy 7, Christine, Driscoll Tower, Braithwaite Manor, klobouk Arthura Morgana, pes na vodním skútru, robotí hřbitov pod kontejnerem u Schlott Construction, časová schránka na letišti Vice City a „Gliding Man“ u požárních věží (IGN NL, 9. 12.). U každého hledat druhý zdroj.
  - Jen jeden zdroj (zatím ne): Surgical Mask v přístavní dílně v severním Capri a karta Amie (Purple) na balkoně Splattered House (obojí Leonida Hub); kamera namířená na pokoj v Starlet Motelu (Game Rant podle Redditu); zamčená schránka v recepci Starlet Motelu (Insider Gaming) a duch Alvana Westa (KeenGamer) dál čekají na druhý zdroj.
  - Mimo návody: výzva ACEP (Kotaku, 29. 12.), aby Rockstar odstranil násilí v nemocnicích – Rockstar nereagoval, do návodů to nepatří.

## Aktualizace 30. 12. 2026: Dexerto, ConquestCapped, KeenGamer a NiaDB (meowdb) – nejlepší nastavení
Zdroje: [Dexerto](https://www.dexerto.com/wikis/gta-6/best-console-settings/), [ConquestCapped](https://conquestcapped.com/guides/gta-6/best-settings/), [KeenGamer](https://www.keengamer.com/articles/guides/best-gta-6-settings-to-change-first-motion-blur-aim-and-ps5-pro), [NiaDB](https://meowdb.com/gta6/best-settings). IGN wiki GTA 6 vyhledávač nenašel (IGN zatím rozcestník GTA 6 nemá nebo není indexovaný).
- **Lépe než my (do dneška):** samostatná stránka „best settings“, na kterou míří hledaný dotaz. ConquestCapped má nejhlubší tabulky (volba / možnosti / doporučení / proč) a tabulku HDR podle jasu televize; Dexerto má hodnoty pro každé menu; KeenGamer čtivý text se snímky menu a sekcí PS5 Pro; NiaDB poctivě odlišuje „viděno ve hře“ a „hlášeno“.
- **Hůř než my:** všechny čtyři jsou statický text. Nikdo nerozlišuje doporučení podle konzole, televize a stylu hraní, nikdo neukazuje, kde se návody neshodují (Motion Blur 0 vs. 10, Aim Assist 4 vs. střed, Tinnitus Reduction, Controller Speaker), nikdo nemá odškrtávání ani sdílení vlastního nastavení. Dexerto si v Motion Blur protiřečí (0 a 0–2). Hodnoty výkonu u Series S a „pád na 20 fps“ u PS5 uvádějí bez zdroje.
- **Co jsme udělali:** stránka Nejlepší nastavení (`/best-settings/`, položka 53): 29 voleb z `content/db/settings.json`, 4 konzole, HDR/SDR s jasem televize (Max Brightness se dopočítá), 4 styly hraní, štítky Návody se shodují / se liší / Hlášeno se jmény zdrojů, odškrtávání, „jen co změnit“, sdílení odkazem a tisk, CSS 3D televize s živým náhledem (rozmazání, HDR, efekty zásahu, minimapa, titulky, muška, otřesy kamery).
- **Pozor na kanibalizaci:** návod „Best GTA 6 settings to change right away“ míří na stejný dotaz – propojeno oběma směry (tlačítko v 11 návodech o nastavení, odkaz v rozcestníku otázek). Po týdnu zkontrolovat Search Console (položka 23).

## Denní aktualizace 31. 12. 2026: tajný sklad zbraní v Bluegrass, jachta Undaunted, trezor Fleeca střelbou, Safe Word a vztah

Zdroje: KeenGamer (29. 12., 7 tajných interiérů), GAMES.GG, Power Up Gaming, Patch Crazy, GamingHQ a TechJuice – sklad zbraní; GameRiv, AltChar a Sortiraparis – jachta Undaunted a havarované letadlo; Game Rant (2×), Power Up Gaming a Handheld Guru (30. 12.) – trezor Fleeca v Ocean Beach; Dexerto a Game Rant (30. 12.) – tajný telefonát v Safe Word; Game Rant, GTA BOOM, ScreenRant a KeenGamer (29.–30. 12.) – tvrzení Tex2 o vztahu. Odkazy jsou u jednotlivých návodů a tvrzení.

- Lépe než konkurence: sklad zbraní mají ostatní buď jako zprávu (GamingHQ, TechJuice, Power Up Gaming), nebo jako jednu z kapitol dlouhého článku (KeenGamer). My máme samostatný návod se seznamem všech 11 zbraní, oběma způsoby vstupu včetně toho, co komu nefungovalo, upozorněním na pozdější úseky bez přepínání, špendlíkem na mapě a odkazy z databáze zbraní (u šesti zbraní, které neměly ověřené místo). K jachtě Undaunted má každý web jen část (AltChar letadlo a jachtu bez zbraně, GameRiv zbraň bez hodnoty kořisti, Sortiraparis bez letadla); my spojujeme letadlo, jachtu, kořist s odhadem ceny a Double Cross Vatra.
- Trezor Fleeca: weby se neshodnou v postoji, zbrani ani kapitole – uvádíme shodu (jen Ocean Beach, dávky ze samopalu nebo pušky, 80 000 $ až přes 100 000 $) a rozdíly jmenujeme. Do databáze Peníze za hodinu glitch nedáváme (stejně jako dřívější glitche).
- Hůř než konkurence: GameRiv a Sortiraparis mají u jachty vlastní obrázky a mapu; videa k žádnému tématu nevkládáme, protože jsme u nich neviděli YouTube ID.
- Další kroky:
  - KeenGamer (29. 12.) uvádí i Domestobotův sklad (gesto u robota, hodinky Crowex Submerge pro Lucii) a tetování Beached Cargo z vraku Meerwunder (časopis v modrém kontejneru, sken WAiNK). U Domestobota zkontrolovat, jestli místo není obsah pro dospělé (Dexerto ho vede jako „robot doll warehouse“); u Meerwunder hledat druhý zdroj k tetování.
  - Insider Gaming (29. 12.) a další weby mají návody „Mandyin dům“ (návštěva po misi Pipework). Ověřit, jestli nejde o obsah pro dospělé, než ho zařadíme.
  - Jen jeden zdroj (zatím ne): glitch se Sport Hood Lights u Truffade Thrax (neviditelná bariéra vpředu) a přepnutí postavy ve chvíli smrtelného zásahu (oboje vgtimes podle Game Rant, 29. 12.); skutečný bar Rusty Anchor a jeho štamgast (vgtimes, 31. 12.).
  - Mimo návody: žaloba herce kvůli postavě Boobie Ike (TMZ podle vgtimes a planetgta6, 29.–30. 12.) – nejde o oficiální novinku a do návodů nepatří; neoficiální PC porty a módy pro ně nezmiňujeme.

## Aktualizace 31. 12. 2026: GTAMap.io, GRYOnline.pl, Mapgenie a MetaForge (databáze vozidel)
Zdroje: [GTAMap.io podle výpisu na mcpservers.org](https://mcpservers.org/servers/gtamap-io), [GRYOnline.pl](https://www.gry-online.pl/?ID=14191), [GTA BOOM – Landmarks Map](https://www.gtaboom.com/fans-have-built-a-fully-interactive-gta-6-map-already-1016), [MetaForge – databáze vozidel](https://metaforge.app/gta-6/database/vehicles?page=2), [Dexerto – nejlepší ovladatelnost](https://www.dexerto.com/wikis/gta-6/best-handling-vehicles/), [RankedBoost – nejrychlejší auta](https://rankedboost.com/gta/fastest-cars/).
- **Mapgenie:** hledání GTA 6 mapu Mapgenie nenašlo (nejspíš ji zatím nemá).
- **GTAMap.io (nový konkurent):** 16 168 míst (vozidla 7 661, sběratelské 3 560, mise 1 594, lokace 2 235, činnosti 868, zbraně 250, zvířata 255), 20 linek veřejné dopravy (5 železničních, 15 autobusových, 336 zastávek), 87 okresů, 359 přístupných interiérů, srovnání s Floridou (533 míst), záloha JSON/GeoJSON a synchronizace přes účet, MCP server pro AI asistenty. **Lépe než my:** počet bodů (máme ~2 500), doprava, interiéry, Florida, MCP. **Hůř:** žádné 3D, jazyky neuvádí, nesourodá čísla (347 vs. 359 interiérů), na stránce není vidět ověřování zdroji.
- **GRYOnline.pl:** poradnik GTA 6 (aktualizován 1. 12.) se základy, misemi, konci, tajemstvími a vlastní interaktivní mapou. **Lépe:** polský text psaný redakcí, silná značka a vyhledávání v Polsku. **Hůř:** statické stránky bez trackerů, tier listu, srovnání a 3D; nic jsme u nich nenašli o penězích za hodinu ani o databázích se statistikami.
- **GTA BOOM Landmarks Map:** komunitní mapa míst a jejich floridských předloh, aplikace pro iPhone; sama upozorňuje, že je spekulativní.
- **MetaForge:** databáze přes 240 vozidel se Speed, Acceleration, Road Handling, Off-Road a Strength, prodejní a registrační cenou. U 46 aut, která jsme měli ze dvou zdrojů, se hodnoty shodovaly ve všech případech → bereme ji jako spolehlivý zdroj se štítkem „hlášeno“. Braking nemá nikdo.
- **Co jsme udělali:** +71 vozidel (118 → 189) z MetaForge, tier list Výdělky (27 opakovatelných způsobů podle $/h). Tier list s penězi nemá žádný ze sledovaných webů.
- **Další kroky:** vrstva veřejné dopravy (zdroj s polohami zastávek), floridské předlohy oblastí (zatím jen Vandal a PC Gamer), jednotlivá Standout vozidla z MetaForge (~100 se statistikami), Off-Road a Strength jako další statistiky.


## Denní aktualizace 1. 1. 2027: falešný tunel, streamer v kufru a dvě verze mise Checking Out

Zdroje: The Click, GTA6BUGS a GTA6.house – falešný tunel „Looney Tunes“ v Decor District (Screen Rant o něm psal znovu 31. 12., článek jsme nepřečetli); Game Rant, Power Up Gaming, ShowGamer a Gfinity (29. 12.) – streamer v kufru v Ocean Beach; Game Rant a Cut.Pro (31. 12.) – dvě verze mise Checking Out; gamer.org (30. 12.) – Zach a případ Missing Person; Insider Gaming (27. 12.) – Lindina schránka v kanceláři motelu. Odkazy jsou u jednotlivých návodů.

- Oficiální zdroje: Newswire, rockstargames.com/VI, Rockstar Support a IR Take-Two nástroj dnes nenačetl (žádost o povolení nikdo nepotvrdil). GamerHeadlines a The Click (30. 12.) uvádějí, že poslední patch je z 8. 12. a že Rockstar pro GTA 6 k Silvestru nic neoznámil (sváteční akce s novoročním oblečením je pro GTA Online). Žádný sledovaný web do 31. 12. večer nehlásil nový patch ani trailer.
- Lépe než konkurence: falešný tunel mají ostatní jako krátkou samostatnou stránku nebo položku seznamu; my spojujeme polohu (asi 160 m od Fufu, pod dálnicí), varování pro honičky a detaily malby a místo je na mapě. U streamera má každý web jiný detail (jméno Camilo, konkrétní parkoviště, počty diváků, vliv na konec) – uvádíme shodu a rozdíly pojmenujeme. U Checking Out spojujeme časovač, osudy všech obyvatel motelu, Lindinu schránku a Zacha v jednom průchodu; Game Rant a Cut.Pro mají každý jen část.
- Hůř než konkurence: GTA6BUGS má u tunelu vložené video (Postmode, `KzBVIf9tgbI`); videa nevkládáme, dokud nejde ověřit kanál a obsah.
- Backlog: zamčená schránka v recepci Starlet Motelu má teď tři zdroje (Insider Gaming, Game Rant, Cut.Pro) → doplněno do návodu k misi Checking Out.
- Další kroky:
  - Internal Affairs FF-SR (unikátní varianta Fairview FF-SR): games.gg (30. 11.) a NiaDB se shodnou na střeše výškových condos ve Washington Beach (podle games.gg Crimson Palms Condominiums, zbraň leží u těla), AltChar (28. 12.) ho váže na noční scénu se sniperem po 20:30. Do vrstvy Varianty zbraní zatím nepřidáno, protože `WV_BASE` v `src/build.mjs` nemá základní model FF-SR → úkol pro vylepšení (denní úloha kód nemění).
  - Statistiky Fairview FF-SR: games.gg a NiaDB uvádějí Accuracy 8,3 / Handling 2,9 / Range 8,4, v `weapons.json` máme Accuracy 7,5 / Handling 3,8 (MetaForge a další) – ověřit.
  - Breakfast Run: když se všechny loupeže nepovedou, je jiná závěrečná scéna (zatím jen GTA6.house, psaný AI, s odkazem na IGN Brasil a Polygon) – hledat druhý zdroj.
  - Dexerto wiki: Pennywise (ověřit, jestli nejde o klauna z výtahu), obří krab a hnízdo – porovnat s tím, co máme v návodech z videí.
  - The Tab a Game Rant: NPC s brýlemi, které hráči bijí kvůli vzácnému doplňku, a nástroj na hledání vzácných doplňků u NPC – prověřit.
  - Mimo návody: žaloba herce kvůli Boobie Ike (BBC, 31. 12.), rozhovory s herci, neoficiální PC porty a módy a obsah pro dospělé (VGTimes, 30. 12.) – nezařazujeme.

## Aktualizace 1. 1. 2027: GamesFuze a Game8 (rozcestníky GTA 6)
Zdroje: [GamesFuze – GTA 6 Wiki, návody](https://gamesfuze.com/gta-6-wiki/guides/), [GamesFuze – mapa](https://gamesfuze.com/gta-6-wiki/map/), [Game8 – GTA 6](https://game8.co/articles/games/gta-6)
- **GamesFuze (nový konkurent):** wiki uvádí 160 návodů a 516 hesel; v nabídce Cars 600, Weapons 211, Missions 91, Cheat Codes 61, Achievements 55, Locations 34, 100% Checklist 35, Characters 23, Radio 23, Collectibles 18, Easter Eggs 10, Fixes & Performance 7 (stav 16. 12. 2026). **Lépe:** víc vozidel (600 proti našim 189) a zbraní (211 proti 207), samostatná kategorie oprav chyb a výkonu. **Hůř:** seznam návodů je jedna dlouhá stránka bez stránkování, duplicitní položky a nesedící adresy, mapa je jen odkaz na cizí komunitní mapu (map.stateofleonida.net), žádné ukládání postupu, trackery, 3D ani jiné jazyky než angličtina. Postav mají 23, my 39.
- **Game8 (anglická verze):** stránka GTA 6 je stále předběžný přehled (datum vydání „Fall 2025“, cena „TBD“), bez mapy, databází a nástrojů. Japonská game8.jp má vlastní rozcestník, nečetli jsme ho. **Hůř:** zastaralé a tenké; **lépe:** nic, co bychom neměli.
- **Postavy a frakce u konkurence:** GamesFuze, GTABase i PC Gamer je mají jen jako seznam nebo kartičky. Nikdo neukazuje, kde postavy a gangy působí na mapě.
- **Co jsme udělali:** „Kdo kde působí“ – CSS 3D mapový stůl s figurkami 39 postav a 23 frakcí na stránkách Postavy a Gangy a policie (položka 60 backlogu), gangy a policie na stránkách regionů, přeložené typy frakcí a regionů.
- **Další kroky:** kategorie „Opravy chyb a výkon“ (GamesFuze 7 návodů) – ověřit, kolik z toho máme v návodech k nastavení a technickým problémům; vozidla dál doplňovat (položka 4).

## Denní aktualizace 2. 1. 2027: záhada ostrova Belpoint (Max Manhours), meteority, Sunrise RV Park a CES

Zdroje: Gfinity Esports (30. 12., na NewsNow 1. 1.), games.gg (17. 12.), The Tab (9. 12.), FandomWire (5. 12.), ShowGamer, GTA Scoop a VICE (přes NewsBreak) – Belpoint a Max Manhours; games.gg (17. 12.), AllThingsHow (30. 12.), Timesaver (18. 12.) a LibertyCity – meteority; VICE (1. 1.), games.gg, GTA Playbook a Item Level – Sunrise RV Park; PR Newswire (CTA, 2. 12.), Inven Global a Notebookcheck (1. 1.) – keynote Take-Two na CES 7. 1.; The Tab, The Click, dLcompare a Journal du Geek – fáma o pěti nových kapitolách. Odkazy jsou u jednotlivých návodů a tvrzení.

- Oficiální zdroje: Newswire, rockstargames.com/VI, Rockstar Support a take2games.com nástroj dnes zase nenačetl (žádost o povolení nikdo nepotvrdil). Přehledy patchů Insider Gaming a GTA Boss (stav 1. 1.), Vice City Times (30. 12.), The Click a přehledy zpráv VGTimes a NewsNow (1. 1.) nehlásí nový patch, trailer ani oficiální oznámení. 4. leden je jen odhad Game Rantu a Vice City Times. CES keynote se Zelnickem (7. 1., 10:00 PT, moderuje Geoff Keighley) oznámila CTA, ne Take-Two, a o GTA 6 v ní není ani slovo.
- Lépe než konkurence: Belpoint má každý web jen zčásti – Gfinity bez postupu k Maxovi a bez meteoritu, FandomWire jen jachtu a hodinky, The Tab jen příběh, games.gg bez kódu trezoru. My spojujeme cestu, Maxe (tlačítka, co říká, že se už nevrátí), tabulku veškeré kořisti (trezor 731997, meteorit, drogy, plameňáci, sken WAiNK) a rozpory (Santa × trpaslík, volby v rozhovoru), a ostrov je na mapě, na Nástěnce záhad i v Trezoru kódů. Meteority nemá jako samostatný návod skoro nikdo z velkých webů; my máme cenu, výkupce, postup v zastavárně a tabulku snadných míst se zdroji.
- Hůř než konkurence: GTA Scoop má u Belpointu vložené video (Secret Locations Hub, `w7A8Yf7XDiM`), op.gg u Sunrise RV Park dvě (ZaFrostPet `kREpazD4OIg`, 360GameTV `h4W2amnxIhQ`), GTA Playbook jedno (@GuidingLight `ID4TLiyNS6o`). Kanály ani obsah jsme neověřili, videa proto nevkládáme. AllThingsHow a LibertyCity mají meteority na mapě (286 / 292 míst), my jen tabulku.
- Další kroky:
  - Meteority jako vrstva mapy: zdroj s přesnými polohami (AllThingsHow, LibertyCity) a shoda dvou zdrojů u každého místa.
  - Luxusní hodinky: FandomWire uvádí 34 sběratelských luxusních hodinek (B&G Ark Royal Ashore z Belpointu je jedna z nich) – návod ani vrstvu zatím nemáme.
  - Jen jeden zdroj (zatím ne): plovoucí nedokončená puška na střeše benzinky v Rockridge (Game Rant 31. 12.; VGTimes 1. 1. jsme nepřečetli), trezor ve vraku u Belpointu s kódem 4242 (GTA Scoop s odkazem na Game Rant), meditační místo a telefony s videi na Belpointu (Leonida Lore, gta6zoom).
  - Z dřívějška zbývá: Internal Affairs FF-SR (chybí základní model ve `WV_BASE`), statistiky Fairview FF-SR, jiný konec Breakfast Run, Pennywise, NPC s brýlemi a vzácné doplňky.
  - Mimo návody: neoficiální PC porty a módy, glitch s nahotou Lucie (VGTimes 31. 12., obsah pro dospělé), reklamy myčky Big Joe's, žaloba herce a komentáře herců – nezařazujeme.

## Aktualizace 2. 1. 2027: řešení potíží – PC Guide, games.gg, GameNGuide, DTG Reviews, XboxPlay a Dexerto; Red Bull CZ/PL

Dnes jsme prošli, jak konkurence řeší pády, zamrzání a chybové kódy GTA 6 (dotazy „GTA 6 crashing“, „CE-108255-1“ patří mezi nejhledanější technické).

- **PC Guide** (20. 11., upraveno v prosinci): jeden článek s obsahem po skupinách kódů – 12 kódů PS5 (CE-108255-1, CE-100095-5, CE-107622-8, CE-107928-7, CE-106487-8, NW-102216-2, NW-102417-5, CE-105799-1, CE-109245-1, NP-104291-7, CE-105638-3) a obecné kroky. Lépe než my: víc kódů (my jsme měli 5 + 3 hlášky Xboxu). Hůř: žádné pořadí podle rizika, u většiny kódů jen skupina bez významu, žádný nástroj.
- **games.gg** (12. 11., upraveno 18. 11., před vydáním): číslovaný postup pro PS5 s tabulkou příznak → cesta, Safe Mode a „kdy kontaktovat podporu“. Lépe: jasné varování „nevybírej Reset PS5“. Hůř: jen PS5, žádné kódy, psáno před vydáním.
- **GameNGuide** (23. 11.) a **Dexerto** (20. 11.): zpravodajské články o CE-108255-1. GameNGuide správně píše, že jde o obecnou chybu PS5; Dexerto cituje hráče, kterým nepomohl ani tovární reset (převzali jsme jako poznámku u posledního kroku). Žádný postup od Dexerta.
- **DTG Reviews** (19. 11., upraveno 25. 11.): nejpodrobnější pro Xbox – 60 Hz místo 120 Hz, vypnutí VRR, nižší rozlišení, HDR, odpojení na 2 minuty, aktualizace 1.0.2.2. Lépe: tip 60 Hz/VRR (jinde jsme ho nenašli, u nás proto štítek „hlášeno“). Hůř: blogový text bez zdrojů, sám přiznává, že jde o neoficiální rady.
- **XboxPlay** (15. 11., před vydáním): potíže po příznacích, FAQ, videa; obecné rady, úložiště (USB nejde).
- **Red Bull CZ** („Prvních 60 minut od spuštění“) a **Red Bull PL** („Poradnik na start“): nástroj obsah nenačetl (stránka se vykresluje JavaScriptem), obsah jsme neposoudili.

Co máme teď lépe (po dnešní změně): **Oprava chyb** (`/fix-finder/`, `/cs/oprava-chyb/`, `/pl/naprawa-bledow/`) – interaktivní poradce, který nikdo z konkurence nemá: konzole + 8 potíží → kroky seřazené od rychlých a bezpečných po poslední možnost (32 kroků, u každého úroveň rizika, shoda zdrojů a jména zdrojů), zadání kódu nebo hlášky sám vybere konzoli i potíž (15 kódů a hlášek), odškrtávání „zkoušel jsem“ s uložením, CSS 3D schodiště postupu, sdílení odkazem a hotová anglická zpráva pro podporu Rockstaru s verzí hry a vyzkoušenými kroky. Česky a polsky to nemá nikdo.

Kde jsme pořád pozadu: GamesFuze má 7 samostatných návodů k výkonu a chybám a PC Guide víc vysvětlení u jednotlivých kódů; kódy Xboxu v hexadecimálním tvaru (0x…) zatím nikdo neuvádí. Oficiální seznam kódů GTA 6 od Rockstaru neexistuje.

Další kroky: doplňovat kódy, jakmile je potvrdí druhý zdroj; po každé nové aktualizaci změnit verzi v `content/db/fixes.json` (`version` a kroky `upd-*`); sledovat, jestli Rockstar nezveřejní známé problémy.
