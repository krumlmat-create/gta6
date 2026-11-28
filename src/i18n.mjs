// Texty rozhraní. První jazyk = hlavní (na kořeni webu), ostatní na /<kód>/.
// Nový jazyk: přidat sem slovník + content/<kód>/*.json se stejnými id návodů.
export const LANGS = ['en', 'cs'];

export const T = {
  en: {
    htmlLang: 'en', locale: 'en_US', name: 'English',
    tagline: 'Verified GTA VI guides. No forum noise.',
    homeTitle: 'GTA VI guides, sorted and verified',
    homeDesc: (n) => `Verified GTA VI guides sorted into chapters: money, missions, map, vehicles, secrets, videos and a chatbot. ${n} guides.`,
    nav: { guides: 'Guides', videos: 'Videos & creators', news: 'News', support: 'Support us' },
    search: 'Search', searchPh: 'What are you looking for? e.g. money, parachute, 6 stars…', searchHint: 'Arrows to move, Enter to open. Works without accents too.',
    searchIn: (n) => `Search ${n} guides…`, tryLabel: 'Try:', tries: [['money', 'money'], ['parachute', 'parachute'], ['six stars', '6 stars'], ['settings', 'settings']],
    noResults: 'Nothing found. Try another word or ask the chatbot.',
    daysOut: (d) => `GTA VI has been out for ${d} ${d === 1 ? 'day' : 'days'}`,
    heroH: 'Leonida, minus the noise.',
    heroLead: 'We dig through Reddit, videos and gaming sites and keep only what actually works in the game. Sorted by chapter, with sources on every guide.',
    exitsH: 'Pick your exit', exit: 'Exit', soon: 'coming soon', count: (n) => `${n} ${n === 1 ? 'guide' : 'guides'}`,
    startH: 'Start here', startLead: 'Six things that save new players in Leonida the most time and money.',
    vidsH: 'Videos worth your time', allVids: 'All videos and creators', newsH: 'News and fixes',
    supportH: 'Free and ad-free', supportP: 'We read hundreds of posts every day so you don’t have to. If a guide saved you time, you can chip in for running costs.', supportBtn: 'Support the site',
    allGuidesH: 'All guides', allGuidesLead: (n, c) => `${n} verified guides in ${c} chapters.`,
    home: 'Home', guides: 'Guides', emptyCh: 'We’re working on this chapter. Meanwhile, try search or the chatbot.',
    verified: 'Verified', verifiedT: 'Confirmed by multiple sources', reported: 'Player-reported', reportedT: 'Reported by the community, awaiting more confirmation',
    spoiler: 'Spoiler', hasSpoilers: 'Contains spoilers', showSpoilers: 'Show spoiler text', updated: (d) => `Updated ${d}`,
    sources: 'Sources', sourcesNote: 'This is our own summary. Found a mistake or does it work differently in your game? Let us know.', moreInCh: 'More in this chapter',
    tip: 'Tip', warn: 'Watch out',
    vidsTitle: 'GTA VI videos and creators', vidsDesc: 'The best GTA VI video guides and the creators covering the game, sorted by topic.', vidsLead: 'Videos load only when you click, so the page stays fast and YouTube doesn’t track you before you choose.', creatorsH: 'Creators we follow', communitiesH: 'Communities', other: 'Other',
    supTitle: 'Support the site', supDesc: 'Support an independent GTA VI guide site. Pay by card, Apple Pay or Google Pay via Stripe.',
    supLead: 'GTA6 Fanpage is free, ad-free and has no paid guides. Hosting and daily source checks cost money. If the site helped you, any amount is appreciated.',
    supOneH: 'One-time', supOneP: 'You pick the amount. Perfect when one guide saved you an hour of grinding.', supOneBtn: 'Give once',
    supMonH: 'Monthly', supMonP: 'Regular support helps us plan. Cancel anytime in one click.', supMonBtn: 'Support monthly', supSoon: 'soon',
    supHowH: 'How payment works', supHow: ['Payments are handled by Stripe. You pay by card, Apple Pay or Google Pay and your card details never reach us.', 'Your contribution is a voluntary donation for running costs. You don’t get goods or in-game perks.', 'Stripe emails you a receipt.'],
    aboutTitle: 'About & sources', aboutDesc: 'How we pick and verify GTA VI guides, where we get them and how to reach us.',
    about: (email) => `<p>GTA6 Fanpage is an unofficial fan site. Every day we go through Reddit, videos and gaming sites and only publish what players repeatedly confirm.</p>
<h2>How we verify</h2><ul><li><strong>Verified</strong>: confirmed officially or by at least two independent sources.</li><li><strong>Player-reported</strong>: one source or the community so far. May change.</li><li>Every guide lists its sources. We write in our own words and copy nothing.</li><li>Spoilers are labelled and hidden until you reveal them.</li></ul>
<h2>Images and trademarks</h2><p>We don’t use official Rockstar Games artwork, logos or screenshots. Illustrations on this site are our own. Videos are embedded from YouTube from their creators.</p>
<h2>Chatbot</h2><p>The chatbot answers from the guides on this site and always adds links. We don’t store your name or account. Questions may be processed by Anthropic (Claude) to generate an answer.</p>${email ? `<h2>Contact</h2><p><a href="mailto:${email}">${email}</a></p>` : ''}`,
    searchTitle: 'Search', searchDesc: 'Search GTA VI guides.', searchBtn: 'Search', searchPagePh: 'e.g. how to make money',
    notFoundH: 'The road ends here', notFound: 'This page doesn’t exist or has moved. Try search or go back to the',
    notFoundLink: 'home page',
    footAll: 'All guides', footAbout: 'About & sources',
    legal: (d) => `Unofficial fan site. Not affiliated with Rockstar Games or Take-Two Interactive. Grand Theft Auto and related names are trademarks of their respective owners. Guides are written in our own words with sources listed. Updated ${d}.`,
    chatBtn: 'Ask', chatH: 'Ask Leonida', chatSub: 'Answers from our verified guides', chatHello: 'Hi! Ask anything about GTA VI, like “how do I make money early” or “where’s the parachute”. I’ll answer from the guides on this site and add links.', chatPh: 'Type a question…', chatSend: 'Send', chatSearching: 'Searching the guides…', chatNone: 'We don’t have a verified guide on that yet. Try rephrasing, or browse the', chatChapters: 'chapters', chatMore: 'More here:', chatSources: 'Sources on this site:', chatLimit: 'Too many questions at once. Try again in a bit, or use search (Ctrl K).',
    skip: 'Skip to content', close: 'Close', langLabel: 'Language',
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    fmt: (d, m, y, M) => `${M[m]} ${d}, ${y}`,
  },
  cs: {
    htmlLang: 'cs', locale: 'cs_CZ', name: 'Čeština',
    tagline: 'Ověřené návody ke GTA VI česky. Bez balastu z diskusí.',
    homeTitle: 'Návody ke GTA VI česky',
    homeDesc: (n) => `Česky a přehledně: ověřené návody ke GTA VI rozdělené do kapitol. Peníze, mise, mapa, vozidla, tajemství, videa a chatbot. ${n} návodů.`,
    nav: { guides: 'Návody', videos: 'Videa a tvůrci', news: 'Novinky', support: 'Podpořit' },
    search: 'Hledat', searchPh: 'Co hledáš? Např. peníze, padák, 6 hvězd…', searchHint: 'Šipky vybírají, Enter otevře. Hledá i bez diakritiky.',
    searchIn: (n) => `Hledej v ${n} návodech…`, tryLabel: 'Zkus:', tries: [['peníze', 'peníze'], ['padák', 'padák'], ['hvězdy', '6 hvězd'], ['nastavení', 'nastavení']],
    noResults: 'Nic jsme nenašli. Zkus jiné slovo, nebo se zeptej chatbota.',
    daysOut: (d) => `GTA VI je venku ${d} ${d === 1 ? 'den' : d < 5 ? 'dny' : 'dní'}`,
    heroH: 'Leonida bez balastu.',
    heroLead: 'Z Redditu, videí a webů vybíráme jen to, co ve hře opravdu funguje. Česky, po kapitolách, se zdroji u každého návodu.',
    exitsH: 'Vyber si sjezd', exit: 'Sjezd', soon: 'připravujeme', count: (n) => `${n} ${n === 1 ? 'návod' : n < 5 ? 'návody' : 'návodů'}`,
    startH: 'Začni tady', startLead: 'Šest věcí, které nováčkům v Leonidě ušetří nejvíc času a peněz.',
    vidsH: 'Videa, která stojí za to', allVids: 'Všechna videa a tvůrci', newsH: 'Novinky a opravy',
    supportH: 'Web je zdarma a bez reklam', supportP: 'Každý den procházíme stovky příspěvků, aby ses ty nemusel. Pokud ti návody ušetřily čas, můžeš přispět na provoz.', supportBtn: 'Podpořit web',
    allGuidesH: 'Všechny návody', allGuidesLead: (n, c) => `${n} ověřených návodů v ${c} kapitolách.`,
    home: 'Domů', guides: 'Návody', emptyCh: 'Na této kapitole právě pracujeme. Mezitím zkus vyhledávání nebo chatbota.',
    verified: 'Ověřeno', verifiedT: 'Ověřeno ve více zdrojích', reported: 'Hlášeno hráči', reportedT: 'Hlášeno komunitou, čeká na další potvrzení',
    spoiler: 'Spoiler', hasSpoilers: 'Obsahuje spoilery', showSpoilers: 'Zobrazit text se spoilery', updated: (d) => `Aktualizováno ${d}`,
    sources: 'Zdroje', sourcesNote: 'Text je naše shrnutí vlastními slovy. Našel jsi chybu nebo to v tvé hře funguje jinak? Dej vědět.', moreInCh: 'Další v kapitole',
    tip: 'Tip', warn: 'Pozor',
    vidsTitle: 'Videa a tvůrci GTA VI', vidsDesc: 'Nejlepší videonávody ke GTA VI a tvůrci, kteří hru natáčejí – roztříděno podle témat.', vidsLead: 'Videa se načtou až po kliknutí, takže stránka je rychlá a YouTube tě nesleduje dřív, než chceš.', creatorsH: 'Tvůrci, které sledujeme', communitiesH: 'Komunity', other: 'Ostatní',
    supTitle: 'Podpořit web', supDesc: 'Podpoř nezávislý web s návody ke GTA VI. Platba kartou, Apple Pay nebo Google Pay přes Stripe.',
    supLead: 'GTA6 Fanpage je zdarma, bez reklam a bez placených návodů. Provoz, hosting a denní procházení zdrojů něco stojí. Když ti web pomohl, budeme rádi za jakoukoli částku.',
    supOneH: 'Jednorázově', supOneP: 'Částku si zvolíš sám. Hodí se, když ti jeden návod ušetřil hodinu grindu.', supOneBtn: 'Přispět jednorázově',
    supMonH: 'Každý měsíc', supMonP: 'Pravidelná podpora nám pomáhá plánovat. Zrušit ji můžeš kdykoli jedním klikem.', supMonBtn: 'Podporovat měsíčně', supSoon: 'brzy',
    supHowH: 'Jak platba funguje', supHow: ['Platbu zpracovává Stripe. Platíš kartou, Apple Pay nebo Google Pay a údaje o kartě k nám nikdy nedorazí.', 'Příspěvek je dobrovolný dar na provoz. Nedostaneš za něj zboží ani výhody ve hře.', 'Potvrzení přijde e-mailem od Stripe.'],
    aboutTitle: 'O webu a zdrojích', aboutDesc: 'Jak vybíráme a ověřujeme návody ke GTA VI, odkud čerpáme a jak nás kontaktovat.',
    about: (email) => `<p>GTA6 Fanpage je neoficiální fanouškovský web. Každý den procházíme Reddit, videa a herní weby a do návodů dáváme jen to, co hráči opakovaně potvrzují.</p>
<h2>Jak ověřujeme</h2><ul><li><strong>Ověřeno</strong>: informace potvrzená oficiálně nebo aspoň dvěma nezávislými zdroji.</li><li><strong>Hlášeno hráči</strong>: zatím jeden zdroj nebo komunita. Může se změnit.</li><li>U každého návodu najdeš zdroje. Text píšeme vlastními slovy, nic nekopírujeme.</li><li>Spoilery jsou označené a skryté, dokud je sám nerozbalíš.</li></ul>
<h2>Obrázky a značky</h2><p>Nepoužíváme oficiální grafiku, loga ani screenshoty Rockstar Games. Ilustrace na webu jsou vlastní. Videa vkládáme z YouTube od jejich autorů.</p>
<h2>Chatbot</h2><p>Chatbot odpovídá z návodů na tomto webu a vždy přidá odkazy. Neukládáme tvoje jméno ani účet. Otázky mohou být zpracovány službou Anthropic (Claude), aby mohla vzniknout odpověď.</p>${email ? `<h2>Kontakt</h2><p><a href="mailto:${email}">${email}</a></p>` : ''}`,
    searchTitle: 'Hledat', searchDesc: 'Vyhledávání v návodech ke GTA VI.', searchBtn: 'Hledat', searchPagePh: 'Např. jak vydělat peníze',
    notFoundH: 'Tady silnice končí', notFound: 'Stránka neexistuje nebo jsme ji přesunuli. Zkus vyhledávání nebo se vrať na',
    notFoundLink: 'úvod',
    footAll: 'Všechny návody', footAbout: 'O webu a zdrojích',
    legal: (d) => `Neoficiální fanouškovský web. Nejsme spojeni s Rockstar Games ani Take-Two Interactive. Grand Theft Auto a související názvy jsou ochranné známky jejich vlastníků. Návody píšeme vlastními slovy a u každého uvádíme zdroje. Aktualizováno ${d}.`,
    chatBtn: 'Zeptej se', chatH: 'Zeptej se Leonidy', chatSub: 'Odpovídá z našich ověřených návodů', chatHello: 'Ahoj! Zeptej se na cokoli ke GTA VI, třeba „jak rychle vydělat na začátku“ nebo „kde najdu padák“. Odpovím z návodů na webu a přidám odkazy.', chatPh: 'Napiš otázku…', chatSend: 'Poslat', chatSearching: 'Hledám v návodech…', chatNone: 'K tomu zatím nemáme ověřený návod. Zkus otázku položit jinak, nebo se mrkni do', chatChapters: 'přehledu kapitol', chatMore: 'Víc najdeš tady:', chatSources: 'Zdroje na webu:', chatLimit: 'Teď jsi položil hodně otázek najednou. Zkus to za chvíli, nebo použij vyhledávání (Ctrl K).',
    skip: 'Přeskočit na obsah', close: 'Zavřít', langLabel: 'Jazyk',
    months: ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'],
    fmt: (d, m, y, M) => `${d}. ${M[m]} ${y}`,
  },
};

