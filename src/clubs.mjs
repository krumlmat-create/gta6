// Sekce Striptýzové kluby a noční život (gta6fanpage.com/strip-clubs/; doména gta6stripclub.com sem přesměrovává).
// Jen informace o hře: žádní skuteční lidé, žádná nahota, žádné screenshoty z cizích webů.
// Texty jsou {en, cs}. Fakta mají zdroj v SRC (klíče u jednotlivých částí).

export const UPDATED = '2026-11-29';

export const SRC = {
  beebom: ['Beebom – All GTA 6 strip club locations', 'https://beebom.com/gta-6-strip-club-locations/'],
  beebomNight: ['Beebom – All GTA 6 nightclub locations', 'https://beebom.com/gta-6-nightclub-locations/'],
  gamerblurb: ['GamerBlurb – GTA 6 strip club location guide', 'https://gamerblurb.com/articles/gta-6-strip-club-location-guide'],
  edinburgh: ['Everything Edinburgh – GTA 6 strip club locations', 'https://everythingedinburgh.com/?p=32650'],
  playnews: ['Playnews – GTA 6 strip clubs: NINE1NINE and Jack of Hearts', 'https://www.playnews.gg/en/guides/gta-6-strip-clubs-where-to-find-the-nine1nine-and-the-jack-of-hearts-and-what-to-do-inside'],
  gamesggLoc: ['GAMES.GG – GTA 6 strip club locations', 'https://games.gg/grand-theft-auto-vi/guides/gta-6-all-strip-club-locations/'],
  gamesggCheat: ['GAMES.GG – Can Jason cheat on Lucia in GTA 6?', 'https://games.gg/grand-theft-auto-vi/guides/can-jason-cheat-on-lucia-in-gta-6/'],
  esports: ['esports.gg – Does Lucia cheat on Jason in GTA 6?', 'https://esports.gg/guides/grand-theft-auto-6/does-lucia-cheat-on-jason-in-gta-6/'],
  skycoach: ['Skycoach – GTA 6 nightclub locations', 'https://skycoach.gg/blog/gta-6/articles/nightclub-locations'],
  djmag: ['DJ Mag – Club Space to transform into The Vault', 'https://djmag.com/news/miamis-club-space-transform-gta-vis-fictional-nightclub-vault'],
  ofzen: ['Of Zen and Computing – NINE1NINE and The Vault nights in Miami', 'https://www.ofzenandcomputing.com/gta-6s-nine1nine-vault-nightclubs-coming-miami/'],
  dexerto: ['Dexerto – Fans link Jack of Hearts to a real Miami club', 'https://dexerto.com/gaming/gta-6-fans-convinced-theyve-found-trailers-strip-club-in-real-life-2449072'],
  ibtimes: ['IBTimes – GTA 6 strip clubs and Boobie Ike', 'https://www.ibtimes.co.uk/gta-6s-strip-clubs-officially-detailed-include-huge-variety-heights-shapes-game-1821470'],
  powerpyx: ['PowerPyx – GTA 6 bars', 'https://www.powerpyx.com/?p=371152'],
};

// Interní odkazy: id návodů v content/guides
export const GUIDE_IDS = { guide: 'gta-6-strip-clubs-locations-access', nightlife: 'gta-6-bars-and-nightlife-venues-where-to-drink-and-play', cards: 'gta-6-collectible-cards-all-18-sets', relationship: 'jason-and-lucia-s-relationship-in-gta-6' };

export const MISSIONS = [
  { name: 'Welcome to Vice City', note: { en: 'Chapter 3 opener: Dre’Quan brings you to the club for the first time – this is what unlocks it.', cs: 'Úvod 3. kapitoly: Dre’Quan tě do klubu přivede poprvé – právě tím se odemkne.' }, mission: 'welcome-to-vice-city' },
  { name: "Dealer's Choice", note: { en: 'Starts at the Jack of Hearts studio.', cs: 'Začíná ve studiu Jack of Hearts.' }, mission: 'dealers-choice' },
  { name: 'Top Billing', note: { en: 'Dre’Quan invites you to see Real Dimez perform at the club.', cs: 'Dre’Quan vás pozve do klubu na vystoupení Real Dimez.' }, mission: 'top-billing' },
  { name: 'Boobie Time', note: { en: 'Go to the club as Jason to meet Boobie Ike.', cs: 'Jdi do klubu za Jasona za Boobiem Ikem.' }, mission: 'boobie-time' },
  { name: 'Ride or Die', note: { en: 'Go alone as Jason to the club after Dre\u2019Quan\u2019s text.', cs: 'Po Dre\u2019Quanově zprávě jdi do klubu sám za Jasona.' }, mission: 'ride-or-die' },
  { name: 'Bricked Up', note: { en: 'Ends with a drive back to the club, where Boobie waits.', cs: 'Končí jízdou zpět do klubu, kde čeká Boobie.' }, mission: 'bricked-up' },
  { name: 'Fresh Evidence', note: { en: 'Later mission that starts in Dre’Quan’s office at the club.', cs: 'Pozdější mise, která začíná v Dre’Quanově kanceláři v klubu.' }, mission: 'fresh-evidence' },
];

