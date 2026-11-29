# Guide files v2 (content/guides/<file>.json) – bilingual EN + CS

{"updated":"2026-11-28","articles":[ARTICLE, ...]}

ARTICLE = {
  "id": "kebab-case-english-slug",                // unique across the whole site; prefix with your cluster if unsure
  "chapter": one of: zaciname | penize | pribeh | mapa | vozidla | zbrane | policie | tajemstvi | aktivity | postava | technika | novinky,
  "kind": "guide" | "howto" | "walkthrough" | "list" | "news",
  "title":   {"en": "How to ... in GTA 6", "cs": "Jak ... v GTA 6"},   // SEO style, sentence case, include "GTA 6"
  "summary": {"en": "1–2 sentences", "cs": "1–2 věty"},
  "tags": ["lowercase","ascii"],
  "spoiler": false,
  "status": "confirmed" | "reported",             // confirmed = official or 2+ independent sources
  "difficulty": null | "easy" | "medium" | "hard",
  "time": null | {"en":"10 min","cs":"10 min"},   // how long it takes in-game, if meaningful
  "body": [
    {"type":"p","text":{"en":"...","cs":"..."}},
    {"type":"h","text":{"en":"Subheading","cs":"Podnadpis"}},
    {"type":"steps","items":[{"en":"...","cs":"..."}]},
    {"type":"list","items":[{"en":"...","cs":"..."}]},
    {"type":"tip","text":{"en":"...","cs":"..."}},
    {"type":"warn","text":{"en":"...","cs":"..."}},
    {"type":"table","head":[{"en":"..","cs":".."}],"rows":[[{"en":"..","cs":".."}]]},
    {"type":"video","youtubeId":"11charID","title":"original video title","creator":"channel"}   // only IDs you SAW in a URL
  ],
  "related": ["other-article-id", ...],           // optional
  "sources": [{"title":"...","url":"https://..."}],  // at least one; videos count as sources
  "updated": "2026-11-28"
}

RULES
- GTA VI released 19 Nov 2026 (PS5, Xbox Series X|S). Only information that works in the released game. No rumors/leaks/pre-release speculation.
- Write in your OWN words (EN natural native; CS natural Czech, not machine-like). Never copy sentences or transcripts.
- In-game names stay English in both languages. Money like $20,000.
- Concrete and useful: button paths (PS/Xbox), exact locations (region + nearby landmark), numbers, requirements, unlock chapter. Zero filler intros.
- Mark spoilers (anything beyond chapter 1 story beats, endings, twists).
- Reddit is blocked for your tools – don't try to get around it.
- Validate with python3 json.load before finishing.