// Názvy kapitol a sloganů podle jazyka (id kapitol jsou společná).
export const CH = {
  en: {
    zaciname: ['Getting started', 'Settings, saving and what to do first.'],
    penize: ['Money & businesses', 'How to earn, where to keep it and what isn’t worth it.'],
    pribeh: ['Story & missions', 'Characters, chapters and tips for tough missions.'],
    mapa: ['Map & locations', 'Leonida’s regions and the places worth a visit.'],
    vozidla: ['Vehicles', 'Fastest cars, stealing, garages, tuning.'],
    zbrane: ['Weapons & combat', 'What to buy, how to aim and what to keep.'],
    policie: ['Police & wanted level', 'Stars, criminal profile and how to vanish.'],
    tajemstvi: ['Secrets & collectibles', 'Easter eggs, hidden items, trophies.'],
    novinky: ['News & fixes', 'Patches, known bugs and what’s coming.'],
  },
  cs: {
    zaciname: ['Začínáme', 'Nastavení, ukládání a co udělat jako první.'],
    penize: ['Peníze a byznysy', 'Jak vydělat, kam uložit a co se nevyplatí.'],
    pribeh: ['Příběh a mise', 'Postavy, kapitoly a tipy na těžké mise.'],
    mapa: ['Mapa a lokace', 'Regiony Leonidy a místa, která stojí za to.'],
    vozidla: ['Vozidla', 'Nejrychlejší auta, krádeže, garáže, tuning.'],
    zbrane: ['Zbraně a boj', 'Co koupit, jak mířit a co si nechat.'],
    policie: ['Policie a hledanost', 'Hvězdy, kriminální profil a jak zmizet.'],
    tajemstvi: ['Tajemství a sběratelské věci', 'Easter eggy, skryté předměty, trofeje.'],
    novinky: ['Novinky a opravy', 'Patche, známé chyby a co se chystá.'],
  },
};

// URL segmenty (kvůli SEO v jazyce stránky)
export const SEG = {
  en: { guides: 'guides', chapter: 'chapter', guide: 'guide', videos: 'videos', support: 'support', about: 'about', search: 'search' },
  cs: { guides: 'kapitoly', chapter: 'kapitola', guide: 'navod', videos: 'videa', support: 'podpora', about: 'o-webu', search: 'hledat' },
};

// Slug kapitoly v URL podle jazyka
export const CHSLUG = {
  en: { zaciname: 'getting-started', penize: 'money', pribeh: 'story-missions', mapa: 'map', vozidla: 'vehicles', zbrane: 'weapons', policie: 'police-wanted-level', tajemstvi: 'secrets-collectibles', novinky: 'news' },
  cs: { zaciname: 'zaciname', penize: 'penize', pribeh: 'pribeh', mapa: 'mapa', vozidla: 'vozidla', zbrane: 'zbrane', policie: 'policie', tajemstvi: 'tajemstvi', novinky: 'novinky' },
};