export const CLUBS = [
  {
    id: 'nine1nine', name: 'NINE1NINE', neon: 'cyan', status: 'open',
    tag: { en: 'The ultraclub', cs: 'Ultraklub' },
    area: { en: 'Vice City, between Crosstown and Downtown – by the big highway interchange, next door to The Vault', cs: 'Vice City, mezi Crosstownem a Downtownem – u velké dálniční křižovatky, hned vedle The Vault' },
    county: 'Vice-Dale',
    access: { en: 'Open from the start', cs: 'Otevřeno od začátku' },
    price: { en: 'Private dance about $300', cs: 'Soukromý tanec zhruba $300' },
    vibe: { en: 'A nightclub and strip club in one, with VIP lounges for private shows. The polished, expensive option.', cs: 'Noční a striptýzový klub v jednom, s VIP salonky pro soukromá vystoupení. Uhlazená a drahá varianta.' },
    real: { en: 'Modelled on Miami’s E11EVEN.', cs: 'Předlohou je miamský E11EVEN.' },
    how: [
      { en: 'Open the map and head for the highway interchange just south of Crosstown in Vice City.', cs: 'Otevři mapu a jeď k dálniční křižovatce jižně od Crosstownu ve Vice City.' },
      { en: 'Look for The Vault nightclub – NINE1NINE is right next to it.', cs: 'Hledej noční klub The Vault – NINE1NINE stojí hned vedle.' },
      { en: 'Walk in: no story progress needed.', cs: 'Vejdi dovnitř: postup v příběhu není potřeba.' },
    ],
    tip: { en: 'It is the closest club that is open early, so it is the easy first stop of a night out in Vice City.', cs: 'Je to nejbližší klub, který je otevřený hned od začátku – ideální první zastávka večera ve Vice City.' },
    src: ['beebom', 'beebomNight', 'edinburgh', 'skycoach', 'gamerblurb'],
    videos: ['Aai8dJNg97o', 'GfsRGgkJUYc'],
  },
  {
    id: 'jack-of-hearts', name: 'Jack of Hearts', neon: 'rose', status: 'story',
    tag: { en: 'The story club', cs: 'Klub z příběhu' },
    area: { en: 'Vice City, north of Crosstown (one guide places the entrance on Mirimar Drive)', cs: 'Vice City, severně od Crosstownu (jeden průvodce uvádí vchod na Mirimar Drive)' },
    county: 'Vice-Dale',
    access: { en: 'Opens with the Chapter 3 story mission Welcome to Vice City', cs: 'Otevře se příběhovou misí Welcome to Vice City ve 3. kapitole' },
    price: { en: 'Private dances available', cs: 'Soukromé tance k dispozici' },
    vibe: { en: 'Boobie Ike’s club and the base of Dre’Quan’s label, Only Raw Records – so several missions start here. Elaborate stages and dark lighting.', cs: 'Klub Boobieho Ikea a základna Dre’Quanova labelu Only Raw Records – proto tu začíná několik misí. Propracovaná pódia a tlumené světlo.' },
    real: { en: 'Fans link it to Miami’s King of Diamonds – a community theory, not an official statement.', cs: 'Fanoušci ho spojují s miamským King of Diamonds – teorie komunity, ne oficiální informace.' },
    how: [
      { en: 'Play the main story until Chapter 3 and the mission Welcome to Vice City.', cs: 'Hraj hlavní příběh až do 3. kapitoly a mise Welcome to Vice City.' },
      { en: 'After that, drive north of Crosstown in Vice City – the club stays open for later visits.', cs: 'Potom jeď severně od Crosstownu ve Vice City – klub zůstane otevřený i pro další návštěvy.' },
    ],
    tip: { en: 'Door locked? You have not reached Welcome to Vice City yet – go to NINE1NINE in the meantime.', cs: 'Dveře zamčené? Ještě jsi nedošel k misi Welcome to Vice City – zatím zajdi do NINE1NINE.' },
    src: ['beebom', 'playnews', 'gamesggLoc', 'ibtimes', 'dexerto'],
    videos: ['-lQJCG6EAEo', 'VQRLujxTm3c'],
  },
  {
    id: 'delights-cabaret', name: 'Delights Cabaret', neon: 'red', status: 'open',
    tag: { en: 'The roadside cabaret', cs: 'Kabaret u silnice' },
    area: { en: 'Port Gellhorn, Kelly County – watch for the roadside sign along U.S. Route 2', cs: 'Port Gellhorn, okres Kelly – vyhlížej ceduli u silnice U.S. Route 2' },
    county: 'Kelly',
    access: { en: 'Open from the start', cs: 'Otevřeno od začátku' },
    price: { en: 'Private dance around $40 (one source)', cs: 'Soukromý tanec kolem $40 (jeden zdroj)' },
    vibe: { en: 'Small-town cabaret with red neon and several stages – the cheap, characterful one, and the only club outside Vice City.', cs: 'Maloměstský kabaret s červeným neonem a několika pódii – levný a svérázný, jediný klub mimo Vice City.' },
    real: null,
    how: [
      { en: 'Drive out of Vice City to Port Gellhorn in Kelly County.', cs: 'Vyjeď z Vice City do Port Gellhornu v okrese Kelly.' },
      { en: 'Follow U.S. Route 2 and watch for the red neon sign by the road.', cs: 'Jeď po U.S. Route 2 a sleduj červený neon u silnice.' },
    ],
    tip: { en: 'A good stop when you are already in Kelly County for missions or races – it costs far less than the Vice City clubs.', cs: 'Hodí se, když už jsi v okrese Kelly kvůli misím nebo závodům – je mnohem levnější než kluby ve Vice City.' },
    src: ['beebom', 'beebomNight', 'gamerblurb', 'edinburgh'],
    videos: ['XD-ey78FtbA', 'YRPoJNoxcRs'],
  },
];

