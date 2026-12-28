# Database files (content/db/*.json) – GTA VI fan site (EN primary, CS secondary)

Every human-readable text field is bilingual: {"en": "...", "cs": "..."}.
- English: concise, native, games-journalist tone. Czech: natural Czech (not machine-like), in-game names stay English.
- Names of in-game things (vehicles, weapons, missions, trophies, stations, places, characters) stay as in the game (English) – plain string.
- Every file: {"updated":"2026-11-28","sources":[{"title":"...","url":"https://..."}], "items":[...]}.
- Item-level "sources" (array of urls) when a fact is specific. "status": "confirmed" (official or 2+ independent sources) | "reported" (single source).
- "spoiler": true on anything revealing story beyond the first chapter.
- ids: kebab-case ASCII, unique within file.
- Numbers as numbers (not strings). Unknown = null (never guess).
- No copying sentences from sources: write your own words. No rumors, no leaks, no pre-release speculation unless it is confirmed in the released game.
- Validate with python3 json.load before finishing.
- radio.json: each station has "family" (hiphop | latin | world | pop | rock | electronic | roots | jazz | talk) – the genre group used by the 3D tuner filter on the radio page; labels live in src/i18n.mjs (radioP.fams).
- wvmissions.json (od 28. 12. 2026): varianty zbraní, které dávají mise příběhu. Položka {name, mission (id z missions.json), missable, where {en, cs}, sources}. Nejsou na mapě; stránka varianty skryje místo za spoilerovým štítem podle kapitoly mise. Ostatní varianty se berou z vrstvy mapy „weapon“ v content/map/pois.tsv (víc variant na jednom místě: „A + B“).
