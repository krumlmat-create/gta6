# Content schema (one JSON file per chapter: content/<chapter>.json)
{
  "chapter": "<chapter-id>",
  "articles": [
    {
      "id": "kebab-case-slug",            // unique
      "title": "Český nadpis",
      "summary": "1–2 věty česky, co se čtenář dozví",
      "tags": ["penize","zacatecnik"],     // lowercase, bez diakritiky
      "spoiler": false,                     // true pokud prozrazuje příběh
      "status": "potvrzeno" | "hlaseno",   // potvrzeno = 2+ nezávislé zdroje nebo oficiální; hlaseno = 1 zdroj/komunita
      "body": [
        {"type":"p","text":"odstavec"},
        {"type":"steps","items":["krok 1","krok 2"]},
        {"type":"list","items":["bod","bod"]},
        {"type":"tip","text":"tip"},
        {"type":"warn","text":"varování / častá chyba"},
        {"type":"table","head":["A","B"],"rows":[["..",".."]]}
      ],
      "sources": [{"title":"Název zdroje","url":"https://..."}],
      "updated": "2026-11-28"
    }
  ]
}
RULES: Write in natural Czech, your OWN words (never copy sentences from sources). Only information that actually works / is confirmed for the released game (GTA VI released 19 Nov 2026, PS5 + Xbox Series X|S). No rumors, no filler, no Reddit drama. Every article needs 1+ real source URL you actually opened or saw in search results. Use in-game English names for items/places/missions (e.g. "BuckMe", "Ammu-Nation", "Leonida") with Czech explanation. Mark story spoilers. Prefer concrete numbers, button paths, locations.