export const VIDEOS = {
  'Aai8dJNg97o': { t: 'GTA 6: All Strip Club Locations – Complete Map Guide', c: 'YouTube' },
  '-lQJCG6EAEo': { t: 'GTA 6 – All Strip Club Locations Guide', c: 'YouTube' },
  'XD-ey78FtbA': { t: 'Every strip club location in GTA 6 and how to get there', c: 'YouTube' },
  'YRPoJNoxcRs': { t: 'GTA 6 strip club locations – quick map guide', c: 'YouTube' },
  'GfsRGgkJUYc': { t: 'All 3 GTA 6 strip clubs and what makes each different', c: 'YouTube Shorts' },
  'VQRLujxTm3c': { t: 'Grand Theft Auto VI – Trailer 2', c: 'Rockstar Games' },
};

export const INSIDE = [
  { en: 'Buy drinks, watch the stage shows and tip the performers.', cs: 'Koupit si pití, sledovat vystoupení na pódiu a dávat tanečnicím dýška.' },
  { en: 'Book a private dance: about $300 at NINE1NINE, around $40 at Delights Cabaret.', cs: 'Objednat soukromý tanec: v NINE1NINE zhruba za $300, v Delights Cabaret kolem $40.' },
  { en: 'Go as Jason, as Lucia or as a couple – both protagonists can visit, also together.', cs: 'Jít za Jasona, za Lucii nebo ve dvou – klub můžou navštívit obě postavy, i spolu.' },
  { en: 'It stops at dancing: GTA 6 dropped prostitution, and tips never unlock a relationship with a dancer.', cs: 'Tancem to končí: GTA 6 vypustilo prostituci a dýška nikdy neodemknou vztah s tanečnicí.' },
];

export const FAQ = [
  { q: { en: 'How many strip clubs are in GTA 6?', cs: 'Kolik striptýzových klubů je v GTA 6?' }, a: { en: 'Three: NINE1NINE and Jack of Hearts in Vice City, and Delights Cabaret in Port Gellhorn.', cs: 'Tři: NINE1NINE a Jack of Hearts ve Vice City a Delights Cabaret v Port Gellhornu.' } },
  { q: { en: 'Why is Jack of Hearts locked?', cs: 'Proč je Jack of Hearts zamčený?' }, a: { en: 'It opens with the Chapter 3 story mission Welcome to Vice City. Until then, NINE1NINE and Delights Cabaret are open.', cs: 'Otevře se příběhovou misí Welcome to Vice City ve 3. kapitole. Do té doby jsou otevřené NINE1NINE a Delights Cabaret.' } },
  { q: { en: 'How much does a private dance cost?', cs: 'Kolik stojí soukromý tanec?' }, a: { en: 'About $300 at NINE1NINE; one guide puts Delights Cabaret at around $40.', cs: 'V NINE1NINE zhruba $300; jeden průvodce uvádí v Delights Cabaret kolem $40.' } },
  { q: { en: 'Can Jason and Lucia go together?', cs: 'Můžou Jason a Lucie jít spolu?' }, a: { en: 'Yes. Either protagonist can visit, and the couple can also go together.', cs: 'Ano. Klub může navštívit kterákoli z postav a dvojice může jít i spolu.' } },
  { q: { en: 'Do club visits hurt Jason and Lucia’s relationship?', cs: 'Poškodí návštěvy klubu vztah Jasona a Lucie?' }, a: { en: 'Post-launch guides say no: visits and private dances don’t count as cheating. A pre-launch report claimed otherwise, but nothing written after release confirms it.', cs: 'Průvodci po vydání tvrdí, že ne: návštěvy ani soukromé tance se nepočítají jako nevěra. Jedna zpráva před vydáním tvrdila opak, nic psaného po vydání to ale nepotvrzuje.' } },
  { q: { en: 'Is there anything beyond dancing?', cs: 'Je tam něco víc než tanec?' }, a: { en: 'No. GTA 6 dropped prostitution, and you can’t start a relationship with a dancer.', cs: 'Ne. GTA 6 vypustilo prostituci a s tanečnicí nejde navázat vztah.' } },
];

export const REAL_LIFE = [
  { en: 'NINE1NINE is modelled on Miami’s E11EVEN – and on 6 November 2026 E11EVEN ran a night as NINE1NINE.', cs: 'NINE1NINE vychází z miamského E11EVEN – a ten 6. listopadu 2026 uspořádal večer jako NINE1NINE.' },
  { en: 'Miami’s Club Space turned into The Vault for a three-day takeover on 20–22 November.', cs: 'Miamský Club Space se na tři dny, 20.–22. listopadu, proměnil v The Vault.' },
  { en: 'Fans link Jack of Hearts to Miami’s King of Diamonds – a theory, not an official statement.', cs: 'Fanoušci spojují Jack of Hearts s miamským King of Diamonds – je to teorie, ne oficiální informace.' },
];

export const NIGHTLIFE = {
  vault: { en: 'The Vault, north of Downtown Vice City, is a classic nightclub: dance, drinks and the soundtrack – no stage shows. It sits right next to NINE1NINE.', cs: 'The Vault severně od Downtownu ve Vice City je klasický noční klub: tanec, pití a hudba – bez vystoupení na pódiu. Stojí hned vedle NINE1NINE.' },
  bars: { en: 'PowerPyx lists 122 bars on the map (Map > Food & Drink > Bars). Most are social spots where you can drink, play pool, meet contacts or dance with your partner.', cs: 'PowerPyx eviduje na mapě 122 barů (Mapa > Jídlo a pití > Bary). Většinou jde o místa, kde se dá pít, hrát kulečník, potkat kontakty nebo tančit s partnerem.' },
  venues: [
    ['The Rusty Anchor (Key Lento)', { en: 'Chapter 1 hub with a pool table', cs: 'Centrum 1. kapitoly s kulečníkem' }],
    ['Courtyard Bar (Stockyard, Vice City)', { en: 'Setting of the optional mission It’s a Date!', cs: 'Místo nepovinné mise It’s a Date!' }],
    ['Skeeter’s (Hamlet)', { en: 'Kirk’s Skunk Ape flyer; pool opponent', cs: 'Kirkův leták o Skunk Apeovi; soupeř v kulečníku' }],
    ['Y Hotel bars (Ocean Beach)', { en: 'Indoor and outdoor bars at the Chapter 4 safehouse hotel', cs: 'Vnitřní a venkovní bary v hotelu, který je úkrytem ve 4. kapitole' }],
    ['Rooftop and poolside bars', { en: 'Dozens across Vice City and Ocean Beach, many in hotels', cs: 'Desítky po Vice City a Ocean Beach, často v hotelech' }],
  ],
  effects: [
    { en: 'Dancing at a club and drinking with your partner raise the relationship.', cs: 'Tanec v klubu a pití s partnerem zvyšují vztah.' },
    { en: 'Food and drinks give short stat boosts; liquor stores sell alcohol and snacks.', cs: 'Jídlo a pití dávají krátké posílení statistik; v obchodech s alkoholem koupíš pití i svačiny.' },
    { en: 'Over-drinking leaves you wasted: worse aim and balance, so don’t drive or fight right after.', cs: 'Přehnané pití tě opije: horší míření i rovnováha, takže hned potom neřiď a nebojuj.' },
  ],
  src: ['beebomNight', 'edinburgh', 'powerpyx', 'djmag'],
};
